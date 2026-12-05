import { Gauge } from '../projects/types';

export type RavelryYarn = {
  id: number;
  name: string;
};

export type RavelryColourway = {
  id: number;
  name: string;
  code?: string;
  photoUrl?: string;
};

export type RavelryYarnDetails = {
  permalink: string;
  colourways: RavelryColourway[];
};

export const RAVELRY_YARN_SEARCH_PATH = '/api/ravelry/yarns';
export const RAVELRY_YARN_PATH = '/api/ravelry/yarn';
export const RAVELRY_COLOURWAY_COLOUR_PATH = '/api/ravelry/colourway-colour';

export type RavelryPattern = {
  id: number;
  name: string;
  permalink: string;
};

export const RAVELRY_CRAFT_IDS = { crochet: 1, knitting: 2 } as const;
export type RavelryCraft = keyof typeof RAVELRY_CRAFT_IDS;

export type RavelryPack = {
  yarnName: string;
  yarnId?: number;
  colourway: string;
  skeins: number;
  dyeLot?: string;
};

export type RavelryProjectUpload = {
  name: string;
  craft: RavelryCraft;
  pattern?: { name?: string; url?: string; ravelryId?: number };
  startedOn?: string;
  finishedOn?: string;
  gauge?: Pick<Gauge, 'stitches' | 'rows'>;
  needleSizesMm: number[];
  packs: RavelryPack[];
  notes?: string;
};

export type RavelryProjectLookups = {
  patternId?: number;
  needleSizeIds: number[];
  finishedStatusId?: number;
};

export type UploadedRavelryProject = {
  id: number;
  url: string;
};

export const RAVELRY_PATTERN_SEARCH_PATH = '/api/ravelry/patterns';
export const RAVELRY_PROJECTS_PATH = '/api/ravelry/projects';
export const RAVELRY_PROJECT_PHOTOS_PATH = '/api/ravelry/project-photos';
