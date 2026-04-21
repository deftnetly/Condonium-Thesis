import { useState } from 'react';
import { KPICard } from './KPICard';
import { RegionCard } from './RegionCard';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Button } from './ui/button';
import { Users, Building2, TrendingUp, Percent, FileText, FileSpreadsheet } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { YEARS, REGIONS, getDataByYear, getHistoricalData, type Region } from '../data/mockData';
import { getTowerStatsForRegion } from '../data/towerStats';
import { useTowers } from '../context/TowersContext';

const COLORS = ['#2563EB', '#22C55E', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'];

export function StatisticsDashboard() {
  const { towers, loading, error } = useTowers();
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');

  const currentYearData = getDataByYear(selectedYear);
  const historicalData = getHistoricalData(selectedYear);

  if (!currentYearData) return null;

  const towerStats = getTowerStatsForRegion(selectedRegion, towers);
  const displayedRegions = towerStats.displayedStats;
  const filteredTotalPopulation = towerStats.population;
  const filteredTotalTowers = towerStats.towers;
  const filteredAvgOccupancy = towerStats.occupancyRate;

  // Prepare data for population over time chart
  const populationOverTime = historicalData.map(d => ({
    year: d.year.toString(),
    population: d.totalPopulation
  }));

  const populationByRegion = displayedRegions.map(r => ({
    name: r.region,
    population: r.population
  }));

  // Prepare data for occupied vs vacant
  const occupancyData = [
    { name: 'Occupied', value: filteredAvgOccupancy },
    { name: 'Vacant', value: 100 - filteredAvgOccupancy }
  ];

  // Region ranking by population
  const rankedRegions = [...displayedRegions].sort((a, b) => b.population - a.population);

  const densityData = displayedRegions.map(r => ({
    name: r.region,
    density: r.towers > 0 ? Math.round(r.population / r.towers) : 0
  }));

  const handleExport = (format: 'pdf' | 'excel') => {
    alert(`Exporting report as ${format.toUpperCase()}...\n\nThis would generate a ${format.toUpperCase()} file with:\n- Summary statistics\n- Regional breakdown\n- Charts and graphs\n- Year: ${selectedYear}\n- Region filter: ${selectedRegion}`);
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-[#64748B]">Loading dashboard data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <Building2 className="w-12 h-12 text-[#CBD5E1] mx-auto mb-3" />
        <p className="font-medium text-[#64748B]">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Title and Filters */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#0F172A]">Dashboard Overview</h2>
        <p className="text-sm text-[#64748B] mt-1">Current tower-based condominium statistics for NCR regions</p>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={() => handleExport('pdf')}
            variant="outline"
            size="sm"
            className="gap-2 border-[#E2E8F0] hover:bg-[#F8FAFC] hover:border-[#2563EB] hover:text-[#2563EB] transition-all"
          >
            <FileText className="w-4 h-4" />
            Export PDF
          </Button>
          <Button
            onClick={() => handleExport('excel')}
            variant="outline"
            size="sm"
            className="gap-2 border-[#E2E8F0] hover:bg-[#F8FAFC] hover:border-[#22C55E] hover:text-[#22C55E] transition-all"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export Excel
          </Button>
        </div>
      </div>

      {/* Year and Region Selectors */}
      <Card className="border-[#E2E8F0]">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-2">
                Select Year
              </label>
              <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(Number(v))}>
                <SelectTrigger className="border-[#E2E8F0] focus:ring-[#2563EB]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {YEARS.map(year => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[#0F172A] mb-2">
                Filter by Region
              </label>
              <Select value={selectedRegion} onValueChange={(v) => setSelectedRegion(v as Region | 'All')}>
                <SelectTrigger className="border-[#E2E8F0] focus:ring-[#2563EB]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Regions</SelectItem>
                  {REGIONS.map(region => (
                    <SelectItem key={region} value={region}>
                      {region}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Estimated Total Population"
          value={filteredTotalPopulation.toLocaleString()}
          icon={Users}
        />
        <KPICard
          title="Total Tracked Towers"
          value={filteredTotalTowers}
          icon={Building2}
        />
        <KPICard
          title="Estimated Occupancy Rate"
          value={`${filteredAvgOccupancy.toFixed(1)}%`}
          icon={Percent}
        />
        <KPICard
          title="Growth Rate"
          value={`${currentYearData.growthRate > 0 ? '+' : ''}${currentYearData.growthRate.toFixed(1)}%`}
          icon={TrendingUp}
          trend={`${currentYearData.growthRate > 0 ? '+' : ''}${currentYearData.growthRate.toFixed(1)}%`}
          trendColor={currentYearData.growthRate > 0 ? 'green' : 'red'}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="px-4 py-3">
            <CardTitle className="text-base">Population Over Time</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 pt-0">
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={populationOverTime}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="year" />
                <YAxis />
                <Tooltip formatter={(value) => value.toLocaleString()} />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="population"
                  stroke="#2563EB"
                  strokeWidth={3}
                  name="Population"
                  dot={{ fill: '#2563EB', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-4 py-3">
            <CardTitle className="text-base">Estimated Population by Region ({selectedYear})</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 pt-0">
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={populationByRegion}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip formatter={(value) => value.toLocaleString()} />
                <Bar dataKey="population" radius={[4, 4, 0, 0]}>
                  {populationByRegion.map((entry, index) => (
                    <Cell key={`population-cell-${entry.name}`} fill={COLORS[index % COLORS.length]} opacity={0.9} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="px-4 py-3">
            <CardTitle className="text-base">Occupied vs Vacant Units</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 pt-0">
            <ResponsiveContainer width="100%" height={230}>
              <PieChart>
                <Pie
                  data={occupancyData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                  label={(entry) => `${entry.name}: ${entry.value.toFixed(1)}%`}
                >
                  {occupancyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#22C55E' : '#E2E8F0'} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-4 py-3">
            <CardTitle className="text-base">Population Density per Region</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 pt-0">
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={densityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip formatter={(value) => `${value} per tower`} />
                <Bar dataKey="density" fill="#8B5CF6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Region Ranking */}
      <Card>
        <CardHeader className="px-4 py-3">
          <CardTitle className="text-base">Region Ranking by Population</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 pt-0">
          <div className="space-y-2">
            {rankedRegions.map((region, index) => (
              <div
                key={region.region}
                className="flex items-center justify-between p-3 bg-[#F8FAFC] rounded-lg hover:bg-white hover:shadow-md transition-all duration-200 border border-[#E2E8F0]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-[#2563EB] text-white rounded-full flex items-center justify-center text-sm font-bold shadow-lg shadow-blue-500/20">
                    {index + 1}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#0F172A]">{region.region}</p>
                    <p className="text-xs text-[#64748B]">{region.towers} towers</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-[#0F172A]">{region.population.toLocaleString()}</p>
                  <p className="text-xs text-[#64748B]">{region.occupancyRate.toFixed(1)}% occupancy</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Regional Statistics Cards */}
      <div>
        <h3 className="text-base font-semibold text-gray-900 mb-3">Regional Statistics</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {displayedRegions.map(region => (
            <RegionCard
              key={region.region}
              region={region.region}
              population={region.population}
              occupancyRate={region.occupancyRate}
              towers={region.towers}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
