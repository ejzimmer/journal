import { moveToNextRow, moveToPreviousRow } from './stepPosition';
import { PatternStep } from './types';

function createStep(firstRow: number, lastRow = firstRow): PatternStep {
  return {
    pageIndex: 0,
    firstRow,
    lastRow,
    isChartRow: false,
    box: { left: 0, top: 0, width: 10, height: 10 },
  };
}

const steps = [createStep(1), createStep(2, 4), createStep(5)];

describe('moveToNextRow', () => {
  describe('within a step that covers several rows', () => {
    it('moves to the next of its rows', () => {
      expect(moveToNextRow({ stepIndex: 1, row: 2 }, steps)).toEqual({
        stepIndex: 1,
        row: 3,
      });
    });
  });

  describe("on a step's last row", () => {
    it('moves to the first row of the next step', () => {
      expect(moveToNextRow({ stepIndex: 1, row: 4 }, steps)).toEqual({
        stepIndex: 2,
        row: 5,
      });
    });
  });

  describe('on the last row of the pattern', () => {
    it('stays there', () => {
      expect(moveToNextRow({ stepIndex: 2, row: 5 }, steps)).toEqual({
        stepIndex: 2,
        row: 5,
      });
    });
  });
});

describe('moveToPreviousRow', () => {
  describe('within a step that covers several rows', () => {
    it('moves to the previous of its rows', () => {
      expect(moveToPreviousRow({ stepIndex: 1, row: 3 }, steps)).toEqual({
        stepIndex: 1,
        row: 2,
      });
    });
  });

  describe("on a step's first row", () => {
    it('moves to the last row of the previous step', () => {
      expect(moveToPreviousRow({ stepIndex: 2, row: 5 }, steps)).toEqual({
        stepIndex: 1,
        row: 4,
      });
    });
  });

  describe('on the first row of the pattern', () => {
    it('stays there', () => {
      expect(moveToPreviousRow({ stepIndex: 0, row: 1 }, steps)).toEqual({
        stepIndex: 0,
        row: 1,
      });
    });
  });
});
