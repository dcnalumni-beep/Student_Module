import React, { useState, useRef, useMemo } from 'react';
import axios from 'axios';
import {
  Camera,
  Upload,
  ScanLine,
  AlertTriangle,
  CheckCircle2,
  ZoomIn,
  ZoomOut,
  RotateCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { useNotification } from '../../context/NotificationContext';
import { departmentsList } from './studentsComparisonData';
import {
  parseStudentRecordText,
  preprocessImageForOcr,
  createDocumentThumbnail,
  generateSampleAdmissionForm,
} from './recordOcrParser';
import { RawTextInspector } from './RawTextInspector';
import { cn } from '../../utils/cn';

const INITIAL_FIELDS = {
  usn: '',
  name: '',
  dob: '',
  gender: 'M',
  dept: 'CSE',
  year: '1',
  section: 'A',
  category: 'REGULAR',
  email: '',
  phone: '',
  parentName: '',
  parentPhone: '',
  address: '',
  bloodGroup: '',
  tenthPercentage: '',
  twelfthPercentage: '',
  cgpa: '8.00',
  attendance: '90',
};

const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

const CONFIDENCE_STYLES = {
  high: 'border-emerald-300 dark:border-emerald-700 bg-white dark:bg-slate-900',
  medium: 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900',
  low: 'border-amber-400 dark:border-amber-500 bg-amber-50/70 dark:bg-amber-950/30',
};

function FieldWrapper({ label, required, conf, error, children }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
        {conf === 'low' && (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700">
            <AlertTriangle className="w-3 h-3" />
            Verify
          </span>
        )}
        {conf === 'high' && (
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
            <CheckCircle2 className="w-3 h-3" />
            Clear
          </span>
        )}
      </div>
      {children}
      {error && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}

export function ScanStudentRecordModal({ isOpen, onClose, existingStudents = [], onStudentAdded }) {
  const { notify } = useNotification();
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const [step, setStep] = useState('upload'); // 'upload' | 'scanning' | 'review'
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [imageFileName, setImageFileName] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Scan progress state
  const [scanStatus, setScanStatus] = useState('');
  const [scanProgress, setScanProgress] = useState(0);
  const [scanEngine, setScanEngine] = useState('');
  const [avgOcrConfidence, setAvgOcrConfidence] = useState(0);
  const [rawText, setRawText] = useState('');
  const [showRawText, setShowRawText] = useState(true);
  const [scanError, setScanError] = useState('');

  // Image viewer controls
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);

  // Extracted editable form state
  const [form, setForm] = useState(INITIAL_FIELDS);
  const [confidence, setConfidence] = useState({});
  const [errors, setErrors] = useState({});
  const [humanVerified, setHumanVerified] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const resetAll = () => {
    setStep('upload');
    setImageDataUrl('');
    setImageFileName('');
    setScanStatus('');
    setScanProgress(0);
    setScanEngine('');
    setAvgOcrConfidence(0);
    setRawText('');
    setShowRawText(true);
    setScanError('');
    setZoom(1);
    setRotation(0);
    setForm(INITIAL_FIELDS);
    setConfidence({});
    setErrors({});
    setHumanVerified(false);
    setSubmitting(false);
  };

  const handleClose = () => {
    resetAll();
    onClose();
  };

  // Real duplicate check against existing student roster
  const duplicateCheck = useMemo(() => {
    const cleanUsn = form.usn.trim().toUpperCase();
    const cleanEmail = form.email.trim().toLowerCase();
    const cleanPhone = form.phone.replace(/\D/g, '').slice(-10);

    const exactUsn = cleanUsn
      ? existingStudents.find((s) => String(s.usn || '').trim().toUpperCase() === cleanUsn)
      : null;

    const matchingEmail = !exactUsn && cleanEmail
      ? existingStudents.find((s) => String(s.email || '').trim().toLowerCase() === cleanEmail)
      : null;

    const matchingPhone = !exactUsn && cleanPhone.length === 10
      ? existingStudents.find((s) => String(s.phone || '').replace(/\D/g, '').slice(-10) === cleanPhone)
      : null;

    return { exactUsn, matchingEmail, matchingPhone };
  }, [form.usn, form.email, form.phone, existingStudents]);

  const lowConfCount = useMemo(
    () =>
      Object.entries(confidence).filter(
        ([key, level]) => level === 'low' && !['cgpa', 'attendance', 'twelfthPercentage'].includes(key)
      ).length,
    [confidence]
  );

  const runExtractionPipeline = async (dataUrl, fileName, mimeType = 'image/png') => {
    setImageDataUrl(dataUrl);
    setImageFileName(fileName);
    setScanError('');
    setStep('scanning');
    setScanProgress(10);
    setScanStatus('Checking AI Vision service availability...');

    let extractedText = '';
    let engineLabel = '';
    let ocrConf = 72;

    // 1. Try backend AI Vision endpoint first (if backend :3000 & Ollama Vision are live)
    try {
      const apiRes = await axios.post(
        '/api/v1/students/extract-from-image',
        { imageDataUrl: dataUrl, mimeType },
        { timeout: 12000 }
      );
      if (apiRes?.data?.success && apiRes.data.data?.rawText) {
        extractedText = apiRes.data.data.rawText;
        engineLabel = apiRes.data.data.engine || 'AI Vision Service';
        ocrConf = Number(apiRes.data.data.avgConfidence) || 82;
        setScanProgress(92);
      }
    } catch {
      // Expected when backend :3000 is offline or Ollama Cloud returns 402 — fall back cleanly to real in-browser OCR
    }

    // 2. Fallback: Real in-browser OCR via Tesseract.js (image stays private on this device)
    if (!extractedText) {
      try {
        setScanStatus('Preparing photo contrast for clearer reading...');
        setScanProgress(22);
        const processedUrl = await preprocessImageForOcr(dataUrl);

        setScanStatus('Loading on-device text reader (Tesseract OCR)...');
        setScanProgress(35);
        const Tesseract = await import('tesseract.js');
        const worker = Tesseract.default || Tesseract;

        const result = await worker.recognize(processedUrl, 'eng', {
          logger: (m) => {
            if (m.status === 'recognizing text' && typeof m.progress === 'number') {
              setScanStatus(`Reading paper record text... ${Math.round(m.progress * 100)}%`);
              setScanProgress(40 + Math.round(m.progress * 50));
            }
          },
        });

        extractedText = result?.data?.text || '';
        ocrConf = Math.round(result?.data?.confidence || 65);
        engineLabel = 'On-Device OCR (Tesseract.js)';
      } catch (err) {
        setScanError(
          `Could not run text recognition on this image (${err?.message || 'OCR engine unavailable'}). You can still compare the photo side-by-side and type the details manually.`
        );
        extractedText = '';
        ocrConf = 0;
        engineLabel = 'Manual Entry (OCR Unavailable)';
      }
    }

    setScanStatus('Filling student details and highlighting fields to verify...');
    setScanProgress(96);

    const parsed = parseStudentRecordText(extractedText, ocrConf);
    setForm(parsed.fields);
    setConfidence(parsed.confidence);
    setRawText(extractedText);
    setAvgOcrConfidence(ocrConf);
    setScanEngine(engineLabel);
    setHumanVerified(false);
    setErrors({});
    setZoom(1);
    setRotation(0);
    setScanProgress(100);
    setStep('review');
  };

  const handleSelectedFile = (file) => {
    if (!file) return;
    if (!ALLOWED_TYPES.includes(file.type)) {
      notify.error('Please upload a PNG, JPG, or WEBP photo of the paper record.');
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      notify.error('Photo is larger than 8 MB. Please upload a smaller image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        runExtractionPipeline(reader.result, file.name, file.type);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleTrySampleForm = () => {
    const sampleUrl = generateSampleAdmissionForm();
    runExtractionPipeline(sampleUrl, 'sample-psg-admission-record.png', 'image/png');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleSelectedFile(file);
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    // Clear amber highlight once staff actively reviews/edits the field
    setConfidence((prev) => (prev[field] === 'low' ? { ...prev, [field]: 'medium' } : prev));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validateForm = () => {
    const next = {};
    if (!form.usn.trim()) next.usn = 'Register Number / USN is required.';
    else if (!/^[A-Za-z0-9_-]{5,25}$/.test(form.usn.trim())) {
      next.usn = 'Use 5–25 letters or digits (no spaces).';
    }
    if (!form.name.trim() || form.name.trim().length < 2) next.name = 'Full student name is required.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Valid email address is required.';
    }
    const phoneDigits = form.phone.replace(/\D/g, '');
    if (phoneDigits && phoneDigits.length !== 10) {
      next.phone = 'Enter a valid 10-digit phone number.';
    }
    const parentDigits = form.parentPhone.replace(/\D/g, '');
    if (parentDigits && parentDigits.length !== 10) {
      next.parentPhone = 'Enter a valid 10-digit parent phone number.';
    }
    const cgpaNum = parseFloat(form.cgpa);
    if (isNaN(cgpaNum) || cgpaNum < 0 || cgpaNum > 10) next.cgpa = 'CGPA must be between 0.0 and 10.0.';
    const attNum = parseFloat(form.attendance);
    if (isNaN(attNum) || attNum < 0 || attNum > 100) next.attendance = 'Attendance must be between 0 and 100%.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleApproveAndSave = async () => {
    if (duplicateCheck.exactUsn) {
      notify.error(`Cannot add duplicate USN ${form.usn.trim().toUpperCase()}.`);
      return;
    }
    if (!validateForm()) {
      notify.error('Please fix the highlighted fields before saving.');
      return;
    }
    if (!humanVerified) {
      notify.error('Please confirm you checked the details against the paper record.');
      return;
    }

    setSubmitting(true);
    try {
      const deptObj = departmentsList.find((d) => d.code === form.dept) || departmentsList[0];
      const yearInt = parseInt(form.year, 10) || 1;
      const yearTitle = yearInt === 1 ? '1st Year' : yearInt === 2 ? '2nd Year' : '3rd Year';
      const semNum = yearInt === 1 ? 1 : yearInt === 2 ? 3 : 5;
      const cgpaVal = parseFloat(form.cgpa);
      const attVal = parseFloat(form.attendance);
      const isLateral = form.category === 'LATERAL_ENTRY';
      const cleanPhone = form.phone.replace(/\D/g, '').slice(-10);
      const cleanParentPhone = form.parentPhone.replace(/\D/g, '').slice(-10);

      // Compress scanned record thumbnail so it stores cleanly in the student's Documents vault
      const thumbnailDataUrl = await createDocumentThumbnail(imageDataUrl, 720, 0.65);

      const newStudent = {
        id: `STU-${form.dept.replace('&', '')}-${Date.now().toString().slice(-4)}`,
        usn: form.usn.trim().toUpperCase(),
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: cleanPhone ? `+91 ${cleanPhone.slice(0, 5)} ${cleanPhone.slice(5)}` : '+91 98401 00000',
        gender: form.gender,
        dept: form.dept,
        deptName: deptObj.name,
        year: yearInt,
        yearTitle,
        sem: semNum,
        section: form.section,
        category: form.category,
        categoryLabel: isLateral ? 'Direct Lateral Entry' : 'Regular Admitted',
        dob: form.dob || undefined,
        bloodGroup: form.bloodGroup || undefined,
        parentName: form.parentName.trim() || undefined,
        parentPhone: cleanParentPhone
          ? `+91 ${cleanParentPhone.slice(0, 5)} ${cleanParentPhone.slice(5)}`
          : undefined,
        address: form.address.trim() || undefined,
        tenthPercentage: form.tenthPercentage.trim() || undefined,
        twelfthPercentage: form.twelfthPercentage.trim() || undefined,
        cgpa: cgpaVal,
        sgpa: cgpaVal,
        attendance: attVal,
        totalSessions: 200,
        attendedSessions: Math.round((attVal / 100) * 200),
        statutoryEligible: attVal >= 75,
        courseworkScore: Math.round(cgpaVal * 9.5),
        practicalScore: Math.round(cgpaVal * 9.6),
        theoryScore: Math.round(cgpaVal * 9.2),
        catScore: Math.round(cgpaVal * 9.4),
        projectScore: Math.round(cgpaVal * 9.5),
        arrears: cgpaVal < 6.5 ? 1 : 0,
        status: 'ACTIVE',
        standing: cgpaVal >= 8.5 ? 'DISTINCTION' : attVal < 75 ? 'AT_RISK' : 'GOOD',
        standingLabel: cgpaVal >= 8.5 ? "Dean's List" : attVal < 75 ? 'Academic Watchlist' : 'Good Standing',
        radarData: [
          { subject: 'Theory Academics', score: Math.round(cgpaVal * 9.2), benchmark: 82 },
          { subject: 'Practical Labs', score: Math.round(cgpaVal * 9.6), benchmark: 88 },
          { subject: 'Coursework (CIA)', score: Math.round(cgpaVal * 9.5), benchmark: 85 },
          { subject: 'Attendance', score: Math.round(attVal), benchmark: 87 },
          { subject: 'CAT Assessments', score: Math.round(cgpaVal * 9.4), benchmark: 81 },
          { subject: 'Project Work', score: Math.round(cgpaVal * 9.5), benchmark: 86 },
        ],
        strengths: ['Verified Paper Admission Record'],
        areasToImprove: [],
        scannedRecord: {
          fileName: imageFileName || 'scanned-admission-record.jpg',
          uploadedOn: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
          engine: scanEngine,
          ocrConfidence: avgOcrConfidence,
          verifiedByHuman: true,
          imageDataUrl: thumbnailDataUrl,
        },
      };

      // Attempt live backend database save when backend API (:3000) is reachable
      let savedToDatabase = false;
      try {
        const res = await axios.post(
          '/api/v1/students',
          {
            departmentId: departmentsList.findIndex((d) => d.code === form.dept) + 1 || 1,
            courseId: 1,
            batchId: 1,
            registrationNumber: newStudent.usn,
            firstName: newStudent.name.split(' ')[0],
            lastName: newStudent.name.split(' ').slice(1).join(' ') || 'Student',
            email: newStudent.email,
            admissionDate: new Date().toISOString().slice(0, 10),
            dateOfBirth: form.dob || '2008-01-01',
            gender: form.gender === 'F' ? 'FEMALE' : 'MALE',
            bloodGroup: form.bloodGroup || null,
            primaryContactPhone: cleanPhone || '9840100000',
            currentAddress: form.address.trim() || 'Coimbatore, Tamil Nadu',
            permanentAddress: form.address.trim() || 'Coimbatore, Tamil Nadu',
            admissionStatus: 'ENROLLED',
          },
          { timeout: 6000 }
        );
        if (res?.data?.success) {
          savedToDatabase = true;
        }
      } catch {
        savedToDatabase = false;
      }

      onStudentAdded(newStudent);

      if (savedToDatabase) {
        notify.success(`Saved ${newStudent.name} (${newStudent.usn}) to live database & student directory with scanned record attached.`);
      } else {
        notify.success(
          `Added ${newStudent.name} (${newStudent.usn}) to Student Directory with scanned record attached. (Backend API offline — start server to sync to database.)`
        );
      }
      handleClose();
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field) =>
    cn(
      'w-full rounded-lg border px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-600 transition-colors',
      errors[field]
        ? 'border-rose-500 bg-rose-50/40 dark:bg-rose-950/20'
        : CONFIDENCE_STYLES[confidence[field]] || CONFIDENCE_STYLES.medium
    );

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size={step === 'review' ? 'full' : 'lg'}
      title={
        step === 'upload'
          ? 'Scan Paper Student Record'
          : step === 'scanning'
          ? 'Reading Paper Record...'
          : 'Verify Scanned Details Before Saving'
      }
      description={
        step === 'upload'
          ? 'Upload a photo of a physical admission form — we will auto-fill the details so you can check and approve.'
          : step === 'scanning'
          ? 'Please wait while we read the uploaded image and prepare the draft form.'
          : `Compare the original photo on the left with the extracted form on the right. Engine: ${scanEngine}`
      }
      footer={
        step === 'review' ? (
          <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={humanVerified}
                onChange={(e) => setHumanVerified(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
              />
              I have compared the extracted details against the original paper record.
            </label>
            <div className="flex items-center gap-2 shrink-0 justify-end">
              <Button variant="outline" size="sm" icon={RefreshCw} onClick={resetAll} disabled={submitting}>
                Scan Another
              </Button>
              <Button variant="ghost" size="sm" onClick={handleClose} disabled={submitting}>
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={CheckCircle2}
                onClick={handleApproveAndSave}
                isLoading={submitting}
                disabled={Boolean(duplicateCheck.exactUsn) || !humanVerified}
              >
                Approve &amp; Add Student
              </Button>
            </div>
          </div>
        ) : (
          <Button variant="outline" size="sm" onClick={handleClose}>
            Cancel
          </Button>
        )
      }
    >
      {/* STEP 1: UPLOAD PHOTO */}
      {step === 'upload' && (
        <div className="space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={cn(
              'rounded-xl border-2 border-dashed p-8 text-center transition-colors space-y-4',
              isDragging
                ? 'border-brand-600 bg-brand-50/50 dark:bg-brand-950/30'
                : 'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40'
            )}
          >
            <div className="w-14 h-14 rounded-2xl bg-[#0F172A] text-white mx-auto flex items-center justify-center shadow-sm">
              <ScanLine className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#0F172A] dark:text-white">
                Drop a photo of the student record here
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Supports printed and neat handwritten forms (PNG, JPG, WEBP up to 8 MB)
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => handleSelectedFile(e.target.files?.[0])}
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => handleSelectedFile(e.target.files?.[0])}
              />
              <Button variant="primary" size="sm" icon={Upload} onClick={() => fileInputRef.current?.click()}>
                Choose Photo
              </Button>
              <Button variant="outline" size="sm" icon={Camera} onClick={() => cameraInputRef.current?.click()}>
                Take Photo
              </Button>
              <Button variant="secondary" size="sm" icon={Sparkles} onClick={handleTrySampleForm}>
                Try Sample Form
              </Button>
            </div>
          </div>

          {/* Photo Quality Tips */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-sm">
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3">
              <span className="font-semibold text-[#0F172A] dark:text-white block">1. Bright Lighting</span>
              <span className="text-slate-500 dark:text-slate-400">Take the photo in even light without dark shadows.</span>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3">
              <span className="font-semibold text-[#0F172A] dark:text-white block">2. Keep Page Flat</span>
              <span className="text-slate-500 dark:text-slate-400">Hold the phone straight above the paper record.</span>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3">
              <span className="font-semibold text-[#0F172A] dark:text-white block">3. Human Review</span>
              <span className="text-slate-500 dark:text-slate-400">Nothing is saved until you verify and click Approve.</span>
            </div>
          </div>

          {/* Privacy Notice */}
          <div className="flex items-start gap-2.5 rounded-lg bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300">
            <ShieldCheck className="w-4 h-4 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
            <span>
              <strong>Privacy &amp; Safety:</strong> Only authorized staff should upload physical student forms. Unsaved
              images are discarded when you close this window. Approved scans are attached to the student&apos;s
              Documents tab as verification proof.
            </span>
          </div>
        </div>
      )}

      {/* STEP 2: SCANNING PROGRESS */}
      {step === 'scanning' && (
        <div className="py-6 space-y-5 max-w-lg mx-auto text-center">
          {imageDataUrl && (
            <div className="w-48 h-60 mx-auto rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-sm bg-white relative">
              <img src={imageDataUrl} alt="Uploaded record preview" className="w-full h-full object-contain" />
              <div className="absolute inset-x-0 top-0 h-1 bg-blue-600 animate-pulse" />
            </div>
          )}

          <div className="space-y-2">
            <p className="text-base font-bold text-[#0F172A] dark:text-white">{scanStatus}</p>
            <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full bg-blue-600 transition-all duration-300 rounded-full"
                style={{ width: `${scanProgress}%` }}
              />
            </div>
            <p className="text-xs font-mono text-slate-500">{scanProgress}% complete</p>
          </div>
        </div>
      )}

      {/* STEP 3: SIDE-BY-SIDE VERIFICATION & APPROVAL */}
      {step === 'review' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: ORIGINAL IMAGE VIEWER */}
          <div className="lg:col-span-5 space-y-3 lg:sticky lg:top-0">
            <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-900 overflow-hidden">
              <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">
                  {imageFileName || 'Scanned Paper Record'}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.max(0.6, Number((z - 0.2).toFixed(1))))}
                    className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                    title="Zoom out"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <span className="text-xs font-mono text-slate-500 w-11 text-center">{Math.round(zoom * 100)}%</span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => Math.min(2.6, Number((z + 0.2).toFixed(1))))}
                    className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                    title="Zoom in"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                    title="Rotate 90°"
                  >
                    <RotateCw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setRotation(0);
                    }}
                    className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
                    title="Reset view"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="h-[280px] lg:h-[340px] overflow-auto flex items-center justify-center p-3">
                <img
                  src={imageDataUrl}
                  alt="Scanned student record"
                  style={{
                    transform: `scale(${zoom}) rotate(${rotation}deg)`,
                    transformOrigin: 'center center',
                  }}
                  className="max-w-full max-h-full object-contain transition-transform duration-150 rounded shadow-xs"
                />
              </div>
            </div>

            {/* Structured Extracted Text Inspector */}
            <RawTextInspector
              rawText={rawText}
              avgOcrConfidence={avgOcrConfidence}
              isOpen={showRawText}
              onToggleOpen={() => setShowRawText((v) => !v)}
              onQuickFill={(field, value) => {
                handleChange(field, value);
                notify.success(`Filled ${field} from extracted text.`);
              }}
            />
          </div>

          {/* RIGHT: AUTO-FILLED REVIEW FORM */}
          <div className="lg:col-span-7 space-y-4">
            {/* Scan Status & Highlight Summary */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 px-3.5 py-2.5">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
                <ScanLine className="w-4 h-4 text-blue-600 shrink-0" />
                <span>
                  {scanError
                    ? 'OCR could not finish — please enter details from the photo.'
                    : lowConfCount > 0
                    ? `${lowConfCount} yellow field${lowConfCount === 1 ? '' : 's'} need your check before saving.`
                    : 'All key fields were read clearly. Please do a quick final glance.'}
                </span>
              </div>
              <Badge variant={lowConfCount > 0 ? 'warning' : 'success'} size="xs">
                {avgOcrConfidence > 0 ? `${avgOcrConfidence}% OCR Confidence` : 'Manual Review'}
              </Badge>
            </div>

            {scanError && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-700 px-3.5 py-2.5 text-xs sm:text-sm text-amber-800 dark:text-amber-300 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{scanError}</span>
              </div>
            )}

            {/* Duplicate Safety Alert */}
            {duplicateCheck.exactUsn && (
              <div className="rounded-lg border border-rose-300 bg-rose-50 dark:bg-rose-950/30 dark:border-rose-800 px-3.5 py-2.5 text-xs sm:text-sm text-rose-800 dark:text-rose-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <span>
                  <strong>Duplicate Blocked:</strong> Register Number <strong>{duplicateCheck.exactUsn.usn}</strong> already
                  belongs to <strong>{duplicateCheck.exactUsn.name}</strong> ({duplicateCheck.exactUsn.dept}). Please
                  correct the USN before saving.
                </span>
              </div>
            )}

            {!duplicateCheck.exactUsn && (duplicateCheck.matchingEmail || duplicateCheck.matchingPhone) && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-700 px-3.5 py-2.5 text-xs sm:text-sm text-amber-800 dark:text-amber-200 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  <strong>Possible Duplicate:</strong>{' '}
                  {duplicateCheck.matchingEmail
                    ? `Email matches ${duplicateCheck.matchingEmail.name} (${duplicateCheck.matchingEmail.usn}).`
                    : `Phone matches ${duplicateCheck.matchingPhone.name} (${duplicateCheck.matchingPhone.usn}).`}
                </span>
              </div>
            )}

            {/* Structured Editable Student Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <FieldWrapper label="Register Number / USN" required conf={confidence.usn} error={errors.usn}>
                <input
                  type="text"
                  value={form.usn}
                  onChange={(e) => handleChange('usn', e.target.value.toUpperCase())}
                  placeholder="e.g. 26ECE214"
                  className={cn(inputClass('usn'), 'font-mono uppercase')}
                />
              </FieldWrapper>

              <FieldWrapper label="Full Student Name" required conf={confidence.name} error={errors.name}>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="e.g. Priya Dharshini S"
                  className={inputClass('name')}
                />
              </FieldWrapper>

              <FieldWrapper label="Date of Birth" conf={confidence.dob} error={errors.dob}>
                <input
                  type="date"
                  value={form.dob}
                  onChange={(e) => handleChange('dob', e.target.value)}
                  className={inputClass('dob')}
                />
              </FieldWrapper>

              <FieldWrapper label="Gender" required conf={confidence.gender}>
                <select
                  value={form.gender}
                  onChange={(e) => handleChange('gender', e.target.value)}
                  className={inputClass('gender')}
                >
                  <option value="M">Male</option>
                  <option value="F">Female</option>
                </select>
              </FieldWrapper>

              <FieldWrapper label="Department" required conf={confidence.dept}>
                <select
                  value={form.dept}
                  onChange={(e) => handleChange('dept', e.target.value)}
                  className={inputClass('dept')}
                >
                  {departmentsList.map((d) => (
                    <option key={d.code} value={d.code}>
                      {d.code} — {d.name}
                    </option>
                  ))}
                </select>
              </FieldWrapper>

              <FieldWrapper label="Admission Type" required conf={confidence.category}>
                <select
                  value={form.category}
                  onChange={(e) => handleChange('category', e.target.value)}
                  className={inputClass('category')}
                >
                  <option value="REGULAR">Regular Entry (1st Year)</option>
                  <option value="LATERAL_ENTRY">Lateral Entry (Direct 2nd Year)</option>
                </select>
              </FieldWrapper>

              <FieldWrapper label="Year of Study" conf={confidence.year}>
                <select
                  value={form.year}
                  onChange={(e) => handleChange('year', e.target.value)}
                  className={inputClass('year')}
                >
                  <option value="1">1st Year</option>
                  <option value="2">2nd Year</option>
                  <option value="3">3rd Year</option>
                </select>
              </FieldWrapper>

              <FieldWrapper label="Section" conf={confidence.section}>
                <select
                  value={form.section}
                  onChange={(e) => handleChange('section', e.target.value)}
                  className={inputClass('section')}
                >
                  <option value="A">Section A</option>
                  <option value="B">Section B</option>
                  <option value="C">Section C</option>
                </select>
              </FieldWrapper>

              <FieldWrapper label="Email Address" required conf={confidence.email} error={errors.email}>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  placeholder="student@psgpolytech.edu"
                  className={inputClass('email')}
                />
              </FieldWrapper>

              <FieldWrapper label="Student Phone (10 digits)" conf={confidence.phone} error={errors.phone}>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  placeholder="9842156789"
                  className={cn(inputClass('phone'), 'font-mono')}
                />
              </FieldWrapper>

              <FieldWrapper label="Parent / Guardian Name" conf={confidence.parentName}>
                <input
                  type="text"
                  value={form.parentName}
                  onChange={(e) => handleChange('parentName', e.target.value)}
                  placeholder="Parent name"
                  className={inputClass('parentName')}
                />
              </FieldWrapper>

              <FieldWrapper label="Parent Phone (10 digits)" conf={confidence.parentPhone} error={errors.parentPhone}>
                <input
                  type="tel"
                  value={form.parentPhone}
                  onChange={(e) => handleChange('parentPhone', e.target.value)}
                  placeholder="9443210987"
                  className={cn(inputClass('parentPhone'), 'font-mono')}
                />
              </FieldWrapper>

              <FieldWrapper label="Blood Group" conf={confidence.bloodGroup}>
                <input
                  type="text"
                  value={form.bloodGroup}
                  onChange={(e) => handleChange('bloodGroup', e.target.value.toUpperCase())}
                  placeholder="e.g. O+"
                  className={inputClass('bloodGroup')}
                />
              </FieldWrapper>

              <FieldWrapper label="10th / SSLC Marks" conf={confidence.tenthPercentage}>
                <input
                  type="text"
                  value={form.tenthPercentage}
                  onChange={(e) => handleChange('tenthPercentage', e.target.value)}
                  placeholder="e.g. 91.4%"
                  className={inputClass('tenthPercentage')}
                />
              </FieldWrapper>

              <div className="sm:col-span-2">
                <FieldWrapper label="Residential Address" conf={confidence.address}>
                  <input
                    type="text"
                    value={form.address}
                    onChange={(e) => handleChange('address', e.target.value)}
                    placeholder="Street, Area, City"
                    className={inputClass('address')}
                  />
                </FieldWrapper>
              </div>

              <FieldWrapper label="Initial CGPA (0–10)" error={errors.cgpa}>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  value={form.cgpa}
                  onChange={(e) => handleChange('cgpa', e.target.value)}
                  className={cn(inputClass('cgpa'), 'font-mono')}
                />
              </FieldWrapper>

              <FieldWrapper label="Initial Attendance (%)" error={errors.attendance}>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={form.attendance}
                  onChange={(e) => handleChange('attendance', e.target.value)}
                  className={cn(inputClass('attendance'), 'font-mono')}
                />
              </FieldWrapper>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}

export default ScanStudentRecordModal;
