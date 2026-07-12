import { Link, useNavigate } from '@tanstack/react-router';
import { useAuthStore } from '@/features/auth/store';
import { logoutUser } from '@/features/auth/api';
import { Button } from '@/components/ui/button';
import { 
  LayoutDashboard, 
  Truck, 
  Users, 
  Map, 
  Wrench,
  TrendingUp,
  Settings, 
  CircleDollarSign,
  LogOut
} from 'lucide-react';

// Define the master list of all possible routes
const NAV_ITEMS = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['Fleet Manager', 'Financial Analyst'] },
  { label: 'Fleet', path: '/fleet', icon: Truck, roles: ['Fleet Manager', 'Dispatcher', 'Financial Analyst'] },
  { label: 'Drivers', path: '/drivers', icon: Users, roles: ['Fleet Manager', 'Safety Officer'] },
  { label: 'Trips', path: '/trips', icon: Map, roles: ['Fleet Manager', 'Dispatcher', 'Safety Officer'] },
  { label: 'Maintenance', path: '/maintenance', icon: Wrench, roles: ['Fleet Manager'] },
  { label: 'Fuel & Expenses', path: '/financials', icon: CircleDollarSign, roles: ['Financial Analyst', 'Fleet Manager'] },
  { label: 'Analytics', path: '/analytics', icon: TrendingUp, roles: ['Financial Analyst', 'Fleet Manager'] }, 
  { label: 'Settings', path: '/settings', icon: Settings, roles: ['Fleet Manager'] },
];

export function Sidebar() {
  const { role, logout } = useAuthStore();
  const navigate = useNavigate();

  // Filter the navigation links based on the user's current role
  const authorizedLinks = NAV_ITEMS.filter(item => item.roles.includes(role || ''));

  const handleLogout = async () => {
    try {
      await logoutUser();
      logout(); // Clear local Zustand state
      navigate({ to: '/login' });
    } catch (error) {
      console.error("Failed to logout cleanly", error);
    }
  };

  return (
    <aside className="w-64 flex shrink-0 bg-card border-r border-border flex-col h-screen">
      <div className="h-16 flex items-center px-6 border-b border-border">
        <h1 className="text-xl font-bold text-card-foreground tracking-tight">TransitOps</h1>
      </div>
      
      <div className="p-4 mb-2">
        <div className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Active Role</div>
        <div className="text-sm font-medium text-primary">{role}</div>
      </div>

      <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
        {authorizedLinks.map((item) => (
          <Link 
            key={item.path} 
            to={item.path}
            className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground hover:bg-accent [&.active]:bg-primary/10 [&.active]:text-primary"
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t border-border">
        <Button variant="ghost" className="w-full justify-start text-muted-foreground hover:text-destructive" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Terminate Session
        </Button>
      </div>
    </aside>
  );
}