import { Craft } from '../projects/types';
import { RAVELRY_CRAFT_IDS, RavelryCraft } from './types';

export function isRavelryCraft(
  craft: Craft | undefined,
): craft is RavelryCraft {
  return !!craft && Object.hasOwn(RAVELRY_CRAFT_IDS, craft);
}
