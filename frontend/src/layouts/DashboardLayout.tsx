import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  PackagePlus, 
  Search, 
  ArrowRightLeft, 
  Truck, 
  History, 
  Boxes, 
  LogOut,
  Menu,
  X,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../utils/cn';

const SidebarItem = ({ to, icon: Icon, label, disabled = false }: { to: string, icon: any, label: string, disabled?: boolean }) => (
  <NavLink
    to={to}
    className={({ isActive }) => cn(
      "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200",
      isActive 
        ? "bg-slate-900 text-white shadow-lg" 
        : "text-slate-500 hover:bg-slate-100 hover:text-slate-900",
      disabled && "opacity-50 pointer-events-none"
    )}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </NavLink>
);

export const DashboardLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      // Fallback redirect if error occurs
      navigate('/login');
    }
  };

  const menuItems: { to: string, icon: any, label: string, roles?: string[] }[] = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/products', icon: Boxes, label: 'Product Inventory' },
    { to: '/register', icon: PackagePlus, label: 'Register Product', roles: ['MANUFACTURER', 'ADMIN'] },
    { to: '/track', icon: Search, label: 'Track Product' },
    { to: '/transfer', icon: ArrowRightLeft, label: 'Ownership Transfer' },
    { to: '/shipment', icon: Truck, label: 'Update Status', roles: ['DISTRIBUTOR', 'RETAILER', 'ADMIN'] },
    { to: '/history', icon: History, label: 'Blockchain Ledger' },
  ];

  const filteredItems = menuItems.filter(item => 
    !item.roles || (user && item.roles.includes(user.role))
  );

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-slate-200 p-6 fixed h-full z-20">
        <div className="flex items-center gap-2 mb-10 px-2 transition-transform hover:scale-105 duration-300">
          <img src="/logo-full-flat.svg" alt="ChainSync Logo" className="h-10 w-auto" />
        </div>

        <nav className="flex-1 space-y-2">
          {filteredItems.map(item => (
            <SidebarItem key={item.to} {...item} />
          ))}
        </nav>

        <div className="mt-auto border-t border-slate-100 pt-6">
          <div className="flex items-center gap-3 px-4 py-3 mb-4 bg-slate-50 rounded-xl">
            <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center font-bold text-slate-600">
              {user?.username?.[0]?.toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate uppercase">{user?.username}</p>
              <p className="text-xs text-slate-500 truncate">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-3 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 relative min-h-screen">
        {/* Top Nav - Mobile */}
        <header className="lg:hidden bg-white border-bottom border-slate-200 p-4 sticky top-0 z-30 flex items-center justify-between">
          <div className="flex items-center gap-2">
             <img src="/logo-full-flat.svg" alt="ChainSync Logo" className="h-8 w-auto" />
          </div>
          <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-slate-600">
             {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </header>

        {/* Mobile Sidebar Overlay */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileMenuOpen(false)}
                className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed inset-y-0 left-0 w-64 bg-white z-50 p-6 flex flex-col shadow-2xl lg:hidden"
              >
                <div className="flex items-center gap-2 mb-10 px-2">
                  <img src="/logo-full-flat.svg" alt="ChainSync Logo" className="h-10 w-auto" />
                </div>
                <nav className="flex-1 space-y-2">
                  {filteredItems.map(item => (
                    <SidebarItem key={item.to} {...item} />
                  ))}
                </nav>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <div className="p-6 md:p-10 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};
