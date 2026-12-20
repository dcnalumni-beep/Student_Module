import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  Sun,
  Moon,
  User,
  LogOut,
  ChevronDown,
  ShieldCheck,
  Clock,
  Sparkles,
  Menu,
  ArrowRight,
  Settings,
  X
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useNotification } from '../../context/NotificationContext';
import { NAVIGATION_GROUPS } from './Sidebar';
import { masterStudentsList } from '../../features/students/studentsComparisonData';
import { cn } from '../../utils/cn';

export function Header({ isCollapsed, onOpenMobileMenu }) {
  const navigate = useNavigate();
  const { user, logout, hasRole } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { unreadCount, setUnreadCount } = useNotification();

  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const searchRef = useRef(null);
  const searchContainerRef = useRef(null);
  const notifContainerRef = useRef(null);
  const userContainerRef = useRef(null);

  // Keyboard shortcut Cmd/Ctrl + K for quick search focus
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === 'Escape') {
        setSearchFocused(false);
        setNotifDropdownOpen(false);
        setUserDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close popovers on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
      if (notifContainerRef.current && !notifContainerRef.current.contains(e.target)) {
        setNotifDropdownOpen(false);
      }
      if (userContainerRef.current && !userContainerRef.current.contains(e.target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Filtered Quick-Jump Navigation & Student matches
  const quickResults = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return { modules: [], students: [] };

    const modules = NAVIGATION_GROUPS.flatMap((g) =>
      g.items
        .filter((item) => item.roles.includes('*') || hasRole(item.roles))
        .map((item) => ({ ...item, group: g.title }))
    )
      .filter((m) => m.label.toLowerCase().includes(q) || m.group.toLowerCase().includes(q))
      .slice(0, 5);

    const students = hasRole(['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'ADMINISTRATIVE_STAFF'])
      ? masterStudentsList
          .filter(
            (s) =>
              s.name.toLowerCase().includes(q) ||
              s.usn.toLowerCase().includes(q) ||
              s.dept.toLowerCase().includes(q)
          )
          .slice(0, 4)
      : [];

    return { modules, students };
  }, [searchTerm, hasRole]);

  const sampleNotifications = [
    {
      id: 1,
      title: 'Autonomous Exam Schedule Published',
      message: 'End-semester autonomous exam timetable for Nov/Dec 2026 is published.',
      time: '10 mins ago',
    },
    {
      id: 2,
      title: 'Attendance Shortage Alert Triggered',
      message: '4 students in CSE Section A dipped below the 75% attendance threshold.',
      time: '1 hour ago',
    },
    {
      id: 3,
      title: 'Predictive Academic Risk Model Updated',
      message: 'Risk classification run completed across active student cohorts.',
      time: '3 hours ago',
    },
  ];

  const handleSelectResult = (path) => {
    setSearchTerm('');
    setSearchFocused(false);
    navigate(path);
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-20 h-14 transition-all duration-200 ease-in-out',
        'bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800',
        'flex items-center justify-between gap-4 px-4 sm:px-6',
        isCollapsed ? 'lg:ml-16' : 'lg:ml-64'
      )}
    >
      {/* Left: Mobile Drawer Button + Functional Quick Jump Search */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          aria-label="Open navigation menu"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div ref={searchContainerRef} className="relative w-full">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            ref={searchRef}
            type="text"
            value={searchTerm}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setSearchFocused(true);
            }}
            placeholder="Search modules, students, or USN..."
            aria-label="Quick search modules and students"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 pl-9 pr-14 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-colors"
          />
          {searchTerm ? (
            <button
              type="button"
              onClick={() => setSearchTerm('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
              aria-label="Clear search"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-block absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[10px] font-mono text-slate-400">
              ⌘K
            </kbd>
          )}

          {/* Quick Jump Dropdown */}
          {searchFocused && searchTerm.trim() && (
            <div className="absolute left-0 right-0 mt-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg p-2 z-50 space-y-2">
              {quickResults.modules.length === 0 && quickResults.students.length === 0 ? (
                <p className="px-3 py-3 text-xs text-slate-500 text-center">
                  No matching modules or student records for &quot;{searchTerm}&quot;
                </p>
              ) : (
                <>
                  {quickResults.modules.length > 0 && (
                    <div>
                      <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Modules
                      </p>
                      {quickResults.modules.map((m) => {
                        const ModIcon = m.icon;
                        return (
                          <button
                            key={m.path}
                            type="button"
                            onClick={() => handleSelectResult(m.path)}
                            className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            <span className="flex items-center gap-2 font-medium">
                              <ModIcon className="w-3.5 h-3.5 text-slate-400" />
                              {m.label}
                            </span>
                            <ArrowRight className="w-3 h-3 text-slate-400" />
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {quickResults.students.length > 0 && (
                    <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                      <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Students
                      </p>
                      {quickResults.students.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => handleSelectResult(`/students/${s.id}`)}
                          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                          <span className="flex items-center gap-2 truncate">
                            <span className="font-mono text-[11px] font-semibold text-brand-600 dark:text-brand-400">
                              {s.usn}
                            </span>
                            <span className="font-medium truncate">{s.name}</span>
                          </span>
                          <span className="text-[11px] text-slate-400 shrink-0">{s.dept}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Controls: Academic Term Context + Theme + Notifications + Account */}
      <div className="flex items-center gap-2.5">
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0F172A] text-white dark:bg-slate-800 border border-[#0F172A] dark:border-slate-700 text-xs sm:text-sm">
          <span className="font-semibold">AY 2026–27</span>
          <span className="text-slate-400">&bull;</span>
          <span className="text-slate-300">Odd Semester</span>
        </div>

        {/* Theme Mode Switcher */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle Theme"
        >
          {isDark ? (
            <Sun className="w-4 h-4 text-amber-500" />
          ) : (
            <Moon className="w-4 h-4 text-slate-600" />
          )}
        </button>

        {/* Notifications Dropdown */}
        <div ref={notifContainerRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifDropdownOpen(!notifDropdownOpen);
              setUserDropdownOpen(false);
            }}
            className="relative p-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center font-mono">
                {unreadCount}
              </span>
            )}
          </button>

          {notifDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-dark shadow-lg p-3.5 z-50">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-800 dark:text-slate-100">
                    Circulars & Alerts
                  </h4>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 font-mono">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setUnreadCount(0)}
                    className="text-[11px] text-brand-600 dark:text-brand-400 hover:underline font-medium"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto my-1.5">
                {sampleNotifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      setNotifDropdownOpen(false);
                      navigate('/notifications');
                    }}
                    className="py-2.5 px-1.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-lg transition-colors cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-medium text-slate-900 dark:text-slate-100">
                        {n.title}
                      </p>
                      <span className="text-[10px] text-slate-400 shrink-0 font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {n.time}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                      {n.message}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-center">
                <Link
                  to="/notifications"
                  onClick={() => setNotifDropdownOpen(false)}
                  className="text-xs text-brand-600 dark:text-brand-400 font-medium hover:underline"
                >
                  Open notification center &rarr;
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Account Menu */}
        <div ref={userContainerRef} className="relative">
          <button
            type="button"
            onClick={() => {
              setUserDropdownOpen(!userDropdownOpen);
              setNotifDropdownOpen(false);
            }}
            className="flex items-center gap-2.5 p-1 pr-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <div className="w-7 h-7 rounded-md bg-slate-900 dark:bg-brand-600 text-white font-semibold text-xs flex items-center justify-center shrink-0">
              {user?.firstName?.[0] || 'U'}
              {user?.lastName?.[0] || ''}
            </div>

            <div className="hidden md:block text-left leading-tight">
              <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 block">
                {user?.firstName} {user?.lastName}
              </span>
              <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider block font-mono">
                {user?.role}
              </span>
            </div>

            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block shrink-0" />
          </button>

          {userDropdownOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-dark shadow-lg p-1.5 z-50">
              <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-mono">
                  {user?.email}
                </p>
                <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-medium font-mono">
                  <ShieldCheck className="w-3 h-3 text-teal-600" />
                  {user?.role}
                </div>
              </div>

              <div className="py-1 space-y-0.5">
                <Link
                  to="/profile"
                  onClick={() => setUserDropdownOpen(false)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>My Account & Sessions</span>
                </Link>
                <Link
                  to="/settings"
                  onClick={() => setUserDropdownOpen(false)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <Settings className="w-3.5 h-3.5 text-slate-400" />
                  <span>System Settings</span>
                </Link>
                <Link
                  to="/ai-assistant"
                  onClick={() => setUserDropdownOpen(false)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-teal-700 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/30 transition-colors font-medium"
                >
                  <Sparkles className="w-3.5 h-3.5 text-teal-600" />
                  <span>AI Assistant</span>
                </Link>
              </div>

              <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setUserDropdownOpen(false);
                    logout();
                    navigate('/login');
                  }}
                  className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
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
