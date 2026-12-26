import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import OnlineIndicator from './OnlineIndicator';
import { 
  ShoppingCart, 
  CalendarClock, 
  Package, 
  Receipt, 
  BarChart3, 
  Users, 
  LogOut,
  Flower2,
  Menu,
  X,
  ChevronRight
} from 'lucide-react';
import { useState, useEffect } from 'react';

const navItems = [
  { to: '/', icon: ShoppingCart, label: 'Sales', roles: ['owner', 'staff'] },
  { to: '/orders', icon: CalendarClock, label: 'Orders', roles: ['owner', 'staff'] },
  { to: '/inventory', icon: Package, label: 'Inventory', roles: ['owner', 'staff'] },
  { to: '/expenses', icon: Receipt, label: 'Expenses', roles: ['owner'] },
  { to: '/reports', icon: BarChart3, label: 'Reports', roles: ['owner'] },
];

export default function Layout() {
  const { userProfile, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to sign out?')) {
      await logout();
      navigate('/login');
    }
  };

  const filteredNav = navItems.filter(item => 
    item.roles.includes(userProfile?.role || 'staff')
  );

  // Bottom nav shows first 4 items
  const bottomNav = filteredNav.slice(0, 4);

  return (
    <div className="h-full min-h-screen bg-cream flex flex-col lg:flex-row">
      {/* ========== DESKTOP SIDEBAR ========== */}
      <aside className="hidden lg:flex lg:flex-col lg:w-[260px] bg-white border-r border-sage-100/80 shadow-soft shrink-0">
        {/* Brand */}
        <div className="px-6 py-6 border-b border-sage-100/80">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-sage-50 border border-sage-100 flex items-center justify-center">
              <Flower2 className="w-5.5 h-5.5 text-sage-500" strokeWidth={1.5} />
            </div>
            <div>
              <h1 className="font-semibold text-charcoal tracking-tight">Bloom & Petal</h1>
              <p className="text-xs text-sage-500 mt-0.5">Point of Sale</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {filteredNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-[14px] font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-sage-100 text-sage-700 shadow-sm'
                    : 'text-charcoal/80 hover:bg-sage-50 hover:text-charcoal'
                }`
              }
            >
              <item.icon className="w-[18px] h-[18px]" strokeWidth={1.75} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* User + Logout */}
        <div className="p-4 border-t border-sage-100/80">
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-charcoal truncate">
                {userProfile?.name || 'User'}
              </p>
              <p className="text-xs text-sage-500 capitalize mt-0.5">
                {userProfile?.role || 'staff'}
              </p>
            </div>
            <OnlineIndicator />
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-sm text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      {/* ========== MAIN AREA ========== */}
      <div className="flex-1 flex flex-col min-h-0 min-w-0">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-sage-100/80 px-4 h-14 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sage-50 flex items-center justify-center">
              <Flower2 className="w-4 h-4 text-sage-500" strokeWidth={1.5} />
            </div>
            <span className="font-semibold text-charcoal tracking-tight">Bloom & Petal</span>
          </div>
          <div className="flex items-center gap-2">
            <OnlineIndicator />
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 -mr-1 rounded-xl hover:bg-sage-50 transition-colors"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5 text-charcoal" />
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            <div 
              className="absolute inset-0 bg-black/25 backdrop-blur-[2px]"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="absolute right-0 top-0 bottom-0 w-[280px] bg-white shadow-2xl flex flex-col animate-[slideIn_0.2s_ease-out]">
              <div className="px-5 h-14 border-b border-sage-100 flex items-center justify-between shrink-0">
                <span className="font-semibold text-charcoal">Menu</span>
                <button 
                  onClick={() => setMobileMenuOpen(false)} 
                  className="p-2 -mr-2 rounded-xl hover:bg-sage-50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
                {filteredNav.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `flex items-center justify-between px-4 py-3.5 rounded-xl text-[15px] font-medium ${
                        isActive ? 'bg-sage-100 text-sage-700' : 'text-charcoal'
                      }`
                    }
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="w-5 h-5" strokeWidth={1.75} />
                      {item.label}
                    </div>
                    <ChevronRight className="w-4 h-4 text-sage-300" />
                  </NavLink>
                ))}
              </nav>

              <div className="p-4 border-t border-sage-100 shrink-0">
                <div className="flex items-center justify-between mb-3 px-1">
                  <div>
                    <p className="text-sm font-medium">{userProfile?.name}</p>
                    <p className="text-xs text-sage-500 capitalize">{userProfile?.role}</p>
                  </div>
                  <OnlineIndicator />
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Page content */}
        <main className="flex-1 overflow-auto pb-[72px] lg:pb-0">
          <div className="fade-in h-full">
            <Outlet />
          </div>
        </main>

        {/* ========== MOBILE BOTTOM NAV ========== */}
        <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-sage-100/80 px-1 pt-1.5 pb-1.5 flex justify-around z-30 safe-area-pb">
          {bottomNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl min-w-[64px] transition-colors ${
                  isActive ? 'text-sage-600' : 'text-gray-400'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className={`p-1 rounded-lg ${isActive ? 'bg-sage-100' : ''}`}>
                    <item.icon className="w-5 h-5" strokeWidth={isActive ? 2 : 1.75} />
                  </div>
                  <span className="text-[10px] font-medium leading-none">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <style>{`
        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
      `}</style>
    </div>
  );
}
