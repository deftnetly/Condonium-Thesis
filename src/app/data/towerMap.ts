import type { Region, Tower } from './mockData';

type Point = { x: number; y: number };
type ViewBox = Point & { width: number; height: number };

export const ncrOverview: ViewBox = { x: 20, y: 0, width: 340, height: 610 };

export function towerMapsUrl(tower: Pick<Tower, 'name' | 'address' | 'region'>) {
  const query = [tower.name, tower.address?.trim(), tower.region, 'Philippines'].filter(Boolean).join(', ');
  return `https://www.google.com/maps/search/?${new URLSearchParams({ api: '1', query })}`;
}

export function getCityBuildings(towers: Tower[], region: Region) {
  const buildings = new Map<string, Tower>();
  for (const tower of towers) {
    if (tower.region !== region) continue;
    const key = tower.name.trim().toLowerCase().replace(/\s+/g, ' ');
    const current = buildings.get(key);
    if (!current || tower.dataYear > current.dataYear) buildings.set(key, tower);
  }
  return [...buildings.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function getCityMapLayout(bounds: ViewBox, count: number, contains: (point: Point) => boolean) {
  if (bounds.width <= 0 || bounds.height <= 0) {
    return { view: ncrOverview, markers: [], iconSize: 0, hitRadius: 0, scale: 1 };
  }

  const padding = 26;
  const scale = Math.min(
    (ncrOverview.width - padding * 2) / bounds.width,
    (ncrOverview.height - padding * 2) / bounds.height,
  );
  const width = ncrOverview.width / scale;
  const height = Math.max(260, bounds.height * scale + padding * 2) / scale;
  const center = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
  const view = { x: center.x - width / 2, y: center.y - height / 2, width, height };

  let points: Point[] = [];
  let spacing = 32 / scale;
  // Fill the same city outline at progressively finer spacing for cities with more buildings.
  while (points.length < count) {
    const inset = spacing * 0.35;
    points = [];
    for (let y = bounds.y + inset, row = 0; y < bounds.y + bounds.height; y += spacing * 0.87, row++) {
      for (let x = bounds.x + inset + (row % 2 ? spacing / 2 : 0); x < bounds.x + bounds.width; x += spacing) {
        // Leave room to click the city label without selecting a marker.
        if (Math.abs(x - center.x) < 56 / scale + spacing / 2 && Math.abs(y - center.y) < 14 / scale + spacing / 2) continue;
        if (contains({ x, y }) && contains({ x: x - inset, y }) && contains({ x: x + inset, y })
          && contains({ x, y: y - inset }) && contains({ x, y: y + inset })) {
          points.push({ x, y });
        }
      }
    }
    if (points.length >= count || spacing * scale <= 4) break;
    spacing *= 0.8;
  }

  const visibleCount = Math.min(count, points.length);
  const markers = Array.from({ length: visibleCount }, (_, index) => points[Math.floor((index + 0.5) * points.length / visibleCount)]);
  return { view, markers, iconSize: Math.min(19 / scale, spacing * 0.72), hitRadius: spacing * 0.46, scale };
}

export function formatMapViewBox({ x, y, width, height }: ViewBox) {
  return `${x} ${y} ${width} ${height}`;
}
