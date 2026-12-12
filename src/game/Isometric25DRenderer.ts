import {
  PlacedPoliceUnit,
  ActiveThief,
  DroppedFund,
  Projectile,
  PlantedC4,
  VisualBurst,
  PoliceUnitType,
  ThiefUnitType,
} from '../types';
import { POLICE_UNITS } from './constants';

interface ProjectedPoint {
  x: number;
  y: number;
  scale: number;
  depth: number;
}

export class Isometric25DRenderer {
  private container: HTMLDivElement;
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private animationFrameId: number = 0;
  private disposed = false;

  private lightingMode: 'daylight' | 'dusk' | 'rain' | 'night' | 'convoy' = 'daylight';
  private verticalFov = 36;
  private units: PlacedPoliceUnit[] = [];
  private thieves: ActiveThief[] = [];
  private drops: DroppedFund[] = [];
  private projectiles: Projectile[] = [];
  private c4s: PlantedC4[] = [];
  private bursts: VisualBurst[] = [];

  private hoverRow = -1;
  private hoverCol = -1;
  private selectedGhost: PoliceUnitType | null = null;
  private cursorRow = 2;
  private cursorCol = 4;
  private showCursor = false;

  private onTileClick?: (row: number, col: number) => void;
  private onTileRightClick?: (row: number, col: number) => void;
  private onDropClick?: (dropId: string) => void;

  // Camera parameters matching Three.js PerspectiveCamera(36, aspect, 0.1, 1000) at [-4.5, 11.5, 14.5] -> [0.5, 0.4, 0.2]
  private camPos = { x: -4.5, y: 11.5, z: 14.5 };
  private camTarget = { x: 0.5, y: 0.4, z: 0.2 };
  private camBasis = this.computeCameraBasis();

  constructor(container: HTMLDivElement) {
    this.container = container;
    this.canvas = document.createElement('canvas');
    this.canvas.style.width = '100%';
    this.canvas.style.height = '100%';
    this.canvas.style.display = 'block';
    this.resizeCanvas();
    this.ctx = this.canvas.getContext('2d')!;
    this.container.appendChild(this.canvas);

    this.canvas.addEventListener('mousemove', this.handleMouseMove);
    this.canvas.addEventListener('click', this.handleClick);
    this.canvas.addEventListener('contextmenu', this.handleContextMenu);
    window.addEventListener('resize', this.resizeCanvas);

    this.loop();
  }

  private computeCameraBasis() {
    const fx = this.camTarget.x - this.camPos.x;
    const fy = this.camTarget.y - this.camPos.y;
    const fz = this.camTarget.z - this.camPos.z;
    const fLen = Math.hypot(fx, fy, fz);
    const forward = { x: fx / fLen, y: fy / fLen, z: fz / fLen };

    // up = (0, 1, 0), right = forward x up
    const rx = forward.y * 0 - forward.z * 1;
    const ry = forward.z * 0 - forward.x * 0;
    const rz = forward.x * 1 - forward.y * 0;
    const rLen = Math.hypot(rx, ry, rz);
    const right = { x: rx / rLen, y: ry / rLen, z: rz / rLen };

    // trueUp = right x forward
    const up = {
      x: right.y * forward.z - right.z * forward.y,
      y: right.z * forward.x - right.x * forward.z,
      z: right.x * forward.y - right.y * forward.x,
    };

    return { forward, right, up };
  }

  private resizeCanvas = () => {
    if (this.disposed) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.verticalFov = Math.max(25, Math.min(36, (36 * 1.6) / (w / h)));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.floor(w * dpr);
    this.canvas.height = Math.floor(h * dpr);
  };

  private project(wx: number, wy: number, wz: number): ProjectedPoint {
    const w = this.canvas.width;
    const h = this.canvas.height;
    const dx = wx - this.camPos.x;
    const dy = wy - this.camPos.y;
    const dz = wz - this.camPos.z;

    const { forward, right, up } = this.camBasis;
    const cx = dx * right.x + dy * right.y + dz * right.z;
    const cy = dx * up.x + dy * up.y + dz * up.z;
    const cz = Math.max(0.5, dx * forward.x + dy * forward.y + dz * forward.z);

    const fovRad = (this.verticalFov * Math.PI) / 180;
    const f = (h * 0.5) / Math.tan(fovRad * 0.5);
    const scale = f / cz;

    return {
      x: w * 0.5 + cx * scale,
      y: h * 0.5 - cy * scale,
      scale,
      depth: cz,
    };
  }

