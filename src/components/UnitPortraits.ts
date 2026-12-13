import { PoliceUnitType } from '../types';
import { POLICE_UNITS } from '../game/constants';
import { getPoliceUnitPortraitDataUrl } from '../game/scene/CharacterBuilder';

let cachedPortraits: Record<PoliceUnitType, string> | null = null;

/**
 * Built synchronously on first access so the dock's very first paint already
 * shows the canvas sprite busts; there is no fallback icon pass to flash.
 */
export function getUnitPortraits(): Record<PoliceUnitType, string> {
  if (!cachedPortraits) {
    cachedPortraits = {} as Record<PoliceUnitType, string>;
    for (const type of Object.keys(POLICE_UNITS) as PoliceUnitType[]) {
      cachedPortraits[type] = getPoliceUnitPortraitDataUrl(type);
    }
  }
  return cachedPortraits;
}
