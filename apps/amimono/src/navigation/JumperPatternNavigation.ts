import { createContext, useContext } from 'react';

type JumperPatternNavigation = {
  openedJumperPatternId?: string;
  openJumperPattern: (id: string) => void;
};

export const JumperPatternNavigationContext =
  createContext<JumperPatternNavigation>({ openJumperPattern: () => {} });

export function useJumperPatternNavigation() {
  return useContext(JumperPatternNavigationContext);
}
