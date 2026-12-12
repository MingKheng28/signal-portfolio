import { rmSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const targets = [
  'frontend/.next',
  'frontend/out',
  'backend/dist',
  'frontend/tsconfig.tsbuildinfo',
  'backend/tsconfig.tsbuildinfo',
  'coverage',
  '.cache',
];

for (const target of targets) {
  const full = path.join(root, target);
  if (existsSync(full)) {
    rmSync(full, { recursive: true, force: true });
    console.log(`removed ${target}`);
  }
}
console.log('Clean complete. node_modules and generated CV exports were left intact.');
