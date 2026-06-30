import React, { useState, useEffect } from 'react';
import { Menu, Sun, Moon, Sparkles } from 'lucide-react';
import NotificationsDropdown from './NotificationsDropdown';
import { Student, Task } from '../types';

interface HeaderProps {
  currentTab: string;
  user: Student | null;
  tasks: Task[];
  onOpenMobileSidebar: () => void;
  onTaskDeepLink?: (taskId: string) => void;
}

export default function Header({
  currentTab,
  user,
  tasks,
  onOpenMobileSidebar,
  onTaskDeepLink,
}: HeaderProps) {
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Initialize theme from localStorage or system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('stms_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (isDarkMode) {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('stms_theme', 'light');
      setIsDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.setItem('stms_theme', 'dark');
      setIsDarkMode(true);
    }
  };

  const formatTabTitle = (tab: string) => {
    switch (tab) {
      case 'dashboard':
        return "Student Dashboard";
      case 'tasks':
        return "Task Planner";
      case 'calendar':
        return "Academic Calendar";
      case 'profile':
        return "My Profile Settings";
      case 'admin':
        return "Admin Control Board";
      default:
        return "Task Management Portal";
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-950/85 backdrop-blur-md border-b border-gray-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between transition-colors duration-300 print:hidden">
      <div className="flex items-center gap-3">
        {/* Hamburger button for mobile */}
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-1.5 rounded-xl border border-gray-200 dark:border-slate-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
          aria-label="Open mobile menu"
          id="mobile-hamburger-btn"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Dynamic Screen Title */}
        <div>
          <h2 className="text-sm font-bold text-gray-900 dark:text-white transition-colors duration-300 flex items-center gap-1.5">
            {formatTabTitle(currentTab)}
            {currentTab === 'dashboard' && <Sparkles className="w-4.5 h-4.5 text-amber-500" />}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Dark Mode Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 text-gray-650 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-all focus:outline-none"
          aria-label="Toggle visual theme"
          id="theme-toggle-btn"
        >
          {isDarkMode ? (
            <Sun className="w-5 h-5 text-amber-500 animate-spin-slow" />
          ) : (
            <Moon className="w-5 h-5 text-slate-700 hover:rotate-12 transition-transform" />
          )}
        </button>

        {/* Notifications Dropdown (Students only or customized alerts) */}
        {!user?.isAdmin && (
          <NotificationsDropdown tasks={tasks} onTaskClick={onTaskDeepLink} />
        )}

        {/* User profile image bubble */}
        {user && (
          <div className="flex items-center gap-2 pl-2 border-l border-gray-200 dark:border-slate-800">
            <img
              src={user.profileImage || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`}
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-600/10 dark:ring-indigo-400/20"
              referrerPolicy="no-referrer"
            />
            <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 hidden sm:inline truncate max-w-[100px]">
              {user.name.split(' ')[0]}
            </span>
          </div>
        )}
      </div>
    </header>
  );
}
