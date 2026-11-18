import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  BookOpen,
  Calendar,
  CheckSquare,
  Award,
  FileText,
  CreditCard,
  BookMarked,
  Bell,
  Sparkles,
  BarChart3,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Settings,
  Shield,
  Layers,
  Activity,
  HeartPulse
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';

export function Sidebar({ isCollapsed, setIsCollapsed }) {
  const { user, switchRolePreview, hasRole } = useAuth();
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);

  // Grouped Navigation Items with Role Restrictions
  const navigationGroups = [
    {
      title: 'CORE & INSIGHTS',
      items: [
        {
          label: 'Executive Dashboard',
          icon: LayoutDashboard,
          path: '/',
          roles: ['*'],
        },
        {
          label: 'Academic Health',
          icon: HeartPulse,
          path: '/academic-health',
          roles: ['*'],
          badge: 'Live',
        },
        {
          label: 'Analytics & Reports',
          icon: BarChart3,
          path: '/reports',
          roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'ACCOUNTANT'],
          badge: 'Live',
        },
        {
          label: 'AI Academic Assistant',
          icon: Sparkles,
          path: '/ai-assistant',
          roles: ['*'],
          highlight: true,
        },
      ],
    },
    {
      title: 'ACADEMIC OPERATIONS',
      items: [
        {
          label: 'Curriculum & Subjects',
          icon: BookOpen,
          path: '/subjects',
          roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY'],
        },
        {
          label: 'Timetable Scheduling',
          icon: Calendar,
          path: '/timetable',
          roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'STUDENT'],
        },
        {
          label: 'Attendance Register',
          icon: CheckSquare,
          path: '/attendance',
          roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'STUDENT'],
        },
        {
          label: 'Examinations & Marks',
          icon: Award,
          path: '/examinations',
          roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'STUDENT'],
        },
        {
          label: 'Coursework & Assignments',
          icon: FileText,
          path: '/assignments',
          roles: ['SUPER_ADMIN', 'HOD', 'FACULTY', 'STUDENT'],
        },
      ],
    },
    {
      title: 'INSTITUTIONAL PEOPLE',
      items: [
        {
          label: 'Students Directory',
          icon: GraduationCap,
          path: '/students',
          roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY', 'ADMINISTRATIVE_STAFF'],
        },
        {
          label: 'Faculty Directory',
          icon: Users,
          path: '/faculty',
          roles: ['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'ADMINISTRATIVE_STAFF'],
        },
      ],
    },
    {
      title: 'CAMPUS ADMINISTRATION',
      items: [
        {
          label: 'Fee & Payment Ledger',
          icon: CreditCard,
          path: '/fees',
          roles: ['SUPER_ADMIN', 'ACCOUNTANT', 'STUDENT'],
        },
        {
          label: 'Library Circulation',
          icon: BookMarked,
          path: '/library',
          roles: ['SUPER_ADMIN', 'LIBRARIAN', 'STUDENT', 'FACULTY'],
        },
        {
          label: 'Notices & Circulars',
          icon: Bell,
          path: '/notifications',
          roles: ['*'],
        },
        {
          label: 'Forensic Audit Trail',
          icon: ShieldAlert,
          path: '/audit-logs',
          roles: ['SUPER_ADMIN', 'PRINCIPAL'],
        },
      ],
    },
  ];

  return (
    <aside
      className={cn(
        'fixed top-0 left-0 z-30 h-screen transition-all duration-300 ease-in-out',
        'bg-white dark:bg-navy-950 border-r border-slate-200 dark:border-slate-800/80',
        'flex flex-col select-none',
        isCollapsed ? 'w-20' : 'w-64'
      )}
    >
      {/* Branding Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          {/* PSG PTC Official Crest Medallion */}
          <div className="w-10 h-10 rounded-xl bg-white p-1 border border-blue-900/20 shadow-md shrink-0 flex items-center justify-center overflow-hidden">
            <img
              src="/psg-ptc-logo.png"
              alt="PSG PTC Logo"
              className="w-full h-full object-contain"
            />
          </div>
          {!isCollapsed && (
            <div className="leading-tight animate-fade-in overflow-hidden">
              <span className="font-black text-sm tracking-tight text-slate-900 dark:text-white block font-sans truncate">
                PSG PTC
              </span>
              <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest block font-mono truncate">
                AUTONOMOUS ERP
              </span>
            </div>
          )}
        </div>

        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={cn(
            'p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors',
            isCollapsed && 'hidden'
          )}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navigationGroups.map((group, groupIdx) => {
          // Filter items based on active role
          const visibleItems = group.items.filter((item) => {
            if (item.roles.includes('*')) return true;
            return hasRole(item.roles);
          });

          if (visibleItems.length === 0) return null;

          return (
            <div key={groupIdx} className="space-y-1">
              {!isCollapsed && (
                <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2 font-mono">
                  {group.title}
                </p>
              )}

              {visibleItems.map((item, itemIdx) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={itemIdx}
                    to={item.path}
                    className={({ isActive }) =>
                      cn(
                        'group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 relative',
                        isActive
                          ? 'bg-brand-600 text-white shadow-sm shadow-brand-500/30'
                          : item.highlight
                          ? 'text-brand-600 dark:text-brand-400 hover:bg-brand-50 dark:hover:bg-brand-950/30 font-bold'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-900/60'
                      )
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover:scale-110" />

                    {!isCollapsed && (
                      <span className="truncate flex-1">{item.label}</span>
                    )}

                    {!isCollapsed && item.badge && (
                      <span className="px-1.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                        {item.badge}
                      </span>
                    )}

                    {!isCollapsed && item.highlight && (
                      <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse shrink-0" />
                    )}
                  </NavLink>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Role Switcher Drawer (Interactive Preview for all 8 Roles) */}
      <div className="p-3 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/30 shrink-0">
        {!isCollapsed && (
          <div className="relative">
            <button
              onClick={() => setRoleSwitcherOpen(!roleSwitcherOpen)}
              className="w-full flex items-center justify-between p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 hover:border-brand-500 transition-colors text-left"
            >
              <div className="flex items-center gap-2 overflow-hidden">
                <Shield className="w-4 h-4 text-brand-500 shrink-0" />
                <div className="truncate">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-mono">
                    Active Persona
                  </span>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate block">
                    {user?.role || 'SUPER_ADMIN'}
                  </span>
                </div>
              </div>
              <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

            {roleSwitcherOpen && (
              <div className="absolute bottom-full left-0 mb-2 w-60 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-dark shadow-2xl p-2 z-50 space-y-1 animate-slide-down">
                <div className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                  Switch Persona Demo:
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
                    onClick={() => {
                      switchRolePreview(r.key);
                      setRoleSwitcherOpen(false);
                    }}
                    className={cn(
                      'w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between',
                      user?.role === r.key
                        ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400 font-bold'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    )}
                  >
                    <span>{r.label}</span>
                    {user?.role === r.key && (
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-500" />
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {isCollapsed && (
          <button
            onClick={() => setIsCollapsed(false)}
            className="w-full flex items-center justify-center p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Expand Navigation"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </aside>
  );
}

export default Sidebar;

