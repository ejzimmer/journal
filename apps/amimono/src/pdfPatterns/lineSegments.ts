import { PageTextItem } from './types';

export type TextSpan = {
  text: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
};

export type LineSegment = TextSpan & { pieces: TextSpan[] };

const COLUMN_GAP_IN_LINE_HEIGHTS = 1.2;
const JOINED_GAP_IN_LINE_HEIGHTS = 0.15;

function removeDuplicateItems(items: PageTextItem[]) {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = `${item.text}|${Math.round(item.left)}|${Math.round(item.top)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function groupItemsIntoLines(items: PageTextItem[]) {
  const byMiddle = [...items].sort(
    (first, second) =>
      first.top + first.height / 2 - (second.top + second.height / 2),
  );
  const lines: PageTextItem[][] = [];
  for (const item of byMiddle) {
    const middle = item.top + item.height / 2;
    const line = lines.at(-1);
    const lineMiddle = line && line[0].top + line[0].height / 2;
    if (
      line &&
      lineMiddle !== undefined &&
      Math.abs(middle - lineMiddle) < Math.max(item.height, line[0].height) / 2
    ) {
      line.push(item);
    } else {
      lines.push([item]);
    }
  }
  return lines;
}

function createSegment(items: PageTextItem[]): LineSegment {
  let text = '';
  let right = -Infinity;
  for (const item of items) {
    const gap = item.left - right;
    if (text && gap > item.height * JOINED_GAP_IN_LINE_HEIGHTS) text += ' ';
    text += item.text.trim();
    right = Math.max(right, item.left + item.width);
  }
  return {
    text,
    left: items[0].left,
    right,
    top: Math.min(...items.map((item) => item.top)),
    bottom: Math.max(...items.map((item) => item.top + item.height)),
    pieces: items.map((item) => ({
      text: item.text.trim(),
      left: item.left,
      right: item.left + item.width,
      top: item.top,
      bottom: item.top + item.height,
    })),
  };
}

function splitLineIntoSegments(line: PageTextItem[]) {
  const byLeft = [...line].sort((first, second) => first.left - second.left);
  const segments: PageTextItem[][] = [];
  let right = -Infinity;
  for (const item of byLeft) {
    const gap = item.left - right;
    const current = segments.at(-1);
    if (current && gap <= item.height * COLUMN_GAP_IN_LINE_HEIGHTS) {
      current.push(item);
    } else {
      segments.push([item]);
    }
    right = Math.max(right, item.left + item.width);
  }
  return segments.map(createSegment);
}

// Splits a page's text into lines, and each line into the pieces separated
// by a gap wide enough to be a gap between columns.
export function findLineSegments(items: PageTextItem[]) {
  const visibleItems = items.filter(
    (item) => item.text.trim() && item.height > 0,
  );
  return groupItemsIntoLines(removeDuplicateItems(visibleItems)).map(
    splitLineIntoSegments,
  );
}
