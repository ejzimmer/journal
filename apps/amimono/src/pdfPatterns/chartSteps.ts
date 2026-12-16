import { TextSpan } from './lineSegments';
import { NumberColumn } from './numberColumns';
import { RowLabel } from './rowLabels';
import { PatternStep } from './types';

function findMedian(values: number[]) {
  const sorted = [...values].sort((first, second) => first - second);
  return sorted[Math.floor(sorted.length / 2)];
}

function findMiddle(label: RowLabel) {
  return (label.span.top + label.span.bottom) / 2;
}

function findRowHeight(labels: RowLabel[]) {
  return findMedian(
    labels
      .slice(1)
      .map(
        (label, index) =>
          Math.abs(findMiddle(label) - findMiddle(labels[index])) /
          Math.abs(label.firstRow - labels[index].firstRow),
      ),
  );
}

function findStitchNumbers(
  column: NumberColumn,
  stitchNumberRows: TextSpan[],
  rowHeight: number,
) {
  const spans = column.labels.map((label) => label.span);
  const top = Math.min(...spans.map((span) => span.top));
  const bottom = Math.max(...spans.map((span) => span.bottom));
  const left = Math.min(...spans.map((span) => span.left));
  const right = Math.max(...spans.map((span) => span.right));
  const reach = rowHeight * 3;
  return stitchNumberRows.find(
    (row) =>
      row.top < bottom + reach &&
      row.bottom > top - reach &&
      row.left < right + reach &&
      row.right > left - reach,
  );
}

// A chart's rows are read from the bottom up. Each row number marks the middle
// of its row; rows the chart doesn't number are filled in between them.
export function createChartSteps(
  column: NumberColumn,
  stitchNumberRows: TextSpan[],
  pageIndex: number,
): PatternStep[] {
  const rowHeight = findRowHeight(column.labels);
  const spans = column.labels.map((label) => label.span);
  const columnLeft = Math.min(...spans.map((span) => span.left));
  const columnRight = Math.max(...spans.map((span) => span.right));
  const stitchNumbers = findStitchNumbers(column, stitchNumberRows, rowHeight);
  const left = Math.min(
    columnLeft,
    (stitchNumbers?.left ?? columnLeft) - rowHeight / 2,
  );
  const right = Math.max(
    columnRight,
    (stitchNumbers?.right ?? columnRight) + rowHeight / 2,
  );

  const rows = column.labels.map((label) => label.firstRow);
  const lowestRow = Math.min(...rows);
  const highestRow = Math.max(...rows);
  const steps: PatternStep[] = [];
  for (let row = lowestRow; row <= highestRow; row++) {
    const nearest = column.labels.reduce((closest, label) =>
      Math.abs(label.firstRow - row) < Math.abs(closest.firstRow - row)
        ? label
        : closest,
    );
    const middle = findMiddle(nearest) - (row - nearest.firstRow) * rowHeight;
    steps.push({
      pageIndex,
      firstRow: row,
      lastRow: row,
      isChartRow: true,
      box: {
        left,
        top: middle - rowHeight / 2,
        width: right - left,
        height: rowHeight,
      },
    });
  }
  return steps;
}
