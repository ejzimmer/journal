import { useEffect, useRef } from 'react';
import { PageText, PatternStep } from './types';

import './StepHighlight.css';

const PADDING = 3;

type StepHighlightProps = {
  step: PatternStep;
  pageText: PageText;
  currentRow?: number;
  onSelect: () => void;
};

function findRowLabel(step: PatternStep) {
  return step.firstRow === step.lastRow
    ? `Row ${step.firstRow}`
    : `Rows ${step.firstRow} to ${step.lastRow}`;
}

export function StepHighlight({
  step,
  pageText,
  currentRow,
  onSelect,
}: StepHighlightProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const isCurrent = currentRow !== undefined;
  const { box } = step;

  useEffect(() => {
    if (isCurrent) {
      ref.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }, [isCurrent, currentRow]);

  return (
    <button
      ref={ref}
      type="button"
      className={`step-highlight ${isCurrent ? 'current-step' : ''}`}
      aria-label={findRowLabel(step)}
      aria-pressed={isCurrent}
      onClick={onSelect}
      style={{
        left: `${((box.left - PADDING) / pageText.width) * 100}%`,
        top: `${((box.top - PADDING) / pageText.height) * 100}%`,
        width: `${((box.width + PADDING * 2) / pageText.width) * 100}%`,
        height: `${((box.height + PADDING * 2) / pageText.height) * 100}%`,
      }}
    />
  );
}
