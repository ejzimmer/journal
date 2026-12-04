import { useState } from 'react';
import { parseNumber } from '../edit/projectDraft';
import {
  areBlockMeasurementsEqual,
  BlockDraft,
  BlockMeasurementDraft,
  convertBlockDraft,
  createBlockDraft,
  createBlockMeasurementDraft,
} from './patternDrafts';
import { MEASUREMENT_KEYS } from './measurements';
import {
  calculateEasedTotal,
  findBodyMeasurementsForBlock,
  resolveBlockBaseMeasurements,
  SavedPatternSets,
} from './resolvePatternMeasurements';
import { BlockBase, PatternBlock, MeasurementKey } from './types';
import { useSavedSetSelection } from './useSavedSetSelection';

export type BlockRowState = {
  draft: BlockMeasurementDraft;
  automaticTotalCm?: number;
  displayedTotal: string;
  isEaseChanged: boolean;
  isTotalChanged: boolean;
};

export function useBlockEditor(
  sets: SavedPatternSets,
  saveBlock: (block: PatternBlock) => void,
) {
  const { savedSets, selectedId, selected, selectSet } = useSavedSetSelection(
    sets.blocks,
  );
  const [chosenNewBase, setChosenNewBase] = useState<BlockBase>();
  const [editedDraft, setDraft] = useState<BlockDraft>();

  const baseOptions = listBlockBaseOptions(sets);
  const basedOn = selected?.basedOn ?? chosenNewBase ?? baseOptions[0]?.base;
  const baseMeasurements = basedOn
    ? resolveBlockBaseMeasurements(basedOn, sets)
    : {};
  const bodyMeasurements =
    basedOn && findBodyMeasurementsForBlock(basedOn, sets);
  const draft = editedDraft ?? createBlockDraft(selected?.measurements);

  const findRowDraft = (key: MeasurementKey) =>
    draft[key] ?? createBlockMeasurementDraft(baseMeasurements[key]);
  const calculateDisplayedTotal = (
    key: MeasurementKey,
    { easeCm, totalCm }: BlockMeasurementDraft,
  ) =>
    parseNumber(totalCm) ??
    calculateEasedTotal(key, parseNumber(easeCm), bodyMeasurements);
  const findResetTarget = (key: MeasurementKey) =>
    basedOn?.type === 'block'
      ? createBlockMeasurementDraft(baseMeasurements[key])
      : { ...findRowDraft(key), totalCm: '' };

  const rowDrafts = Object.fromEntries(
    MEASUREMENT_KEYS.map((key) => [key, findRowDraft(key)]),
  ) as Record<MeasurementKey, BlockMeasurementDraft>;
  const measurements = convertBlockDraft(rowDrafts, baseMeasurements);
  const isChanged = MEASUREMENT_KEYS.some(
    (key) =>
      !areBlockMeasurementsEqual(
        measurements[key],
        selected?.measurements?.[key],
      ),
  );

  const describeRow = (key: MeasurementKey): BlockRowState => {
    const rowDraft = rowDrafts[key];
    const resetTarget = findResetTarget(key);
    const totalCm = calculateDisplayedTotal(key, rowDraft);
    const resetTotalCm = calculateDisplayedTotal(key, resetTarget);
    return {
      draft: rowDraft,
      automaticTotalCm: calculateEasedTotal(
        key,
        parseNumber(rowDraft.easeCm),
        bodyMeasurements,
      ),
      displayedTotal: totalCm === undefined ? '' : String(totalCm),
      isEaseChanged:
        parseNumber(rowDraft.easeCm) !== parseNumber(resetTarget.easeCm),
      isTotalChanged: resetTotalCm !== undefined && totalCm !== resetTotalCm,
    };
  };

  const setRowDraft = (key: MeasurementKey, rowDraft: BlockMeasurementDraft) =>
    setDraft({ ...draft, [key]: rowDraft });

  const selectBlock = (id: string) => {
    selectSet(id);
    setDraft(undefined);
  };

  return {
    savedSets,
    selectedId,
    selected,
    selectBlock,
    baseOptions,
    basedOn,
    chooseNewBase: (base: BlockBase) => {
      setChosenNewBase(base);
      setDraft(undefined);
    },
    bodyMeasurements,
    describeRow,
    setRowDraft,
    resetRow: (key: MeasurementKey) => setRowDraft(key, findResetTarget(key)),
    isChanged,
    updateSelected: () => {
      if (!selected) return;
      saveBlock({ ...selected, measurements });
      setDraft(undefined);
    },
    saveAsNew: (name: string) => {
      const newBase: BlockBase | undefined = selected
        ? { type: 'block', id: selected.id }
        : basedOn;
      if (!newBase) return;
      const id = crypto.randomUUID();
      saveBlock({
        id,
        name,
        basedOn: newBase,
        measurements: convertBlockDraft(
          rowDrafts,
          resolveBlockBaseMeasurements(newBase, sets),
        ),
      });
      selectBlock(id);
    },
  };
}

function listBlockBaseOptions(sets: SavedPatternSets) {
  return [
    ...Object.values(sets.bodyMeasurements).map(({ id, name }) => ({
      base: { type: 'bodyMeasurements', id } as BlockBase,
      name,
      group: 'Body measurements',
    })),
    ...Object.values(sets.blocks).map(({ id, name }) => ({
      base: { type: 'block', id } as BlockBase,
      name,
      group: 'Blocks',
    })),
  ];
}
