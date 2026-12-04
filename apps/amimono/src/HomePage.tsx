import { useState } from 'react';
import { AppUpdateButton } from 'shared/AppUpdateButton';
import { Tab, Tabs } from 'shared/controls/Tabs';
import { DrawerPage } from 'shared/drawer/DrawerPage';

import './HomePage.css';
import { JumpersTab } from './jumpers/JumpersTab';
import { JumperPatternNavigationContext } from './navigation/JumperPatternNavigation';
import { ProjectsTab } from './ProjectsTab';
import { SockPlanner } from './sockPlanner/SockPlanner';
import { YARN_COLOUR_PROPERTIES } from './yarnBowl/utils';

type TabId = 'projects' | 'socks' | 'jumpers';

const TAB_CONTENTS: Record<TabId, () => React.ReactElement> = {
  projects: ProjectsTab,
  socks: SockPlanner,
  jumpers: JumpersTab,
};

const TABS: Tab<TabId>[] = [
  { id: 'projects', label: 'Projects' },
  { id: 'socks', label: 'Socks' },
  { id: 'jumpers', label: 'Patterns' },
];

export function HomePage() {
  const [selectedTab, setSelectedTab] = useState<TabId>('projects');
  const [openedJumperPatternId, setOpenedJumperPatternId] = useState<string>();
  const SelectedTab = TAB_CONTENTS[selectedTab];

  const selectTab = (tab: TabId) => {
    setSelectedTab(tab);
    setOpenedJumperPatternId(undefined);
  };
  const openJumperPattern = (id: string) => {
    setSelectedTab('jumpers');
    setOpenedJumperPatternId(id);
    window.scrollTo({ top: 0 });
  };

  return (
    <DrawerPage>
      <main className="home-page" style={YARN_COLOUR_PROPERTIES}>
        <h1 className="visually-hidden">Amimono</h1>
        <AppUpdateButton />
        <Tabs
          tabs={TABS}
          selectedTab={selectedTab}
          onSelectTab={selectTab}
          label="Amimono"
        >
          <JumperPatternNavigationContext.Provider
            value={{ openedJumperPatternId, openJumperPattern }}
          >
            <SelectedTab />
          </JumperPatternNavigationContext.Provider>
        </Tabs>
      </main>
    </DrawerPage>
  );
}
