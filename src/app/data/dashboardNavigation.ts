import { useSearchParams } from 'react-router';

export const dashboardSections = [
  { id: 'dashboard', label: 'Overview' },
  { id: 'regions', label: 'City Map' },
  { id: 'tower-data', label: 'Tower Directory' },
  { id: 'reports', label: 'Reports' },
  { id: 'towers', label: 'Manage Towers', admin: true },
  { id: 'users', label: 'Manage Users', admin: true },
] as const;

export function dashboardLink(section: string, filters?: Record<string, string>) {
  const params = new URLSearchParams(filters);
  if (section !== 'dashboard') params.set('view', section);
  const query = params.toString();
  return query ? `/dashboard?${query}` : '/dashboard';
}

export function useDashboardSection(isAdmin = false) {
  const [params] = useSearchParams();
  return dashboardSections.find(section =>
    section.id === params.get('view') && (!('admin' in section) || isAdmin)
  )?.id ?? 'dashboard';
}
