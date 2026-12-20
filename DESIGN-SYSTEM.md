# Phase 2: Enterprise Design System Specification (`DESIGN-SYSTEM.md`)

**Project:** Student Module — AI-Powered Student Management System (PSG Polytechnic College ERP)  
**Directory:** `D:\STUDENT_MODULE`  
**Inspiration:** Linear, Microsoft Dynamics 365, and established university ERP platforms — prioritizing clarity, restraint, scannability, and institutional authority.

---

## 1. Design Principles

1. **White & Light-Grey Canvas First:** The default operating mode is a crisp, high-legibility light interface (`#F8FAFC` app canvas, `#FFFFFF` elevated surfaces, `#E2E8F0` hairline borders). Dark mode remains supported via `.dark`, without hardcoded dark banners inside light views.
2. **Deep Navy Authority, Restrained Accents:** Primary institutional anchor is **Deep Navy (`#0F172A` / `#1E3A8A`)** paired with restrained **Enterprise Blue (`#2563EB`)** for primary actions/links and **Muted Teal (`#0D9488`)** for academic intelligence / secondary highlights.
3. **Zero Visual Noise:** No glassmorphism (`backdrop-blur`), no ambient glow orbs, no `rounded-3xl` bubbles, no continuous `animate-pulse`/`ping`/`float` motion, and no multi-hue card rainbows.
4. **8–12px Geometric Discipline:** Standardized border radii (`8px` for inputs/buttons/table cells, `10px`–`12px` for cards/panels/modals), `1px` crisp borders, and restrained elevation (`shadow-xs` / `shadow-sm`).
5. **Information Hierarchy Over Decoration:** Data tables use tabular monospace numerals (`font-mono tabular-nums`), generous cell padding, clear column alignment, and direct access to primary records without scrolling past redundant KPI strips.

---

## 2. Color Palette

### 2.1 Surface & Neutral Tokens
| Token | Light Mode Hex | Dark Mode Hex | Usage |
| :--- | :--- | :--- | :--- |
| `--bg-canvas` | `#F8FAFC` (`slate-50`) | `#0B0F19` (`navy-900`) | Main workspace background |
| `--bg-surface` | `#FFFFFF` | `#111827` (`slate-900`) | Cards, tables, sidebar, modals, topbar |
| `--bg-subtle` | `#F1F5F9` (`slate-100`) | `#1E293B` (`slate-800`) | Table headers, hover rows, input muted tracks |
| `--border-default` | `#E2E8F0` (`slate-200`) | `#1E293B` (`slate-800`) | Card/panel dividers and table rules |
| `--border-strong` | `#CBD5E1` (`slate-300`) | `#334155` (`slate-700`) | Form control borders & interactive inputs |
| `--text-primary` | `#0F172A` (`slate-900`) | `#F8FAFC` (`slate-50`) | Headings, primary values, strong labels |
| `--text-secondary` | `#475569` (`slate-600`) | `#94A3B8` (`slate-400`) | Subtitles, metadata, table body copy |
| `--text-muted` | `#64748B` (`slate-500`) | `#64748B` (`slate-500`) | Helper text, section captions, timestamps |

### 2.2 Brand & Institutional Anchor Colors
| Role | Token | Hex | Usage |
| :--- | :--- | :--- | :--- |
| **Primary Institutional** | `navy-900` / `brand-900` | `#0F172A` / `#1E3A8A` | Active sidebar group emphasis, institutional headers, primary headings |
| **Primary Interactive** | `brand-600` (hover `brand-700`) | `#2563EB` (`#1D4ED8`) | Primary buttons, active navigation state, focus rings, key links |
| **Secondary Accent** | `teal-600` | `#0D9488` | AI Assistant / analytical callouts, verified academic metrics |

