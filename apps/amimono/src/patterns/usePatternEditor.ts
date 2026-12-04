import { useState } from 'react';
import { parseNumber } from '../edit/projectDraft';
import {
  convertPatternGaugeDraft,
  convertPatternMeasurementsDraft,
  createPatternGaugeDraft,
  createPatternMeasurementsDraft,
  PatternGaugeDraft,
  PatternMeasurementsDraft,
} from './patternDrafts';
import { MEASUREMENT_KEYS } from './measurements';
import {
  convertMeasurementsToInputs,
  resolvePatternBaseMeasurements,
  SavedPatternSets,
} from './resolvePatternMeasurements';
import {
  PatternGauge,
  CustomPattern,
  MeasurementKey,
  PatternBase,
} from './types';
import { useSavedSetSelection } from './useSavedSetSelection';

type PatternDraft = {
  measurements: PatternMeasurementsDraft;
  gauge: PatternGaugeDraft;
  sleeveGauge: PatternGaugeDraft;
};

export type PatternGaugeKey = 'gauge' | 'sleeveGauge';

export function usePatternEditor(
  sets: SavedPatternSets,
  savePattern: (pattern: CustomPattern) => void,
  initialPatternId?: string,
) {
  const { savedSets, selectedId, selected, selectSet } = useSavedSetSelection(
    sets.patterns,
    initialPatternId,
  );
  const [chosenNewBase, setChosenNewBase] = useState<PatternBase>();
  const [editedDraft, setDraft] = useState<PatternDraft>();

  const baseOptions = listPatternBaseOptions(sets);
  const basedOn = selected?.basedOn ?? chosenNewBase ?? baseOptions[0]?.base;
  const baseMeasurements = basedOn
    ? resolvePatternBaseMeasurements(basedOn, sets)
    : {};
  const gaugeSource =
    selected ??
    (basedOn?.type === 'pattern' ? sets.patterns[basedOn.id] : undefined);
  const draft = editedDraft ?? {
    measurements: createPatternMeasurementsDraft(selected?.measurements),
    gauge: createPatternGaugeDraft(gaugeSource?.gauge),
    sleeveGauge: createPatternGaugeDraft(gaugeSource?.sleeveGauge),
  };

  const findBaseValue = (key: MeasurementKey) =>
    baseMeasurements[key] === undefined ? '' : String(baseMeasurements[key]);
  const values = Object.fromEntries(
    MEASUREMENT_KEYS.map((key) => [
      key,
      draft.measurements[key] ?? findBaseValue(key),
    ]),
  ) as Record<MeasurementKey, string>;
  const measurements = convertPatternMeasurementsDraft(
    values,
    baseMeasurements,
  );
  const gauge = convertPatternGaugeDraft(draft.gauge);
  const sleeveGauge = convertPatternGaugeDraft(draft.sleeveGauge);
  const isChanged =
    MEASUREMENT_KEYS.some(
      (key) => measurements[key] !== selected?.measurements?.[key],
    ) ||
    !areGaugesEqual(gauge, selected?.gauge) ||
    !areGaugesEqual(sleeveGauge, selected?.sleeveGauge);

  const selectPattern = (id: string) => {
    selectSet(id);
    setDraft(undefined);
  };
  const setMeasurementsDraft = (measurementsDraft: PatternMeasurementsDraft) =>
    setDraft({ ...draft, measurements: measurementsDraft });

  const createPattern = (id: string, name: string, base: PatternBase) => ({
    id,
    name,
    basedOn: base,
    measurements: convertPatternMeasurementsDraft(
      values,
      resolvePatternBaseMeasurements(base, sets),
    ),
    ...(gauge && { gauge }),
    ...(sleeveGauge && { sleeveGauge }),
  });

  return {
    savedSets,
    selectedId,
    selected,
    selectPattern,
    baseOptions,
    basedOn,
    chooseNewBase: (base: PatternBase) => {
      setChosenNewBase(base);
      setDraft(undefined);
    },
    values,
    isMeasurementChanged: (key: MeasurementKey) =>
      baseMeasurements[key] !== undefined &&
      parseNumber(values[key]) !== baseMeasurements[key],
    setMeasurement: (key: MeasurementKey, value: string) =>
      setMeasurementsDraft({ ...draft.measurements, [key]: value }),
    resetMeasurement: (key: MeasurementKey) =>
      setMeasurementsDraft({ ...draft.measurements, [key]: undefined }),
    gaugeDrafts: { gauge: draft.gauge, sleeveGauge: draft.sleeveGauge },
    setGaugeDraft: (key: PatternGaugeKey, gaugeDraft: PatternGaugeDraft) =>
      setDraft({ ...draft, [key]: gaugeDraft }),
    inputs: convertMeasurementsToInputs(
      { ...baseMeasurements, ...measurements },
      gauge,
      sleeveGauge,
    ),
    isChanged,
    updateSelected: () => {
      if (!selected) return;
      savePattern(createPattern(selected.id, selected.name, selected.basedOn));
      setDraft(undefined);
    },
    saveAsNew: (name: string) => {
      const newBase: PatternBase | undefined = selected
        ? { type: 'pattern', id: selected.id }
        : basedOn;
      if (!newBase) return;
      const id = crypto.randomUUID();
      savePattern(createPattern(id, name, newBase));
      selectPattern(id);
    },
  };
}

function areGaugesEqual(first?: PatternGauge, second?: PatternGauge) {
  return (
    first?.stitches === second?.stitches &&
    first?.rows === second?.rows &&
    first?.needleMm === second?.needleMm &&
    first?.stitchPattern === second?.stitchPattern &&
    first?.yarn === second?.yarn
  );
}

function listPatternBaseOptions(sets: SavedPatternSets) {
  return [
    ...Object.values(sets.blocks).map(({ id, name }) => ({
      base: { type: 'block', id } as PatternBase,
      name,
      group: 'Blocks',
    })),
    ...Object.values(sets.patterns).map(({ id, name }) => ({
      base: { type: 'pattern', id } as PatternBase,
      name,
      group: 'Patterns',
    })),
  ];
}
