import { sortByPosition } from 'shared/drag-and-drop/utils';
import { canLinkCustomPattern } from '../projects/canLinkCustomPattern';
import {
  Colourway,
  Gauge,
  Project,
  ProjectPattern,
  Yarn,
} from '../projects/types';
import { parseRavelryName } from '../projects/parseRavelryName';
import { YarnName } from './YarnNamePicker';

// Number inputs hold strings so a half-typed value stays as typed, optional
// text is '' so inputs stay controlled, and rows are arrays in display order.
export type ColourwayDraft = Omit<
  Colourway,
  'skeins' | 'dyeLot' | 'position'
> & {
  skeins: string;
  dyeLot: string;
};

export type GaugeDraft = Pick<Gauge, 'id'> &
  Record<'stitches' | 'rows' | 'needleMm' | 'stitchPattern', string>;

export type YarnDraft = Omit<Yarn, 'colourways' | 'gauges' | 'position'> & {
  colourways: ColourwayDraft[];
  gauges: GaugeDraft[];
};

export type PatternDraft = {
  text: string;
  customPatternId?: string;
};

export type ProjectDraft = Omit<
  Project,
  'description' | 'pattern' | 'yarns'
> & {
  pattern: PatternDraft;
  yarns: YarnDraft[];
};

// Saving writes each field separately, and null deletes it, so a field the
// user cleared has to be sent as null rather than left out.
type Removable<T> = { [K in keyof T]-?: T[K] | null };

export type ProjectFields = Pick<Project, 'type'> &
  Removable<Pick<Project, 'craft' | 'pattern' | 'yarns' | 'recipientId'>>;

export function removeRavelryPhoto({
  photoUrl,
  colour,
  ...colourway
}: ColourwayDraft): ColourwayDraft {
  return colourway;
}

export function createColourwayDraft(): ColourwayDraft {
  return { id: crypto.randomUUID(), name: '', skeins: '', dyeLot: '' };
}

export function createGaugeDraft(): GaugeDraft {
  return {
    id: crypto.randomUUID(),
    stitches: '',
    rows: '',
    needleMm: '',
    stitchPattern: '',
  };
}

export function isGaugeDraftEmpty({ id, ...fields }: GaugeDraft) {
  return Object.values(fields).every((value) => !value.trim());
}

export function getStitchPatterns(yarns: YarnDraft[]) {
  const stitchPatterns = yarns.flatMap(({ gauges }) =>
    gauges.map(({ stitchPattern }) => stitchPattern.trim()),
  );
  return [...new Set(stitchPatterns.filter(Boolean))];
}

export function createYarnDraft({ name, ravelryId }: YarnName): YarnDraft {
  return {
    id: crypto.randomUUID(),
    name,
    ...(ravelryId && { ravelryId }),
    colourways: [createColourwayDraft()],
    gauges: [createGaugeDraft()],
  };
}

export function createProjectDraft(project: Project): ProjectDraft {
  return {
    ...project,
    pattern: createPatternDraft(project.pattern),
    yarns: sortByPosition(Object.values(project.yarns ?? {})).map((yarn) => ({
      ...yarn,
      colourways: createColourwayDrafts(yarn.colourways),
      gauges: createGaugeDrafts(yarn.gauges),
    })),
  };
}

function createColourwayDrafts(
  colourways: Record<string, Colourway> = {},
): ColourwayDraft[] {
  if (!Object.keys(colourways).length) return [createColourwayDraft()];

  return sortByPosition(Object.values(colourways)).map((colourway) => ({
    ...colourway,
    skeins: String(colourway.skeins),
    dyeLot: colourway.dyeLot ?? '',
  }));
}

function createGaugeDrafts(gauges: Record<string, Gauge> = {}): GaugeDraft[] {
  if (!Object.keys(gauges).length) return [createGaugeDraft()];

  return sortByPosition(Object.values(gauges)).map((gauge) => ({
    id: gauge.id,
    stitches: String(gauge.stitches ?? ''),
    rows: String(gauge.rows ?? ''),
    needleMm: String(gauge.needleMm ?? ''),
    stitchPattern: gauge.stitchPattern ?? '',
  }));
}

