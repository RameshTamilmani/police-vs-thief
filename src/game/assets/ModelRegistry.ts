import type { PoliceUnitType, ThiefUnitType } from '../../types';
import type * as THREE from 'three';

/** Retained as a compatibility type for optional model integrations; Step 1 uses sprites only. */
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

export interface CharacterModelInstance {
  group: THREE.Group;
  mixer: THREE.AnimationMixer;
  play: (state: CharacterAnimationState, fadeSeconds?: number) => void;
  update: (deltaSeconds: number) => void;
  hasAnimation: (state: CharacterAnimationState) => boolean;
}

/**
 * GLB loading is intentionally disabled for the lightweight illustrated-character path.
 * Keep this no-op facade so callers from older integrations cannot trigger network loads.
 */
export class ModelRegistry {
  preload(): Promise<void> {
    return Promise.resolve();
  }

  has(_key: ModelKey): boolean {
    return false;
  }

  getAnimationNames(_key: CharacterModelKey): string[] {
    return [];
  }

  createCharacter(
    _key: CharacterModelKey,
    _facing: 'positive-x' | 'negative-x',
    _variant?: PoliceUnitType | ThiefUnitType
  ): CharacterModelInstance | null {
    return null;
  }

  dispose() {}
}

export const modelRegistry = new ModelRegistry();
