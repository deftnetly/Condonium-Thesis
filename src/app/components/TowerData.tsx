import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Search, Building2, TrendingUp, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import { YEARS } from '../data/mockData';
import { useTowers } from '../context/TowersContext';
import { CityBadge } from './CityBadge';

type SortField = 'name' | 'region' | 'occupancy' | 'dataYear';
type SortDirection = 'asc' | 'desc';

export function TowerData() {
  const { towers, loading, error } = useTowers();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('All');
  const [selectedYear, setSelectedYear] = useState<string>('All');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');

  // Calculate estimated population (average 3.5 people per occupied unit)
  const towersWithPopulation = useMemo(() => towers.map(tower => ({
    ...tower,
    estimatedPopulation: tower.occupiedUnits === null ? null : Math.round(tower.occupiedUnits * 3.5),
    occupancyRate: tower.occupiedUnits === null ? null : ((tower.occupiedUnits / tower.units) * 100).toFixed(1)
  })), [towers]);

  // Filter and sort towers
  const filteredTowers = useMemo(() => {
    let result = [...towersWithPopulation];

    // Filter by search query
    if (searchQuery) {
      result = result.filter(tower =>
        tower.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by region
    if (selectedRegion !== 'All') {
      result = result.filter(tower => tower.region === selectedRegion);
    }

    // Filter by year
    if (selectedYear !== 'All') {
      result = result.filter(tower => tower.dataYear.toString() === selectedYear);
    }

    // Sort
    result.sort((a, b) => {
      let aValue: any;
      let bValue: any;

      switch (sortField) {
        case 'name':
          aValue = a.name.toLowerCase();
          bValue = b.name.toLowerCase();
          break;
        case 'region':
          aValue = a.region.toLowerCase();
          bValue = b.region.toLowerCase();
          break;
        case 'occupancy':
          aValue = a.occupancyRate === null ? -Infinity : parseFloat(a.occupancyRate);
          bValue = b.occupancyRate === null ? -Infinity : parseFloat(b.occupancyRate);
          break;
        case 'dataYear':
          aValue = a.dataYear;
          bValue = b.dataYear;
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [towersWithPopulation, searchQuery, selectedRegion, selectedYear, sortField, sortDirection]);

  // Calculate summary statistics
  const totalTowers = filteredTowers.length;
  const towersWithKnownOccupancy = filteredTowers.filter((tower) => tower.occupancyRate !== null);
  const averageOccupancy = towersWithKnownOccupancy.length > 0
    ? (towersWithKnownOccupancy.reduce((sum, tower) => sum + parseFloat(tower.occupancyRate ?? '0'), 0) / towersWithKnownOccupancy.length).toFixed(1)
    : 'Not reported';

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown className="w-4 h-4 ml-1 text-gray-400" />;
    return sortDirection === 'asc'
      ? <ArrowUp className="w-4 h-4 ml-1 text-[#2563EB]" />
      : <ArrowDown className="w-4 h-4 ml-1 text-[#2563EB]" />;
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-[#64748B]">Loading tower data...</p>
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
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold text-[#0F172A]">Tower Data</h2>
        <p className="text-[#64748B] mt-2">Browse condominium tower information across NCR regions</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-[#E2E8F0] shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Total Towers</p>
                <p className="text-3xl font-bold text-[#0F172A]">{totalTowers}</p>
              </div>
              <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center">
                <Building2 className="w-7 h-7 text-[#2563EB]" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#E2E8F0] shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#64748B] mb-1">Average Occupancy</p>
                <p className="text-3xl font-bold text-[#0F172A]">{averageOccupancy === 'Not reported' ? averageOccupancy : `${averageOccupancy}%`}</p>
              </div>
              <div className="w-14 h-14 bg-green-50 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-7 h-7 text-[#22C55E]" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="border-[#E2E8F0] shadow-sm">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#64748B]" />
              <Input
                placeholder="Search tower name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 border-[#E2E8F0] focus:ring-[#2563EB]"
              />
            </div>

            {/* Region Filter */}
            <div>
              <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                <SelectTrigger className="border-[#E2E8F0] focus:ring-[#2563EB]">
                  <SelectValue placeholder="Filter by Region" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Regions</SelectItem>
                  <SelectItem value="Makati">Makati City</SelectItem>
                  <SelectItem value="Taguig">Taguig City</SelectItem>
                  <SelectItem value="Quezon City">Quezon City</SelectItem>
                  <SelectItem value="Manila">Manila City</SelectItem>
                  <SelectItem value="Pasig">Pasig City</SelectItem>
                  <SelectItem value="Mandaluyong">Mandaluyong City</SelectItem>
                  <SelectItem value="Pasay">Pasay City</SelectItem>
                  <SelectItem value="Parañaque">Paranaque</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Year Filter */}
            <div>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger className="border-[#E2E8F0] focus:ring-[#2563EB]">
                  <SelectValue placeholder="Filter by Year" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Years</SelectItem>
                  {YEARS.map(year => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-[#E2E8F0] shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Tower Information</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredTowers.length === 0 ? (
            <div className="text-center py-16">
              <Building2 className="w-16 h-16 text-[#CBD5E1] mx-auto mb-4" />
              <p className="text-lg font-medium text-[#64748B]">No tower data available</p>
              <p className="text-sm text-[#94A3B8] mt-2">Try adjusting your search or filter criteria</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-[#E2E8F0]">
                    <TableHead
                      className="cursor-pointer select-none hover:bg-[#F8FAFC] transition-colors"
                      onClick={() => handleSort('name')}
                    >
                      <div className="flex items-center">
                        Tower Name
                        <SortIcon field="name" />
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer select-none hover:bg-[#F8FAFC] transition-colors"
                      onClick={() => handleSort('region')}
                    >
                      <div className="flex items-center">
                        Region
                        <SortIcon field="region" />
                      </div>
                    </TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead className="text-center">Floors</TableHead>
                    <TableHead className="text-center">Total Units</TableHead>
                    <TableHead className="text-center">Est. Population</TableHead>
                    <TableHead
                      className="text-center cursor-pointer select-none hover:bg-[#F8FAFC] transition-colors"
                      onClick={() => handleSort('occupancy')}
                    >
                      <div className="flex items-center justify-center">
                        Occupancy
                        <SortIcon field="occupancy" />
                      </div>
                    </TableHead>
                    <TableHead
                      className="text-center cursor-pointer select-none hover:bg-[#F8FAFC] transition-colors"
                      onClick={() => handleSort('dataYear')}
                    >
                      <div className="flex items-center justify-center">
                        Data Year
                        <SortIcon field="dataYear" />
                      </div>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTowers.map((tower) => (
                    <TableRow
                      key={tower.id}
                      className="hover:bg-[#F8FAFC] transition-colors border-[#E2E8F0]"
                    >
                      <TableCell className="font-medium text-[#0F172A]">{tower.name}</TableCell>
                      <TableCell><CityBadge city={tower.region} /></TableCell>
                      <TableCell className="text-[#64748B]">{tower.address}</TableCell>
                      <TableCell className="text-center text-[#64748B]">{tower.floors}</TableCell>
                      <TableCell className="text-center text-[#64748B]">{tower.units}</TableCell>
                      <TableCell className="text-center text-[#64748B]">
                        {tower.estimatedPopulation?.toLocaleString() ?? 'Not reported'}
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          tower.occupancyRate === null
                            ? 'bg-gray-100 text-gray-700'
                            : parseFloat(tower.occupancyRate) >= 80
                            ? 'bg-green-100 text-green-700'
                            : parseFloat(tower.occupancyRate) >= 60
                            ? 'bg-yellow-100 text-yellow-700'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {tower.occupancyRate === null ? 'Not reported' : `${tower.occupancyRate}%`}
                        </span>
                      </TableCell>
                      <TableCell className="text-center text-[#64748B]">{tower.dataYear}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
