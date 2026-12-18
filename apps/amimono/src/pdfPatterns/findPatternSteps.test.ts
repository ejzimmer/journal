import { findPatternSteps } from './findPatternSteps';
import { PageText, PageTextItem } from './types';

const LINE_HEIGHT = 10;
const CHARACTER_WIDTH = 5;

function createItem(text: string, left: number, top: number): PageTextItem {
  return {
    text,
    left,
    top,
    width: text.length * CHARACTER_WIDTH,
    height: LINE_HEIGHT,
  };
}

function createPage(items: PageTextItem[]): PageText {
  return { width: 600, height: 800, items };
}

function findRows(pages: PageText[]) {
  return findPatternSteps(pages).map(({ firstRow, lastRow }) =>
    firstRow === lastRow ? firstRow : `${firstRow}-${lastRow}`,
  );
}

describe('findPatternSteps', () => {
  describe('on a page of written rows', () => {
    const page = createPage([
      createItem('Cast on 40 sts.', 50, 80),
      createItem('Row 1 (RS): k1, p1 to the end', 50, 100),
      createItem('of the row.', 50, 112),
      createItem('R2: purl.', 50, 124),
      createItem('Rows 3 & 4: knit.', 50, 136),
      createItem('Row 5 (WS) Ch1, dc across.', 50, 148),
      createItem('Repeat these rows twice.', 50, 172),
    ]);

    it('finds each labelled row in order', () => {
      expect(findRows([page])).toEqual([1, 2, '3-4', 5]);
    });

    it('highlights a row down to the end of its instructions', () => {
      const [firstRow, , lastRow] = findPatternSteps([page]);
      expect(firstRow.box).toEqual({
        left: 50,
        top: 100,
        width: 145,
        height: 22,
      });
      expect(lastRow.box.height).toBe(LINE_HEIGHT);
    });
  });

  describe('on a page of rounds labelled without punctuation', () => {
    const page = createPage([
      createItem('Beginning of round 1', 50, 80),
      createItem('RND 1', 50, 100),
      createItem('6-SC in MR (6)', 104, 100),
      createItem('RND 2 [INC, SC] x 6 (12)', 50, 112),
      createItem('RND 3 12-SC (12)', 50, 124),
      createItem('Rep Rnds 2 and 3 4 times more.', 50, 136),
    ]);

    it('finds each round, but not rounds mentioned in prose', () => {
      expect(findRows([page])).toEqual([1, 2, 3]);
    });

    it('highlights a round across its tabbed instructions', () => {
      const [firstRound] = findPatternSteps([page]);
      expect(firstRound.box).toEqual({
        left: 50,
        top: 100,
        width: 124,
        height: LINE_HEIGHT,
      });
    });
  });

  describe('on a page with two columns', () => {
    const page = createPage([
      createItem('Rnd 1: knit around.', 50, 100),
      createItem('Rnd 3: purl around.', 320, 100),
      createItem('Rnd 2: knit to the end.', 50, 112),
      createItem('Rnd 4: purl to the end.', 320, 112),
      createItem('Work even for 5cm.', 50, 124),
      createItem('Bind off loosely.', 320, 124),
    ]);

    it('reads the left column before the right', () => {
      expect(findRows([page])).toEqual([1, 2, 3, 4]);
    });

    it('keeps each highlight inside its column', () => {
      const [firstRow] = findPatternSteps([page]);
      expect(firstRow.box.left + firstRow.box.width).toBeLessThan(320);
    });
  });

  describe('on a chart', () => {
    const rowSpacing = 12;
    const rowNumbers = [2, 4, 6, 8].map((row) =>
      createItem(String(row), 300, 500 - row * rowSpacing),
    );
    const stitchNumbers = [8, 7, 6, 5, 4, 3, 2, 1].map((stitch, index) =>
      createItem(String(stitch), 200 + index * rowSpacing, 500),
    );
    const steps = findPatternSteps([
      createPage([...rowNumbers, ...stitchNumbers]),
    ]);

    it('reads the rows from the bottom up, filling in unnumbered rows', () => {
      expect(steps.map((step) => step.firstRow)).toEqual([2, 3, 4, 5, 6, 7, 8]);
      expect(steps[1].box.top).toBeLessThan(steps[0].box.top);
      expect(steps[1].box.top).toBeGreaterThan(steps[2].box.top);
    });

    it('highlights each row across the width of the chart', () => {
      expect(steps[0].box.left).toBeLessThan(200);
      expect(steps[0].box.left + steps[0].box.width).toBeGreaterThanOrEqual(
        300 + CHARACTER_WIDTH,
      );
      expect(steps[0].isChartRow).toBe(true);
    });
  });

  describe('in a table of numbered rounds', () => {
    const rounds = [
      ['1-3', 'k1 tbl, p1', '40'],
      ['4', 'ssk, knit to end', '39'],
      ['5', 'knit', '39'],
      ['6', 'ssk, knit to end', '38'],
      ['7', 'knit', '38'],
    ];
    const page = createPage(
      rounds.flatMap(([round, directions, stitches], index) => [
        createItem(round, 50, 100 + index * 20),
        createItem(directions, 90, 100 + index * 20),
        createItem(stitches, 300, 100 + index * 20),
      ]),
    );

    it('finds each round, leaving out the stitch counts', () => {
      expect(findRows([page])).toEqual(['1-3', 4, 5, 6, 7]);
    });

    it('highlights each round halfway to the rounds beside it', () => {
      const [, secondRound] = findPatternSteps([page]);
      expect(secondRound.box).toEqual({
        left: 50,
        top: 115,
        width: 120,
        height: 20,
      });
    });
  });
});
