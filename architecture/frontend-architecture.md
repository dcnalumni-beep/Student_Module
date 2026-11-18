# EduSphere: AI-Powered Student Management System
## Document 7: Frontend Architecture & User Interface Design

---

### 1. Frontend Architectural Philosophy

The EduSphere user interface is engineered as an **Enterprise Single-Page Application (SPA)** built with **React 18+**, **Vite**, and **Tailwind CSS**. It is tailored specifically for the rigorous day-to-day demands of institutional administrators, department heads, teachers, and students.

#### Core Design Principles
1. **High Information Density with Visual Clarity:** Educational ERPs require viewing extensive student rosters, mark sheets, and schedules. The UI balances compact data density with comfortable whitespace, readable typography (Inter / System font stack), and distinct visual hierarchy.
2. **Deterministic Role-Based View Composition:** The UI dynamically adapts its layout, navigation links, and available action buttons strictly based on the authenticated user's assigned role and permissions. A student never sees administrative controls; a teacher never sees financial fee configuration panels.
3. **Instantaneous Client-Side Navigation:** Tab switching, search filtering, and pagination execute with sub-50ms client-side latency, avoiding full page reloads.
4. **Resilience & Graceful Offline Indicators:** If campus network connectivity is interrupted, the UI presents non-intrusive warning banners and caches unsubmitted tabular changes in local session storage.

---

### 2. Master Layout Architecture

The overall layout is partitioned into a resilient **Shell Architecture**:

```
+-----------------------------------------------------------------------------------+
|  HEADER: [Logo: EduSphere] [Dept/Term Pill]    [Global Search ⌘K]  [🔔(3)] [👤 Profile] |
+-----------------------+-----------------------------------------------------------+
| SIDEBAR               | BREADCRUMBS: Dashboard > Attendance > Record Period Batch  |
| - Collapsible         +-----------------------------------------------------------+
| - Role Menu Items     | PAGE CONTENT CANVAS                                       |
| - Notification Badges |                                                           |
| - Active Section      | [ KPI Cards / Summary Metrics ]                           |
| - Role Switcher       |                                                           |
|   (if Admin)          | [ Search & Filter Bar: Course | Batch | Section ]         |
|                       |                                                           |
|                       | [ High-Density Interactive Data Grid / Table ]            |
|                       |                                                           |
|                       | [ Pagination Bar: Showing 1-25 of 120 | < 1 2 3 > ]       |
+-----------------------+-----------------------------------------------------------+
| COLLAPSED FOOTER: System Version 1.0.0-LTS | MySQL: Connected | Institution: Demo College|
+-----------------------------------------------------------------------------------+
```

#### 2.1 Component Shell Specifications
- **Header:** Height `64px`, sticky at top (`z-index: 40`). Contains institutional emblem, active academic year pill (e.g. `2026-2027 • ODD`), global command palette launcher (`Ctrl + K` / `Cmd + K`), real-time notification popover with badge counter, and user profile avatar dropdown.
- **Sidebar:** Width `260px` (expanded) collapsible to `72px` (icon-only mode). Stores collapsible navigation groups (e.g., "Academic", "Students", "Examinations", "Finance"). Automatically slides out as a touch-friendly drawer on mobile viewports (< 768px).
- **Page Canvas:** Responsive fluid container (`max-w-7xl` or full-width table toggle) with breadcrumb hierarchy, action header (e.g., `+ New Student`, `Export Excel`), and smooth page transitions.
- **AI Floating Dock / Drawer:** A collapsible right-side drawer accessible to students and faculty for instant access to the AI Academic Assistant without leaving the active working page.

---

### 3. Role-Specific Dashboard Specifications

| Role | Primary Dashboard Widgets & Views | Key Actions & Metrics |
| :--- | :--- | :--- |
| **Super Admin** | System health, active database connections, user registration trends, recent security audit logs, bulk import utilities. | Create user accounts, trigger database backups, manage roles & system permissions, review error logs. |
| **Principal** | Institution-wide enrollment metrics, inter-departmental attendance comparisons, overall pass percentage graphs, fee collection totals. | Cross-department analytics, institution-wide announcements, review faculty workloads, export accreditation reports. |
| **Head of Department (HOD)** | Department student count, faculty allocation status, daily department attendance percentage, subjects without assigned teachers. | Assign subjects to faculty, approve student leave, review timetable conflicts, monitor at-risk department students. |
| **Faculty Member** | Today's teaching schedule (periods & rooms), pending assignment evaluation queue, upcoming internal examinations, class attendance tracker. | 1-Click "Take Attendance", enter marks spreadsheet, post assignments, issue student academic notices. |
| **Student** | Cumulative attendance % gauge (with <75% red warning), current semester GPA card, upcoming exam timetable, pending assignments due, AI study helper. | Submit assignment documents, chat with AI Academic Assistant, review fee balance, view class timetable. |
| **Parent** | Ward's daily attendance record, latest examination report card, outstanding fee dues with pay button, direct teacher announcements. | Download term report cards, view attendance shortage alerts, review fee receipts. |

---

### 4. Core UI Pattern Specifications

#### 4.1 Enterprise Data Table Component (`DataTable.jsx`)
Administrative efficiency depends on robust data grids:
- **Server-Side Pagination:** Configurable page size (10, 25, 50, 100 rows).
- **Multi-Column Sorting:** Ascending/descending toggles with visual indicators.
- **Global & Column-Specific Filtering:** Instant debounced search on names, registration numbers, and status pills.
- **Batch Selection & Bulk Actions:** Checkbox selection allowing batch operations (e.g., "Send SMS to selected students", "Mark Selected as Excused").
- **Export Pipeline:** Instant client-side export to Excel (`.xlsx`) or CSV powered by `ExcelJS`.

