import * as THREE from 'three';
import { PoliceUnitType, ThiefUnitType } from '../../types';
import type { ProceduralTextures } from '../textures/ProceduralTextures';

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

const SHARED_MATERIALS = new Set<THREE.Material>(Object.values(MAT));
const POLICE_TYPES: readonly PoliceUnitType[] = [
  'basic_pistol', 'shotgun_officer', 'patrol_officer', 'heavy_gunner', 'grenade_launcher',
  'swat_sniper', 'laser_cannon', 'riot_shield', 'bomb_squad', 'shovel_tool',
];

/** Adds a readable, unit-specific weapon or equipment silhouette to an imported rig. */
export function attachLoadedCharacterGear(group: THREE.Group, variant: PoliceUnitType | ThiefUnitType) {
  const gear = new THREE.Group();
  gear.name = `gear-${variant}`;
  gear.userData.loadedCharacterGear = true;
  let handProp: THREE.Group | null = null;
  let handSide: 'right' | 'left' = 'right';

  const isPolice = (POLICE_TYPES as readonly string[]).includes(variant);
  if (isPolice) {
    const vestMat = variant === 'bomb_squad' ? MAT.yellowBot : MAT.vest;
    const armorMat = variant === 'bomb_squad' ? MAT.yellowBot : MAT.swatArmor;
    const vest = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.62, 0.46), vestMat);
    vest.position.set(0.08, 0.98, 0);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.32, 0.27), armorMat);
    plate.position.set(0.205, 1.02, 0);
    const leftShoulder = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), armorMat);
    leftShoulder.scale.set(0.8, 0.72, 1.25);
    leftShoulder.position.set(0.02, 1.22, -0.25);
    const rightShoulder = leftShoulder.clone();
    rightShoulder.position.z = 0.25;
    gear.add(vest, plate, leftShoulder, rightShoulder);

    for (const side of [-1, 1]) {
      const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.16, 0.12), MAT.pouch);
      pouch.position.set(0.215, 0.88, side * 0.14);
      gear.add(pouch);
    }

    const standardOfficer = variant === 'basic_pistol' || variant === 'shotgun_officer' || variant === 'patrol_officer';
    const helmet = new THREE.Mesh(
      standardOfficer ? new THREE.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.62) : new THREE.SphereGeometry(0.22, 16, 10),
      variant === 'bomb_squad' ? MAT.yellowBot : standardOfficer ? MAT.darkNavy : MAT.swatArmor
    );
    helmet.position.set(0, 1.43, 0);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.055, 0.3), standardOfficer ? MAT.gold : MAT.visor);
    visor.position.set(0.13, 1.43, 0);
    const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.025, 6), MAT.gold);
    badge.rotation.z = Math.PI / 2;
    badge.position.set(0.238, 1.12, 0);
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 0.48), MAT.boots);
    belt.position.set(0.07, 0.7, 0);
    const shoulderPatch = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.14, 0.12), MAT.gold);
    shoulderPatch.position.set(0.02, 1.2, 0.255);
    gear.add(helmet, visor, badge, belt, shoulderPatch);
  } else if (variant !== 'shiv_runner' && variant !== 'demolition_saboteur') {
    // Dark, role-specific chest rig makes every armed GLB read as a hostile unit.
    const vestColor: Partial<Record<PoliceUnitType | ThiefUnitType, number>> = {
      smg_raider: 0x252a2b, assault_thief: 0x332d27, riot_breacher: 0x20262c,
      gadget_carrier: 0x292d25,
    };
    const vest = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.48, 0.39),
      new THREE.MeshStandardMaterial({ color: vestColor[variant] ?? 0x24272a, roughness: 0.82 })
    );
    vest.position.set(0.075, 0.98, 0);
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.055, 0.42), MAT.boots);
    strap.position.set(0.19, 1.14, 0);
    gear.add(vest, strap);
  }

  if (variant === 'riot_shield' || variant === 'riot_breacher') {
    const shield = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.9, 0.62),
      new THREE.MeshPhysicalMaterial({ color: variant === 'riot_shield' ? 0x4aa9dc : 0x334155, roughness: 0.22, metalness: 0.42, transparent: true, opacity: 0.83, clearcoat: 0.8 })
    );
    shield.position.set(0.34, 0.78, 0.34);
    shield.castShadow = true;
    const shieldEdge = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.96, 0.68), MAT.gunMetal);
    shieldEdge.position.copy(shield.position);
    shieldEdge.scale.set(0.82, 1, 1);
    const shieldProp = new THREE.Group();
    shieldProp.add(shield, shieldEdge);
    gear.add(shieldProp);
    handProp = shieldProp;
    handSide = 'left';
  } else if (variant === 'shiv_runner') {
    const crowbarProp = new THREE.Group();
    const crowbar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.54, 10), MAT.crowbarSteel);
    crowbar.rotation.z = Math.PI / 2;
    crowbar.position.set(0.26, 0.92, 0.22);
    const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.2, 10), MAT.crowbarSteel);
    hook.position.set(0.52, 1.04, 0.22);
    crowbarProp.add(crowbar, hook);
    gear.add(crowbarProp);
    handProp = crowbarProp;
  } else if (variant === 'bomb_squad') {
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.4, 0.3), MAT.yellowBot);
    pack.position.set(-0.12, 1.08, 0);
    const armUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 0.3, 10), MAT.gunMetal);
    armUpper.rotation.z = -Math.PI / 2;
    armUpper.position.set(0.16, 0.86, 0.2);
    const armLower = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.26, 10), MAT.gunMetal);
    armLower.rotation.z = -Math.PI / 2;
    armLower.position.set(0.4, 0.86, 0.2);
    const clawTop = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.045, 0.045), MAT.gunMetal);
    clawTop.position.set(0.55, 0.91, 0.2);
    clawTop.rotation.z = -0.2;
    const clawBottom = clawTop.clone();
    clawBottom.position.y = 0.81;
    clawBottom.rotation.z = 0.2;
    gear.add(pack, armUpper, armLower, clawTop, clawBottom);
  } else {
    const lengthByType: Partial<Record<PoliceUnitType | ThiefUnitType, number>> = {
      basic_pistol: 0.3, shotgun_officer: 0.62, patrol_officer: 0.56,
      heavy_gunner: 0.72, grenade_launcher: 0.56, swat_sniper: 0.82,
      laser_cannon: 0.76, bomb_squad: 0.42, smg_raider: 0.46,
      assault_thief: 0.62, demolition_saboteur: 0.52, gadget_carrier: 0.48,
    };
    const weaponLength = lengthByType[variant] ?? 0.5;
    const weaponProp = new THREE.Group();
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(weaponLength * 0.62, 0.11, 0.12), MAT.gunDark);
    receiver.position.set(0.21, 1.03, 0.16);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, weaponLength * 0.62, 10), MAT.gunMetal);
    barrel.rotation.z = -Math.PI / 2;
    barrel.position.set(0.21 + weaponLength * 0.53, 1.045, 0.16);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.2, 0.1), MAT.gunDark);
    grip.position.set(0.16, 0.89, 0.16);
    const magazine = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.18, 0.1), MAT.gunMetal);
    magazine.position.set(0.29, 0.9, 0.16);
    weaponProp.add(receiver, barrel, grip, magazine);
    gear.add(weaponProp);
    handProp = weaponProp;

    if (variant === 'swat_sniper') {
      const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.2, 12), MAT.gunMetal);
      scope.rotation.z = Math.PI / 2;
      scope.position.set(0.24, 1.13, 0.16);
      weaponProp.add(scope);
    }
    if (variant === 'heavy_gunner') {
      for (let i = 0; i < 4; i++) {
        const rotaryBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.42, 8), MAT.gunMetal);
        rotaryBarrel.rotation.z = -Math.PI / 2;
        rotaryBarrel.position.set(0.43, 1.045, 0.11 + i * 0.035);
        weaponProp.add(rotaryBarrel);
      }
    } else if (variant === 'grenade_launcher') {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.18, 12), MAT.gunDark);
      drum.rotation.z = Math.PI / 2;
      drum.position.set(0.2, 0.9, 0.16);
      weaponProp.add(drum);
    }
    if (variant === 'demolition_saboteur') {
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.38, 0.26), MAT.c4Red);
      pack.position.set(-0.18, 1.1, 0.12);
      gear.add(pack);
    }
  }

  gear.rotation.y = -Math.PI / 2;
  group.add(gear);
  if (handProp) {
    const propAnchor = variant === 'riot_shield' || variant === 'riot_breacher'
      ? new THREE.Vector3(0.34, 0.78, 0.34)
      : variant === 'shiv_runner'
        ? new THREE.Vector3(0.26, 0.92, 0.22)
        : new THREE.Vector3(0.21, 1.03, 0.16);
    handProp.children.forEach((child) => child.position.sub(propAnchor));
    handProp.position.copy(propAnchor);
    let handBone: THREE.Bone | null = null;
    group.traverse((object) => {
      if (!(object as THREE.Bone).isBone || handBone) return;
      const name = object.name.toLowerCase().replace(/[^a-z]/g, '');
      const isRight = name.includes('righthand') || name.includes('handr');
      const isLeft = name.includes('lefthand') || name.includes('handl');
      if ((handSide === 'right' && isRight) || (handSide === 'left' && isLeft)) handBone = object as THREE.Bone;
    });
    const selectedHandBone = handBone as THREE.Bone | null;
    if (selectedHandBone) {
      group.updateWorldMatrix(true, true);
      const handPosition = selectedHandBone.getWorldPosition(new THREE.Vector3());
      const gearQuaternion = gear.getWorldQuaternion(new THREE.Quaternion());
      handPosition.add(new THREE.Vector3(0, 0, 0.035).applyQuaternion(gearQuaternion));
      gear.remove(handProp);
      handProp.position.copy(handPosition);
      handProp.quaternion.copy(gearQuaternion);
      handProp.scale.setScalar(1);
      selectedHandBone.attach(handProp);
    }
  }
  return gear;
}

