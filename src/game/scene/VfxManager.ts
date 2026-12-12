import * as THREE from 'three';
import { ENVIRONMENT_X_SCALE, GRID_SPACING_X, GRID_SPACING_Z } from '../constants';
import { DroppedFund, Projectile, VisualBurst } from '../../types';
import { createDispatchBadgeMesh, createProjectileMesh } from './CharacterBuilder';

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
  private readonly projectileMeshes = new Map<string, { root: THREE.Group; pellets: THREE.Group[] }>();
  private readonly burstMeshes = new Map<string, THREE.Mesh>();
  private readonly burstPool: THREE.Mesh[] = [];

  constructor(
    private readonly dropGroup: THREE.Group,
    private readonly projectileGroup: THREE.Group,
    private readonly burstGroup: THREE.Group
  ) {}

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
      const shadow = new THREE.Mesh(
        new THREE.RingGeometry(0.2, 0.38, 32),
        new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.3, depthWrite: false })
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

  sync(projectiles: Projectile[], bursts: VisualBurst[], nowMs: number) {
    const activeProjectileIds = new Set(projectiles.map(({ id }) => id));
    for (const [id, visual] of this.projectileMeshes) {
      if (!activeProjectileIds.has(id)) {
        this.projectileGroup.remove(visual.root);
        this.projectileMeshes.delete(id);
      }
    }
    for (const projectile of projectiles) {
      let visual = this.projectileMeshes.get(projectile.id);
      if (!visual) {
        const root = createProjectileMesh(projectile.isGrenade, projectile.isLaser, projectile.fromThief, projectile.color);
        const pelletCount = projectile.isGrenade || projectile.isLaser || projectile.fromThief
          ? 0
          : Math.min(5, projectile.visualPellets ?? 0);
        const pellets = Array.from({ length: pelletCount }, () => {
          const pellet = createProjectileMesh(false, false, false, projectile.color);
          pellet.scale.setScalar(pelletCount > 2 ? 0.62 : 0.72);
          root.add(pellet);
          return pellet;
        });
        visual = { root, pellets };
        this.projectileGroup.add(root);
        this.projectileMeshes.set(projectile.id, visual);
      }
      const x = (projectile.x - 4) * 2;
      const z = (projectile.row - 2) * GRID_SPACING_Z;
      let y = 1.05;
      if (projectile.isGrenade) {
        const distance = Math.max(0.5, Math.abs(projectile.targetX - projectile.startX));
        const progress = Math.min(1, Math.max(0, Math.abs(projectile.x - projectile.startX) / distance));
        y = 1 + Math.sin(progress * Math.PI) * 1.6;
      }
      visual.root.position.set(x, y, z);
      const travel = Math.min(1, Math.max(0, Math.abs(projectile.x - projectile.startX) / Math.max(0.5, Math.abs(projectile.targetX - projectile.startX))));
      const fan = projectile.visualPellets && projectile.visualPellets > 2 ? 0.32 : 0.18;
      visual.pellets.forEach((pellet, index) => {
        const centeredIndex = index - (visual!.pellets.length - 1) / 2;
        pellet.position.set(0.12 + travel * 0.42, Math.abs(centeredIndex) * 0.025, centeredIndex * fan * (0.35 + travel));
      });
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
        (mesh.material as THREE.MeshBasicMaterial).color.set(burst.color);
        mesh.visible = true;
        mesh.position.set(burst.x, burst.y, burst.z);
        this.burstGroup.add(mesh);
        this.burstMeshes.set(burst.id, mesh);
      }
      const age = Math.min(1, (nowMs - burst.createdAt) / burst.duration);
      mesh.scale.setScalar(burst.scale * (0.6 + age * 1.1));
      (mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 1 - age);
    }
  }

  dispose() {
    for (const [id, badge] of this.dispatchBadges) this.removeBadge(id, badge);
    for (const { root } of this.projectileMeshes.values()) root.traverse((object) => {
      if ((object as THREE.Mesh).isMesh) {
        const part = object as THREE.Mesh;
        part.geometry.dispose();
        const materials = Array.isArray(part.material) ? part.material : [part.material];
        materials.forEach((material) => material.dispose());
      }
    });
    for (const { root } of this.projectileMeshes.values()) this.projectileGroup.remove(root);
    for (const mesh of [...this.burstMeshes.values(), ...this.burstPool]) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      this.burstGroup.remove(mesh);
    }
    this.projectileMeshes.clear();
    this.burstMeshes.clear();
    this.burstPool.length = 0;
  }
}
