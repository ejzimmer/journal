import { LineSegment, TextSpan } from './lineSegments';

export type RowLabel = {
  span: TextSpan;
  lineIndex: number;
  firstRow: number;
  lastRow: number;
  standsAlone: boolean;
};

const ROW_RANGE = String.raw`(\d{1,3})(?:\s*(?:-|–|—|&|and|to|y)\s*(\d{1,3}))?`;

// "Row 3:", "Rnd 5 (RS):", "R19-20:", "Rounds 3 & 4:", "RND 12.", "SR 1:",
// "Vuelta 1:", "Setup Row 1 (WS):" and "Row 1 and all following WS rows:".
const WRITTEN_ROW_LABEL = new RegExp(
  String.raw`^(?:[a-z]+\s+){0,2}?(?:rows?|rnds?|rounds?|r|sr|vueltas?)\s*\.?\s*${ROW_RANGE}(?:\s*\([^)]*\))?\s*(?::|\.(?!\d)|[^:.\d]{0,40}:)`,
  'i',
);

// "Row 3 Ch1, dc across", "RND 10 24-SC (24)" and "Row 2 (inc at end row)
// Main Fabric Patt": no punctuation after the label, so the instructions must
// start with a capital, a bracket or a stitch count joined to its stitch, which
// tells them apart from prose like "Rep Rnds 1 and 2 11 times more".
const UNPUNCTUATED_ROW_LABEL = new RegExp(
  String.raw`^(?:[A-Za-z]+\s+){0,2}?(?:[Rr]ows?|[Rr]nds?|[Rr]ounds?|ROWS?|RNDS?|ROUNDS?|R|SR)\s*${ROW_RANGE}(?:\s*\([^)]*\))?\s+(?=[A-Z[]|\d+-)`,
);

// "RND 1" with its instructions a tab's width away. Words before the label
// would make it prose, like "Beginning of round 1" beside a photo.
const TABBED_ROW_LABEL = new RegExp(
  String.raw`^(?:rows?|rnds?|rounds?|r|sr|vueltas?)\s*${ROW_RANGE}(?:\s*\([^)]*\))?$`,
  'i',
);

const BARE_ROW_NUMBER = new RegExp(String.raw`^${ROW_RANGE}$`);

function readRowRange(match: RegExpMatchArray) {
  const firstRow = Number(match[1]);
  const lastRow = match[2] === undefined ? firstRow : Number(match[2]);
  return lastRow >= firstRow ? { firstRow, lastRow } : undefined;
}

function findLabelsMatching(
  lines: TextSpan[][],
  patterns: RegExp[],
): RowLabel[] {
  return lines.flatMap((line, lineIndex) =>
    line.flatMap((span) => {
      const match = patterns
        .map((pattern) => span.text.match(pattern))
        .find((patternMatch) => patternMatch !== null);
      const rows = match && readRowRange(match);
      const standsAlone = match?.[0].length === span.text.length;
      return rows ? [{ span, lineIndex, standsAlone, ...rows }] : [];
    }),
  );
}

export function findWrittenRowLabels(lines: LineSegment[][]) {
  return findLabelsMatching(lines, [
    WRITTEN_ROW_LABEL,
    UNPUNCTUATED_ROW_LABEL,
    TABBED_ROW_LABEL,
  ]);
}

// Row numbers are matched piece by piece, because a chart's numbers can sit
// close enough to its symbols to share a segment with them.
export function findBareRowNumbers(lines: LineSegment[][]) {
  return findLabelsMatching(
    lines.map((line) => line.flatMap((segment) => segment.pieces)),
    [BARE_ROW_NUMBER],
  );
}

const NUMBERS_ONLY = /^\d{1,3}(?:\s+\d{1,3})*$/;
const NUMBER_GAP_IN_LINE_HEIGHTS = 3;
const MINIMUM_STITCH_NUMBER_COUNT = 4;

function isCountingByOne(numbers: number[]) {
  return numbers
    .slice(1)
    .every((number, index) => Math.abs(number - numbers[index]) === 1);
}

function mergeSpans(segments: TextSpan[]): TextSpan {
  return {
    text: segments.map((segment) => segment.text).join(' '),
    left: segments[0].left,
    right: segments.at(-1)!.right,
    top: Math.min(...segments.map((segment) => segment.top)),
    bottom: Math.max(...segments.map((segment) => segment.bottom)),
  };
}

function findNumberRunsInLine(line: TextSpan[]) {
  const runs: TextSpan[][] = [];
  for (const segment of line) {
    const run = runs.at(-1);
    const previous = run?.at(-1);
    const isNumbers = NUMBERS_ONLY.test(segment.text);
    const isClose =
      previous !== undefined &&
      segment.left - previous.right <
        (segment.bottom - segment.top) * NUMBER_GAP_IN_LINE_HEIGHTS;
    if (isNumbers && run && isClose) run.push(segment);
    else if (isNumbers) runs.push([segment]);
    else runs.push([]);
  }
  return runs.filter((run) => run.length > 0).map(mergeSpans);
}

// The stitch numbers along the bottom or top edge of a chart.
export function findStitchNumberRows(lines: LineSegment[][]) {
  return lines
    .map((line) => line.flatMap((segment) => segment.pieces))
    .flatMap(findNumberRunsInLine)
    .filter((run) => {
      const numbers = run.text.split(/\s+/).map(Number);
      return (
        numbers.length >= MINIMUM_STITCH_NUMBER_COUNT &&
        isCountingByOne(numbers)
      );
    });
}
