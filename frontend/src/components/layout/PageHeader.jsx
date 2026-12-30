import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '../../utils/cn';

const SEGMENT_LABELS = {
  students: 'Students',
  faculty: 'Faculty',
  departments: 'Departments',
  subjects: 'Courses & Subjects',
  'academic-calendar': 'Academic Calendar',
  timetable: 'Timetable',
  attendance: 'Attendance',
  examinations: 'Examinations',
  results: 'Results',
  assignments: 'Assignments',
  fees: 'Fees & Payments',
  library: 'Library',
  notifications: 'Notifications',
  'ai-assistant': 'AI Assistant',
  reports: 'Reports & Analytics',
  users: 'User Management',
  settings: 'Settings',
  'audit-logs': 'Audit Logs',
  profile: 'Account Profile',
  'academic-health': 'Academic Health',
};

export function PageHeader({
  title,
  subtitle,
  children,
  actions = null,
  badge = null,
  breadcrumbs = null,
  className = '',
}) {
  const location = useLocation();

  // Derive automatic breadcrumbs when none are explicitly passed
  const resolvedBreadcrumbs = React.useMemo(() => {
    if (breadcrumbs) return breadcrumbs;
    const segments = location.pathname.split('/').filter(Boolean);
    if (segments.length === 0) {
      return [{ label: 'Overview' }, { label: 'Dashboard' }];
    }
    const crumbs = [{ label: 'Dashboard', to: '/' }];
    let acc = '';
    segments.forEach((seg, idx) => {
      acc += `/${seg}`;
      const isLast = idx === segments.length - 1;
      crumbs.push({
        label: SEGMENT_LABELS[seg] || decodeURIComponent(seg),
        to: isLast ? undefined : acc,
      });
    });
    return crumbs;
  }, [breadcrumbs, location.pathname]);

  return (
    <div className={cn('space-y-2 pb-5 border-b border-slate-200/80 dark:border-slate-800', className)}>
      {resolvedBreadcrumbs && resolvedBreadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          {resolvedBreadcrumbs.map((crumb, idx) => (
            <React.Fragment key={`${crumb.label}-${idx}`}>
              {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />}
              {crumb.to ? (
                <Link
                  to={crumb.to}
                  className="hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="font-medium text-slate-700 dark:text-slate-200 truncate">
                  {crumb.label}
                </span>
              )}
            </React.Fragment>
          ))}
        </nav>
      )}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              {title}
            </h1>
            {badge}
          </div>
          {subtitle && (
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>

        {(actions || children) && (
          <div className="flex items-center gap-2 flex-wrap md:justify-end md:shrink-0">
            {actions || children}
          </div>
        )}
      </div>
    </div>
  );
}

export default PageHeader;
