import { LineSegment } from './lineSegments';

export type Gutter = { left: number; right: number };

const MINIMUM_GUTTER_WIDTH = 8;
const MOST_CROSSING_SEGMENTS = 1;
const FEWEST_SEGMENTS_BESIDE = 2;

function countCrossingSegments(segments: LineSegment[], pageWidth: number) {
  const crossings = new Uint16Array(Math.ceil(pageWidth) + 1);
  for (const segment of segments) {
    const start = Math.max(0, Math.floor(segment.left));
    const end = Math.min(crossings.length - 1, Math.ceil(segment.right));
    for (let x = start; x <= end; x++) crossings[x]++;
  }
  return crossings;
}

function findOpenStrips(crossings: Uint16Array) {
  const strips: Gutter[] = [];
  let stripStart: number | undefined;
  for (let x = 0; x <= crossings.length; x++) {
    const isOpen =
      x < crossings.length && crossings[x] <= MOST_CROSSING_SEGMENTS;
    if (isOpen && stripStart === undefined) stripStart = x;
    if (!isOpen && stripStart !== undefined) {
      if (x - stripStart >= MINIMUM_GUTTER_WIDTH) {
        strips.push({ left: stripStart, right: x });
      }
      stripStart = undefined;
    }
  }
  return strips;
}

// Finds the gaps between columns of the given text: strips with text on both
// sides that at most one line runs across, such as a heading over both
// columns.
export function findPageGutters(
  segments: LineSegment[],
  pageWidth: number,
): Gutter[] {
  return findOpenStrips(countCrossingSegments(segments, pageWidth)).filter(
    (strip) =>
      segments.filter((segment) => segment.right <= strip.left).length >=
        FEWEST_SEGMENTS_BESIDE &&
      segments.filter((segment) => segment.left >= strip.right).length >=
        FEWEST_SEGMENTS_BESIDE,
  );
}

export function findColumnRightEdge(
  gutters: Gutter[],
  contentLeft: number,
  pageWidth: number,
) {
  return gutters.find((gutter) => gutter.left > contentLeft)?.left ?? pageWidth;
}
