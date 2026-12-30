import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Users, Plus, Search, Edit3, Trash2, Eye } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { DemoBanner, DemoBadge } from '../../components/ui/DemoBanner';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { dcnApi, extractApiError } from '../../services/dcnApi';
import {
  useDcnState,
  saveFacultyMember as saveDemoFaculty,
  deleteFacultyMember as deleteDemoFaculty,
} from '../../services/dcnStore';

const EMPTY = {
  id: null,
  empCode: '',
  fullName: '',
  gender: 'FEMALE',
  designation: '',
  email: '',
  phone: '',
  qualification: '',
  experienceYears: '',
  responsibilities: '',
  certifications: '',
  publicationsSummary: '',
};

function normalizeFacultyRow(f) {
  const parseArr = (v) => {
    if (Array.isArray(v)) return v;
    if (typeof v === 'string' && v.trim()) {
      try { const p = JSON.parse(v); return Array.isArray(p) ? p : []; } catch { return v.split(',').map((s) => s.trim()).filter(Boolean); }
    }
    return [];
  };
  return {
    id: f.id,
    empCode: f.empCode || f.employee_code || '',
    fullName: f.fullName || f.full_name || '',
    gender: f.gender || '',
    designation: f.designation || '',
    email: f.email || '',
    phone: f.phone || '',
    qualification: f.qualification || '',
    experienceYears: f.experienceYears ?? f.experience_years ?? 0,
    responsibilities: parseArr(f.responsibilities),
    certifications: parseArr(f.certifications),
    publicationsSummary: f.publicationsSummary || f.publications_summary || '',
    isDemoData: Boolean(f.isDemoData),
  };
}

/**
 * DCN Faculty Management — Dual-mode: live MySQL (/api/v1/dcn/faculty) for
 * authenticated sessions; demo preview strictly when isDemoSession === true.
 */
