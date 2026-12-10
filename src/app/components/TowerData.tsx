import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Search, Building2, TrendingUp, ArrowUpDown, ArrowUp, ArrowDown, MessageSquarePlus } from 'lucide-react';
import { REGIONS, type Tower } from '../data/mockData';
import { estimatePopulation } from '../data/populationEstimate';
import { getTowerStatsForRegion, getTowerVacantUnits } from '../data/towerStats';
import { useTowers } from '../context/TowersContext';
import { CityBadge } from './CityBadge';
import { RecordPagination } from './RecordPagination';
import { TowerSuggestionDialog } from './TowerSuggestionDialog';

type SortField = 'name' | 'region' | 'occupancy' | 'dataYear';
type SortDirection = 'asc' | 'desc';
const PAGE_SIZE = 20;
const sortLabels = {
  name: 'Tower name',
  region: 'City',
  occupancy: 'Occupancy',
  dataYear: 'Data year',
} satisfies Record<SortField, string>;

export function TowerData({ canSuggest = false }: { canSuggest?: boolean }) {
  const { towers, loading, error } = useTowers();
  const [params, setParams] = useSearchParams();
  const searchQuery = params.get('q') ?? '';
  const selectedRegion = REGIONS.find(city => city === params.get('city')) ?? 'All';
  const years = useMemo(() => [...new Set(towers.map(tower => tower.dataYear))].sort((a, b) => b - a), [towers]);
  const selectedYear = years.find(year => String(year) === params.get('year'))?.toString() ?? 'All';
  const occupancyFilter = params.get('occupancy') === 'missing' ? 'missing' : 'All';
  const hasFilters = Boolean(searchQuery || selectedRegion !== 'All' || selectedYear !== 'All' || occupancyFilter !== 'All');
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [suggesting, setSuggesting] = useState<Tower | null>(null);

  const updateFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (!value || value === 'All') next.delete(key);
    else next.set(key, value);
    next.delete('page');
    setParams(next, { replace: key === 'q', preventScrollReset: true });
  };

  const clearFilters = () => {
    setParams({ view: 'tower-data' }, { preventScrollReset: true });
  };

  const changePage = (page: number, replace = false) => {
    const next = new URLSearchParams(params);
    if (page === 1) next.delete('page');
    else next.set('page', String(page));
    setParams(next, { replace, preventScrollReset: true });
  };

  const towersWithPopulation = useMemo(() => towers.map(tower => ({
    ...tower,
    estimatedPopulation: estimatePopulation(tower.occupiedUnits),
    occupancyRate: tower.occupiedUnits === null || tower.units <= 0 ? null : ((tower.occupiedUnits / tower.units) * 100).toFixed(1)
  })), [towers]);

  // Filter and sort towers
  const filteredTowers = useMemo(() => {
    let result = [...towersWithPopulation];

    // Filter by search query
    const query = searchQuery.trim().toLocaleLowerCase();
    if (query) {
      result = result.filter(tower =>
        tower.name.toLocaleLowerCase().includes(query) || tower.address?.toLocaleLowerCase().includes(query)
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

    if (occupancyFilter === 'missing') {
      result = result.filter(tower => tower.occupiedUnits === null);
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
  }, [towersWithPopulation, searchQuery, selectedRegion, selectedYear, occupancyFilter, sortField, sortDirection]);

  // Calculate summary statistics
  const totalTowers = filteredTowers.length;
  const { units: totalUnits, displayedStats } = getTowerStatsForRegion(selectedRegion, filteredTowers);
  const cityUnitTotals = displayedStats.filter(city => selectedRegion !== 'All' || city.towers > 0);
  const pageCount = Math.ceil(totalTowers / PAGE_SIZE);
  const requestedPage = Number(params.get('page'));
  const page = Number.isSafeInteger(requestedPage) ? Math.max(1, Math.min(requestedPage, pageCount)) : 1;
  const firstIndex = (page - 1) * PAGE_SIZE;
  const lastIndex = Math.min(firstIndex + PAGE_SIZE, totalTowers);
  const towersWithKnownOccupancy = filteredTowers.filter((tower) => tower.occupancyRate !== null);
  const averageOccupancy = towersWithKnownOccupancy.length > 0
    ? (towersWithKnownOccupancy.reduce((sum, tower) => sum + parseFloat(tower.occupancyRate ?? '0'), 0) / towersWithKnownOccupancy.length).toFixed(1)
    : 'Not reported';

  const handleSort = (field: SortField) => {
    if (params.has('page')) changePage(1, true);
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return <ArrowUpDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />;
    return sortDirection === 'asc'
      ? <ArrowUp aria-hidden="true" className="size-4 shrink-0 text-info-ink" />
      : <ArrowDown aria-hidden="true" className="size-4 shrink-0 text-info-ink" />;
  };

  const renderSortHeading = (field: SortField, centered = false) => (
    <TableHead scope="col" className={centered ? 'text-center' : undefined} aria-sort={sortField === field ? (sortDirection === 'asc' ? 'ascending' : 'descending') : undefined}>
      <button type="button" className="inline-flex items-center gap-1 py-2 hover:underline" onClick={() => handleSort(field)}>
        {sortLabels[field]} <SortIcon field={field} />
      </button>
    </TableHead>
  );

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Loading tower data...</p>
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
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground sm:text-3xl">Tower directory</h1>
      </div>

      <Card className="border-border shadow-sm">
        <CardContent className="space-y-3 p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[2fr_1fr_1fr_1fr]">
            <label className="grid gap-1.5 text-sm font-medium text-foreground">
              Tower name or address
              <span className="relative">
                <Search aria-hidden="true" className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input type="search" placeholder="Search towers" value={searchQuery} onChange={event => updateFilter('q', event.target.value)} className="h-10 pl-9" />
              </span>
            </label>
            <div className="grid gap-1.5">
              <label htmlFor="tower-city" className="text-sm font-medium text-foreground">City</label>
              <Select value={selectedRegion} onValueChange={value => updateFilter('city', value)}>
                <SelectTrigger id="tower-city" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All cities</SelectItem>
                  {REGIONS.map(city => <SelectItem key={city} value={city}>{city}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <label htmlFor="tower-year" className="text-sm font-medium text-foreground">Data year</label>
              <Select value={selectedYear} onValueChange={value => updateFilter('year', value)}>
                <SelectTrigger id="tower-year" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All years</SelectItem>
                  {years.map(year => <SelectItem key={year} value={String(year)}>{year}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <label htmlFor="tower-occupancy" className="text-sm font-medium text-foreground">Occupancy data</label>
              <Select value={occupancyFilter} onValueChange={value => updateFilter('occupancy', value)}>
                <SelectTrigger id="tower-occupancy" className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All records</SelectItem>
                  <SelectItem value="missing">Not reported</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {hasFilters && <Button variant="ghost" size="sm" onClick={clearFilters}>Clear filters</Button>}
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-border shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Matching tower records</p>
                <p className="text-3xl font-bold text-foreground">{totalTowers}</p>
              </div>
              <div className="w-14 h-14 bg-info-soft rounded-xl flex items-center justify-center">
                <Building2 className="w-7 h-7 text-info-ink" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Average occupancy per tower</p>
                <p className="text-3xl font-bold text-foreground">{averageOccupancy === 'Not reported' ? averageOccupancy : `${averageOccupancy}%`}</p>
              </div>
              <div className="w-14 h-14 bg-success-soft rounded-xl flex items-center justify-center">
                <TrendingUp className="w-7 h-7 text-success-ink" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="gap-4 border-border shadow-sm" role="region" aria-labelledby="tower-unit-totals">
        <CardHeader>
          <h2 id="tower-unit-totals" className="text-lg font-semibold text-foreground">Total units by city</h2>
          <CardDescription className="text-sm">Across all matching tower records</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-2 xl:grid-cols-4">
            {selectedRegion === 'All' && (
              <div className="col-span-full flex items-baseline justify-between gap-3 rounded-lg bg-info-soft px-3 py-2 text-info-ink">
                <dt className="text-sm font-medium">All matching cities</dt>
                <dd className="text-xl font-semibold tabular-nums">{totalUnits.toLocaleString()}</dd>
              </div>
            )}
            {cityUnitTotals.map(({ region, units }) => (
              <div key={region} className="rounded-lg border border-border px-3 py-2">
                <dt className="text-sm text-muted-foreground">{region}</dt>
                <dd className="text-lg font-semibold tabular-nums text-foreground">{units.toLocaleString()}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">Tower records</CardTitle>
          {totalTowers > 0 && <p role="status" className="text-sm text-muted-foreground">{firstIndex + 1}–{lastIndex} of {totalTowers} records</p>}
          <p className="text-xs text-muted-foreground">Vacancies reflect the record’s data year.</p>
        </CardHeader>
        <CardContent>
          {filteredTowers.length === 0 ? (
            <div className="text-center py-16">
              <Building2 className="w-16 h-16 text-muted-foreground/60 mx-auto mb-4" />
              <p className="text-lg font-medium text-muted-foreground">No matching tower records</p>
              <p className="text-sm text-muted-foreground mt-2">Try a different search or clear your filters.</p>
            </div>
          ) : (
            <div className="tower-records">
              <div className="tower-records-sort mb-4 items-end gap-2">
                <div className="grid min-w-0 flex-1 gap-1.5 sm:flex-none">
                  <label htmlFor="tower-records-sort" className="text-sm font-medium">Sort by</label>
                  <Select value={sortField} onValueChange={value => handleSort(value as SortField)}>
                    <SelectTrigger id="tower-records-sort" className="w-full sm:w-40"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(sortLabels).map(([field, label]) => <SelectItem key={field} value={field}>{label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <Button variant="outline" size="icon" aria-label={sortDirection === 'asc' ? 'Sort descending' : 'Sort ascending'} onClick={() => handleSort(sortField)}>
                  <SortIcon field={sortField} />
                </Button>
              </div>
              <Table className="tower-records-table" aria-label="Tower records">
                <TableHeader>
                  <TableRow className="hover:bg-transparent border-border">
                    {renderSortHeading('name')}
                    {renderSortHeading('region')}
                    <TableHead scope="col">Address</TableHead>
                    <TableHead scope="col" className="text-center">Floors</TableHead>
                    <TableHead scope="col" className="text-center">Total units</TableHead>
                    <TableHead scope="col" className="text-center">Est. population</TableHead>
                    {renderSortHeading('occupancy', true)}
                    <TableHead scope="col" className="text-center">Vacant units</TableHead>
                    {renderSortHeading('dataYear', true)}
                    {canSuggest && <TableHead scope="col">Actions</TableHead>}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTowers.slice(firstIndex, lastIndex).map((tower) => (
                    <TableRow
                      key={tower.id}
                      className="hover:bg-background transition-colors border-border"
                    >
                      <TableCell data-label="Tower" className="font-medium text-foreground">{tower.name}</TableCell>
                      <TableCell data-label="City"><CityBadge city={tower.region} /></TableCell>
                      <TableCell data-label="Address" className="text-muted-foreground">{tower.address}</TableCell>
                      <TableCell data-label="Floors" className="text-center text-muted-foreground">{tower.floors}</TableCell>
                      <TableCell data-label="Total units" className="text-center text-muted-foreground">{tower.units}</TableCell>
                      <TableCell data-label="Estimated population" className="text-center text-muted-foreground">
                        {tower.estimatedPopulation?.toLocaleString() ?? 'Not reported'}
                      </TableCell>
                      <TableCell data-label="Occupancy" className="text-center">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          tower.occupancyRate === null
                            ? 'bg-muted text-foreground'
                            : parseFloat(tower.occupancyRate) >= 80
                            ? 'bg-success-soft text-success-ink'
                            : parseFloat(tower.occupancyRate) >= 60
                            ? 'bg-warning-soft text-warning-ink'
                            : 'bg-danger-soft text-danger-ink'
                        }`}>
                          {tower.occupancyRate === null ? 'Not reported' : `${tower.occupancyRate}%`}
                        </span>
                      </TableCell>
                      <TableCell data-label="Vacant units" className="text-center text-muted-foreground">
                        {getTowerVacantUnits(tower)?.toLocaleString() ?? 'Not reported'}
                      </TableCell>
                      <TableCell data-label="Data year" className="text-center text-muted-foreground">{tower.dataYear}</TableCell>
                      {canSuggest && (
                        <TableCell data-label="Actions">
                          <Button variant="outline" size="sm" aria-label={`Suggest an update for ${tower.name}, ${tower.dataYear}`} onClick={() => setSuggesting(tower)}>
                            <MessageSquarePlus aria-hidden="true" className="size-4" /> Suggest update
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
          <RecordPagination page={page} pageCount={pageCount} onPageChange={changePage} />
        </CardContent>
      </Card>
      {suggesting && <TowerSuggestionDialog tower={suggesting} onClose={() => setSuggesting(null)} />}
    </div>
  );
}
