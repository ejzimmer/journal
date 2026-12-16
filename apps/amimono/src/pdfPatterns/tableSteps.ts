import { NumberColumn } from './numberColumns';
import { findRightEdgeNearLine, PageLayout } from './pageLayout';
import { RowLabel } from './rowLabels';
import { PatternStep } from './types';

function findRowBand(labels: RowLabel[], index: number) {
  const { span } = labels[index];
  const previous = labels[index - 1]?.span;
  const next = labels[index + 1]?.span;
  const lineHeight = span.bottom - span.top;
  return {
    top: previous
      ? (previous.bottom + span.top) / 2
      : span.top - lineHeight / 2,
    bottom: next ? (span.bottom + next.top) / 2 : span.bottom + lineHeight / 2,
  };
}

// In a table, a row's instructions can wrap onto several lines, with its
// number centred beside them, so each row runs halfway to the numbers above
// and below it.
function createTableStep(
  labels: RowLabel[],
  index: number,
  layout: PageLayout,
  pageIndex: number,
): PatternStep {
  const label = labels[index];
  const { span } = label;
  const band = findRowBand(labels, index);
  const instructions = layout.lines.flat().filter((segment) => {
    const middle = (segment.top + segment.bottom) / 2;
    return (
      segment.left >= span.right && middle > band.top && middle < band.bottom
    );
  });
  const instructionStart = Math.min(
    ...instructions.map((segment) => segment.left),
  );
  const rightEdge = findRightEdgeNearLine(
    layout,
    label.lineIndex,
    Number.isFinite(instructionStart) ? instructionStart : span.left,
  );
  const right = Math.max(
    span.right,
    ...instructions
      .filter((segment) => segment.left < rightEdge)
      .map((segment) => Math.min(segment.right, rightEdge)),
  );

  return {
    pageIndex,
    firstRow: label.firstRow,
    lastRow: label.lastRow,
    isChartRow: false,
    box: {
      left: span.left,
      top: band.top,
      width: right - span.left,
      height: band.bottom - band.top,
    },
  };
}

export function createTableSteps(
  column: NumberColumn,
  layout: PageLayout,
  pageIndex: number,
) {
  return column.labels.map((_, index) =>
    createTableStep(column.labels, index, layout, pageIndex),
  );
}
