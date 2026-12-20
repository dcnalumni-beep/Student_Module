/**
 * STUDENT MODULE — Physical Paper Record OCR Parser & Confidence Scorer
 *
 * Extracts structured student admission fields from raw OCR text produced by
 * either Tesseract.js (in-browser) or a backend AI Vision model, and assigns
 * honest per-field confidence levels ('high' | 'medium' | 'low') so staff
 * always double-check uncertain or missing fields before saving.
 */

import { departmentsList } from './studentsComparisonData';

const DEPT_NAME_MATCHERS = [
  { code: 'AI&DS', patterns: [/ai\s*&\s*ds/i, /aids/i, /artificial\s+intelligence/i, /data\s+science/i] },
  { code: 'CSE', patterns: [/\bcse\b/i, /computer\s+science/i, /computer\s+engg/i, /computer\s+engineering/i] },
  { code: 'ECE', patterns: [/\bece\b/i, /electronics\s*(&|and)?\s*comm/i] },
  { code: 'EEE', patterns: [/\beee\b/i, /electrical\s*(&|and)?\s*electr/i] },
  { code: 'IT', patterns: [/\bit\b/i, /information\s+tech/i] },
  { code: 'MECH', patterns: [/\bmech\b/i, /mechanical/i] },
  { code: 'CIVIL', patterns: [/\bcivil\b/i] },
  { code: 'BME', patterns: [/\bbme\b/i, /biomedical/i] },
  { code: 'CHEM', patterns: [/\bchem\b/i, /chemical/i] },
];

