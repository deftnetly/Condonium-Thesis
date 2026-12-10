import type { Region } from '../data/mockData';

export const cityColors = {
  Makati: '#B49FE8',
  Manila: '#80AAE8',
  Pasay: '#E98AAD',
  Pasig: '#A1D584',
  Mandaluyong: '#F1B37C',
  Taguig: '#F3CC8D',
  'Quezon City': '#9ED5CB',
  'Parañaque': '#97D1E4',
} satisfies Record<Region, string>;

export function CityBadge({ city }: { city: string }) {
  const normalizedCity = city.toLowerCase() === 'paranaque' ? 'Parañaque' : city;
  const backgroundColor = Object.hasOwn(cityColors, normalizedCity) ? cityColors[normalizedCity as Region] : undefined;
  return <span style={{ backgroundColor }} className={`inline-flex items-center whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium ${backgroundColor ? 'text-slate-950' : 'bg-muted text-foreground ring-1 ring-inset ring-border'}`}>
    {city}
  </span>;
}
