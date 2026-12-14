import * as THREE from 'three';
import { ENVIRONMENT_X_SCALE, GRID_SPACING_X, GRID_SPACING_Z } from '../constants';
import { DroppedFund, PoliceUnitType, Projectile, VisualBurst } from '../../types';
import { createDispatchBadgeMesh } from './CharacterBuilder';

type ProjectileSignature = 'bullet' | 'shotgun' | 'heavy' | 'grenade' | 'sniper' | 'laser' | 'rail' | 'thief';

interface ProjectileVisual {
  root: THREE.Group;
  signature: ProjectileSignature;
  createdAt: number;
  indicator?: THREE.Mesh;
}

interface EffectParticle {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
}

interface TransientEffect {
  group: THREE.Group;
  createdAt: number;
  duration: number;
  kind: 'muzzle' | 'impact' | 'shield' | 'explosion' | 'laser' | 'dust';
  particles: EffectParticle[];
}

interface BloodDrop {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  life: number;
  maxLife: number;
  baseScale: number;
}

interface BloodSplat {
  sprite: THREE.Sprite;
  life: number;
  maxLife: number;
  baseScale: number;
}

interface BloodStain {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
  baseScale: number;
}

interface DispatchBadgeState {
  id: string;
  group: THREE.Group;
  shadow: THREE.Mesh;
  contactShadow: THREE.Mesh;
  start: THREE.Vector3;
  target: THREE.Vector3;
  spawnedAt: number;
  settledAt: number;
  collectingAt?: number;
  collectStart?: THREE.Vector3;
  onCollected?: () => void;
}

/** Owns transient combat geometry and recycles burst meshes between effects. */
export class VfxManager {
  private readonly dispatchBadges = new Map<string, DispatchBadgeState>();
  private readonly projectileMeshes = new Map<string, ProjectileVisual>();
  private readonly burstMeshes = new Map<string, THREE.Mesh>();
  private readonly burstPool: THREE.Mesh[] = [];
  private readonly transientEffects = new Map<string, TransientEffect>();
  private readonly bloodDrops: BloodDrop[] = [];
  private readonly bloodSplats: BloodSplat[] = [];
  private readonly bloodStains: BloodStain[] = [];
  private readonly bloodDropPool: THREE.Mesh[] = [];
  private readonly bloodMaterials: THREE.MeshBasicMaterial[] = [];
  private bloodDropGeometry: THREE.SphereGeometry | null = null;
  private bloodStainGeometry: THREE.PlaneGeometry | null = null;
  private bloodSplatTexture: THREE.CanvasTexture | null = null;
  private lastBloodUpdateMs = 0;
  /** Geometry is immutable once built, so one instance serves every effect that needs it. */
  private readonly sharedGeometries = new Map<string, THREE.BufferGeometry>();
  /** Effect materials animate their own opacity, so they are recycled instead of rebuilt per shot. */
  private readonly effectMaterialPool = new Map<string, THREE.MeshBasicMaterial[]>();
  /** Constant look that is never mutated (projectile streaks): shared by every projectile. */
  private readonly sharedMaterials = new Map<string, THREE.Material>();
  private readonly splatMaterialPool: THREE.SpriteMaterial[] = [];
  private readonly stainMaterialPool: THREE.MeshBasicMaterial[] = [];

  constructor(
    private readonly dropGroup: THREE.Group,
    private readonly projectileGroup: THREE.Group,
    private readonly burstGroup: THREE.Group
  ) {}

  private sharedGeometry<T extends THREE.BufferGeometry>(key: string, create: () => T): T {
    let geometry = this.sharedGeometries.get(key) as T | undefined;
    if (!geometry) {
      geometry = create();
      geometry.userData.vfxShared = true;
      this.sharedGeometries.set(key, geometry);
    }
    return geometry;
  }

  private sphereGeo(radius: number, widthSegments: number, heightSegments: number) {
    return this.sharedGeometry(`sphere:${radius}:${widthSegments}:${heightSegments}`, () => new THREE.SphereGeometry(radius, widthSegments, heightSegments));
  }

  private icoGeo(radius: number, detail: number) {
    return this.sharedGeometry(`ico:${radius.toFixed(4)}:${detail}`, () => new THREE.IcosahedronGeometry(radius, detail));
  }

  private octaGeo(radius: number) {
    return this.sharedGeometry(`octa:${radius.toFixed(4)}`, () => new THREE.OctahedronGeometry(radius, 0));
  }

  private boxGeo(width: number, height: number, depth: number) {
    return this.sharedGeometry(`box:${width}:${height}:${depth}`, () => new THREE.BoxGeometry(width, height, depth));
  }

  /** One of `steps` evenly spaced sizes in [min, min + range): keeps the size variety but lets geometry be shared. */
  private quantizedSize(random: number, min: number, range: number, steps: number): number {
    return min + ((Math.floor(random * steps) + 0.5) / steps) * range;
  }

  private sharedMaterial<T extends THREE.Material>(key: string, create: () => T): T {
    let material = this.sharedMaterials.get(key) as T | undefined;
    if (!material) {
      material = create();
      material.userData.vfxShared = true;
      this.sharedMaterials.set(key, material);
    }
    return material;
  }

  /** Transparent, depth-write-free effect material; recycled through a pool once its effect ends. */
  private acquireEffectMaterial(color: THREE.ColorRepresentation, opacity: number, additive: boolean): THREE.MeshBasicMaterial {
    const key = `${color}|${opacity}|${additive ? 1 : 0}`;
    const material = this.effectMaterialPool.get(key)?.pop() ?? new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    material.opacity = opacity;
    material.userData.baseOpacity = opacity;
    material.userData.vfxPoolKey = key;
    return material;
  }

