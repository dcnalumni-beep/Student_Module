# STUDENT MODULE — FRONTEND ARCHITECTURE SPECIFICATION

**System Name:** Student Module — AI-Powered Student Management System  
**Document Version:** 1.0.0 (Phase 1 Approved Master Architecture)  
**Core Technologies:** React (v18+), Vite (v5+), TypeScript / Modern ES, Tailwind CSS (v3.4+), React Router (v6+), Lucide Icons, Recharts (v2+)  

---

## 1. DESIGN PHILOSOPHY & UI/UX DESIGN SYSTEM

### 1.1 Aesthetic & Visual Philosophy
The frontend user interface is designed with an **Enterprise Premium Grade** aesthetic that combines academic professionalism with contemporary software ergonomics.
- **Micro-Interactions:** Subtle hover states, smooth CSS transitions (150ms–200ms ease-out), skeleton loaders for asynchronous queries, and tactile feedback on form submissions.
- **Information Density:** High visual clarity with balanced whitespace. Complex data sets (attendance registers, mark sheets, fee ledgers) are presented in responsive tabular grids with row highlighting, sticky headers, and quick-filter toolbars.
- **Responsive Layout:** 100% responsive grid adapting seamlessly from mobile viewports (375px) through tablets (768px–1024px) to high-resolution desktop displays (1920px+).

---

### 1.2 Color Palette & Design Tokens
The design system employs semantic CSS variables supporting instantaneous **Light Mode** and **Dark Mode** switching:

| Token Name | Light Mode Hex | Dark Mode Hex | Usage |
| :--- | :--- | :--- | :--- |
| `--color-bg-primary` | `#F8FAFC` (Slate 50) | `#0B0F19` (Deep Slate) | App viewport background |
| `--color-bg-surface` | `#FFFFFF` (White) | `#111827` (Gray 900) | Cards, panels, dropdowns, modals |
| `--color-bg-muted` | `#F1F5F9` (Slate 100) | `#1E293B` (Slate 800) | Table headers, chip backgrounds |
| `--color-border` | `#E2E8F0` (Slate 200) | `#334155` (Slate 700) | Card borders, dividers, inputs |
| `--color-primary-500`| `#3B82F6` (Blue 500) | `#60A5FA` (Blue 400) | Primary buttons, active tabs |
| `--color-primary-600`| `#2563EB` (Royal Blue) | `#3B82F6` (Blue 500) | Button hover, active nav indicators |
| `--color-secondary` | `#0D9488` (Teal 600) | `#14B8A6` (Teal 500) | Secondary accents, AI highlights |
| `--color-text-main` | `#0F172A` (Slate 900) | `#F8FAFC` (Slate 50) | Primary typography |
| `--color-text-muted`| `#64748B` (Slate 500) | `#94A3B8` (Slate 400) | Subtitles, labels, placeholders |
| `--color-success` | `#10B981` (Emerald 500)| `#34D399` (Emerald 400)| Fee cleared, attendance present |
| `--color-warning` | `#F59E0B` (Amber 500) | `#FBBF24` (Amber 400) | Attendance warning, pending dues |
| `--color-danger` | `#EF4444` (Red 500) | `#F87171` (Red 400) | Absent, payment reversed, detention |

---

### 1.3 Typography
- **Primary Font Family:** `Inter`, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif.
- **Monospace Font Family:** `JetBrains Mono`, "Fira Code", monospace (for USNs, payment reference numbers, timestamps, and JSON payloads).
- **Scale:** Modular scale from `text-xs` (12px) to `text-3xl` (30px).

---

## 2. COMPONENT ARCHITECTURE & COMPONENT TAXONOMY

The component hierarchy follows an Atomic / Feature-driven pattern:

```mermaid
graph TD
    Root[App Root] --> Providers[Theme, Auth, Alert Providers]
    Providers --> Router[React Router v6]
    Router --> Layout[AppLayout / AuthLayout]
    Layout --> Nav[Sidebar & Topbar Header]
    Layout --> Main[Page Viewport]
    Main --> Features[Feature Modules e.g. Attendance, Fees, Exams]
    Features --> UI[Atomic UI Kit: Button, Input, Modal, Table, Badge]
```

### 2.1 Atomic UI Library (`components/ui/`)
Self-contained, headless/Tailwind-styled primitives with full accessibility (ARIA compliant):
- `Button.jsx`: Variants (`primary`, `secondary`, `outline`, `danger`, `ghost`), loading spinner state, icon slots.
- `Input.jsx` / `Select.jsx`: Controlled inputs with inline error messages, helper text, and icon adornments.
- `DataTable.jsx`: Server/client paginated table with sorting, column hiding, row selection, and export actions.
- `Modal.jsx`: Accessible modal dialog with focus trap, backdrop blur, and escape key listener.
- `Card.jsx`: Reusable container with header, body, footer, and subtle hover elevation.
- `Badge.jsx`: Semantic status badges (`ACTIVE`, `PENDING`, `OVERDUE`, `ABSENT`).
- `Tabs.jsx`: Tabbed navigation container for multi-view modules (e.g. Student Profile tabs).
- `Toast.jsx`: Non-blocking global toast notification system (Success, Error, Info, Warning).
- `Skeleton.jsx`: Animated skeleton placeholder for cards, tables, and metric widgets.
- `Tooltip.jsx`: Informative hover tooltips for compact dashboard controls.

