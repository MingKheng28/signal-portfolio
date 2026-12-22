import { Router, type Request } from 'express';
import multer from 'multer';
import { pipeline } from 'node:stream/promises';
import { z } from 'zod';
import { env } from '../config/env.js';
import { AppError, badRequest, notFound } from '../lib/errors.js';
import { asyncHandler, created, noContent, ok, parse, routeParam } from '../lib/http.js';
import { databaseHealthyCached, prisma } from '../lib/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { buildObjectKey, isSafeKey, publicUrl, storage } from '../services/storage.service.js';

/**
 * Accepted uploads, checked by file signature rather than the client-supplied type.
 * SVG is left out on purpose: it can carry script and would be served from the API origin.
 */
const SIGNATURES: { mime: string; test: (b: Buffer) => boolean }[] = [
  {
    mime: 'image/png',
    test: (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])),
  },
  { mime: 'image/jpeg', test: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  { mime: 'image/gif', test: (b) => b.subarray(0, 6).toString('ascii').startsWith('GIF8') },
  {
    mime: 'image/webp',
    test: (b) =>
      b.subarray(0, 4).toString('ascii') === 'RIFF' && b.subarray(8, 12).toString('ascii') === 'WEBP',
  },
  {
    mime: 'image/avif',
    test: (b) =>
      b.subarray(4, 8).toString('ascii') === 'ftyp' && /^avi[fs]$/.test(b.subarray(8, 12).toString('ascii')),
  },
  { mime: 'application/pdf', test: (b) => b.subarray(0, 5).toString('ascii') === '%PDF-' },
];

export function sniffMime(buffer: Buffer): string | null {
  return SIGNATURES.find((s) => s.test(buffer))?.mime ?? null;
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.MAX_UPLOAD_MB * 1024 * 1024, files: 1 },
});

function apiOrigin(req: Request) {
  return `${req.protocol}://${req.get('host')}`;
}

async function requireDb() {
  if (!(await databaseHealthyCached()))
    throw badRequest('No database connection: media uploads need PostgreSQL (DATABASE_URL).');
}

/** GET /files/<key> — public, streams a stored object (the bucket itself stays private). */
export const mediaFileRouter = Router();

mediaFileRouter.get(
  '/files/*key',
  asyncHandler(async (req, res) => {
    const raw = req.params.key as unknown;
    const key = Array.isArray(raw) ? raw.join('/') : String(raw ?? '');
    if (!key.startsWith('media/') || !isSafeKey(key)) throw notFound('File not found');

    const asset = await prisma.mediaAsset
      .findUnique({ where: { storageKey: key }, select: { mimeType: true, driver: true } })
      .catch(() => null);
    const object = await storage(asset?.driver).get(key);
    if (!object) throw notFound('File not found');

    res.setHeader('Content-Type', asset?.mimeType ?? object.contentType ?? 'application/octet-stream');
    if (object.contentLength !== undefined) res.setHeader('Content-Length', String(object.contentLength));
    // Keys are random UUIDs that never get rewritten, so the bytes behind a URL never change.
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    await pipeline(object.body, res);
  }),
);

/** /admin/media — upload, list and delete (auth required). */
export const mediaAdminRouter = Router();
mediaAdminRouter.use(requireAuth);

mediaAdminRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    await requireDb();
    const rows = await prisma.mediaAsset.findMany({ orderBy: { createdAt: 'desc' }, take: 200 });
    // Built per request: a row uploaded from localhost must still open on the deployed API.
    const origin = apiOrigin(req);
    ok(
      res,
      rows.map((row) => ({ ...row, url: publicUrl(row.storageKey, origin) })),
      { driver: storage().name },
    );
  }),
);

mediaAdminRouter.post(
  '/',
  (req, res, next) => {
    upload.single('file')(req, res, (err: unknown) => {
      if (err instanceof multer.MulterError) {
        const message =
          err.code === 'LIMIT_FILE_SIZE' ? `File is larger than ${env.MAX_UPLOAD_MB} MB` : err.message;
        return next(new AppError(err.code === 'LIMIT_FILE_SIZE' ? 413 : 400, 'UPLOAD_REJECTED', message));
      }
      next(err);
    });
  },
  asyncHandler(async (req, res) => {
    await requireDb();
    const file = req.file;
    if (!file) throw badRequest('Send the file in a multipart field named "file"');
    const mimeType = sniffMime(file.buffer);
    if (!mimeType) throw badRequest('Unsupported file type: PNG, JPEG, WebP, GIF, AVIF or PDF only');
    const { alt } = parse(z.object({ alt: z.string().max(300).optional() }), req.body);

    const key = buildObjectKey(file.originalname);
    const driver = storage();
    await driver.put(key, file.buffer, mimeType);
    try {
      const row = await prisma.mediaAsset.create({
        data: {
          filename: file.originalname.slice(0, 255),
          storageKey: key,
          driver: driver.name,
          url: publicUrl(key, apiOrigin(req)),
          mimeType,
          sizeBytes: file.size,
          alt: alt || null,
        },
      });
      created(res, row);
    } catch (err) {
      await driver.remove(key).catch(() => undefined);
      throw err;
    }
  }),
);

mediaAdminRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await requireDb();
    const row = await prisma.mediaAsset.findUnique({ where: { id: routeParam(req, 'id') } });
    if (!row) throw notFound('Media not found');
    await storage(row.driver).remove(row.storageKey);
    await prisma.mediaAsset.delete({ where: { id: row.id } });
    noContent(res);
  }),
);
