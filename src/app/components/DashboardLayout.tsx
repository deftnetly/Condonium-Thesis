import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router';
import { AlertTriangle, Building2, LogOut, User, LayoutDashboard, Map, FileText, Users, Building, Database } from 'lucide-react';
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
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const isAdmin = user?.role === 'admin';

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
  };

  return (
    <div className="min-h-screen flex bg-[#F8FAFC]">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0F172A] text-white flex flex-col fixed h-screen">
        {/* Logo */}
        <div className="p-6 border-b border-[#1E293B]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#2563EB] rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/30">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-white">Condominium</h1>
              <p className="text-xs text-[#94A3B8]">NCR Based</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1">
          {navItems.filter(item => item.show).map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-[#2563EB] text-white shadow-lg shadow-blue-500/20'
                    : 'text-[#94A3B8] hover:bg-[#1E293B] hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-[#1E293B]">
          <div className="flex items-center gap-3 px-4 py-3 bg-[#1E293B] rounded-lg mb-3">
            <div className="w-10 h-10 bg-[#2563EB] rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.name}</p>
              <p className="text-xs text-[#94A3B8]">
                Logged in as {user?.role === 'admin' ? 'Admin' : 'Customer'}
              </p>
            </div>
          </div>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="w-full gap-2 border-[#1E293B] hover:bg-[#1E293B] text-[#94A3B8] hover:text-white"
              >
                <LogOut className="w-4 h-4" />
                Logout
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
      <div className="flex-1 ml-64">
        <main className="p-8">
          {children}
        </main>

        {/* Footer Note */}
        <footer className="border-t border-[#E2E8F0] bg-white mt-12">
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
