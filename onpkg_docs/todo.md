# Eon8 ERP — Complete Implementation TODO

> **Project**: Eon8 ERP — Team Management / Employee Management System
> **Stack**: React 19 + Vite + TypeScript + Tailwind CSS v4 + shadcn/ui + Supabase + Zod
> **Timeline**: ~8 Weeks (flexible)
> **Last Updated**: 2026-07-03

---

## Progress Summary

| Phase | Description | Est. Time | Status |
|-------|-------------|-----------|--------|
| **Phase 0** | Project Setup & Scaffolding | 1 Day | ⬜ Not Started |
| **Phase 1** | Authentication & Layout | Week 1–2 | ⬜ Not Started |
| **Phase 2** | Employee Management | Week 2–3 | ⬜ Not Started |
| **Phase 3** | Calendar + Holidays + Working Days | Week 3–5 | ⬜ Not Started |
| **Phase 4** | Leave Management System | Week 5–6 | ⬜ Not Started |
| **Phase 5** | WFH + Events + Announcements + Dashboard | Week 6–7 | ⬜ Not Started |
| **Phase 6** | Notifications + Polish + Deployment | Week 7–8 | ⬜ Not Started |
| **Bonus** | Future Enhancements | Post-Launch | ⬜ Backlog |

---

## Phase 0: Project Setup & Scaffolding (Day 1)

> **Goal**: Get the project running locally with all tooling, dependencies, and base configuration in place.
> **Estimated Time**: 4–6 hours

### 0.1 — Project Scaffolding

- [ ] Scaffold project with onpkg:
  ```bash
  onpkg template use react-vite-tailwind --dir . --var project_name=eon8-erp
  ```
- [ ] Verify scaffold output — confirm `package.json`, `vite.config.ts`, `tsconfig.json`, `tailwind.config.ts` exist
- [ ] Remove any placeholder/demo files from the template (e.g., `src/App.css`, demo components)

### 0.2 — Core Dependencies

- [ ] Install UI framework and utilities:
  ```bash
  bun add @supabase/supabase-js @supabase/ssr
  bun add react-router-dom
  bun add react-hook-form @hookform/resolvers
  bun add zod
  bun add date-fns
  bun add react-big-calendar
  bun add lucide-react
  bun add clsx tailwind-merge
  bun add class-variance-authority
  bun add sonner
  bun add @tanstack/react-query
  bun add @tanstack/react-table
  ```
- [ ] Install dev dependencies:
  ```bash
  bun add -d @types/react-big-calendar
  bun add -d prettier prettier-plugin-tailwindcss
  bun add -d @types/node
  ```

### 0.3 — shadcn/ui Setup

- [ ] Initialize shadcn/ui:
  ```bash
  bunx shadcn@latest init
  ```
  - Style: Default
  - Base color: Slate
  - CSS variables: Yes
- [ ] Install all required shadcn/ui components:
  ```bash
  bunx shadcn@latest add button
  bunx shadcn@latest add input
  bunx shadcn@latest add label
  bunx shadcn@latest add card
  bunx shadcn@latest add dialog
  bunx shadcn@latest add dropdown-menu
  bunx shadcn@latest add avatar
  bunx shadcn@latest add badge
  bunx shadcn@latest add table
  bunx shadcn@latest add tabs
  bunx shadcn@latest add select
  bunx shadcn@latest add textarea
  bunx shadcn@latest add checkbox
  bunx shadcn@latest add switch
  bunx shadcn@latest add calendar
  bunx shadcn@latest add popover
  bunx shadcn@latest add tooltip
  bunx shadcn@latest add separator
  bunx shadcn@latest add skeleton
  bunx shadcn@latest add alert
  bunx shadcn@latest add alert-dialog
  bunx shadcn@latest add form
  bunx shadcn@latest add sheet
  bunx shadcn@latest add sidebar
  bunx shadcn@latest add breadcrumb
  bunx shadcn@latest add command
  bunx shadcn@latest add scroll-area
  bunx shadcn@latest add sonner
  bunx shadcn@latest add toggle
  bunx shadcn@latest add toggle-group
  bunx shadcn@latest add collapsible
  ```

### 0.4 — Supabase Setup