### 2.3 Semantic Status Colors (Restrained Tinted Badges)
| Status | Background (10% Tint) | Text (Light / Dark) | Border |
| :--- | :--- | :--- | :--- |
| **Success / Safe / Verified** | `bg-emerald-50` / `dark:bg-emerald-950/40` | `text-emerald-700` / `dark:text-emerald-300` | `border-emerald-200` |
| **Warning / Condonation / Pending** | `bg-amber-50` / `dark:bg-amber-950/40` | `text-amber-700` / `dark:text-amber-300` | `border-amber-200` |
| **Danger / Critical / At-Risk** | `bg-rose-50` / `dark:bg-rose-950/40` | `text-rose-700` / `dark:text-rose-300` | `border-rose-200` |
| **Info / Regular** | `bg-blue-50` / `dark:bg-blue-950/40` | `text-blue-700` / `dark:text-blue-300` | `border-blue-200` |
| **Neutral / Archived** | `bg-slate-100` / `dark:bg-slate-800` | `text-slate-700` / `dark:text-slate-300` | `border-slate-200` |

---

## 3. Typography Scale

**Font Families:**
- **UI & Headings:** `'Inter', system-ui, -apple-system, sans-serif`
- **Tabular Data, Codes & IDs:** `'JetBrains Mono', ui-monospace, monospace` with `tabular-nums`

| Role | Class | Size / Line-Height | Weight | Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Page Title** | `text-xl sm:text-2xl font-semibold tracking-tight` | `24px / 32px` | `600` | Top-level view heading in `PageHeader` |
| **Section Heading** | `text-base font-semibold` | `16px / 24px` | `600` | Card titles, modal titles, tab panel headers |
| **Subheading / Card Label** | `text-xs font-semibold uppercase tracking-wider` | `12px / 16px` | `600` | Sidebar section headers, KPI labels, table headers |
| **Body Primary** | `text-sm leading-6` | `14px / 22px` | `400`–`500` | Table rows, form inputs, descriptions |
| **Body Secondary / Meta** | `text-xs leading-5` | `12px / 18px` | `400`–`500` | Breadcrumbs, helper text, secondary cell lines |
| **KPI Numeric Display** | `text-2xl font-semibold tracking-tight tabular-nums` | `24px / 32px` | `600` | Summary metric values |

---

## 4. Spacing, Layout & Radius System

### 4.1 Spacing Grid (4px Base)
- **Page Outer Padding:** `p-4 sm:p-6 lg:p-8`
- **Max Content Width:** `max-w-[1440px] mx-auto`
- **Vertical Section Stack:** `space-y-6` (24px between major sections)
- **Grid Gaps:** `gap-4` (16px) for compact metric/filter grids; `gap-6` (24px) for content columns
- **Card Internal Padding:** `px-5 py-4` for headers/footers, `p-5` for content bodies
- **Dense Table Cell Padding:** `px-4 py-3`

### 4.2 Border Radius (Strictly 8–12px)
- **Buttons, Inputs, Selects, Nav Links, Small Badges:** `rounded-lg` (`8px`)
- **Cards, Panels, Tables, Modals, Popovers:** `rounded-xl` (`12px`)
- **Status Pills (Dot indicators / small tags):** `rounded-md` (`6px`) or `rounded-full` (only for small inline status tags `px-2 py-0.5 text-[11px]`)

### 4.3 Shadows & Borders
- **Cards & Tables:** `border border-slate-200 dark:border-slate-800 shadow-xs` (`0 1px 2px rgba(15,23,42,0.04)`)
- **Dropdowns & Modals:** `border border-slate-200 dark:border-slate-700 shadow-lg`

---

## 5. Component Specifications

### 5.1 Buttons (`Button.jsx`)
- **Height / Sizing:** `sm` (`h-8 px-3 text-xs`), `md` (`h-9 px-4 text-sm`), `lg` (`h-10 px-5 text-sm`), `xs` (`h-7 px-2.5 text-xs`). Radius: `rounded-lg`.
- **Variants:**
  - `primary` / `brand`: `bg-brand-600 hover:bg-brand-700 text-white`
  - `navy`: `bg-slate-900 hover:bg-slate-800 text-white`
  - `secondary`: `bg-slate-100 hover:bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-slate-100`
  - `outline`: `border border-slate-300 bg-white hover:bg-slate-50 text-slate-700`
  - `ghost`: `hover:bg-slate-100 text-slate-600`
  - `danger`: `bg-rose-600 hover:bg-rose-700 text-white`
  - `emerald`: `bg-emerald-600 hover:bg-emerald-700 text-white`

