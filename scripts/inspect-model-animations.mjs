import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const folder = fileURLToPath(new URL('../public/models/', import.meta.url));
for (const filename of (await readdir(folder)).filter((name) => name.endsWith('.glb')).sort()) {
  const file = path.join(folder, filename);
  const bytes = await readFile(file);
  if (bytes.length < 20 || bytes.readUInt32LE(0) !== 0x46546c67) {
    console.log(`${filename}: invalid GLB`);
    continue;
  }
  let offset = 12;
  let names = [];
  while (offset + 8 <= bytes.length) {
    const length = bytes.readUInt32LE(offset);
    const type = bytes.readUInt32LE(offset + 4);
    offset += 8;
    if (offset + length > bytes.length) break;
    if (type === 0x4e4f534a) {
      try {
        const json = JSON.parse(bytes.toString('utf8', offset, offset + length));
        names = (json.animations ?? []).map((clip) => clip.name ?? '(unnamed)');
      } catch {
        names = ['invalid JSON chunk'];
      }
      break;
    }
    offset += length;
  }
  console.log(`${filename}: ${names.length ? names.join(', ') : '(no animation clips)'}`);
}
