const CITY_COLORS: Record<string, string> = {
  Makati: 'bg-blue-100 text-blue-800 ring-blue-200',
  Manila: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
  Pasay: 'bg-amber-100 text-amber-900 ring-amber-200',
  Pasig: 'bg-cyan-100 text-cyan-900 ring-cyan-200',
  Mandaluyong: 'bg-violet-100 text-violet-800 ring-violet-200',
  Taguig: 'bg-rose-100 text-rose-800 ring-rose-200',
  'Quezon City': 'bg-orange-100 text-orange-900 ring-orange-200',
  'Parañaque': 'bg-fuchsia-100 text-fuchsia-800 ring-fuchsia-200',
};

export function CityBadge({ city }: { city: string }) {
  const normalizedCity = city.toLowerCase() === 'paranaque' ? 'Parañaque' : city;
  return <span className={`inline-flex items-center whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${CITY_COLORS[normalizedCity] ?? 'bg-slate-100 text-slate-700 ring-slate-200'}`}>
    {city}
  </span>;
}
