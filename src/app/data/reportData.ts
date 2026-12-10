import type { Region } from './mockData';
import { PEOPLE_PER_OCCUPIED_UNIT } from './populationEstimate.ts';

export const REPORT_TYPES = {
  summary: 'Population Summary',
  regional: 'Regional Comparison',
  occupancy: 'Tower Occupancy',
  growth: 'Growth Trend',
  inventory: 'Condo Inventory',
};

export type ReportType = keyof typeof REPORT_TYPES;
export type ExportFormat = 'pdf' | 'excel' | 'csv';
export type ReportValue = string | number | { value: number; format: 'year' | 'percent' };

export type ReportTable = {
  title: string;
  headers: string[];
  rows: ReportValue[][];
};

export type ExportReport = {
  title: string;
  reportName: string;
  filenameStem: string;
  metadata: ReportValue[][];
  summary: ReportValue[][];
  tables: ReportTable[];
};

type InventoryRow = {
  name: string;
  region: string;
  dataYear: number;
  units: number;
  occupiedUnits: number | null;
  occupancy: number | null;
};

const notReported = 'Not reported';
const numberFormat = new Intl.NumberFormat('en-PH');

function reportYear(value: number): ReportValue {
  return { value, format: 'year' };
}

function reportPercent(value: number | null): ReportValue {
  return value === null ? notReported : { value: value / 100, format: 'percent' };
}

export function formatReportValue(value: ReportValue, groupNumbers = true): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return groupNumbers ? numberFormat.format(value) : String(value);
  return value.format === 'year' ? String(value.value) : `${(value.value * 100).toFixed(1)}%`;
}

export function getPopulationPerTower(population: number, towers: number) {
  return towers > 0 ? Math.round(population / towers) : 0;
}

export function reportTimestamp() {
  return new Date().toLocaleString('en-PH', { timeZone: 'Asia/Manila' });
}

export function buildExportReport({
  regionName, selectedYear, role, reportType, generatedAt, totalPopulation, totalTowers,
  reportedTowers, missingTowers, averageOccupancy, topRegion, displayedRegions, inventoryRows, growthData,
}: {
  regionName: string;
  selectedYear: number | 'All';
  role: 'admin' | 'customer';
  reportType: ReportType;
  generatedAt: string;
  totalPopulation: number | null;
  totalTowers: number;
  reportedTowers: number;
  missingTowers: number;
  averageOccupancy: number | null;
  topRegion: string;
  displayedRegions: Array<{ region: Region; population: number; towers: number; occupancyRate: number; unitsWithOccupancy: number }>;
  inventoryRows: InventoryRow[];
  growthData: Array<{ year: string; population: number | null }>;
}): ExportReport {
  const reportName = REPORT_TYPES[reportType];
  const tables: ReportTable[] = [];

  if (reportType === 'inventory' || reportType === 'occupancy') {
    tables.push({
      title: reportName,
      headers: ['Tower', 'Region', 'Data Year', 'Units', 'Occupied Units', 'Occupancy'],
      rows: inventoryRows.map(tower => [
        tower.name, tower.region, reportYear(tower.dataYear), tower.units,
        tower.occupiedUnits ?? notReported, reportPercent(tower.occupancy),
      ]),
    });
  } else {
    if (reportType === 'growth') {
      tables.push({
        title: reportName,
        headers: ['Year', 'Population'],
        rows: growthData.map(item => [reportYear(Number(item.year)), item.population ?? notReported]),
      });
    }
    tables.push({
      title: 'Regional Breakdown',
      headers: ['Region', 'Population', 'Towers', 'Occupancy', 'Population / Tower'],
      rows: displayedRegions.map(region => [
        region.region,
        region.unitsWithOccupancy ? region.population : notReported,
        region.towers,
        reportPercent(region.unitsWithOccupancy ? region.occupancyRate : null),
        region.unitsWithOccupancy ? getPopulationPerTower(region.population, region.towers) : notReported,
      ]),
    });
  }

  const slugify = (text: string) => text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  return {
    title: 'NCR Condominium Population Monitoring System',
    reportName,
    filenameStem: `${slugify(reportName)}-${selectedYear}-${slugify(regionName)}`,
    metadata: [
      ['Generated (Philippine time)', generatedAt],
      ['Data Year', selectedYear === 'All' ? 'All Years' : reportYear(selectedYear)],
      ['Region', regionName],
      ['Method', `Estimated population uses ${PEOPLE_PER_OCCUPIED_UNIT} people per occupied unit. Unreported occupancy is excluded.`],
      ['Coverage', selectedYear === 'All' ? 'Annual records are combined. Towers may repeat across years.' : 'Selected Data Year'],
      ['Access', role === 'admin' ? 'Full admin report' : 'User summary report'],
    ],
    summary: [
      ['Estimated Population', totalPopulation ?? notReported],
      ['Tower Records', totalTowers],
      ['Records Reporting Occupancy', reportedTowers],
      ['Records Missing Occupancy', missingTowers],
      ['Occupancy Rate', reportPercent(averageOccupancy)],
      ['Top Region', topRegion],
    ],
    tables,
  };
}

export function getReportTables(report: ExportReport): ReportTable[] {
  return [
    { title: 'Report Details', headers: ['Field', 'Value'], rows: report.metadata },
    { title: 'Summary', headers: ['Metric', 'Value'], rows: report.summary },
    ...report.tables,
  ];
}
