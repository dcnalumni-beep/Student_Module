import React, { useState, useMemo, useEffect } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Search,
  Inbox
} from 'lucide-react';
import { cn } from '../../utils/cn';
import { Button } from './Button';
import { Skeleton } from './Skeleton';

export function DataTable({
  columns = [],
  data = [],
  isLoading = false,
  searchable = true,
  searchPlaceholder = 'Search records...',
  pageSize = 10,
  emptyMessage = 'No records found.',
  className = '',
  onRowClick = null,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(pageSize);

  // Sorting Handler
  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    } else if (sortConfig.key === key && sortConfig.direction === 'desc') {
      direction = 'asc';
    }
    setSortConfig({ key, direction });
  };

  // Filtered & Sorted Data
  const processedData = useMemo(() => {
    let filtered = [...data];

    if (searchTerm.trim()) {
      const lower = searchTerm.toLowerCase();
      filtered = filtered.filter((row) =>
        columns.some((col) => {
          const val = row[col.accessor || col.id];
          return val !== null && val !== undefined && String(val).toLowerCase().includes(lower);
        })
      );
    }

    if (sortConfig.key) {
      filtered.sort((a, b) => {
        const valA = a[sortConfig.key];
        const valB = b[sortConfig.key];
        if (valA === valB) return 0;
        if (valA === null || valA === undefined) return 1;
        if (valB === null || valB === undefined) return -1;
        if (sortConfig.direction === 'asc') {
          return valA > valB ? 1 : -1;
        } else {
          return valA < valB ? 1 : -1;
        }
      });
    }

    return filtered;
  }, [data, searchTerm, sortConfig, columns]);

  // Pagination Math
  const totalPages = Math.ceil(processedData.length / rowsPerPage) || 1;
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(1);
    }
  }, [currentPage, totalPages]);

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return processedData.slice(start, start + rowsPerPage);
  }, [processedData, currentPage, rowsPerPage]);

  return (
    <div className={cn('space-y-4 w-full', className)}>
      {/* Top Filter & Search Toolbar */}
      {searchable && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-4 py-2 text-sm sm:text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-colors"
            />
          </div>

          <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 self-end sm:self-auto font-mono tabular-nums">
            Showing {processedData.length === 0 ? 0 : (currentPage - 1) * rowsPerPage + 1} to{' '}
            {Math.min(currentPage * rowsPerPage, processedData.length)} of {processedData.length} records
          </div>
        </div>
      )}

      {/* Table Container */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-surface-dark overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60">
                {columns.map((col, idx) => {
                  const align = col.align || 'left';
                  return (
                    <th
                      key={col.id || col.accessor || idx}
                      onClick={() => col.sortable !== false && handleSort(col.accessor || col.id)}
                      className={cn(
                        'px-4 py-3 text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider whitespace-nowrap',
                        align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left',
                        col.sortable !== false && 'cursor-pointer select-none hover:text-brand-600 dark:hover:text-brand-400',
                        col.headerClassName,
                        col.className
                      )}
                    >
                      <div
                        className={cn(
                          'flex items-center gap-1.5',
                          align === 'center' ? 'justify-center' : align === 'right' ? 'justify-end' : 'justify-start'
                        )}
                      >
                        <span>{col.header}</span>
                        {col.sortable !== false && (
                          <span className="text-slate-400 shrink-0">
                            {sortConfig.key === (col.accessor || col.id) ? (
                              sortConfig.direction === 'asc' ? (
                                <ArrowUp className="w-3.5 h-3.5 text-brand-500" />
                              ) : (
                                <ArrowDown className="w-3.5 h-3.5 text-brand-500" />
                              )
                            ) : (
                              <ArrowUpDown className="w-3.5 h-3.5 opacity-40 hover:opacity-100" />
                            )}
                          </span>
                        )}
                      </div>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {columns.map((c, j) => (
                      <td key={j} className="px-4 py-3.5 align-middle">
                        <Skeleton className="h-4 w-3/4 rounded" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <Inbox className="w-10 h-10 text-slate-300 dark:text-slate-600 stroke-[1.5]" />
                      <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
                        {emptyMessage}
                      </p>
                      {searchTerm && (
                        <Button
                          variant="ghost"
                          size="xs"
                          onClick={() => setSearchTerm('')}
                          className="mt-1"
                        >
                          Clear search filter
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedData.map((row, rowIdx) => (
                  <tr
                    key={row.id || rowIdx}
                    onClick={() => onRowClick && onRowClick(row)}
                    className={cn(
                      'transition-colors duration-150',
                      'hover:bg-slate-50/70 dark:hover:bg-slate-800/40',
                      onRowClick && 'cursor-pointer'
                    )}
                  >
                    {columns.map((col, colIdx) => {
                      const cellValue = row[col.accessor || col.id];
                      const align = col.align || 'left';
                      return (
                        <td
                          key={col.id || col.accessor || colIdx}
                          className={cn(
                            'px-4 py-3 align-middle text-sm text-slate-800 dark:text-slate-200 tabular-nums',
                            align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left',
                            col.cellClassName
                          )}
                        >
                          {col.cell ? col.cell({ row, value: cellValue }) : cellValue ?? '—'}
                        </td>
                      );
                    })}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Bottom Pagination Controls */}
        <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
          <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
            <span>Rows per page:</span>
            <select
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-sm text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-slate-500 dark:text-slate-400 mr-2 font-mono">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="xs"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(1)}
              aria-label="First page"
            >
              <ChevronsLeft className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="outline"
              size="xs"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="outline"
              size="xs"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="outline"
              size="xs"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(totalPages)}
              aria-label="Last page"
            >
              <ChevronsRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DataTable;

