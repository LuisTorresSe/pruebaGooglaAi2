import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { 
  HeartPulse, 
  Menu, 
  ChevronDown, 
  ChevronUp,
  Settings
} from 'lucide-react';
import { LogoINSN } from '../brand/LogoINSN';
import { menuConfig, MenuItem } from './menuConfig';

export const MainLayout = () => {
  const location = useLocation();
  const [desktopSidebarOpen, setDesktopSidebarOpen] = useState(true);
  const [openSubmenus, setOpenSubmenus] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    // Automatically open parent if any subitem matches current URL on init
    menuConfig.forEach(cat => {
      cat.items.forEach(item => {
        if (item.subItems?.some(sub => window.location.pathname === sub.path)) {
          initial[item.title] = true;
        }
      });
    });
    // Fallback: Default to open Hospitalizados if pathname contains '/hospitalizados'
    if (window.location.pathname.includes('/hospitalizados')) {
      initial['Hospitalizados'] = true;
    }
    return initial;
  });

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Synced auto-open of submenus when navigation happens externally
  useEffect(() => {
    menuConfig.forEach(cat => {
      cat.items.forEach(item => {
        if (item.subItems?.some(sub => location.pathname === sub.path)) {
          setOpenSubmenus(prev => ({ ...prev, [item.title]: true }));
        }
      });
    });
  }, [location.pathname]);

  const toggleSubmenu = (title: string) => {
    setOpenSubmenus(prev => ({
      ...prev,
      [title]: !prev[title]
    }));
  };

  const renderSidebarContent = () => {
    return (
      <div className="flex flex-col h-full bg-slate-50/15">
        {/* Sidebar Brand Header */}
        <div className="h-16 flex items-center px-4.5 border-b border-slate-200/60 shrink-0">
          <LogoINSN variant="full" logoSize="sm" />
        </div>
        
        {/* Menu Categories list */}
        <div className="px-3 py-6 flex-1 overflow-y-auto space-y-7">
          {menuConfig.map((category) => (
            <div key={category.categoryName} className="space-y-1">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 px-3">
                {category.categoryName}
              </div>
              
              {category.items.map((item) => {
                const IconComponent = item.icon;
                const hasSubItems = !!item.subItems;
                const isSubOpen = !!openSubmenus[item.title];
                const isParentActive = item.subItems?.some(sub => location.pathname === sub.path);
                
                if (hasSubItems) {
                  return (
                    <div key={item.title} className="space-y-1">
                      <button
                        onClick={() => toggleSubmenu(item.title)}
                        className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-semibold rounded-xl transition-all border-l-3 ${
                          isParentActive 
                            ? 'bg-hospital-blue/10 text-hospital-blue border-hospital-blue font-bold shadow-xs' 
                            : 'hover:bg-slate-100/50 text-slate-600 hover:text-slate-900 border-transparent'
                        }`}
                      >
                        <div className="flex items-center">
                          <IconComponent className={`w-4.5 h-4.5 mr-3 transition-colors ${isParentActive ? 'text-hospital-blue' : 'text-slate-400'}`} />
                          <span className="font-sans font-semibold">{item.title}</span>
                        </div>
                        {isSubOpen ? (
                          <ChevronUp className="w-4 h-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-400" />
                        )}
                      </button>
                      
                      {isSubOpen && (
                        <div className="pl-4.5 space-y-1.5 transition-all duration-300 relative border-l border-slate-100 ml-5 mt-1">
                          {item.subItems?.map((subItem) => (
                            <NavLink
                              key={subItem.path}
                              to={subItem.path}
                              onClick={() => setMobileMenuOpen(false)}
                              className={({ isActive }) => `flex items-center pl-6 pr-3 py-2 text-xs font-semibold rounded-lg transition-all border-l-2 relative ${
                                isActive 
                                  ? 'text-hospital-blue bg-hospital-blue/10 font-bold border-hospital-blue' 
                                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100 border-transparent'
                              }`}
                            >
                              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-slate-200" />
                              {subItem.title}
                            </NavLink>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }
                
                return (
                  <NavLink
                    key={item.path}
                    to={item.path || '#'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) => `flex items-center px-3 py-2.5 text-sm font-semibold rounded-xl transition-colors border-l-3 ${
                      isActive 
                        ? 'bg-hospital-blue/10 text-hospital-blue border-hospital-blue font-bold shadow-xs' 
                        : 'hover:bg-slate-100/50 text-slate-600 hover:text-slate-900 border-transparent'
                    }`}
                  >
                    <IconComponent className="w-4.5 h-4.5 mr-3 transition-colors text-slate-400" />
                    <span className="font-sans font-semibold">{item.title}</span>
                  </NavLink>
                );
              })}
            </div>
          ))}
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-100/60 shrink-0 bg-slate-50/50">
          <NavLink
            to="/ajustes"
            onClick={() => setMobileMenuOpen(false)}
            className={({ isActive }) => `flex items-center px-3 py-2 text-xs font-semibold rounded-xl transition-colors ${
              isActive ? 'bg-slate-100 text-slate-900 font-bold' : 'hover:bg-slate-100/50 text-slate-500 hover:text-slate-900'
            }`}
          >
            <Settings className="w-4 h-4 mr-2.5 text-slate-450" />
            <span>Configuración</span>
          </NavLink>
          <div className="mt-3 flex items-center p-3 gap-3 bg-white border border-slate-100 rounded-2xl shadow-xs relative">
             <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-hospital-purple to-hospital-magenta flex items-center justify-center text-white font-extrabold text-xs shadow-md shadow-hospital-purple/10">
                EV
             </div>
             <div>
               <div className="text-slate-900 font-bold text-sm tracking-tight">Dra. E. Vargas</div>
               <div className="text-slate-400 text-[10px] font-bold tracking-wide uppercase">Cuerpo de Pediatría</div>
             </div>
             {/* Small live doctor status green indicator */}
             <div className="absolute top-2.5 right-2 w-2 h-2 rounded-full bg-emerald-500 border border-white animate-pulse" />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex overflow-x-hidden">
      {/* Sidebar for Desktop - Hidden on print */}
      <aside className={`bg-white text-slate-700 hidden md:flex flex-col no-print fixed inset-y-0 left-0 z-25 border-r border-slate-200 transition-all duration-300 ${
        desktopSidebarOpen ? 'w-64 translate-x-0' : 'w-64 -translate-x-full'
      }`}>
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Overlay with backdrop */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden no-print">
          <div 
            className="fixed inset-0 bg-slate-600 bg-opacity-75 transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
          ></div>
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-white transition-all transform duration-300 ease-in-out">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <button
                type="button"
                className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="sr-only">Cerrar menu</span>
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${
        desktopSidebarOpen ? 'md:pl-64' : 'md:pl-0'
      }`}>
        {/* Top Navbar for Mobile/General - Hidden on print */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 sm:px-6 lg:px-8 no-print shrink-0 sticky top-0 z-20 relative">
          {/* Subtle Brand Color Bar */}
          <div className="absolute top-0 left-0 w-full h-1 flex opacity-80">
            <div className="h-full flex-1 bg-hospital-green"></div>
            <div className="h-full flex-1 bg-hospital-yellow"></div>
            <div className="h-full flex-1 bg-hospital-blue"></div>
            <div className="h-full flex-1 bg-hospital-purple"></div>
            <div className="h-full flex-1 bg-hospital-magenta"></div>
          </div>

          {/* Left panel options: Menu Toggles */}
          <div className="flex items-center gap-3">
            {/* Mobile Toggle */}
            <div className="flex items-center md:hidden mt-1">
              <button 
                onClick={() => setMobileMenuOpen(true)}
                className="p-2 -ml-2 rounded-md hover:bg-slate-50 text-slate-600 transition-colors"
              >
                <Menu className="w-6 h-6" />
              </button>
              <div className="ml-3 flex items-center">
                <LogoINSN variant="compact" logoSize="sm" />
              </div>
            </div>

            {/* Desktop Toggle Button */}
            <div className="hidden md:flex items-center gap-2 mt-1">
              <button
                onClick={() => setDesktopSidebarOpen(!desktopSidebarOpen)}
                className="group flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition-all font-bold text-xs cursor-pointer shadow-xs active:scale-98"
                title={desktopSidebarOpen ? "Ocultar menú lateral" : "Mostrar menú lateral"}
              >
                <Menu className="w-4 h-4 text-slate-400 group-hover:text-hospital-blue transition-colors" />
                <span>{desktopSidebarOpen ? "Ocultar menú" : "Mostrar menú"}</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="text-right hidden sm:block">
               <div className="text-xs font-medium text-slate-500">{new Date().toLocaleDateString('es-PE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
            </div>
            <button className="relative p-2 rounded-full hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-colors">
              <span className="sr-only">Notificaciones</span>
              <svg className="h-6 w-6 text-slate-500" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
              </svg>
              <div className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-hospital-magenta rounded-full border-2 border-white"></div>
            </button>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-auto bg-slate-50 w-full p-0">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
