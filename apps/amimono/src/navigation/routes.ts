export const TAB_IDS = ['projects', 'socks', 'patterns'] as const;
export type TabId = (typeof TAB_IDS)[number];

export type Route = {
  tab: TabId;
  patternId?: string;
};

function isTabId(value: string): value is TabId {
  return (TAB_IDS as readonly string[]).includes(value);
}

export function parseRoute(hash: string): Route {
  const [tab, patternId] = hash.replace(/^#/, '').split('/');
  if (!isTabId(tab)) return { tab: 'projects' };
  if (tab === 'patterns' && patternId) {
    return { tab, patternId: decodeURIComponent(patternId) };
  }
  return { tab };
}

export function createTabHref(tab: TabId) {
  return `#${tab}`;
}

export function createPatternHref(patternId: string) {
  return `#patterns/${encodeURIComponent(patternId)}`;
}