/** Release geometry/materials owned by a temporary builder result. */
export function disposeBuiltCharacter(group: THREE.Object3D) {
  const disposableMaterials = new Set<THREE.Material>();
  group.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (!mesh.geometry.userData.sharedCharacterResource) mesh.geometry.dispose();
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    materials.forEach((material) => {
      if (!SHARED_MATERIALS.has(material) && !material.userData.sharedCharacterResource) disposableMaterials.add(material);
    });
  });
  disposableMaterials.forEach((material) => material.dispose());
}

export function disposeCharacterBuilderResources() {
  setCharacterSurfaceTextures(null);
  radarScreenMaterial?.map?.dispose();
  radarScreenMaterial = null;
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
const spriteMaterialCache = new Map<string, THREE.SpriteMaterial>();
const portraitCanvasCache = new Map<string, HTMLCanvasElement>();
const shadowGeometry = new THREE.CircleGeometry(0.43, 32);
const shadowMaterial = new THREE.MeshBasicMaterial({ color: 0x080b10, transparent: true, opacity: 0.36, depthWrite: false });
shadowGeometry.userData.sharedCharacterResource = true;
shadowMaterial.userData.sharedCharacterResource = true;
const healthBarBackgroundGeometry = new THREE.CapsuleGeometry(0.05, 0.75, 4, 8);
const healthBarFillGeometry = new THREE.CapsuleGeometry(0.035, 0.78, 4, 8);
const healthBarBackgroundMaterial = new THREE.MeshBasicMaterial({ color: 0x0b1220, depthTest: false, depthWrite: false });
healthBarBackgroundGeometry.userData.sharedCharacterResource = true;
healthBarFillGeometry.userData.sharedCharacterResource = true;
healthBarBackgroundMaterial.userData.sharedCharacterResource = true;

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
  const outfit = isPolice ? (['heavy_gunner', 'grenade_launcher', 'swat_sniper'].includes(type) ? '#111d32' : '#132746') : '#25282b';
  const pants = isPolice ? '#0d1b30' : type === 'shiv_runner' ? '#373b40' : '#292d32';
  const vest = isPolice ? '#1b2c43' : type === 'riot_breacher' ? '#171d23' : '#302e2b';
  const accent = isPolice ? '#d0a94c' : type === 'demolition_saboteur' ? '#c83436' : type === 'gadget_carrier' ? '#768052' : '#755b42';
  const outline = '#0a1017';

  if (isPolice && type === 'bomb_squad') {
    // EOD tracked robot silhouette, with camera mast and articulated claw.
    const tread = new Path2D(); tread.roundRect(115, 350, 260, 82, 38);
    outlinedPath(ctx, tread, '#252a2d', outline, 12);
    for (let x = 150; x < 350; x += 48) {
      ctx.beginPath(); ctx.arc(x, 391, 18, 0, Math.PI * 2); ctx.fillStyle = '#64717c'; ctx.fill();
    }
    const body = new Path2D(); body.roundRect(145, 248, 190, 120, 28);
    outlinedPath(ctx, body, '#d8a51e', outline, 12);
    rounded(ctx, 188, 282, 104, 50, 12, '#39434a', outline, 8);
    ctx.beginPath(); ctx.arc(242, 305, 15, 0, Math.PI * 2); ctx.fillStyle = '#32d5e8'; ctx.fill();
    ctx.fillStyle = '#17212b'; ctx.fillRect(222, 151, 26, 100);
    ctx.beginPath(); ctx.arc(235, 141, 38, 0, Math.PI * 2); ctx.fillStyle = '#303a42'; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 10; ctx.stroke();
    rounded(ctx, 217, 129, 44, 24, 8, '#47d9ee', outline, 6);
    ctx.beginPath(); ctx.moveTo(286, 282); ctx.lineTo(359, 222); ctx.lineTo(405, 242); ctx.lineTo(462, 199);
    ctx.strokeStyle = outline; ctx.lineWidth = 28; ctx.stroke();
    ctx.strokeStyle = '#d9a91f'; ctx.lineWidth = 17; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(450, 196); ctx.lineTo(483, 170); ctx.lineTo(488, 207); ctx.moveTo(450, 196); ctx.lineTo(489, 222);
    ctx.strokeStyle = '#4c5961'; ctx.lineWidth = 11; ctx.stroke();
  } else {
    // Boots, tapered legs, and grounded stance.
    rounded(ctx, 195, 324, 70, 125, 26, pants, outline, 11);
    rounded(ctx, 274, 318, 70, 131, 26, pants, outline, 11);
    rounded(ctx, 173, 420, 99, 47, 18, isPolice ? '#10151d' : '#181b1e', outline, 10);
    rounded(ctx, 268, 420, 100, 47, 18, isPolice ? '#10151d' : '#181b1e', outline, 10);
    ctx.fillStyle = isPolice ? '#263b58' : '#45494c';
    ctx.fillRect(208, 351, 48, 7); ctx.fillRect(287, 351, 48, 7);

    // Torso silhouette and sleeves with broad shoulders / tapered waist.
    const torso = new Path2D();
    torso.moveTo(201, 195); torso.quadraticCurveTo(247, 176, 306, 195); torso.lineTo(337, 221);
    torso.lineTo(317, 319); torso.quadraticCurveTo(266, 344, 212, 319); torso.lineTo(184, 222); torso.closePath();
    outlinedPath(ctx, torso, outfit, outline, 12);
    ctx.beginPath(); ctx.moveTo(204, 215); ctx.lineTo(165, 238); ctx.lineTo(203, 281); ctx.strokeStyle = outline; ctx.lineWidth = 48; ctx.stroke();
    ctx.strokeStyle = outfit; ctx.lineWidth = 32; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(304, 214); ctx.lineTo(353, 244); ctx.lineTo(397, 245); ctx.strokeStyle = outline; ctx.lineWidth = 47; ctx.stroke();
    ctx.strokeStyle = outfit; ctx.lineWidth = 31; ctx.stroke();
    ctx.beginPath(); ctx.arc(400, 245, 19, 0, Math.PI * 2); ctx.fillStyle = '#c99272'; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 8; ctx.stroke();

    if (isPolice) {
      const armor = new Path2D(); armor.roundRect(229, 208, 91, 104, 18);
      outlinedPath(ctx, armor, vest, outline, 9);
      rounded(ctx, 238, 230, 22, 20, 5, '#344963', outline, 5);
      rounded(ctx, 266, 230, 22, 20, 5, '#344963', outline, 5);
      rounded(ctx, 294, 230, 18, 20, 5, '#344963', outline, 5);
      rounded(ctx, 241, 258, 23, 25, 5, '#20344d', outline, 4);
      rounded(ctx, 271, 258, 23, 25, 5, '#20344d', outline, 4);
      const badge = new Path2D(); badge.moveTo(278, 207); badge.lineTo(296, 211); badge.lineTo(294, 230); badge.lineTo(285, 237); badge.lineTo(276, 230); badge.closePath();
      outlinedPath(ctx, badge, accent, '#f1d47e', 3);
      rounded(ctx, 205, 296, 126, 15, 6, '#080f19', outline, 4);
      rounded(ctx, 319, 216, 21, 33, 8, '#a6843d', outline, 6); // radio
    } else {
      const armor = new Path2D(); armor.moveTo(221, 211); armor.lineTo(307, 211); armor.lineTo(316, 305); armor.lineTo(225, 305); armor.closePath();
      outlinedPath(ctx, armor, vest, outline, 9);
      rounded(ctx, 230, 234, 22, 26, 4, '#15191c', outline, 5);
      rounded(ctx, 260, 234, 22, 26, 4, '#15191c', outline, 5);
      rounded(ctx, 290, 234, 17, 26, 4, '#15191c', outline, 5);
      ctx.beginPath(); ctx.moveTo(236, 276); ctx.lineTo(301, 276); ctx.strokeStyle = accent; ctx.lineWidth = 7; ctx.stroke();
    }

    // Head, balaclava / hood, and bright eye opening.
    ctx.beginPath(); ctx.ellipse(267, 148, 51, 57, 0, 0, Math.PI * 2); ctx.fillStyle = isPolice ? '#c99272' : '#16191c'; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 11; ctx.stroke();
    if (isPolice) {
      ctx.beginPath(); ctx.ellipse(268, 147, 30, 17, 0, 0, Math.PI * 2); ctx.fillStyle = '#352c23'; ctx.fill();
      if (['heavy_gunner', 'grenade_launcher', 'swat_sniper', 'riot_shield'].includes(type)) {
        const helmet = new Path2D(); helmet.ellipse(267, 123, 55, 36, 0, Math.PI, 0); helmet.closePath();
        outlinedPath(ctx, helmet, '#142237', outline, 9);
        rounded(ctx, 273, 132, 49, 9, 4, '#5b7087', outline, 4);
      } else {
        const cap = new Path2D(); cap.ellipse(267, 119, 53, 29, 0, Math.PI, Math.PI * 2); cap.closePath();
        outlinedPath(ctx, cap, '#10203a', outline, 8);
        rounded(ctx, 269, 130, 77, 12, 6, '#0b1728', outline, 5);
        ctx.beginPath(); ctx.arc(274, 129, 8, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill();
      }
    } else {
      const hood = new Path2D(); hood.ellipse(267, 145, 59, 63, 0, Math.PI, Math.PI * 2); hood.lineTo(327, 185); hood.lineTo(211, 185); hood.closePath();
      outlinedPath(ctx, hood, '#171a1d', outline, 10);
      rounded(ctx, 228, 145, 78, 18, 8, '#4a4c4d', outline, 5);
      ctx.beginPath(); ctx.ellipse(249, 153, 7, 5, 0, 0, Math.PI * 2); ctx.ellipse(283, 153, 7, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#e8d8c5'; ctx.fill();
      rounded(ctx, 232, 164, 73, 32, 10, '#111315', outline, 6);
    }

    // Class-specific held weapons, drawn over the hand/forearm for a clear silhouette.
    if (isPolice) drawPoliceWeapon(ctx, type as PoliceUnitType, outline, accent);
    else drawThiefWeapon(ctx, type as ThiefUnitType, outline, accent);
  }

  portraitCanvasCache.set(key, canvas);
  return canvas;
}

function drawPoliceWeapon(ctx: CanvasRenderingContext2D, type: PoliceUnitType, outline: string, accent: string) {
  if (type === 'shovel_tool') {
    ctx.beginPath(); ctx.moveTo(375, 278); ctx.lineTo(466, 196); ctx.strokeStyle = outline; ctx.lineWidth = 24; ctx.stroke();
    ctx.strokeStyle = '#8a542e'; ctx.lineWidth = 14; ctx.stroke();
    const blade = new Path2D(); blade.moveTo(453, 190); blade.lineTo(491, 166); blade.lineTo(500, 195); blade.lineTo(473, 216); blade.closePath();
    outlinedPath(ctx, blade, '#c4cbd0', outline, 7);
    return;
  }
  if (type === 'riot_shield') {
    const shield = new Path2D(); shield.moveTo(345, 198); shield.quadraticCurveTo(420, 185, 446, 220); shield.lineTo(436, 316); shield.quadraticCurveTo(397, 345, 355, 316); shield.closePath();
    outlinedPath(ctx, shield, '#358ab0', outline, 12);
    rounded(ctx, 373, 221, 44, 10, 4, '#9bdcf0', '#173343', 5);
    return;
  }
  if (type === 'laser_cannon') {
    rounded(ctx, 329, 221, 150, 48, 18, '#35434e', outline, 10);
    rounded(ctx, 411, 229, 93, 29, 13, '#40d9ef', '#09212a', 7);
    ctx.beginPath(); ctx.arc(473, 243, 17, 0, Math.PI * 2); ctx.fillStyle = '#d9fcff'; ctx.fill();
    return;
  }
  const start = type === 'basic_pistol' ? 363 : 332;
  const end = type === 'basic_pistol' ? 455 : 495;
  const y = type === 'grenade_launcher' ? 257 : 248;
  rounded(ctx, start, y - 18, end - start, type === 'heavy_gunner' ? 37 : 30, 8, '#26323d', outline, 8);
  ctx.beginPath(); ctx.moveTo(end - 8, y); ctx.lineTo(508, y); ctx.strokeStyle = outline; ctx.lineWidth = type === 'shotgun_officer' ? 19 : 12; ctx.stroke();
  ctx.strokeStyle = '#8999a7'; ctx.lineWidth = type === 'shotgun_officer' ? 9 : 5; ctx.stroke();
  rounded(ctx, start + 18, y + 12, 19, 33, 5, '#111a24', outline, 5);
  if (type === 'heavy_gunner') {
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.arc(498, y + i * 6, 4, 0, Math.PI * 2); ctx.fillStyle = '#b5c2ce'; ctx.fill(); }
    rounded(ctx, 359, y - 31, 41, 19, 6, '#111a24', outline, 5);
  } else if (type === 'grenade_launcher') {
    ctx.beginPath(); ctx.arc(379, y + 23, 22, 0, Math.PI * 2); ctx.fillStyle = '#1b2733'; ctx.fill(); ctx.strokeStyle = outline; ctx.lineWidth = 8; ctx.stroke();
    ctx.beginPath(); ctx.arc(379, y + 23, 9, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill();
  } else if (type === 'swat_sniper') {
    rounded(ctx, 368, y - 34, 43, 15, 6, '#111923', outline, 5);
    ctx.beginPath(); ctx.arc(395, y - 27, 6, 0, Math.PI * 2); ctx.fillStyle = '#6cc9e9'; ctx.fill();
  } else if (type === 'shotgun_officer') {
    rounded(ctx, 353, y + 4, 32, 21, 6, '#8d5939', outline, 5);
  } else if (type === 'patrol_officer') {
    rounded(ctx, 369, y - 29, 31, 9, 4, '#0f1720', outline, 4);
  }
}

function drawThiefWeapon(ctx: CanvasRenderingContext2D, type: ThiefUnitType, outline: string, accent: string) {
  if (type === 'riot_breacher') {
    const shield = new Path2D(); shield.moveTo(346, 190); shield.quadraticCurveTo(425, 184, 450, 220); shield.lineTo(438, 320); shield.quadraticCurveTo(396, 348, 355, 317); shield.closePath();
    outlinedPath(ctx, shield, '#363e45', outline, 12);
    rounded(ctx, 373, 222, 43, 10, 4, '#bac4ca', outline, 4);
    return;
  }
  if (type === 'shiv_runner') {
    ctx.beginPath(); ctx.moveTo(382, 249); ctx.lineTo(487, 219); ctx.lineTo(503, 226); ctx.lineTo(488, 240); ctx.lineTo(395, 265);
    ctx.strokeStyle = outline; ctx.lineWidth = 19; ctx.stroke(); ctx.strokeStyle = '#aeb7bd'; ctx.lineWidth = 10; ctx.stroke();
    return;
  }
  if (type === 'demolition_saboteur') {
    rounded(ctx, 343, 220, 70, 53, 12, '#b72d30', outline, 8);
    for (let x = 353; x < 406; x += 18) rounded(ctx, x, 229, 11, 34, 5, '#e5564a', '#732527', 3);
    ctx.beginPath(); ctx.arc(397, 217, 8, 0, Math.PI * 2); ctx.fillStyle = '#f6b84c'; ctx.fill();
  }
  const end = type === 'assault_thief' ? 490 : 465;
  rounded(ctx, 352, 230, end - 352, 29, 7, '#1a2024', outline, 8);
  ctx.beginPath(); ctx.moveTo(end - 4, 244); ctx.lineTo(501, 244); ctx.strokeStyle = outline; ctx.lineWidth = 12; ctx.stroke();
  ctx.strokeStyle = '#89939a'; ctx.lineWidth = 5; ctx.stroke();
  rounded(ctx, 377, 254, 17, 29, 4, '#111517', outline, 5);
  if (type === 'smg_raider') rounded(ctx, 393, 220, 26, 10, 4, accent, outline, 4);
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

export function getPoliceUnitPortraitDataUrl(type: PoliceUnitType): string {
  return drawCharacterSprite(type, 'police').toDataURL('image/png');
}

function createIllustratedUnitSprite(
  type: PoliceUnitType | ThiefUnitType,
  faction: 'police' | 'thief',
  hp: number,
  maxHp: number,
  shieldRadius = 0.48
): { group: THREE.Group; refs: CharacterAnimationRefs } {
  const group = new THREE.Group();
  const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
  shadow.rotation.x = -Math.PI / 2;
  shadow.scale.setScalar(shieldRadius / 0.43);
  shadow.position.y = 0.035;
  shadow.userData.contactShadow = true;
  group.add(shadow);
  const key = `${faction}:${type}`;
  let material = spriteMaterialCache.get(key);
  if (!material) {
    material = new THREE.SpriteMaterial({ map: getSpriteTexture(type, faction), transparent: true, alphaTest: 0.04, depthWrite: false, toneMapped: false });
    spriteMaterialCache.set(key, material);
  }
  const sprite = new THREE.Sprite(material.clone());
  sprite.position.set(0, 1.04, 0.02);
  sprite.scale.set(1.5, 2.1, 1);
  sprite.userData.homeY = sprite.position.y;
  sprite.userData.phase = Math.random() * Math.PI * 2;
  group.add(sprite);
  group.add(createHealthBar(hp, maxHp, 2.02, faction));
  const refs: CharacterAnimationRefs = { sprite };
  return { group, refs };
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

  const bg = new THREE.Mesh(
    healthBarBackgroundGeometry,
    healthBarBackgroundMaterial
  );
  bg.rotation.z = Math.PI / 2;
  bg.renderOrder = 20;
  bar.add(bg);

  const fg = new THREE.Mesh(
    healthBarFillGeometry,
    new THREE.MeshBasicMaterial({ color: healthColor(pct, faction), depthTest: false, depthWrite: false })
  );
  fg.rotation.z = Math.PI / 2;
  fg.position.x = -0.43 * (1 - pct);
  fg.position.z = 0.018;
  fg.scale.x = pct;
  fg.renderOrder = 21;
  fg.name = 'unit-health-fill';
  bar.userData.healthFill = fg;
  bar.add(fg);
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
  fill.position.x = -0.43 * (1 - ratio);
  (fill.material as THREE.MeshBasicMaterial).color.copy(healthColor(ratio, faction));
}

function createSculptedLeg(
  pantsMat: THREE.Material,
  isThief: boolean,
  zOffset: number
): THREE.Group {
  const pivot = new THREE.Group();
  pivot.position.set(0, 0.72, zOffset);

  // Articulated leg (thigh + calf capsule)
  const legMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.36, 8, 12), pantsMat);
  legMesh.position.set(0, -0.25, 0);
  pivot.add(legMesh);

  // Boot / Sneaker assembly
  if (isThief) {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.024, 8, 14), MAT.sneakerWhite);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, -0.5, 0);

    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.098, 0.13, 12), MAT.boots);
    upper.position.set(0, -0.57, 0);

    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), MAT.boots);
    toeCap.scale.set(1.38, 0.68, 0.96);
    toeCap.position.set(0.06, -0.62, 0);

    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.11, 0.05, 14), MAT.sneakerWhite);
    sole.scale.set(1.36, 1, 0.96);
    sole.position.set(0.04, -0.67, 0);

    pivot.add(collar, upper, toeCap, sole);
  } else {
    const bootShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.098, 0.2, 14), MAT.boots);
    bootShaft.position.set(0, -0.52, 0);

    const toeCap = new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), MAT.boots);
    toeCap.scale.set(1.42, 0.72, 0.98);
    toeCap.position.set(0.06, -0.62, 0);

    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.115, 0.05, 14), MAT.boots);
    sole.scale.set(1.38, 1, 0.98);
    sole.position.set(0.04, -0.67, 0);

    pivot.add(bootShaft, toeCap, sole);
  }

  return pivot;
}

