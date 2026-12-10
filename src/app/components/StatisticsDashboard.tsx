import { useState } from 'react';
import { OverviewActions } from './DashboardLayout';
import { OccupancyCoverage } from './OccupancyCoverage';
import { MobileSection } from './MobileSection';
import { YearComparison } from './YearComparison';
import { KPICard } from './KPICard';
import { PopulationTrendChart } from './PopulationTrendChart';
import { RegionCard } from './RegionCard';
import { RegionComparisonCard } from './RegionComparisonCard';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Button } from './ui/button';
import { Users, Building2, TrendingUp, Percent, FileSpreadsheet } from 'lucide-react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { analyticsTooltipStyles } from './ui/chart';
import { REGIONS, type Region } from '../data/mockData';
import { getDashboardStats } from '../data/dashboardStats';
import { estimatePopulation, PEOPLE_PER_OCCUPIED_UNIT } from '../data/populationEstimate';
import { useTowers } from '../context/TowersContext';


export function StatisticsDashboard() {
  const { towers, loading, error } = useTowers();
  const [yearFilter, setYearFilter] = useState<number | 'All' | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
  const [comparisonPastYear, setComparisonPastYear] = useState<number | null>(null);

  const selectedYear = yearFilter ?? (towers.length ? Math.max(...towers.map(t => t.dataYear)) : 2026);
  const yearLabel = selectedYear === 'All' ? 'All Years' : String(selectedYear);
  const hasLaterEstimates = selectedYear !== 'All' && towers.some(tower =>
    tower.dataYear > selectedYear && tower.occupiedUnits !== null && (selectedRegion === 'All' || tower.region === selectedRegion)
  );
  const towerStats = getDashboardStats(towers, selectedYear, selectedRegion);
  const comparisonYear = selectedYear === 'All' ? null : selectedYear;
  const pastYears = [...new Set(towers.filter(tower => (selectedRegion === 'All' || tower.region === selectedRegion) && comparisonYear !== null && tower.dataYear < comparisonYear).map(tower => tower.dataYear))].sort((a, b) => b - a);
  const pastYear = comparisonPastYear !== null && pastYears.includes(comparisonPastYear) ? comparisonPastYear : comparisonYear === null ? null : comparisonYear - 1;
  const pastStats = pastYear === null ? towerStats.previous : getDashboardStats(towers, pastYear, selectedRegion);
  const displayedRegions = towerStats.displayedStats.filter(r => r.towers > 0);
  const filteredTotalPopulation = towerStats.population;
  const filteredTotalTowers = towerStats.towers;
  const filteredAvgOccupancy = towerStats.occupancyRate;

  const populationByRegion = displayedRegions.map(r => ({
    name: r.region,
    population: r.unitsWithOccupancy > 0 ? r.population : null
  }));

  // Prepare data for occupied vs vacant
  const occupancyData = [
    { name: 'Occupied', value: towerStats.occupiedUnits },
    { name: 'Vacant', value: towerStats.vacantUnits },
    { name: 'Not reported', value: towerStats.unknownUnits }
  ].filter(item => item.value > 0);

  // Region ranking by population
  const rankedRegions = displayedRegions.filter(r => r.unitsWithOccupancy > 0).sort((a, b) => b.population - a.population);

  const densityData = displayedRegions.map(r => ({
    name: r.region,
    density: r.unitsWithOccupancy > 0 ? Math.round(r.population / towerStats.records.filter(t => t.region === r.region && t.occupiedUnits !== null).length) : null
  }));

  const handleExport = () => {
    const rows = [['Tower', 'City', 'Data Year', 'Total Units', 'Occupied Units', 'Estimated Population'],
      ...towerStats.records.map(t => [t.name, t.region, t.dataYear, t.units, t.occupiedUnits ?? 'Not reported',
        estimatePopulation(t.occupiedUnits) ?? 'Not reported'])];
    const csv = rows.map(row => row.map(value => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url; link.download = `tower-dashboard-${selectedYear}-${selectedRegion}.csv`;
    link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Loading dashboard data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <Building2 className="w-12 h-12 text-muted-foreground/60 mx-auto mb-3" />
        <p className="font-medium text-muted-foreground">{error}</p>
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-4 sm:space-y-5 [&_[data-slot=card]]:min-w-0">
      {/* Title and Filters */}
      <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Occupancy overview</h1>
        </div>

        <div className="flex gap-2">
          <Button
            onClick={handleExport}
            variant="outline"
            size="sm"
            className="gap-2 border-border hover:bg-background hover:border-[#22C55E] hover:text-success-ink transition-all"
          >
            <FileSpreadsheet className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>

      <OverviewActions />

      {/* Year and Region Selectors */}
      <MobileSection summary={`${yearLabel} · ${selectedRegion === 'All' ? 'All cities' : selectedRegion} · Change filters`}>
      <Card className="border-border">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Data Year
              </label>
              <Select value={selectedYear.toString()} onValueChange={(v) => setYearFilter(v === 'All' ? 'All' : Number(v))}>
                <SelectTrigger className="border-border focus:ring-[#2563EB]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Years</SelectItem>
                  {[...new Set([...towerStats.years, ...(selectedYear === 'All' ? [] : [selectedYear])])].sort((a, b) => b - a).map(year => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                City
              </label>
              <Select value={selectedRegion} onValueChange={(v) => setSelectedRegion(v as Region | 'All')}>
                <SelectTrigger className="border-border focus:ring-[#2563EB]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All cities</SelectItem>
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
      </MobileSection>

      <MobileSection summary="About these estimates">
      <p className="text-sm text-muted-foreground">
        Population estimates use {PEOPLE_PER_OCCUPIED_UNIT} people per occupied unit.
        {selectedYear === 'All' && ' All Years can count a tower in multiple years.'}
      </p>
      </MobileSection>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 min-[360px]:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KPICard
          title="Estimated Population"
          value={filteredTotalPopulation?.toLocaleString() ?? 'Not reported'}
          icon={Users}
        />
        <KPICard
          title="Tower Records"
          value={filteredTotalTowers}
          icon={Building2}
        />
        <KPICard
          title="Occupancy Rate"
          value={filteredAvgOccupancy === null ? 'Not reported' : `${filteredAvgOccupancy.toFixed(1)}%`}
          icon={Percent}
        />
        <KPICard
          title="Recorded Population Change"
          value={towerStats.growthRate === null ? 'Not available' : `${towerStats.growthRate > 0 ? '+' : ''}${towerStats.growthRate.toFixed(1)}%`}
          icon={TrendingUp}
          trend={selectedYear === 'All' ? 'Select one Data Year to compare annual change' : 'vs previous Data Year; coverage may differ'}
          trendColor="blue"
        />
      </div>

      <OccupancyCoverage stats={towerStats} city={selectedRegion} year={selectedYear} />

      <YearComparison stats={towerStats} previous={pastStats} previousYear={pastYear} pastYears={pastYears} onPastYearChange={setComparisonPastYear} year={comparisonYear} city={selectedRegion === 'All' ? 'All cities' : selectedRegion} />

      {/* Charts Row 1 */}
      <div className={`grid grid-cols-1 gap-4 ${towerStats.compareYears ? '' : 'lg:grid-cols-2'}`}>
        <Card>
          <CardHeader className="px-4 py-3">
            <CardTitle className="text-base">Estimated Population Trend</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 pt-0">
            <PopulationTrendChart data={towerStats.history} onShowAllYears={hasLaterEstimates ? () => setYearFilter('All') : undefined} />
          </CardContent>
        </Card>

        {!towerStats.compareYears && <RegionComparisonCard
          title="Estimated Population by City"
          description="Based on reported occupied units."
          yearLabel={yearLabel}
          data={populationByRegion.map(row => ({ name: row.name, value: row.population }))}
          color="blue" unit="people"
        />}
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="px-4 py-3">
            <CardTitle className="text-base">Occupied vs Vacant Units</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 pt-0">
            {occupancyData.length === 0 && <p className="text-sm text-muted-foreground">No unit data for this selection.</p>}
            <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={occupancyData}
                  cx="50%"
                  cy="45%"
                  innerRadius="55%"
                  outerRadius="80%"
                  stroke="var(--card)"
                  paddingAngle={5}
                  dataKey="value"
                >
                  {occupancyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.name === 'Occupied' ? 'var(--chart-2)' : entry.name === 'Vacant' ? 'var(--chart-neutral)' : 'var(--chart-3)'} />
                  ))}
                </Pie>
                <Tooltip {...analyticsTooltipStyles} formatter={(value: number) => `${value.toLocaleString()} units`} />
                <Legend formatter={(value) => <span className="text-xs text-foreground">{value}: {occupancyData.find(item => item.name === value)?.value.toLocaleString()}</span>} />
              </PieChart>
            </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <RegionComparisonCard
          title="Average People per Tower"
          description={towerStats.compareYears ? `${selectedRegion} residents per tower with reported occupancy in each year.` : 'Estimated residents per tower with reported occupancy.'}
          yearLabel={yearLabel}
          data={towerStats.compareYears ? towerStats.yearlyComparisons.map(row => ({ name: row.name, value: row.averagePeoplePerTower })) : densityData.map(row => ({ name: row.name, value: row.density }))}
          preserveOrder={towerStats.compareYears}
          color="purple" unit="per tower"
        />
      </div>

      {/* Region Ranking */}
      <Card>
        <CardHeader className="px-4 py-3">
          <CardTitle className="text-base">City Population Ranking</CardTitle>
        </CardHeader>
        <CardContent className="px-4 pb-4 pt-0">
          <div className="space-y-2">
            {rankedRegions.length === 0 && <p className="text-sm text-muted-foreground">No reported occupancy for this selection.</p>}
            {rankedRegions.map((region, index) => (
              <div
                key={region.region}
                className="flex items-center justify-between p-3 bg-background rounded-lg hover:bg-card hover:shadow-md transition-all duration-200 border border-border"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-[#2563EB] text-white rounded-full flex items-center justify-center text-sm font-bold shadow-lg shadow-blue-500/20">
                    {index + 1}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{region.region}</p>
                    <p className="text-xs text-muted-foreground">{region.towers} towers</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-foreground">{region.population.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">{region.occupancyRate.toFixed(1)}% occupancy</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Regional Statistics Cards */}
      <div>
        <h3 className="text-base font-semibold text-foreground mb-3">City Statistics</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {displayedRegions.map(region => (
            <RegionCard
              key={region.region}
              region={region.region}
              population={region.unitsWithOccupancy > 0 ? region.population : null}
              occupancyRate={region.unitsWithOccupancy > 0 ? region.occupancyRate : null}
              towers={region.towers}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
