import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { PoliceUnitType, ThiefUnitType } from '../../types';
import { attachLoadedCharacterGear } from '../scene/CharacterBuilder';

export type CharacterModelKey =
  | 'police_officer'
  | 'police_swat'
  | 'eod_bot'
  | 'thief_runner'
  | 'thief_gunner'
  | 'thief_breacher'
  | 'thief_saboteur';

export type ModelKey = CharacterModelKey;
export type CharacterAnimationState = 'Idle' | 'Walk' | 'Run' | 'Attack' | 'Shoot' | 'Hit' | 'Death';

const MODEL_PATHS: Record<ModelKey, string> = {
  police_officer: 'police_officer.glb',
  police_swat: 'police_swat.glb',
  eod_bot: 'eod_bot.glb',
  thief_runner: 'thief_runner.glb',
  thief_gunner: 'thief_gunner.glb',
  thief_breacher: 'thief_breacher.glb',
  thief_saboteur: 'thief_saboteur.glb',
};

const ANIMATION_ALIASES: Record<CharacterAnimationState, string[]> = {
  Idle: ['idle', 'stand', 'survey', 'static'],
  Walk: ['walk', 'stroll'],
  Run: ['run', 'sprint', 'gallop'],
  Attack: ['attack', 'punch', 'melee'],
  Shoot: ['shoot', 'fire', 'holdingbothshoot'],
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
  private preloadPromise: Promise<void> | null = null;

  preload(): Promise<void> {
    if (this.preloadPromise) return this.preloadPromise;
    const baseUrl = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
    this.preloadPromise = Promise.all(Object.entries(MODEL_PATHS).map(async ([key, filename]) => {
      const modelKey = key as ModelKey;
      const path = `${baseUrl}models/${filename}`;
      try {
        const gltf = await this.loader.loadAsync(path);
        if (this.disposed) disposeGltf(gltf);
        else {
          this.loaded.set(modelKey, gltf);
          console.info(`[ModelRegistry] Loaded GLB: ${path} (${gltf.animations.length} animations)`);
        }
      } catch (error) {
        console.error(`[ModelRegistry] Failed GLB: ${path}`, error);
      }
    })).then(() => undefined);
    return this.preloadPromise;
  }

  has(key: ModelKey): boolean {
    return this.loaded.has(key);
  }

  getAnimationNames(key: CharacterModelKey): string[] {
    return this.loaded.get(key)?.animations.map((clip) => clip.name) ?? [];
  }

  createCharacter(
    key: CharacterModelKey,
    facing: 'positive-x' | 'negative-x',
    variant: PoliceUnitType | ThiefUnitType = key as PoliceUnitType
  ): CharacterModelInstance | null {
    const gltf = this.loaded.get(key);
    if (!gltf) return null;

    const model = cloneSkeleton(gltf.scene);
    applyCharacterStyle(model, key, variant);
    const normalizedModel = normalizeModel(model, key === 'eod_bot' ? 1.15 : 1.55);
    attachLoadedCharacterGear(normalizedModel, variant);
    const group = new THREE.Group();
    group.add(normalizedModel);
    // Rigged character assets face +Z; rotate the root so all rigs point into their assigned lane.
    group.rotation.y = facing === 'positive-x' ? Math.PI / 2 : -Math.PI / 2;
    group.userData.modelKey = key;
    group.userData.modelVariant = variant;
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

  dispose() {
    this.disposed = true;
    this.loaded.forEach(disposeGltf);
    this.loaded.clear();
    this.preloadPromise = null;
    this.disposed = false;
  }
}

/** Shared by the battlefield and HUD so portraits can refresh from the same loaded GLBs. */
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
  const normalize = (value: string) => value.toLowerCase().replace(/[^a-z]/g, '');
  const normalizedAliases = aliases.map(normalize);
  return clips.find((clip) => normalizedAliases.includes(normalize(clip.name)))
    ?? clips.find((clip) => {
      const name = normalize(clip.name);
      return normalizedAliases.some((alias) => name.includes(alias));
    });
}

function applyCharacterStyle(model: THREE.Object3D, key: CharacterModelKey, variant: PoliceUnitType | ThiefUnitType) {
  const police = ['basic_pistol', 'shotgun_officer', 'patrol_officer', 'heavy_gunner', 'grenade_launcher', 'swat_sniper', 'laser_cannon', 'riot_shield', 'bomb_squad'].includes(variant);
  const clothingColors: Partial<Record<PoliceUnitType | ThiefUnitType, number>> = {
    basic_pistol: 0x142544, shotgun_officer: 0x142544, patrol_officer: 0x142544,
    heavy_gunner: 0x111b2c, grenade_launcher: 0x152033, swat_sniper: 0x101a2b,
    laser_cannon: 0x142544, riot_shield: 0x142544, bomb_squad: 0xb78a16,
    shiv_runner: 0x393b3a, smg_raider: 0x292c2c, assault_thief: 0x36332e,
    riot_breacher: 0x242a31, demolition_saboteur: 0x302729, gadget_carrier: 0x292f2a,
  };
  const uniform = new THREE.Color(clothingColors[variant] ?? (police ? 0x142544 : 0x303234));
  const accent = new THREE.Color(police ? 0x9a7a32 : clothingColors[variant] ?? 0x303234);
  model.traverse((object) => {
    const mesh = object as THREE.Mesh;
    if (!mesh.isMesh) return;
    const sourceMaterials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const styled = sourceMaterials.map((source) => {
      const material = source.clone();
      const colored = material as THREE.Material & { color?: THREE.Color };
      if (colored.color) {
        const label = `${mesh.name} ${source.name}`.toLowerCase();
        const warmSkinTone = colored.color.r > colored.color.g * 1.08 && colored.color.g > colored.color.b * 1.03;
        const isSkin = /skin|face|hand|flesh|head/.test(label) || (!/cloth|shirt|uniform|jacket|pants|trouser|outfit|body|torso|suit/.test(label) && warmSkinTone);
        const isClothing = /cloth|shirt|uniform|jacket|pants|trouser|outfit|body|torso|suit/.test(label);
        if (isSkin) {
          // Keep the source skin tone intact while giving it a warmer, less washed-out finish.
          colored.color.multiply(new THREE.Color(0xe8d0bd));
        } else if (isClothing) {
          colored.color.copy(uniform);
        } else if (police) {
          const equipment = /metal|weapon|gun|boot|shoe|visor|glass|belt/.test(label);
          if (equipment) colored.color.multiply(new THREE.Color(0xb6c2d2));
          else colored.color.copy(uniform);
        } else {
          colored.color.multiply(accent);
        }
      }
      return material;
    });
    mesh.material = Array.isArray(mesh.material) ? styled : styled[0];
  });
}

function normalizeModel(model: THREE.Object3D, targetHeight: number): THREE.Group {
  model.updateMatrixWorld(true);
  const bounds = new THREE.Box3().setFromObject(model);
  const sourceSize = bounds.getSize(new THREE.Vector3());
  const center = bounds.getCenter(new THREE.Vector3());
  const scale = targetHeight / Math.max(sourceSize.y, 0.001);
  const group = new THREE.Group();
  model.scale.setScalar(scale);
  model.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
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
