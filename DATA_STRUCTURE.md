# 📊 Data Structure & Year-Based Simulation

## Overview
This document explains how the year-based data switching works in the NCR Condominium Population Monitoring System, simulating year-based dashboard states.

---

## 🎯 Simulation Concept

### Dashboard Requirement:
> "Create a reusable component named 'Dashboard Data' with variants for each year: 2020, 2021, 2022, 2023, 2024, 2025, 2026. Each variant keeps the same layout but shows different data values."

### Implementation:
We use **React state management** and **mock data** to achieve the interactive year-switching effect:
- Single component (`StatisticsDashboard.tsx`) with consistent layout
- Year selector triggers data re-calculation
- All KPIs, charts, and analytics update instantly
- Smooth transitions between years (React re-rendering)

---

## 📁 Mock Data Structure

**Location:** `src/app/data/mockData.ts`

### Years Array
```typescript
export const YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026];
```

### Regions Array
```typescript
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
```

### Data Structure Per Year
Each year contains:
```typescript
interface YearData {
  year: number;                    // e.g., 2026
  totalPopulation: number;         // e.g., 383,200
  totalTowers: number;             // e.g., 236
  averageOccupancy: number;        // e.g., 81.3
  growthRate: number;              // e.g., 8.6
  regions: RegionData[];           // Array of 8 regions
}
```

### Region Data Structure
Each region within a year:
```typescript
interface RegionData {
  region: Region;                  // e.g., "Makati"
  population: number;              // e.g., 81,200
  occupancyRate: number;          // e.g., 85.9
  towers: number;                  // e.g., 48
}
```

---

## 📈 Data Examples

### Year 2020 (Baseline)
```typescript
{
  year: 2020,
  totalPopulation: 245800,
  totalTowers: 156,
  averageOccupancy: 72.5,
  growthRate: 0,
  regions: [
    { region: 'Manila', population: 42500, occupancyRate: 68.2, towers: 28 },
    { region: 'Makati', population: 52100, occupancyRate: 78.3, towers: 32 },
    // ... 6 more regions
  ]
}
```

### Year 2026 (Latest)
```typescript
{
  year: 2026,
  totalPopulation: 383200,    // +56% from 2020
  totalTowers: 236,            // +51% from 2020
  averageOccupancy: 81.3,      // +8.8pp from 2020
  growthRate: 8.6,             // Year-over-year growth
  regions: [
    { region: 'Manila', population: 60200, occupancyRate: 77.8, towers: 40 },
    { region: 'Makati', population: 81200, occupancyRate: 85.9, towers: 48 },
    // ... 6 more regions
  ]
}
```

---

## 🔄 How Year Switching Works

### 1. Initial State
```typescript
const [selectedYear, setSelectedYear] = useState<number>(2026);
```

### 2. Data Retrieval
```typescript
const currentYearData = getDataByYear(selectedYear);
const historicalData = getHistoricalData(selectedYear);
```

### 3. Helper Functions

**Get Specific Year:**
```typescript
export function getDataByYear(year: number): YearData | undefined {
  return mockData.find(d => d.year === year);
}
```

**Get Historical Range:**
```typescript
export function getHistoricalData(endYear: number): YearData[] {
  return mockData.filter(d => d.year >= 2020 && d.year <= endYear);
}
```

### 4. Dynamic Updates
When year changes:
1. User selects new year from dropdown
2. `setSelectedYear(newYear)` updates state
3. React re-renders component
4. All calculations use new `currentYearData`
5. Charts, KPIs, and rankings update automatically

---

## 📊 Data Trends (2020-2026)

### Overall Growth
| Year | Population | Towers | Occupancy | Growth Rate |
|------|-----------|--------|-----------|-------------|
| 2020 | 245,800   | 156    | 72.5%     | 0%          |
| 2021 | 258,300   | 164    | 73.8%     | +5.1%       |
| 2022 | 276,400   | 175    | 75.2%     | +7.0%       |
| 2023 | 298,700   | 188    | 76.8%     | +8.1%       |
| 2024 | 324,500   | 203    | 78.4%     | +8.6%       |
| 2025 | 352,800   | 219    | 79.9%     | +8.7%       |
| 2026 | 383,200   | 236    | 81.3%     | +8.6%       |

### Key Insights
- **Population Growth:** +56% over 6 years (2020-2026)
- **Tower Expansion:** +51% new towers built
- **Occupancy Improvement:** From 72.5% to 81.3% (+8.8 percentage points)
- **Peak Growth:** 2025 (8.7% year-over-year)

---

## 🗺️ Regional Breakdown (2026)

