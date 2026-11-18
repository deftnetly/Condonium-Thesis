import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router';
import { AlertTriangle, LogOut, LayoutDashboard, Map, FileText, Users, Building, Database, Menu, X, ChevronRight } from 'lucide-react';
import { BrandMark } from './BrandMark';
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
  activeTab?: string;
  onTabChange?: (tab: string) => void;
  showTabs?: boolean;
}

export function DashboardLayout({ children, activeTab, onTabChange, showTabs }: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isAdmin = user?.role === 'admin';
  const initials = (user?.name ?? 'User').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, show: true },
    { id: 'regions', label: 'Regions', icon: Map, show: true },
    { id: 'tower-data', label: 'Tower Data', icon: Database, show: !isAdmin },
    { id: 'reports', label: 'Reports', icon: FileText, show: true },
    { id: 'towers', label: 'Manage Towers', icon: Building, show: isAdmin },
    { id: 'users', label: 'Manage Users', icon: Users, show: isAdmin },
  ];

  const handleNavClick = (id: string) => {
    if (onTabChange) {
      onTabChange(id);
    }
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      {mobileOpen && <button type="button" aria-label="Close navigation" onClick={() => setMobileOpen(false)} className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden" />}
      {/* Sidebar */}
      <aside id="dashboard-navigation" className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800 bg-[#0F172A] text-white transition-transform duration-200 motion-reduce:transition-none lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full invisible lg:visible'}`}>
        {/* Logo */}
        <div className="px-5 pt-7 pb-6">
          <div className="flex items-center gap-3">
            <BrandMark />
            <div>
              <h1 className="text-sm font-semibold tracking-wide text-white">NCR Condominium</h1>
              <p className="mt-1 text-xs text-slate-400">Population &amp; Occupancy Monitor</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav aria-label="Main navigation" className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          <p className="px-3 pb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Workspace</p>
          {navItems.filter(item => item.show).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return <div key={item.id}>
              {item.id === 'towers' && <p className="px-3 pt-6 pb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Administration</p>}
              {(
              <button
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavClick(item.id)}
                className={`group relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                  isActive
                    ? 'bg-blue-500/15 text-blue-200 ring-1 ring-inset ring-blue-400/20'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-100'
                }`}
              >
                {isActive && <span className="absolute left-0 h-5 w-0.5 rounded-full bg-blue-400" />}
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${isActive ? 'bg-blue-400/15 text-blue-300' : 'text-slate-400 group-hover:text-slate-200'}`}><Icon className="w-[18px] h-[18px]" strokeWidth={1.7} /></span>
                <span className="flex-1 text-sm font-medium">{item.label}</span>
                {isActive && <ChevronRight className="h-3.5 w-3.5 text-blue-400" />}
              </button>
              )}
            </div>;
          })}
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
                {isAdmin ? 'Administrator' : 'Customer account'}
              </p>
            </div>
          </div>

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
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600 sm:mx-0">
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
      <div className="min-w-0 flex-1 lg:ml-64">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <Button variant="ghost" size="icon" aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'} aria-controls="dashboard-navigation" aria-expanded={mobileOpen} onClick={() => setMobileOpen(open => !open)}>{mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</Button>
          <span className="text-sm font-semibold text-slate-800">{navItems.find(item => item.id === activeTab)?.label ?? 'Condominium'}</span>
        </header>
        <main className="mobile-workspace min-w-0 p-4 sm:p-6 lg:p-8">
          {children}
        </main>

        {/* Footer Note */}
        <footer className="hidden sm:block border-t border-[#E2E8F0] bg-white mt-12">
          <div className="px-8 py-6">
            <p className="text-sm text-[#64748B] text-center italic">
              - ^^ - 
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
}