  private screenToGround(clientX: number, clientY: number): { wx: number; wz: number } | null {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = this.canvas.width / rect.width;
    const sx = (clientX - rect.left) * dpr;
    const sy = (clientY - rect.top) * dpr;

    const w = this.canvas.width;
    const h = this.canvas.height;
    const fovRad = (this.verticalFov * Math.PI) / 180;
    const f = (h * 0.5) / Math.tan(fovRad * 0.5);

    const ndcX = (sx - w * 0.5) / f;
    const ndcY = (h * 0.5 - sy) / f;

    const { forward, right, up } = this.camBasis;
    const dirX = forward.x + right.x * ndcX + up.x * ndcY;
    const dirY = forward.y + right.y * ndcX + up.y * ndcY;
    const dirZ = forward.z + right.z * ndcX + up.z * ndcY;

    if (Math.abs(dirY) < 0.0001) return null;
    const t = -this.camPos.y / dirY;
    if (t <= 0) return null;

    return {
      wx: this.camPos.x + dirX * t,
      wz: this.camPos.z + dirZ * t,
    };
  }

  private screenToTile(clientX: number, clientY: number): { row: number; col: number } | null {
    const pt = this.screenToGround(clientX, clientY);
    if (!pt) return null;
    const col = Math.round(pt.wx / 2.0 + 4);
    const row = Math.round(pt.wz / 2.2 + 2);
    if (row >= 0 && row < 5 && col >= 0 && col < 9) {
      return { row, col };
    }
    return null;
  }

  public setLightingMode(mode: 'daylight' | 'dusk' | 'rain' | 'night' | 'convoy') {
    this.lightingMode = mode;
  }

  public setCallbacks(
    onTileClick: (row: number, col: number) => void,
    onDropClick: (dropId: string) => void,
    onTileRightClick?: (row: number, col: number) => void
  ) {
    this.onTileClick = onTileClick;
    this.onDropClick = onDropClick;
    this.onTileRightClick = onTileRightClick;
  }

  public setSelectedGhost(type: PoliceUnitType | null) {
    this.selectedGhost = type;
  }

  public updateCursor(row: number, col: number, visible: boolean) {
    this.cursorRow = row;
    this.cursorCol = col;
    this.showCursor = visible;
  }

  public getCursorPosition() {
    return { row: this.cursorRow, col: this.cursorCol };
  }

  public moveCursor(dRow: number, dCol: number) {
    this.cursorRow = Math.max(0, Math.min(4, this.cursorRow + dRow));
    this.cursorCol = Math.max(0, Math.min(8, this.cursorCol + dCol));
    this.showCursor = true;
  }

  public updateScene(
    units: PlacedPoliceUnit[],
    thieves: ActiveThief[],
    drops: DroppedFund[],
    projectiles: Projectile[],
    c4s: PlantedC4[] = [],
    bursts: VisualBurst[] = []
  ) {
    this.units = units;
    this.thieves = thieves;
    this.drops = drops;
    this.projectiles = projectiles;
    this.c4s = c4s;
    this.bursts = bursts;
  }

  private handleMouseMove = (e: MouseEvent) => {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = this.canvas.width / rect.width;
    const sx = (e.clientX - rect.left) * dpr;
    const sy = (e.clientY - rect.top) * dpr;

    for (const drop of this.drops) {
      const wx = (drop.col - 4) * 2.0;
      const wz = (drop.row - 2) * 2.2;
      const p = this.project(wx, 0.75, wz);
      const hitRadius = p.scale * 0.65;
      if (Math.hypot(sx - p.x, sy - p.y) <= hitRadius && this.onDropClick) {
        this.onDropClick(drop.id);
      }
    }

    const tile = this.screenToTile(e.clientX, e.clientY);
    if (tile) {
      this.hoverRow = tile.row;
      this.hoverCol = tile.col;
      this.canvas.style.cursor = 'pointer';
    } else {
      this.hoverRow = -1;
      this.hoverCol = -1;
      this.canvas.style.cursor = 'default';
    }
  };

  private handleClick = (e: MouseEvent) => {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = this.canvas.width / rect.width;
    const sx = (e.clientX - rect.left) * dpr;
    const sy = (e.clientY - rect.top) * dpr;

    // 1. Check floating golden Dispatch Badges first
    for (const drop of this.drops) {
      const wx = (drop.col - 4) * 2.0;
      const wz = (drop.row - 2) * 2.2;
      const p = this.project(wx, 0.75, wz);
      const hitRadius = p.scale * 0.65;
      if (Math.hypot(sx - p.x, sy - p.y) <= hitRadius && this.onDropClick) {
        this.onDropClick(drop.id);
        return;
      }
    }

    // 2. Otherwise check grid tile
    const tile = this.screenToTile(e.clientX, e.clientY);
    if (tile && this.onTileClick) {
      this.onTileClick(tile.row, tile.col);
    }
  };

