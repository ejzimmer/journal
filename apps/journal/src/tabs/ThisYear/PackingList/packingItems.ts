import { getNextPosition } from 'shared/drag-and-drop/utils';
import { PACKING_STAGES, PackingItem, PackingStage } from './packingTypes';

type PackingItems = Record<string, PackingItem>;

export function getNextStage(stage: PackingStage): PackingStage | undefined {
  return PACKING_STAGES[PACKING_STAGES.indexOf(stage) + 1];
}

function promoteLaterItemsWhenNowIsEmpty(items: PackingItems): PackingItems {
  const allItems = Object.values(items);
  const hasItemsLeftToPackNow = allItems.some(
    (item) => item.stage === 'now' && !item.isPacked,
  );
  if (hasItemsLeftToPackNow) {
    return items;
  }

  return Object.fromEntries(
    allItems.map((item) => [
      item.id,
      item.stage === 'later' ? { ...item, stage: 'now' } : item,
    ]),
  );
}

export function addPackingItem(
  items: PackingItems,
  id: string,
  description: string,
): PackingItems {
  const nowItems = Object.values(items).filter(({ stage }) => stage === 'now');
  return {
    ...items,
    [id]: {
      id,
      description,
      stage: 'now',
      isPacked: false,
      position: getNextPosition(nowItems),
    },
  };
}

export function setItemPacked(
  items: PackingItems,
  id: string,
  isPacked: boolean,
): PackingItems {
  return promoteLaterItemsWhenNowIsEmpty({
    ...items,
    [id]: { ...items[id], isPacked },
  });
}

export function renamePackingItem(
  items: PackingItems,
  id: string,
  description: string,
): PackingItems {
  return { ...items, [id]: { ...items[id], description } };
}

export function deletePackingItem(
  items: PackingItems,
  id: string,
): PackingItems {
  const { [id]: _deleted, ...remainingItems } = items;
  return promoteLaterItemsWhenNowIsEmpty(remainingItems);
}

export function moveItemToNextStage(
  items: PackingItems,
  id: string,
): PackingItems {
  const nextStage = getNextStage(items[id].stage);
  if (!nextStage) {
    return items;
  }
  const nextStageItems = Object.values(items).filter(
    ({ stage }) => stage === nextStage,
  );

  return promoteLaterItemsWhenNowIsEmpty({
    ...items,
    [id]: {
      ...items[id],
      stage: nextStage,
      position: getNextPosition(nextStageItems),
    },
  });
}

export function copyItemsToPackAgain(items: PackingItems): PackingItems {
  const itemsInListOrder = Object.values(items).sort(
    (first, second) =>
      PACKING_STAGES.indexOf(first.stage) -
        PACKING_STAGES.indexOf(second.stage) ||
      first.position - second.position,
  );

  return Object.fromEntries(
    itemsInListOrder.map((item, index) => [
      item.id,
      { ...item, stage: 'now', isPacked: false, position: index },
    ]),
  );
}
