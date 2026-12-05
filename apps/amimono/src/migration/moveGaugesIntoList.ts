import { Database, get, ref, update } from 'firebase/database';
import { V2_ROOT } from 'shared/localFirst/dataShape';
import { AMIMONO_SUBTREE } from '../localFirst/amimonoDataShape';
import {
  CUSTOM_PATTERNS_KEY,
  PatternGauge,
  SleeveStepKey,
  StepGaugeIds,
} from '../patterns/types';

const PATTERNS_ROOT = `${V2_ROOT}/${AMIMONO_SUBTREE}/${CUSTOM_PATTERNS_KEY}`;

const SLEEVE_STEPS: SleeveStepKey[] = [
  'castOn',
  'ribbing',
  'increases',
  'underarmBindOff',
  'capDecreases',
  'slowCapDecreases',
  'capBindOff',
];

type OldGauge = Omit<PatternGauge, 'id' | 'position'>;

type StoredPattern = { gauge?: OldGauge; sleeveGauge?: OldGauge };

// Earlier versions saved one body gauge and one sleeve gauge on each pattern.
export async function moveGaugesIntoList(database: Database) {
  const patterns: Record<string, StoredPattern> | null = (
    await get(ref(database, PATTERNS_ROOT))
  ).val();

  const updates = Object.fromEntries(
    Object.entries(patterns ?? {}).flatMap(([id, pattern]) =>
      createGaugeUpdates(id, pattern),
    ),
  );
  if (Object.keys(updates).length === 0) return;

  await update(ref(database, PATTERNS_ROOT), updates);
}

function createGaugeUpdates(
  id: string,
  { gauge, sleeveGauge }: StoredPattern,
): [string, unknown][] {
  const oldGauges = [gauge, sleeveGauge].filter((old) => old !== undefined);
  if (oldGauges.length === 0) return [];

  const gauges = oldGauges.map((old, index): PatternGauge => ({
    ...old,
    id: crypto.randomUUID(),
    position: index + 1,
  }));
  const sleeveGaugeId = gauge && sleeveGauge ? gauges[1].id : undefined;
  const stepGauges: StepGaugeIds | null = sleeveGaugeId
    ? {
        sleeves: Object.fromEntries(
          SLEEVE_STEPS.map((step) => [step, sleeveGaugeId]),
        ),
      }
    : null;

  return [
    [
      `${id}/gauges`,
      Object.fromEntries(gauges.map((converted) => [converted.id, converted])),
    ],
    [`${id}/stepGauges`, stepGauges],
    [`${id}/gauge`, null],
    [`${id}/sleeveGauge`, null],
  ];
}
