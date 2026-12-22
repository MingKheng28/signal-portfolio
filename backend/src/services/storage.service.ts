import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { Readable } from 'node:stream';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  NoSuchKey,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { env } from '../config/env.js';

export interface StoredObject {
  body: Readable;
  contentType?: string;
  contentLength?: number;
}

interface StorageDriver {
  readonly name: 'local' | 's3';
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  /** Resolves to null when the object does not exist. */
  get(key: string): Promise<StoredObject | null>;
  remove(key: string): Promise<void>;
}

/** Keys are generated server-side, but never trust one that reaches the filesystem. */
const SAFE_KEY = /^[a-z0-9][a-z0-9/_.-]*$/i;
export function isSafeKey(key: string): boolean {
  return SAFE_KEY.test(key) && !key.includes('..') && !key.includes('//');
}

export function buildObjectKey(originalName: string, now = new Date()): string {
  const ext = path
    .extname(originalName)
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, '')
    .slice(0, 10);
  const month = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
  return `media/${month}/${randomUUID()}${ext}`;
}

function localDriver(): StorageDriver {
  const root = path.resolve(env.UPLOAD_DIR);
  const resolve = (key: string) => {
    const full = path.resolve(root, key);
    if (!full.startsWith(root + path.sep)) throw new Error('Invalid storage key');
    return full;
  };
  return {
    name: 'local',
    async put(key, body) {
      const full = resolve(key);
      await mkdir(path.dirname(full), { recursive: true });
      await writeFile(full, body);
    },
    async get(key) {
      const full = resolve(key);
      const info = await stat(full).catch(() => null);
      if (!info?.isFile()) return null;
      return { body: createReadStream(full), contentLength: info.size };
    },
    async remove(key) {
      await rm(resolve(key), { force: true });
    },
  };
}

function s3Driver(): StorageDriver {
  const missing = (['S3_ENDPOINT', 'S3_BUCKET', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY'] as const).filter(
    (k) => !env[k],
  );
  if (missing.length) throw new Error(`STORAGE_DRIVER=s3 needs ${missing.join(', ')}`);

  const client = new S3Client({
    endpoint: env.S3_ENDPOINT,
    region: env.S3_REGION,
    forcePathStyle: env.S3_FORCE_PATH_STYLE,
    credentials: { accessKeyId: env.S3_ACCESS_KEY_ID, secretAccessKey: env.S3_SECRET_ACCESS_KEY },
  });
  const Bucket = env.S3_BUCKET;

  return {
    name: 's3',
    async put(Key, Body, ContentType) {
      await client.send(new PutObjectCommand({ Bucket, Key, Body, ContentType }));
    },
    async get(Key) {
      try {
        const out = await client.send(new GetObjectCommand({ Bucket, Key }));
        if (!out.Body) return null;
        return {
          body: out.Body as Readable,
          contentType: out.ContentType,
          contentLength: out.ContentLength,
        };
      } catch (err) {
        if (err instanceof NoSuchKey || (err as { name?: string }).name === 'NoSuchKey') return null;
        throw err;
      }
    },
    async remove(Key) {
      await client.send(new DeleteObjectCommand({ Bucket, Key }));
    },
  };
}

const drivers = new Map<string, StorageDriver>();
/** The configured driver, or the one a stored object was written with (MediaAsset.driver). */
export function storage(name: string = env.STORAGE_DRIVER): StorageDriver {
  const kind = name === 's3' ? 's3' : 'local';
  let d = drivers.get(kind);
  if (!d) {
    d = kind === 's3' ? s3Driver() : localDriver();
    drivers.set(kind, d);
  }
  return d;
}

/** Public URL for a stored key: the bucket/CDN when it is public, else the API file route. */
export function publicUrl(key: string, apiOrigin: string): string {
  if (env.S3_PUBLIC_BASE_URL && env.STORAGE_DRIVER === 's3')
    return `${env.S3_PUBLIC_BASE_URL.replace(/\/$/, '')}/${key}`;
  return `${apiOrigin}${env.API_PREFIX}/files/${key}`;
}
