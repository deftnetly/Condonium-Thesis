import { useDashboardSection } from '../data/dashboardNavigation';
import { DashboardLayout } from '../components/DashboardLayout';
import { NcrMap } from '../components/NcrMap';
import { ReportsPage } from '../components/ReportsPage';
import { StatisticsDashboard } from '../components/StatisticsDashboard';
import { TowerData } from '../components/TowerData';
import { TowersProvider } from '../context/TowersContext';
import { TowerSuggestionsPage } from '../components/TowerSuggestionsPage';
import { AboutSystemPage } from './AboutSystemPage';
import { CustomerProfilePage } from './CustomerProfilePage';

export function CustomerDashboard() {
  const activeTab = useDashboardSection();

  return (
    <DashboardLayout activeTab={activeTab}>
      <TowersProvider>
        <div className="space-y-6">
          {activeTab === 'dashboard' && <StatisticsDashboard />}
          {activeTab === 'regions' && <NcrMap />}
          {activeTab === 'tower-data' && <TowerData canSuggest />}
          {activeTab === 'reports' && <ReportsPage role="customer" />}
          {activeTab === 'my-submissions' && <TowerSuggestionsPage />}
          {activeTab === 'profile' && <CustomerProfilePage />}
          {activeTab === 'about' && <AboutSystemPage />}
        </div>
      </TowersProvider>
    </DashboardLayout>
  );
}
