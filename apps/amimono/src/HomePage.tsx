import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { AppUpdateButton } from 'shared/AppUpdateButton';
import { Tab, Tabs } from 'shared/controls/Tabs';
import { DrawerPage } from 'shared/drawer/DrawerPage';

import './HomePage.css';
import {
  findTabPath,
  PATTERNS_PATH,
  PDFS_PATH,
  PROJECTS_PATH,
  SOCKS_PATH,
  TabPath,
} from './navigation/paths';
import { PatternsRoute } from './navigation/PatternsRoute';
import { PdfsRoute } from './navigation/PdfsRoute';
import { ProjectsTab } from './ProjectsTab';
import { SockPlanner } from './sockPlanner/SockPlanner';
import { YARN_COLOUR_PROPERTIES } from './yarnBowl/utils';

const TABS: Tab<TabPath>[] = [
  { id: PROJECTS_PATH, label: 'Projects' },
  { id: SOCKS_PATH, label: 'Socks' },
  { id: PATTERNS_PATH, label: 'Patterns' },
  { id: PDFS_PATH, label: 'PDFs' },
];

export function HomePage() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  return (
    <DrawerPage>
      <main className="home-page" style={YARN_COLOUR_PROPERTIES}>
        <h1 className="visually-hidden">Amimono</h1>
        <AppUpdateButton />
        <Tabs
          tabs={TABS}
          selectedTab={findTabPath(pathname)}
          onSelectTab={(path) => navigate(path)}
          label="Amimono"
        >
          <Routes>
            <Route path={PROJECTS_PATH} element={<ProjectsTab />} />
            <Route path={SOCKS_PATH} element={<SockPlanner />} />
            <Route
              path={`${PATTERNS_PATH}/:patternId?`}
              element={<PatternsRoute />}
            />
            <Route path={`${PDFS_PATH}/:fileName?`} element={<PdfsRoute />} />
            <Route path="*" element={<Navigate to={PROJECTS_PATH} replace />} />
          </Routes>
        </Tabs>
      </main>
    </DrawerPage>
  );
}
