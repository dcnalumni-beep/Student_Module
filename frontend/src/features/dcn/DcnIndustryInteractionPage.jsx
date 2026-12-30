import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, Factory, Plus, Trash2, Edit3, Users } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { Tabs } from '../../components/ui/Tabs';
import { DemoBanner, DemoBadge } from '../../components/ui/DemoBanner';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { dcnApi, extractApiError } from '../../services/dcnApi';
import {
  useDcnState,
  canManageIndustrialVisit,
  saveTechnicalItem,
  deleteTechnicalItem,
  saveIndustrialVisit,
} from '../../services/dcnStore';

export function DcnIndustryInteractionPage() {
  const { user, isDemoSession } = useAuth();
  const { notify } = useNotification();
  const state = useDcnState();
  const [liveTi, setLiveTi] = useState([]);
  const [liveIv, setLiveIv] = useState([]);
  const [liveFaculty, setLiveFaculty] = useState([]);
  const [liveGroups, setLiveGroups] = useState([]);
  const [liveStudents, setLiveStudents] = useState([]);
  const [loadErr, setLoadErr] = useState('');
  const [rosterVisit, setRosterVisit] = useState(null);
  const [rosterIds, setRosterIds] = useState([]);
  const [rosterLoading, setRosterLoading] = useState(false);

  const fetchLive = useCallback(async () => {
    if (isDemoSession || user?.role === 'STUDENT') return;
    setLoadErr('');
    try {
      const [ti, iv, fac, cg, stu] = await Promise.all([
        dcnApi.listTechnicalItems(), dcnApi.listIndustrialVisits(), dcnApi.listFaculty(), dcnApi.listClassGroups(), dcnApi.listStudents(),
      ]);
      setLiveTi((ti || []).map((t) => ({
        id: t.id, itemType: t.item_type, title: t.title, facultyId: t.faculty_id,
        itemDate: String(t.item_date || '').slice(0, 10), referenceInfo: t.reference_info, description: t.description,
      })));
      setLiveIv((iv || []).map((v) => ({
        id: v.id, title: v.title, industryName: v.industry_name, location: v.location,
        visitDate: String(v.visit_date || '').slice(0, 10), durationDays: v.duration_days,
        classGroupId: v.class_group_id, inChargeFacultyId: v.in_charge_faculty_id,
        transportDetails: v.transport_details, purpose: v.purpose, description: v.description,
        participantStudentIds: [], participantCount: v.participant_count || 0,
      })));
      setLiveFaculty((fac || []).map((f) => ({ id: f.id, fullName: f.full_name || f.fullName })));
      setLiveGroups((cg || []).map((g) => ({ id: g.id, code: g.code })));
      setLiveStudents(stu || []);
    } catch (err) {
      setLoadErr(extractApiError(err, 'Failed to load Industry Interaction records from MySQL.'));
    }
  }, [isDemoSession, user?.role]);

  useEffect(() => { fetchLive(); }, [fetchLive]);

  const techList = isDemoSession ? state.technicalItems : liveTi;
  const ivList = isDemoSession ? state.industrialVisits : liveIv;
  const facultyList = isDemoSession ? state.faculty : liveFaculty;
  const classGroups = isDemoSession ? state.classGroups : liveGroups;

  const isAdmin = user?.role === 'ADMIN';
  const [tab, setTab] = useState('technical');
  const [tiOpen, setTiOpen] = useState(false);
  const [ivOpen, setIvOpen] = useState(false);

  const [tiForm, setTiForm] = useState({ id: null, itemType: 'TECHNICAL_COURSE', title: '', facultyId: '', itemDate: new Date().toISOString().slice(0, 10), referenceInfo: '', description: '' });
  const [ivForm, setIvForm] = useState({ id: null, title: '', industryName: '', location: '', visitDate: new Date().toISOString().slice(0, 10), durationDays: 1, classGroupId: '', inChargeFacultyId: '', transportDetails: '', purpose: '', description: '' });

  const handleSaveTi = async (e) => {
    e.preventDefault();
    try {
      if (isDemoSession) {
        saveTechnicalItem(user, { ...tiForm, isPublished: true, isDemoData: false });
      } else {
        const body = {
          itemType: tiForm.itemType, title: tiForm.title,
          facultyId: tiForm.facultyId ? Number(tiForm.facultyId) : null,
          itemDate: tiForm.itemDate || null, referenceInfo: tiForm.referenceInfo || null,
          description: tiForm.description || null, isPublished: true,
        };
        if (tiForm.id) await dcnApi.updateTechnicalItem(tiForm.id, body);
        else await dcnApi.createTechnicalItem(body);
        await fetchLive();
      }
      notify.success(tiForm.id ? 'Technical record updated.' : 'Technical record saved.');
      setTiOpen(false);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleDeleteTi = async (id) => {
    try {
      if (isDemoSession) deleteTechnicalItem(user, id);
      else { await dcnApi.deleteTechnicalItem(id); await fetchLive(); }
      notify.success('Technical record deleted.');
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleDeleteIv = async (visitId) => {
    try {
      await dcnApi.deleteIndustrialVisit(visitId);
      await fetchLive();
      notify.success('Industrial Visit deleted.');
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const openRosterModal = async (visit) => {
    setRosterVisit(visit);
    setRosterLoading(true);
    setRosterIds([]);
    try {
      const rows = await dcnApi.listIvParticipants(visit.id);
      setRosterIds((rows || []).map((r) => Number(r.studentId)));
    } catch (err) {
      notify.error(extractApiError(err, 'Failed to load participant roster.'));
    } finally {
      setRosterLoading(false);
    }
  };

  const handleSaveRoster = async () => {
    if (!rosterVisit) return;
    try {
      await dcnApi.setIvParticipants(rosterVisit.id, rosterIds);
      await fetchLive();
      notify.success('Participant roster updated.');
      setRosterVisit(null);
    } catch (err) {
      notify.error(extractApiError(err, 'Failed to save participant roster.'));
    }
  };

  const handleSaveIv = async (e) => {
    e.preventDefault();
    try {
      if (isDemoSession) {
        saveIndustrialVisit(user, {
          ...ivForm, durationDays: Number(ivForm.durationDays) || 1,
          participantStudentIds: ivForm.participantStudentIds || [], isPublished: true, isDemoData: false,
        });
      } else {
        const body = {
          title: ivForm.title, industryName: ivForm.industryName, location: ivForm.location || null,
          visitDate: ivForm.visitDate, durationDays: Number(ivForm.durationDays) || 1,
          classGroupId: ivForm.classGroupId ? Number(ivForm.classGroupId) : null,
          inChargeFacultyId: ivForm.inChargeFacultyId ? Number(ivForm.inChargeFacultyId) : null,
          transportDetails: ivForm.transportDetails || null, purpose: ivForm.purpose || null,
          description: ivForm.description || null, participantCount: ivForm.participantCount || 0, isPublished: true,
        };
        if (ivForm.id) await dcnApi.updateIndustrialVisit(ivForm.id, body);
        else await dcnApi.createIndustrialVisit(body);
        await fetchLive();
      }
      notify.success('Industrial Visit record saved.');
      setIvOpen(false);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Industry Interaction"
        subtitle="A. Technical Courses, Configurable MOE, Journals & Publications   •   B. Industrial Visits (I.V.)"
      >
        {isAdmin && tab === 'technical' && (
          <Button variant="primary" size="sm" icon={Plus} onClick={() => { setTiForm({ id: null, itemType: 'TECHNICAL_COURSE', title: '', facultyId: '', itemDate: new Date().toISOString().slice(0, 10), referenceInfo: '', description: '' }); setTiOpen(true); }}>Add Course / MOE / Journal</Button>
        )}
        {(isAdmin || (user?.facultyId && tab === 'iv')) && tab === 'iv' && (
          <Button variant="primary" size="sm" icon={Plus} onClick={() => {
            setIvForm({
              id: null, title: '', industryName: '', location: '',
              visitDate: new Date().toISOString().slice(0, 10), durationDays: 1,
              classGroupId: classGroups[0]?.id || '', inChargeFacultyId: user?.facultyId || facultyList[0]?.id || '',
              transportDetails: '', purpose: '', description: '',
            });
            setIvOpen(true);
          }}>Add Industrial Visit</Button>
        )}
      </PageHeader>

      {isDemoSession && <DemoBanner message={`"${state.settings.moeLabel}" remains configurable in Settings.`} />}
      {loadErr && <div className="rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-800 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">{loadErr}</div>}

      <Tabs
        tabs={[
          { id: 'technical', label: 'Technical Courses, MOE & Journals', icon: BookOpen, count: techList.length },
          { id: 'iv', label: 'Industrial Visits (I.V.)', icon: Factory, count: ivList.length },
        ]}
        activeTab={tab}
        onChange={setTab}
        variant="underline"
      />

      {tab === 'technical' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {techList.map((item) => {
            const fac = facultyList.find((f) => String(f.id) === String(item.facultyId));
            return (
              <Card key={item.id}>
                <CardContent className="p-5 space-y-2 text-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap gap-2">
                      <Badge variant={item.itemType === 'MOE' ? 'warning' : 'blue'} size="xs">
                        {item.itemType === 'MOE' ? state.settings.moeLabel : item.itemType.replace(/_/g, ' ')}
                      </Badge>
                      {item.isDemoData && <DemoBadge label="DEMO" />}
                    </div>
                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => { setTiForm({ id: item.id, itemType: item.itemType || 'TECHNICAL_COURSE', title: item.title || '', facultyId: item.facultyId || '', itemDate: item.itemDate || '', referenceInfo: item.referenceInfo || '', description: item.description || '' }); setTiOpen(true); }} className="p-1 text-slate-600 hover:bg-slate-100 rounded"><Edit3 className="w-4 h-4" /></button>
                        <button type="button" onClick={() => handleDeleteTi(item.id)} className="p-1 text-rose-600 hover:bg-rose-50 rounded"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    )}
                  </div>
                  <h3 className="text-base font-bold text-[#0F172A] dark:text-white">{item.title}</h3>
                  <p className="text-slate-600 dark:text-slate-300">{item.description}</p>
                  <div className="text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                    Faculty: {fac?.fullName || '—'} &bull; Date: {item.itemDate || '—'} &bull; Ref: {item.referenceInfo || '—'}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {tab === 'iv' && (
        <div className="space-y-4">
          {ivList.map((v) => {
            const cls = classGroups.find((c) => String(c.id) === String(v.classGroupId));
            const inCharge = facultyList.find((f) => String(f.id) === String(v.inChargeFacultyId));
            const canEdit = isDemoSession
              ? canManageIndustrialVisit(user, v)
              : (isAdmin || (user?.facultyId && String(v.inChargeFacultyId) === String(user.facultyId)));
            return (
              <Card key={v.id}>
                <CardContent className="p-5 space-y-2.5 text-sm">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-[#0F172A] dark:text-white">{v.title}</h3>
                        {v.isDemoData && <DemoBadge label="DEMO" />}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {v.industryName} &bull; {v.location} &bull; {v.visitDate} ({v.durationDays} day{v.durationDays > 1 ? 's' : ''})
                      </p>
                    </div>
                    {canEdit && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {!isDemoSession && (
                          <Button variant="outline" size="xs" icon={Users} onClick={() => openRosterModal(v)}>
                            Participants ({v.participantCount || 0})
                          </Button>
                        )}
                        <Button variant="outline" size="xs" icon={Edit3} onClick={() => { setIvForm({ ...v }); setIvOpen(true); }}>
                          Update Visit
                        </Button>
                        {!isDemoSession && (
                          <Button variant="ghost" size="xs" icon={Trash2} className="text-rose-600" onClick={() => handleDeleteIv(v.id)} />
                        )}
                      </div>
                    )}
                  </div>
                  <p className="text-slate-700 dark:text-slate-300"><strong>Purpose:</strong> {v.purpose || v.description}</p>
                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span>Class: <strong>{cls?.code || '—'}</strong></span>
                    <span>In-Charge: <strong>{inCharge?.fullName || '—'}</strong></span>
                    <span>Participating Students: <strong>{isDemoSession ? (v.participantStudentIds || []).length : (v.participantCount || 0)}</strong></span>
                    <span>Transport: {v.transportDetails || '—'}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <Modal isOpen={tiOpen} onClose={() => setTiOpen(false)} title={tiForm.id ? 'Edit Technical Course / MOE / Publication' : 'Add Technical Course / MOE / Publication'} footer={<><Button variant="outline" size="sm" onClick={() => setTiOpen(false)}>Cancel</Button><Button type="submit" form="ti-form" variant="primary" size="sm">{tiForm.id ? 'Update' : 'Save'}</Button></>}>
        <form id="ti-form" onSubmit={handleSaveTi} className="space-y-3 text-sm">
          <select value={tiForm.itemType} onChange={(e) => setTiForm({ ...tiForm, itemType: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
            <option value="TECHNICAL_COURSE">Technical Course (e.g., CCNA)</option>
            <option value="MOE">{state.settings.moeLabel}</option>
            <option value="JOURNAL">Faculty Journal</option>
            <option value="PUBLICATION">Research Publication</option>
            <option value="CERTIFICATION">Certification</option>
            <option value="TRAINING">Technical Training</option>
          </select>
          <input required placeholder="Title *" value={tiForm.title} onChange={(e) => setTiForm({ ...tiForm, title: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <div className="grid grid-cols-2 gap-3">
            <select value={tiForm.facultyId} onChange={(e) => setTiForm({ ...tiForm, facultyId: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
              <option value="">— Faculty —</option>
              {facultyList.map((f) => <option key={f.id} value={f.id}>{f.fullName}</option>)}
            </select>
            <input type="date" value={tiForm.itemDate} onChange={(e) => setTiForm({ ...tiForm, itemDate: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          </div>
          <input placeholder="Reference / DOI / Notes" value={tiForm.referenceInfo} onChange={(e) => setTiForm({ ...tiForm, referenceInfo: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <textarea rows={3} placeholder="Description" value={tiForm.description} onChange={(e) => setTiForm({ ...tiForm, description: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
        </form>
      </Modal>

      <Modal isOpen={ivOpen} onClose={() => setIvOpen(false)} title={ivForm.id ? 'Update Industrial Visit' : 'Add Industrial Visit (I.V.)'} footer={<><Button variant="outline" size="sm" onClick={() => setIvOpen(false)}>Cancel</Button><Button type="submit" form="iv-form" variant="primary" size="sm">Save Visit</Button></>}>
        <form id="iv-form" onSubmit={handleSaveIv} className="space-y-3 text-sm">
          <input required placeholder="Visit Title *" value={ivForm.title} onChange={(e) => setIvForm({ ...ivForm, title: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Industry Name *" value={ivForm.industryName} onChange={(e) => setIvForm({ ...ivForm, industryName: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
            <input placeholder="Location" value={ivForm.location} onChange={(e) => setIvForm({ ...ivForm, location: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <input type="date" required value={ivForm.visitDate} onChange={(e) => setIvForm({ ...ivForm, visitDate: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
            <input type="number" min="1" placeholder="Days" value={ivForm.durationDays} onChange={(e) => setIvForm({ ...ivForm, durationDays: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
            <select value={ivForm.classGroupId} onChange={(e) => setIvForm({ ...ivForm, classGroupId: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
              <option value="">— Class —</option>
              {classGroups.map((g) => <option key={g.id} value={g.id}>{g.code}</option>)}
            </select>
          </div>
          {isAdmin && (
            <select value={ivForm.inChargeFacultyId} onChange={(e) => setIvForm({ ...ivForm, inChargeFacultyId: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
              <option value="">— In-Charge Faculty —</option>
              {facultyList.map((f) => <option key={f.id} value={f.id}>In-Charge: {f.fullName}</option>)}
            </select>
          )}
          <input placeholder="Transport arrangements" value={ivForm.transportDetails} onChange={(e) => setIvForm({ ...ivForm, transportDetails: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <textarea rows={2} placeholder="Purpose / Objectives" value={ivForm.purpose} onChange={(e) => setIvForm({ ...ivForm, purpose: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
        </form>
      </Modal>
      <Modal
        isOpen={Boolean(rosterVisit)}
        onClose={() => setRosterVisit(null)}
        title={`Participant Roster — ${rosterVisit?.title || ''}`}
        footer={<><Button variant="outline" size="sm" onClick={() => setRosterVisit(null)}>Cancel</Button><Button variant="primary" size="sm" onClick={handleSaveRoster} disabled={rosterLoading}>Save Roster ({rosterIds.length})</Button></>}
      >
        {rosterLoading ? (
          <p className="text-sm text-slate-500 py-6 text-center">Loading participants...</p>
        ) : liveStudents.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">No active students available in MySQL yet.</p>
        ) : (
          <div className="space-y-1.5 max-h-72 overflow-y-auto text-sm">
            {liveStudents.map((stu) => {
              const sid = Number(stu.id);
              const checked = rosterIds.includes(sid);
              return (
                <label key={sid} className="flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => setRosterIds((prev) => (prev.includes(sid) ? prev.filter((x) => x !== sid) : [...prev, sid]))}
                  />
                  <span className="font-medium">{stu.fullName || stu.studentName}</span>
                  <span className="text-xs font-mono text-slate-500 ml-auto">{stu.registerNumber || stu.rollNo || ''}</span>
                </label>
              );
            })}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default DcnIndustryInteractionPage;
