import {
  ReactNode,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
} from 'react';

import { DRAWER_PAGE_END_SPACE, DrawerPageContext } from './DrawerPageContext';

type DrawerPageProps = {
  className?: string;
  children: ReactNode;
};

// Open drawers are absolutely positioned, so they don't make the page any
// longer. This stretches the page to cover the lowest open drawer, so the
// page background reaches past it and there's space below it.
export function DrawerPage({ className, children }: DrawerPageProps) {
  const pageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const openDrawerHeights = useRef(new Map<HTMLElement, number>());

  const fitPageToOpenDrawers = useCallback(() => {
    const page = pageRef.current;
    if (!page) return;

    const pageTop = page.getBoundingClientRect().top;
    const drawerBottoms = Array.from(
      openDrawerHeights.current,
      ([drawer, height]) =>
        drawer.getBoundingClientRect().top - pageTop + height,
    );

    page.style.minHeight = drawerBottoms.length
      ? `${Math.max(...drawerBottoms) + DRAWER_PAGE_END_SPACE}px`
      : '';
  }, []);

  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    const observer = new ResizeObserver(fitPageToOpenDrawers);
    observer.observe(content);
    return () => observer.disconnect();
  }, [fitPageToOpenDrawers]);

  const drawerPage = useMemo(
    () => ({
      reserveSpaceForDrawer: (drawer: HTMLElement, height: number) => {
        openDrawerHeights.current.set(drawer, height);
        fitPageToOpenDrawers();
      },
      releaseSpaceForDrawer: (drawer: HTMLElement) => {
        openDrawerHeights.current.delete(drawer);
        fitPageToOpenDrawers();
      },
    }),
    [fitPageToOpenDrawers],
  );

  return (
    <DrawerPageContext.Provider value={drawerPage}>
      <div className={className} ref={pageRef}>
        <div ref={contentRef}>{children}</div>
      </div>
    </DrawerPageContext.Provider>
  );
}