### 5.2 Cards & Stat Cards (`Card.jsx`, `StatCard.jsx`)
- **Solid Surfaces Only:** Default `glass = false` (`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xs`). No hover lift (`-translate-y-0.5`) or glow shadows.
- **StatCard:** Clean 1-line uppercase label, crisp `text-2xl font-semibold tabular-nums` value, muted `w-9 h-9 rounded-lg` icon badge, and 1 concise delta/subtitle line.

### 5.3 Tables (`DataTable.jsx`)
- Wrapped in `rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden`.
- Header row: `bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500`.
- Body rows: `divide-y divide-slate-100`, subtle hover `hover:bg-slate-50/80`, sortable headers, configurable page size (`10`, `20`, `50`), accessible empty and skeleton loading states.

### 5.4 Forms (`Input.jsx`, `Select.jsx`, `Modal.jsx`)
- `rounded-lg`, height ~38px (`py-2 px-3`), `border-slate-300`, focus `ring-2 ring-brand-500/20 border-brand-600`.
- Clear top labels (`text-xs font-medium text-slate-700`), inline validation messages, and accessible `htmlFor` bindings.
- `Modal.jsx`: `rounded-xl`, `bg-slate-900/40` backdrop (no heavy blur), ESC key & backdrop click dismissal, standardized header/body/footer slots.

### 5.5 Tabs (`Tabs.jsx`)
- **Primary Page/Profile Tabs (`underline` variant):** Crisp horizontal `border-b border-slate-200` tab bar with `2px` bottom active indicator (`border-brand-600 text-brand-600`).
- **Secondary Switchers (`pills` variant):** Segmented container `bg-slate-100 p-1 rounded-lg` with active white pill `bg-white shadow-xs rounded-md`.

---

## 6. Navigation & Application Shell Architecture

### 6.1 Sidebar Taxonomy
Fixed on desktop (`lg:w-64` expanded, `lg:w-16` collapsed), slide-over drawer on mobile/tablet (`< 1024px`) with overlay backdrop:

1. **OVERVIEW**
   - Dashboard (`/`)
2. **ACADEMIC MANAGEMENT**
   - Students (`/students`)
   - Faculty (`/faculty`)
   - Departments (`/departments`)
   - Courses & Subjects (`/subjects`)
   - Academic Calendar (`/academic-calendar`)
   - Timetable (`/timetable`)
3. **ACADEMIC OPERATIONS**
   - Attendance (`/attendance`)
   - Examinations (`/examinations`)
   - Results (`/results`)
   - Assignments (`/assignments`)
4. **ADMINISTRATION**
   - Fees & Payments (`/fees`)
   - Library (`/library`)
   - Notifications (`/notifications`)
5. **INTELLIGENCE**
   - AI Assistant (`/ai-assistant`)
   - Reports & Analytics (`/reports`)
6. **SYSTEM**
   - User Management (`/users`)
   - Settings (`/settings`)
   - Audit Logs (`/audit-logs`)

### 6.2 Top Header & Breadcrumbs
- **Top Bar (`h-14` / `56px`):** White surface with `border-b border-slate-200`. Left: mobile drawer button + working quick-search / module command jump (`⌘K` opens instant navigation/search dropdown). Right: Academic Year pill (`AY 2026–2027 • Odd Sem`), theme switcher, notifications popover, and user account menu (using React Router navigation, no full-page reloads).
- **PageHeader + Breadcrumbs:** Dynamic breadcrumb bar (`Home / Module / Subview`) above concise `PageHeader` (`title`, `subtitle`, contextual metadata, and action buttons).

---

## 7. Responsive Breakpoints

| Breakpoint | Width | Shell & Grid Behavior |
| :--- | :--- | :--- |
| **Mobile (`base`)** | `< 640px` | Slide-over drawer sidebar, 1-column KPIs & filter controls, horizontal table scroll |
| **Small (`sm`)** | `>= 640px` | 2-column KPIs, inline filter bars |
| **Medium (`md`)** | `>= 768px` | 2-column comparison & profile grids |
| **Large (`lg`)** | `>= 1024px` | Persistent collapsible sidebar (`w-64` / `w-16`), 4-column KPI strip, 12-column asymmetric dashboard splits |
| **Extra Large (`xl`)** | `>= 1280px` | Max-width `1440px` container with generous workspace margins |

---

**Phase 2 Specification Complete.**
