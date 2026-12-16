import { BaseProject, BaseSubtask } from 'shared/projects/types';
import { SockProgress } from '../socks/types';
import { PatternStepPosition } from '../patterns/types';
import { StepPosition } from '../pdfPatterns/stepPosition';

export const PROJECTS_KEY = 'projects';
export const LISTS_KEY = 'lists';

export const LIST_KEYS = ['priority', 'portable', 'future', 'done'] as const;
export type ListKey = (typeof LIST_KEYS)[number];

export const PROJECT_TYPE_KEYS = [
  'socks',
  'jumper',
  'vest',
  'dress',
  'cardigan',
  'amigurumi',
  'hat',
  'blanket',
  'shawl',
  'accessory',
] as const;
export type ProjectType = (typeof PROJECT_TYPE_KEYS)[number];

export type Craft = 'knitting' | 'crochet' | 'weaving';

// Every Amimono project sits in the journal's yarn category.
export const PROJECT_CATEGORY = '🧶';

export type Subtask = BaseSubtask;

export type Colourway = {
  id: string;
  name: string;
  skeins: number;
  dyeLot?: string;
  photoUrl?: string;
  colour?: string;
  position: number;
};

export type Gauge = {
  id: string;
  stitches?: number;
  rows?: number;
  needleMm?: number;
  stitchPattern?: string;
  position: number;
};

export type Yarn = {
  id: string;
  name: string;
  ravelryId?: number;
  colourways?: Record<string, Colourway>;
  gauges?: Record<string, Gauge>;
  position: number;
};

export type ProjectPattern = {
  name?: string;
  url?: string;
  customPatternId?: string;
  pdfFileName?: string;
};

export type Project = BaseProject & {
  category: typeof PROJECT_CATEGORY;
  type: ProjectType;
  craft?: Craft;
  pattern?: ProjectPattern;
  yarns?: Record<string, Yarn>;
  subtasks?: Record<string, Subtask>;
  socks?: SockProgress;
  recipientId?: string;
  notes?: string;
  startedOn?: string;
  finishedOn?: string;
  ravelryUrl?: string;
  currentPatternStep?: PatternStepPosition;
  currentPdfRow?: StepPosition;
};

export type ListPosition = {
  list: ListKey;
  position: number;
};

export type ProjectPosition = {
  id: string;
  position: number;
  previous?: ListPosition;
};

export type ProjectLists = Record<ListKey, Project[]>;

export type StoredLists = Partial<
  Record<ListKey, Record<string, ProjectPosition>>
>;
