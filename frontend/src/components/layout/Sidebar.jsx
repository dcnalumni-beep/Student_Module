import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Database,
  UserPlus,
  UserCheck,
  Server,
  Clock,
  Users,
  Briefcase,
  Calendar,
  Factory,
  FolderKanban,
  Trash2,
  Settings,
  ChevronLeft,
  ChevronRight,
  Shield,
  Layers,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useDcnState } from '../../services/dcnStore';
import { cn } from '../../utils/cn';

/**
 * Focused 13-item Role-Aware Navigation for the DCN Department Management System.
 * Note: No separate "Tutor Assignment" sidebar module (handled internally in Tutor Management).
 * Out-of-scope ERP modules (Attendance, Exams, Assignments, Fees, Library, Depts, AI) removed from nav.
 */
export const NAVIGATION_GROUPS = [
  {
    title: 'DEPARTMENT WORKSPACE',
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, path: '/', roles: ['*'] },
      { label: 'Student Database', icon: Database, path: '/students', roles: ['ADMIN', 'HOD', 'TUTOR', 'FACULTY', 'STUDENT'] },
      { label: 'Admission Management', icon: UserPlus, path: '/admissions', roles: ['ADMIN', 'HOD', 'TUTOR'] },
      { label: 'Tutor Management', icon: UserCheck, path: '/tutors', roles: ['ADMIN', 'HOD', 'TUTOR'] },
    ],
  },
  {
    title: 'RESOURCES & SCHEDULING',
    items: [
      { label: 'Lab Management', icon: Server, path: '/labs', roles: ['ADMIN', 'HOD', 'TUTOR', 'FACULTY', 'STUDENT'] },
      { label: 'Timetable Management', icon: Clock, path: '/timetable', roles: ['ADMIN', 'HOD', 'TUTOR', 'FACULTY', 'STUDENT'] },
      { label: 'Faculty Management', icon: Users, path: '/faculty', roles: ['ADMIN', 'HOD', 'TUTOR', 'FACULTY', 'STUDENT'] },
    ],
  },
  {
    title: 'ACTIVITIES & PROGRESSION',
    items: [
      { label: 'Placement & Higher Studies', icon: Briefcase, path: '/progression', roles: ['ADMIN', 'HOD', 'TUTOR', 'FACULTY'] },
      { label: 'Association Activities', icon: Calendar, path: '/events', roles: ['ADMIN', 'HOD', 'TUTOR', 'FACULTY'] },
      { label: 'Industry Interaction', icon: Factory, path: '/industry', roles: ['ADMIN', 'HOD', 'TUTOR', 'FACULTY'] },
      { label: 'Project Management', icon: FolderKanban, path: '/projects', roles: ['ADMIN', 'HOD', 'TUTOR', 'FACULTY'] },
    ],
  },
  {
    title: 'SYSTEM',
    items: [
      { label: 'Recycle Bin', icon: Trash2, path: '/recycle-bin', roles: ['ADMIN', 'HOD', 'TUTOR'] },
      { label: 'Settings', icon: Settings, path: '/settings', roles: ['ADMIN', 'HOD'] },
    ],
  },
];

const ROLE_SWITCH_OPTIONS = [
  { key: 'ADMIN', label: 'Administrator (DCN)' },
  { key: 'HOD', label: 'HOD (Computer Networking)' },
  { key: 'TUTOR', label: 'Tutor — Second Year (DCN-2A)' },
  { key: 'TUTOR_1A', label: 'Tutor — First Year (DCN-1A)' },
  { key: 'TUTOR_3A', label: 'Tutor — Third Year (DCN-3A)' },
  { key: 'FACULTY', label: 'Faculty (IoT Lab / I.V.)' },
  { key: 'STUDENT', label: 'Student (Surya — DEMO)' },
];

