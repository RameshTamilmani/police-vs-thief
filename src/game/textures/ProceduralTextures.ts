import * as THREE from 'three';

export interface ProceduralTextures {
  asphaltMap: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  sidewalkMap: THREE.CanvasTexture;
  sidewalkBump: THREE.CanvasTexture;
  limestoneMap: THREE.CanvasTexture;
  limestoneRoughness: THREE.CanvasTexture;
  limestoneBump: THREE.CanvasTexture;
  vaultDoorMap: THREE.CanvasTexture;
  vaultDoorRoughness: THREE.CanvasTexture;
  vaultDoorBump: THREE.CanvasTexture;
  brickMap: THREE.CanvasTexture;
  brickBump: THREE.CanvasTexture;
  windowMap: THREE.CanvasTexture;
  windowEmissive: THREE.CanvasTexture;
  awningMap: THREE.CanvasTexture;
  theftZoneMap: THREE.CanvasTexture;
  tileFillMap: THREE.CanvasTexture;
  crateMap: THREE.CanvasTexture;
  uniformMap: THREE.CanvasTexture;
  uniformRoughness: THREE.CanvasTexture;
  uniformBump: THREE.CanvasTexture;
  vestMap: THREE.CanvasTexture;
  vestRoughness: THREE.CanvasTexture;
  vestBump: THREE.CanvasTexture;
  denimMap: THREE.CanvasTexture;
  denimRoughness: THREE.CanvasTexture;
  denimBump: THREE.CanvasTexture;
  knitMap: THREE.CanvasTexture;
  knitRoughness: THREE.CanvasTexture;
  knitBump: THREE.CanvasTexture;
  gunMap: THREE.CanvasTexture;
  gunRoughness: THREE.CanvasTexture;
  gunBump: THREE.CanvasTexture;
  leatherMap: THREE.CanvasTexture;
  leatherRoughness: THREE.CanvasTexture;
  leatherBump: THREE.CanvasTexture;
  dispose: () => void;
}

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function makeTex(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
  maxAniso = 8
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

export function generateProceduralTextures(maxAniso = 8): ProceduralTextures {
  const allTextures: THREE.CanvasTexture[] = [];
  const reg = (t: THREE.CanvasTexture) => {
    allTextures.push(t);
    return t;
  };

  const makeSurface = (base: string, thread: string, pattern: 'woven' | 'nylon' | 'denim' | 'knit' | 'brushed' | 'leather') => {
    const [diffuse, dctx] = createCanvas(512, 512);
    const [roughness, rctx] = createCanvas(512, 512);
    const [bump, bctx] = createCanvas(512, 512);
    dctx.fillStyle = base; dctx.fillRect(0, 0, 512, 512);
    rctx.fillStyle = pattern === 'leather' ? '#188' : pattern === 'brushed' ? '#b8b8b8' : '#d0d0d0'; rctx.fillRect(0, 0, 512, 512);
    bctx.fillStyle = '#808080'; bctx.fillRect(0, 0, 512, 512);
    const stride = pattern === 'knit' ? 8 : pattern === 'nylon' ? 12 : pattern === 'brushed' ? 5 : 7;
    if (pattern === 'brushed') {
      for (let y = 0; y < 512; y += 3) {
        const alpha = (0.04 + Math.random() * 0.14).toFixed(2);
        dctx.strokeStyle = `rgba(235,242,248,${alpha})`; dctx.lineWidth = 1;
        dctx.beginPath(); dctx.moveTo(0, y); dctx.lineTo(512, y + Math.random() * 2); dctx.stroke();
        const rough = y % 6 === 0 ? '#c4c4c4' : '#a8a8a8';
        rctx.strokeStyle = rough; rctx.lineWidth = 1;
        rctx.beginPath(); rctx.moveTo(0, y); rctx.lineTo(512, y); rctx.stroke();
        bctx.strokeStyle = y % 6 === 0 ? '#a0a0a0' : '#747474'; bctx.beginPath(); bctx.moveTo(0, y); bctx.lineTo(512, y); bctx.stroke();
      }
    } else {
      for (let p = 0; p < 512; p += stride) {
        const isKnit = pattern === 'knit';
        dctx.strokeStyle = thread; dctx.globalAlpha = pattern === 'leather' ? 0.16 : 0.34; dctx.lineWidth = isKnit ? 2 : 1;
        rctx.strokeStyle = p % (stride * 2) === 0 ? '#d0d0d0' : '#b0b0b0'; rctx.lineWidth = 1;
        bctx.strokeStyle = p % (stride * 2) === 0 ? '#a5a5a5' : '#696969'; bctx.lineWidth = 1.2;
        if (pattern === 'denim') {
          dctx.beginPath(); dctx.moveTo(p, 0); dctx.lineTo(p - 180, 512); dctx.stroke();
          rctx.beginPath(); rctx.moveTo(p, 0); rctx.lineTo(p - 180, 512); rctx.stroke();
          bctx.beginPath(); bctx.moveTo(p, 0); bctx.lineTo(p - 180, 512); bctx.stroke();
        } else if (isKnit) {
          for (let y = 0; y < 512; y += stride * 2) {
            dctx.beginPath(); dctx.ellipse(p + ((y / stride) % 2) * 4, y, 3, 4, 0, 0, Math.PI * 2); dctx.stroke();
            rctx.beginPath(); rctx.ellipse(p + ((y / stride) % 2) * 4, y, 3, 4, 0, 0, Math.PI * 2); rctx.stroke();
            bctx.beginPath(); bctx.ellipse(p + ((y / stride) % 2) * 4, y, 3, 4, 0, 0, Math.PI * 2); bctx.stroke();
          }
        } else {
          dctx.beginPath(); dctx.moveTo(p, 0); dctx.lineTo(p, 512); dctx.stroke();
          rctx.beginPath(); rctx.moveTo(p, 0); rctx.lineTo(p, 512); rctx.stroke();
          bctx.beginPath(); bctx.moveTo(p, 0); bctx.lineTo(p, 512); bctx.stroke();
          if (pattern === 'woven' || pattern === 'nylon') {
            dctx.globalAlpha = 0.2;
            dctx.beginPath(); dctx.moveTo(0, p); dctx.lineTo(512, p); dctx.stroke();
            rctx.beginPath(); rctx.moveTo(0, p); rctx.lineTo(512, p); rctx.stroke();
            bctx.beginPath(); bctx.moveTo(0, p); bctx.lineTo(512, p); bctx.stroke();
          }
        }
      }
      dctx.globalAlpha = 1;
    }
    if (pattern === 'nylon') {
      dctx.strokeStyle = '#536174'; dctx.globalAlpha = 0.55; dctx.lineWidth = 2;
      rctx.strokeStyle = '#b0b0b0'; rctx.lineWidth = 2;
      bctx.strokeStyle = '#a0a0a0'; bctx.lineWidth = 2;
      for (let y = 16; y < 512; y += 64) { dctx.strokeRect(12, y, 488, 42); rctx.strokeRect(12, y, 488, 42); bctx.strokeRect(12, y, 488, 42); }
      dctx.globalAlpha = 1;
    }
    return {
      map: reg(makeTex(diffuse, true, 2, 2, maxAniso)),
      roughness: reg(makeTex(roughness, false, 2, 2, maxAniso)),
      bump: reg(makeTex(bump, false, 2, 2, maxAniso)),
    };
  };

  const uniform = makeSurface('#1e376f', '#5676b4', 'woven');
  const vest = makeSurface('#202b3a', '#526174', 'nylon');
  const denim = makeSurface('#34445a', '#71829b', 'denim');
  const knit = makeSurface('#191b20', '#73777c', 'knit');
  const gun = makeSurface('#353c45', '#89929c', 'brushed');
  const leather = makeSurface('#171b23', '#51545b', 'leather');

  // 1. ASPHALT STREET (Diffuse + Roughness + Bump)
  const [asphD, asphDCtx] = createCanvas(1024, 1024);
  const [asphR, asphRCtx] = createCanvas(1024, 1024);
  const [asphB, asphBCtx] = createCanvas(1024, 1024);

  asphDCtx.fillStyle = '#262c36';
  asphDCtx.fillRect(0, 0, 1024, 1024);
  asphRCtx.fillStyle = '#d4d4d4';
  asphRCtx.fillRect(0, 0, 1024, 1024);
  asphBCtx.fillStyle = '#808080';
  asphBCtx.fillRect(0, 0, 1024, 1024);

  // Subtle worn tire tracks horizontally along lanes
  for (let lane = 0; lane < 5; lane++) {
    const ly = 110 + lane * 200;
    const gradD = asphDCtx.createLinearGradient(0, ly - 40, 0, ly + 40);
    gradD.addColorStop(0, 'rgba(18, 22, 28, 0)');
    gradD.addColorStop(0.5, 'rgba(18, 22, 28, 0.35)');
    gradD.addColorStop(1, 'rgba(18, 22, 28, 0)');
    asphDCtx.fillStyle = gradD;
    asphDCtx.fillRect(0, ly - 40, 1024, 80);

    const gradR = asphRCtx.createLinearGradient(0, ly - 40, 0, ly + 40);
    gradR.addColorStop(0, 'rgba(140, 140, 140, 0)');
    gradR.addColorStop(0.5, 'rgba(140, 140, 140, 0.45)');
    gradR.addColorStop(1, 'rgba(140, 140, 140, 0)');
    asphRCtx.fillStyle = gradR;
    asphRCtx.fillRect(0, ly - 40, 1024, 80);
  }

  // Aggregate mineral speckle across all 3 maps
  for (let i = 0; i < 24000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const s = Math.random() < 0.8 ? 2 : 3;
    const v = 28 + Math.floor(Math.random() * 44);
    asphDCtx.fillStyle = `rgb(${v},${v + 3},${v + 8})`;
    asphDCtx.fillRect(x, y, s, s);

    const b = 90 + Math.floor(Math.random() * 110);
    asphBCtx.fillStyle = `rgb(${b},${b},${b})`;
    asphBCtx.fillRect(x, y, s, s);

    const r = 175 + Math.floor(Math.random() * 75);
    asphRCtx.fillStyle = `rgb(${r},${r},${r})`;
    asphRCtx.fillRect(x, y, s, s);
  }
  // Finer mineral grain catches light at gameplay camera distance.
  for (let i = 0; i < 36000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const value = 48 + Math.floor(Math.random() * 82);
    asphDCtx.fillStyle = `rgba(${value},${value + 3},${value + 7},${Math.random() * 0.28})`;
    asphDCtx.fillRect(x, y, 1, 1);
    const relief = 92 + Math.floor(Math.random() * 78);
    asphBCtx.fillStyle = `rgb(${relief},${relief},${relief})`;
    asphBCtx.fillRect(x, y, 1, 1);
    const rough = 165 + Math.floor(Math.random() * 85);
    asphRCtx.fillStyle = `rgb(${rough},${rough},${rough})`;
    asphRCtx.fillRect(x, y, 1, 1);
  }

  // Tar crack lines
  asphDCtx.strokeStyle = 'rgba(12, 16, 22, 0.72)';
  asphDCtx.lineWidth = 2.5;
  asphRCtx.strokeStyle = 'rgb(85, 85, 85)';
  asphRCtx.lineWidth = 3;
  asphBCtx.strokeStyle = 'rgb(45, 45, 45)';
  asphBCtx.lineWidth = 2.5;
  for (let c = 0; c < 14; c++) {
    let cx = Math.random() * 1024;
    let cy = Math.random() * 1024;
    [asphDCtx, asphRCtx, asphBCtx].forEach((ctx) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
    });
    for (let seg = 0; seg < 6; seg++) {
      cx += (Math.random() - 0.5) * 90;
      cy += (Math.random() - 0.5) * 90;
      asphDCtx.lineTo(cx, cy);
      asphRCtx.lineTo(cx, cy);
      asphBCtx.lineTo(cx, cy);
    }
    asphDCtx.stroke();
    asphRCtx.stroke();
    asphBCtx.stroke();
  }

  // Subtle faded crosswalk stripes near left edge of tile texture
  asphDCtx.fillStyle = 'rgba(226, 232, 240, 0.14)';
  for (let st = 0; st < 6; st++) {
    asphDCtx.fillRect(28, 60 + st * 165, 58, 86);
  }

  const asphaltMap = reg(makeTex(asphD, true, 3, 2, maxAniso));
  const asphaltRoughness = reg(makeTex(asphR, false, 3, 2, maxAniso));
  const asphaltBump = reg(makeTex(asphB, false, 3, 2, maxAniso));

  // 2. SIDEWALK CONCRETE
  const [sideD, sideDCtx] = createCanvas(512, 512);
  const [sideB, sideBCtx] = createCanvas(512, 512);
  sideDCtx.fillStyle = '#7e848e';
  sideDCtx.fillRect(0, 0, 512, 512);
  sideBCtx.fillStyle = '#a0a0a0';
  sideBCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 108 + Math.floor(Math.random() * 34);
    sideDCtx.fillStyle = `rgb(${v},${v + 2},${v + 6})`;
    sideDCtx.fillRect(x, y, 2, 2);
    const b = 125 + Math.floor(Math.random() * 70);
    sideBCtx.fillStyle = `rgb(${b},${b},${b})`;
    sideBCtx.fillRect(x, y, 2, 2);
  }
  sideDCtx.strokeStyle = '#4e545e';
  sideDCtx.lineWidth = 4;
  sideBCtx.strokeStyle = '#383838';
  sideBCtx.lineWidth = 5;
  for (let p = 0; p <= 512; p += 128) {
    sideDCtx.beginPath();
    sideDCtx.moveTo(p, 0);
    sideDCtx.lineTo(p, 512);
    sideDCtx.moveTo(0, p);
    sideDCtx.lineTo(512, p);
    sideDCtx.stroke();

    sideBCtx.beginPath();
    sideBCtx.moveTo(p, 0);
    sideBCtx.lineTo(p, 512);
    sideBCtx.moveTo(0, p);
    sideBCtx.lineTo(512, p);
    sideBCtx.stroke();
  }
  const sidewalkMap = reg(makeTex(sideD, true, 6, 2, maxAniso));
  const sidewalkBump = reg(makeTex(sideB, false, 6, 2, maxAniso));

  // 3. CLASSICAL LIMESTONE BANK FACADE (Diffuse + Roughness + Bump)
  const [limeD, limeDCtx] = createCanvas(512, 512);
  const [limeR, limeRCtx] = createCanvas(512, 512);
  const [limeB, limeBCtx] = createCanvas(512, 512);

  limeDCtx.fillStyle = '#9ca3af';
  limeDCtx.fillRect(0, 0, 512, 512);
  limeRCtx.fillStyle = '#c8c8c8';
  limeRCtx.fillRect(0, 0, 512, 512);
  limeBCtx.fillStyle = '#606060';
  limeBCtx.fillRect(0, 0, 512, 512);

  const stoneH = 64;
  const stoneW = 128;
  for (let row = 0; row < 8; row++) {
    const off = (row % 2) * (stoneW / 2);
    for (let col = -1; col < 5; col++) {
      const bx = col * stoneW + off;
      const by = row * stoneH;
      const v = 165 + Math.floor((Math.random() - 0.5) * 18);
      limeDCtx.fillStyle = `rgb(${v},${v - 3},${v - 9})`;
      limeDCtx.fillRect(bx + 3, by + 3, stoneW - 6, stoneH - 6);
      limeRCtx.fillStyle = `rgb(${185 + Math.floor(Math.random() * 45)},${185 + Math.floor(Math.random() * 45)},${185 + Math.floor(Math.random() * 45)})`;
      limeRCtx.fillRect(bx + 3, by + 3, stoneW - 6, stoneH - 6);

      // Subtle bevel highlight on top of block
      limeDCtx.fillStyle = 'rgba(255,255,255,0.14)';
      limeDCtx.fillRect(bx + 3, by + 3, stoneW - 6, 4);

      limeBCtx.fillStyle = `rgb(${180 + Math.floor(Math.random() * 25)},180,180)`;
      limeBCtx.fillRect(bx + 3, by + 3, stoneW - 6, stoneH - 6);
      limeDCtx.strokeStyle = 'rgba(65,72,80,0.42)';
      limeDCtx.lineWidth = 2;
      limeDCtx.strokeRect(bx + 1, by + 1, stoneW - 2, stoneH - 2);
      limeBCtx.strokeStyle = 'rgb(52,52,52)';
      limeBCtx.lineWidth = 3;
      limeBCtx.strokeRect(bx + 1, by + 1, stoneW - 2, stoneH - 2);
    }
  }
  for (let i = 0; i < 15000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const grain = 135 + Math.floor(Math.random() * 72);
    limeDCtx.fillStyle = `rgba(${grain},${grain - 2},${grain - 5},0.16)`;
    limeDCtx.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2);
    const relief = 145 + Math.floor(Math.random() * 90);
    limeBCtx.fillStyle = `rgb(${relief},${relief},${relief})`;
    limeBCtx.fillRect(x, y, 1, 1);
  }
  // Subtle weathering streaks
  for (let i = 0; i < 60; i++) {
    const wx = Math.random() * 512;
    const wy = Math.random() * 400;
    limeDCtx.fillStyle = 'rgba(60, 65, 72, 0.08)';
    limeDCtx.fillRect(wx, wy, 4 + Math.random() * 8, 40 + Math.random() * 90);
  }
  const limestoneMap = reg(makeTex(limeD, true, 2, 2, maxAniso));
  const limestoneRoughness = reg(makeTex(limeR, false, 2, 2, maxAniso));
  const limestoneBump = reg(makeTex(limeB, false, 2, 2, maxAniso));

  // 4. BRUSHED STAINLESS-STEEL VAULT DOOR (Diffuse + Roughness + Bump)
  const [vdD, vdDCtx] = createCanvas(512, 512);
  const [vdR, vdRCtx] = createCanvas(512, 512);
  const [vdB, vdBCtx] = createCanvas(512, 512);

  const radial = vdDCtx.createRadialGradient(256, 256, 15, 256, 256, 256);
  radial.addColorStop(0, '#e2e8f0');
  radial.addColorStop(0.55, '#94a3b8');
  radial.addColorStop(0.85, '#64748b');
  radial.addColorStop(1, '#334155');
  vdDCtx.fillStyle = radial;
  vdDCtx.fillRect(0, 0, 512, 512);

  vdRCtx.fillStyle = '#484848';
  vdRCtx.fillRect(0, 0, 512, 512);
  vdBCtx.fillStyle = '#909090';
  vdBCtx.fillRect(0, 0, 512, 512);

  // Concentric machined rings
  [70, 120, 175, 215, 240].forEach((radius, idx) => {
    vdDCtx.strokeStyle = idx % 2 === 0 ? 'rgba(30,41,59,0.55)' : 'rgba(248,250,252,0.4)';
    vdDCtx.lineWidth = 3;
    vdDCtx.beginPath();
    vdDCtx.arc(256, 256, radius, 0, Math.PI * 2);
    vdDCtx.stroke();

    vdBCtx.strokeStyle = idx % 2 === 0 ? '#303030' : '#e0e0e0';
    vdBCtx.lineWidth = 4;
    vdBCtx.beginPath();
    vdBCtx.arc(256, 256, radius, 0, Math.PI * 2);
    vdBCtx.stroke();
  });

  // 16 Locking bolts around rim
  for (let b = 0; b < 16; b++) {
    const a = (b / 16) * Math.PI * 2;
    const bx = 256 + Math.cos(a) * 198;
    const by = 256 + Math.sin(a) * 198;
    vdDCtx.fillStyle = '#cbd5e1';
    vdDCtx.beginPath();
    vdDCtx.arc(bx, by, 10, 0, Math.PI * 2);
    vdDCtx.fill();
    vdDCtx.strokeStyle = '#1e293b';
    vdDCtx.lineWidth = 2;
    vdDCtx.stroke();

    vdBCtx.fillStyle = '#ffffff';
    vdBCtx.beginPath();
    vdBCtx.arc(bx, by, 11, 0, Math.PI * 2);
    vdBCtx.fill();
  }

  const vaultDoorMap = reg(makeTex(vdD, true, 1, 1, maxAniso));
  const vaultDoorRoughness = reg(makeTex(vdR, false, 1, 1, maxAniso));
  const vaultDoorBump = reg(makeTex(vdB, false, 1, 1, maxAniso));

  // 5. RED BRICK STOREFRONT (Diffuse + Bump)
  const [brD, brDCtx] = createCanvas(512, 512);
  const [brB, brBCtx] = createCanvas(512, 512);
  brDCtx.fillStyle = '#8b8378';
  brDCtx.fillRect(0, 0, 512, 512);
  brBCtx.fillStyle = '#404040';
  brBCtx.fillRect(0, 0, 512, 512);

  const bH = 32;
  const bW = 64;
  for (let r = 0; r < 16; r++) {
    const off = (r % 2) * (bW / 2);
    for (let c = -1; c < 9; c++) {
      const shade = Math.floor((Math.random() - 0.5) * 28);
      brDCtx.fillStyle = `rgb(${126 + shade}, ${54 + Math.floor(shade * 0.5)}, ${44 + Math.floor(shade * 0.4)})`;
      brDCtx.fillRect(c * bW + off + 3, r * bH + 3, bW - 6, bH - 6);

      brBCtx.fillStyle = `rgb(${180 + shade}, ${180 + shade}, ${180 + shade})`;
      brBCtx.fillRect(c * bW + off + 3, r * bH + 3, bW - 6, bH - 6);
    }
  }
  const brickMap = reg(makeTex(brD, true, 3, 2, maxAniso));
  const brickBump = reg(makeTex(brB, false, 3, 2, maxAniso));

  // 6. GLASS WINDOWS WITH MULLIONS & WARM GLOW
  const [winD, winDCtx] = createCanvas(256, 256);
  const [winE, winECtx] = createCanvas(256, 256);
  const wGrad = winDCtx.createLinearGradient(0, 0, 0, 256);
  wGrad.addColorStop(0, '#fde68a');
  wGrad.addColorStop(0.55, '#f59e0b');
  wGrad.addColorStop(1, '#92400e');
  winDCtx.fillStyle = wGrad;
  winDCtx.fillRect(0, 0, 256, 256);
  winECtx.fillStyle = wGrad;
  winECtx.fillRect(0, 0, 256, 256);

  // Mullions (dark wood/metal crossbars)
  winDCtx.fillStyle = '#1e293b';
  winECtx.fillStyle = '#000000';
  [winDCtx, winECtx].forEach((ctx) => {
    ctx.fillRect(0, 0, 256, 16);
    ctx.fillRect(0, 240, 256, 16);
    ctx.fillRect(0, 0, 16, 256);
    ctx.fillRect(240, 0, 16, 256);
    ctx.fillRect(122, 0, 12, 256);
    ctx.fillRect(0, 122, 256, 12);
  });
  const windowMap = reg(makeTex(winD, true, 1, 1, maxAniso));
  const windowEmissive = reg(makeTex(winE, true, 1, 1, maxAniso));

  // 7. CRISP RED-AND-WHITE STRIPED AWNING
  const [awnD, awnDCtx] = createCanvas(512, 128);
  for (let x = 0; x < 512; x += 32) {
    const isRed = (x / 32) % 2 === 0;
    awnDCtx.fillStyle = isRed ? '#dc2626' : '#f8fafc';
    awnDCtx.fillRect(x, 0, 32, 128);
    // Fabric weave vertical shade
    awnDCtx.fillStyle = 'rgba(0,0,0,0.08)';
    awnDCtx.fillRect(x + 28, 0, 4, 128);
  }
  const awningMap = reg(makeTex(awnD, true, 2, 1, maxAniso));

  // 8. RIGHT EDGE "THEFT IN PROGRESS" & CHEVRONS
  const [tzC, tzCtx] = createCanvas(512, 1024);
  tzCtx.clearRect(0, 0, 512, 1024);
  tzCtx.fillStyle = 'rgba(239, 68, 68, 0.9)';
  tzCtx.fillRect(18, 20, 14, 984);

  const drawChev = (cx: number, cy: number) => {
    tzCtx.strokeStyle = '#ef4444';
    tzCtx.lineWidth = 18;
    tzCtx.lineCap = 'round';
    tzCtx.lineJoin = 'round';
    tzCtx.beginPath();
    tzCtx.moveTo(cx + 46, cy - 42);
    tzCtx.lineTo(cx, cy);
    tzCtx.lineTo(cx + 46, cy + 42);
    tzCtx.stroke();
  };
  [140, 315, 500, 685, 860].forEach((y) => {
    drawChev(72, y);
    drawChev(135, y);
  });
  tzCtx.fillStyle = '#f87171';
  tzCtx.font = 'bold 48px sans-serif';
  tzCtx.textAlign = 'center';
  tzCtx.fillText('THEFT IN', 330, 480);
  tzCtx.fillText('PROGRESS', 330, 540);
  const theftZoneMap = reg(makeTex(tzC, true, 1, 1, maxAniso));

  // 9. SUBTLE TILE FILL GRADIENT
  const [tfC, tfCtx] = createCanvas(128, 128);
  const tfGrad = tfCtx.createRadialGradient(64, 64, 8, 64, 64, 84);
  tfGrad.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
  tfGrad.addColorStop(0.75, 'rgba(30, 58, 138, 0.25)');
  tfGrad.addColorStop(1, 'rgba(14, 165, 233, 0.42)');
  tfCtx.fillStyle = tfGrad;
  tfCtx.fillRect(0, 0, 128, 128);
  const tileFillMap = reg(makeTex(tfC, true, 1, 1, maxAniso));

  // 10. WOODEN SHIPPING CRATE
  const [crC, crCtx] = createCanvas(256, 256);
  crCtx.fillStyle = '#92400e';
  crCtx.fillRect(0, 0, 256, 256);
  crCtx.strokeStyle = '#451a03';
  crCtx.lineWidth = 10;
  crCtx.strokeRect(8, 8, 240, 240);
  for (let p = 48; p < 240; p += 48) {
    crCtx.lineWidth = 3;
    crCtx.beginPath();
    crCtx.moveTo(12, p);
    crCtx.lineTo(244, p);
    crCtx.stroke();
  }
  crCtx.lineWidth = 14;
  crCtx.beginPath();
  crCtx.moveTo(18, 18);
  crCtx.lineTo(238, 238);
  crCtx.stroke();
  const crateMap = reg(makeTex(crC, true, 1, 1, maxAniso));

  return {
    asphaltMap,
    asphaltRoughness,
    asphaltBump,
    sidewalkMap,
    sidewalkBump,
    limestoneMap,
    limestoneRoughness,
    limestoneBump,
    vaultDoorMap,
    vaultDoorRoughness,
    vaultDoorBump,
    brickMap,
    brickBump,
    windowMap,
    windowEmissive,
    awningMap,
    theftZoneMap,
    tileFillMap,
    crateMap,
    uniformMap: uniform.map,
    uniformRoughness: uniform.roughness,
    uniformBump: uniform.bump,
    vestMap: vest.map,
    vestRoughness: vest.roughness,
    vestBump: vest.bump,
    denimMap: denim.map,
    denimRoughness: denim.roughness,
    denimBump: denim.bump,
    knitMap: knit.map,
    knitRoughness: knit.roughness,
    knitBump: knit.bump,
    gunMap: gun.map,
    gunRoughness: gun.roughness,
    gunBump: gun.bump,
    leatherMap: leather.map,
    leatherRoughness: leather.roughness,
    leatherBump: leather.bump,
    dispose: () => {
      allTextures.forEach((t) => t.dispose());
    },
  };
}
