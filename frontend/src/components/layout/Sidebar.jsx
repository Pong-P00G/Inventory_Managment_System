import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { toggleSidebar } from '../../store/slices/uiSlice';
import { logoutUser } from '../../store/slices/authSlice';
import {
  HomeIcon,
  CubeIcon,
  ClipboardDocumentCheckIcon,
  TagIcon,
  BuildingOfficeIcon,
  ChartBarIcon,
  UsersIcon,
  TruckIcon,
  UserGroupIcon,
  ShoppingCartIcon,
  ArrowRightStartOnRectangleIcon,
} from '@heroicons/react/24/outline';
import { hasRouteAccess, normalizeRole } from '../../routes/permission';

const Sidebar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { sidebarOpen } = useSelector((state) => state.ui);
  const userRole = normalizeRole(user?.role);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/login');
  };

  const navItems = [
      { name: 'Dashboard', path: '/dashboard', icon: HomeIcon, permissionKey: 'dashboard' },
      { name: 'Products', path: '/products', icon: CubeIcon, permissionKey: 'products' },
      { name: 'Stock', path: '/stock', icon: ClipboardDocumentCheckIcon, permissionKey: 'stock' },
    {
      name: 'Categories',
      path: '/categories',
      icon: TagIcon,
      permissionKey: 'categories',
    },
    {
      name: 'Suppliers',
      path: '/suppliers',
      icon: TruckIcon,
      permissionKey: 'suppliers',
    },
    {
      name: 'Customers',
      path: '/customers',
      icon: UserGroupIcon,
      permissionKey: 'customers',
    },
    {
      name: 'Orders',
      path: '/orders',
      icon: ShoppingCartIcon,
      permissionKey: 'orders',
    },
    {
      name: 'Warehouses',
      path: '/warehouses',
      icon: BuildingOfficeIcon,
      permissionKey: 'warehouses',
    },
    {
      name: 'Users',
      path: '/users',
      icon: UsersIcon,
      permissionKey: 'users',
    },
    { name: 'Reports', path: '/reports/inventory', icon: ChartBarIcon, permissionKey: 'reports' },
  ];

  return (
    <div
      className={`flex flex-col sidebar-shell min-h-screen relative overflow-hidden transition-[width,transform,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-[width] ${sidebarOpen ? 'w-72' : 'w-20'
        }`}
      data-sidebar-state={sidebarOpen ? 'expanded' : 'collapsed'}
    >
      {/* Enhanced Background Decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-30">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full blur-[110px] animate-pulse" style={{ backgroundColor: 'rgba(56, 189, 248, 0.28)', animationDuration: '8s' }}></div>
        <div className="absolute top-1/3 -left-20 h-56 w-56 rounded-full blur-[90px]" style={{ backgroundColor: 'rgba(99, 102, 241, 0.22)' }}></div>
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full blur-[80px] opacity-70" style={{ backgroundColor: 'rgba(16, 185, 129, 0.18)' }}></div>
      </div>
      <div className="absolute inset-[1px] border border-white/5 pointer-events-none" />
      {/* Logo Area */}
      <div
        onClick={() => dispatch(toggleSidebar())}
        className={`relative border-b border-white/5 flex items-center cursor-pointer ${sidebarOpen ? 'gap-4 p-6' : 'justify-center p-5'} z-10 transition-[padding,gap] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group`}>
        <div className={`${sidebarOpen ? 'w-12 h-12 rounded-2xl' : 'w-10 h-10 rounded-xl'} flex items-center justify-center shadow-2xl ring-1 ring-white/20 flex-shrink-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-6 group-hover:scale-110 icon-rotate-on-hover`}
          style={{ background: 'linear-gradient(135deg, #38bdf8, #2563eb 55%, #0f766e)' }}>
          <CubeIcon className={`${sidebarOpen ? 'w-7 h-7' : 'w-6 h-6'} text-white transition-transform duration-500`} />
        </div>
        <div
          className={`overflow-hidden transition-[max-width,opacity,transform] ease-[cubic-bezier(0.22,1,0.36,1)] ${sidebarOpen ? 'max-w-[180px] opacity-100 translate-x-0 duration-500 delay-100' : 'max-w-0 opacity-0 -translate-x-3 duration-300'}`}
          aria-hidden={!sidebarOpen}
        >
          <h1 className="text-2xl font-black tracking-tighter text-white whitespace-nowrap leading-none animate-slide-in">IMS<span className="text-primary"></span>PRO</h1>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] whitespace-nowrap text-cyan-100/50 mt-1 animate-slide-in" style={{ animationDelay: '0.1s' }}>Management Suite</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className={`relative flex-1 overflow-y-auto z-10 scrollbar-hide py-4 transition-[padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${sidebarOpen ? 'px-4 space-y-2' : 'px-3 space-y-4'}`}>
        <div
          className={`mb-4 overflow-hidden px-2 transition-[max-height,opacity] ease-[cubic-bezier(0.22,1,0.36,1)] ${sidebarOpen ? 'max-h-10 opacity-100 duration-500 delay-150' : 'max-h-0 opacity-0 duration-200'}`}
          aria-hidden={!sidebarOpen}
        >
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-white/20">Main Menu</span>
        </div>
        {navItems.map((item) => {
          if (item.permissionKey && !hasRouteAccess(item.permissionKey, userRole)) return null;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `group flex items-center transition-[transform,background-color,color,box-shadow,border-radius,padding,width,height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] relative sidebar-menu-item ${sidebarOpen ? 'px-4 py-3.5 rounded-2xl' : 'mx-auto h-12 w-12 justify-center rounded-xl'} ${isActive
                  ? 'text-white shadow-[0_18px_40px_-18px_rgba(0,0,0,0.55)] active'
                  : 'text-slate-200/65 hover:text-white hover:bg-white/[0.05]'
                }`
              }
              style={({ isActive }) => isActive ? {
                background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 48%, #0f766e 100%)',
              } : {}}
            >
              <item.icon
                className={`flex-shrink-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${sidebarOpen ? 'mr-4 h-5 w-5' : 'h-6 w-6'} group-hover:scale-110 group-[.active]:scale-110 icon-rotate-on-hover`}
                aria-hidden="true"
              />
              <span
                className={`overflow-hidden text-sm font-bold tracking-wide whitespace-nowrap transition-[max-width,opacity,transform] ease-[cubic-bezier(0.22,1,0.36,1)] ${sidebarOpen ? 'max-w-[140px] opacity-100 translate-x-0 duration-500 delay-100' : 'max-w-0 opacity-0 -translate-x-2 duration-200'}`}
                aria-hidden={!sidebarOpen}
              >
                {item.name}
              </span>

              {/* Enhanced Tooltip for collapsed mode */}
              {!sidebarOpen && (
                <div className="absolute left-full ml-6 px-4 py-3 bg-slate-900/95 backdrop-blur-md text-white text-xs font-bold rounded-2xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50 whitespace-nowrap border border-white/10 -translate-x-2 group-hover:translate-x-0 pointer-events-none animate-fade-scale">
                  {item.name}
                  <div className="absolute top-1/2 -left-1.5 -mt-1.5 border-[6px] border-transparent border-r-slate-900/95"></div>
                </div>
              )}

              {/* Active Indicator Line */}
              {sidebarOpen && (
                <div className="absolute left-0 w-1 bg-white rounded-full transition-all duration-500 h-0 group-[.active]:h-4 group-[.active]:opacity-100 opacity-0"></div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer / Version */}
      <div
        className={`relative border-t border-white/5 z-10 overflow-hidden transition-[max-height,opacity,padding] ease-[cubic-bezier(0.22,1,0.36,1)] ${sidebarOpen ? 'max-h-48 opacity-100 p-6 duration-500 delay-150' : 'max-h-0 opacity-0 px-0 py-0 duration-200'}`}
        aria-hidden={!sidebarOpen}
      >
        <div className="flex flex-col gap-5">
          {/* Version Info */}
          <div className="flex items-center justify-between animate-fade-scale" style={{ animationDelay: '0.1s' }}>
            <div className="flex flex-col">
              <span className="text-[10px] font-black uppercase tracking-widest text-white/20">Version</span>
                <span className="text-[11px] font-bold text-cyan-100/40">1.0.0.42</span>
              </div>
              <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full animate-ping" style={{ backgroundColor: '#38bdf8' }}></div>
              </div>
            </div>

          {/* Logout Button with Enhanced Animation */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-all duration-300 border border-red-500/20 hover:border-red-500/40 group sidebar-item-hover animate-fade-scale"
            style={{ animationDelay: '0.2s' }}
            title="Logout">
            <ArrowRightStartOnRectangleIcon className="w-5 h-5 flex-shrink-0 icon-rotate-on-hover transition-transform duration-300 group-hover:translate-x-1" />
            <span className="text-sm font-bold">Logout</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
