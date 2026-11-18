import { useMemo, useState } from 'react';
import { MobileSection } from './MobileSection';
import { CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download, FileSpreadsheet, FileText, Printer, TrendingUp, Users, Building2, Percent, SlidersHorizontal } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { REGIONS, type Region } from '../data/mockData';
import { getDashboardStats } from '../data/dashboardStats';
import { RegionComparisonCard } from './RegionComparisonCard';
import { CityBadge } from './CityBadge';
import { useTowers } from '../context/TowersContext';

type ReportsPageProps = {
  role: 'admin' | 'customer';
};

type ReportType = 'summary' | 'regional' | 'occupancy' | 'growth' | 'inventory';
type ExportFormat = 'pdf' | 'excel' | 'csv';
type ExportCell = string | number;

type ExportTable = {
  title: string;
  headers: string[];
  rows: ExportCell[][];
};

type ExportReport = {
  title: string;
  reportName: string;
  filenameStem: string;
  generatedAt: string;
  metadata: Array<[string, string | number]>;
  summary: Array<[string, string | number]>;
  tables: ExportTable[];
};

const REPORT_TYPES: Record<ReportType, string> = {
  summary: 'Population Summary',
  regional: 'Regional Comparison',
  occupancy: 'Tower Occupancy',
  growth: 'Growth Trend',
  inventory: 'Condo Inventory'
};

