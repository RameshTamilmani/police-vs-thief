import * as THREE from 'three';
import { PoliceUnitType, ThiefUnitType } from '../../types';
import type { ProceduralTextures } from '../textures/ProceduralTextures';
import {
  CharacterModelInstance,
  CharacterModelKey,
  modelRegistry,
} from '../assets/ModelRegistry';

export interface CharacterAnimationRefs {
  hipPivot?: THREE.Group;
  torsoPivot?: THREE.Group;
  headPivot?: THREE.Group;
  weaponMount?: THREE.Group;
  rotaryBarrelGroup?: THREE.Group;
  leftLeg?: THREE.Object3D;
  rightLeg?: THREE.Object3D;
  leftArm?: THREE.Object3D;
  rightArm?: THREE.Object3D;
  weaponGroup?: THREE.Object3D;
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
  /** Rigged GLB instance driving every character joint. */
  model?: CharacterModelInstance;
  headBone?: THREE.Object3D;
  chestBone?: THREE.Object3D;
  spineBone?: THREE.Object3D;
  leftHand?: THREE.Object3D;
  rightHand?: THREE.Object3D;
  /** World +X (police face +X, thieves face -X). */
  facingSign?: 1 | -1;
  animationPhase?: number;
  /** Idle carry angle for the 3D weapon, in radians. */
  weaponPitch?: number;
  /** Per-instance materials that dissolve when the corpse clears. */
  fadeMaterials?: THREE.Material[];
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
type FaceMask = 'none' | 'shades' | 'bandana' | 'domino' | 'visor' | 'goggles' | 'welder' | 'respirator' | 'undead';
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
    outfit: '#163a63', outfitShade: '#0c2138', pants: '#0c1d33', pantsShade: '#07111d', vest: '#23466a', vestShade: '#152c45',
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
    outfit: '#252d37', outfitShade: '#151c24', pants: '#161c24', pantsShade: '#0b1015', vest: '#323d49', vestShade: '#1e2832',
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
    outfit: '#1e4262', outfitShade: '#112940', pants: '#0d2135', pantsShade: '#071523', vest: '#2b5f84', vestShade: '#1b415d',
    accent: '#38bdf8', accent2: '#e2e8f0', boots: '#081019', belt: '#0b1d2d', skin: '#d6a07c', build: 'heavy',
    headgear: 'riot', mask: 'visor',
  },
  bomb_squad: {
    outfit: '#d9a21b', outfitShade: '#8f6810', pants: '#2c3238', pantsShade: '#171c21', vest: '#e0ae25', vestShade: '#9c7414',
    accent: '#ef4444', accent2: '#fde68a', boots: '#14181c', belt: '#20262c', skin: '#d6a07c', build: 'heavy',
    headgear: 'juggernaut', mask: 'visor',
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

const THIEF_SPRITES: Record<ThiefUnitType, CharacterSpec> = {
  shiv_runner: {
    outfit: '#9a1f26', outfitShade: '#641117', pants: '#292e36', pantsShade: '#171b21', vest: '#7c171d', vestShade: '#530e12',
    accent: '#f87171', accent2: '#e2e8f0', boots: '#d8dee6', belt: '#14171b', skin: '#c99774', build: 'slim',
    headgear: 'hood', mask: 'bandana', torsoPattern: 'hoodie', pantsPattern: 'stripe',
  },
  smg_raider: {
    outfit: '#5f452e', outfitShade: '#3d2c1d', pants: '#26292d', pantsShade: '#15171a', vest: '#3a2c1f', vestShade: '#251c13',
    accent: '#d6a15c', accent2: '#2f3237', boots: '#15171a', belt: '#211a12', skin: '#c99774', build: 'standard',
    headgear: 'flat_cap', mask: 'domino', torsoPattern: 'leather',
  },
  assault_thief: {
    outfit: '#33412f', outfitShade: '#1f291d', pants: '#242c20', pantsShade: '#141a12', vest: '#415438', vestShade: '#2a3725',
    accent: '#ef4444', accent2: '#8a9a67', boots: '#171c14', belt: '#1e2519', skin: '#c99774', build: 'standard',
    headgear: 'tactical', mask: 'visor', torsoPattern: 'camo', pantsPattern: 'camo',
  },
  riot_breacher: {
    outfit: '#242a30', outfitShade: '#14181c', pants: '#13171b', pantsShade: '#0a0d10', vest: '#2f373e', vestShade: '#1d2429',
    accent: '#f59e0b', accent2: '#94a3b8', boots: '#0b0e11', belt: '#161a1e', skin: '#c99774', build: 'heavy',
    headgear: 'welder', mask: 'welder',
  },
  demolition_saboteur: {
    outfit: '#a52a2a', outfitShade: '#6d1818', pants: '#3a2929', pantsShade: '#241818', vest: '#f97316', vestShade: '#c2410c',
    accent: '#fde047', accent2: '#e2e8f0', boots: '#211718', belt: '#32201f', skin: '#c99774', build: 'standard',
    headgear: 'demo_hardhat', mask: 'goggles', torsoPattern: 'hi_vis', pantsPattern: 'reflective',
  },
  gadget_carrier: {
    outfit: '#4f5a28', outfitShade: '#303719', pants: '#2c3125', pantsShade: '#1a1e16', vest: '#5f6b2f', vestShade: '#414a1f',
    accent: '#84cc16', accent2: '#a3e635', boots: '#1a1e16', belt: '#262b1d', skin: '#c99774', build: 'slim',
    headgear: 'back_cap', mask: 'goggles', torsoPattern: 'tech',
  },
  undead_shambler: {
    outfit: '#5f6b46', outfitShade: '#3c452b', pants: '#3b3a33', pantsShade: '#25251f', vest: '#4a5a35', vestShade: '#303c22',
    accent: '#a3e635', accent2: '#d9f99d', boots: '#2b2a24', belt: '#27281f', skin: '#9dbf86', build: 'standard',
    headgear: 'zombie_hair', mask: 'undead', torsoPattern: 'tattered', pantsPattern: 'torn',
  },
  giant_enforcer: {
    outfit: '#4a4038', outfitShade: '#2c2621', pants: '#2f2a26', pantsShade: '#1c1916', vest: '#3d3b3a', vestShade: '#262423',
    accent: '#ef4444', accent2: '#a8a29e', boots: '#171412', belt: '#221d1a', skin: '#b08a6a', build: 'heavy',
    headgear: 'brute_helm', mask: 'respirator', torsoPattern: 'plates',
  },
  shadow_blinker: {
    outfit: '#2e1065', outfitShade: '#1b0840', pants: '#221044', pantsShade: '#150a2b', vest: '#4c1d95', vestShade: '#33146b',
    accent: '#c084fc', accent2: '#e9d5ff', boots: '#120a20', belt: '#241340', skin: '#9f7aea', build: 'slim',
    headgear: 'hood', mask: 'visor', torsoPattern: 'tech',
  },
  iron_juggernaut: {
    outfit: '#57534e', outfitShade: '#332f2b', pants: '#3f3b37', pantsShade: '#26231f', vest: '#78716c', vestShade: '#4b4642',
    accent: '#f97316', accent2: '#a8a29e', boots: '#171412', belt: '#2b2622', skin: '#b08a6a', build: 'heavy',
    headgear: 'brute_helm', mask: 'respirator', torsoPattern: 'plates',
  },
  plague_zombie: {
    outfit: '#3f4a33', outfitShade: '#262e1d', pants: '#33352b', pantsShade: '#1f211a', vest: '#4d5c35', vestShade: '#313c21',
    accent: '#84cc16', accent2: '#bef264', boots: '#24251e', belt: '#272a1e', skin: '#8fae6f', build: 'standard',
    headgear: 'zombie_hair', mask: 'undead', torsoPattern: 'tattered', pantsPattern: 'torn',
  },
  tesla_saboteur: {
    outfit: '#164e63', outfitShade: '#0b2f3d', pants: '#123947', pantsShade: '#0a222b', vest: '#155e75', vestShade: '#0e4557',
    accent: '#22d3ee', accent2: '#cffafe', boots: '#0a161c', belt: '#0f2a35', skin: '#c99774', build: 'standard',
    headgear: 'tactical', mask: 'goggles', torsoPattern: 'tech',
  },
  vault_cracker: {
    outfit: '#7c2d12', outfitShade: '#4c1a09', pants: '#3a2a23', pantsShade: '#241914', vest: '#9a3412', vestShade: '#6b2008',
    accent: '#fdba74', accent2: '#a8a29e', boots: '#17110d', belt: '#2c1d14', skin: '#a87c5c', build: 'heavy',
    headgear: 'welder', mask: 'welder', torsoPattern: 'leather', pantsPattern: 'torn',
  },
  syndicate_captain: {
    outfit: '#3f3f46', outfitShade: '#27272a', pants: '#2b2b30', pantsShade: '#1b1b1f', vest: '#52525b', vestShade: '#3f3f46',
    accent: '#ef4444', accent2: '#d4d4d8', boots: '#101012', belt: '#1f1f23', skin: '#c99774', build: 'standard',
    headgear: 'tactical', mask: 'shades', torsoPattern: 'plates',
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

const POLICE_MODEL: Record<PoliceUnitType, CharacterModelKey> = {
  basic_pistol: 'police_officer',
  shotgun_officer: 'police_officer',
  patrol_officer: 'police_officer',
  heavy_gunner: 'police_swat',
  grenade_launcher: 'police_swat',
  swat_sniper: 'police_swat',
  laser_cannon: 'police_swat',
  riot_shield: 'police_swat',
  bomb_squad: 'eod_bot',
  shovel_tool: 'police_officer',
  taser_officer: 'police_officer',
  cryo_enforcer: 'police_officer',
  recon_drone: 'police_officer',
  railgun_marksman: 'police_swat',
  flashbang_trooper: 'police_officer',
  apc_gunner: 'police_swat',
  dual_wielder: 'police_officer',
  breach_shotgunner: 'police_swat',
  sentry_gunner: 'police_swat',
  incendiary_trooper: 'police_officer',
  supply_officer: 'police_officer',
  mortar_operator: 'police_officer',
};

const THIEF_MODEL: Record<ThiefUnitType, CharacterModelKey> = {
  shiv_runner: 'thief_runner',
  smg_raider: 'thief_gunner',
  assault_thief: 'thief_gunner',
  riot_breacher: 'thief_breacher',
  demolition_saboteur: 'thief_saboteur',
  gadget_carrier: 'thief_runner',
  undead_shambler: 'thief_runner',
  giant_enforcer: 'thief_breacher',
  shadow_blinker: 'thief_runner',
  iron_juggernaut: 'thief_breacher',
  plague_zombie: 'thief_runner',
  tesla_saboteur: 'thief_saboteur',
  vault_cracker: 'thief_breacher',
  syndicate_captain: 'thief_gunner',
};

/** Subtle per-type color grading applied on top of the shared body texture. */
const UNIT_TINT: Partial<Record<PoliceUnitType | ThiefUnitType, string>> = {
  heavy_gunner: '#d5dde8',
  swat_sniper: '#c3ccd8',
  sentry_gunner: '#cbd2da',
  apc_gunner: '#c7cfd9',
  breach_shotgunner: '#cfd8c8',
  laser_cannon: '#d7f2ff',
  cryo_enforcer: '#d4ecff',
  incendiary_trooper: '#ffe0c2',
  bomb_squad: '#ffe08a',
  shadow_blinker: '#d8c4ff',
  tesla_saboteur: '#c8eef2',
  undead_shambler: '#c9e6b0',
  plague_zombie: '#bfe0a4',
  giant_enforcer: '#e6d5c4',
  iron_juggernaut: '#d8cec4',
  demolition_saboteur: '#ffd4bd',
  vault_cracker: '#f3d9c4',
  syndicate_captain: '#d3d5dc',
};

const MELEE_HELD_TYPES: ReadonlySet<string> = new Set([
  'shiv_runner', 'shadow_blinker', 'giant_enforcer', 'iron_juggernaut',
  'demolition_saboteur', 'tesla_saboteur', 'riot_shield', 'shovel_tool',
]);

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

function unitHeight(type: PoliceUnitType | ThiefUnitType, faction: 'police' | 'thief'): number {
  if (faction === 'thief') {
    if (type === 'iron_juggernaut') return 3.0;
    if (type === 'giant_enforcer') return 2.9;
  }
  if (type === 'bomb_squad') return 2.32;
  if (POLICE_SPRITES[type as PoliceUnitType]?.build === 'heavy' || THIEF_SPRITES[type as ThiefUnitType]?.build === 'heavy') {
    return 2.18;
  }
  return 2.1;
}

function buildHeadgear(spec: CharacterSpec, kit: GearKit, forward: number): THREE.Group {
  const head = new THREE.Group();
  const cloth = kit.standard(spec.outfitShade, { roughness: 0.75, metalness: 0.06 });
  const armor = kit.standard(spec.outfitShade, { roughness: 0.42, metalness: 0.3 });
  const dark = kit.standard('#12161d', { roughness: 0.4, metalness: 0.5 });

  // The source rigs have large stylized heads: the Head bone sits at the skull
  // base and the crown is ~1.07 units up with a ~0.57 unit skull radius, so
  // every piece is sized/raised against that measured head volume.
  const cap = (color: THREE.Material, brimZ: number, brimWidth = 1.2) => {
    head.add(gearPart(cylGeometry(0.66, 0.68, 0.18, 12), color, [0, 0.8, 0]));
    head.add(gearPart(boxGeometry(brimWidth, 0.05, 0.5), color, [0, 0.66, forward * brimZ]));
  };
  const domeHelmet = (color: THREE.Material, radius: number) => {
    head.add(gearPart(unitSphereGeometry, color, [0, 0.62, 0], undefined, [radius * 2, radius * 1.7, radius * 2]));
  };
  const visorBand = (color: string, emissive?: string) => {
    const material = kit.standard(color, emissive
      ? { roughness: 0.2, metalness: 0.6, emissive, emissiveIntensity: 0.7 }
      : { roughness: 0.25, metalness: 0.7 });
    head.add(gearPart(boxGeometry(0.95, 0.16, 0.95), material, [0, 0.62, 0]));
  };

  switch (spec.headgear) {
    case 'patrol_cap':
    case 'peaked_cap':
    case 'flat_cap':
    case 'back_cap':
      cap(cloth, 0.5);
      break;
    case 'tactical':
      cap(armor, 0.48, 1.15);
      head.add(gearPart(boxGeometry(0.12, 0.2, 0.12), dark, [0.55, 0.68, 0]));
      break;
    case 'campaign_hat':
      head.add(gearPart(cylGeometry(0.95, 0.98, 0.05, 14), cloth, [0, 0.66, 0]));
      head.add(gearPart(cylGeometry(0.44, 0.5, 0.32, 12), cloth, [0, 0.84, 0]));
      break;
    case 'juggernaut':
    case 'brute_helm':
      domeHelmet(armor, 0.62);
      visorBand(spec.accent, spec.accent);
      break;
    case 'gas_mask':
      domeHelmet(dark, 0.6);
      head.add(gearPart(cylGeometry(0.12, 0.13, 0.22, 10), dark, [0, 0.32, forward * 0.52], [Math.PI / 2, 0, 0]));
      visorBand(spec.accent2);
      break;
    case 'ghillie':
      head.add(gearPart(unitSphereGeometry, cloth, [0, 0.6, 0], undefined, [1.5, 1.25, 1.5]));
      for (const [sx, sz] of [[-0.55, 0.2], [0.55, 0.2], [0, -0.5], [0.3, 0.5]] as const) {
        head.add(gearPart(boxGeometry(0.13, 0.42, 0.13), cloth, [sx, 0.18, sz]));
      }
      break;
    case 'plasma':
      domeHelmet(armor, 0.6);
      visorBand(spec.accent, spec.accent);
      break;
    case 'riot':
      domeHelmet(armor, 0.61);
      visorBand(spec.accent, spec.accent);
      break;
    case 'hardhat':
    case 'demo_hardhat': {
      const color = kit.standard(spec.accent, { roughness: 0.5, metalness: 0.15 });
      head.add(gearPart(cylGeometry(0.5, 0.56, 0.22, 12), color, [0, 0.86, 0]));
      head.add(gearPart(cylGeometry(0.8, 0.84, 0.05, 14), color, [0, 0.7, 0]));
      break;
    }
    case 'welder': {
      const mask = kit.standard('#20272e', { roughness: 0.4, metalness: 0.45 });
      head.add(gearPart(boxGeometry(0.85, 0.8, 0.55), mask, [0, 0.52, 0]));
      head.add(gearPart(boxGeometry(0.55, 0.18, 0.04), kit.standard('#3ef0c2', {
        roughness: 0.2, metalness: 0.4, emissive: '#14b88f', emissiveIntensity: 0.55,
      }), [0, 0.56, forward * 0.31]));
      break;
    }
    case 'hood':
      head.add(gearPart(unitSphereGeometry, cloth, [0, 0.56, -forward * 0.02], undefined, [1.45, 1.3, 1.45]));
      head.add(gearPart(cylGeometry(0.62, 0.78, 0.45, 12), cloth, [0, 0.08, -forward * 0.06]));
      break;
    case 'zombie_hair':
      head.add(gearPart(unitSphereGeometry, kit.standard(spec.outfitShade, { roughness: 0.9 }), [0, 0.84, 0], undefined, [1.1, 0.8, 1.1]));
      for (const [sx, sz] of [[-0.32, 0.14], [0.28, -0.16], [0.03, 0.34]] as const) {
        head.add(gearPart(boxGeometry(0.1, 0.28, 0.1), cloth, [sx, 0.72, sz], [0.3, 0.4, 0.2]));
      }
      break;
    default:
      break;
  }

  switch (spec.mask) {
    case 'shades':
      head.add(gearPart(boxGeometry(0.7, 0.12, 0.05), kit.standard('#05070a', { roughness: 0.1, metalness: 0.9 }), [0, 0.55, forward * 0.58]));
      break;
    case 'bandana':
      head.add(gearPart(boxGeometry(0.66, 0.22, 0.16), kit.standard(spec.accent, { roughness: 0.8 }), [0, 0.34, forward * 0.42]));
      break;
    case 'domino':
      head.add(gearPart(boxGeometry(0.5, 0.13, 0.05), dark, [0, 0.55, forward * 0.58]));
      break;
    case 'visor':
      head.add(gearPart(boxGeometry(0.7, 0.13, 0.05), kit.standard(spec.accent, {
        roughness: 0.15, metalness: 0.6, emissive: spec.accent, emissiveIntensity: 0.55,
      }), [0, 0.56, forward * 0.58]));
      break;
    case 'goggles':
      for (const sx of [-0.18, 0.18]) {
        head.add(gearPart(cylGeometry(0.12, 0.12, 0.07, 10), kit.standard('#0b0f14', { roughness: 0.2, metalness: 0.6 }), [sx, 0.55, forward * 0.52], [Math.PI / 2, 0, 0]));
      }
      break;
    case 'respirator':
      head.add(gearPart(boxGeometry(0.42, 0.24, 0.16), dark, [0, 0.3, forward * 0.46]));
      head.add(gearPart(cylGeometry(0.09, 0.09, 0.2, 8), dark, [0.2, 0.26, forward * 0.38], [0, 0, Math.PI / 2]));
      break;
    default:
      break;
  }
  return head;
}

interface WeaponResult {
  group: THREE.Group;
  rotary?: THREE.Group;
}

function buildWeapon(type: string, faction: 'police' | 'thief', spec: CharacterSpec, kit: GearKit): WeaponResult {
  const group = new THREE.Group();
  const metal = kit.standard('#39424e', { roughness: 0.32, metalness: 0.82 });
  const dark = kit.standard('#151a21', { roughness: 0.42, metalness: 0.65 });
  const accent = kit.standard(spec.accent, { roughness: 0.35, metalness: 0.5 });
  const wood = kit.standard('#5c3a22', { roughness: 0.55, metalness: 0.12 });
  const barrel = (radius: number, length: number, x: number, y = 0, material = metal) =>
    group.add(gearPart(cylGeometry(radius, radius, length, 8), material, [x, y, 0], [0, 0, Math.PI / 2]));

  if (faction === 'police') {
    switch (type) {
      case 'shotgun_officer':
      case 'breach_shotgunner':
        group.add(gearPart(boxGeometry(0.62, 0.14, 0.13), metal, [0.08, 0, 0]));
        barrel(0.045, 0.62, 0.5);
        group.add(gearPart(boxGeometry(0.24, 0.1, 0.15), wood, [0.32, -0.1, 0]));
        group.add(gearPart(boxGeometry(0.3, 0.12, 0.1), wood, [-0.34, -0.02, 0]));
        break;
      case 'swat_sniper':
        group.add(gearPart(boxGeometry(0.7, 0.13, 0.12), dark, [0, 0, 0]));
        barrel(0.026, 0.95, 0.6);
        group.add(gearPart(cylGeometry(0.06, 0.06, 0.3, 10), dark, [0.1, 0.17, 0], [0, 0, Math.PI / 2]));
        group.add(gearPart(boxGeometry(0.3, 0.1, 0.09), wood, [-0.42, 0, 0]));
        break;
      case 'heavy_gunner':
      case 'apc_gunner':
      case 'sentry_gunner': {
        group.add(gearPart(boxGeometry(0.44, 0.24, 0.24), dark, [-0.1, 0, 0]));
        const rotary = new THREE.Group();
        rotary.position.set(0.34, 0, 0);
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2;
          rotary.add(gearPart(
            cylGeometry(0.028, 0.028, 0.6, 6),
            metal,
            [0.3, Math.cos(angle) * 0.075, Math.sin(angle) * 0.075],
            [0, 0, Math.PI / 2]
          ));
        }
        group.add(rotary);
        group.add(gearPart(boxGeometry(0.12, 0.24, 0.12), dark, [-0.2, -0.22, 0]));
        return { group, rotary };
      }
      case 'grenade_launcher':
      case 'flashbang_trooper':
        group.add(gearPart(cylGeometry(0.09, 0.11, 0.7, 10), metal, [0.14, 0, 0], [0, 0, Math.PI / 2]));
        group.add(gearPart(boxGeometry(0.24, 0.16, 0.14), dark, [-0.2, -0.02, 0]));
        group.add(gearPart(boxGeometry(0.12, 0.24, 0.12), dark, [-0.1, -0.22, 0]));
        break;
      case 'laser_cannon':
        group.add(gearPart(boxGeometry(0.72, 0.18, 0.18), kit.standard(spec.accent2, { roughness: 0.3, metalness: 0.4 }), [0.05, 0, 0]));
        barrel(0.055, 0.5, 0.52, 0, kit.standard('#22d3ee', {
          roughness: 0.2, metalness: 0.5, emissive: '#22d3ee', emissiveIntensity: 0.9,
        }));
        for (const x of [0.28, 0.42]) {
          group.add(gearPart(cylGeometry(0.1, 0.1, 0.035, 12), kit.glow('#67e8f9'), [x, 0, 0], [0, 0, Math.PI / 2]));
        }
        break;
      case 'railgun_marksman':
        group.add(gearPart(boxGeometry(0.8, 0.16, 0.16), dark, [0.05, 0, 0]));
        for (const sy of [-0.07, 0.07]) {
          group.add(gearPart(boxGeometry(0.9, 0.05, 0.05), metal, [0.34, sy, 0]));
        }
        group.add(gearPart(boxGeometry(0.5, 0.03, 0.03), kit.glow('#c4b5fd'), [0.34, 0, 0]));
        break;
      case 'taser_officer':
        group.add(gearPart(boxGeometry(0.36, 0.14, 0.13), kit.standard('#0e7490', { roughness: 0.4, metalness: 0.5 }), [0.06, 0, 0]));
        barrel(0.03, 0.24, 0.33);
        for (const sz of [-0.05, 0.05]) {
          group.add(gearPart(cylGeometry(0.012, 0.012, 0.16, 6), kit.glow('#a5f3fc'), [0.5, 0, sz], [0, 0, Math.PI / 2]));
        }
        group.add(gearPart(boxGeometry(0.1, 0.26, 0.12), dark, [-0.06, -0.2, 0]));
        break;
      case 'incendiary_trooper': {
        group.add(gearPart(boxGeometry(0.5, 0.16, 0.16), dark, [0, 0, 0]));
        barrel(0.07, 0.42, 0.4, 0, metal);
        group.add(gearPart(cylGeometry(0.11, 0.07, 0.16, 10), accent, [0.64, 0, 0], [0, 0, Math.PI / 2]));
        break;
      }
      case 'mortar_operator':
        group.add(gearPart(cylGeometry(0.1, 0.13, 0.8, 12), metal, [0.12, 0.04, 0], [0, 0, Math.PI / 2.6]));
        group.add(gearPart(boxGeometry(0.3, 0.12, 0.16), dark, [-0.15, -0.06, 0]));
        break;
      case 'dual_wielder':
        group.add(gearPart(boxGeometry(0.4, 0.13, 0.1), dark, [0.08, 0, 0]));
        group.add(gearPart(boxGeometry(0.1, 0.26, 0.11), wood, [-0.04, -0.2, 0]));
        break;
      case 'shovel_tool':
        group.add(gearPart(cylGeometry(0.028, 0.028, 0.92, 8), wood, [0.1, 0, 0], [0, 0, Math.PI / 2]));
        group.add(gearPart(boxGeometry(0.3, 0.03, 0.24), metal, [0.6, 0, 0]));
        break;
      case 'riot_shield':
        group.add(gearPart(cylGeometry(0.04, 0.04, 0.62, 8), dark, [0.06, 0, 0], [0, 0, Math.PI / 2]));
        group.add(gearPart(boxGeometry(0.24, 0.3, 0.1), dark, [0.36, 0, 0]));
        break;
      case 'supply_officer':
        group.add(gearPart(boxGeometry(0.44, 0.12, 0.12), metal, [0.06, 0, 0]));
        group.add(gearPart(boxGeometry(0.12, 0.24, 0.12), dark, [-0.04, -0.2, 0]));
        break;
      case 'basic_pistol':
      case 'patrol_officer':
      default:
        group.add(gearPart(boxGeometry(0.4, 0.12, 0.1), metal, [0.08, 0, 0]));
        group.add(gearPart(boxGeometry(0.1, 0.26, 0.12), dark, [-0.04, -0.19, 0]));
        barrel(0.03, 0.16, 0.3);
        break;
      case 'bomb_squad':
        return { group };
    }
  } else {
    switch (type) {
      case 'smg_raider':
      case 'syndicate_captain':
        group.add(gearPart(boxGeometry(0.52, 0.15, 0.12), dark, [0.08, 0, 0]));
        barrel(0.032, 0.3, 0.42);
        group.add(gearPart(boxGeometry(0.26, 0.1, 0.08), metal, [-0.28, 0, 0]));
        group.add(gearPart(boxGeometry(0.1, 0.3, 0.08), accent, [0.1, -0.2, 0]));
        break;
      case 'assault_thief':
        group.add(gearPart(boxGeometry(0.7, 0.14, 0.12), dark, [0.04, 0, 0]));
        barrel(0.03, 0.42, 0.5);
        group.add(gearPart(boxGeometry(0.28, 0.1, 0.09), metal, [-0.4, 0, 0]));
        group.add(gearPart(boxGeometry(0.1, 0.28, 0.08), accent, [0.1, -0.2, 0]));
        break;
      case 'shiv_runner':
      case 'shadow_blinker':
        group.add(gearPart(boxGeometry(0.3, 0.05, 0.09), metal, [0.16, 0, 0]));
        group.add(gearPart(boxGeometry(0.12, 0.06, 0.12), dark, [-0.02, 0, 0]));
        break;
      case 'demolition_saboteur':
        group.add(gearPart(boxGeometry(0.62, 0.07, 0.07), metal, [0.14, 0, 0]));
        group.add(gearPart(boxGeometry(0.16, 0.07, 0.1), metal, [0.46, -0.06, 0], [0, 0, 0.6]));
        group.add(gearPart(boxGeometry(0.16, 0.07, 0.1), accent, [-0.18, 0.04, 0], [0, 0, -0.8]));
        break;
      case 'undead_shambler':
      case 'plague_zombie':
        return { group };
      case 'giant_enforcer':
        group.add(gearPart(cylGeometry(0.08, 0.05, 0.8, 8), dark, [0.18, 0, 0], [0, 0, Math.PI / 2]));
        group.add(gearPart(boxGeometry(0.34, 0.22, 0.2), metal, [0.62, 0, 0]));
        break;
      case 'iron_juggernaut':
        group.add(gearPart(cylGeometry(0.06, 0.05, 0.86, 8), wood, [0.18, 0, 0], [0, 0, Math.PI / 2]));
        group.add(gearPart(boxGeometry(0.36, 0.28, 0.24), metal, [0.64, 0, 0]));
        break;
      case 'tesla_saboteur':
        group.add(gearPart(cylGeometry(0.03, 0.03, 1.1, 8), dark, [0.3, 0, 0], [0, 0, Math.PI / 2]));
        group.add(gearPart(cylGeometry(0.09, 0.09, 0.14, 10), kit.standard('#0e2f3a', { roughness: 0.4, metalness: 0.5 }), [0.8, 0, 0], [0, 0, Math.PI / 2]));
        group.add(gearPart(unitSphereGeometry, kit.glow('#a5f3fc'), [0.9, 0, 0], undefined, [0.14, 0.14, 0.14]));
        break;
      case 'vault_cracker':
      case 'riot_breacher':
        group.add(gearPart(boxGeometry(0.4, 0.18, 0.18), dark, [-0.08, 0, 0]));
        group.add(gearPart(cylGeometry(0.1, 0.14, 0.36, 10), metal, [0.28, 0, 0], [0, 0, Math.PI / 2]));
        group.add(gearPart(cylGeometry(0.02, 0.1, 0.24, 8), accent, [0.56, 0, 0], [0, 0, -Math.PI / 2]));
        break;
      case 'gadget_carrier':
        group.add(gearPart(boxGeometry(0.4, 0.12, 0.1), metal, [0.06, 0, 0]));
        group.add(gearPart(boxGeometry(0.1, 0.24, 0.12), dark, [-0.04, -0.2, 0]));
        break;
      default:
        group.add(gearPart(boxGeometry(0.44, 0.13, 0.1), dark, [0.06, 0, 0]));
        group.add(gearPart(boxGeometry(0.1, 0.24, 0.12), wood, [-0.04, -0.2, 0]));
        break;
    }
  }
  return { group };
}

function findBone(instance: CharacterModelInstance, name: string): THREE.Object3D | undefined {
  return (instance.bones as Partial<Record<string, THREE.Object3D>>)[name];
}

function decorateModel(
  instance: CharacterModelInstance,
  type: PoliceUnitType | ThiefUnitType,
  faction: 'police' | 'thief',
  spec: CharacterSpec,
  hasC4: boolean,
  refs: CharacterAnimationRefs
): void {
  const kit = new GearKit();
  const forward = instance.forwardSign;
  refs.weaponPitch = MELEE_HELD_TYPES.has(type) ? -0.8 : -0.3;

  // Torso armor, belt and shoulder plating stay symmetric so they read from
  // every camera angle and never need bone-local axis guessing.
  instance.group.add(gearPart(boxGeometry(1.04, 0.94, 0.6), kit.standard(spec.vest, { roughness: 0.58 }), [0, 2.34, 0]));
  instance.group.add(gearPart(boxGeometry(1.06, 0.15, 0.58), kit.standard(spec.belt, { roughness: 0.6 }), [0, 1.9, 0]));
  if (spec.build === 'heavy') {
    for (const sx of [-1, 1]) {
      instance.group.add(gearPart(unitSphereGeometry, kit.standard(spec.vestShade, { roughness: 0.5, metalness: 0.25 }), [sx * 0.62, 2.7, 0], undefined, [0.52, 0.34, 0.52]));
    }
  }

  const wantsBackpack = type === 'supply_officer' || type === 'gadget_carrier'
    || type === 'demolition_saboteur' || type === 'incendiary_trooper' || type === 'mortar_operator'
    || type === 'undead_shambler' || type === 'plague_zombie';
  if (wantsBackpack && type !== 'undead_shambler' && type !== 'plague_zombie') {
    instance.group.add(gearPart(boxGeometry(0.66, 0.78, 0.3), kit.standard(spec.vestShade, { roughness: 0.65 }), [0, 2.26, -forward * 0.4]));
    if (type === 'gadget_carrier') {
      instance.group.add(gearPart(cylGeometry(0.02, 0.02, 0.5, 6), kit.standard('#94a3b8', { metalness: 0.7 }), [0.24, 2.9, -forward * 0.42]));
    }
    if (type === 'incendiary_trooper') {
      for (const sx of [-0.18, 0.18]) {
        instance.group.add(gearPart(cylGeometry(0.11, 0.11, 0.6, 10), kit.standard(spec.accent, { roughness: 0.45, metalness: 0.4 }), [sx, 2.28, -forward * 0.56]));
      }
    }
  }

  // Headgear rides the head bone so scanning and flinches carry it naturally.
  const headBone = findBone(instance, 'Head');
  const head = buildHeadgear(spec, kit, forward);
  if (headBone) {
    headBone.add(head);
  } else {
    head.position.set(0, 3.1, 0);
    instance.group.add(head);
  }

  const weapon = buildWeapon(type, faction, spec, kit);
  const rightHand = findBone(instance, 'RightHand');
  if (rightHand) {
    rightHand.add(weapon.group);
  } else {
    weapon.group.position.set(0.55, 2.0, forward * 0.3);
    instance.group.add(weapon.group);
  }
  refs.weaponGroup = weapon.group;
  refs.rotaryBarrelGroup = weapon.rotary;

  if (type === 'dual_wielder') {
    const leftHand = findBone(instance, 'LeftHand');
    const offhand = buildWeapon('basic_pistol', 'police', spec, kit).group;
    if (leftHand) leftHand.add(offhand);
  }

  const shieldType = (faction === 'police' && type === 'riot_shield') || (faction === 'thief' && type === 'riot_breacher');
  if (shieldType) {
    const facingSign: 1 | -1 = faction === 'police' ? 1 : -1;
    const shieldMaterial = kit.standard(spec.vestShade, { roughness: 0.45, metalness: 0.35 });
    shieldMaterial.userData.baseColor = shieldMaterial.color.clone();
    const shield = gearPart(boxGeometry(0.14, 1.5, 1.0), shieldMaterial, [facingSign * 0.56, 1.02, 0.08]);
    instance.group.parent?.add(shield) ?? instance.group.add(shield);
    refs.shieldMesh = shield;
  }

  if (type === 'demolition_saboteur' || (faction === 'thief' && hasC4)) {
    instance.group.add(gearPart(boxGeometry(0.54, 0.56, 0.26), kit.standard('#a71d1d', { roughness: 0.5 }), [0, 2.16, -forward * 0.44]));
    const light = gearPart(boxGeometry(0.13, 0.06, 0.07), kit.glow('#ff3b30'), [0.16, 2.4, -forward * 0.58]);
    instance.group.add(light);
    refs.c4Light = light;
  }

  refs.fadeMaterials = [...(refs.fadeMaterials ?? []), ...kit.materials, ...instance.materials];
}

/** Blocky articulated rig used only if a GLB has not finished loading. */
function createBlockRig(spec: CharacterSpec): { root: THREE.Group; refs: CharacterAnimationRefs } {
  const root = new THREE.Group();
  const refs: CharacterAnimationRefs = {};
  const outfit = new THREE.MeshStandardMaterial({ color: new THREE.Color(spec.outfit), roughness: 0.62 });
  const pants = new THREE.MeshStandardMaterial({ color: new THREE.Color(spec.pants), roughness: 0.68 });
  const vest = new THREE.MeshStandardMaterial({ color: new THREE.Color(spec.vest), roughness: 0.55 });
  const skin = new THREE.MeshStandardMaterial({ color: new THREE.Color(spec.skin), roughness: 0.5 });
  const boots = new THREE.MeshStandardMaterial({ color: new THREE.Color(spec.boots), roughness: 0.42 });
  refs.fadeMaterials = [outfit, pants, vest, skin, boots];

  const hips = new THREE.Group();
  hips.position.y = 1.02;
  root.add(hips);
  refs.hipPivot = hips;
  hips.add(gearPart(boxGeometry(0.46, 0.26, 0.3), pants, [0, 0, 0]));

  const torso = new THREE.Group();
  torso.position.y = 0.16;
  hips.add(torso);
  refs.torsoPivot = torso;
  torso.add(gearPart(boxGeometry(0.56, 0.62, 0.34), outfit, [0, 0.32, 0]));
  torso.add(gearPart(boxGeometry(0.6, 0.5, 0.4), vest, [0, 0.34, 0]));

  const head = new THREE.Group();
  head.position.y = 0.68;
  torso.add(head);
  refs.headPivot = head;
  head.add(gearPart(boxGeometry(0.26, 0.28, 0.26), skin, [0, 0.15, 0]));

  const buildArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.36, 0.62, 0);
    torso.add(arm);
    arm.add(gearPart(boxGeometry(0.14, 0.36, 0.15), outfit, [0, -0.18, 0]));
    arm.add(gearPart(boxGeometry(0.12, 0.34, 0.13), outfit, [0, -0.46, 0]));
    arm.add(gearPart(boxGeometry(0.11, 0.12, 0.12), skin, [0, -0.66, 0]));
    return arm;
  };
  refs.leftArm = buildArm(-1);
  refs.rightArm = buildArm(1);

  const buildLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.15, 1.02, 0);
    root.add(leg);
    leg.add(gearPart(boxGeometry(0.19, 0.5, 0.2), pants, [0, -0.25, 0]));
    leg.add(gearPart(boxGeometry(0.17, 0.44, 0.18), pants, [0, -0.68, 0]));
    leg.add(gearPart(boxGeometry(0.18, 0.12, 0.3), boots, [0, -0.92, 0.05]));
    return leg;
  };
  refs.leftLeg = buildLeg(-1);
  refs.rightLeg = buildLeg(1);
  return { root, refs };
}