export function convertDraftToFields(draft: ProjectDraft): ProjectFields {
  return {
    type: draft.type,
    craft: draft.craft ?? null,
    pattern: convertPattern(
      draft.pattern,
      canLinkCustomPattern(draft.type, draft.craft),
    ),
    yarns: convertYarns(draft.yarns),
    recipientId: (draft.type === 'socks' && draft.recipientId) || null,
  };
}

function createPatternDraft(pattern: ProjectPattern | undefined) {
  return {
    text: pattern?.url || pattern?.name || '',
    ...(pattern?.customPatternId && {
      customPatternId: pattern.customPatternId,
    }),
  };
}

function convertPattern(
  draft: PatternDraft,
  isLinkAllowed: boolean,
): ProjectPattern | null {
  const pattern = draft.text.trim();
  if (!pattern) return null;
  if (draft.customPatternId && isLinkAllowed) {
    return { name: pattern, customPatternId: draft.customPatternId };
  }
  if (/^https?:\/\//.test(pattern)) {
    return parseRavelryName(pattern) ?? { url: pattern };
  }
  return { name: pattern };
}

function convertYarns(yarnDrafts: YarnDraft[]) {
  const yarns = yarnDrafts
    .map((yarnDraft) => ({
      name: yarnDraft.name.trim(),
      id: yarnDraft.id,
      ...(yarnDraft.ravelryId && { ravelryId: yarnDraft.ravelryId }),
      colourways: yarnDraft.colourways
        .map(convertColourway)
        .filter((colourway) => colourway !== null),
      gauges: yarnDraft.gauges
        .map(convertGauge)
        .filter((gauge) => gauge !== null),
    }))
    .filter(
      (yarn) => yarn.name || yarn.colourways.length || yarn.gauges.length,
    );
  if (!yarns.length) return null;

  return Object.fromEntries(
    yarns.map(({ colourways, gauges, ...yarn }, index): [string, Yarn] => [
      yarn.id,
      {
        ...yarn,
        position: index + 1,
        ...(colourways.length && {
          colourways: createPositionedRecord(colourways),
        }),
        ...(gauges.length && { gauges: createPositionedRecord(gauges) }),
      },
    ]),
  );
}

function createPositionedRecord<T extends { id: string }>(items: T[]) {
  return Object.fromEntries(
    items.map((item, index) => [item.id, { ...item, position: index + 1 }]),
  );
}

function convertColourway(
  draft: ColourwayDraft,
): Omit<Colourway, 'position'> | null {
  const name = draft.name.trim();
  const dyeLot = draft.dyeLot.trim();
  const skeins = parseNumber(draft.skeins);
  if (!name && !dyeLot && skeins === undefined) return null;

  return {
    id: draft.id,
    name,
    skeins: skeins ?? 0,
    ...(dyeLot && { dyeLot }),
    ...(draft.photoUrl && { photoUrl: draft.photoUrl }),
    ...(draft.colour && { colour: draft.colour }),
  };
}

export function convertGauge(
  draft: GaugeDraft,
): Omit<Gauge, 'position'> | null {
  if (isGaugeDraftEmpty(draft)) return null;

  const stitchPattern = draft.stitchPattern.trim();
  return {
    id: draft.id,
    ...withoutEmptyValues({
      stitches: parseNumber(draft.stitches),
      rows: parseNumber(draft.rows),
      needleMm: parseNumber(draft.needleMm),
    }),
    ...(stitchPattern && { stitchPattern }),
  };
}

export function parseNumber(value: string) {
  const number = parseFloat(value);
  return Number.isNaN(number) ? undefined : number;
}

function withoutEmptyValues<
  T extends Record<string, string | number | undefined>,
>(values: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(values).filter(
      ([, value]) => value !== undefined && value !== '',
    ),
  ) as Partial<T>;
}