export function Sidebar({ isCollapsed, setIsCollapsed, mobileOpen, setMobileOpen }) {
  const { user, switchRolePreview, hasRole, isDemoMode } = useAuth();
  const state = useDcnState();
  const [roleSwitcherOpen, setRoleSwitcherOpen] = useState(false);

  const recycleCount = state.recycleBin?.length || 0;

  useEffect(() => {
    setRoleSwitcherOpen(false);
  }, [user?.id]);

  const handleNavClick = () => {
    if (mobileOpen && setMobileOpen) setMobileOpen(false);
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed top-0 left-0 z-40 h-screen transition-all duration-200 ease-in-out print:hidden',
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
              <img src="/psg-ptc-logo.png" alt="PSG Polytechnic College" className="w-full h-full object-contain" />
            </div>
            {(!isCollapsed || mobileOpen) && (
              <div className={cn('leading-tight overflow-hidden', isCollapsed && 'lg:hidden')}>
                <span className="font-semibold text-base tracking-tight text-white block truncate">
                  DCN Dept. Portal
                </span>
                <span className="text-[11px] font-medium text-blue-300 uppercase tracking-wider block truncate">
                  PSG Polytechnic College
                </span>
              </div>
            )}
          </div>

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

          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Groups */}
        <nav aria-label="DCN Department Navigation" className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
          {NAVIGATION_GROUPS.map((group) => {
            const visibleItems = group.items.filter(
              (item) => item.roles.includes('*') || hasRole(item.roles)
            );
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.title} className="space-y-0.5">
                {(!isCollapsed || mobileOpen) && (
                  <p
                    className={cn(
                      'px-2.5 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400',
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

        {/* Footer: Role Badge (Demo Role Switcher ONLY when VITE_ENABLE_DEMO_MODE=true in dev) & Collapse Toggle */}
        <div className="p-2.5 border-t border-slate-800 bg-[#090E1A]/50 shrink-0">
          {(!isCollapsed || mobileOpen) && (
            <div className={cn('relative', isCollapsed && 'lg:hidden')}>
              {isDemoMode ? (
                <button
                  type="button"
                  onClick={() => setRoleSwitcherOpen(!roleSwitcherOpen)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg border border-slate-800 bg-slate-800/70 hover:border-slate-700 transition-colors text-left"
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <Shield className="w-4 h-4 text-blue-400 shrink-0" />
                    <div className="truncate">
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">
                        Active Role (Demo)
                      </span>
                      <span className="text-xs font-semibold text-white truncate block">
                        {user?.role || '—'}{user?.assignedClassLabel ? ` • ${user.assignedClassLabel.match(/DCN-\d[A-Z]/)?.[0] || ''}` : ''}
                      </span>
                    </div>
                  </div>
                  <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                </button>
              ) : (
                <div className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg border border-slate-800 bg-slate-800/50 text-left">
                  <Shield className="w-4 h-4 text-blue-400 shrink-0" />
                  <div className="truncate">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider block font-medium">
                      Verified Role
                    </span>
                    <span className="text-xs font-semibold text-white truncate block">
                      {user?.role || '—'}
                    </span>
                  </div>
                </div>
              )}

              {isDemoMode && roleSwitcherOpen && (
                <div className="absolute bottom-full left-0 mb-2 w-64 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-surface-dark shadow-lg p-1.5 z-50 space-y-0.5">
                  <div className="px-2 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                    Test Role Access (Demo)
                  </div>
                  {ROLE_SWITCH_OPTIONS.map((r) => {
                    const isCurrent =
                      user?.id ===
                      (r.key === 'ADMIN' ? 'USR-ADMIN'
                        : r.key === 'HOD' ? 'USR-HOD'
                        : r.key === 'TUTOR' ? 'USR-TUT2'
                        : r.key === 'TUTOR_1A' ? 'USR-TUT1'
                        : r.key === 'TUTOR_3A' ? 'USR-TUT3'
                        : r.key === 'FACULTY' ? 'USR-FAC'
                        : 'USR-STU');
                    return (
                      <button
                        key={r.key}
                        type="button"
                        onClick={() => {
                          switchRolePreview(r.key);
                          setRoleSwitcherOpen(false);
                        }}
                        className={cn(
                          'w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between',
                          isCurrent
                            ? 'bg-slate-900 text-white dark:bg-brand-600'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        )}
                      >
                        <span>{r.label}</span>
                        {isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-teal-400" />}
                      </button>
                    );
                  })}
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
