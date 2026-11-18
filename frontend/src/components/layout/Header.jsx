import React, { useState } from 'react';
import {
  Search,
  Bell,
  Sun,
  Moon,
  User,
  LogOut,
  ChevronDown,
  ShieldCheck,
  CheckCircle,
  Clock,
  Sparkles
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotification } from '../../context/NotificationContext';
import { cn } from '../../utils/cn';

export function Header({ isCollapsed }) {
  const { user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { unreadCount, setUnreadCount } = useNotification();

  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  // Demo Notification Drawer Items
  const sampleNotifications = [
    {
      id: 1,
      title: 'Autonomous Exam Schedule Published',
      message: 'End-semester autonomous exam timetable for Nov/Dec 2026 is published.',
      time: '10 mins ago',
      type: 'exam',
      unread: true,
    },
    {
      id: 2,
      title: 'Attendance Shortage Alert Triggered',
      message: '4 students in CS Section A dipped below the 75% attendance threshold.',
      time: '1 hour ago',
      type: 'attendance',
      unread: true,
    },
    {
      id: 3,
      title: 'Predictive Academic Risk Model Updated',
      message: 'RandomForest risk classifier retrained with 97.58% accuracy.',
      time: '3 hours ago',
      type: 'ai',
      unread: true,
    },
  ];

  return (
    <header
      className={cn(
        'sticky top-0 z-20 h-16 transition-all duration-300 ease-in-out',
        'glass-panel border-b border-slate-200/80 dark:border-slate-800/80',
        'flex items-center justify-between px-6',
        isCollapsed ? 'ml-20' : 'ml-64'
      )}
    >
      {/* Search Input Bar */}
      <div className="flex items-center gap-3 w-72 sm:w-80">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search students, faculty, courses, transactions..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-900/60 pl-10 pr-10 py-2 text-xs sm:text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-colors"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-[10px] font-mono text-slate-400">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Central Institutional Identity Ribbon with PSG PTC Crest */}
      <div className="hidden lg:flex items-center gap-2.5 px-3.5 py-1.5 rounded-2xl bg-[#09122b] border border-blue-500/30 shadow-md">
        <div className="w-8 h-8 rounded-xl bg-white p-0.5 border border-blue-900/30 shadow-xs shrink-0 flex items-center justify-center overflow-hidden">
          <img
            src="/psg-ptc-logo.png"
            alt="PSG PTC Logo"
            className="w-full h-full object-contain"
          />
        </div>
        <div className="leading-tight text-left">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-black text-white tracking-tight font-sans">
              PSG Polytechnic College
            </span>
            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-blue-600 text-white border border-blue-400/40">
              Autonomous
            </span>
          </div>
          <span className="text-[10px] text-slate-300 font-medium block">
            Knowledge and Service &bull; Estd. 1939 &bull; Coimbatore
          </span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Theme Mode Switcher */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-850 text-slate-600 dark:text-slate-300 hover:text-brand-500 hover:border-brand-500 transition-all duration-150"
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle Theme"
        >
          {isDark ? (
            <Sun className="w-4 h-4 text-amber-400 rotate-0 transition-transform duration-300" />
          ) : (
            <Moon className="w-4 h-4 text-slate-600 rotate-0 transition-transform duration-300" />
          )}
        </button>

        {/* Live Notification Bell with Dropdown */}
        <div className="relative">
          <button
            onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
            className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-850 text-slate-600 dark:text-slate-300 hover:text-brand-500 hover:border-brand-500 transition-all duration-150"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center font-mono animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {notifDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-dark shadow-2xl p-4 z-50 animate-slide-down">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800/80">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 font-mono">
                    System Circulars & Alerts
                  </h4>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-500 font-mono">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={() => setUnreadCount(0)}
                    className="text-[11px] text-brand-600 dark:text-brand-400 hover:underline font-medium"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-72 overflow-y-auto my-2">
                {sampleNotifications.map((n) => (
                  <div
                    key={n.id}
                    className="py-3 px-1 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 rounded-lg transition-colors cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {n.title}
                      </p>
                      <span className="text-[10px] text-slate-400 shrink-0 font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {n.time}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      {n.message}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 text-center">
                <a
                  href="/notifications"
                  className="text-xs text-brand-600 dark:text-brand-400 font-semibold hover:underline"
                >
                  View full announcement center &rarr;
                </a>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Avatar with Dropdown */}
        <div className="relative">
          <button
            onClick={() => setUserDropdownOpen(!userDropdownOpen)}
            className="flex items-center gap-3 p-1.5 pr-3 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-850 hover:border-brand-500 transition-all duration-150"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-sm">
              {user?.firstName?.[0] || 'U'}
              {user?.lastName?.[0] || ''}
            </div>

            <div className="hidden md:block text-left leading-tight">
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                {user?.firstName} {user?.lastName}
              </span>
              <span className="text-[10px] font-semibold text-brand-600 dark:text-brand-400 uppercase tracking-wider block font-mono">
                {user?.role}
              </span>
            </div>

            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block shrink-0" />
          </button>

          {userDropdownOpen && (
            <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-dark shadow-2xl p-2 z-50 animate-slide-down">
              <div className="px-3 py-2.5 border-b border-slate-100 dark:border-slate-800/80">
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-mono">
                  {user?.email}
                </p>
                <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 text-[10px] font-bold font-mono">
                  <ShieldCheck className="w-3 h-3" />
                  {user?.role}
                </div>
              </div>

              <div className="py-1">
                <a
                  href="/profile"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  <span>My Profile & Settings</span>
                </a>
                <a
                  href="/ai-assistant"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950/30 transition-colors font-medium"
                >
                  <Sparkles className="w-4 h-4 text-teal-400" />
                  <span>AI Academic Co-Pilot</span>
                </a>
              </div>

              <div className="pt-1 border-t border-slate-100 dark:border-slate-800/80">
                <button
                  onClick={logout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out Session</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;

