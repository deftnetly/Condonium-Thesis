import { Link } from 'react-router';
import { ArrowRight, Database, FileText, Inbox, Map } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { dashboardLink } from '../data/dashboardNavigation';

const featureLinks = [
  { id: 'regions', label: 'City Map', detail: 'Zoom into a city and select a building marker to find its address.', icon: Map },
  { id: 'tower-data', label: 'Tower Directory', detail: 'Find tower records by city and year, and suggest corrections.', icon: Database },
  { id: 'reports', label: 'Reports', detail: 'Filter and export occupancy and population summaries.', icon: FileText },
  { id: 'my-submissions', label: 'My Submissions', detail: 'Follow the review status of corrections you’ve suggested.', icon: Inbox },
] as const;

export function AboutSystemPage() {
  return (
    <section className="space-y-5" aria-labelledby="about-heading">
      <header className="flex items-start gap-4 rounded-2xl border border-blue-100 bg-blue-50/60 p-5 sm:items-center sm:p-6">
        <BrandMark className="size-11 sm:size-14" />
        <div>
          <h1 id="about-heading" className="text-2xl font-bold text-slate-900 sm:text-3xl">About the system</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-700">The NCR Condominium Population &amp; Occupancy Monitor brings together condominium tower records from eight Metro Manila cities so you can explore occupancy and estimated population by year.</p>
        </div>
      </header>
      <Card>
        <CardHeader><CardTitle>How to read the data</CardTitle></CardHeader>
        <CardContent>
          <dl className="grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="font-semibold text-slate-900">Estimated population</dt>
              <dd className="mt-1 leading-relaxed text-slate-600">The system estimates 3.5 people per occupied unit.</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-900">Occupancy coverage</dt>
              <dd className="mt-1 leading-relaxed text-slate-600">Occupancy rates and population estimates use tower records with a reported occupied-unit count.</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-900">Data year</dt>
              <dd className="mt-1 leading-relaxed text-slate-600">All Years combines annual records, so a building can appear more than once. Choose a single year to see that year’s figures.</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
      <nav aria-label="System features" className="grid gap-3 sm:grid-cols-2">
        {featureLinks.map(({ id, label, detail, icon: Icon }) => (
          <Link key={id} to={dashboardLink(id)} className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm hover:border-blue-300 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600">
            <Icon aria-hidden="true" className="size-5 shrink-0 text-blue-700" />
            <span className="flex-1"><span className="block font-semibold text-slate-900">{label}</span><span className="mt-1 block text-slate-600">{detail}</span></span>
            <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-slate-500" />
          </Link>
        ))}
      </nav>
    </section>
  );
}