---

### 2.2 Layout Components (`components/layout/`)
- `AppLayout.jsx`: Master authenticated layout comprising collapsible sidebar, header with user profile menu, breadcrumbs, and scrollable container.
- `AuthLayout.jsx`: Centered, distraction-free layout for login, password reset, and registration.
- `Sidebar.jsx`: Dynamic, role-aware navigation drawer containing grouped menu items and notification badge counters.
- `Header.jsx`: Sticky top bar with search trigger, notification dropdown, theme toggle, and user avatar.
- `Breadcrumbs.jsx`: Automatically parses React Router URL path into clickable breadcrumb trail.
- `PageHeader.jsx`: Standardized view header containing title, subtitle, and primary call-to-action buttons.

---

## 3. ROUTING & ACCESS CONTROL (ROLE-BASED NAVIGATION)

### 3.1 Route Configuration (`routes/index.jsx`)
React Router v6 declarative routing using nested route definitions:

```jsx
<Routes>
  {/* Public / Auth Routes */}
  <Route element={<AuthLayout />}>
    <Route path="/login" element={<LoginPage />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/reset-password" element={<ResetPasswordPage />} />
  </Route>

  {/* Authenticated Application Routes */}
  <Route element={<ProtectedRoute />}>
    <Route element={<AppLayout />}>
      <Route path="/" element={<DashboardDispatcher />} />
      <Route path="/profile" element={<ProfilePage />} />
      
      {/* Role-Guarded Subtrees */}
      <Route element={<RoleGuard allowedRoles={['SUPER_ADMIN', 'PRINCIPAL', 'HOD']} />}>
        <Route path="/departments/*" element={<DepartmentRoutes />} />
        <Route path="/academics/*" element={<AcademicRoutes />} />
      </Route>

      <Route element={<RoleGuard allowedRoles={['SUPER_ADMIN', 'PRINCIPAL', 'HOD', 'FACULTY']} />}>
        <Route path="/attendance/*" element={<AttendanceRoutes />} />
        <Route path="/examinations/*" element={<ExamRoutes />} />
      </Route>

      <Route element={<RoleGuard allowedRoles={['SUPER_ADMIN', 'ACCOUNTANT']} />}>
        <Route path="/fees/*" element={<FeeRoutes />} />
      </Route>

      <Route element={<RoleGuard allowedRoles={['SUPER_ADMIN', 'LIBRARIAN']} />}>
        <Route path="/library/*" element={<LibraryRoutes />} />
      </Route>

      {/* Cross-Cutting AI Assistant (Accessible to All Roles with Scoped Views) */}
      <Route path="/ai-assistant" element={<AIAssistantPage />} />
    </Route>
  </Route>
</Routes>
```

### 3.2 Dynamic Role-Aware Sidebar Navigation
The navigation sidebar dynamically filters links based on the authenticated user's assigned role and active permission list. Menus are organized into intuitive sections:
1. **Core:** Dashboard, Personal Profile.
2. **Academic Operations:** Departments, Courses, Semesters, Sections, Subjects, Timetable.
3. **People:** Students, Faculty, Staff Directory.
4. **Instruction & Evaluation:** Attendance Register, Examinations, Marks Entry, Assignments.
5. **Administration:** Fee Management, Library Circulation, Document Vault.
6. **Intelligence & Insights:** AI Assistant, Reports & Analytics.
7. **System:** User Accounts, Roles & Permissions, Audit Trail, System Settings.

---

## 4. STATE MANAGEMENT ARCHITECTURE

The frontend utilizes a lightweight, performant dual-state architecture:

### 4.1 Global Context State
- `AuthContext`: Holds current user state (`id`, `username`, `email`, `role`, `permissions`), tokens, login/logout functions, and token refresh scheduling.
- `ThemeContext`: Manages active theme (`light` vs `dark`) persisted in `localStorage` and synchronized with system OS preferences.
- `NotificationContext`: Manages real-time alert toasts and unread count badges.

### 4.2 Server State & Cache Management
- API requests are wrapped in custom data hooks (e.g., `useStudents`, `useAttendance`, `useFeeLedger`) leveraging Axios with automatic caching, request de-duplication, and manual invalidation hooks:
  - Cache entries keyed by endpoint + query params: `['students', { department_id: 2, page: 1 }]`.
  - Stale-while-revalidate pattern for instant UI updates.
  - Automatic cache mutation and refetch on update/delete actions.

