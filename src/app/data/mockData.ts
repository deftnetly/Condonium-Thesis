export const YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026];

export const REGIONS = [
  'Manila',
  'Quezon City',
  'Makati',
  'Taguig',
  'Pasay',
  'Pasig',
  'Mandaluyong',
  'Parañaque'
] as const;

export type Region = typeof REGIONS[number];

interface RegionData {
  region: Region;
  population: number;
  occupancyRate: number;
  towers: number;
}

interface YearData {
  year: number;
  totalPopulation: number;
  totalTowers: number;
  averageOccupancy: number;
  growthRate: number;
  regions: RegionData[];
}

// Mock historical data for NCR condominium population monitoring
export const mockData: YearData[] = [
  {
    year: 2020,
    totalPopulation: 245800,
    totalTowers: 156,
    averageOccupancy: 72.5,
    growthRate: 0,
    regions: [
      { region: 'Manila', population: 42500, occupancyRate: 68.2, towers: 28 },
      { region: 'Quezon City', population: 38200, occupancyRate: 71.5, towers: 24 },
      { region: 'Makati', population: 52100, occupancyRate: 78.3, towers: 32 },
      { region: 'Taguig', population: 48600, occupancyRate: 75.8, towers: 29 },
      { region: 'Pasay', population: 18400, occupancyRate: 65.4, towers: 12 },
      { region: 'Pasig', population: 24300, occupancyRate: 69.7, towers: 15 },
      { region: 'Mandaluyong', population: 14200, occupancyRate: 72.1, towers: 10 },
      { region: 'Parañaque', population: 7500, occupancyRate: 70.5, towers: 6 }
    ]
  },
  {
    year: 2021,
    totalPopulation: 258300,
    totalTowers: 164,
    averageOccupancy: 73.8,
    growthRate: 5.1,
    regions: [
      { region: 'Manila', population: 44100, occupancyRate: 69.5, towers: 29 },
      { region: 'Quezon City', population: 40500, occupancyRate: 72.8, towers: 26 },
      { region: 'Makati', population: 54800, occupancyRate: 79.1, towers: 34 },
      { region: 'Taguig', population: 51200, occupancyRate: 76.5, towers: 31 },
      { region: 'Pasay', population: 19100, occupancyRate: 66.2, towers: 12 },
      { region: 'Pasig', population: 25800, occupancyRate: 70.4, towers: 16 },
      { region: 'Mandaluyong', population: 15300, occupancyRate: 73.2, towers: 10 },
      { region: 'Parañaque', population: 7500, occupancyRate: 71.8, towers: 6 }
    ]
  },
  {
    year: 2022,
    totalPopulation: 276400,
    totalTowers: 175,
    averageOccupancy: 75.2,
    growthRate: 7.0,
    regions: [
      { region: 'Manila', population: 46800, occupancyRate: 71.2, towers: 31 },
      { region: 'Quezon City', population: 43200, occupancyRate: 74.1, towers: 28 },
      { region: 'Makati', population: 58500, occupancyRate: 80.4, towers: 36 },
      { region: 'Taguig', population: 54800, occupancyRate: 77.9, towers: 33 },
      { region: 'Pasay', population: 20600, occupancyRate: 68.5, towers: 13 },
      { region: 'Pasig', population: 27500, occupancyRate: 72.1, towers: 17 },
      { region: 'Mandaluyong', population: 16400, occupancyRate: 74.8, towers: 11 },
      { region: 'Parañaque', population: 8600, occupancyRate: 73.2, towers: 6 }
    ]
  },
  {
    year: 2023,
    totalPopulation: 298700,
    totalTowers: 188,
    averageOccupancy: 76.8,
    growthRate: 8.1,
    regions: [
      { region: 'Manila', population: 49500, occupancyRate: 72.8, towers: 33 },
      { region: 'Quezon City', population: 46800, occupancyRate: 75.6, towers: 30 },
      { region: 'Makati', population: 63200, occupancyRate: 81.7, towers: 39 },
      { region: 'Taguig', population: 59400, occupancyRate: 79.2, towers: 36 },
      { region: 'Pasay', population: 22100, occupancyRate: 70.3, towers: 14 },
      { region: 'Pasig', population: 29800, occupancyRate: 73.9, towers: 18 },
      { region: 'Mandaluyong', population: 18200, occupancyRate: 76.5, towers: 12 },
      { region: 'Parañaque', population: 9700, occupancyRate: 74.8, towers: 6 }
    ]
  },
  {
    year: 2024,
    totalPopulation: 324500,
    totalTowers: 203,
    averageOccupancy: 78.4,
    growthRate: 8.6,
    regions: [
      { region: 'Manila', population: 52800, occupancyRate: 74.5, towers: 35 },
      { region: 'Quezon City', population: 50600, occupancyRate: 77.2, towers: 32 },
      { region: 'Makati', population: 68900, occupancyRate: 83.1, towers: 42 },
      { region: 'Taguig', population: 64800, occupancyRate: 80.8, towers: 39 },
      { region: 'Pasay', population: 23900, occupancyRate: 72.6, towers: 15 },
      { region: 'Pasig', population: 32400, occupancyRate: 75.8, towers: 20 },
      { region: 'Mandaluyong', population: 20100, occupancyRate: 78.3, towers: 13 },
      { region: 'Parañaque', population: 11000, occupancyRate: 76.5, towers: 7 }
    ]
  },
  {
    year: 2025,
    totalPopulation: 352800,
    totalTowers: 219,
    averageOccupancy: 79.9,
    growthRate: 8.7,
    regions: [
      { region: 'Manila', population: 56400, occupancyRate: 76.2, towers: 37 },
      { region: 'Quezon City', population: 54800, occupancyRate: 78.8, towers: 35 },
      { region: 'Makati', population: 74800, occupancyRate: 84.5, towers: 45 },
      { region: 'Taguig', population: 70600, occupancyRate: 82.3, towers: 42 },
      { region: 'Pasay', population: 25800, occupancyRate: 74.5, towers: 16 },
      { region: 'Pasig', population: 35200, occupancyRate: 77.6, towers: 22 },
      { region: 'Mandaluyong', population: 22100, occupancyRate: 80.1, towers: 14 },
      { region: 'Parañaque', population: 13100, occupancyRate: 78.3, towers: 8 }
    ]
  },
  {
    year: 2026,
    totalPopulation: 383200,
    totalTowers: 236,
    averageOccupancy: 81.3,
    growthRate: 8.6,
    regions: [
      { region: 'Manila', population: 60200, occupancyRate: 77.8, towers: 40 },
      { region: 'Quezon City', population: 59400, occupancyRate: 80.4, towers: 38 },
      { region: 'Makati', population: 81200, occupancyRate: 85.9, towers: 48 },
      { region: 'Taguig', population: 76800, occupancyRate: 83.7, towers: 45 },
      { region: 'Pasay', population: 27900, occupancyRate: 76.2, towers: 17 },
      { region: 'Pasig', population: 38300, occupancyRate: 79.3, towers: 24 },
      { region: 'Mandaluyong', population: 24100, occupancyRate: 81.8, towers: 15 },
      { region: 'Parañaque', population: 15300, occupancyRate: 80.1, towers: 9 }
    ]
  }
];

export function getDataByYear(year: number): YearData | undefined {
  return mockData.find(d => d.year === year);
}

export function getHistoricalData(endYear: number): YearData[] {
  return mockData.filter(d => d.year >= 2020 && d.year <= endYear);
}

export interface Tower {
  id: string;
  name: string;
  region: Region;
  address: string;
  floors: number;
  units: number;
  occupiedUnits: number | null;
  dataYear: number;
}

export interface User {
  id: string;
  email: string | null;
  name: string;
  role: 'admin' | 'customer';
  createdAt: string;
}
