import { Craft } from './types';

export const STOCKING_STITCH = 'stocking stitch';

export function findDefaultStitchPattern(craft?: Craft) {
  return craft === 'crochet' ? 'double crochet' : STOCKING_STITCH;
}