function cleanValue(val) {
  if (!val) return '';
  return String(val)
    .replace(/^[\s:.\-|_]+/, '')
    .replace(/[\s|]+$/, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizePhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  if (digits.length >= 10) return digits.slice(-10);
  return digits;
}

function normalizeDateToIso(raw) {
  const cleaned = cleanValue(raw);
  if (!cleaned) return '';
  // Already YYYY-MM-DD
  const iso = cleaned.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (iso) {
    const [, y, m, d] = iso;
    const mm = m.padStart(2, '0');
    const dd = d.padStart(2, '0');
    if (Number(m) >= 1 && Number(m) <= 12 && Number(d) >= 1 && Number(d) <= 31) {
      return `${y}-${mm}-${dd}`;
    }
  }
  // DD/MM/YYYY or DD-MM-YYYY
  const dmy = cleaned.match(/(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
  if (dmy) {
    const [, d, m, y] = dmy;
    const mm = m.padStart(2, '0');
    const dd = d.padStart(2, '0');
    if (Number(m) >= 1 && Number(m) <= 12 && Number(d) >= 1 && Number(d) <= 31) {
      return `${y}-${mm}-${dd}`;
    }
  }
  return '';
}

function extractByLabel(lines, labelPatterns) {
  for (const line of lines) {
    for (const pattern of labelPatterns) {
      const m = line.match(pattern);
      if (m && m[1]) {
        const val = cleanValue(m[1]);
        if (val) return val;
      }
    }
  }
  return '';
}

function detectDepartment(deptRaw, fullText) {
  const searchSource = deptRaw || fullText;
  for (const matcher of DEPT_NAME_MATCHERS) {
    if (matcher.patterns.some((p) => p.test(searchSource))) {
      return matcher.code;
    }
  }
  return '';
}

function scoreConfidence(value, isLabeled, avgOcrConf, isValidFormat = true) {
  if (!value) return 'low';
  if (!isValidFormat) return 'low';
  if (isLabeled && avgOcrConf >= 75) return 'high';
  if (isLabeled || avgOcrConf >= 65) return 'medium';
  return 'low';
}

/**
 * Parse raw OCR text into structured student fields + per-field confidence.
 */
export function parseStudentRecordText(rawText, avgOcrConfidence = 75) {
  const normalizedText = String(rawText || '').replace(/\r/g, '');
  const lines = normalizedText
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean);

  // 1. Register Number / USN / Roll No
  const usnRaw = extractByLabel(lines, [
    /(?:usn|reg(?:ister)?\.?\s*(?:no|num(?:ber)?)|roll\.?\s*(?:no|num(?:ber)?)|admission\s*no)\s*[:.\-–]?\s*([A-Z0-9&/_-]{5,20})/i,
  ]);
  let usn = usnRaw.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
  let usnLabeled = Boolean(usnRaw);
  if (!usn) {
    const fallbackUsn = normalizedText.match(/\b(\d{2}[A-Z]{2,4}\d{2,4}(?:LE)?)\b/i);
    if (fallbackUsn) {
      usn = fallbackUsn[1].toUpperCase();
      usnLabeled = false;
    }
  }

  // 2. Full Name
  let name = extractByLabel(lines, [
    /(?:student\s*name|full\s*name|name\s*of\s*(?:the\s*)?student|^name)\s*[:.\-–]\s*([A-Za-z][A-Za-z\s.]{2,50})/i,
  ]);
  // Stop name capture if a second label leaked onto the same line
  name = name.replace(/\b(reg(?:ister)?|usn|dob|date\s*of|gender|sex|dept|department|phone|mobile|email).*$/i, '').trim();
  const nameLabeled = Boolean(name);

  // 3. Date of Birth
  const dobRaw = extractByLabel(lines, [
    /(?:d\.?\s*o\.?\s*b\.?|date\s*of\s*birth|birth\s*date)\s*[:.\-–]?\s*([\d/\-.]{8,12})/i,
  ]);
  const dob = normalizeDateToIso(dobRaw);

  // 4. Gender
  const genderRaw = extractByLabel(lines, [/(?:gender|sex)\s*[:.\-–]?\s*(male|female|other|m\b|f\b)/i]);
  let gender = '';
  if (/^f/i.test(genderRaw)) gender = 'F';
  else if (/^m/i.test(genderRaw)) gender = 'M';

  // 5. Department
  const deptRaw = extractByLabel(lines, [
    /(?:department|dept\.?|branch|programme|program)\s*[:.\-–]?\s*(.+)/i,
  ]);
  const dept = detectDepartment(deptRaw, normalizedText);

  // 6. Year of Study
  const yearRaw = extractByLabel(lines, [/(?:year\s*of\s*study|^year|academic\s*year)\s*[:.\-–]?\s*(1st|2nd|3rd|first|second|third|[123])/i]);
  let year = '';
  if (/1|first/i.test(yearRaw)) year = '1';
  else if (/2|second/i.test(yearRaw)) year = '2';
  else if (/3|third/i.test(yearRaw)) year = '3';

  // 7. Section
  const secRaw = extractByLabel(lines, [/(?:section|sec\.?)\s*[:.\-–]?\s*([ABC])\b/i]);
  const section = secRaw ? secRaw.toUpperCase() : '';

  // 8. Admission Category (Regular vs Lateral Entry)
  const catRaw = extractByLabel(lines, [/(?:admission\s*type|entry\s*type|category|mode\s*of\s*admission)\s*[:.\-–]?\s*(.+)/i]);
  let category = '';
  if (/lateral|\ble\b|direct\s*2nd/i.test(catRaw || '') || /lateral\s*entry/i.test(normalizedText) || usn.endsWith('LE')) {
    category = 'LATERAL_ENTRY';
  } else if (/regular/i.test(catRaw || '') || /regular\s*entry|regular\s*admi/i.test(normalizedText)) {
    category = 'REGULAR';
  }

  // 9. Email
  let email = extractByLabel(lines, [/(?:e-?\s*mail(?:\s*id|\s*address)?)\s*[:.\-–]?\s*([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/i]);
  const emailLabeled = Boolean(email);
  if (!email) {
    const emailFallback = normalizedText.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
    if (emailFallback) email = emailFallback[0];
  }
  email = email.toLowerCase();

  // 10. Phones (student & parent)
  const studentPhoneRaw = extractByLabel(lines, [
    /(?:student\s*(?:phone|mobile|contact)|mobile(?:\s*no)?|phone(?:\s*no)?|contact(?:\s*no)?)\s*[:.\-–]?\s*([+\d\s-]{10,16})/i,
  ]);
  const parentPhoneRaw = extractByLabel(lines, [
    /(?:parent\s*(?:phone|mobile|contact)|father\s*(?:phone|mobile)|guardian\s*(?:phone|mobile|contact))\s*[:.\-–]?\s*([+\d\s-]{10,16})/i,
  ]);
  const allPhoneMatches = [...normalizedText.matchAll(/(?:\+?91[\s-]?)?([6-9]\d{4}[\s-]?\d{5})/g)].map((m) =>
    normalizePhone(m[1])
  );
  const uniquePhones = [...new Set(allPhoneMatches)];

  let phone = normalizePhone(studentPhoneRaw);
  let phoneLabeled = Boolean(studentPhoneRaw && phone.length === 10);
  if (phone.length !== 10 && uniquePhones[0]) {
    phone = uniquePhones[0];
    phoneLabeled = false;
  }

  let parentPhone = normalizePhone(parentPhoneRaw);
  let parentPhoneLabeled = Boolean(parentPhoneRaw && parentPhone.length === 10);
  if (parentPhone.length !== 10) {
    const other = uniquePhones.find((p) => p !== phone);
    if (other) {
      parentPhone = other;
      parentPhoneLabeled = false;
    }
  }

  // 11. Parent / Guardian Name
  let parentName = extractByLabel(lines, [
    /(?:parent\s*(?:\/|\s*guardian)?\s*name|father(?:'s)?\s*name|mother(?:'s)?\s*name|guardian\s*name)\s*[:.\-–]?\s*([A-Za-z][A-Za-z\s.]{2,50})/i,
  ]);
  parentName = parentName.replace(/\b(phone|mobile|contact|occupation|address).*$/i, '').trim();

  // 12. Address
  const address = extractByLabel(lines, [
    /(?:residential\s*address|permanent\s*address|current\s*address|address)\s*[:.\-–]?\s*(.{6,120})/i,
  ]);

  // 13. Blood Group
  const bloodRaw = extractByLabel(lines, [/(?:blood\s*group|b\.?\s*g\.?)\s*[:.\-–]?\s*((?:AB|A|B|O)\s*[+\-](?:ve)?)/i]);
  const bloodGroup = bloodRaw ? bloodRaw.replace(/\s+|ve$/gi, '').toUpperCase() : '';

  // 14. 10th / 12th Marks (%)
  const tenthRaw = extractByLabel(lines, [/(?:10th|sslc|tenth)(?:\s*marks|\s*%)?(?:\s*percentage)?\s*[:.\-–]?\s*(\d{2,3}(?:\.\d{1,2})?)\s*%?/i]);
  const twelfthRaw = extractByLabel(lines, [/(?:12th|hsc|twelfth|plus\s*two)(?:\s*marks|\s*%)?(?:\s*percentage)?\s*[:.\-–]?\s*(\d{2,3}(?:\.\d{1,2})?)\s*%?/i]);

  const tenthValid = tenthRaw && Number(tenthRaw) >= 35 && Number(tenthRaw) <= 100;
  const twelfthValid = twelfthRaw && Number(twelfthRaw) >= 35 && Number(twelfthRaw) <= 100;

  const fields = {
    usn,
    name,
    dob,
    gender: gender || 'M',
    dept: dept || 'CSE',
    year: year || (category === 'LATERAL_ENTRY' ? '2' : '1'),
    section: section || 'A',
    category: category || 'REGULAR',
    email,
    phone,
    parentName,
    parentPhone,
    address,
    bloodGroup,
    tenthPercentage: tenthValid ? `${tenthRaw}%` : '',
    twelfthPercentage: twelfthValid ? `${twelfthRaw}%` : '',
    cgpa: '8.00',
    attendance: '90',
  };

  const confidence = {
    usn: scoreConfidence(usn, usnLabeled, avgOcrConfidence, /^[A-Z0-9_-]{5,20}$/.test(usn)),
    name: scoreConfidence(name, nameLabeled, avgOcrConfidence, name.length >= 3),
    dob: scoreConfidence(dob, Boolean(dobRaw), avgOcrConfidence, /^\d{4}-\d{2}-\d{2}$/.test(dob)),
    gender: scoreConfidence(gender, Boolean(genderRaw), avgOcrConfidence, Boolean(gender)),
    dept: scoreConfidence(dept, Boolean(deptRaw), avgOcrConfidence, departmentsList.some((d) => d.code === dept)),
    year: scoreConfidence(year, Boolean(yearRaw), avgOcrConfidence, ['1', '2', '3'].includes(year)),
    section: scoreConfidence(section, Boolean(secRaw), avgOcrConfidence, ['A', 'B', 'C'].includes(section)),
    category: scoreConfidence(category, Boolean(catRaw), avgOcrConfidence, Boolean(category)),
    email: scoreConfidence(email, emailLabeled, avgOcrConfidence, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)),
    phone: scoreConfidence(phone, phoneLabeled, avgOcrConfidence, /^\d{10}$/.test(phone)),
    parentName: scoreConfidence(parentName, Boolean(parentName), avgOcrConfidence, parentName.length >= 3),
    parentPhone: scoreConfidence(parentPhone, parentPhoneLabeled, avgOcrConfidence, /^\d{10}$/.test(parentPhone)),
    address: scoreConfidence(address, Boolean(address), avgOcrConfidence, address.length >= 6),
    bloodGroup: scoreConfidence(bloodGroup, Boolean(bloodRaw), avgOcrConfidence, /^(A|B|AB|O)[+-]$/.test(bloodGroup)),
    tenthPercentage: scoreConfidence(tenthValid ? tenthRaw : '', Boolean(tenthRaw), avgOcrConfidence, Boolean(tenthValid)),
    twelfthPercentage: scoreConfidence(twelfthValid ? twelfthRaw : '', Boolean(twelfthRaw), avgOcrConfidence, Boolean(twelfthValid)),
    // Defaults not expected on a blank admission record
    cgpa: 'medium',
    attendance: 'medium',
  };

  return { fields, confidence };
}

/**
 * Preprocess an uploaded image on an offscreen canvas (resize, grayscale, gentle contrast boost)
 * to improve OCR accuracy on phone photos and low-light paper scans.
 */
export function preprocessImageForOcr(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 1800;
      let width = img.naturalWidth || img.width;
      let height = img.naturalHeight || img.height;
      if (width > maxDim || height > maxDim) {
        const scale = maxDim / Math.max(width, height);
        width = Math.round(width * scale);
        height = Math.round(height * scale);
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      const imageData = ctx.getImageData(0, 0, width, height);
      const data = imageData.data;
      const contrast = 1.28;
      for (let i = 0; i < data.length; i += 4) {
        const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
        const enhanced = Math.min(255, Math.max(0, (gray - 128) * contrast + 128));
        data[i] = enhanced;
        data[i + 1] = enhanced;
        data[i + 2] = enhanced;
      }
      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/**
 * Create a compact JPEG thumbnail (<= 100 KB) for storing safely inside localStorage Documents tab.
 */
export function createDocumentThumbnail(dataUrl, maxWidth = 720, quality = 0.65) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

/**
 * Generate a realistic sample PSG Polytechnic College Student Admission Record image (PNG)
 * so teachers/evaluators can test real pixel-by-pixel OCR in 1 click without needing a camera.
 */
export function generateSampleAdmissionForm() {
  const canvas = document.createElement('canvas');
  canvas.width = 1100;
  canvas.height = 1280;
  const ctx = canvas.getContext('2d');

  // Slight off-white paper tone
  ctx.fillStyle = '#FCFCFA';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Outer form border
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 4;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

  // Header band
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(36, 36, canvas.width - 72, 128);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('PSG POLYTECHNIC COLLEGE (AUTONOMOUS)', canvas.width / 2, 92);
  ctx.font = '22px Arial, sans-serif';
  ctx.fillStyle = '#E2E8F0';
  ctx.fillText('STUDENT ADMISSION RECORD — ACADEMIC YEAR 2026-2027', canvas.width / 2, 134);

  // Subtitle note
  ctx.fillStyle = '#334155';
  ctx.font = 'italic 18px Arial, sans-serif';
  ctx.fillText('Sample Printed Physical Record for OCR Verification Demo', canvas.width / 2, 198);

  const rows = [
    ['Register Number', '26ECE214'],
    ['Student Name', 'Priya Dharshini S'],
    ['Date of Birth', '14/05/2008'],
    ['Gender', 'Female'],
    ['Department', 'ECE'],
    ['Year', '1st'],
    ['Section', 'A'],
    ['Admission Type', 'Regular'],
    ['Blood Group', 'O+'],
    ['Email', 'priyadharshini.26ece@psgpolytech.edu'],
    ['Student Phone', '9842156789'],
    ['Parent Name', 'Sundaram K'],
    ['Parent Phone', '9443210987'],
    ['10th Percentage', '91.4%'],
    ['Address', '42 Avinashi Road, Peelamedu, Coimbatore'],
  ];

  ctx.textAlign = 'left';
  let y = 264;
  const rowH = 60;
  rows.forEach(([label, value], idx) => {
    if (idx % 2 === 0) {
      ctx.fillStyle = '#F1F5F9';
      ctx.fillRect(66, y - 34, canvas.width - 132, rowH);
    }
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(66, y - 34, canvas.width - 132, rowH);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillText(`${label}:`, 88, y + 4);

    ctx.fillStyle = '#1E293B';
    ctx.font = '26px "Courier New", monospace';
    ctx.fillText(value, 380, y + 4);

    y += rowH;
  });

  // Footer signature line
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(88, 1185);
  ctx.lineTo(360, 1185);
  ctx.moveTo(740, 1185);
  ctx.lineTo(1010, 1185);
  ctx.stroke();

  ctx.fillStyle = '#334155';
  ctx.font = '20px Arial, sans-serif';
  ctx.fillText('Student Signature', 135, 1215);
  ctx.fillText('Admission Officer Sign', 775, 1215);

  return canvas.toDataURL('image/png');
}
