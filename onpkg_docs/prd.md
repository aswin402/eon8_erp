# Eon8 ERP — Product Requirements Document (PRD)

| Field            | Value                                              |
| ---------------- | -------------------------------------------------- |
| **Product**      | Eon8 ERP                                           |
| **Company**      | CelestiaLabs                                       |
| **Version**      | 1.0.0                                              |
| **Author**       | CelestiaLabs Engineering                           |
| **Created**      | 2026-07-03                                         |
| **Last Updated** | 2026-07-03                                         |
| **Status**       | Draft                                              |
| **Stack**        | React 19, Vite 8, TypeScript, Bun, Tailwind CSS v4, shadcn/ui, Supabase |

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Product Overview](#2-product-overview)
3. [User Personas](#3-user-personas)
4. [User Stories](#4-user-stories)
5. [Feature Requirements](#5-feature-requirements)
6. [Non-Functional Requirements](#6-non-functional-requirements)
7. [Success Metrics / KPIs](#7-success-metrics--kpis)
8. [Constraints and Assumptions](#8-constraints-and-assumptions)
9. [Release Plan / Phases](#9-release-plan--phases)
10. [Risks and Mitigations](#10-risks-and-mitigations)
11. [Future Scope / Roadmap](#11-future-scope--roadmap)
12. [Appendix](#12-appendix)

---

## 1. Executive Summary

### 1.1 Vision Statement

**Eon8 ERP** is a lightweight, modern Team Management and Employee Management System purpose-built for small-to-medium teams (5–100 employees). It replaces the chaos of spreadsheets, Slack threads, and scattered Google Calendars with a single, elegant web application where team leaders manage their workforce and employees manage their work life — all in real time.

### 1.2 Problem Being Solved

Small-to-medium teams face a consistent set of operational pain points:

| Problem | Current Workaround | Pain |
| --- | --- | --- |
| Leave tracking | Google Forms → manual spreadsheet | Slow, error-prone, no visibility |
| Holiday calendar | Shared Google Calendar or PDF | No integration with leave balances |
| WFH tracking | Slack messages to manager | Lost in chat, no historical record |
| Employee directory | Spreadsheet or nothing | Outdated, no search, no structure |
| Announcements | Email blasts or Slack channels | Missed by employees, no read tracking |
| Working day config | Tribal knowledge | Confusion about 2nd/4th Saturdays, regional holidays |
| Event management | Calendar invites | No centralized view, no categorization |

Eon8 ERP consolidates all of these into one system with role-based access, real-time notifications, and a unified calendar experience.

### 1.3 Target Audience

- **Primary**: Small-to-medium teams (startups, agencies, SMBs) with 5–100 employees
- **Geography**: Initially India-focused (holiday calendar, Saturday rules), extensible to global
- **Users**: Team Leaders (Admin role) and Employees
- **Technical Environment**: Modern browsers on desktop and mobile devices

### 1.4 Key Differentiators

1. **Zero-config deployment** — Supabase handles auth, database, realtime, storage, and edge functions; no separate backend server required
2. **Real-time everything** — Leave approvals, announcements, and calendar updates are pushed instantly via Supabase Realtime
3. **Indian work-culture aware** — Built-in support for 2nd/4th Saturday rules, Indian public holidays, and casual/sick/emergency leave types
4. **Modern DX** — React 19 + Vite 8 + Bun for sub-second HMR; Tailwind CSS v4 + shadcn/ui for consistent, accessible UI

---

## 2. Product Overview

### 2.1 What Is Eon8 ERP?

Eon8 ERP is a **web-based Team Management System** that provides:

- **Employee Management** — A structured directory of team members with roles, departments, and contact details
- **Calendar System** — A unified view of working days, holidays, leaves, WFH days, and events
- **Leave & WFH Management** — Request/approval workflows with balance tracking
- **Announcements** — A broadcast channel from admin to all employees
- **Notifications** — Real-time alerts for all system events

### 2.2 System Architecture (High Level)

```mermaid
graph TB
    subgraph "Client (Browser)"
        A["React 19 + Vite 8 SPA"]
        B["shadcn/ui Components"]
        C["TanStack Router"]
        D["TanStack Query"]
    end

    subgraph "Supabase Platform"
        E["Supabase Auth"]
        F["PostgreSQL + RLS"]
        G["Realtime (WebSocket)"]
        H["Edge Functions (Deno)"]
        I["Storage (S3-compatible)"]
    end

    A --> E
    A --> F
    A --> G
    A --> I
    D --> F
    D --> H
    B --> A
    C --> A
```

### 2.3 Technology Stack

| Layer | Technology | Version | Purpose |
| --- | --- | --- | --- |
| Runtime | Bun | 1.2+ | Package manager, script runner, fast installs |
| Framework | React | 19.x | UI rendering with concurrent features |
| Bundler | Vite | 8.x | Dev server, HMR, production builds |
| Language | TypeScript | 5.x | Type safety across the entire codebase |
| Styling | Tailwind CSS | 4.x | Utility-first CSS with CSS-first config |
| Components | shadcn/ui | latest | Accessible, composable UI primitives |
| Routing | TanStack Router | latest | Type-safe file-based routing |
| Data Fetching | TanStack Query | 5.x | Server state management with caching |
| Auth | Supabase Auth | latest | Email/password auth, session management |
| Database | Supabase PostgreSQL | 15+ | Relational data with Row Level Security |
| Realtime | Supabase Realtime | latest | WebSocket subscriptions for live updates |
| Edge Functions | Supabase Edge Functions | latest | Server-side logic (email triggers, validations) |
| Storage | Supabase Storage | latest | Profile photo uploads |
| Date Handling | date-fns | 4.x | Date manipulation and formatting |
| Forms | React Hook Form + Zod | latest | Form state management + schema validation |
| Icons | Lucide React | latest | Consistent icon set |
| Toasts | Sonner | latest | Toast notifications |

### 2.4 Key Value Propositions

1. **For Team Leaders**: One dashboard to see team status, approve leaves, post announcements, and manage the calendar — no more context switching
2. **For Employees**: A self-service portal to view their calendar, request leaves/WFH, see announcements, and manage their profile — no more chasing managers on Slack
3. **For the Organization**: A single source of truth for employee data, leave balances, holiday calendars, and work schedules — auditable and searchable

---

## 3. User Personas

### 3.1 Team Leader (Admin)

| Attribute | Detail |
| --- | --- |
| **Name** | Arjun Mehta |
| **Role** | Team Lead / Engineering Manager |
| **Age** | 30–45 |
| **Team Size** | 8–25 direct reports |
| **Tech Comfort** | High — uses multiple SaaS tools daily |
| **Goals** | Quick visibility into team status, fast leave approvals, communicate announcements |
| **Frustrations** | Scattered information, manual leave tracking, missed Slack requests |
| **Key Tasks** | Approve/reject leaves, add holidays, configure working days, post announcements, manage employee records |
| **Access Level** | Full system access — all CRUD operations, all data |

**Day in the Life**: Arjun starts his morning by opening the Admin Dashboard. He sees 3 pending leave requests, 2 employees on WFH today, and an upcoming team event on Friday. He approves 2 leave requests, rejects 1 with a remark ("too many leaves this month, let's discuss"), posts an announcement about the office being closed next Monday for a public holiday, and adds a new hire to the employee directory.

### 3.2 Employee

| Attribute | Detail |
| --- | --- |
| **Name** | Priya Sharma |
| **Role** | Frontend Developer |
| **Age** | 22–35 |
| **Tech Comfort** | High |
| **Goals** | Know her leave balance, request time off easily, see upcoming holidays and events |
| **Frustrations** | Not knowing if a Saturday is working, having to ask HR for leave balance, missing announcements |
| **Key Tasks** | View calendar, request leave/WFH, check announcements, update profile |
| **Access Level** | Own data only — can view global calendar, holidays, events, announcements; can only manage own leaves/WFH/profile |

**Day in the Life**: Priya opens the Employee Dashboard and sees today is a working day. She notices a new announcement about the upcoming team outing. She checks the calendar and sees that next Friday is a public holiday (Independence Day). She requests WFH for Thursday so she can get a long weekend. She also notices her casual leave balance is 5 days remaining.

### 3.3 Future Personas (Out of Scope for v1.0)

| Persona | Description | Planned Version |
| --- | --- | --- |
| **HR Manager** | Manages policies, payroll integration, compliance | v2.0 |
| **Department Head** | Multi-team visibility, cross-team calendar | v2.0 |
| **Super Admin** | Multi-tenant administration, system configuration | v3.0 |
| **External Auditor** | Read-only access to reports and logs | v3.0 |

---

## 4. User Stories

User stories are organized by module. Each story follows the format:

> **As a** [role], **I want to** [action], **so that** [benefit].

Priority levels: 🔴 Must Have (P0) · 🟡 Should Have (P1) · 🟢 Nice to Have (P2)

### 4.1 Authentication Module

| ID | Priority | Story |
| --- | --- | --- |
| AUTH-01 | 🔴 | As an **employee**, I want to log in with my email and password, so that I can access my dashboard securely. |
| AUTH-02 | 🔴 | As an **employee**, I want to reset my password via email, so that I can recover my account if I forget my credentials. |
| AUTH-03 | 🔴 | As an **admin**, I want the system to enforce role-based access control, so that employees cannot access admin-only features. |
| AUTH-04 | 🟡 | As an **employee**, I want to stay logged in across browser sessions, so that I don't have to re-authenticate every time I open the app. |
| AUTH-05 | 🟡 | As an **admin**, I want to see when an employee last logged in, so that I can identify inactive accounts. |

### 4.2 Dashboard Module

| ID | Priority | Story |
| --- | --- | --- |
| DASH-01 | 🔴 | As an **employee**, I want to see today's status (working day / holiday / my leave) on the dashboard, so that I know my schedule at a glance. |
| DASH-02 | 🔴 | As an **employee**, I want to see a mini calendar widget on the dashboard, so that I can quickly navigate to any date. |
| DASH-03 | 🔴 | As an **admin**, I want to see stat cards (total employees, pending leaves, today's attendance, upcoming holidays, events count), so that I have a snapshot of team status. |
| DASH-04 | 🟡 | As an **employee**, I want to see my leave balances on the dashboard, so that I know how many leaves I have remaining. |
| DASH-05 | 🟡 | As an **employee**, I want to see upcoming events on the dashboard, so that I can plan my week. |

### 4.3 Employee Management Module

| ID | Priority | Story |
| --- | --- | --- |
| EMP-01 | 🔴 | As an **admin**, I want to add a new employee with all required fields, so that they appear in the system and can log in. |
| EMP-02 | 🔴 | As an **admin**, I want to edit an employee's details (department, designation, manager, status), so that records stay up to date. |
| EMP-03 | 🔴 | As an **admin**, I want to view a searchable, filterable list of all employees, so that I can quickly find any team member. |
| EMP-04 | 🟡 | As an **admin**, I want to disable (deactivate) an employee account without deleting their data, so that I can handle departures gracefully. |
| EMP-05 | 🟡 | As an **admin**, I want to filter employees by department, designation, or status, so that I can view subsets of the team. |

### 4.4 Calendar Module

| ID | Priority | Story |
| --- | --- | --- |
| CAL-01 | 🔴 | As an **employee**, I want to view a monthly calendar with color-coded days, so that I can see working days, holidays, leaves, WFH, and events at a glance. |
| CAL-02 | 🟡 | As an **employee**, I want to switch between monthly, weekly, and daily calendar views, so that I can see the level of detail I need. |
| CAL-03 | 🔴 | As an **employee**, I want to click on a calendar date to see details (holiday name, my leave status, events), so that I understand what's happening that day. |
| CAL-04 | 🟡 | As an **admin**, I want to see all employees' leaves and WFH on the calendar, so that I know team availability on any given day. |

### 4.5 Leave Module

| ID | Priority | Story |
| --- | --- | --- |
| LV-01 | 🔴 | As an **employee**, I want to submit a leave request with date range, leave type, and reason, so that my manager can review it. |
| LV-02 | 🔴 | As an **employee**, I want to see the status of my leave requests (pending/approved/rejected), so that I know where things stand. |
| LV-03 | 🔴 | As an **admin**, I want to view all pending leave requests in one place, so that I can process them efficiently. |
| LV-04 | 🔴 | As an **admin**, I want to approve or reject a leave request with optional remarks, so that the employee gets a clear response. |
| LV-05 | 🟡 | As an **employee**, I want to see my leave balance by type (casual, sick, emergency), so that I can plan my time off. |
| LV-06 | 🟡 | As an **employee**, I want to cancel a pending leave request, so that I can change my plans before approval. |
| LV-07 | 🟢 | As an **admin**, I want to see a leave history report for any employee, so that I can review patterns. |

### 4.6 WFH Module

| ID | Priority | Story |
| --- | --- | --- |
| WFH-01 | 🔴 | As an **employee**, I want to submit a WFH request for a specific date with a reason, so that my manager knows I'll be working remotely. |
| WFH-02 | 🔴 | As an **admin**, I want to approve or reject WFH requests, so that I can manage team presence in the office. |
| WFH-03 | 🟡 | As an **employee**, I want to see my approved WFH days on the calendar (in blue), so that I have a visual record. |

### 4.7 Holiday Management Module

| ID | Priority | Story |
| --- | --- | --- |
| HOL-01 | 🔴 | As an **admin**, I want to add holidays with name, date, description, and type (public/optional/restricted), so that the calendar reflects the official holiday list. |
| HOL-02 | 🔴 | As an **employee**, I want to see all holidays on the calendar (in red), so that I can plan around them. |
| HOL-03 | 🟡 | As an **admin**, I want to edit or delete holidays, so that I can correct mistakes or handle policy changes. |

### 4.8 Events Module

| ID | Priority | Story |
| --- | --- | --- |
| EVT-01 | 🔴 | As an **admin**, I want to create events (meeting, birthday, training, party) with title, description, date, and time, so that the team knows about upcoming activities. |
| EVT-02 | 🟡 | As an **employee**, I want to see events on the calendar (in purple), so that I can plan my participation. |
| EVT-03 | 🟢 | As an **admin**, I want to see who created each event, so that I know the point of contact. |

### 4.9 Announcements Module

| ID | Priority | Story |
| --- | --- | --- |
| ANN-01 | 🔴 | As an **admin**, I want to post announcements that are visible to all employees on their dashboard, so that I can broadcast important information. |
| ANN-02 | 🔴 | As an **employee**, I want to see announcements on my dashboard sorted by most recent, so that I don't miss important updates. |
| ANN-03 | 🟡 | As an **employee**, I want to mark an announcement as read, so that it doesn't clutter my dashboard. |

### 4.10 Profile Module

| ID | Priority | Story |
| --- | --- | --- |
| PRF-01 | 🔴 | As an **employee**, I want to view and edit my personal information (phone, emergency contact), so that my records are current. |
| PRF-02 | 🟡 | As an **employee**, I want to upload a profile photo, so that my colleagues can recognize me in the system. |

### 4.11 Notifications Module

| ID | Priority | Story |
| --- | --- | --- |
| NTF-01 | 🟡 | As an **employee**, I want to receive a real-time notification when my leave request is approved or rejected, so that I'm informed immediately. |
| NTF-02 | 🟡 | As an **admin**, I want to receive a real-time notification when an employee submits a leave or WFH request, so that I can act on it quickly. |
| NTF-03 | 🟡 | As an **employee**, I want to receive a notification when a new announcement is posted, so that I don't miss it. |
| NTF-04 | 🟢 | As an **employee**, I want to receive a notification when a new holiday or event is added, so that I can update my plans. |

### 4.12 Settings Module

| ID | Priority | Story |
| --- | --- | --- |
| SET-01 | 🟡 | As an **admin**, I want to configure the weekly work schedule (e.g., Mon–Fri working, Sat–Sun off), so that the calendar reflects the correct working days. |
| SET-02 | 🟡 | As an **admin**, I want to configure special Saturday rules (e.g., 2nd and 4th Saturday off), so that the calendar correctly marks those days. |
| SET-03 | 🟢 | As an **admin**, I want to configure leave policy (annual leave quotas by type), so that the system can track balances. |

### 4.13 User Stories Summary

| Module | 🔴 P0 | 🟡 P1 | 🟢 P2 | Total |
| --- | --- | --- | --- | --- |
| Auth | 3 | 2 | 0 | 5 |
| Dashboard | 3 | 2 | 0 | 5 |
| Employees | 3 | 2 | 0 | 5 |
| Calendar | 2 | 2 | 0 | 4 |
| Leave | 4 | 2 | 1 | 7 |
| WFH | 2 | 1 | 0 | 3 |
| Holidays | 2 | 1 | 0 | 3 |
| Events | 1 | 1 | 1 | 3 |
| Announcements | 2 | 1 | 0 | 3 |
| Profile | 1 | 1 | 0 | 2 |
| Notifications | 0 | 3 | 1 | 4 |
| Settings | 0 | 2 | 1 | 3 |
| **Total** | **23** | **20** | **4** | **47** |

---

## 5. Feature Requirements

### 5.1 Authentication & Authorization

#### 5.1.1 Login

- Email + password authentication via Supabase Auth
- Form validation: email format, password minimum 8 characters
- Error messages: "Invalid credentials", "Account disabled — contact admin"
- Redirect to role-appropriate dashboard after login
- "Remember me" checkbox (extends session duration)

#### 5.1.2 Forgot Password

- "Forgot password?" link on login page
- Email input → Supabase sends password reset email
- Reset link opens in-app password change form
- Token expiry: 1 hour
- Success → redirect to login with confirmation message

#### 5.1.3 Role-Based Access Control (RBAC)

Two roles in v1.0:

| Role | Identifier | Access |
| --- | --- | --- |
| **Admin** | `admin` | Full CRUD on all modules, approve/reject requests, system settings |
| **Employee** | `employee` | Read global data (calendar, holidays, events, announcements), manage own profile/leaves/WFH |

RBAC is enforced at **three layers**:

1. **UI Layer** — Conditional rendering of admin-only routes and buttons
2. **Route Layer** — Protected route guards redirect unauthorized users
3. **Database Layer** — Supabase Row Level Security (RLS) policies on every table

```sql
-- Example RLS policy: employees can only read their own leave records
CREATE POLICY "employees_read_own_leaves"
ON leaves
FOR SELECT
USING (auth.uid() = employee_id);

-- Admins can read all leave records
CREATE POLICY "admins_read_all_leaves"
ON leaves
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM employees
    WHERE employees.id = auth.uid()
    AND employees.role = 'admin'
  )
);
```

#### 5.1.4 Session Management

- Supabase handles JWT-based sessions
- Access token refresh via Supabase client SDK (automatic)
- Session persisted in `localStorage` (configurable)
- Logout clears session and redirects to login
- Inactive session timeout: configurable (default 7 days)

#### 5.1.5 Auth Flow

```mermaid
sequenceDiagram
    participant U as User
    participant App as React App
    participant Auth as Supabase Auth
    participant DB as PostgreSQL

    U->>App: Enter email + password
    App->>Auth: signInWithPassword()
    Auth-->>App: JWT + User object
    App->>DB: Fetch employee profile (role, status)
    DB-->>App: Employee record
    alt Employee is active
        App->>App: Store session, redirect to dashboard
    else Employee is disabled
        App->>U: "Account disabled" error
    end
```

---

### 5.2 Dashboard

#### 5.2.1 Employee Dashboard

The employee dashboard is the landing page after login. It provides a snapshot of the employee's work life.

**Layout (top to bottom):**

| Section | Content |
| --- | --- |
| **Greeting Banner** | "Good morning, Priya! 👋" with today's date and status (Working Day / Holiday / On Leave / WFH) |
| **Quick Stats Cards** | Leave balance (Casual: 5, Sick: 3, Emergency: 1), Pending requests count |
| **Mini Calendar Widget** | Current month with color-coded days; clickable to navigate to full Calendar page |
| **Upcoming Events** | Next 5 events with date, title, type badge |
| **Recent Announcements** | Latest 3 announcements with title, date, and "New" badge for unread |
| **My Recent Requests** | Latest 5 leave/WFH requests with status badges (Pending 🟡, Approved 🟢, Rejected 🔴) |

#### 5.2.2 Admin Dashboard

The admin dashboard provides team-level visibility and actionable items.

**Layout (top to bottom):**

| Section | Content |
| --- | --- |
| **Stat Cards Row** | Total Employees · Pending Leave Requests · Today's WFH · Today's On-Leave · Upcoming Holidays · Upcoming Events |
| **Pending Actions** | Table of pending leave/WFH requests with quick approve/reject buttons |
| **Team Calendar Preview** | Current week view showing team availability (who's in, who's out, who's WFH) |
| **Recent Activity Feed** | Timeline of recent system events (new employee added, leave approved, announcement posted) |

**Stat Cards Detail:**

| Card | Value Source | Color |
| --- | --- | --- |
| Total Employees | `COUNT(*) FROM employees WHERE status = 'active'` | Blue |
| Pending Leaves | `COUNT(*) FROM leaves WHERE status = 'pending'` | Yellow |
| Today's Attendance | Employees minus today's leaves and holidays | Green |
| Upcoming Holidays | Next 3 holidays from today | Red |
| Upcoming Events | Events in the next 7 days | Purple |

---

### 5.3 Employee Management

#### 5.3.1 Data Model

| Field | Type | Required | Editable | Notes |
| --- | --- | --- | --- | --- |
| `id` | UUID | Auto | No | Primary key, maps to Supabase Auth user ID |
| `employee_id` | VARCHAR(20) | Yes | No | Company-assigned ID (e.g., "EON-001") |
| `first_name` | VARCHAR(100) | Yes | Yes | — |
| `last_name` | VARCHAR(100) | Yes | Yes | — |
| `email` | VARCHAR(255) | Yes | No | Used for auth login; unique |
| `phone` | VARCHAR(20) | No | Yes | — |
| `department` | VARCHAR(100) | Yes | Yes | e.g., "Engineering", "Design", "Marketing" |
| `designation` | VARCHAR(100) | Yes | Yes | e.g., "Senior Developer", "UI Designer" |
| `joining_date` | DATE | Yes | Yes | — |
| `manager_id` | UUID | No | Yes | FK → employees.id (self-referential) |
| `role` | ENUM | Yes | Yes | `admin` or `employee` |
| `status` | ENUM | Yes | Yes | `active` or `inactive` |
| `avatar_url` | TEXT | No | Yes | Supabase Storage URL |
| `emergency_contact_name` | VARCHAR(100) | No | Yes | — |
| `emergency_contact_phone` | VARCHAR(20) | No | Yes | — |
| `created_at` | TIMESTAMPTZ | Auto | No | — |
| `updated_at` | TIMESTAMPTZ | Auto | No | — |

#### 5.3.2 Employee List Page (Admin Only)

- **Table view** with columns: Avatar, Employee ID, Name, Department, Designation, Status, Actions
- **Search** — real-time search by name, email, or employee ID
- **Filters** — Department dropdown, Status dropdown (Active/Inactive), Role dropdown (Admin/Employee)
- **Sorting** — Clickable column headers for Name, Department, Joining Date
- **Pagination** — 20 employees per page, prev/next navigation
- **Actions** — View details, Edit, Disable/Enable toggle

#### 5.3.3 Add Employee Form (Admin Only)

- Modal or dedicated page
- Fields: employee_id, first_name, last_name, email, phone, department, designation, joining_date, manager (dropdown), role (dropdown)
- On submit:
  1. Create Supabase Auth user with email + auto-generated temporary password
  2. Insert employee record in `employees` table
  3. Send welcome email with temporary password (via Edge Function)
- Validation: All required fields, email uniqueness, employee_id uniqueness

#### 5.3.4 Edit Employee (Admin Only)

- Pre-populated form with current values
- Editable fields: first_name, last_name, phone, department, designation, joining_date, manager, role, status
- Non-editable fields (grayed out): employee_id, email
- Audit: `updated_at` timestamp auto-updates

#### 5.3.5 Disable/Enable Employee (Admin Only)

- **Disable**: Sets `status = 'inactive'`, prevents login (checked in auth flow), retains all data
- **Enable**: Sets `status = 'active'`, re-enables login
- Confirmation dialog: "Are you sure you want to disable Priya Sharma? They will be unable to log in."

---

### 5.4 Calendar System

The calendar is the centerpiece of Eon8 ERP — a unified view of all time-related data.

#### 5.4.1 Color Coding

| Color | Hex | Meaning | Data Source |
| --- | --- | --- | --- |
| 🟢 Green | `#22c55e` | Working Day | Default (not a holiday, not on leave) |
| 🔴 Red | `#ef4444` | Holiday | `holidays` table |
| 🟡 Yellow/Amber | `#f59e0b` | Leave (own or team member) | `leaves` table (approved) |
| 🔵 Blue | `#3b82f6` | Work From Home | `wfh_requests` table (approved) |
| 🟣 Purple | `#a855f7` | Event | `events` table |
| ⚫ Gray | `#6b7280` | Non-working day (weekend) | `work_schedule` config |

#### 5.4.2 Calendar Views

| View | Description |
| --- | --- |
| **Monthly** (default) | Grid of dates for the month. Each cell shows color dots for applicable categories. Clicking a date opens a detail panel. |
| **Weekly** | 7-day horizontal view with time slots. Events shown as blocks. Leaves/WFH shown as full-day bars. |
| **Daily** | Single-day view with detailed list of all events, leaves, WFH for that date. |

#### 5.4.3 Calendar Interaction

- **Click on date** → Slide-over panel with:
  - Day type (Working / Holiday / Weekend)
  - Holiday details (if applicable)
  - Approved leaves for that date (employee view: own only; admin view: all team)
  - Approved WFH for that date
  - Events for that date
- **Navigate** — Previous/Next month buttons, "Today" button, month/year picker
- **Date range selection** — Click and drag to select a range, then:
  - Employee: Pre-populate a leave request with that range
  - Admin: View team availability for that range

#### 5.4.4 Calendar Data Assembly

```mermaid
graph LR
    A["work_schedule"] --> F["Calendar Renderer"]
    B["holidays"] --> F
    C["leaves (approved)"] --> F
    D["wfh_requests (approved)"] --> F
    E["events"] --> F
    F --> G["Color-coded Calendar UI"]
```

The calendar renderer fetches data for the visible date range and merges all sources into a single view. Priorities when a date has multiple categories:

1. Holiday (red) takes precedence over working day
2. Leave (yellow) is shown alongside holiday if applicable
3. WFH (blue) is shown on working days
4. Events (purple) are shown as dots/badges regardless of day type

---

### 5.5 Holiday Management

#### 5.5.1 Data Model

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | UUID | Auto | Primary key |
| `name` | VARCHAR(200) | Yes | e.g., "Republic Day" |
| `date` | DATE | Yes | — |
| `description` | TEXT | No | Additional details |
| `type` | ENUM | Yes | `public`, `optional`, `restricted` |
| `created_by` | UUID | Auto | FK → employees.id |
| `created_at` | TIMESTAMPTZ | Auto | — |
| `updated_at` | TIMESTAMPTZ | Auto | — |

#### 5.5.2 Holiday List Page

- Table view: Name, Date, Type (badge), Description (truncated), Actions
- Year filter (default: current year)
- Sort by date (ascending)
- Admin: Add, Edit, Delete buttons
- Employee: View only

#### 5.5.3 Add/Edit Holiday (Admin Only)

- Modal form: Name, Date (date picker), Description (textarea), Type (select: Public/Optional/Restricted)
- Validation: Date must be in the future (for new holidays), name is required
- On save: Insert/update record, emit realtime event, show in calendar

#### 5.5.4 Holiday Types

| Type | Meaning | Calendar Behavior |
| --- | --- | --- |
| **Public** | Government-mandated holiday, all employees off | Marked as non-working day |
| **Optional** | Employee can choose to take it or work | Marked as holiday but employees can mark working |
| **Restricted** | Limited to certain groups (future: department-based) | Shown on calendar with "restricted" badge |

---

### 5.6 Working Days Configuration

#### 5.6.1 Weekly Schedule

Admin configures which days of the week are working days:

| Day | Default | Configurable |
| --- | --- | --- |
| Monday | Working | Yes |
| Tuesday | Working | Yes |
| Wednesday | Working | Yes |
| Thursday | Working | Yes |
| Friday | Working | Yes |
| Saturday | Off | Yes |
| Sunday | Off | Yes |

#### 5.6.2 Special Saturday Rules

A critical feature for Indian work culture. Admin can configure:

| Rule | Behavior |
| --- | --- |
| All Saturdays off | Every Saturday is a non-working day |
| All Saturdays working | Every Saturday is a working day |
| 2nd & 4th Saturday off | Only the 2nd and 4th Saturday of each month are off; 1st, 3rd, 5th are working |
| 1st & 3rd Saturday off | Only the 1st and 3rd Saturday of each month are off |
| Alternate Saturdays off | Every other Saturday is off, starting from a configurable date |

#### 5.6.3 Date Overrides

For exceptional cases, admin can override the working status of any specific date:

| Override | Use Case |
| --- | --- |
| Mark working day as off | Surprise holiday declared by government |
| Mark off day as working | Compensatory working day |

#### 5.6.4 Data Model

```sql
-- Weekly schedule configuration
CREATE TABLE work_schedule (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sunday
  is_working BOOLEAN NOT NULL DEFAULT true,
  updated_by UUID REFERENCES employees(id),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Saturday rule
CREATE TABLE saturday_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_type VARCHAR(50) NOT NULL, -- 'all_off', 'all_working', '2nd_4th_off', '1st_3rd_off', 'alternate'
  alternate_start_date DATE, -- only for 'alternate' rule
  updated_by UUID REFERENCES employees(id),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Date-level overrides
CREATE TABLE date_overrides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL UNIQUE,
  is_working BOOLEAN NOT NULL,
  reason VARCHAR(255),
  created_by UUID REFERENCES employees(id),
  created_at TIMESTAMPTZ DEFAULT now()
);
```

---

### 5.7 Leave Module

#### 5.7.1 Leave Types

| Type | Code | Default Annual Quota | Description |
| --- | --- | --- | --- |
| Casual Leave | `CL` | 12 | Personal days, planned time off |
| Sick Leave | `SL` | 6 | Health-related absence |
| Emergency Leave | `EL` | 3 | Unforeseen urgent situations |

> [!NOTE]
> Leave quotas are configurable by the admin in Settings. Defaults shown above are for initial setup.

#### 5.7.2 Leave Request Data Model

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | UUID | Auto | Primary key |
| `employee_id` | UUID | Auto | FK → employees.id (requester) |
| `leave_type` | ENUM | Yes | `casual`, `sick`, `emergency` |
| `start_date` | DATE | Yes | — |
| `end_date` | DATE | Yes | Must be ≥ start_date |
| `reason` | TEXT | Yes | Min 10 characters |
| `status` | ENUM | Auto | `pending`, `approved`, `rejected` (default: pending) |
| `admin_remarks` | TEXT | No | Filled by admin on approve/reject |
| `reviewed_by` | UUID | No | FK → employees.id (admin who reviewed) |
| `reviewed_at` | TIMESTAMPTZ | No | — |
| `total_days` | INT | Auto | Calculated: business days between start_date and end_date |
| `created_at` | TIMESTAMPTZ | Auto | — |
| `updated_at` | TIMESTAMPTZ | Auto | — |

#### 5.7.3 Leave Request Flow

```mermaid
stateDiagram-v2
    [*] --> Pending: Employee submits request
    Pending --> Approved: Admin approves
    Pending --> Rejected: Admin rejects
    Pending --> Cancelled: Employee cancels
    Approved --> [*]
    Rejected --> [*]
    Cancelled --> [*]
```

#### 5.7.4 Leave Request Form (Employee)

- **Date Range Picker** — Start date and end date (single day = same start/end)
- **Leave Type** — Dropdown: Casual / Sick / Emergency
- **Reason** — Textarea (required, min 10 chars)
- **Leave Balance Display** — Shows remaining balance for selected type
- **Day Count** — Auto-calculated working days in the selected range (excludes weekends and holidays)
- **Validation Rules**:
  - Cannot request leave for past dates
  - Cannot request if balance is insufficient
  - Cannot overlap with an existing approved/pending leave
  - Start date ≤ End date
  - Cannot request leave on a holiday

#### 5.7.5 Leave Request List (Employee)

- Table: Leave Type, Start Date, End Date, Days, Status (badge), Reason (truncated)
- Filter by status (All / Pending / Approved / Rejected / Cancelled)
- Filter by year
- Sort by date (most recent first)
- Actions: Cancel (only for pending requests)

#### 5.7.6 Leave Approval Page (Admin)

- **Pending Requests Tab** — Table of all pending leave requests across the team
  - Columns: Employee Name, Leave Type, Date Range, Days, Reason, Submitted On, Actions
  - Actions: Approve (✓) button, Reject (✗) button
  - Clicking Approve/Reject opens a modal with optional remarks textarea
- **History Tab** — All processed requests (approved/rejected) with filter by employee, date range, status
- **Approve Action**:
  1. Set `status = 'approved'`, record `reviewed_by`, `reviewed_at`, `admin_remarks`
  2. Deduct from employee's leave balance
  3. Add approved leave to calendar data
  4. Send real-time notification to employee
- **Reject Action**:
  1. Set `status = 'rejected'`, record `reviewed_by`, `reviewed_at`, `admin_remarks`
  2. No balance deduction
  3. Send real-time notification to employee

#### 5.7.7 Leave Balance Tracking

```sql
-- Leave balances table
CREATE TABLE leave_balances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES employees(id),
  leave_type VARCHAR(20) NOT NULL, -- 'casual', 'sick', 'emergency'
  year INT NOT NULL,
  total_quota INT NOT NULL,
  used INT NOT NULL DEFAULT 0,
  remaining INT GENERATED ALWAYS AS (total_quota - used) STORED,
  UNIQUE(employee_id, leave_type, year)
);
```

- Balances are initialized when an employee is created (based on leave policy config)
- `used` is incremented when a leave is approved
- `used` is decremented if an approved leave is later cancelled (future scope)
- Balance rolls over to 0 at the start of each year (configurable in future)

---

### 5.8 WFH (Work From Home) Module

#### 5.8.1 Data Model

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | UUID | Auto | Primary key |
| `employee_id` | UUID | Auto | FK → employees.id |
| `date` | DATE | Yes | WFH date |
| `reason` | TEXT | Yes | Min 10 characters |
| `status` | ENUM | Auto | `pending`, `approved`, `rejected` |
| `admin_remarks` | TEXT | No | — |
| `reviewed_by` | UUID | No | FK → employees.id |
| `reviewed_at` | TIMESTAMPTZ | No | — |
| `created_at` | TIMESTAMPTZ | Auto | — |

#### 5.8.2 WFH Request Flow

Identical to Leave Request Flow:
1. Employee submits → status = `pending`
2. Admin approves → status = `approved`, shown on calendar as blue
3. Admin rejects → status = `rejected`, notification sent

#### 5.8.3 WFH Request Form (Employee)

- **Date Picker** — Single date (no multi-day WFH in v1.0)
- **Reason** — Textarea (required)
- Validation: Cannot request WFH for past dates, cannot overlap with approved leave, date must be a working day

#### 5.8.4 WFH Approval (Admin)

- Same UI pattern as Leave Approval — pending requests table with approve/reject actions
- Can be combined into a unified "Requests" page with Leave and WFH tabs

---

### 5.9 Events Module

#### 5.9.1 Data Model

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | UUID | Auto | Primary key |
| `title` | VARCHAR(200) | Yes | Event title |
| `description` | TEXT | No | Event details |
| `date` | DATE | Yes | Event date |
| `time` | TIME | No | Event time (null = all-day event) |
| `type` | ENUM | Yes | `meeting`, `birthday`, `training`, `party`, `other` |
| `created_by` | UUID | Auto | FK → employees.id |
| `created_at` | TIMESTAMPTZ | Auto | — |
| `updated_at` | TIMESTAMPTZ | Auto | — |

#### 5.9.2 Event Types

| Type | Icon | Color | Description |
| --- | --- | --- | --- |
| Meeting | 📅 | Blue | Team meetings, standups, retrospectives |
| Birthday | 🎂 | Pink | Team member birthdays |
| Training | 📚 | Orange | Workshops, courses, training sessions |
| Party | 🎉 | Green | Team outings, celebrations |
| Other | 📌 | Gray | Any other event |

#### 5.9.3 Event Management (Admin)

- **Event List Page** — Table view with filters (type, date range)
- **Add Event** — Modal form: Title, Description, Date, Time (optional), Type
- **Edit Event** — Pre-populated modal
- **Delete Event** — Confirmation dialog
- All events show on the calendar as purple markers

#### 5.9.4 Event View (Employee)

- Events visible on calendar and dashboard
- Click to view full details
- No edit/delete capability

---

### 5.10 Announcements Module

#### 5.10.1 Data Model

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | UUID | Auto | Primary key |
| `title` | VARCHAR(200) | Yes | Announcement title |
| `content` | TEXT | Yes | Rich text content |
| `priority` | ENUM | Yes | `normal`, `important`, `urgent` |
| `created_by` | UUID | Auto | FK → employees.id (admin) |
| `created_at` | TIMESTAMPTZ | Auto | — |
| `updated_at` | TIMESTAMPTZ | Auto | — |

#### 5.10.2 Announcement Read Tracking

```sql
CREATE TABLE announcement_reads (
  announcement_id UUID REFERENCES announcements(id) ON DELETE CASCADE,
  employee_id UUID REFERENCES employees(id),
  read_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (announcement_id, employee_id)
);
```

#### 5.10.3 Admin: Post Announcement

- Form: Title, Content (rich textarea), Priority (Normal / Important / Urgent)
- Preview before posting
- On post: Real-time notification broadcast to all active employees

#### 5.10.4 Employee: View Announcements

- Dashboard widget: Latest 3 announcements with "New" badge for unread
- Dedicated Announcements page: Full list, sorted by date (newest first)
- Click to expand full content
- "Mark as read" action (auto-marks on click, or explicit button)
- Priority-based styling:
  - **Urgent** — Red border/background
  - **Important** — Yellow border
  - **Normal** — Default styling

---

### 5.11 Profile Management

#### 5.11.1 Profile Page (Employee)

- **View Mode** — Displays all employee information in a clean card layout
- **Edit Mode** — Inline editing of allowed fields

**Sections:**

| Section | Fields | Editable by Employee |
| --- | --- | --- |
| **Basic Info** | Photo, Name, Email, Employee ID | Photo only |
| **Work Info** | Department, Designation, Manager, Joining Date | No (admin manages) |
| **Contact** | Phone, Emergency Contact Name, Emergency Contact Phone | Yes |
| **Leave Balances** | Casual / Sick / Emergency remaining | No (display only) |

#### 5.11.2 Profile Photo Upload

- Accepted formats: JPG, PNG, WebP
- Max file size: 2 MB
- Uploaded to Supabase Storage bucket `avatars/`
- Stored path: `avatars/{employee_id}/{filename}`
- Cropping/resizing: Client-side before upload (optional, nice-to-have)
- Default avatar: Initials-based generated avatar (e.g., "PS" for Priya Sharma)

---

### 5.12 Notifications

#### 5.12.1 Implementation via Supabase Realtime

Notifications are delivered in real-time using Supabase Realtime's PostgreSQL Changes feature. The client subscribes to the `notifications` table and receives inserts as they happen.

#### 5.12.2 Data Model

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | UUID | Auto | Primary key |
| `recipient_id` | UUID | Yes | FK → employees.id |
| `type` | VARCHAR(50) | Yes | e.g., `leave_approved`, `new_announcement`, `new_holiday` |
| `title` | VARCHAR(200) | Yes | Notification title |
| `message` | TEXT | Yes | Notification body |
| `is_read` | BOOLEAN | No | Default: false |
| `metadata` | JSONB | No | Additional data (leave_id, announcement_id, etc.) |
| `created_at` | TIMESTAMPTZ | Auto | — |

#### 5.12.3 Notification Types

| Type | Trigger | Recipient | Title Example |
| --- | --- | --- | --- |
| `leave_approved` | Admin approves leave | Employee | "Your casual leave (Jul 10-12) has been approved" |
| `leave_rejected` | Admin rejects leave | Employee | "Your sick leave (Jul 15) has been rejected" |
| `wfh_approved` | Admin approves WFH | Employee | "Your WFH request for Jul 8 has been approved" |
| `wfh_rejected` | Admin rejects WFH | Employee | "Your WFH request for Jul 8 has been rejected" |
| `new_leave_request` | Employee submits leave | Admin(s) | "Priya Sharma requested casual leave (Jul 10-12)" |
| `new_wfh_request` | Employee submits WFH | Admin(s) | "Priya Sharma requested WFH for Jul 8" |
| `new_announcement` | Admin posts announcement | All employees | "New announcement: Office closed on Monday" |
| `new_holiday` | Admin adds holiday | All employees | "New holiday added: Republic Day (Jan 26)" |
| `new_event` | Admin adds event | All employees | "New event: Team Lunch (Jul 15, 1:00 PM)" |

#### 5.12.4 Notification UI

- **Bell icon** in the top navigation bar with unread count badge
- **Dropdown panel** showing latest 10 notifications
- **Mark as read** — Individual or "Mark all as read"
- **Click notification** — Navigate to the relevant page (e.g., click leave notification → go to leave details)
- Toast notification (via Sonner) when a real-time notification arrives while the app is open

#### 5.12.5 Realtime Subscription

```typescript
// Subscribe to notifications for the current user
const channel = supabase
  .channel('notifications')
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'notifications',
      filter: `recipient_id=eq.${userId}`,
    },
    (payload) => {
      // Show toast notification
      toast(payload.new.title, {
        description: payload.new.message,
      });
      // Update notification count
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    }
  )
  .subscribe();
```

---

### 5.13 Settings (Admin Only)

#### 5.13.1 Work Schedule Settings

- Weekly working days toggle (Mon–Sun checkboxes)
- Saturday rule selector (dropdown with options from §5.6.2)
- Effective date for changes

#### 5.13.2 Leave Policy Settings

- Configure annual quota for each leave type
- Changes apply to the current year
- Option to apply to all employees or new employees only

#### 5.13.3 General Settings (Future Scope)

- Company name and logo
- Timezone configuration
- Email notification preferences
- Data export (CSV)

---

### 5.14 Application Layout & Navigation

#### 5.14.1 Layout Structure

```
┌─────────────────────────────────────────────────────────────┐
│  Top Bar: Logo | Search | Notifications (🔔) | User Avatar  │
├──────────┬──────────────────────────────────────────────────┤
│          │                                                  │
│  Sidebar │              Main Content Area                   │
│          │                                                  │
│  • Dashboard                                                │
│  • Calendar                                                 │
│  • Employees*                                               │
│  • Leaves                                                   │
│  • WFH                                                      │
│  • Holidays                                                 │
│  • Events                                                   │
│  • Announcements                                            │
│  • Settings*                                                │
│  • Profile                                                  │
│          │                                                  │
│  * Admin │                                                  │
│    only  │                                                  │
├──────────┴──────────────────────────────────────────────────┤
│  (Mobile: Bottom tab bar with key icons)                    │
└─────────────────────────────────────────────────────────────┘
```

#### 5.14.2 Navigation Items

| Item | Route | Icon | Role |
| --- | --- | --- | --- |
| Dashboard | `/dashboard` | `LayoutDashboard` | All |
| Calendar | `/calendar` | `Calendar` | All |
| Employees | `/employees` | `Users` | Admin only |
| Leaves | `/leaves` | `CalendarOff` | All (different views) |
| WFH | `/wfh` | `Home` | All (different views) |
| Holidays | `/holidays` | `PartyPopper` | All (admin: CRUD, employee: read) |
| Events | `/events` | `CalendarCheck` | All (admin: CRUD, employee: read) |
| Announcements | `/announcements` | `Megaphone` | All (admin: CRUD, employee: read) |
| Settings | `/settings` | `Settings` | Admin only |
| Profile | `/profile` | `User` | All |

---

## 6. Non-Functional Requirements

### 6.1 Performance

| Metric | Target | Measurement Method |
| --- | --- | --- |
| Initial page load (LCP) | < 2 seconds on 4G | Lighthouse audit |
| Calendar render (monthly) | < 500ms | Performance.now() instrumentation |
| API response time (p95) | < 300ms | Supabase dashboard metrics |
| Bundle size (gzipped) | < 200 KB (initial) | Vite build output |
| Time to Interactive (TTI) | < 3 seconds on 4G | Lighthouse audit |
| Client-side navigation | < 100ms | Perceived latency |

**Optimization Strategies:**

- Code splitting per route (Vite dynamic imports)
- TanStack Query caching with `staleTime` and `gcTime`
- Optimistic UI updates for approve/reject actions
- Lazy loading of non-critical components (e.g., calendar detail panel)
- Supabase query optimization with proper indexes
- Image optimization (WebP format, responsive sizes for avatars)

### 6.2 Security

| Requirement | Implementation |
| --- | --- |
| Authentication | Supabase Auth (email/password, JWT-based) |
| Authorization | Role-based access (admin/employee) enforced at UI, route, and DB levels |
| Row Level Security | RLS policies on **every** table — employees see only their data, admins see all |
| Data in Transit | HTTPS/TLS (enforced by Supabase) |
| Data at Rest | Encrypted by Supabase (AES-256) |
| XSS Prevention | React's default escaping + Content Security Policy headers |
| CSRF Protection | Supabase Auth uses secure httpOnly cookies or short-lived JWTs |
| Input Validation | Client-side (Zod schemas) + server-side (Supabase constraints + Edge Function validation) |
| Password Policy | Minimum 8 characters (enforced by Supabase Auth config) |
| Rate Limiting | Supabase built-in rate limiting on Auth endpoints |
| Audit Trail | `created_at`, `updated_at`, `created_by`, `reviewed_by` on all mutable tables |

### 6.3 Accessibility (WCAG 2.1 AA)

| Criterion | Implementation |
| --- | --- |
| Color contrast | Minimum 4.5:1 for normal text, 3:1 for large text (enforced by design tokens) |
| Keyboard navigation | All interactive elements focusable and operable via keyboard |
| Screen reader support | Semantic HTML, ARIA labels on all icons and interactive elements |
| Focus indicators | Visible focus rings on all focusable elements (Tailwind's `ring` utilities) |
| Alt text | All images (avatars) have descriptive alt text |
| Form labels | Every input has an associated `<label>` element |
| Error messages | Form errors are announced to screen readers via `aria-live` regions |
| Motion | Respect `prefers-reduced-motion` media query; disable animations when set |
| Calendar | Calendar cells are navigable via arrow keys with ARIA grid role |

### 6.4 Responsiveness

| Breakpoint | Tailwind Class | Layout |
| --- | --- | --- |
| Mobile | `< sm (640px)` | Single column, bottom tab bar, collapsible cards |
| Tablet | `sm – lg (640–1024px)` | Two-column where appropriate, collapsible sidebar |
| Desktop | `> lg (1024px)` | Full layout with persistent sidebar |

**Key responsive behaviors:**

- Sidebar collapses to hamburger menu on mobile/tablet
- Tables switch to card layout on mobile
- Calendar switches to list view on mobile (dates as vertical list)
- Modals become full-screen sheets on mobile
- Touch targets minimum 44×44px on mobile

### 6.5 Browser Support

| Browser | Versions | Notes |
| --- | --- | --- |
| Chrome | Latest 2 | Primary development browser |
| Firefox | Latest 2 | — |
| Safari | Latest 2 | Test on macOS and iOS |
| Edge | Latest 2 | Chromium-based |
| Mobile Chrome | Latest 2 | Android |
| Mobile Safari | Latest 2 | iOS |

### 6.6 Reliability & Availability

| Metric | Target |
| --- | --- |
| Uptime | 99.5% (Supabase SLA dependent) |
| Data backup | Automatic daily backups (Supabase managed) |
| Error handling | Graceful error boundaries with retry actions |
| Offline behavior | Display cached data, queue actions for when online (future scope) |

---

## 7. Success Metrics / KPIs

### 7.1 Adoption Metrics

| KPI | Target | Measurement |
| --- | --- | --- |
| User activation rate | 90% of employees login within 1 week of onboarding | Supabase Auth logs |
| Daily Active Users (DAU) | 70%+ of active employees | Auth session tracking |
| Feature adoption | 80% of employees use leave module within first month | Leave request count vs employee count |

### 7.2 Efficiency Metrics

| KPI | Target | Measurement |
| --- | --- | --- |
| Leave request processing time | < 4 hours average (pending → approved/rejected) | `reviewed_at - created_at` on leaves table |
| WFH request processing time | < 2 hours average | `reviewed_at - created_at` on wfh_requests table |
| Announcement read rate | 80% of employees read within 24 hours | `announcement_reads` table |
| Time saved per admin per week | 2+ hours vs. manual process | User survey |

### 7.3 Quality Metrics

| KPI | Target | Measurement |
| --- | --- | --- |
| System uptime | 99.5%+ | Supabase status page / monitoring |
| Page error rate | < 0.1% of page loads result in error | Error boundary telemetry |
| User satisfaction (NPS) | > 40 | Quarterly survey |
| Support tickets | < 5 per month | Support inbox |

### 7.4 Technical Metrics

| KPI | Target | Measurement |
| --- | --- | --- |
| Lighthouse Performance score | ≥ 90 | Lighthouse CI |
| Lighthouse Accessibility score | ≥ 95 | Lighthouse CI |
| Core Web Vitals (LCP) | < 2.0s | Chrome UX Report |
| Core Web Vitals (INP) | < 200ms | Chrome UX Report |
| Core Web Vitals (CLS) | < 0.1 | Chrome UX Report |
| Bundle size (gzipped) | < 200 KB | Build pipeline |

---

## 8. Constraints and Assumptions

### 8.1 Constraints

| # | Constraint | Impact |
| --- | --- | --- |
| C1 | Supabase free tier limits (500 MB database, 1 GB storage, 2 GB bandwidth) | Must optimize queries and storage; may need Pro plan for teams > 50 |
| C2 | No dedicated backend server — all server logic via Supabase Edge Functions | Complex business logic limited to Deno runtime capabilities |
| C3 | Single-tenant architecture in v1.0 — one Supabase project per team | Cannot support multi-org from the same deployment |
| C4 | Email delivery via Supabase Auth — limited customization of email templates | Password reset and welcome emails use Supabase's default SMTP or a configured provider |
| C5 | No native mobile app — web only (responsive) | Mobile experience limited to browser capabilities |
| C6 | Team of 1–2 developers | Scope must be realistic for 8-week timeline |

### 8.2 Assumptions

| # | Assumption | Risk if Invalid |
| --- | --- | --- |
| A1 | Team size is ≤ 100 employees | Performance and Supabase limits may be hit |
| A2 | All users have modern browsers with JavaScript enabled | App will not work without JS |
| A3 | Admin manually creates employee accounts (no self-registration) | Onboarding bottleneck if team is large |
| A4 | Leave year follows calendar year (Jan–Dec) | May not work for orgs with fiscal year-based policies |
| A5 | Single timezone per organization | Distributed teams would need timezone-aware date handling |
| A6 | English-only interface in v1.0 | Non-English-speaking teams need i18n in future |
| A7 | Supabase remains available and within free/Pro tier pricing | Vendor lock-in risk |
| A8 | Users have stable internet connectivity | No offline mode in v1.0 |

---

## 9. Release Plan / Phases

### 9.1 Phase Overview

```mermaid
gantt
    title Eon8 ERP — Development Timeline
    dateFormat  YYYY-MM-DD
    axisFormat  %b %d

    section Phase 1: Foundation
    Auth + Protected Routes           :p1a, 2026-07-07, 5d
    App Layout + Sidebar + Topbar     :p1b, after p1a, 5d

    section Phase 2: Core Data
    Employee Management CRUD          :p2a, after p1b, 5d
    Profile Page + Photo Upload       :p2b, after p2a, 3d

    section Phase 3: Calendar
    Holiday Management                :p3a, after p2b, 3d
    Working Days Configuration        :p3b, after p3a, 3d
    Calendar UI (Month/Week/Day)      :p3c, after p3b, 5d

    section Phase 4: Leave System
    Leave Request + Balances          :p4a, after p3c, 4d
    Leave Approval Workflow           :p4b, after p4a, 4d

    section Phase 5: Extended Features
    WFH Request + Approval            :p5a, after p4b, 3d
    Events CRUD                       :p5b, after p5a, 3d
    Announcements + Read Tracking     :p5c, after p5b, 3d

    section Phase 6: Polish
    Realtime Notifications            :p6a, after p5c, 4d
    Dashboards (Employee + Admin)     :p6b, after p6a, 3d
    Responsive + Testing + Bug Fixes  :p6c, after p6b, 4d
```

### 9.2 Phase 1: Foundation (Week 1–2)

**Goal**: Authentication works, protected routes are in place, and the app shell (layout with sidebar and topbar) is ready.

| Deliverable | Details |
| --- | --- |
| Project setup | Vite 8 + React 19 + TypeScript + Bun + Tailwind v4 + shadcn/ui |
| Supabase setup | Project creation, Auth configuration, database schema init |
| Login page | Email/password form, error handling, redirect |
| Forgot password | Email input, Supabase reset flow, success/error states |
| Auth context | React context wrapping the app, session management |
| Protected routes | Route guards for authenticated and admin-only routes |
| App layout | Sidebar navigation, topbar with user info/notifications, main content area |
| Theme | Light theme with shadcn/ui default tokens (dark mode: future scope) |

**Exit Criteria**: A user can log in, see the app layout with sidebar navigation, and be redirected away from admin pages if they are an employee.

### 9.3 Phase 2: Core Data (Week 2–3)

**Goal**: Admin can manage employees. All users can view and edit their profile.

| Deliverable | Details |
| --- | --- |
| Employees table (DB) | Schema, RLS policies, indexes |
| Employee list page | Table with search, filter, sort, pagination |
| Add employee form | All fields, validation, Supabase Auth user creation |
| Edit employee form | Pre-populated, restricted fields, save |
| Disable/Enable employee | Status toggle with confirmation |
| Profile page | View mode with all sections |
| Profile edit | Phone, emergency contact fields |
| Profile photo upload | Supabase Storage integration, avatar display |

**Exit Criteria**: Admin can add, edit, search, filter, and disable employees. Employees can view their profile and upload a photo.

### 9.4 Phase 3: Calendar + Holidays + Working Days (Week 3–5)

**Goal**: A fully functional calendar with holidays, working day configuration, and multi-view support.

| Deliverable | Details |
| --- | --- |
| Holidays table (DB) | Schema, RLS, seed data (Indian public holidays 2026) |
| Holiday list page | Table with year filter, CRUD for admin |
| Add/Edit holiday | Modal form with validation |
| Work schedule config (DB) | Weekly schedule, Saturday rules, date overrides |
| Settings page (working days) | Toggle UI for weekly schedule, Saturday rule selector |
| Date overrides | Admin can override specific dates |
| Calendar component | Monthly view with color-coded days |
| Calendar: weekly view | 7-day horizontal view |
| Calendar: daily view | Single-day detail view |
| Calendar: date click | Detail panel with day info |
| Calendar: data assembly | Merge holidays + work schedule into calendar |

**Exit Criteria**: Calendar renders correctly with holidays and working day configuration. Admin can manage holidays and configure work schedule.

### 9.5 Phase 4: Leave System (Week 5–6)

**Goal**: Complete leave request and approval workflow with balance tracking.

| Deliverable | Details |
| --- | --- |
| Leaves table (DB) | Schema, RLS policies, indexes |
| Leave balances table (DB) | Schema, auto-initialization on employee creation |
| Leave request form | Date range picker, type selector, reason, balance display, day count |
| My leaves page | Table with status filters, cancel action |
| Leave approval page (admin) | Pending requests table, approve/reject with remarks |
| Leave history (admin) | Filtered list of all processed requests |
| Balance deduction | Auto-deduct on approval, reflect in profile |
| Calendar integration | Approved leaves show as yellow on calendar |
| Validation rules | All business rules from §5.7.4 |

**Exit Criteria**: Employee can submit leave requests, view status, and see balances. Admin can approve/reject with remarks. Calendar reflects approved leaves.

### 9.6 Phase 5: Extended Features (Week 6–7)

**Goal**: WFH, Events, and Announcements modules are complete.

| Deliverable | Details |
| --- | --- |
| WFH requests table (DB) | Schema, RLS |
| WFH request form | Date picker, reason |
| WFH approval (admin) | Same pattern as leave approval |
| WFH calendar integration | Approved WFH shows as blue on calendar |
| Events table (DB) | Schema, RLS |
| Events CRUD (admin) | List, add, edit, delete |
| Events calendar integration | Events show as purple on calendar |
| Events view (employee) | Read-only list and calendar view |
| Announcements table (DB) | Schema, RLS, announcement_reads table |
| Post announcement (admin) | Form with title, content, priority |
| View announcements (employee) | List with unread badges, mark as read |

**Exit Criteria**: All three modules functional with full workflows.

### 9.7 Phase 6: Polish (Week 7–8)

**Goal**: Real-time notifications, dashboards, responsiveness, and bug fixes.

| Deliverable | Details |
| --- | --- |
| Notifications table (DB) | Schema, RLS, insert triggers |
| Notification triggers | Edge Functions or DB triggers for all event types |
| Notification UI | Bell icon, dropdown, unread count, mark as read |
| Realtime subscription | Supabase Realtime channel for notifications |
| Toast notifications | Sonner integration for live toasts |
| Employee dashboard | Greeting, stats, mini calendar, upcoming events, announcements, recent requests |
| Admin dashboard | Stat cards, pending actions, team calendar preview, activity feed |
| Responsive design | Test and fix all pages at mobile, tablet, desktop breakpoints |
| Cross-browser testing | Chrome, Firefox, Safari, Edge |
| Bug fixes | Address all known issues from earlier phases |
| Documentation | README, deployment guide, environment setup |

**Exit Criteria**: Application is fully functional, responsive, and ready for production deployment.

---

## 10. Risks and Mitigations

| # | Risk | Probability | Impact | Mitigation |
| --- | --- | --- | --- | --- |
| R1 | Supabase free tier limits exceeded during development | Medium | Medium | Monitor usage; upgrade to Pro plan early if needed ($25/mo) |
| R2 | Calendar rendering performance with many data sources | Medium | High | Virtualize calendar cells, limit visible date range queries, use `useMemo` aggressively |
| R3 | Supabase Realtime connection drops | Low | Medium | Implement reconnection logic with exponential backoff; show "reconnecting" indicator |
| R4 | Scope creep — stakeholders request features beyond v1.0 | High | High | Strict adherence to this PRD; all new requests go to "Future Scope" backlog |
| R5 | Complex leave balance calculations (edge cases: mid-year joining, policy changes) | Medium | Medium | Start with simple implementation (no proration); handle edge cases in v1.1 |
| R6 | Single developer bottleneck | High | High | Prioritize P0 features; use shadcn/ui for rapid UI; cut P2 features if behind |
| R7 | Supabase Auth email delivery failures | Low | Medium | Configure a reliable SMTP provider (Resend, SendGrid) in Supabase dashboard |
| R8 | Data migration if switching away from Supabase | Low | High | Keep database schema portable (standard PostgreSQL); avoid vendor-specific features where possible |
| R9 | Timezone issues for distributed teams | Low | Medium | V1.0 assumes single timezone; defer multi-tz to v2.0 |
| R10 | RLS policy misconfigurations exposing data | Low | Critical | Write comprehensive RLS tests; use Supabase's SQL editor to test policies before deployment |

---

## 11. Future Scope / Roadmap

### 11.1 Version 2.0 (Tentative: Q4 2026)

| Feature | Description |
| --- | --- |
| **Attendance Tracking** | Clock-in/clock-out with geofencing or IP-based validation |
| **Timesheets** | Weekly timesheet submission with project/task allocation |
| **Document Management** | Upload and manage employee documents (offer letter, ID proof, etc.) |
| **Multi-department** | Department-based leave policies, calendars, and access control |
| **HR Role** | Dedicated HR persona with policy management capabilities |
| **Manager Role** | Middle-management role with team-level visibility |
| **Dark Mode** | System preference detection + manual toggle |
| **i18n** | Multi-language support (Hindi, Tamil, etc.) |
| **Email Notifications** | Email digests for pending approvals, upcoming holidays |

### 11.2 Version 3.0 (Tentative: Q1 2027)

| Feature | Description |
| --- | --- |
| **Payroll Integration** | Connect with payroll providers for salary processing |
| **Performance Reviews** | Quarterly/annual review cycles with goals and feedback |
| **Audit Logs** | Comprehensive immutable log of all system actions |
| **Mobile PWA** | Installable Progressive Web App with push notifications |
| **Multi-tenant** | Single deployment serving multiple organizations |
| **Super Admin** | System-wide administration across tenants |
| **API Access** | Public REST API for integrations with external tools |
| **SSO** | SAML/OIDC integration for enterprise authentication |
| **Analytics Dashboard** | Trends, charts, and exportable reports |

### 11.3 Long-term Vision

```mermaid
graph LR
    A["v1.0: Team Management Core"] --> B["v2.0: HR Operations"]
    B --> C["v3.0: Enterprise Scale"]
    C --> D["v4.0: AI-Powered Insights"]

    A -.-> A1["Auth, Calendar, Leaves, WFH, Events, Announcements"]
    B -.-> B1["Attendance, Timesheets, Documents, Multi-dept"]
    C -.-> C1["Payroll, Reviews, Audit, PWA, Multi-tenant"]
    D -.-> D1["Smart scheduling, Leave pattern analysis, Auto-approvals"]
```

---

## 12. Appendix

### 12.1 Complete Database Schema

```mermaid
erDiagram
    employees {
        uuid id PK
        varchar employee_id UK
        varchar first_name
        varchar last_name
        varchar email UK
        varchar phone
        varchar department
        varchar designation
        date joining_date
        uuid manager_id FK
        enum role
        enum status
        text avatar_url
        varchar emergency_contact_name
        varchar emergency_contact_phone
        timestamptz created_at
        timestamptz updated_at
    }

    holidays {
        uuid id PK
        varchar name
        date date
        text description
        enum type
        uuid created_by FK
        timestamptz created_at
        timestamptz updated_at
    }

    leaves {
        uuid id PK
        uuid employee_id FK
        enum leave_type
        date start_date
        date end_date
        text reason
        enum status
        text admin_remarks
        uuid reviewed_by FK
        timestamptz reviewed_at
        int total_days
        timestamptz created_at
        timestamptz updated_at
    }

    leave_balances {
        uuid id PK
        uuid employee_id FK
        varchar leave_type
        int year
        int total_quota
        int used
        int remaining
    }

    wfh_requests {
        uuid id PK
        uuid employee_id FK
        date date
        text reason
        enum status
        text admin_remarks
        uuid reviewed_by FK
        timestamptz reviewed_at
        timestamptz created_at
    }

    events {
        uuid id PK
        varchar title
        text description
        date date
        time time
        enum type
        uuid created_by FK
        timestamptz created_at
        timestamptz updated_at
    }

    announcements {
        uuid id PK
        varchar title
        text content
        enum priority
        uuid created_by FK
        timestamptz created_at
        timestamptz updated_at
    }

    announcement_reads {
        uuid announcement_id FK
        uuid employee_id FK
        timestamptz read_at
    }

    notifications {
        uuid id PK
        uuid recipient_id FK
        varchar type
        varchar title
        text message
        boolean is_read
        jsonb metadata
        timestamptz created_at
    }

    work_schedule {
        uuid id PK
        int day_of_week
        boolean is_working
        uuid updated_by FK
        timestamptz updated_at
    }

    saturday_rules {
        uuid id PK
        varchar rule_type
        date alternate_start_date
        uuid updated_by FK
        timestamptz updated_at
    }

    date_overrides {
        uuid id PK
        date date UK
        boolean is_working
        varchar reason
        uuid created_by FK
        timestamptz created_at
    }

    employees ||--o{ leaves : "requests"
    employees ||--o{ leave_balances : "has"
    employees ||--o{ wfh_requests : "requests"
    employees ||--o{ notifications : "receives"
    employees ||--o{ announcement_reads : "reads"
    employees ||--o| employees : "reports to"
    announcements ||--o{ announcement_reads : "tracked by"
```

### 12.2 API Patterns (Supabase Client)

All data access goes through the Supabase JavaScript client. No custom REST endpoints in v1.0.

```typescript
// Example: Fetch pending leaves for admin
const { data: pendingLeaves, error } = await supabase
  .from('leaves')
  .select(`
    *,
    employee:employees(first_name, last_name, avatar_url, department)
  `)
  .eq('status', 'pending')
  .order('created_at', { ascending: false });

// Example: Submit leave request
const { data, error } = await supabase
  .from('leaves')
  .insert({
    employee_id: currentUser.id,
    leave_type: 'casual',
    start_date: '2026-07-10',
    end_date: '2026-07-12',
    reason: 'Family event — need to travel to hometown',
    total_days: 3,
  })
  .select()
  .single();

// Example: Approve leave (admin)
const { error } = await supabase
  .from('leaves')
  .update({
    status: 'approved',
    reviewed_by: adminUser.id,
    reviewed_at: new Date().toISOString(),
    admin_remarks: 'Approved. Enjoy your time off!',
  })
  .eq('id', leaveId);
```

### 12.3 Folder Structure (Planned)

```
eon8_erp/
├── public/
│   └── favicon.svg
├── src/
│   ├── app/                          # App-level providers, layout
│   │   ├── providers.tsx             # QueryClient, Auth, Theme
│   │   ├── layout.tsx                # Sidebar + Topbar + Outlet
│   │   └── router.tsx                # TanStack Router config
│   ├── components/
│   │   ├── ui/                       # shadcn/ui components
│   │   ├── layout/
│   │   │   ├── sidebar.tsx
│   │   │   ├── topbar.tsx
│   │   │   └── mobile-nav.tsx
│   │   ├── calendar/
│   │   │   ├── calendar-grid.tsx
│   │   │   ├── calendar-day-cell.tsx
│   │   │   ├── calendar-detail-panel.tsx
│   │   │   └── mini-calendar.tsx
│   │   ├── dashboard/
│   │   │   ├── stat-card.tsx
│   │   │   ├── pending-actions.tsx
│   │   │   └── activity-feed.tsx
│   │   └── shared/
│   │       ├── data-table.tsx
│   │       ├── status-badge.tsx
│   │       ├── date-range-picker.tsx
│   │       └── confirm-dialog.tsx
│   ├── features/
│   │   ├── auth/
│   │   │   ├── pages/
│   │   │   │   ├── login.tsx
│   │   │   │   └── forgot-password.tsx
│   │   │   ├── hooks/
│   │   │   │   └── use-auth.ts
│   │   │   └── components/
│   │   │       └── auth-guard.tsx
│   │   ├── employees/
│   │   │   ├── pages/
│   │   │   │   ├── employee-list.tsx
│   │   │   │   └── employee-detail.tsx
│   │   │   ├── hooks/
│   │   │   │   └── use-employees.ts
│   │   │   ├── components/
│   │   │   │   ├── employee-form.tsx
│   │   │   │   └── employee-table.tsx
│   │   │   └── schemas/
│   │   │       └── employee.schema.ts
│   │   ├── leaves/
│   │   │   ├── pages/
│   │   │   │   ├── my-leaves.tsx
│   │   │   │   └── leave-approval.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── use-leaves.ts
│   │   │   │   └── use-leave-balances.ts
│   │   │   ├── components/
│   │   │   │   ├── leave-request-form.tsx
│   │   │   │   └── leave-table.tsx
│   │   │   └── schemas/
│   │   │       └── leave.schema.ts
│   │   ├── wfh/
│   │   ├── holidays/
│   │   ├── events/
│   │   ├── announcements/
│   │   ├── calendar/
│   │   ├── notifications/
│   │   ├── profile/
│   │   └── settings/
│   ├── lib/
│   │   ├── supabase.ts              # Supabase client init
│   │   ├── utils.ts                 # Utility functions
│   │   └── constants.ts             # App-wide constants
│   ├── types/
│   │   ├── database.types.ts        # Supabase-generated types
│   │   └── index.ts                 # Shared type definitions
│   ├── hooks/
│   │   ├── use-realtime.ts          # Supabase realtime hook
│   │   └── use-notifications.ts     # Notification subscription
│   ├── styles/
│   │   └── globals.css              # Tailwind imports + custom tokens
│   ├── main.tsx                     # Entry point
│   └── vite-env.d.ts
├── supabase/
│   ├── migrations/                  # SQL migration files
│   │   ├── 001_create_employees.sql
│   │   ├── 002_create_holidays.sql
│   │   ├── 003_create_work_schedule.sql
│   │   ├── 004_create_leaves.sql
│   │   ├── 005_create_wfh.sql
│   │   ├── 006_create_events.sql
│   │   ├── 007_create_announcements.sql
│   │   └── 008_create_notifications.sql
│   ├── functions/
│   │   ├── create-employee/         # Edge Function: create auth user + employee record
│   │   └── send-notification/       # Edge Function: insert notification on events
│   └── seed.sql                     # Seed data (holidays, admin user, sample employees)
├── onpkg_docs/
│   └── prd.md                       # This document
├── .env.local                       # Supabase URL + anon key (gitignored)
├── .env.example                     # Template for env vars
├── index.html
├── vite.config.ts
├── tailwind.config.ts               # Tailwind v4 CSS-first (if needed)
├── tsconfig.json
├── components.json                  # shadcn/ui config
├── bun.lock
├── package.json
└── README.md
```

### 12.4 Environment Variables

```bash
# .env.example
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 12.5 Glossary

| Term | Definition |
| --- | --- |
| **Admin** | A user with the `admin` role; full system access |
| **Employee** | A user with the `employee` role; self-service access only |
| **RLS** | Row Level Security — PostgreSQL feature that restricts row access based on policies |
| **WFH** | Work From Home — an employee works remotely for the day |
| **Edge Function** | Server-side function running on Supabase's Deno-based edge runtime |
| **SPA** | Single Page Application — the entire app runs in the browser with client-side routing |
| **CL / SL / EL** | Casual Leave / Sick Leave / Emergency Leave |
| **P0 / P1 / P2** | Priority levels: Must Have / Should Have / Nice to Have |
| **LCP** | Largest Contentful Paint — Core Web Vital measuring load performance |
| **INP** | Interaction to Next Paint — Core Web Vital measuring responsiveness |
| **CLS** | Cumulative Layout Shift — Core Web Vital measuring visual stability |

---

> **Document Status**: This PRD is a living document. Changes should be tracked via version control (git), and significant scope changes require stakeholder approval before implementation begins.
>
> **Next Steps**: Upon approval of this PRD, proceed to Phase 1 (Foundation) per the release plan in §9.2.

---

*Last updated: 2026-07-03 · CelestiaLabs Engineering*