function createSculptedArm(
  sleeveMat: THREE.Material,
  handMat: THREE.Material,
  isLeft: boolean
): THREE.Group {
  const zSign = isLeft ? -1 : 1;
  const armPivot = new THREE.Group();
  armPivot.position.set(0, 1.22, zSign * 0.25);

  // Rounded shoulder cap
  const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.082, 12, 10), sleeveMat);
  armPivot.add(shoulder);

  // Upper arm
  const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.18, 8, 10), sleeveMat);
  upperArm.position.set(0.1, -0.09, -zSign * 0.02);
  upperArm.rotation.z = 0.75;
  upperArm.rotation.y = zSign * 0.22;
  armPivot.add(upperArm);

  // Elbow sphere
  const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), sleeveMat);
  elbow.position.set(0.2, -0.17, -zSign * 0.04);
  armPivot.add(elbow);

  // Forearm angled forward toward weapon receiver
  const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.054, 0.18, 8, 10), sleeveMat);
  forearm.position.set(0.32, -0.16, -zSign * 0.12);
  forearm.rotation.z = Math.PI / 2 - 0.1;
  forearm.rotation.y = zSign * 0.42;
  armPivot.add(forearm);

  // Gloved / skin hand
  const hand = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 10), handMat);
  hand.position.set(0.42, -0.15, -zSign * 0.18);
  armPivot.add(hand);

  return armPivot;
}

