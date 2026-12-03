import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { dashboardLink } from '../data/dashboardNavigation';
import { Building2, ExternalLink, Minimize2 } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { REGIONS, type Region } from '../data/mockData';
import { formatMapViewBox, getCityBuildings, getCityMapLayout, ncrOverview, towerMapsUrl } from '../data/towerMap';
import { useTowers } from '../context/TowersContext';
import { RegionDetails } from './RegionDetails';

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
  const [params, setParams] = useSearchParams();
  const requestedCity = params.get('city') ?? 'Makati';
  const selectedArea = mapRegions.find(area => area.id === requestedCity) ?? mapRegions[0];
  const selectedAreaId = selectedArea.id;
  const selectedRegion = selectedArea.region;
  const isZoomed = params.get('zoom') === 'city';
  const selectedPath = useRef<SVGPathElement>(null);
  const [layout, setLayout] = useState<(ReturnType<typeof getCityMapLayout> & { city: string }) | null>(null);
  const [selectedBuildingId, setSelectedBuildingId] = useState<string | null>(null);
  const buildings = useMemo(() => getCityBuildings(towers, selectedRegion), [towers, selectedRegion]);
  const zoomLayout = isZoomed && layout?.city === selectedAreaId ? layout : null;
  const selectedBuilding = zoomLayout ? buildings.find(tower => tower.id === selectedBuildingId) : undefined;

  useLayoutEffect(() => {
    const path = selectedPath.current;
    if (!isZoomed || !path) return;
    const bounds = path.getBBox();
    setLayout({ ...getCityMapLayout(bounds, buildings.length, point => path.isPointInFill(point)), city: selectedAreaId });
  }, [isZoomed, selectedAreaId, buildings.length, loading, error]);

  const selectCity = (city: string, zoom: boolean) => {
    setSelectedBuildingId(null);
    const next = new URLSearchParams(params);
    next.set('city', city);
    if (zoom) next.set('zoom', 'city');
    else next.delete('zoom');
    setParams(next, { replace: true, preventScrollReset: true });
  };

  const toggleCity = (city: string) => selectCity(city, !isZoomed || city !== selectedAreaId);

  if (loading) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Loading region data...</p>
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
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">City map</h1>
        <p className="text-sm text-muted-foreground mt-2">Select a city to zoom in and see its tower markers.</p>
        <label className="mt-4 block max-w-xs space-y-2 text-sm font-medium">
          <span>City</span>
          <select className="h-12 w-full rounded-xl border border-border bg-card px-3" value={selectedAreaId} onChange={event => selectCity(event.target.value, true)}>
            {mapRegions.map(area => <option key={area.id} value={area.id}>{area.label}</option>)}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,0.85fr)_minmax(380px,1fr)] gap-6 items-start">
        <Card className="border-border shadow-sm">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle className="text-xl">NCR Map</CardTitle>
              {isZoomed && <p className="mt-1 text-sm text-muted-foreground">{selectedArea.label} · {buildings.length} {buildings.length === 1 ? 'building' : 'buildings'}</p>}
            </div>
            {isZoomed && <Button variant="outline" size="sm" onClick={() => selectCity(selectedAreaId, false)}><Minimize2 aria-hidden="true" /> Zoom out</Button>}
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="overflow-hidden rounded-lg border border-border bg-card p-3 sm:p-5">
              <svg
                viewBox={formatMapViewBox(zoomLayout?.view ?? ncrOverview)}
                className="mx-auto block h-auto w-full max-w-[340px]"
                role="group"
                aria-label={isZoomed ? `${selectedArea.label} tower map` : 'Interactive NCR map'}
              >
                {mapRegions.filter(area => !isZoomed || area.id === selectedAreaId).map((area) => {
                  const isActive = area.id === selectedAreaId;

                  return (
                    <path
                      key={area.id}
                      ref={isActive ? selectedPath : undefined}
                      d={area.d}
                      fill={isActive ? area.activeFill : area.fill}
                      stroke={isActive ? 'var(--map-active-outline)' : 'var(--card)'}
                      strokeWidth={isActive ? 3 : 1.5}
                      strokeLinejoin="round"
                      vectorEffect="non-scaling-stroke"
                      className="cursor-pointer transition-colors hover:brightness-95 focus-visible:stroke-blue-700 focus:outline-none"
                      tabIndex={0}
                      role="button"
                      aria-label={`${isZoomed ? 'Zoom out from' : 'Zoom in to'} ${area.label}`}
                      aria-pressed={isZoomed && isActive}
                      onClick={() => toggleCity(area.id)}
                      onKeyDown={event => activateMapControl(event, () => toggleCity(area.id))}
                    />
                  );
                })}
                {!isZoomed && mapRegions.map((area) => (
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
                {zoomLayout?.markers.map(({ x, y }, index) => {
                  const tower = buildings[index];
                  if (!tower) return null;
                  const selected = tower.id === selectedBuildingId;
                  const select = () => setSelectedBuildingId(tower.id);
                  return (
                    <g key={tower.id} transform={`translate(${x} ${y})`} className="group cursor-pointer focus:outline-none"
                      role="button" tabIndex={0} aria-label={`Show ${tower.name}`} aria-pressed={selected}
                      onClick={select} onKeyDown={event => activateMapControl(event, select)}>
                      <title>{tower.name}</title>
                      <circle r={zoomLayout.hitRadius} vectorEffect="non-scaling-stroke"
                        className={`stroke-2 transition-colors group-hover:fill-white group-focus-visible:stroke-blue-900 ${selected ? 'fill-blue-100 stroke-blue-700' : 'fill-white/80 stroke-transparent'}`} />
                      <text aria-hidden="true" textAnchor="middle" dominantBaseline="central" fontSize={zoomLayout.iconSize}
                        fontFamily="'Apple Color Emoji', 'Segoe UI Emoji', 'Noto Color Emoji', emoji"
                        className="pointer-events-none select-none">🏢</text>
                    </g>
                  );
                })}
                {zoomLayout && (
                  <g transform={`translate(${zoomLayout.view.x + zoomLayout.view.width / 2} ${zoomLayout.view.y + zoomLayout.view.height / 2}) scale(${1 / zoomLayout.scale})`}
                    className="cursor-pointer" aria-hidden="true" onClick={() => toggleCity(selectedAreaId)}>
                    <rect x="-56" y="-14" width="112" height="28" rx="8" className="fill-white/90" />
                    <text textAnchor="middle" dominantBaseline="middle" className="select-none fill-slate-900 text-[13px] font-semibold">{selectedArea.label}</text>
                  </g>
                )}
              </svg>
            </div>
            {isZoomed && (
              <div aria-live="polite" className="space-y-3">
                <p className="text-xs text-muted-foreground">Marker positions are schematic. Click the city again to zoom out.</p>
                {selectedBuilding ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-info-border bg-info-soft p-3">
                    <div>
                      <p className="font-semibold text-foreground">{selectedBuilding.name}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{selectedBuilding.address?.trim() || 'Address not reported'} · Data year {selectedBuilding.dataYear}</p>
                    </div>
                    <a href={towerMapsUrl(selectedBuilding)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-info-ink underline underline-offset-2">
                      Google Maps <ExternalLink aria-hidden="true" className="size-3.5" /><span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </div>
                ) : <p className="text-sm text-muted-foreground">{buildings.length ? 'Select a marker to see its address.' : 'No tower records in this city.'}</p>}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-3">
          {selectedRegion && <Link to={dashboardLink('tower-data', { city: selectedRegion })} className="inline-flex min-h-10 items-center rounded-lg bg-blue-700 px-4 text-sm font-medium text-white hover:bg-blue-800">
            Browse towers in {selectedRegion}
          </Link>}
          <RegionDetails region={selectedRegion} towers={towers} />
        </div>
      </div>
    </div>
  );
}

function activateMapControl(event: KeyboardEvent<SVGElement>, action: () => void) {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  action();
}
