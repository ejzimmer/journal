import { useState } from 'react';
import { useFocusReturn } from './useFocusReturn';

export function useFormToggle<T extends HTMLElement = HTMLButtonElement>() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { triggerRef, closeAndFocusTrigger } = useFocusReturn<T>();

  const openForm = () => setIsFormOpen(true);

  const closeForm = () => closeAndFocusTrigger(() => setIsFormOpen(false));

  const toggleForm = () => {
    if (isFormOpen) {
      closeForm();
    } else {
      openForm();
    }
  };

  const closeFormOnEscape = (event: React.KeyboardEvent) => {
    if (event.key === 'Escape') {
      closeForm();
    }
  };

  const openFormOnEnterOrSpace = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openForm();
    }
  };

  return {
    isFormOpen,
    triggerRef,
    openForm,
    closeForm,
    toggleForm,
    closeFormOnEscape,
    openFormOnEnterOrSpace,
  };
}
