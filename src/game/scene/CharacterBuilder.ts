import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { PoliceUnitType, ThiefUnitType } from '../../types';
import { THIEF_UNITS } from '../constants';
import type { ProceduralTextures } from '../textures/ProceduralTextures';

export type CharacterAnimationState = 'Idle' | 'Walk' | 'Run' | 'Shoot' | 'Attack' | 'Hit' | 'Death';

export type RigWeaponKind =
  | 'pistol'
  | 'rifle'
  | 'shotgun'
  | 'sniper'
  | 'heavy'
  | 'launcher'
  | 'melee'
  | 'shield'
  | 'dual'
  | 'none';

export interface CharacterAnimationRefs {
  /** Yawed body frame: police face +X, thieves face -X. */
  body?: THREE.Group;
  hipPivot?: THREE.Group;
  torsoPivot?: THREE.Group;
  headPivot?: THREE.Group;
  leftShoulder?: THREE.Group;
  rightShoulder?: THREE.Group;
  leftElbow?: THREE.Group;
  rightElbow?: THREE.Group;
  leftHand?: THREE.Group;
  rightHand?: THREE.Group;
  leftHip?: THREE.Group;
  rightHip?: THREE.Group;
  leftKnee?: THREE.Group;
  rightKnee?: THREE.Group;
  leftFoot?: THREE.Group;
  rightFoot?: THREE.Group;
  weaponMount?: THREE.Group;
  rotaryBarrelGroup?: THREE.Group;
  weaponGroup?: THREE.Object3D;
  muzzle?: THREE.Object3D;
  dish?: THREE.Object3D;
  clawArm?: THREE.Object3D;
  clawElbow?: THREE.Object3D;
  clawWrist?: THREE.Object3D;
  beacon?: THREE.Mesh;
  c4Light?: THREE.Mesh;
  laserBeam?: THREE.Mesh;
  aura?: THREE.Mesh;
  shieldMesh?: THREE.Mesh;
  sprite?: THREE.Sprite;
  unitType?: string;
  weaponKind?: RigWeaponKind;
  meleeCarrier?: boolean;
  faction?: 'police' | 'thief';
  /** World +X (police face +X, thieves face -X). */
  facingSign?: 1 | -1;
  animationPhase?: number;
  /** Heist vehicle visuals: wheels roll with motion and the chassis tips over on death. */
  vehicle?: boolean;
  wheels?: THREE.Object3D[];
  vehicleKind?: 'bike' | 'van';
  /** Per-instance materials that dissolve when the corpse clears. */
  fadeMaterials?: THREE.Material[];
  /** Standard materials that flash red on impact. */
  flashMaterials?: THREE.MeshStandardMaterial[];
}

export function setCharacterSurfaceTextures(textures: ProceduralTextures | null) {
  const assign = (material: THREE.MeshStandardMaterial, map?: THREE.Texture, roughness?: THREE.Texture, bump?: THREE.Texture, bumpScale = 0.035) => {
    material.map = map ?? null;
    material.roughnessMap = roughness ?? null;
    material.bumpMap = bump ?? null;
    material.bumpScale = bumpScale;
    material.needsUpdate = true;
  };
  assign(MAT.navyUniform, textures?.uniformMap, textures?.uniformRoughness, textures?.uniformBump);
  assign(MAT.darkNavy, textures?.uniformMap, textures?.uniformRoughness, textures?.uniformBump);
  assign(MAT.vest, textures?.vestMap, textures?.vestRoughness, textures?.vestBump, 0.045);
  assign(MAT.pouch, textures?.vestMap, textures?.vestRoughness, textures?.vestBump, 0.04);
  assign(MAT.swatArmor, textures?.vestMap, textures?.vestRoughness, textures?.vestBump, 0.035);
  assign(MAT.thiefPants, textures?.denimMap, textures?.denimRoughness, textures?.denimBump, 0.04);
  assign(MAT.thiefBrown, textures?.denimMap, textures?.denimRoughness, textures?.denimBump, 0.035);
  assign(MAT.thiefHoodie, textures?.uniformMap, textures?.uniformRoughness, textures?.uniformBump, 0.035);
  assign(MAT.balaclava, textures?.knitMap, textures?.knitRoughness, textures?.knitBump, 0.05);
  assign(MAT.gunMetal, textures?.gunMap, textures?.gunRoughness, textures?.gunBump, 0.02);
  assign(MAT.gunDark, textures?.gunMap, textures?.gunRoughness, textures?.gunBump, 0.018);
  assign(MAT.crowbarSteel, textures?.gunMap, textures?.gunRoughness, textures?.gunBump, 0.02);
  assign(MAT.boots, textures?.leatherMap, textures?.leatherRoughness, textures?.leatherBump, 0.025);
}

const MAT = {
  skin: new THREE.MeshStandardMaterial({ color: 0xe6b89c, roughness: 0.45, metalness: 0.1 }),
  navyUniform: new THREE.MeshStandardMaterial({ color: 0x142747, roughness: 0.62, metalness: 0.12 }),
  darkNavy: new THREE.MeshStandardMaterial({ color: 0x09172c, roughness: 0.42, metalness: 0.2 }),
  vest: new THREE.MeshStandardMaterial({ color: 0x1b2a3f, roughness: 0.58, metalness: 0.18 }),
  pouch: new THREE.MeshStandardMaterial({ color: 0x101d30, roughness: 0.62, metalness: 0.12 }),
  swatArmor: new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.45, metalness: 0.25 }),
  boots: new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.35, metalness: 0.2 }),
  sneakerWhite: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.15 }),
  sunglasses: new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.15, metalness: 0.85 }),
  gunMetal: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3, metalness: 0.85 }),
  gunDark: new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.8 }),
  woodStock: new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.48, metalness: 0.15 }),
  gold: new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.25,
    metalness: 0.85,
    emissive: 0xb45309,
    emissiveIntensity: 0.2,
  }),
  visor: new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.15,
    metalness: 0.75,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    transparent: true,
    opacity: 0.82,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
    side: THREE.DoubleSide,
  }),
  cyanGlow: new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    roughness: 0.2,
    metalness: 0.5,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.9,
  }),
  yellowBot: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4, metalness: 0.3 }),
  rubber: new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.75, metalness: 0.1 }),
  balaclava: new THREE.MeshStandardMaterial({ color: 0x101114, roughness: 0.7, metalness: 0.04 }),
  thiefBrown: new THREE.MeshStandardMaterial({ color: 0x37302b, roughness: 0.72, metalness: 0.04 }),
  thiefHoodie: new THREE.MeshStandardMaterial({ color: 0x22262a, roughness: 0.72, metalness: 0.04 }),
  thiefPants: new THREE.MeshStandardMaterial({ color: 0x252b32, roughness: 0.72, metalness: 0.04 }),
  stripedWhite: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.2 }),
  c4Red: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45, metalness: 0.2 }),
  crowbarSteel: new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.9 }),
  consoleWhite: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.4, metalness: 0.25 }),
  consoleGrey: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.45, metalness: 0.4 }),
};
Object.values(MAT).forEach((material) => { material.userData.sharedCharacterResource = true; });

let radarScreenMaterial: THREE.MeshStandardMaterial | null = null;

function getRadarScreenMaterial(): THREE.MeshStandardMaterial {
  if (radarScreenMaterial) return radarScreenMaterial;
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#04121b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const glow = ctx.createRadialGradient(256, 160, 8, 256, 160, 250);
  glow.addColorStop(0, '#0b5362');
  glow.addColorStop(1, '#04121b');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = 'rgba(34,211,238,.42)';
  ctx.lineWidth = 2;
  [52, 98, 146, 198].forEach((radius) => {
    ctx.beginPath();
    ctx.arc(256, 160, radius, 0, Math.PI * 2);
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.moveTo(256, 0); ctx.lineTo(256, 320);
  ctx.moveTo(0, 160); ctx.lineTo(512, 160);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(103,232,249,.65)';
  ctx.beginPath(); ctx.moveTo(256, 160); ctx.lineTo(420, 70); ctx.stroke();
  [[182, 112], [325, 218], [367, 122], [220, 235]].forEach(([x, y], index) => {
    ctx.fillStyle = index % 2 ? '#fb7185' : '#67e8f9';
    ctx.shadowColor = index % 2 ? '#fb7185' : '#67e8f9';
    ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;
  });
  ctx.fillStyle = '#a5f3fc';
  ctx.font = 'bold 19px monospace';
  ctx.fillText('PRECINCT / SECURE LINK', 18, 28);
  ctx.fillStyle = '#22d3ee';
  ctx.fillRect(20, 290, 90, 4);
  ctx.fillRect(118, 290, 46, 4);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  radarScreenMaterial = new THREE.MeshStandardMaterial({
    map: texture,
    emissiveMap: texture,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.9,
    metalness: 0.08,
    roughness: 0.24,
  });
  return radarScreenMaterial;
}

const POLICE_TYPES: readonly PoliceUnitType[] = [
  'basic_pistol', 'shotgun_officer', 'patrol_officer', 'heavy_gunner', 'grenade_launcher',
  'swat_sniper', 'laser_cannon', 'riot_shield', 'bomb_squad', 'shovel_tool',
  'taser_officer', 'cryo_enforcer', 'recon_drone', 'railgun_marksman',
  'flashbang_trooper', 'apc_gunner', 'dual_wielder', 'breach_shotgunner',
  'sentry_gunner', 'incendiary_trooper', 'supply_officer', 'mortar_operator',
];
const THIEF_TYPES: readonly ThiefUnitType[] = [
  'shiv_runner', 'smg_raider', 'assault_thief', 'riot_breacher', 'demolition_saboteur', 'gadget_carrier',
  'undead_shambler', 'giant_enforcer',
  'shadow_blinker', 'iron_juggernaut', 'plague_zombie', 'tesla_saboteur',
  'vault_cracker', 'syndicate_captain',
  'getaway_cyclist', 'armored_van_raider', 'bone_sprinter', 'toxic_bloater',
  'titan_colossus', 'warlord_goliath',
];

export function disposeCharacterBuilderResources() {
  setCharacterSurfaceTextures(null);
  radarScreenMaterial?.map?.dispose();
  radarScreenMaterial = null;
  gearSourceCache.forEach((material) => material.dispose());
  gearSourceCache.clear();
  gearGeometryCache.forEach((geometry) => geometry.dispose());
  gearGeometryCache.clear();
}

function enableShadows(group: THREE.Object3D) {
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = !obj.userData.contactShadow;
      obj.receiveShadow = !obj.userData.contactShadow;
    }
  });
}

