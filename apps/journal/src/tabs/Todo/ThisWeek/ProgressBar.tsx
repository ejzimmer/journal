import { CSSProperties } from 'react';
import { WeeklyProgress } from './weeklyProgress';

type ProgressBarProps = WeeklyProgress;

export function ProgressBar({
  numberDone,
  frequency,
  label,
  isDue,
  fillOpacity,
  onAdd,
}: ProgressBarProps) {
  const filledSegments = Math.min(numberDone, frequency);
  const extraCount = Math.max(numberDone - frequency, 0);

  return (
    <div
      role="group"
      aria-label={label}
      className={`progress-bar ${isDue ? '' : 'not-due'}`}
      style={
        {
          '--segments': frequency,
          '--fill-opacity': fillOpacity,
        } as CSSProperties
      }
    >
      {filledSegments > 0 && (
        <span
          className="done"
          style={
            {
              width: `${(filledSegments / frequency) * 100}%`,
              '--lit-segments': filledSegments,
            } as CSSProperties
          }
        />
      )}
      <button className="add-done" aria-label="Mark done" onClick={onAdd} />
      {Array.from({ length: extraCount }, (_, index) => (
        <span
          key={index}
          className="extra"
          style={{ '--index': index } as CSSProperties}
        />
      ))}
    </div>
  );
}