  private releaseEffectMaterial(material: THREE.MeshBasicMaterial) {
    const key = material.userData.vfxPoolKey as string;
    const pool = this.effectMaterialPool.get(key);
    if (pool) pool.push(material);
    else this.effectMaterialPool.set(key, [material]);
  }

  private acquireSplatMaterial(): THREE.SpriteMaterial {
    const material = this.splatMaterialPool.pop() ?? new THREE.SpriteMaterial({
      map: this.bloodSplatTexture!,
      color: 0x9f1239,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    });
    material.opacity = 0.92;
    material.rotation = Math.random() * Math.PI * 2;
    return material;
  }

  private acquireStainMaterial(): THREE.MeshBasicMaterial {
    const material = this.stainMaterialPool.pop() ?? new THREE.MeshBasicMaterial({
      map: this.bloodSplatTexture!,
      color: 0x7f1d1d,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    material.opacity = 0;
    return material;
  }

  syncDispatchDrops(drops: DroppedFund[], nowMs: number) {
    const activeIds = new Set(drops.map(({ id }) => id));
    for (const [id, badge] of this.dispatchBadges) {
      if (!activeIds.has(id) && badge.collectingAt === undefined) this.removeBadge(id, badge);
    }
    for (const drop of drops) {
      if (this.dispatchBadges.has(drop.id)) continue;
      const target = new THREE.Vector3((drop.col - 4) * GRID_SPACING_X, 0.45, (drop.row - 2) * GRID_SPACING_Z);
      const fromConsole = drop.source === 'console';
      const start = fromConsole
        ? new THREE.Vector3(-9.1 * ENVIRONMENT_X_SCALE, 1.1, target.z)
        : new THREE.Vector3(target.x, 11, target.z);
      const group = createDispatchBadgeMesh();
      group.userData = { dropId: drop.id };
      group.position.copy(start);
      // Soft landing glow instead of a ring marker on the lane tiles.
      const shadow = new THREE.Mesh(
        new THREE.CircleGeometry(0.34, 32),
        new THREE.MeshBasicMaterial({
          color: 0xfbbf24,
          transparent: true,
          opacity: 0.12,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        })
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.set(target.x, 0.083, target.z);
      const contactShadow = new THREE.Mesh(
        new THREE.CircleGeometry(0.42, 28),
        new THREE.MeshBasicMaterial({ color: 0x080b10, transparent: true, opacity: 0.3, depthWrite: false })
      );
      contactShadow.rotation.x = -Math.PI / 2;
      contactShadow.position.set(target.x, 0.08, target.z);
      this.dropGroup.add(group, shadow, contactShadow);
      this.dispatchBadges.set(drop.id, {
        id: drop.id,
        group,
        shadow,
        contactShadow,
        start,
        target,
        spawnedAt: nowMs,
        settledAt: fromConsole ? nowMs + 950 : nowMs + 2200,
      });
    }
  }

  collectDrop(id: string, onCollected: () => void): boolean {
    const badge = this.dispatchBadges.get(id);
    if (!badge) return false;
    if (badge.collectingAt !== undefined) return true;
    badge.collectingAt = performance.now();
    badge.collectStart = badge.group.position.clone();
    badge.onCollected = onCollected;
    return true;
  }

  /** Crimson droplets, impact spatter and a short-lived ground stain for projectile hits. */
  spawnBloodSplatter(position: THREE.Vector3, damage: number) {
    if (damage <= 0) return;
    this.initBloodResources();
    const intensity = Math.min(2.4, Math.max(0.45, damage / 36));
    const dropletCount = Math.round(3 + intensity * 3);

    for (let index = 0; index < dropletCount; index++) {
      const mesh = this.bloodDropPool.pop() ?? new THREE.Mesh(
        this.bloodDropGeometry!,
        this.bloodMaterials[Math.floor(Math.random() * this.bloodMaterials.length)]
      );
      const scale = 0.55 + Math.random() * 0.7;
      mesh.visible = true;
      mesh.position.copy(position);
      mesh.position.x += (Math.random() - 0.5) * 0.16;
      mesh.position.y += (Math.random() - 0.35) * 0.18;
      mesh.position.z += Math.random() * 0.12;
      mesh.scale.set(scale * 0.82, scale * 1.35, scale);
      mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      mesh.renderOrder = 18;
      mesh.userData.bloodBaseScale = scale;
      this.burstGroup.add(mesh);
      const angle = Math.random() * Math.PI * 2;
      const speed = (0.35 + Math.random() * 1.55) * Math.min(1.8, intensity);
      const life = 0.4 + Math.random() * 0.34;
      this.bloodDrops.push({
        mesh,
        velocity: new THREE.Vector3(
          Math.cos(angle) * speed,
          1.15 + Math.random() * 1.7,
          Math.sin(angle) * speed * 0.7 + 0.25
        ),
        life,
        maxLife: life,
        baseScale: scale,
      });
    }

    const splat = new THREE.Sprite(this.acquireSplatMaterial());
    const splatScale = 0.22 + intensity * 0.12;
    splat.position.copy(position);
    splat.position.x += (Math.random() - 0.5) * 0.12;
    splat.position.z += 0.18;
    splat.scale.setScalar(splatScale);
    splat.renderOrder = 19;
    this.burstGroup.add(splat);
    const splatLife = 0.2 + Math.random() * 0.12;
    this.bloodSplats.push({ sprite: splat, life: splatLife, maxLife: splatLife, baseScale: splatScale });

    const stainScale = 0.55 + Math.min(0.75, intensity * 0.34);
    const stain = new THREE.Mesh(this.bloodStainGeometry!, this.acquireStainMaterial());
    const stainLife = 3.4 + Math.random() * 1.4;
    stain.rotation.x = -Math.PI / 2;
    stain.rotation.z = Math.random() * Math.PI * 2;
    stain.position.set(
      position.x + (Math.random() - 0.5) * 0.14,
      0.086,
      position.z + (Math.random() - 0.5) * 0.1
    );
    stain.scale.set(stainScale, stainScale * 0.82, 1);
    stain.renderOrder = 3;
    this.burstGroup.add(stain);
    this.bloodStains.push({ mesh: stain, life: stainLife, maxLife: stainLife, baseScale: stainScale });
    while (this.bloodStains.length > 26) {
      this.removeBloodStain(this.bloodStains.shift()!);
    }
  }

  /** Soft, non-additive dust kicked up when a fallen body settles on the street. */
  spawnGroundDust(position: THREE.Vector3, nowMs: number) {
    const group = new THREE.Group();
    group.position.copy(position);
    const particles: EffectParticle[] = [];
    const puffCount = 5;
    for (let index = 0; index < puffCount; index++) {
      const material = this.acquireEffectMaterial(index % 2 === 0 ? 0x8f8374 : 0xb4a894, 0.26, false);
      const puff = new THREE.Mesh(this.icoGeo(this.quantizedSize(Math.random(), 0.15, 0.09, 5), 1), material);
      puff.scale.set(1, 0.42, 1);
      puff.userData.vfxRole = 'dustPuff';
      puff.position.set((Math.random() - 0.5) * 0.45, 0.05, (Math.random() - 0.5) * 0.45);
      group.add(puff);
      const angle = (index / puffCount) * Math.PI * 2 + Math.random() * 0.5;
      particles.push({
        mesh: puff,
        velocity: new THREE.Vector3(Math.cos(angle) * 0.55, 0.18 + Math.random() * 0.1, Math.sin(angle) * 0.55),
      });
    }
    this.burstGroup.add(group);
    this.transientEffects.set(`dust_${nowMs}_${Math.random()}`, {
      group,
      createdAt: nowMs,
      duration: 520,
      kind: 'dust',
      particles,
    });
  }

  /** Hot tire sparks and metal debris when a vehicle is punctured by a spike strip. */
  spawnVehicleSparks(position: THREE.Vector3, nowMs: number) {
    const group = new THREE.Group();
    group.position.copy(position);
    const particles: EffectParticle[] = [];
    const flash = new THREE.Mesh(this.sphereGeo(0.11, 8, 6), this.acquireEffectMaterial(0xfff3c4, 0.9, true));
    flash.userData.vfxRole = 'impactCore';
    group.add(flash);
    this.addDebris(group, particles, 12, 0xffb020);
    for (const particle of particles) {
      particle.velocity.y = 0.35 + Math.random() * 1.2;
    }
    this.burstGroup.add(group);
    this.transientEffects.set(`spark_${nowMs}_${Math.random()}`, {
      group,
      createdAt: nowMs,
      duration: 340,
      kind: 'impact',
      particles,
    });
  }

  /** Sickly green gas cloud that billows out of a burst plague carrier. */
  spawnToxicBurst(position: THREE.Vector3, nowMs: number) {
    const group = new THREE.Group();
    group.position.copy(position);
    const particles: EffectParticle[] = [];
    const puffCount = 9;
    for (let index = 0; index < puffCount; index++) {
      const material = this.acquireEffectMaterial(index % 2 === 0 ? 0x84cc16 : 0x4d7c0f, 0.34, false);
      const puff = new THREE.Mesh(this.icoGeo(this.quantizedSize(Math.random(), 0.17, 0.12, 5), 1), material);
      puff.scale.set(1, 0.5, 1);
      puff.userData.vfxRole = 'dustPuff';
      puff.position.set((Math.random() - 0.5) * 0.5, 0.16, (Math.random() - 0.5) * 0.5);
      group.add(puff);
      const angle = (index / puffCount) * Math.PI * 2 + Math.random() * 0.4;
      const speed = 0.8 + Math.random() * 0.9;
      particles.push({
        mesh: puff,
        velocity: new THREE.Vector3(Math.cos(angle) * speed, 0.5 + Math.random() * 0.45, Math.sin(angle) * speed),
      });
    }
    this.burstGroup.add(group);
    this.transientEffects.set(`toxic_${nowMs}_${Math.random()}`, {
      group,
      createdAt: nowMs,
      duration: 820,
      kind: 'dust',
      particles,
    });
  }

  updateBloodEffects(nowMs: number) {
    if (this.bloodDrops.length === 0 && this.bloodSplats.length === 0 && this.bloodStains.length === 0) {
      this.lastBloodUpdateMs = nowMs;
      return;
    }
    const delta = this.lastBloodUpdateMs === 0
      ? 0.016
      : Math.min(0.05, Math.max(0, (nowMs - this.lastBloodUpdateMs) / 1000));
    this.lastBloodUpdateMs = nowMs;

    for (let index = this.bloodDrops.length - 1; index >= 0; index--) {
      const drop = this.bloodDrops[index];
      drop.life -= delta;
      if (drop.life <= 0) {
        this.removeBloodDrop(drop);
        this.bloodDrops.splice(index, 1);
        continue;
      }
      drop.velocity.y -= delta * 8.5;
      drop.mesh.position.addScaledVector(drop.velocity, delta);
      if (drop.mesh.position.y < 0.13) {
        drop.mesh.position.y = 0.13;
        drop.velocity.y = Math.abs(drop.velocity.y) * 0.16;
        drop.velocity.x *= 0.55;
        drop.velocity.z *= 0.55;
      }
      const fade = Math.max(0.2, drop.life / drop.maxLife);
      const scale = drop.baseScale * (0.55 + 0.45 * fade);
      drop.mesh.scale.set(scale * 0.82, scale * 1.35, scale);
    }

    for (let index = this.bloodSplats.length - 1; index >= 0; index--) {
      const splat = this.bloodSplats[index];
      splat.life -= delta;
      const progress = 1 - Math.max(0, splat.life) / splat.maxLife;
      const material = splat.sprite.material as THREE.SpriteMaterial;
      material.opacity = 0.92 * (1 - progress);
      splat.sprite.scale.setScalar(splat.baseScale * (1 + progress * 1.35));
      if (splat.life <= 0) {
        this.burstGroup.remove(splat.sprite);
        this.splatMaterialPool.push(material);
        this.bloodSplats.splice(index, 1);
      }
    }

    for (let index = this.bloodStains.length - 1; index >= 0; index--) {
      const stain = this.bloodStains[index];
      stain.life -= delta;
      const lifeRatio = Math.max(0, stain.life) / stain.maxLife;
      const material = stain.mesh.material as THREE.MeshBasicMaterial;
      material.opacity = Math.min(0.42, (1 - lifeRatio) * 7) * Math.min(1, lifeRatio * 4 + 0.08);
      const scale = stain.baseScale * (1 + (1 - lifeRatio) * 0.1);
      stain.mesh.scale.set(scale, scale * 0.82, 1);
      if (stain.life <= 0) {
        this.removeBloodStain(stain);
        this.bloodStains.splice(index, 1);
      }
    }
  }

  clearBlood() {
    for (const drop of this.bloodDrops) this.removeBloodDrop(drop);
    this.bloodDrops.length = 0;
    for (const splat of this.bloodSplats) {
      this.burstGroup.remove(splat.sprite);
      this.splatMaterialPool.push(splat.sprite.material as THREE.SpriteMaterial);
    }
    this.bloodSplats.length = 0;
    for (const stain of this.bloodStains) this.removeBloodStain(stain);
    this.bloodStains.length = 0;
    this.lastBloodUpdateMs = 0;
  }

  private removeBloodDrop(drop: BloodDrop) {
    this.burstGroup.remove(drop.mesh);
    drop.mesh.visible = false;
    this.bloodDropPool.push(drop.mesh);
  }

  private removeBloodStain(stain: BloodStain) {
    this.burstGroup.remove(stain.mesh);
    this.stainMaterialPool.push(stain.mesh.material as THREE.MeshBasicMaterial);
  }

  private initBloodResources() {
    if (this.bloodDropGeometry) return;
    this.bloodDropGeometry = new THREE.SphereGeometry(0.035, 6, 5);
    this.bloodStainGeometry = new THREE.PlaneGeometry(1, 1);
    this.bloodMaterials.push(
      new THREE.MeshBasicMaterial({ color: 0x7f1d1d }),
      new THREE.MeshBasicMaterial({ color: 0xb91c1c }),
      new THREE.MeshBasicMaterial({ color: 0xef4444 })
    );
    this.bloodMaterials.forEach((material) => { material.userData.bloodResource = true; });
    this.bloodSplatTexture = this.createBloodTexture();
  }

  private createBloodTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 128, 128);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    for (let index = 0; index < 14; index++) {
      const angle = (index / 14) * Math.PI * 2;
      const radius = 17 + Math.random() * 16;
      const x = 64 + Math.cos(angle) * radius * 1.2;
      const y = 64 + Math.sin(angle) * radius * 0.92;
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    for (let index = 0; index < 24; index++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = 24 + Math.random() * 36;
      const radius = 1.5 + Math.random() * 4.2;
      ctx.beginPath();
      ctx.ellipse(64 + Math.cos(angle) * distance, 64 + Math.sin(angle) * distance * 0.85, radius * 1.25, radius, angle, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let index = 0; index < 5; index++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = 28 + Math.random() * 28;
      ctx.save();
      ctx.translate(64 + Math.cos(angle) * distance, 64 + Math.sin(angle) * distance);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.ellipse(0, 0, 3 + Math.random() * 4, 7 + Math.random() * 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    return texture;
  }

  updateDispatchDrops(nowMs: number, camera: THREE.PerspectiveCamera, canvas: HTMLCanvasElement) {
    const canvasRect = canvas.getBoundingClientRect();
    const targetElement = document.querySelector<HTMLElement>('[data-dispatch-funds-target]');
    const targetRect = targetElement?.getBoundingClientRect();
    const targetClientX = targetRect ? targetRect.left + targetRect.width / 2 : canvasRect.left + 48;
    const targetClientY = targetRect ? targetRect.top + targetRect.height / 2 : canvasRect.top + 40;
    const targetNdc = new THREE.Vector3(
      ((targetClientX - canvasRect.left) / canvasRect.width) * 2 - 1,
      -((targetClientY - canvasRect.top) / canvasRect.height) * 2 + 1,
      0.55
    );
    const collectionTarget = targetNdc.unproject(camera);

    for (const [id, badge] of this.dispatchBadges) {
      const elapsed = nowMs - badge.spawnedAt;
      if (badge.collectingAt !== undefined && badge.collectStart) {
        const progress = Math.min(1, (nowMs - badge.collectingAt) / 720);
        const eased = 1 - Math.pow(1 - progress, 3);
        badge.group.position.lerpVectors(badge.collectStart, collectionTarget, eased);
        badge.group.position.addScaledVector(camera.up, Math.sin(progress * Math.PI) * 0.9);
        badge.group.quaternion.copy(camera.quaternion);
        badge.group.scale.setScalar(1 - eased * 0.88);
        badge.shadow.visible = false;
        badge.contactShadow.visible = false;
        if (progress >= 1) {
          const onCollected = badge.onCollected;
          this.removeBadge(id, badge);
          onCollected?.();
        }
        continue;
      }

      if (nowMs < badge.settledAt) {
        const duration = badge.settledAt - badge.spawnedAt;
        const progress = Math.min(1, elapsed / duration);
        const eased = progress * progress * (3 - 2 * progress);
        badge.group.position.lerpVectors(badge.start, badge.target, eased);
        if (badge.start.y > badge.target.y + 2) badge.group.position.y += Math.sin(progress * Math.PI) * 0.55;
        else badge.group.position.y += Math.sin(progress * Math.PI) * 1.05;
        badge.group.position.x += Math.sin(elapsed * 0.004) * 0.1 * (1 - progress);
      } else {
        badge.group.position.copy(badge.target);
        badge.group.position.y += 0.045 + Math.sin(nowMs * 0.004 + badge.target.z) * 0.055;
        badge.group.rotation.y += 0.012;
      }
      const pulse = 1 + Math.sin(nowMs * 0.006 + badge.target.x) * 0.12;
      badge.shadow.scale.set(pulse, pulse, 1);
      (badge.shadow.material as THREE.MeshBasicMaterial).opacity = 0.2 + (pulse - 0.88) * 0.4;
    }
  }

  private removeBadge(id: string, badge: DispatchBadgeState) {
      this.dropGroup.remove(badge.group, badge.shadow, badge.contactShadow);
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    badge.group.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      geometries.add(mesh.geometry);
      (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((material) => materials.add(material));
    });
    geometries.forEach((geometry) => geometry.dispose());
    materials.forEach((material) => material.dispose());
    badge.shadow.geometry.dispose();
    (badge.shadow.material as THREE.Material).dispose();
    badge.contactShadow.geometry.dispose();
    (badge.contactShadow.material as THREE.Material).dispose();
    this.dispatchBadges.delete(id);
  }

  spawnMuzzleFlash(
    id: string,
    position: THREE.Vector3,
    weapon: PoliceUnitType | 'thief',
    direction: 1 | -1,
    nowMs: number
  ) {    const color = weapon === 'laser_cannon' ? 0x22d3ee : weapon === 'grenade_launcher' || weapon === 'shotgun_officer' ? 0xfb923c : 0xfbbf24;
    const size = weapon === 'shotgun_officer' ? 1.65 : weapon === 'grenade_launcher' ? 1.3 : weapon === 'laser_cannon' ? 0.9 : 1;
    const duration = weapon === 'swat_sniper' ? 55 : weapon === 'heavy_gunner' ? 100 : 82;
    const group = new THREE.Group();
    group.position.copy(position);
    group.rotation.y = direction < 0 ? Math.PI : 0;
    group.scale.setScalar(size);
    group.userData.baseScale = size;

    const addFlash = (geometry: THREE.BufferGeometry, colorValue: THREE.ColorRepresentation, opacity = 1) => {
      const mesh = new THREE.Mesh(geometry, this.acquireEffectMaterial(colorValue, opacity, true));
      group.add(mesh);
      return mesh;
    };

    const outer = addFlash(this.sharedGeometry('cone:0.16:0.62:7', () => new THREE.ConeGeometry(0.16, 0.62, 7)), color);
    outer.rotation.z = -Math.PI / 2;
    outer.position.x = 0.27;
    const core = addFlash(this.sphereGeo(0.105, 8, 6), 0xfff7d6);
    core.scale.set(1.7, 0.68, 0.68);
    core.position.x = 0.08;

    const particles: EffectParticle[] = [];
    if (weapon !== 'laser_cannon') {
      const smoke = addFlash(this.sphereGeo(0.085, 7, 6), 0x9ca3af, 0.28);
      smoke.position.set(-0.08, 0.04, 0.025);
      const shell = addFlash(this.sphereGeo(0.025, 6, 5), 0xfbbf24);
      shell.position.set(-0.08, -0.015, 0.11);
      particles.push({ mesh: smoke, velocity: new THREE.Vector3(-0.35, 0.38, 0.08) });
      particles.push({ mesh: shell, velocity: new THREE.Vector3(-0.8, 0.35, 0.8) });
    } else {
      const spark = addFlash(this.octaGeo(0.045), 0xe0fbff);
      spark.position.x = 0.12;
      particles.push({ mesh: spark, velocity: new THREE.Vector3(0.3, 0.15, 0) });
    }

    this.projectileGroup.add(group);
    this.transientEffects.set(id, { group, createdAt: nowMs, duration, kind: 'muzzle', particles });
  }

  sync(projectiles: Projectile[], bursts: VisualBurst[], nowMs: number) {
    const activeProjectileIds = new Set(projectiles.map(({ id }) => id));
    for (const [id, visual] of this.projectileMeshes) {
      if (!activeProjectileIds.has(id)) {
        this.projectileGroup.remove(visual.root);
        this.disposeTree(visual.root);
        this.projectileMeshes.delete(id);
      }
    }
    for (const projectile of projectiles) {
      let visual = this.projectileMeshes.get(projectile.id);
      if (!visual) {
        const signature = this.getProjectileSignature(projectile);
        const root = this.createProjectileVisual(projectile, signature);
        visual = { root, signature, createdAt: nowMs, indicator: root.userData.indicator as THREE.Mesh | undefined };
        this.projectileGroup.add(root);
        this.projectileMeshes.set(projectile.id, visual);
      }
      const startX = (projectile.startX - 4) * GRID_SPACING_X;
      const targetX = (projectile.targetX - 4) * GRID_SPACING_X;
      const x = (projectile.x - 4) * GRID_SPACING_X;
      const z = (projectile.row - 2) * GRID_SPACING_Z;
      let y = 1.12;
      if (visual.signature === 'grenade') {
        const distance = Math.max(0.5, Math.abs(projectile.targetX - projectile.startX));
        const progress = Math.min(1, Math.max(0, Math.abs(projectile.x - projectile.startX) / distance));
        y = 1.12 + Math.sin(progress * Math.PI) * 1.6;
        visual.root.rotation.z = Math.sin(nowMs * 0.012) * 0.2;
        if (visual.indicator) visual.indicator.visible = Math.sin(nowMs * 0.035) > 0;
      } else if (visual.signature === 'sniper' || visual.signature === 'rail') {
        visual.root.position.set((startX + targetX) / 2, visual.signature === 'rail' ? 1.22 : y, z);
        visual.root.visible = nowMs - visual.createdAt < (visual.signature === 'rail' ? 150 : 85);
        continue;
      }
      visual.root.position.set(x, y, z);
    }

    const activeBurstIds = new Set(bursts.map(({ id }) => id));
    for (const [id, mesh] of this.burstMeshes) {
      if (!activeBurstIds.has(id)) {
        this.burstGroup.remove(mesh);
        mesh.visible = false;
        this.burstPool.push(mesh);
        this.burstMeshes.delete(id);
      }
    }
    for (const burst of bursts) {
      let mesh = this.burstMeshes.get(burst.id);
      if (!mesh) {
        mesh = this.burstPool.pop() ?? new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.32, 1),
          new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.9 })
        );
        mesh.visible = true;
        mesh.position.set(burst.x, burst.y, burst.z);
        this.burstGroup.add(mesh);
        this.burstMeshes.set(burst.id, mesh);
      }
      (mesh.material as THREE.MeshBasicMaterial).color.set(burst.color);
      const age = Math.min(1, (nowMs - burst.createdAt) / burst.duration);
      (mesh.material as THREE.MeshBasicMaterial).opacity = 0.9;
      mesh.scale.setScalar(burst.scale * (0.6 + age * 1.1));
      (mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - age);
      const color = burst.color.toLowerCase();
      const isImpact =
        burst.scale >= 2 ||
        color === '#38bdf8' ||
        color === '#22d3ee' ||
        color === '#fb923c' ||
        color === '#f97316' ||
        color === '#fbbf24';
      if (age < 1 && isImpact && !this.transientEffects.has(`impact-${burst.id}`)) {
        this.spawnImpactEffect(burst, nowMs);
      }
    }
    this.update(nowMs);
  }

