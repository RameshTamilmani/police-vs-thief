# Optional GLB models

Drop the following files in this folder. The scene loads available models at startup and uses its existing procedural meshes wherever a file is missing or invalid, so the game runs before this folder contains any models.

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

Character assets should be rigged, face forward along local **+Z**, and stand on the ground plane at **Y = 0**. Police are turned to face **+X** and thieves to face **-X** in the game. Character scale is normalized to about 1.85 units tall (the EOD bot to about 1.15). The vault/storefront street-facing side and the van's front should also face local **+Z**. Environment models are fitted to their scene slots, so keep the model centered with its bottom at Y = 0.

## Animation clips

Use these clip names for automatic state changes:

- `Idle` — standing/ready pose
- `Walk` — normal movement (optional; `Run` is used if `Walk` is absent)
- `Run` — runner and fast movement
- `Attack` or `Shoot` — weapon attack
- `Hit` — taking damage or shield impact
- `Death` — defeat; plays once before the thief is removed

Names are matched case-insensitively, so names such as `Armature|Idle` are accepted. Assets without a matching clip remain static in their bind pose. Provide ordinary GLB files; Draco compression is not enabled by default.
