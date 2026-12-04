import {
  convertBlockDraft,
  convertPatternMeasurementsDraft,
} from './patternDrafts';

describe('convertBlockDraft', () => {
  describe('when a measurement matches the base', () => {
    it('leaves it out so it keeps following the base', () => {
      expect(
        convertBlockDraft(
          {
            bust: { easeCm: '5', totalCm: '' },
            wrist: { easeCm: '10', totalCm: '' },
          },
          { bust: { easeCm: 5 }, wrist: { easeCm: 7.5 } },
        ),
      ).toEqual({ wrist: { easeCm: 10 } });
    });
  });

  describe('when a measurement has a typed total', () => {
    it('keeps the total with the ease', () => {
      expect(
        convertBlockDraft({ bust: { easeCm: '5', totalCm: '110' } }, {}),
      ).toEqual({ bust: { easeCm: 5, totalCm: 110 } });
    });
  });
});

describe('convertPatternMeasurementsDraft', () => {
  describe('when a measurement matches the base', () => {
    it('leaves it out', () => {
      expect(
        convertPatternMeasurementsDraft(
          { bust: '105', crossChest: '40' },
          { bust: 105, crossChest: 43 },
        ),
      ).toEqual({ crossChest: 40 });
    });
  });

  describe('when a measurement is cleared', () => {
    it('leaves it out', () => {
      expect(
        convertPatternMeasurementsDraft({ bust: '' }, { bust: 105 }),
      ).toEqual({});
    });
  });
});