  private handleContextMenu = (e: MouseEvent) => {
    e.preventDefault();
    const tile = this.screenToTile(e.clientX, e.clientY);
    if (tile && this.onTileRightClick) {
      this.onTileRightClick(tile.row, tile.col);
    }
  };

  private drawQuad(
    pts: [number, number, number][],
    fill: string,
    stroke?: string,
    lineWidth = 1
  ) {
    const ctx = this.ctx;
    const p = pts.map(([x, y, z]) => this.project(x, y, z));
    ctx.beginPath();
    ctx.moveTo(p[0].x, p[0].y);
    for (let i = 1; i < p.length; i++) ctx.lineTo(p[i].x, p[i].y);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  private drawBox(
    cx: number,
    cy: number,
    cz: number,
    w: number,
    h: number,
    d: number,
    topColor: string,
    frontColor: string,
    sideColor: string
  ) {
    const hw = w / 2;
    const hh = h / 2;
    const hd = d / 2;
    // Left/Right side visible depending on camera X = 0
    if (cx > 0) {
      this.drawQuad(
        [
          [cx - hw, cy + hh, cz - hd],
          [cx - hw, cy + hh, cz + hd],
          [cx - hw, cy - hh, cz + hd],
          [cx - hw, cy - hh, cz - hd],
        ],
        sideColor
      );
    } else {
      this.drawQuad(
        [
          [cx + hw, cy + hh, cz - hd],
          [cx + hw, cy + hh, cz + hd],
          [cx + hw, cy - hh, cz + hd],
          [cx + hw, cy - hh, cz - hd],
        ],
        sideColor
      );
    }
    // Front face (+z)
    this.drawQuad(
      [
        [cx - hw, cy + hh, cz + hd],
        [cx + hw, cy + hh, cz + hd],
        [cx + hw, cy - hh, cz + hd],
        [cx - hw, cy - hh, cz + hd],
      ],
      frontColor
    );
    // Top face (+y)
    this.drawQuad(
      [
        [cx - hw, cy + hh, cz - hd],
        [cx + hw, cy + hh, cz - hd],
        [cx + hw, cy + hh, cz + hd],
        [cx - hw, cy + hh, cz + hd],
      ],
      topColor
    );
  }

  private loop = () => {
    if (this.disposed) return;
    this.render(performance.now() * 0.001);
    this.animationFrameId = requestAnimationFrame(this.loop);
  };

  private render(t: number) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // 1. Sky / Atmosphere Backdrop
    const bgMap = {
      daylight: '#2b3b52',
      dusk: '#4a2b29',
      rain: '#243040',
      night: '#141c2f',
      convoy: '#3a1d24',
    };
    ctx.fillStyle = bgMap[this.lightingMode];
    ctx.fillRect(0, 0, w, h);

    // 2. Asphalt Street Ground & Sidewalks
    this.drawQuad(
      [
        [-18, 0, -14],
        [18, 0, -14],
        [18, 0, 10],
        [-18, 0, 10],
      ],
      '#2a303c'
    );

    // Sidewalks & Center Alley
    this.drawQuad(
      [
        [-15, 0.15, -11.5],
        [-1.8, 0.15, -11.5],
        [-1.8, 0.15, -5.6],
        [-15, 0.15, -5.6],
      ],
      '#787e88',
      '#525864',
      2
    );
    this.drawQuad(
      [
        [1.8, 0.15, -11.5],
        [16, 0.15, -11.5],
        [16, 0.15, -5.6],
        [1.8, 0.15, -5.6],
      ],
      '#787e88',
      '#525864',
      2
    );
    this.drawQuad(
      [
        [-1.8, 0.02, -13],
        [1.8, 0.02, -13],
        [1.8, 0.02, -5.6],
        [-1.8, 0.02, -5.6],
      ],
      '#242a35'
    );

    // 3. Top City Storefronts
    // Left Stone Annex
    this.drawBox(-7.8, 3.0, -10.5, 11.2, 6.0, 3.2, '#9ca3af', '#6b7280', '#4b5563');
    // Arched Door & Warm Windows
    this.drawBox(-5.8, 1.35, -8.85, 1.8, 2.5, 0.2, '#475569', '#78350f', '#451a03');
    [-9.8, -7.8, -3.5].forEach((wx) => {
      this.drawBox(wx, 1.85, -8.85, 1.0, 1.4, 0.15, '#fde68a', '#f59e0b', '#d97706');
      this.drawBox(wx, 4.3, -8.85, 1.0, 1.3, 0.15, '#fde68a', '#f59e0b', '#d97706');
    });
    // Yellow Hydrant & Blue Mailbox
    this.drawBox(-3.1, 0.55, -6.2, 0.35, 0.7, 0.35, '#fde047', '#eab308', '#ca8a04');
    this.drawBox(-2.3, 0.65, -6.2, 0.52, 0.9, 0.45, '#60a5fa', '#2563eb', '#1d4ed8');

    // Right Red Brick Storefront + Striped Awning + Crates + Streetlamp
    this.drawBox(8.2, 3.3, -10.5, 12.2, 6.6, 3.2, '#7f1d1d', '#6f322a', '#57241e');
    this.drawBox(6.4, 1.2, -8.85, 5.4, 2.2, 0.2, '#14532d', '#166534', '#14532d');
    this.drawBox(7.0, 1.3, -8.75, 2.2, 1.3, 0.15, '#fef08a', '#f59e0b', '#d97706');
    [4.5, 6.5, 8.6, 10.6].forEach((wx) => {
      this.drawBox(wx, 4.3, -8.85, 1.0, 1.3, 0.15, '#fde68a', '#f59e0b', '#d97706');
    });
    // Striped Awning
    for (let s = 0; s < 8; s++) {
      this.drawQuad(
        [
          [3.6 + s * 0.7, 2.55, -8.85],
          [4.3 + s * 0.7, 2.55, -8.85],
          [4.3 + s * 0.7, 2.15, -7.7],
          [3.6 + s * 0.7, 2.15, -7.7],
        ],
        s % 2 === 0 ? '#dc2626' : '#f8fafc'
      );
    }
    // Crates
    this.drawBox(10.5, 0.6, -7.5, 0.9, 0.85, 0.9, '#b45309', '#92400e', '#78350f');
    this.drawBox(11.4, 0.5, -7.8, 0.7, 0.65, 0.7, '#b45309', '#92400e', '#78350f');

    // 4. Yellow Outer Curb & 5x9 Cyan Playable Grid
    this.drawQuad(
      [
        [-9.2, 0.05, -5.65],
        [9.2, 0.05, -5.65],
        [9.2, 0.05, 5.65],
        [-9.2, 0.05, 5.65],
      ],
      'rgba(30, 41, 59, 0.5)',
      '#eab308',
      4
    );

    const occupied = new Set(this.units.map((u) => `${u.row},${u.col}`));
    for (let r = 0; r < 5; r++) {
      const rz = (r - 2) * 2.2;
      for (let c = 0; c < 9; c++) {
        const cx = (c - 4) * 2.0;
        const isHover = r === this.hoverRow && c === this.hoverCol;
        const isCursor = this.showCursor && r === this.cursorRow && c === this.cursorCol;

        let fill = (r + c) % 2 === 0 ? 'rgba(38, 52, 73, 0.88)' : 'rgba(30, 41, 59, 0.88)';
        let stroke = 'rgba(56, 189, 248, 0.75)';
        let lw = 1.6;

        if (isHover) {
          const isOcc = occupied.has(`${r},${c}`);
          fill =
            this.selectedGhost === 'shovel_tool'
              ? isOcc
                ? 'rgba(239, 68, 68, 0.45)'
                : 'rgba(100, 116, 139, 0.35)'
              : isOcc
              ? 'rgba(239, 68, 68, 0.45)'
              : 'rgba(34, 211, 238, 0.42)';
          stroke = '#7dd3fc';
          lw = 2.5;
        }
        if (isCursor) {
          stroke = '#facc15';
          lw = 3.2;
        }

        this.drawQuad(
          [
            [cx - 0.94, 0.06, rz - 1.04],
            [cx + 0.94, 0.06, rz - 1.04],
            [cx + 0.94, 0.06, rz + 1.04],
            [cx - 0.94, 0.06, rz + 1.04],
          ],
          fill,
          stroke,
          lw
        );
      }
    }

    // 5. Left Edge: Classical Stone Bank Building, 3 Vault Doors, Lasers, Flashing Sirens & 3 Dispatch Consoles
    this.drawBox(-11.2, 3.5, -0.2, 2.2, 7.0, 12.6, '#cbd5e1', '#64748b', '#94a3b8');
    [-3.5, 0.0, 3.5].forEach((vz) => {
      const vp = this.project(-9.9, 1.65, vz);
      const vr = vp.scale * 1.15;
      ctx.save();
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = Math.max(2, vp.scale * 0.08);
      ctx.beginPath();
      ctx.ellipse(vp.x, vp.y, vr * 0.62, vr, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Vault wheel spokes
      for (let s = 0; s < 4; s++) {
        const ang = (s * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(vp.x - Math.cos(ang) * vr * 0.42, vp.y - Math.sin(ang) * vr * 0.72);
        ctx.lineTo(vp.x + Math.cos(ang) * vr * 0.42, vp.y + Math.sin(ang) * vr * 0.72);
        ctx.stroke();
      }

      // Red laser trip-lines
      for (let l = 0; l < 3; l++) {
        const lp1 = this.project(-9.6, 0.7 + l * 0.65, vz - 1.2);
        const lp2 = this.project(-9.6, 0.7 + l * 0.65, vz + 1.2);
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.9)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(lp1.x, lp1.y);
        ctx.lineTo(lp2.x, lp2.y);
        ctx.stroke();
      }
      ctx.restore();
    });

    // Flashing Red/Blue Police Light Bars on Pillars
    const redPhase = Math.sin(t * 7.5) > 0;
    [-4.4, -1.8, 1.8, 4.4].forEach((pz, idx) => {
      const isRed = idx % 2 === 0;
      const active = isRed ? redPhase : !redPhase;
      const col = isRed ? '#ef4444' : '#3b82f6';
      this.drawBox(-9.8, 5.2, pz, 0.4, 0.25, 0.7, col, col, col);
      if (active) {
        const gp = this.project(-9.7, 5.2, pz);
        const grad = ctx.createRadialGradient(gp.x, gp.y, 2, gp.x, gp.y, gp.scale * 1.8);
        grad.addColorStop(0, isRed ? 'rgba(239,68,68,0.65)' : 'rgba(59,130,246,0.65)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(gp.x, gp.y, gp.scale * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // 3 Vault-side Dispatch Consoles with rotating dishes & cyan ground aura
    [-4.2, 0, 4.2].forEach((cz, idx) => {
      this.drawQuad(
        [
          [-9.9, 0.08, cz - 0.7],
          [-8.7, 0.08, cz - 0.7],
          [-8.7, 0.08, cz + 0.7],
          [-9.9, 0.08, cz + 0.7],
        ],
        'rgba(34, 211, 238, 0.25)',
        '#22d3ee',
        2
      );
      this.drawBox(-9.3, 0.45, cz, 0.75, 0.75, 0.85, '#f1f5f9', '#cbd5e1', '#94a3b8');
      this.drawBox(-9.2, 0.9, cz, 0.3, 0.42, 0.65, '#e2e8f0', '#22d3ee', '#0284c7');
      const dp = this.project(-9.35, 1.55, cz);
      ctx.save();
      ctx.translate(dp.x, dp.y);
      ctx.rotate(Math.sin(t * 2 + idx) * 0.4);
      ctx.fillStyle = '#f8fafc';
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, dp.scale * 0.36, Math.PI * 0.15, Math.PI * 0.85);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // 6. Right Edge: Red Chevrons, "THEFT IN PROGRESS", and Getaway Van
    for (let i = 0; i < 5; i++) {
      const cz = (i - 2) * 2.2;
      const p1 = this.project(10.0, 0.07, cz - 0.4);
      const p2 = this.project(9.45, 0.07, cz);
      const p3 = this.project(10.0, 0.07, cz + 0.4);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.lineTo(p3.x, p3.y);
      ctx.stroke();
    }
    const tp = this.project(11.3, 0.08, 0.3);
    ctx.save();
    ctx.fillStyle = '#f87171';
    ctx.font = `900 ${Math.max(12, Math.round(tp.scale * 0.42))}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('THEFT IN', tp.x, tp.y - 8);
    ctx.fillText('PROGRESS', tp.x, tp.y + tp.scale * 0.4);
    ctx.restore();

    // Parked 3D Dark Grey Getaway Van (Upper Right)
    this.drawBox(11.9, 1.25, -3.7, 3.6, 1.9, 2.1, '#475569', '#1e293b', '#334155');
    this.drawBox(9.8, 1.0, -3.7, 1.3, 1.45, 2.0, '#475569', '#1e293b', '#334155');
    this.drawBox(9.2, 1.25, -3.7, 0.25, 0.65, 1.75, '#0f172a', '#0f172a', '#1e293b');
    // Tires & Headlights
    [10.0, 12.8].forEach((wx) => {
      const wp = this.project(wx, 0.42, -2.65);
      ctx.fillStyle = '#090d16';
      ctx.beginPath();
      ctx.arc(wp.x, wp.y, wp.scale * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.arc(wp.x, wp.y, wp.scale * 0.22, 0, Math.PI * 2);
      ctx.fill();
    });
    const hl = this.project(9.1, 0.72, -3.1);
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(hl.x, hl.y, hl.scale * 0.16, 0, Math.PI * 2);
    ctx.fill();

    // 7. Depth-Sorted Entities (Units, Thieves, C4, Badges)
    type RenderItem = { depth: number; draw: () => void };
    const items: RenderItem[] = [];

    // Ghost Preview
    if (this.hoverRow >= 0 && this.hoverCol >= 0 && this.selectedGhost && this.selectedGhost !== 'shovel_tool') {
      if (!occupied.has(`${this.hoverRow},${this.hoverCol}`)) {
        const wx = (this.hoverCol - 4) * 2.0;
        const wz = (this.hoverRow - 2) * 2.2;
        const p = this.project(wx, 0.1, wz);
        items.push({
          depth: p.depth,
          draw: () => {
            ctx.save();
            ctx.globalAlpha = 0.5;
            this.drawPoliceCharacter(this.selectedGhost!, wx, wz, 100, 100, t, false);
            ctx.restore();
          },
        });
      }
    }

    this.units.forEach((u) => {
      const wx = (u.col - 4) * 2.0;
      const wz = (u.row - 2) * 2.2;
      const p = this.project(wx, 0.1, wz);
      const isRecoiling = Boolean(u.recoilUntil && performance.now() < u.recoilUntil);
      items.push({
        depth: p.depth,
        draw: () => this.drawPoliceCharacter(u.type, wx, wz, u.hp, u.maxHp, t, isRecoiling),
      });
    });

    this.thieves.forEach((th, idx) => {
      const wx = (th.x - 4) * 2.0;
      const wz = (th.row - 2) * 2.2;
      const p = this.project(wx, 0.1, wz);
      items.push({
        depth: p.depth,
        draw: () => this.drawThiefCharacter(th.type, wx, wz, th.hp, th.maxHp, t + idx),
      });
    });

    this.c4s.forEach((c4) => {
      const wx = (c4.col - 4) * 2.0;
      const wz = (c4.row - 2) * 2.2;
      const p = this.project(wx, 0.1, wz);
      items.push({
        depth: p.depth,
        draw: () => {
          this.drawBox(wx, 0.2, wz, 0.65, 0.26, 0.48, '#ef4444', '#b91c1c', '#991b1b');
          if (Math.sin(t * 14) > 0) {
            const lp = this.project(wx, 0.4, wz);
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(lp.x, lp.y, lp.scale * 0.1, 0, Math.PI * 2);
            ctx.fill();
          }
        },
      });
    });

    this.drops.forEach((d) => {
      const wx = (d.col - 4) * 2.0;
      const wz = (d.row - 2) * 2.2;
      const p = this.project(wx, 0.75, wz);
      items.push({
        depth: p.depth,
        draw: () => this.drawDispatchBadge(wx, wz, t),
      });
    });

    // Painter's algorithm: farthest first
    items.sort((a, b) => b.depth - a.depth);
    items.forEach((item) => item.draw());

    // 8. Projectiles & Bursts
    this.projectiles.forEach((pr) => {
      const wx = (pr.x - 4) * 2.0;
      const wz = (pr.row - 2) * 2.2;
      let wy = 1.05;
      if (pr.isGrenade) {
        const total = Math.max(0.5, Math.abs(pr.targetX - pr.startX));
        const prog = Math.min(1, Math.max(0, Math.abs(pr.x - pr.startX) / total));
        wy = 1.0 + Math.sin(prog * Math.PI) * 1.6;
      }
      const pp = this.project(wx, wy, wz);
      ctx.save();
      if (pr.isGrenade) {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, pp.scale * 0.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (pr.isLaser) {
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = Math.max(4, pp.scale * 0.18);
        ctx.beginPath();
        ctx.moveTo(pp.x - pp.scale * 0.55, pp.y);
        ctx.lineTo(pp.x + pp.scale * 0.55, pp.y);
        ctx.stroke();
      } else {
        ctx.strokeStyle = pr.fromThief ? '#fb923c' : pr.color || '#38bdf8';
        ctx.lineWidth = Math.max(3, pp.scale * 0.1);
        ctx.beginPath();
        ctx.moveTo(pp.x - pp.scale * 0.35, pp.y);
        ctx.lineTo(pp.x + pp.scale * 0.35, pp.y);
        ctx.stroke();
      }
      ctx.restore();
    });

    const nowMs = performance.now();
    this.bursts.forEach((b) => {
      const age = Math.min(1, (nowMs - b.createdAt) / b.duration);
      const bp = this.project(b.x, b.y, b.z);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - age);
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.arc(bp.x, bp.y, bp.scale * b.scale * (0.4 + age * 0.45), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  private drawHealthBar(wx: number, wz: number, hp: number, maxHp: number) {
    if (hp >= maxHp) return;
    const ctx = this.ctx;
    const p = this.project(wx, 2.05, wz);
    const bw = p.scale * 0.9;
    const bh = Math.max(4, p.scale * 0.1);
    const pct = Math.max(0, Math.min(1, hp / maxHp));
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(p.x - bw / 2, p.y - bh / 2, bw, bh);
    ctx.fillStyle = pct > 0.5 ? '#22c55e' : pct > 0.25 ? '#f59e0b' : '#ef4444';
    ctx.fillRect(p.x - bw / 2 + 1, p.y - bh / 2 + 1, (bw - 2) * pct, bh - 2);
  }

  private drawPoliceCharacter(
    type: PoliceUnitType,
    wx: number,
    wz: number,
    hp: number,
    maxHp: number,
    t: number,
    recoiling: boolean
  ) {
    const ctx = this.ctx;
    const base = this.project(wx, 0.06, wz);

    // Shadow oval
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(base.x, base.y, base.scale * 0.48, base.scale * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    if (type === 'riot_shield') {
      // Translucent cyan curved ballistic shield
      this.drawBox(wx + 0.15, 0.85, wz, 0.25, 1.5, 1.25, '#7dd3fc', 'rgba(56, 189, 248, 0.72)', 'rgba(14, 165, 233, 0.78)');
      this.drawBox(wx + 0.22, 1.25, wz, 0.12, 0.22, 0.55, '#1e293b', '#0f172a', '#334155');
      this.drawHealthBar(wx, wz, hp, maxHp);
      return;
    }

    if (type === 'bomb_squad') {
      // Tracked yellow EOD robot
      this.drawBox(wx, 0.18, wz - 0.34, 1.1, 0.26, 0.22, '#27272a', '#18181b', '#09090b');
      this.drawBox(wx, 0.18, wz + 0.34, 1.1, 0.26, 0.22, '#27272a', '#18181b', '#09090b');
      this.drawBox(wx, 0.45, wz, 0.85, 0.36, 0.58, '#fde047', '#eab308', '#ca8a04');
      const clawP = this.project(wx + 0.45, 0.85 + Math.sin(t * 2.5) * 0.08, wz);
      const baseP = this.project(wx + 0.15, 0.58, wz);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = Math.max(3, base.scale * 0.12);
      ctx.beginPath();
      ctx.moveTo(baseP.x, baseP.y);
      ctx.lineTo(clawP.x, clawP.y);
      ctx.stroke();
      this.drawHealthBar(wx, wz, hp, maxHp);
      return;
    }

    if (type === 'laser_cannon') {
      this.drawBox(wx, 0.3, wz, 0.75, 0.55, 0.75, '#475569', '#334155', '#1e293b');
      this.drawBox(wx, 0.92, wz, 0.9, 0.46, 0.65, '#f1f5f9', '#cbd5e1', '#1e40af');
      this.drawBox(wx + (recoiling ? 0.38 : 0.52), 0.92, wz, 0.65, 0.24, 0.24, '#94a3b8', '#475569', '#22d3ee');
      this.drawHealthBar(wx, wz, hp, maxHp);
      return;
    }

    // Human Police Officers
    const isSwat = type === 'heavy_gunner' || type === 'grenade_launcher' || type === 'swat_sniper';
    const uni = isSwat ? '#1f2937' : '#1e40af';
    const uniDark = isSwat ? '#111827' : '#1e3a8a';

    // Legs
    this.drawBox(wx, 0.35, wz - 0.13, 0.18, 0.68, 0.18, uniDark, uniDark, '#0f172a');
    this.drawBox(wx, 0.35, wz + 0.13, 0.18, 0.68, 0.18, uniDark, uniDark, '#0f172a');
    // Torso & tactical vest
    this.drawBox(wx, 0.98, wz, 0.38, 0.58, 0.46, uni, uni, uniDark);
    this.drawBox(wx, 0.98, wz, 0.42, 0.44, 0.49, '#334155', '#1e293b', '#0f172a');
    // Head + cap/helmet
    const hpPt = this.project(wx, 1.46, wz);
    ctx.fillStyle = isSwat ? '#111827' : '#e6b89c';
    ctx.beginPath();
    ctx.arc(hpPt.x, hpPt.y, hpPt.scale * 0.2, 0, Math.PI * 2);
    ctx.fill();
    this.drawBox(wx + 0.04, 1.62, wz, 0.4, 0.12, 0.34, '#0f172a', '#1e293b', '#090d16');

    // Weapon extending +X
    const rx = recoiling ? 0.34 : 0.46;
    const wColor = POLICE_UNITS[type].color;
    this.drawBox(wx + rx, 1.02, wz + 0.08, 0.62, 0.12, 0.12, '#64748b', '#334155', wColor);

    this.drawHealthBar(wx, wz, hp, maxHp);
  }

  private drawThiefCharacter(
    type: ThiefUnitType,
    wx: number,
    wz: number,
    hp: number,
    maxHp: number,
    t: number
  ) {
    const ctx = this.ctx;
    const base = this.project(wx, 0.06, wz);

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(base.x, base.y, base.scale * 0.45, base.scale * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated legs
    const stride = Math.sin(t * 9.0) * 0.14;
    this.drawBox(wx + stride, 0.35, wz - 0.13, 0.18, 0.66, 0.18, '#334155', '#293548', '#1e293b');
    this.drawBox(wx - stride, 0.35, wz + 0.13, 0.18, 0.66, 0.18, '#334155', '#293548', '#1e293b');

    // Torso
    if (type === 'shiv_runner') {
      this.drawBox(wx, 0.98, wz, 0.36, 0.56, 0.44, '#f8fafc', '#cbd5e1', '#1e293b');
      this.drawBox(wx, 1.06, wz, 0.38, 0.1, 0.46, '#0f172a', '#0f172a', '#0f172a');
      this.drawBox(wx, 0.84, wz, 0.38, 0.1, 0.46, '#0f172a', '#0f172a', '#0f172a');
    } else if (type === 'smg_raider') {
      this.drawBox(wx, 0.98, wz, 0.36, 0.56, 0.44, '#7c4a2d', '#5c3a21', '#422815');
    } else {
      this.drawBox(wx, 0.98, wz, 0.4, 0.58, 0.46, '#27272a', '#18181b', '#111827');
    }

    // Head with balaclava
    const hpPt = this.project(wx, 1.46, wz);
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(hpPt.x, hpPt.y, hpPt.scale * 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Thief gear facing LEFT (-X)
    if (type === 'riot_breacher') {
      this.drawBox(wx - 0.34, 0.95, wz, 0.14, 1.32, 0.78, '#334155', '#111827', '#1e293b');
    } else if (type === 'demolition_saboteur') {
      this.drawBox(wx - 0.28, 0.95, wz, 0.28, 0.24, 0.38, '#ef4444', '#dc2626', '#991b1b');
    } else {
      this.drawBox(wx - 0.36, 1.04, wz, 0.48, 0.1, 0.1, '#94a3b8', '#475569', '#334155');
    }

    this.drawHealthBar(wx, wz, hp, maxHp);
  }

  private drawDispatchBadge(wx: number, wz: number, t: number) {
    const ctx = this.ctx;
    const bob = Math.sin(t * 3.5) * 0.12;
    const p = this.project(wx, 0.72 + bob, wz);
    const r = p.scale * 0.38;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(0.65 + Math.abs(Math.cos(t * 2.2)) * 0.35, 1);

    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.85, -r * 0.6);
    ctx.quadraticCurveTo(r * 0.9, r * 0.3, 0, r);
    ctx.quadraticCurveTo(-r * 0.9, r * 0.3, -r * 0.85, -r * 0.6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(0, -r * 0.08, r * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.animationFrameId);
    this.canvas.removeEventListener('mousemove', this.handleMouseMove);
    this.canvas.removeEventListener('click', this.handleClick);
    this.canvas.removeEventListener('contextmenu', this.handleContextMenu);
    window.removeEventListener('resize', this.resizeCanvas);
    if (this.canvas.parentElement) {
      this.canvas.parentElement.removeChild(this.canvas);
    }
  }
}
