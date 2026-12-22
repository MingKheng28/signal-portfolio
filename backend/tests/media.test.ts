import { describe, expect, it } from 'vitest';
import { sniffMime } from '../src/routes/media.routes.js';
import { buildObjectKey, isSafeKey } from '../src/services/storage.service.js';

describe('sniffMime', () => {
  it('detects allowed types from file signatures', () => {
    expect(sniffMime(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0]))).toBe('image/png');
    expect(sniffMime(Buffer.from([0xff, 0xd8, 0xff, 0xe0]))).toBe('image/jpeg');
    expect(sniffMime(Buffer.from('GIF89a....'))).toBe('image/gif');
    expect(sniffMime(Buffer.from('RIFF\0\0\0\0WEBPVP8 '))).toBe('image/webp');
    expect(sniffMime(Buffer.from('%PDF-1.7\n'))).toBe('application/pdf');
  });

  it('rejects SVG, HTML and unknown bytes whatever the file is called', () => {
    expect(sniffMime(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>'))).toBeNull();
    expect(sniffMime(Buffer.from('<!doctype html><script>alert(1)</script>'))).toBeNull();
    expect(sniffMime(Buffer.alloc(16))).toBeNull();
  });
});

describe('storage keys', () => {
  it('builds dated, random keys with a cleaned extension', () => {
    const key = buildObjectKey('Ảnh đại diện.PNG', new Date(Date.UTC(2026, 11, 22)));
    expect(key).toMatch(/^media\/2026\/12\/[0-9a-f-]{36}\.png$/);
    expect(isSafeKey(key)).toBe(true);
    expect(buildObjectKey('no-extension')).toMatch(/^media\/\d{4}\/\d{2}\/[0-9a-f-]{36}$/);
  });

  it('refuses traversal and odd keys', () => {
    expect(isSafeKey('media/../../.env')).toBe(false);
    expect(isSafeKey('/etc/passwd')).toBe(false);
    expect(isSafeKey('media//x.png')).toBe(false);
    expect(isSafeKey('media/2026/12/a b.png')).toBe(false);
  });
});
