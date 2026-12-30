import React, { useCallback, useEffect, useMemo, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  Plus,
  Search,
  Download,
  Upload,
  ScanLine,
  Eye,
  Edit3,
  Trash2,
  RotateCcw,
  UserCheck,
  ShieldAlert,
  FileSpreadsheet,
} from 'lucide-react';
import { PageHeader } from '../../components/layout/PageHeader';
import { StatCard } from '../../components/ui/StatCard';
import { Card, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Modal } from '../../components/ui/Modal';
import { DataTable } from '../../components/ui/DataTable';
import { DemoBanner, DemoBadge } from '../../components/ui/DemoBanner';
import { PrivateStudentPhoto } from '../../components/ui/PrivateStudentPhoto';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { dcnApi, extractApiError } from '../../services/dcnApi';
import {
  useDcnState,
  getVisibleStudents,
  getAssignedClassGroupIds,
  getActiveTutorForClass,
  canEditStudentRecord,
  upsertStudent,
  softDeleteStudent,
  buildStudentCsvExport,
} from '../../services/dcnStore';
import { extractRollToken } from '../../data/dcnStudentSchema';
import { ScanStudentRecordModal } from '../students/ScanStudentRecordModal';
import { DcnStudentFormModal, makeEmptyStudentForm62 } from './DcnStudentFormModal';
import { DcnImportPreviewModal } from './DcnImportPreviewModal';
import { cn } from '../../utils/cn';

function getSafePhotoThumb(ref) {
  if (!ref) return null;
  if (typeof ref === 'string') return ref;
  return ref.dataUrl || ref.apiUrl || null;
}

