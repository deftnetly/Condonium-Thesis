import { useMemo, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Download, FileSpreadsheet, FileText, Printer, TrendingUp, Users, Building2, Percent } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { REGIONS, YEARS, getHistoricalData, type Region } from '../data/mockData';
import { getTowerStatsForRegion } from '../data/towerStats';
import { useTowers } from '../context/TowersContext';

type ReportsPageProps = {
  role: 'admin' | 'customer';
};

type ReportType = 'summary' | 'regional' | 'occupancy' | 'growth' | 'inventory';
type ExportFormat = 'pdf' | 'excel' | 'csv';

const REPORT_TYPES: Record<ReportType, string> = {
  summary: 'Population Summary',
  regional: 'Regional Comparison',
  occupancy: 'Tower Occupancy',
  growth: 'Growth Trend',
  inventory: 'Condo Inventory'
};

const CHART_COLORS = ['#2563EB', '#9ED5CB', '#A891E3', '#F3CC8D', '#E98AAD', '#9DD2B6', '#F1B37C', '#97D1E4'];

const reportHistory = [
  { id: 'RPT-2026-004', name: 'Population Summary', date: 'Apr 18, 2026', filters: '2026, All Regions', status: 'Ready' },
  { id: 'RPT-2026-003', name: 'Tower Occupancy', date: 'Apr 12, 2026', filters: '2026, Makati', status: 'Ready' },
  { id: 'RPT-2025-011', name: 'Regional Comparison', date: 'Dec 28, 2025', filters: '2025, All Regions', status: 'Archived' }
];

