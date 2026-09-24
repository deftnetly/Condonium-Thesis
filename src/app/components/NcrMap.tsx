import { useMemo, useState } from 'react';
import { Building2, MapPin, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { REGIONS, type Region } from '../data/mockData';
import { useTowers } from '../context/TowersContext';

type MapRegion = {
  id: string;
  region: Region;
  label: string;
  d: string;
  labelX: number;
  labelY: number;
  labelSize?: number;
  fill: string;
  activeFill: string;
};

const paranaqueRegion = REGIONS.find((region) => region.includes('aque')) ?? 'Pasay';

const mapRegions: MapRegion[] = [
  {
    id: 'Quezon City',
    region: 'Quezon City',
    label: 'Quezon City',
    d: 'M193 18 C213 3 250 10 276 25 C310 32 336 54 344 79 C338 122 303 154 288 190 C295 208 300 225 293 242 C266 238 231 235 206 229 C184 224 168 214 150 199 C139 182 154 168 164 152 C178 128 178 111 180 85 C181 58 181 36 193 18 Z',
    labelX: 236,
    labelY: 138,
    labelSize: 15,
    fill: '#9ED5CB',
    activeFill: '#63B7A8'
  },
  {
    id: 'Manila',
    region: 'Manila',
    label: 'Manila',
    d: 'M44 205 C61 187 93 190 118 204 C144 222 157 240 180 251 C163 267 153 286 140 306 C118 309 101 294 88 278 C78 258 57 249 48 228 Z',
    labelX: 94,
    labelY: 249,
    labelSize: 17,
    fill: '#3B78CF',
    activeFill: '#1F5FBA'
  },
  {
    id: 'Pasig',
    region: 'Pasig',
    label: 'Pasig',
    d: 'M246 252 C274 246 298 243 321 249 C338 256 342 280 332 299 C346 309 337 329 316 329 C291 329 265 322 245 316 C252 295 247 274 246 252 Z',
    labelX: 290,
    labelY: 292,
    labelSize: 17,
    fill: '#9DD2B6',
    activeFill: '#72BC94'
  },
  {
    id: 'Mandaluyong',
    region: 'Mandaluyong',
    label: 'Mandaluyong',
    d: 'M171 228 C194 233 222 234 247 238 C250 252 250 264 245 277 C219 273 190 272 166 270 C159 254 158 239 171 228 Z',
    labelX: 206,
    labelY: 255,
    labelSize: 11,
    fill: '#F1B37C',
    activeFill: '#DD8F4D'
  },
  {
    id: 'Makati',
    region: 'Makati',
    label: 'Makati',
    d: 'M141 286 C167 271 211 272 246 277 C252 295 246 313 231 325 C201 322 174 332 148 343 C140 324 132 303 141 286 Z',
    labelX: 189,
    labelY: 300,
    labelSize: 17,
    fill: '#A891E3',
    activeFill: '#8469D2'
  },
  {
    id: 'Taguig',
    region: 'Taguig',
    label: 'Taguig',
    d: 'M231 325 C257 329 285 328 319 327 C318 350 302 365 273 369 C262 386 250 401 226 406 C210 381 190 363 176 342 C193 331 208 324 231 325 Z',
    labelX: 240,
    labelY: 354,
    labelSize: 17,
    fill: '#F3CC8D',
    activeFill: '#E8AF5F'
  },
  {
    id: 'Pasay',
    region: 'Pasay',
    label: 'Pasay',
    d: 'M88 278 C104 292 121 305 141 286 C139 309 147 326 148 343 C125 352 101 348 80 339 C89 319 78 298 88 278 Z',
    labelX: 115,
    labelY: 316,
    labelSize: 16,
    fill: '#E98AAD',
    activeFill: '#D75F8D'
  },
  {
    id: 'Paranaque',
    region: paranaqueRegion,
    label: 'Paranaque',
    d: 'M80 339 C109 350 137 348 176 342 C190 363 210 381 226 406 C221 449 226 501 218 567 C204 581 183 592 163 587 C155 558 136 533 124 504 C116 477 97 466 78 446 C82 411 77 373 80 339 Z',
    labelX: 156,
    labelY: 438,
    labelSize: 17,
    fill: '#97D1E4',
    activeFill: '#69B8D2'
  }
];

export function NcrMap() {
  const { towers, loading, error } = useTowers();
  const [selectedAreaId, setSelectedAreaId] = useState('Makati');
  const selectedArea = mapRegions.find((area) => area.id === selectedAreaId) ?? mapRegions[0];
  const selectedRegion = selectedArea.region;

  const selectedTowers = useMemo(
    () => towers.filter((tower) => tower.region === selectedRegion),
    [selectedRegion, towers]
  );

  const towersWithOccupancy = selectedTowers.filter((tower) => tower.occupiedUnits !== null);
  const totalUnits = towersWithOccupancy.reduce((sum, tower) => sum + tower.units, 0);
  const occupiedUnits = towersWithOccupancy.reduce((sum, tower) => sum + (tower.occupiedUnits ?? 0), 0);
  const availableUnits = totalUnits - occupiedUnits;
  const estimatedResidents = selectedTowers.reduce(
    (sum, tower) => sum + Math.round((tower.occupiedUnits ?? 0) * 3.5),
    0
  );

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-[#64748B]">Loading region data...</p>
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
      <div>
        <h2 className="text-3xl font-bold text-[#0F172A]">Regions View</h2>
        <p className="text-[#64748B] mt-2">Interactive NCR map with condominium towers by area</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,0.85fr)_minmax(380px,1fr)] gap-6 items-start">
        <Card className="border-[#E2E8F0] shadow-sm">
          <CardHeader>
            <CardTitle className="text-xl">NCR Map</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative overflow-hidden rounded-lg bg-white border border-[#E2E8F0] px-4 py-5">
              <svg
                viewBox="20 0 340 610"
                className="mx-auto h-auto w-full max-w-[340px]"
                role="img"
                aria-label="Clickable NCR map"
              >
                {mapRegions.map((area) => {
                  const isActive = area.id === selectedAreaId;

                  return (
                    <path
                      key={area.id}
                      d={area.d}
                      fill={isActive ? area.activeFill : area.fill}
                      stroke={isActive ? '#0F172A' : '#FFFFFF'}
                      strokeWidth={isActive ? 3 : 1.5}
                      strokeLinejoin="round"
                      className="cursor-pointer transition-all duration-200 hover:brightness-95 focus:outline-none"
                      tabIndex={0}
                      role="button"
                      aria-label={`Show condominiums in ${area.label}`}
                      aria-pressed={isActive}
                      onClick={() => setSelectedAreaId(area.id)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          setSelectedAreaId(area.id);
                        }
                      }}
                    />
                  );
                })}
                {mapRegions.map((area) => (
                  <text
                    key={`${area.id}-label`}
                    x={area.labelX}
                    y={area.labelY}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="pointer-events-none select-none fill-[#0F172A] font-semibold"
                    style={{ fontSize: area.labelSize ?? 10 }}
                  >
                    {area.label}
                  </text>
                ))}
              </svg>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <Card className="border-[#E2E8F0] shadow-sm">
            <CardHeader className="px-4 py-3">
              <CardTitle className="text-base">{displayRegionName(selectedArea.label)}</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 pt-0">
              <div className="grid grid-cols-3 gap-2">
                <StatTile label="Tower Data" value={selectedTowers.length} icon={Building2} />
                <StatTile label="Occupied Units" value={towersWithOccupancy.length ? occupiedUnits.toLocaleString() : 'Not reported'} icon={MapPin} />
                <StatTile label="Est. Residents" value={towersWithOccupancy.length ? estimatedResidents.toLocaleString() : 'Not reported'} icon={Users} />
              </div>
            </CardContent>
          </Card>

          <Card className="border-[#E2E8F0] shadow-sm">
            <CardHeader className="px-4 py-3">
              <CardTitle className="text-base">Condominiums</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 pt-0">
              {selectedTowers.length > 0 ? (
                <div className="max-h-[280px] space-y-2 overflow-y-auto pr-1">
                  {selectedTowers.map((tower) => {
                    const occupancyRate = tower.occupiedUnits === null ? null : ((tower.occupiedUnits / tower.units) * 100).toFixed(1);

                    return (
                      <div
                        key={tower.id}
                        className="rounded-lg border border-[#E2E8F0] p-2.5 transition-colors hover:bg-[#F8FAFC]"
                      >
                        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <h3 className="text-sm font-semibold text-[#0F172A]">{tower.name}</h3>
                            <p className="text-xs text-[#64748B] mt-0.5">{tower.address}</p>
                          </div>
                          <span className="inline-flex w-fit items-center rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-[#2563EB]">
                            {occupancyRate === null ? 'Not reported' : `${occupancyRate}%`}
                          </span>
                        </div>
                        <div className="mt-2 grid grid-cols-3 gap-2 text-sm">
                          <TowerMetric label="Floors" value={tower.floors} />
                          <TowerMetric label="Units" value={tower.units} />
                          <TowerMetric label="Built" value={tower.yearBuilt} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-4">
                  <Building2 className="w-8 h-8 text-[#CBD5E1] mx-auto mb-2" />
                  <p className="text-sm font-medium text-[#64748B]">No condominium records yet</p>
                  <p className="text-xs text-[#94A3B8] mt-1">
                    {displayRegionName(selectedArea.label)} has 0 towers in Tower Data.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-[#E2E8F0] shadow-sm">
            <CardContent className="p-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#64748B]">Available Units in Listed Condominiums</p>
                  <p className="text-lg font-bold text-[#0F172A]">{towersWithOccupancy.length ? availableUnits.toLocaleString() : 'Not reported'}</p>
                </div>
                <div className="h-8 w-8 rounded-lg bg-green-50 flex items-center justify-center">
                  <Building2 className="h-4 w-4 text-[#22C55E]" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function displayRegionName(region: string) {
  return region;
}

function StatTile({
  label,
  value,
  icon: Icon
}: {
  label: string;
  value: number | string;
  icon: typeof Building2;
}) {
  return (
    <div className="rounded-lg bg-[#F8FAFC] p-2 border border-[#E2E8F0]">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs text-[#64748B] leading-tight">{label}</p>
          <p className="text-lg font-bold text-[#0F172A]">{value}</p>
        </div>
        <div className="hidden h-8 w-8 rounded-lg bg-white border border-[#E2E8F0] items-center justify-center sm:flex">
          <Icon className="h-3.5 w-3.5 text-[#2563EB]" />
        </div>
      </div>
    </div>
  );
}

function TowerMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md bg-[#F8FAFC] px-2 py-1">
      <p className="text-xs text-[#64748B]">{label}</p>
      <p className="text-sm font-semibold text-[#0F172A]">{value.toLocaleString()}</p>
    </div>
  );
}
