import React from 'react';
import { useModal } from './ModalContext';

type ModalCancelProps = { children: React.ReactNode; className?: string };

export function ModalCancel({ children, className }: ModalCancelProps) {
  const { closeModal } = useModal();

  return (
    <button
      className={`outline ${className ?? ''}`}
      onClick={closeModal}
      type="button"
    >
      {children}
    </button>
  );
}
