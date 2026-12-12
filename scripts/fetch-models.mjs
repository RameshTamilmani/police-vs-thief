import { mkdir, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const output = path.join(root, 'public', 'models');
const base = 'https://raw.githubusercontent.com/Hidencod/tge-assets/main/';
const assets = {
  police_officer: 'packs/mini-arena/character-soldier.glb',
  police_swat: 'packs/animated-characters-protagonists/cyborg-feminine.glb',
  eod_bot: 'packs/animated-characters-protagonists/cyborg-feminine.glb',
  thief_runner: 'packs/animated-characters-protagonists/criminal-masculine.glb',
  thief_gunner: 'packs/animated-characters-retro/human-male-a.glb',
  thief_breacher: 'packs/animated-characters-retro/zombie-male-a.glb',
  thief_saboteur: 'packs/animated-characters-retro/zombie-female-a.glb',
  getaway_van: 'packs/car-kit/van.glb',
  bank_vault: 'packs/prototype-kit/door-rotate.glb',
  city_storefront: 'packs/city-kit-commercial/building-a.glb',
};

await mkdir(output, { recursive: true });
const failures = [];
for (const [name, source] of Object.entries(assets)) {
  const destination = path.join(output, `${name}.glb`);
  try {
    const response = await fetch(`${base}${source}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length < 12 || bytes.readUInt32LE(0) !== 0x46546c67) {
      throw new Error('response is not a binary GLB (missing glTF magic header)');
    }
    if (bytes.readUInt32LE(8) !== bytes.length) throw new Error('GLB length header does not match downloaded size');
    await writeFile(destination, bytes);
    const file = await stat(destination);
    if (!file.size) throw new Error('downloaded file is empty');
    console.log(`OK ${name}.glb (${file.size} bytes) <- ${source}`);
  } catch (error) {
    await rm(destination, { force: true });
    failures.push(`${name}: ${error.message}`);
    console.error(`FAILED ${name}.glb: ${error.message}`);
  }
}

if (failures.length) {
  console.error(`\n${failures.length} model(s) unavailable; runtime procedural fallbacks remain active.`);
  process.exitCode = 1;
}