function createContactShadow(radius = 0.56): THREE.Mesh {
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(radius, 32),
    new THREE.MeshBasicMaterial({ color: 0x080b10, transparent: true, opacity: 0.34, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.035;
  shadow.userData.contactShadow = true;
  return shadow;
}

const CHARACTER_SPRITE_SIZE = 512;
const spriteTextureCache = new Map<string, THREE.CanvasTexture>();
const portraitCanvasCache = new Map<string, HTMLCanvasElement>();
const portraitDataUrlCache = new Map<PoliceUnitType, string>();
const shadowGeometry = new THREE.CircleGeometry(0.43, 32);
const shadowMaterial = new THREE.MeshBasicMaterial({ color: 0x080b10, transparent: true, opacity: 0.36, depthWrite: false });
shadowGeometry.userData.sharedCharacterResource = true;
shadowMaterial.userData.sharedCharacterResource = true;
const HEALTH_BAR_WIDTH = 0.7;
const healthBarFrameGeometry = new THREE.PlaneGeometry(0.84, 0.16);
const healthBarTrackGeometry = new THREE.PlaneGeometry(0.72, 0.074);
const healthBarFillGeometry = new THREE.PlaneGeometry(HEALTH_BAR_WIDTH, 0.052);
const healthBarTickGeometry = new THREE.PlaneGeometry(0.011, 0.08);
const healthBarFrameMaterial = new THREE.MeshBasicMaterial({ color: 0x04070c, depthTest: false, depthWrite: false });
const healthBarTrackMaterial = new THREE.MeshBasicMaterial({ color: 0x1c2836, depthTest: false, depthWrite: false });
const healthBarTickMaterial = new THREE.MeshBasicMaterial({ color: 0x03060a, depthTest: false, depthWrite: false });
[healthBarFrameGeometry, healthBarTrackGeometry, healthBarFillGeometry, healthBarTickGeometry].forEach((geometry) => {
  geometry.userData.sharedCharacterResource = true;
});
[healthBarFrameMaterial, healthBarTrackMaterial, healthBarTickMaterial].forEach((material) => {
  material.userData.sharedCharacterResource = true;
});

function strokeShape(ctx: CanvasRenderingContext2D, color: string, width = 10) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

function outlinedPath(ctx: CanvasRenderingContext2D, path: Path2D, fill: string, line = '#111820', width = 9) {
  ctx.fillStyle = fill;
  ctx.fill(path);
  strokeShape(ctx, line, width);
  ctx.stroke(path);
}

function rounded(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string, line = '#111820', width = 8) {
  const path = new Path2D();
  path.roundRect(x, y, w, h, r);
  outlinedPath(ctx, path, fill, line, width);
}

type SpriteBuild = 'slim' | 'standard' | 'heavy';
type Headgear =
  | 'patrol_cap'
  | 'peaked_cap'
  | 'campaign_hat'
  | 'juggernaut'
  | 'gas_mask'
  | 'ghillie'
  | 'plasma'
  | 'riot'
  | 'hardhat'
  | 'hood'
  | 'flat_cap'
  | 'tactical'
  | 'welder'
  | 'demo_hardhat'
  | 'back_cap'
  | 'brute_helm'
  | 'zombie_hair';
type FaceMask = 'none' | 'shades' | 'bandana' | 'domino' | 'visor' | 'goggles' | 'welder' | 'respirator' | 'undead' | 'ski';
type PantsPattern = 'stripe' | 'camo' | 'reflective' | 'torn';
type TorsoPattern = 'plates' | 'bandolier' | 'hi_vis' | 'camo' | 'leather' | 'hoodie' | 'tech' | 'tattered';

interface CharacterSpec {
  outfit: string;
  outfitShade: string;
  pants: string;
  pantsShade: string;
  vest: string;
  vestShade: string;
  accent: string;
  accent2: string;
  boots: string;
  belt: string;
  skin: string;
  build: SpriteBuild;
  headgear: Headgear;
  mask: FaceMask;
  pantsPattern?: PantsPattern;
  torsoPattern?: TorsoPattern;
}

const POLICE_SPRITES: Record<PoliceUnitType, CharacterSpec> = {
  basic_pistol: {
    outfit: '#1d4d80', outfitShade: '#0f2b48', pants: '#10263f', pantsShade: '#07131f', vest: '#2f6390', vestShade: '#1c4062',
    accent: '#f6c453', accent2: '#dbeafe', boots: '#070c13', belt: '#0a1523', skin: '#d6a07c', build: 'standard',
    headgear: 'patrol_cap', mask: 'none',
  },
  shotgun_officer: {
    outfit: '#55432d', outfitShade: '#332719', pants: '#3a3024', pantsShade: '#241d15', vest: '#7b5d38', vestShade: '#59411f',
    accent: '#f2b45f', accent2: '#e7d3a6', boots: '#211a12', belt: '#2f261a', skin: '#d6a07c', build: 'standard',
    headgear: 'campaign_hat', mask: 'none',
  },
  patrol_officer: {
    outfit: '#10476f', outfitShade: '#082b45', pants: '#0a2b44', pantsShade: '#051b2b', vest: '#f2c230', vestShade: '#c99711',
    accent: '#e8f6ff', accent2: '#ffd84d', boots: '#08121c', belt: '#0c2033', skin: '#d6a07c', build: 'standard',
    headgear: 'peaked_cap', mask: 'none', torsoPattern: 'hi_vis', pantsPattern: 'reflective',
  },
  heavy_gunner: {
    outfit: '#26425f', outfitShade: '#152a40', pants: '#152a3f', pantsShade: '#0b1828', vest: '#35506e', vestShade: '#21384f',
    accent: '#e04b3f', accent2: '#9fb1c1', boots: '#0a0e13', belt: '#0f151c', skin: '#c89774', build: 'heavy',
    headgear: 'juggernaut', mask: 'visor', torsoPattern: 'plates',
  },
  grenade_launcher: {
    outfit: '#4a5536', outfitShade: '#2d3520', pants: '#303826', pantsShade: '#1d2417', vest: '#5f6e40', vestShade: '#404b29',
    accent: '#f59e0b', accent2: '#d6dfb4', boots: '#1a1e15', belt: '#242b1b', skin: '#d6a07c', build: 'standard',
    headgear: 'gas_mask', mask: 'respirator', torsoPattern: 'bandolier',
  },
  swat_sniper: {
    outfit: '#12191f', outfitShade: '#0a0e12', pants: '#0c1116', pantsShade: '#070a0d', vest: '#1d2832', vestShade: '#121a21',
    accent: '#ef4444', accent2: '#526441', boots: '#070a0c', belt: '#0c1116', skin: '#c89774', build: 'standard',
    headgear: 'ghillie', mask: 'shades',
  },
  laser_cannon: {
    outfit: '#e3ebf2', outfitShade: '#b7c5d2', pants: '#aebdca', pantsShade: '#7d8f9e', vest: '#f8fbfd', vestShade: '#cad8e4',
    accent: '#22d3ee', accent2: '#0ea5e9', boots: '#26313b', belt: '#556775', skin: '#d6a07c', build: 'standard',
    headgear: 'plasma', mask: 'visor', torsoPattern: 'tech',
  },
  riot_shield: {
    outfit: '#2a5d8a', outfitShade: '#173a59', pants: '#122c45', pantsShade: '#081a2b', vest: '#3d7aa8', vestShade: '#275776',
    accent: '#38bdf8', accent2: '#e2e8f0', boots: '#081019', belt: '#0b1d2d', skin: '#d6a07c', build: 'heavy',
    headgear: 'riot', mask: 'visor',
  },
  bomb_squad: {
    outfit: '#d9a21b', outfitShade: '#8f6810', pants: '#2c3238', pantsShade: '#171c21', vest: '#e0ae25', vestShade: '#9c7414',
    accent: '#ef4444', accent2: '#fde68a', boots: '#14181c', belt: '#20262c', skin: '#d6a07c', build: 'heavy',
    headgear: 'juggernaut', mask: 'visor',
  },
  spike_strip: {
    outfit: '#475569', outfitShade: '#2f3b48', pants: '#334155', pantsShade: '#1e293b', vest: '#64748b', vestShade: '#475569',
    accent: '#fbbf24', accent2: '#e2e8f0', boots: '#0f172a', belt: '#1e293b', skin: '#d6a07c', build: 'heavy',
    headgear: 'hardhat', mask: 'goggles', torsoPattern: 'hi_vis',
  },
  shovel_tool: {
    outfit: '#e57922', outfitShade: '#a55212', pants: '#29323c', pantsShade: '#161c23', vest: '#f59e0b', vestShade: '#c27405',
    accent: '#fde68a', accent2: '#9ca3af', boots: '#1a1f26', belt: '#222a33', skin: '#d6a07c', build: 'standard',
    headgear: 'hardhat', mask: 'none', torsoPattern: 'hi_vis', pantsPattern: 'reflective',
  },
  taser_officer: {
    outfit: '#0f3f57', outfitShade: '#082a3b', pants: '#0b2735', pantsShade: '#061821', vest: '#0e7490', vestShade: '#075e73',
    accent: '#67e8f9', accent2: '#e0f2fe', boots: '#08141c', belt: '#0b2230', skin: '#d6a07c', build: 'standard',
    headgear: 'tactical', mask: 'visor', torsoPattern: 'tech',
  },
  cryo_enforcer: {
    outfit: '#1e3a5f', outfitShade: '#12263f', pants: '#1b2f47', pantsShade: '#101d2c', vest: '#dbeafe', vestShade: '#93c5fd',
    accent: '#7dd3fc', accent2: '#f8fafc', boots: '#d7e5ef', belt: '#4b6b86', skin: '#d6a07c', build: 'standard',
    headgear: 'campaign_hat', mask: 'goggles', torsoPattern: 'hi_vis', pantsPattern: 'reflective',
  },
  recon_drone: {
    outfit: '#3b2d55', outfitShade: '#251b38', pants: '#2a2139', pantsShade: '#191324', vest: '#4c3a6b', vestShade: '#33264a',
    accent: '#a78bfa', accent2: '#67e8f9', boots: '#150f20', belt: '#231a33', skin: '#d6a07c', build: 'standard',
    headgear: 'back_cap', mask: 'goggles', torsoPattern: 'tech',
  },
  railgun_marksman: {
    outfit: '#2a2440', outfitShade: '#19142a', pants: '#211c33', pantsShade: '#130f1f', vest: '#4338ca', vestShade: '#312e81',
    accent: '#c4b5fd', accent2: '#e9d5ff', boots: '#0d0b16', belt: '#1d1830', skin: '#c89774', build: 'heavy',
    headgear: 'juggernaut', mask: 'visor', torsoPattern: 'plates',
  },
  flashbang_trooper: {
    outfit: '#333f4d', outfitShade: '#202a35', pants: '#26313c', pantsShade: '#161e26', vest: '#facc15', vestShade: '#a16207',
    accent: '#fde047', accent2: '#e2e8f0', boots: '#0d1319', belt: '#1a222b', skin: '#d6a07c', build: 'standard',
    headgear: 'gas_mask', mask: 'respirator', torsoPattern: 'bandolier',
  },
  apc_gunner: {
    outfit: '#3d454f', outfitShade: '#262d35', pants: '#2a3138', pantsShade: '#191e24', vest: '#4b5563', vestShade: '#333b45',
    accent: '#f59e0b', accent2: '#cbd5e1', boots: '#0e1216', belt: '#1c2229', skin: '#c89774', build: 'heavy',
    headgear: 'juggernaut', mask: 'visor', torsoPattern: 'plates',
  },
  dual_wielder: {
    outfit: '#4a3a28', outfitShade: '#2e2318', pants: '#2f2a24', pantsShade: '#1c1814', vest: '#6b5133', vestShade: '#4a3721',
    accent: '#f2c14e', accent2: '#e7d3a6', boots: '#171310', belt: '#2b2117', skin: '#d6a07c', build: 'standard',
    headgear: 'campaign_hat', mask: 'shades', torsoPattern: 'leather',
  },
  breach_shotgunner: {
    outfit: '#3a4634', outfitShade: '#232c1f', pants: '#2c3527', pantsShade: '#1b2118', vest: '#46543d', vestShade: '#2f3a29',
    accent: '#f97316', accent2: '#a3b18a', boots: '#12150f', belt: '#222a1c', skin: '#c89774', build: 'heavy',
    headgear: 'tactical', mask: 'visor', torsoPattern: 'camo', pantsPattern: 'camo',
  },
  sentry_gunner: {
    outfit: '#343a36', outfitShade: '#20241f', pants: '#262b27', pantsShade: '#161a17', vest: '#3f4741', vestShade: '#2a302b',
    accent: '#2dd4bf', accent2: '#9ca3af', boots: '#101310', belt: '#1d211d', skin: '#c89774', build: 'heavy',
    headgear: 'brute_helm', mask: 'visor', torsoPattern: 'plates',
  },
  incendiary_trooper: {
    outfit: '#5b3220', outfitShade: '#3a1f13', pants: '#3a2b22', pantsShade: '#241a14', vest: '#f97316', vestShade: '#c2410c',
    accent: '#fdba74', accent2: '#fde68a', boots: '#1a120d', belt: '#2e2118', skin: '#d6a07c', build: 'standard',
    headgear: 'demo_hardhat', mask: 'goggles', torsoPattern: 'hi_vis', pantsPattern: 'reflective',
  },
  supply_officer: {
    outfit: '#4c5634', outfitShade: '#313821', pants: '#333a27', pantsShade: '#202518', vest: '#c9d94a', vestShade: '#8f9c1f',
    accent: '#d9f99d', accent2: '#e2e8f0', boots: '#14170f', belt: '#242a1a', skin: '#d6a07c', build: 'standard',
    headgear: 'flat_cap', mask: 'none', torsoPattern: 'hi_vis',
  },
  mortar_operator: {
    outfit: '#3c443d', outfitShade: '#262c26', pants: '#2d332d', pantsShade: '#1c211c', vest: '#4a534a', vestShade: '#333a33',
    accent: '#fbbf24', accent2: '#a8b0a8', boots: '#101310', belt: '#202620', skin: '#c89774', build: 'standard',
    headgear: 'tactical', mask: 'goggles', torsoPattern: 'bandolier',
  },
};

// Heist-crew identity: black/charcoal streetwear with crimson hoods, white
// sneakers, ski masks and soft hoodies - deliberately nothing like the navy,
// high-vis and hard armor plates of the police faction.
const THIEF_SPRITES: Record<ThiefUnitType, CharacterSpec> = {
  shiv_runner: {
    outfit: '#7f1d1d', outfitShade: '#450a0a', pants: '#1d2126', pantsShade: '#101317', vest: '#3f0d0d', vestShade: '#2a0808',
    accent: '#ef4444', accent2: '#f5f5f5', boots: '#e2e8f0', belt: '#14171b', skin: '#c99774', build: 'slim',
    headgear: 'hood', mask: 'bandana', torsoPattern: 'hoodie', pantsPattern: 'stripe',
  },
  smg_raider: {
    outfit: '#3a302a', outfitShade: '#221c18', pants: '#2a2f37', pantsShade: '#191d23', vest: '#46372a', vestShade: '#2d2319',
    accent: '#d6a15c', accent2: '#e5e7eb', boots: '#d8dee6', belt: '#211a12', skin: '#c99774', build: 'standard',
    headgear: 'flat_cap', mask: 'ski', torsoPattern: 'leather', pantsPattern: 'torn',
  },
  assault_thief: {
    outfit: '#262a31', outfitShade: '#14171c', pants: '#1b1f25', pantsShade: '#101216', vest: '#323840', vestShade: '#1d2228',
    accent: '#ef4444', accent2: '#f87171', boots: '#c9cfd6', belt: '#101215', skin: '#c99774', build: 'standard',
    headgear: 'flat_cap', mask: 'ski', torsoPattern: 'hoodie', pantsPattern: 'torn',
  },
  riot_breacher: {
    outfit: '#1a1d22', outfitShade: '#0d0f12', pants: '#101216', pantsShade: '#08090b', vest: '#24282e', vestShade: '#14171b',
    accent: '#f59e0b', accent2: '#94a3b8', boots: '#0b0e11', belt: '#121519', skin: '#c99774', build: 'heavy',
    headgear: 'welder', mask: 'welder', torsoPattern: 'leather',
  },
  demolition_saboteur: {
    outfit: '#7f1d1d', outfitShade: '#450a0a', pants: '#2a2222', pantsShade: '#171213', vest: '#b91c1c', vestShade: '#7f1d1d',
    accent: '#fde047', accent2: '#e2e8f0', boots: '#cbd5e1', belt: '#2a1a1a', skin: '#c99774', build: 'standard',
    headgear: 'demo_hardhat', mask: 'goggles', torsoPattern: 'bandolier', pantsPattern: 'torn',
  },
  gadget_carrier: {
    outfit: '#30353c', outfitShade: '#1b1f23', pants: '#232730', pantsShade: '#15181d', vest: '#3d434c', vestShade: '#252a31',
    accent: '#a3e635', accent2: '#d9f99d', boots: '#e2e8f0', belt: '#171a1e', skin: '#c99774', build: 'slim',
    headgear: 'back_cap', mask: 'ski', torsoPattern: 'hoodie', pantsPattern: 'torn',
  },
  undead_shambler: {
    outfit: '#5f6b46', outfitShade: '#3c452b', pants: '#3b3a33', pantsShade: '#25251f', vest: '#4a5a35', vestShade: '#303c22',
    accent: '#a3e635', accent2: '#d9f99d', boots: '#2b2a24', belt: '#27281f', skin: '#9dbf86', build: 'standard',
    headgear: 'zombie_hair', mask: 'undead', torsoPattern: 'tattered', pantsPattern: 'torn',
  },
  giant_enforcer: {
    outfit: '#1e2126', outfitShade: '#101215', pants: '#171a1f', pantsShade: '#0d0f12', vest: '#2c3036', vestShade: '#1a1d21',
    accent: '#ef4444', accent2: '#f97316', boots: '#0b0d10', belt: '#0e1013', skin: '#8d6b52', build: 'heavy',
    headgear: 'hood', mask: 'ski', torsoPattern: 'hoodie', pantsPattern: 'torn',
  },
  shadow_blinker: {
    outfit: '#4a2585', outfitShade: '#2c1450', pants: '#2f1a52', pantsShade: '#1b0f30', vest: '#4c1d95', vestShade: '#33146b',
    accent: '#c084fc', accent2: '#e9d5ff', boots: '#120a20', belt: '#241340', skin: '#9f7aea', build: 'slim',
    headgear: 'hood', mask: 'visor', torsoPattern: 'tech',
  },
  iron_juggernaut: {
    outfit: '#2a2e34', outfitShade: '#181b1f', pants: '#1e2126', pantsShade: '#111316', vest: '#3a3f47', vestShade: '#23272d',
    accent: '#f97316', accent2: '#a8a29e', boots: '#0b0d10', belt: '#141619', skin: '#8d6b52', build: 'heavy',
    headgear: 'brute_helm', mask: 'respirator', torsoPattern: 'plates',
  },
  plague_zombie: {
    outfit: '#3f4a33', outfitShade: '#262e1d', pants: '#33352b', pantsShade: '#1f211a', vest: '#4d5c35', vestShade: '#313c21',
    accent: '#84cc16', accent2: '#bef264', boots: '#24251e', belt: '#272a1e', skin: '#8fae6f', build: 'standard',
    headgear: 'zombie_hair', mask: 'undead', torsoPattern: 'tattered', pantsPattern: 'torn',
  },
  tesla_saboteur: {
    outfit: '#272b31', outfitShade: '#15181b', pants: '#1a1d22', pantsShade: '#0f1114', vest: '#343940', vestShade: '#1f2328',
    accent: '#22d3ee', accent2: '#cffafe', boots: '#cbd5e1', belt: '#101317', skin: '#c99774', build: 'standard',
    headgear: 'hood', mask: 'ski', torsoPattern: 'tech', pantsPattern: 'torn',
  },
  vault_cracker: {
    outfit: '#8a3a12', outfitShade: '#54230a', pants: '#3a2a23', pantsShade: '#241914', vest: '#6b2a0e', vestShade: '#461c09',
    accent: '#fdba74', accent2: '#a8a29e', boots: '#17110d', belt: '#2c1d14', skin: '#a87c5c', build: 'heavy',
    headgear: 'welder', mask: 'welder', torsoPattern: 'leather', pantsPattern: 'torn',
  },
  syndicate_captain: {
    outfit: '#1a1d22', outfitShade: '#0d0f11', pants: '#14161a', pantsShade: '#0b0c0e', vest: '#262a30', vestShade: '#171a1e',
    accent: '#dc2626', accent2: '#e5e7eb', boots: '#050607', belt: '#0b0c0e', skin: '#c99774', build: 'standard',
    headgear: 'flat_cap', mask: 'shades', torsoPattern: 'leather',
  },
  getaway_cyclist: {
    outfit: '#7c2d12', outfitShade: '#4a1a08', pants: '#1f2937', pantsShade: '#111827', vest: '#b45309', vestShade: '#78350f',
    accent: '#fbbf24', accent2: '#e5e7eb', boots: '#111827', belt: '#1f2937', skin: '#c99774', build: 'slim',
    headgear: 'flat_cap', mask: 'goggles', torsoPattern: 'leather', pantsPattern: 'stripe',
  },
  armored_van_raider: {
    outfit: '#44403c', outfitShade: '#292524', pants: '#3f3f46', pantsShade: '#27272a', vest: '#57534e', vestShade: '#3f3f46',
    accent: '#f59e0b', accent2: '#a8a29e', boots: '#1c1917', belt: '#292524', skin: '#c99774', build: 'heavy',
    headgear: 'brute_helm', mask: 'visor', torsoPattern: 'plates',
  },
  bone_sprinter: {
    outfit: '#5b5b45', outfitShade: '#3a3a2b', pants: '#4a4436', pantsShade: '#2f2b22', vest: '#6b6b4f', vestShade: '#44442f',
    accent: '#facc15', accent2: '#e7e5e4', boots: '#2a2620', belt: '#33301f', skin: '#d6d3b4', build: 'slim',
    headgear: 'zombie_hair', mask: 'undead', torsoPattern: 'tattered', pantsPattern: 'torn',
  },
  toxic_bloater: {
    outfit: '#365314', outfitShade: '#1c2d09', pants: '#2f3a1a', pantsShade: '#1d2410', vest: '#4d7c0f', vestShade: '#2f4d09',
    accent: '#a3e635', accent2: '#d9f99d', boots: '#1f2412', belt: '#28330f', skin: '#8bab5a', build: 'heavy',
    headgear: 'zombie_hair', mask: 'undead', torsoPattern: 'tattered', pantsPattern: 'torn',
  },
  titan_colossus: {
    outfit: '#3f3f46', outfitShade: '#27272a', pants: '#2f3037', pantsShade: '#1b1c20', vest: '#52525b', vestShade: '#333338',
    accent: '#f97316', accent2: '#d4d4d8', boots: '#17171a', belt: '#202023', skin: '#a1795c', build: 'heavy',
    headgear: 'brute_helm', mask: 'respirator', torsoPattern: 'plates', pantsPattern: 'torn',
  },
  warlord_goliath: {
    outfit: '#292524', outfitShade: '#171310', pants: '#1f1d1a', pantsShade: '#100e0c', vest: '#44403c', vestShade: '#292524',
    accent: '#dc2626', accent2: '#fbbf24', boots: '#0c0a09', belt: '#1c1917', skin: '#8d6b52', build: 'heavy',
    headgear: 'brute_helm', mask: 'shades', torsoPattern: 'plates', pantsPattern: 'torn',
  },
};

// Night-street finishing pass: indigo ambient shading plus an offset silhouette
// rim light so each sprite reads crisply against the dark wet asphalt. Cool
// moon-blue rims for police, warm amber rims for the thieves.
function applyNightSpriteLighting(ctx: CanvasRenderingContext2D, faction: 'police' | 'thief') {
  const size = CHARACTER_SPRITE_SIZE;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalCompositeOperation = 'source-atop';

  const ambient = ctx.createLinearGradient(0, 0, size, size);
  if (faction === 'police') {
    ambient.addColorStop(0, 'rgba(126,166,240,0.17)');
    ambient.addColorStop(0.5, 'rgba(18,28,52,0.06)');
    ambient.addColorStop(1, 'rgba(2,5,12,0.32)');
  } else {
    ambient.addColorStop(0, 'rgba(150,116,196,0.14)');
    ambient.addColorStop(0.5, 'rgba(28,18,24,0.06)');
    ambient.addColorStop(1, 'rgba(4,3,8,0.34)');
  }
  ctx.fillStyle = ambient;
  ctx.fillRect(0, 0, size, size);

  // Soft top-light sheen on shoulders/helmets.
  const sheen = ctx.createLinearGradient(0, size * 0.18, 0, size * 0.52);
  sheen.addColorStop(0, faction === 'police' ? 'rgba(198,222,255,0.18)' : 'rgba(255,214,160,0.14)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, size, size);

  // Offset silhouette copy rendered under the figure: only its blurred shadow
  // spills past the edges, producing a clean rim glow.
  ctx.globalCompositeOperation = 'destination-over';
  ctx.shadowColor = faction === 'police' ? 'rgba(132,186,255,0.95)' : 'rgba(255,172,84,0.9)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetX = faction === 'police' ? 5 : -5;
  ctx.shadowOffsetY = -4;
  ctx.drawImage(ctx.canvas, 0, 0);
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.globalCompositeOperation = 'source-over';
}

function drawCharacterSprite(type: PoliceUnitType | ThiefUnitType, faction: 'police' | 'thief'): HTMLCanvasElement {
  const key = `${faction}:${type}`;
  const cached = portraitCanvasCache.get(key);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = CHARACTER_SPRITE_SIZE;
  canvas.height = CHARACTER_SPRITE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  if (faction === 'thief') {
    ctx.translate(CHARACTER_SPRITE_SIZE, 0);
    ctx.scale(-1, 1); // Thieves face left while police face right.
  }

  const isPolice = faction === 'police';
  const spec = isPolice ? POLICE_SPRITES[type as PoliceUnitType] : THIEF_SPRITES[type as ThiefUnitType];
  const outline = '#080d13';

  if (isPolice && type === 'bomb_squad') {
    drawBombSquadRobot(ctx, outline);
  } else {
    drawSpriteBackGear(ctx, spec, type, isPolice, outline);
    drawSpriteLegs(ctx, spec, outline);
    drawSpriteTorso(ctx, spec, isPolice, outline);
    if (isPolice) drawPoliceFace(ctx, spec, outline);
    else drawThiefFace(ctx, spec, outline);
    drawSpriteHeadgear(ctx, spec, isPolice, outline);
    if (isPolice) drawPoliceWeapon(ctx, type as PoliceUnitType, outline, spec.accent);
    else drawThiefWeapon(ctx, type as ThiefUnitType, outline, spec.accent);
  }

  applyNightSpriteLighting(ctx, faction);

  portraitCanvasCache.set(key, canvas);
  return canvas;
}

function drawBombSquadRobot(ctx: CanvasRenderingContext2D, outline: string) {
  // Heavy EOD tracked robot with hazard plating, camera mast and a hydraulic claw.
  rounded(ctx, 128, 352, 250, 80, 32, '#2b3035', outline, 12);
  for (let x = 158; x < 360; x += 46) {
    ctx.beginPath(); ctx.arc(x, 392, 19, 0, Math.PI * 2); ctx.fillStyle = '#79858e'; ctx.fill();
    ctx.beginPath(); ctx.arc(x, 392, 8, 0, Math.PI * 2); ctx.fillStyle = '#31383e'; ctx.fill();
  }
  const hull = new Path2D();
  hull.moveTo(154, 344); hull.lineTo(152, 262); hull.quadraticCurveTo(162, 236, 196, 232);
  hull.lineTo(300, 232); hull.quadraticCurveTo(338, 240, 344, 274); hull.lineTo(344, 344); hull.closePath();
  outlinedPath(ctx, hull, '#d9a21b', outline, 13);
  for (let i = 0; i < 4; i++) {
    ctx.save();
    ctx.beginPath(); ctx.rect(162, 250 + i * 22, 172, 12); ctx.clip();
    ctx.fillStyle = i % 2 === 0 ? '#f5c53b' : '#262b31';
    for (let x = 150; x < 350; x += 26) {
      ctx.beginPath();
      ctx.moveTo(x, 250 + i * 22); ctx.lineTo(x + 14, 250 + i * 22);
      ctx.lineTo(x + 26, 262 + i * 22); ctx.lineTo(x + 12, 262 + i * 22);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  rounded(ctx, 188, 300, 120, 42, 12, '#3c454d', outline, 8);
  rounded(ctx, 198, 310, 42, 20, 6, '#17212a', outline, 4);
  rounded(ctx, 250, 310, 46, 20, 6, '#17212a', outline, 4);
  ctx.beginPath(); ctx.arc(255, 262, 17, 0, Math.PI * 2); ctx.fillStyle = '#49e4f5'; ctx.fill();
  ctx.strokeStyle = '#0b2d33'; ctx.lineWidth = 5; ctx.stroke();
  ctx.fillStyle = '#1c252d'; ctx.fillRect(240, 136, 24, 100);
  ctx.beginPath(); ctx.arc(250, 126, 42, 0, Math.PI * 2); ctx.fillStyle = '#333c44'; ctx.fill();
  ctx.strokeStyle = outline; ctx.lineWidth = 11; ctx.stroke();
  rounded(ctx, 226, 112, 56, 26, 9, '#55e5f4', '#09252b', 6);
  ctx.beginPath(); ctx.arc(250, 125, 8, 0, Math.PI * 2); ctx.fillStyle = '#e9fffd'; ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.beginPath(); ctx.arc(304, 250, 10, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = outline; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(302, 250); ctx.lineTo(312, 183);
  ctx.strokeStyle = outline; ctx.lineWidth = 10; ctx.stroke(); ctx.strokeStyle = '#9aa7b1'; ctx.lineWidth = 5; ctx.stroke();
  // Articulated rescue claw.
  ctx.beginPath(); ctx.moveTo(330, 306); ctx.lineTo(394, 268); ctx.lineTo(432, 284); ctx.lineTo(470, 246);
  ctx.strokeStyle = outline; ctx.lineWidth = 30; ctx.stroke();
  ctx.strokeStyle = '#d9a91f'; ctx.lineWidth = 18; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(462, 242); ctx.lineTo(494, 220); ctx.lineTo(500, 250);
  ctx.moveTo(462, 242); ctx.lineTo(499, 270);
  ctx.strokeStyle = '#4e5b64'; ctx.lineWidth = 12; ctx.stroke();
  ctx.beginPath(); ctx.arc(470, 246, 9, 0, Math.PI * 2); ctx.fillStyle = '#2a3238'; ctx.fill();
}

function drawSpriteBackGear(
  ctx: CanvasRenderingContext2D,
  spec: CharacterSpec,
  type: PoliceUnitType | ThiefUnitType,
  isPolice: boolean,
  outline: string
) {
  if (isPolice && type === 'heavy_gunner') {
    rounded(ctx, 164, 192, 54, 106, 15, '#18222c', outline, 8);
    rounded(ctx, 172, 206, 38, 74, 8, '#2a3641', outline, 5);
    ctx.fillStyle = spec.accent;
    ctx.fillRect(176, 216, 30, 8);
    ctx.fillRect(176, 250, 30, 8);
    ctx.strokeStyle = '#5b6874'; ctx.lineWidth = 6;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(194, 228 + i * 9, 3.4, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (isPolice && type === 'swat_sniper') {
    const cloak = new Path2D();
    cloak.moveTo(224, 166); cloak.lineTo(184, 196); cloak.lineTo(164, 254); cloak.lineTo(174, 320);
    cloak.lineTo(198, 306); cloak.lineTo(208, 340); cloak.lineTo(228, 308); cloak.lineTo(246, 332);
    cloak.lineTo(256, 294); cloak.lineTo(322, 316); cloak.lineTo(330, 250); cloak.lineTo(310, 188);
    outlinedPath(ctx, cloak, '#42542f', outline, 9);
    ctx.strokeStyle = '#66794a'; ctx.lineWidth = 7;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(190 + i * 17, 200 + (i % 3) * 12);
      ctx.lineTo(182 + i * 17, 300 + (i % 2) * 22);
      ctx.stroke();
    }
  } else if (isPolice && type === 'laser_cannon') {
    rounded(ctx, 176, 188, 56, 108, 17, '#dde7ef', outline, 8);
    rounded(ctx, 186, 198, 36, 88, 10, '#9fb1c0', outline, 4);
    for (let i = 0; i < 3; i++) {
      rounded(ctx, 190, 210 + i * 24, 28, 10, 5, spec.accent, '#0b4550', 4);
    }
  } else if (!isPolice && type === 'gadget_carrier') {
    rounded(ctx, 166, 182, 62, 124, 17, '#3d4725', outline, 9);
    rounded(ctx, 176, 196, 42, 82, 10, '#2b331b', outline, 5);
    ctx.beginPath(); ctx.moveTo(232, 200); ctx.lineTo(242, 96);
    ctx.strokeStyle = outline; ctx.lineWidth = 9; ctx.stroke();
    ctx.strokeStyle = '#b6c98c'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(242, 94, 8, 0, Math.PI * 2); ctx.fillStyle = spec.accent2; ctx.fill();
    ctx.fillStyle = spec.accent;
    ctx.fillRect(182, 246, 30, 8);
    ctx.fillRect(182, 278, 30, 8);
  } else if (!isPolice && type === 'demolition_saboteur') {
    rounded(ctx, 172, 198, 54, 94, 14, '#7f1d1d', outline, 8);
    for (let i = 0; i < 4; i++) {
      rounded(ctx, 180, 208 + i * 19, 38, 11, 4, '#ef4444', '#4c0d0d', 3);
    }
    ctx.beginPath(); ctx.moveTo(180, 198); ctx.quadraticCurveTo(198, 168, 224, 190);
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 6; ctx.stroke();
  } else if (!isPolice && type === 'assault_thief') {
    rounded(ctx, 178, 198, 44, 94, 12, '#2a3422', outline, 8);
    rounded(ctx, 186, 210, 28, 64, 7, '#202819', outline, 4);
  } else if (!isPolice && type === 'riot_breacher') {
    rounded(ctx, 160, 196, 48, 98, 12, '#1a1f24', outline, 8);
  }
}

function drawSpriteLegs(ctx: CanvasRenderingContext2D, spec: CharacterSpec, outline: string) {
  const heavy = spec.build === 'heavy';
  const slim = spec.build === 'slim';
  const legWidth = heavy ? 84 : slim ? 60 : 70;
  const leftX = heavy ? 178 : slim ? 210 : 195;
  const rightX = heavy ? 276 : slim ? 282 : 274;
  const legTop = heavy ? 312 : 322;

  rounded(ctx, leftX, legTop, legWidth, 131, 24, spec.pants, outline, 11);
  rounded(ctx, rightX, legTop - 6, legWidth, 137, 24, spec.pants, outline, 11);
  if (spec.pantsPattern === 'stripe') {
    ctx.fillStyle = spec.accent2;
    ctx.fillRect(leftX + 6, legTop + 18, 9, 94);
    ctx.fillRect(rightX + legWidth - 15, legTop + 10, 9, 98);
  } else if (spec.pantsPattern === 'camo') {
    ctx.fillStyle = spec.pantsShade;
    [[leftX + 12, legTop + 30, 24, 16], [leftX + 34, legTop + 78, 22, 14],
      [rightX + 14, legTop + 16, 20, 15], [rightX + 30, legTop + 88, 24, 16]].forEach(([x, y, w, h]) => {
      const blob = new Path2D(); blob.ellipse(x, y, w, h, 0.35, 0, Math.PI * 2); ctx.fill(blob);
    });
  } else if (spec.pantsPattern === 'reflective') {
    ctx.fillStyle = '#dbeafe';
    ctx.fillRect(leftX + 2, legTop + 62, legWidth - 4, 12);
    ctx.fillRect(rightX + 2, legTop + 54, legWidth - 4, 12);
  } else if (spec.pantsPattern === 'torn') {
    ctx.fillStyle = spec.pantsShade;
    [[leftX + 10, legTop + 40, 20, 13], [leftX + 8, legTop + 92, 24, 11],
      [rightX + 26, legTop + 34, 18, 12], [rightX + 12, legTop + 84, 22, 12]].forEach(([x, y, w, h]) => {
      const hole = new Path2D(); hole.ellipse(x, y, w, h, 0.3, 0, Math.PI * 2); ctx.fill(hole);
    });
    // Ragged, shredded cuffs and patch stitches.
    ctx.strokeStyle = spec.pantsShade; ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(leftX + 6 + i * 14, legTop + 116);
      ctx.lineTo(leftX + 2 + i * 14, legTop + 128 + (i % 2) * 5);
      ctx.moveTo(rightX + 6 + i * 14, legTop + 120);
      ctx.lineTo(rightX + 2 + i * 14, legTop + 132 + ((i + 1) % 2) * 5);
      ctx.stroke();
    }
    ctx.fillStyle = spec.pantsShade;
    ctx.fillRect(leftX + 30, legTop + 58, 18, 16);
    ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(leftX + 32, legTop + 60); ctx.lineTo(leftX + 46, legTop + 72);
    ctx.moveTo(leftX + 34, legTop + 72); ctx.lineTo(leftX + 46, legTop + 60);
    ctx.stroke();
  }

  if (heavy) {
    rounded(ctx, leftX + 8, legTop + 54, legWidth - 16, 30, 10, spec.vestShade, outline, 5);
    rounded(ctx, rightX + 8, legTop + 48, legWidth - 16, 30, 10, spec.vestShade, outline, 5);
    ctx.fillStyle = spec.accent2;
    ctx.fillRect(leftX + 22, legTop + 66, 12, 4);
    ctx.fillRect(rightX + 22, legTop + 60, 12, 4);
  }

  const bootWidth = legWidth + 30;
  const bootY = 420;
  rounded(ctx, leftX - 18, bootY, bootWidth, 47, 17, spec.boots, outline, 10);
  rounded(ctx, rightX - 10, bootY + 2, bootWidth, 45, 16, spec.boots, outline, 10);
  rounded(ctx, leftX - 16, 452, bootWidth - 6, 15, 7, '#04070a', outline, 4);
  rounded(ctx, rightX - 8, 453, bootWidth - 6, 14, 7, '#04070a', outline, 4);
  ctx.fillStyle = spec.boots === '#d8dee6' ? '#ffffff' : spec.accent;
  ctx.fillRect(leftX + 6, legTop + 10, legWidth - 12, 7);
  ctx.fillRect(rightX + 6, legTop + 4, legWidth - 12, 7);
}

function drawSpriteTorso(
  ctx: CanvasRenderingContext2D,
  spec: CharacterSpec,
  isPolice: boolean,
  outline: string
) {
  const heavy = spec.build === 'heavy';
  const slim = spec.build === 'slim';
  const shoulder = heavy ? 15 : slim ? -11 : 0;
  const tL = 201 - shoulder;
  const tR = 306 + shoulder;
  const wR = 319 + shoulder * 0.4;
  const wL = 210 - shoulder * 0.4;

  const torso = new Path2D();
  torso.moveTo(tL, 195); torso.quadraticCurveTo(266, 174, tR, 195); torso.lineTo(tR + 31, 221);
  torso.lineTo(wR, 319); torso.quadraticCurveTo(266, 346, wL, 319); torso.lineTo(tL - 17, 222); torso.closePath();
  outlinedPath(ctx, torso, spec.outfit, outline, 12);

  ctx.beginPath(); ctx.moveTo(tL + 4, 215); ctx.lineTo(165 - shoulder * 0.8, 238); ctx.lineTo(203, 281);
  ctx.strokeStyle = outline; ctx.lineWidth = heavy ? 56 : slim ? 42 : 48; ctx.stroke();
  ctx.strokeStyle = spec.outfit; ctx.lineWidth = heavy ? 38 : slim ? 27 : 32; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tR - 2, 214); ctx.lineTo(353 + shoulder, 244); ctx.lineTo(399 + shoulder, 245);
  ctx.strokeStyle = outline; ctx.lineWidth = heavy ? 56 : slim ? 42 : 47; ctx.stroke();
  ctx.strokeStyle = spec.outfit; ctx.lineWidth = heavy ? 38 : slim ? 27 : 31; ctx.stroke();

  // Elbow creases and rolled cuffs keep the limbs readable at sprite scale.
  ctx.strokeStyle = spec.outfitShade; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(258, 268); ctx.lineTo(276, 274); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(324, 258); ctx.lineTo(346, 250); ctx.stroke();
  rounded(ctx, 376 + shoulder, 230, 30, 22, 8, spec.vestShade, outline, 4);
  rounded(ctx, 186, 264, 28, 20, 8, spec.vestShade, outline, 4);

  const glove = isPolice ? spec.skin : '#11151a';
  ctx.beginPath(); ctx.arc(400 + shoulder, 245, heavy ? 21 : 18, 0, Math.PI * 2);
  ctx.fillStyle = glove; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 8; ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.arc(403 + shoulder, 250, heavy ? 13 : 11, 0.2, Math.PI * 0.9); ctx.fill();
  ctx.beginPath(); ctx.arc(203, 281, 16, 0, Math.PI * 2); ctx.fillStyle = glove; ctx.fill();
  ctx.strokeStyle = outline; ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath(); ctx.arc(203, 286, 9, 0.2, Math.PI * 0.9); ctx.fill();
  if (!isPolice) {
    // Bare knuckles read on thief hands.
    ctx.strokeStyle = '#3b2a1e'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(394 + shoulder + i * 6, 236); ctx.lineTo(396 + shoulder + i * 6, 244); ctx.stroke();
    }
  }

  const vestX = (heavy ? 217 : slim ? 237 : 229);
  const vestW = heavy ? 112 : slim ? 77 : 91;
  const vestH = heavy ? 112 : 104;
  const armor = new Path2D(); armor.roundRect(vestX, 208, vestW, vestH, 18);
  outlinedPath(ctx, armor, spec.vest, outline, 9);

  if (heavy) {
    rounded(ctx, vestX - 8, 198, 42, 30, 12, spec.vestShade, outline, 6);
    rounded(ctx, vestX + vestW - 34, 198, 42, 30, 12, spec.vestShade, outline, 6);
    ctx.strokeStyle = spec.vestShade; ctx.lineWidth = 7;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(vestX + 12, 222 + i * 19);
      ctx.lineTo(vestX + vestW - 12, 222 + i * 19);
      ctx.stroke();
    }
    ctx.strokeStyle = spec.accent;
    ctx.beginPath(); ctx.moveTo(vestX + 8, 264); ctx.lineTo(vestX + vestW - 8, 264); ctx.stroke();
  } else {
    rounded(ctx, vestX + 8, 222, 22, 22, 5, spec.vestShade, outline, 4);
    rounded(ctx, vestX + 37, 222, 22, 22, 5, spec.vestShade, outline, 4);
    rounded(ctx, vestX + vestW - 28, 222, 19, 22, 5, spec.vestShade, outline, 4);
    rounded(ctx, vestX + 12, 254, 24, 27, 5, spec.vestShade, outline, 4);
    rounded(ctx, vestX + 42, 254, 24, 27, 5, spec.vestShade, outline, 4);
  }

  if (spec.torsoPattern === 'hi_vis') {
    ctx.fillStyle = '#eef7ff';
    ctx.fillRect(vestX + 4, 238, vestW - 8, 12);
    ctx.fillRect(vestX + 4, 272, vestW - 8, 12);
    ctx.fillStyle = spec.vestShade;
    ctx.fillRect(vestX + vestW / 2 - 5, 214, 10, vestH - 10);
  } else if (spec.torsoPattern === 'bandolier') {
    ctx.beginPath();
    ctx.moveTo(vestX + 9, 214); ctx.lineTo(vestX + vestW - 12, 286);
    ctx.strokeStyle = '#242b1b'; ctx.lineWidth = 21; ctx.stroke();
    ctx.strokeStyle = spec.accent; ctx.lineWidth = 5; ctx.stroke();
    for (let i = 0; i < 4; i++) {
      rounded(ctx, vestX + 22 + i * 17, 232 + i * 17, 11, 24, 4, spec.accent, '#5b3c06', 3);
    }
  } else if (spec.torsoPattern === 'camo') {
    ctx.fillStyle = spec.vestShade;
    [[vestX + 13, 226, 24, 17], [vestX + 50, 252, 27, 18], [vestX + 20, 286, 24, 15]].forEach(([x, y, w, h]) => {
      const blob = new Path2D(); blob.ellipse(x, y, w, h, 0.3, 0, Math.PI * 2); ctx.fill(blob);
    });
  } else if (spec.torsoPattern === 'leather') {
    ctx.strokeStyle = '#2b1e13'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(vestX + vestW / 2, 214); ctx.lineTo(vestX + vestW / 2, 306); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(vestX + 12, 218); ctx.lineTo(vestX + 30, 236); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(vestX + vestW - 12, 218); ctx.lineTo(vestX + vestW - 30, 236); ctx.stroke();
  } else if (spec.torsoPattern === 'hoodie') {
    ctx.beginPath();
    ctx.moveTo(vestX + 14, 278); ctx.lineTo(vestX + vestW - 14, 278);
    ctx.strokeStyle = '#3a0b0f'; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = spec.accent2; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(vestX + 32, 216); ctx.lineTo(vestX + 28, 250); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(vestX + vestW - 32, 216); ctx.lineTo(vestX + vestW - 28, 250); ctx.stroke();
  } else if (spec.torsoPattern === 'tech') {
    rounded(ctx, vestX + vestW / 2 - 22, 244, 44, 30, 8, '#0d2b34', outline, 4);
    ctx.beginPath(); ctx.arc(vestX + vestW / 2, 259, 9, 0, Math.PI * 2); ctx.fillStyle = spec.accent; ctx.fill();
    ctx.strokeStyle = spec.accent; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(vestX + 14, 226); ctx.lineTo(vestX + vestW - 14, 226); ctx.stroke();
  } else if (spec.torsoPattern === 'plates') {
    // Riveted slab armor with a heavy chest seam and rivet line.
    ctx.strokeStyle = spec.vestShade; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(vestX + vestW / 2, 212); ctx.lineTo(vestX + vestW / 2, 312); ctx.stroke();
    ctx.strokeStyle = '#1d1a17'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(vestX + 10, 250); ctx.lineTo(vestX + vestW - 10, 250); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(vestX + 10, 282); ctx.lineTo(vestX + vestW - 10, 282); ctx.stroke();
    ctx.fillStyle = spec.accent2;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(vestX + 16, 222 + i * 22, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(vestX + vestW - 16, 222 + i * 22, 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = spec.accent;
    ctx.fillRect(vestX + 14, 290, vestW - 28, 8);
    // Spiked pauldrons.
    for (const sx of [vestX - 2, vestX + vestW + 2]) {
      const spike = new Path2D();
      spike.moveTo(sx - 10, 214); spike.lineTo(sx, 178); spike.lineTo(sx + 10, 214); spike.closePath();
      outlinedPath(ctx, spike, spec.vestShade, outline, 5);
    }
  } else if (spec.torsoPattern === 'tattered') {
    // Rotting jacket: exposed ribs, tears and a ragged hem.
    ctx.fillStyle = '#2d3324';
    [[vestX + 16, 238, 22, 12], [vestX + 52, 268, 26, 14], [vestX + 22, 290, 18, 10]].forEach(([x, y, w, h]) => {
      const tear = new Path2D(); tear.ellipse(x, y, w, h, 0.4, 0, Math.PI * 2); ctx.fill(tear);
    });
    ctx.strokeStyle = '#c8c4a8'; ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(vestX + vestW / 2 - 16, 240 + i * 15);
      ctx.quadraticCurveTo(vestX + vestW / 2, 246 + i * 15, vestX + vestW / 2 + 16, 240 + i * 15);
      ctx.stroke();
    }
    ctx.strokeStyle = spec.vestShade; ctx.lineWidth = 5;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(vestX + 6 + i * 18, 312);
      ctx.lineTo(vestX + 2 + i * 18, 322 + (i % 2) * 6);
      ctx.stroke();
    }
    ctx.fillStyle = spec.accent;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(vestX + 10, 300, vestW - 20, 6);
    ctx.globalAlpha = 1;
  }

  if (isPolice) {
    const badge = new Path2D();
    badge.moveTo(vestX + vestW - 20, 208); badge.lineTo(vestX + vestW - 4, 213);
    badge.lineTo(vestX + vestW - 6, 231); badge.lineTo(vestX + vestW - 13, 238);
    badge.lineTo(vestX + vestW - 21, 231); badge.closePath();
    outlinedPath(ctx, badge, spec.accent, '#fff0b8', 3);
    rounded(ctx, 322 + shoulder, 214, 21, 34, 8, '#a6843d', outline, 6); // shoulder radio
    rounded(ctx, tL - 14, 232, 18, 26, 6, spec.accent, outline, 4); // shoulder patch
  } else {
    ctx.beginPath();
    ctx.moveTo(vestX + 12, 298); ctx.lineTo(vestX + vestW - 12, 298);
    ctx.strokeStyle = spec.accent; ctx.lineWidth = 7; ctx.stroke();
  }

  rounded(ctx, wL - 4, 296, wR - wL + 10, 15, 6, spec.belt, outline, 4);
  rounded(ctx, (wL + wR) / 2 - 13, 296, 26, 15, 4, spec.accent, outline, 3);
}

function drawPoliceFace(ctx: CanvasRenderingContext2D, spec: CharacterSpec, outline: string) {
  rounded(ctx, 250, 188, 34, 30, 10, spec.skin, outline, 7);
  ctx.beginPath(); ctx.ellipse(218, 154, 10, 17, 0, 0, Math.PI * 2); ctx.fillStyle = spec.skin; ctx.fill();
  ctx.strokeStyle = outline; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(267, 148, 50, 57, 0, 0, Math.PI * 2); ctx.fillStyle = spec.skin; ctx.fill();
  ctx.strokeStyle = outline; ctx.lineWidth = 10; ctx.stroke();
  ctx.fillStyle = 'rgba(123,72,48,0.22)';
  ctx.beginPath(); ctx.ellipse(288, 164, 22, 30, 0.15, 0, Math.PI * 2); ctx.fill();

  if (spec.mask === 'shades') {
    rounded(ctx, 236, 138, 70, 21, 8, '#080d13', '#222c34', 3);
    ctx.fillStyle = 'rgba(125,211,252,0.42)';
    ctx.fillRect(240, 141, 27, 7); ctx.fillRect(270, 141, 27, 7);
    ctx.fillStyle = '#0b1015';
    ctx.fillRect(257, 145, 12, 4);
  } else if (spec.mask === 'visor') {
    // Full helmet visor handles the eye line; only a shadowed jaw shows.
    ctx.fillStyle = 'rgba(8,13,19,0.36)';
    ctx.beginPath(); ctx.ellipse(267, 172, 34, 24, 0, 0, Math.PI); ctx.fill();
  } else {
    ctx.beginPath();
    ctx.ellipse(252, 150, 7, 5, 0, 0, Math.PI * 2);
    ctx.ellipse(284, 150, 7, 5, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#26201a'; ctx.fill();
    ctx.fillStyle = '#f5e9df';
    ctx.beginPath(); ctx.arc(254, 148, 2.2, 0, Math.PI * 2); ctx.arc(286, 148, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#6b4a35'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(241, 137); ctx.lineTo(259, 135); ctx.moveTo(275, 135); ctx.lineTo(293, 137); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(267, 157); ctx.lineTo(264, 170); ctx.lineTo(271, 171);
    ctx.strokeStyle = '#8f5f45'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(254, 181); ctx.quadraticCurveTo(267, 188, 280, 180);
    ctx.strokeStyle = '#6b3a32'; ctx.lineWidth = 4; ctx.stroke();
  }
}

function drawThiefFace(ctx: CanvasRenderingContext2D, spec: CharacterSpec, outline: string) {
  rounded(ctx, 250, 188, 34, 30, 10, '#14181d', outline, 7);
  ctx.beginPath(); ctx.ellipse(267, 148, 51, 57, 0, 0, Math.PI * 2); ctx.fillStyle = '#14181d'; ctx.fill();
  ctx.strokeStyle = outline; ctx.lineWidth = 10; ctx.stroke();

  const visibleFace = spec.mask === 'bandana' || spec.mask === 'domino' || spec.mask === 'goggles';
  if (visibleFace) {
    ctx.beginPath(); ctx.ellipse(267, 148, 44, 53, 0, 0, Math.PI * 2); ctx.fillStyle = spec.skin; ctx.fill();
    ctx.strokeStyle = '#2a211b'; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(221, 156, 9, 16, 0, 0, Math.PI * 2); ctx.fillStyle = spec.skin; ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 5; ctx.stroke();
    // Eyes with a hard, readable glint.
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.ellipse(250, 150, 9, 6, 0, 0, Math.PI * 2); ctx.ellipse(284, 150, 9, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0b1014';
    ctx.beginPath(); ctx.arc(252, 151, 3.2, 0, Math.PI * 2); ctx.arc(286, 151, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(253, 150, 1.2, 0, Math.PI * 2); ctx.arc(287, 150, 1.2, 0, Math.PI * 2); ctx.fill();
    // Angry brows, nose bridge and grin give the thief a readable expression.
    ctx.strokeStyle = '#3b2a1e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(239, 136); ctx.lineTo(257, 142); ctx.moveTo(277, 142); ctx.lineTo(296, 135); ctx.stroke();
    ctx.strokeStyle = '#8a5c44'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(268, 154); ctx.lineTo(264, 168); ctx.lineTo(271, 169); ctx.stroke();
    ctx.fillStyle = 'rgba(90,55,40,0.55)';
    ctx.beginPath(); ctx.arc(264, 171, 2.4, 0, Math.PI * 2); ctx.arc(271, 171, 2.4, 0, Math.PI * 2); ctx.fill();
    if (spec.mask === 'domino') {
      ctx.beginPath(); ctx.moveTo(253, 177); ctx.quadraticCurveTo(267, 184, 281, 175);
      ctx.strokeStyle = '#743128'; ctx.lineWidth = 4; ctx.stroke();
    }

    if (spec.mask === 'bandana') {
      rounded(ctx, 231, 158, 74, 28, 9, '#171b20', outline, 6);
      ctx.fillStyle = spec.outfit;
      ctx.fillRect(238, 164, 60, 5);
    } else if (spec.mask === 'domino') {
      rounded(ctx, 234, 139, 70, 20, 7, '#0c1013', '#28313a', 3);
      ctx.fillStyle = 'rgba(226,232,240,0.28)';
      ctx.fillRect(239, 142, 28, 5); ctx.fillRect(270, 142, 28, 5);
    } else {
      rounded(ctx, 230, 132, 80, 28, 9, '#1c231a', outline, 5);
      rounded(ctx, 240, 138, 27, 17, 6, spec.accent2, '#1a2214', 4);
      rounded(ctx, 274, 138, 27, 17, 6, spec.accent2, '#1a2214', 4);
      ctx.fillStyle = '#eaffb0';
      ctx.beginPath(); ctx.arc(253, 147, 4, 0, Math.PI * 2); ctx.arc(287, 147, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(251, 179); ctx.quadraticCurveTo(267, 185, 283, 178);
      ctx.strokeStyle = '#7a3d34'; ctx.lineWidth = 4; ctx.stroke();
    }
  } else if (spec.mask === 'ski') {
    // Knitted balaclava: only a narrow eye slit breaks the dark cover.
    rounded(ctx, 233, 139, 68, 18, 8, '#0a0d10', '#232a31', 3);
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath(); ctx.ellipse(251, 148, 5.5, 3.4, 0, 0, Math.PI * 2); ctx.ellipse(283, 148, 5.5, 3.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0b1014';
    ctx.beginPath(); ctx.arc(252, 148, 2, 0, Math.PI * 2); ctx.arc(284, 148, 2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2b3239'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(240, 168); ctx.quadraticCurveTo(267, 176, 294, 166); ctx.stroke();
  } else if (spec.mask === 'undead') {
    // Sunken glowing sockets, exposed teeth and stitched decay.
    ctx.beginPath(); ctx.ellipse(267, 148, 45, 53, 0, 0, Math.PI * 2);
    ctx.fillStyle = spec.skin; ctx.fill();
    ctx.strokeStyle = '#2f3a24'; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = 'rgba(58,78,40,0.5)';
    ctx.beginPath(); ctx.ellipse(244, 170, 18, 11, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(292, 160, 14, 9, -0.2, 0, Math.PI * 2); ctx.fill();
    // Eye sockets.
    ctx.fillStyle = '#1b2416';
    ctx.beginPath(); ctx.ellipse(250, 146, 13, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(285, 147, 12, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d9f99d';
    ctx.beginPath(); ctx.arc(252, 147, 4.6, 0, Math.PI * 2); ctx.arc(284, 148, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f7fee7';
    ctx.beginPath(); ctx.arc(253, 146, 1.8, 0, Math.PI * 2); ctx.arc(285, 147, 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3a4a2c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(237, 134); ctx.lineTo(258, 132); ctx.moveTo(276, 133); ctx.lineTo(296, 130); ctx.stroke();
    // Skeletal nose cavity.
    ctx.fillStyle = '#3c4a30';
    const nose = new Path2D();
    nose.moveTo(268, 156); nose.lineTo(262, 172); nose.lineTo(274, 172); nose.closePath();
    ctx.fill(nose);
    // Torn mouth with uneven teeth.
    const mouth = new Path2D();
    mouth.moveTo(244, 182); mouth.quadraticCurveTo(267, 194, 292, 179);
    mouth.quadraticCurveTo(267, 202, 244, 182);
    outlinedPath(ctx, mouth, '#2a1414', '#4a2323', 3);
    ctx.fillStyle = '#e8e2cf';
    for (let i = 0; i < 5; i++) {
      const tx = 250 + i * 8;
      ctx.fillRect(tx, 183 + (i % 2) * 2, 5, 6);
    }
    // Stitches across the temple and a missing ear chunk.
    ctx.strokeStyle = '#4b3a2c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(225, 130); ctx.lineTo(238, 120); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(228 + i * 3, 123); ctx.lineTo(226 + i * 3, 131); ctx.stroke();
    }
    ctx.fillStyle = spec.skin;
    ctx.beginPath(); ctx.ellipse(220, 158, 9, 15, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2f3a24'; ctx.lineWidth = 4; ctx.stroke();
  } else {
    // Full tactical cover: only the visor slit and breathing vents read.
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.ellipse(267, 150, 40, 45, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#39434b'; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(248, 170 + i * 8); ctx.lineTo(286, 170 + i * 8); ctx.stroke();
    }
  }
}

function drawSpriteHeadgear(
  ctx: CanvasRenderingContext2D,
  spec: CharacterSpec,
  isPolice: boolean,
  outline: string
) {
  switch (spec.headgear) {
    case 'patrol_cap': {
      const dome = new Path2D();
      dome.ellipse(267, 119, 56, 32, 0, Math.PI, 0); dome.closePath();
      outlinedPath(ctx, dome, '#0e2747', outline, 8);
      rounded(ctx, 250, 128, 96, 14, 6, '#07131f', outline, 5);
      ctx.beginPath(); ctx.arc(276, 132, 7, 0, Math.PI * 2); ctx.fillStyle = '#f5c24b'; ctx.fill();
      rounded(ctx, 264, 128, 44, 10, 4, '#0a1a2c', outline, 3);
      break;
    }
    case 'peaked_cap': {
      const dome = new Path2D();
      dome.ellipse(267, 116, 57, 35, 0, Math.PI, 0); dome.closePath();
      outlinedPath(ctx, dome, '#10527c', outline, 8);
      rounded(ctx, 248, 129, 100, 15, 7, '#06111c', outline, 5);
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#f8fafc' : '#0b1220';
        ctx.fillRect(242 + i * 12, 128, 7, 9);
      }
      ctx.beginPath(); ctx.arc(279, 120, 8, 0, Math.PI * 2); ctx.fillStyle = '#f8fafc'; ctx.fill();
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 3; ctx.stroke();
      break;
    }
    case 'campaign_hat': {
      ctx.beginPath(); ctx.ellipse(267, 137, 108, 20, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#3f2f1d'; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 9; ctx.stroke();
      const crown = new Path2D();
      crown.ellipse(267, 115, 55, 34, 0, Math.PI, 0); crown.closePath();
      outlinedPath(ctx, crown, '#57422a', outline, 8);
      rounded(ctx, 216, 122, 102, 13, 5, '#2d2013', outline, 4);
      const star = new Path2D();
      star.moveTo(267, 120); star.lineTo(274, 126); star.lineTo(282, 126); star.lineTo(276, 132);
      star.lineTo(279, 140); star.lineTo(268, 136); star.lineTo(257, 141); star.lineTo(260, 132);
      star.lineTo(253, 126); star.lineTo(261, 126); star.closePath();
      outlinedPath(ctx, star, '#f2c35c', '#8a5a12', 3);
      break;
    }
    case 'juggernaut': {
      rounded(ctx, 204, 94, 126, 108, 40, '#2a333d', outline, 10);
      rounded(ctx, 220, 112, 94, 72, 24, '#171e25', outline, 6);
      rounded(ctx, 230, 130, 78, 16, 6, spec.accent, '#3b0d09', 4);
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.fillRect(238, 134, 62, 3);
      rounded(ctx, 238, 164, 62, 18, 7, '#39434d', outline, 5);
      ctx.strokeStyle = '#4b5863'; ctx.lineWidth = 4;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(246 + i * 15, 168); ctx.lineTo(246 + i * 15, 178); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(214, 146, 7, 0, Math.PI * 2); ctx.arc(320, 146, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#65727e'; ctx.fill();
      break;
    }
    case 'gas_mask': {
      const dome = new Path2D();
      dome.ellipse(267, 120, 58, 42, 0, Math.PI, 0); dome.closePath();
      outlinedPath(ctx, dome, '#4b5732', outline, 9);
      rounded(ctx, 206, 127, 122, 17, 6, '#394323', outline, 5);
      rounded(ctx, 236, 135, 30, 20, 7, '#facc15', '#3b3206', 4);
      rounded(ctx, 268, 135, 30, 20, 7, '#facc15', '#3b3206', 4);
      ctx.fillStyle = '#1c2314';
      ctx.beginPath(); ctx.arc(251, 145, 5, 0, Math.PI * 2); ctx.arc(283, 145, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(267, 177, 19, 0, Math.PI * 2); ctx.fillStyle = '#222b18'; ctx.fill();
      ctx.strokeStyle = spec.accent; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(283, 184); ctx.quadraticCurveTo(318, 190, 322, 220);
      ctx.strokeStyle = '#3a4426'; ctx.lineWidth = 9; ctx.stroke();
      break;
    }
    case 'ghillie': {
      const hood = new Path2D();
      hood.moveTo(205, 188); hood.lineTo(188, 154); hood.lineTo(208, 122); hood.lineTo(216, 92);
      hood.lineTo(240, 96); hood.lineTo(254, 70); hood.lineTo(278, 88); hood.lineTo(302, 74);
      hood.lineTo(316, 98); hood.lineTo(344, 104); hood.lineTo(330, 138); hood.lineTo(352, 158);
      hood.lineTo(330, 196); hood.closePath();
      outlinedPath(ctx, hood, '#4a5b35', outline, 9);
      rounded(ctx, 220, 102, 96, 64, 30, '#161d22', outline, 7);
      rounded(ctx, 234, 132, 72, 16, 6, '#0a0f12', outline, 4);
      ctx.beginPath(); ctx.arc(286, 140, 7, 0, Math.PI * 2); ctx.fillStyle = '#ef4444'; ctx.fill();
      ctx.strokeStyle = '#fca5a5'; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(219, 110); ctx.lineTo(198, 72);
      ctx.strokeStyle = outline; ctx.lineWidth = 8; ctx.stroke();
      ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 3; ctx.stroke();
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(212 + i * 18, 186);
        ctx.lineTo(204 + i * 18, 208 + (i % 2) * 14);
        ctx.strokeStyle = i % 2 ? '#5a6c3f' : '#3b4a2b'; ctx.lineWidth = 5; ctx.stroke();
      }
      break;
    }
    case 'plasma': {
      rounded(ctx, 209, 94, 116, 100, 36, '#e7eef5', outline, 9);
      rounded(ctx, 222, 108, 90, 24, 11, '#c4d2de', outline, 4);
      rounded(ctx, 234, 124, 90, 28, 11, '#09262e', outline, 5);
      rounded(ctx, 240, 129, 78, 18, 7, spec.accent, '#0e4f5b', 3);
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillRect(246, 132, 50, 4);
      ctx.beginPath(); ctx.arc(214, 150, 12, 0, Math.PI * 2); ctx.arc(320, 150, 12, 0, Math.PI * 2);
      ctx.fillStyle = '#93a7b7'; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(267, 94); ctx.lineTo(252, 62); ctx.lineTo(280, 74); ctx.lineTo(292, 48);
      ctx.lineTo(298, 94); ctx.closePath();
      ctx.fillStyle = spec.accent; ctx.fill(); ctx.strokeStyle = '#0c5a66'; ctx.lineWidth = 4; ctx.stroke();
      break;
    }
    case 'riot': {
      rounded(ctx, 203, 94, 128, 108, 40, '#1a3b58', outline, 10);
      rounded(ctx, 226, 110, 98, 82, 24, '#0d2134', outline, 6);
      rounded(ctx, 234, 116, 82, 70, 18, 'rgba(125,211,252,0.6)', '#0c2233', 5);
      ctx.fillStyle = 'rgba(224,242,254,0.5)';
      ctx.fillRect(240, 122, 20, 54);
      rounded(ctx, 232, 172, 86, 16, 6, '#2d5877', outline, 4);
      rounded(ctx, 235, 130, 80, 8, 4, spec.accent, outline, 3);
      ctx.beginPath(); ctx.arc(216, 150, 7, 0, Math.PI * 2); ctx.arc(318, 150, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#75a5c2'; ctx.fill();
      break;
    }
    case 'hardhat': {
      ctx.beginPath(); ctx.ellipse(267, 137, 88, 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#b45309'; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 7; ctx.stroke();
      const dome = new Path2D();
      dome.ellipse(267, 118, 58, 38, 0, Math.PI, 0); dome.closePath();
      outlinedPath(ctx, dome, '#f97316', outline, 8);
      rounded(ctx, 252, 104, 30, 9, 4, '#fdba74', outline, 3);
      ctx.beginPath(); ctx.arc(279, 122, 10, 0, Math.PI * 2); ctx.fillStyle = '#fde68a'; ctx.fill();
      ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 4; ctx.stroke();
      break;
    }
    case 'hood': {
      const hood = new Path2D();
      hood.moveTo(210, 190); hood.quadraticCurveTo(196, 138, 222, 100);
      hood.quadraticCurveTo(248, 72, 280, 90); hood.quadraticCurveTo(326, 84, 332, 132);
      hood.quadraticCurveTo(340, 166, 320, 194); hood.lineTo(294, 182);
      hood.quadraticCurveTo(267, 196, 238, 182); hood.closePath();
      outlinedPath(ctx, hood, spec.outfit, outline, 9);
      ctx.beginPath(); ctx.ellipse(267, 148, 45, 55, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#101317'; ctx.fill();
      ctx.strokeStyle = '#3f0a0d'; ctx.lineWidth = 5; ctx.stroke();
      ctx.strokeStyle = spec.accent2; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(250, 196); ctx.lineTo(246, 228); ctx.moveTo(282, 196); ctx.lineTo(286, 228); ctx.stroke();
      break;
    }
    case 'flat_cap': {
      ctx.beginPath(); ctx.ellipse(262, 116, 60, 27, -0.06, 0, Math.PI * 2);
      ctx.fillStyle = '#171b20'; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 8; ctx.stroke();
      rounded(ctx, 254, 132, 100, 13, 6, '#0b0e12', outline, 5);
      rounded(ctx, 222, 120, 46, 12, 5, '#252b31', outline, 3);
      ctx.beginPath(); ctx.arc(266, 100, 5, 0, Math.PI * 2); ctx.fillStyle = '#3b444d'; ctx.fill();
      break;
    }
    case 'tactical': {
      rounded(ctx, 208, 98, 118, 104, 34, '#34442f', outline, 9);
      rounded(ctx, 220, 110, 94, 24, 8, '#26331f', outline, 5);
      rounded(ctx, 236, 136, 82, 15, 5, '#0d1210', outline, 4);
      rounded(ctx, 242, 140, 70, 7, 3, spec.accent, outline, 2);
      rounded(ctx, 230, 164, 74, 20, 7, '#20291a', outline, 4);
      ctx.beginPath(); ctx.arc(212, 150, 11, 0, Math.PI * 2); ctx.arc(322, 150, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#44543a'; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 4; ctx.stroke();
      break;
    }
    case 'welder': {
      rounded(ctx, 220, 102, 98, 94, 22, '#252c32', outline, 9);
      rounded(ctx, 236, 122, 72, 58, 14, '#39424a', outline, 5);
      rounded(ctx, 244, 138, 58, 16, 5, '#0d1114', outline, 4);
      rounded(ctx, 250, 142, 46, 8, 3, '#fbbf24', '#5c4206', 3);
      ctx.fillStyle = '#f59e0b';
      for (let i = 0; i < 3; i++) ctx.fillRect(230 + i * 25, 174, 12, 6);
      ctx.beginPath(); ctx.ellipse(267, 116, 68, 12, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#b45309'; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 5; ctx.stroke();
      break;
    }
    case 'demo_hardhat': {
      ctx.beginPath(); ctx.ellipse(267, 137, 86, 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#b45309'; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 7; ctx.stroke();
      const dome = new Path2D();
      dome.ellipse(267, 118, 56, 37, 0, Math.PI, 0); dome.closePath();
      outlinedPath(ctx, dome, '#f97316', outline, 8);
      rounded(ctx, 230, 138, 80, 21, 8, '#2b1a16', outline, 5);
      rounded(ctx, 238, 143, 30, 17, 6, '#fde047', '#473a05', 3);
      rounded(ctx, 274, 143, 30, 17, 6, '#fde047', '#473a05', 3);
      ctx.beginPath(); ctx.arc(279, 120, 9, 0, Math.PI * 2); ctx.fillStyle = '#fef3c7'; ctx.fill();
      break;
    }
    case 'back_cap': {
      ctx.beginPath(); ctx.ellipse(266, 116, 58, 27, 0.06, 0, Math.PI * 2);
      ctx.fillStyle = '#45502a'; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 8; ctx.stroke();
      rounded(ctx, 204, 130, 74, 13, 6, '#30391d', outline, 5);
      rounded(ctx, 226, 126, 82, 22, 8, '#252b19', outline, 4);
      rounded(ctx, 234, 130, 28, 15, 6, spec.accent2, '#28321a', 3);
      rounded(ctx, 272, 130, 28, 15, 6, spec.accent2, '#28321a', 3);
      ctx.beginPath(); ctx.arc(219, 160, 8, 0, Math.PI * 2); ctx.fillStyle = '#2c3222'; ctx.fill();
      ctx.strokeStyle = '#101409'; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(214, 166); ctx.quadraticCurveTo(228, 186, 244, 184);
      ctx.strokeStyle = '#9ca3af'; ctx.lineWidth = 4; ctx.stroke();
      break;
    }
    case 'zombie_hair': {
      ctx.fillStyle = '#2d3320';
      [[234, 106, 34, 22], [268, 98, 40, 26], [302, 108, 28, 18]].forEach(([x, y, w, h]) => {
        const tuft = new Path2D(); tuft.ellipse(x, y, w, h, 0.3, 0, Math.PI * 2); ctx.fill(tuft);
      });
      ctx.strokeStyle = '#222817'; ctx.lineWidth = 3;
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.moveTo(222 + i * 13, 108);
        ctx.lineTo(216 + i * 13, 84 + (i % 3) * 7);
        ctx.stroke();
      }
      // Bald, scabbed patch and a scalp wound.
      ctx.fillStyle = spec.skin;
      ctx.beginPath(); ctx.ellipse(292, 104, 18, 13, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7a2e2e'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(282, 102); ctx.lineTo(304, 108); ctx.stroke();
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(286 + i * 6, 98); ctx.lineTo(288 + i * 6, 106); ctx.stroke();
      }
      break;
    }
    case 'brute_helm': {
      rounded(ctx, 198, 88, 138, 104, 34, '#57504a', outline, 11);
      rounded(ctx, 212, 100, 110, 72, 24, '#37322d', outline, 6);
      rounded(ctx, 196, 154, 142, 24, 9, '#413a33', outline, 8);
      ctx.fillStyle = '#8a827a';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.arc(212 + i * 28, 98, 4.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(212 + i * 28, 172, 4.5, 0, Math.PI * 2); ctx.fill();
      }
      // Riveted nose guard and a blood-red crest.
      const crest = new Path2D();
      crest.moveTo(258, 96); crest.lineTo(267, 58); crest.lineTo(276, 96); crest.closePath();
      outlinedPath(ctx, crest, spec.accent, '#5c1010', 4);
      const guard = new Path2D();
      guard.moveTo(262, 104); guard.lineTo(272, 104); guard.lineTo(278, 152); guard.lineTo(256, 152);
      guard.closePath();
      outlinedPath(ctx, guard, '#4c453e', outline, 4);
      ctx.fillStyle = spec.accent2;
      ctx.beginPath(); ctx.arc(267, 148, 4, 0, Math.PI * 2); ctx.fill();
      // Horn stubs on the temples.
      for (const hx of [200, 334]) {
        const horn = new Path2D();
        horn.moveTo(hx - 8, 118); horn.lineTo(hx + (hx < 267 ? -26 : 26), 84); horn.lineTo(hx + 10, 128);
        horn.closePath();
        outlinedPath(ctx, horn, '#8a827a', outline, 5);
      }
      break;
    }
  }

  if (!isPolice && spec.headgear !== 'welder' && spec.headgear !== 'tactical') {
    // Knit cuff shadow under the thief hood/cap.
    ctx.beginPath(); ctx.ellipse(267, 190, 43, 10, 0, 0, Math.PI);
    ctx.strokeStyle = 'rgba(8,13,19,0.65)'; ctx.lineWidth = 6; ctx.stroke();
  }
}

function drawPoliceWeapon(ctx: CanvasRenderingContext2D, type: PoliceUnitType, outline: string, accent: string) {
  if (type === 'bomb_squad') return;

  if (type === 'basic_pistol' || type === 'dual_wielder') {
    rounded(ctx, 356, 226, 94, 32, 7, '#2b3743', outline, 7);
    rounded(ctx, 444, 232, 52, 13, 4, '#101820', outline, 5);
    const grip = new Path2D();
    grip.moveTo(376, 252); grip.lineTo(404, 252); grip.lineTo(396, 290); grip.lineTo(374, 286); grip.closePath();
    outlinedPath(ctx, grip, '#17212b', outline, 6);
    ctx.fillStyle = '#7e8e9d';
    ctx.fillRect(364, 231, 66, 4);
    rounded(ctx, 428, 219, 16, 9, 3, '#0c141c', outline, 3);
    ctx.beginPath(); ctx.arc(395, 262, 12, 0.15, Math.PI - 0.15);
    ctx.strokeStyle = '#0c141c'; ctx.lineWidth = 5; ctx.stroke();
    return;
  }

  if (type === 'shotgun_officer' || type === 'breach_shotgunner') {
    const stock = new Path2D();
    stock.moveTo(330, 226); stock.lineTo(386, 219); stock.lineTo(392, 248); stock.lineTo(344, 268); stock.closePath();
    outlinedPath(ctx, stock, '#6f4527', outline, 8);
    rounded(ctx, 374, 220, 96, 36, 8, '#1b2631', outline, 8);
    rounded(ctx, 390, 230, 22, 11, 3, accent, '#5b3b08', 3);
    ctx.beginPath(); ctx.moveTo(462, 238); ctx.lineTo(510, 238);
    ctx.strokeStyle = outline; ctx.lineWidth = 20; ctx.stroke();
    ctx.strokeStyle = '#9aa7b3'; ctx.lineWidth = 10; ctx.stroke();
    rounded(ctx, 418, 250, 50, 21, 7, '#523620', outline, 6);
    rounded(ctx, 428, 253, 30, 6, 3, '#7b5533', outline, 2);
    ctx.beginPath(); ctx.arc(456, 252, 8, 0, Math.PI * 2); ctx.fillStyle = '#cbd5e1'; ctx.fill();
    return;
  }

  if (type === 'patrol_officer') {
    rounded(ctx, 340, 220, 132, 38, 9, '#1a2732', outline, 8);
    rounded(ctx, 352, 230, 72, 10, 4, '#34506b', outline, 3);
    rounded(ctx, 380, 203, 58, 16, 5, '#0a1117', outline, 4);
    ctx.beginPath(); ctx.arc(434, 211, 6, 0, Math.PI * 2); ctx.fillStyle = '#67e8f9'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(468, 239); ctx.lineTo(508, 239);
    ctx.strokeStyle = outline; ctx.lineWidth = 14; ctx.stroke();
    ctx.strokeStyle = '#9aa7b3'; ctx.lineWidth = 6; ctx.stroke();
    rounded(ctx, 403, 255, 20, 35, 5, '#111a22', outline, 5);
    rounded(ctx, 452, 248, 22, 17, 5, '#0d151c', outline, 4);
    ctx.fillStyle = accent;
    ctx.fillRect(457, 253, 12, 6);
    return;
  }

  if (type === 'heavy_gunner' || type === 'apc_gunner' || type === 'sentry_gunner') {
    rounded(ctx, 326, 208, 126, 66, 22, '#202b36', outline, 10);
    rounded(ctx, 344, 218, 88, 44, 16, '#2d3a47', outline, 6);
    ctx.strokeStyle = accent; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(350, 230); ctx.lineTo(422, 230); ctx.stroke();
    ctx.beginPath(); ctx.arc(366, 276, 31, 0, Math.PI * 2); ctx.fillStyle = '#151e27'; ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 8; ctx.stroke();
    ctx.beginPath(); ctx.arc(366, 276, 12, 0, Math.PI * 2); ctx.fillStyle = '#65727d'; ctx.fill();
    for (let i = 0; i < 6; i++) {
      const y = 218 + i * 8;
      ctx.beginPath(); ctx.moveTo(442, y); ctx.lineTo(512, y);
      ctx.strokeStyle = outline; ctx.lineWidth = 10; ctx.stroke();
      ctx.strokeStyle = i % 2 ? '#b6c2cc' : '#7d8b97'; ctx.lineWidth = 4; ctx.stroke();
    }
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.arc(512, 218 + i * 8, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#1a222b'; ctx.fill();
    }
    rounded(ctx, 368, 190, 68, 18, 6, '#111923', outline, 4);
    ctx.beginPath(); ctx.moveTo(190, 226); ctx.quadraticCurveTo(276, 246, 334, 234);
    ctx.strokeStyle = '#3d4a56'; ctx.lineWidth = 15; ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const t = i / 6;
      ctx.beginPath();
      ctx.arc(198 + t * 126, 228 + Math.sin(t * Math.PI) * 14, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#d6a93a'; ctx.fill();
    }
    return;
  }

  if (type === 'grenade_launcher' || type === 'flashbang_trooper' || type === 'incendiary_trooper' || type === 'mortar_operator') {
    rounded(ctx, 334, 220, 112, 52, 19, '#39452a', outline, 9);
    rounded(ctx, 396, 230, 78, 30, 12, '#111920', outline, 5);
    ctx.beginPath(); ctx.arc(382, 272, 31, 0, Math.PI * 2); ctx.fillStyle = '#161f26'; ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 9; ctx.stroke();
    ctx.beginPath(); ctx.arc(382, 272, 13, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill();
    ctx.beginPath(); ctx.moveTo(472, 243); ctx.lineTo(512, 243);
    ctx.strokeStyle = outline; ctx.lineWidth = 27; ctx.stroke();
    ctx.strokeStyle = '#4b5732'; ctx.lineWidth = 15; ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(494 + i * 8, 243, 12, 0, Math.PI * 2);
      ctx.strokeStyle = '#0c1217'; ctx.lineWidth = 4; ctx.stroke();
    }
    return;
  }

  if (type === 'swat_sniper') {
    const stock = new Path2D();
    stock.moveTo(326, 228); stock.lineTo(382, 222); stock.lineTo(386, 250); stock.lineTo(338, 270); stock.closePath();
    outlinedPath(ctx, stock, '#0f151b', outline, 8);
    rounded(ctx, 366, 218, 148, 38, 8, '#141d25', outline, 8);
    rounded(ctx, 382, 194, 78, 22, 9, '#080f14', outline, 5);
    rounded(ctx, 394, 199, 52, 8, 4, '#243440', outline, 3);
    ctx.beginPath(); ctx.arc(462, 205, 5, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill();
    ctx.beginPath(); ctx.moveTo(500, 238); ctx.lineTo(512, 238);
    ctx.strokeStyle = outline; ctx.lineWidth = 18; ctx.stroke();
    ctx.strokeStyle = '#8d9aa6'; ctx.lineWidth = 8; ctx.stroke();
    rounded(ctx, 458, 232, 38, 18, 5, '#111820', outline, 5);
    ctx.beginPath(); ctx.moveTo(448, 252); ctx.lineTo(426, 310); ctx.moveTo(474, 252); ctx.lineTo(496, 310);
    ctx.strokeStyle = outline; ctx.lineWidth = 8; ctx.stroke();
    ctx.strokeStyle = '#5e6b76'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = accent;
    for (let i = 0; i < 4; i++) ctx.fillRect(474 + i * 11, 264 + i * 8, 8, 4);
    return;
  }

  if (type === 'laser_cannon') {
    rounded(ctx, 330, 206, 132, 62, 23, '#dce7ef', outline, 10);
    rounded(ctx, 344, 216, 102, 42, 16, '#0b1c24', outline, 6);
    for (let i = 0; i < 3; i++) {
      rounded(ctx, 360 + i * 24, 222, 13, 30, 6, accent, '#0a4d58', 3);
    }
    rounded(ctx, 446, 218, 48, 38, 14, '#c6d5e1', outline, 6);
    ctx.beginPath(); ctx.arc(488, 237, 18, 0, Math.PI * 2); ctx.fillStyle = '#e6fdff'; ctx.fill();
    ctx.strokeStyle = accent; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.arc(488, 237, 8, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(220, 246); ctx.bezierCurveTo(268, 300, 302, 270, 336, 252);
    ctx.strokeStyle = '#0b1c24'; ctx.lineWidth = 11; ctx.stroke();
    ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.stroke();
    return;
  }

  if (type === 'riot_shield') {
    ctx.beginPath(); ctx.moveTo(352, 300); ctx.lineTo(428, 194);
    ctx.strokeStyle = outline; ctx.lineWidth = 22; ctx.stroke();
    ctx.strokeStyle = '#8d9aa6'; ctx.lineWidth = 11; ctx.stroke();
    const shield = new Path2D();
    shield.moveTo(336, 176); shield.quadraticCurveTo(418, 168, 452, 194);
    shield.lineTo(444, 340); shield.quadraticCurveTo(394, 368, 342, 334); shield.closePath();
    outlinedPath(ctx, shield, '#2c7094', outline, 13);
    const inset = new Path2D();
    inset.moveTo(352, 190); inset.quadraticCurveTo(412, 184, 436, 202);
    inset.lineTo(430, 328); inset.quadraticCurveTo(394, 350, 354, 324); inset.closePath();
    outlinedPath(ctx, inset, '#1d4f6a', '#0b2635', 5);
    rounded(ctx, 368, 208, 54, 28, 8, '#0c2232', '#5aa9c9', 4);
    ctx.fillStyle = 'rgba(186,230,253,0.55)';
    ctx.fillRect(374, 214, 18, 16);
    ctx.fillStyle = '#e2f6ff';
    ctx.fillRect(360, 252, 72, 15);
    ctx.fillStyle = '#0e3550';
    ctx.font = '900 17px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('POLICE', 396, 306);
    ctx.textAlign = 'left';
    ctx.fillStyle = accent;
    for (const [bx, by] of [[350, 200], [438, 205], [350, 322], [431, 331]]) {
      ctx.beginPath(); ctx.arc(bx, by, 4, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }

  if (type === 'shovel_tool') {
    ctx.save();
    ctx.translate(408, 258);
    ctx.rotate(-0.62);
    rounded(ctx, -9, -96, 18, 176, 7, '#8a542e', outline, 7);
    rounded(ctx, -11, 54, 22, 24, 8, '#5f361b', outline, 5);
    const blade = new Path2D();
    blade.moveTo(-28, -108); blade.lineTo(28, -108); blade.lineTo(36, -78);
    blade.quadraticCurveTo(0, -62, -36, -78); blade.closePath();
    outlinedPath(ctx, blade, '#c4cbd0', '#4b5563', 6);
    ctx.strokeStyle = '#7d8790'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-18, -100); ctx.lineTo(-20, -76); ctx.moveTo(0, -104); ctx.lineTo(0, -70); ctx.stroke();
    ctx.restore();
    ctx.beginPath(); ctx.arc(360, 300, 15, 0, Math.PI * 2);
    ctx.fillStyle = '#facc15'; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 5; ctx.stroke();
    return;
  }

  if (type === 'taser_officer') {
    // Volt baton with arc prongs and a charged blue-glowing core.
    ctx.save();
    ctx.translate(412, 252);
    ctx.rotate(-0.2);
    rounded(ctx, -92, -14, 196, 28, 12, '#1d2833', outline, 7);
    rounded(ctx, 54, -9, 52, 18, 7, accent, '#0a4d58', 4);
    ctx.strokeStyle = '#e0fbff'; ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(66 + i * 14, -14);
      ctx.lineTo(74 + i * 14, -32);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(66 + i * 14, 14);
      ctx.lineTo(74 + i * 14, 32);
      ctx.stroke();
    }
    ctx.fillStyle = '#22d3ee';
    ctx.beginPath(); ctx.arc(30, 0, 9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    rounded(ctx, 356, 282, 20, 34, 6, '#111a22', outline, 5);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(362, 252, 10, 8);
    return;
  }

  if (type === 'cryo_enforcer') {
    // Cryo canister launcher with frost vents and a frosted drum.
    rounded(ctx, 336, 222, 120, 46, 18, '#dbeafe', outline, 9);
    rounded(ctx, 392, 232, 84, 26, 10, '#e8f4ff', outline, 5);
    ctx.beginPath(); ctx.arc(374, 264, 30, 0, Math.PI * 2); ctx.fillStyle = '#bfdbfe'; ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 8; ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(374, 264, 22, i * 2.1, i * 2.1 + 1.2);
      ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(474, 244); ctx.lineTo(512, 244);
    ctx.strokeStyle = outline; ctx.lineWidth = 24; ctx.stroke();
    ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 13; ctx.stroke();
    rounded(ctx, 408, 208, 62, 16, 6, '#0b2233', outline, 4);
    ctx.fillStyle = '#f8fafc';
    for (let i = 0; i < 4; i++) ctx.fillRect(418 + i * 12, 212, 7, 7);
    return;
  }

  if (type === 'recon_drone') {
    // Handheld uplink console with a hovering quad-rotor spotter above.
    rounded(ctx, 356, 250, 96, 62, 10, '#312546', outline, 8);
    rounded(ctx, 366, 258, 76, 30, 6, '#0b1118', outline, 4);
    ctx.fillStyle = accent;
    ctx.fillRect(372, 264, 46, 4);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(372, 273, 30, 3);
    ctx.beginPath(); ctx.moveTo(456, 254); ctx.lineTo(482, 206);
    ctx.strokeStyle = outline; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 2.5; ctx.stroke();
    rounded(ctx, 452, 168, 74, 22, 9, '#2b2140', outline, 6);
    rounded(ctx, 466, 174, 46, 10, 4, '#101826', outline, 3);
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(489, 179, 5, 0, Math.PI * 2); ctx.fill();
    for (const [rbx, rby] of [[452, 172], [526, 172], [452, 186], [526, 186]]) {
      ctx.beginPath(); ctx.arc(rbx, rby, 10, 0, Math.PI * 2);
      ctx.strokeStyle = outline; ctx.lineWidth = 5; ctx.stroke();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 2.5; ctx.stroke();
    }
    return;
  }

  if (type === 'supply_officer') {
    // Stack of requisition crates stamped with the department cross.
    rounded(ctx, 366, 250, 126, 88, 12, '#4b5a30', outline, 8);
    rounded(ctx, 366, 250, 126, 24, 8, '#5d6d3c', outline, 5);
    ctx.fillStyle = '#d9f99d';
    ctx.fillRect(376, 282, 106, 8);
    ctx.fillStyle = '#a3e635';
    ctx.fillRect(420, 262, 18, 64);
    ctx.fillRect(396, 290, 66, 14);
    ctx.strokeStyle = outline; ctx.lineWidth = 4;
    ctx.strokeRect(376, 304, 106, 20);
    return;
  }

  if (type === 'railgun_marksman') {
    // Shoulder-mounted railgun with twin accelerator rails and violet coils.
    rounded(ctx, 320, 214, 150, 52, 14, '#231d38', outline, 9);
    rounded(ctx, 338, 222, 96, 12, 5, '#4338ca', outline, 3);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(356 + i * 26, 262, 11, 0, Math.PI * 2);
      ctx.fillStyle = '#120f1e'; ctx.fill();
      ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(470, 226); ctx.lineTo(512, 226);
    ctx.moveTo(470, 254); ctx.lineTo(512, 254);
    ctx.strokeStyle = outline; ctx.lineWidth = 12; ctx.stroke();
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 5; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(470, 240); ctx.lineTo(512, 240);
    ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.stroke();
    rounded(ctx, 400, 184, 58, 20, 7, '#151122', outline, 5);
    ctx.fillStyle = accent;
    ctx.fillRect(410, 190, 38, 4);
    rounded(ctx, 396, 268, 22, 34, 6, '#0f0c1a', outline, 5);
    return;
  }
}

function drawThiefWeapon(ctx: CanvasRenderingContext2D, type: ThiefUnitType, outline: string, accent: string) {
  if (type === 'shiv_runner') {
    ctx.save();
    ctx.translate(430, 248);
    ctx.rotate(-0.38);
    ctx.beginPath(); ctx.moveTo(-78, 0); ctx.lineTo(72, 0);
    ctx.strokeStyle = outline; ctx.lineWidth = 23; ctx.stroke();
    ctx.strokeStyle = '#aeb8bf'; ctx.lineWidth = 12; ctx.stroke();
    ctx.beginPath(); ctx.arc(72, -12, 18, Math.PI * 0.45, Math.PI * 1.55);
    ctx.strokeStyle = outline; ctx.lineWidth = 17; ctx.stroke();
    ctx.strokeStyle = '#dc4b45'; ctx.lineWidth = 9; ctx.stroke();
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(-72, -4, 16, 4);
    ctx.restore();
    return;
  }

  if (type === 'smg_raider') {
    rounded(ctx, 344, 224, 98, 36, 8, '#151c22', outline, 8);
    rounded(ctx, 352, 232, 32, 9, 4, accent, '#3d2b18', 3);
    rounded(ctx, 376, 258, 20, 34, 5, '#0e1418', outline, 5);
    ctx.beginPath(); ctx.arc(390, 270, 24, 0, Math.PI * 2);
    ctx.fillStyle = '#20282f'; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(390, 270, 9, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill();
    ctx.beginPath(); ctx.moveTo(440, 240); ctx.lineTo(506, 240);
    ctx.strokeStyle = outline; ctx.lineWidth = 14; ctx.stroke();
    ctx.strokeStyle = '#98a4ae'; ctx.lineWidth = 6; ctx.stroke();
    rounded(ctx, 430, 213, 34, 10, 4, '#0c1217', outline, 4);
    ctx.beginPath(); ctx.moveTo(344, 230); ctx.lineTo(320, 250); ctx.lineTo(338, 268);
    ctx.strokeStyle = outline; ctx.lineWidth = 9; ctx.stroke();
    return;
  }

  if (type === 'assault_thief' || type === 'syndicate_captain') {
    const stock = new Path2D();
    stock.moveTo(326, 228); stock.lineTo(380, 222); stock.lineTo(384, 250); stock.lineTo(336, 268); stock.closePath();
    outlinedPath(ctx, stock, '#1e261b', outline, 8);
    rounded(ctx, 366, 218, 140, 40, 8, '#171f18', outline, 8);
    rounded(ctx, 376, 226, 58, 9, 4, '#435235', outline, 3);
    rounded(ctx, 394, 196, 62, 18, 6, '#0b100c', outline, 4);
    ctx.beginPath(); ctx.arc(446, 205, 5, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill();
    const mag = new Path2D();
    mag.moveTo(410, 256); mag.lineTo(440, 256); mag.lineTo(432, 302); mag.lineTo(404, 298); mag.closePath();
    outlinedPath(ctx, mag, '#131a12', outline, 5);
    ctx.beginPath(); ctx.moveTo(500, 238); ctx.lineTo(512, 238);
    ctx.strokeStyle = outline; ctx.lineWidth = 16; ctx.stroke();
    ctx.strokeStyle = '#99a5ad'; ctx.lineWidth = 7; ctx.stroke();
    rounded(ctx, 456, 232, 30, 15, 5, '#101610', outline, 4);
    return;
  }

  if (type === 'riot_breacher') {
    const shield = new Path2D();
    shield.moveTo(336, 168); shield.quadraticCurveTo(424, 160, 460, 190);
    shield.lineTo(452, 342); shield.quadraticCurveTo(398, 372, 342, 336); shield.closePath();
    outlinedPath(ctx, shield, '#2d353c', outline, 13);
    ctx.save();
    ctx.clip(shield);
    const inset = new Path2D();
    inset.moveTo(350, 186); inset.quadraticCurveTo(416, 180, 442, 200);
    inset.lineTo(436, 330); inset.quadraticCurveTo(398, 354, 354, 326); inset.closePath();
    ctx.fillStyle = '#1b2126';
    ctx.fill(inset);
    ctx.strokeStyle = accent; ctx.lineWidth = 18;
    for (let i = -3; i < 9; i++) {
      ctx.beginPath();
      ctx.moveTo(350 + i * 30, 240); ctx.lineTo(404 + i * 30, 302);
      ctx.stroke();
      ctx.strokeStyle = '#11161a'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(362 + i * 30, 240); ctx.lineTo(416 + i * 30, 302); ctx.stroke();
      ctx.strokeStyle = accent; ctx.lineWidth = 18;
    }
    ctx.restore();
    rounded(ctx, 366, 202, 58, 28, 8, '#0d1216', '#93a4af', 4);
    ctx.fillStyle = 'rgba(191,219,254,0.35)';
    ctx.fillRect(372, 208, 20, 16);
    outlinedPath(ctx, shield, 'rgba(0,0,0,0)', outline, 12);
    ctx.fillStyle = '#cbd5e1';
    for (const [bx, by] of [[350, 192], [446, 200], [348, 322], [438, 330]]) {
      ctx.beginPath(); ctx.arc(bx, by, 5, 0, Math.PI * 2); ctx.fill();
    }
    return;
  }

  if (type === 'demolition_saboteur') {
    for (let i = 0; i < 4; i++) {
      rounded(ctx, 388 + i * 26, 216, 24, 92, 10, i % 2 ? '#ef4444' : '#dc2626', '#5a1010', 6);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(392 + i * 26, 236, 16, 7);
      ctx.fillRect(392 + i * 26, 274, 16, 7);
    }
    rounded(ctx, 380, 222, 122, 15, 5, '#1b1f24', outline, 4);
    rounded(ctx, 380, 286, 122, 15, 5, '#1b1f24', outline, 4);
    ctx.beginPath(); ctx.moveTo(410, 216); ctx.quadraticCurveTo(432, 188, 470, 206);
    ctx.strokeStyle = outline; ctx.lineWidth = 8; ctx.stroke();
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4; ctx.stroke();
    rounded(ctx, 458, 242, 48, 58, 9, '#20262c', outline, 6);
    rounded(ctx, 466, 250, 32, 20, 5, '#0b1014', outline, 4);
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(482, 278, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(490, 242); ctx.lineTo(502, 204);
    ctx.strokeStyle = outline; ctx.lineWidth = 8; ctx.stroke();
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4; ctx.stroke();
    return;
  }

  if (type === 'gadget_carrier') {
    rounded(ctx, 404, 214, 92, 72, 12, '#3b4527', outline, 8);
    rounded(ctx, 414, 224, 72, 24, 6, '#0b1114', outline, 4);
    ctx.fillStyle = accent;
    ctx.fillRect(422, 231, 42, 4);
    ctx.fillStyle = accent;
    ctx.fillRect(422, 239, 24, 3);
    ctx.beginPath(); ctx.arc(424, 266, 8, 0, Math.PI * 2); ctx.fillStyle = '#111820'; ctx.fill();
    ctx.strokeStyle = '#768052'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(470, 266, 8, 0, Math.PI * 2); ctx.fillStyle = '#111820'; ctx.fill();
    ctx.strokeStyle = '#768052'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(488, 214); ctx.lineTo(506, 126);
    ctx.strokeStyle = outline; ctx.lineWidth = 8; ctx.stroke();
    ctx.strokeStyle = '#b0bf8a'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(506, 124, 6, 0, Math.PI * 2); ctx.fillStyle = '#d9f99d'; ctx.fill();
    // Compact RC car skulking at the thief's feet.
    rounded(ctx, 300, 432, 96, 27, 9, '#38452a', outline, 7);
    rounded(ctx, 320, 416, 52, 20, 7, '#4d5c33', outline, 5);
    rounded(ctx, 336, 421, 20, 10, 3, '#0d1410', outline, 3);
    ctx.beginPath(); ctx.arc(318, 462, 13, 0, Math.PI * 2); ctx.fillStyle = '#14181d'; ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.arc(380, 462, 13, 0, Math.PI * 2); ctx.fillStyle = '#14181d'; ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 4; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(388, 426); ctx.lineTo(398, 398);
    ctx.strokeStyle = outline; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = '#999a9c'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(314, 442, 5, 0, Math.PI * 2); ctx.fill();
    return;
  }

  if (type === 'vault_cracker') {
    // Two-handed hydraulic vault drill with hazard chevrons and spinning bit.
    rounded(ctx, 348, 230, 118, 44, 18, '#3f3f46', outline, 9);
    rounded(ctx, 400, 240, 84, 26, 12, '#1c1917', outline, 5);
    rounded(ctx, 372, 264, 26, 38, 8, '#292524', outline, 5);
    ctx.save();
    ctx.translate(484, 250);
    const bit = new Path2D();
    bit.moveTo(0, -20); bit.lineTo(30, 0); bit.lineTo(0, 20); bit.closePath();
    outlinedPath(ctx, bit, '#71717a', outline, 5);
    ctx.strokeStyle = accent; ctx.lineWidth = 5;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(0, 0, 8 + i * 6, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#f59e0b' : '#111827';
      ctx.fillRect(356 + i * 16, 236, 10, 14);
    }
    return;
  }

  if (type === 'undead_shambler' || type === 'plague_zombie') {
    // Outstretched rotting arm with hooked claws.
    ctx.beginPath(); ctx.moveTo(330, 258); ctx.lineTo(408, 236); ctx.lineTo(468, 250);
    ctx.strokeStyle = outline; ctx.lineWidth = 34; ctx.stroke();
    ctx.strokeStyle = '#8da46f'; ctx.lineWidth = 22; ctx.stroke();
    ctx.strokeStyle = 'rgba(60,80,44,0.55)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(392, 228); ctx.lineTo(398, 246); ctx.moveTo(428, 238); ctx.lineTo(432, 256); ctx.stroke();
    const palm = new Path2D();
    palm.moveTo(462, 232); palm.lineTo(486, 226); palm.lineTo(496, 254); palm.lineTo(470, 268); palm.closePath();
    outlinedPath(ctx, palm, '#8da46f', outline, 6);
    ctx.strokeStyle = '#c9c2a4'; ctx.lineWidth = 7;
    for (let i = 0; i < 4; i++) {
      const cy = 224 + i * 13;
      ctx.beginPath();
      ctx.moveTo(486, cy); ctx.quadraticCurveTo(504, cy - 4, 512, cy + 8);
      ctx.stroke();
    }
    ctx.fillStyle = '#8c1c1c';
    ctx.beginPath(); ctx.arc(478, 252, 3, 0, Math.PI * 2); ctx.fill();
    return;
  }

  if (type === 'giant_enforcer') {
    // Massive two-handed sledgehammer braced across the shoulder.
    ctx.save();
    ctx.translate(410, 236);
    ctx.rotate(-0.5);
    rounded(ctx, -12, -158, 24, 300, 9, '#6b4a2f', outline, 8);
    ctx.strokeStyle = '#3a2718'; ctx.lineWidth = 4;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(-10, -140 + i * 46); ctx.lineTo(10, -132 + i * 46); ctx.stroke();
    }
    rounded(ctx, -54, -198, 108, 76, 16, '#4a5158', outline, 10);
    rounded(ctx, -60, -190, 16, 60, 6, '#606a73', outline, 5);
    rounded(ctx, 44, -190, 16, 60, 6, '#606a73', outline, 5);
    ctx.fillStyle = '#9aa3ab';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(0, -176 + i * 18, 5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(-38, -140, 76, 8);
    ctx.restore();
    rounded(ctx, 372, 206, 64, 30, 10, '#2b241e', outline, 5);
    return;
  }

  if (type === 'shadow_blinker') {
    // Twin phase-blades humming with unstable violet energy.
    ctx.save();
    ctx.translate(430, 244);
    ctx.rotate(-0.42);
    for (const offset of [-26, 26]) {
      ctx.beginPath(); ctx.moveTo(-58, offset); ctx.lineTo(66, offset);
      ctx.strokeStyle = outline; ctx.lineWidth = 13; ctx.stroke();
      ctx.strokeStyle = '#b794f4'; ctx.lineWidth = 6; ctx.stroke();
      const tip = new Path2D();
      tip.moveTo(66, offset - 13); tip.lineTo(106, offset); tip.lineTo(66, offset + 13); tip.closePath();
      outlinedPath(ctx, tip, accent, '#2e1065', 4);
    }
    ctx.restore();
    ctx.fillStyle = accent;
    ctx.beginPath(); ctx.arc(382, 292, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(396, 282, 4, 0, Math.PI * 2); ctx.fill();
    return;
  }

  if (type === 'iron_juggernaut') {
    // Riveted two-handed iron maul, heavier and more brutal than the enforcer hammer.
    ctx.save();
    ctx.translate(398, 230);
    ctx.rotate(-0.44);
    rounded(ctx, -14, -150, 28, 286, 8, '#3b332c', outline, 9);
    ctx.strokeStyle = '#6b5f52'; ctx.lineWidth = 5;
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(-12, -130 + i * 44); ctx.lineTo(12, -122 + i * 44); ctx.stroke();
    }
    rounded(ctx, -62, -204, 124, 84, 14, '#4a443e', outline, 11);
    rounded(ctx, -50, -194, 100, 22, 8, '#6a625a', outline, 4);
    ctx.fillStyle = '#9aa1a7';
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 2; j++) {
        ctx.beginPath(); ctx.arc(-34 + i * 24, -156 + j * 22, 5, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-56, -190); ctx.lineTo(-72, -206); ctx.moveTo(54, -190); ctx.lineTo(70, -206);
    ctx.moveTo(-56, -118); ctx.lineTo(-72, -102); ctx.moveTo(54, -118); ctx.lineTo(70, -102);
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.fillRect(-40, -138, 80, 7);
    ctx.restore();
    rounded(ctx, 366, 200, 70, 32, 10, '#2b2622', outline, 5);
    return;
  }

  if (type === 'tesla_saboteur') {
    // Leyden-coil staff crackling with stored lightning.
    ctx.save();
    ctx.translate(420, 250);
    ctx.rotate(-0.3);
    rounded(ctx, -14, -74, 28, 250, 9, '#20262c', outline, 7);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 6;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.ellipse(0, -40 + i * 24, 24, 8, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, -92, 26, 0, Math.PI * 2);
    ctx.fillStyle = '#0e2f3a'; ctx.fill();
    ctx.strokeStyle = outline; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -92, 13, 0, Math.PI * 2);
    ctx.fillStyle = accent; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -92, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#ecfeff'; ctx.fill();
    ctx.strokeStyle = '#cffafe'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-30, -120); ctx.lineTo(-14, -136); ctx.lineTo(-2, -120); ctx.lineTo(14, -140); ctx.lineTo(30, -122);
    ctx.stroke();
    ctx.restore();
    rounded(ctx, 360, 282, 22, 32, 6, '#0f1a20', outline, 5);
    return;
  }
}

function getSpriteTexture(type: PoliceUnitType | ThiefUnitType, faction: 'police' | 'thief'): THREE.CanvasTexture {
  const key = `${faction}:${type}`;
  let texture = spriteTextureCache.get(key);
  if (!texture) {
    texture = new THREE.CanvasTexture(drawCharacterSprite(type, faction));
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.generateMipmaps = true;
    texture.needsUpdate = true;
    spriteTextureCache.set(key, texture);
  }
  return texture;
}

/** Build every battlefield sprite once during scene startup so the first spawn never swaps art. */
export function prewarmCharacterSprites() {
  for (const type of POLICE_TYPES) getSpriteTexture(type, 'police');
  for (const type of THIEF_TYPES) getSpriteTexture(type, 'thief');
}

export function getPoliceUnitPortraitDataUrl(type: PoliceUnitType): string {
  const cached = portraitDataUrlCache.get(type);
  if (cached) return cached;
  const source = drawCharacterSprite(type, 'police');
  const canvas = document.createElement('canvas');
  canvas.width = CHARACTER_SPRITE_SIZE;
  canvas.height = CHARACTER_SPRITE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return source.toDataURL('image/png');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  // Bust crop keeps helmets, masks, torso colors and held gear readable in 32px dock cards.
  const cropX = 112;
  const cropY = 70;
  const cropW = 400;
  const cropH = 320;
  const scale = CHARACTER_SPRITE_SIZE / cropW;
  const drawH = cropH * scale;
  ctx.drawImage(source, cropX, cropY, cropW, cropH, 0, (CHARACTER_SPRITE_SIZE - drawH) / 2, CHARACTER_SPRITE_SIZE, drawH);
  const dataUrl = canvas.toDataURL('image/png');
  portraitDataUrlCache.set(type, dataUrl);
  return dataUrl;
}

function healthColor(ratio: number, faction: 'police' | 'thief' = 'police'): THREE.Color {
  const healthy = new THREE.Color(faction === 'police' ? 0x10b981 : 0xf97316);
  const amber = new THREE.Color(0xf59e0b);
  const critical = new THREE.Color(faction === 'police' ? 0xf43f5e : 0xdc2626);
  if (ratio >= 0.5) return amber.clone().lerp(healthy, (ratio - 0.5) * 2);
  return critical.clone().lerp(amber, ratio * 2);
}

function createHealthBar(hp: number, maxHp: number, yOffset = 2.1, faction: 'police' | 'thief' = 'police'): THREE.Group {
  const pct = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  const bar = new THREE.Group();
  bar.position.y = yOffset;
  bar.name = 'unit-health-bar';
  bar.userData.healthRatio = pct;
  bar.userData.healthFaction = faction;

  const frame = new THREE.Mesh(healthBarFrameGeometry, healthBarFrameMaterial);
  frame.renderOrder = 20;
  const track = new THREE.Mesh(healthBarTrackGeometry, healthBarTrackMaterial);
  track.position.z = 0.001;
  track.renderOrder = 21;
  bar.add(frame, track);

  const fg = new THREE.Mesh(
    healthBarFillGeometry,
    new THREE.MeshBasicMaterial({ color: healthColor(pct, faction), depthTest: false, depthWrite: false })
  );
  fg.position.x = -(HEALTH_BAR_WIDTH / 2) * (1 - pct);
  fg.position.z = 0.002;
  fg.scale.x = pct;
  fg.renderOrder = 22;
  fg.name = 'unit-health-fill';
  bar.userData.healthFill = fg;
  bar.add(fg);

  for (const tickX of [-HEALTH_BAR_WIDTH / 4, 0, HEALTH_BAR_WIDTH / 4]) {
    const tick = new THREE.Mesh(healthBarTickGeometry, healthBarTickMaterial);
    tick.position.set(tickX, 0, 0.003);
    tick.renderOrder = 23;
    bar.add(tick);
  }
  return bar;
}

/** Attach/update a readable overhead bar for imported character models. */
export function updateUnitHealthBar(root: THREE.Group, hp: number, maxHp: number, yOffset = 1.82, faction: 'police' | 'thief' = 'police') {
  let bar = root.getObjectByName('unit-health-bar') as THREE.Group | undefined;
  if (!bar) {
    bar = createHealthBar(hp, maxHp, yOffset, faction);
    root.add(bar);
  }
  const ratio = Math.max(0, Math.min(1, hp / Math.max(maxHp, 1)));
  bar.userData.healthRatio = ratio;
  const fill = bar.userData.healthFill as THREE.Mesh | undefined;
  if (!fill) return;
  fill.scale.x = ratio;
  fill.position.x = -(HEALTH_BAR_WIDTH / 2) * (1 - ratio);
  (fill.material as THREE.MeshBasicMaterial).color.copy(healthColor(ratio, faction));
}

export function createDispatchConsoleMesh(): { group: THREE.Group; refs: CharacterAnimationRefs } {
  const group = new THREE.Group();
  const refs: CharacterAnimationRefs = {};

  const auraGeo = new THREE.PlaneGeometry(1.5, 1.5);
  const auraMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0.35,
    side: THREE.DoubleSide,
  });
  const aura = new THREE.Mesh(auraGeo, auraMat);
  aura.rotation.x = -Math.PI / 2;
  aura.position.y = 0.04;
  group.add(aura);
  refs.aura = aura;

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.72, 12), MAT.consoleWhite);
  base.position.set(0, 0.36, 0);
  group.add(base);

  const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.07, 0.72), MAT.consoleGrey);
  keyboard.rotation.z = -0.16;
  keyboard.position.set(0.28, 0.73, 0);
  group.add(keyboard);
  for (const side of [-1, 1]) {
    const monitor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.52, 0.58), MAT.consoleGrey);
    monitor.position.set(-0.11, 1.04, side * 0.22);
    monitor.rotation.z = -0.08;
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.34), getRadarScreenMaterial());
    screen.rotation.y = Math.PI / 2;
    screen.rotation.x = -0.12;
    screen.position.set(-0.025, 1.08, side * 0.22);
    group.add(monitor, screen);
  }

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.45, 12), MAT.consoleGrey);
  mast.position.set(-0.15, 1.48, 0);
  group.add(mast);

  const dishPivot = new THREE.Group();
  dishPivot.position.set(-0.15, 1.72, 0);
  const dishBowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.42),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.35, metalness: 0.4, side: THREE.DoubleSide })
  );
  dishBowl.rotation.z = -Math.PI * 0.32;
  const feedHorn = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 8), MAT.gunMetal);
  feedHorn.position.set(0.18, 0.14, 0);
  feedHorn.rotation.z = -Math.PI * 0.32;
  const feedTip = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), MAT.cyanGlow);
  feedTip.position.set(0.3, 0.23, 0);
  dishPivot.add(dishBowl, feedHorn, feedTip);
  group.add(dishPivot);
  refs.dish = dishPivot;

  enableShadows(group);
  return { group, refs };
}

/* ------------------------------------------------------------------------- */
/* Articulated 3D characters                                                   */
/* ------------------------------------------------------------------------- */

const POLICE_WEAPON_KIND: Record<PoliceUnitType, RigWeaponKind> = {
  basic_pistol: 'pistol',
  shotgun_officer: 'shotgun',
  patrol_officer: 'rifle',
  heavy_gunner: 'heavy',
  grenade_launcher: 'launcher',
  swat_sniper: 'sniper',
  laser_cannon: 'rifle',
  riot_shield: 'shield',
  bomb_squad: 'none',
  shovel_tool: 'melee',
  taser_officer: 'pistol',
  cryo_enforcer: 'rifle',
  recon_drone: 'pistol',
  railgun_marksman: 'sniper',
  flashbang_trooper: 'launcher',
  apc_gunner: 'heavy',
  dual_wielder: 'dual',
  breach_shotgunner: 'shotgun',
  sentry_gunner: 'heavy',
  incendiary_trooper: 'launcher',
  supply_officer: 'pistol',
  mortar_operator: 'launcher',
  spike_strip: 'none',
};

const THIEF_WEAPON_KIND: Record<ThiefUnitType, RigWeaponKind> = {
  shiv_runner: 'melee',
  smg_raider: 'rifle',
  assault_thief: 'rifle',
  riot_breacher: 'shield',
  demolition_saboteur: 'melee',
  gadget_carrier: 'pistol',
  undead_shambler: 'melee',
  giant_enforcer: 'melee',
  shadow_blinker: 'melee',
  iron_juggernaut: 'melee',
  plague_zombie: 'melee',
  tesla_saboteur: 'rifle',
  vault_cracker: 'melee',
  syndicate_captain: 'rifle',
  getaway_cyclist: 'pistol',
  armored_van_raider: 'heavy',
  bone_sprinter: 'melee',
  toxic_bloater: 'melee',
  titan_colossus: 'melee',
  warlord_goliath: 'melee',
};

interface GearSurface {
  roughness?: number;
  metalness?: number;
  emissive?: string;
  emissiveIntensity?: number;
}

const gearSourceCache = new Map<string, THREE.MeshStandardMaterial>();
const gearGeometryCache = new Map<string, THREE.BufferGeometry>();

function gearSource(color: string, surface: GearSurface = {}): THREE.MeshStandardMaterial {
  const key = `${color}|${surface.roughness ?? 0.62}|${surface.metalness ?? 0.18}|${surface.emissive ?? ''}|${surface.emissiveIntensity ?? 0}`;
  let source = gearSourceCache.get(key);
  if (!source) {
    source = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness: surface.roughness ?? 0.62,
      metalness: surface.metalness ?? 0.18,
      emissive: new THREE.Color(surface.emissive ?? 0x000000),
      emissiveIntensity: surface.emissiveIntensity ?? 0,
    });
    source.userData.sharedCharacterResource = true;
    gearSourceCache.set(key, source);
  }
  return source;
}

function gearGeometry(key: string, factory: () => THREE.BufferGeometry): THREE.BufferGeometry {
  let geometry = gearGeometryCache.get(key);
  if (!geometry) {
    geometry = factory();
    geometry.userData.sharedCharacterResource = true;
    gearGeometryCache.set(key, geometry);
  }
  return geometry;
}

const boxGeometry = (w: number, h: number, d: number) =>
  gearGeometry(`box:${w}:${h}:${d}`, () => new THREE.BoxGeometry(w, h, d));
const cylGeometry = (top: number, bottom: number, height: number, segments = 10) =>
  gearGeometry(`cyl:${top}:${bottom}:${height}:${segments}`, () => new THREE.CylinderGeometry(top, bottom, height, segments));
const coneGeometry = (radius: number, height: number, segments = 8) =>
  gearGeometry(`cone:${radius}:${height}:${segments}`, () => new THREE.ConeGeometry(radius, height, segments));
const unitSphereGeometry = gearGeometry('sphere', () => new THREE.SphereGeometry(0.5, 16, 12));

/** Collects per-instance clones so hit flashes and corpse fades never bleed across units. */
class GearKit {
  readonly materials: THREE.Material[] = [];
  private clones = new Map<string, THREE.Material>();

  standard(color: string, surface?: GearSurface): THREE.MeshStandardMaterial {
    const source = gearSource(color, surface);
    let clone = this.clones.get(source.uuid);
    if (!clone) {
      clone = source.clone();
      this.clones.set(source.uuid, clone);
      this.materials.push(clone);
    }
    return clone as THREE.MeshStandardMaterial;
  }

  glow(color: string): THREE.MeshBasicMaterial {
    const key = `glow:${color}`;
    let material = this.clones.get(key);
    if (!material) {
      material = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), toneMapped: false });
      this.clones.set(key, material);
      this.materials.push(material);
    }
    return material as THREE.MeshBasicMaterial;
  }
}

