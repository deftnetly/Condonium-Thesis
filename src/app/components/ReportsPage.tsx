import { useEffect, useId, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { MobileSection } from './MobileSection';
import { OccupancyCoverage } from './OccupancyCoverage';
import { PrintableReport } from './PrintableReport';
import { CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { analyticsTooltipStyles } from './ui/chart';
import { Download, Printer, TrendingUp, Users, Building2, Percent, SlidersHorizontal } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { REGIONS, type Region } from '../data/mockData';
import { getDashboardStats } from '../data/dashboardStats';
import { RegionComparisonCard } from './RegionComparisonCard';
import { CityBadge } from './CityBadge';
import { useTowers } from '../context/TowersContext';
import { buildExportReport, getPopulationPerTower, reportTimestamp, REPORT_TYPES, type ExportFormat, type ReportType } from '../data/reportData';
import { downloadReport } from '../data/reportFiles';

type ReportsPageProps = {
  role: 'admin' | 'customer';
};

export function ReportsPage({ role }: ReportsPageProps) {
  const { towers, loading, error } = useTowers();
  const [selectedYear, setSelectedYear] = useState<number | 'All'>('All');
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
  const [reportType, setReportType] = useState<ReportType>('summary');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('pdf');
  const [reportHistory, setReportHistory] = useState<Array<{ id: string; name: string; date: string; filters: string; status: string }>>([]);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const [printTimestamp, setPrintTimestamp] = useState(reportTimestamp);
  const yearLabel = selectedYear === 'All' ? 'All Years' : String(selectedYear);
  const regionLabel = selectedRegion === 'All' ? 'All Cities' : displayRegion(selectedRegion);
  const exportLabel = exportFormat === 'excel' ? 'Excel' : exportFormat.toUpperCase();

  useEffect(() => {
    const preparePrint = () => flushSync(() => setPrintTimestamp(reportTimestamp()));
    window.addEventListener('beforeprint', preparePrint);
    return () => window.removeEventListener('beforeprint', preparePrint);
  }, []);

  const towerStats = useMemo(() => getDashboardStats(towers, selectedYear, selectedRegion), [selectedRegion, selectedYear, towers]);
  const displayedRegions = towerStats.displayedStats.filter(region => region.towers > 0);
  const totalPopulation = towerStats.population;
  const totalTowers = towerStats.towers;
  const averageOccupancy = towerStats.occupancyRate;
  const topRegion = displayedRegions.filter(region => region.unitsWithOccupancy > 0).sort((a, b) => b.population - a.population)[0];

  const populationByRegion = displayedRegions.map((region) => ({
    name: displayRegion(region.region),
    population: region.unitsWithOccupancy > 0 ? region.population : null
  }));

  const growthData = towerStats.history;

  const occupancyData = [
    { name: 'Occupied', value: towerStats.occupiedUnits, color: 'var(--chart-1)' },
    { name: 'Vacant', value: towerStats.vacantUnits, color: 'var(--chart-2)' },
    { name: 'Not reported', value: towerStats.unknownUnits, color: 'var(--chart-neutral)' }
  ];

  const inventoryRows = towerStats.records
    .map((tower) => ({
      name: tower.name,
      id: tower.id,
      dataYear: tower.dataYear,
      region: displayRegion(tower.region),
      units: tower.units,
      occupiedUnits: tower.occupiedUnits,
      occupancy: tower.occupiedUnits === null || tower.units <= 0 ? null : (tower.occupiedUnits / tower.units) * 100
    }));

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Loading report data...</p>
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

  const prepareReport = (generatedAt: string) => buildExportReport({
    regionName: regionLabel,
    selectedYear,
    role,
    reportType,
    generatedAt,
    totalPopulation,
    totalTowers,
    reportedTowers: towerStats.knownTowers,
    missingTowers: towerStats.missingTowers,
    averageOccupancy,
    topRegion: topRegion ? displayRegion(topRegion.region) : 'None',
    displayedRegions,
    inventoryRows,
    growthData,
  });

  const handleExport = async () => {
    if (exporting) return;
    setExporting(true);
    setExportError('');
    const generatedAt = reportTimestamp();
    try {
      const report = prepareReport(generatedAt);
      await downloadReport(report, exportFormat);
      const entry = {
        id: crypto.randomUUID(),
        name: `${report.reportName} · ${exportLabel}`,
        date: generatedAt,
        filters: `${yearLabel}, ${regionLabel}`,
        status: 'Exported',
      };
      setReportHistory(current => [entry, ...current]);
    } catch (error) {
      console.error('Report export failed:', error);
      setExportError('The report could not be exported. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
    <div className="report-screen min-w-0 space-y-4 sm:space-y-6 [&_[data-slot=card]]:min-w-0">
      <div className="flex flex-col gap-4 rounded-2xl border border-info-border bg-gradient-to-r from-info-soft to-card p-4 text-foreground sm:gap-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
          <p className="text-sm text-muted-foreground mt-2 max-w-lg">
            {role === 'admin'
              ? 'Customize and export reports using saved condominium records.'
              : 'Customize and export summaries using saved condominium records.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" className="gap-2 border-info-border bg-card text-info-ink hover:bg-info-soft hover:text-info-ink" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print report
          </Button>
        </div>
      </div>

      <MobileSection summary={`${yearLabel} · ${selectedRegion === 'All' ? 'All cities' : selectedRegion} · Report options`}>
      <Card className="gap-0 border-border py-0 shadow-sm">
        <CardHeader className="flex flex-row items-center gap-2 border-b border-border px-5 py-4"><SlidersHorizontal className="h-4 w-4 text-info-ink" /><CardTitle className="text-sm font-semibold">Customize your report</CardTitle></CardHeader>
        <CardContent className="p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <FilterSelect label="Data Year" value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(value === 'All' ? 'All' : Number(value))}>
              <SelectItem value="All">All Years</SelectItem>
              {towerStats.years.slice().reverse().map((year) => (
                <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
              ))}
            </FilterSelect>

            <FilterSelect label="City" value={selectedRegion} onValueChange={(value) => setSelectedRegion(value as Region | 'All')}>
              <SelectItem value="All">All Cities</SelectItem>
              {REGIONS.map((region) => (
                <SelectItem key={region} value={region}>{displayRegion(region)}</SelectItem>
              ))}
            </FilterSelect>

            <FilterSelect label="Report Type" value={reportType} onValueChange={(value) => setReportType(value as ReportType)}>
              {Object.entries(REPORT_TYPES).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </FilterSelect>

            <FilterSelect label="Export format" value={exportFormat} onValueChange={(value) => setExportFormat(value as ExportFormat)}>
              <SelectItem value="pdf">PDF</SelectItem>
              <SelectItem value="excel">Excel</SelectItem>
              <SelectItem value="csv">CSV</SelectItem>
            </FilterSelect>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
            {exportError && <p role="alert" className="mr-auto text-sm text-danger-ink">{exportError}</p>}
            <Button size="sm" className="gap-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700" onClick={handleExport} disabled={exporting}>
              <Download className="h-4 w-4" />
              {exporting ? 'Exporting…' : `Export ${exportLabel}`}
            </Button>
          </div>
        </CardContent>
      </Card>
      </MobileSection>

      <MobileSection summary="About these estimates">
      <p className="text-sm leading-relaxed text-muted-foreground">Population is estimated at 3.5 people per occupied unit. Occupancy and population estimates use records with reported occupancy.{selectedYear === 'All' && ' All Years combines annual records, including towers recorded in multiple years.'}</p>
      </MobileSection>

      <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <ReportStat title="Estimated Population" value={totalPopulation?.toLocaleString() ?? 'Not reported'} icon={Users} />
        <ReportStat title="Tower Records" value={totalTowers} icon={Building2} />
        <ReportStat title="Occupancy Rate" value={averageOccupancy === null ? 'Not reported' : `${averageOccupancy.toFixed(1)}%`} icon={Percent} />
        <ReportStat title="Top Region" value={topRegion ? displayRegion(topRegion.region) : 'None'} icon={TrendingUp} />
      </div>

      <OccupancyCoverage stats={towerStats} city={selectedRegion} year={selectedYear} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <RegionComparisonCard
          title={towerStats.compareYears ? 'Estimated Population by Data Year' : 'Estimated Population by City'}
          description={towerStats.compareYears ? `${displayRegion(selectedRegion)} residents based on reported occupied units in each year.` : 'Based on saved records with reported occupancy.'}
          yearLabel={yearLabel}
          data={(towerStats.compareYears ? towerStats.yearlyComparisons : populationByRegion).map(row => ({ name: row.name, value: row.population }))}
          preserveOrder={towerStats.compareYears}
          color="blue" unit="people"
        />

        <Card>
          <CardHeader className="px-5 py-4">
            <CardTitle className="text-base">{reportType === 'growth' ? 'Population Growth Trend' : 'Occupancy Breakdown'}</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5 pt-0">
            <div className="analytics-chart">
            <ResponsiveContainer width="100%" height="100%">
              {reportType === 'growth' ? (
                <LineChart data={growthData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" tick={{ fontSize: 11 }} minTickGap={16} />
                  <YAxis width={44} tick={{ fontSize: 11 }} />
                  <Tooltip {...analyticsTooltipStyles} formatter={(value: number) => value.toLocaleString()} />
                  <Line type="monotone" dataKey="population" stroke="var(--chart-1)" strokeWidth={3} dot={{ r: 3 }} />
                </LineChart>
              ) : (
                <PieChart>
                  <Pie data={occupancyData.filter(item => item.value > 0)} dataKey="value" nameKey="name" cx="50%" cy="45%" innerRadius={58} outerRadius={85} paddingAngle={3} stroke="none">
                    {occupancyData.filter(item => item.value > 0).map(item => <Cell key={item.name} fill={item.color} />)}
                  </Pie>
                  <Tooltip {...analyticsTooltipStyles} formatter={(value: number) => `${value.toLocaleString()} units`} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} formatter={(value) => <span className="text-foreground">{value}: {occupancyData.find(item => item.name === value)?.value.toLocaleString()}</span>} />
                </PieChart>
              )}
            </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="px-5 py-4">
          <CardTitle className="text-base font-semibold">{REPORT_TYPES[reportType]}</CardTitle>
          <p className="mt-1 text-xs text-muted-foreground">{yearLabel} · {regionLabel} · {inventoryRows.length} tower records</p>
        </CardHeader>
        <CardContent className="px-5 pb-5 pt-0">
          {reportType === 'inventory' || reportType === 'occupancy' ? (
            <Table>
              <TableHeader className="bg-muted/80 text-xs">
                <TableRow>
                  <TableHead>Tower</TableHead>
                  <TableHead>Data Year</TableHead>
                  <TableHead>Region</TableHead>
                  <TableHead className="text-right">Units</TableHead>
                  <TableHead className="text-right">Occupied</TableHead>
                  <TableHead className="text-right">Occupancy</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inventoryRows.length === 0 && <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">No tower records match the selected filters.</TableCell></TableRow>}
                {inventoryRows.map((tower) => (
                  <TableRow key={tower.id}>
                    <TableCell className="font-medium text-foreground">{tower.name}</TableCell>
                    <TableCell className="text-muted-foreground">{tower.dataYear}</TableCell>
                    <TableCell><CityBadge city={tower.region} /></TableCell>
                    <TableCell className="text-right">{tower.units.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{tower.occupiedUnits?.toLocaleString() ?? 'Not reported'}</TableCell>
                    <TableCell className="text-right">{tower.occupancy === null ? 'Not reported' : `${tower.occupancy.toFixed(1)}%`}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <Table>
              <TableHeader className="bg-muted/80 text-xs">
                <TableRow>
                  <TableHead>Region</TableHead>
                  <TableHead className="text-right">Population</TableHead>
                  <TableHead className="text-right">Towers</TableHead>
                  <TableHead className="text-right">Occupancy</TableHead>
                  <TableHead className="text-right">Population / Tower</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedRegions.length === 0 && <TableRow><TableCell colSpan={5} className="py-10 text-center text-muted-foreground">No city records match the selected filters.</TableCell></TableRow>}
                {displayedRegions.map((region) => (
                  <TableRow key={region.region}>
                    <TableCell><CityBadge city={region.region} /></TableCell>
                    <TableCell className="text-right">{region.unitsWithOccupancy ? region.population.toLocaleString() : 'Not reported'}</TableCell>
                    <TableCell className="text-right">{region.towers}</TableCell>
                    <TableCell className="text-right">{region.unitsWithOccupancy ? `${region.occupancyRate.toFixed(1)}%` : 'Not reported'}</TableCell>
                    <TableCell className="text-right">{region.unitsWithOccupancy ? getPopulationPerTower(region.population, region.towers).toLocaleString() : 'Not reported'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {role === 'admin' && (
        <Card>
          <CardHeader className="px-5 py-4">
            <CardTitle className="text-base">Exports this session</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5 pt-0">
            <Table>
              <TableHeader className="bg-muted/80 text-xs">
                <TableRow>

                  <TableHead>Name</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Filters</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reportHistory.length === 0 && <TableRow><TableCell colSpan={4} className="py-8 text-center text-sm text-muted-foreground">Your exported reports will appear here during this session.</TableCell></TableRow>}
                {reportHistory.map((report) => (
                  <TableRow key={report.id}>

                    <TableCell>{report.name}</TableCell>
                    <TableCell>{report.date}</TableCell>
                    <TableCell>{report.filters}</TableCell>
                    <TableCell>
                      <span className="rounded-full bg-success-soft px-2 py-1 text-xs font-medium text-success-ink">
                        {report.status}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
    <PrintableReport report={prepareReport(printTimestamp)} occupancy={occupancyData} />
    </>
  );
}

function FilterSelect({
  label,
  value,
  onValueChange,
  children
}: {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-medium text-foreground">{label}</label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger id={id} className="h-10 w-full rounded-lg border-border bg-muted/50 text-sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>{children}</SelectContent>
      </Select>
    </div>
  );
}

function ReportStat({
  title,
  value,
  icon: Icon
}: {
  title: string;
  value: string | number;
  icon: typeof Users;
}) {
  return (
    <Card className="border-border">
      <CardContent className="p-3 sm:p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{title}</p>
            <p className="mt-2 break-words text-xl sm:text-2xl font-semibold tracking-tight tabular-nums text-foreground">{value}</p>
          </div>
          <div className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-info-soft ring-1 ring-info-border">
            <Icon className="h-4 w-4 text-info-ink" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function displayRegion(region: string) {
  return region.replace('ParaÃƒÂ±aque', 'Paranaque').replace('ParaÃ±aque', 'Paranaque');
}
