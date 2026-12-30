import { RefObject, useEffect, useState } from 'react';

export function useIsWrapped(rowRef: RefObject<HTMLElement | null>) {
  const [isWrapped, setIsWrapped] = useState(false);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;

    const measureWrapping = () => {
      const first = row.firstElementChild;
      const last = row.lastElementChild;
      setIsWrapped(
        !!first &&
          !!last &&
          last.getBoundingClientRect().top > first.getBoundingClientRect().top,
      );
    };

    const observer = new ResizeObserver(measureWrapping);
    observer.observe(row);
    return () => observer.disconnect();
  });

  return isWrapped;
}