function gearPart(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  position: [number, number, number],
  rotation?: [number, number, number],
  scale?: [number, number, number]
): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(position[0], position[1], position[2]);
  if (rotation) mesh.rotation.set(rotation[0], rotation[1], rotation[2]);
  if (scale) mesh.scale.set(scale[0], scale[1], scale[2]);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function unitHeight(type: PoliceUnitType | ThiefUnitType, faction: 'police' | 'thief'): number {
  if (faction === 'thief') {
    if (type === 'warlord_goliath') return 3.5;
    if (type === 'titan_colossus') return 3.3;
    if (type === 'iron_juggernaut') return 3.0;
    if (type === 'giant_enforcer') return 2.9;
    if (type === 'armored_van_raider') return 2.0;
    if (type === 'getaway_cyclist') return 1.5;
  }
  if (type === 'spike_strip') return 0.5;
  if (type === 'bomb_squad') return 2.32;
  if (POLICE_SPRITES[type as PoliceUnitType]?.build === 'heavy' || THIEF_SPRITES[type as ThiefUnitType]?.build === 'heavy') {
    return 2.18;
  }
  return 2.1;
}

/* ------------------------------------------------------------------------- */
/* Natural human rig                                                          */
/* ------------------------------------------------------------------------- */

interface RigSurface {
  roughness?: number;
  metalness?: number;
  emissive?: THREE.ColorRepresentation;
  emissiveIntensity?: number;
  side?: THREE.Side;
}

