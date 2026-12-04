import { useEffect } from 'react';
import { AppUpdateButton } from 'shared/AppUpdateButton';
import { Tab, Tabs } from 'shared/controls/Tabs';
import { DrawerPage } from 'shared/drawer/DrawerPage';

import './HomePage.css';
import { JumpersTab } from './jumpers/JumpersTab';
import { createTabHref, TabId } from './navigation/routes';
import { useRoute } from './navigation/useRoute';
import { ProjectsTab } from './ProjectsTab';
import { SockPlanner } from './sockPlanner/SockPlanner';
import { YARN_COLOUR_PROPERTIES } from './yarnBowl/utils';

const TAB_CONTENTS: Record<TabId, () => React.ReactElement> = {
  projects: ProjectsTab,
  socks: SockPlanner,
  patterns: JumpersTab,
};

const TABS: Tab<TabId>[] = [
  { id: 'projects', label: 'Projects' },
  { id: 'socks', label: 'Socks' },
  { id: 'patterns', label: 'Patterns' },
];

export function HomePage() {
  const { tab: selectedTab, patternId } = useRoute();
  const SelectedTab = TAB_CONTENTS[selectedTab];

  useEffect(() => {
    if (patternId) window.scrollTo({ top: 0 });
  }, [patternId]);

  return (
    <DrawerPage>
      <main className="home-page" style={YARN_COLOUR_PROPERTIES}>
        <h1 className="visually-hidden">Amimono</h1>
        <AppUpdateButton />
        <Tabs
          tabs={TABS}
          selectedTab={selectedTab}
          onSelectTab={(tab) => (window.location.hash = createTabHref(tab))}
          label="Amimono"
        >
          <SelectedTab key={patternId} />
        </Tabs>
      </main>
    </DrawerPage>
  );
}
