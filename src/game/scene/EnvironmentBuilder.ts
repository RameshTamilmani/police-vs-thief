import * as THREE from 'three';
import { ENVIRONMENT_X_SCALE, ENVIRONMENT_Z_SCALE, GRID_SPACING_X, GRID_SPACING_Z } from '../constants';
import { ProceduralTextures } from '../textures/ProceduralTextures';
import { createDispatchConsoleMesh, CharacterAnimationRefs } from './CharacterBuilder';

export interface EnvironmentBuildResult {
  group: THREE.Group;
  modelFallbacks: {
    bankVault: THREE.Group;
    cityStorefront: THREE.Group;
    getawayVan: THREE.Group;
  };
  interactiveTiles: THREE.Mesh[];
  redSirenMat: THREE.MeshStandardMaterial;
  blueSirenMat: THREE.MeshStandardMaterial;
  redSirenLight: THREE.PointLight;
  blueSirenLight: THREE.PointLight;
  consoleRefs: CharacterAnimationRefs[];
}

function addContactShadow(parent: THREE.Object3D, x: number, z: number, radiusX: number, radiusZ = radiusX, y = 0.045) {
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1, 32),
    new THREE.MeshBasicMaterial({ color: 0x080b10, transparent: true, opacity: 0.32, depthWrite: false })
  );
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

  // 1. TEXTURED ASPHALT STREET
  const streetGeo = new THREE.PlaneGeometry(36, 26);
  const streetMat = new THREE.MeshStandardMaterial({
    map: textures.asphaltMap,
    roughnessMap: textures.asphaltRoughness,
    bumpMap: textures.asphaltBump,
    bumpScale: 0.04,
    roughness: 0.85,
    metalness: 0.06,
    color: 0x737980,
  });
  const street = new THREE.Mesh(streetGeo, streetMat);
  street.rotation.x = -Math.PI / 2;
  street.position.set(0.5, 0, -1.0);
  street.receiveShadow = true;
  group.add(street);

  // 2. SIDEWALKS, CENTER ALLEY & MANHOLE
  const sidewalkMat = new THREE.MeshStandardMaterial({
    map: textures.sidewalkMap,
    bumpMap: textures.sidewalkBump,
    bumpScale: 0.03,
    roughness: 0.78,
    metalness: 0.05,
  });

  const sideLeft = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.26, 6.2), sidewalkMat);
  sideLeft.position.set(-9.0, 0.13, -8.7);
  sideLeft.receiveShadow = true;
  const sideRight = new THREE.Mesh(new THREE.BoxGeometry(14.5, 0.26, 6.2), sidewalkMat);
  sideRight.position.set(9.0, 0.13, -8.7);
  sideRight.receiveShadow = true;
  group.add(sideLeft, sideRight);

  const alleyRoad = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 10.5), streetMat);
  alleyRoad.rotation.x = -Math.PI / 2;
  alleyRoad.position.set(0, 0.015, -10.95);
  alleyRoad.receiveShadow = true;
  group.add(alleyRoad);

  const ironMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.8 });
  const manhole = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.05, 20), ironMat);
  manhole.position.set(0.25, 0.03, -7.4);
  group.add(manhole);

  // 3. YELLOW PAINTED CONCRETE CURB BORDER & BEVELED GLOWING 5x9 GRID TILES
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

  const tileBaseGeo = new THREE.BoxGeometry(2.08, 0.05, 3.74 / ENVIRONMENT_Z_SCALE);
  const cyanFrameMat = new THREE.MeshStandardMaterial({
    color: 0x86a9a3,
    emissive: 0x163a3c,
    emissiveIntensity: 0.05,
    roughness: 0.78,
    metalness: 0.08,
    transparent: true,
    opacity: 0.7,
  });
  const railHGeo = new THREE.BoxGeometry(2.06, 0.022, 0.022);
  const railVGeo = new THREE.BoxGeometry(0.022, 0.022, 3.72 / ENVIRONMENT_Z_SCALE);

  for (let r = 0; r < 5; r++) {
    const rowZ = (r - 2) * GRID_SPACING_Z / ENVIRONMENT_Z_SCALE;
    for (let c = 0; c < 9; c++) {
      const colX = (c - 4) * GRID_SPACING_X / ENVIRONMENT_X_SCALE;

      const tileMat = new THREE.MeshStandardMaterial({
        map: textures.asphaltMap,
        color: (r + c) % 2 === 0 ? 0xb9c1b9 : 0xaab5ae,
        roughnessMap: textures.asphaltRoughness,
        bumpMap: textures.asphaltBump,
        bumpScale: 0.018,
        roughness: 0.92,
        metalness: 0.01,
      });
      const tile = new THREE.Mesh(tileBaseGeo, tileMat);
      tile.position.set(colX, 0.025, rowZ);
      tile.receiveShadow = true;
      tile.userData = { row: r, col: c };
      group.add(tile);
      interactiveTiles.push(tile);

      // Beveled 3D glowing cyan frame rails
      const rTop = new THREE.Mesh(railHGeo, cyanFrameMat);
      rTop.position.set(colX, 0.052, rowZ - 1.86 / ENVIRONMENT_Z_SCALE);
      const rBot = new THREE.Mesh(railHGeo, cyanFrameMat);
      rBot.position.set(colX, 0.052, rowZ + 1.86 / ENVIRONMENT_Z_SCALE);
      const rLeft = new THREE.Mesh(railVGeo, cyanFrameMat);
      rLeft.position.set(colX - 1.03, 0.052, rowZ);
      const rRight = new THREE.Mesh(railVGeo, cyanFrameMat);
      rRight.position.set(colX + 1.03, 0.052, rowZ);
      group.add(rTop, rBot, rLeft, rRight);
    }
  }

  // 4. LEFT EDGE: CLASSICAL LIMESTONE BANK BUILDING & RECESSED VAULT DOORS
  const bankGroup = new THREE.Group();
  bankGroup.position.x = -1.6 / ENVIRONMENT_X_SCALE;
  const limestoneMat = new THREE.MeshStandardMaterial({
    map: textures.limestoneMap,
    roughnessMap: textures.limestoneRoughness,
    bumpMap: textures.limestoneBump,
    bumpScale: 0.05,
    roughness: 0.72,
    metalness: 0.08,
  });
  const trimStoneMat = new THREE.MeshStandardMaterial({
    color: 0xb6bec8,
    roughness: 0.6,
    metalness: 0.12,
  });
  const vaultDoorMat = new THREE.MeshStandardMaterial({
    map: textures.vaultDoorMap,
    roughnessMap: textures.vaultDoorRoughness,
    bumpMap: textures.vaultDoorBump,
    bumpScale: 0.04,
    metalness: 0.85,
    roughness: 0.25,
  });

  // Main bank wall
  const bankWall = new THREE.Mesh(new THREE.BoxGeometry(2.8, 7.6, 13.8), limestoneMat);
  bankWall.position.set(-11.7, 3.8, -0.4);
  bankWall.castShadow = true;
  bankWall.receiveShadow = true;
  bankGroup.add(bankWall);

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

    bankGroup.add(frame, archCap, door, hingeTop, hingeBot, hub, wheelRim);

    for (let s = 0; s < 3; s++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.04, 8), ironMat);
      spoke.position.set(-9.68, 1.7, vz);
      spoke.rotation.x = (s * Math.PI) / 3;
      bankGroup.add(spoke);
    }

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

  // Rounded Emergency Siren Lightbars with Glass Domes
  const redSirenMat = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: 0xef4444,
    emissiveIntensity: 1.2,
    roughness: 0.18,
    metalness: 0.2,
  });
  const blueSirenMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    emissive: 0x3b82f6,
    emissiveIntensity: 0.2,
    roughness: 0.18,
    metalness: 0.2,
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
    bankGroup.add(basePlate, dome);
  });

  const redSirenLight = new THREE.PointLight(0xef4444, enableShadows ? 4.6 : 3.2, 12);
  redSirenLight.position.set(-9.1, 5.2, -3.0);
  const blueSirenLight = new THREE.PointLight(0x3b82f6, enableShadows ? 4.6 : 3.2, 12);
  blueSirenLight.position.set(-9.1, 5.2, 3.0);
  bankGroup.add(redSirenLight, blueSirenLight);

  // Keep consoles separate so an optional vault model replaces only the facade.
  const consoleApron = new THREE.Group();
  consoleApron.position.x = bankGroup.position.x;

  // 3 Animated Dispatch Consoles at Vault Apron
  [-4.2, 0, 4.2].forEach((cz) => {
    const { group: consoleGroup, refs } = createDispatchConsoleMesh();
    consoleGroup.position.set(-9.4, 0.05, cz);
    consoleGroup.scale.setScalar(0.84);
    addContactShadow(consoleGroup, 0, 0, 0.88, 0.62, 0.045);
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
    emissive: 0xfde68a,
    emissiveIntensity: 0.32,
    roughness: 0.2,
    metalness: 0.3,
  });

  // Left Multi-Story Limestone Precinct Wing
  const annexBuilding = new THREE.Mesh(new THREE.BoxGeometry(12.2, 7.2, 4.6), limestoneMat);
  annexBuilding.position.set(-7.8, 3.6, -11.9);
  annexBuilding.castShadow = true;
  annexBuilding.receiveShadow = true;
  const annexCornice = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.45, 5.0), trimStoneMat);
  annexCornice.position.set(-7.8, 7.25, -11.8);
  storefrontGroup.add(annexBuilding, annexCornice);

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
  const brassHandle = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.36, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.25 })
  );
  brassHandle.position.set(-5.8, 1.45, -9.42);
  storefrontGroup.add(step1, doorSurround, woodDoor, brassHandle);

  // Recessed warm windows + sills
  [-10.2, -8.1, -3.5].forEach((wx) => {
    const win1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.65, 0.16), glassWinMat);
    win1.position.set(wx, 2.0, -9.58);
    const sill1 = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.14, 0.28), trimStoneMat);
    sill1.position.set(wx, 1.15, -9.52);

    const win2 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.55, 0.16), glassWinMat);
    win2.position.set(wx, 4.7, -9.58);
    const sill2 = sill1.clone();
    sill2.position.y = 3.9;
    storefrontGroup.add(win1, sill1, win2, sill2);
  });

  // Yellow Fire Hydrant (multi-part) + Blue USPS-style Mailbox
  const hydrantMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.38, metalness: 0.35 });
  const hydBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.16, 10), hydrantMat);
  hydBase.position.set(-3.1, 0.34, -6.25);
  const hydBody = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.18, 0.52, 12), hydrantMat);
  hydBody.position.set(-3.1, 0.65, -6.25);
  const hydCap = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), hydrantMat);
  hydCap.position.set(-3.1, 0.92, -6.25);
  const hydNozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.46, 8), hydrantMat);
  hydNozzle.rotation.z = Math.PI / 2;
  hydNozzle.position.set(-3.1, 0.72, -6.25);
  cityGroup.add(hydBase, hydBody, hydCap, hydNozzle);
  addContactShadow(cityGroup, -3.1, -6.25, 0.42, 0.3);

  const mailMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.42, metalness: 0.45 });
  const mailBox = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.78, 0.48), mailMat);
  mailBox.position.set(-2.25, 0.65, -6.3);
  const mailTop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.56, 14, 1, false, 0, Math.PI), mailMat);
  mailTop.rotation.z = Math.PI / 2;
  mailTop.position.set(-2.25, 1.04, -6.3);
  cityGroup.add(mailBox, mailTop);
  addContactShadow(cityGroup, -2.25, -6.3, 0.36, 0.27);

  // Right Multi-Story Red Brick Storefront + Fire Escapes + Striped Awning + Crates
  const brickMat = new THREE.MeshStandardMaterial({
    map: textures.brickMap,
    bumpMap: textures.brickBump,
    bumpScale: 0.04,
    roughness: 0.85,
  });
  const brickWall = new THREE.Mesh(new THREE.BoxGeometry(12.8, 7.6, 4.6), brickMat);
  brickWall.position.set(8.2, 3.8, -11.9);
  brickWall.castShadow = true;
  brickWall.receiveShadow = true;
  const brickCornice = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.45, 5.0), trimStoneMat);
  brickCornice.position.set(8.2, 7.65, -11.8);
  storefrontGroup.add(brickWall, brickCornice);

  // Shopfront green molding + recessed shop window + striped awning
  const shopTrim = new THREE.Mesh(
    new THREE.BoxGeometry(5.9, 2.5, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.55 })
  );
  shopTrim.position.set(6.4, 1.5, -9.52);
  const shopGlass = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.55, 0.18), glassWinMat);
  shopGlass.position.set(7.1, 1.5, -9.38);
  const awningMesh = new THREE.Mesh(
    new THREE.BoxGeometry(6.1, 0.2, 1.45),
    new THREE.MeshStandardMaterial({ map: textures.awningMap, roughness: 0.68 })
  );
  awningMesh.position.set(6.4, 2.75, -8.85);
  awningMesh.rotation.x = 0.36;
  awningMesh.castShadow = true;
  storefrontGroup.add(shopTrim, shopGlass, awningMesh);

  [4.3, 6.4, 8.6, 10.7].forEach((wx) => {
    const uWin = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.6, 0.16), glassWinMat);
    uWin.position.set(wx, 4.7, -9.58);
    const uSill = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.14, 0.28), trimStoneMat);
    uSill.position.set(wx, 3.85, -9.52);
    storefrontGroup.add(uWin, uSill);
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
  addContactShadow(cityGroup, 10.9, -7.95, 0.8, 0.52);

  // Streetlamp with warm light cone & PointLight
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 4.9, 10), ironMat);
  lampPole.position.set(8.8, 2.7, -6.3);
  const lampArm = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.08, 0.08), ironMat);
  lampArm.position.set(9.15, 5.05, -6.05);
  lampArm.rotation.y = 0.45;
  const lampBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  lampBulb.position.set(9.5, 4.95, -5.85);
  const lampCone = new THREE.Mesh(
    new THREE.ConeGeometry(1.7, 4.8, 18, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.075,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  lampCone.position.set(9.5, 2.55, -5.85);
  const lampLight = new THREE.PointLight(0xfde68a, 5.5, 18);
  lampLight.position.set(9.5, 4.7, -5.85);
  cityGroup.add(lampPole, lampArm, lampBulb, lampCone, lampLight);
  addContactShadow(cityGroup, 8.8, -6.3, 0.34, 0.27);

  group.add(cityGroup, storefrontGroup);

  // 6. RIGHT EDGE: CHEVRONS, "THEFT IN PROGRESS", AND MULTI-PART SCULPTED GETAWAY VAN
  const theftOverlay = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 11.4),
    new THREE.MeshBasicMaterial({
      map: textures.theftZoneMap,
      transparent: true,
      opacity: 0.94,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  theftOverlay.rotation.x = -Math.PI / 2;
  theftOverlay.position.set(7.55 / ENVIRONMENT_X_SCALE, 0.04, 0);
  group.add(theftOverlay);

  const vanGroup = new THREE.Group();
  addContactShadow(vanGroup, 0.2, 0, 2.65, 1.35, 0.035);
  const vanPaintMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.58 });
  const vanTrimMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5, metalness: 0.5 });
  const glassDarkMat = new THREE.MeshStandardMaterial({ color: 0x090d16, roughness: 0.1, metalness: 0.9 });
  const rubberMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.88, metalness: 0.05 });
  const hubcapMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.85 });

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

  // Bumper & Slatted Front Grille
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 2.28), vanTrimMat);
  frontBumper.position.set(-3.36, 0.45, 0);
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 1.1), ironMat);
  grille.position.set(-3.36, 0.82, 0);

  // Headlights + Tail lights
  const hlMat = new THREE.MeshStandardMaterial({ color: 0xfef9c3, emissive: 0xfef08a, emissiveIntensity: 1.0 });
  const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.34), hlMat);
  hlL.position.set(-3.34, 0.82, -0.78);
  const hlR = hlL.clone();
  hlR.position.z = 0.78;

  const tlMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.8 });
  const tlL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.24), tlMat);
  tlL.position.set(2.5, 1.0, -0.92);
  const tlR = tlL.clone();
  tlR.position.z = 0.92;

  // Wheel arches, rubber tires & alloy hubcaps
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

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.32, 14), hubcapMat);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(wx, 0.47, wz);

    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(0.54, 0.08, 8, 16, Math.PI),
      vanTrimMat
    );
    arch.position.set(wx, 0.52, wz + (wz > 0 ? 0.06 : -0.06));
    vanGroup.add(tire, hub, arch);
  });

  vanGroup.add(vanCargo, doorSeam, vanCab, slopedHood, windshield, sideCabWin, frontBumper, grille, hlL, hlR, tlL, tlR);
  vanGroup.position.set(8.6, 0, -12.0 / ENVIRONMENT_Z_SCALE);
  vanGroup.rotation.y = 0.32;
  group.add(vanGroup);

  group.scale.set(ENVIRONMENT_X_SCALE, 1, ENVIRONMENT_Z_SCALE);

  return {
    group,
    modelFallbacks: { bankVault: bankGroup, cityStorefront: storefrontGroup, getawayVan: vanGroup },
    interactiveTiles,
    redSirenMat,
    blueSirenMat,
    redSirenLight,
    blueSirenLight,
    consoleRefs,
  };
}
