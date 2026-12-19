import { CSSProperties } from 'react';

import './BubbleMeter.css';

type BubbleMeterProps = {
  label: string;
  segmentCount: number;
  filledCount: number;
  onAdd: () => void;
  className?: string;
};

export function BubbleMeter({
  label,
  segmentCount,
  filledCount,
  onAdd,
  className,
}: BubbleMeterProps) {
  const filledSegments = Math.min(filledCount, segmentCount);
  const extraCount = Math.max(filledCount - segmentCount, 0);

  return (
    <div
      role="group"
      aria-label={label}
      className={className ? `bubble-meter ${className}` : 'bubble-meter'}
      style={{ '--segments': segmentCount } as CSSProperties}
    >
      {filledSegments > 0 && (
        <span
          className="bubble-meter-fill led"
          style={
            {
              width: `${(filledSegments / segmentCount) * 100}%`,
              '--lit-segments': filledSegments,
            } as CSSProperties
          }
        />
      )}
      <button
        className="bubble-meter-add"
        aria-label="Mark done"
        onClick={onAdd}
      />
      {extraCount > 0 && (
        <span className="bubble-meter-extra">+{extraCount}</span>
      )}
    </div>
  );
}
