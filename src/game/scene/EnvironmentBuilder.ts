import * as THREE from 'three';
import { ENVIRONMENT_X_SCALE, ENVIRONMENT_Z_SCALE, GRID_SPACING_X, GRID_SPACING_Z } from '../constants';
import { ProceduralTextures } from '../textures/ProceduralTextures';
import { createDispatchConsoleMesh, CharacterAnimationRefs } from './CharacterBuilder';

export interface EnvironmentBuildResult {
  group: THREE.Group;
  interactiveTiles: THREE.Mesh[];
  redSirenMat: THREE.MeshStandardMaterial;
  blueSirenMat: THREE.MeshStandardMaterial;
  redSirenLight: THREE.PointLight;
  blueSirenLight: THREE.PointLight;
  vanRedLight: THREE.PointLight;
  vanBlueLight: THREE.PointLight;
  consoleRefs: CharacterAnimationRefs[];
}

/** Neon bank sign baked to a texture; basic material keeps it self-lit at night. */
function createNeonSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const panel = new Path2D();
  panel.roundRect(10, 10, 1004, 140, 22);
  ctx.fillStyle = 'rgba(5,9,18,0.92)';
  ctx.fill(panel);
  ctx.save();
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 26;
  ctx.strokeStyle = '#f5c24b';
  ctx.lineWidth = 7;
  ctx.stroke(panel);
  ctx.restore();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 60px "Segoe UI", Arial, sans-serif';
  ctx.shadowColor = '#fbbf24';
  ctx.shadowBlur = 30;
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('FIRST MERIDIAN BANK', 512, 74);
  ctx.shadowBlur = 0;
  ctx.font = '700 22px "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = '#7dd3fc';
  ctx.fillText('VAULT SECURITY   ·   24 HOURS', 512, 128);
  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

function addContactShadow(  parent: THREE.Object3D,
  x: number,
  z: number,
  radiusX: number,
  radiusZ = radiusX,
  y = 0.045,
  material?: THREE.MeshBasicMaterial
) {
  const shadowMat = material ?? new THREE.MeshBasicMaterial({
    color: 0x080b10,
    transparent: true,
    opacity: 0.32,
    depthWrite: false,
  });
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 32), shadowMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(x, y, z);
  shadow.scale.set(radiusX, radiusZ, 1);
  shadow.userData.contactShadow = true;
  parent.add(shadow);
}

