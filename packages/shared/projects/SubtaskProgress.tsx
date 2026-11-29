import './SubtaskProgress.css';

type SubtaskProgressProps = {
  doneCount: number;
  totalCount: number;
};

export function SubtaskProgress({
  doneCount,
  totalCount,
}: SubtaskProgressProps) {
  if (totalCount === 0) return null;

  return (
    <div className="subtask-progress">
      <progress aria-label="Subtasks done" value={doneCount} max={totalCount} />
      <span className="subtask-progress-count">
        {doneCount} of {totalCount}
      </span>
    </div>
  );
}
