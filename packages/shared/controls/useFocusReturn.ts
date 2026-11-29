import { useRef } from 'react';
import { flushSync } from 'react-dom';

export function useFocusReturn<T extends HTMLElement = HTMLButtonElement>() {
  const triggerRef = useRef<T>(null);

  const closeAndFocusTrigger = (close: () => void) => {
    flushSync(close);
    triggerRef.current?.focus();
  };

  return { triggerRef, closeAndFocusTrigger };
}
