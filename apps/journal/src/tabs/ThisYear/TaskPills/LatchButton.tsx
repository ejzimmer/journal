import { ReactNode, Ref } from 'react';

import './LatchButton.css';

type LatchButtonProps = {
  label: string;
  isPressed: boolean;
  onClick?: () => void;
  popoverTarget?: string;
  className?: string;
  ref?: Ref<HTMLButtonElement>;
  children: ReactNode;
};

export function LatchButton({
  label,
  isPressed,
  onClick,
  popoverTarget,
  className,
  ref,
  children,
}: LatchButtonProps) {
  return (
    <button
      ref={ref}
      type="button"
      className={className ? `latch-button ${className}` : 'latch-button'}
      aria-label={label}
      aria-pressed={isPressed}
      popoverTarget={popoverTarget}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
