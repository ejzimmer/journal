import { findRightEdgeNearLine, PageLayout } from './pageLayout';
import { LineSegment, TextSpan } from './lineSegments';
import { RowLabel } from './rowLabels';
import { PatternStep } from './types';

const ALIGNMENT_TOLERANCE = 2;
const PARAGRAPH_GAP_IN_LINE_HEIGHTS = 0.8;

const LARGEST_TAB_IN_LINE_HEIGHTS = 5;

// The instructions either follow the label in the same piece of text, or
// start a tab's width after it.
function findInstructionStart(label: RowLabel, line: LineSegment[]) {
  const { span } = label;
  if (!label.standsAlone) return span.left;
  const largestTab = (span.bottom - span.top) * LARGEST_TAB_IN_LINE_HEIGHTS;
  const tabbedInstructions = line.find(
    (segment) =>
      segment.left >= span.right && segment.left - span.right < largestTab,
  );
  return tabbedInstructions?.left ?? span.left;
}

function findInstructionRightEdge(label: RowLabel, layout: PageLayout) {
  const instructionStart = findInstructionStart(
    label,
    layout.lines[label.lineIndex],
  );
  return findRightEdgeNearLine(layout, label.lineIndex, instructionStart);
}

// A step runs from its label down through the lines that carry on its
// instructions, stopping at the next label, a paragraph break, or a line that
// starts further left than the label.
function createLabelledStep(
  label: RowLabel,
  labelsByLine: Map<number, RowLabel[]>,
  layout: PageLayout,
  pageIndex: number,
): PatternStep {
  const { span } = label;
  const rightEdge = findInstructionRightEdge(label, layout);
  const isInColumn = (candidate: TextSpan) =>
    candidate.right > span.left - ALIGNMENT_TOLERANCE &&
    candidate.left < rightEdge;
  const lineHeight = span.bottom - span.top;

  let bottom = span.bottom;
  let right = Math.max(
    ...layout.lines[label.lineIndex]
      .filter(isInColumn)
      .map((candidate) => Math.min(candidate.right, rightEdge)),
  );

  for (const [lineIndex, line] of layout.lines.entries()) {
    if (lineIndex <= label.lineIndex) continue;
    const inColumn = line.filter(isInColumn);
    if (inColumn.length === 0) continue;
    const startsNextStep =
      (labelsByLine.get(lineIndex) ?? []).some((other) =>
        isInColumn(other.span),
      ) ||
      inColumn.some(
        (candidate) => candidate.left < span.left - ALIGNMENT_TOLERANCE,
      );
    const top = Math.min(...inColumn.map((candidate) => candidate.top));
    const isAfterParagraphBreak =
      top - bottom > lineHeight * PARAGRAPH_GAP_IN_LINE_HEIGHTS;
    if (startsNextStep || isAfterParagraphBreak) break;

    bottom = Math.max(...inColumn.map((candidate) => candidate.bottom));
    right = Math.max(
      right,
      ...inColumn.map((candidate) => Math.min(candidate.right, rightEdge)),
    );
  }

  return {
    pageIndex,
    firstRow: label.firstRow,
    lastRow: label.lastRow,
    isChartRow: false,
    box: {
      left: span.left,
      top: span.top,
      width: right - span.left,
      height: bottom - span.top,
    },
  };
}

export function createLabelledSteps(
  labels: RowLabel[],
  layout: PageLayout,
  pageIndex: number,
) {
  const labelsByLine = Map.groupBy(labels, (label) => label.lineIndex);
  return labels.map((label) =>
    createLabelledStep(label, labelsByLine, layout, pageIndex),
  );
}
