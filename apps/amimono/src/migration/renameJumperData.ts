import { Database, get, ref, update } from 'firebase/database';
import { V2_ROOT } from 'shared/localFirst/dataShape';
import { AMIMONO_SUBTREE } from '../localFirst/amimonoDataShape';
import { CUSTOM_PATTERNS_KEY, PATTERN_BLOCKS_KEY } from '../patterns/types';
import { PROJECTS_KEY } from '../projects/types';

const AMIMONO_ROOT = `${V2_ROOT}/${AMIMONO_SUBTREE}`;

type StoredAmimono = {
  jumperBlocks?: Record<string, unknown>;
  jumperPatterns?: Record<string, unknown>;
  projects?: Record<string, { pattern?: { jumperPatternId?: string } }>;
};

// Earlier versions saved blocks, patterns and project links under jumper
// names.
export async function renameJumperData(database: Database) {
  const amimono: StoredAmimono | null = (
    await get(ref(database, AMIMONO_ROOT))
  ).val();

  const updates = Object.fromEntries([
    ...createMoveUpdates(
      amimono?.jumperBlocks,
      'jumperBlocks',
      PATTERN_BLOCKS_KEY,
    ),
    ...createMoveUpdates(
      amimono?.jumperPatterns,
      'jumperPatterns',
      CUSTOM_PATTERNS_KEY,
    ),
    ...createProjectLinkUpdates(amimono?.projects),
  ]);
  if (Object.keys(updates).length === 0) return;

  await update(ref(database, AMIMONO_ROOT), updates);
}

function createMoveUpdates(
  records: Record<string, unknown> | undefined,
  oldKey: string,
  newKey: string,
): [string, unknown][] {
  if (!records) return [];
  return [
    ...Object.entries(records).map(([id, record]): [string, unknown] => [
      `${newKey}/${id}`,
      record,
    ]),
    [oldKey, null],
  ];
}

function createProjectLinkUpdates(
  projects: StoredAmimono['projects'],
): [string, unknown][] {
  return Object.entries(projects ?? {}).flatMap(
    ([projectId, project]): [string, unknown][] => {
      const id = project.pattern?.jumperPatternId;
      if (!id) return [];
      const patternPath = `${PROJECTS_KEY}/${projectId}/pattern`;
      return [
        [`${patternPath}/customPatternId`, id],
        [`${patternPath}/jumperPatternId`, null],
      ];
    },
  );
}
