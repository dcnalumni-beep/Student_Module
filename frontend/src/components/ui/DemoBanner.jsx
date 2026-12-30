import React from 'react';
import { Info } from 'lucide-react';
import { cn } from '../../utils/cn';

export function DemoBadge({ label = 'DEMO DATA', className = '' }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-700/70 dark:bg-amber-950/40 dark:text-amber-300 text-[11px] font-semibold tracking-wide uppercase whitespace-nowrap',
        className
      )}
    >
      {label}
    </span>
  );
}

export function DemoBanner({ message = 'Showing clearly labelled demonstration data. Replace with authorized department records once imported or connected to MySQL.' }) {
  return (
    <div className="flex items-start sm:items-center gap-2.5 rounded-lg border border-amber-200 dark:border-amber-800/60 bg-amber-50/75 dark:bg-amber-950/25 px-3.5 py-2 text-xs text-amber-900 dark:text-amber-200 print:hidden">
      <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5 sm:mt-0" />
      <span>
        <strong className="font-semibold">DEMO DATA:</strong> {message}
      </span>
    </div>
  );
}

export default DemoBanner;