export function DcnFacultyManagementPage() {
  const { user, isDemoSession } = useAuth();
  const { notify } = useNotification();
  const state = useDcnState();

  const isAdmin = user?.role === 'ADMIN';
  const isStudent = user?.role === 'STUDENT';
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [viewing, setViewing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [liveFaculty, setLiveFaculty] = useState([]);
  const [loading, setLoading] = useState(!isDemoSession);
  const [loadErr, setLoadErr] = useState('');

  const fetchLive = useCallback(async () => {
    if (isDemoSession) return;
    setLoading(true);
    setLoadErr('');
    try {
      const rows = await dcnApi.listFaculty();
      setLiveFaculty((rows || []).map(normalizeFacultyRow));
    } catch (err) {
      setLoadErr(extractApiError(err, 'Failed to load faculty directory from server.'));
      setLiveFaculty([]);
    } finally {
      setLoading(false);
    }
  }, [isDemoSession]);

  useEffect(() => {
    fetchLive();
  }, [fetchLive]);

  const facultyList = isDemoSession ? state.faculty : liveFaculty;

  const counts = useMemo(() => {
    const total = facultyList.length;
    const male = facultyList.filter((f) => f.gender === 'MALE').length;
    const female = facultyList.filter((f) => f.gender === 'FEMALE').length;
    return { total, male, female };
  }, [facultyList]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return facultyList;
    return facultyList.filter(
      (f) =>
        f.fullName.toLowerCase().includes(q) ||
        (!isStudent && f.empCode.toLowerCase().includes(q)) ||
        f.designation.toLowerCase().includes(q)
    );
  }, [facultyList, search, isStudent]);

  const handleSave = async (e) => {
    e.preventDefault();
    const payload = {
      employeeCode: form.empCode,
      fullName: form.fullName,
      gender: form.gender || null,
      designation: form.designation,
      email: form.email || null,
      phone: form.phone || null,
      qualification: form.qualification || null,
      experienceYears: Number(form.experienceYears) || 0,
      responsibilities: String(form.responsibilities || '').split(',').map((s) => s.trim()).filter(Boolean),
      certifications: String(form.certifications || '').split(',').map((s) => s.trim()).filter(Boolean),
      publicationsSummary: form.publicationsSummary || null,
      isDemoData: false,
    };
    try {
      if (isDemoSession) {
        saveDemoFaculty(user, { ...form, ...payload, empCode: form.empCode });
      } else if (form.id) {
        await dcnApi.updateFaculty(form.id, payload);
        await fetchLive();
      } else {
        await dcnApi.createFaculty(payload);
        await fetchLive();
      }
      notify.success(`${form.id ? 'Updated' : 'Added'} faculty member ${form.fullName}.`);
      setFormOpen(false);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleDelete = async (f) => {
    try {
      if (isDemoSession) {
        deleteDemoFaculty(user, f.id);
      } else {
        await dcnApi.deleteFaculty(f.id);
        await fetchLive();
      }
      notify.success(`Removed ${f.fullName} from faculty directory.`);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="DCN Faculty Management"
        subtitle={
          isStudent
            ? 'Limited public directory of Computer Networking faculty (for inquiries, contact the DCN Department Office).'
            : 'Computer Networking departmental faculty directory (lab configuration & lab timetables live under Lab Management).'
        }
        badge={<Badge variant="neutral">{counts.total} Faculty</Badge>}
      >
        {isAdmin && (
          <Button variant="primary" size="sm" icon={Plus} onClick={() => { setForm(EMPTY); setFormOpen(true); }}>
            Add Faculty
          </Button>
        )}
      </PageHeader>

      {isDemoSession && (
        <DemoBanner
          message={
            isStudent
              ? 'Student view shows limited public faculty details only. Employee codes, contact numbers, emails, experience, certifications, and publications are restricted.'
              : 'Demo Preview: Faculty profiles shown here are synthetic DEMO records.'
          }
        />
      )}

      {loadErr && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-800 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">
          {loadErr}
        </div>
      )}

      {!isStudent ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatCard title="Total Faculty" value={counts.total} subtitle="DCN Department" icon={Users} color="brand" />
          <StatCard title="Male Faculty" value={counts.male} subtitle="Active roster" icon={Users} color="navy" />
          <StatCard title="Female Faculty" value={counts.female} subtitle="Active roster" icon={Users} color="pink" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard title="Department Faculty" value={counts.total} subtitle="Public directory view" icon={Users} color="brand" />
        </div>
      )}

      <Card>
        <CardContent className="p-4">
          <div className="relative max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isStudent ? 'Search faculty name or designation...' : 'Search faculty name, ID, designation...'}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm"
            />
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-700 text-xs uppercase text-slate-500">
                {!isStudent && <th className="py-3 px-4">Emp Code</th>}
                <th className="py-3 px-4">Name</th>
                <th className="py-3 px-4">Designation</th>
                <th className="py-3 px-4">Qualification</th>
                {!isStudent && <th className="py-3 px-4">Experience</th>}
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr><td colSpan={6} className="py-10 text-center text-slate-500">Loading faculty directory from MySQL...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="py-10 text-center text-slate-500">No faculty records found.</td></tr>
              ) : filtered.map((f) => (
                <tr key={f.id}>
                  {!isStudent && <td className="py-3 px-4 font-mono text-xs">{f.empCode}</td>}
                  <td className="py-3 px-4 font-semibold flex items-center gap-2">
                    <span>{f.fullName}</span>
                    {f.isDemoData && <DemoBadge label="DEMO" />}
                  </td>
                  <td className="py-3 px-4">{f.designation}</td>
                  <td className="py-3 px-4 text-xs text-slate-600 dark:text-slate-400">{f.qualification || '—'}</td>
                  {!isStudent && <td className="py-3 px-4 font-mono text-xs">{f.experienceYears ? `${f.experienceYears} Yrs` : '—'}</td>}
                  <td className="py-3 px-4">
                    <div className="flex justify-end gap-1">
                      <Button variant="outline" size="xs" icon={Eye} onClick={() => setViewing(f)}>
                        {isStudent ? 'View' : 'Profile'}
                      </Button>
                      {isAdmin && (
                        <>
                          <Button variant="ghost" size="xs" icon={Edit3} onClick={() => {
                            setForm({
                              ...EMPTY,
                              ...f,
                              responsibilities: (f.responsibilities || []).join(', '),
                              certifications: (f.certifications || []).join(', '),
                            });
                            setFormOpen(true);
                          }} />
                          <Button variant="ghost" size="xs" icon={Trash2} className="text-rose-600" onClick={() => handleDelete(f)} />
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={Boolean(viewing)}
        onClose={() => setViewing(null)}
        size={isStudent ? 'md' : 'lg'}
        title={viewing?.fullName || 'Faculty Profile'}
        description={isStudent ? (viewing?.designation || '') : `${viewing?.designation || ''} • ${viewing?.empCode || ''}`}
        footer={<Button variant="outline" size="sm" onClick={() => setViewing(null)}>Close</Button>}
      >
        {viewing && (isStudent ? (
          <div className="grid grid-cols-1 gap-4 text-sm">
            <div><span className="text-xs text-slate-500 block">Designation</span><strong>{viewing.designation || '—'}</strong></div>
            <div><span className="text-xs text-slate-500 block">Qualification</span><strong>{viewing.qualification || '—'}</strong></div>
            <div>
              <span className="text-xs text-slate-500 block">Department Role</span>
              <div className="flex flex-wrap gap-1.5 mt-1">
                {(viewing.responsibilities || []).length > 0
                  ? viewing.responsibilities.map((r, i) => <Badge key={i} variant="blue" size="xs">{r}</Badge>)
                  : <span className="text-xs text-slate-400">DCN Faculty Member</span>}
              </div>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Contact</span>
              <strong className="text-slate-600 dark:text-slate-300">Available via DCN Department Office</strong>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div><span className="text-xs text-slate-500 block">Email</span><strong>{viewing.email || '—'}</strong></div>
            <div><span className="text-xs text-slate-500 block">Phone</span><strong>{viewing.phone || '—'}</strong></div>
            <div><span className="text-xs text-slate-500 block">Qualification</span><strong>{viewing.qualification || '—'}</strong></div>
            <div><span className="text-xs text-slate-500 block">Experience</span><strong>{viewing.experienceYears} Years</strong></div>
            <div className="sm:col-span-2"><span className="text-xs text-slate-500 block">Department Responsibilities</span><div className="flex flex-wrap gap-1.5 mt-1">{(viewing.responsibilities || []).map((r, i) => <Badge key={i} variant="blue" size="xs">{r}</Badge>)}</div></div>
            <div className="sm:col-span-2"><span className="text-xs text-slate-500 block">Certifications</span><div className="flex flex-wrap gap-1.5 mt-1">{(viewing.certifications || []).map((r, i) => <Badge key={i} variant="teal" size="xs">{r}</Badge>)}</div></div>
            <div className="sm:col-span-2"><span className="text-xs text-slate-500 block">Publications Summary</span><p className="text-slate-700 dark:text-slate-300 mt-0.5">{viewing.publicationsSummary || '—'}</p></div>
          </div>
        ))}
      </Modal>

      <Modal isOpen={formOpen} onClose={() => setFormOpen(false)} size="lg" title={form.id ? 'Edit Faculty Member' : 'Add DCN Faculty Member'} footer={<><Button variant="outline" size="sm" onClick={() => setFormOpen(false)}>Cancel</Button><Button type="submit" form="dcn-fac-form" variant="primary" size="sm">Save Faculty</Button></>}>
        <form id="dcn-fac-form" onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <input required placeholder="Employee Code *" value={form.empCode} onChange={(e) => setForm({ ...form, empCode: e.target.value })} className="rounded-lg border px-3 py-2 font-mono dark:bg-slate-900 dark:border-slate-700" />
          <input required placeholder="Full Name *" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <input required placeholder="Designation *" value={form.designation} onChange={(e) => setForm({ ...form, designation: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
            <option value="FEMALE">Female</option>
            <option value="MALE">Male</option>
            <option value="OTHER">Other</option>
          </select>
          <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <input placeholder="Qualification" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <input type="number" placeholder="Experience (Years)" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <input placeholder="Responsibilities (comma-separated)" value={form.responsibilities} onChange={(e) => setForm({ ...form, responsibilities: e.target.value })} className="sm:col-span-2 rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <input placeholder="Certifications (comma-separated)" value={form.certifications} onChange={(e) => setForm({ ...form, certifications: e.target.value })} className="sm:col-span-2 rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <textarea rows={2} placeholder="Publications summary" value={form.publicationsSummary} onChange={(e) => setForm({ ...form, publicationsSummary: e.target.value })} className="sm:col-span-2 rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
        </form>
      </Modal>
    </div>
  );
}

export default DcnFacultyManagementPage;
