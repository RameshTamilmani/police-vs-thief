import { PoliceUnitType } from '../types';
import { POLICE_UNITS } from '../game/constants';
import { getPoliceUnitPortraitDataUrl } from '../game/scene/CharacterBuilder';

/** The dock uses the exact cached 512px canvas art rendered by battlefield sprites. */
export function renderUnitPortraits(): Partial<Record<PoliceUnitType, string>> {
  const portraits: Partial<Record<PoliceUnitType, string>> = {};
  for (const type of Object.keys(POLICE_UNITS) as PoliceUnitType[]) {
    portraits[type] = getPoliceUnitPortraitDataUrl(type);
  }
  return portraits;
}
