import { LineSegment } from './lineSegments';
import { findColumnRightEdge, findPageGutters } from './pageGutters';

export type PageLayout = {
  lines: LineSegment[][];
  width: number;
};

const NEARBY_LINE_COUNT = 8;

// Columns are found from the lines near the given one, because a page can
// change layout part way down, like a full-width table under two columns of
// text.
export function findRightEdgeNearLine(
  layout: PageLayout,
  lineIndex: number,
  contentLeft: number,
) {
  const nearbySegments = layout.lines
    .slice(
      Math.max(0, lineIndex - NEARBY_LINE_COUNT),
      lineIndex + NEARBY_LINE_COUNT + 1,
    )
    .flat();
  const gutters = findPageGutters(nearbySegments, layout.width);
  return findColumnRightEdge(gutters, contentLeft, layout.width);
}
