import { Craft } from './types';

export const STOCKING_STITCH = 'stocking stitch';
const DOUBLE_CROCHET = 'double crochet';

export function findDefaultStitchPattern(craft?: Craft) {
  return craft === 'crochet' ? DOUBLE_CROCHET : STOCKING_STITCH;
}
