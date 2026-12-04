import {
  resolveBlockBaseMeasurements,
  resolvePatternBaseMeasurements,
  SavedPatternSets,
} from './resolvePatternMeasurements';

const sets: SavedPatternSets = {
  bodyMeasurements: {
    erin: { id: 'erin', name: 'erin', measurements: { bust: 100, wrist: 16 } },
  },
  blocks: {
    pullover: {
      id: 'pullover',
      name: 'Pullover',
      basedOn: { type: 'bodyMeasurements', id: 'erin' },
      measurements: { bust: { easeCm: 5 }, crossChest: { totalCm: 43 } },
    },
    cardigan: {
      id: 'cardigan',
      name: 'Cardigan',
      basedOn: { type: 'block', id: 'pullover' },
      measurements: { bust: { easeCm: 8, totalCm: 110 } },
    },
  },
  patterns: {
    lacey: {
      id: 'lacey',
      name: 'Lacey',
      basedOn: { type: 'block', id: 'cardigan' },
      measurements: { crossChest: 40 },
    },
  },
};

describe('resolveBlockBaseMeasurements', () => {
  describe('for a block based on body measurements', () => {
    it('has nothing to inherit', () => {
      expect(
        resolveBlockBaseMeasurements(
          { type: 'bodyMeasurements', id: 'erin' },
          sets,
        ),
      ).toEqual({});
    });
  });

  describe('for a block based on another block', () => {
    it('layers each block’s changes over the one before', () => {
      expect(
        resolveBlockBaseMeasurements({ type: 'block', id: 'cardigan' }, sets),
      ).toEqual({
        bust: { easeCm: 8, totalCm: 110 },
        crossChest: { totalCm: 43 },
      });
    });
  });

  describe('for a block whose base has been deleted', () => {
    it('has nothing to inherit', () => {
      expect(
        resolveBlockBaseMeasurements({ type: 'block', id: 'gone' }, sets),
      ).toEqual({});
    });
  });
});

describe('resolvePatternBaseMeasurements', () => {
  describe('for a pattern based on a block', () => {
    it('totals the block’s measurements against the body measurements', () => {
      expect(
        resolvePatternBaseMeasurements({ type: 'block', id: 'pullover' }, sets),
      ).toEqual({ bust: 105, wrist: 16, crossChest: 43 });
    });
  });

  describe('for a pattern based on another pattern', () => {
    it('keeps that pattern’s changes', () => {
      expect(
        resolvePatternBaseMeasurements({ type: 'pattern', id: 'lacey' }, sets),
      ).toEqual({ bust: 110, wrist: 16, crossChest: 40 });
    });
  });
});