### 4.3 Form State Management
- **React Hook Form:** For zero-re-render high-performance form state.
- **Zod Resolvers:** Form validation schemas directly mirror the backend Zod validation contracts, guaranteeing 100% schema parity.

---

## 5. DATA VISUALIZATION ARCHITECTURE (RECHARTS)

The analytics engine uses **Recharts** with customized Tailwind-styled SVG wrappers:

1. **Attendance Circular Gauge (`AttendanceGauge.jsx`):**
   - Renders radial progress with conditional coloring ($\ge 75\%$ Emerald, $65\%-74\%$ Amber, $<65\%$ Red).
2. **Semester CGPA Progression (`CGPATrendChart.jsx`):**
   - Smooth line chart plotting SGPA vs CGPA across semesters with milestone tooltips.
3. **Department Pass Rate Analytics (`DeptPerformanceBarChart.jsx`):**
   - Grouped vertical bar chart comparing internal vs semester-end pass percentages across branches.
4. **Fee Collection Breakdown (`FeeDonutChart.jsx`):**
   - Donut chart depicting Total Invoiced vs Collected vs Outstanding vs Refunded amounts.
5. **Daily Attendance Heatmap / Timeline (`DailyAttendanceLine.jsx`):**
   - Area chart visualizing day-by-day attendance trends across the semester.

---

## 6. DECOUPLED API SERVICE LAYER & OFFLINE MOCK FALLBACK

### 6.1 Axios Client Configuration (`services/apiClient.js`)
- Standardized base URL with timeout (15000ms).
- Request Interceptor: Automatically injects `Authorization: Bearer <token>` and `X-Request-ID: <uuid>`.
- Response Interceptor:
  - Intercepts `401 Unauthorized`: Attempts transparent token refresh via `/api/v1/auth/refresh-token`. If refresh fails, purges session and redirects to `/login`.
  - Extracts `response.data` to provide clean un-enveloped payloads to components.
  - Normalizes RFC 7807 error responses for consumption by UI alert components.

### 6.2 Offline / Mock API Service Layer (`services/mock/`)
To support frontend development and testing independent of backend server availability, a toggleable Mock API service is embedded:
- Activated via environment flag: `VITE_USE_MOCK_API=true`.
- Implements an Axios mock adapter intercepting HTTP requests and serving pre-configured mock fixtures with realistic artificial latency (150ms–400ms).
- Covers all 23 modules with sample seed records (students, faculty, attendance sessions, fee ledgers, exam grades, and mock AI responses).

---

## 7. COMPLETE FRONTEND DIRECTORY STRUCTURE

```text
frontend/
├── index.html
├── package.json
├── tailwind.config.js
├── vite.config.js
├── public/
│   ├── favicon.ico
│   └── assets/logos/
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── assets/
    ├── components/
    │   ├── common/
    │   ├── layout/
    │   │   ├── AppLayout.jsx
    │   │   ├── AuthLayout.jsx
    │   │   ├── Breadcrumbs.jsx
    │   │   ├── Header.jsx
    │   │   ├── PageHeader.jsx
    │   │   └── Sidebar.jsx
    │   └── ui/
    │       ├── Badge.jsx
    │       ├── Button.jsx
    │       ├── Card.jsx
    │       ├── DataTable.jsx
    │       ├── Dropdown.jsx
    │       ├── Input.jsx
    │       ├── Modal.jsx
    │       ├── Pagination.jsx
    │       ├── Select.jsx
    │       ├── Skeleton.jsx
    │       ├── Tabs.jsx
    │       ├── Toast.jsx
    │       └── Tooltip.jsx
    ├── context/
    │   ├── AuthContext.jsx
    │   ├── NotificationContext.jsx
    │   └── ThemeContext.jsx
    ├── features/
    │   ├── academics/
    │   ├── ai/
    │   ├── assignments/
    │   ├── attendance/
    │   ├── auth/
    │   ├── dashboard/
    │   ├── departments/
    │   ├── examinations/
    │   ├── faculty/
    │   ├── fees/
    │   ├── library/
    │   ├── notifications/
    │   ├── reports/
    │   ├── students/
    │   ├── system/
    │   └── timetable/
    ├── hooks/
    │   ├── useApi.js
    │   ├── useAuth.js
    │   ├── useDebounce.js
    │   ├── useNotification.js
    │   └── useTheme.js
    ├── routes/
    │   ├── ProtectedRoute.jsx
    │   ├── RoleGuard.jsx
    │   └── index.jsx
    ├── services/
    │   ├── apiClient.js
    │   ├── endpoints.js
    │   └── mock/
    │       ├── mockAdapter.js
    │       └── mockData.js
    └── utils/
        ├── constants.js
        ├── formatters.js
        └── validators.js
```

