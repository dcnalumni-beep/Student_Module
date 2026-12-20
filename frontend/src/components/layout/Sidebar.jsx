import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  Building2,
  BookOpen,
  CalendarDays,
  Clock,
  CheckSquare,
  FileCheck2,
  Award,
  FileText,
  CreditCard,
  BookMarked,
  Bell,
  Bot,
  BarChart3,
  UserCog,
  Settings,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Shield,
  Layers,
  X,
  Trash2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getRecycledStudents, subscribeToStudentStore } from '../../features/students/studentStore';
import { cn } from '../../utils/cn';

export const NAVIGATION_GROUPS = [
  {
    title: 'OVERVIEW',
    items: [
      {
        label: 'Dashboard',
        icon: LayoutDashboard,
        path: '/',
        roles: ['*'],
      },
    ],
  },
  {
    title: 'ACADEMIC MANAGEMENT',
    items: [
      {
        label: 'Students',
        icon: GraduationCap,
        path: '/students',
        roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'ADMINISTRATIVE_STAFF'],
      },
      {
        label: 'Faculty',
        icon: Users,
        path: '/faculty',
        roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'ADMINISTRATIVE_STAFF'],
      },
      {
        label: 'Departments',
        icon: Building2,
        path: '/departments',
        roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'ADMINISTRATIVE_STAFF'],
      },
      {
        label: 'Courses & Subjects',
        icon: BookOpen,
        path: '/subjects',
        roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY'],
      },
      {
        label: 'Academic Calendar',
        icon: CalendarDays,
        path: '/academic-calendar',
        roles: ['*'],
      },
      {
        label: 'Timetable',
        icon: Clock,
        path: '/timetable',
        roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'STUDENT'],
      },
    ],
  },
  {
    title: 'ACADEMIC OPERATIONS',
    items: [
      {
        label: 'Attendance',
        icon: CheckSquare,
        path: '/attendance',
        roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'STUDENT'],
      },
      {
        label: 'Examinations',
        icon: FileCheck2,
        path: '/examinations',
        roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'STUDENT'],
      },
      {
        label: 'Results',
        icon: Award,
        path: '/results',
        roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'STUDENT'],
      },
      {
        label: 'Assignments',
        icon: FileText,
        path: '/assignments',
        roles: ['SUPER_ADMIN', 'HOD', 'FACULTY', 'STUDENT'],
      },
    ],
  },
  {
    title: 'ADMINISTRATION',
    items: [
      {
        label: 'Fees & Payments',
        icon: CreditCard,
        path: '/fees',
        roles: ['SUPER_ADMIN', 'ACCOUNTANT', 'STUDENT'],
      },
      {
        label: 'Library',
        icon: BookMarked,
        path: '/library',
        roles: ['SUPER_ADMIN', 'LIBRARIAN', 'STUDENT', 'FACULTY'],
      },
      {
        label: 'Notifications',
        icon: Bell,
        path: '/notifications',
        roles: ['*'],
      },
      {
        label: 'Recycle Bin',
        icon: Trash2,
        path: '/recycle-bin',
        roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'ADMINISTRATIVE_STAFF'],
      },
    ],
  },
  {
    title: 'INTELLIGENCE',
    items: [
      {
        label: 'AI Assistant',
        icon: Bot,
        path: '/ai-assistant',
        roles: ['*'],
      },
      {
        label: 'Reports & Analytics',
        icon: BarChart3,
        path: '/reports',
        roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'ACCOUNTANT'],
      },
    ],
  },
  {
    title: 'SYSTEM',
    items: [
      {
        label: 'User Management',
        icon: UserCog,
        path: '/users',
        roles: ['SUPER_ADMIN', 'PRINCIPAL'],
      },
      {
        label: 'Settings',
        icon: Settings,
        path: '/settings',
        roles: ['*'],
      },
      {
        label: 'Audit Logs',
        icon: ShieldAlert,
        path: '/audit-logs',
        roles: ['SUPER_ADMIN', 'PRINCIPAL'],
      },
    ],
  },
];

