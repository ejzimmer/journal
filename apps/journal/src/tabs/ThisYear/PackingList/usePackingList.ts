import { useStorageContext } from 'shared/FirebaseContext';
import { CalendarTask } from '../../../types';
import {
  addPackingItem,
  deletePackingItem,
  moveItemToNextStage,
  renamePackingItem,
  setItemPacked,
} from './packingItems';
import { PACKING_KEY, PackingItem, PackingList } from './packingTypes';

export function usePackingList(trip: CalendarTask) {
  const { useValue, setValue } = useStorageContext();
  const listPath = `${PACKING_KEY}/${trip.id}`;
  const { value: list } = useValue<PackingList>(listPath);
  const items = list?.items ?? {};

  const saveItems = (updatedItems: Record<string, PackingItem>) =>
    setValue<PackingList>(listPath, {
      id: trip.id,
      description: trip.description,
      dueDate: trip.dueDate,
      items: updatedItems,
    });

  return {
    list,
    items,
    saveItems,
    addItem: (description: string) =>
      saveItems(addPackingItem(items, crypto.randomUUID(), description)),
    setPacked: (id: string, isPacked: boolean) =>
      saveItems(setItemPacked(items, id, isPacked)),
    moveToNextStage: (id: string) => saveItems(moveItemToNextStage(items, id)),
    renameItem: (id: string, description: string) =>
      saveItems(renamePackingItem(items, id, description)),
    deleteItem: (id: string) => saveItems(deletePackingItem(items, id)),
  };
}
