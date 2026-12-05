import { Craft } from './types';

export const STOCKING_STITCH = 'stocking stitch';

export type StitchPatternChoices = {
  defaultPattern: string;
  otherPatterns: string[];
};

export function findDefaultStitchPattern(craft?: Craft | null) {
  return craft === 'crochet' ? 'double crochet' : STOCKING_STITCH;
}