export function Sidebar({ isCollapsed, setIsCollapsed, mobileOpen, setMobileOpen }) {
  const { user, switchRolePreview, hasRole } = useAuth();
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);
  const [recycleCount, setRecycleCount] = useState(() => getRecycledStudents().length);

  useEffect(() => {
    const sync = () => setRecycleCount(getRecycledStudents().length);
    return subscribeToStudentStore(sync);
  }, []);

  const handleNavClick = () => {
    if (mobileOpen && setMobileOpen) {
      setMobileOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed top-0 left-0 z-40 h-screen transition-all duration-200 ease-in-out',
          'bg-[#0F172A] dark:bg-[#090E1A] border-r border-slate-800 text-slate-200',
          'flex flex-col select-none',
          isCollapsed ? 'lg:w-16' : 'lg:w-64',
          'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Institutional Header Lockup */}
        <div
          className={cn(
            'h-14 px-3.5 flex items-center justify-between border-b border-slate-800 shrink-0',
            isCollapsed && 'lg:justify-center lg:px-2'
          )}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-white p-0.5 border border-slate-700 shrink-0 flex items-center justify-center overflow-hidden">
              <img
                src="/psg-ptc-logo.png"
                alt="PSG Polytechnic College"
                className="w-full h-full object-contain"
              />
            </div>
            {(!isCollapsed || mobileOpen) && (
              <div className={cn('leading-tight overflow-hidden', isCollapsed && 'lg:hidden')}>
                <span className="font-semibold text-base tracking-tight text-white block truncate">
                  PSG PTC ERP
                </span>
                <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block truncate">
                  Autonomous Portal
                </span>
              </div>
            )}
          </div>

          {/* Desktop Collapse Button */}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={cn(
              'hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors',
              isCollapsed && 'lg:hidden'
            )}
            aria-label="Collapse sidebar"
            title="Collapse sidebar"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {/* Mobile Close Button */}
          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav
          aria-label="Primary ERP Navigation"
          className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5"
        >
          {NAVIGATION_GROUPS.map((group) => {
            const visibleItems = group.items.filter((item) => {
              if (item.roles.includes('*')) return true;
              return hasRole(item.roles);
            });

            if (visibleItems.length === 0) return null;

            return (
              <div key={group.title} className="space-y-0.5">
                {(!isCollapsed || mobileOpen) && (
                  <p
                    className={cn(
                      'px-2.5 pb-1 text-xs font-semibold uppercase tracking-wider text-slate-400',
                      isCollapsed && 'lg:hidden'
                    )}
                  >
                    {group.title}
                  </p>
                )}

                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === '/'}
                      onClick={handleNavClick}
                      title={isCollapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-sm font-medium transition-colors duration-150',
                          isCollapsed && 'lg:justify-center lg:px-2',
                          isActive
                            ? 'bg-brand-600 text-white shadow-xs'
                            : 'text-slate-300 hover:text-white hover:bg-slate-800/80'
                        )
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className={cn('truncate flex-1', isCollapsed && 'lg:hidden')}>
                        {item.label}
                      </span>
                      {item.path === '/recycle-bin' && recycleCount > 0 && (
                        <span
                          className={cn(
                            'px-1.5 py-0.5 rounded-full text-[11px] font-bold font-mono leading-none bg-amber-500 text-slate-950 shrink-0',
                            isCollapsed && 'lg:hidden'
                          )}
                        >
                          {recycleCount}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* Footer: Role Switcher & Desktop Expand Toggle */}
        <div className="p-2.5 border-t border-slate-800 bg-[#090E1A]/50 shrink-0">
          {(!isCollapsed || mobileOpen) && (
            <div className={cn('relative', isCollapsed && 'lg:hidden')}>
              <button
                type="button"
                onClick={() => setRoleSwitcherOpen(!roleSwitcherOpen)}
                className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg border border-slate-800 bg-slate-800/70 hover:border-slate-700 transition-colors text-left"
              >
                <div className="flex items-center gap-2 overflow-hidden">
                  <Shield className="w-4 h-4 text-blue-400 shrink-0" />
                  <div className="truncate">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">
                      Session Role
                    </span>
                    <span className="text-xs font-semibold text-white truncate block">
                      {user?.role || 'SUPER_ADMIN'}
                    </span>
                  </div>
                </div>
                <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </button>

              {roleSwitcherOpen && (
                <div className="absolute bottom-full left-0 mb-2 w-60 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-dark shadow-lg p-1.5 z-50 space-y-0.5">
                  <div className="px-2 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    Switch Role Preview
                  </div>
                  {[
                    { key: 'SUPER_ADMIN', label: 'Super Administrator' },
                    { key: 'PRINCIPAL', label: 'College Principal' },
                    { key: 'HOD', label: 'Head of Department (CSE)' },
                    { key: 'FACULTY', label: 'Faculty Member' },
                    { key: 'STUDENT', label: 'Student (Aditya Sharma)' },
                    { key: 'ACCOUNTANT', label: 'Bursar / Accountant' },
                    { key: 'LIBRARIAN', label: 'Chief Librarian' },
                    { key: 'ADMINISTRATIVE_STAFF', label: 'Administrative Registrar' },
                  ].map((r) => (
                    <button
                      key={r.key}
                      type="button"
                      onClick={() => {
                        switchRolePreview(r.key);
                        setRoleSwitcherOpen(false);
                      }}
                      className={cn(
                        'w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between',
                        user?.role === r.key
                          ? 'bg-slate-900 text-white dark:bg-brand-600'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      )}
                    >
                      <span>{r.label}</span>
                      {user?.role === r.key && (
                        <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {isCollapsed && (
            <button
              type="button"
              onClick={() => setIsCollapsed(false)}
              className="hidden lg:flex w-full items-center justify-center p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
