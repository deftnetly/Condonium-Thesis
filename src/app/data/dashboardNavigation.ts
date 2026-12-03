import { useSearchParams } from 'react-router';

export const dashboardSections = [
  { id: 'dashboard', label: 'Overview' },
  { id: 'regions', label: 'City Map' },
  { id: 'tower-data', label: 'Tower Directory' },
  { id: 'reports', label: 'Reports' },
  { id: 'my-submissions', label: 'My Submissions', role: 'customer' },
  { id: 'profile', label: 'My Profile', role: 'customer' },
  { id: 'about', label: 'About', role: 'customer' },
  { id: 'towers', label: 'Manage Towers', role: 'admin' },
  { id: 'users', label: 'Manage Users', role: 'admin' },
  { id: 'review-suggestions', label: 'Review Suggestions', role: 'admin' },
] as const;

export function sectionsForRole(role: 'admin' | 'customer') {
  return dashboardSections.filter(section => !('role' in section) || section.role === role);
}

export function dashboardLink(section: string, filters?: Record<string, string>) {
  const params = new URLSearchParams(filters);
  if (section !== 'dashboard') params.set('view', section);
  const query = params.toString();
  return query ? `/dashboard?${query}` : '/dashboard';
}

export function useDashboardSection(role: 'admin' | 'customer' = 'customer') {
  const [params] = useSearchParams();
  return sectionsForRole(role).find(section => section.id === params.get('view'))?.id ?? 'dashboard';
}
