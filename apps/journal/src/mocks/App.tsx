import '../App.css';
import { TopNav } from '../TopNav';
import { AppRoutes } from '../AppRoutes';
import { DailyJobs } from '../DailyJobs';
import { DailyJobsProvider } from 'shared/dailyJobs/DailyJobsContext';
import { DrawerPage } from 'shared/drawer/DrawerPage';

export function App() {
  return (
    <DailyJobsProvider>
      <DailyJobs />
      <TopNav />
      <DrawerPage className="main-content">
        <AppRoutes />
      </DrawerPage>
    </DailyJobsProvider>
  );
}