export function DcnStudentDatabasePage() {
  const navigate = useNavigate();
  const { user, isDemoSession } = useAuth();
  const { notify } = useNotification();
  const state = useDcnState();
  const csvRef = useRef(null);
  const [liveStudents, setLiveStudents] = useState([]);
  const [liveGroups, setLiveGroups] = useState([]);
  const [liveTutorAssignments, setLiveTutorAssignments] = useState([]);
  const [liveImportBatchCount, setLiveImportBatchCount] = useState(0);
  const [liveLoading, setLiveLoading] = useState(!isDemoSession);
  const [liveErr, setLiveErr] = useState('');

  const fetchLive = useCallback(async () => {
    if (isDemoSession) return;
    setLiveLoading(true);
    setLiveErr('');
    try {
      const reqs = [dcnApi.listStudents(), dcnApi.listClassGroups()];
      if (['ADMIN', 'HOD', 'TUTOR'].includes(user?.role)) reqs.push(dcnApi.listTutorAssignments());
      if (user?.role !== 'STUDENT') reqs.push(dcnApi.getDashboardSummary());
      const [stuRows, grpRows, taRows, summary] = await Promise.all(reqs);
      setLiveStudents(stuRows || []);
      setLiveGroups((grpRows || []).map((g) => ({
        id: g.id,
        code: g.code,
        name: g.name,
        yearOfStudy: g.year_of_study,
        section: g.section_label,
        batch: g.academic_batch,
      })));
      setLiveTutorAssignments(Array.isArray(taRows) ? taRows : []);
      if (summary && typeof summary.importBatchesTotal === 'number') {
        setLiveImportBatchCount(summary.importBatchesTotal);
      } else if (taRows && typeof taRows.importBatchesTotal === 'number') {
        setLiveImportBatchCount(taRows.importBatchesTotal);
      }
    } catch (err) {
      setLiveErr(extractApiError(err, 'Failed to load students from MySQL.'));
      setLiveStudents([]);
    } finally {
      setLiveLoading(false);
    }
  }, [isDemoSession, user?.role]);

  useEffect(() => {
    fetchLive();
  }, [fetchLive]);

  const [yearTab, setYearTab] = useState('ALL');
  const [search, setSearch] = useState('');
  const [admissionFilter, setAdmissionFilter] = useState('ALL');
  const [verificationFilter, setVerificationFilter] = useState('ALL');

  const [formOpen, setFormOpen] = useState(false);
  const [formInit, setFormInit] = useState(() => makeEmptyStudentForm62(state.classGroups[0]));
  const [importPreviewOpen, setImportPreviewOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteReason, setDeleteReason] = useState('');

  const classGroups = isDemoSession ? state.classGroups : (liveGroups.length ? liveGroups : state.classGroups);
  const assignedClassIds = useMemo(() => getAssignedClassGroupIds(state, user), [state, user]);
  const visibleStudents = useMemo(
    () => (isDemoSession ? getVisibleStudents(state, user) : liveStudents),
    [isDemoSession, state, user, liveStudents]
  );
  const canAddAny = user?.role === 'ADMIN' || (user?.role === 'TUTOR' && (isDemoSession ? assignedClassIds.length > 0 : true));
  const canCommitImport = ['ADMIN', 'HOD'].includes(user?.role);
  const isTutor = user?.role === 'TUTOR';
  const isStudent = user?.role === 'STUDENT';
  const isFaculty = user?.role === 'FACULTY';

  const editableClassGroups = useMemo(() => {
    if (user?.role === 'ADMIN') return classGroups;
    if (user?.role === 'TUTOR') {
      return isDemoSession ? classGroups.filter((c) => assignedClassIds.includes(c.id)) : classGroups;
    }
    return [];
  }, [classGroups, user, isDemoSession, assignedClassIds]);

  const counts = useMemo(() => {
    const total = visibleStudents.length;
    const lateral = visibleStudents.filter((s) => s.admissionType === 'LATERAL_ENTRY').length;
    const y1 = visibleStudents.filter((s) => Number(s.yearOfStudy) === 1).length;
    const y2 = visibleStudents.filter((s) => Number(s.yearOfStudy) === 2).length;
    const y3 = visibleStudents.filter((s) => Number(s.yearOfStudy) === 3).length;
    const review = visibleStudents.filter((s) => s.verificationStatus === 'Review Needed').length;
    return { total, regular: total - lateral, lateral, y1, y2, y3, review };
  }, [visibleStudents]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return visibleStudents.filter((s) => {
      if (yearTab !== 'ALL' && String(s.yearOfStudy) !== yearTab) return false;
      if (admissionFilter !== 'ALL' && s.admissionType !== admissionFilter) return false;
      if (verificationFilter !== 'ALL' && (s.verificationStatus || 'Verified') !== verificationFilter) return false;
      if (!q) return true;
      return (
        String(s.studentName || s.fullName || '').toLowerCase().includes(q) ||
        String(s.rollNo || s.rollNumber || '').toLowerCase().includes(q) ||
        String(s.registerNumber || '').toLowerCase().includes(q) ||
        String(s.fatherGuardianName || '').toLowerCase().includes(q) ||
        String(s.verificationNotes || '').toLowerCase().includes(q)
      );
    });
  }, [visibleStudents, yearTab, admissionFilter, verificationFilter, search]);

  const openAddModal = () => {
    const defaultGroup = editableClassGroups[0] || state.classGroups[0];
    setFormInit(makeEmptyStudentForm62(defaultGroup));
    setFormOpen(true);
  };

  const openEditModal = async (rawStudent) => {
    if (isDemoSession) {
      const full = state.students.find((x) => x.id === rawStudent.id) || rawStudent;
      setFormInit({ ...makeEmptyStudentForm62(classGroups[0]), ...full });
      setFormOpen(true);
      return;
    }
    try {
      const fresh = await dcnApi.getStudentById(rawStudent.id);
      setFormInit({ ...makeEmptyStudentForm62(classGroups[0]), ...(fresh || rawStudent) });
      setFormOpen(true);
    } catch (err) {
      notify.error(extractApiError(err, 'Unable to load student details for editing.'));
    }
  };

  const handleSave = async (payload) => {
    try {
      if (isDemoSession) {
        upsertStudent(user, payload);
      } else if (payload.id) {
        await dcnApi.updateStudent(payload.id, payload);
        await fetchLive();
      } else {
        await dcnApi.createStudent(payload);
        await fetchLive();
      }
      notify.success(`${payload.id ? 'Updated' : 'Added'} student ${payload.studentName} (${payload.rollNo}).`);
      setFormOpen(false);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (isDemoSession) {
        softDeleteStudent(user, deleteTarget.id, deleteReason);
      } else {
        await dcnApi.softDeleteStudent(deleteTarget.id, deleteReason || 'Removed from active directory');
        await fetchLive();
      }
      notify.success(`Moved ${deleteTarget.studentName || deleteTarget.fullName} to Recycle Bin.`);
      setDeleteTarget(null);
      setDeleteReason('');
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const triggerDownloadCsv = async (includeSensitive = false) => {
    try {
      if (isDemoSession) {
        const { csv, columnCount, includedSensitive } = buildStudentCsvExport(user, filtered, { includeSensitive });
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = includedSensitive ? 'DCN_Students_FULL_SENSITIVE_AUDITED.csv' : 'DCN_Students_Safe_Export.csv';
        a.click();
        URL.revokeObjectURL(url);
        notify.success(
          includedSensitive
            ? `Audited export complete: ${filtered.length} rows (${columnCount} columns incl. sensitive PII).`
            : `Safe export complete: ${filtered.length} rows (${columnCount} non-sensitive columns).`
        );
      } else {
        const blob = await dcnApi.exportStudentsCsv({ includeSensitive });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = includeSensitive ? 'DCN_Students_Audited_Masked.csv' : 'DCN_Students_Safe.csv';
        a.click();
        URL.revokeObjectURL(url);
        notify.success(includeSensitive ? 'Audited CSV exported from MySQL.' : 'Safe CSV exported from MySQL.');
      }
    } catch (err) {
      notify.error(extractApiError(err, 'CSV export failed.'));
    }
  };

  const handleImportCsv = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const lines = String(reader.result || '').replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        notify.error('CSV must include a header row and at least one student row.');
        return;
      }
      let added = 0;
      let skipped = 0;
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
        const [reg, roll, name, genderRaw, yearRaw, admRaw, email, phone, parentName, parentPhone] = cols;
        if ((!reg && !roll) || !name) { skipped++; continue; }
        const yearNum = [1, 2, 3].includes(parseInt(yearRaw, 10)) ? parseInt(yearRaw, 10) : 1;
        const grp = classGroups.find((c) => Number(c.yearOfStudy) === yearNum) || editableClassGroups[0] || classGroups[0];
        const payload = {
          ...makeEmptyStudentForm62(grp),
          registerNumber: reg || extractRollToken(roll),
          rollNo: roll || reg,
          studentName: name,
          fullName: name,
          gender: String(genderRaw || '').toUpperCase().startsWith('F') ? 'Female' : String(genderRaw || '').toUpperCase().startsWith('M') ? 'Male' : '',
          classGroupId: grp.id,
          yearOfStudy: grp.yearOfStudy,
          academicBatch: grp.batch,
          admissionType: String(admRaw || '').toUpperCase().includes('LAT') ? 'LATERAL_ENTRY' : 'REGULAR',
          emailId: email || '',
          studentMobile: phone || '',
          fatherGuardianName: parentName || '',
          fatherMobile: parentPhone || '',
          isDemoData: false,
        };
        try {
          if (isDemoSession) upsertStudent(user, payload);
          else await dcnApi.createStudent(payload);
          added++;
        } catch {
          skipped++;
        }
      }
      if (!isDemoSession && added > 0) await fetchLive();
      notify.success(`CSV import complete: ${added} added, ${skipped} skipped.`);
    };
    reader.readAsText(file);
  };

  const handleOcrStudentAdded = async (ocrStudent) => {
    const yearNum = [1, 2, 3].includes(Number(ocrStudent.year)) ? Number(ocrStudent.year) : 3;
    const grp = editableClassGroups.find((c) => Number(c.yearOfStudy) === yearNum) || editableClassGroups[0] || classGroups[0];
    const payload = {
      ...makeEmptyStudentForm62(grp),
      registerNumber: ocrStudent.usn,
      rollNo: ocrStudent.usn,
      studentName: ocrStudent.name,
      fullName: ocrStudent.name,
      gender: ocrStudent.gender || '',
      dateOfBirth: ocrStudent.dob || '',
      bloodGroup: ocrStudent.bloodGroup || '',
      emailId: ocrStudent.email || '',
      studentMobile: ocrStudent.phone || '',
      residentialAddress: ocrStudent.address || '',
      permanentAddress: ocrStudent.address || '',
      fatherGuardianName: ocrStudent.parentName || '',
      fatherMobile: ocrStudent.parentPhone || '',
      admissionType: ocrStudent.category === 'LATERAL_ENTRY' ? 'LATERAL_ENTRY' : 'REGULAR',
      entryCategory: ocrStudent.category === 'LATERAL_ENTRY' ? 'Lateral Entry (2025-2027)' : 'Regular (2024-2027)',
      sslc: { period: '', school: '', marks: '', percent: ocrStudent.tenthPercentage || '', regNo: '', remarks: '' },
      hsc: { period: '', school: '', marks: '', percent: ocrStudent.twelfthPercentage || '', regNo: '', remarks: '' },
      verificationStatus: 'Review Needed',
      verificationNotes: 'Created via OCR paper-record scanner — review extracted fields against original scan.',
      scannedRecord: ocrStudent.scannedRecord,
      documents: ocrStudent.scannedRecord
        ? [{
            id: `DOC-${Date.now()}`,
            docType: 'Scanned Admission Record (OCR)',
            fileName: ocrStudent.scannedRecord.fileName,
            uploadedOn: ocrStudent.scannedRecord.uploadedOn,
            ocrConfidence: ocrStudent.scannedRecord.ocrConfidence,
            verifiedByHuman: true,
            imageDataUrl: ocrStudent.scannedRecord.imageDataUrl,
          }]
        : [],
      isDemoData: false,
    };
    try {
      if (isDemoSession) {
        upsertStudent(user, payload);
      } else {
        await dcnApi.createStudent(payload);
        await fetchLive();
      }
      notify.success(`Saved scanned student ${ocrStudent.name} (${ocrStudent.usn}).`);
    } catch (err) {
      notify.error(extractApiError(err, err.message));
    }
  };

  const columns = [
    {
      header: 'Roll No',
      accessor: 'rollNo',
      cell: ({ row }) => (
        <div className="flex items-center gap-2.5">
          {!isFaculty && (() => {
            if (!isDemoSession) {
              return (
                <PrivateStudentPhoto
                  studentId={row.id}
                  photoRole="student"
                  hasPhoto={Boolean(row.studentPhotoRef)}
                  alt=""
                  fallbackLabel={String(row.studentName || 'S').slice(0, 1).toUpperCase()}
                  className="w-8 h-9 rounded border border-slate-200 dark:border-slate-700 shrink-0"
                />
              );
            }
            const thumb = getSafePhotoThumb(row.studentPhotoRef);
            return thumb ? (
              <img src={thumb} alt="" className="w-8 h-9 rounded object-cover border border-slate-200 dark:border-slate-700 shrink-0" />
            ) : (
              <div className="w-8 h-9 rounded bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[10px] font-bold text-slate-500 shrink-0">
                {String(row.studentName || 'S').slice(0, 1).toUpperCase()}
              </div>
            );
          })()}
          <span className="font-mono text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-400">
            {extractRollToken(row.rollNo || row.registerNumber)}
          </span>
        </div>
      ),
    },
    {
      header: 'Student Name',
      accessor: 'studentName',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div>
            <div className="font-semibold text-slate-900 dark:text-slate-100">{row.studentName || row.fullName}</div>
            {row.potentialDuplicateRoll && (
              <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">Potential duplicate Roll No</span>
            )}
          </div>
          {row.isDemoData && <DemoBadge label="DEMO" />}
        </div>
      ),
    },
    {
      header: 'Year / Class',
      accessor: 'yearOfStudy',
      cell: ({ row }) => {
        const grp = classGroups.find((c) => String(c.id) === String(row.classGroupId));
        return (
          <div>
            <div className="font-medium text-slate-800 dark:text-slate-200">Year {row.yearOfStudy}</div>
            <div className="text-xs text-slate-500">{grp?.code || row.classGroupId}</div>
          </div>
        );
      },
    },
    {
      header: 'Entry Category',
      accessor: 'admissionType',
      cell: ({ row }) => (
        <Badge variant={row.admissionType === 'LATERAL_ENTRY' ? 'purple' : 'blue'} size="xs">
          {row.admissionType === 'LATERAL_ENTRY' ? 'Lateral Entry' : 'Regular'}
        </Badge>
      ),
    },
    {
      header: 'Assigned Tutor',
      accessor: 'classGroupId',
      sortable: false,
      cell: ({ row }) => {
        if (!isDemoSession) {
          const active = liveTutorAssignments.find(
            (ta) => ta.isActive && String(ta.classGroupId) === String(row.classGroupId)
          );
          return <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">{active?.facultyName || 'Unassigned'}</span>;
        }
        const t = getActiveTutorForClass(state, row.classGroupId);
        return <span className="text-xs sm:text-sm text-slate-700 dark:text-slate-300">{t?.faculty?.fullName || 'Unassigned'}</span>;
      },
    },
    ...(!isFaculty
      ? [{
          header: 'Verification',
          accessor: 'verificationStatus',
          cell: ({ row }) => (
            <Badge variant={row.verificationStatus === 'Review Needed' ? 'warning' : 'success'} size="xs">
              {row.verificationStatus || 'Verified'}
            </Badge>
          ),
        }]
      : []),
    {
      header: 'Actions',
      accessor: 'id',
      sortable: false,
      cell: ({ row }) => {
        const canEdit = isDemoSession ? canEditStudentRecord(state, user, row) : ['ADMIN', 'TUTOR'].includes(user?.role);
        const canOpenProfile = !isFaculty;
        return (
          <div className="flex items-center justify-end gap-1" onClick={(e) => e.stopPropagation()}>
            {canOpenProfile && (
              <Button variant="outline" size="xs" icon={Eye} onClick={() => navigate(`/students/${row.id}`)}>
                Profile
              </Button>
            )}
            {canEdit && (
              <Button variant="ghost" size="xs" icon={Edit3} onClick={() => openEditModal(row)} aria-label="Edit student" />
            )}
            {canEdit && (
              <Button
                variant="ghost"
                size="xs"
                icon={Trash2}
                onClick={() => setDeleteTarget(row)}
                className="text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                aria-label="Delete student"
              />
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="DCN Student Database"
        subtitle={
          isTutor
            ? `Assigned Class Scope Only (${editableClassGroups.map((g) => g.code).join(', ') || 'None'}) • 62-column Excel-aligned schema`
            : isStudent
            ? 'Your personal DCN student record (sensitive IDs masked by default)'
            : 'Authoritative 62-column schema covering First, Second & Third Year DCN students'
        }
        badge={<Badge variant="neutral">{counts.total} Students</Badge>}
      >
        {!isStudent && (
          <Button variant="outline" size="sm" icon={Download} onClick={() => triggerDownloadCsv(false)}>
            Safe CSV
          </Button>
        )}
        {canCommitImport && (
          <Button variant="outline" size="sm" icon={ShieldAlert} onClick={() => triggerDownloadCsv(true)}>
            Full CSV (Audited)
          </Button>
        )}
        {canCommitImport && (
          <Button variant="secondary" size="sm" icon={FileSpreadsheet} onClick={() => setImportPreviewOpen(true)}>
            Import Excel Preview
          </Button>
        )}
        {canAddAny && (
          <>
            <input ref={csvRef} type="file" accept=".csv" className="hidden" onChange={(e) => handleImportCsv(e.target.files?.[0])} />
            <Button variant="outline" size="sm" icon={Upload} onClick={() => csvRef.current?.click()}>
              Import CSV
            </Button>
            <Button variant="secondary" size="sm" icon={ScanLine} onClick={() => setScanOpen(true)}>
              Scan Record
            </Button>
            <Button variant="primary" size="sm" icon={Plus} onClick={openAddModal}>
              Add Student
            </Button>
          </>
        )}
      </PageHeader>

      {isDemoSession && (
        <DemoBanner message="Sensitive columns (Aadhaar, Bank A/c, IFSC, Community, Religion, Disability, Income, Addresses, Parent Photos) are protected by least-privilege RBAC and masked by default. Ordinary Safe CSV exports strip sensitive PII." />
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Visible Students" value={counts.total} subtitle={`${counts.regular} Regular • ${counts.lateral} Lateral`} icon={Users} color="brand" />
        <StatCard title="Year Breakdown" value={`${counts.y1} / ${counts.y2} / ${counts.y3}`} subtitle="Yr 1 / Yr 2 / Yr 3" icon={Users} color="teal" />
        <StatCard title="Review Needed" value={counts.review} subtitle="Original values preserved" icon={ShieldAlert} color="amber" />
        <StatCard title="Import Batches" value={isDemoSession ? (state.importHistory || []).length : liveImportBatchCount} subtitle="Traceable Excel history" icon={UserCheck} color="navy" />
      </div>

      {/* Year Quick Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: 'ALL', label: `All Years (${counts.total})` },
          { id: '1', label: `First Year (${counts.y1})` },
          { id: '2', label: `Second Year (${counts.y2})` },
          { id: '3', label: `Third Year (${counts.y3})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setYearTab(t.id)}
            className={cn(
              'px-3.5 py-2 rounded-lg text-sm font-semibold border transition-colors',
              yearTab === t.id
                ? 'bg-[#0F172A] text-white border-[#0F172A] dark:bg-brand-600 dark:border-brand-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Search & Filters */}
      <Card>
        <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-center">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search roll no, name, parent, notes..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
          <select value={admissionFilter} onChange={(e) => setAdmissionFilter(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm">
            <option value="ALL">All Entry Categories</option>
            <option value="REGULAR">Regular Entry</option>
            <option value="LATERAL_ENTRY">Lateral Entry</option>
          </select>
          {!isFaculty && (
            <select value={verificationFilter} onChange={(e) => setVerificationFilter(e.target.value)} className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm">
              <option value="ALL">All Verification States</option>
              <option value="Verified">Verified</option>
              <option value="Review Needed">Review Needed ({counts.review})</option>
            </select>
          )}
          {(search || admissionFilter !== 'ALL' || verificationFilter !== 'ALL' || yearTab !== 'ALL') && (
            <Button variant="ghost" size="sm" icon={RotateCcw} onClick={() => { setSearch(''); setAdmissionFilter('ALL'); setVerificationFilter('ALL'); setYearTab('ALL'); }}>
              Reset Filters
            </Button>
          )}
        </CardContent>
      </Card>

      <DataTable
        columns={columns}
        data={filtered}
        searchable={false}
        pageSize={12}
        onRowClick={(row) => {
          if (!isFaculty) navigate(`/students/${row.id}`);
        }}
        emptyMessage="No DCN student records match your current scope and filters."
      />

      {/* 62-Column Add / Edit Modal */}
      <DcnStudentFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        initialForm={formInit}
        editableClassGroups={editableClassGroups}
        onSubmit={handleSave}
      />

      {/* Staged Excel Import Preview Modal (ADMIN / HOD only) */}
      <DcnImportPreviewModal
        isOpen={importPreviewOpen}
        onClose={() => setImportPreviewOpen(false)}
        user={user}
        state={state}
        onCommitted={(msg) => notify.success(msg)}
      />

      {/* Soft Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => { setDeleteTarget(null); setDeleteReason(''); }}
        size="md"
        title="Move Student to Recycle Bin?"
        description="Soft deletion preserves full record history and allows restoration later."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" size="sm" icon={Trash2} onClick={handleConfirmDelete}>Move to Recycle Bin</Button>
          </>
        }
      >
        <div className="space-y-3 text-sm">
          <p className="font-semibold text-slate-900 dark:text-white">
            {deleteTarget?.studentName || deleteTarget?.fullName} ({deleteTarget?.rollNo || deleteTarget?.registerNumber})
          </p>
          <input
            type="text"
            value={deleteReason}
            onChange={(e) => setDeleteReason(e.target.value)}
            placeholder="Reason for deletion (optional)..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2"
          />
        </div>
      </Modal>

      <ScanStudentRecordModal
        isOpen={scanOpen}
        onClose={() => setScanOpen(false)}
        existingStudents={visibleStudents.map((s) => ({ ...s, usn: s.registerNumber, name: s.studentName || s.fullName }))}
        onStudentAdded={handleOcrStudentAdded}
      />
    </div>
  );
}

export default DcnStudentDatabasePage;
