import { createContext } from 'react';

export const DRAWER_PAGE_END_SPACE = 28;

type DrawerPageContextValue = {
  reserveSpaceForDrawer: (drawer: HTMLElement, height: number) => void;
  releaseSpaceForDrawer: (drawer: HTMLElement) => void;
};

export const DrawerPageContext = createContext<DrawerPageContextValue>({
  reserveSpaceForDrawer: () => {},
  releaseSpaceForDrawer: () => {},
});
