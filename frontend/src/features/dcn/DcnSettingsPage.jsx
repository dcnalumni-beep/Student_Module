import React, { useCallback, useEffect, useState } from 'react';
import { Settings, Shield, Users, History, Plus, RefreshCw } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Tabs } from '../../components/ui/Tabs';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { dcnApi, extractApiError } from '../../services/dcnApi';
import {
  useDcnState,
  updateSettings,
  addClassGroup,
  saveUserAccount,
  resetDemoWorkspace,
} from '../../services/dcnStore';

export function DcnSettingsPage() {
  const { user, isDemoSession } = useAuth();
  const { notify } = useNotification();
  const state = useDcnState();
  const isAdmin = user?.role === 'ADMIN';
  const [liveSettings, setLiveSettings] = useState(null);
  const [liveGroups, setLiveGroups] = useState([]);
  const [liveUsers, setLiveUsers] = useState([]);
  const [liveLogs, setLiveLogs] = useState([]);
  const [loadErr, setLoadErr] = useState('');

  const fetchLive = useCallback(async () => {
    if (isDemoSession) return;
    setLoadErr('');
    try {
      const reqs = [dcnApi.listSettings(), dcnApi.listClassGroups(), dcnApi.listAuditLogs()];
      if (isAdmin) reqs.push(dcnApi.listUsers());
      const [sRows, cg, aud, usr] = await Promise.all(reqs);
      const map = {};
      for (const r of sRows || []) {
        map[r.setting_key] = typeof r.setting_value === 'string' ? JSON.parse(r.setting_value) : r.setting_value;
      }
      setLiveSettings({ ...state.settings, ...map });
      setLiveGroups((cg || []).map((g) => ({ id: g.id, code: g.code, name: g.name, yearOfStudy: g.year_of_study, batch: g.academic_batch })));
      setLiveLogs((aud || []).map((l) => ({ id: l.id, module: l.module, action: l.action, actorName: l.actor_name, actorRole: l.actor_role, summary: l.summary, at: l.created_at })));
      if (usr) setLiveUsers((usr || []).map((u) => ({ id: u.id, username: u.email, fullName: `${u.first_name || ''} ${u.last_name || ''}`.trim(), role: u.role_code, status: u.status })));
    } catch (err) {
      setLoadErr(extractApiError(err, 'Failed to load settings from MySQL.'));
    }
  }, [isDemoSession, isAdmin]);

  useEffect(() => { fetchLive(); }, [fetchLive]);

  const activeSettings = isDemoSession ? state.settings : (liveSettings || state.settings);
  const activeGroups = isDemoSession ? state.classGroups : liveGroups;
  const activeUsers = isDemoSession ? state.userAccounts : liveUsers;
  const activeLogs = isDemoSession ? state.auditLogs : liveLogs;

  const [tab, setTab] = useState('policies');
  const [newGroup, setNewGroup] = useState({ code: '', name: '', yearOfStudy: 1, section: 'B', batch: '2026–2029' });
  const [moeLabel, setMoeLabel] = useState(activeSettings.moeLabel || '');

  const handleToggle = async (key, val) => {
    try {
      if (isDemoSession) updateSettings(user, { [key]: val });
      else { await dcnApi.updateSettings({ [key]: val }); await fetchLive(); }
      notify.success('Policy setting updated.');
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleAddClassGroup = async (e) => {
    e.preventDefault();
    try {
      if (isDemoSession) {
        addClassGroup(user, { ...newGroup, yearOfStudy: Number(newGroup.yearOfStudy) });
      } else {
        await dcnApi.createClassGroup({
          code: newGroup.code, name: newGroup.name, yearOfStudy: Number(newGroup.yearOfStudy),
          sectionLabel: newGroup.section || 'A', academicBatch: newGroup.batch || '2026-2029',
        });
        await fetchLive();
      }
      notify.success(`Added class group ${newGroup.code.toUpperCase()}.`);
      setNewGroup({ code: '', name: '', yearOfStudy: 1, section: 'B', batch: '2026–2029' });
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleToggleUserStatus = async (acc) => {
    try {
      const nextStatus = acc.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
      if (isDemoSession) saveUserAccount(user, { ...acc, status: acc.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' });
      else { await dcnApi.updateUser(acc.id, { status: nextStatus }); await fetchLive(); }
      notify.success(`${acc.username} marked ${nextStatus}.`);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & System Management"
        subtitle="Configurable departmental policies, flexible class groups, user accounts, role permissions & audit history."
        badge={<Badge variant="neutral">{isAdmin ? 'Admin Edit Enabled' : 'HOD View Only'}</Badge>}
      >
        {isAdmin && isDemoSession && (
          <Button variant="outline" size="sm" icon={RefreshCw} onClick={() => {
            resetDemoWorkspace(user);
            notify.success('Reset workspace back to clean DEMO baseline.');
          }}>
            Reset Demo Data
          </Button>
        )}
      </PageHeader>
      {loadErr && <div className="rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-800 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">{loadErr}</div>}

      <Tabs
        tabs={[
          { id: 'policies', label: 'Configurable Policies', icon: Settings },
          { id: 'classes', label: 'Class Groups', icon: Users, count: activeGroups.length },
          ...(isAdmin || isDemoSession ? [{ id: 'accounts', label: 'User Accounts', icon: Users, count: activeUsers.length }] : []),
          { id: 'permissions', label: 'Role Matrix', icon: Shield },
          { id: 'audit', label: 'Activity History', icon: History, count: activeLogs.length },
        ]}
        activeTab={tab}
        onChange={setTab}
        variant="underline"
      />

      {tab === 'policies' && (
        <Card>
          <CardHeader>
            <CardTitle>Unconfirmed / Configurable DCN Institutional Policies</CardTitle>
            <CardDescription>All defaults remain flexible until officially confirmed by the department.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="rounded-lg border p-3.5 space-y-2 dark:border-slate-700">
                <label className="font-semibold block">Tutor Assignment Authority</label>
                <select disabled={!isAdmin} value={activeSettings.tutorAssignmentAuthority} onChange={(e) => handleToggle('tutorAssignmentAuthority', e.target.value)} className="w-full rounded border px-3 py-1.5 dark:bg-slate-900 dark:border-slate-700">
                  <option value="HOD_PRIMARY_ADMIN_BACKUP">HOD Primary + Admin Backup</option>
                  <option value="HOD_ONLY">HOD Only</option>
                  <option value="ADMIN_ONLY">Administrator Only</option>
                </select>
              </div>
              <div className="rounded-lg border p-3.5 space-y-2 dark:border-slate-700">
                <label className="font-semibold block">Permanent Delete Policy (Recycle Bin)</label>
                <select disabled={!isAdmin} value={activeSettings.permanentDeletePolicy} onChange={(e) => handleToggle('permanentDeletePolicy', e.target.value)} className="w-full rounded border px-3 py-1.5 dark:bg-slate-900 dark:border-slate-700">
                  <option value="ADMIN_ONLY">Admin Only</option>
                  <option value="HOD_AND_ADMIN">Admin &amp; HOD</option>
                </select>
              </div>
              <div className="rounded-lg border p-3.5 space-y-2 dark:border-slate-700">
                <label className="font-semibold block">MOE Display Label (Keep Configurable)</label>
                <div className="flex gap-2">
                  <input disabled={!isAdmin} value={moeLabel} onChange={(e) => setMoeLabel(e.target.value)} className="flex-1 rounded border px-3 py-1.5 dark:bg-slate-900 dark:border-slate-700" />
                  {isAdmin && <Button variant="primary" size="xs" onClick={() => handleToggle('moeLabel', moeLabel)}>Save</Button>}
                </div>
              </div>
              <div className="rounded-lg border p-3.5 space-y-2 dark:border-slate-700">
                <label className="font-semibold block">Student Placement Visibility</label>
                <select disabled={!isAdmin} value={activeSettings.studentPlacementVisibility} onChange={(e) => handleToggle('studentPlacementVisibility', e.target.value)} className="w-full rounded border px-3 py-1.5 dark:bg-slate-900 dark:border-slate-700">
                  <option value="AGGREGATE_ONLY">Aggregate Stats + Own Record</option>
                  <option value="OWN_ONLY">Own Record Only</option>
                  <option value="PUBLISHED_COMPANIES">Published Companies Only</option>
                </select>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <label className="flex items-center gap-2">
                <input type="checkbox" disabled={!isAdmin} checked={activeSettings.allowCoTutor} onChange={(e) => handleToggle('allowCoTutor', e.target.checked)} />
                Allow Co-Tutor assignments alongside Primary Tutor
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" disabled={!isAdmin} checked={activeSettings.allowLabInChargeEdit} onChange={(e) => handleToggle('allowLabInChargeEdit', e.target.checked)} />
                Allow assigned Lab In-Charge faculty to edit their own laboratory details
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" disabled={!isAdmin} checked={activeSettings.adminCanViewCommunityIncome} onChange={(e) => handleToggle('adminCanViewCommunityIncome', e.target.checked)} />
                Allow Admin to view Community / Income confidential fields
              </label>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === 'classes' && (
        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle>Active DCN Class Groups (Years 1–3)</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              {activeGroups.map((g) => (
                <div key={g.id} className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                  <span><strong className="font-mono">{g.code}</strong> — {g.name} ({g.batch})</span>
                  <Badge variant="blue" size="xs">Year {g.yearOfStudy}</Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Add Section / Class Group</CardTitle><CardDescription>Supports 1 or multiple sections per year without redesign.</CardDescription></CardHeader>
            <CardContent>
              <form onSubmit={handleAddClassGroup} className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-sm">
                <input required placeholder="Code (e.g. DCN-2B)" value={newGroup.code} onChange={(e) => setNewGroup({ ...newGroup, code: e.target.value })} className="rounded border px-3 py-2 font-mono dark:bg-slate-900 dark:border-slate-700" />
                <input required placeholder="Name" value={newGroup.name} onChange={(e) => setNewGroup({ ...newGroup, name: e.target.value })} className="rounded border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
                <select value={newGroup.yearOfStudy} onChange={(e) => setNewGroup({ ...newGroup, yearOfStudy: Number(e.target.value) })} className="rounded border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
                  <option value={1}>Year 1</option>
                  <option value={2}>Year 2</option>
                  <option value={3}>Year 3</option>
                </select>
                <input placeholder="Batch" value={newGroup.batch} onChange={(e) => setNewGroup({ ...newGroup, batch: e.target.value })} className="rounded border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
                <Button type="submit" variant="primary" size="sm" icon={Plus}>Add Group</Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {tab === 'accounts' && (
        <Card className="overflow-hidden">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/70 border-b text-xs uppercase text-slate-500">
                <th className="py-3 px-4">Username</th>
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Status</th>
                {isAdmin && <th className="py-3 px-4 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {activeUsers.map((acc) => (
                <tr key={acc.id}>
                  <td className="py-3 px-4 font-mono text-xs">{acc.username}</td>
                  <td className="py-3 px-4 font-medium">{acc.fullName}</td>
                  <td className="py-3 px-4"><Badge variant="blue" size="xs">{acc.role}</Badge></td>
                  <td className="py-3 px-4"><Badge variant={acc.status === 'ACTIVE' ? 'success' : 'danger'} size="xs">{acc.status}</Badge></td>
                  {isAdmin && (
                    <td className="py-3 px-4 text-right">
                      <Button variant="outline" size="xs" onClick={() => handleToggleUserStatus(acc)}>
                        {acc.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                      </Button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === 'permissions' && (
        <Card className="overflow-hidden">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/70 border-b text-xs uppercase text-slate-500">
                <th className="py-3 px-4">Capability</th>
                <th className="py-3 px-3 text-center">ADMIN</th>
                <th className="py-3 px-3 text-center">HOD</th>
                <th className="py-3 px-3 text-center">TUTOR</th>
                <th className="py-3 px-3 text-center">FACULTY</th>
                <th className="py-3 px-3 text-center">STUDENT</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {[
                ['Student Database CRUD', 'All', 'View All', 'Assigned Class', 'Basic View', 'Own Only'],
                ['Confidential Ward Meetings', 'Hidden', 'View All', 'Assigned Class', 'Hidden', 'Hidden'],
                ['Placement & Higher Studies Write', 'Yes', 'View', 'View', 'View', 'Own Only'],
                ['Faculty Directory CRUD', 'Yes', 'View', 'View', 'View', 'Public Info'],
                ['Labs (HW / SW / Layout)', 'Backup', 'Oversight', 'In-Charge Only', 'In-Charge Only', 'View Info'],
                ['Timetable Upload & Publish', 'Yes', 'View', 'View', 'View', 'View'],
                ['Industrial Visits (I.V.) Edit', 'All', 'Oversight', 'If In-Charge', 'If In-Charge', 'Published'],
                ['Projects Management', 'All', 'Oversight', 'Assigned Class', 'Guided Only', 'Own Only'],
              ].map(([cap, ...vals]) => (
                <tr key={cap}>
                  <td className="py-2.5 px-4 font-semibold">{cap}</td>
                  {vals.map((v, idx) => <td key={idx} className="py-2.5 px-3 text-center text-slate-600 dark:text-slate-300">{v}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {tab === 'audit' && (
        <Card className="overflow-hidden">
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[520px] overflow-auto">
            {activeLogs.map((a) => (
              <div key={a.id} className="px-4 py-3 text-xs sm:text-sm flex flex-wrap justify-between gap-2">
                <div>
                  <span className="font-semibold text-[#0F172A] dark:text-white">{a.module} &bull; {a.action}</span>
                  <span className="text-slate-500 ml-2">by {a.actorName} ({a.actorRole})</span>
                  <p className="text-slate-600 dark:text-slate-400 text-xs mt-0.5">{a.summary}</p>
                </div>
                <span className="font-mono text-xs text-slate-400">{new Date(a.at).toLocaleString('en-GB')}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

export default DcnSettingsPage;