function createHumanBase(
  torsoMat: THREE.Material,
  pantsMat: THREE.Material,
  vestMat: THREE.Material | null,
  headMat: THREE.Material,
  isSwatHelmet: boolean,
  isThief: boolean,
  stripedShirt = false
): { group: THREE.Group; refs: CharacterAnimationRefs } {
  const group = new THREE.Group();
  const refs: CharacterAnimationRefs = {};
  const hipPivot = new THREE.Group();
  const torsoPivot = new THREE.Group();
  const headPivot = new THREE.Group();
  headPivot.position.y = 1.48;
  headPivot.scale.setScalar(0.78);
  group.add(hipPivot, torsoPivot);
  torsoPivot.add(headPivot);
  refs.hipPivot = hipPivot;
  refs.torsoPivot = torsoPivot;
  refs.headPivot = headPivot;
  const addHeadParts = (...parts: THREE.Object3D[]) => {
    parts.forEach((part) => {
      part.position.y -= 1.48;
      headPivot.add(part);
    });
  };

  // 1. Articulated Sculpted Legs + Boots/Sneakers
  const leftLegPivot = createSculptedLeg(pantsMat, isThief, -0.13);
  const rightLegPivot = createSculptedLeg(pantsMat, isThief, 0.13);
  hipPivot.add(leftLegPivot, rightLegPivot);
  refs.leftLeg = leftLegPivot;
  refs.rightLeg = rightLegPivot;

  // 2. Sculpted Pelvis & Torso
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 12), pantsMat);
  pelvis.scale.set(0.84, 0.62, 1.08);
  pelvis.position.set(0, 0.72, 0);
  hipPivot.add(pelvis);

  const torsoMesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.21, 0.34, 10, 16),
    stripedShirt ? MAT.stripedWhite : torsoMat
  );
  torsoMesh.scale.set(1.0, 1, 1.12);
  torsoMesh.position.set(0, 1.02, 0);
  torsoPivot.add(torsoMesh);

  if (stripedShirt) {
    for (let s = 0; s < 4; s++) {
      const stripe = new THREE.Mesh(
        new THREE.TorusGeometry(0.205, 0.028, 8, 20),
        MAT.darkNavy
      );
      stripe.rotation.x = Math.PI / 2;
      stripe.scale.set(0.88, 1.1, 1);
      stripe.position.set(0, 0.83 + s * 0.125, 0);
      torsoPivot.add(stripe);
    }
  } else if (isThief && !vestMat) {
    // Hoodie collar fold
    const hoodCollar = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.05, 10, 18), torsoMat);
    hoodCollar.rotation.x = Math.PI / 2;
    hoodCollar.position.set(-0.02, 1.29, 0);
    torsoPivot.add(hoodCollar);
  }

  // 3. Dark Kevlar Tactical Vest, Pouches, Shoulder Pads & Utility Belt
  if (vestMat) {
    const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.22, 0.44, 16), vestMat);
    vest.scale.set(0.98, 1, 1.12);
    vest.position.set(0, 1.03, 0);
    torsoPivot.add(vest);

    // Front tactical pouches
    [-0.1, 0.1].forEach((pz) => {
      const pouch = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.065, 6, 10), MAT.pouch);
      pouch.position.set(0.19, 0.92, pz);
      torsoPivot.add(pouch);
    });

    // Sculpted shoulder armor pads
    [-0.23, 0.23].forEach((sz) => {
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), vestMat);
      pad.scale.set(1.0, 0.72, 1.08);
      pad.position.set(0, 1.24, sz);
      torsoPivot.add(pad);
    });

    if (!isThief) {
      // Metallic gold chest badge + tactical chest radio
      const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.042, 0.026, 6), MAT.gold);
      badge.rotation.z = Math.PI / 2;
      badge.position.set(0.205, 1.15, 0.11);

      const radio = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.06, 6, 8), MAT.boots);
      radio.position.set(0.185, 1.16, -0.14);
      const radioAnt = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.1, 6), MAT.gunMetal);
      radioAnt.position.set(0.185, 1.25, -0.14);
      torsoPivot.add(badge, radio, radioAnt);
    }
  }

  // Utility belt + holster + buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.222, 0.222, 0.08, 16), MAT.boots);
  belt.scale.set(0.9, 1, 1.12);
  belt.position.set(0, 0.77, 0);
  const buckle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.048, 0.03, 8),
    isThief ? MAT.gunMetal : MAT.gold
  );
  buckle.rotation.z = Math.PI / 2;
  buckle.position.set(0.205, 0.77, 0);
  const holster = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.085, 6, 10), MAT.boots);
  holster.position.set(0.02, 0.68, 0.24);
  hipPivot.add(belt, buckle, holster);

  // 4. Neck, 3D Head & Headgear
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.095, 0.14, 12), isThief ? MAT.balaclava : MAT.skin);
  neck.position.set(0, 1.32, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 18, 16), headMat);
  head.scale.set(0.8, 1, 0.9);
  head.position.set(0, 0, 0);
  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), headMat);
  jaw.scale.set(0.72, 0.54, 0.82);
  jaw.position.set(-0.025, -0.105, 0);
  const noseBridge = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.075, 5, 8), headMat);
  noseBridge.rotation.z = Math.PI / 2;
  noseBridge.position.set(0.145, -0.005, 0);
  torsoPivot.add(neck);
  headPivot.add(head, jaw, noseBridge);

  if (isThief) {
    // Knitted black balaclava ski mask with visible eye opening & pupils
    const knitRim = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.04, 8, 18), MAT.balaclava);
    knitRim.rotation.x = Math.PI / 2;
    knitRim.position.set(0, 1.33, 0);

    const eyeOpening = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.1, 8, 10), MAT.skin);
    eyeOpening.rotation.x = Math.PI / 2;
    eyeOpening.position.set(0.16, 1.49, 0);

    [-0.048, 0.048].forEach((ez) => {
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 8), MAT.boots);
      pupil.position.set(0.192, 1.495, ez);
      addHeadParts(pupil);
    });
    addHeadParts(knitRim, eyeOpening);
  } else {
    // Police officer sunglasses / eyes
    [-0.062, 0.062].forEach((ez) => {
      const lens = new THREE.Mesh(new THREE.SphereGeometry(0.044, 10, 10), MAT.sunglasses);
      lens.scale.set(0.55, 0.72, 1.18);
      lens.position.set(0.175, 1.495, ez);
      addHeadParts(lens);
    });
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.06, 6), MAT.gunMetal);
    bridge.rotation.x = Math.PI / 2;
    bridge.position.set(0.188, 1.505, 0);
    const earpiece = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), MAT.swatArmor);
    earpiece.position.set(-0.01, 1.49, 0.17);
    const micBoom = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.1, 4, 6), MAT.gunMetal);
    micBoom.rotation.z = -0.9;
    micBoom.position.set(0.12, 1.39, 0.15);
    addHeadParts(bridge, earpiece, micBoom);

    if (isSwatHelmet) {
      const helmet = new THREE.Mesh(
        new THREE.SphereGeometry(0.225, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62),
        MAT.swatArmor
      );
      helmet.position.set(0, 1.5, 0);

      [-0.19, 0.19].forEach((ez) => {
        const earCup = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), MAT.swatArmor);
        earCup.scale.set(0.9, 1.1, 0.55);
        earCup.position.set(-0.02, 1.47, ez);
        addHeadParts(earCup);
      });

      const visor = new THREE.Mesh(
        new THREE.CylinderGeometry(0.225, 0.225, 0.12, 16, 1, true, -Math.PI * 0.28, Math.PI * 0.56),
        MAT.visor
      );
      visor.rotation.y = Math.PI / 2;
      visor.position.set(0, 1.48, 0);
      addHeadParts(helmet, visor);
    } else {
      // Peaked Police Cap: navy crown, band, curved glossy visor brim & gold front badge
      const capCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.192, 0.125, 18), MAT.darkNavy);
      capCrown.position.set(0, 1.63, 0);
      const capBand = new THREE.Mesh(new THREE.TorusGeometry(0.194, 0.016, 8, 20), MAT.boots);
      capBand.rotation.x = Math.PI / 2;
      capBand.position.set(0, 1.58, 0);
      const capBrim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.22, 0.22, 0.026, 16, 1, false, -Math.PI * 0.36, Math.PI * 0.72),
        MAT.boots
      );
      capBrim.rotation.y = Math.PI / 2;
      capBrim.position.set(0.085, 1.57, 0);
      const capBadge = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.034, 0.025, 6), MAT.gold);
      capBadge.rotation.z = Math.PI / 2;
      capBadge.position.set(0.21, 1.64, 0);
      addHeadParts(capCrown, capBand, capBrim, capBadge);
    }
  }

  // 5. Two Articulated Arms & Weapon Anchor
  const handMat = isThief ? MAT.balaclava : MAT.boots;
  const leftArm = createSculptedArm(torsoMat, handMat, true);
  const rightArm = createSculptedArm(torsoMat, handMat, false);
  torsoPivot.add(leftArm, rightArm);
  refs.leftArm = leftArm;
  refs.rightArm = rightArm;

  const weaponMount = new THREE.Group();
  torsoPivot.add(weaponMount);
  refs.weaponMount = weaponMount;
  const weaponGroup = new THREE.Group();
  weaponGroup.position.set(0.38, 1.06, 0.02);
  weaponMount.add(weaponGroup);
  refs.weaponGroup = weaponGroup;

  return { group, refs };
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