### Ranking by Population
1. **Makati** - 81,200 (85.9% occupancy, 48 towers)
2. **Taguig** - 76,800 (83.7% occupancy, 45 towers)
3. **Manila** - 60,200 (77.8% occupancy, 40 towers)
4. **Quezon City** - 59,400 (80.4% occupancy, 38 towers)
5. **Pasig** - 38,300 (79.3% occupancy, 24 towers)
6. **Pasay** - 27,900 (76.2% occupancy, 17 towers)
7. **Mandaluyong** - 24,100 (81.8% occupancy, 15 towers)
8. **Parañaque** - 15,300 (80.1% occupancy, 9 towers)

### Top 3 by Occupancy Rate (2026)
1. **Makati** - 85.9%
2. **Taguig** - 83.7%
3. **Mandaluyong** - 81.8%

### Density Analysis (2026)
Population per tower:
1. **Taguig** - 1,707 people/tower
2. **Manila** - 1,505 people/tower
3. **Makati** - 1,692 people/tower

---

## 🔢 Calculation Methods

### Population Estimation
```
Population = (Total Units × Occupancy Rate) × Average Persons per Unit
```
*Note: Mock data represents final calculated population values*

### Growth Rate
```
Growth Rate = ((Current Year Population - Previous Year Population) / Previous Year Population) × 100
```

### Average Occupancy
```
Average Occupancy = Sum of all region occupancy rates / Number of regions
```

### Population Density
```
Density = Region Population / Number of Towers in Region
```

---

## 🎨 Dynamic Components

### Components That Update on Year Change:

1. **KPI Cards (4)**
   - Estimated Total Population
   - Total Tracked Towers
   - Estimated Occupancy Rate
   - Growth Rate

2. **Line Chart**
   - Shows 2020 to selected year only
   - Example: Select 2023 → shows 2020, 2021, 2022, 2023

3. **Bar Chart**
   - Population by region for selected year
   - Bar heights change per year

4. **Pie Chart**
   - Occupied vs Vacant percentage
   - Slice sizes change per year

5. **Density Chart**
   - Population per tower ratio
   - Values change as both population and tower count change

6. **Region Ranking**
   - Order changes based on population
   - Different regions may rank higher in different years

7. **Regional Statistics Cards**
   - Individual region values update
   - Progress bars adjust to new occupancy rates

---

## 🎯 Region Filter Interaction

When a specific region is selected:
```typescript
const displayedRegions = selectedRegion === 'All'
  ? currentYearData.regions
  : currentYearData.regions.filter(r => r.region === selectedRegion);
```

**Effects:**
- KPIs recalculate for filtered region(s) only
- Charts show filtered data
- Regional statistics cards show only selected region

---

## 🔄 State Management Flow

```
User Action: Select Year 2024
    ↓
State Update: setSelectedYear(2024)
    ↓
Data Retrieval: getDataByYear(2024)
    ↓
React Re-render: Component updates with new data
    ↓
Visual Update: All KPIs, charts, and analytics display 2024 data
```

---

## 📝 Data Realism

### Historical Basis
Mock data reflects realistic trends:
- ✅ Consistent year-over-year growth
- ✅ Urban development patterns (Makati, Taguig lead)
- ✅ Occupancy improvement over time
- ✅ Tower construction rates match real estate trends
- ✅ Population density correlates with urbanization

### No Forecasting
- ⚠️ Data ends at 2026 (present year in simulation)
- ⚠️ No projections beyond 2026
- ⚠️ All values are historical/current only

---

## 🛠️ Extending the Data

To add a new year (e.g., 2027):

```typescript
// In mockData.ts
export const YEARS = [2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027];

export const mockData: YearData[] = [
  // ... existing years ...
  {
    year: 2027,
    totalPopulation: 415000,    // Calculate based on trend
    totalTowers: 254,            // Add new towers
    averageOccupancy: 82.1,      // Occupancy growth
    growthRate: 8.3,             // YoY change
    regions: [
      { region: 'Manila', population: 64500, occupancyRate: 79.2, towers: 43 },
      // ... update all 8 regions
    ]
  }
];
```

---

## 🎓 Educational Value

This data structure demonstrates:
1. **State Management** - React hooks for interactivity
2. **Data Modeling** - TypeScript interfaces for type safety
3. **Time-Series Data** - Historical trends over 7 years
4. **Geographic Analysis** - 8 distinct regions with unique patterns
5. **Dynamic Visualization** - Real-time chart updates
6. **Calculation Logic** - Derived metrics (growth rate, density)

Perfect for demonstrating web development and data visualization concepts in an academic thesis! 🎯