/** Per-unit material kit: clones keep the procedural fabric / vest / leather
 * maps from the shared palette while staying isolated for fades and hit flashes. */
class RigKit {
  readonly materials: THREE.Material[] = [];
  readonly flash: THREE.MeshStandardMaterial[] = [];
  private cache = new Map<string, THREE.Material>();

  from(source: THREE.MeshStandardMaterial, color: string, surface: RigSurface = {}): THREE.MeshStandardMaterial {
    const key = `${source.uuid}|${color}|${surface.roughness ?? ''}|${surface.metalness ?? ''}|${surface.emissive ?? ''}|${surface.emissiveIntensity ?? ''}|${surface.side ?? ''}`;
    let material = this.cache.get(key) as THREE.MeshStandardMaterial | undefined;
    if (!material) {
      material = source.clone() as THREE.MeshStandardMaterial;
      material.color.set(color);
      if (surface.roughness !== undefined) material.roughness = surface.roughness;
      if (surface.metalness !== undefined) material.metalness = surface.metalness;
      if (surface.side !== undefined) material.side = surface.side;
      material.emissive.set(surface.emissive ?? 0x000000);
      material.emissiveIntensity = surface.emissiveIntensity ?? 0;
      material.userData.baseColor = material.color.clone();
      material.userData.baseEmissive = material.emissive.clone();
      material.userData.baseEmissiveIntensity = material.emissiveIntensity;
      this.cache.set(key, material);
      this.materials.push(material);
      this.flash.push(material);
    }
    return material;
  }