export function createPoliceUnitMesh(
  type: PoliceUnitType,
  hp: number,
  maxHp: number
): { group: THREE.Group; refs: CharacterAnimationRefs } {
  return createIllustratedUnitSprite(type, 'police', hp, maxHp, type === 'riot_shield' ? 0.7 : 0.48);

  const root = new THREE.Group();
  root.add(createContactShadow(type === 'riot_shield' ? 0.72 : 0.55));
  let refs: CharacterAnimationRefs = {};

  if (type === 'riot_shield') {
    const shieldGroup = new THREE.Group();
    const arcGeo = new THREE.CylinderGeometry(0.75, 0.75, 1.55, 22, 1, true, -Math.PI * 0.38, Math.PI * 0.76);
    const shieldMat = new THREE.MeshPhysicalMaterial({
      color: hp / maxHp < 0.35 ? 0xf87171 : 0x38bdf8,
      emissive: hp / maxHp < 0.35 ? 0x991b1b : 0x0284c7,
      emissiveIntensity: 0.45,
      roughness: 0.15,
      metalness: 0.3,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
      transparent: true,
      opacity: 0.74,
      side: THREE.DoubleSide,
    });
    const shieldBody = new THREE.Mesh(arcGeo, shieldMat);
    shieldBody.rotation.y = Math.PI / 2;
    shieldBody.position.set(-0.2, 0.85, 0);
    shieldGroup.add(shieldBody);
    refs.shieldMesh = shieldBody;

    const trimGeo = new THREE.CylinderGeometry(0.77, 0.77, 0.1, 22, 1, true, -Math.PI * 0.39, Math.PI * 0.78);
    const topTrim = new THREE.Mesh(trimGeo, MAT.gunMetal);
    topTrim.rotation.y = Math.PI / 2;
    topTrim.position.set(-0.2, 1.6, 0);
    const botTrim = topTrim.clone();
    botTrim.position.set(-0.2, 0.12, 0);

    const viewportFrame = new THREE.Mesh(
      new THREE.CylinderGeometry(0.78, 0.78, 0.2, 16, 1, true, -Math.PI * 0.2, Math.PI * 0.4),
      MAT.swatArmor
    );
    viewportFrame.rotation.y = Math.PI / 2;
    viewportFrame.position.set(-0.2, 1.25, 0);

    const footL = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.5, 6, 10), MAT.gunDark);
    footL.rotation.z = Math.PI / 2;
    footL.position.set(0.15, 0.06, -0.42);
    const footR = footL.clone();
    footR.position.z = 0.42;

    shieldGroup.add(topTrim, botTrim, viewportFrame, footL, footR);
    root.add(shieldGroup);
  } else if (type === 'bomb_squad') {
    // Rounded tracked treads
    [-0.36, 0.36].forEach((tz) => {
      const tread = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.9, 8, 12), MAT.rubber);
      tread.rotation.z = Math.PI / 2;
      tread.position.set(0, 0.15, tz);
      root.add(tread);
    });

    for (let w = -1; w <= 1; w++) {
      const wheelL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.29, 14), MAT.gunMetal);
      wheelL.rotation.x = Math.PI / 2;
      wheelL.position.set(w * 0.36, 0.16, -0.36);
      const wheelR = wheelL.clone();
      wheelR.position.z = 0.36;
      root.add(wheelL, wheelR);
    }

    const hull = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.48, 10, 14), MAT.yellowBot);
    hull.rotation.z = Math.PI / 2;
    hull.scale.set(0.85, 1, 1.25);
    hull.position.set(-0.04, 0.44, 0);

    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.095, 0.16, 14),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
    );
    beacon.position.set(-0.28, 0.72, 0);
    refs.beacon = beacon;

    const clawArm = new THREE.Group();
    clawArm.position.set(0.24, 0.56, 0);
    const boom1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.32, 8, 10), MAT.yellowBot);
    boom1.position.set(0.08, 0.14, 0);
    boom1.rotation.z = -0.38;
    const elbow = new THREE.Group();
    elbow.position.set(0.2, 0.25, 0);
    const boom2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.29, 8, 10), MAT.yellowBot);
    boom2.position.set(0.1, 0.15, 0);
    boom2.rotation.z = 0.58;
    const wrist = new THREE.Group();
    wrist.position.set(0.22, 0.3, 0);
    const boom3 = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 8, 10), MAT.yellowBot);
    boom3.position.set(0.075, 0.105, 0);
    boom3.rotation.z = 0.85;
    const jawTop = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.15, 6, 8), MAT.gunMetal);
    jawTop.rotation.z = Math.PI / 2 + 0.25;
    jawTop.position.set(0.17, 0.12, 0);
    const jawBot = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.15, 6, 8), MAT.gunMetal);
    jawBot.rotation.z = Math.PI / 2 - 0.25;
    jawBot.position.set(0.17, 0.03, 0);

    wrist.add(boom3, jawTop, jawBot);
    elbow.add(boom2, wrist);
    clawArm.add(boom1, elbow);
    refs.clawArm = clawArm;
    refs.clawElbow = elbow;
    refs.clawWrist = wrist;

    root.add(hull, beacon, clawArm);
  } else if (type === 'laser_cannon') {
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.52, 0.58, 16), MAT.gunDark);
    pedestal.position.set(0, 0.29, 0);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 10, 20), MAT.cyanGlow);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 0.62, 0);

    const turret = new THREE.Group();
    turret.position.set(0, 0.94, 0);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.45, 10, 16), MAT.consoleWhite);
    body.rotation.z = Math.PI / 2;

    [-0.32, 0.32].forEach((pz) => {
      const pod = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.42, 8, 12), MAT.navyUniform);
      pod.rotation.z = Math.PI / 2;
      pod.position.set(-0.04, 0, pz);
      turret.add(pod);
    });

    const emitterBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.72, 16), MAT.gunMetal);
    emitterBarrel.rotation.z = Math.PI / 2;
    emitterBarrel.position.set(0.62, 0, 0);

    const plasmaTip = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 14), MAT.cyanGlow);
    plasmaTip.position.set(0.98, 0, 0);

    turret.add(body, emitterBarrel, plasmaTip);
    refs.weaponGroup = turret;
    root.add(pedestal, collar, turret);
  } else {
    // Sculpted 3D Police Officers
    const isSwat = type === 'heavy_gunner' || type === 'grenade_launcher' || type === 'swat_sniper';
    const { group: bodyGroup, refs: humanRefs } = createHumanBase(
      isSwat ? MAT.swatArmor : MAT.navyUniform,
      isSwat ? MAT.swatArmor : MAT.darkNavy,
      MAT.vest,
      MAT.skin,
      isSwat,
      false
    );
    refs = humanRefs;

    const wg = refs.weaponGroup!;
    if (type === 'basic_pistol') {
      const slide = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.24, 6, 10), MAT.gunDark);
      slide.rotation.z = Math.PI / 2;
      slide.position.set(0.16, 0.04, 0);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.12, 8), MAT.crowbarSteel);
      barrel.rotation.z = Math.PI / 2;
      barrel.position.set(0.32, 0.045, 0);
      const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.1, 6, 8), MAT.boots);
      grip.rotation.z = 0.25;
      grip.position.set(0.05, -0.04, 0);
      wg.add(slide, barrel, grip);
    } else if (type === 'shotgun_officer') {
      const stock = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.2, 6, 8), MAT.woodStock);
      stock.rotation.z = Math.PI / 2;
      stock.position.set(-0.02, 0, 0);
      const receiver = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.22, 6, 10), MAT.gunDark);
      receiver.rotation.z = Math.PI / 2;
      receiver.position.set(0.16, 0.03, 0);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.56, 10), MAT.gunMetal);
      barrel.rotation.z = Math.PI / 2;
      barrel.position.set(0.42, 0.05, 0);
      const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 10), MAT.boots);
      pump.rotation.z = Math.PI / 2;
      pump.position.set(0.38, -0.005, 0);
      wg.add(stock, receiver, barrel, pump);
    } else if (type === 'patrol_officer') {
      const stock = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.18, 6, 8), MAT.gunDark);
      stock.rotation.z = Math.PI / 2;
      stock.position.set(-0.04, 0.02, 0);
      const receiver = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.34, 6, 10), MAT.gunDark);
      receiver.rotation.z = Math.PI / 2;
      receiver.position.set(0.18, 0.03, 0);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 0.44, 10), MAT.gunMetal);
      barrel.rotation.z = Math.PI / 2;
      barrel.position.set(0.55, 0.045, 0);
      const mag = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.16, 6, 8), MAT.gunMetal);
      mag.position.set(0.22, -0.09, 0);
      mag.rotation.z = 0.22;
      const optic = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.12, 8), MAT.gunMetal);
      optic.rotation.z = Math.PI / 2;
      optic.position.set(0.18, 0.1, 0);
      wg.add(stock, receiver, barrel, mag, optic);
    } else if (type === 'heavy_gunner') {
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.22, 14), MAT.gunDark);
      drum.rotation.x = Math.PI / 2;
      drum.position.set(0.14, -0.06, 0);
      const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.1, 0.34, 12), MAT.gunMetal);
      shroud.rotation.z = Math.PI / 2;
      shroud.position.set(0.26, 0.04, 0);
      const rotaryBarrelGroup = new THREE.Group();
      rotaryBarrelGroup.position.set(0, 0.04, 0);
      for (let b = 0; b < 3; b++) {
        const angle = (b / 3) * Math.PI * 2;
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.56, 8), MAT.crowbarSteel);
        barrel.rotation.z = Math.PI / 2;
        barrel.position.set(0.58, Math.cos(angle) * 0.055, Math.sin(angle) * 0.055);
        rotaryBarrelGroup.add(barrel);
      }
      const barrelClamp = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.015, 6, 12), MAT.gunDark);
      barrelClamp.rotation.y = Math.PI / 2;
      barrelClamp.position.set(0.75, 0.04, 0);
      wg.add(drum, shroud, barrelClamp, rotaryBarrelGroup);
      refs.rotaryBarrelGroup = rotaryBarrelGroup;
    } else if (type === 'grenade_launcher') {
      const stock = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.18, 6, 8), MAT.gunDark);
      stock.rotation.z = Math.PI / 2;
      stock.position.set(-0.02, 0.02, 0);
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.2, 14), MAT.gunDark);
      drum.rotation.z = Math.PI / 2;
      drum.position.set(0.2, 0.02, 0);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.42, 14), MAT.gunMetal);
      tube.rotation.z = Math.PI / 2;
      tube.position.set(0.45, 0.04, 0);
      wg.add(stock, drum, tube);
    } else if (type === 'swat_sniper') {
      const stock = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.34, 6, 8), MAT.woodStock);
      stock.rotation.z = Math.PI / 2;
      stock.position.set(0.1, 0.02, 0);
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.8, 10), MAT.gunMetal);
      barrel.rotation.z = Math.PI / 2;
      barrel.position.set(0.62, 0.05, 0);
      const suppressor = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.22, 10), MAT.gunDark);
      suppressor.rotation.z = Math.PI / 2;
      suppressor.position.set(0.96, 0.05, 0);
      const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.3, 12), MAT.gunDark);
      scope.rotation.z = Math.PI / 2;
      scope.position.set(0.22, 0.125, 0);

      const sight = new THREE.Mesh(
        new THREE.CylinderGeometry(0.01, 0.01, 6.0, 6),
        new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.42 })
      );
      sight.rotation.z = Math.PI / 2;
      sight.position.set(3.9, 0.05, 0);
      refs.laserBeam = sight;
      wg.add(stock, barrel, suppressor, scope, sight);
    }

    root.add(bodyGroup);
  }

  const healthBar = createHealthBar(hp, maxHp);
  if (healthBar) root.add(healthBar);

  enableShadows(root);
  return { group: root, refs };
}

