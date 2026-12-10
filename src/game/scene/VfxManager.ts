import * as THREE from 'three';
import { Projectile, VisualBurst } from '../../types';
import { createProjectileMesh } from './CharacterBuilder';

/** Owns transient combat geometry and recycles burst meshes between effects. */
export class VfxManager {
  private readonly projectileMeshes = new Map<string, { root: THREE.Group; pellets: THREE.Group[] }>();
  private readonly burstMeshes = new Map<string, THREE.Mesh>();
  private readonly burstPool: THREE.Mesh[] = [];

  constructor(
    private readonly projectileGroup: THREE.Group,
    private readonly burstGroup: THREE.Group
  ) {}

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
      const z = (projectile.row - 2) * 2.2;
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
