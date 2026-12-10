import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router';
import { AlertTriangle, LogOut, LayoutDashboard, Map, FileText, Users, Building, Database, Menu, X, Inbox, ClipboardCheck, UserRound, Info, Compass } from 'lucide-react';
import { dashboardLink, sectionsForRole } from '../data/dashboardNavigation';
import { BrandMark } from './BrandMark';
import { DashboardTour } from './DashboardTour';
import { ThemeToggle } from './ThemeToggle';
import { Button } from './ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from './ui/alert-dialog';

interface DashboardLayoutProps {
  children: React.ReactNode;
  activeTab: string;
}

const sectionIcons = {
  dashboard: LayoutDashboard, regions: Map, 'tower-data': Database,
  reports: FileText, towers: Building, users: Users,
  'my-submissions': Inbox, 'review-suggestions': ClipboardCheck,
  profile: UserRound, about: Info,
};

const overviewActions = [
  { id: 'tower-data', label: 'Find a tower', description: 'Search by name or address and filter by city or year.' },
  { id: 'regions', label: 'Explore the city map', description: 'Select a city to see its occupancy and tower records.' },
  { id: 'reports', label: 'Create a report', description: 'Preview and download occupancy data.' },
] as const;

export function DashboardLayout({ children, activeTab }: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);
  const dismissedTour = useRef(false);
  const main = useRef<HTMLElement>(null);
  const role = user?.role ?? 'customer';
  const tourStorageKey = user ? `ncr-monitor-guide-v1:${role}:${user.id}` : null;

  useEffect(() => {
    if (activeTab !== 'dashboard' || !tourStorageKey || dismissedTour.current) return;
    try {
      if (localStorage.getItem(tourStorageKey) === 'seen') return;
    } catch {
      // The guide is still available when browser storage is blocked.
    }
    setTourOpen(true);
  }, [activeTab, tourStorageKey]);

  const handleTourOpenChange = (open: boolean) => {
    setTourOpen(open);
    if (open) return;
    dismissedTour.current = true;
    if (!tourStorageKey) return;
    try {
      localStorage.setItem(tourStorageKey, 'seen');
    } catch {
      // Keep the dismissal for the current dashboard session.
    }
  };

  const restoreTourFocus = (visitedSection: boolean) => {
    if (visitedSection) {
      main.current?.focus();
      window.scrollTo(0, 0);
      return;
    }
    const desktop = window.matchMedia('(min-width: 1024px)').matches;
    document.getElementById(desktop ? 'desktop-system-guide' : 'mobile-system-guide')?.focus();
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isAdmin = role === 'admin';
  const initials = (user?.name ?? 'User').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();

  const navItems = sectionsForRole(role);
  const activeSection = navItems.find(item => item.id === activeTab);

  return (
    <div className={`min-h-screen flex bg-background${activeTab === 'reports' ? ' report-print-layout' : ''}`} onKeyDown={event => {
      if (event.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
        document.getElementById('dashboard-menu-button')?.focus();
      }
    }}>
      {mobileOpen && <button type="button" aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden" />}
      {/* Sidebar */}
      <aside id="dashboard-navigation" className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform duration-200 motion-reduce:transition-none lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full invisible lg:visible'}`}>
        {/* Logo */}
        <div className="px-5 pt-7 pb-6">
          <div className="flex items-center gap-3">
            <BrandMark />
            <div>
              <p className="text-sm font-semibold tracking-wide text-white">NCR Condominium</p>
              <p className="mt-1 text-xs text-slate-400">Population &amp; Occupancy Monitor</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          <p className="px-3 pb-3 text-sm font-medium text-slate-400">Explore data</p>
          {navItems.map((item) => {
            const Icon = sectionIcons[item.id];
            const isActive = activeTab === item.id;
            return <div key={item.id}>
              {item.id === 'towers' && <p className="px-3 pt-6 pb-3 text-sm font-medium text-slate-400">Administration</p>}
              {item.id === 'profile' && <p className="px-3 pt-6 pb-3 text-sm font-medium text-slate-400">Account</p>}
              <Link
                to={dashboardLink(item.id)}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setMobileOpen(false)}
                className={`group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                  isActive
                    ? 'bg-blue-500/15 text-blue-200 ring-1 ring-inset ring-blue-400/20'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                }`}
              >
                {isActive && <span className="absolute left-0 h-5 w-0.5 rounded-full bg-blue-400" />}
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${isActive ? 'bg-blue-400/15 text-blue-300' : 'text-slate-400 group-hover:text-slate-200'}`}><Icon className="w-[18px] h-[18px]" strokeWidth={1.7} /></span>
                <span className="flex-1 text-sm font-medium">{item.label}</span>
              </Link>
            </div>;
          })}
          <div className="mt-3 border-t border-sidebar-border pt-3">
            <button
              id="desktop-system-guide"
              type="button"
              aria-haspopup="dialog"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-slate-200 hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              onClick={() => { setMobileOpen(false); setTourOpen(true); }}
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-400/15 text-blue-300"><Compass aria-hidden="true" className="size-[18px]" /></span>
              System guide
            </button>
          </div>
        </nav>

        {/* User Profile */}
        <div className="m-3 mt-4 rounded-2xl border border-white/5 bg-white/[0.03] p-3">
          <div className="flex items-center gap-3 pb-3">
            <div className="w-10 h-10 shrink-0 bg-slate-700 rounded-xl flex items-center justify-center text-xs font-semibold text-slate-200 ring-1 ring-white/10" aria-hidden="true">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-100 truncate" title={user?.name}>{user?.name}</p>
              <p className="mt-0.5 text-xs text-slate-400">
                {isAdmin ? 'Administrator' : 'User account'}
              </p>
            </div>
          </div>

          <ThemeToggle className="mb-2 w-full justify-start border-slate-700 bg-slate-800 text-slate-100 hover:bg-slate-700 hover:text-white dark:border-sidebar-border dark:bg-sidebar-accent dark:hover:bg-sidebar-accent/80" />
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start gap-2 rounded-lg border-white/10 bg-transparent text-slate-400 shadow-none hover:bg-red-400/10 hover:text-red-300 focus-visible:ring-blue-400"
              >
                <LogOut className="w-4 h-4" />
                Log out
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger-soft text-danger-ink sm:mx-0">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <AlertDialogTitle>Log out?</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to log out of your account?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>No</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleLogout}
                  className="bg-red-600 text-white hover:bg-red-700"
                >
                  Yes, log out
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </aside>

      {/* Main Content */}
      <div className="dashboard-content min-w-0 flex-1 lg:ml-64">
        <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur lg:hidden">
          <div className="flex items-center gap-3 px-4 py-2">
            <Button id="dashboard-menu-button" variant="ghost" size="icon" aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-controls="dashboard-navigation" aria-expanded={mobileOpen} onClick={() => setMobileOpen(open => !open)}>{mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</Button>
            <span className="text-sm font-semibold text-foreground">{activeSection?.label}</span>
            <Button id="mobile-system-guide" type="button" variant="ghost" size="sm" aria-haspopup="dialog" aria-label="System guide" className="ml-auto gap-1.5 text-info-ink" onClick={() => setTourOpen(true)}>
              <Compass aria-hidden="true" /> Guide
            </Button>
            <ThemeToggle compact />
          </div>
          <nav aria-label="Explore data" className="grid grid-cols-4 border-t border-border px-1">
            {navItems.filter(item => !('role' in item)).map(item => {
              const Icon = sectionIcons[item.id];
              const current = item.id === activeTab;
              return <Link key={item.id} to={dashboardLink(item.id)} aria-current={current ? 'page' : undefined} className={`flex min-h-14 flex-col items-center justify-center gap-1 border-b-2 px-1 text-center text-xs font-medium ${current ? 'border-blue-600 text-info-ink' : 'border-transparent text-muted-foreground'}`}>
                <Icon className="size-4" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>;
            })}
          </nav>
        </header>
        <main ref={main} tabIndex={-1} className="mobile-workspace mx-auto min-w-0 max-w-[1440px] space-y-6 p-4 outline-none sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
      <DashboardTour
        role={role}
        activeTab={activeTab}
        open={tourOpen}
        onOpenChange={handleTourOpenChange}
        restoreFocus={restoreTourFocus}
      />
    </div>
  );
}

export function OverviewActions() {
  return (
    <nav aria-label="Quick actions" className="grid gap-2 sm:grid-cols-3">
      {overviewActions.map(action => {
        const Icon = sectionIcons[action.id];
        return <Link key={action.id} to={dashboardLink(action.id)} className="flex gap-3 rounded-xl border border-border bg-card p-3 hover:border-info-border hover:bg-info-soft focus-visible:outline-2 focus-visible:outline-blue-600 sm:p-4">
          <Icon aria-hidden="true" className="size-5 shrink-0 text-info-ink" />
          <span>
            <span className="block text-sm font-semibold text-foreground">{action.label}</span>
            <span className="mt-1 block text-sm text-muted-foreground">{action.description}</span>
          </span>
        </Link>;
      })}
    </nav>
  );
}
