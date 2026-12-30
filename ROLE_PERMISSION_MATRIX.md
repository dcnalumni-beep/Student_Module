# ROLE PERMISSION MATRIX — DCN Department Management System

Enforced on **both** frontend route guards / store methods (`frontend/src/services/dcnStore.js`) and backend Express middleware (`backend/src/middleware/dcnAuth.js`).

| Capability | `ADMIN` | `HOD` | `TUTOR` | `FACULTY` | `STUDENT` |
| --- | :---: | :---: | :---: | :---: | :---: |
| View own Dashboard | Own (Admin) | Own (HOD) | Own (Class) | Own (Faculty) | Own (Student) |
| Student Database — View | All DCN *(community redacted by default)* | All DCN | Assigned Class Only | Basic View Only | Own Only |
| Student Database — Add / Edit / Soft-Delete | All DCN | Oversight *(configurable)* | Assigned Class Only | ✗ | ✗ |
| Single-Sheet A4 Profile — View & Print | All DCN *(no confidential ward notes)* | All DCN | Assigned Class Only | ✗ | Own Summary Only |
| Recycle Bin — Restore | ✓ | ✓ | ✗ | ✗ | ✗ |
| Recycle Bin — Permanent Delete | ✓ *(default)* | Configurable | ✗ | ✗ | ✗ |
| Internal Tutor-to-Class Link | Backup *(configurable)* | Primary *(default)* | ✗ | ✗ | ✗ |
| Class Committee Records | View / Add | All DCN | Assigned Class | ✗ | ✗ |
| **Confidential Ward Meetings** | **DENIED (Redacted)** | **All DCN** | **Assigned Class Only** | **DENIED** | **DENIED** |
| Lab Info / HW / SW / Layout | Backup Edit | Oversight | If Lab In-Charge | If Lab In-Charge | View Info |
| Lab Timetable | Via Timetable Mgmt | View | View | View | View |
| Timetable Upload / Generate / Publish | **✓** | View / Validate | View | View | View |
| Faculty Free-Hour Finder | ✓ | ✓ | ✓ | ✓ | ✗ |
| Faculty Management CRUD | **✓** | View | View | View | Public Info |
| Placement & Higher Studies Write | **✓ ONLY** | View | View | View | Own Only |
| Association Activities & Events | **✓** | View | View | View | Published |
| Technical Courses, MOE & Journals | **✓** | View | View | View | Published |
| Industrial Visits (I.V.) Edit | **✓** | Oversight | If Assigned In-Charge | If Assigned In-Charge | Published |
| Project Management | All | Oversight | Assigned Class | Guided Teams | Own Project Only |
| User Accounts / Settings / Audit Logs | **✓** | View Summary | ✗ | ✗ | ✗ |
