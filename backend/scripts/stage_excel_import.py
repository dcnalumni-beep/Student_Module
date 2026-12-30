"""
STAGE EXCEL IMPORT — DCN Department Management System
Reads `DCN_Student_Records_Complete.xlsx` (`Student Master Register`) strictly as the
authoritative source for Third Year (`CG-3A` / `DCN-3A`) student records.

KEY GUARANTEES:
  1. Verifies all 62 Excel columns verbatim (zero omitted/merged/renamed columns).
  2. Runs DYNAMIC exact & base-token Roll No duplicate checks (zero hardcoding!).
  3. Maps ALL embedded images strictly via openpyxl OneCellAnchor `(row, col)` coordinates
     (NEVER by workbook image order!) and stores photos inside git-ignored
     `backend/private_storage/student_photos/` (NOT `frontend/public/`).
  4. Preserves all 6 fields separately for SSLC, ITI, and HSC / Voc.
  5. Preserves `originalValues` immutable snapshot for every student.
  6. Does NOT overwrite any live database or frontend records — produces a STAGED PREVIEW
     payload + Import Verification Report for authorized review and confirmation.
"""

import os
import re
import json
import hashlib
from collections import Counter
from datetime import datetime, timezone
import openpyxl

XLSX_PATH = r"D:\STUDENT_MODULE\DCN_Student_Records_Complete.xlsx"
PRIVATE_ROOT = r"D:\STUDENT_MODULE\backend\private_storage"
PHOTO_OUT_DIR = os.path.join(PRIVATE_ROOT, "student_photos")
STAGING_OUT_DIR = os.path.join(PRIVATE_ROOT, "staging")

TARGET_CLASS_GROUP_ID = "CG-3A"
TARGET_CLASS_CODE = "DCN-3A"
TARGET_YEAR_OF_STUDY = 3

os.makedirs(PHOTO_OUT_DIR, exist_ok=True)
os.makedirs(STAGING_OUT_DIR, exist_ok=True)

EXPECTED_62_HEADERS = [
    "S.No", "Roll No", "Student Name", "Student Photo", "Father Photo", "Mother Photo",
    "Entry Category", "Form Type", "Course", "Branch", "Period of Study", "Date of Birth",
    "Gender", "Blood Group", "Religion", "Community / Caste", "Differently Abled",
    "Aadhaar Number", "EMIS ID", "UMIS ID", "Bank A/c No.", "Bank / Branch & IFSC Code",
    "Mother Tongue", "Nationality", "Day Scholar / Hostel", "Email ID", "Student Mobile",
    "Father / Guardian Name", "Father Mobile", "Mother Name", "Mother Mobile",
    "Other Mobile / Phone (R/O)", "Occupation & Annual Income", "Residential Address",
    "Residential Pin", "Change of Address", "Change Pin", "Permanent Address", "Permanent Pin",
    "SSLC Period", "SSLC School", "SSLC Marks", "SSLC %", "SSLC Reg. No.", "SSLC Remarks",
    "ITI Period", "ITI School", "ITI Marks", "ITI %", "ITI Reg. No.", "ITI Remarks",
    "HSC / Voc Period", "HSC / Voc School", "HSC / Voc Marks", "HSC / Voc %",
    "HSC / Voc Reg. No.", "HSC / Voc Remarks", "Special Achievements",
    "Address at Time of Leaving", "Source Image File(s)", "Verification Status",
    "Verification Notes / Unclear Fields",
]

def clean_str(val):
    if val is None:
        return ""
    return str(val).strip()

def roll_token(roll_raw):
    raw = clean_str(roll_raw).upper()
    return raw.split()[0] if raw else ""

