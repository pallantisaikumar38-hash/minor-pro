import React from 'react';
import { LayoutDashboard, CheckSquare, Calendar, User, ShieldAlert, LogOut, BookOpen, Menu, X } from 'lucide-react';
import { Student } from '../types';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: any) => void;
  user: Student | null;
  onLogout: () => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export default function Sidebar({
  currentTab,
  setCurrentTab,
  user,
  onLogout,
  isOpen,
  setIsOpen,
}: SidebarProps) {
  
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tasks', label: 'My Tasks', icon: CheckSquare },
    { id: 'calendar', label: 'Calendar View', icon: Calendar },
    { id: 'profile', label: 'My Profile', icon: User },
  ];

  const handleTabClick = (tabId: string) => {
    setCurrentTab(tabId);
    setIsOpen(false); // Close mobile sidebar drawer on tap
  };

  const navContent = (
    <div className="flex flex-col h-full bg-slate-900 text-white border-r border-slate-800">
      {/* Brand Logo Header */}
      <div className="flex items-center gap-2.5 px-6 py-5 border-b border-slate-850">
        <div className="p-1.5 bg-indigo-600 rounded-lg text-white">
          <BookOpen className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-sm font-black tracking-wide bg-gradient-to-r from-indigo-200 to-indigo-400 bg-clip-text text-transparent">
            STMS PORTAL
          </h1>
          <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider">
            Task Management
          </p>
        </div>
      </div>

      {/* User Quick Info */}
      {user && (
        <div className="px-5 py-4 border-b border-slate-850 bg-slate-950/20 flex items-center gap-3">
          <img
            src={user.profileImage || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`}
            alt={user.name}
            className="w-9 h-9 rounded-full object-cover border border-slate-800 bg-slate-800"
            referrerPolicy="no-referrer"
          />
          <div className="min-w-0">
            <p className="text-xs font-bold truncate text-gray-200">{user.name}</p>
            <p className="text-[10px] font-medium text-gray-500 truncate mt-0.5">
              {user.isAdmin ? 'System Administrator' : `${user.department}`}
            </p>
          </div>
        </div>
      )}

      {/* Navigation Tabs */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleTabClick(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer group
                ${isActive
                  ? 'bg-indigo-650 text-white shadow-md shadow-indigo-600/10'
                  : 'text-gray-400 hover:text-white hover:bg-slate-800/40'}
              `}
              id={`sidebar-tab-${item.id}`}
            >
              <Icon className={`w-4.5 h-4.5 shrink-0 transition-colors ${isActive ? 'text-white' : 'text-gray-500 group-hover:text-gray-300'}`} />
              {item.label}
            </button>
          );
        })}

        {/* Admin Tab (Rendered conditionally) */}
        {user?.isAdmin && (
          <div className="pt-4 mt-4 border-t border-slate-850">
            <span className="px-4 text-[9px] font-bold text-gray-500 uppercase tracking-widest block mb-2">
              Management
            </span>
            <button
              onClick={() => handleTabClick('admin')}
              className={`w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer group
                ${currentTab === 'admin'
                  ? 'bg-indigo-650 text-white shadow-md shadow-indigo-600/10'
                  : 'text-gray-400 hover:text-white hover:bg-slate-800/40'}
              `}
              id="sidebar-tab-admin"
            >
              <ShieldAlert className="w-4.5 h-4.5 shrink-0 text-amber-500" />
              Admin Panel
            </button>
          </div>
        )}
      </nav>

      {/* Logout Action Footer */}
      <div className="p-3 border-t border-slate-850">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-bold text-rose-400 hover:text-white hover:bg-rose-950/20 rounded-xl transition-all cursor-pointer"
          id="sidebar-logout-btn"
        >
          <LogOut className="w-4.5 h-4.5 shrink-0 text-rose-500" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar Layout (hidden on mobile) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 h-screen shrink-0 sticky top-0">
        {navContent}
      </aside>

      {/* Mobile Drawer Slide-Out Menu */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Overlay mask */}
          <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs" onClick={() => setIsOpen(false)}></div>
          
          {/* Slider menu content */}
          <div className="relative w-64 max-w-xs h-full bg-slate-900 animate-in slide-in-from-left duration-200">
            {navContent}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-4 -right-12 p-2 rounded-xl bg-slate-900 text-white border border-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
