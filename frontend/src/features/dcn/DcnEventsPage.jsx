import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, Plus, Trash2, Edit3 } from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { DemoBanner, DemoBadge } from '../../components/ui/DemoBanner';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { dcnApi, extractApiError } from '../../services/dcnApi';
import { useDcnState, saveEvent, deleteEvent } from '../../services/dcnStore';

export function DcnEventsPage() {
  const { user, isDemoSession } = useAuth();
  const { notify } = useNotification();
  const state = useDcnState();
  const [liveEvents, setLiveEvents] = useState([]);
  const [liveFaculty, setLiveFaculty] = useState([]);
  const [loadErr, setLoadErr] = useState('');

  const fetchLive = useCallback(async () => {
    if (isDemoSession || user?.role === 'STUDENT') return;
    setLoadErr('');
    try {
      const [ev, fac] = await Promise.all([dcnApi.listEvents(), dcnApi.listFaculty()]);
      setLiveEvents((ev || []).map((e) => ({
        id: e.id, title: e.title, category: e.category, eventDate: String(e.event_date || '').slice(0, 10),
        status: e.status, coordinatorFacultyId: e.coordinator_faculty_id, description: e.description,
        participantCount: e.participant_count || 0, isPublished: Boolean(e.is_published),
      })));
      setLiveFaculty((fac || []).map((f) => ({ id: f.id, fullName: f.full_name || f.fullName })));
    } catch (err) {
      setLoadErr(extractApiError(err, 'Failed to load events from MySQL.'));
    }
  }, [isDemoSession, user?.role]);

  useEffect(() => { fetchLive(); }, [fetchLive]);

  const eventsList = isDemoSession ? state.events : liveEvents;
  const facultyList = isDemoSession ? state.faculty : liveFaculty;

  const isAdmin = user?.role === 'ADMIN';
  const [filter, setFilter] = useState('ALL');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ id: null, title: '', category: 'ASSOCIATION', eventDate: new Date().toISOString().slice(0, 10), status: 'UPCOMING', coordinatorFacultyId: '', description: '', participantCount: 0, reportName: '' });

  const filtered = useMemo(() => {
    const base = user?.role === 'STUDENT' ? eventsList.filter((e) => e.isPublished !== false) : eventsList;
    return filter === 'ALL' ? base : base.filter((e) => e.status === filter);
  }, [eventsList, filter, user]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (isDemoSession) {
        saveEvent(user, { ...form, participantCount: Number(form.participantCount) || 0, isPublished: true, isDemoData: false });
      } else {
        const body = {
          title: form.title, category: form.category, eventDate: form.eventDate, status: form.status,
          coordinatorFacultyId: form.coordinatorFacultyId ? Number(form.coordinatorFacultyId) : null,
          description: form.description || null, participantCount: Number(form.participantCount) || 0, isPublished: true,
        };
        if (form.id) await dcnApi.updateEvent(form.id, body);
        else await dcnApi.createEvent(body);
        await fetchLive();
      }
      notify.success(form.id ? 'Association event updated.' : 'Association event saved.');
      setOpen(false);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleDelete = async (id) => {
    try {
      if (isDemoSession) deleteEvent(user, id);
      else { await dcnApi.deleteEvent(id); await fetchLive(); }
      notify.success('Association event deleted.');
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Association Activities & Events"
        subtitle="Technical events, workshops, seminars & CCNA activities (Industrial Visits live under Industry Interaction)."
        badge={<Badge variant="neutral">{filtered.length} Events</Badge>}
      >
        {isAdmin && <Button variant="primary" size="sm" icon={Plus} onClick={() => { setForm({ id: null, title: '', category: 'ASSOCIATION', eventDate: new Date().toISOString().slice(0, 10), status: 'UPCOMING', coordinatorFacultyId: '', description: '', participantCount: 0, reportName: '' }); setOpen(true); }}>Add Event</Button>}
      </PageHeader>

      {isDemoSession && <DemoBanner message="Demo Preview: Events tagged DEMO are placeholders." />}
      {loadErr && <div className="rounded-lg border border-rose-200 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-800 px-4 py-3 text-sm text-rose-700 dark:text-rose-300">{loadErr}</div>}

      <div className="flex flex-wrap gap-2">
        {['ALL', 'UPCOMING', 'COMPLETED'].map((s) => (
          <button key={s} type="button" onClick={() => setFilter(s)} className={`px-3 py-1.5 rounded-lg text-sm font-semibold border ${filter === s ? 'bg-[#0F172A] text-white border-[#0F172A]' : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'}`}>
            {s === 'ALL' ? 'All Events' : s === 'UPCOMING' ? 'Upcoming' : 'Completed'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((ev) => {
          const coord = facultyList.find((f) => String(f.id) === String(ev.coordinatorFacultyId));
          return (
            <Card key={ev.id}>
              <CardContent className="p-5 space-y-2.5 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={ev.status === 'COMPLETED' ? 'success' : 'blue'} size="xs">{ev.status}</Badge>
                    <Badge variant="neutral" size="xs">{ev.category}</Badge>
                    {ev.isDemoData && <DemoBadge label="DEMO" />}
                  </div>
                  {isAdmin && (
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => { setForm({ id: ev.id, title: ev.title || '', category: ev.category || 'ASSOCIATION', eventDate: ev.eventDate || new Date().toISOString().slice(0, 10), status: ev.status || 'UPCOMING', coordinatorFacultyId: ev.coordinatorFacultyId || '', description: ev.description || '', participantCount: ev.participantCount || 0, reportName: ev.reportName || '' }); setOpen(true); }} className="p-1 text-slate-600 hover:bg-slate-100 rounded"><Edit3 className="w-4 h-4" /></button>
                      <button type="button" onClick={() => handleDelete(ev.id)} className="p-1 text-rose-600 hover:bg-rose-50 rounded"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  )}
                </div>
                <h3 className="text-base font-bold text-[#0F172A] dark:text-white">{ev.title}</h3>
                <p className="text-slate-600 dark:text-slate-300">{ev.description}</p>
                <div className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{ev.eventDate}</span>
                  <span>Coordinator: {coord?.fullName || '—'}</span>
                  <span>Participants: {ev.participantCount || 0}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Modal isOpen={open} onClose={() => setOpen(false)} title={form.id ? 'Edit Association Activity / Event' : 'Add Association Activity / Event'} footer={<><Button variant="outline" size="sm" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" form="ev-form" variant="primary" size="sm">{form.id ? 'Update Event' : 'Save Event'}</Button></>}>
        <form id="ev-form" onSubmit={handleSave} className="space-y-3 text-sm">
          <input required placeholder="Event Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          <div className="grid grid-cols-2 gap-3">
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
              <option value="ASSOCIATION">Association Activity</option>
              <option value="WORKSHOP">Workshop</option>
              <option value="SEMINAR">Seminar</option>
              <option value="COMPETITION">Technical Competition</option>
              <option value="CCNA_ACTIVITY">CCNA Activity</option>
            </select>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
              <option value="UPCOMING">Upcoming</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <input type="date" required value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
            <input type="number" min="0" placeholder="Participant count" value={form.participantCount} onChange={(e) => setForm({ ...form, participantCount: e.target.value })} className="rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
          </div>
          <select value={form.coordinatorFacultyId} onChange={(e) => setForm({ ...form, coordinatorFacultyId: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700">
            <option value="">— Select Coordinator —</option>
            {facultyList.map((f) => <option key={f.id} value={f.id}>{f.fullName}</option>)}
          </select>
          <textarea required rows={3} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-lg border px-3 py-2 dark:bg-slate-900 dark:border-slate-700" />
        </form>
      </Modal>
    </div>
  );
}

export default DcnEventsPage;