  cloth(color: string, surface?: RigSurface) { return this.from(MAT.navyUniform, color, surface); }
  vest(color: string, surface?: RigSurface) { return this.from(MAT.vest, color, surface); }
  denim(color: string, surface?: RigSurface) { return this.from(MAT.thiefPants, color, surface); }
  knit(color: string, surface?: RigSurface) { return this.from(MAT.balaclava, color, surface); }
  leather(color: string, surface?: RigSurface) { return this.from(MAT.boots, color, surface); }
  metal(color: string, surface?: RigSurface) { return this.from(MAT.gunMetal, color, surface); }
  gunDark(color: string, surface?: RigSurface) { return this.from(MAT.gunDark, color, surface); }
  skin(color: string, surface?: RigSurface) { return this.from(MAT.skin, color, surface); }
  wood(color: string, surface?: RigSurface) { return this.from(MAT.woodStock, color, surface); }
  armor(color: string, surface?: RigSurface) { return this.from(MAT.swatArmor, color, surface); }

  plain(color: string, surface: RigSurface = {}): THREE.MeshStandardMaterial {
    const material = new THREE.MeshStandardMaterial({
      color: new THREE.Color(color),
      roughness: surface.roughness ?? 0.6,
      metalness: surface.metalness ?? 0.1,
      emissive: new THREE.Color(surface.emissive ?? 0x000000),
      emissiveIntensity: surface.emissiveIntensity ?? 0,
      side: surface.side ?? THREE.FrontSide,
    });
    material.userData.baseColor = material.color.clone();
    material.userData.baseEmissive = material.emissive.clone();
    material.userData.baseEmissiveIntensity = material.emissiveIntensity;
    this.materials.push(material);
    this.flash.push(material);
    return material;
  }

  glow(color: string): THREE.MeshBasicMaterial {
    const key = `glow:${color}`;
    let material = this.cache.get(key) as THREE.MeshBasicMaterial | undefined;
    if (!material) {
      material = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), toneMapped: false });
      this.cache.set(key, material);
      this.materials.push(material);
    }
    return material;
  }

  label(texture: THREE.Texture): THREE.MeshBasicMaterial {
    const material = new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false });
    this.materials.push(material);
    return material;
  }
}

const capsuleGeometry = (radius: number, length: number, capSegments = 4) =>
  gearGeometry(`rig:cap:${radius}:${length}:${capSegments}`, () => new THREE.CapsuleGeometry(radius, Math.max(0.001, length), capSegments, 10));

const roundedGeometry = (w: number, h: number, d: number, radius = 0.02) =>
  gearGeometry(`rig:rbox:${w}:${h}:${d}:${radius}`, () => new RoundedBoxGeometry(w, h, d, 2, radius));

function mergedGeometry(
  key: string,
  parts: Array<{ g: THREE.BufferGeometry; p?: [number, number, number]; r?: [number, number, number]; s?: [number, number, number] }>
): THREE.BufferGeometry {
  return gearGeometry(key, () => {
    const clones = parts.map(({ g, p, r, s }) => {
      const source = g.clone();
      const clone = source.index ? source.toNonIndexed() : source;
      if (clone !== source) source.dispose();
      const matrix = new THREE.Matrix4().compose(
        new THREE.Vector3(...(p ?? [0, 0, 0])),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r ?? [0, 0, 0]))),
        new THREE.Vector3(...(s ?? [1, 1, 1]))
      );
      clone.applyMatrix4(matrix);
      for (const name of Object.keys(clone.attributes)) {
        if (name !== 'position' && name !== 'normal' && name !== 'uv') clone.deleteAttribute(name);
      }
      return clone;
    });
    const merged = mergeGeometries(clones, false) ?? clones[0];
    clones.forEach((geometry) => { if (geometry !== merged) geometry.dispose(); });
    return merged;
  });
}

const headMeshGeometry = mergedGeometry('rig:head', [
  { g: unitSphereGeometry, p: [0, 0.10, 0], s: [0.20, 0.23, 0.185] },
  { g: unitSphereGeometry, p: [0.032, 0.008, 0], s: [0.155, 0.115, 0.15] },
  { g: unitSphereGeometry, p: [0.102, 0.072, 0], s: [0.030, 0.026, 0.028] },
  { g: unitSphereGeometry, p: [-0.004, 0.10, 0.092], s: [0.036, 0.056, 0.024] },
  { g: unitSphereGeometry, p: [-0.004, 0.10, -0.092], s: [0.036, 0.056, 0.024] },
]);

const eyeMeshGeometry = mergedGeometry('rig:eyes', [
  { g: unitSphereGeometry, p: [0.096, 0.106, 0.036], s: [0.020, 0.022, 0.018] },
  { g: unitSphereGeometry, p: [0.096, 0.106, -0.036], s: [0.020, 0.022, 0.018] },
]);

const hairMeshGeometry = gearGeometry('rig:hair', () => {
  const geometry = new THREE.SphereGeometry(0.5, 14, 9, 0, Math.PI * 2, 0, Math.PI * 0.58);
  geometry.scale(0.215, 0.20, 0.20);
  geometry.translate(0, 0.098, 0);
  return geometry;
});

const bootMeshGeometry = mergedGeometry('rig:boot', [
  { g: roundedGeometry(0.25, 0.088, 0.128, 0.035), p: [0.055, -0.047, 0] },
  { g: roundedGeometry(0.28, 0.024, 0.14, 0.01), p: [0.055, -0.094, 0] },
  { g: cylGeometry(0.058, 0.064, 0.10, 10), p: [-0.005, -0.005, 0] },
  { g: unitSphereGeometry, p: [0.165, -0.055, 0], s: [0.075, 0.06, 0.115] },
]);

