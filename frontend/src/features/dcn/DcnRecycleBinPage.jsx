import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, RotateCcw, ArrowLeft, Archive, AlertTriangle } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { Card, CardContent } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Modal } from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { dcnApi, extractApiError } from '../../services/dcnApi';
import {
  useDcnState,
  getAssignedClassGroupIds,
  restoreStudent as restoreDemoStudent,
  purgeStudent as purgeDemoStudent,
} from '../../services/dcnStore';

export function DcnRecycleBinPage() {
  const navigate = useNavigate();
  const { user, isDemoSession } = useAuth();
  const { notify } = useNotification();
  const state = useDcnState();
  const [confirmPurge, setConfirmPurge] = useState(null);
  const [liveItems, setLiveItems] = useState([]);
  const [liveDeletePolicy, setLiveDeletePolicy] = useState('ADMIN_ONLY');
  const [loading, setLoading] = useState(!isDemoSession);
  const [loadErr, setLoadErr] = useState('');

  const fetchLive = useCallback(async () => {
    if (isDemoSession) return;
    setLoading(true);
    setLoadErr('');
    try {
      const reqs = [dcnApi.listRecycleBin()];
      if (['ADMIN', 'HOD'].includes(user?.role)) reqs.push(dcnApi.listSettings().catch(() => []));
      const [rows, settingsRows] = await Promise.all(reqs);
      const policyRow = (settingsRows || []).find((s) => s.setting_key === 'permanentDeletePolicy');
      if (policyRow) {
        const val = typeof policyRow.setting_value === 'string'
          ? JSON.parse(policyRow.setting_value)
          : policyRow.setting_value;
        if (val) setLiveDeletePolicy(val);
      }
      const normalized = (rows || []).map((r) => ({
        binId: r.id,
        deletedBy: r.deleted_by || '—',
        deletedRole: '',
        reason: r.delete_reason || 'Removed from active directory',
        student: {
          id: r.id,
          fullName: r.full_name,
          registerNumber: r.register_number,
          classGroupId: r.class_group_id,
          yearOfStudy: r.year_of_study,
        },
      }));
      setLiveItems(normalized);
    } catch (err) {
      setLoadErr(extractApiError(err, 'Failed to load Recycle Bin from server.'));
      setLiveItems([]);
    } finally {
      setLoading(false);
    }
  }, [isDemoSession]);

  useEffect(() => {
    fetchLive();
  }, [fetchLive]);

  const assignedClassIds = useMemo(() => getAssignedClassGroupIds(state, user), [state, user]);
  const items = useMemo(() => {
    if (!isDemoSession) return liveItems;
    if (user?.role === 'ADMIN' || user?.role === 'HOD') return state.recycleBin;
    if (user?.role === 'TUTOR') return state.recycleBin.filter((b) => assignedClassIds.includes(b.student?.classGroupId));
    return [];
  }, [isDemoSession, liveItems, state.recycleBin, user, assignedClassIds]);

  const deletePolicy = isDemoSession ? state.settings.permanentDeletePolicy : liveDeletePolicy;
  const canRestore = ['ADMIN', 'HOD'].includes(user?.role);
  const canPurge =
    deletePolicy === 'HOD_AND_ADMIN'
      ? ['ADMIN', 'HOD'].includes(user?.role)
      : user?.role === 'ADMIN';

  const handleRestore = async (binId) => {
    try {
      if (isDemoSession) {
        restoreDemoStudent(user, binId);
      } else {
        await dcnApi.restoreStudent(binId);
        await fetchLive();
      }
      notify.success('Student record restored to the central DCN Student Database.');
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handlePurge = async () => {
    if (!confirmPurge) return;
    try {
      if (isDemoSession) {
        purgeDemoStudent(user, confirmPurge.binId);
      } else {
        await dcnApi.purgeStudent(confirmPurge.binId);
        await fetchLive();
      }
      notify.success(`Permanently removed ${confirmPurge.student.fullName}. Audit log preserved.`);
      setConfirmPurge(null);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recycle Bin"
        subtitle="Soft-deleted DCN student records. Restoration requires Admin/HOD; permanent deletion follows department policy."
        badge={<Badge variant={items.length > 0 ? 'warning' : 'neutral'}>{items.length} Soft-Deleted</Badge>}
      >
        <Button variant="outline" size="sm" icon={ArrowLeft} onClick={() => navigate('/students')}>
          Back to Students
        </Button>
      </PageHeader>

      {loadErr && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-800 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
          {loadErr}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Records in Recycle Bin" value={items.length} subtitle="Recoverable safely" icon={Trash2} color="navy" />
        <StatCard title="Restore Authority" value="Admin / HOD" subtitle="Configurable policy" icon={RotateCcw} color="emerald" />
        <StatCard
          title="Permanent Delete"
          value={deletePolicy === 'HOD_AND_ADMIN' ? 'Admin & HOD' : 'Admin Only'}
          subtitle={state.settings.recycleBinRetentionDays ? `${state.settings.recycleBinRetentionDays}-day retention` : 'Manual purge only'}
          icon={AlertTriangle}
          color="amber"
        />
      </div>

      {loading ? (
        <Card><CardContent className="py-12 text-center text-sm text-slate-500">Loading Recycle Bin from MySQL...</CardContent></Card>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center space-y-2">
            <Archive className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-base font-semibold text-slate-900 dark:text-white">Recycle Bin is Empty</p>
            <p className="text-sm text-slate-500">Soft-deleted student records appear here safely before any permanent purge.</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-xs uppercase text-slate-500">
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Year / Class</th>
                  <th className="py-3 px-4">Deleted By</th>
                  <th className="py-3 px-4">Reason</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((entry) => (
                  <tr key={entry.binId}>
                    <td className="py-3 px-4">
                      <div className="font-semibold">{entry.student.fullName}</div>
                      <div className="text-xs font-mono text-slate-500">{entry.student.registerNumber}</div>
                    </td>
                    <td className="py-3 px-4 text-xs">Year {entry.student.yearOfStudy}</td>
                    <td className="py-3 px-4 text-xs">{entry.deletedBy}{entry.deletedRole ? ` (${entry.deletedRole})` : ''}</td>
                    <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400">{entry.reason}</td>
                    <td className="py-3 px-4">
                      <div className="flex justify-end gap-2">
                        {canRestore && (
                          <Button variant="outline" size="xs" icon={RotateCcw} onClick={() => handleRestore(entry.binId)}>
                            Restore
                          </Button>
                        )}
                        {canPurge && (
                          <Button variant="danger" size="xs" icon={Trash2} onClick={() => setConfirmPurge(entry)}>
                            Delete Forever
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Modal
        isOpen={Boolean(confirmPurge)}
        onClose={() => setConfirmPurge(null)}
        size="md"
        title="Permanently Delete Record?"
        description="This action cannot be undone. An immutable audit entry will be recorded."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setConfirmPurge(null)}>Cancel</Button>
            <Button variant="danger" size="sm" onClick={handlePurge}>Confirm Permanent Delete</Button>
          </>
        }
      >
        <p className="text-sm">
          Permanently remove <strong>{confirmPurge?.student?.fullName} ({confirmPurge?.student?.registerNumber})</strong>?
        </p>
      </Modal>
    </div>
  );
}

export default DcnRecycleBinPage;