#### 4.2 Modal Form Wizards & Inline Validation
- Built with **React Hook Form** paired with **Zod Schemas**.
- Client-side validation mirrors backend Zod schemas exactly, providing instant feedback before network submission.
- Multi-step wizards for complex workflows (e.g., Student Registration: Step 1 - Personal, Step 2 - Academic, Step 3 - Guardian, Step 4 - Documents).

#### 4.3 Interactive Analytics & Charting
- Integrated with **Recharts** or **Chart.js**:
  - *Attendance Trend Line:* 30-day moving average of daily presence.
  - *Grade Distribution Histogram:* Normal curve distribution of internal marks across sections.
  - *Fee Recovery Donut Chart:* Total Collected vs Pending vs Concessions.

---

### 5. Frontend Project Folder Structure

```
frontend/
├── public/
│   ├── favicon.ico
│   └── institutional-logo.svg
│
├── src/
│   ├── main.jsx                       # Vite React entry point
│   ├── App.jsx                        # Route configuration & global providers
│   ├── index.css                      # Tailwind base, components, utilities
│   │
│   ├── assets/                        # Static imagery & icons
│   │
│   ├── components/                    # Reusable, domain-agnostic UI building blocks
│   │   ├── common/                    # Primitive atoms
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Select.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Dropdown.jsx
│   │   │   └── Spinner.jsx
│   │   │
│   │   ├── data-display/              # High-density data components
│   │   │   ├── DataTable.jsx          # Reusable paginated sorting table
│   │   │   ├── Pagination.jsx
│   │   │   ├── StatCard.jsx           # KPI metric card with trends
│   │   │   └── EmptyState.jsx
│   │   │
│   │   ├── feedback/                  # Notifications and alerts
│   │   │   ├── Toast.jsx
│   │   │   ├── AlertBanner.jsx
│   │   │   └── ConfirmDialog.jsx
│   │   │
│   │   ├── layout/                    # Master application shell
│   │   │   ├── AppLayout.jsx          # Shell wrapping header, sidebar, canvas
│   │   │   ├── Header.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Breadcrumb.jsx
│   │   │   └── NotificationDrawer.jsx
│   │   │
│   │   └── ai/                        # AI Assistant UI Components
│   │       ├── AIChatWidget.jsx       # Floating conversation bubble
│   │       ├── AIChatDrawer.jsx       # Expandable full-chat drawer
│   │       ├── MessageBubble.jsx      # Markdown-rendered AI message
│   │       └── StudyPlanVisualizer.jsx # Interactive weekly study calendar
│   │
│   ├── features/                      # Domain-specific modules (Feature-Sliced)
│   │   ├── auth/                      # Login, password reset
│   │   ├── dashboard/                 # Role-specific dashboard layouts
│   │   ├── students/                  # Profiles, roster, registration wizard
│   │   ├── faculty/                   # Faculty registry, workload matrix
│   │   ├── attendance/                # Roll-call sheet, period logger, shortage list
│   │   ├── examinations/              # Schedules, hall ticket generator
│   │   ├── marks/                     # Gradebook, mark entry grid, report cards
│   │   ├── timetables/                # Weekly visual grid scheduler
│   │   ├── assignments/               # Assignment list, submission dropzone
│   │   ├── fees/                      # Fee ledger, invoice generator, receipt modal
│   │   ├── library/                   # Catalog search, issue/return scanner
│   │   ├── notifications/             # Notice composer, announcement feed
│   │   └── reports/                   # Departmental analytics & export center
│   │
│   ├── hooks/                         # Reusable custom React hooks
│   │   ├── useAuth.js                 # Current user session & permission helpers
│   │   ├── useDebounce.js             # Input search throttling
│   │   ├── usePagination.js           # Server-side pagination state controller
│   │   └── useAIChat.js               # Streaming AI chat hook
│   │
│   ├── services/                      # Axios HTTP API client abstraction
│   │   ├── api.js                     # Base Axios instance with interceptors
│   │   ├── auth.api.js
│   │   ├── student.api.js
│   │   ├── attendance.api.js
│   │   ├── marks.api.js
│   │   └── ai.api.js
│   │
│   ├── store/                         # Zustand global state stores
│   │   ├── authStore.js               # User session, role, permissions
│   │   ├── uiStore.js                 # Sidebar collapse, active theme, toasts
│   │   └── notificationStore.js       # Unread notification badge counts
│   │
│   └── utils/                         # Frontend utility functions
│       ├── formatters.js              # Currency, date, percentage formatting
│       ├── role-guards.js             # Route protection helpers
│       └── excel-export.js            # Client-side Excel builder
│
├── index.html
├── vite.config.js
├── tailwind.config.js
└── package.json
```

---

### 6. State Management & Server Synchronization

1. **Global Ephemeral State (Zustand):**
   - User authentication state (`user`, `isAuthenticated`, `role`, `permissions`).
   - UI layout state (`isSidebarCollapsed`, `activeNotificationCount`, `theme`).
2. **Server Cache State (Custom Fetch / TanStack Query pattern):**
   - Roster lists, marks sheets, and timetables are fetched with cache-invalidation tags.
   - When a teacher records attendance, the corresponding section roster cache is invalidated and refetched in the background.
3. **HTTP Interceptor Configuration (`api.js`):**
   - Sets `withCredentials = true` so the browser automatically handles the `edusphere_sid` session cookie.
   - Catches `401 Unauthorized` responses and cleanly transitions the UI to the login screen, preserving the intended destination URL.
   - Catches `403 Forbidden` responses and displays a standardized "Access Restricted: Contact Department Administrator" notification.

