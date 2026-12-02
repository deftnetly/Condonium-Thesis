import { Link } from 'react-router';
import { dashboardLink } from '../data/dashboardNavigation';
import type { getDashboardStats } from '../data/dashboardStats';
import type { Region } from '../data/mockData';

type OccupancyCoverageProps = {
  stats: Pick<ReturnType<typeof getDashboardStats>, 'towers' | 'knownTowers' | 'missingTowers'>;
  city: Region | 'All';
  year: number | 'All';
};

export function OccupancyCoverage({ stats, city, year }: OccupancyCoverageProps) {
  const { towers, knownTowers, missingTowers } = stats;
  const scope = `${city === 'All' ? 'All cities' : city} · ${year === 'All' ? 'All years' : year}`;
  const missingRecordsLink = dashboardLink('tower-data', {
    occupancy: 'missing',
    ...(city === 'All' ? {} : { city }),
    ...(year === 'All' ? {} : { year: String(year) }),
  });

  return (
    <section aria-label="Occupancy data coverage" className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-base font-semibold text-slate-900">Occupancy data coverage</h2>
        <p className="text-sm text-slate-600">{scope}</p>
      </div>
      <p className="mt-2 text-sm text-slate-700" role="status">
        {towers === 0 ? 'No tower records match this selection.' : (
          <><strong className="font-semibold text-slate-900">{knownTowers.toLocaleString()} of {towers.toLocaleString()}</strong>{' '}
            {towers === 1 ? 'tower record includes' : 'tower records include'} a reported occupancy count.</>
        )}
      </p>
      {towers > 0 && (
        <div aria-hidden="true" className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full rounded-full bg-blue-600" style={{ width: `${knownTowers / towers * 100}%` }} />
        </div>
      )}
      {missingTowers > 0 && (
        <p className="mt-3 text-sm text-slate-700">
          <Link to={missingRecordsLink} className="inline-flex min-h-8 items-center rounded-sm font-medium text-blue-700 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-blue-600 print:hidden">
            View {missingTowers.toLocaleString()} {missingTowers === 1 ? 'record' : 'records'} with missing occupancy
          </Link>
          <span className="hidden print:inline">{missingTowers.toLocaleString()} with missing occupancy</span>
        </p>
      )}
    </section>
  );
}