  private getProjectileSignature(projectile: Projectile): ProjectileSignature {
    if (projectile.isGrenade) return 'grenade';
    if (projectile.isLaser) return 'laser';
    if (projectile.isRail) return 'rail';
    if (projectile.fromThief) return 'thief';
    if (projectile.speed >= 18) return 'sniper';
    if ((projectile.visualPellets ?? 0) >= 5) return 'shotgun';
    if ((projectile.visualPellets ?? 0) === 3) return 'heavy';
    return 'bullet';
  }

  private createProjectileVisual(projectile: Projectile, signature: ProjectileSignature) {
    const root = new THREE.Group();
    root.rotation.y = projectile.fromThief ? Math.PI : 0;

    if (signature === 'grenade') {
      const shell = new THREE.Mesh(
        this.sphereGeo(0.14, 12, 10),
        this.sharedMaterial('proj:grenadeShell', () => new THREE.MeshStandardMaterial({ color: 0x30363d, metalness: 0.82, roughness: 0.28 }))
      );
      shell.scale.set(1.2, 0.72, 0.72);
      const band = new THREE.Mesh(
        this.sharedGeometry('torus:0.12:0.018:6:12', () => new THREE.TorusGeometry(0.12, 0.018, 6, 12)),
        this.sharedMaterial('proj:grenadeBand', () => new THREE.MeshStandardMaterial({ color: 0x6b7280, metalness: 0.9, roughness: 0.22 }))
      );
      band.rotation.y = Math.PI / 2;
      const indicator = new THREE.Mesh(
        this.sphereGeo(0.035, 8, 6),
        this.sharedMaterial('proj:grenadeIndicator', () => new THREE.MeshBasicMaterial({ color: 0xff3b1f, blending: THREE.AdditiveBlending }))
      );
      indicator.position.set(-0.035, 0.09, 0);
      root.add(shell, band, indicator);
      root.userData.indicator = indicator;
      return root;
    }

    const direction = projectile.fromThief ? -1 : 1;
    if (signature === 'rail') {
      const length = Math.max(1.2, Math.abs(projectile.targetX - projectile.startX) * GRID_SPACING_X);
      // Beam length depends on the shot, so its boxes stay per-projectile; materials are constant.
      const glow = new THREE.Mesh(
        new THREE.BoxGeometry(length, 0.11, 0.11),
        this.sharedMaterial('proj:railGlow', () => new THREE.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }))
      );
      const core = new THREE.Mesh(
        new THREE.BoxGeometry(length, 0.03, 0.03),
        this.sharedMaterial('proj:railCore', () => new THREE.MeshBasicMaterial({ color: 0xf5f3ff, blending: THREE.AdditiveBlending, depthWrite: false }))
      );
      const muzzleRing = new THREE.Mesh(
        this.sharedGeometry('ring:0.08:0.18:16', () => new THREE.RingGeometry(0.08, 0.18, 16)),
        this.sharedMaterial('proj:railRing', () => new THREE.MeshBasicMaterial({ color: 0xc4b5fd, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }))
      );
      muzzleRing.rotation.y = Math.PI / 2;
      muzzleRing.position.x = -length / 2;
      root.add(glow, core, muzzleRing);
      return root;
    }
    if (signature === 'sniper') {
      const length = Math.max(0.9, Math.abs(projectile.targetX - projectile.startX) * GRID_SPACING_X);
      const glow = new THREE.Mesh(
        new THREE.BoxGeometry(length, 0.075, 0.075),
        this.sharedMaterial('proj:sniperGlow', () => new THREE.MeshBasicMaterial({ color: 0xffcf5a, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false }))
      );
      const core = new THREE.Mesh(
        new THREE.BoxGeometry(length, 0.022, 0.022),
        this.sharedMaterial('proj:sniperCore', () => new THREE.MeshBasicMaterial({ color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false }))
      );
      root.add(glow, core);
      return root;
    }

    const pelletCount = signature === 'shotgun' ? 5 : signature === 'heavy' ? 3 : 1;
    const isLaser = signature === 'laser';
    const amber = signature === 'thief' ? 0xfb923c : isLaser ? 0x0891b2 : 0xf59e0b;
    const streakLength = isLaser ? 1.25 : signature === 'heavy' ? 0.62 : 0.52;
    for (let index = 0; index < pelletCount; index++) {
      const pellet = new THREE.Group();
      const centered = index - (pelletCount - 1) / 2;
      if (signature === 'shotgun') {
        pellet.position.set(0, Math.abs(centered) * 0.055, centered * 0.14);
        pellet.scale.setScalar(0.76);
      } else if (signature === 'heavy') {
        pellet.position.z = centered * 0.065;
        pellet.scale.setScalar(0.82);
      }

      const tail = new THREE.Mesh(
        this.boxGeo(streakLength, isLaser ? 0.09 : 0.032, isLaser ? 0.09 : 0.032),
        this.sharedMaterial(`proj:tail:${amber}:${isLaser}`, () => new THREE.MeshBasicMaterial({ color: amber, transparent: true, opacity: isLaser ? 0.64 : 0.78, blending: THREE.AdditiveBlending, depthWrite: false }))
      );
      tail.position.x = -streakLength * 0.08;
      const core = new THREE.Mesh(
        this.boxGeo(streakLength * 0.66, isLaser ? 0.035 : 0.017, isLaser ? 0.035 : 0.017),
        this.sharedMaterial(`proj:core:${isLaser}`, () => new THREE.MeshBasicMaterial({ color: isLaser ? 0xe0fbff : 0xfff7d6, blending: THREE.AdditiveBlending, depthWrite: false }))
      );
      core.position.x = streakLength * 0.1;
      const tip = new THREE.Mesh(
        this.sphereGeo(isLaser ? 0.07 : 0.035, 8, 6),
        this.sharedMaterial('proj:tip', () => new THREE.MeshBasicMaterial({ color: 0xffffff, blending: THREE.AdditiveBlending, depthWrite: false }))
      );
      tip.position.x = streakLength * 0.48;
      pellet.add(tail, core, tip);
      root.add(pellet);
    }
    root.rotation.y = direction < 0 ? Math.PI : 0;
    return root;
  }

  private spawnImpactEffect(burst: VisualBurst, nowMs: number) {
    const isExplosion = burst.scale >= 2;
    const isShield = burst.color.toLowerCase() === '#38bdf8';
    const isLaser = burst.color.toLowerCase() === '#22d3ee';
    const kind = isExplosion ? 'explosion' : isShield ? 'shield' : isLaser ? 'laser' : 'impact';
    const group = new THREE.Group();
    group.position.set(burst.x, burst.y, burst.z);
    const particles: EffectParticle[] = [];

    const addMesh = (geometry: THREE.BufferGeometry, color: THREE.ColorRepresentation, opacity = 1) => {
      const mesh = new THREE.Mesh(geometry, this.acquireEffectMaterial(color, opacity, true));
      group.add(mesh);
      return mesh;
    };

    if (isExplosion) {
      const ring = addMesh(this.sharedGeometry('ring:0.35:0.58:24', () => new THREE.RingGeometry(0.35, 0.58, 24)), 0xff8a24);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -burst.y + 0.12;
      ring.userData.vfxRole = 'shockwave';
      const flame = addMesh(this.icoGeo(0.42, 1), 0xffbd4a);
      flame.position.y = -0.12;
      flame.userData.vfxRole = 'flame';
      this.addDebris(group, particles, 9, 0xffa43a);
    } else {
      const color = isShield ? 0x7dd3fc : isLaser ? 0x67e8f9 : 0xffa33b;
      const core = addMesh(this.sphereGeo(isShield ? 0.11 : 0.09, 7, 6), isShield ? 0xe0f2fe : 0xfff7d6);
      core.userData.vfxRole = 'impactCore';
      this.addDebris(group, particles, isShield ? 7 : 6, color);
    }

    const duration = isExplosion ? 420 : 190;
    this.burstGroup.add(group);
    this.transientEffects.set(`impact-${burst.id}`, { group, createdAt: nowMs, duration, kind, particles });
  }

  private addDebris(group: THREE.Group, particles: EffectParticle[], count: number, color: THREE.ColorRepresentation) {
    for (let index = 0; index < count; index++) {
      const angle = (index / count) * Math.PI * 2 + Math.random() * 0.35;
      const speed = 1.2 + Math.random() * 2.8;
      const mesh = new THREE.Mesh(
        this.octaGeo(this.quantizedSize(Math.random(), 0.035, 0.035, 6)),
        this.acquireEffectMaterial(index % 3 === 0 ? 0xffffff : color, 1, true)
      );
      group.add(mesh);
      particles.push({
        mesh,
        velocity: new THREE.Vector3(Math.cos(angle) * speed, 0.6 + Math.random() * 1.8, Math.sin(angle) * speed),
      });
    }
  }

  private update(nowMs: number) {
    for (const [id, effect] of this.transientEffects) {
      const elapsedMs = nowMs - effect.createdAt;
      const progress = Math.min(1, elapsedMs / effect.duration);
      const deltaSeconds = Math.min(0.05, Math.max(0, elapsedMs - (effect.group.userData.lastUpdateAt ?? effect.createdAt)) / 1000);
      effect.group.userData.lastUpdateAt = nowMs;

      for (const particle of effect.particles) {
        particle.mesh.position.addScaledVector(particle.velocity, deltaSeconds);
        if (effect.kind === 'dust') {
          particle.velocity.multiplyScalar(Math.max(0, 1 - deltaSeconds * 2.8));
          particle.mesh.position.y = Math.max(0.045, particle.mesh.position.y);
        } else {
          particle.velocity.y -= deltaSeconds * 3.5;
          particle.mesh.rotation.x += deltaSeconds * 8;
          particle.mesh.rotation.z += deltaSeconds * 6;
        }
      }
      effect.group.traverse((object) => {
        const mesh = object as THREE.Mesh;
        if (!mesh.isMesh) return;
        const material = mesh.material as THREE.MeshBasicMaterial;
        if (material.transparent) {
          material.userData.baseOpacity ??= material.opacity;
          material.opacity = material.userData.baseOpacity * (1 - progress);
        }
        const role = mesh.userData.vfxRole;
        if (role === 'shockwave') mesh.scale.setScalar(1 + progress * 5);
        if (role === 'flame') mesh.scale.setScalar(1.25 - progress * 0.9);
        if (role === 'impactCore') mesh.scale.setScalar(1 + progress * 1.8);
        if (role === 'dustPuff') {
          const grow = 1 + progress * 1.9;
          mesh.scale.set(grow, Math.max(0.16, 0.42 * (1 - progress * 0.5)), grow);
        }
      });

      if (effect.kind === 'muzzle') effect.group.scale.setScalar(effect.group.userData.baseScale * (1 + progress * 0.18));
      if (progress >= 1) {
        this.burstGroup.remove(effect.group);
        this.projectileGroup.remove(effect.group);
        this.disposeTree(effect.group);
        this.transientEffects.delete(id);
      }
    }
  }

  private disposeTree(root: THREE.Object3D) {
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    root.traverse((object) => {
      const mesh = object as THREE.Mesh;
      if (!mesh.isMesh) return;
      geometries.add(mesh.geometry);
      (Array.isArray(mesh.material) ? mesh.material : [mesh.material]).forEach((material) => materials.add(material));
    });
    geometries.forEach((geometry) => {
      if (!geometry.userData.vfxShared) geometry.dispose();
    });
    materials.forEach((material) => {
      if (material.userData.vfxShared) return;
      if (material.userData.vfxPoolKey) this.releaseEffectMaterial(material as THREE.MeshBasicMaterial);
      else material.dispose();
    });
  }

  dispose() {
    this.clearBlood();
    for (const [id, badge] of this.dispatchBadges) this.removeBadge(id, badge);
    for (const { root } of this.projectileMeshes.values()) {
      this.projectileGroup.remove(root);
      this.disposeTree(root);
    }
    for (const effect of this.transientEffects.values()) {
      this.burstGroup.remove(effect.group);
      this.projectileGroup.remove(effect.group);
      this.disposeTree(effect.group);
    }
    for (const mesh of [...this.burstMeshes.values(), ...this.burstPool]) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      this.burstGroup.remove(mesh);
    }
    this.bloodDropGeometry?.dispose();
    this.bloodStainGeometry?.dispose();
    this.bloodSplatTexture?.dispose();
    this.bloodMaterials.forEach((material) => material.dispose());
    this.bloodDropPool.length = 0;
    this.bloodDropGeometry = null;
    this.bloodStainGeometry = null;
    this.bloodSplatTexture = null;
    this.bloodMaterials.length = 0;
    this.effectMaterialPool.forEach((pool) => pool.forEach((material) => material.dispose()));
    this.effectMaterialPool.clear();
    this.splatMaterialPool.forEach((material) => material.dispose());
    this.splatMaterialPool.length = 0;
    this.stainMaterialPool.forEach((material) => material.dispose());
    this.stainMaterialPool.length = 0;
    this.sharedMaterials.forEach((material) => material.dispose());
    this.sharedMaterials.clear();
    this.sharedGeometries.forEach((geometry) => geometry.dispose());
    this.sharedGeometries.clear();
    this.projectileMeshes.clear();
    this.burstMeshes.clear();
    this.burstPool.length = 0;
    this.transientEffects.clear();
  }
}
