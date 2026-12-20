import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Trash2,
  RotateCcw,
  Search,
  AlertTriangle,
  ScanLine,
  Users,
  Archive,
  ArrowLeft,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { useNotification } from '../../context/NotificationContext';
import {
  getRecycledStudents,
  restoreStudentFromRecycleBin,
  permanentlyDeleteFromRecycleBin,
  emptyRecycleBin,
  subscribeToStudentStore,
} from './studentStore';
import { departmentsList } from './studentsComparisonData';

function formatDeletedDate(isoString) {
  try {
    const d = new Date(isoString);
    return d.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '—';
  }
}

export function RecycleBinPage() {
  const navigate = useNavigate();
  const { notify } = useNotification();

  const [storeVersion, setStoreVersion] = useState(0);
  useEffect(() => subscribeToStudentStore(() => setStoreVersion((v) => v + 1)), []);

  const [searchQuery, setSearchQuery] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');
  const [confirmPermanent, setConfirmPermanent] = useState(null); // recycled entry
  const [confirmEmptyAll, setConfirmEmptyAll] = useState(false);

  const recycledItems = useMemo(() => getRecycledStudents(), [storeVersion]);

  const counts = useMemo(() => {
    const total = recycledItems.length;
    const scannedOrCustom = recycledItems.filter((e) => e.source === 'custom').length;
    const directory = recycledItems.filter((e) => e.source === 'master').length;
    return { total, scannedOrCustom, directory };
  }, [recycledItems]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return recycledItems.filter((entry) => {
      const s = entry.student || {};
      if (deptFilter !== 'ALL' && s.dept !== deptFilter) return false;
      if (!q) return true;
      return (
        String(s.name || '').toLowerCase().includes(q) ||
        String(s.usn || '').toLowerCase().includes(q) ||
        String(s.dept || '').toLowerCase().includes(q) ||
        String(entry.reason || '').toLowerCase().includes(q) ||
        String(entry.deletedBy || '').toLowerCase().includes(q)
      );
    });
  }, [recycledItems, searchQuery, deptFilter]);

  const handleRestore = (entry) => {
    const restored = restoreStudentFromRecycleBin(entry.binId);
    if (restored) {
      notify.success(`Restored ${entry.student.name} (${entry.student.usn}) back to the Student Directory.`);
    }
  };

  const handleConfirmPermanentDelete = () => {
    if (!confirmPermanent) return;
    const { student, binId } = confirmPermanent;
    permanentlyDeleteFromRecycleBin(binId);
    setConfirmPermanent(null);
    notify.success(`Permanently deleted ${student.name} (${student.usn}).`);
  };

  const handleConfirmEmptyAll = () => {
    const removed = emptyRecycleBin();
    setConfirmEmptyAll(false);
    notify.success(`Permanently emptied ${removed} record${removed === 1 ? '' : 's'} from the Recycle Bin.`);
  };

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Recycle Bin"
        subtitle="Soft-deleted student records. Restore any record to bring it back to the directory, or delete it permanently."
        breadcrumbs={[
          { label: 'Dashboard', to: '/' },
          { label: 'Students', to: '/students' },
          { label: 'Recycle Bin' },
        ]}
        badge={<Badge variant={counts.total > 0 ? 'warning' : 'neutral'}>{counts.total} Deleted</Badge>}
      >
        <Button variant="outline" size="sm" icon={ArrowLeft} onClick={() => navigate('/students')}>
          Back to Students
        </Button>
        {counts.total > 0 && (
          <Button variant="danger" size="sm" icon={Trash2} onClick={() => setConfirmEmptyAll(true)}>
            Empty Recycle Bin
          </Button>
        )}
      </PageHeader>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Records in Recycle Bin"
          value={counts.total}
          subtitle="Recoverable anytime"
          icon={Trash2}
          color="navy"
        />
        <StatCard
          title="Scanned / Added Records"
          value={counts.scannedOrCustom}
          subtitle="Includes attached paper scans"
          icon={ScanLine}
          color="brand"
        />
        <StatCard
          title="Directory Records"
          value={counts.directory}
          subtitle="Built-in student records"
          icon={Users}
          color="amber"
        />
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, USN, reason, or deleted by..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
            />
          </div>

          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            aria-label="Filter recycle bin by department"
            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600"
          >
            <option value="ALL">All Departments</option>
            {departmentsList.map((d) => (
              <option key={d.code} value={d.code}>
                {d.code} — {d.name}
              </option>
            ))}
          </select>
        </CardContent>
      </Card>

      {/* Recycle Bin List */}
      {filteredItems.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto flex items-center justify-center">
              <Archive className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {counts.total === 0 ? 'Recycle Bin is Empty' : 'No matching deleted records'}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {counts.total === 0
                ? 'When you delete a student record from any Student Profile, it moves here safely so you can restore it later.'
                : 'Try clearing your search or department filter to see all deleted records.'}
            </p>
            {counts.total === 0 ? (
              <Button variant="outline" size="sm" onClick={() => navigate('/students')}>
                Go to Student Directory
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchQuery('');
                  setDeptFilter('ALL');
                }}
              >
                Clear Filters
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <th className="py-3.5 px-4 font-semibold">Student</th>
                  <th className="py-3.5 px-4 font-semibold">Department</th>
                  <th className="py-3.5 px-4 font-semibold">Type</th>
                  <th className="py-3.5 px-4 font-semibold">Reason</th>
                  <th className="py-3.5 px-4 font-semibold">Deleted</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredItems.map((entry) => {
                  const s = entry.student || {};
                  return (
                    <tr key={entry.binId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">{s.name || '—'}</div>
                        <div className="text-xs font-mono text-slate-500">{s.usn || s.id}</div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                        <div>{s.dept || '—'}</div>
                        <div className="text-xs text-slate-500">{s.yearTitle || (s.year ? `Year ${s.year}` : '')}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge
                          variant={
                            entry.recordType === 'scanned'
                              ? 'teal'
                              : entry.recordType === 'custom'
                              ? 'blue'
                              : 'neutral'
                          }
                          size="xs"
                        >
                          {entry.recordType === 'scanned'
                            ? 'Scanned Form'
                            : entry.recordType === 'custom'
                            ? 'Added Record'
                            : 'Directory'}
                        </Badge>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300 max-w-xs">
                        <span className="line-clamp-2">{entry.reason || 'Removed from active directory'}</span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500 dark:text-slate-400">
                        <div className="font-mono text-slate-700 dark:text-slate-300">
                          {formatDeletedDate(entry.deletedAt)}
                        </div>
                        <div>by {entry.deletedBy || 'Staff'}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="xs"
                            icon={RotateCcw}
                            onClick={() => handleRestore(entry)}
                            className="border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30"
                          >
                            Restore
                          </Button>
                          <Button
                            variant="ghost"
                            size="xs"
                            icon={Trash2}
                            onClick={() => setConfirmPermanent(entry)}
                            className="text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                          >
                            Delete Forever
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Permanent Delete Single Confirmation Modal */}
      <Modal
        isOpen={Boolean(confirmPermanent)}
        onClose={() => setConfirmPermanent(null)}
        size="md"
        title="Permanently Delete Student Record?"
        description="This action cannot be undone. The record will be removed from the Recycle Bin forever."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setConfirmPermanent(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" icon={Trash2} onClick={handleConfirmPermanentDelete}>
              Delete Forever
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-3.5 text-sm text-rose-900 dark:text-rose-200">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            You are about to permanently remove{' '}
            <strong>
              {confirmPermanent?.student?.name} ({confirmPermanent?.student?.usn})
            </strong>
            . If it has an attached scanned paper record, that copy will also be deleted.
          </div>
        </div>
      </Modal>

      {/* Empty Entire Recycle Bin Confirmation Modal */}
      <Modal
        isOpen={confirmEmptyAll}
        onClose={() => setConfirmEmptyAll(false)}
        size="md"
        title="Empty Entire Recycle Bin?"
        description="All records currently in the Recycle Bin will be permanently erased."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setConfirmEmptyAll(false)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" icon={Trash2} onClick={handleConfirmEmptyAll}>
              Empty {counts.total} Record{counts.total === 1 ? '' : 's'}
            </Button>
          </>
        }
      >
        <div className="flex items-start gap-3 rounded-lg border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/30 p-3.5 text-sm text-rose-900 dark:text-rose-200">
          <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            This will permanently delete <strong>{counts.total}</strong> student record
            {counts.total === 1 ? '' : 's'}. You cannot undo this action.
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default RecycleBinPage;
