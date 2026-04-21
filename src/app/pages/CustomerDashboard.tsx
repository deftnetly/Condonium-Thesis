import { useState } from 'react';
import { DashboardLayout } from '../components/DashboardLayout';
import { NcrMap } from '../components/NcrMap';
import { ReportsPage } from '../components/ReportsPage';
import { StatisticsDashboard } from '../components/StatisticsDashboard';
import { TowerData } from '../components/TowerData';

export function CustomerDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      <div className="space-y-6">
        {activeTab === 'dashboard' && <StatisticsDashboard />}
        {activeTab === 'regions' && <NcrMap />}
        {activeTab === 'tower-data' && <TowerData />}
        {activeTab === 'reports' && <ReportsPage role="customer" />}
      </div>
    </DashboardLayout>
  );
}
