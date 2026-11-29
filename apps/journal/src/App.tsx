import './App.css';
import { AuthGate } from 'shared/AuthGate';
import { DrawerPage } from 'shared/drawer/DrawerPage';
import { TopNav } from './TopNav';
import { AppRoutes } from './AppRoutes';
import { DailyJobs } from './DailyJobs';
import { DailyJobsProvider } from 'shared/dailyJobs/DailyJobsContext';

export function App() {
  return (
    <AuthGate>
      <DailyJobsProvider>
        <DailyJobs />
        <TopNav />
        <DrawerPage className="main-content">
          <AppRoutes />
        </DrawerPage>
      </DailyJobsProvider>
    </AuthGate>
  );
}
