import { useDashboardSection } from '../data/dashboardNavigation';
import { DashboardLayout } from '../components/DashboardLayout';
import { NcrMap } from '../components/NcrMap';
import { ReportsPage } from '../components/ReportsPage';
import { StatisticsDashboard } from '../components/StatisticsDashboard';
import { TowerData } from '../components/TowerData';
import { TowersProvider } from '../context/TowersContext';

export function CustomerDashboard() {
  const activeTab = useDashboardSection();

  return (
    <DashboardLayout activeTab={activeTab}>
      <TowersProvider>
        <div className="space-y-6">
          {activeTab === 'dashboard' && <StatisticsDashboard />}
          {activeTab === 'regions' && <NcrMap />}
          {activeTab === 'tower-data' && <TowerData />}
          {activeTab === 'reports' && <ReportsPage role="customer" />}
        </div>
      </TowersProvider>
    </DashboardLayout>
  );
}
