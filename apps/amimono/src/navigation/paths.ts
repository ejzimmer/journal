export const PROJECTS_PATH = '/';
export const SOCKS_PATH = '/socks';
export const PATTERNS_PATH = '/patterns';

export type TabPath =
  typeof PROJECTS_PATH | typeof SOCKS_PATH | typeof PATTERNS_PATH;

export function findTabPath(pathname: string): TabPath {
  if (pathname.startsWith(SOCKS_PATH)) return SOCKS_PATH;
  if (pathname.startsWith(PATTERNS_PATH)) return PATTERNS_PATH;
  return PROJECTS_PATH;
}

export function createPatternPath(patternId: string) {
  return `${PATTERNS_PATH}/${encodeURIComponent(patternId)}`;
}