export function ReportsPage({ role }: ReportsPageProps) {
  const { towers, loading, error } = useTowers();
  const [selectedYear, setSelectedYear] = useState<number | 'All'>('All');
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
  const [reportType, setReportType] = useState<ReportType>('summary');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('pdf');
  const [reportHistory, setReportHistory] = useState<Array<{ id: string; name: string; date: string; filters: string; status: string }>>([]);
  const yearLabel = selectedYear === 'All' ? 'All Years' : String(selectedYear);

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
    { name: 'Occupied', value: towerStats.occupiedUnits, color: '#3B82F6' },
    { name: 'Vacant', value: towerStats.vacantUnits, color: '#34D399' },
    { name: 'Not reported', value: towerStats.unknownUnits, color: '#CBD5E1' }
  ];

  const inventoryRows = towerStats.records
    .map((tower) => ({
      name: tower.name,
      id: tower.id,
      dataYear: tower.dataYear,
      region: displayRegion(tower.region),
      units: tower.units,
      occupiedUnits: tower.occupiedUnits,
      occupancy: tower.occupiedUnits === null ? 'Not reported' : ((tower.occupiedUnits / tower.units) * 100).toFixed(1)
    }));

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-[#64748B]">Loading report data...</p>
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

  const handleExport = (format = exportFormat) => {
    const reportName = REPORT_TYPES[reportType];
    const regionName = displayRegion(selectedRegion);
    const generatedAt = new Date().toLocaleString('en-PH', { timeZone: 'Asia/Manila' });
    const report = buildExportReport({
      reportName,
      regionName,
      selectedYear,
      role,
      reportType,
      generatedAt,
      totalPopulation,
      totalTowers,
      averageOccupancy,
      topRegion: topRegion ? displayRegion(topRegion.region) : 'None',
      displayedRegions,
      inventoryRows,
      growthData
    });
    setReportHistory(current => [{ id: crypto.randomUUID(), name: `${reportName} · ${format.toUpperCase()}`, date: generatedAt, filters: `${yearLabel}, ${selectedRegion === 'All' ? 'All Cities' : selectedRegion}`, status: 'Exported' }, ...current]);

    if (format === 'pdf') {
      downloadPdf(report);
      return;
    }

    if (format === 'excel') {
      downloadExcel(report);
      return;
    }

    if (format === 'csv') {
      downloadCsv(buildCsvRows(report), `${report.filenameStem}.csv`);
    }
  };

  return (
    <div className="min-w-0 space-y-4 sm:space-y-6 [&_[data-slot=card]]:min-w-0">
      <div className="flex flex-col gap-4 rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-white p-4 text-slate-900 sm:gap-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-blue-600">NCR Condominium Monitor</p><h2 className="text-2xl font-semibold tracking-tight">Reports &amp; insights</h2>
          <p className="text-sm text-slate-500 mt-2 max-w-lg">
            {role === 'admin'
              ? 'Generate complete NCR condominium reports from current tower data'
              : 'View and export public NCR condominium summaries from current tower data'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden">
          <Button size="sm" variant="outline" className="gap-2 border-blue-200 bg-white text-blue-700 hover:bg-blue-50 hover:text-blue-800" onClick={() => handleExport('pdf')}>
            <FileText className="h-4 w-4" />
            PDF
          </Button>
          <Button size="sm" variant="outline" className="gap-2 border-blue-200 bg-white text-blue-700 hover:bg-blue-50 hover:text-blue-800" onClick={() => handleExport('excel')}>
            <FileSpreadsheet className="h-4 w-4" />
            Excel
          </Button>
          <Button size="sm" variant="outline" className="gap-2 border-blue-200 bg-white text-blue-700 hover:bg-blue-50 hover:text-blue-800" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print
          </Button>
        </div>
      </div>

      <MobileSection summary={`${yearLabel} · ${selectedRegion === 'All' ? 'All cities' : selectedRegion} · Report options`}>
      <Card className="gap-0 border-slate-200 py-0 shadow-sm print:hidden">
        <CardHeader className="flex flex-row items-center gap-2 border-b border-slate-100 px-5 py-4"><SlidersHorizontal className="h-4 w-4 text-blue-600" /><CardTitle className="text-sm font-semibold">Customize your report</CardTitle></CardHeader>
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

            <FilterSelect label="Format" value={exportFormat} onValueChange={(value) => setExportFormat(value as ExportFormat)}>
              <SelectItem value="pdf">PDF</SelectItem>
              <SelectItem value="excel">Excel</SelectItem>
              <SelectItem value="csv">CSV</SelectItem>
            </FilterSelect>
          </div>
        </CardContent>
      </Card>
      </MobileSection>

      <MobileSection summary="About these estimates">
      <p className="text-xs leading-relaxed text-slate-500">Occupancy reported for {towerStats.knownTowers} of {totalTowers} records. Population uses 3.5 people per occupied unit; unreported occupancy is excluded.{selectedYear === 'All' && ' All Years combines annual records, including towers recorded in multiple years.'}</p>
      </MobileSection>

      <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <ReportStat title="Estimated Population" value={totalPopulation?.toLocaleString() ?? 'Not reported'} icon={Users} />
        <ReportStat title="Tower Records" value={totalTowers} icon={Building2} />
        <ReportStat title="Occupancy Rate" value={averageOccupancy === null ? 'Not reported' : `${averageOccupancy.toFixed(1)}%`} icon={Percent} />
        <ReportStat title="Top Region" value={topRegion ? displayRegion(topRegion.region) : 'None'} icon={TrendingUp} />
      </div>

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
                  <Tooltip formatter={(value: number) => value.toLocaleString()} />
                  <Line type="monotone" dataKey="population" stroke="#2563EB" strokeWidth={3} dot={{ r: 3 }} />
                </LineChart>
              ) : (
                <PieChart>
                  <Pie data={occupancyData.filter(item => item.value > 0)} dataKey="value" nameKey="name" cx="50%" cy="45%" innerRadius={58} outerRadius={85} paddingAngle={3} stroke="none">
                    {occupancyData.filter(item => item.value > 0).map(item => <Cell key={item.name} fill={item.color} />)}
                  </Pie>
                  <Tooltip formatter={(value: number) => `${value.toLocaleString()} units`} />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} formatter={(value) => <span className="text-slate-700">{value}: {occupancyData.find(item => item.name === value)?.value.toLocaleString()}</span>} />
                </PieChart>
              )}
            </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="px-5 py-4">
          <div className="flex items-center justify-between gap-3">
            <div><CardTitle className="text-base font-semibold">{REPORT_TYPES[reportType]}</CardTitle><p className="mt-1 text-xs text-slate-500">{yearLabel} · {selectedRegion === 'All' ? 'All Cities' : selectedRegion} · {inventoryRows.length} tower records</p></div>
            <Button size="sm" className="gap-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 print:hidden" onClick={() => handleExport()}>
              <Download className="h-4 w-4" />
              Export {exportFormat.toUpperCase()}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="px-5 pb-5 pt-0">
          {reportType === 'inventory' || reportType === 'occupancy' ? (
            <Table>
              <TableHeader className="bg-slate-50/80 text-xs">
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
                {inventoryRows.length === 0 && <TableRow><TableCell colSpan={6} className="py-10 text-center text-slate-400">No tower records match the selected filters.</TableCell></TableRow>}
                {inventoryRows.map((tower) => (
                  <TableRow key={tower.id}>
                    <TableCell className="font-medium text-slate-800">{tower.name}</TableCell>
                    <TableCell className="text-slate-500">{tower.dataYear}</TableCell>
                    <TableCell><CityBadge city={tower.region} /></TableCell>
                    <TableCell className="text-right">{tower.units.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{tower.occupiedUnits?.toLocaleString() ?? 'Not reported'}</TableCell>
                    <TableCell className="text-right">{tower.occupancy === 'Not reported' ? tower.occupancy : `${tower.occupancy}%`}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <Table>
              <TableHeader className="bg-slate-50/80 text-xs">
                <TableRow>
                  <TableHead>Region</TableHead>
                  <TableHead className="text-right">Population</TableHead>
                  <TableHead className="text-right">Towers</TableHead>
                  <TableHead className="text-right">Occupancy</TableHead>
                  <TableHead className="text-right">Population / Tower</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedRegions.length === 0 && <TableRow><TableCell colSpan={5} className="py-10 text-center text-slate-400">No city records match the selected filters.</TableCell></TableRow>}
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
              <TableHeader className="bg-slate-50/80 text-xs">
                <TableRow>

                  <TableHead>Name</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Filters</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reportHistory.length === 0 && <TableRow><TableCell colSpan={4} className="py-8 text-center text-sm text-slate-400">Your exported reports will appear here during this session.</TableCell></TableRow>}
                {reportHistory.map((report) => (
                  <TableRow key={report.id}>

                    <TableCell>{report.name}</TableCell>
                    <TableCell>{report.date}</TableCell>
                    <TableCell>{report.filters}</TableCell>
                    <TableCell>
                      <span className="rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700">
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
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-[#0F172A]">{label}</label>
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className="h-10 w-full rounded-lg border-slate-200 bg-slate-50/50 text-sm">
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
    <Card className="border-[#E2E8F0]">
      <CardContent className="p-3 sm:p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-[#64748B]">{title}</p>
            <p className="mt-2 break-words text-xl sm:text-2xl font-semibold tracking-tight tabular-nums text-slate-900">{value}</p>
          </div>
          <div className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 ring-1 ring-blue-100">
            <Icon className="h-4 w-4 text-[#2563EB]" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function buildExportReport({
  reportName,
  regionName,
  selectedYear,
  role,
  reportType,
  generatedAt,
  totalPopulation,
  totalTowers,
  averageOccupancy,
  topRegion,
  displayedRegions,
  inventoryRows,
  growthData
}: {
  reportName: string;
  regionName: string;
  selectedYear: number | 'All';
  role: 'admin' | 'customer';
  reportType: ReportType;
  generatedAt: string;
  totalPopulation: number | null;
  totalTowers: number;
  averageOccupancy: number | null;
  topRegion: string;
  displayedRegions: Array<{ region: Region; population: number; towers: number; occupancyRate: number; unitsWithOccupancy: number }>;
  inventoryRows: Array<{ name: string; region: string; dataYear: number; units: number; occupiedUnits: number | null; occupancy: string }>;
  growthData: Array<{ year: string; population: number | null }>;
}): ExportReport {
  const regionalTable: ExportTable = {
    title: 'Regional Breakdown',
    headers: ['Region', 'Population', 'Towers', 'Occupancy', 'Population / Tower'],
    rows: displayedRegions.map((region) => [
      displayRegion(region.region),
      region.unitsWithOccupancy ? region.population : 'Not reported',
      region.towers,
      region.unitsWithOccupancy ? `${region.occupancyRate.toFixed(1)}%` : 'Not reported',
      region.unitsWithOccupancy ? getPopulationPerTower(region.population, region.towers) : 'Not reported'
    ])
  };

  const tables: ExportTable[] = [];

  if (reportType === 'inventory' || reportType === 'occupancy') {
    tables.push({
      title: reportType === 'inventory' ? 'Condo Inventory' : 'Tower Occupancy',
      headers: ['Tower', 'Region', 'Data Year', 'Units', 'Occupied Units', 'Occupancy'],
      rows: inventoryRows.map((tower) => [
        tower.name,
        tower.region,
        tower.dataYear,
        tower.units,
        tower.occupiedUnits ?? 'Not reported',
        tower.occupancy === 'Not reported' ? tower.occupancy : `${tower.occupancy}%`
      ])
    });
  }

  if (reportType === 'growth') {
    tables.push({
      title: 'Growth Trend',
      headers: ['Year', 'Population'],
      rows: growthData.map((item) => [item.year, item.population ?? 'Not reported'])
    });
  }

  if (reportType !== 'inventory' && reportType !== 'occupancy') {
    tables.push(regionalTable);
  }

  return {
    title: 'NCR Condominium Population Monitoring System',
    reportName,
    filenameStem: `${slugify(reportName)}-${selectedYear}-${slugify(regionName)}`,
    generatedAt,
    metadata: [
      ['Generated', generatedAt],
      ['Data Year', selectedYear === 'All' ? 'All Years' : selectedYear],
      ['Method', 'Estimated population uses 3.5 people per occupied unit; unreported occupancy excluded.'],
      ['Coverage', selectedYear === 'All' ? 'Annual records combined; towers may repeat across years.' : 'Selected Data Year'],
      ['Region', regionName],
      ['Access', role === 'admin' ? 'Full admin report' : 'Customer summary report']
    ],
    summary: [
      ['Estimated Population', totalPopulation?.toLocaleString() ?? 'Not reported'],
      ['Tower Records', totalTowers.toLocaleString()],
      ['Occupancy Rate', averageOccupancy === null ? 'Not reported' : `${averageOccupancy.toFixed(1)}%`],
      ['Top Region', topRegion]
    ],
    tables
  };
}

function downloadPdf(report: ExportReport) {
  const blob = createPdfBlob(report);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${report.filenameStem}.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function buildCsvRows(report: ExportReport) {
  const rows: ExportCell[][] = [
    [report.title],
    [`${report.reportName} Report`],
    [],
    ...report.metadata,
    [],
    ['Summary'],
    ...report.summary,
    []
  ];

  report.tables.forEach((table, index) => {
    if (index > 0) rows.push([]);
    rows.push([table.title]);
    rows.push(table.headers);
    rows.push(...table.rows);
  });

  return rows;
}

function downloadCsv(rows: ExportCell[][], filename: string) {
  const csv = rows
    .map((row) => row.map((value) => escapeCsvValue(String(value ?? ''))).join(','))
    .join('\n');
  downloadBlob(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' }), filename);
}

function downloadExcel(report: ExportReport) {
  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <style>
    body { font-family: Arial, sans-serif; color: #0F172A; }
    h1 { font-size: 20px; margin: 0 0 4px; }
    h2 { font-size: 16px; margin: 0 0 16px; color: #2563EB; }
    table { border-collapse: collapse; margin: 0 0 18px; width: 100%; }
    th { background: #2563EB; color: #FFFFFF; font-weight: 700; }
    th, td { border: 1px solid #CBD5E1; padding: 8px; mso-number-format: "\\@"; }
    .meta td:first-child, .summary td:first-child { background: #F8FAFC; font-weight: 700; width: 220px; }
    .section { background: #E2E8F0; font-weight: 700; }
  </style>
</head>
<body>
  <h1>${escapeHtml(report.title)}</h1>
  <h2>${escapeHtml(report.reportName)} Report</h2>
  ${renderHtmlTable('Report Details', ['Field', 'Value'], report.metadata, 'meta')}
  ${renderHtmlTable('Summary', ['Metric', 'Value'], report.summary, 'summary')}
  ${report.tables.map((table) => renderHtmlTable(table.title, table.headers, table.rows)).join('')}
</body>
</html>`;

  downloadBlob(
    new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8;' }),
    `${report.filenameStem}.xls`
  );
}

function escapeCsvValue(value: string) {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }

  return value;
}

function getPopulationPerTower(population: number, towers: number) {
  return towers > 0 ? Math.round(population / towers) : 0;
}

function createPdfBlob(report: ExportReport) {
  const pageWidth = 792;
  const pageHeight = 612;
  const margin = 42;
  const contentWidth = pageWidth - margin * 2;
  const pages: string[][] = [];
  let commands: string[] = [];
  let y = pageHeight - margin;

  const addPage = () => {
    if (commands.length > 0) {
      pages.push(commands);
    }
    commands = [];
    y = pageHeight - margin;
    drawText(report.title, margin, y, 9, false, '#64748B');
    drawText(`${report.reportName} Report`, margin, y - 22, 18, true, '#0F172A');
    drawText(`Generated ${report.generatedAt}`, pageWidth - margin - 190, y, 9, false, '#64748B');
    y -= 54;
  };

  const ensureSpace = (height: number) => {
    if (y - height < margin) {
      addPage();
    }
  };

  const drawText = (text: string, x: number, baseline: number, size = 10, bold = false, color = '#0F172A') => {
    commands.push(`${hexToRgb(color).join(' ')} rg`);
    commands.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${x} ${baseline} Td (${escapePdfText(text)}) Tj ET`);
  };

  const drawRect = (x: number, top: number, width: number, height: number, color: string) => {
    commands.push(`${hexToRgb(color).join(' ')} rg`);
    commands.push(`${x} ${top - height} ${width} ${height} re f`);
  };

  const drawTable = (table: ExportTable) => {
    const widths = getPdfColumnWidths(table.headers, contentWidth);
    const rowHeight = 22;
    ensureSpace(44 + rowHeight * Math.min(table.rows.length + 1, 4));
    drawText(table.title, margin, y, 12, true);
    y -= 18;
    drawRect(margin, y + 6, contentWidth, rowHeight, '#2563EB');
    drawPdfRow(table.headers, widths, y, true);
    y -= rowHeight;

    table.rows.forEach((row, rowIndex) => {
      ensureSpace(rowHeight + 12);
      if (rowIndex % 2 === 0) {
        drawRect(margin, y + 6, contentWidth, rowHeight, '#F8FAFC');
      }
      drawPdfRow(row, widths, y);
      y -= rowHeight;
    });
    y -= 12;
  };

  const drawPdfRow = (row: ExportCell[], widths: number[], baseline: number, isHeader = false) => {
    let x = margin;
    row.forEach((cell, index) => {
      const value = formatExportCell(cell);
      const width = widths[index] ?? 110;
      drawText(truncateText(value, Math.max(8, Math.floor(width / 5.4))), x + 8, baseline - 8, 9, isHeader, isHeader ? '#FFFFFF' : '#0F172A');
      x += width;
    });
  };

  addPage();

  drawTable({
    title: 'Report Details',
    headers: ['Field', 'Value'],
    rows: report.metadata
  });

  drawTable({
    title: 'Summary',
    headers: ['Metric', 'Value'],
    rows: report.summary
  });

  report.tables.forEach(drawTable);

  if (commands.length > 0) {
    pages.push(commands);
  }

  const objects: string[] = [];
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';
  objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>';

  const pageObjectNumbers: number[] = [];
  pages.forEach((pageCommands, pageIndex) => {
    const contentObjectNumber = 5 + pageIndex * 2;
    const pageObjectNumber = 6 + pageIndex * 2;
    pageObjectNumbers.push(pageObjectNumber);

    const footer = [
      '0.39 0.45 0.55 rg',
      `BT /F1 8 Tf ${margin} 24 Td (Page ${pageIndex + 1} of ${pages.length}) Tj ET`
    ];
    const content = [...pageCommands, ...footer].join('\n');

    objects[contentObjectNumber] = `<< /Length ${content.length} >>\nstream\n${content}\nendstream`;
    objects[pageObjectNumber] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjectNumber} 0 R >>`;
  });

  objects[2] = `<< /Type /Pages /Kids [${pageObjectNumbers.map((number) => `${number} 0 R`).join(' ')}] /Count ${pages.length} >>`;

  let pdf = '%PDF-1.4\n';
  const offsets = [0];

  objects.forEach((object, index) => {
    if (!object) return;
    offsets[index] = pdf.length;
    pdf += `${index} 0 obj\n${object}\nendobj\n`;
  });

  const xrefOffset = pdf.length;
  const maxObjectNumber = objects.length - 1;
  pdf += `xref\n0 ${maxObjectNumber + 1}\n`;
  pdf += '0000000000 65535 f \n';

  for (let index = 1; index <= maxObjectNumber; index += 1) {
    const offset = offsets[index] ?? 0;
    pdf += `${offset.toString().padStart(10, '0')} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${maxObjectNumber + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

function escapePdfText(text: string) {
  return text
    .normalize('NFKD')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function getPdfColumnWidths(headers: string[], contentWidth: number) {
  if (headers.length === 6 && headers[0] === 'Tower') return [contentWidth * 0.32, contentWidth * 0.18, contentWidth * 0.12, contentWidth * 0.1, contentWidth * 0.14, contentWidth * 0.14];
  if (headers.length === 2) return [180, contentWidth - 180];
  if (headers.length === 5 && headers[0] === 'Tower') return [270, 130, 90, 120, 100];
  if (headers.length === 5) return [180, 140, 90, 120, 170];

  return headers.map(() => contentWidth / headers.length);
}

function renderHtmlTable(title: string, headers: string[], rows: ExportCell[][], className = '') {
  return `<table class="${className}">
    <tr><td class="section" colspan="${headers.length}">${escapeHtml(title)}</td></tr>
    <tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join('')}</tr>
    ${rows.map((row) => `<tr>${row.map((cell) => `<td>${escapeHtml(formatExportCell(cell))}</td>`).join('')}</tr>`).join('')}
  </table>`;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function formatExportCell(value: ExportCell) {
  return typeof value === 'number' ? value.toLocaleString() : value;
}

function truncateText(value: string, maxLength: number) {
  return value.length > maxLength ? `${value.slice(0, Math.max(0, maxLength - 3))}...` : value;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hexToRgb(hex: string) {
  const normalized = hex.replace('#', '');
  const red = parseInt(normalized.slice(0, 2), 16) / 255;
  const green = parseInt(normalized.slice(2, 4), 16) / 255;
  const blue = parseInt(normalized.slice(4, 6), 16) / 255;

  return [red.toFixed(2), green.toFixed(2), blue.toFixed(2)];
}

function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function displayRegion(region: string) {
  return region.replace('ParaÃƒÂ±aque', 'Paranaque').replace('ParaÃ±aque', 'Paranaque');
}
