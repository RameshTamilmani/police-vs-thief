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
  tileMap: THREE.CanvasTexture;
  tileRoughness: THREE.CanvasTexture;
  tileBump: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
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

  // 1. URBAN ASPHALT STREET (Diffuse + Roughness + Bump)
  const ASPHALT = 2048;
  const [asphD, asphDCtx] = createCanvas(ASPHALT, ASPHALT);
  const [asphR, asphRCtx] = createCanvas(ASPHALT, ASPHALT);
  const [asphB, asphBCtx] = createCanvas(ASPHALT, ASPHALT);

  // Midnight blue-black asphalt; the dark roughness base lets moon and lamp
  // light streak across the surface like a rain-slicked street.
  asphDCtx.fillStyle = '#141a26';
  asphDCtx.fillRect(0, 0, ASPHALT, ASPHALT);
  asphRCtx.fillStyle = '#9c9c9c';
  asphRCtx.fillRect(0, 0, ASPHALT, ASPHALT);
  asphBCtx.fillStyle = '#808080';
  asphBCtx.fillRect(0, 0, ASPHALT, ASPHALT);

  // Broad tonal mottling so the surface never reads as a flat fill.
  for (let i = 0; i < 80; i++) {
    const x = Math.random() * ASPHALT;
    const y = Math.random() * ASPHALT;
    const r = 90 + Math.random() * 280;
    const light = Math.random() > 0.52;
    const grad = asphDCtx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, light ? 'rgba(96,116,156,0.10)' : 'rgba(3,6,12,0.18)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    asphDCtx.fillStyle = grad;
    asphDCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Twin tire-wear streaks per lane: darker asphalt with a polished (smoother) strip.
  const laneCenters = [206, 615, 1024, 1433, 1842];
  laneCenters.forEach((cy) => {
    [-80, 80].forEach((offset) => {
      const py = cy + offset;
      const diffGrad = asphDCtx.createLinearGradient(0, py - 36, 0, py + 36);
      diffGrad.addColorStop(0, 'rgba(12,15,21,0)');
      diffGrad.addColorStop(0.5, 'rgba(12,15,21,0.30)');
      diffGrad.addColorStop(1, 'rgba(12,15,21,0)');
      asphDCtx.fillStyle = diffGrad;
      asphDCtx.fillRect(0, py - 36, ASPHALT, 72);

      const roughGrad = asphRCtx.createLinearGradient(0, py - 26, 0, py + 26);
      roughGrad.addColorStop(0, 'rgba(118,118,118,0)');
      roughGrad.addColorStop(0.5, 'rgba(118,118,118,0.55)');
      roughGrad.addColorStop(1, 'rgba(118,118,118,0)');
      asphRCtx.fillStyle = roughGrad;
      asphRCtx.fillRect(0, py - 26, ASPHALT, 52);

      const bumpGrad = asphBCtx.createLinearGradient(0, py - 24, 0, py + 24);
      bumpGrad.addColorStop(0, 'rgba(126,126,126,0)');
      bumpGrad.addColorStop(0.5, 'rgba(126,126,126,0.4)');
      bumpGrad.addColorStop(1, 'rgba(126,126,126,0)');
      asphBCtx.fillStyle = bumpGrad;
      asphBCtx.fillRect(0, py - 24, ASPHALT, 48);
    });
  });

  // Faint longitudinal drag streaks left by traffic.
  for (let i = 0; i < 70; i++) {
    const y = Math.random() * ASPHALT;
    const alpha = 0.02 + Math.random() * 0.05;
    asphDCtx.strokeStyle = `rgba(190,196,206,${alpha})`;
    asphDCtx.lineWidth = 1 + Math.random() * 2;
    asphDCtx.beginPath();
    asphDCtx.moveTo(0, y);
    asphDCtx.lineTo(ASPHALT, y + (Math.random() - 0.5) * 6);
    asphDCtx.stroke();
  }

  // Darker asphalt patch repairs with faint sealed edges.
  for (let i = 0; i < 6; i++) {
    const w = 220 + Math.random() * 430;
    const h = 130 + Math.random() * 250;
    const x = Math.random() * ASPHALT;
    const y = Math.random() * ASPHALT;
    const angle = (Math.random() - 0.5) * 0.16;
    [asphDCtx, asphRCtx, asphBCtx].forEach((ctx) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      if (ctx === asphDCtx) {
        ctx.fillStyle = 'rgba(14,18,24,0.4)';
        ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.strokeStyle = 'rgba(8,10,14,0.5)';
        ctx.lineWidth = 3;
        ctx.strokeRect(-w / 2, -h / 2, w, h);
      } else if (ctx === asphRCtx) {
        ctx.fillStyle = 'rgba(158,158,158,0.24)';
        ctx.fillRect(-w / 2, -h / 2, w, h);
      } else {
        ctx.fillStyle = 'rgba(98,98,98,0.3)';
        ctx.fillRect(-w / 2, -h / 2, w, h);
      }
      ctx.restore();
    });
  }

  // Coarse aggregate stones plus a fine quartz speckle layer.
  for (let i = 0; i < 38000; i++) {
    const x = Math.random() * ASPHALT;
    const y = Math.random() * ASPHALT;
    const s = Math.random() < 0.84 ? 2 : 4;
    const v = 34 + Math.floor(Math.random() * 56);
    const quartz = Math.random() < 0.055;
    asphDCtx.fillStyle = quartz
      ? `rgb(${156 + v},${156 + v},${164 + v})`
      : `rgb(${v},${v + 4},${v + 15})`;
    asphDCtx.fillRect(x, y, s, s);

    const b = 94 + Math.floor(Math.random() * 100);
    asphBCtx.fillStyle = `rgb(${b},${b},${b})`;
    asphBCtx.fillRect(x, y, s, s);

    const r = 118 + Math.floor(Math.random() * 78);
    asphRCtx.fillStyle = `rgb(${r},${r},${r})`;
    asphRCtx.fillRect(x, y, s, s);
  }
  for (let i = 0; i < 55000; i++) {
    const x = Math.random() * ASPHALT;
    const y = Math.random() * ASPHALT;
    const value = 36 + Math.floor(Math.random() * 70);
    asphDCtx.fillStyle = `rgba(${value},${value + 4},${value + 12},${0.18 + Math.random() * 0.3})`;
    asphDCtx.fillRect(x, y, 1, 1);
    const relief = 92 + Math.floor(Math.random() * 78);
    asphBCtx.fillStyle = `rgb(${relief},${relief},${relief})`;
    asphBCtx.fillRect(x, y, 1, 1);
    const rough = 128 + Math.floor(Math.random() * 70);
    asphRCtx.fillStyle = `rgb(${rough},${rough},${rough})`;
    asphRCtx.fillRect(x, y, 1, 1);
  }

  // Oil stains: dark, slightly glossy spots.
  for (let i = 0; i < 14; i++) {
    const x = Math.random() * ASPHALT;
    const y = Math.random() * ASPHALT;
    const r = 26 + Math.random() * 90;
    const grad = asphDCtx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(6,8,11,0.34)');
    grad.addColorStop(0.7, 'rgba(8,10,14,0.16)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    asphDCtx.fillStyle = grad;
    asphDCtx.fillRect(x - r, y - r, r * 2, r * 2);

    const roughGrad = asphRCtx.createRadialGradient(x, y, 0, x, y, r);
    roughGrad.addColorStop(0, 'rgba(90,90,90,0.5)');
    roughGrad.addColorStop(1, 'rgba(90,90,90,0)');
    asphRCtx.fillStyle = roughGrad;
    asphRCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Rain-slicked puddle sheets: near-black roughness (mirror-smooth water)
  // with a faint blue sheen so streetlights streak across the asphalt.
  for (let i = 0; i < 30; i++) {
    const x = Math.random() * ASPHALT;
    const y = Math.random() * ASPHALT;
    const rw = 70 + Math.random() * 260;
    const rh = 16 + Math.random() * 54;
    const angle = (Math.random() - 0.5) * 0.4;
    [asphDCtx, asphRCtx, asphBCtx].forEach((targetCtx) => {
      targetCtx.save();
      targetCtx.translate(x, y);
      targetCtx.rotate(angle);
      const grad = targetCtx.createRadialGradient(0, 0, 2, 0, 0, rw);
      if (targetCtx === asphDCtx) {
        grad.addColorStop(0, 'rgba(44,60,92,0.30)');
        grad.addColorStop(0.65, 'rgba(20,28,44,0.18)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
      } else if (targetCtx === asphRCtx) {
        grad.addColorStop(0, 'rgba(16,16,16,0.95)');
        grad.addColorStop(0.7, 'rgba(34,34,34,0.7)');
        grad.addColorStop(1, 'rgba(34,34,34,0)');
      } else {
        grad.addColorStop(0, 'rgba(128,128,128,0.5)');
        grad.addColorStop(1, 'rgba(128,128,128,0)');
      }
      targetCtx.fillStyle = grad;
      targetCtx.scale(1, rh / rw);
      targetCtx.beginPath();
      targetCtx.arc(0, 0, rw, 0, Math.PI * 2);
      targetCtx.fill();
      targetCtx.restore();
    });
  }

  // Tar-sealed cracks - wide dark scar with a thin recessed centre line.
  for (let c = 0; c < 24; c++) {
    let cx = Math.random() * ASPHALT;
    let cy = Math.random() * ASPHALT;
    const points: [number, number][] = [[cx, cy]];
    for (let seg = 0; seg < 7; seg++) {
      cx += (Math.random() - 0.5) * 110;
      cy += (Math.random() - 0.5) * 110;
      points.push([cx, cy]);
    }
    const stroke = (ctx: CanvasRenderingContext2D, style: string, width: number) => {
      ctx.strokeStyle = style;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for (let p = 1; p < points.length; p++) ctx.lineTo(points[p][0], points[p][1]);
      ctx.stroke();
    };
    stroke(asphDCtx, 'rgba(10,13,17,0.28)', 7);
    stroke(asphDCtx, 'rgba(6,8,11,0.7)', 2.2);
    stroke(asphBCtx, 'rgba(70,70,70,0.5)', 8);
    stroke(asphBCtx, 'rgba(40,40,40,0.85)', 3);
    stroke(asphRCtx, 'rgba(228,228,228,0.5)', 6);
  }

  const asphaltMap = reg(makeTex(asphD, true, 3, 2, maxAniso));
  const asphaltRoughness = reg(makeTex(asphR, false, 3, 2, maxAniso));
  const asphaltBump = reg(makeTex(asphB, false, 3, 2, maxAniso));

  // 2. CONCRETE SIDEWALK WITH EXPANSION JOINTS
  const SIDEWALK = 1024;
  const [sideD, sideDCtx] = createCanvas(SIDEWALK, SIDEWALK);
  const [sideB, sideBCtx] = createCanvas(SIDEWALK, SIDEWALK);
  sideDCtx.fillStyle = '#878d95';
  sideDCtx.fillRect(0, 0, SIDEWALK, SIDEWALK);
  sideBCtx.fillStyle = '#a0a0a0';
  sideBCtx.fillRect(0, 0, SIDEWALK, SIDEWALK);

  // Slab-to-slab tonal variation.
  for (let sy = 0; sy < SIDEWALK; sy += 256) {
    for (let sx = 0; sx < SIDEWALK; sx += 256) {
      const shade = Math.random() * 0.05 - 0.025;
      sideDCtx.fillStyle = shade > 0
        ? `rgba(255,255,255,${shade})`
        : `rgba(0,0,0,${-shade})`;
      sideDCtx.fillRect(sx, sy, 256, 256);
    }
  }

  for (let i = 0; i < 17000; i++) {
    const x = Math.random() * SIDEWALK;
    const y = Math.random() * SIDEWALK;
    const v = 104 + Math.floor(Math.random() * 40);
    sideDCtx.fillStyle = `rgba(${v},${v + 2},${v + 6},${0.3 + Math.random() * 0.3})`;
    sideDCtx.fillRect(x, y, Math.random() < 0.85 ? 2 : 3, Math.random() < 0.85 ? 2 : 3);
    const b = 125 + Math.floor(Math.random() * 70);
    sideBCtx.fillStyle = `rgb(${b},${b},${b})`;
    sideBCtx.fillRect(x, y, 2, 2);
  }

  // Grime and leaf-stain blooms.
  for (let i = 0; i < 26; i++) {
    const x = Math.random() * SIDEWALK;
    const y = Math.random() * SIDEWALK;
    const r = 24 + Math.random() * 80;
    const grad = sideDCtx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, 'rgba(58,62,68,0.12)');
    grad.addColorStop(1, 'rgba(58,62,68,0)');
    sideDCtx.fillStyle = grad;
    sideDCtx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Hairline cracks.
  for (let c = 0; c < 10; c++) {
    let cx = Math.random() * SIDEWALK;
    let cy = Math.random() * SIDEWALK;
    sideDCtx.strokeStyle = 'rgba(58,62,68,0.5)';
    sideDCtx.lineWidth = 1.6;
    sideDCtx.beginPath();
    sideDCtx.moveTo(cx, cy);
    for (let seg = 0; seg < 6; seg++) {
      cx += (Math.random() - 0.5) * 60;
      cy += (Math.random() - 0.5) * 60;
      sideDCtx.lineTo(cx, cy);
    }
    sideDCtx.stroke();
  }

  // Deep expansion joints: shadow groove with a lit lip on one side.
  for (let p = 0; p <= SIDEWALK; p += 256) {
    sideDCtx.strokeStyle = '#4a5058';
    sideDCtx.lineWidth = 8;
    sideDCtx.beginPath();
    sideDCtx.moveTo(p, 0); sideDCtx.lineTo(p, SIDEWALK);
    sideDCtx.moveTo(0, p); sideDCtx.lineTo(SIDEWALK, p);
    sideDCtx.stroke();

    sideDCtx.strokeStyle = 'rgba(210,216,224,0.4)';
    sideDCtx.lineWidth = 2;
    sideDCtx.beginPath();
    sideDCtx.moveTo(p + 5, 0); sideDCtx.lineTo(p + 5, SIDEWALK);
    sideDCtx.moveTo(0, p + 5); sideDCtx.lineTo(SIDEWALK, p + 5);
    sideDCtx.stroke();

    sideBCtx.strokeStyle = '#3c3c3c';
    sideBCtx.lineWidth = 10;
    sideBCtx.beginPath();
    sideBCtx.moveTo(p, 0); sideBCtx.lineTo(p, SIDEWALK);
    sideBCtx.moveTo(0, p); sideBCtx.lineTo(SIDEWALK, p);
    sideBCtx.stroke();

    sideBCtx.strokeStyle = '#d8d8d8';
    sideBCtx.lineWidth = 2;
    sideBCtx.beginPath();
    sideBCtx.moveTo(p + 6, 0); sideBCtx.lineTo(p + 6, SIDEWALK);
    sideBCtx.moveTo(0, p + 6); sideBCtx.lineTo(SIDEWALK, p + 6);
    sideBCtx.stroke();
  }
  const sidewalkMap = reg(makeTex(sideD, true, 6, 2, maxAniso));
  const sidewalkBump = reg(makeTex(sideB, false, 6, 2, maxAniso));

  // 3. CLASSICAL LIMESTONE BANK FACADE
  const STONE = 1024;
  const [limeD, limeDCtx] = createCanvas(STONE, STONE);
  const [limeR, limeRCtx] = createCanvas(STONE, STONE);
  const [limeB, limeBCtx] = createCanvas(STONE, STONE);

  limeDCtx.fillStyle = '#6d7278';
  limeDCtx.fillRect(0, 0, STONE, STONE);
  limeRCtx.fillStyle = '#c8c8c8';
  limeRCtx.fillRect(0, 0, STONE, STONE);
  limeBCtx.fillStyle = '#585858';
  limeBCtx.fillRect(0, 0, STONE, STONE);

  const stoneH = 205;
  const stoneW = 256;
  for (let row = 0; row < 5; row++) {
    const off = (row % 2) * (stoneW / 2);
    for (let col = -1; col < 5; col++) {
      const bx = col * stoneW + off;
      const by = row * stoneH;
      const v = 166 + Math.floor((Math.random() - 0.5) * 22);
      limeDCtx.fillStyle = `rgb(${v},${v - 4},${v - 11})`;
      limeDCtx.fillRect(bx + 4, by + 4, stoneW - 8, stoneH - 8);
      limeDCtx.fillStyle = 'rgba(255,255,255,0.13)';
      limeDCtx.fillRect(bx + 4, by + 4, stoneW - 8, 5);
      limeDCtx.fillStyle = 'rgba(0,0,0,0.1)';
      limeDCtx.fillRect(bx + 4, by + stoneH - 9, stoneW - 8, 5);

      limeRCtx.fillStyle = `rgb(${188 + Math.floor(Math.random() * 40)},${188 + Math.floor(Math.random() * 40)},${188 + Math.floor(Math.random() * 40)})`;
      limeRCtx.fillRect(bx + 4, by + 4, stoneW - 8, stoneH - 8);

      limeBCtx.fillStyle = `rgb(${168 + Math.floor(Math.random() * 30)},168,168)`;
      limeBCtx.fillRect(bx + 4, by + 4, stoneW - 8, stoneH - 8);

      limeDCtx.strokeStyle = 'rgba(58,64,72,0.45)';
      limeDCtx.lineWidth = 2.5;
      limeDCtx.strokeRect(bx + 2, by + 2, stoneW - 4, stoneH - 4);
      limeBCtx.strokeStyle = 'rgb(46,46,46)';
      limeBCtx.lineWidth = 3;
      limeBCtx.strokeRect(bx + 2, by + 2, stoneW - 4, stoneH - 4);
    }
  }

  // Grain, chipped pits and vertical weather streaking.
  for (let i = 0; i < 19000; i++) {
    const x = Math.random() * STONE;
    const y = Math.random() * STONE;
    const grain = 135 + Math.floor(Math.random() * 74);
    limeDCtx.fillStyle = `rgba(${grain},${grain - 2},${grain - 5},0.16)`;
    limeDCtx.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2);
    const relief = 145 + Math.floor(Math.random() * 90);
    limeBCtx.fillStyle = `rgb(${relief},${relief},${relief})`;
    limeBCtx.fillRect(x, y, 1, 1);
  }
  for (let i = 0; i < 80; i++) {
    const wx = Math.random() * STONE;
    const wy = Math.random() * 640;
    limeDCtx.fillStyle = `rgba(50,54,60,${0.04 + Math.random() * 0.07})`;
    limeDCtx.fillRect(wx, wy, 3 + Math.random() * 9, 60 + Math.random() * 180);
  }
  const sootGrad = limeDCtx.createLinearGradient(0, STONE - 210, 0, STONE);
  sootGrad.addColorStop(0, 'rgba(40,44,50,0)');
  sootGrad.addColorStop(1, 'rgba(40,44,50,0.16)');
  limeDCtx.fillStyle = sootGrad;
  limeDCtx.fillRect(0, STONE - 210, STONE, 210);

  const limestoneMap = reg(makeTex(limeD, true, 2, 2, maxAniso));
  const limestoneRoughness = reg(makeTex(limeR, false, 2, 2, maxAniso));
  const limestoneBump = reg(makeTex(limeB, false, 2, 2, maxAniso));

  // 4. BRUSHED STAINLESS-STEEL VAULT DOOR
  const VAULT = 1024;
  const [vdD, vdDCtx] = createCanvas(VAULT, VAULT);
  const [vdR, vdRCtx] = createCanvas(VAULT, VAULT);
  const [vdB, vdBCtx] = createCanvas(VAULT, VAULT);
  const cV = VAULT / 2;

  const radial = vdDCtx.createRadialGradient(cV, cV, 20, cV, cV, cV);
  radial.addColorStop(0, '#e6ecf2');
  radial.addColorStop(0.52, '#9ba8b5');
  radial.addColorStop(0.83, '#66727f');
  radial.addColorStop(1, '#2f3944');
  vdDCtx.fillStyle = radial;
  vdDCtx.fillRect(0, 0, VAULT, VAULT);

  vdRCtx.fillStyle = '#4a4a4a';
  vdRCtx.fillRect(0, 0, VAULT, VAULT);
  vdBCtx.fillStyle = '#8e8e8e';
  vdBCtx.fillRect(0, 0, VAULT, VAULT);

  // Lathe-brushed circular grain.
  for (let i = 0; i < 700; i++) {
    const radius = 24 + Math.random() * (cV - 30);
    const start = Math.random() * Math.PI * 2;
    const span = 0.15 + Math.random() * 1.6;
    const light = Math.random() > 0.5;
    vdDCtx.strokeStyle = light
      ? `rgba(248,250,252,${0.02 + Math.random() * 0.04})`
      : `rgba(15,23,32,${0.02 + Math.random() * 0.04})`;
    vdDCtx.lineWidth = 1;
    vdDCtx.beginPath();
    vdDCtx.arc(cV, cV, radius, start, start + span);
    vdDCtx.stroke();

    vdRCtx.strokeStyle = light ? 'rgba(120,120,120,0.25)' : 'rgba(60,60,60,0.25)';
    vdRCtx.beginPath();
    vdRCtx.arc(cV, cV, radius, start, start + span);
    vdRCtx.stroke();
  }

  // Concentric machined rings.
  [150, 270, 380, 452, 492].forEach((radius, idx) => {
    vdDCtx.strokeStyle = idx % 2 === 0 ? 'rgba(30,41,59,0.6)' : 'rgba(248,250,252,0.45)';
    vdDCtx.lineWidth = 5;
    vdDCtx.beginPath();
    vdDCtx.arc(cV, cV, radius, 0, Math.PI * 2);
    vdDCtx.stroke();

    vdBCtx.strokeStyle = idx % 2 === 0 ? '#2c2c2c' : '#e2e2e2';
    vdBCtx.lineWidth = 6;
    vdBCtx.beginPath();
    vdBCtx.arc(cV, cV, radius, 0, Math.PI * 2);
    vdBCtx.stroke();
  });

  // 16 locking bolts around the rim.
  for (let b = 0; b < 16; b++) {
    const a = (b / 16) * Math.PI * 2;
    const bx = cV + Math.cos(a) * 400;
    const by = cV + Math.sin(a) * 400;
    const boltGrad = vdDCtx.createRadialGradient(bx - 4, by - 4, 2, bx, by, 20);
    boltGrad.addColorStop(0, '#f1f5f9');
    boltGrad.addColorStop(1, '#8c98a6');
    vdDCtx.fillStyle = boltGrad;
    vdDCtx.beginPath();
    vdDCtx.arc(bx, by, 19, 0, Math.PI * 2);
    vdDCtx.fill();
    vdDCtx.strokeStyle = '#1e293b';
    vdDCtx.lineWidth = 3;
    vdDCtx.stroke();

    vdBCtx.fillStyle = '#ffffff';
    vdBCtx.beginPath();
    vdBCtx.arc(bx, by, 20, 0, Math.PI * 2);
    vdBCtx.fill();
  }

  // Central hub plate.
  const hubGrad = vdDCtx.createRadialGradient(cV - 8, cV - 8, 4, cV, cV, 74);
  hubGrad.addColorStop(0, '#c3ccd6');
  hubGrad.addColorStop(1, '#4d5763');
  vdDCtx.fillStyle = hubGrad;
  vdDCtx.beginPath();
  vdDCtx.arc(cV, cV, 74, 0, Math.PI * 2);
  vdDCtx.fill();
  vdDCtx.strokeStyle = 'rgba(15,23,42,0.8)';
  vdDCtx.lineWidth = 4;
  vdDCtx.stroke();
  for (let b = 0; b < 8; b++) {
    const a = (b / 8) * Math.PI * 2;
    vdDCtx.fillStyle = '#d7dee6';
    vdDCtx.beginPath();
    vdDCtx.arc(cV + Math.cos(a) * 48, cV + Math.sin(a) * 48, 6, 0, Math.PI * 2);
    vdDCtx.fill();
  }

  const vaultDoorMap = reg(makeTex(vdD, true, 1, 1, maxAniso));
  const vaultDoorRoughness = reg(makeTex(vdR, false, 1, 1, maxAniso));
  const vaultDoorBump = reg(makeTex(vdB, false, 1, 1, maxAniso));

  // 5. WEATHERED RED/BROWN BRICK STOREFRONT
  const BRICK = 1024;
  const [brD, brDCtx] = createCanvas(BRICK, BRICK);
  const [brB, brBCtx] = createCanvas(BRICK, BRICK);
  brDCtx.fillStyle = '#8f8577';
  brDCtx.fillRect(0, 0, BRICK, BRICK);
  brBCtx.fillStyle = '#404040';
  brBCtx.fillRect(0, 0, BRICK, BRICK);

  const brickPalette: [number, number, number][] = [
    [145, 60, 45],
    [124, 52, 41],
    [158, 78, 58],
    [112, 47, 37],
    [132, 68, 52],
  ];
  const bH = 128;
  const bW = 128;
  for (let r = 0; r < 8; r++) {
    const off = (r % 2) * (bW / 2);
    for (let c = -1; c < 9; c++) {
      const [pr, pg, pb] = brickPalette[Math.floor(Math.random() * brickPalette.length)];
      const shade = Math.floor((Math.random() - 0.5) * 26);
      const bx = c * bW + off;
      const by = r * bH;
      brDCtx.fillStyle = `rgb(${pr + shade}, ${pg + Math.floor(shade * 0.5)}, ${pb + Math.floor(shade * 0.4)})`;
      brDCtx.fillRect(bx + 5, by + 4, bW - 10, bH - 9);
      brDCtx.fillStyle = 'rgba(255,255,255,0.08)';
      brDCtx.fillRect(bx + 5, by + 4, bW - 10, 4);
      brDCtx.fillStyle = 'rgba(0,0,0,0.2)';
      brDCtx.fillRect(bx + 5, by + bH - 9, bW - 10, 4);

      brBCtx.fillStyle = `rgb(${176 + shade}, ${176 + shade}, ${176 + shade})`;
      brBCtx.fillRect(bx + 5, by + 4, bW - 10, bH - 9);
      brBCtx.strokeStyle = '#303030';
      brBCtx.lineWidth = 2;
      brBCtx.strokeRect(bx + 5, by + 4, bW - 10, bH - 9);
    }
  }

  // Mortar grain and efflorescence.
  for (let i = 0; i < 13000; i++) {
    const x = Math.random() * BRICK;
    const y = Math.random() * BRICK;
    const v = 110 + Math.floor(Math.random() * 45);
    brDCtx.fillStyle = `rgba(${v},${v - 4},${v - 10},0.18)`;
    brDCtx.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2);
    const b = 120 + Math.floor(Math.random() * 60);
    brBCtx.fillStyle = `rgb(${b},${b},${b})`;
    brBCtx.fillRect(x, y, 1, 1);
  }
  for (let i = 0; i < 2200; i++) {
    brDCtx.fillStyle = `rgba(232,226,214,${0.03 + Math.random() * 0.05})`;
    brDCtx.fillRect(Math.random() * BRICK, Math.random() * BRICK, 1 + Math.random() * 3, 1 + Math.random() * 3);
  }

  // Soot and water weathering bands.
  for (let i = 0; i < 5; i++) {
    const wx = Math.random() * BRICK;
    const grad = brDCtx.createLinearGradient(wx, 0, wx + 140, 0);
    grad.addColorStop(0, 'rgba(40,30,26,0)');
    grad.addColorStop(0.5, 'rgba(40,30,26,0.12)');
    grad.addColorStop(1, 'rgba(40,30,26,0)');
    brDCtx.fillStyle = grad;
    brDCtx.fillRect(wx - 20, 0, 180, BRICK);
  }
  const brickBaseSoot = brDCtx.createLinearGradient(0, BRICK - 220, 0, BRICK);
  brickBaseSoot.addColorStop(0, 'rgba(32,26,22,0)');
  brickBaseSoot.addColorStop(1, 'rgba(32,26,22,0.2)');
  brDCtx.fillStyle = brickBaseSoot;
  brDCtx.fillRect(0, BRICK - 220, BRICK, 220);

  const brickMap = reg(makeTex(brD, true, 3, 2, maxAniso));
  const brickBump = reg(makeTex(brB, false, 3, 2, maxAniso));

  // 6. STOREFRONT GLASS WITH WARM INTERIOR DEPTH
  const [winD, winDCtx] = createCanvas(512, 512);
  const [winE, winECtx] = createCanvas(512, 512);
  const wGrad = winDCtx.createLinearGradient(0, 0, 0, 512);
  wGrad.addColorStop(0, '#ffe9b5');
  wGrad.addColorStop(0.55, '#f2c46e');
  wGrad.addColorStop(1, '#8a5a1d');
  winDCtx.fillStyle = wGrad;
  winDCtx.fillRect(0, 0, 512, 512);
  winECtx.fillStyle = wGrad;
  winECtx.fillRect(0, 0, 512, 512);

  // Hot amber interior pool so the lit windows carry at night.
  const emberGlow = winECtx.createRadialGradient(168, 176, 8, 180, 210, 330);
  emberGlow.addColorStop(0, 'rgba(255,240,196,0.55)');
  emberGlow.addColorStop(0.55, 'rgba(255,186,92,0.22)');
  emberGlow.addColorStop(1, 'rgba(255,150,50,0)');
  winECtx.fillStyle = emberGlow;
  winECtx.fillRect(0, 0, 512, 512);

  // Interior depth: ceiling shadow, shelves, hanging lamp, counter silhouette.
  winDCtx.fillStyle = 'rgba(42,26,10,0.5)';
  winDCtx.fillRect(0, 0, 512, 54);
  winECtx.fillStyle = 'rgba(60,36,12,0.45)';
  winECtx.fillRect(0, 0, 512, 54);
  [150, 232, 314].forEach((sy) => {
    winDCtx.fillStyle = 'rgba(66,38,12,0.4)';
    winDCtx.fillRect(34, sy, 444, 13);
    winDCtx.fillStyle = 'rgba(255,226,160,0.22)';
    winDCtx.fillRect(34, sy - 2, 444, 2);
    winECtx.fillStyle = 'rgba(92,54,18,0.42)';
    winECtx.fillRect(34, sy, 444, 13);
  });
  const lampGlow = winDCtx.createRadialGradient(112, 76, 2, 112, 76, 46);
  lampGlow.addColorStop(0, 'rgba(255,250,224,0.95)');
  lampGlow.addColorStop(1, 'rgba(255,250,224,0)');
  winDCtx.fillStyle = lampGlow;
  winDCtx.fillRect(60, 28, 104, 104);
  winECtx.fillStyle = '#fffbe8';
  winECtx.beginPath();
  winECtx.arc(112, 76, 9, 0, Math.PI * 2);
  winECtx.fill();
  winDCtx.fillStyle = 'rgba(46,28,10,0.5)';
  winDCtx.fillRect(24, 402, 464, 86);
  winECtx.fillStyle = 'rgba(52,30,10,0.7)';
  winECtx.fillRect(24, 402, 464, 86);

  // Faint angled reflection highlights.
  winDCtx.save();
  winDCtx.globalAlpha = 0.1;
  winDCtx.fillStyle = '#ffffff';
  winDCtx.rotate(-0.5);
  winDCtx.fillRect(-220, 120, 130, 700);
  winDCtx.fillRect(60, 120, 60, 700);
  winDCtx.restore();

  // Mullions (dark wood/metal crossbars).
  winDCtx.fillStyle = '#1e293b';
  winECtx.fillStyle = '#000000';
  [winDCtx, winECtx].forEach((ctx) => {
    ctx.fillRect(0, 0, 512, 22);
    ctx.fillRect(0, 490, 512, 22);
    ctx.fillRect(0, 0, 22, 512);
    ctx.fillRect(490, 0, 22, 512);
    ctx.fillRect(248, 0, 16, 512);
    ctx.fillRect(0, 248, 512, 16);
  });
  const windowMap = reg(makeTex(winD, true, 1, 1, maxAniso));
  const windowEmissive = reg(makeTex(winE, true, 1, 1, maxAniso));

  // 7. CRISP RED-AND-WHITE STRIPED AWNING
  const [awnD, awnDCtx] = createCanvas(512, 128);
  for (let x = 0; x < 512; x += 32) {
    const isRed = (x / 32) % 2 === 0;
    awnDCtx.fillStyle = isRed ? '#dc2626' : '#f8fafc';
    awnDCtx.fillRect(x, 0, 32, 128);
    awnDCtx.fillStyle = 'rgba(0,0,0,0.08)';
    awnDCtx.fillRect(x + 28, 0, 4, 128);
  }
  const awningMap = reg(makeTex(awnD, true, 2, 1, maxAniso));

  // 8. SUBTLE ROAD-ENTRY CHEVRONS (no floor text)
  const [tzC, tzCtx] = createCanvas(512, 1024);
  tzCtx.clearRect(0, 0, 512, 1024);
  const drawChevron = (cx: number, cy: number, size: number) => {
    tzCtx.strokeStyle = 'rgba(226,232,240,0.34)';
    tzCtx.lineWidth = 13;
    tzCtx.lineCap = 'round';
    tzCtx.lineJoin = 'round';
    tzCtx.beginPath();
    tzCtx.moveTo(cx + size, cy - size * 0.72);
    tzCtx.lineTo(cx, cy);
    tzCtx.lineTo(cx + size, cy + size * 0.72);
    tzCtx.stroke();
  };
  [120, 320, 520, 720, 920].forEach((y) => {
    drawChevron(256, y, 74);
  });
  // Faint dashed lane edge along the spawn strip.
  tzCtx.strokeStyle = 'rgba(203,213,225,0.16)';
  tzCtx.lineWidth = 5;
  tzCtx.setLineDash([30, 34]);
  [64, 448].forEach((x) => {
    tzCtx.beginPath();
    tzCtx.moveTo(x, 0);
    tzCtx.lineTo(x, 1024);
    tzCtx.stroke();
  });
  tzCtx.setLineDash([]);
  // Worn paint flecks.
  tzCtx.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 620; i++) {
    tzCtx.fillStyle = `rgba(0,0,0,${0.25 + Math.random() * 0.5})`;
    tzCtx.fillRect(Math.random() * 512, Math.random() * 1024, 1 + Math.random() * 5, 1 + Math.random() * 5);
  }
  tzCtx.globalCompositeOperation = 'source-over';
  const theftZoneMap = reg(makeTex(tzC, true, 1, 1, maxAniso));

  // 9. SUBTLE TILE FILL GRADIENT (kept for compatibility)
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

  // 11. GRID TILE SURFACE (dark navy-slate slab with a crisp hairline border)
  const [tileD, tileDCtx] = createCanvas(512, 512);
  const [tileR, tileRCtx] = createCanvas(512, 512);
  const [tileB, tileBCtx] = createCanvas(512, 512);
  tileDCtx.fillStyle = '#1f2735';
  tileDCtx.fillRect(0, 0, 512, 512);
  tileRCtx.fillStyle = '#c2c2c2';
  tileRCtx.fillRect(0, 0, 512, 512);
  tileBCtx.fillStyle = '#808080';
  tileBCtx.fillRect(0, 0, 512, 512);

  // Centre wear band and edge shading.
  const tileWear = tileDCtx.createLinearGradient(0, 130, 0, 382);
  tileWear.addColorStop(0, 'rgba(18,22,28,0)');
  tileWear.addColorStop(0.5, 'rgba(18,22,28,0.16)');
  tileWear.addColorStop(1, 'rgba(18,22,28,0)');
  tileDCtx.fillStyle = tileWear;
  tileDCtx.fillRect(0, 130, 512, 252);
  ['rgba(8,10,14,0.12)', 'rgba(8,10,14,0.12)', 'rgba(8,10,14,0.12)', 'rgba(8,10,14,0.12)'].forEach((color, idx) => {
    const grad = idx < 2
      ? tileDCtx.createLinearGradient(0, idx === 0 ? 0 : 512, 0, idx === 0 ? 44 : 468)
      : tileDCtx.createLinearGradient(idx === 2 ? 0 : 512, 0, idx === 2 ? 44 : 468, 0);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(8,10,14,0)');
    tileDCtx.fillStyle = grad;
    if (idx < 2) tileDCtx.fillRect(0, idx === 0 ? 0 : 468, 512, 44);
    else tileDCtx.fillRect(idx === 2 ? 0 : 468, 0, 44, 512);
  });

  for (let i = 0; i < 7000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 30 + Math.floor(Math.random() * 38);
    tileDCtx.fillStyle = `rgba(${v},${v + 5},${v + 18},${0.25 + Math.random() * 0.3})`;
    tileDCtx.fillRect(x, y, Math.random() < 0.85 ? 1 : 2, Math.random() < 0.85 ? 1 : 2);
    const b = 104 + Math.floor(Math.random() * 76);
    tileBCtx.fillStyle = `rgb(${b},${b},${b})`;
    tileBCtx.fillRect(x, y, 1, 1);
    const r = 150 + Math.floor(Math.random() * 60);
    tileRCtx.fillStyle = `rgb(${r},${r},${r})`;
    tileRCtx.fillRect(x, y, 1, 1);
  }

  // Crisp, low-contrast border: faint moonlit lip plus a soft inner groove.
  tileDCtx.strokeStyle = 'rgba(148,170,205,0.3)';
  tileDCtx.lineWidth = 9;
  tileDCtx.strokeRect(6, 6, 500, 500);
  tileDCtx.strokeStyle = 'rgba(8,11,17,0.45)';
  tileDCtx.lineWidth = 4;
  tileDCtx.strokeRect(17, 17, 478, 478);

  tileBCtx.strokeStyle = '#c6c6c6';
  tileBCtx.lineWidth = 14;
  tileBCtx.strokeRect(6, 6, 500, 500);
  tileBCtx.strokeStyle = '#565656';
  tileBCtx.lineWidth = 5;
  tileBCtx.strokeRect(20, 20, 472, 472);

  tileRCtx.strokeStyle = '#c4c4c4';
  tileRCtx.lineWidth = 12;
  tileRCtx.strokeRect(6, 6, 500, 500);
  const tileMap = reg(makeTex(tileD, true, 1, 1, maxAniso));
  const tileRoughness = reg(makeTex(tileR, false, 1, 1, maxAniso));
  const tileBump = reg(makeTex(tileB, false, 1, 1, maxAniso));

  // 12. SOFT RADIAL CONTACT SHADOW
  const [csC, csCtx] = createCanvas(256, 256);
  const csGrad = csCtx.createRadialGradient(128, 128, 8, 128, 128, 126);
  csGrad.addColorStop(0, 'rgba(0,0,0,0.6)');
  csGrad.addColorStop(0.5, 'rgba(0,0,0,0.34)');
  csGrad.addColorStop(0.82, 'rgba(0,0,0,0.1)');
  csGrad.addColorStop(1, 'rgba(0,0,0,0)');
  csCtx.fillStyle = csGrad;
  csCtx.fillRect(0, 0, 256, 256);
  const contactShadowMap = reg(makeTex(csC, false, 1, 1, maxAniso));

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
    tileMap,
    tileRoughness,
    tileBump,
    contactShadowMap,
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
