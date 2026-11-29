import { ReactNode } from 'react';

import './CardActionButton.css';

type CardActionButtonProps = {
  children: ReactNode;
  onClick: () => void;
};

export function CardActionButton({ children, onClick }: CardActionButtonProps) {
  return (
    <button className="card-action-button" onClick={onClick}>
      {children}
    </button>
  );
}