function createArticulatedUnit(
  type: PoliceUnitType | ThiefUnitType,
  faction: 'police' | 'thief',
  hp: number,
  maxHp: number,
  hasC4: boolean
): { group: THREE.Group; refs: CharacterAnimationRefs } {
  const group = new THREE.Group();
  const isGiant = faction === 'thief' && (type === 'giant_enforcer' || type === 'iron_juggernaut');
  const shieldRadius = type === 'riot_shield' || type === 'riot_breacher'
    ? 0.7
    : isGiant ? 0.85 : type === 'heavy_gunner' || type === 'apc_gunner' ? 0.6 : 0.48;
  const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.setScalar(shieldRadius / 0.43);
  shadow.position.y = 0.035;
  shadow.userData.contactShadow = true;
  group.add(shadow);

  const spec = faction === 'police'
    ? POLICE_SPRITES[type as PoliceUnitType]
    : THIEF_SPRITES[type as ThiefUnitType];
  const refs: CharacterAnimationRefs = {
    facingSign: faction === 'police' ? 1 : -1,
    animationPhase: Math.random() * Math.PI * 2,
  };

  const modelKey = faction === 'police'
    ? POLICE_MODEL[type as PoliceUnitType]
    : THIEF_MODEL[type as ThiefUnitType];
  const tint = UNIT_TINT[type];
  const instance = modelRegistry.createCharacter(modelKey, {
    facing: faction === 'police' ? 'positive-x' : 'negative-x',
    targetHeight: unitHeight(type, faction),
    tint,
  });

  if (instance) {
    group.add(instance.group);
    refs.model = instance;
    refs.headBone = instance.bones.Head;
    refs.chestBone = instance.bones.Chest ?? instance.bones.UpperChest;
    refs.spineBone = instance.bones.Spine;
    refs.leftHand = instance.bones.LeftHand;
    refs.rightHand = instance.bones.RightHand;
    decorateModel(instance, type, faction, spec, hasC4, refs);
  } else {
    const fallback = createBlockRig(spec);
    fallback.root.rotation.y = faction === 'police' ? Math.PI / 2 : -Math.PI / 2;
    group.add(fallback.root);
    Object.assign(refs, fallback.refs);
    const kit = new GearKit();
    const weapon = buildWeapon(type, faction, spec, kit);
    weapon.group.scale.setScalar(0.56);
    weapon.group.rotation.y = -Math.PI / 2;
    weapon.group.position.set(0, -0.66, 0);
    (refs.rightArm ?? fallback.root).add(weapon.group);
    refs.weaponGroup = weapon.group;
    refs.rotaryBarrelGroup = weapon.rotary;
    refs.weaponPitch = MELEE_HELD_TYPES.has(type) ? -0.8 : -0.3;
    refs.fadeMaterials = [...(refs.fadeMaterials ?? []), ...kit.materials];
    if (faction === 'police' && type === 'riot_shield' || faction === 'thief' && type === 'riot_breacher') {
      const shield = gearPart(boxGeometry(0.14, 1.5, 1.0), kit.standard(spec.vestShade, { roughness: 0.45, metalness: 0.35 }), [(faction === 'police' ? 1 : -1) * 0.56, 1.02, 0.08]);
      group.add(shield);
      refs.shieldMesh = shield;
    }
  }

  group.add(createHealthBar(hp, maxHp, isGiant ? 2.72 : 2.02, faction));
  return { group, refs };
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