export function createThiefUnitMesh(
  type: ThiefUnitType,
  hp: number,
  maxHp: number,
  hasC4?: boolean,
  shieldHp = 0
): { group: THREE.Group; refs: CharacterAnimationRefs } {
  return createIllustratedUnitSprite(type, 'thief', hp, maxHp, type === 'riot_breacher' ? 0.7 : 0.48);

  const root = new THREE.Group();
  root.add(createContactShadow(type === 'riot_breacher' ? 0.7 : 0.56));

  const isStriped = type === 'shiv_runner';
  const isArmored = type === 'riot_breacher';
  const torsoMat =
    type === 'smg_raider'
      ? MAT.thiefBrown
      : isArmored
      ? MAT.swatArmor
      : MAT.thiefHoodie;

  const { group: bodyGroup, refs } = createHumanBase(
    torsoMat,
    MAT.thiefPants,
    isArmored || type === 'assault_thief' ? MAT.vest : null,
    MAT.balaclava,
    isArmored,
    true,
    isStriped
  );

  // Face LEFT (-X) toward the Bank Vault
  bodyGroup.rotation.y = Math.PI;

  const wg = refs.weaponGroup!;
  if (type === 'shiv_runner') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.54, 10), MAT.crowbarSteel);
    shaft.rotation.z = -0.5;
    shaft.position.set(0.15, 0.16, 0);
    const hook = new THREE.Mesh(
      new THREE.TorusGeometry(0.09, 0.028, 8, 12, Math.PI * 1.15),
      MAT.c4Red
    );
    hook.position.set(0.26, 0.36, 0);
    hook.rotation.z = -0.35;
    wg.add(shaft, hook);
  } else if (type === 'smg_raider') {
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.24, 6, 10), MAT.gunMetal);
    body.rotation.z = Math.PI / 2;
    body.position.set(0.16, 0.03, 0);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 8), MAT.crowbarSteel);
    barrel.rotation.z = Math.PI / 2;
    barrel.position.set(0.36, 0.035, 0);
    const mag = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.16, 6, 8), MAT.gunDark);
    mag.position.set(0.14, -0.09, 0);
    wg.add(body, barrel, mag);
  } else if (type === 'assault_thief') {
    const stock = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.16, 6, 8), MAT.woodStock);
    stock.rotation.z = Math.PI / 2;
    stock.position.set(-0.02, 0.02, 0);
    const rifle = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.38, 6, 10), MAT.gunDark);
    rifle.rotation.z = Math.PI / 2;
    rifle.position.set(0.24, 0.03, 0);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.38, 10), MAT.gunMetal);
    barrel.rotation.z = Math.PI / 2;
    barrel.position.set(0.62, 0.045, 0);
    const mag = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.16, 6, 8), MAT.gunMetal);
    mag.position.set(0.28, -0.09, 0);
    mag.rotation.z = 0.22;
    wg.add(stock, rifle, barrel, mag);
  } else if (type === 'riot_breacher') {
    const shield = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.58, 1.38, 18, 1, false, -Math.PI * 0.35, Math.PI * 0.7),
      MAT.swatArmor
    );
    shield.rotation.y = Math.PI / 2;
    shield.position.set(-0.22, -0.15, 0);
    const slit = new THREE.Mesh(
      new THREE.CylinderGeometry(0.59, 0.59, 0.14, 14, 1, false, -Math.PI * 0.2, Math.PI * 0.4),
      MAT.visor
    );
    slit.position.set(0, 0.43, 0);
    shield.add(slit);
    refs.shieldMesh = shield;
    const shieldRatio = Math.max(0, Math.min(1, shieldHp / 180));
    shield.visible = shieldRatio > 0;
    shield.scale.y = 0.65 + shieldRatio * 0.35;
    wg.add(shield);
  } else if (type === 'demolition_saboteur' || hasC4) {
    // Sculpted cylindrical red C4 / dynamite stick bundle
    [-0.08, 0, 0.08].forEach((sz) => {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.34, 10), MAT.c4Red);
      stick.rotation.x = Math.PI / 2;
      stick.position.set(0.18, 0, sz);
      wg.add(stick);
    });
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 8, 16), MAT.boots);
    strap.position.set(0.18, 0, 0);
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    led.position.set(0.22, 0.12, 0);
    refs.c4Light = led;
    wg.add(strap, led);
  } else if (type === 'gadget_carrier') {
    const pack = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.24, 8, 12), MAT.yellowBot);
    pack.position.set(-0.56, 0.04, 0);
    const emitter = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), MAT.cyanGlow);
    emitter.position.set(-0.56, 0.28, 0);
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.42, 8), MAT.crowbarSteel);
    antenna.position.set(-0.56, 0.44, 0);
    wg.add(pack, emitter, antenna);
  }

  root.add(bodyGroup);
  const healthBar = createHealthBar(hp, maxHp);
  if (healthBar) root.add(healthBar);

  enableShadows(root);
  return { group: root, refs };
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