const handMeshGeometry = mergedGeometry('rig:hand', [
  { g: roundedGeometry(0.072, 0.085, 0.05, 0.018), p: [0.004, -0.042, 0] },
  { g: capsuleGeometry(0.0125, 0.032), p: [0.018, -0.088, -0.021], r: [0, 0, 0.34] },
  { g: capsuleGeometry(0.0125, 0.036), p: [0.018, -0.090, -0.007], r: [0, 0, 0.34] },
  { g: capsuleGeometry(0.0125, 0.034), p: [0.018, -0.088, 0.007], r: [0, 0, 0.34] },
  { g: capsuleGeometry(0.0125, 0.030), p: [0.018, -0.084, 0.021], r: [0, 0, 0.34] },
  { g: capsuleGeometry(0.014, 0.034), p: [0.034, -0.03, -0.028], r: [0, 0, 1.15] },
]);

const vestDetailGeometry = mergedGeometry('rig:vest-detail', [
  { g: roundedGeometry(0.055, 0.15, 0.10, 0.02), p: [0.218, 0.215, -0.085] },
  { g: roundedGeometry(0.055, 0.15, 0.10, 0.02), p: [0.218, 0.215, 0.0] },
  { g: roundedGeometry(0.055, 0.13, 0.09, 0.02), p: [0.218, 0.215, 0.085] },
  { g: roundedGeometry(0.05, 0.09, 0.12, 0.02), p: [0.212, 0.08, 0.0] },
  { g: roundedGeometry(0.045, 0.22, 0.22, 0.02), p: [-0.214, 0.21, 0] },
  { g: roundedGeometry(0.10, 0.045, 0.20, 0.015), p: [0, 0.375, 0.105], r: [0, 0, 0.12] },
  { g: roundedGeometry(0.10, 0.045, 0.20, 0.015), p: [0, 0.375, -0.105], r: [0, 0, 0.12] },
]);

const torsoMeshGeometry = gearGeometry('rig:torso', () => new THREE.LatheGeometry([
  new THREE.Vector2(0.0, -0.36),
  new THREE.Vector2(0.105, -0.355),
  new THREE.Vector2(0.138, -0.30),
  new THREE.Vector2(0.148, -0.24),
  new THREE.Vector2(0.150, -0.175),
  new THREE.Vector2(0.163, -0.12),
  new THREE.Vector2(0.166, -0.05),
  new THREE.Vector2(0.155, 0.02),
  new THREE.Vector2(0.16, 0.08),
  new THREE.Vector2(0.178, 0.16),
  new THREE.Vector2(0.198, 0.24),
  new THREE.Vector2(0.206, 0.32),
  new THREE.Vector2(0.192, 0.38),
  new THREE.Vector2(0.135, 0.43),
  new THREE.Vector2(0.065, 0.455),
  new THREE.Vector2(0.0, 0.46),
], 20));

const vestShellGeometry = gearGeometry('rig:vest-shell', () => new THREE.LatheGeometry([
  new THREE.Vector2(0.146, 0.03),
  new THREE.Vector2(0.166, 0.07),
  new THREE.Vector2(0.183, 0.13),
  new THREE.Vector2(0.201, 0.21),
  new THREE.Vector2(0.212, 0.29),
  new THREE.Vector2(0.205, 0.35),
  new THREE.Vector2(0.168, 0.395),
  new THREE.Vector2(0.12, 0.42),
], 20));

const beltGeometry = gearGeometry('rig:belt', () => {
  const geometry = new THREE.TorusGeometry(0.185, 0.022, 8, 22);
  geometry.rotateX(Math.PI / 2);
  geometry.scale(1, 1, 0.82);
  return geometry;
});

const labelPlaneGeometry = gearGeometry('rig:label-plane', () => new THREE.PlaneGeometry(0.155, 0.042));

let policeLabelTexture: THREE.CanvasTexture | null = null;
function getPoliceLabelTexture(): THREE.CanvasTexture {
  if (!policeLabelTexture) {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 256, 64);
    ctx.fillStyle = '#eef4fb';
    ctx.font = 'bold 44px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('POLICE', 128, 35);
    policeLabelTexture = new THREE.CanvasTexture(canvas);
    policeLabelTexture.colorSpace = THREE.SRGBColorSpace;
    policeLabelTexture.anisotropy = 4;
    policeLabelTexture.needsUpdate = true;
  }
  return policeLabelTexture;
}

const HAIR_COLORS = ['#241c15', '#33261b', '#1a1512', '#3d2c1e', '#0f0d0b'];
function hairColorFor(type: string, faction: 'police' | 'thief'): string {
  let hash = 0;
  for (let i = 0; i < type.length; i++) hash = (hash * 31 + type.charCodeAt(i)) >>> 0;
  const offset = faction === 'police' ? 2 : 0;
  return HAIR_COLORS[(hash + offset) % HAIR_COLORS.length];
}

const HIP_HOME_Y = 1.03;
const ARM_UPPER = 0.33;
const ARM_FORE = 0.31;
const SHOULDER_LOCAL_Y = 0.34;
const SHOULDER_LOCAL_Z = 0.235;
export const CHARACTER_DEATH_FALL_MS = 900;

interface AimTargets {
  right: [number, number, number];
  left: [number, number, number];
  lean: number;
  crouch: number;
}

const AIM_TARGETS: Record<RigWeaponKind, AimTargets> = {
  pistol: { right: [0.36, 0.17, -0.11], left: [0.40, 0.16, -0.04], lean: 0.05, crouch: 0.01 },
  rifle: { right: [0.34, 0.17, -0.12], left: [0.52, 0.16, -0.03], lean: 0.06, crouch: 0.01 },
  shotgun: { right: [0.33, 0.16, -0.12], left: [0.50, 0.15, -0.04], lean: 0.07, crouch: 0.02 },
  sniper: { right: [0.32, 0.27, -0.12], left: [0.50, 0.25, -0.04], lean: 0.04, crouch: 0.01 },
  heavy: { right: [0.30, 0.10, -0.16], left: [0.46, 0.08, -0.06], lean: 0.13, crouch: 0.05 },
  launcher: { right: [0.32, 0.14, -0.12], left: [0.48, 0.13, -0.03], lean: 0.06, crouch: 0.02 },
  dual: { right: [0.36, 0.15, -0.17], left: [0.40, 0.15, 0.17], lean: 0.04, crouch: 0.01 },
  shield: { right: [0.16, -0.05, -0.18], left: [0.34, -0.17, 0.10], lean: 0.05, crouch: 0.02 },
  melee: { right: [0.30, 0.02, -0.14], left: [0.34, 0.0, 0.10], lean: 0.05, crouch: 0.01 },
  none: { right: [0.30, 0.05, -0.16], left: [0.32, 0.05, 0.14], lean: 0.03, crouch: 0.01 },
};

function buildHeadgear(spec: CharacterSpec, kit: RigKit): THREE.Group {
  const head = new THREE.Group();
  const cloth = kit.cloth(spec.outfitShade, { roughness: 0.78 });
  const armor = kit.armor(spec.vestShade, { roughness: 0.4, metalness: 0.35 });
  const dark = kit.plain('#12161d', { roughness: 0.4, metalness: 0.45 });
  const shades = kit.plain('#05070a', { roughness: 0.12, metalness: 0.9 });
  const visorMat = kit.plain(spec.accent, {
    roughness: 0.18,
    metalness: 0.5,
    emissive: spec.accent,
    emissiveIntensity: 0.55,
  });
  const accentMat = kit.plain(spec.accent, { roughness: 0.45, metalness: 0.2 });

  const dome = (material: THREE.Material, sx: number, sy: number, sz: number, y = 0.19) =>
    head.add(gearPart(unitSphereGeometry, material, [0, y, 0], undefined, [sx, sy, sz]));
  const brim = (material: THREE.Material, radius: number, y = 0.172) =>
    head.add(gearPart(cylGeometry(radius, radius, 0.014, 18), material, [0.02, y, 0]));

  switch (spec.headgear) {
    case 'patrol_cap':
    case 'peaked_cap': {
      head.add(gearPart(cylGeometry(0.112, 0.126, 0.085, 14), cloth, [0, 0.205, 0]));
      head.add(gearPart(cylGeometry(0.129, 0.129, 0.012, 16), cloth, [0.004, 0.25, 0]));
      head.add(gearPart(cylGeometry(0.122, 0.125, 0.026, 14), armor, [0, 0.166, 0]));
      head.add(gearPart(roundedGeometry(0.19, 0.013, 0.15, 0.006), cloth, [0.115, 0.169, 0], [0, 0, -0.16]));
      head.add(gearPart(boxGeometry(0.012, 0.028, 0.024), kit.plain('#d9c273', { metalness: 0.8, roughness: 0.25 }), [0.121, 0.205, 0]));
      break;
    }
    case 'flat_cap':
    case 'back_cap':
      dome(cloth, 0.27, 0.12, 0.26, 0.2);
      brim(cloth, 0.115, 0.178);
      break;
    case 'tactical':
      dome(armor, 0.27, 0.15, 0.26, 0.195);
      head.add(gearPart(cylGeometry(0.122, 0.125, 0.03, 14), dark, [0, 0.16, 0]));
      head.add(gearPart(roundedGeometry(0.028, 0.032, 0.045, 0.008), dark, [0.118, 0.128, 0]));
      head.add(gearPart(roundedGeometry(0.018, 0.085, 0.045, 0.008), dark, [-0.02, 0.08, -0.108]));
      head.add(gearPart(cylGeometry(0.011, 0.011, 0.055, 6), dark, [0.02, 0.042, -0.085], [0.9, 0, 0]));
      break;
    case 'campaign_hat':
      head.add(gearPart(cylGeometry(0.19, 0.20, 0.016, 20), cloth, [0.008, 0.185, 0]));
      head.add(gearPart(cylGeometry(0.088, 0.105, 0.11, 14), cloth, [0, 0.245, 0]));
      head.add(gearPart(cylGeometry(0.108, 0.108, 0.02, 14), dark, [0, 0.196, 0]));
      break;
    case 'juggernaut':
    case 'brute_helm':
    case 'riot':
    case 'plasma':
      dome(armor, 0.30, 0.17, 0.29, 0.19);
      head.add(gearPart(roundedGeometry(0.06, 0.09, 0.19, 0.015), armor, [0.10, 0.045, 0]));
      head.add(gearPart(roundedGeometry(0.022, 0.05, 0.185, 0.008), visorMat, [0.128, 0.132, 0]));
      break;
    case 'gas_mask':
      dome(dark, 0.28, 0.15, 0.27, 0.19);
      head.add(gearPart(roundedGeometry(0.05, 0.08, 0.13, 0.015), dark, [0.10, 0.045, 0]));
      head.add(gearPart(cylGeometry(0.032, 0.036, 0.055, 10), dark, [0.15, 0.04, 0], [0, 0, Math.PI / 2]));
      head.add(gearPart(roundedGeometry(0.02, 0.045, 0.15, 0.006), visorMat, [0.125, 0.13, 0]));
      break;
    case 'ghillie':
      head.add(gearPart(unitSphereGeometry, cloth, [0, 0.12, -0.012], undefined, [0.33, 0.29, 0.32]));
      for (const [sx, sz] of [[0.10, 0.09], [-0.06, 0.10], [0.05, -0.10], [-0.09, -0.06]] as const) {
        head.add(gearPart(cylGeometry(0.004, 0.022, 0.16, 5), cloth, [sx, 0.0, sz], [0, 0, sx * 2]));
      }
      break;
    case 'hardhat':
    case 'demo_hardhat':
      dome(accentMat, 0.25, 0.105, 0.24, 0.195);
      head.add(gearPart(cylGeometry(0.16, 0.162, 0.014, 18), accentMat, [0.012, 0.158, 0]));
      head.add(gearPart(roundedGeometry(0.03, 0.03, 0.17, 0.008), accentMat, [0, 0.245, 0]));
      break;
    case 'welder': {
      head.add(gearPart(roundedGeometry(0.07, 0.145, 0.175, 0.02), kit.plain('#20272e', { roughness: 0.4, metalness: 0.45 }), [0.075, 0.10, 0]));
      head.add(gearPart(roundedGeometry(0.012, 0.035, 0.12, 0.005), kit.plain('#3ef0c2', {
        roughness: 0.2, metalness: 0.4, emissive: '#14b88f', emissiveIntensity: 0.6,
      }), [0.115, 0.135, 0]));
      break;
    }
    case 'hood':
      head.add(gearPart(unitSphereGeometry, cloth, [-0.05, 0.11, 0], undefined, [0.32, 0.32, 0.31]));
      head.add(gearPart(cylGeometry(0.135, 0.17, 0.18, 14), cloth, [0, -0.055, -0.012]));
      head.add(gearPart(cylGeometry(0.02, 0.062, 0.10, 8), cloth, [-0.1, 0.235, 0], [0, 0, -0.65]));
      head.add(gearPart(unitSphereGeometry, kit.plain('#0a0b0e', { roughness: 0.85 }), [0.052, 0.10, 0], undefined, [0.10, 0.19, 0.16]));
      break;
    case 'zombie_hair': {
      const hair = kit.plain(spec.outfitShade, { roughness: 0.92 });
      head.add(gearPart(unitSphereGeometry, hair, [0, 0.17, -0.01], undefined, [0.27, 0.19, 0.26]));
      for (const [sx, sz] of [[-0.07, 0.07], [0.07, -0.07], [0.0, 0.11], [-0.09, -0.05]] as const) {
        head.add(gearPart(capsuleGeometry(0.012, 0.09), hair, [sx, 0.09, sz], [0.5, 0.4, sx * 3]));
      }
      break;
    }
    default:
      break;
  }

  switch (spec.mask) {
    case 'shades':
      head.add(gearPart(roundedGeometry(0.022, 0.038, 0.15, 0.006), shades, [0.102, 0.108, 0]));
      break;
    case 'bandana': {
      const band = kit.cloth(spec.accent, { roughness: 0.85 });
      head.add(gearPart(roundedGeometry(0.05, 0.075, 0.145, 0.02), band, [0.082, 0.042, 0]));
      head.add(gearPart(roundedGeometry(0.028, 0.05, 0.045, 0.01), band, [-0.02, 0.028, 0.088]));
      break;
    }
    case 'domino':
      head.add(gearPart(roundedGeometry(0.016, 0.032, 0.12, 0.005), shades, [0.104, 0.108, 0]));
      break;
    case 'visor':
      head.add(gearPart(roundedGeometry(0.02, 0.032, 0.145, 0.006), visorMat, [0.106, 0.108, 0]));
      break;
    case 'goggles':
      for (const sz of [-0.036, 0.036]) {
        head.add(gearPart(cylGeometry(0.03, 0.03, 0.022, 10), kit.plain('#0b0f14', { roughness: 0.2, metalness: 0.6 }), [0.104, 0.104, sz], [0, 0, Math.PI / 2]));
        head.add(gearPart(cylGeometry(0.022, 0.022, 0.026, 10), visorMat, [0.108, 0.104, sz], [0, 0, Math.PI / 2]));
      }
      break;
    case 'respirator':
      head.add(gearPart(roundedGeometry(0.055, 0.075, 0.115, 0.015), dark, [0.088, 0.042, 0]));
      head.add(gearPart(cylGeometry(0.028, 0.028, 0.05, 8), dark, [0.13, 0.04, 0], [0, 0, Math.PI / 2]));
      break;
    case 'undead':
      head.add(gearPart(roundedGeometry(0.018, 0.046, 0.16, 0.006), kit.plain('#1a2416', { roughness: 0.7 }), [0.098, 0.1, 0]));
      break;
    case 'ski':
      // Full knitted balaclava over the whole head; only the eye slit stays bare.
      head.add(gearPart(unitSphereGeometry, kit.knit(spec.outfitShade, { roughness: 0.94 }), [0, 0.105, 0], undefined, [0.214, 0.222, 0.198]));
      head.add(gearPart(roundedGeometry(0.024, 0.03, 0.15, 0.008), kit.plain('#05070a', { roughness: 0.3, metalness: 0.2 }), [0.098, 0.116, 0]));
      break;
    case 'welder':
      break;
    default:
      break;
  }
  return head;
}

interface WeaponResult {
  group: THREE.Group;
  rotary?: THREE.Group;
  muzzle: THREE.Object3D;
}

function buildWeapon(type: string, faction: 'police' | 'thief', spec: CharacterSpec, kit: RigKit): WeaponResult {
  const group = new THREE.Group();
  const metal = kit.metal('#4b5563');
  const dark = kit.gunDark('#1b222c');
  const accent = kit.metal(spec.accent);
  const wood = kit.wood('#5c3a22');
  const muzzle = new THREE.Object3D();

  const add = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    position: [number, number, number],
    rotation?: [number, number, number]
  ) => group.add(gearPart(geometry, material, position, rotation));
  const barrel = (radius: number, length: number, x: number, y = 0, material = metal) =>
    add(cylGeometry(radius, radius, length, 10), material, [x, y, 0], [0, 0, Math.PI / 2]);
  const tip = (x: number, y = 0, z = 0) => {
    muzzle.position.set(x, y, z);
    group.add(muzzle);
  };

  const pistol = (bodyMat = dark, slideMat = metal) => {
    add(roundedGeometry(0.20, 0.062, 0.046, 0.008), slideMat, [0.095, 0.018, 0]);
    add(roundedGeometry(0.145, 0.046, 0.044, 0.008), bodyMat, [0.065, -0.026, 0]);
    barrel(0.012, 0.035, 0.2, 0.018);
    add(roundedGeometry(0.05, 0.125, 0.044, 0.012), bodyMat, [0.004, -0.1, 0], [0, 0, 0.24]);
    add(boxGeometry(0.012, 0.014, 0.008), accent, [0.185, 0.038, 0]);
    tip(0.235, 0.018);
  };

  const rifle = (lengthScale = 1, material: THREE.Material = dark) => {
    add(roundedGeometry(0.30 * lengthScale, 0.082, 0.056, 0.01), material, [0.085, 0, 0]);
    add(roundedGeometry(0.17 * lengthScale, 0.06, 0.052, 0.012), material, [0.32 * lengthScale, 0.004, 0]);
    barrel(0.014, 0.26 * lengthScale, 0.47 * lengthScale, 0.01);
    add(roundedGeometry(0.18, 0.085, 0.046, 0.012), material, [-0.16, -0.012, 0]);
    add(roundedGeometry(0.05, 0.12, 0.05, 0.012), material, [0.12, -0.105, 0], [0, 0, -0.22]);
    add(cylGeometry(0.024, 0.024, 0.14, 10), kit.gunDark('#11161c'), [0.075, 0.078, 0], [0, 0, Math.PI / 2]);
    add(roundedGeometry(0.03, 0.03, 0.03, 0.006), dark, [0.02, 0.062, 0]);
    add(roundedGeometry(0.03, 0.03, 0.03, 0.006), dark, [0.15, 0.062, 0]);
    tip(0.62 * lengthScale, 0.01);
  };

  if (faction === 'police') {
    switch (type) {
      case 'shotgun_officer':
      case 'breach_shotgunner':
        add(roundedGeometry(0.26, 0.1, 0.056, 0.012), dark, [0.10, 0, 0]);
        barrel(0.021, 0.5, 0.44, 0.022);
        barrel(0.016, 0.4, 0.40, -0.036);
        add(roundedGeometry(0.16, 0.058, 0.062, 0.014), wood, [0.36, -0.034, 0]);
        add(roundedGeometry(0.22, 0.1, 0.048, 0.014), wood, [-0.18, -0.024, 0], [0, 0, 0.1]);
        add(roundedGeometry(0.05, 0.115, 0.046, 0.012), dark, [0.015, -0.1, 0], [0, 0, 0.24]);
        add(boxGeometry(0.012, 0.02, 0.012), accent, [0.68, 0.045, 0]);
        tip(0.71, 0.022);
        break;
      case 'swat_sniper':
        add(roundedGeometry(0.36, 0.085, 0.055, 0.012), dark, [0.1, 0, 0]);
        barrel(0.016, 0.5, 0.52, 0.005);
        add(cylGeometry(0.03, 0.03, 0.26, 12), kit.gunDark('#0e1319'), [0.09, 0.10, 0], [0, 0, Math.PI / 2]);
        add(roundedGeometry(0.05, 0.06, 0.05, 0.008), dark, [0.09, 0.06, 0]);
        add(roundedGeometry(0.22, 0.1, 0.05, 0.012), dark, [-0.2, -0.012, 0]);
        add(roundedGeometry(0.05, 0.12, 0.05, 0.012), dark, [0.13, -0.1, 0], [0, 0, -0.2]);
        for (const sz of [-0.055, 0.055]) {
          add(cylGeometry(0.008, 0.008, 0.16, 6), metal, [0.33, -0.07, sz], [0, 0, 0.45]);
        }
        tip(0.79, 0.005);
        break;
      case 'railgun_marksman':
        add(roundedGeometry(0.42, 0.10, 0.09, 0.014), dark, [0.06, 0, 0]);
        for (const sy of [-0.045, 0.045]) {
          add(roundedGeometry(0.5, 0.038, 0.032, 0.008), metal, [0.38, sy, 0]);
        }
        add(roundedGeometry(0.4, 0.014, 0.014, 0.004), kit.glow('#c4b5fd'), [0.4, 0, 0]);
        add(cylGeometry(0.028, 0.028, 0.18, 10), kit.gunDark('#11161c'), [0.12, 0.105, 0], [0, 0, Math.PI / 2]);
        add(roundedGeometry(0.2, 0.09, 0.05, 0.012), dark, [-0.2, -0.02, 0]);
        add(roundedGeometry(0.05, 0.12, 0.05, 0.012), dark, [0.1, -0.115, 0], [0, 0, -0.2]);
        tip(0.66, 0);
        break;
      case 'heavy_gunner':
      case 'apc_gunner':
      case 'sentry_gunner': {
        add(roundedGeometry(0.26, 0.16, 0.16, 0.03), dark, [-0.02, -0.01, 0]);
        const rotary = new THREE.Group();
        rotary.position.set(0.19, 0, 0);
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          rotary.add(gearPart(
            cylGeometry(0.017, 0.017, 0.46, 8),
            metal,
            [0.23, Math.cos(angle) * 0.055, Math.sin(angle) * 0.055],
            [0, 0, Math.PI / 2]
          ));
        }
        rotary.add(gearPart(cylGeometry(0.085, 0.085, 0.05, 12), dark, [0.05, 0, 0], [0, 0, Math.PI / 2]));
        group.add(rotary);
        add(roundedGeometry(0.12, 0.15, 0.13, 0.02), kit.gunDark('#242c36'), [-0.08, -0.16, 0.06]);
        add(roundedGeometry(0.05, 0.12, 0.05, 0.012), dark, [0.04, -0.13, 0], [0, 0, 0.15]);
        add(roundedGeometry(0.12, 0.05, 0.05, 0.012), metal, [-0.19, 0.02, 0]);
        tip(0.71, 0);
        return { group, rotary, muzzle };
      }
      case 'grenade_launcher':
      case 'flashbang_trooper':
        add(cylGeometry(0.048, 0.055, 0.44, 12), metal, [0.16, 0.02, 0], [0, 0, Math.PI / 2]);
        add(cylGeometry(0.075, 0.075, 0.065, 12), dark, [0.03, -0.035, 0], [Math.PI / 2, 0, 0]);
        add(roundedGeometry(0.14, 0.09, 0.05, 0.012), dark, [-0.12, -0.02, 0]);
        add(roundedGeometry(0.05, 0.11, 0.046, 0.012), dark, [0.02, -0.1, 0], [0, 0, 0.2]);
        add(cylGeometry(0.058, 0.052, 0.03, 12), type === 'flashbang_trooper' ? kit.glow('#bfdbfe') : accent, [0.39, 0.02, 0], [0, 0, Math.PI / 2]);
        tip(0.43, 0.02);
        break;
      case 'incendiary_trooper':
        add(roundedGeometry(0.34, 0.10, 0.10, 0.02), dark, [0.06, 0, 0]);
        barrel(0.032, 0.3, 0.36, 0.01, metal);
        add(cylGeometry(0.055, 0.028, 0.09, 10), accent, [0.52, 0.01, 0], [0, 0, Math.PI / 2]);
        add(cylGeometry(0.012, 0.012, 0.04, 6), kit.glow('#fb923c'), [0.55, 0.055, 0]);
        add(roundedGeometry(0.05, 0.11, 0.046, 0.012), dark, [0.03, -0.1, 0], [0, 0, 0.2]);
        tip(0.57, 0.01);
        break;
      case 'mortar_operator':
        add(cylGeometry(0.055, 0.065, 0.56, 14), metal, [0.16, 0.03, 0], [0, 0, Math.PI / 2 + 0.12]);
        add(roundedGeometry(0.16, 0.1, 0.06, 0.012), dark, [-0.1, -0.03, 0]);
        add(roundedGeometry(0.05, 0.12, 0.05, 0.012), dark, [0.02, -0.12, 0], [0, 0, 0.2]);
        for (const sz of [-0.05, 0.05]) {
          add(cylGeometry(0.008, 0.008, 0.14, 6), metal, [0.24, -0.09, sz], [0, 0, 0.35]);
        }
        tip(0.5, 0.06);
        break;
      case 'laser_cannon':
        add(roundedGeometry(0.4, 0.11, 0.1, 0.014), kit.metal(spec.accent2), [0.08, 0, 0]);
        barrel(0.03, 0.22, 0.4, 0.005, kit.metal('#3b4a5c'));
        add(cylGeometry(0.05, 0.05, 0.03, 12), kit.glow('#67e8f9'), [0.3, 0.005, 0], [0, 0, Math.PI / 2]);
        add(cylGeometry(0.045, 0.045, 0.03, 12), kit.glow('#67e8f9'), [0.47, 0.005, 0], [0, 0, Math.PI / 2]);
        add(roundedGeometry(0.05, 0.12, 0.05, 0.012), dark, [0.02, -0.115, 0], [0, 0, 0.2]);
        add(roundedGeometry(0.18, 0.09, 0.05, 0.012), dark, [-0.16, -0.005, 0]);
        tip(0.53, 0.005);
        break;
      case 'taser_officer':
        add(roundedGeometry(0.18, 0.07, 0.05, 0.01), kit.plain('#c9a227', { roughness: 0.4, metalness: 0.35 }), [0.08, 0.01, 0]);
        add(roundedGeometry(0.05, 0.115, 0.044, 0.012), dark, [0.0, -0.1, 0], [0, 0, 0.22]);
        for (const sz of [-0.02, 0.02]) {
          add(cylGeometry(0.006, 0.006, 0.09, 6), kit.glow('#a5f3fc'), [0.235, 0.01, sz], [0, 0, Math.PI / 2]);
        }
        tip(0.28, 0.01);
        break;
      case 'cryo_enforcer':
        rifle(1, dark);
        add(cylGeometry(0.035, 0.035, 0.2, 10), kit.plain('#cfe8f7', {
          roughness: 0.25, metalness: 0.3, emissive: '#7dd3fc', emissiveIntensity: 0.4,
        }), [0.14, 0.075, 0], [0, 0, Math.PI / 2]);
        break;
      case 'recon_drone':
        pistol(kit.metal('#3a3550'), kit.metal('#4c3a6b'));
        add(cylGeometry(0.014, 0.014, 0.03, 8), kit.glow('#a78bfa'), [0.195, 0.018, 0], [0, 0, Math.PI / 2]);
        break;
      case 'dual_wielder':
        pistol();
        add(roundedGeometry(0.03, 0.05, 0.03, 0.006), accent, [-0.02, -0.16, 0]);
        break;
      case 'shovel_tool':
        add(cylGeometry(0.018, 0.02, 0.72, 8), wood, [0.2, 0, 0], [0, 0, Math.PI / 2]);
        add(roundedGeometry(0.24, 0.022, 0.17, 0.008), metal, [0.56, 0, 0], [0, 0, -0.08]);
        add(cylGeometry(0.014, 0.014, 0.1, 6), accent, [-0.12, 0, 0], [0, 0, Math.PI / 2]);
        tip(0.66, 0);
        break;
      case 'riot_shield':
        add(cylGeometry(0.02, 0.022, 0.5, 8), dark, [0.18, 0, 0], [0, 0, Math.PI / 2]);
        add(roundedGeometry(0.08, 0.07, 0.05, 0.012), kit.plain(spec.vestShade, { roughness: 0.5, metalness: 0.2 }), [0.4, 0, 0]);
        tip(0.45, 0);
        break;
      case 'bomb_squad':
        tip(0, 0);
        break;
      case 'patrol_officer':
        rifle();
        break;
      case 'basic_pistol':
      case 'supply_officer':
      default:
        pistol();
        break;
    }
  } else {
    switch (type) {
      case 'smg_raider':
      case 'syndicate_captain':
        add(roundedGeometry(0.26, 0.085, 0.056, 0.01), dark, [0.10, 0, 0]);
        barrel(0.014, 0.14, 0.34, 0.012);
        add(roundedGeometry(0.045, 0.15, 0.046, 0.012), dark, [0.07, -0.11, 0], [0, 0, -0.16]);
        add(roundedGeometry(0.16, 0.05, 0.032, 0.01), dark, [-0.13, 0, 0]);
        add(roundedGeometry(0.05, 0.115, 0.046, 0.012), dark, [0.01, -0.1, 0], [0, 0, 0.22]);
        add(boxGeometry(0.012, 0.012, 0.012), accent, [0.2, 0.055, 0]);
        tip(0.44, 0.012);
        break;
      case 'assault_thief':
        add(roundedGeometry(0.32, 0.085, 0.056, 0.01), dark, [0.09, 0, 0]);
        add(roundedGeometry(0.16, 0.06, 0.05, 0.012), kit.metal('#594236'), [0.32, 0.004, 0]);
        barrel(0.014, 0.24, 0.46, 0.01);
        add(roundedGeometry(0.05, 0.14, 0.05, 0.012), accent, [0.12, -0.11, 0], [0, 0, -0.2]);
        add(roundedGeometry(0.16, 0.08, 0.045, 0.012), dark, [-0.16, -0.012, 0]);
        tip(0.6, 0.01);
        break;
      case 'riot_breacher':
        add(cylGeometry(0.02, 0.022, 0.5, 8), metal, [0.18, 0, 0], [0, 0, Math.PI / 2]);
        add(roundedGeometry(0.08, 0.07, 0.05, 0.012), dark, [0.4, 0, 0]);
        tip(0.45, 0);
        break;
      case 'demolition_saboteur':
        add(cylGeometry(0.016, 0.02, 0.6, 8), kit.metal('#7b8794'), [0.17, 0, 0], [0, 0, Math.PI / 2]);
        add(cylGeometry(0.018, 0.018, 0.09, 8), kit.metal('#7b8794'), [0.48, 0.03, 0], [0, 0, 1.1]);
        add(cylGeometry(0.018, 0.018, 0.07, 8), kit.metal('#7b8794'), [0.5, 0.07, 0], [0, 0, 0.2]);
        add(cylGeometry(0.024, 0.024, 0.1, 8), dark, [-0.14, 0, 0], [0, 0, Math.PI / 2]);
        tip(0.5, 0.02);
        break;
      case 'gadget_carrier':
        pistol(kit.metal('#39402a'), kit.metal('#4f5a28'));
        add(cylGeometry(0.016, 0.016, 0.024, 8), kit.glow('#a3e635'), [0.19, 0.018, 0], [0, 0, Math.PI / 2]);
        break;
      case 'undead_shambler':
      case 'plague_zombie':
        tip(0, 0);
        break;
      case 'giant_enforcer':
        add(cylGeometry(0.03, 0.026, 0.68, 8), kit.metal('#3b3b3b'), [0.18, 0, 0], [0, 0, Math.PI / 2]);
        add(cylGeometry(0.085, 0.06, 0.3, 10), kit.metal('#5a5a5a'), [0.62, 0, 0], [0, 0, Math.PI / 2]);
        add(cylGeometry(0.1, 0.1, 0.04, 10), kit.metal('#5a5a5a'), [0.72, 0, 0], [0, 0, Math.PI / 2]);
        add(cylGeometry(0.024, 0.024, 0.12, 8), dark, [-0.08, 0, 0], [0, 0, Math.PI / 2]);
        tip(0.78, 0);
        break;
      case 'iron_juggernaut':
        add(cylGeometry(0.022, 0.026, 0.72, 8), wood, [0.2, 0, 0], [0, 0, Math.PI / 2]);
        add(roundedGeometry(0.14, 0.13, 0.17, 0.02), kit.metal('#6b6b6b'), [0.6, 0, 0]);
        add(roundedGeometry(0.024, 0.024, 0.12, 0.008), dark, [-0.1, 0, 0]);
        tip(0.72, 0);
        break;
      case 'tesla_saboteur':
        add(cylGeometry(0.018, 0.022, 0.82, 8), dark, [0.3, 0, 0], [0, 0, Math.PI / 2]);
        for (const sx of [0.48, 0.56, 0.64]) {
          add(cylGeometry(0.038, 0.038, 0.02, 10), kit.metal('#155e75'), [sx, 0, 0], [0, 0, Math.PI / 2]);
        }
        group.add(gearPart(unitSphereGeometry, kit.glow('#a5f3fc'), [0.78, 0, 0], undefined, [0.09, 0.09, 0.09]));
        add(cylGeometry(0.024, 0.024, 0.1, 8), dark, [-0.08, 0, 0], [0, 0, Math.PI / 2]);
        tip(0.82, 0);
        break;
      case 'vault_cracker':
        add(roundedGeometry(0.22, 0.12, 0.12, 0.02), kit.metal('#9a3412'), [0.08, 0, 0]);
        add(cylGeometry(0.05, 0.02, 0.3, 10), metal, [0.34, 0, 0], [0, 0, -Math.PI / 2]);
        add(cylGeometry(0.022, 0.022, 0.14, 8), kit.glow('#fdba74'), [0.2, 0.08, 0], [0, 0, Math.PI / 2]);
        add(roundedGeometry(0.05, 0.12, 0.05, 0.012), dark, [0.02, -0.11, 0], [0, 0, 0.2]);
        tip(0.5, 0);
        break;
      case 'shiv_runner':
      case 'shadow_blinker':
        add(roundedGeometry(0.17, 0.014, 0.038, 0.006), kit.metal('#cbd5e1'), [0.14, 0.025, 0]);
        add(roundedGeometry(0.015, 0.055, 0.05, 0.006), dark, [0.05, 0.01, 0]);
        add(cylGeometry(0.017, 0.019, 0.1, 8), dark, [-0.02, 0, 0], [0, 0, Math.PI / 2]);
        tip(0.23, 0.025);
        break;
      default:
        add(roundedGeometry(0.18, 0.016, 0.04, 0.006), kit.metal('#cbd5e1'), [0.13, 0.02, 0]);
        add(cylGeometry(0.017, 0.019, 0.1, 8), dark, [-0.02, 0, 0], [0, 0, Math.PI / 2]);
        tip(0.22, 0.02);
        break;
    }
  }
  return { group, muzzle };
}