export function ReportsPage({ role }: ReportsPageProps) {
  const { towers, loading, error } = useTowers();
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedRegion, setSelectedRegion] = useState<Region | 'All'>('All');
  const [reportType, setReportType] = useState<ReportType>('summary');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('pdf');

  const historicalData = getHistoricalData(selectedYear);
  const towerStats = useMemo(() => getTowerStatsForRegion(selectedRegion, towers), [selectedRegion, towers]);
  const displayedRegions = towerStats.displayedStats;
  const totalPopulation = towerStats.population;
  const totalTowers = towerStats.towers;
  const averageOccupancy = towerStats.occupancyRate;
  const topRegion = [...displayedRegions].sort((a, b) => b.population - a.population)[0];

  const populationByRegion = displayedRegions.map((region) => ({
    name: displayRegion(region.region),
    population: region.population
  }));

  const growthData = historicalData.map((data) => ({
    year: data.year.toString(),
    population: data.totalPopulation
  }));

  const occupancyData = [
    { name: 'Occupied', value: Number(averageOccupancy.toFixed(1)) },
    { name: 'Vacant', value: Number((100 - averageOccupancy).toFixed(1)) }
  ];

  const inventoryRows = towers
    .filter((tower) => selectedRegion === 'All' || tower.region === selectedRegion)
    .map((tower) => ({
      name: tower.name,
      region: displayRegion(tower.region),
      units: tower.units,
      occupiedUnits: tower.occupiedUnits,
      occupancy: ((tower.occupiedUnits / tower.units) * 100).toFixed(1)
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

    if (format === 'pdf') {
      const lines = [
        'NCR Condominium Population Monitoring System',
        `${reportName} Report`,
        '',
        `Generated: ${new Date().toLocaleString()}`,
        `Year: ${selectedYear}`,
        `Region: ${regionName}`,
        `Access: ${role === 'admin' ? 'Full admin report' : 'Customer summary report'}`,
        '',
        'Summary',
        `Estimated Population: ${totalPopulation.toLocaleString()}`,
        `Tracked Towers: ${totalTowers.toLocaleString()}`,
        `Average Occupancy: ${averageOccupancy.toFixed(1)}%`,
        `Top Region: ${topRegion ? displayRegion(topRegion.region) : 'None'}`,
        ''
      ];

      if (reportType === 'inventory' || reportType === 'occupancy') {
        lines.push('Tower Preview');
        lines.push('Tower | Region | Units | Occupied | Occupancy');
        inventoryRows.forEach((tower) => {
          lines.push(`${tower.name} | ${tower.region} | ${tower.units.toLocaleString()} | ${tower.occupiedUnits.toLocaleString()} | ${tower.occupancy}%`);
        });
      } else if (reportType === 'growth') {
        lines.push('Growth Trend Preview');
        lines.push('Year | Population');
        growthData.forEach((item) => {
          lines.push(`${item.year} | ${item.population.toLocaleString()}`);
        });
        lines.push('');
        lines.push('Regional Preview');
        lines.push('Region | Population | Towers | Occupancy | Population / Tower');
        displayedRegions.forEach((region) => {
          lines.push(`${displayRegion(region.region)} | ${region.population.toLocaleString()} | ${region.towers} | ${region.occupancyRate.toFixed(1)}% | ${getPopulationPerTower(region.population, region.towers).toLocaleString()}`);
        });
      } else {
        lines.push('Regional Preview');
        lines.push('Region | Population | Towers | Occupancy | Population / Tower');
        displayedRegions.forEach((region) => {
          lines.push(`${displayRegion(region.region)} | ${region.population.toLocaleString()} | ${region.towers} | ${region.occupancyRate.toFixed(1)}% | ${getPopulationPerTower(region.population, region.towers).toLocaleString()}`);
        });
      }

      downloadPdf(lines, `${slugify(reportName)}-${selectedYear}-${slugify(regionName)}.pdf`);
      return;
    }

    if (format === 'excel' || format === 'csv') {
      const rows = buildSpreadsheetRows({
        reportName,
        regionName,
        selectedYear,
        role,
        reportType,
        totalPopulation,
        totalTowers,
        averageOccupancy,
        topRegion: topRegion ? displayRegion(topRegion.region) : 'None',
        displayedRegions,
        inventoryRows,
        growthData
      });
      downloadCsv(rows, `${slugify(reportName)}-${selectedYear}-${slugify(regionName)}.${format === 'excel' ? 'xls' : 'csv'}`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#0F172A]">Reports</h2>
          <p className="text-sm text-[#64748B] mt-1">
            {role === 'admin'
              ? 'Generate complete NCR condominium reports from current tower data'
              : 'View and export public NCR condominium summaries from current tower data'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" className="gap-2" onClick={() => handleExport('pdf')}>
            <FileText className="h-4 w-4" />
            PDF
          </Button>
          <Button size="sm" variant="outline" className="gap-2" onClick={() => handleExport('excel')}>
            <FileSpreadsheet className="h-4 w-4" />
            Excel
          </Button>
          <Button size="sm" variant="outline" className="gap-2" onClick={() => window.print()}>
            <Printer className="h-4 w-4" />
            Print
          </Button>
        </div>
      </div>

      <Card className="border-[#E2E8F0]">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <FilterSelect label="Year" value={selectedYear.toString()} onValueChange={(value) => setSelectedYear(Number(value))}>
              {YEARS.map((year) => (
                <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
              ))}
            </FilterSelect>

            <FilterSelect label="Region" value={selectedRegion} onValueChange={(value) => setSelectedRegion(value as Region | 'All')}>
              <SelectItem value="All">All Regions</SelectItem>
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

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <ReportStat title="Estimated Population" value={totalPopulation.toLocaleString()} icon={Users} />
        <ReportStat title="Tracked Towers" value={totalTowers} icon={Building2} />
        <ReportStat title="Average Occupancy" value={`${averageOccupancy.toFixed(1)}%`} icon={Percent} />
        <ReportStat title="Top Region" value={topRegion ? displayRegion(topRegion.region) : 'None'} icon={TrendingUp} />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader className="px-4 py-3">
            <CardTitle className="text-base">Population by Region ({selectedYear})</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 pt-0">
            <ResponsiveContainer width="100%" height={230}>
              <BarChart data={populationByRegion}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-35} textAnchor="end" height={75} />
                <YAxis />
                <Tooltip formatter={(value: number) => value.toLocaleString()} />
                <Bar dataKey="population" radius={[4, 4, 0, 0]}>
                  {populationByRegion.map((entry, index) => (
                    <Cell key={entry.name} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-4 py-3">
            <CardTitle className="text-base">{reportType === 'growth' ? 'Population Growth Trend' : 'Occupancy Breakdown'}</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 pt-0">
            <ResponsiveContainer width="100%" height={230}>
              {reportType === 'growth' ? (
                <LineChart data={growthData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip formatter={(value: number) => value.toLocaleString()} />
                  <Line type="monotone" dataKey="population" stroke="#2563EB" strokeWidth={3} dot={{ r: 3 }} />
                </LineChart>
              ) : (
                <PieChart>
                  <Pie data={occupancyData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={85} label>
                    <Cell fill="#22C55E" />
                    <Cell fill="#E2E8F0" />
                  </Pie>
                  <Tooltip formatter={(value: number) => `${value.toFixed(1)}%`} />
                </PieChart>
              )}
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <CardTitle className="text-base">Report Preview</CardTitle>
            <Button size="sm" className="gap-2" onClick={() => handleExport()}>
              <Download className="h-4 w-4" />
              Generate
            </Button>
          </div>
        </CardHeader>
        <CardContent className="px-4 pb-4 pt-0">
          {reportType === 'inventory' || reportType === 'occupancy' ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tower</TableHead>
                  <TableHead>Region</TableHead>
                  <TableHead className="text-right">Units</TableHead>
                  <TableHead className="text-right">Occupied</TableHead>
                  <TableHead className="text-right">Occupancy</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inventoryRows.map((tower) => (
                  <TableRow key={tower.name}>
                    <TableCell className="font-medium">{tower.name}</TableCell>
                    <TableCell>{tower.region}</TableCell>
                    <TableCell className="text-right">{tower.units.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{tower.occupiedUnits.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{tower.occupancy}%</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Region</TableHead>
                  <TableHead className="text-right">Population</TableHead>
                  <TableHead className="text-right">Towers</TableHead>
                  <TableHead className="text-right">Occupancy</TableHead>
                  <TableHead className="text-right">Population / Tower</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {displayedRegions.map((region) => (
                  <TableRow key={region.region}>
                    <TableCell className="font-medium">{displayRegion(region.region)}</TableCell>
                    <TableCell className="text-right">{region.population.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{region.towers}</TableCell>
                    <TableCell className="text-right">{region.occupancyRate.toFixed(1)}%</TableCell>
                    <TableCell className="text-right">{getPopulationPerTower(region.population, region.towers).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {role === 'admin' && (
        <Card>
          <CardHeader className="px-4 py-3">
            <CardTitle className="text-base">Generated Report History</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 pt-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Report ID</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Filters</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reportHistory.map((report) => (
                  <TableRow key={report.id}>
                    <TableCell className="font-medium">{report.id}</TableCell>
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
        <SelectTrigger className="border-[#E2E8F0]">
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
      <CardContent className="p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#64748B]">{title}</p>
            <p className="mt-1 text-xl font-bold text-[#0F172A]">{value}</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50">
            <Icon className="h-4 w-4 text-[#2563EB]" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function downloadPdf(lines: string[], filename: string) {
  const blob = createPdfBlob(lines);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function buildSpreadsheetRows({
  reportName,
  regionName,
  selectedYear,
  role,
  reportType,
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
  selectedYear: number;
  role: 'admin' | 'customer';
  reportType: ReportType;
  totalPopulation: number;
  totalTowers: number;
  averageOccupancy: number;
  topRegion: string;
  displayedRegions: Array<{ region: Region; population: number; towers: number; occupancyRate: number }>;
  inventoryRows: Array<{ name: string; region: string; units: number; occupiedUnits: number; occupancy: string }>;
  growthData: Array<{ year: string; population: number }>;
}) {
  const rows: Array<Array<string | number>> = [
    ['NCR Condominium Population Monitoring System'],
    [`${reportName} Report`],
    [],
    ['Generated', new Date().toLocaleString()],
    ['Year', selectedYear],
    ['Region', regionName],
    ['Access', role === 'admin' ? 'Full admin report' : 'Customer summary report'],
    [],
    ['Summary'],
    ['Estimated Population', totalPopulation],
    ['Tracked Towers', totalTowers],
    ['Average Occupancy', `${averageOccupancy.toFixed(1)}%`],
    ['Top Region', topRegion],
    []
  ];

  if (reportType === 'inventory' || reportType === 'occupancy') {
    rows.push(['Tower Preview']);
    rows.push(['Tower', 'Region', 'Units', 'Occupied Units', 'Occupancy']);
    inventoryRows.forEach((tower) => {
      rows.push([tower.name, tower.region, tower.units, tower.occupiedUnits, `${tower.occupancy}%`]);
    });
    return rows;
  }

  if (reportType === 'growth') {
    rows.push(['Growth Trend Preview']);
    rows.push(['Year', 'Population']);
    growthData.forEach((item) => {
      rows.push([item.year, item.population]);
    });
    rows.push([]);
  }

  rows.push(['Regional Preview']);
  rows.push(['Region', 'Population', 'Towers', 'Occupancy', 'Population / Tower']);
  displayedRegions.forEach((region) => {
    rows.push([
      displayRegion(region.region),
      region.population,
      region.towers,
      `${region.occupancyRate.toFixed(1)}%`,
      getPopulationPerTower(region.population, region.towers)
    ]);
  });

  return rows;
}

function downloadCsv(rows: Array<Array<string | number>>, filename: string) {
  const csv = rows
    .map((row) => row.map((value) => escapeCsvValue(String(value ?? ''))).join(','))
    .join('\n');
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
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

function createPdfBlob(lines: string[]) {
  const pageWidth = 612;
  const pageHeight = 792;
  const marginX = 50;
  const startY = 750;
  const lineHeight = 14;
  const maxChars = 88;
  const wrappedLines = lines.flatMap((line) => wrapText(line, maxChars));
  const linesPerPage = Math.floor((startY - 50) / lineHeight);
  const pages: string[][] = [];

  for (let index = 0; index < wrappedLines.length; index += linesPerPage) {
    pages.push(wrappedLines.slice(index, index + linesPerPage));
  }

  if (pages.length === 0) {
    pages.push(['No report data available.']);
  }

  const objects: string[] = [];
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';

  const pageObjectNumbers: number[] = [];
  pages.forEach((pageLines, pageIndex) => {
    const contentObjectNumber = 4 + pageIndex * 2;
    const pageObjectNumber = 5 + pageIndex * 2;
    pageObjectNumbers.push(pageObjectNumber);

    const content = [
      'BT',
      '/F1 10 Tf',
      `${marginX} ${startY} Td`,
      ...pageLines.map((line, index) => `${index === 0 ? '' : `0 -${lineHeight} Td `}(${escapePdfText(line)}) Tj`),
      'ET'
    ].join('\n');

    objects[contentObjectNumber] = `<< /Length ${content.length} >>\nstream\n${content}\nendstream`;
    objects[pageObjectNumber] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentObjectNumber} 0 R >>`;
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

function wrapText(text: string, maxChars: number) {
  const cleanText = text || ' ';
  if (cleanText.length <= maxChars) return [cleanText];

  const words = cleanText.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  words.forEach((word) => {
    const nextLine = currentLine ? `${currentLine} ${word}` : word;
    if (nextLine.length > maxChars) {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = nextLine;
    }
  });

  if (currentLine) lines.push(currentLine);
  return lines;
}

function escapePdfText(text: string) {
  return text
    .normalize('NFKD')
    .replace(/[^\x20-\x7E]/g, '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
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