- [ ] Create a new Supabase project at [supabase.com](https://supabase.com)
  - Project name: `eon8-erp`
  - Region: Choose closest
  - Database password: Generate and store securely
- [ ] Initialize Supabase locally:
  ```bash
  bunx supabase init
  ```
- [ ] Start local Supabase:
  ```bash
  bunx supabase start
  ```
- [ ] Verify local Supabase is running — note the `API URL`, `anon key`, and `service_role key`
- [ ] Link to remote project:
  ```bash
  bunx supabase link --project-ref <your-project-ref>
  ```

### 0.5 — Environment Variables

- [ ] Create `src/lib/env.ts` — typed environment variable access:
  ```typescript
  export const env = {
    SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL as string,
    SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY as string,
  } as const;
  ```
- [ ] Create `.env.local`:
  ```env
  VITE_SUPABASE_URL=http://127.0.0.1:54321
  VITE_SUPABASE_ANON_KEY=<your-local-anon-key>
  ```
- [ ] Create `.env.example` (committed to git, no secrets):
  ```env
  VITE_SUPABASE_URL=
  VITE_SUPABASE_ANON_KEY=
  ```
- [ ] Add `.env.local` to `.gitignore`

### 0.6 — Tailwind CSS v4 Theme Configuration

- [ ] Configure `src/index.css` (or `app.css`) with Tailwind v4 theme:
  - Brand colors: Primary (Indigo-600), Secondary, Accent, Destructive, Muted
  - Status colors: Success (green), Warning (amber), Error (red), Info (blue)
  - Calendar colors: Holiday (red), Leave (yellow/amber), WFH (blue), Event (purple), Working (green)
  - Border radius tokens
  - Typography scale
- [ ] Set up Google Fonts — add Inter to `index.html`:
  ```html
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
  ```
- [ ] Configure font-family in Tailwind theme to use Inter

### 0.7 — Utility Setup

- [ ] Create `src/lib/utils.ts` — `cn()` merge utility (shadcn default):
  ```typescript
  import { clsx, type ClassValue } from "clsx";
  import { twMerge } from "tailwind-merge";
  export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
  }
  ```
- [ ] Create `src/lib/constants.ts` — app-wide constants (app name, roles enum, etc.)
- [ ] Create `src/lib/format.ts` — date/number formatters using `date-fns`
- [ ] Create `src/lib/query-client.ts` — TanStack Query client instance

### 0.8 — Project Configuration

- [ ] Create `onpkg.json` in project root:
  ```json
  {
    "name": "eon8-erp",
    "version": "0.1.0",
    "description": "Team Management / Employee Management System",
    "template": "react-vite-tailwind",
    "author": "CelestiALabs",
    "docs": "onpkg_docs/"
  }
  ```
- [ ] Create `.prettierrc`:
  ```json
  {
    "semi": true,
    "singleQuote": false,
    "tabWidth": 2,
    "trailingComma": "es5",
    "plugins": ["prettier-plugin-tailwindcss"]
  }
  ```
- [ ] Verify `tsconfig.json` has path aliases (`@/*` → `src/*`)
- [ ] Verify `vite.config.ts` has the matching path alias resolver

### 0.9 — Folder Structure Creation

- [ ] Create the full directory structure:
  ```bash
  mkdir -p src/components/{layout,common,guards,employees,profile,calendar,holidays,settings,leave,wfh,events,announcements,dashboard,notifications}
  mkdir -p src/pages/{auth,dashboard,employees,profile,calendar,holidays,settings,leave,wfh,events,announcements}
  mkdir -p src/hooks
  mkdir -p src/lib
  mkdir -p src/types
  mkdir -p src/validators
  mkdir -p src/providers
  mkdir -p supabase/migrations
  ```

### 0.10 — Git Initialization

- [ ] Initialize git:
  ```bash
  git init
  ```
- [ ] Review `.gitignore` — ensure it includes:
  ```
  node_modules/
  dist/
  .env.local
  .env.*.local
  .supabase/
  ```
- [ ] Stage all files:
  ```bash
  git add .
  ```
- [ ] First commit:
  ```bash
  git commit -m "chore: scaffold eon8-erp project with react-vite-tailwind, supabase, and shadcn/ui"
  ```
- [ ] Create remote repository on GitHub/GitLab
- [ ] Push to remote:
  ```bash
  git remote add origin <repo-url>
  git push -u origin main
  ```

### 0.11 — Smoke Test

- [ ] Run dev server and verify blank app loads:
  ```bash
  bun run dev
  ```
- [ ] Verify no TypeScript errors:
  ```bash
  bun run tsc --noEmit
  ```
- [ ] Verify build succeeds:
  ```bash
  bun run build
  ```

---

## Phase 1: Authentication & Layout (Week 1–2)

> **Goal**: Users can log in, see a sidebar-based dashboard layout, and navigate between pages. Admin vs. Employee roles enforced.
> **Estimated Time**: 8–12 days

### 1.1 — Database: Profiles & Auth

- [ ] Create migration file `supabase/migrations/001_profiles.sql`:
  ```sql
  -- Profiles table extending Supabase auth.users
  CREATE TYPE user_role AS ENUM ('admin', 'manager', 'employee');

  CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT NOT NULL DEFAULT '',
    avatar_url TEXT,
    phone TEXT,
    role user_role NOT NULL DEFAULT 'employee',
    department TEXT,
    designation TEXT,
    date_of_joining DATE,
    date_of_birth DATE,
    emergency_contact_name TEXT,
    emergency_contact_phone TEXT,
    address TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );
  ```
- [ ] Add RLS policies to the same migration (or `supabase/migrations/002_profiles_rls.sql`):
  ```sql
  ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

  -- Users can read all profiles (for directory)
  CREATE POLICY "profiles_select_all" ON profiles
    FOR SELECT USING (true);

  -- Users can update their own profile
  CREATE POLICY "profiles_update_own" ON profiles
    FOR UPDATE USING (auth.uid() = id);

  -- Only admins can insert profiles (invite flow)
  CREATE POLICY "profiles_insert_admin" ON profiles
    FOR INSERT WITH CHECK (
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
      OR NOT EXISTS (SELECT 1 FROM profiles) -- first user bootstrap
    );

  -- Only admins can delete profiles
  CREATE POLICY "profiles_delete_admin" ON profiles
    FOR DELETE USING (
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
    );
  ```
- [ ] Create trigger migration `supabase/migrations/003_profiles_trigger.sql`:
  ```sql
  -- Auto-create profile on signup
  CREATE OR REPLACE FUNCTION handle_new_user()
  RETURNS TRIGGER AS $$
  BEGIN
    INSERT INTO profiles (id, email, full_name)
    VALUES (
      NEW.id,
      NEW.email,
      COALESCE(NEW.raw_user_meta_data->>'full_name', '')
    );
    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql SECURITY DEFINER;

  CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();
  ```
- [ ] Create `updated_at` trigger `supabase/migrations/004_updated_at_trigger.sql`:
  ```sql
  CREATE OR REPLACE FUNCTION update_updated_at()
  RETURNS TRIGGER AS $$
  BEGIN
    NEW.updated_at = now();
    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql;

  CREATE TRIGGER profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  ```
- [ ] Run all migrations:
  ```bash
  bunx supabase db push
  ```
- [ ] Generate TypeScript types:
  ```bash
  bunx supabase gen types typescript --local > src/types/database.ts
  ```
- [ ] Verify types file is correct and contains `profiles` table definitions
- [ ] Git commit:
  ```bash
  git add supabase/ src/types/database.ts
  git commit -m "feat(db): add profiles table, RLS policies, and auth triggers"
  ```

### 1.2 — Supabase Client & Auth Types

- [ ] Create `src/lib/supabase.ts`:
  - Initialize Supabase client with `createClient<Database>()`
  - Export typed client instance
- [ ] Create `src/types/auth.ts`:
  - `LoginFormValues` type
  - `ForgotPasswordFormValues` type
  - `UserProfile` type (derived from database types)
  - `UserRole` type union: `'admin' | 'manager' | 'employee'`
  - `AuthState` type: `{ user: User | null; profile: UserProfile | null; isLoading: boolean }`

### 1.3 — Auth Provider & Hook

- [ ] Create `src/providers/AuthProvider.tsx`:
  - Create `AuthContext` with `React.createContext`
  - Wrap children with context provider
  - On mount: call `supabase.auth.getSession()` to restore session
  - Subscribe to `supabase.auth.onAuthStateChange()` for live updates
  - When auth state changes: fetch profile from `profiles` table
  - Expose: `user`, `profile`, `isLoading`, `signIn()`, `signOut()`, `resetPassword()`
  - Clean up subscription on unmount
- [ ] Create `src/hooks/useAuth.ts`:
  - `useAuth()` — consume AuthContext, throw if used outside provider
- [ ] Create `src/providers/QueryProvider.tsx`:
  - Wrap app with `QueryClientProvider` from `@tanstack/react-query`
  - Import query client from `src/lib/query-client.ts`
- [ ] Create `src/providers/AppProviders.tsx`:
  - Compose all providers: `QueryProvider` → `AuthProvider` → `children`
  - Wrap `<Toaster />` from sonner here

### 1.4 — Auth Validators (Zod)

- [ ] Create `src/validators/auth.ts`:
  - `loginSchema`: email (valid email), password (min 6 chars)
  - `forgotPasswordSchema`: email (valid email)
  - Export inferred TypeScript types from schemas

### 1.5 — Auth Pages

- [ ] Create `src/pages/auth/LoginPage.tsx`:
  - Centered card layout
  - App logo / "Eon8 ERP" branding at top
  - Email + password fields (react-hook-form + zod resolver)
  - "Sign In" button with loading state
  - "Forgot Password?" link
  - Error message display (invalid credentials, network error)
  - Redirect to `/dashboard` on successful login
- [ ] Create `src/pages/auth/ForgotPasswordPage.tsx`:
  - Centered card layout
  - Email input field
  - "Send Reset Link" button with loading state
  - Success message: "Check your email for a reset link"
  - "Back to Login" link

### 1.6 — Layout Components

- [ ] Create `src/components/layout/AuthLayout.tsx`:
  - Full-screen centered layout for auth pages
  - Optional background pattern or gradient
  - Renders `<Outlet />`
- [ ] Create `src/components/layout/DashboardLayout.tsx`:
  - Uses shadcn `SidebarProvider` + `SidebarTrigger`
  - Sidebar on left, content area on right
  - Header bar at top of content area
  - Renders `<Outlet />` inside content area
- [ ] Create `src/components/layout/AppSidebar.tsx`:
  - Uses shadcn `Sidebar` component
  - App logo/name at top
  - Navigation groups:
    - **Main**: Dashboard, Calendar
    - **People**: Employees
    - **Requests**: My Leaves, WFH Requests (visible to all)
    - **Admin**: Leave Approvals, Holidays, Events, Announcements, Work Schedule (visible to admin/manager)
  - Active state highlighting based on current route
  - Collapsible on mobile
- [ ] Create `src/components/layout/SidebarNavItem.tsx`:
  - Icon + label + optional badge (e.g., pending count)
  - Active state via `useLocation()` from react-router
  - `NavLink` wrapper
- [ ] Create `src/components/layout/AppHeader.tsx`:
  - Sidebar toggle button (mobile)
  - Breadcrumbs (center/left)
  - Right side: notification bell, user menu
- [ ] Create `src/components/layout/UserMenu.tsx`:
  - Avatar + name in trigger
  - Dropdown items: "My Profile", "Settings", separator, "Sign Out"
  - Sign out calls `signOut()` from auth context
- [ ] Create `src/components/layout/NotificationBell.tsx` (placeholder):
  - Bell icon from lucide-react
  - Unread count badge (hardcoded 0 for now)
  - Click opens notification panel (placeholder, built in Phase 6)
- [ ] Create `src/components/layout/Breadcrumbs.tsx`:
  - Uses shadcn `Breadcrumb` component
  - Auto-generate from current route path
  - Clickable segments

### 1.7 — Routing & Guards

- [ ] Create `src/lib/routes.ts` — route path constants:
  ```typescript
  export const ROUTES = {
    LOGIN: "/auth/login",
    FORGOT_PASSWORD: "/auth/forgot-password",
    DASHBOARD: "/dashboard",
    EMPLOYEES: "/employees",
    EMPLOYEE_DETAIL: "/employees/:id",
    PROFILE: "/profile",
    CALENDAR: "/calendar",
    HOLIDAYS: "/holidays",
    WORK_SCHEDULE: "/settings/work-schedule",
    MY_LEAVES: "/leaves",
    LEAVE_APPROVALS: "/leaves/approvals",
    WFH: "/wfh",
    EVENTS: "/events",
    ANNOUNCEMENTS: "/announcements",
  } as const;
  ```
- [ ] Create `src/components/guards/AuthGuard.tsx`:
  - If loading: show full-page spinner
  - If not authenticated: redirect to `/auth/login`
  - If authenticated: render `<Outlet />`
- [ ] Create `src/components/guards/AdminGuard.tsx`:
  - If profile role is not `admin` or `manager`: redirect to `/dashboard`
  - Otherwise: render `<Outlet />`
- [ ] Create `src/components/guards/GuestGuard.tsx`:
  - If authenticated: redirect to `/dashboard`
  - Otherwise: render `<Outlet />` (for login/forgot-password pages)
- [ ] Update `src/App.tsx` — full route configuration:
  ```
  <Routes>
    {/* Guest routes */}
    <Route element={<GuestGuard />}>
      <Route element={<AuthLayout />}>
        <Route path="/auth/login" element={<LoginPage />} />
        <Route path="/auth/forgot-password" element={<ForgotPasswordPage />} />
      </Route>
    </Route>

    {/* Authenticated routes */}
    <Route element={<AuthGuard />}>
      <Route element={<DashboardLayout />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/employees" element={<EmployeeListPage />} />
        <Route path="/employees/:id" element={<EmployeeDetailPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/leaves" element={<MyLeavesPage />} />
        <Route path="/wfh" element={<WfhPage />} />
        <Route path="/events" element={<EventListPage />} />
        <Route path="/announcements" element={<AnnouncementsPage />} />

        {/* Admin-only routes */}
        <Route element={<AdminGuard />}>
          <Route path="/holidays" element={<HolidayListPage />} />
          <Route path="/leaves/approvals" element={<LeaveApprovalsPage />} />
          <Route path="/settings/work-schedule" element={<WorkSchedulePage />} />
        </Route>
      </Route>
    </Route>

    {/* Fallback */}
    <Route path="/" element={<Navigate to="/dashboard" />} />
    <Route path="*" element={<NotFoundPage />} />
  </Routes>
  ```
- [ ] Update `src/main.tsx` — wrap `<App />` with `<BrowserRouter>` and `<AppProviders>`

### 1.8 — Common Reusable Components

- [ ] Create `src/components/common/LoadingSpinner.tsx`:
  - Centered spinner with optional `size` prop (`sm`, `md`, `lg`)
  - Uses CSS animation or lucide `Loader2` icon
- [ ] Create `src/components/common/LoadingSkeleton.tsx`:
  - Wrapper around shadcn `Skeleton` for consistent page-level loading
  - Variants: `table`, `card`, `form`, `profile`
- [ ] Create `src/components/common/FullPageLoader.tsx`:
  - Full viewport centered spinner (used by guards while loading)
- [ ] Create `src/components/common/EmptyState.tsx`:
  - Icon + title + description + optional action button
  - Props: `icon`, `title`, `description`, `actionLabel`, `onAction`
- [ ] Create `src/components/common/ErrorBoundary.tsx`:
  - React Error Boundary class component
  - Fallback UI: "Something went wrong" + retry button
- [ ] Create `src/components/common/PageHeader.tsx`:
  - Title + optional description + optional action buttons (top-right)
  - Consistent spacing and typography
- [ ] Create `src/components/common/ConfirmDialog.tsx`:
  - Uses shadcn `AlertDialog`
  - Props: `title`, `description`, `confirmLabel`, `onConfirm`, `destructive`
- [ ] Create `src/components/common/StatusBadge.tsx`:
  - Maps status strings to colored badges
  - Variants: `pending` (yellow), `approved` (green), `rejected` (red), `cancelled` (gray)
- [ ] Create `src/components/common/DataTable.tsx`:
  - Generic wrapper around `@tanstack/react-table` + shadcn `Table`
  - Supports: sorting, pagination, search, column visibility
  - Reused across employees, holidays, leaves, etc.
- [ ] Create `src/components/common/SearchInput.tsx`:
  - Search icon + input + clear button
  - Debounced `onChange` (300ms)
- [ ] Create `src/pages/NotFoundPage.tsx`:
  - 404 page with illustration and "Go Home" button

### 1.9 — Testing (Phase 1)

- [ ] Test: Login with valid credentials → redirects to `/dashboard`
- [ ] Test: Login with invalid credentials → shows error message
- [ ] Test: Forgot password → sends email, shows success
- [ ] Test: Unauthenticated user visiting `/dashboard` → redirects to `/auth/login`
- [ ] Test: Authenticated user visiting `/auth/login` → redirects to `/dashboard`
- [ ] Test: Sidebar navigation — all links work
- [ ] Test: Sidebar collapses on mobile viewport
- [ ] Test: User menu dropdown — profile link, sign out
- [ ] Test: Admin user sees admin nav items; employee does not
- [ ] Test: Employee visiting admin route → redirected to `/dashboard`
- [ ] Test: Breadcrumbs update correctly on navigation
- [ ] Test: Page header renders correctly on each page
- [ ] Test: 404 page renders for unknown routes

### 1.10 — Git Checkpoint

- [ ] Git commit:
  ```bash
  git add .
  git commit -m "feat(auth): complete authentication, layout, and routing system"
  ```

---

## Phase 2: Employee Management (Week 2–3)

> **Goal**: Admin can view/add/edit employees. All users can view the employee directory and edit their own profile.
> **Estimated Time**: 6–10 days

### 2.1 — Database: Storage for Avatars

- [ ] Create migration `supabase/migrations/005_avatar_storage.sql`:
  ```sql
  -- Create storage bucket for avatars
  INSERT INTO storage.buckets (id, name, public)
  VALUES ('avatars', 'avatars', true);

  -- Anyone authenticated can upload their own avatar
  CREATE POLICY "avatars_upload" ON storage.objects
    FOR INSERT WITH CHECK (
      bucket_id = 'avatars' AND
      auth.uid()::text = (storage.foldername(name))[1]
    );

  -- Anyone can view avatars (public bucket)
  CREATE POLICY "avatars_select" ON storage.objects
    FOR SELECT USING (bucket_id = 'avatars');

  -- Users can update their own avatar
  CREATE POLICY "avatars_update" ON storage.objects
    FOR UPDATE USING (
      bucket_id = 'avatars' AND
      auth.uid()::text = (storage.foldername(name))[1]
    );

  -- Users can delete their own avatar
  CREATE POLICY "avatars_delete" ON storage.objects
    FOR DELETE USING (
      bucket_id = 'avatars' AND
      auth.uid()::text = (storage.foldername(name))[1]
    );
  ```
- [ ] Run migration:
  ```bash
  bunx supabase db push
  ```
- [ ] Regenerate types:
  ```bash
  bunx supabase gen types typescript --local > src/types/database.ts
  ```
- [ ] Git commit:
  ```bash
  git add supabase/ src/types/database.ts
  git commit -m "feat(db): add avatar storage bucket and RLS policies"
  ```

### 2.2 — Types & Validators

- [ ] Create `src/types/employee.ts`:
  - `Employee` type (derived from profiles table)
  - `EmployeeListItem` type (subset for table display)
  - `EmployeeFilters` type: `{ search: string; department: string; role: UserRole | 'all'; status: 'active' | 'inactive' | 'all' }`
  - `EmployeeSortField` type
- [ ] Create `src/validators/employee.ts`:
  - `createEmployeeSchema`: full_name (required), email (valid email), role, department, designation, phone, date_of_joining, date_of_birth
  - `updateEmployeeSchema`: partial of create, with `id` required
  - `updateProfileSchema`: personal info fields
  - `emergencyContactSchema`: name (required), phone (required)
  - Export inferred TypeScript types

### 2.3 — Hooks

- [ ] Create `src/hooks/useEmployees.ts`:
  - `useEmployees(filters)` — TanStack Query: fetch paginated/filtered employee list
  - `useEmployee(id)` — TanStack Query: fetch single employee by ID
  - `useCreateEmployee()` — TanStack Mutation: insert into profiles (admin only)
  - `useUpdateEmployee()` — TanStack Mutation: update profile
  - `useToggleEmployeeStatus(id)` — TanStack Mutation: activate/deactivate
  - All mutations invalidate `['employees']` query on success
  - Toast notifications on success/error via sonner
- [ ] Create `src/hooks/useProfile.ts`:
  - `useMyProfile()` — fetch current user's profile
  - `useUpdateMyProfile()` — mutation to update own profile
- [ ] Create `src/hooks/useAvatarUpload.ts`:
  - `useAvatarUpload()` — upload file to Supabase Storage `avatars` bucket
  - Returns: `upload(file)`, `isUploading`, `error`
  - On success: update profile `avatar_url` field
  - Generate public URL from storage

### 2.4 — Pages

- [ ] Create `src/pages/employees/EmployeeListPage.tsx`:
  - Page header: "Employees" + "Add Employee" button (admin only)
  - Search bar + department filter + role filter + status filter
  - `DataTable` with columns: Avatar, Name, Email, Department, Designation, Role, Status, Actions
  - Actions dropdown: View, Edit (admin), Deactivate/Activate (admin)
  - Pagination controls
  - Empty state when no employees match filters
  - Loading skeleton while fetching
- [ ] Create `src/pages/employees/EmployeeDetailPage.tsx`:
  - Fetches employee by `id` param
  - Header: avatar + name + role badge + department
  - Tabs: "Personal Info", "Employment", "Emergency Contact"
  - Personal Info tab: email, phone, date of birth, address
  - Employment tab: department, designation, role, date of joining, status
  - Emergency Contact tab: name, phone
  - Edit button (admin only) → opens edit dialog
  - Back button to employee list
  - Loading skeleton while fetching
  - 404 state if employee not found
- [ ] Create `src/pages/profile/ProfilePage.tsx`:
  - Header: "My Profile"
  - Avatar with upload button
  - Tabs: "Personal Info", "Emergency Contact"
  - Personal Info form: full_name, phone, date_of_birth, address (editable)
  - Employment info displayed read-only: department, designation, role, date_of_joining
  - Emergency Contact form: name, phone (editable)
  - Save button per tab with loading state

### 2.5 — Components

- [ ] Create `src/components/employees/EmployeeTable.tsx`:
  - Uses generic `DataTable`
  - Defines column configuration
  - Avatar cell: small avatar + name
  - Status cell: active/inactive badge
  - Role cell: role badge with color
  - Actions cell: dropdown menu
- [ ] Create `src/components/employees/EmployeeFilters.tsx`:
  - Search input (debounced)
  - Department select (populated from distinct values)
  - Role select: All, Admin, Manager, Employee
  - Status select: All, Active, Inactive
  - "Clear Filters" button
- [ ] Create `src/components/employees/EmployeeCard.tsx`:
  - Card view alternative to table (for mobile/grid view)
  - Avatar, name, department, designation, role badge
- [ ] Create `src/components/employees/AddEmployeeDialog.tsx`:
  - Uses shadcn `Dialog`
  - Full employee form (react-hook-form + zod)
  - Fields: full_name, email, phone, role (select), department (input), designation, date_of_joining (date picker), date_of_birth (date picker)
  - Note: password is set via Supabase invite/magic link
  - Submit → calls `useCreateEmployee` mutation
  - Close on success
- [ ] Create `src/components/employees/EditEmployeeDialog.tsx`:
  - Pre-populated form with existing employee data
  - Same fields as Add, minus email (read-only)
  - Submit → calls `useUpdateEmployee` mutation
  - Close on success
- [ ] Create `src/components/employees/EmployeeForm.tsx`:
  - Shared form component used by both Add and Edit dialogs
  - All form fields with validation errors displayed inline
  - Responsive grid layout (2 columns on desktop, 1 on mobile)
- [ ] Create `src/components/profile/AvatarUpload.tsx`:
  - Current avatar display (or initials fallback)
  - "Change Photo" button → file input (accept: image/*)
  - Preview before upload
  - Upload progress indicator
  - Remove photo option
  - Max file size validation (2MB)
- [ ] Create `src/components/profile/PersonalInfoForm.tsx`:
  - Form fields: full_name, phone, date_of_birth, address
  - Read-only display: email
  - Save button with loading state
  - Success toast on save
- [ ] Create `src/components/profile/EmergencyContactForm.tsx`:
  - Form fields: emergency_contact_name, emergency_contact_phone
  - Save button
  - Success toast on save

### 2.6 — Testing (Phase 2)

- [ ] Test: Employee list page loads with data
- [ ] Test: Search filters employees by name/email
- [ ] Test: Department filter works
- [ ] Test: Role filter works
- [ ] Test: Status filter works
- [ ] Test: Add employee dialog opens, validates, and submits
- [ ] Test: Employee appears in list after creation
- [ ] Test: Employee detail page loads correct data
- [ ] Test: Edit employee updates data and shows in list
- [ ] Test: Deactivate employee changes status badge
- [ ] Test: Profile page loads current user's data
- [ ] Test: Avatar upload works (preview, upload, display)
- [ ] Test: Personal info form saves changes
- [ ] Test: Emergency contact form saves changes
- [ ] Test: Non-admin cannot see Add/Edit/Deactivate controls
- [ ] Test: Pagination works when >10 employees

### 2.7 — Git Checkpoint

- [ ] Git commit:
  ```bash
  git add .
  git commit -m "feat(employees): complete employee management and profile pages"
  ```

---

## Phase 3: Calendar + Holidays + Working Days (Week 3–5)

> **Goal**: A unified calendar view showing holidays (red), working/non-working days, and events. Admin can manage holidays and work schedules.
> **Estimated Time**: 8–12 days

### 3.1 — Database: Holidays, Work Schedule, Date Overrides

- [ ] Create migration `supabase/migrations/006_holidays.sql`:
  ```sql
  CREATE TABLE holidays (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    date DATE NOT NULL,
    description TEXT,
    is_optional BOOLEAN NOT NULL DEFAULT false,
    created_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(date)
  );

  ALTER TABLE holidays ENABLE ROW LEVEL SECURITY;

  CREATE POLICY "holidays_select_all" ON holidays
    FOR SELECT USING (true);

  CREATE POLICY "holidays_insert_admin" ON holidays
    FOR INSERT WITH CHECK (
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
    );

  CREATE POLICY "holidays_update_admin" ON holidays
    FOR UPDATE USING (
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
    );

  CREATE POLICY "holidays_delete_admin" ON holidays
    FOR DELETE USING (
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
    );

  CREATE TRIGGER holidays_updated_at
    BEFORE UPDATE ON holidays
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  ```
- [ ] Create migration `supabase/migrations/007_work_schedule.sql`:
  ```sql
  CREATE TABLE work_schedule (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sun, 6=Sat
    is_working_day BOOLEAN NOT NULL DEFAULT true,
    start_time TIME DEFAULT '09:00',
    end_time TIME DEFAULT '18:00',
    updated_by UUID REFERENCES profiles(id),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(day_of_week)
  );

  ALTER TABLE work_schedule ENABLE ROW LEVEL SECURITY;

  CREATE POLICY "work_schedule_select_all" ON work_schedule
    FOR SELECT USING (true);

  CREATE POLICY "work_schedule_update_admin" ON work_schedule
    FOR UPDATE USING (
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
    );

  -- Seed default schedule (Mon-Fri working, Sat-Sun off)
  INSERT INTO work_schedule (day_of_week, is_working_day) VALUES
    (0, false), -- Sunday
    (1, true),  -- Monday
    (2, true),  -- Tuesday
    (3, true),  -- Wednesday
    (4, true),  -- Thursday
    (5, true),  -- Friday
    (6, false); -- Saturday
  ```
- [ ] Create migration `supabase/migrations/008_date_overrides.sql`:
  ```sql
  -- Override specific dates (e.g., make a Saturday a working day, or vice versa)
  CREATE TABLE date_overrides (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    date DATE NOT NULL UNIQUE,
    is_working_day BOOLEAN NOT NULL,
    reason TEXT,
    created_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  ALTER TABLE date_overrides ENABLE ROW LEVEL SECURITY;

  CREATE POLICY "date_overrides_select_all" ON date_overrides
    FOR SELECT USING (true);

  CREATE POLICY "date_overrides_insert_admin" ON date_overrides
    FOR INSERT WITH CHECK (
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
    );

  CREATE POLICY "date_overrides_update_admin" ON date_overrides
    FOR UPDATE USING (
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
    );

  CREATE POLICY "date_overrides_delete_admin" ON date_overrides
    FOR DELETE USING (
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
    );
  ```
- [ ] Run all migrations:
  ```bash
  bunx supabase db push
  ```
- [ ] Regenerate types:
  ```bash
  bunx supabase gen types typescript --local > src/types/database.ts
  ```
- [ ] Git commit:
  ```bash
  git add supabase/ src/types/database.ts
  git commit -m "feat(db): add holidays, work_schedule, and date_overrides tables"
  ```

### 3.2 — Types & Validators

- [ ] Create `src/types/calendar.ts`:
  - `CalendarEvent` type: `{ id, title, start, end, type, color, metadata }`
  - `CalendarEventType`: `'holiday' | 'leave' | 'wfh' | 'event' | 'birthday'`
  - `CalendarViewMode`: `'month' | 'week' | 'day' | 'agenda'`
  - `DayInfo` type: `{ date, isWorkingDay, isHoliday, events }`
- [ ] Create `src/types/holiday.ts`:
  - `Holiday` type (from database)
  - `HolidayListItem` type
- [ ] Create `src/types/workSchedule.ts`:
  - `WorkScheduleDay` type
  - `DateOverride` type
- [ ] Create `src/validators/holiday.ts`:
  - `createHolidaySchema`: name (required, min 2), date (required), description (optional), is_optional (boolean)
  - `updateHolidaySchema`: extends create with `id` required
- [ ] Create `src/validators/workSchedule.ts`:
  - `updateWorkScheduleSchema`: day_of_week, is_working_day, start_time, end_time
  - `createDateOverrideSchema`: date (required), is_working_day (required), reason (optional)

### 3.3 — Hooks

- [ ] Create `src/hooks/useHolidays.ts`:
  - `useHolidays(year?)` — fetch holidays for a given year
  - `useCreateHoliday()` — mutation
  - `useUpdateHoliday()` — mutation
  - `useDeleteHoliday()` — mutation
  - Invalidate `['holidays']` on success
- [ ] Create `src/hooks/useWorkSchedule.ts`:
  - `useWorkSchedule()` — fetch all 7 days config
  - `useUpdateWorkSchedule()` — mutation to toggle a day on/off
  - Invalidate `['work-schedule']` on success
- [ ] Create `src/hooks/useDateOverrides.ts`:
  - `useDateOverrides(year?)` — fetch overrides for a year
  - `useCreateDateOverride()` — mutation
  - `useDeleteDateOverride()` — mutation
  - Invalidate `['date-overrides']` on success
- [ ] Create `src/hooks/useCalendarEvents.ts`:
  - `useCalendarEvents(startDate, endDate)` — aggregate query:
    1. Fetch holidays in range → map to red calendar events
    2. Fetch leaves (approved) in range → map to yellow/amber events
    3. Fetch WFH (approved) in range → map to blue events
    4. Fetch events in range → map to purple events
    5. Fetch employee birthdays in range → map to pink events
    6. Merge all into single `CalendarEvent[]` array
  - `useIsWorkingDay(date)` — check work_schedule + date_overrides + holidays

### 3.4 — Pages

- [ ] Create `src/pages/calendar/CalendarPage.tsx`:
  - Page header: "Calendar" + view mode toggle (Month/Week/Day/Agenda)
  - Calendar legend component showing color codes
  - React Big Calendar with custom styling
  - Fetch events for visible date range (update on navigation)
  - Click on event → opens detail popover
  - Click on day → opens day detail dialog
  - Non-working days: light gray background
  - Holidays: red marker/highlight
  - Today: highlighted border
  - Loading state while fetching events
- [ ] Create `src/pages/holidays/HolidayListPage.tsx`:
  - Page header: "Holidays" + year selector + "Add Holiday" button (admin)
  - Data table: Date, Name, Description, Optional (badge), Actions
  - Sort by date (ascending by default)
  - Actions: Edit, Delete (admin only)
  - Past holidays visually dimmed
  - Total count display: "12 holidays in 2026"
  - Empty state for years with no holidays
- [ ] Create `src/pages/settings/WorkSchedulePage.tsx` (admin only):
  - Page header: "Work Schedule"
  - Section 1: Weekly Schedule
    - 7 toggle rows (Sunday–Saturday)
    - Each row: Day name + Working Day toggle + Start/End time inputs
    - Save button
  - Section 2: Date Overrides
    - Table: Date, Override Type (Working/Non-working), Reason, Actions
    - "Add Override" button
    - Delete action
  - Info note: "Date overrides take precedence over the weekly schedule"

### 3.5 — Components

- [ ] Create `src/components/calendar/CalendarView.tsx`:
  - Wrapper around `react-big-calendar`
  - Custom `dateFnsLocalizer` configuration
  - Custom event styling (color by event type)
  - Custom day cell styling (gray for non-working, red tint for holidays)
  - Responsive: calendar on desktop, agenda on mobile
  - Props: `events`, `onEventClick`, `onDayClick`, `onNavigate`, `view`, `onViewChange`
- [ ] Create `src/components/calendar/CalendarToolbar.tsx`:
  - Custom toolbar replacing react-big-calendar default
  - Navigation: Previous / Today / Next buttons
  - Current month/year display
  - View mode buttons: Month, Week, Day, Agenda
  - Styled with shadcn button/toggle components
- [ ] Create `src/components/calendar/CalendarLegend.tsx`:
  - Horizontal row of color-labeled items:
    - 🔴 Holiday | 🟡 Leave | 🔵 WFH | 🟣 Event | 🩷 Birthday
  - Toggleable: click to show/hide event types on calendar
- [ ] Create `src/components/calendar/DayDetailDialog.tsx`:
  - Opens when clicking a day cell
  - Shows date + day of week
  - Indicates: Working Day / Non-working Day / Holiday
  - Lists all events on that day
  - Quick action buttons: "Apply Leave", "Request WFH" (if working day)
- [ ] Create `src/components/calendar/EventPopover.tsx`:
  - Opens when clicking an event on the calendar
  - Shows: event type icon, title, date/time, description
  - Different layout per event type
  - Link to full detail page where applicable
- [ ] Create `src/components/holidays/HolidayTable.tsx`:
  - Uses generic `DataTable`
  - Columns: Date (formatted), Day of Week, Name, Description, Optional badge, Actions
  - Row highlighting: past holidays dimmed, upcoming holidays normal
- [ ] Create `src/components/holidays/HolidayForm.tsx`:
  - Form fields: name, date (date picker), description (textarea), is_optional (checkbox)
  - Validation via zod resolver
  - Used in both Add and Edit dialogs
- [ ] Create `src/components/holidays/AddHolidayDialog.tsx`:
  - Dialog with HolidayForm
  - Submit → `useCreateHoliday` mutation
  - Close on success, toast notification
- [ ] Create `src/components/holidays/EditHolidayDialog.tsx`:
  - Dialog with HolidayForm, pre-populated
  - Submit → `useUpdateHoliday` mutation
  - Close on success, toast notification
- [ ] Create `src/components/settings/WeekdayToggle.tsx`:
  - Single row component: day label + switch toggle + time inputs
  - Disabled time inputs when `is_working_day` is false
  - Used 7 times in WorkSchedulePage
- [ ] Create `src/components/settings/DateOverrideTable.tsx`:
  - Table with columns: Date, Type (Working/Non-working badge), Reason, Delete action
  - Sort by date
- [ ] Create `src/components/settings/AddDateOverrideDialog.tsx`:
  - Dialog with: date picker, working day toggle, reason input
  - Validation: date cannot be a holiday, date cannot be in the past
  - Submit → `useCreateDateOverride` mutation

### 3.6 — Testing (Phase 3)

- [ ] Test: Calendar loads and displays current month
- [ ] Test: Calendar navigation (prev/next month, today button)
- [ ] Test: View mode switching (month/week/day/agenda)
- [ ] Test: Holidays appear as red events on calendar
- [ ] Test: Non-working days have gray background
- [ ] Test: Clicking an event opens popover with details
- [ ] Test: Clicking a day opens detail dialog
- [ ] Test: Holiday list page shows all holidays for selected year
- [ ] Test: Add holiday creates and appears in list + calendar
- [ ] Test: Edit holiday updates correctly
- [ ] Test: Delete holiday removes from list + calendar
- [ ] Test: Work schedule page shows all 7 days
- [ ] Test: Toggling a day off/on saves correctly
- [ ] Test: Date override creation works
- [ ] Test: Date override is reflected on calendar
- [ ] Test: Delete date override removes it
- [ ] Test: Calendar legend toggles event type visibility
- [ ] Test: Duplicate holiday date is rejected

### 3.7 — Git Checkpoint

- [ ] Git commit:
  ```bash
  git add .
  git commit -m "feat(calendar): complete calendar, holidays, and work schedule system"
  ```

---

## Phase 4: Leave Management System (Week 5–6)

> **Goal**: Employees can apply for leaves. Admins/managers can approve/reject. Leave balances are tracked. Approved leaves appear on the calendar.
> **Estimated Time**: 8–10 days

### 4.1 — Database: Leave Requests & Balances

- [ ] Create migration `supabase/migrations/009_leave_types.sql`:
  ```sql
  CREATE TYPE leave_type AS ENUM ('casual', 'sick', 'earned', 'unpaid', 'maternity', 'paternity', 'compensatory');
  CREATE TYPE leave_status AS ENUM ('pending', 'approved', 'rejected', 'cancelled');
  ```
- [ ] Create migration `supabase/migrations/010_leave_balances.sql`:
  ```sql
  CREATE TABLE leave_balances (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    leave_type leave_type NOT NULL,
    year INTEGER NOT NULL,
    total_days NUMERIC(4,1) NOT NULL DEFAULT 0,
    used_days NUMERIC(4,1) NOT NULL DEFAULT 0,
    remaining_days NUMERIC(4,1) GENERATED ALWAYS AS (total_days - used_days) STORED,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(employee_id, leave_type, year)
  );

  ALTER TABLE leave_balances ENABLE ROW LEVEL SECURITY;

  CREATE POLICY "leave_balances_select_own" ON leave_balances
    FOR SELECT USING (
      employee_id = auth.uid()
      OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
    );

  CREATE POLICY "leave_balances_manage_admin" ON leave_balances
    FOR ALL USING (
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin')
    );

  CREATE TRIGGER leave_balances_updated_at
    BEFORE UPDATE ON leave_balances
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  ```
- [ ] Create migration `supabase/migrations/011_leave_requests.sql`:
  ```sql
  CREATE TABLE leave_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    leave_type leave_type NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days NUMERIC(4,1) NOT NULL,
    reason TEXT,
    status leave_status NOT NULL DEFAULT 'pending',
    reviewed_by UUID REFERENCES profiles(id),
    reviewed_at TIMESTAMPTZ,
    review_comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (end_date >= start_date)
  );

  ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;

  -- Employees can see their own leaves
  CREATE POLICY "leave_requests_select_own" ON leave_requests
    FOR SELECT USING (
      employee_id = auth.uid()
      OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
    );

  -- Employees can insert their own leave requests
  CREATE POLICY "leave_requests_insert_own" ON leave_requests
    FOR INSERT WITH CHECK (employee_id = auth.uid());

  -- Employees can cancel their own pending leaves
  CREATE POLICY "leave_requests_update_own" ON leave_requests
    FOR UPDATE USING (
      (employee_id = auth.uid() AND status = 'pending')
      OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
    );

  CREATE TRIGGER leave_requests_updated_at
    BEFORE UPDATE ON leave_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  ```
- [ ] Create migration `supabase/migrations/012_leave_approval_function.sql`:
  ```sql
  -- Function to handle leave approval (update balance)
  CREATE OR REPLACE FUNCTION handle_leave_status_change()
  RETURNS TRIGGER AS $$
  BEGIN
    -- When leave is approved: increment used_days
    IF NEW.status = 'approved' AND OLD.status = 'pending' THEN
      UPDATE leave_balances
      SET used_days = used_days + NEW.total_days
      WHERE employee_id = NEW.employee_id
        AND leave_type = NEW.leave_type
        AND year = EXTRACT(YEAR FROM NEW.start_date);
    END IF;

    -- When approved leave is cancelled: decrement used_days
    IF NEW.status = 'cancelled' AND OLD.status = 'approved' THEN
      UPDATE leave_balances
      SET used_days = used_days - OLD.total_days
      WHERE employee_id = OLD.employee_id
        AND leave_type = OLD.leave_type
        AND year = EXTRACT(YEAR FROM OLD.start_date);
    END IF;

    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql SECURITY DEFINER;

  CREATE TRIGGER on_leave_status_change
    AFTER UPDATE OF status ON leave_requests
    FOR EACH ROW EXECUTE FUNCTION handle_leave_status_change();
  ```
- [ ] Create migration `supabase/migrations/013_seed_leave_balances.sql`:
  ```sql
  -- Function to seed leave balances for a new year
  CREATE OR REPLACE FUNCTION seed_leave_balances_for_user(user_id UUID, target_year INTEGER)
  RETURNS VOID AS $$
  BEGIN
    INSERT INTO leave_balances (employee_id, leave_type, year, total_days)
    VALUES
      (user_id, 'casual', target_year, 12),
      (user_id, 'sick', target_year, 12),
      (user_id, 'earned', target_year, 15),
      (user_id, 'unpaid', target_year, 365)
    ON CONFLICT (employee_id, leave_type, year) DO NOTHING;
  END;
  $$ LANGUAGE plpgsql SECURITY DEFINER;
  ```
- [ ] Run all migrations:
  ```bash
  bunx supabase db push
  ```
- [ ] Regenerate types:
  ```bash
  bunx supabase gen types typescript --local > src/types/database.ts
  ```
- [ ] Git commit:
  ```bash
  git add supabase/ src/types/database.ts
  git commit -m "feat(db): add leave requests, balances, and approval logic"
  ```

### 4.2 — Types & Validators

- [ ] Create `src/types/leave.ts`:
  - `LeaveType` type: `'casual' | 'sick' | 'earned' | 'unpaid' | 'maternity' | 'paternity' | 'compensatory'`
  - `LeaveStatus` type: `'pending' | 'approved' | 'rejected' | 'cancelled'`
  - `LeaveRequest` type (from database, joined with employee name)
  - `LeaveBalance` type
  - `LeaveRequestFilters`: `{ status, leaveType, dateRange }`
- [ ] Create `src/validators/leave.ts`:
  - `applyLeaveSchema`: leave_type (required), start_date (required, not in past), end_date (required, >= start_date), reason (optional, max 500 chars)
  - `reviewLeaveSchema`: status ('approved' | 'rejected'), review_comment (optional)
  - Custom validation: end_date >= start_date
  - Export inferred types

### 4.3 — Hooks

- [ ] Create `src/hooks/useLeaves.ts`:
  - `useMyLeaves(filters?)` — fetch current user's leave requests
  - `useAllLeaveRequests(filters?)` — fetch all leave requests (admin/manager)
  - `usePendingLeaveCount()` — count of pending requests (for sidebar badge)
  - `useApplyLeave()` — mutation: insert leave request, validate against balance
  - `useReviewLeave()` — mutation: approve/reject, update reviewed_by and reviewed_at
  - `useCancelLeave()` — mutation: cancel own pending leave
  - All mutations invalidate relevant queries + show toast
- [ ] Create `src/hooks/useLeaveBalance.ts`:
  - `useMyLeaveBalance(year?)` — fetch current user's balances
  - `useEmployeeLeaveBalance(employeeId, year?)` — fetch specific employee's balances (admin)
  - `useInitLeaveBalance()` — mutation: seed balances for an employee for current year
- [ ] Create `src/hooks/useLeaveCalculation.ts`:
  - `useCalculateLeaveDays(startDate, endDate)` — calculate working days between two dates
  - Exclude weekends (based on work_schedule)
  - Exclude holidays
  - Include date_overrides
  - Returns: `{ totalDays, workingDays, holidays, weekends }`

### 4.4 — Pages

- [ ] Create `src/pages/leave/MyLeavesPage.tsx`:
  - Page header: "My Leaves" + "Apply Leave" button
  - Leave balance cards row at top (casual, sick, earned — showing used/total)
  - Tabs: "All" | "Pending" | "Approved" | "Rejected" | "Cancelled"
  - Leave request list (cards on mobile, table on desktop)
  - Each request shows: type, dates, days count, status badge, reason
  - Pending requests: "Cancel" action
  - Empty state per tab
  - Loading skeleton
- [ ] Create `src/pages/leave/LeaveApprovalsPage.tsx` (admin/manager):
  - Page header: "Leave Approvals" + pending count badge
  - Tabs: "Pending" | "Approved" | "Rejected" | "All"
  - Table: Employee Name, Leave Type, Dates, Days, Reason, Status, Actions
  - Pending tab: "Approve" and "Reject" action buttons per row
  - Bulk approve: checkbox selection + "Approve Selected" button
  - Filter by: employee, leave type, date range
  - Click on row → expands to show full details

### 4.5 — Components

- [ ] Create `src/components/leave/ApplyLeaveDialog.tsx`:
  - Dialog with LeaveRequestForm
  - Pre-check: show remaining balance for selected leave type
  - Warn if insufficient balance
  - Date picker for start and end dates
  - Auto-calculate working days (exclude weekends/holidays)
  - Display: "X working days (excluding Y holidays, Z weekends)"
  - Submit → `useApplyLeave` mutation
  - Close on success
- [ ] Create `src/components/leave/LeaveRequestForm.tsx`:
  - Leave type select
  - Start date picker
  - End date picker
  - Auto-calculated days display
  - Remaining balance display (updates when type changes)
  - Reason textarea
  - Validation errors inline
- [ ] Create `src/components/leave/LeaveRequestCard.tsx`:
  - Card layout for mobile/list view
  - Shows: leave type (icon + label), date range, total days, status badge
  - Expandable: click to show reason
  - Action: Cancel button (if pending and own request)
- [ ] Create `src/components/leave/LeaveRequestTable.tsx`:
  - Uses generic `DataTable`
  - Columns: Employee (with avatar), Type (badge), Start Date, End Date, Days, Reason (truncated), Status, Actions
  - Sortable by date, status
- [ ] Create `src/components/leave/LeaveApprovalActions.tsx`:
  - "Approve" button (green) + "Reject" button (red)
  - Approve: instant action with toast
  - Reject: opens dialog for rejection reason
- [ ] Create `src/components/leave/LeaveBalanceCards.tsx`:
  - Row of cards, one per leave type
  - Each card: leave type name, used/total display, visual bar/progress, remaining
  - Color coding: green (>50% remaining), yellow (25-50%), red (<25%)
- [ ] Create `src/components/leave/LeaveStatusBadge.tsx`:
  - Extends generic `StatusBadge` with leave-specific colors
  - Pending: yellow/amber
  - Approved: green
  - Rejected: red
  - Cancelled: gray
- [ ] Create `src/components/leave/LeaveRejectDialog.tsx`:
  - Dialog asking for rejection reason (textarea, optional)
  - Confirm/Cancel buttons
  - Submit → calls review mutation with `status: 'rejected'`
- [ ] Create `src/components/leave/LeaveDateRangePicker.tsx`:
  - Combined start/end date picker
  - Shows calculated working days in real-time
  - Disabled dates: holidays (with tooltip showing holiday name)
  - Highlighted dates: non-working days

### 4.6 — Calendar Integration

- [ ] Update `src/hooks/useCalendarEvents.ts`:
  - Add approved leaves as yellow/amber events on calendar
  - Event title format: "{Employee Name} — {Leave Type}"
  - Multi-day leaves span multiple days on calendar

### 4.7 — Testing (Phase 4)

- [ ] Test: Apply leave dialog opens with current balance
- [ ] Test: Selecting leave type updates remaining balance display
- [ ] Test: Date range calculates correct working days (excludes weekends + holidays)
- [ ] Test: Cannot apply leave with insufficient balance
- [ ] Test: Cannot apply leave with start date in the past
- [ ] Test: Cannot apply leave with end date before start date
- [ ] Test: Leave request appears in "My Leaves" with pending status
- [ ] Test: Admin sees pending request in Leave Approvals page
- [ ] Test: Approve leave → status changes, balance deducted
- [ ] Test: Reject leave → status changes, comment saved, balance unchanged
- [ ] Test: Cancel pending leave → status changes to cancelled
- [ ] Test: Cannot cancel approved leave (only admin can)
- [ ] Test: Approved leave appears as yellow event on calendar
- [ ] Test: Multi-day leave spans correctly on calendar
- [ ] Test: Leave balance cards update after approval
- [ ] Test: Filter by status, type, and date range works on approvals page

### 4.8 — Git Checkpoint

- [ ] Git commit:
  ```bash
  git add .
  git commit -m "feat(leave): complete leave management with approvals, balances, and calendar integration"
  ```

---

## Phase 5: WFH + Events + Announcements + Dashboard (Week 6–7)

> **Goal**: WFH request system, company events, announcements board, and a rich dashboard.
> **Estimated Time**: 10–14 days

### 5.1 — Database: WFH, Events, Announcements

- [ ] Create migration `supabase/migrations/014_wfh_requests.sql`:
  ```sql
  CREATE TYPE wfh_status AS ENUM ('pending', 'approved', 'rejected', 'cancelled');

  CREATE TABLE wfh_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    employee_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    reason TEXT,
    status wfh_status NOT NULL DEFAULT 'pending',
    reviewed_by UUID REFERENCES profiles(id),
    reviewed_at TIMESTAMPTZ,
    review_comment TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(employee_id, date)
  );

  ALTER TABLE wfh_requests ENABLE ROW LEVEL SECURITY;

  CREATE POLICY "wfh_select" ON wfh_requests
    FOR SELECT USING (
      employee_id = auth.uid()
      OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
    );

  CREATE POLICY "wfh_insert_own" ON wfh_requests
    FOR INSERT WITH CHECK (employee_id = auth.uid());

  CREATE POLICY "wfh_update" ON wfh_requests
    FOR UPDATE USING (
      (employee_id = auth.uid() AND status = 'pending')
      OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
    );

  CREATE TRIGGER wfh_requests_updated_at
    BEFORE UPDATE ON wfh_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  ```
- [ ] Create migration `supabase/migrations/015_events.sql`:
  ```sql
  CREATE TYPE event_type AS ENUM ('meeting', 'workshop', 'team_building', 'celebration', 'training', 'other');

  CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    event_type event_type NOT NULL DEFAULT 'other',
    start_datetime TIMESTAMPTZ NOT NULL,
    end_datetime TIMESTAMPTZ NOT NULL,
    location TEXT,
    is_all_day BOOLEAN NOT NULL DEFAULT false,
    created_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (end_datetime >= start_datetime)
  );

  ALTER TABLE events ENABLE ROW LEVEL SECURITY;

  CREATE POLICY "events_select_all" ON events
    FOR SELECT USING (true);

  CREATE POLICY "events_manage_admin" ON events
    FOR ALL USING (
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
    );

  CREATE TRIGGER events_updated_at
    BEFORE UPDATE ON events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  ```
- [ ] Create migration `supabase/migrations/016_announcements.sql`:
  ```sql
  CREATE TYPE announcement_priority AS ENUM ('low', 'normal', 'high', 'urgent');

  CREATE TABLE announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    priority announcement_priority NOT NULL DEFAULT 'normal',
    is_pinned BOOLEAN NOT NULL DEFAULT false,
    expires_at TIMESTAMPTZ,
    created_by UUID REFERENCES profiles(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

  CREATE POLICY "announcements_select_all" ON announcements
    FOR SELECT USING (true);

  CREATE POLICY "announcements_manage_admin" ON announcements
    FOR ALL USING (
      EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'manager'))
    );

  CREATE TRIGGER announcements_updated_at
    BEFORE UPDATE ON announcements
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  ```
- [ ] Run all migrations:
  ```bash
  bunx supabase db push
  ```
- [ ] Regenerate types:
  ```bash
  bunx supabase gen types typescript --local > src/types/database.ts
  ```
- [ ] Git commit:
  ```bash
  git add supabase/ src/types/database.ts
  git commit -m "feat(db): add wfh_requests, events, and announcements tables"
  ```

### 5.2 — WFH Module

- [ ] Create `src/types/wfh.ts`:
  - `WfhRequest` type
  - `WfhStatus` type
  - `WfhFilters` type
- [ ] Create `src/validators/wfh.ts`:
  - `applyWfhSchema`: date (required, not past, must be working day), reason (optional)
  - `reviewWfhSchema`: status, review_comment
- [ ] Create `src/hooks/useWfh.ts`:
  - `useMyWfhRequests(filters?)` — fetch own WFH requests
  - `useAllWfhRequests(filters?)` — fetch all (admin/manager)
  - `usePendingWfhCount()` — for badge
  - `useApplyWfh()` — mutation
  - `useReviewWfh()` — mutation (approve/reject)
  - `useCancelWfh()` — mutation
- [ ] Create `src/pages/wfh/WfhPage.tsx`:
  - Page header: "Work From Home" + "Request WFH" button
  - Admin: toggle between "My Requests" and "All Requests" tabs
  - Calendar mini-view showing WFH days highlighted
  - Request list: date, reason, status, actions
  - Pending tab for admin with approval actions
  - Loading state + empty state
- [ ] Create `src/components/wfh/WfhRequestForm.tsx`:
  - Date picker (single day)
  - Reason textarea
  - Validates: date is a working day, date is not a holiday, no duplicate request
- [ ] Create `src/components/wfh/ApplyWfhDialog.tsx`:
  - Dialog containing WfhRequestForm
  - Submit → mutation, close on success
- [ ] Create `src/components/wfh/WfhRequestCard.tsx`:
  - Date, day of week, reason (truncated), status badge
  - Action: cancel (if pending)
- [ ] Create `src/components/wfh/WfhRequestTable.tsx`:
  - For admin view — employee name, date, reason, status, actions
- [ ] Create `src/components/wfh/WfhApprovalActions.tsx`:
  - Approve/Reject buttons (same pattern as leave)

### 5.3 — Events Module

- [ ] Create `src/types/event.ts`:
  - `Event` type (from database)
  - `EventType` type
  - `EventFilters` type
- [ ] Create `src/validators/event.ts`:
  - `createEventSchema`: title, description, event_type, start_datetime, end_datetime, location, is_all_day
  - `updateEventSchema`: extends with `id`
- [ ] Create `src/hooks/useEvents.ts`:
  - `useEvents(filters?)` — fetch events
  - `useUpcomingEvents(limit?)` — next N events
  - `useCreateEvent()` — mutation
  - `useUpdateEvent()` — mutation
  - `useDeleteEvent()` — mutation
- [ ] Create `src/pages/events/EventListPage.tsx`:
  - Page header: "Events" + "Add Event" button (admin)
  - Tabs: "Upcoming" | "Past" | "All"
  - Event cards in grid layout
  - Loading/empty states
- [ ] Create `src/components/events/EventCard.tsx`:
  - Card with: event type badge (colored), title, date/time, location, description preview
  - Actions (admin): Edit, Delete
- [ ] Create `src/components/events/EventForm.tsx`:
  - Fields: title, event_type (select), description (textarea), start date/time, end date/time, location, is_all_day (checkbox)
  - When all_day: hide time inputs
  - Validation errors inline
- [ ] Create `src/components/events/AddEventDialog.tsx`:
  - Dialog with EventForm, submit → create mutation
- [ ] Create `src/components/events/EditEventDialog.tsx`:
  - Dialog with EventForm pre-populated, submit → update mutation
- [ ] Create `src/components/events/EventTypeBadge.tsx`:
  - Colored badges by event type (meeting=blue, workshop=purple, celebration=pink, etc.)

### 5.4 — Announcements Module

- [ ] Create `src/types/announcement.ts`:
  - `Announcement` type
  - `AnnouncementPriority` type
- [ ] Create `src/validators/announcement.ts`:
  - `createAnnouncementSchema`: title, content (min 10 chars), priority, is_pinned, expires_at (optional)
  - `updateAnnouncementSchema`: extends with `id`
- [ ] Create `src/hooks/useAnnouncements.ts`:
  - `useAnnouncements()` — fetch all active announcements (not expired), pinned first
  - `useRecentAnnouncements(limit?)` — for dashboard widget
  - `useCreateAnnouncement()` — mutation
  - `useUpdateAnnouncement()` — mutation
  - `useDeleteAnnouncement()` — mutation
- [ ] Create `src/pages/announcements/AnnouncementsPage.tsx`:
  - Page header: "Announcements" + "Create Announcement" button (admin)
  - Pinned announcements at top (highlighted)
  - List of announcements in reverse chronological order
  - Each with priority indicator, author, timestamp
  - Admin: edit/delete actions
  - Loading/empty states
- [ ] Create `src/components/announcements/AnnouncementCard.tsx`:
  - Card with: priority indicator (color stripe), title, content (Markdown?), author name, created_at, pin icon
  - Expandable: truncated content with "Read more"
  - Admin actions: Edit, Delete, Pin/Unpin
- [ ] Create `src/components/announcements/AnnouncementForm.tsx`:
  - Fields: title, content (textarea/rich text), priority (select), is_pinned (checkbox), expires_at (optional date picker)
- [ ] Create `src/components/announcements/CreateAnnouncementDialog.tsx`:
  - Dialog with AnnouncementForm
  - Submit → create mutation
- [ ] Create `src/components/announcements/EditAnnouncementDialog.tsx`:
  - Dialog with AnnouncementForm pre-populated
  - Submit → update mutation

### 5.5 — Dashboard

- [ ] Create `src/hooks/useDashboardStats.ts`:
  - `useDashboardStats()` — aggregated query returning:
    - Total employees (active)
    - Employees on leave today
    - Employees WFH today
    - Pending leave requests count
    - Pending WFH requests count
    - Upcoming holidays count (next 30 days)
    - Upcoming events count (next 30 days)
- [ ] Create `src/pages/dashboard/DashboardPage.tsx`:
  - Conditionally render AdminDashboard or EmployeeDashboard based on role
- [ ] Create `src/pages/dashboard/AdminDashboard.tsx`:
  - Stat cards row: Total Employees, On Leave Today, WFH Today, Pending Approvals
  - Grid layout:
    - Left column (2/3): Recent Leave Requests + Upcoming Events
    - Right column (1/3): Mini Calendar + Recent Announcements
  - Quick actions: "Add Employee", "Add Holiday", "Create Event"
- [ ] Create `src/pages/dashboard/EmployeeDashboard.tsx`:
  - Stat row: My Leave Balance (summary), Days until next holiday
  - Grid layout:
    - Left column: Leave Balance Widget + Upcoming Events
    - Right column: Mini Calendar + Recent Announcements
  - Quick actions: "Apply Leave", "Request WFH"
  - Today status: "You are in office" / "You are on leave" / "You are WFH" / "Today is a holiday"
- [ ] Create `src/components/dashboard/StatCard.tsx`:
  - Icon + label + large number + optional trend/subtitle
  - Colored icon background
  - Click navigates to detail page
- [ ] Create `src/components/dashboard/RecentLeaveRequests.tsx`:
  - Card listing last 5 leave requests (admin: all; employee: own)
  - Each: employee name, type, dates, status badge
  - "View All" link
- [ ] Create `src/components/dashboard/UpcomingEvents.tsx`:
  - Card listing next 3 events
  - Each: event type icon, title, date, location
  - "View All" link
- [ ] Create `src/components/dashboard/RecentAnnouncements.tsx`:
  - Card listing last 3 announcements
  - Each: priority indicator, title, preview, timestamp
  - "View All" link
- [ ] Create `src/components/dashboard/TodayStatus.tsx`:
  - Shows current user's status for today:
    - Holiday name if today is a holiday
    - "On Leave ({type})" if approved leave today
    - "Working from Home" if approved WFH today
    - "In Office" otherwise
  - Visual icon/illustration for each state
- [ ] Create `src/components/dashboard/MiniCalendar.tsx`:
  - Small month calendar (shadcn `Calendar` component)
  - Dot indicators for holidays (red), leaves (yellow), events (purple)
  - Click on date navigates to calendar page for that date
- [ ] Create `src/components/dashboard/LeaveBalanceWidget.tsx`:
  - Compact view of leave balances
  - Small progress bars for each type
  - "Apply Leave" button
- [ ] Create `src/components/dashboard/QuickActions.tsx`:
  - Grid of quick action buttons with icons
  - Admin: Add Employee, Add Holiday, Create Event, Create Announcement
  - Employee: Apply Leave, Request WFH, View Calendar
- [ ] Create `src/components/dashboard/PendingApprovalsWidget.tsx` (admin):
  - Count of pending leaves + pending WFH
  - Quick approve/reject inline for first few items
  - "View All" links

### 5.6 — Calendar Integration Update

- [ ] Update `src/hooks/useCalendarEvents.ts`:
  - Add approved WFH as blue events
  - Add company events as purple events
  - Event title format for WFH: "{Employee Name} — WFH"
  - Event title format for events: "{Event Title}"

### 5.7 — Testing (Phase 5)

- [ ] Test: WFH request submission with valid date
- [ ] Test: WFH request rejected for non-working day
- [ ] Test: WFH request rejected for duplicate date
- [ ] Test: WFH approval/rejection flow
- [ ] Test: WFH appears on calendar as blue event
- [ ] Test: Event creation with all fields
- [ ] Test: All-day event hides time inputs
- [ ] Test: Event appears on calendar as purple event
- [ ] Test: Event edit and delete
- [ ] Test: Announcement creation with priority
- [ ] Test: Pinned announcements appear first
- [ ] Test: Expired announcements hidden
- [ ] Test: Admin dashboard shows correct stat counts
- [ ] Test: Employee dashboard shows personal stats
- [ ] Test: Today status shows correct state
- [ ] Test: Mini calendar shows event dots
- [ ] Test: Quick actions navigate correctly
- [ ] Test: Dashboard widgets load independently (no waterfall)

### 5.8 — Git Checkpoint

- [ ] Git commit:
  ```bash
  git add .
  git commit -m "feat(modules): complete WFH, events, announcements, and dashboard"
  ```

---

## Phase 6: Notifications + Polish + Deployment (Week 7–8)

> **Goal**: Real-time notification system, UI polish, performance optimization, and production deployment.
> **Estimated Time**: 10–14 days

### 6.1 — Database: Notifications

- [ ] Create migration `supabase/migrations/017_notifications.sql`:
  ```sql
  CREATE TYPE notification_type AS ENUM (
    'leave_requested', 'leave_approved', 'leave_rejected', 'leave_cancelled',
    'wfh_requested', 'wfh_approved', 'wfh_rejected',
    'holiday_added', 'event_created', 'announcement_posted',
    'profile_updated', 'general'
  );

  CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    recipient_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    type notification_type NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    link TEXT, -- route to navigate to on click
    is_read BOOLEAN NOT NULL DEFAULT false,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
  );

  ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

  CREATE POLICY "notifications_select_own" ON notifications
    FOR SELECT USING (recipient_id = auth.uid());

  CREATE POLICY "notifications_update_own" ON notifications
    FOR UPDATE USING (recipient_id = auth.uid());

  CREATE POLICY "notifications_delete_own" ON notifications
    FOR DELETE USING (recipient_id = auth.uid());

  -- Index for fast queries
  CREATE INDEX idx_notifications_recipient ON notifications(recipient_id, is_read, created_at DESC);
  ```
- [ ] Create migration `supabase/migrations/018_notification_triggers.sql`:
  ```sql
  -- Notify admins when a leave request is submitted
  CREATE OR REPLACE FUNCTION notify_leave_request()
  RETURNS TRIGGER AS $$
  DECLARE
    emp_name TEXT;
    admin_record RECORD;
  BEGIN
    SELECT full_name INTO emp_name FROM profiles WHERE id = NEW.employee_id;

    FOR admin_record IN
      SELECT id FROM profiles WHERE role IN ('admin', 'manager') AND id != NEW.employee_id
    LOOP
      INSERT INTO notifications (recipient_id, type, title, message, link)
      VALUES (
        admin_record.id,
        'leave_requested',
        'New Leave Request',
        emp_name || ' has requested ' || NEW.leave_type || ' leave from ' || NEW.start_date || ' to ' || NEW.end_date,
        '/leaves/approvals'
      );
    END LOOP;

    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql SECURITY DEFINER;

  CREATE TRIGGER on_leave_request_created
    AFTER INSERT ON leave_requests
    FOR EACH ROW EXECUTE FUNCTION notify_leave_request();

  -- Notify employee when leave is approved/rejected
  CREATE OR REPLACE FUNCTION notify_leave_review()
  RETURNS TRIGGER AS $$
  BEGIN
    IF NEW.status IN ('approved', 'rejected') AND OLD.status = 'pending' THEN
      INSERT INTO notifications (recipient_id, type, title, message, link)
      VALUES (
        NEW.employee_id,
        CASE WHEN NEW.status = 'approved' THEN 'leave_approved' ELSE 'leave_rejected' END,
        'Leave ' || initcap(NEW.status::text),
        'Your ' || NEW.leave_type || ' leave request (' || NEW.start_date || ' to ' || NEW.end_date || ') has been ' || NEW.status,
        '/leaves'
      );
    END IF;

    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql SECURITY DEFINER;

  CREATE TRIGGER on_leave_reviewed
    AFTER UPDATE OF status ON leave_requests
    FOR EACH ROW EXECUTE FUNCTION notify_leave_review();

  -- Notify all users when a holiday is added
  CREATE OR REPLACE FUNCTION notify_holiday_added()
  RETURNS TRIGGER AS $$
  DECLARE
    user_record RECORD;
  BEGIN
    FOR user_record IN SELECT id FROM profiles WHERE is_active = true LOOP
      INSERT INTO notifications (recipient_id, type, title, message, link)
      VALUES (
        user_record.id,
        'holiday_added',
        'New Holiday Added',
        NEW.name || ' on ' || NEW.date,
        '/holidays'
      );
    END LOOP;

    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql SECURITY DEFINER;

  CREATE TRIGGER on_holiday_created
    AFTER INSERT ON holidays
    FOR EACH ROW EXECUTE FUNCTION notify_holiday_added();

  -- Notify all users when an event is created
  CREATE OR REPLACE FUNCTION notify_event_created()
  RETURNS TRIGGER AS $$
  DECLARE
    user_record RECORD;
  BEGIN
    FOR user_record IN SELECT id FROM profiles WHERE is_active = true LOOP
      INSERT INTO notifications (recipient_id, type, title, message, link)
      VALUES (
        user_record.id,
        'event_created',
        'New Event: ' || NEW.title,
        NEW.title || ' on ' || to_char(NEW.start_datetime, 'Mon DD, YYYY'),
        '/events'
      );
    END LOOP;

    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql SECURITY DEFINER;

  CREATE TRIGGER on_event_created
    AFTER INSERT ON events
    FOR EACH ROW EXECUTE FUNCTION notify_event_created();

  -- Notify all users when an announcement is posted
  CREATE OR REPLACE FUNCTION notify_announcement_posted()
  RETURNS TRIGGER AS $$
  DECLARE
    user_record RECORD;
  BEGIN
    FOR user_record IN SELECT id FROM profiles WHERE is_active = true LOOP
      INSERT INTO notifications (recipient_id, type, title, message, link)
      VALUES (
        user_record.id,
        'announcement_posted',
        'New Announcement: ' || NEW.title,
        LEFT(NEW.content, 100) || CASE WHEN LENGTH(NEW.content) > 100 THEN '...' ELSE '' END,
        '/announcements'
      );
    END LOOP;

    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql SECURITY DEFINER;

  CREATE TRIGGER on_announcement_created
    AFTER INSERT ON announcements
    FOR EACH ROW EXECUTE FUNCTION notify_announcement_posted();

  -- Notify admins when WFH is requested
  CREATE OR REPLACE FUNCTION notify_wfh_request()
  RETURNS TRIGGER AS $$
  DECLARE
    emp_name TEXT;
    admin_record RECORD;
  BEGIN
    SELECT full_name INTO emp_name FROM profiles WHERE id = NEW.employee_id;

    FOR admin_record IN
      SELECT id FROM profiles WHERE role IN ('admin', 'manager') AND id != NEW.employee_id
    LOOP
      INSERT INTO notifications (recipient_id, type, title, message, link)
      VALUES (
        admin_record.id,
        'wfh_requested',
        'New WFH Request',
        emp_name || ' has requested WFH for ' || NEW.date,
        '/wfh'
      );
    END LOOP;

    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql SECURITY DEFINER;

  CREATE TRIGGER on_wfh_request_created
    AFTER INSERT ON wfh_requests
    FOR EACH ROW EXECUTE FUNCTION notify_wfh_request();

  -- Notify employee when WFH is approved/rejected
  CREATE OR REPLACE FUNCTION notify_wfh_review()
  RETURNS TRIGGER AS $$
  BEGIN
    IF NEW.status IN ('approved', 'rejected') AND OLD.status = 'pending' THEN
      INSERT INTO notifications (recipient_id, type, title, message, link)
      VALUES (
        NEW.employee_id,
        CASE WHEN NEW.status = 'approved' THEN 'wfh_approved' ELSE 'wfh_rejected' END,
        'WFH ' || initcap(NEW.status::text),
        'Your WFH request for ' || NEW.date || ' has been ' || NEW.status,
        '/wfh'
      );
    END IF;

    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql SECURITY DEFINER;

  CREATE TRIGGER on_wfh_reviewed
    AFTER UPDATE OF status ON wfh_requests
    FOR EACH ROW EXECUTE FUNCTION notify_wfh_review();
  ```
- [ ] Enable Supabase Realtime for notifications table:
  ```sql
  ALTER PUBLICATION supabase_realtime ADD TABLE notifications;
  ```
- [ ] Run all migrations:
  ```bash
  bunx supabase db push
  ```
- [ ] Regenerate types:
  ```bash
  bunx supabase gen types typescript --local > src/types/database.ts
  ```
- [ ] Git commit:
  ```bash
  git add supabase/ src/types/database.ts
  git commit -m "feat(db): add notifications table with triggers for all modules"
  ```

### 6.2 — Notification Frontend

- [ ] Create `src/types/notification.ts`:
  - `Notification` type
  - `NotificationType` type
  - `NotificationFilters` type
- [ ] Create `src/hooks/useNotifications.ts`:
  - `useNotifications(limit?)` — fetch recent notifications
  - `useUnreadCount()` — count unread notifications
  - `useMarkAsRead(id)` — mutation
  - `useMarkAllAsRead()` — mutation
  - `useDeleteNotification(id)` — mutation
- [ ] Create `src/providers/NotificationProvider.tsx`:
  - Subscribe to Supabase Realtime on `notifications` table (filtered by `recipient_id = auth.uid()`)
  - On new notification: invalidate queries + show toast notification (sonner)
  - Provide `unreadCount` to children
  - Clean up subscription on unmount
- [ ] Add `NotificationProvider` to `src/providers/AppProviders.tsx`
- [ ] Update `src/components/layout/NotificationBell.tsx`:
  - Replace placeholder with real unread count
  - Click opens notification panel (sheet/dropdown)
  - Animated bell icon when new notification arrives
- [ ] Create `src/components/notifications/NotificationPanel.tsx`:
  - Uses shadcn `Sheet` or `Popover`
  - Header: "Notifications" + "Mark all as read" button
  - Scrollable list of notifications
  - Empty state: "No notifications"
  - "View all" link at bottom (if needed)
- [ ] Create `src/components/notifications/NotificationItem.tsx`:
  - Icon based on type (color coded)
  - Title + message + relative timestamp (e.g., "2 hours ago")
  - Unread indicator (blue dot)
  - Click: mark as read + navigate to `link` route
  - Swipe/action to delete

### 6.3 — UI Polish & Skeletons

- [ ] Add loading skeletons to `EmployeeListPage.tsx` (table skeleton)
- [ ] Add loading skeletons to `EmployeeDetailPage.tsx` (profile skeleton)
- [ ] Add loading skeletons to `CalendarPage.tsx` (calendar skeleton)
- [ ] Add loading skeletons to `HolidayListPage.tsx` (table skeleton)
- [ ] Add loading skeletons to `MyLeavesPage.tsx` (cards + table skeleton)
- [ ] Add loading skeletons to `LeaveApprovalsPage.tsx` (table skeleton)
- [ ] Add loading skeletons to `WfhPage.tsx` (cards skeleton)
- [ ] Add loading skeletons to `EventListPage.tsx` (cards skeleton)
- [ ] Add loading skeletons to `AnnouncementsPage.tsx` (cards skeleton)
- [ ] Add loading skeletons to `AdminDashboard.tsx` (stats + widgets skeleton)
- [ ] Add loading skeletons to `EmployeeDashboard.tsx` (stats + widgets skeleton)
- [ ] Add empty states to `EmployeeListPage.tsx` — "No employees found"
- [ ] Add empty states to `HolidayListPage.tsx` — "No holidays for this year"
- [ ] Add empty states to `MyLeavesPage.tsx` — "No leave requests yet"
- [ ] Add empty states to `LeaveApprovalsPage.tsx` — "No pending approvals"
- [ ] Add empty states to `WfhPage.tsx` — "No WFH requests yet"
- [ ] Add empty states to `EventListPage.tsx` — "No upcoming events"
- [ ] Add empty states to `AnnouncementsPage.tsx` — "No announcements yet"
- [ ] Wrap all pages with `ErrorBoundary` (or add global error boundary in App.tsx)

### 6.4 — Dark Mode

- [ ] Create `src/hooks/useTheme.ts`:
  - Read theme from `localStorage` (key: `eon8-theme`)
  - Default: system preference via `prefers-color-scheme`
  - Expose: `theme` (`'light' | 'dark' | 'system'`), `setTheme()`, `resolvedTheme`
  - Apply `dark` class to `<html>` element
- [ ] Create `src/providers/ThemeProvider.tsx`:
  - Provide theme context to app
  - Initialize theme on mount
- [ ] Create `src/components/layout/ThemeToggle.tsx`:
  - Sun/Moon icon toggle button
  - Dropdown with: Light, Dark, System options
  - Add to UserMenu or AppHeader
- [ ] Add `ThemeProvider` to `AppProviders.tsx`
- [ ] Audit all custom colors — ensure dark mode variants exist
- [ ] Test all pages in dark mode

### 6.5 — Animations & Transitions

- [ ] Add page transition animations (fade in/out on route change)
- [ ] Add skeleton → content transition (fade in)
- [ ] Add dialog open/close animations (scale + fade)
- [ ] Add sidebar collapse/expand animation
- [ ] Add notification panel slide-in animation
- [ ] Add stat card count-up animation on dashboard
- [ ] Add hover effects on cards and table rows
- [ ] Add toast notification entrance animation (via sonner built-in)

### 6.6 — Responsive Design Audit

- [ ] Test and fix: Login page on mobile (320px, 375px, 428px)
- [ ] Test and fix: Sidebar collapses to sheet on mobile
- [ ] Test and fix: Dashboard layout stacks vertically on mobile
- [ ] Test and fix: Employee table → card view on mobile
- [ ] Test and fix: Calendar → agenda view on mobile
- [ ] Test and fix: Holiday table scrolls horizontally on mobile
- [ ] Test and fix: Leave request form in dialog on mobile
- [ ] Test and fix: All dialogs are full-width on mobile
- [ ] Test and fix: Notification panel is full-screen on mobile
- [ ] Test and fix: Quick actions grid 2x2 on mobile
- [ ] Test on tablet (768px, 1024px) — sidebar persistent, 2-column layouts

### 6.7 — Performance Optimization

- [ ] Implement route-based lazy loading:
  ```typescript
  const EmployeeListPage = lazy(() => import("@/pages/employees/EmployeeListPage"));
  const CalendarPage = lazy(() => import("@/pages/calendar/CalendarPage"));
  // ... all page imports
  ```
- [ ] Wrap lazy routes with `<Suspense fallback={<FullPageLoader />}>`
- [ ] Audit bundle size:
  ```bash
  bun run build
  # Check dist/ output sizes
  ```
- [ ] Verify code splitting — each route in a separate chunk
- [ ] Optimize images: ensure avatars are resized before upload (max 500x500)
- [ ] Add `loading="lazy"` to non-critical images
- [ ] Verify TanStack Query caching — no duplicate requests
- [ ] Audit re-renders with React DevTools Profiler

### 6.8 — Accessibility Audit

- [ ] All interactive elements are keyboard accessible
- [ ] All images have `alt` text
- [ ] All form inputs have associated labels
- [ ] Color contrast meets WCAG AA (4.5:1 for text)
- [ ] Focus indicators are visible on all interactive elements
- [ ] Dialog focus trap works correctly
- [ ] Screen reader announces page changes (route transitions)
- [ ] Tables have proper `<thead>`, `<th>` with `scope` attributes
- [ ] Status badges have `aria-label` or visually hidden text
- [ ] Notification count is announced via `aria-live="polite"`

### 6.9 — Cross-Browser Testing

- [ ] Test on Chrome (latest)
- [ ] Test on Firefox (latest)
- [ ] Test on Safari (latest)
- [ ] Test on Edge (latest)
- [ ] Test on Chrome Mobile (Android)
- [ ] Test on Safari Mobile (iOS)

### 6.10 — Deployment

- [ ] Create Supabase production project:
  - New project at supabase.com (or use existing)
  - Apply all migrations to production:
    ```bash
    bunx supabase db push --linked
    ```
  - Verify tables, RLS policies, triggers are correct in production
  - Enable Realtime for notifications table in production
- [ ] Set up Vercel project:
  ```bash
  bunx vercel
  ```
  - Framework: Vite
  - Build command: `bun run build`
  - Output directory: `dist`
- [ ] Configure Vercel environment variables:
  - `VITE_SUPABASE_URL` → production Supabase URL
  - `VITE_SUPABASE_ANON_KEY` → production anon key
- [ ] Deploy to Vercel:
  ```bash
  bunx vercel --prod
  ```
- [ ] Verify production deployment:
  - [ ] Login works
  - [ ] Dashboard loads with data
  - [ ] Employee list loads
  - [ ] Calendar renders
  - [ ] Leave request flow works end-to-end
  - [ ] Notifications work in real-time
  - [ ] Dark mode works
  - [ ] Mobile layout works
- [ ] Set up custom domain (if applicable)
- [ ] Enable Vercel Analytics (optional)

### 6.11 — CI/CD Setup

- [ ] Create `.github/workflows/ci.yml`:
  ```yaml
  name: CI
  on: [push, pull_request]
  jobs:
    build:
      runs-on: ubuntu-latest
      steps:
        - uses: actions/checkout@v4
        - uses: oven-sh/setup-bun@v1
        - run: bun install
        - run: bun run tsc --noEmit
        - run: bun run build
  ```
- [ ] Create `.github/workflows/deploy.yml` (if not using Vercel Git integration):
  - Trigger on push to `main`
  - Build and deploy to Vercel
- [ ] Verify CI passes on push

### 6.12 — Final Testing (Phase 6)

- [ ] Test: Notification appears when leave is requested (admin gets notified)
- [ ] Test: Notification appears when leave is approved/rejected (employee gets notified)
- [ ] Test: Notification appears when holiday is added (all users)
- [ ] Test: Notification appears when event is created (all users)
- [ ] Test: Notification appears when announcement is posted (all users)
- [ ] Test: Notification bell shows correct unread count
- [ ] Test: Clicking notification marks as read and navigates
- [ ] Test: "Mark all as read" clears all unread indicators
- [ ] Test: Real-time — notification appears without page refresh
- [ ] Test: Dark mode toggles correctly, persists on reload
- [ ] Test: All pages have loading skeletons
- [ ] Test: All pages have empty states
- [ ] Test: Error boundary catches component errors
- [ ] Test: All pages responsive on mobile
- [ ] Test: Performance — page loads under 2s on 3G throttle
- [ ] Test: Accessibility — keyboard navigation through entire app
- [ ] Test: Production deployment — full end-to-end smoke test

### 6.13 — Git Checkpoint

- [ ] Git commit:
  ```bash
  git add .
  git commit -m "feat(polish): notifications, dark mode, responsive design, and deployment"
  ```
- [ ] Tag release:
  ```bash
  git tag v1.0.0
  git push origin v1.0.0
  ```

---

## Bonus: Future Enhancements (Backlog)

> These are post-v1.0 features to be prioritized based on user feedback.

### Attendance & Time Tracking

- [ ] Create migration: `attendance` table (employee_id, date, check_in, check_out, status, location)
- [ ] Create migration: RLS for attendance
- [ ] Create `src/types/attendance.ts`
- [ ] Create `src/hooks/useAttendance.ts`
- [ ] Create `src/pages/attendance/AttendancePage.tsx` — check-in/check-out with live timer
- [ ] Create `src/pages/attendance/AttendanceReportPage.tsx` — monthly report
- [ ] Create `src/components/attendance/CheckInButton.tsx` — large button with geolocation
- [ ] Create `src/components/attendance/AttendanceCalendar.tsx` — month view with daily status
- [ ] Create `src/components/attendance/AttendanceTable.tsx` — detailed log

### Timesheets

- [ ] Create migration: `timesheets` table (employee_id, date, project, task, hours, notes)
- [ ] Create `src/pages/timesheets/TimesheetPage.tsx` — weekly timesheet entry
- [ ] Create `src/components/timesheets/TimesheetGrid.tsx` — editable weekly grid
- [ ] Create `src/components/timesheets/TimesheetSummary.tsx` — weekly/monthly totals

### Payroll Integration

- [ ] Create migration: `payroll` table (employee_id, month, year, base_salary, deductions, net_salary)
- [ ] Create `src/pages/payroll/PayrollPage.tsx` — monthly payroll view
- [ ] Create `src/components/payroll/PayslipCard.tsx` — individual payslip
- [ ] PDF generation for payslips

### Performance Reviews

- [ ] Create migration: `reviews` table (employee_id, reviewer_id, period, rating, feedback)
- [ ] Create migration: `review_goals` table (review_id, goal, status, progress)
- [ ] Create `src/pages/reviews/ReviewsPage.tsx`
- [ ] Create `src/components/reviews/ReviewForm.tsx`
- [ ] Create `src/components/reviews/GoalTracker.tsx`

### Employee Documents

- [ ] Create Supabase Storage bucket: `documents`
- [ ] Create migration: `employee_documents` table (employee_id, name, type, file_url, uploaded_at)
- [ ] Create `src/pages/documents/DocumentsPage.tsx` — upload/view documents
- [ ] Create `src/components/documents/DocumentUpload.tsx`
- [ ] Create `src/components/documents/DocumentList.tsx`
- [ ] Document types: ID proof, address proof, offer letter, certificates

### Company Asset Tracking

- [ ] Create migration: `assets` table (name, type, serial_number, assigned_to, status)
- [ ] Create `src/pages/assets/AssetsPage.tsx`
- [ ] Create `src/components/assets/AssetTable.tsx`
- [ ] Create `src/components/assets/AssignAssetDialog.tsx`
- [ ] Asset types: Laptop, Phone, Monitor, Keyboard, Chair, etc.

### Email Notifications

- [ ] Create Supabase Edge Function: `send-email`
- [ ] Integrate with Resend API for transactional emails
- [ ] Email templates: Leave request, Leave approved/rejected, WFH request, Holiday announcement
- [ ] Configure email sending triggers in database functions
- [ ] Test email delivery

### Mobile PWA

- [ ] Create `public/manifest.json` — PWA manifest
- [ ] Create `public/sw.js` — Service Worker for caching
- [ ] Add PWA meta tags to `index.html`
- [ ] Generate app icons (192x192, 512x512)
- [ ] Test install prompt on mobile Chrome
- [ ] Test offline fallback page
- [ ] Test push notifications (via Web Push API)

### Audit Logs

- [ ] Create migration: `audit_logs` table (actor_id, action, entity_type, entity_id, old_data, new_data, timestamp)
- [ ] Create trigger functions for all tables to log changes
- [ ] Create `src/pages/admin/AuditLogsPage.tsx`
- [ ] Create `src/components/admin/AuditLogTable.tsx`
- [ ] Filter by: user, action type, entity type, date range

### Calendar Export

- [ ] Create `src/lib/ics-generator.ts` — generate .ics calendar files
- [ ] Add "Export to Calendar" button on:
  - Holiday list → export all holidays
  - Event detail → export single event
  - Leave detail → export leave period
- [ ] Generate downloadable `.ics` files

### Bulk Operations

- [ ] Bulk leave approval — select multiple + approve/reject all
- [ ] Bulk WFH approval — select multiple + approve/reject all
- [ ] Bulk employee import — CSV upload
- [ ] Bulk holiday import — CSV upload

### Reports & Analytics

- [ ] Create `src/pages/reports/ReportsPage.tsx` — report selection
- [ ] Department-wise leave report — table + chart
- [ ] Monthly attendance report — per employee
- [ ] Leave utilization report — balance vs. used across org
- [ ] WFH frequency report — days per employee per month
- [ ] Headcount report — active employees by department
- [ ] Export reports to CSV/PDF

### Leave Policy Templates

- [ ] Create migration: `leave_policies` table (name, leave_type, default_days, carry_forward, max_carry)
- [ ] Create `src/pages/settings/LeavePoliciesPage.tsx`
- [ ] Create `src/components/settings/LeavePolicyForm.tsx`
- [ ] Auto-assign balances based on policy when employee joins
- [ ] Year-end carry forward logic

### Department & Team Structure

- [ ] Create migration: `departments` table (name, head_id, parent_department_id)
- [ ] Create migration: `teams` table (name, department_id, lead_id)
- [ ] Create `src/pages/departments/DepartmentsPage.tsx` — org chart view
- [ ] Create `src/components/departments/OrgChart.tsx` — tree visualization
- [ ] Department-based leave approval chains

---

## File Index

> Complete list of all source files to be created across all phases.

### Configuration & Setup Files

| File | Phase | Description |
|------|-------|-------------|
| `onpkg.json` | 0 | Project metadata |
| `.env.local` | 0 | Local environment variables |
| `.env.example` | 0 | Environment variable template |
| `.prettierrc` | 0 | Prettier configuration |
| `.github/workflows/ci.yml` | 6 | CI pipeline |
| `.github/workflows/deploy.yml` | 6 | Deploy pipeline |

### Database Migrations

| File | Phase | Description |
|------|-------|-------------|
| `supabase/migrations/001_profiles.sql` | 1 | Profiles table |
| `supabase/migrations/002_profiles_rls.sql` | 1 | Profiles RLS policies |
| `supabase/migrations/003_profiles_trigger.sql` | 1 | Auto-create profile trigger |
| `supabase/migrations/004_updated_at_trigger.sql` | 1 | Generic updated_at trigger |
| `supabase/migrations/005_avatar_storage.sql` | 2 | Avatar storage bucket |
| `supabase/migrations/006_holidays.sql` | 3 | Holidays table + RLS |
| `supabase/migrations/007_work_schedule.sql` | 3 | Work schedule + seed data |
| `supabase/migrations/008_date_overrides.sql` | 3 | Date overrides table |
| `supabase/migrations/009_leave_types.sql` | 4 | Leave enum types |
| `supabase/migrations/010_leave_balances.sql` | 4 | Leave balances table |
| `supabase/migrations/011_leave_requests.sql` | 4 | Leave requests table |
| `supabase/migrations/012_leave_approval_function.sql` | 4 | Leave approval trigger |
| `supabase/migrations/013_seed_leave_balances.sql` | 4 | Balance seeding function |
| `supabase/migrations/014_wfh_requests.sql` | 5 | WFH requests table |
| `supabase/migrations/015_events.sql` | 5 | Events table |
| `supabase/migrations/016_announcements.sql` | 5 | Announcements table |
| `supabase/migrations/017_notifications.sql` | 6 | Notifications table |
| `supabase/migrations/018_notification_triggers.sql` | 6 | All notification triggers |

### Source: Lib & Utils

| File | Phase | Description |
|------|-------|-------------|
| `src/lib/supabase.ts` | 1 | Supabase client instance |
| `src/lib/env.ts` | 0 | Typed environment variables |
| `src/lib/utils.ts` | 0 | `cn()` utility |
| `src/lib/constants.ts` | 0 | App-wide constants |
| `src/lib/format.ts` | 0 | Date/number formatters |
| `src/lib/query-client.ts` | 0 | TanStack Query client |
| `src/lib/routes.ts` | 1 | Route path constants |

### Source: Types

| File | Phase | Description |
|------|-------|-------------|
| `src/types/database.ts` | 1 | Auto-generated Supabase types |
| `src/types/auth.ts` | 1 | Auth-related types |
| `src/types/employee.ts` | 2 | Employee types |
| `src/types/calendar.ts` | 3 | Calendar event types |
| `src/types/holiday.ts` | 3 | Holiday types |
| `src/types/workSchedule.ts` | 3 | Work schedule types |
| `src/types/leave.ts` | 4 | Leave types |
| `src/types/wfh.ts` | 5 | WFH types |
| `src/types/event.ts` | 5 | Event types |
| `src/types/announcement.ts` | 5 | Announcement types |
| `src/types/notification.ts` | 6 | Notification types |

### Source: Validators (Zod)

| File | Phase | Description |
|------|-------|-------------|
| `src/validators/auth.ts` | 1 | Login/forgot password schemas |
| `src/validators/employee.ts` | 2 | Employee CRUD schemas |
| `src/validators/holiday.ts` | 3 | Holiday schemas |
| `src/validators/workSchedule.ts` | 3 | Work schedule schemas |
| `src/validators/leave.ts` | 4 | Leave request schemas |
| `src/validators/wfh.ts` | 5 | WFH request schemas |
| `src/validators/event.ts` | 5 | Event schemas |
| `src/validators/announcement.ts` | 5 | Announcement schemas |

### Source: Hooks

| File | Phase | Description |
|------|-------|-------------|
| `src/hooks/useAuth.ts` | 1 | Auth context consumer |
| `src/hooks/useEmployees.ts` | 2 | Employee CRUD operations |
| `src/hooks/useProfile.ts` | 2 | Self-profile operations |
| `src/hooks/useAvatarUpload.ts` | 2 | Avatar upload to storage |
| `src/hooks/useHolidays.ts` | 3 | Holiday CRUD |
| `src/hooks/useWorkSchedule.ts` | 3 | Work schedule read/update |
| `src/hooks/useDateOverrides.ts` | 3 | Date override CRUD |
| `src/hooks/useCalendarEvents.ts` | 3 | Aggregated calendar events |
| `src/hooks/useLeaves.ts` | 4 | Leave request operations |
| `src/hooks/useLeaveBalance.ts` | 4 | Leave balance queries |
| `src/hooks/useLeaveCalculation.ts` | 4 | Working days calculator |
| `src/hooks/useWfh.ts` | 5 | WFH request operations |
| `src/hooks/useEvents.ts` | 5 | Event CRUD |
| `src/hooks/useAnnouncements.ts` | 5 | Announcement CRUD |
| `src/hooks/useDashboardStats.ts` | 5 | Dashboard aggregations |
| `src/hooks/useNotifications.ts` | 6 | Notification operations |
| `src/hooks/useTheme.ts` | 6 | Dark mode theme |

### Source: Providers

| File | Phase | Description |
|------|-------|-------------|
| `src/providers/AuthProvider.tsx` | 1 | Auth state management |
| `src/providers/QueryProvider.tsx` | 1 | TanStack Query provider |
| `src/providers/AppProviders.tsx` | 1 | Root provider composition |
| `src/providers/NotificationProvider.tsx` | 6 | Realtime notification sub |
| `src/providers/ThemeProvider.tsx` | 6 | Dark mode provider |

### Source: Pages

| File | Phase | Description |
|------|-------|-------------|
| `src/pages/auth/LoginPage.tsx` | 1 | Login form |
| `src/pages/auth/ForgotPasswordPage.tsx` | 1 | Password reset |
| `src/pages/NotFoundPage.tsx` | 1 | 404 page |
| `src/pages/employees/EmployeeListPage.tsx` | 2 | Employee directory |
| `src/pages/employees/EmployeeDetailPage.tsx` | 2 | Employee profile view |
| `src/pages/profile/ProfilePage.tsx` | 2 | Self-profile edit |
| `src/pages/calendar/CalendarPage.tsx` | 3 | Unified calendar |
| `src/pages/holidays/HolidayListPage.tsx` | 3 | Holiday management |
| `src/pages/settings/WorkSchedulePage.tsx` | 3 | Work schedule config |
| `src/pages/leave/MyLeavesPage.tsx` | 4 | Personal leave view |
| `src/pages/leave/LeaveApprovalsPage.tsx` | 4 | Admin leave approvals |
| `src/pages/wfh/WfhPage.tsx` | 5 | WFH requests |
| `src/pages/events/EventListPage.tsx` | 5 | Events listing |
| `src/pages/announcements/AnnouncementsPage.tsx` | 5 | Announcements board |
| `src/pages/dashboard/DashboardPage.tsx` | 5 | Dashboard router |
| `src/pages/dashboard/AdminDashboard.tsx` | 5 | Admin dashboard |
| `src/pages/dashboard/EmployeeDashboard.tsx` | 5 | Employee dashboard |

### Source: Components

| File | Phase | Description |
|------|-------|-------------|
| `src/components/layout/AuthLayout.tsx` | 1 | Auth page wrapper |
| `src/components/layout/DashboardLayout.tsx` | 1 | Main app layout |
| `src/components/layout/AppSidebar.tsx` | 1 | Sidebar navigation |
| `src/components/layout/SidebarNavItem.tsx` | 1 | Nav item component |
| `src/components/layout/AppHeader.tsx` | 1 | Top header bar |
| `src/components/layout/UserMenu.tsx` | 1 | User dropdown menu |
| `src/components/layout/NotificationBell.tsx` | 1 | Notification icon + count |
| `src/components/layout/Breadcrumbs.tsx` | 1 | Auto breadcrumbs |
| `src/components/layout/ThemeToggle.tsx` | 6 | Dark mode toggle |
| `src/components/guards/AuthGuard.tsx` | 1 | Protected route wrapper |
| `src/components/guards/AdminGuard.tsx` | 1 | Admin route wrapper |
| `src/components/guards/GuestGuard.tsx` | 1 | Guest-only route wrapper |
| `src/components/common/LoadingSpinner.tsx` | 1 | Spinner component |
| `src/components/common/LoadingSkeleton.tsx` | 1 | Page-level skeleton |
| `src/components/common/FullPageLoader.tsx` | 1 | Full viewport loader |
| `src/components/common/EmptyState.tsx` | 1 | Empty list state |
| `src/components/common/ErrorBoundary.tsx` | 1 | Error boundary |
| `src/components/common/PageHeader.tsx` | 1 | Page title + actions |
| `src/components/common/ConfirmDialog.tsx` | 1 | Confirmation dialog |
| `src/components/common/StatusBadge.tsx` | 1 | Status indicator |
| `src/components/common/DataTable.tsx` | 1 | Generic data table |
| `src/components/common/SearchInput.tsx` | 1 | Debounced search |
| `src/components/employees/EmployeeTable.tsx` | 2 | Employee data table |
| `src/components/employees/EmployeeFilters.tsx` | 2 | Filter controls |
| `src/components/employees/EmployeeCard.tsx` | 2 | Employee card (mobile) |
| `src/components/employees/EmployeeForm.tsx` | 2 | Shared employee form |
| `src/components/employees/AddEmployeeDialog.tsx` | 2 | Add employee dialog |
| `src/components/employees/EditEmployeeDialog.tsx` | 2 | Edit employee dialog |
| `src/components/profile/AvatarUpload.tsx` | 2 | Avatar upload widget |
| `src/components/profile/PersonalInfoForm.tsx` | 2 | Personal info form |
| `src/components/profile/EmergencyContactForm.tsx` | 2 | Emergency contact form |
| `src/components/calendar/CalendarView.tsx` | 3 | Big Calendar wrapper |
| `src/components/calendar/CalendarToolbar.tsx` | 3 | Custom calendar toolbar |
| `src/components/calendar/CalendarLegend.tsx` | 3 | Color legend |
| `src/components/calendar/DayDetailDialog.tsx` | 3 | Day click dialog |
| `src/components/calendar/EventPopover.tsx` | 3 | Event click popover |
| `src/components/holidays/HolidayTable.tsx` | 3 | Holiday data table |
| `src/components/holidays/HolidayForm.tsx` | 3 | Holiday form |
| `src/components/holidays/AddHolidayDialog.tsx` | 3 | Add holiday dialog |
| `src/components/holidays/EditHolidayDialog.tsx` | 3 | Edit holiday dialog |
| `src/components/settings/WeekdayToggle.tsx` | 3 | Day toggle row |
| `src/components/settings/DateOverrideTable.tsx` | 3 | Override table |
| `src/components/settings/AddDateOverrideDialog.tsx` | 3 | Add override dialog |
| `src/components/leave/ApplyLeaveDialog.tsx` | 4 | Apply leave dialog |
| `src/components/leave/LeaveRequestForm.tsx` | 4 | Leave request form |
| `src/components/leave/LeaveRequestCard.tsx` | 4 | Leave card (mobile) |
| `src/components/leave/LeaveRequestTable.tsx` | 4 | Leave data table |
| `src/components/leave/LeaveApprovalActions.tsx` | 4 | Approve/reject buttons |
| `src/components/leave/LeaveBalanceCards.tsx` | 4 | Balance card row |
| `src/components/leave/LeaveStatusBadge.tsx` | 4 | Leave status badge |
| `src/components/leave/LeaveRejectDialog.tsx` | 4 | Reject reason dialog |
| `src/components/leave/LeaveDateRangePicker.tsx` | 4 | Smart date picker |
| `src/components/wfh/WfhRequestForm.tsx` | 5 | WFH request form |
| `src/components/wfh/ApplyWfhDialog.tsx` | 5 | Apply WFH dialog |
| `src/components/wfh/WfhRequestCard.tsx` | 5 | WFH card |
| `src/components/wfh/WfhRequestTable.tsx` | 5 | WFH data table |
| `src/components/wfh/WfhApprovalActions.tsx` | 5 | WFH approve/reject |
| `src/components/events/EventCard.tsx` | 5 | Event card |
| `src/components/events/EventForm.tsx` | 5 | Event form |
| `src/components/events/AddEventDialog.tsx` | 5 | Add event dialog |
| `src/components/events/EditEventDialog.tsx` | 5 | Edit event dialog |
| `src/components/events/EventTypeBadge.tsx` | 5 | Event type badge |
| `src/components/announcements/AnnouncementCard.tsx` | 5 | Announcement card |
| `src/components/announcements/AnnouncementForm.tsx` | 5 | Announcement form |
| `src/components/announcements/CreateAnnouncementDialog.tsx` | 5 | Create announcement |
| `src/components/announcements/EditAnnouncementDialog.tsx` | 5 | Edit announcement |
| `src/components/dashboard/StatCard.tsx` | 5 | Stat number card |
| `src/components/dashboard/RecentLeaveRequests.tsx` | 5 | Recent leaves widget |
| `src/components/dashboard/UpcomingEvents.tsx` | 5 | Upcoming events widget |
| `src/components/dashboard/RecentAnnouncements.tsx` | 5 | Recent announcements |
| `src/components/dashboard/TodayStatus.tsx` | 5 | Today's status widget |
| `src/components/dashboard/MiniCalendar.tsx` | 5 | Small calendar widget |
| `src/components/dashboard/LeaveBalanceWidget.tsx` | 5 | Compact leave balances |
| `src/components/dashboard/QuickActions.tsx` | 5 | Quick action grid |
| `src/components/dashboard/PendingApprovalsWidget.tsx` | 5 | Pending items widget |
| `src/components/notifications/NotificationPanel.tsx` | 6 | Notification sheet |
| `src/components/notifications/NotificationItem.tsx` | 6 | Single notification |

---

## Total Counts

| Category | Count |
|----------|-------|
| Database Migrations | 18 |
| Source Files (lib) | 7 |
| Source Files (types) | 11 |
| Source Files (validators) | 8 |
| Source Files (hooks) | 17 |
| Source Files (providers) | 5 |
| Source Files (pages) | 17 |
| Source Files (components) | 71 |
| Config Files | 6 |
| **Total Files** | **~160** |

---

> **Last Updated**: 2026-07-03
> **Author**: CelestiALabs Engineering
> **Version**: 1.0.0