function createHumanRig(
  type: PoliceUnitType | ThiefUnitType,
  faction: 'police' | 'thief',
  spec: CharacterSpec,
  hasC4: boolean
): { group: THREE.Group; refs: CharacterAnimationRefs } {
  const kit = new RigKit();
  const weaponKind = faction === 'police'
    ? POLICE_WEAPON_KIND[type as PoliceUnitType]
    : THIEF_WEAPON_KIND[type as ThiefUnitType];

  const group = new THREE.Group();
  const body = new THREE.Group();
  body.rotation.y = faction === 'police' ? 0 : Math.PI;
  group.add(body);
  group.scale.setScalar(unitHeight(type, faction) / 2.03);

  const refs: CharacterAnimationRefs = {
    body,
    faction,
    facingSign: faction === 'police' ? 1 : -1,
    unitType: type,
    weaponKind,
    meleeCarrier: weaponKind === 'melee',
    animationPhase: Math.random() * Math.PI * 2,
    fadeMaterials: kit.materials,
    flashMaterials: kit.flash,
  };

  const isPolice = faction === 'police';
  const outfit = kit.cloth(spec.outfit, { roughness: isPolice ? 0.64 : 0.86 });
  const pants = isPolice
    ? kit.cloth(spec.pants, { roughness: 0.68 })
    : kit.denim(spec.pants, { roughness: 0.76 });
  const vest = isPolice
    ? kit.vest(spec.vest, { side: THREE.DoubleSide })
    : kit.cloth(spec.vest, { side: THREE.DoubleSide, roughness: 0.9 });
  const vestShade = isPolice ? kit.vest(spec.vestShade) : kit.cloth(spec.vestShade, { roughness: 0.92 });
  const skin = kit.skin(spec.skin, { roughness: 0.5 });
  const boots = kit.leather(spec.boots, { roughness: 0.4 });
  const belt = kit.leather(spec.belt, { roughness: 0.55 });
  const gloves = isPolice ? kit.leather('#10151d', { roughness: 0.5 }) : skin;
  const armor = kit.armor(spec.vestShade, { roughness: 0.42, metalness: 0.32 });
  const hair = kit.plain(hairColorFor(type, faction), { roughness: 0.92 });
  const eyes = kit.plain('#0a0c10', { roughness: 0.25 });

  // Pelvis and belt ride the hips pivot.
  const hips = new THREE.Group();
  hips.position.set(0, HIP_HOME_Y, 0);
  body.add(hips);
  refs.hipPivot = hips;
  hips.add(gearPart(unitSphereGeometry, pants, [0, -0.045, 0], undefined, [isPolice ? 0.33 : 0.30, 0.16, 0.215]));
  hips.add(gearPart(beltGeometry, belt, [0, 0.185, 0]));
  if (isPolice) {
    for (const sz of [-0.145, 0.0, 0.145]) {
      hips.add(gearPart(roundedGeometry(0.065, 0.09, 0.07, 0.018), belt, [0.12, 0.16, sz]));
    }
  } else {
    hips.add(gearPart(roundedGeometry(0.06, 0.08, 0.09, 0.016), belt, [-0.12, 0.16, 0.13]));
  }

  // Torso: smooth lathe body with a rounded ballistic-vest shell.
  const torso = new THREE.Group();
  torso.position.set(0, 0.28, 0);
  hips.add(torso);
  refs.torsoPivot = torso;
  // Officers carry visibly more upper-body mass than the lean street crew.
  const torsoMesh = new THREE.Mesh(torsoMeshGeometry, outfit);
  torsoMesh.scale.set(isPolice ? 1.13 : 1.05, 1, isPolice ? 0.90 : 0.82);
  torso.add(torsoMesh);
  const vestMesh = new THREE.Mesh(vestShellGeometry, vest);
  vestMesh.scale.set(isPolice ? 1.15 : 1.06, 1, isPolice ? 0.90 : 0.88);
  torso.add(vestMesh);
  if (isPolice) {
    torso.add(new THREE.Mesh(vestDetailGeometry, vestShade));
    // High-visibility reflective bands across the plate carrier.
    const reflective = kit.plain('#e8eef6', { roughness: 0.32, emissive: '#dbeafe', emissiveIntensity: 0.16 });
    torso.add(gearPart(roundedGeometry(0.014, 0.03, 0.30, 0.008), reflective, [0.212, 0.115, 0]));
    torso.add(gearPart(roundedGeometry(0.014, 0.03, 0.30, 0.008), reflective, [-0.206, 0.115, 0]));
  } else {
    // Loose streetwear: bunched hood behind the neck, drawstrings, kangaroo pocket
    // and a crimson heist bandolier that reads instantly against navy police vests.
    torso.add(gearPart(unitSphereGeometry, vest, [-0.13, 0.40, 0], undefined, [0.13, 0.11, 0.24]));
    torso.add(gearPart(roundedGeometry(0.02, 0.12, 0.20, 0.02), vestShade, [0.186, 0.10, 0]));
    torso.add(gearPart(roundedGeometry(0.012, 0.055, 0.42, 0.008), kit.plain('#b91c1c', { roughness: 0.7 }), [0.207, 0.235, 0], [0.85, 0, 0]));
    const lace = kit.plain('#d4d9df', { roughness: 0.8 });
    for (const sz of [-0.05, 0.05]) {
      torso.add(gearPart(cylGeometry(0.006, 0.006, 0.11, 5), lace, [0.196, 0.295, sz]));
    }
  }

  if (isPolice) {
    const labelMaterial = kit.label(getPoliceLabelTexture());
    const front = new THREE.Mesh(labelPlaneGeometry, labelMaterial);
    front.position.set(0.243, 0.315, 0);
    front.rotation.y = Math.PI / 2;
    torso.add(front);
    const back = new THREE.Mesh(labelPlaneGeometry, labelMaterial);
    back.position.set(-0.238, 0.3, 0);
    back.rotation.y = -Math.PI / 2;
    torso.add(back);
  }

  // Neck and head.
  torso.add(gearPart(cylGeometry(0.042, 0.05, 0.1, 10), skin, [0, 0.425, 0]));
  const head = new THREE.Group();
  head.position.set(0, 0.44, 0);
  torso.add(head);
  refs.headPivot = head;
  head.add(new THREE.Mesh(headMeshGeometry, skin));
  head.add(new THREE.Mesh(eyeMeshGeometry, eyes));
  head.add(new THREE.Mesh(hairMeshGeometry, hair));
  head.add(buildHeadgear(spec, kit));

  const makeArm = (side: 1 | -1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(0, SHOULDER_LOCAL_Y, side * SHOULDER_LOCAL_Z);
    torso.add(shoulder);
    shoulder.add(gearPart(unitSphereGeometry, outfit, [0, 0.012, 0], undefined, isPolice ? [0.165, 0.15, 0.165] : [0.132, 0.124, 0.132]));
    shoulder.add(gearPart(capsuleGeometry(isPolice ? 0.066 : 0.057, ARM_UPPER - (isPolice ? 0.132 : 0.114)), outfit, [0, -ARM_UPPER / 2, 0]));
    if (isPolice) {
      shoulder.add(gearPart(cylGeometry(0.07, 0.07, 0.034, 12), kit.plain(spec.accent2, { roughness: 0.38, emissive: spec.accent2, emissiveIntensity: 0.1 }), [0, -0.185, 0]));
    } else {
      shoulder.add(gearPart(cylGeometry(0.061, 0.061, 0.036, 12), kit.plain('#dc2626', { roughness: 0.62 }), [0, -0.185, 0]));
    }
    const elbow = new THREE.Group();
    elbow.position.set(0, -ARM_UPPER, 0);
    shoulder.add(elbow);
    elbow.add(gearPart(capsuleGeometry(isPolice ? 0.053 : 0.047, ARM_FORE - (isPolice ? 0.106 : 0.094)), outfit, [0, -ARM_FORE / 2, 0]));
    if (faction === 'police') {
      elbow.add(gearPart(roundedGeometry(0.082, 0.088, 0.098, 0.02), armor, [0.038, -0.012, 0]));
    }
    const hand = new THREE.Group();
    hand.position.set(0, -ARM_FORE, 0);
    elbow.add(hand);
    hand.add(new THREE.Mesh(handMeshGeometry, gloves));
    return { shoulder, elbow, hand };
  };

  const makeLeg = (side: 1 | -1) => {
    const hip = new THREE.Group();
    hip.position.set(0, -0.06, side * 0.10);
    hips.add(hip);
    hip.add(gearPart(capsuleGeometry(isPolice ? 0.093 : 0.083, 0.44 - (isPolice ? 0.186 : 0.166)), pants, [0, -0.22, 0]));
    const knee = new THREE.Group();
    knee.position.set(0, -0.44, 0);
    hip.add(knee);
    knee.add(gearPart(capsuleGeometry(isPolice ? 0.07 : 0.062, 0.42 - (isPolice ? 0.14 : 0.124)), pants, [0, -0.21, 0]));
    if (faction === 'police' || spec.build === 'heavy') {
      knee.add(gearPart(roundedGeometry(0.095, 0.105, 0.11, 0.024), armor, [0.045, -0.012, 0]));
    }
    const foot = new THREE.Group();
    foot.position.set(0, -0.42, 0);
    knee.add(foot);
    foot.add(new THREE.Mesh(bootMeshGeometry, boots));
    return { hip, knee, foot };
  };

  const leftArm = makeArm(1);
  const rightArm = makeArm(-1);
  refs.leftShoulder = leftArm.shoulder;
  refs.leftElbow = leftArm.elbow;
  refs.leftHand = leftArm.hand;
  refs.rightShoulder = rightArm.shoulder;
  refs.rightElbow = rightArm.elbow;
  refs.rightHand = rightArm.hand;

  const leftLeg = makeLeg(1);
  const rightLeg = makeLeg(-1);
  refs.leftHip = leftLeg.hip;
  refs.leftKnee = leftLeg.knee;
  refs.leftFoot = leftLeg.foot;
  refs.rightHip = rightLeg.hip;
  refs.rightKnee = rightLeg.knee;
  refs.rightFoot = rightLeg.foot;

  const weapon = buildWeapon(type, faction, spec, kit);
  weapon.group.position.set(0.015, -0.055, 0);
  rightArm.hand.add(weapon.group);
  refs.weaponGroup = weapon.group;
  refs.muzzle = weapon.muzzle;
  refs.rotaryBarrelGroup = weapon.rotary;

  if (weaponKind === 'dual') {
    const offhand = buildWeapon('basic_pistol', 'police', spec, kit);
    offhand.group.position.set(0.015, -0.055, 0);
    leftArm.hand.add(offhand.group);
  }

  const wantsBackpack = type === 'supply_officer' || type === 'gadget_carrier'
    || type === 'demolition_saboteur' || type === 'incendiary_trooper' || type === 'mortar_operator';
  if (wantsBackpack) {
    torso.add(gearPart(roundedGeometry(0.14, 0.34, 0.30, 0.03), vestShade, [-0.21, 0.18, 0]));
    if (type === 'incendiary_trooper') {
      for (const sz of [-0.09, 0.09]) {
        torso.add(gearPart(cylGeometry(0.055, 0.055, 0.36, 10), kit.metal(spec.accent), [-0.27, 0.18, sz]));
      }
    }
  }
  if (type === 'demolition_saboteur' || (faction === 'thief' && hasC4)) {
    torso.add(gearPart(roundedGeometry(0.12, 0.26, 0.30, 0.02), kit.plain('#a71d1d', { roughness: 0.5 }), [-0.2, 0.15, 0]));
    const light = gearPart(roundedGeometry(0.04, 0.03, 0.02, 0.006), kit.glow('#ff3b30'), [-0.265, 0.24, 0.07]);
    torso.add(light);
    refs.c4Light = light;
  }

  if (weaponKind === 'shield') {
    const plateMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(faction === 'police' ? '#a9bfd1' : '#8b949e'),
      metalness: 0.35,
      roughness: 0.13,
      transparent: true,
      opacity: 0.38,
      clearcoat: 0.6,
      clearcoatRoughness: 0.14,
      side: THREE.DoubleSide,
    });
    plateMaterial.userData.baseColor = plateMaterial.color.clone();
    kit.materials.push(plateMaterial);

    const shieldGroup = new THREE.Group();
    const plate = new THREE.Mesh(roundedGeometry(0.05, 1.62, 0.80, 0.04), plateMaterial);
    plate.position.set(0.40, 0.93, 0.02);
    shieldGroup.add(plate);

    const frame = kit.metal('#2b3440', { roughness: 0.35, metalness: 0.7 });
    shieldGroup.add(gearPart(roundedGeometry(0.06, 0.05, 0.86, 0.012), frame, [0.40, 0.135, 0.02]));
    shieldGroup.add(gearPart(roundedGeometry(0.06, 0.05, 0.86, 0.012), frame, [0.40, 1.725, 0.02]));
    for (const sz of [-0.42, 0.44]) {
      shieldGroup.add(gearPart(roundedGeometry(0.06, 1.64, 0.05, 0.012), frame, [0.40, 0.93, sz]));
    }
    shieldGroup.add(gearPart(cylGeometry(0.021, 0.021, 0.30, 8), kit.gunDark('#1b222c'), [0.345, 1.14, 0.10]));
    const label = new THREE.Mesh(labelPlaneGeometry, kit.label(getPoliceLabelTexture()));
    label.position.set(0.428, 1.24, 0.02);
    label.rotation.y = Math.PI / 2;
    shieldGroup.add(label);
    body.add(shieldGroup);
    refs.shieldMesh = plate;
  }

  return { group, refs };
}

function connectLimb(
  material: THREE.Material,
  from: THREE.Vector3,
  to: THREE.Vector3,
  radius: number
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(to, from);
  const length = Math.max(0.01, dir.length());
  const mesh = new THREE.Mesh(cylGeometry(radius, radius, length, 8), material);
  mesh.position.copy(from).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return mesh;
}

function createWheel(kit: RigKit, radius: number, width: number): THREE.Group {
  const tire = kit.plain('#0b0f14', { roughness: 0.88, metalness: 0.08 });
  const rim = kit.metal('#94a3b8', { roughness: 0.3, metalness: 0.85 });
  const hub = kit.metal('#334155', { roughness: 0.38, metalness: 0.8 });
  const wheel = new THREE.Group();
  const tireMesh = new THREE.Mesh(
    gearGeometry(`vehicle:tire:${radius}:${width}`, () => new THREE.CylinderGeometry(radius, radius, width, 20)),
    tire
  );
  tireMesh.rotation.x = Math.PI / 2;
  wheel.add(tireMesh);
  const hubMesh = new THREE.Mesh(
    gearGeometry(`vehicle:hub:${radius}:${width}`, () => new THREE.CylinderGeometry(radius * 0.52, radius * 0.52, width + 0.03, 14)),
    rim
  );
  hubMesh.rotation.x = Math.PI / 2;
  wheel.add(hubMesh);
  const spokeGeo = gearGeometry(`vehicle:spoke:${radius}:${width}`, () => new THREE.BoxGeometry(radius * 1.42, 0.045, width * 0.5));
  for (let i = 0; i < 5; i += 1) {
    const spoke = new THREE.Mesh(spokeGeo, hub);
    spoke.rotation.z = (i * Math.PI) / 5;
    wheel.add(spoke);
  }
  return wheel;
}

