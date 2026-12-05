import { useState } from 'react';
import { parseNumber } from '../edit/projectDraft';
import { listPatternGauges } from './listPatternGauges';
import {
  addPatternGaugeDraft,
  convertPatternGaugeDrafts,
  convertPatternMeasurementsDraft,
  createPatternGaugeDrafts,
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
  areStepGaugeIdsEqual,
  chooseStepGauge,
  removeUnknownGaugeIds,
} from './stepGaugeIds';
import {
  CustomPattern,
  MeasurementKey,
  PatternBase,
  PatternGauge,
  PatternPieceKey,
  PatternStepKey,
  StepGaugeIds,
} from './types';
import { useSavedSetSelection } from './useSavedSetSelection';

type PatternDraft = {
  measurements: PatternMeasurementsDraft;
  gauges: PatternGaugeDraft[];
  stepGauges: StepGaugeIds;
};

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
    gauges: createPatternGaugeDrafts(listPatternGauges(gaugeSource?.gauges)),
    stepGauges: gaugeSource?.stepGauges ?? {},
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
  const gauges = convertPatternGaugeDrafts(draft.gauges);
  const stepGauges = removeUnknownGaugeIds(draft.stepGauges, gauges);
  const isChanged =
    MEASUREMENT_KEYS.some(
      (key) => measurements[key] !== selected?.measurements?.[key],
    ) ||
    !areGaugeListsEqual(gauges, listPatternGauges(selected?.gauges)) ||
    !areStepGaugeIdsEqual(stepGauges, selected?.stepGauges);

  const selectPattern = (id: string) => {
    selectSet(id);
    setDraft(undefined);
  };
  const setMeasurementsDraft = (measurementsDraft: PatternMeasurementsDraft) =>
    setDraft({ ...draft, measurements: measurementsDraft });

  const createPattern = (
    id: string,
    name: string,
    base: PatternBase,
  ): CustomPattern => ({
    id,
    name,
    basedOn: base,
    measurements: convertPatternMeasurementsDraft(
      values,
      resolvePatternBaseMeasurements(base, sets),
    ),
    gauges: Object.fromEntries(gauges.map((gauge) => [gauge.id, gauge])),
    stepGauges,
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
    gaugeDrafts: draft.gauges,
    setGaugeDraft: (gaugeDraft: PatternGaugeDraft) =>
      setDraft({
        ...draft,
        gauges: draft.gauges.map((existing) =>
          existing.id === gaugeDraft.id ? gaugeDraft : existing,
        ),
      }),
    addGauge: () =>
      setDraft({ ...draft, gauges: addPatternGaugeDraft(draft.gauges) }),
    gauges,
    chooseStepGauge: (
      piece: PatternPieceKey,
      step: PatternStepKey,
      gaugeId: string,
    ) =>
      setDraft({
        ...draft,
        stepGauges: chooseStepGauge(stepGauges, gauges, piece, step, gaugeId),
      }),
    inputs: convertMeasurementsToInputs(
      { ...baseMeasurements, ...measurements },
      gauges,
      stepGauges,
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

function areGaugesEqual(first: PatternGauge, second?: PatternGauge) {
  return (
    first.id === second?.id &&
    first.stitches === second.stitches &&
    first.rows === second.rows &&
    first.needleMm === second.needleMm &&
    first.stitchPattern === second.stitchPattern &&
    first.yarn === second.yarn
  );
}

function areGaugeListsEqual(first: PatternGauge[], second: PatternGauge[]) {
  return (
    first.length === second.length &&
    first.every((gauge, index) => areGaugesEqual(gauge, second[index]))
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
