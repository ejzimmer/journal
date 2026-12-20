import {
  addPackingItem,
  copyItemsToPackAgain,
  deletePackingItem,
  moveItemToNextStage,
  renamePackingItem,
  setItemPacked,
} from './packingItems';
import { PackingItem, PackingStage } from './packingTypes';

function createItem(
  id: string,
  stage: PackingStage,
  { isPacked = false, position = 0 } = {},
): PackingItem {
  return { id, description: id, stage, isPacked, position };
}

const indexById = (items: PackingItem[]) =>
  Object.fromEntries(items.map((item) => [item.id, item]));

describe('addPackingItem', () => {
  it('adds the item to the end of the pack now column', () => {
    const items = indexById([
      createItem('shorts', 'now', { position: 0 }),
      createItem('book', 'later', { position: 4 }),
    ]);

    expect(addPackingItem(items, 'hat', 'Hat').hat).toEqual({
      id: 'hat',
      description: 'Hat',
      stage: 'now',
      isPacked: false,
      position: 1,
    });
  });
});

describe('setItemPacked', () => {
  describe('when other items are left to pack now', () => {
    it('leaves the later items where they are', () => {
      const items = indexById([
        createItem('shorts', 'now'),
        createItem('socks', 'now'),
        createItem('book', 'later'),
      ]);

      const updated = setItemPacked(items, 'shorts', true);

      expect(updated.shorts.isPacked).toBe(true);
      expect(updated.book.stage).toBe('later');
    });
  });

  describe('when it packs the last item left to pack now', () => {
    it('moves the later items into pack now', () => {
      const items = indexById([
        createItem('shorts', 'now'),
        createItem('socks', 'now', { isPacked: true }),
        createItem('book', 'later'),
        createItem('toothbrush', 'leaving'),
      ]);

      const updated = setItemPacked(items, 'shorts', true);

      expect(updated.book.stage).toBe('now');
      expect(updated.toothbrush.stage).toBe('leaving');
    });
  });
});

describe('renamePackingItem', () => {
  it('changes only the description', () => {
    const items = indexById([createItem('shorts', 'later', { position: 3 })]);

    expect(renamePackingItem(items, 'shorts', 'Board shorts').shorts).toEqual({
      id: 'shorts',
      description: 'Board shorts',
      stage: 'later',
      isPacked: false,
      position: 3,
    });
  });
});

describe('deletePackingItem', () => {
  describe('when other items are left to pack now', () => {
    it('removes just that item', () => {
      const items = indexById([
        createItem('shorts', 'now'),
        createItem('socks', 'now'),
        createItem('book', 'later'),
      ]);

      expect(deletePackingItem(items, 'shorts')).toEqual(
        indexById([createItem('socks', 'now'), createItem('book', 'later')]),
      );
    });
  });

  describe('when it deletes the last item left to pack now', () => {
    it('moves the later items into pack now', () => {
      const items = indexById([
        createItem('shorts', 'now'),
        createItem('book', 'later'),
      ]);

      expect(deletePackingItem(items, 'shorts')).toEqual(
        indexById([createItem('book', 'now')]),
      );
    });
  });
});

describe('moveItemToNextStage', () => {
  describe('from pack now', () => {
    it('moves the item to the end of later', () => {
      const items = indexById([
        createItem('shorts', 'now'),
        createItem('socks', 'now'),
        createItem('book', 'later', { position: 3 }),
      ]);

      expect(moveItemToNextStage(items, 'shorts').shorts).toMatchObject({
        stage: 'later',
        position: 4,
      });
    });

    describe('when it was the last item left to pack now', () => {
      it('moves everything in later back into pack now', () => {
        const items = indexById([
          createItem('shorts', 'now'),
          createItem('book', 'later'),
        ]);

        const updated = moveItemToNextStage(items, 'shorts');

        expect(updated.shorts.stage).toBe('now');
        expect(updated.book.stage).toBe('now');
      });
    });
  });

  describe('from later', () => {
    it('moves the item to leaving day', () => {
      const items = indexById([
        createItem('shorts', 'now'),
        createItem('book', 'later'),
      ]);

      expect(moveItemToNextStage(items, 'book').book.stage).toBe('leaving');
    });
  });
});

describe('copyItemsToPackAgain', () => {
  it('puts every item back in pack now, unpacked, in column order', () => {
    const items = indexById([
      createItem('toothbrush', 'leaving', { isPacked: true, position: 0 }),
      createItem('book', 'later', { position: 0 }),
      createItem('socks', 'now', { isPacked: true, position: 1 }),
      createItem('shorts', 'now', { position: 0 }),
    ]);

    const copied = Object.values(copyItemsToPackAgain(items)).sort(
      (first, second) => first.position - second.position,
    );

    expect(copied).toEqual([
      createItem('shorts', 'now', { position: 0 }),
      createItem('socks', 'now', { position: 1 }),
      createItem('book', 'now', { position: 2 }),
      createItem('toothbrush', 'now', { position: 3 }),
    ]);
  });
});
