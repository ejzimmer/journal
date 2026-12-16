import { RowLabel } from './rowLabels';

export type NumberColumn = {
  labels: RowLabel[];
  direction: 'down' | 'up';
};

const ALIGNMENT_TOLERANCE = 4;
const MINIMUM_COLUMN_LENGTH = 4;
const LARGEST_ROW_STEP = 2;

// Numbers down a column can line up on their left edges, their right edges
// or their centres.
function isAlignedWith(first: RowLabel, second: RowLabel) {
  const isClose = (firstEdge: number, secondEdge: number) =>
    Math.abs(firstEdge - secondEdge) <= ALIGNMENT_TOLERANCE;
  return (
    isClose(first.span.left, second.span.left) ||
    isClose(first.span.right, second.span.right) ||
    isClose(
      first.span.left + first.span.right,
      second.span.left + second.span.right,
    )
  );
}

function groupAlignedLabels(labels: RowLabel[]) {
  const groups: RowLabel[][] = [];
  for (const label of labels) {
    const group = groups.find((candidate) =>
      isAlignedWith(candidate[0], label),
    );
    if (group) group.push(label);
    else groups.push([label]);
  }
  return groups;
}

function splitIntoMonotonicRuns(group: RowLabel[]) {
  const byTop = [...group].sort(
    (first, second) => first.span.top - second.span.top,
  );
  const runs: NumberColumn[] = [];
  let run: RowLabel[] = [];
  let direction: NumberColumn['direction'] | undefined;

  const finishRun = () => {
    if (direction && run.length >= MINIMUM_COLUMN_LENGTH) {
      runs.push({ labels: run, direction });
    }
  };

  for (const label of byTop) {
    const previous = run.at(-1);
    const step = previous && label.firstRow - previous.lastRow;
    const labelDirection =
      step === undefined ? undefined : step > 0 ? 'down' : 'up';
    const continuesRun =
      step !== undefined &&
      step !== 0 &&
      Math.abs(step) <= LARGEST_ROW_STEP &&
      (direction === undefined || direction === labelDirection);

    if (continuesRun) {
      run.push(label);
      direction = labelDirection;
    } else {
      finishRun();
      run = [label];
      direction = undefined;
    }
  }
  finishRun();
  return runs;
}

function findColumnLeft(column: NumberColumn) {
  return Math.min(...column.labels.map((label) => label.span.left));
}

// A column of numbers beside rows that are already labelled, like stitch
// counts in a table of rounds, isn't counting rows itself.
function removeColumnsBesideLabels(
  columns: NumberColumn[],
  writtenLabels: RowLabel[],
) {
  const labelledLines = new Set(writtenLabels.map((label) => label.lineIndex));
  return [...columns]
    .sort((first, second) => findColumnLeft(first) - findColumnLeft(second))
    .filter((column) => {
      const besideLabels = column.labels.filter((label) =>
        labelledLines.has(label.lineIndex),
      );
      if (besideLabels.length * 2 >= column.labels.length) return false;
      if (column.direction === 'down') {
        column.labels.forEach((label) => labelledLines.add(label.lineIndex));
      }
      return true;
    });
}

// Finds columns of bare numbers that count rows: down the side of a chart,
// where row 1 is at the bottom, or down a table of instructions, where it's
// at the top.
export function findNumberColumns(
  bareNumbers: RowLabel[],
  writtenLabels: RowLabel[],
) {
  return removeColumnsBesideLabels(
    groupAlignedLabels(bareNumbers).flatMap(splitIntoMonotonicRuns),
    writtenLabels,
  );
}
