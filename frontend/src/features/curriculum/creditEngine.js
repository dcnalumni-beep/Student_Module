/**
 * Configurable Credit Calculation Engine (Phase 9)
 *
 * Guarantees:
 * - Zero hardcoded/assumed credit values.
 * - Counts ONLY subjects with officially verified numeric credits (creditVerified === true).
 * - Keeps unverified and NOT PUBLISHED subjects separated for audit transparency.
 * - Never calculates CGPA unless an official institutional formula is configured & verified.
 */

export function calculateCurriculumCredits({
  subjects = [],
  scheme = null,
  includeAuditInTotals = false,
  officialCgpaFormula = null,
} = {}) {
  const bySemester = {};
  const byYear = {};
  const explanation = [];

  let verifiedSubjectsCount = 0;
  let unverifiedSubjectsCount = 0;
  let auditSubjectsCount = 0;
  let electiveSlotsCount = 0;
  let verifiedProgramTotal = 0;

  for (const sub of subjects) {
    const semKey = Number(sub.semester) || 0;
    const yearKey = Number(sub.yearOfStudy) || Math.ceil(semKey / 2) || 0;

    if (!bySemester[semKey]) {
      bySemester[semKey] = { semester: semKey, totalSubjects: 0, verifiedCredits: 0, verifiedCount: 0, unverifiedCount: 0, auditCount: 0 };
    }
    if (!byYear[yearKey]) {
      byYear[yearKey] = { year: yearKey, totalSubjects: 0, verifiedCredits: 0, verifiedCount: 0, unverifiedCount: 0 };
    }

    bySemester[semKey].totalSubjects += 1;
    byYear[yearKey].totalSubjects += 1;

    const isAudit = sub.classification === 'AUDIT';
    if (isAudit) {
      auditSubjectsCount += 1;
      bySemester[semKey].auditCount += 1;
      if (!includeAuditInTotals) {
        explanation.push(`Audit subject "${sub.title}" excluded from credit totals per rule configuration (audit treatment requires official rule confirmation).`);
        continue;
      }
    }

    if (sub.isElective) {
      electiveSlotsCount += 1;
    }

    const hasVerifiedCredit = sub.creditVerified === true && typeof sub.credits === 'number' && !Number.isNaN(sub.credits);

    if (hasVerifiedCredit) {
      verifiedSubjectsCount += 1;
      bySemester[semKey].verifiedCount += 1;
      bySemester[semKey].verifiedCredits += sub.credits;
      byYear[yearKey].verifiedCount += 1;
      byYear[yearKey].verifiedCredits += sub.credits;
      verifiedProgramTotal += sub.credits;
    } else {
      unverifiedSubjectsCount += 1;
      bySemester[semKey].unverifiedCount += 1;
      byYear[yearKey].unverifiedCount += 1;
    }
  }

  const isComplete = subjects.length > 0 && unverifiedSubjectsCount === 0;

  if (unverifiedSubjectsCount > 0) {
    explanation.push(
      `${unverifiedSubjectsCount} subject(s) do not yet have officially verified credit values and are excluded from totals (no assumed credits added).`
    );
  }
  if (!officialCgpaFormula) {
    explanation.push(
      `CGPA calculation is disabled for ${scheme?.name || 'this scheme'} because no official PSG Polytechnic CGPA formula has been imported/verified yet.`
    );
  }

  return {
    schemeId: scheme?.id || null,
    schemeName: scheme?.name || 'All Selected Schemes',
    calculatedAt: new Date().toISOString(),
    totalSubjects: subjects.length,
    verifiedSubjectsCount,
    unverifiedSubjectsCount,
    auditSubjectsCount,
    electiveSlotsCount,
    verifiedProgramTotal: verifiedSubjectsCount > 0 ? Number(verifiedProgramTotal.toFixed(1)) : null,
    semesterTotals: Object.values(bySemester).sort((a, b) => a.semester - b.semester),
    yearTotals: Object.values(byYear).sort((a, b) => a.year - b.year),
    isComplete,
    cgpaFormulaStatus: officialCgpaFormula ? 'VERIFIED_CONFIGURED' : 'AWAITING_OFFICIAL_RULE',
    explanation,
  };
}
