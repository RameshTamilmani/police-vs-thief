# GLB models

The project includes a repeatable fetcher for these assets: run `npm run models:fetch` to refresh them and validate each GLB binary header and declared file length. The files are ready to load at startup; if a download is unavailable, the script removes that invalid target and the game continues with procedural fallbacks.

All source assets are Kenney models distributed under CC0 1.0 Universal through the [Tiny Game Engine model library](https://github.com/Hidencod/tge-assets), whose [license](https://github.com/Hidencod/tge-assets/blob/main/LICENSE) covers the source and converted GLBs. Model paths are mapped in `scripts/fetch-models.mjs`.

## Characters and vehicles

| Filename | Used for |
| --- | --- |
| `police_officer.glb` | Basic pistol, shotgun, and patrol officers |
| `police_swat.glb` | Heavy gunner, grenade specialist, and sniper |
| `eod_bot.glb` | Bomb squad unit |
| `thief_runner.glb` | Crowbar runner |
| `thief_gunner.glb` | Pistol/SMG raider, assault thief, and gadget carrier |
| `thief_breacher.glb` | Shield breacher |
| `thief_saboteur.glb` | C4 saboteur |
| `getaway_van.glb` | Getaway van |

## Environment

| Filename | Used for |
| --- | --- |
| `bank_vault.glb` | Bank vault facade |
| `city_storefront.glb` | Background storefront buildings |

The source pack has a smaller set of character models than the game's unit roster. Some target files intentionally share a source rig and receive a per-class material tint in `ModelRegistry`; the existing procedural character builder remains available as a fallback and for tool-specific silhouettes.

| Target files | Kenney source GLB |
| --- | --- |
| `police_officer.glb` | Mini Arena / `character-soldier.glb` |
| `police_swat.glb`, `eod_bot.glb` | Animated Characters Protagonists / `cyborg-feminine.glb` |
| `thief_runner.glb` | Animated Characters Protagonists / `criminal-masculine.glb` |
| `thief_gunner.glb` | Animated Characters Retro / `human-male-a.glb` |
| `thief_breacher.glb` | Animated Characters Retro / `zombie-male-a.glb` |
| `thief_saboteur.glb` | Animated Characters Retro / `zombie-female-a.glb` |
| `getaway_van.glb` | Car Kit / `van.glb` |
| `bank_vault.glb` | Prototype Kit / `door-rotate.glb` |
| `city_storefront.glb` | City Kit Commercial / `building-a.glb` |

Character assets should be rigged, face forward along local **+Z**, and stand on the ground plane at **Y = 0**. Police are turned to face **+X** and thieves to face **-X** in the game. Character scale is normalized to about 1.85 units tall (the EOD bot to about 1.15). The vault/storefront street-facing side and the van's front should also face local **+Z**. Environment models are fitted to their scene slots, so keep the model centered with its bottom at Y = 0.

## Animation clips

`npm run models:inspect` reads the GLB JSON chunks and prints the actual embedded clip names. The downloaded animated character assets currently contain `idle`, `walk`, `run`, `shoot`, `attack`, and `death`; the Mini Arena officer contains `idle`, `walk`, `sprint`, `die`, and `holding-both-shoot` (among other clips). The registry matches case-insensitively and also accepts common synonyms such as `Survey`, `Gallop`, `Punch`, and `Fall`.

Use these semantic states for automatic changes:

- `Idle` — standing/ready pose
- `Walk` — normal movement (optional; `Run` is used if `Walk` is absent)
- `Run` — runner and fast movement
- `Attack` or `Shoot` — weapon attack
- `Hit` — taking damage or shield impact
- `Death` — defeat; plays once before the thief is removed

Names are matched case-insensitively, including names such as `Armature|Idle`. Assets without a matching clip remain in their bind pose for that state. Draco compression is not enabled by default.
