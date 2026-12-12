import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';

export type CharacterModelKey =
  | 'police_officer'
  | 'police_swat'
  | 'eod_bot'
  | 'thief_runner'
  | 'thief_gunner'
  | 'thief_breacher'
  | 'thief_saboteur';

export type EnvironmentModelKey = 'getaway_van' | 'bank_vault' | 'city_storefront';
export type ModelKey = CharacterModelKey | EnvironmentModelKey;
export type CharacterAnimationState = 'Idle' | 'Walk' | 'Run' | 'Attack' | 'Shoot' | 'Hit' | 'Death';

const MODEL_PATHS: Record<ModelKey, string> = {
  police_officer: '/models/police_officer.glb',
  police_swat: '/models/police_swat.glb',
  eod_bot: '/models/eod_bot.glb',
  thief_runner: '/models/thief_runner.glb',
  thief_gunner: '/models/thief_gunner.glb',
  thief_breacher: '/models/thief_breacher.glb',
  thief_saboteur: '/models/thief_saboteur.glb',
  getaway_van: '/models/getaway_van.glb',
  bank_vault: '/models/bank_vault.glb',
  city_storefront: '/models/city_storefront.glb',
};

const ANIMATION_ALIASES: Record<CharacterAnimationState, string[]> = {
  Idle: ['idle', 'stand'],
  Walk: ['walk'],
  Run: ['run', 'sprint'],
  Attack: ['attack', 'shoot', 'fire'],
  Shoot: ['shoot', 'fire', 'attack'],
  Hit: ['hit', 'hurt', 'damage'],
  Death: ['death', 'die', 'fall'],
};

export interface CharacterModelInstance {
  group: THREE.Group;
  mixer: THREE.AnimationMixer;
  play: (state: CharacterAnimationState, fadeSeconds?: number) => void;
  update: (deltaSeconds: number) => void;
  hasAnimation: (state: CharacterAnimationState) => boolean;
}

/** Loads optional public GLB files. Missing or invalid files remain null and keep the procedural builders in use. */
export class ModelRegistry {
  private readonly loader = new GLTFLoader();
  private readonly loaded = new Map<ModelKey, GLTF>();
  private disposed = false;

  async preload(): Promise<void> {
    await Promise.all(Object.entries(MODEL_PATHS).map(async ([key, path]) => {
      const modelKey = key as ModelKey;
      try {
        const gltf = await this.loader.loadAsync(path);
        if (this.disposed) disposeGltf(gltf);
        else this.loaded.set(modelKey, gltf);
      } catch {
        // Assets are optional. Keep a quiet procedural fallback until each GLB is supplied.
      }
    }));
  }

  has(key: ModelKey): boolean {
    return this.loaded.has(key);
  }

  createCharacter(key: CharacterModelKey, facing: 'positive-x' | 'negative-x'): CharacterModelInstance | null {
    const gltf = this.loaded.get(key);
    if (!gltf) return null;

    const model = cloneSkeleton(gltf.scene);
    const normalizedModel = normalizeModel(model, { height: key === 'eod_bot' ? 1.15 : 1.85 });
    const group = new THREE.Group();
    group.add(normalizedModel);
    // GLB character assets should face +Z in their authoring scene.
    group.rotation.y = facing === 'positive-x' ? Math.PI / 2 : -Math.PI / 2;
    group.userData.modelKey = key;
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(key === 'eod_bot' ? 0.48 : 0.56, 32),
      new THREE.MeshBasicMaterial({ color: 0x080b10, transparent: true, opacity: 0.34, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.035;
    shadow.userData.contactShadow = true;
    group.add(shadow);

    const mixer = new THREE.AnimationMixer(model);
    const actions = new Map<CharacterAnimationState, THREE.AnimationAction>();
    for (const state of Object.keys(ANIMATION_ALIASES) as CharacterAnimationState[]) {
      const action = findAnimation(gltf.animations, ANIMATION_ALIASES[state]);
      if (action) actions.set(state, mixer.clipAction(action, model));
    }

    let activeState: CharacterAnimationState | null = null;
    let activeAction: THREE.AnimationAction | null = null;
    const play = (state: CharacterAnimationState, fadeSeconds = 0.2) => {
      const action = actions.get(state) ?? (state === 'Walk' || state === 'Run' ? actions.get('Run') ?? actions.get('Walk') : actions.get('Idle'));
      if (!action || action === activeAction) return;
      action.reset().setEffectiveTimeScale(1).setEffectiveWeight(1);
      if (state === 'Death') {
        action.setLoop(THREE.LoopOnce, 1);
        action.clampWhenFinished = true;
      } else {
        action.setLoop(THREE.LoopRepeat, Infinity);
        action.clampWhenFinished = false;
      }
      action.play();
      if (activeAction) action.crossFadeFrom(activeAction, fadeSeconds, true);
      activeAction = action;
      activeState = state;
    };

    play('Idle', 0);
    group.userData.animationState = () => activeState;
    return {
      group,
      mixer,
      play,
      update: (deltaSeconds) => mixer.update(deltaSeconds),
      hasAnimation: (state) => actions.has(state),
    };
  }

  createEnvironment(key: EnvironmentModelKey, targetSize: THREE.Vector3): THREE.Group | null {
    const gltf = this.loaded.get(key);
    if (!gltf) return null;
    const model = cloneSkeleton(gltf.scene);
    const normalizedModel = normalizeModel(model, { size: targetSize });
    const group = new THREE.Group();
    group.add(normalizedModel);
    if (key === 'getaway_van') {
      const shadow = new THREE.Mesh(
        new THREE.CircleGeometry(1, 40),
        new THREE.MeshBasicMaterial({ color: 0x080b10, transparent: true, opacity: 0.28, depthWrite: false })
      );
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.035;
      shadow.scale.set(2.7, 1.25, 1);
      shadow.userData.contactShadow = true;
      group.add(shadow);
    }
    group.userData.modelKey = key;
    return group;
  }

  dispose() {
    this.disposed = true;
    this.loaded.forEach(disposeGltf);
    this.loaded.clear();
  }
}

export const modelRegistry = new ModelRegistry();

function disposeGltf(gltf: GLTF) {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();
  gltf.scene.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    if (mesh.geometry) geometries.add(mesh.geometry);
    const meshMaterials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    meshMaterials.forEach((material) => {
      materials.add(material);
      Object.values(material).forEach((value) => {
        if (value instanceof THREE.Texture) textures.add(value);
      });
    });
  });
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  textures.forEach((texture) => texture.dispose());
}

function findAnimation(clips: THREE.AnimationClip[], aliases: string[]): THREE.AnimationClip | undefined {
  return clips.find((clip) => {
    const name = clip.name.toLowerCase().replace(/[^a-z]/g, '');
    return aliases.some((alias) => name.includes(alias));
  });
}

function normalizeModel(model: THREE.Object3D, target: { height?: number; size?: THREE.Vector3 }): THREE.Group {
  model.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(model);
  const sourceSize = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const scale = target.size
    ? new THREE.Vector3(
      target.size.x / Math.max(sourceSize.x, 0.001),
      target.size.y / Math.max(sourceSize.y, 0.001),
      target.size.z / Math.max(sourceSize.z, 0.001)
    )
    : new THREE.Vector3().setScalar((target.height ?? 1.8) / Math.max(sourceSize.y, 0.001));
  const group = new THREE.Group();
  group.scale.copy(scale);
  model.position.x -= center.x;
  model.position.y -= bounds.min.y;
  model.position.z -= center.z;
  group.add(model);

  model.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
  });
  group.updateMatrixWorld(true);
  return group;
}
