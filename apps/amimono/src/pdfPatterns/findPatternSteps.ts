import { createChartSteps } from './chartSteps';
import { createLabelledSteps } from './labelledSteps';
import { findLineSegments } from './lineSegments';
import { findNumberColumns } from './numberColumns';
import {
  findBareRowNumbers,
  findStitchNumberRows,
  findWrittenRowLabels,
} from './rowLabels';
import { createTableSteps } from './tableSteps';
import { PageText, PatternStep } from './types';

function findTopEdge(steps: PatternStep[]) {
  return Math.min(...steps.map((step) => step.box.top));
}

const SAME_COLUMN_DISTANCE = 30;

function findLeftEdge(steps: PatternStep[]) {
  return Math.min(...steps.map((step) => step.box.left));
}

function groupStepsByColumn(steps: PatternStep[]) {
  const columns: PatternStep[][] = [];
  for (const step of [...steps].sort(
    (first, second) => first.box.top - second.box.top,
  )) {
    const column = columns.find(
      (candidate) =>
        Math.abs(candidate[0].box.left - step.box.left) < SAME_COLUMN_DISTANCE,
    );
    if (column) column.push(step);
    else columns.push([step]);
  }
  return columns;
}

function compareReadingOrder(first: PatternStep[], second: PatternStep[]) {
  const leftDifference = findLeftEdge(first) - findLeftEdge(second);
  return Math.abs(leftDifference) < SAME_COLUMN_DISTANCE
    ? findTopEdge(first) - findTopEdge(second)
    : leftDifference;
}

function findPageSteps(page: PageText, pageIndex: number) {
  const lines = findLineSegments(page.items);
  const layout = { lines, width: page.width };

  const writtenLabels = findWrittenRowLabels(lines);
  const numberColumns = findNumberColumns(
    findBareRowNumbers(lines),
    writtenLabels,
  );
  const tableSteps = numberColumns
    .filter((column) => column.direction === 'down')
    .flatMap((column) => createTableSteps(column, layout, pageIndex));
  const labelledColumns = groupStepsByColumn([
    ...createLabelledSteps(writtenLabels, layout, pageIndex),
    ...tableSteps,
  ]);
  const stitchNumberRows = findStitchNumberRows(lines);
  const chartSequences = numberColumns
    .filter((column) => column.direction === 'up')
    .map((column) => createChartSteps(column, stitchNumberRows, pageIndex));

  return [...labelledColumns, ...chartSequences]
    .sort(compareReadingOrder)
    .flat();
}

// Finds every numbered row in a pattern, in the order they're knitted:
// page by page, column by column, and from the bottom of each chart up.
export function findPatternSteps(pages: PageText[]) {
  return pages.flatMap(findPageSteps);
}