function createVehicleRig(
  type: ThiefUnitType,
  spec: CharacterSpec
): { group: THREE.Group; refs: CharacterAnimationRefs } {
  const kind: 'bike' | 'van' = type === 'armored_van_raider' ? 'van' : 'bike';
  const kit = new RigKit();
  const group = new THREE.Group();
  const body = new THREE.Group();
  body.rotation.y = Math.PI;
  group.add(body);

  const refs: CharacterAnimationRefs = {
    body,
    faction: 'thief',
    facingSign: -1,
    unitType: type,
    weaponKind: kind === 'van' ? 'heavy' : 'pistol',
    animationPhase: Math.random() * Math.PI * 2,
    vehicle: true,
    vehicleKind: kind,
    wheels: [],
    fadeMaterials: kit.materials,
    flashMaterials: kit.flash,
  };

  const steel = kit.metal('#64748b', { roughness: 0.34, metalness: 0.88 });
  const darkSteel = kit.metal('#1f2937', { roughness: 0.48, metalness: 0.7 });
  const paint = kit.cloth(spec.vest, { roughness: 0.42, metalness: 0.22 });
  const paintDark = kit.cloth(spec.outfitShade, { roughness: 0.52, metalness: 0.16 });
  const leather = kit.leather(spec.pants, { roughness: 0.62 });
  const skin = kit.skin(spec.skin, { roughness: 0.5 });
  const hazard = kit.plain(spec.accent, { roughness: 0.42, metalness: 0.3, emissive: spec.accent, emissiveIntensity: 0.15 });
  const headlamp = kit.glow('#fef3c7');
  const taillamp = kit.glow('#ef4444');

  if (kind === 'bike') {
    const rear = createWheel(kit, 0.4, 0.14);
    rear.position.set(-0.66, 0.4, 0);
    const front = createWheel(kit, 0.4, 0.14);
    front.position.set(0.72, 0.4, 0);
    body.add(rear, front);
    refs.wheels!.push(rear, front);

    body.add(gearPart(roundedGeometry(0.46, 0.34, 0.28, 0.06), darkSteel, [0.02, 0.52, 0]));
    body.add(gearPart(roundedGeometry(0.5, 0.26, 0.3, 0.05), paint, [0.16, 0.74, 0]));
    body.add(gearPart(roundedGeometry(0.44, 0.1, 0.28, 0.03), leather, [-0.32, 0.82, 0]));
    body.add(gearPart(roundedGeometry(0.46, 0.08, 0.2, 0.03), paintDark, [-0.64, 0.88, 0]));
    for (const sz of [-0.09, 0.09]) {
      body.add(connectLimb(steel, new THREE.Vector3(0.6, 1.0, sz), new THREE.Vector3(0.72, 0.4, sz), 0.032));
    }
    body.add(gearPart(cylGeometry(0.03, 0.03, 0.62, 8), steel, [0.58, 1.06, 0], [Math.PI / 2, 0, 0]));
    body.add(gearPart(unitSphereGeometry, headlamp, [0.78, 0.94, 0], undefined, [0.16, 0.16, 0.15]));
    body.add(gearPart(cylGeometry(0.05, 0.06, 0.5, 8), darkSteel, [-0.36, 0.46, 0.17], [0, 0, Math.PI / 2]));
    body.add(gearPart(unitSphereGeometry, taillamp, [-0.86, 0.82, 0], undefined, [0.09, 0.09, 0.1]));

    // Rider hunched over the bars.
    body.add(gearPart(roundedGeometry(0.26, 0.24, 0.34, 0.06), leather, [-0.18, 1.0, 0]));
    const torso = gearPart(roundedGeometry(0.3, 0.52, 0.4, 0.08), paintDark, [-0.08, 1.24, 0], [0, 0, -0.42]);
    body.add(torso);
    body.add(gearPart(roundedGeometry(0.16, 0.42, 0.34, 0.04), paint, [-0.02, 1.28, 0], [0, 0, -0.42]));
    for (const sz of [-0.18, 0.18]) {
      body.add(connectLimb(paintDark, new THREE.Vector3(0.0, 1.4, sz), new THREE.Vector3(0.54, 1.12, sz * 1.25), 0.055));
      body.add(connectLimb(leather, new THREE.Vector3(-0.2, 1.0, sz * 0.7), new THREE.Vector3(0.06, 0.76, sz * 1.1), 0.07));
      body.add(connectLimb(leather, new THREE.Vector3(0.06, 0.76, sz * 1.1), new THREE.Vector3(-0.02, 0.5, sz * 1.2), 0.06));
      body.add(gearPart(roundedGeometry(0.2, 0.12, 0.12, 0.04), kit.leather(spec.boots), [0.04, 0.45, sz * 1.2]));
    }
    body.add(gearPart(unitSphereGeometry, skin, [0.14, 1.5, 0], undefined, [0.2, 0.22, 0.19]));
    body.add(gearPart(unitSphereGeometry, paint, [0.1, 1.56, 0], undefined, [0.26, 0.22, 0.25]));
    body.add(gearPart(roundedGeometry(0.14, 0.08, 0.28, 0.03), kit.plain('#0b1c2c', { roughness: 0.15, metalness: 0.7 }), [0.24, 1.52, 0]));
    refs.muzzle = new THREE.Object3D();
    refs.muzzle.position.set(0.58, 1.12, 0.18);
    body.add(refs.muzzle);
  } else {
    const wheelX = [-0.95, 0.95];
    const wheelZ = [-0.64, 0.64];
    for (const wx of wheelX) {
      for (const wz of wheelZ) {
        const wheel = createWheel(kit, 0.37, 0.24);
        wheel.position.set(wx, 0.37, wz);
        body.add(wheel);
        refs.wheels!.push(wheel);
      }
    }

    body.add(gearPart(roundedGeometry(2.95, 0.44, 1.2, 0.08), darkSteel, [0, 0.6, 0]));
    body.add(gearPart(roundedGeometry(1.78, 1.0, 1.32, 0.07), paintDark, [-0.58, 1.24, 0]));
    body.add(gearPart(roundedGeometry(1.84, 0.07, 1.36, 0.03), steel, [-0.58, 1.77, 0]));
    body.add(gearPart(roundedGeometry(0.96, 0.86, 1.24, 0.08), paintDark, [0.98, 1.12, 0]));
    body.add(gearPart(roundedGeometry(0.52, 0.36, 1.16, 0.06), paint, [1.52, 0.8, 0]));
    body.add(gearPart(roundedGeometry(0.07, 0.52, 1.02, 0.02), kit.plain('#0b2233', { roughness: 0.16, metalness: 0.72 }), [1.47, 1.32, 0]));
    for (const sz of [-0.42, 0.42]) {
      body.add(gearPart(unitSphereGeometry, headlamp, [1.78, 0.9, sz], undefined, [0.12, 0.13, 0.15]));
    }
    body.add(gearPart(roundedGeometry(0.1, 0.42, 1.06, 0.02), steel, [1.78, 0.62, 0]));
    for (const sz of [-0.68, 0.68]) {
      for (const sx of [-1.1, -0.6, -0.1]) {
        body.add(gearPart(roundedGeometry(0.14, 0.74, 0.03, 0.01), hazard, [sx, 1.24, sz]));
      }
    }
    for (const sz of [-0.44, 0.44]) {
      body.add(gearPart(cylGeometry(0.04, 0.04, 0.72, 8), darkSteel, [1.74, 0.66, sz * 1.4], [Math.PI / 2, 0, 0]));
      body.add(gearPart(cylGeometry(0.04, 0.04, 0.72, 8), darkSteel, [1.74, 1.04, sz * 1.4], [Math.PI / 2, 0, 0]));
    }
    // Roof turret with gunner.
    body.add(gearPart(cylGeometry(0.3, 0.34, 0.18, 12), steel, [-0.32, 1.84, 0]));
    body.add(gearPart(roundedGeometry(0.44, 0.42, 0.46, 0.07), paintDark, [-0.32, 2.02, 0]));
    body.add(gearPart(unitSphereGeometry, skin, [-0.3, 2.24, 0], undefined, [0.19, 0.2, 0.18]));
    body.add(gearPart(cylGeometry(0.09, 0.09, 0.86, 10), darkSteel, [0.08, 2.02, 0], [0, 0, Math.PI / 2]));
    body.add(gearPart(cylGeometry(0.06, 0.07, 0.12, 8), steel, [0.52, 2.02, 0], [0, 0, Math.PI / 2]));
    const beacon = gearPart(unitSphereGeometry, kit.glow('#f97316'), [0.98, 1.62, 0], undefined, [0.11, 0.13, 0.11]);
    body.add(beacon);
    refs.beacon = beacon;
    body.add(gearPart(unitSphereGeometry, taillamp, [-1.5, 1.05, -0.5], undefined, [0.08, 0.12, 0.05]));
    body.add(gearPart(unitSphereGeometry, taillamp, [-1.5, 1.05, 0.5], undefined, [0.08, 0.12, 0.05]));
    refs.muzzle = new THREE.Object3D();
    refs.muzzle.position.set(0.6, 2.02, 0);
    body.add(refs.muzzle);
  }

  enableShadows(group);
  return { group, refs };
}

function createSpikeStripMesh(): { group: THREE.Group; refs: CharacterAnimationRefs } {
  const kit = new RigKit();
  const group = new THREE.Group();
  const refs: CharacterAnimationRefs = {
    unitType: 'spike_strip',
    faction: 'police',
    facingSign: 1,
    fadeMaterials: kit.materials,
    flashMaterials: kit.flash,
  };
  const darkSteel = kit.metal('#1f2937', { roughness: 0.5, metalness: 0.65 });
  const steel = kit.metal('#64748b', { roughness: 0.36, metalness: 0.85 });
  const spikes = kit.metal('#cbd5e1', { roughness: 0.22, metalness: 0.92 });
  const hazard = kit.plain('#fbbf24', { roughness: 0.4, metalness: 0.25, emissive: '#b45309', emissiveIntensity: 0.18 });

  group.add(gearPart(roundedGeometry(1.34, 0.08, 3.3, 0.03), darkSteel, [0, 0.04, 0]));
  group.add(gearPart(roundedGeometry(1.16, 0.05, 3.16, 0.025), steel, [0, 0.085, 0]));
  for (const sx of [-0.6, 0.6]) {
    group.add(gearPart(roundedGeometry(0.1, 0.06, 3.28, 0.02), hazard, [sx, 0.075, 0]));
  }
  for (const sz of [-1.6, 1.6]) {
    group.add(gearPart(roundedGeometry(1.3, 0.14, 0.12, 0.03), hazard, [0, 0.08, sz]));
  }
  for (const sx of [-0.45, -0.15, 0.15, 0.45]) {
    for (const sz of [-1.25, -0.62, 0, 0.62, 1.25]) {
      group.add(gearPart(coneGeometry(0.085, 0.3, 8), spikes, [sx, 0.26, sz]));
    }
  }
  enableShadows(group);
  return { group, refs };
}

export interface CharacterPoseInput {
  state: CharacterAnimationState;
  time: number;
  hitStrength?: number;
  recoil?: number;
  deadForMs?: number;
}

const POSE_DOWN = new THREE.Vector3(0, -1, 0);
const POSE_IDENTITY = new THREE.Quaternion();
const POSE_RIGHT_SHOULDER = new THREE.Vector3(0, SHOULDER_LOCAL_Y, -SHOULDER_LOCAL_Z);
const POSE_LEFT_SHOULDER = new THREE.Vector3(0, SHOULDER_LOCAL_Y, SHOULDER_LOCAL_Z);
const poseV1 = new THREE.Vector3();
const poseV2 = new THREE.Vector3();
const poseV3 = new THREE.Vector3();
const poseV4 = new THREE.Vector3();
const poseV5 = new THREE.Vector3();
const poseTargetR = new THREE.Vector3();
const poseTargetL = new THREE.Vector3();
const posePoleR = new THREE.Vector3(0, -0.55, -1);
const posePoleL = new THREE.Vector3(0, -0.55, 1);
const poseQ1 = new THREE.Quaternion();
const poseQ2 = new THREE.Quaternion();
const poseQ3 = new THREE.Quaternion();

function solveTwoBone(
  shoulder: THREE.Group,
  elbow: THREE.Group,
  hand: THREE.Group | null,
  shoulderLocal: THREE.Vector3,
  target: THREE.Vector3,
  pole: THREE.Vector3,
  upper: number,
  fore: number
) {
  const dir = poseV1.subVectors(target, shoulderLocal);
  const distance = Math.max(0.0001, dir.length());
  dir.normalize();
  const reach = Math.min(distance, upper + fore - 0.002);
  const cosA = THREE.MathUtils.clamp((upper * upper + reach * reach - fore * fore) / (2 * upper * reach), -1, 1);
  const angle = Math.acos(cosA);
  const perp = poseV2.copy(pole).addScaledVector(dir, -pole.dot(dir));
  if (perp.lengthSq() < 1e-8) perp.set(0, 0, 1);
  perp.normalize();
  const upperDir = poseV3.copy(dir).multiplyScalar(Math.cos(angle)).addScaledVector(perp, Math.sin(angle)).normalize();
  const elbowPos = poseV4.copy(shoulderLocal).addScaledVector(upperDir, upper);
  const foreDir = poseV5.copy(target).sub(elbowPos).normalize();

  poseQ1.setFromUnitVectors(POSE_DOWN, upperDir);
  poseQ2.setFromUnitVectors(POSE_DOWN, foreDir);
  shoulder.quaternion.copy(poseQ1);
  poseQ3.copy(poseQ1).invert().multiply(poseQ2);
  elbow.quaternion.copy(poseQ3);
  if (hand) {
    poseQ3.copy(poseQ2).invert().multiply(POSE_IDENTITY);
    hand.quaternion.copy(poseQ3);
  }
}

function smoothStep(value: number, start: number, end: number): number {
  const x = THREE.MathUtils.clamp((value - start) / Math.max(0.0001, end - start), 0, 1);
  return x * x * (3 - 2 * x);
}

function poseDeath(refs: CharacterAnimationRefs, deadForMs: number) {
  const p = THREE.MathUtils.clamp(deadForMs / CHARACTER_DEATH_FALL_MS, 0, 1);
  const buckle = smoothStep(p, 0, 0.34);
  const fall = Math.pow(smoothStep(p, 0.18, 0.9), 1.45);
  const settle = smoothStep(p, 0.84, 1);
  const side = (refs.animationPhase ?? 0) > Math.PI ? 1 : -1;
  const bounce = Math.sin(settle * Math.PI) * 0.018;

  const hips = refs.hipPivot!;
  hips.position.y = HIP_HOME_Y - 0.18 * buckle - 0.66 * fall + bounce;
  hips.rotation.z = -1.48 * fall;
  hips.rotation.x = 0.10 * fall * side;

  const torso = refs.torsoPivot!;
  torso.rotation.z = -0.16 * buckle - 0.06 * fall;
  torso.rotation.y = 0.10 * fall * side;

  if (refs.headPivot) {
    refs.headPivot.rotation.z = 0.26 * buckle + 0.30 * fall;
    refs.headPivot.rotation.y = 0.55 * fall * side;
  }
  if (refs.leftHip) refs.leftHip.rotation.z = 0.46 * buckle * (1 - 0.55 * fall);
  if (refs.rightHip) refs.rightHip.rotation.z = 0.30 * buckle * (1 - 0.55 * fall);
  if (refs.leftKnee) refs.leftKnee.rotation.z = -1.02 * buckle * (1 - 0.5 * fall);
  if (refs.rightKnee) refs.rightKnee.rotation.z = -0.82 * buckle * (1 - 0.5 * fall);
  if (refs.leftFoot) refs.leftFoot.rotation.z = 0.46 * buckle;
  if (refs.rightFoot) refs.rightFoot.rotation.z = 0.34 * buckle;
  if (refs.leftShoulder) {
    refs.leftShoulder.rotation.x = -1.05 * fall;
    refs.leftShoulder.rotation.z = 0.22 * buckle;
  }
  if (refs.rightShoulder) {
    refs.rightShoulder.rotation.x = 1.05 * fall;
    refs.rightShoulder.rotation.z = 0.18 * buckle;
  }
  if (refs.leftElbow) refs.leftElbow.rotation.z = 0.2 * buckle + 0.35 * fall;
  if (refs.rightElbow) refs.rightElbow.rotation.z = 0.25 * buckle + 0.45 * fall;
  if (refs.leftHand) refs.leftHand.rotation.z = -0.25 * fall;
  if (refs.rightHand) refs.rightHand.rotation.z = -0.55 * fall;
}

export function poseCharacterRig(refs: CharacterAnimationRefs, input: CharacterPoseInput): void {
  const hips = refs.hipPivot;
  const torso = refs.torsoPivot;
  if (!hips || !torso) return;
  const head = refs.headPivot;
  const ls = refs.leftShoulder ?? null;
  const rs = refs.rightShoulder ?? null;
  const le = refs.leftElbow ?? null;
  const re = refs.rightElbow ?? null;
  const lhand = refs.leftHand ?? null;
  const rhand = refs.rightHand ?? null;
  const lh = refs.leftHip ?? null;
  const rh = refs.rightHip ?? null;
  const lk = refs.leftKnee ?? null;
  const rk = refs.rightKnee ?? null;
  const lf = refs.leftFoot ?? null;
  const rf = refs.rightFoot ?? null;

  hips.position.set(0, HIP_HOME_Y, 0);
  hips.rotation.set(0, 0, 0);
  torso.rotation.set(0, 0, 0);
  if (head) head.rotation.set(0, 0, 0);
  for (const node of [ls, rs, le, re, lh, rh, lk, rk, lf, rf]) {
    if (node) node.rotation.set(0, 0, 0);
  }
  if (lhand) lhand.quaternion.identity();
  if (rhand) rhand.quaternion.identity();
  for (const node of [ls, rs, le, re]) {
    if (node) node.quaternion.identity();
  }

  if (input.state === 'Death') {
    poseDeath(refs, input.deadForMs ?? 0);
    return;
  }

  const phase = refs.animationPhase ?? 0;
  const kind = refs.weaponKind ?? 'none';
  const meleeCarrier = refs.meleeCarrier === true;
  const moving = input.state === 'Walk' || input.state === 'Run';
  const running = input.state === 'Run';
  const planting = input.state === 'Attack' && !meleeCarrier;
  const hit = THREE.MathUtils.clamp(input.hitStrength ?? 0, 0, 1);
  const recoil = THREE.MathUtils.clamp(input.recoil ?? 0, 0, 1);
  const aim = AIM_TARGETS[kind];
  const stride = input.time * (running ? 8.2 : 5.4) + phase;

  let lean = aim.lean + (moving ? (running ? 0.14 : 0.07) : 0);
  if (hit > 0) lean -= 0.10 * hit;
  if (recoil > 0) lean -= 0.05 * recoil;
  hips.position.y = HIP_HOME_Y - aim.crouch
    + (moving ? Math.abs(Math.sin(stride)) * (running ? 0.05 : 0.028) : Math.sin(input.time * 1.7 + phase) * 0.004);
  torso.rotation.z = -lean;
  torso.rotation.y = Math.sin(input.time * 0.55 + phase) * 0.02;

  if (moving) {
    const amp = running ? 0.62 : 0.42;
    const swing = Math.sin(stride) * amp;
    if (lh) lh.rotation.z = swing;
    if (rh) rh.rotation.z = -swing;
    const bendBase = running ? 0.32 : 0.14;
    const bendAmp = running ? 0.62 : 0.38;
    if (lk) lk.rotation.z = -(bendBase + bendAmp * Math.max(0, Math.sin(stride + Math.PI * 0.55)));
    if (rk) rk.rotation.z = -(bendBase + bendAmp * Math.max(0, Math.sin(stride + Math.PI * 1.55)));
    if (lf && lk) lf.rotation.z = -(swing + lk.rotation.z) * 0.7;
    if (rf && rk) rf.rotation.z = (swing - rk.rotation.z) * 0.35;
    hips.rotation.y = Math.sin(stride) * 0.08;
    torso.rotation.y -= Math.sin(stride) * 0.10;
  } else if (planting) {
    hips.position.y = HIP_HOME_Y - 0.22;
    if (lh) lh.rotation.z = 0.6;
    if (rh) rh.rotation.z = -0.35;
    if (lk) lk.rotation.z = -1.1;
    if (rk) rk.rotation.z = -0.7;
    if (lf) lf.rotation.z = 0.5;
    if (rf) rf.rotation.z = 0.3;
    torso.rotation.z = -0.42;
    if (head) head.rotation.z = 0.18;
  } else {
    if (lh) lh.rotation.z = 0.1;
    if (rh) rh.rotation.z = -0.07;
    if (lk) lk.rotation.z = -0.1;
    if (rk) rk.rotation.z = -0.08;
    if (lf) lf.rotation.z = -0.02;
    if (rf) rf.rotation.z = 0.04;
    hips.rotation.y = 0.04 * Math.sin(input.time * 0.9 + phase);
  }

  if (refs.faction === 'thief') {
    // Slight brooding hunch: gang muscle never stands at attention.
    torso.rotation.z -= 0.05;
    torso.rotation.y += 0.04;
  }

  if (meleeCarrier) {
    if (input.state === 'Attack') {
      const swing = Math.sin(input.time * 9.5 + phase);
      torso.rotation.y += 0.30 * swing;
      torso.rotation.z -= 0.06;
      if (rs) rs.rotation.z = 1.15 + 0.65 * swing;
      if (re) re.rotation.z = 0.55;
      if (rhand) rhand.rotation.z = -0.35;
      if (ls) ls.rotation.z = 0.35 - 0.15 * swing;
      if (le) le.rotation.z = 0.5;
      if (lhand) lhand.rotation.z = -0.25;
    } else if (moving) {
      const armSwing = Math.sin(stride) * (running ? 0.7 : 0.45);
      if (ls) { ls.rotation.z = -armSwing; ls.rotation.x = -0.08; }
      if (rs) { rs.rotation.z = armSwing; rs.rotation.x = 0.08; }
      if (le) le.rotation.z = 0.4;
      if (re) re.rotation.z = 0.55;
      if (lhand) lhand.rotation.z = -0.35;
      if (rhand) rhand.rotation.z = -0.7;
    } else {
      if (ls) { ls.rotation.z = 0.05; ls.rotation.x = -0.1; }
      if (rs) { rs.rotation.z = 0.1; rs.rotation.x = 0.1; }
      if (le) le.rotation.z = 0.32;
      if (re) re.rotation.z = 0.5;
      if (lhand) lhand.rotation.z = -0.3;
      if (rhand) rhand.rotation.z = -0.85;
      torso.rotation.z += Math.sin(input.time * 1.7 + phase) * 0.008;
    }
  } else if (planting) {
    poseTargetR.set(0.36, -0.24, -0.12);
    poseTargetL.set(0.40, -0.26, 0.06);
    if (rs && re) solveTwoBone(rs, re, rhand, POSE_RIGHT_SHOULDER, poseTargetR, posePoleR, ARM_UPPER, ARM_FORE);
    if (ls && le) solveTwoBone(ls, le, lhand, POSE_LEFT_SHOULDER, poseTargetL, posePoleL, ARM_UPPER, ARM_FORE);
  } else if (kind === 'none') {
    if (ls) { ls.rotation.z = 0.08 + Math.sin(input.time * 1.6 + phase) * 0.02; ls.rotation.x = -0.14; }
    if (rs) { rs.rotation.z = 0.05 + Math.sin(input.time * 1.6 + phase + 0.6) * 0.02; rs.rotation.x = 0.14; }
    if (le) le.rotation.z = 0.35;
    if (re) re.rotation.z = 0.32;
    if (lhand) lhand.rotation.z = -0.3;
    if (rhand) rhand.rotation.z = -0.3;
  } else {
    const recoilShift = recoil * 0.035;
    const jitter = hit * Math.sin(input.time * 42);
    const swayX = Math.sin(input.time * 1.9 + phase) * 0.006 + jitter * 0.018;
    const swayY = Math.sin(input.time * 2.35 + phase * 1.3) * 0.005 - recoilShift * 0.45;
    const lower = moving ? 0.02 : 0;
    poseTargetR.set(
      aim.right[0] + swayX - recoilShift,
      aim.right[1] + swayY - lower,
      aim.right[2]
    );
    poseTargetL.set(
      aim.left[0] + swayX * 0.9 - recoilShift,
      aim.left[1] + swayY - lower,
      aim.left[2]
    );
    if (rs && re) solveTwoBone(rs, re, rhand, POSE_RIGHT_SHOULDER, poseTargetR, posePoleR, ARM_UPPER, ARM_FORE);
    if (ls && le) solveTwoBone(ls, le, lhand, POSE_LEFT_SHOULDER, poseTargetL, posePoleL, ARM_UPPER, ARM_FORE);

    if (hit > 0) {
      if (rs) rs.rotation.x += 0.10 * hit;
      if (ls) ls.rotation.x -= 0.08 * hit;
    }
  }

  if (hit > 0) {
    torso.rotation.y += 0.16 * hit;
    torso.rotation.z += 0.10 * hit;
  }

  if (head) {
    if (hit > 0) {
      head.rotation.z = -0.16 * hit;
      head.rotation.y = 0.14 * hit;
    } else if (recoil > 0.05) {
      head.rotation.z = 0.03 * recoil;
    } else {
      head.rotation.y = Math.sin(input.time * 0.7 + phase) * 0.14;
      head.rotation.z = -0.015;
      if (moving) head.rotation.y += Math.sin(stride) * 0.03;
    }
  }
}

function createArticulatedUnit(
  type: PoliceUnitType | ThiefUnitType,
  faction: 'police' | 'thief',
  hp: number,
  maxHp: number,
  hasC4: boolean
): { group: THREE.Group; refs: CharacterAnimationRefs } {
  const group = new THREE.Group();
  const isGiant = faction === 'thief' && (
    type === 'giant_enforcer' || type === 'iron_juggernaut' || type === 'titan_colossus' || type === 'warlord_goliath'
  );
  const shieldRadius = type === 'riot_shield' || type === 'riot_breacher'
    ? 0.72
    : type === 'spike_strip'
      ? 1.5
      : type === 'armored_van_raider'
        ? 1.05
        : type === 'getaway_cyclist'
          ? 0.62
          : isGiant ? 1.0 : type === 'heavy_gunner' || type === 'apc_gunner' ? 0.62 : 0.5;
  const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.setScalar(shieldRadius / 0.43);
  shadow.position.y = 0.035;
  shadow.userData.contactShadow = true;
  group.add(shadow);

  if (type === 'spike_strip') {
    const built = createSpikeStripMesh();
    group.add(built.group);
    return { group, refs: built.refs };
  }

  const spec = faction === 'police'
    ? POLICE_SPRITES[type as PoliceUnitType]
    : THIEF_SPRITES[type as ThiefUnitType];

  const built = faction === 'thief' && THIEF_UNITS[type as ThiefUnitType]?.vehicle
    ? createVehicleRig(type as ThiefUnitType, spec)
    : createHumanRig(type, faction, spec, hasC4);
  group.add(built.group);
  const barY = type === 'getaway_cyclist' ? 1.85 : type === 'armored_van_raider' ? 2.6 : unitHeight(type, faction) + 0.04;
  group.add(createHealthBar(hp, maxHp, barY, faction));
  return { group, refs: built.refs };
}

export function createPoliceUnitMesh(
  type: PoliceUnitType,
  hp: number,
  maxHp: number
): { group: THREE.Group; refs: CharacterAnimationRefs } {
  return createArticulatedUnit(type, 'police', hp, maxHp, false);
}

export function createThiefUnitMesh(
  type: ThiefUnitType,
  hp: number,
  maxHp: number,
  hasC4?: boolean,
  _shieldHp = 0
): { group: THREE.Group; refs: CharacterAnimationRefs } {
  return createArticulatedUnit(type, 'thief', hp, maxHp, Boolean(hasC4));
}

export function createPlantedC4Mesh(): { group: THREE.Group; led: THREE.Mesh; timerFill: THREE.Mesh } {
  const group = new THREE.Group();
  group.add(createContactShadow(0.42));
  [-0.14, 0, 0.14].forEach((dz) => {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.65, 12), MAT.c4Red);
    stick.rotation.z = Math.PI / 2;
    stick.position.set(0, 0.13, dz);
    group.add(stick);
  });
  [-0.18, 0.18].forEach((sx) => {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 16), MAT.boots);
    strap.rotation.y = Math.PI / 2;
    strap.scale.set(1.1, 0.7, 1);
    strap.position.set(sx, 0.13, 0);
    group.add(strap);
  });
  const timerBox = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.08, 12), MAT.gunDark);
  timerBox.position.set(0, 0.24, 0);
  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.06, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  led.position.set(0, 0.31, 0);

  const timerBack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.055, 0.035), MAT.gunDark);
  timerBack.position.set(0, 0.39, 0.22);
  const timerFill = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.035, 0.045), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  timerFill.position.set(0, 0.39, 0.245);

  group.add(timerBox, led, timerBack, timerFill);
  enableShadows(group);
  return { group, led, timerFill };
}

export function createDispatchBadgeMesh(): THREE.Group {
  const group = new THREE.Group();

  const shape = new THREE.Shape();
  shape.moveTo(0, 0.42);
  shape.lineTo(0.32, 0.28);
  shape.quadraticCurveTo(0.34, -0.1, 0, -0.42);
  shape.quadraticCurveTo(-0.34, -0.1, -0.32, 0.28);
  shape.closePath();

  const extrudeGeo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  extrudeGeo.center();

  const shieldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.85,
    roughness: 0.2,
    emissive: 0xd97706,
    emissiveIntensity: 0.45,
  });
  const badge = new THREE.Mesh(extrudeGeo, shieldMat);
  badge.position.y = 0.65;
  badge.castShadow = true;

  const starCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.16, 0),
    new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.7 })
  );
  starCore.position.set(0, 0.65, 0.07);

  const sparkMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const sparkGeo = new THREE.OctahedronGeometry(0.06, 0);
  const s1 = new THREE.Mesh(sparkGeo, sparkMat);
  s1.position.set(0.45, 0.95, 0);
  const s2 = new THREE.Mesh(sparkGeo, sparkMat);
  s2.position.set(-0.42, 0.85, 0.12);
  const s3 = new THREE.Mesh(sparkGeo, sparkMat);
  s3.position.set(0.25, 0.35, -0.2);

  group.add(badge, starCore, s1, s2, s3);
  return group;
}

export function createProjectileMesh(
  isGrenade?: boolean,
  isLaser?: boolean,
  fromThief?: boolean,
  color?: string
): THREE.Group {
  const group = new THREE.Group();
  if (isGrenade) {
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xf97316, emissive: 0xea580c, emissiveIntensity: 0.8 })
    );
    group.add(shell);
  } else if (isLaser) {
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.1, 1.35, 10),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee })
    );
    beam.rotation.z = Math.PI / 2;
    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 1.45, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    core.rotation.z = Math.PI / 2;
    group.add(beam, core);
  } else {
    const boltColor = fromThief ? 0xf97316 : color || 0x38bdf8;
    const bolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.02, 0.68, 8),
      new THREE.MeshBasicMaterial({ color: boltColor })
    );
    bolt.rotation.z = Math.PI / 2;
    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(0.065, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    tip.position.x = fromThief ? -0.34 : 0.34;
    group.add(bolt, tip);
  }
  return group;
}
