import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import type { PoliceUnitType, ThiefUnitType } from '../../types';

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

export type CharacterBoneName =
  | 'Hips'
  | 'Spine'
  | 'Chest'
  | 'UpperChest'
  | 'Neck'
  | 'Head'
  | 'LeftShoulder'
  | 'RightShoulder'
  | 'LeftArm'
  | 'RightArm'
  | 'LeftForeArm'
  | 'RightForeArm'
  | 'LeftHand'
  | 'RightHand'
  | 'LeftUpLeg'
  | 'RightUpLeg'
  | 'LeftLeg'
  | 'RightLeg'
  | 'LeftFoot'
  | 'RightFoot'
  | 'LeftToes'
  | 'RightToes';

export interface CharacterModelInstance {
  /** Outer, pre-rotated holder. Add this to the unit group. */
  group: THREE.Group;
  /** Local +Z/-Z direction the source model faces before the holder rotation. */
  forwardSign: 1 | -1;
  mixer: THREE.AnimationMixer;
  bones: Partial<Record<CharacterBoneName, THREE.Object3D>>;
  /** Per-instance body materials (safe to tint / flash / fade). */
  materials: THREE.MeshStandardMaterial[];
  play: (state: CharacterAnimationState, fadeSeconds?: number) => void;
  update: (deltaSeconds: number) => void;
  hasAnimation: (state: CharacterAnimationState) => boolean;
  getClipDuration: (state: CharacterAnimationState) => number;
}

export interface CharacterModelOptions {
  facing: 'positive-x' | 'negative-x';
  targetHeight?: number;
  tint?: THREE.ColorRepresentation;
}

const MODEL_URLS: Record<CharacterModelKey, string> = {
  police_officer: '/models/police_officer.glb',
  police_swat: '/models/police_swat.glb',
  eod_bot: '/models/eod_bot.glb',
  thief_runner: '/models/thief_runner.glb',
  thief_gunner: '/models/thief_gunner.glb',
  thief_breacher: '/models/thief_breacher.glb',
  thief_saboteur: '/models/thief_saboteur.glb',
};

const STATE_CLIPS: Record<Exclude<CharacterAnimationState, 'Hit'>, string[]> = {
  Idle: ['idle'],
  Walk: ['walk'],
  Run: ['run'],
  Attack: ['attack', 'punch', 'kick'],
  Shoot: ['shoot'],
  Death: ['death'],
};

const ONE_SHOT_STATES: ReadonlySet<CharacterAnimationState> = new Set(['Attack', 'Shoot', 'Death']);

const BONE_NAMES: readonly CharacterBoneName[] = [
  'Hips', 'Spine', 'Chest', 'UpperChest', 'Neck', 'Head',
  'LeftShoulder', 'RightShoulder', 'LeftArm', 'RightArm',
  'LeftForeArm', 'RightForeArm', 'LeftHand', 'RightHand',
  'LeftUpLeg', 'RightUpLeg', 'LeftLeg', 'RightLeg',
  'LeftFoot', 'RightFoot', 'LeftToes', 'RightToes',
];

interface LoadedModel {
  scene: THREE.Group;
  clips: THREE.AnimationClip[];
  height: number;
}

function findNodeByName(root: THREE.Object3D, name: string): THREE.Object3D | null {
  const direct = root.getObjectByName(name);
  if (direct) return direct;
  let match: THREE.Object3D | null = null;
  root.traverse((obj) => {
    if (match && match.name) return;
    if (obj.name === name || obj.name.endsWith(`:${name}`) || obj.name.endsWith(`_${name}`)) match = obj;
  });
  return match;
}

/**
 * Loads the rigged character GLBs once, then builds lightweight per-unit
 * instances (cloned skeleton, cloned materials, shared clips) for the street
 * battlefield. No flat sprite fallbacks live here.
 */
export class ModelRegistry {
  private models = new Map<CharacterModelKey, LoadedModel>();
  private loadPromise: Promise<void> | null = null;
  private loader = new GLTFLoader();
  private ready = false;

  get isReady() {
    return this.ready;
  }

  preload(): Promise<void> {
    if (this.loadPromise) return this.loadPromise;
    this.loadPromise = (async () => {
      const keys = Object.keys(MODEL_URLS) as CharacterModelKey[];
      await Promise.all(keys.map(async (key) => {
        try {
          const gltf = await this.loader.loadAsync(MODEL_URLS[key]);
          const scene = gltf.scene;
          scene.updateMatrixWorld(true);
          const box = new THREE.Box3().setFromObject(scene);
          const height = Math.max(0.001, box.max.y - box.min.y);
          this.models.set(key, { scene, clips: gltf.animations ?? [], height });
        } catch (error) {
          console.warn(`[Models] Failed to load ${key}`, error);
        }
      }));
      this.ready = true;
    })();
    return this.loadPromise;
  }

  has(key: ModelKey): boolean {
    return this.models.has(key);
  }

  getAnimationNames(key: CharacterModelKey): string[] {
    return this.models.get(key)?.clips.map((clip) => clip.name) ?? [];
  }