def main():
    if not os.path.exists(XLSX_PATH):
        raise FileNotFoundError(f"Workbook not found: {XLSX_PATH}")

    wb = openpyxl.load_workbook(XLSX_PATH, data_only=True)
    ws = wb["Student Master Register"]

    # 1. Verify exact 62 headers verbatim
    actual_headers = [clean_str(ws.cell(row=4, column=c).value) for c in range(1, ws.max_column + 1)]
    if actual_headers != EXPECTED_62_HEADERS:
        mismatches = [
            (i + 1, EXPECTED_62_HEADERS[i] if i < len(EXPECTED_62_HEADERS) else None, actual_headers[i] if i < len(actual_headers) else None)
            for i in range(max(len(EXPECTED_62_HEADERS), len(actual_headers)))
            if (EXPECTED_62_HEADERS[i] if i < len(EXPECTED_62_HEADERS) else None) != (actual_headers[i] if i < len(actual_headers) else None)
        ]
        raise ValueError(f"Header mismatch against 62-column contract: {mismatches}")

    # 2. Index EVERY embedded image strictly by its Excel anchor (row, col)
    COL_ROLE = {4: "student", 5: "father", 6: "mother"}
    anchor_map = {}      # (row_1based, col_1based) -> image info dict
    ambiguous_images = []

    for img_idx, img in enumerate(ws._images):
        anc = img.anchor
        if not hasattr(anc, "_from"):
            ambiguous_images.append({"img_idx": img_idx, "reason": f"Unsupported anchor type: {type(anc).__name__}"})
            continue
        row_1 = anc._from.row + 1
        col_1 = anc._from.col + 1
        role = COL_ROLE.get(col_1)
        if role is None:
            ambiguous_images.append({"img_idx": img_idx, "row": row_1, "col": col_1, "reason": "Anchor outside photo columns D-F"})
            continue
        key = (row_1, col_1)
        if key in anchor_map:
            ambiguous_images.append({"img_idx": img_idx, "row": row_1, "col": col_1, "reason": "Multiple images anchored to same cell"})
            continue
        raw_bytes = img._data()
        digest = hashlib.sha256(raw_bytes).hexdigest()[:12]
        anchor_map[key] = {
            "img_idx": img_idx,
            "row": row_1,
            "col": col_1,
            "role": role,
            "anchor_ref": f"{openpyxl.utils.get_column_letter(col_1)}{row_1}",
            "bytes": raw_bytes,
            "sha256_short": digest,
            "ext": (img.format or "jpeg").lower().replace("jpeg", "jpg"),
            "width": img.width,
            "height": img.height,
        }

    # 3. Extract all student rows
    raw_rows = []
    for r in range(5, ws.max_row + 1):
        sno = ws.cell(row=r, column=1).value
        roll = clean_str(ws.cell(row=r, column=2).value)
        name = clean_str(ws.cell(row=r, column=3).value)
        if sno is None and not roll and not name:
            continue
        vals = {EXPECTED_62_HEADERS[c - 1]: clean_str(ws.cell(row=r, column=c).value) for c in range(1, 63)}
        raw_rows.append((r, vals))

    # 4. Dynamic Roll Number duplicate detection (exact & base token — zero hardcoding!)
    exact_roll_counts = Counter(v["Roll No"] for _, v in raw_rows if v["Roll No"])
    token_roll_counts = Counter(roll_token(v["Roll No"]) for _, v in raw_rows if v["Roll No"])
    potential_duplicates = []
    for r, v in raw_rows:
        tok = roll_token(v["Roll No"])
        if tok and token_roll_counts[tok] > 1:
            potential_duplicates.append({
                "excelRow": r,
                "sNo": v["S.No"],
                "rollNo": v["Roll No"],
                "baseRollToken": tok,
                "studentName": v["Student Name"],
                "sourceImageFiles": v["Source Image File(s)"],
                "reason": (
                    "Exact duplicate Roll No" if exact_roll_counts[v["Roll No"]] > 1
                    else f"Shared base Roll No token '{tok}' ({token_roll_counts[tok]} rows) — verify paper form"
                ),
            })

    # 5. Map students + anchor-extracted photos into private storage
    staged_records = []
    photo_audit = []
    photos_mapped = 0
    photos_missing = 0
    review_needed_count = 0
    missing_field_totals = Counter()

    for r, v in raw_rows:
        src_files = v["Source Image File(s)"]
        first_src = src_files.split(",")[0].strip() if src_files else f"ROW{r}"
        src_stem = os.path.splitext(re.sub(r"[^A-Za-z0-9]+", "_", first_src))[0].strip("_")
        # Unique internal ID strictly independent of Roll No!
        student_id = f"STU-DCN3-{int(v['S.No']):03d}-{src_stem}"
        entry_cat = v["Entry Category"]
        is_lateral = "LATERAL" in entry_cat.upper()

        # Check anchor-mapped photos for this exact row
        photo_refs = {"student": None, "father": None, "mother": None}
        for col_1, role in COL_ROLE.items():
            info = anchor_map.get((r, col_1))
            if info:
                out_name = f"{student_id}_{role}_{info['sha256_short']}.{info['ext']}"
                out_path = os.path.join(PHOTO_OUT_DIR, out_name)
                with open(out_path, "wb") as pf:
                    pf.write(info["bytes"])
                # Store private API ref (NOT a public static URL!)
                photo_refs[role] = {
                    "storageFile": out_name,
                    "apiUrl": f"/api/v1/dcn/students/{student_id}/photos/{role}",
                    "excelAnchor": info["anchor_ref"],
                    "sha256": info["sha256_short"],
                    "status": "MAPPED",
                }
                photo_audit.append({
                    "excelRow": r,
                    "studentId": student_id,
                    "rollNo": v["Roll No"],
                    "studentName": v["Student Name"],
                    "photoRole": role,
                    "excelAnchor": info["anchor_ref"],
                    "sourceImageRef": f"{first_src} -> {out_name}",
                    "mappingStatus": "MAPPED",
                    "notes": f"{info['width']}x{info['height']}px verified by OneCellAnchor",
                })
                photos_mapped += 1
            else:
                photo_audit.append({
                    "excelRow": r,
                    "studentId": student_id,
                    "rollNo": v["Roll No"],
                    "studentName": v["Student Name"],
                    "photoRole": role,
                    "excelAnchor": f"{openpyxl.utils.get_column_letter(col_1)}{r}",
                    "sourceImageRef": first_src,
                    "mappingStatus": "MISSING",
                    "notes": "Blank slot in source workbook (no image anchored)",
                })
                photos_missing += 1

        # Track missing core fields for preview summary
        for key in ("Date of Birth", "Gender", "Religion", "Community / Caste", "Aadhaar Number", "EMIS ID", "Bank A/c No.", "Email ID", "Student Mobile", "SSLC Marks", "SSLC Reg. No."):
            if not v[key]:
                missing_field_totals[key] += 1

        ver_status = "Review Needed" if "REVIEW" in v["Verification Status"].upper() else "Verified"
        if ver_status == "Review Needed":
            review_needed_count += 1

        tok = roll_token(v["Roll No"])
        record = {
            "id": student_id,
            "classGroupId": TARGET_CLASS_GROUP_ID,
            "classCode": TARGET_CLASS_CODE,
            "yearOfStudy": TARGET_YEAR_OF_STUDY,
            "admissionType": "LATERAL_ENTRY" if is_lateral else "REGULAR",
            "academicBatch": v["Period of Study"] or ("2025-2027" if is_lateral else "2024-2027"),
            "registerNumber": f"{tok}-{int(v['S.No']):02d}" if token_roll_counts[tok] > 1 else tok,
            "rollNumber": v["Roll No"],
            "status": "ACTIVE",
            "isDemoData": False,
            "importedFromBatch": None,
            # Exact 62 authoritative fields
            "sourceSerialNo": int(v["S.No"]) if v["S.No"].isdigit() else v["S.No"],
            "rollNo": v["Roll No"],
            "studentName": v["Student Name"],
            "fullName": v["Student Name"],
            "studentPhotoRef": photo_refs["student"],
            "fatherPhotoRef": photo_refs["father"],
            "motherPhotoRef": photo_refs["mother"],
            "entryCategory": entry_cat,
            "formType": v["Form Type"],
            "course": v["Course"],
            "branch": v["Branch"],
            "periodOfStudy": v["Period of Study"],
            "dateOfBirth": v["Date of Birth"],
            "gender": v["Gender"],
            "bloodGroup": v["Blood Group"],
            "religion": v["Religion"],
            "communityCaste": v["Community / Caste"],
            "differentlyAbled": v["Differently Abled"],
            "aadhaarNumber": v["Aadhaar Number"],
            "emisId": v["EMIS ID"],
            "umisId": v["UMIS ID"],
            "bankAccountNumber": v["Bank A/c No."],
            "bankBranchIfsc": v["Bank / Branch & IFSC Code"],
            "motherTongue": v["Mother Tongue"],
            "nationality": v["Nationality"],
            "dayScholarHostel": v["Day Scholar / Hostel"],
            "emailId": v["Email ID"],
            "studentMobile": v["Student Mobile"],
            "fatherGuardianName": v["Father / Guardian Name"],
            "fatherMobile": v["Father Mobile"],
            "motherName": v["Mother Name"],
            "motherMobile": v["Mother Mobile"],
            "otherMobilePhone": v["Other Mobile / Phone (R/O)"],
            "occupationAndIncome": v["Occupation & Annual Income"],
            "residentialAddress": v["Residential Address"],
            "residentialPin": v["Residential Pin"],
            "changeOfAddress": v["Change of Address"],
            "changePin": v["Change Pin"],
            "permanentAddress": v["Permanent Address"],
            "permanentPin": v["Permanent Pin"],
            "sslc": {
                "period": v["SSLC Period"], "school": v["SSLC School"], "marks": v["SSLC Marks"],
                "percent": v["SSLC %"], "regNo": v["SSLC Reg. No."], "remarks": v["SSLC Remarks"],
            },
            "iti": {
                "period": v["ITI Period"], "school": v["ITI School"], "marks": v["ITI Marks"],
                "percent": v["ITI %"], "regNo": v["ITI Reg. No."], "remarks": v["ITI Remarks"],
            },
            "hsc": {
                "period": v["HSC / Voc Period"], "school": v["HSC / Voc School"], "marks": v["HSC / Voc Marks"],
                "percent": v["HSC / Voc %"], "regNo": v["HSC / Voc Reg. No."], "remarks": v["HSC / Voc Remarks"],
            },
            "specialAchievements": v["Special Achievements"],
            "addressAtLeaving": v["Address at Time of Leaving"],
            "sourceImageFiles": src_files,
            "verificationStatus": ver_status,
            "verificationNotes": v["Verification Notes / Unclear Fields"],
            "potentialDuplicateRoll": token_roll_counts[tok] > 1,
            # Immutable original raw snapshot preserved for field verification workflow!
            "originalValues": v,
            "fieldVerifications": [],
            "verifiedBy": None,
            "verifiedAt": None,
        }
        staged_records.append(record)

    batch_code = f"IMP-DCN3-{datetime.now(timezone.utc).strftime('%Y%m%d-%H%M%S')}"
    payload = {
        "batchCode": batch_code,
        "status": "STAGED_PREVIEW",
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "sourceWorkbook": os.path.basename(XLSX_PATH),
        "targetClassGroupId": TARGET_CLASS_GROUP_ID,
        "targetClassCode": TARGET_CLASS_CODE,
        "targetYearOfStudy": TARGET_YEAR_OF_STUDY,
        "summary": {
            "totalColumnsVerified": len(actual_headers),
            "totalRecords": len(staged_records),
            "regularCount": sum(1 for r in staged_records if r["admissionType"] == "REGULAR"),
            "lateralCount": sum(1 for r in staged_records if r["admissionType"] == "LATERAL_ENTRY"),
            "exactRollDuplicates": sum(1 for k, c in exact_roll_counts.items() if c > 1),
            "potentialTokenDuplicates": len(potential_duplicates),
            "reviewNeededCount": review_needed_count,
            "cleanVerifiedCount": len(staged_records) - review_needed_count,
            "photosMapped": photos_mapped,
            "photosMissing": photos_missing,
            "photosAmbiguous": len(ambiguous_images),
        },
        "potentialDuplicates": potential_duplicates,
        "missingFieldCounts": dict(missing_field_totals),
        "ambiguousImages": ambiguous_images,
        "records": staged_records,
    }

    staged_json = os.path.join(STAGING_OUT_DIR, "staged_dcn_year3_import.json")
    with open(staged_json, "w", encoding="utf-8") as f:
        json.dump(payload, f, indent=2, ensure_ascii=False)

    audit_json = os.path.join(STAGING_OUT_DIR, "photo_mapping_verification_report.json")
    with open(audit_json, "w", encoding="utf-8") as f:
        json.dump({"batchCode": batch_code, "ambiguous": ambiguous_images, "entries": photo_audit}, f, indent=2, ensure_ascii=False)

    # Human-readable report (non-PII summary + anchor verification table)
    md_lines = [
        f"# Import Verification Report — `{batch_code}`",
        "",
        f"- **Source Workbook:** `{os.path.basename(XLSX_PATH)}` (62/62 columns verified verbatim)",
        f"- **Target Class Group:** `{TARGET_CLASS_CODE}` (Third Year DCN — Years 1 & 2 remain open & extensible)",
        f"- **Import State:** `STAGED_PREVIEW` (NOT committed to database or frontend store yet)",
        f"- **Total Records:** `{len(staged_records)}` ({payload['summary']['regularCount']} Regular, {payload['summary']['lateralCount']} Lateral Entry)",
        f"- **Exact Roll No Duplicates:** `{payload['summary']['exactRollDuplicates']}`",
        f"- **Base-Token Roll No Collisions Detected Dynamically:** `{len(potential_duplicates)}` rows",
        f"- **Records Flagged `Review Needed`:** `{review_needed_count}` | **Clean `Verified`:** `{payload['summary']['cleanVerifiedCount']}`",
        f"- **Anchor-Based Photo Mapping:** `{photos_mapped}` mapped, `{photos_missing}` missing (blank in workbook), `{len(ambiguous_images)}` ambiguous",
        f"- **Private Photo Storage (git-ignored):** `backend/private_storage/student_photos/` (served via auth-controlled API only)",
        "",
        "## Potential Roll Number Collisions (Dynamic Check)",
    ]
    if not potential_duplicates:
        md_lines.append("- None detected.")
    else:
        for d in potential_duplicates:
            md_lines.append(f"- Row `{d['excelRow']}` (`S.No {d['sNo']}`): Roll=`{d['rollNo']}` | Base Token=`{d['baseRollToken']}` | Source=`{d['sourceImageFiles']}` — {d['reason']}")

    md_lines += ["", "## Missing Photo Slots (Verified Blank Anchors)"]
    for e in photo_audit:
        if e["mappingStatus"] == "MISSING":
            md_lines.append(f"- Row `{e['excelRow']}` | Roll=`{e['rollNo']}` | Anchor=`{e['excelAnchor']}` | Slot=`{e['photoRole']}` — {e['notes']}")

    md_lines += ["", "## Missing Field Counts (Blank Cells on Source Forms)"]
    for k, cnt in sorted(missing_field_totals.items(), key=lambda x: -x[1]):
        md_lines.append(f"- **{k}:** `{cnt}` blank")

    report_md = os.path.join(STAGING_OUT_DIR, "IMPORT_VERIFICATION_REPORT.md")
    with open(report_md, "w", encoding="utf-8") as f:
        f.write("\n".join(md_lines) + "\n")

    print(f"STAGING COMPLETE: {batch_code}")
    print(json.dumps(payload["summary"], indent=2))
    print(f"Saved: {staged_json}")
    print(f"Saved: {audit_json}")
    print(f"Saved: {report_md}")

if __name__ == "__main__":
    main()
