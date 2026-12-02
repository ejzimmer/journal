import { ReactNode } from 'react';

import './LatchButton.css';

type LatchButtonProps = {
  label: string;
  isPressed: boolean;
  onClick: () => void;
  className?: string;
  children: ReactNode;
};

export function LatchButton({
  label,
  isPressed,
  onClick,
  className,
  children,
}: LatchButtonProps) {
  return (
    <button
      type="button"
      className={className ? `latch-button ${className}` : 'latch-button'}
      aria-label={label}
      aria-pressed={isPressed}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
