import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { Wifi, Network, Cpu, Plus, Trash2, Edit3, Clock, BookOpen } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { DemoBanner } from '../../components/ui/DemoBanner';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { dcnApi, extractApiError } from '../../services/dcnApi';
import { useDcnState, canManageLab, updateLab } from '../../services/dcnStore';
import { cn } from '../../utils/cn';

const LAB_ICONS = {
  'wireless-network': Wifi,
  'computer-networking': Network,
  iot: Cpu,
};

export function DcnLabManagementPage() {
  const { user, isDemoSession } = useAuth();
  const { notify } = useNotification();
  const state = useDcnState();
  const [liveLabs, setLiveLabs] = useState([]);
  const [liveFaculty, setLiveFaculty] = useState([]);
  const [livePublishedTt, setLivePublishedTt] = useState(null);
  const [loading, setLoading] = useState(!isDemoSession);
  const [loadErr, setLoadErr] = useState('');

  const parseArr = (v) => {
    if (Array.isArray(v)) return v;
    if (typeof v === 'string' && v.trim()) {
      try { const p = JSON.parse(v); return Array.isArray(p) ? p : []; } catch { return []; }
    }
    return [];
  };

  const fetchLive = useCallback(async () => {
    if (isDemoSession) return;
    setLoading(true);
    setLoadErr('');
    try {
      const reqs = [dcnApi.listLabs(), dcnApi.listFaculty()];
      if (user?.role !== 'STUDENT') reqs.push(dcnApi.listTimetableVersions());
      const [labsRows, facRows, ttRows] = await Promise.all(reqs);
      setLiveLabs((labsRows || []).map((l) => ({
        id: l.id,
        slug: l.slug,
        name: l.name,
        location: l.location || '',
        description: l.description || '',
        inChargeFacultyId: l.in_charge_faculty_id,
        facilities: parseArr(l.facilities_json),
        layoutNotes: l.layout_notes || '',
        technicalCourses: parseArr(l.technical_courses_json),
        hardware: Array.isArray(l.hardware) ? l.hardware : [],
        software: Array.isArray(l.software) ? l.software : [],
      })));
      setLiveFaculty((facRows || []).map((f) => ({ id: f.id, fullName: f.full_name || f.fullName })));
      const pub = (ttRows || []).find((v) => v.status === 'PUBLISHED');
      setLivePublishedTt(pub ? { versionLabel: pub.version_label, slots: pub.slots || [] } : null);
    } catch (err) {
      setLoadErr(extractApiError(err, 'Failed to load laboratories from MySQL.'));
      setLiveLabs([]);
    } finally {
      setLoading(false);
    }
  }, [isDemoSession, user?.role]);

  useEffect(() => { fetchLive(); }, [fetchLive]);

  const labsList = isDemoSession ? state.labs : liveLabs;
  const facultyList = isDemoSession ? state.faculty : liveFaculty;

  const [activeSlug, setActiveSlug] = useState('wireless-network');
  const [hwModal, setHwModal] = useState(false);
  const [swModal, setSwModal] = useState(false);
  const [infoModal, setInfoModal] = useState(false);

  const [hwForm, setHwForm] = useState({ itemName: '', category: 'Networking Device', specifications: '', quantity: '', status: 'UNVERIFIED' });
  const [swForm, setSwForm] = useState({ softwareName: '', version: '', licenseType: '', purpose: '' });
  const [infoForm, setInfoForm] = useState({ location: '', description: '', layoutNotes: '', inChargeFacultyId: '' });

  const lab = labsList.find((l) => l.slug === activeSlug) || labsList[0] || null;
  const inCharge = facultyList.find((f) => String(f.id) === String(lab?.inChargeFacultyId));
  const canEdit = lab
    ? (isDemoSession
        ? canManageLab(state, user, lab)
        : (user?.role === 'ADMIN' || (['FACULTY', 'TUTOR'].includes(user?.role) && user?.facultyId && String(lab.inChargeFacultyId) === String(user.facultyId))))
    : false;

  // Pull read-only Lab Timetable strictly from the PUBLISHED timetable version
  const publishedTimetable = useMemo(
    () => (isDemoSession ? state.timetableVersions.find((v) => v.status === 'PUBLISHED') || null : livePublishedTt),
    [isDemoSession, state.timetableVersions, livePublishedTt]
  );
  const labSlots = useMemo(() => {
    if (!publishedTimetable || !lab) return [];
    return (publishedTimetable.slots || []).filter((s) => String(s.labId) === String(lab.id));
  }, [publishedTimetable, lab]);

  const handleAddHw = async (e) => {
    e.preventDefault();
    try {
      if (isDemoSession) {
        const next = [{ ...hwForm, id: `HW-${Date.now()}` }, ...(lab.hardware || [])];
        updateLab(user, lab.id, { hardware: next });
      } else {
        await dcnApi.addLabHardware(lab.id, {
          itemName: hwForm.itemName,
          category: hwForm.category,
          specifications: hwForm.specifications || null,
          quantity: hwForm.quantity === '' ? null : Number(hwForm.quantity),
          status: hwForm.status,
        });
        await fetchLive();
      }
      notify.success(`Added hardware entry to ${lab.name}.`);
      setHwModal(false);
      setHwForm({ itemName: '', category: 'Networking Device', specifications: '', quantity: '', status: 'UNVERIFIED' });
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleRemoveHw = async (hwId) => {
    try {
      if (isDemoSession) {
        updateLab(user, lab.id, { hardware: (lab.hardware || []).filter((h) => h.id !== hwId) });
      } else {
        await dcnApi.deleteLabHardware(lab.id, hwId);
        await fetchLive();
      }
      notify.success('Hardware entry removed.');
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleAddSw = async (e) => {
    e.preventDefault();
    try {
      if (isDemoSession) {
        const next = [{ ...swForm, id: `SW-${Date.now()}` }, ...(lab.software || [])];
        updateLab(user, lab.id, { software: next });
      } else {
        await dcnApi.addLabSoftware(lab.id, swForm);
        await fetchLive();
      }
      notify.success(`Added software entry to ${lab.name}.`);
      setSwModal(false);
      setSwForm({ softwareName: '', version: '', licenseType: '', purpose: '' });
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleRemoveSw = async (swId) => {
    try {
      if (isDemoSession) {
        updateLab(user, lab.id, { software: (lab.software || []).filter((s) => s.id !== swId) });
      } else {
        await dcnApi.deleteLabSoftware(lab.id, swId);
        await fetchLive();
      }
      notify.success('Software entry removed.');
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleSaveInfo = async (e) => {
    e.preventDefault();
    try {
      if (isDemoSession) {
        updateLab(user, lab.id, infoForm);
      } else {
        await dcnApi.updateLab(lab.id, {
          location: infoForm.location || null,
          description: infoForm.description || null,
          layoutNotes: infoForm.layoutNotes || null,
          ...(user?.role === 'ADMIN' && infoForm.inChargeFacultyId ? { inChargeFacultyId: Number(infoForm.inChargeFacultyId) } : {}),
        });
        await fetchLive();
      }
      notify.success(`Updated ${lab.name} information.`);
      setInfoModal(false);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const Icon = LAB_ICONS[lab?.slug] || Network;

  if (!isDemoSession && loading) {
    return <Card><CardContent className="py-12 text-center text-sm text-slate-500">Loading laboratories from MySQL...</CardContent></Card>;
  }

  if (!isDemoSession && loadErr) {
    return (
      <div className="space-y-4">
        <PageHeader title="Lab Management" subtitle="DCN laboratories (Wireless Network, Computer Networking, IoT)" />
        <div className="rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-800 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">{loadErr}</div>
      </div>
    );
  }

  if (!lab) {
    return (
      <div className="space-y-4">
        <PageHeader title="Lab Management" subtitle="DCN laboratories (Wireless Network, Computer Networking, IoT)" />
        <Card><CardContent className="py-12 text-center text-sm text-slate-500">No laboratories are registered in MySQL (`dcn_labs`) yet.</CardContent></Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lab Management"
        subtitle="Dedicated management pages for DCN's three laboratories. Note: CCNA is a technical course conducted inside a lab — not a laboratory name."
        badge={<Badge variant="neutral">3 Laboratories</Badge>}
      />

      {isDemoSession && <DemoBanner message="Demo Preview: No equipment quantities or software versions are fabricated." />}

      {/* 3 Dedicated Lab Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {labsList.map((l) => {
          const LIcon = LAB_ICONS[l.slug] || Network;
          const active = l.slug === lab.slug;
          const owner = facultyList.find((f) => String(f.id) === String(l.inChargeFacultyId));
          return (
            <button
              key={l.id}
              type="button"
              onClick={() => setActiveSlug(l.slug)}
              className={cn(
                'text-left p-5 rounded-xl border transition-all flex items-start gap-3.5',
                active
                  ? 'bg-[#0F172A] text-white border-[#0F172A] shadow-sm'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-blue-400'
              )}
            >
              <div className={cn('w-11 h-11 rounded-lg flex items-center justify-center shrink-0', active ? 'bg-blue-600 text-white' : 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400')}>
                <LIcon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-bold text-base truncate">{l.name}</div>
                <div className={cn('text-xs mt-0.5 truncate', active ? 'text-slate-300' : 'text-slate-500')}>
                  In-Charge: {owner?.fullName || 'Unassigned'}
                </div>
                <div className={cn('text-xs font-mono mt-1', active ? 'text-blue-300' : 'text-slate-400')}>
                  {(l.hardware || []).length} HW &bull; {(l.software || []).length} SW entries
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Lab Dedicated Page */}
      <Card>
        <CardHeader className="flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#0F172A] text-white flex items-center justify-center">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <CardTitle>{lab.name}</CardTitle>
              <CardDescription>{lab.location} &bull; In-Charge: {inCharge?.fullName || 'Unassigned'}</CardDescription>
            </div>
          </div>
          {canEdit && (
            <Button
              variant="outline"
              size="sm"
              icon={Edit3}
              onClick={() => {
                setInfoForm({
                  location: lab.location || '',
                  description: lab.description || '',
                  layoutNotes: lab.layoutNotes || '',
                  inChargeFacultyId: lab.inChargeFacultyId || '',
                });
                setInfoModal(true);
              }}
            >
              Edit Lab Info
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-5 text-sm">
          <p className="text-slate-700 dark:text-slate-300">{lab.description}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-4 space-y-1.5">
              <h4 className="font-semibold text-xs uppercase tracking-wider text-slate-500">Available Facilities</h4>
              <ul className="list-disc pl-5 space-y-1 text-slate-700 dark:text-slate-300">
                {(lab.facilities || []).map((f, idx) => <li key={idx}>{f}</li>)}
              </ul>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-4 space-y-1.5">
              <h4 className="font-semibold text-xs uppercase tracking-wider text-slate-500">Physical Lab Layout</h4>
              <p className="text-slate-700 dark:text-slate-300">{lab.layoutNotes}</p>
            </div>
          </div>

          <div className="rounded-lg border border-blue-200 dark:border-blue-800/60 bg-blue-50/40 dark:bg-blue-950/20 p-4 space-y-1.5">
            <div className="flex items-center gap-2 font-semibold text-blue-900 dark:text-blue-300 text-xs uppercase tracking-wider">
              <BookOpen className="w-4 h-4" />
              Technical Courses Conducted Here
            </div>
            <div className="flex flex-wrap gap-2 pt-1">
              {(lab.technicalCourses || []).map((c, idx) => (
                <Badge key={idx} variant="blue" size="xs">{c}</Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Hardware & Software Inventories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Hardware &amp; Equipment Inventory</CardTitle>
              <CardDescription>Verified networking gear, systems &amp; specifications</CardDescription>
            </div>
            {canEdit && (
              <Button variant="primary" size="xs" icon={Plus} onClick={() => setHwModal(true)}>Add Hardware</Button>
            )}
          </CardHeader>
          <CardContent>
            {(lab.hardware || []).length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No verified hardware entries recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {lab.hardware.map((hw) => (
                  <div key={hw.id} className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 flex items-start justify-between gap-2 text-sm">
                    <div>
                      <div className="font-semibold">{hw.itemName} <span className="text-xs text-slate-500 font-normal">({hw.category})</span></div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">{hw.specifications || 'No specs recorded'} &bull; Qty: {hw.quantity || 'Unverified'}</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge variant="neutral" size="xs">{hw.status}</Badge>
                      {canEdit && <button type="button" onClick={() => handleRemoveHw(hw.id)} className="p-1 text-rose-600 hover:bg-rose-50 rounded"><Trash2 className="w-3.5 h-3.5" /></button>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>Software Configuration &amp; Versions</CardTitle>
              <CardDescription>Installed tools, OS images &amp; technical applications</CardDescription>
            </div>
            {canEdit && (
              <Button variant="primary" size="xs" icon={Plus} onClick={() => setSwModal(true)}>Add Software</Button>
            )}
          </CardHeader>
          <CardContent>
            {(lab.software || []).length === 0 ? (
              <p className="text-sm text-slate-500 py-6 text-center">No verified software entries recorded yet.</p>
            ) : (
              <div className="space-y-2">
                {lab.software.map((sw) => (
                  <div key={sw.id} className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 flex items-start justify-between gap-2 text-sm">
                    <div>
                      <div className="font-semibold">{sw.softwareName} {sw.version && <span className="font-mono text-xs text-blue-600">v{sw.version}</span>}</div>
                      <div className="text-xs text-slate-600 dark:text-slate-400">{sw.purpose || 'General lab tool'} {sw.licenseType ? `• ${sw.licenseType}` : ''}</div>
                    </div>
                    {canEdit && <button type="button" onClick={() => handleRemoveSw(sw.id)} className="p-1 text-rose-600 hover:bg-rose-50 rounded"><Trash2 className="w-3.5 h-3.5" /></button>}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Read-Only Lab Timetable (Sourced Strictly from Published Timetable!) */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-600" />
            <div>
              <CardTitle>{lab.name} — Active Lab Timetable</CardTitle>
              <CardDescription>Read-only view managed strictly through Timetable Management (no conflicting edits).</CardDescription>
            </div>
          </div>
          <Badge variant={publishedTimetable ? 'success' : 'neutral'} size="xs">
            {publishedTimetable ? publishedTimetable.versionLabel : 'No Published Timetable'}
          </Badge>
        </CardHeader>
        <CardContent>
          {labSlots.length === 0 ? (
            <p className="text-sm text-slate-500 py-4 text-center">
              No scheduled sessions for {lab.name} in the currently published timetable.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/70 border-b text-xs uppercase text-slate-500">
                    <th className="py-2 px-3">Day</th>
                    <th className="py-2 px-3">Period</th>
                    <th className="py-2 px-3">Class</th>
                    <th className="py-2 px-3">Subject</th>
                    <th className="py-2 px-3">Faculty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {labSlots.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2 px-3 font-medium">{s.day}</td>
                      <td className="py-2 px-3 font-mono text-xs">P{s.periodIndex} {s.startTime ? `(${s.startTime})` : ''}</td>
                      <td className="py-2 px-3">{s.classCode || '—'}</td>
                      <td className="py-2 px-3">{s.subjectName}</td>
                      <td className="py-2 px-3 text-slate-600 dark:text-slate-400">{s.facultyName || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modals */}
      <Modal isOpen={hwModal} onClose={() => setHwModal(false)} title={`Add Hardware — ${lab.name}`} footer={<><Button variant="outline" size="sm" onClick={() => setHwModal(false)}>Cancel</Button><Button type="submit" form="hw-form" variant="primary" size="sm">Save Hardware</Button></>}>
        <form id="hw-form" onSubmit={handleAddHw} className="space-y-3 text-sm">
          <input required placeholder="Equipment / Item Name" value={hwForm.itemName} onChange={(e) => setHwForm({ ...hwForm, itemName: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <input placeholder="Category (e.g., Router, Switch, Workstation, Sensor Kit)" value={hwForm.category} onChange={(e) => setHwForm({ ...hwForm, category: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <input placeholder="Specifications" value={hwForm.specifications} onChange={(e) => setHwForm({ ...hwForm, specifications: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <div className="grid grid-cols-2 gap-3">
            <input type="number" min="0" placeholder="Verified Quantity" value={hwForm.quantity} onChange={(e) => setHwForm({ ...hwForm, quantity: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
            <select value={hwForm.status} onChange={(e) => setHwForm({ ...hwForm, status: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
              <option value="OPERATIONAL">OPERATIONAL</option>
              <option value="MAINTENANCE">MAINTENANCE</option>
              <option value="UNVERIFIED">UNVERIFIED</option>
            </select>
          </div>
        </form>
      </Modal>

      <Modal isOpen={swModal} onClose={() => setSwModal(false)} title={`Add Software — ${lab.name}`} footer={<><Button variant="outline" size="sm" onClick={() => setSwModal(false)}>Cancel</Button><Button type="submit" form="sw-form" variant="primary" size="sm">Save Software</Button></>}>
        <form id="sw-form" onSubmit={handleAddSw} className="space-y-3 text-sm">
          <input required placeholder="Software / Tool Name" value={swForm.softwareName} onChange={(e) => setSwForm({ ...swForm, softwareName: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <div className="grid grid-cols-2 gap-3">
            <input placeholder="Version (e.g., 8.2)" value={swForm.version} onChange={(e) => setSwForm({ ...swForm, version: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
            <input placeholder="License (Free / Open / Licensed)" value={swForm.licenseType} onChange={(e) => setSwForm({ ...swForm, licenseType: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          </div>
          <input placeholder="Purpose / Practical usage" value={swForm.purpose} onChange={(e) => setSwForm({ ...swForm, purpose: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
        </form>
      </Modal>

      <Modal isOpen={infoModal} onClose={() => setInfoModal(false)} title={`Edit Lab Info — ${lab.name}`} footer={<><Button variant="outline" size="sm" onClick={() => setInfoModal(false)}>Cancel</Button><Button type="submit" form="info-form" variant="primary" size="sm">Save Changes</Button></>}>
        <form id="info-form" onSubmit={handleSaveInfo} className="space-y-3 text-sm">
          <input placeholder="Location / Room" value={infoForm.location} onChange={(e) => setInfoForm({ ...infoForm, location: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <textarea rows={3} placeholder="Description" value={infoForm.description} onChange={(e) => setInfoForm({ ...infoForm, description: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <textarea rows={2} placeholder="Layout notes" value={infoForm.layoutNotes} onChange={(e) => setInfoForm({ ...infoForm, layoutNotes: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          {user?.role === 'ADMIN' && (
            <select value={infoForm.inChargeFacultyId} onChange={(e) => setInfoForm({ ...infoForm, inChargeFacultyId: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
              <option value="">— Assign Lab In-Charge —</option>
              {facultyList.map((f) => <option key={f.id} value={f.id}>{f.fullName}</option>)}
            </select>
          )}
        </form>
      </Modal>
    </div>
  );
}

export default DcnLabManagementPage;