  createCharacter(
    key: CharacterModelKey,
    options: CharacterModelOptions,
    _variant?: PoliceUnitType | ThiefUnitType
  ): CharacterModelInstance | null {
    const loaded = this.models.get(key);
    if (!loaded) return null;

    const root = cloneSkeleton(loaded.scene) as THREE.Group;
    root.updateMatrixWorld(true);

    // Derive which way the bind-pose model looks from its toe joints so gear,
    // weapons and the holder rotation stay aligned for every source file.
    const foot = findNodeByName(root, 'LeftFoot');
    const toes = findNodeByName(root, 'LeftToes');
    let forwardSign: 1 | -1 = 1;
    if (foot && toes) {
      const footPos = new THREE.Vector3();
      const toePos = new THREE.Vector3();
      foot.getWorldPosition(footPos);
      toes.getWorldPosition(toePos);
      forwardSign = toePos.z - footPos.z >= 0 ? 1 : -1;
    }

    const materials: THREE.MeshStandardMaterial[] = [];
    const materialClones = new Map<THREE.Material, THREE.Material>();
    const tint = options.tint !== undefined ? new THREE.Color(options.tint) : null;
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) mesh.frustumCulled = false;
      const source = mesh.material;
      const cloneOne = (material: THREE.Material) => {
        let cloned = materialClones.get(material);
        if (!cloned) {
          cloned = material.clone();
          materialClones.set(material, cloned);
          const std = cloned as THREE.MeshStandardMaterial;
          if (std.isMeshStandardMaterial) {
            if (tint) std.color.multiply(tint);
            if (!std.userData.baseColor) std.userData.baseColor = std.color.clone();
            materials.push(std);
          }
        }
        return cloned;
      };
      mesh.material = Array.isArray(source) ? source.map(cloneOne) : cloneOne(source);
    });

    const rawBox = new THREE.Box3().setFromObject(root);
    const center = rawBox.getCenter(new THREE.Vector3());
    root.position.set(-center.x, -rawBox.min.y, -center.z);
    const naturalHeight = Math.max(0.001, rawBox.max.y - rawBox.min.y);
    const targetHeight = options.targetHeight ?? 2.05;

    const holder = new THREE.Group();
    holder.name = 'character-model';
    holder.userData.modelKey = key;
    holder.scale.setScalar(targetHeight / naturalHeight);
    holder.rotation.y = (options.facing === 'positive-x' ? 1 : -1) * (Math.PI / 2) * forwardSign;
    holder.add(root);

    const bones: Partial<Record<CharacterBoneName, THREE.Object3D>> = {};
    for (const name of BONE_NAMES) {
      const bone = findNodeByName(root, name);
      if (bone) bones[name] = bone;
    }

    const mixer = new THREE.AnimationMixer(root);
    const actions = new Map<string, THREE.AnimationAction>();
    for (const clip of loaded.clips) {
      const action = mixer.clipAction(clip);
      actions.set(clip.name.toLowerCase(), action);
    }

    const resolveAction = (state: CharacterAnimationState): { action: THREE.AnimationAction; name: string } | null => {
      if (state === 'Hit') return null;
      const candidates = STATE_CLIPS[state];
      for (const candidate of candidates) {
        const action = actions.get(candidate);
        if (action) return { action, name: candidate };
      }
      return null;
    };

    let currentAction: THREE.AnimationAction | null = null;
    let currentState: CharacterAnimationState | null = null;

    const play = (state: CharacterAnimationState, fadeSeconds = 0.18) => {
      if (state === 'Hit') return;
      const resolved = resolveAction(state);
      if (!resolved) return;
      const next = resolved.action;
      if (currentAction === next && currentState === state) return;
      const previous = currentAction;
      next.enabled = true;
      next.reset();
      next.setEffectiveTimeScale(1);
      next.setEffectiveWeight(1);
      if (ONE_SHOT_STATES.has(state)) {
        next.setLoop(THREE.LoopOnce, 1);
        next.clampWhenFinished = true;
      } else {
        next.setLoop(THREE.LoopRepeat, Infinity);
        next.clampWhenFinished = false;
      }
      next.play();
      if (previous && previous !== next) {
        if (fadeSeconds > 0) previous.crossFadeTo(next, fadeSeconds, false);
        else previous.stop();
      }
      currentAction = next;
      currentState = state;
    };

    play('Idle', 0);
    mixer.update(0.4);

    return {
      group: holder,
      forwardSign,
      mixer,
      bones,
      materials,
      play,
      update: (deltaSeconds: number) => mixer.update(deltaSeconds),
      hasAnimation: (state: CharacterAnimationState) => resolveAction(state) !== null,
      getClipDuration: (state: CharacterAnimationState) => {
        const resolved = resolveAction(state);
        return resolved?.action.getClip().duration ?? 0;
      },
    };
  }

  dispose() {
    const textures = new Set<THREE.Texture>();
    for (const { scene } of this.models.values()) {
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry?.dispose();
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const mat of mats) {
          const std = mat as THREE.MeshStandardMaterial;
          for (const map of [std.map, std.normalMap, std.roughnessMap, std.metalnessMap, std.emissiveMap, std.aoMap]) {
            if (map) textures.add(map);
          }
          mat.dispose();
        }
      });
    }
    textures.forEach((texture) => texture.dispose());
    this.models.clear();
    this.loadPromise = null;
    this.ready = false;
  }
}

export const modelRegistry = new ModelRegistry();