export function buildPrecinctEnvironment(
  textures: ProceduralTextures,
  enableShadows: boolean
): EnvironmentBuildResult {
  const group = new THREE.Group();
  const interactiveTiles: THREE.Mesh[] = [];
  const consoleRefs: CharacterAnimationRefs[] = [];

  const contactShadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadowMap,
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
  });
  const baseShadowMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadowMap,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
  });

  // 1. NIGHT ASPHALT STREET, GUTTERS, STORM DRAINS & ROAD PAINT
  const streetGeo = new THREE.PlaneGeometry(36, 26);
  const streetMat = new THREE.MeshStandardMaterial({
    map: textures.asphaltMap,
    roughnessMap: textures.asphaltRoughness,
    bumpMap: textures.asphaltBump,
    bumpScale: 0.04,
    roughness: 0.42,
    metalness: 0.5,
    color: 0x3a4556,
    envMapIntensity: 0.75,
  });
  const street = new THREE.Mesh(streetGeo, streetMat);
  street.rotation.x = -Math.PI / 2;
  street.position.set(0.5, 0, -1.0);
  street.receiveShadow = true;
  group.add(street);

  // Dark water-stain bands running along the curb lines.
  const gutterMat = new THREE.MeshBasicMaterial({
    color: 0x05070a,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });
  [-6.05, 6.05].forEach((gz) => {
    const gutter = new THREE.Mesh(new THREE.PlaneGeometry(34.5, 1.1), gutterMat);
    gutter.rotation.x = -Math.PI / 2;
    gutter.position.set(0.5, 0.006, gz);
    group.add(gutter);
  });

  const drainFrameMat = new THREE.MeshStandardMaterial({ color: 0x39414b, roughness: 0.55, metalness: 0.65 });
  const drainDarkMat = new THREE.MeshStandardMaterial({ color: 0x0a0e13, roughness: 0.5, metalness: 0.35 });
  const createDrain = (dx: number, dz: number, rotY = 0) => {
    const drain = new THREE.Group();
    const recess = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.6), drainDarkMat);
    recess.rotation.x = -Math.PI / 2;
    recess.position.y = 0.009;
    drain.add(recess);
    [-0.33, 0.33].forEach((fz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.03, 0.06), drainFrameMat);
      rail.position.set(0, 0.018, fz);
      drain.add(rail);
    });
    [-0.58, 0.58].forEach((fx) => {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.7), drainFrameMat);
      cap.position.set(fx, 0.018, 0);
      drain.add(cap);
    });
    for (let s = -3; s <= 3; s++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.024, 0.5), drainFrameMat);
      slat.position.set(s * 0.145, 0.02, 0);
      drain.add(slat);
    }
    drain.position.set(dx, 0, dz);
    drain.rotation.y = rotY;
    group.add(drain);
  };
  createDrain(-4.6, 7.15);
  createDrain(4.6, 7.15);
  createDrain(0, -7.15, Math.PI / 2);

  const paintMat = new THREE.MeshStandardMaterial({
    color: 0xe9f0f8,
    emissive: 0x8fa8cc,
    emissiveIntensity: 0.22,
    roughness: 0.38,
    metalness: 0.16,
    transparent: true,
    opacity: 0.72,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });

  // Worn crosswalk in the foreground street margin.
  for (let i = 0; i < 7; i++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.006, 0.42), paintMat);
    stripe.position.set((i - 3) * 1.35, 0.014, 7.75);
    stripe.receiveShadow = true;
    group.add(stripe);
  }

  // Faded stop bar marking the spawn-side road entry.
  const stopBar = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 11.2), paintMat);
  stopBar.rotation.x = -Math.PI / 2;
  stopBar.position.set(9.7, 0.013, 0);
  group.add(stopBar);

  // Crisp dashed lane dividers between the five grid lanes.
  const laneDashGeo = new THREE.BoxGeometry(0.9, 0.008, 0.1);
  const laneDividerZ = [-3.8, -1.27, 1.27, 3.8];
  laneDividerZ.forEach((z) => {
    for (let x = -9.4; x <= 9.4; x += 2.1) {
      const dash = new THREE.Mesh(laneDashGeo, paintMat);
      dash.position.set(x, 0.012, z);
      dash.receiveShadow = true;
      group.add(dash);
    }
  });

  // 2. SIDEWALKS, CENTER ALLEY & MANHOLE
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: textures.sidewalkMap,
    bumpMap: textures.sidewalkBump,
    bumpScale: 0.035,
    roughness: 0.82,
    metalness: 0.04,
  });

  const sideLeft = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.26, 6.2), sidewalkMat);
  sideLeft.position.set(-9.0, 0.13, -8.7);
  sideLeft.receiveShadow = true;
  const sideRight = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.26, 6.2), sidewalkMat);
  sideRight.position.set(9.0, 0.13, -8.7);
  sideRight.receiveShadow = true;
  group.add(sideLeft, sideRight);

  // Light concrete curb caps with a slight overhang so the slab edge reads beveled.
  const curbCapMat = new THREE.MeshStandardMaterial({ color: 0xb4bac2, roughness: 0.8, metalness: 0.03 });
  [-9.0, 9.0].forEach((cx) => {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.06, 0.34), curbCapMat);
    cap.position.set(cx, 0.285, -5.62);
    cap.receiveShadow = true;
    group.add(cap);
  });

  const alleyRoad = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 10.5), streetMat);
  alleyRoad.rotation.x = -Math.PI / 2;
  alleyRoad.position.set(0, 0.015, -10.95);
  alleyRoad.receiveShadow = true;
  group.add(alleyRoad);

  const ironMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.8 });
  const manhole = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.05, 20), ironMat);
  manhole.position.set(0.25, 0.03, -7.4);
  group.add(manhole);

  // 3. YELLOW PAINTED CONCRETE CURB BORDER & 5x9 LANE TILES
  const yellowCurbMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.52,
    metalness: 0.12,
  });
  const curbTop = new THREE.Mesh(new THREE.BoxGeometry(20.4, 0.14, 0.22), yellowCurbMat);
  curbTop.position.set(0, 0.07, -9.68 / ENVIRONMENT_Z_SCALE);
  curbTop.receiveShadow = true;
  const curbBot = curbTop.clone();
  curbBot.position.set(0, 0.07, 9.68 / ENVIRONMENT_Z_SCALE);
  const curbLeft = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 19.58 / ENVIRONMENT_Z_SCALE), yellowCurbMat);
  curbLeft.position.set(-10.05, 0.07, 0);
  const curbRight = curbLeft.clone();
  curbRight.position.x = 10.05;
  curbLeft.receiveShadow = true;
  curbRight.receiveShadow = true;
  group.add(curbTop, curbBot, curbLeft, curbRight);

  // Alternating navy-slate / obsidian lane tiles; the hairline border is baked
  // into the tile texture so the grid stays crisp without thick rail geometry.
  const tileBaseGeo = new THREE.BoxGeometry(2.04, 0.05, 3.69 / ENVIRONMENT_Z_SCALE);
  const tileMats = [0xa8bbd9, 0x6c7687].map((tint) => new THREE.MeshStandardMaterial({
    map: textures.tileMap,
    color: tint,
    roughnessMap: textures.tileRoughness,
    bumpMap: textures.tileBump,
    bumpScale: 0.02,
    roughness: 0.5,
    metalness: 0.24,
    emissive: 0x16233c,
    emissiveIntensity: 0.55,
  }));

  for (let r = 0; r < 5; r++) {
    const rowZ = (r - 2) * GRID_SPACING_Z / ENVIRONMENT_Z_SCALE;
    for (let c = 0; c < 9; c++) {
      const colX = (c - 4) * GRID_SPACING_X / ENVIRONMENT_X_SCALE;
      const tile = new THREE.Mesh(tileBaseGeo, tileMats[(r + c) % 2]);
      tile.position.set(colX, 0.025, rowZ);
      tile.receiveShadow = true;
      tile.userData = { row: r, col: c };
      group.add(tile);
      interactiveTiles.push(tile);
    }
  }

  // 4. LEFT EDGE: CLASSICAL LIMESTONE BANK BUILDING & RECESSED VAULT DOORS
  const bankGroup = new THREE.Group();
  bankGroup.position.x = -1.6 / ENVIRONMENT_X_SCALE;
  const limestoneMat = new THREE.MeshStandardMaterial({
    map: textures.limestoneMap,
    roughnessMap: textures.limestoneRoughness,
    bumpMap: textures.limestoneBump,
    bumpScale: 0.06,
    roughness: 0.74,
    metalness: 0.07,
    color: 0xc3cddc,
  });
  const trimStoneMat = new THREE.MeshStandardMaterial({
    color: 0xb6bec8,
    roughness: 0.6,
    metalness: 0.12,
  });
  const baseCourseMat = new THREE.MeshStandardMaterial({
    color: 0x8b939c,
    roughness: 0.72,
    metalness: 0.08,
  });
  const vaultDoorMat = new THREE.MeshStandardMaterial({
    map: textures.vaultDoorMap,
    roughnessMap: textures.vaultDoorRoughness,
    bumpMap: textures.vaultDoorBump,
    bumpScale: 0.045,
    metalness: 0.86,
    roughness: 0.26,
  });
  const steelRimMat = new THREE.MeshStandardMaterial({ color: 0xaab4bf, roughness: 0.3, metalness: 0.9 });

  // Main bank wall
  const bankWall = new THREE.Mesh(new THREE.BoxGeometry(2.8, 7.6, 13.8), limestoneMat);
  bankWall.position.set(-11.7, 3.8, -0.4);
  bankWall.castShadow = true;
  bankWall.receiveShadow = true;
  bankGroup.add(bankWall);

  // Dark stone base course grounds the facade against the street.
  const baseCourse = new THREE.Mesh(new THREE.BoxGeometry(3.04, 0.55, 13.9), baseCourseMat);
  baseCourse.position.set(-11.66, 0.275, -0.4);
  baseCourse.receiveShadow = true;
  bankGroup.add(baseCourse);

  // Soft ambient grounding shadow at the foot of the bank.
  const bankBaseShadow = new THREE.Mesh(new THREE.CircleGeometry(1, 48), baseShadowMat);
  bankBaseShadow.rotation.x = -Math.PI / 2;
  bankBaseShadow.position.set(-11.4, 0.012, -0.4);
  bankBaseShadow.scale.set(0.8, 7.05, 1);
  bankBaseShadow.userData.contactShadow = true;
  group.add(bankBaseShadow);

  // Rooftop cornice + classical pediment ledge + barbed-wire security rail
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.58, 14.2), trimStoneMat);
  cornice.position.set(-11.4, 7.65, -0.4);
  cornice.castShadow = true;
  bankGroup.add(cornice);

  const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, 13.8), limestoneMat);
  parapet.position.set(-10.15, 8.2, -0.4);
  bankGroup.add(parapet);

  // Barbed-wire security rail along top of bank roof
  for (let bz = -6.8; bz <= 6.2; bz += 1.3) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.65, 6), ironMat);
    post.position.set(-10.1, 8.75, bz);
    post.rotation.z = -0.25;
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.018, 6, 14), ironMat);
    coil.position.set(-10.02, 8.95, bz + 0.5);
    coil.rotation.y = Math.PI / 2;
    bankGroup.add(post, coil);
  }

  // Multi-tiered classical pilasters/columns with plinths and capitals
  [-5.3, -1.75, 1.75, 5.3].forEach((pz) => {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.72, 1.18), trimStoneMat);
    plinth.position.set(-10.2, 0.36, pz);
    plinth.castShadow = true;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 5.8, 18), trimStoneMat);
    shaft.position.set(-10.2, 3.6, pz);
    shaft.castShadow = true;
    const neckRing = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.44, 0.18, 18), trimStoneMat);
    neckRing.position.set(-10.2, 6.55, pz);
    const capital = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.45, 1.18), trimStoneMat);
    capital.position.set(-10.2, 6.85, pz);
    bankGroup.add(plinth, shaft, neckRing, capital);
  });

  // 3 Recessed Arched Vault Bays + Brushed Steel Vault Doors + 3D Handwheels + Laser Tripwires
  const laserMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const securityLensMat = new THREE.MeshStandardMaterial({
    color: 0xe8f3ff,
    emissive: 0xa7d3ff,
    emissiveIntensity: 1.7,
    roughness: 0.3,
  });

  [-3.5, 0.0, 3.5].forEach((vz) => {
    // Recessed dark steel frame & arch lintel
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.4, 2.85), ironMat);
    frame.position.set(-10.25, 1.7, vz);
    const archCap = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.42, 0.5, 20, 1, false, 0, Math.PI), trimStoneMat);
    archCap.rotation.z = Math.PI / 2;
    archCap.position.set(-10.18, 3.35, vz);

    // Brushed stainless-steel vault door disc
    const door = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.26, 0.36, 32), vaultDoorMat);
    door.rotation.z = Math.PI / 2;
    door.position.set(-9.98, 1.7, vz);
    door.castShadow = true;

    // Steel rim ring + 10 recessed locking bolts around the door edge
    const doorRim = new THREE.Mesh(new THREE.TorusGeometry(1.33, 0.06, 12, 40), steelRimMat);
    doorRim.rotation.y = Math.PI / 2;
    doorRim.position.set(-9.8, 1.7, vz);
    bankGroup.add(doorRim, door);
    for (let b = 0; b < 10; b++) {
      const angle = (b / 10) * Math.PI * 2;
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.1, 8), steelRimMat);
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(-9.79, 1.7 + Math.cos(angle) * 1.14, vz + Math.sin(angle) * 1.14);
      bankGroup.add(bolt);
    }

    // Hinge blocks
    const hingeTop = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.32, 0.32), ironMat);
    hingeTop.position.set(-9.82, 2.3, vz - 1.15);
    const hingeBot = hingeTop.clone();
    hingeBot.position.y = 1.1;

    // 3D Multi-Spoke Handwheel
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.34, 16), ironMat);
    hub.rotation.z = Math.PI / 2;
    hub.position.set(-9.78, 1.7, vz);
    const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.05, 10, 24), ironMat);
    wheelRim.rotation.y = Math.PI / 2;
    wheelRim.position.set(-9.68, 1.7, vz);

    bankGroup.add(frame, archCap, hingeTop, hingeBot, hub, wheelRim);

    for (let s = 0; s < 3; s++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.04, 8), ironMat);
      spoke.position.set(-9.68, 1.7, vz);
      spoke.rotation.x = (s * Math.PI) / 3;
      bankGroup.add(spoke);
    }

    // Security floodlight above each vault bay
    const fixtureArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.06, 0.06), ironMat);
    fixtureArm.position.set(-10.18, 4.42, vz);
    const fixtureHousing = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.16, 0.36), ironMat);
    fixtureHousing.position.set(-10.12, 4.34, vz);
    const fixtureLens = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.28), securityLensMat);
    fixtureLens.position.set(-9.95, 4.32, vz);
    bankGroup.add(fixtureArm, fixtureHousing, fixtureLens);

    // Wall emitters + glowing red laser tripwires
    for (let l = 0; l < 3; l++) {
      const ly = 0.72 + l * 0.65;
      const emitterL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.12), ironMat);
      emitterL.position.set(-9.62, ly, vz - 1.25);
      const emitterR = emitterL.clone();
      emitterR.position.z = vz + 1.25;
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 2.5, 8), laserMat);
      beam.rotation.x = Math.PI / 2;
      beam.position.set(-9.62, ly, vz);
      bankGroup.add(emitterL, emitterR, beam);
    }
  });

  const securityLight = new THREE.PointLight(0xcfe3ff, 1.5, 11, 2);
  securityLight.position.set(-9.6, 4.1, 0);
  bankGroup.add(securityLight);

  // Rounded emergency lightbars with glass domes on the vault security pylons.
  const redSirenMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xff2d2d,
    emissiveIntensity: 1.8,
    roughness: 0.16,
    metalness: 0.18,
  });
  const blueSirenMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x2f6bff,
    emissiveIntensity: 0.3,
    roughness: 0.16,
    metalness: 0.18,
  });

  [-4.3, -1.75, 1.75, 4.3].forEach((sz, idx) => {
    const isRed = idx % 2 === 0;
    const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.85), ironMat);
    basePlate.position.set(-9.85, 5.15, sz);
    const dome = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.16, 0.42, 8, 14),
      isRed ? redSirenMat : blueSirenMat
    );
    dome.rotation.x = Math.PI / 2;
    dome.position.set(-9.85, 5.3, sz);
    // Twin glowing bar segments read as a police lightbar even from the far camera.
    const barRed = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.34), redSirenMat);
    barRed.position.set(-9.85, 5.22, sz - 0.19);
    const barBlue = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.13, 0.34), blueSirenMat);
    barBlue.position.set(-9.85, 5.22, sz + 0.19);
    bankGroup.add(basePlate, dome, barRed, barBlue);
  });

  const redSirenLight = new THREE.PointLight(0xff3b3b, enableShadows ? 5.4 : 3.6, 13);
  redSirenLight.position.set(-9.1, 5.2, -3.0);
  const blueSirenLight = new THREE.PointLight(0x3b82f6, enableShadows ? 5.4 : 3.6, 13);
  blueSirenLight.position.set(-9.1, 5.2, 3.0);
  bankGroup.add(redSirenLight, blueSirenLight);

  // Neon-bank blade signs keep the night skyline legible.
  const neonSignMat = new THREE.MeshBasicMaterial({
    map: createNeonSignTexture(),
    transparent: true,
    toneMapped: false,
    depthWrite: false,
  });
  const vaultSign = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 0.52), neonSignMat);
  vaultSign.rotation.y = Math.PI / 2;
  vaultSign.position.set(-9.56, 5.78, 0);
  bankGroup.add(vaultSign);

  // Keep consoles separate so an optional vault model replaces only the facade.
  const consoleApron = new THREE.Group();
  consoleApron.position.x = bankGroup.position.x;

  // 3 Animated Dispatch Consoles at Vault Apron
  [-4.2, 0, 4.2].forEach((cz) => {
    const { group: consoleGroup, refs } = createDispatchConsoleMesh();
    consoleGroup.position.set(-9.4, 0.05, cz);
    consoleGroup.scale.setScalar(0.84);
    addContactShadow(consoleGroup, 0, 0, 0.88, 0.62, 0.045, contactShadowMat);
    consoleApron.add(consoleGroup);
    consoleRefs.push(refs);
  });

  group.add(bankGroup, consoleApron);

  // 5. BACKGROUND CITY STOREFRONTS, DOORS, WINDOWS, HYDRANT, MAILBOX, CRATES & STREETLAMP
  const cityGroup = new THREE.Group();
  const storefrontGroup = new THREE.Group();
  const glassWinMat = new THREE.MeshStandardMaterial({
    map: textures.windowMap,
    emissiveMap: textures.windowEmissive,
    emissive: 0xffb45a,
    emissiveIntensity: 1.45,
    roughness: 0.2,
    metalness: 0.3,
  });
  const windowFrameMat = new THREE.MeshStandardMaterial({ color: 0x2e2a24, roughness: 0.55, metalness: 0.35 });

  const addFramedWindow = (x: number, y: number, zFace: number, w: number, h: number) => {
    const win = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.BoxGeometry(w - 0.16, h - 0.16, 0.05), glassWinMat);
    glass.position.set(0, 0, -0.045);
    const frameV = new THREE.Mesh(new THREE.BoxGeometry(0.09, h, 0.17), windowFrameMat);
    frameV.position.set(-w / 2 + 0.045, 0, 0.02);
    const frameV2 = frameV.clone();
    frameV2.position.x = w / 2 - 0.045;
    const frameH = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, 0.17), windowFrameMat);
    frameH.position.set(0, h / 2 - 0.045, 0.02);
    const frameH2 = frameH.clone();
    frameH2.position.y = -h / 2 + 0.045;
    win.add(glass, frameV, frameV2, frameH, frameH2);
    win.position.set(x, y, zFace);
    storefrontGroup.add(win);
  };

  // Left Multi-Story Limestone Precinct Wing
  const annexBuilding = new THREE.Mesh(new THREE.BoxGeometry(12.2, 7.2, 4.6), limestoneMat);
  annexBuilding.position.set(-7.8, 3.6, -11.9);
  annexBuilding.castShadow = true;
  annexBuilding.receiveShadow = true;
  const annexCornice = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.45, 5.0), trimStoneMat);
  annexCornice.position.set(-7.8, 7.25, -11.8);
  storefrontGroup.add(annexBuilding, annexCornice);

  // Secondary neon sign on the annex face, angled toward the camera.
  const annexSign = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.81), neonSignMat);
  annexSign.position.set(-7.8, 6.55, -9.55);
  storefrontGroup.add(annexSign);

  // Warm amber spill from the lit interiors onto the sidewalk.
  const windowSpillL = new THREE.PointLight(0xffa64d, 2.4, 7, 2);
  windowSpillL.position.set(-7.8, 2.1, -8.6);
  const windowSpillR = new THREE.PointLight(0xffa64d, 2.4, 7, 2);
  windowSpillR.position.set(7.1, 2.0, -8.5);
  group.add(windowSpillL, windowSpillR);
  const annexBaseShadow = new THREE.Mesh(new THREE.CircleGeometry(1, 40), baseShadowMat);
  annexBaseShadow.rotation.x = -Math.PI / 2;
  annexBaseShadow.position.set(-7.8, 0.272, -9.22);
  annexBaseShadow.scale.set(6.0, 0.55, 1);
  annexBaseShadow.userData.contactShadow = true;
  group.add(annexBaseShadow);

  // Depth-recessed arched wood double doors + steps + sconces
  const step1 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.16, 0.9), trimStoneMat);
  step1.position.set(-5.8, 0.34, -9.2);
  const doorSurround = new THREE.Mesh(new THREE.BoxGeometry(2.5, 3.1, 0.38), trimStoneMat);
  doorSurround.position.set(-5.8, 1.8, -9.6);
  const woodDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.75, 2.55, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.65 })
  );
  woodDoor.position.set(-5.8, 1.55, -9.55);
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(1.4, 2.1, 0.04), new THREE.MeshStandardMaterial({ color: 0x5b270b, roughness: 0.7 }));
  doorPanel.position.set(-5.8, 1.55, -9.45);
  const brassHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.36, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.25 })
  );
  brassHandle.position.set(-5.8, 1.45, -9.42);
  storefrontGroup.add(step1, doorSurround, woodDoor, doorPanel, brassHandle);

  // Recessed warm windows + sills (annex wing)
  [-10.2, -8.1, -3.5].forEach((wx) => {
    addFramedWindow(wx, 2.0, -9.56, 1.3, 1.8);
    addFramedWindow(wx, 4.7, -9.56, 1.3, 1.7);
    const sill1 = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 0.34), trimStoneMat);
    sill1.position.set(wx, 1.08, -9.48);
    const sill2 = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 0.34), trimStoneMat);
    sill2.position.set(wx, 3.82, -9.48);
    storefrontGroup.add(sill1, sill2);
  });

  // Yellow Fire Hydrant (multi-part) + Blue USPS-style Mailbox
  const hydrantMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38, metalness: 0.35 });
  const hydBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.16, 10), hydrantMat);
  hydBase.position.set(-3.1, 0.34, -6.25);
  const hydBody = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.52, 12), hydrantMat);
  hydBody.position.set(-3.1, 0.65, -6.25);
  const hydCap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), hydrantMat);
  hydCap.position.set(-3.1, 0.92, -6.25);
  const hydNut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 6), hydrantMat);
  hydNut.position.set(-3.1, 1.05, -6.25);
  const hydNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.46, 8), hydrantMat);
  hydNozzle.rotation.z = Math.PI / 2;
  hydNozzle.position.set(-3.1, 0.72, -6.25);
  const hydNozzle2 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.44, 8), hydrantMat);
  hydNozzle2.rotation.x = Math.PI / 2;
  hydNozzle2.position.set(-3.1, 0.72, -6.25);
  const sideCapL = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 8), hydrantMat);
  sideCapL.rotation.z = Math.PI / 2;
  sideCapL.position.set(-3.33, 0.72, -6.25);
  const sideCapR = sideCapL.clone();
  sideCapR.position.x = -2.87;
  const sideCapF = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 8), hydrantMat);
  sideCapF.rotation.x = Math.PI / 2;
  sideCapF.position.set(-3.1, 0.72, -6.02);
  cityGroup.add(hydBase, hydBody, hydCap, hydNut, hydNozzle, hydNozzle2, sideCapL, sideCapR, sideCapF);
  addContactShadow(cityGroup, -3.1, -6.25, 0.42, 0.3, 0.27, contactShadowMat);

  const mailMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.42, metalness: 0.45 });
  const mailBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.78, 0.48), mailMat);
  mailBox.position.set(-2.25, 0.65, -6.3);
  const mailTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.56, 14, 1, false, 0, Math.PI), mailMat);
  mailTop.rotation.z = Math.PI / 2;
  mailTop.position.set(-2.25, 1.04, -6.3);
  const mailSlot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.035, 0.02), new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.6 }));
  mailSlot.position.set(-2.25, 0.88, -6.05);
  const mailHandle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.03), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.25 }));
  mailHandle.position.set(-2.25, 0.58, -6.05);
  cityGroup.add(mailBox, mailTop, mailSlot, mailHandle);
  addContactShadow(cityGroup, -2.25, -6.3, 0.36, 0.27, 0.27, contactShadowMat);

  // Right Multi-Story Red Brick Storefront + Striped Awning + Crates
  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.brickMap,
    bumpMap: textures.brickBump,
    bumpScale: 0.045,
    roughness: 0.87,
  });
  const brickWall = new THREE.Mesh(new THREE.BoxGeometry(12.8, 7.6, 4.6), brickMat);
  brickWall.position.set(8.2, 3.8, -11.9);
  brickWall.castShadow = true;
  brickWall.receiveShadow = true;
  const brickCornice = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.45, 5.0), trimStoneMat);
  brickCornice.position.set(8.2, 7.65, -11.8);
  storefrontGroup.add(brickWall, brickCornice);
  const brickBaseShadow = new THREE.Mesh(new THREE.CircleGeometry(1, 40), baseShadowMat);
  brickBaseShadow.rotation.x = -Math.PI / 2;
  brickBaseShadow.position.set(8.2, 0.272, -9.22);
  brickBaseShadow.scale.set(6.2, 0.55, 1);
  brickBaseShadow.userData.contactShadow = true;
  group.add(brickBaseShadow);

  // Cast-iron downspout on the brick facade
  const downspout = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 6.4, 8), ironMat);
  downspout.position.set(13.95, 3.4, -9.42);
  const downspoutElbow = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.34), ironMat);
  downspoutElbow.position.set(13.95, 0.32, -9.28);
  cityGroup.add(downspout, downspoutElbow);

  // Shopfront green molding + recessed shop window + striped awning
  const shopTrim = new THREE.Mesh(
    new THREE.BoxGeometry(5.9, 2.5, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.55 })
  );
  shopTrim.position.set(6.4, 1.5, -9.52);
  const awningMesh = new THREE.Mesh(
    new THREE.BoxGeometry(6.1, 0.2, 1.45),
    new THREE.MeshStandardMaterial({ map: textures.awningMap, roughness: 0.68 })
  );
  awningMesh.position.set(6.4, 2.75, -8.85);
  awningMesh.rotation.x = 0.36;
  awningMesh.castShadow = true;
  storefrontGroup.add(shopTrim, awningMesh);
  addFramedWindow(7.1, 1.55, -9.34, 2.85, 1.72);

  [4.3, 6.4, 8.6, 10.7].forEach((wx) => {
    addFramedWindow(wx, 4.7, -9.56, 1.3, 1.75);
    const uSill = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 0.34), trimStoneMat);
    uSill.position.set(wx, 3.82, -9.48);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 0.28), trimStoneMat);
    lintel.position.set(wx, 5.66, -9.5);
    storefrontGroup.add(uSill, lintel);
  });

  // Wooden Shipping Crates
  const crateMat = new THREE.MeshStandardMaterial({ map: textures.crateMap, roughness: 0.85 });
  const crate1 = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.9, 0.98), crateMat);
  crate1.position.set(10.6, 0.71, -7.8);
  crate1.castShadow = true;
  const crate2 = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.68, 0.75), crateMat);
  crate2.position.set(11.6, 0.6, -8.1);
  crate2.rotation.y = 0.25;
  crate2.castShadow = true;
  cityGroup.add(crate1, crate2);
  addContactShadow(cityGroup, 10.9, -7.95, 0.8, 0.52, 0.27, contactShadowMat);

  // Cast-iron streetlamps casting warm golden pools along both sidewalks.
  const lampBulbMat = new THREE.MeshBasicMaterial({ color: 0xfff2b8, toneMapped: false });
  const createStreetLamp = (lx: number, lz: number, dir: 1 | -1) => {
    const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 0.34, 12), ironMat);
    lampBase.position.set(lx, 0.43, lz);
    const lampBase2 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.3, 12), ironMat);
    lampBase2.position.set(lx, 0.75, lz);
    const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 4.1, 12), ironMat);
    lampPole.position.set(lx, 2.9, lz);
    const collar1 = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 6, 14), ironMat);
    collar1.rotation.x = Math.PI / 2;
    collar1.position.set(lx, 1.6, lz);
    const collar2 = collar1.clone();
    collar2.position.y = 2.9;
    const lampArm = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 0.08), ironMat);
    lampArm.position.set(lx + 0.35 * dir, 5.05, lz + 0.25);
    lampArm.rotation.y = 0.45 * dir;
    const lampBrace = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.05), ironMat);
    lampBrace.position.set(lx + 0.2 * dir, 4.75, lz + 0.16);
    lampBrace.rotation.y = 0.45 * dir;
    lampBrace.rotation.z = -0.58 * dir;
    const lampHood = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 0.16, 8), ironMat);
    lampHood.position.set(lx + 0.7 * dir, 5.1, lz + 0.45);
    const lampFinial = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.16, 8), ironMat);
    lampFinial.position.set(lx + 0.7 * dir, 5.24, lz + 0.45);
    const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), lampBulbMat);
    lampBulb.position.set(lx + 0.7 * dir, 4.95, lz + 0.45);
    const lampCone = new THREE.Mesh(
      new THREE.ConeGeometry(1.7, 4.8, 18, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.09,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    lampCone.position.set(lx + 0.7 * dir, 2.55, lz + 0.45);
    const lampLight = new THREE.PointLight(0xffd27a, 7.5, 20);
    lampLight.position.set(lx + 0.7 * dir, 4.7, lz + 0.45);
    cityGroup.add(
      lampBase, lampBase2, lampPole, collar1, collar2, lampArm, lampBrace,
      lampHood, lampFinial, lampBulb, lampCone, lampLight
    );
    addContactShadow(cityGroup, lx, lz, 0.34, 0.27, 0.27, contactShadowMat);
  };
  createStreetLamp(8.8, -6.3, 1);
  createStreetLamp(-7.4, -6.3, -1);

  group.add(cityGroup, storefrontGroup);

  // 6. RIGHT EDGE: SUBTLE ENTRY CHEVRONS AND MULTI-PART GETAWAY VAN
  const theftOverlay = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 11.4),
    new THREE.MeshBasicMaterial({
      map: textures.theftZoneMap,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  theftOverlay.rotation.x = -Math.PI / 2;
  theftOverlay.position.set(7.55 / ENVIRONMENT_X_SCALE, 0.04, 0);
  group.add(theftOverlay);

  const vanGroup = new THREE.Group();
  addContactShadow(vanGroup, 0.2, 0, 2.65, 1.35, 0.035, contactShadowMat);
  const vanPaintMat = new THREE.MeshStandardMaterial({
    color: 0x2f3b49,
    roughness: 0.28,
    metalness: 0.72,
    envMapIntensity: 0.95,
  });
  const vanTrimMat = new THREE.MeshStandardMaterial({ color: 0x1b2430, roughness: 0.45, metalness: 0.55 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xc8d2dc, roughness: 0.18, metalness: 0.95 });
  const glassDarkMat = new THREE.MeshStandardMaterial({
    color: 0x0a111c,
    roughness: 0.06,
    metalness: 0.65,
    transparent: true,
    opacity: 0.94,
  });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x16181c, roughness: 0.9, metalness: 0.05 });
  const hubcapMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.24, metalness: 0.88 });

  // Sculpted van cargo hull + sloped cab + roof ribs
  const vanCargo = new THREE.Mesh(new THREE.BoxGeometry(4.1, 2.05, 2.24), vanPaintMat);
  vanCargo.position.set(0.45, 1.38, 0);
  vanCargo.castShadow = true;

  // Sliding side door seam trim
  const doorSeam = new THREE.Mesh(new THREE.BoxGeometry(1.65, 1.65, 2.28), vanTrimMat);
  doorSeam.position.set(-0.2, 1.25, 0);

  const vanCab = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.58, 2.18), vanPaintMat);
  vanCab.position.set(-2.15, 1.15, 0);
  vanCab.castShadow = true;

  const slopedHood = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.86, 2.14), vanPaintMat);
  slopedHood.position.set(-2.95, 0.84, 0);
  slopedHood.rotation.z = 0.18;

  // Recessed windshield & side windows
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.82, 1.92), glassDarkMat);
  windshield.position.set(-2.78, 1.5, 0);
  windshield.rotation.z = 0.32;

  const sideCabWin = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.65, 2.22), glassDarkMat);
  sideCabWin.position.set(-1.95, 1.48, 0);

  // Sliding-door seams, handles and roof ribs
  [-1.121, 1.121].forEach((sz) => {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1.7, 0.012), vanTrimMat);
    seam.position.set(-0.2, 1.25, sz);
    const seamTop = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.02, 0.012), vanTrimMat);
    seamTop.position.set(-0.2, 2.06, sz);
    const seamBot = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.02, 0.012), vanTrimMat);
    seamBot.position.set(-0.2, 0.45, sz);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.03), chromeMat);
    handle.position.set(0.42, 1.18, sz + (sz > 0 ? 0.012 : -0.012));
    vanGroup.add(seam, seamTop, seamBot, handle);
  });
  [0.7, 1.35, 2.0].forEach((rx) => {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 2.18), vanTrimMat);
    rib.position.set(rx, 2.43, 0);
    vanGroup.add(rib);
  });

  // Bumper, chrome-trimmed grille with vertical slats, plate
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 2.28), vanTrimMat);
  frontBumper.position.set(-3.36, 0.45, 0);
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, 2.2), vanTrimMat);
  rearBumper.position.set(2.6, 0.48, 0);
  const grilleBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 1.2), vanTrimMat);
  grilleBack.position.set(-3.37, 0.84, 0);
  const grilleSurround = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 1.3), chromeMat);
  grilleSurround.position.set(-3.4, 0.84, 0);
  for (let i = -2; i <= 2; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.06), vanTrimMat);
    slat.position.set(-3.43, 0.84, i * 0.2);
    vanGroup.add(slat);
  }
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.34), new THREE.MeshStandardMaterial({ color: 0xd7dce2, roughness: 0.5 }));
  plate.position.set(-3.4, 0.62, 0);

  // Headlights, turn signals, tail lights with chrome trim
  const hlMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfff3b0, emissiveIntensity: 2.3 });
  const amberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.8 });
  const headlightGlowMat = new THREE.MeshBasicMaterial({
    color: 0xfff1bf,
    transparent: true,
    opacity: 0.13,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  [-1, 1].forEach((side) => {
    const hlBezel = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.44), chromeMat);
    hlBezel.position.set(-3.39, 0.84, side * 0.8);
    const hlLens = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.34), hlMat);
    hlLens.position.set(-3.42, 0.84, side * 0.8);
    const signal = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 0.16), amberMat);
    signal.position.set(-3.42, 0.6, side * 0.86);
    // Long beam splash thrown down the wet street.
    const beamGlow = new THREE.Mesh(new THREE.ConeGeometry(0.55, 2.9, 14, 1, true), headlightGlowMat);
    beamGlow.rotation.z = Math.PI / 2;
    beamGlow.position.set(-4.9, 0.78, side * 0.8);
    vanGroup.add(hlBezel, hlLens, signal, beamGlow);
  });

  const tlMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xff2d2d, emissiveIntensity: 1.25 });
  [-1, 1].forEach((side) => {
    const tlTrim = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.44, 0.32), chromeMat);
    tlTrim.position.set(2.53, 1.0, side * 0.92);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 0.24), tlMat);
    tl.position.set(2.56, 1.0, side * 0.92);
    vanGroup.add(tlTrim, tl);
  });

  // Side mirrors with tinted glass
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.2), vanTrimMat);
    arm.position.set(-2.72, 1.72, side * 1.18);
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.24, 0.18), vanPaintMat);
    housing.position.set(-2.72, 1.68, side * 1.32);
    const mirrorGlass = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.18, 0.14), glassDarkMat);
    mirrorGlass.position.set(-2.72, 1.68, side * 1.415);
    vanGroup.add(arm, housing, mirrorGlass);
  });

  // Detailed wheels: rubber tire, sidewall ring, alloy rim, five spokes, center cap
  [
    [-2.1, -1.08],
    [-2.1, 1.08],
    [1.35, -1.08],
    [1.35, 1.08],
  ].forEach(([wx, wz]) => {
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.3, 20), rubberMat);
    tire.rotation.x = Math.PI / 2;
    tire.position.set(wx, 0.47, wz);
    tire.castShadow = true;

    const outward = wz >= 0 ? 1 : -1;
    const sideZ = wz + outward * 0.16;
    const sidewall = new THREE.Mesh(new THREE.TorusGeometry(0.345, 0.105, 8, 22), rubberMat);
    sidewall.position.set(wx, 0.47, sideZ);

    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.05, 20), hubcapMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(wx, 0.47, sideZ + outward * 0.025);

    for (let k = 0; k < 5; k++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.06, 0.03), hubcapMat);
      spoke.position.set(wx, 0.47, sideZ + outward * 0.05);
      spoke.rotation.z = (k * Math.PI * 2) / 5;
      vanGroup.add(spoke);
    }
    const centerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.07, 12), chromeMat);
    centerCap.rotation.x = Math.PI / 2;
    centerCap.position.set(wx, 0.47, sideZ + outward * 0.06);

    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(0.54, 0.08, 8, 16, Math.PI),
      vanTrimMat
    );
    arch.position.set(wx, 0.52, wz + outward * 0.06);
    vanGroup.add(tire, sidewall, rim, centerCap, arch);

    const wheelShadow = new THREE.Mesh(new THREE.CircleGeometry(1, 20), contactShadowMat);
    wheelShadow.rotation.x = -Math.PI / 2;
    wheelShadow.position.set(wx, 0.012, wz);
    wheelShadow.scale.set(0.44, 0.24, 1);
    wheelShadow.userData.contactShadow = true;
    vanGroup.add(wheelShadow);
  });

  // Roof emergency lightbar and pulsing red/blue reflections around the van.
  const roofBarBase = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.09, 1.0), vanTrimMat);
  roofBarBase.position.set(1.0, 2.5, 0);
  const roofBarRed = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.36), redSirenMat);
  roofBarRed.position.set(1.0, 2.57, -0.22);
  const roofBarBlue = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.36), blueSirenMat);
  roofBarBlue.position.set(1.0, 2.57, 0.22);
  vanGroup.add(roofBarBase, roofBarRed, roofBarBlue);

  const vanRedLight = new THREE.PointLight(0xff3b3b, 2.6, 9);
  vanRedLight.position.set(1.6, 1.5, -1.35);
  const vanBlueLight = new THREE.PointLight(0x3b82f6, 2.6, 9);
  vanBlueLight.position.set(1.6, 1.5, 1.35);
  vanGroup.add(vanRedLight, vanBlueLight);

  vanGroup.add(
    vanCargo, doorSeam, vanCab, slopedHood, windshield, sideCabWin,
    frontBumper, rearBumper, grilleBack, grilleSurround, plate
  );
  // Park beyond the crates on the sidewalk; wheel bottoms meet the 0.26-unit sidewalk surface.
  vanGroup.position.set(8.6, 0.26, -14.3 / ENVIRONMENT_Z_SCALE);
  vanGroup.rotation.y = 0;
  group.add(vanGroup);

  group.scale.set(ENVIRONMENT_X_SCALE, 1, ENVIRONMENT_Z_SCALE);

  return {
    group,
    interactiveTiles,
    redSirenMat,
    blueSirenMat,
    redSirenLight,
    blueSirenLight,
    vanRedLight,
    vanBlueLight,
    consoleRefs,
  };
}
