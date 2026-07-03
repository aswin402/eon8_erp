# Eon8 ERP — Technical Specification

> **Product**: Eon8 ERP — Team Management / Employee Management System
> **Version**: 1.0.0
> **Author**: Celestialabs Engineering
> **Last Updated**: 2026-07-03
> **Status**: Draft

---

## Table of Contents

1. [System Architecture](#1-system-architecture)
2. [Technology Stack](#2-technology-stack)
3. [Database Schema](#3-database-schema)
4. [API Layer](#4-api-layer)
5. [Authentication & Authorization](#5-authentication--authorization)
6. [State Management Strategy](#6-state-management-strategy)
7. [Routing Architecture](#7-routing-architecture)
8. [Component Architecture](#8-component-architecture)
9. [Folder Structure](#9-folder-structure)
10. [Error Handling Strategy](#10-error-handling-strategy)
11. [Performance Considerations](#11-performance-considerations)
12. [Security Considerations](#12-security-considerations)
13. [Testing Strategy](#13-testing-strategy)
14. [Deployment Strategy](#14-deployment-strategy)

---

## 1. System Architecture

### 1.1 High-Level Architecture

Eon8 ERP is a **Single Page Application (SPA)** that communicates with a **Supabase** backend over HTTPS. The entire frontend is a statically-compiled React application served from a CDN edge. All business logic enforcement (authorization, data validation) happens at the database layer via **Row Level Security (RLS)** policies and PostgreSQL functions, making the system secure even though the client talks directly to the database API.

```mermaid
graph TB
    subgraph "Client — Browser"
        SPA["React 19 SPA<br/>(Vite 8 + TypeScript)"]
        RQ["TanStack Query v5<br/>(Server State Cache)"]
        ZS["Zustand<br/>(Client State)"]
        RR["React Router v7<br/>(Routing)"]
        SPA --> RQ
        SPA --> ZS
        SPA --> RR
    end

    subgraph "Supabase Platform"
        AUTH["Supabase Auth<br/>(JWT Sessions)"]
        REST["PostgREST API<br/>(Auto-generated REST)"]
        RT["Realtime Engine<br/>(WebSocket)"]
        STORE["Supabase Storage<br/>(Avatars / Files)"]
        DB["PostgreSQL 15<br/>(Source of Truth)"]
        RLS["RLS Policies<br/>(Row-Level Security)"]
        FN["Database Functions<br/>(Triggers / RPCs)"]
    end

    subgraph "Hosting"
        CDN["Vercel Edge CDN<br/>(Static Assets)"]
    end

    SPA -- "HTTPS (REST)" --> REST
    SPA -- "HTTPS (Auth)" --> AUTH
    SPA -- "WSS (Subscriptions)" --> RT
    SPA -- "HTTPS (Upload)" --> STORE
    REST --> RLS --> DB
    AUTH --> DB
    RT --> DB
    FN --> DB
    CDN -- "Serves" --> SPA
```

### 1.2 Client-Server Communication Patterns

| Pattern | Transport | Library | Use Case |
|---|---|---|---|
| **CRUD Queries** | HTTPS REST | `@supabase/supabase-js` + TanStack Query | Fetching / mutating rows |
| **Authentication** | HTTPS REST | `@supabase/supabase-js` Auth module | Login, signup, session refresh |
| **Realtime** | WebSocket (WSS) | Supabase Realtime channels | Live notifications, leave-status updates |
| **File Upload** | HTTPS multipart | Supabase Storage SDK | Profile photos, attachments |
| **RPC Calls** | HTTPS POST | `supabase.rpc()` | Complex operations (e.g., bulk leave balance reset) |

### 1.3 Data Flow Diagram

```mermaid
sequenceDiagram
    participant U as User (Browser)
    participant R as React App
    participant TQ as TanStack Query
    participant S as Supabase Client
    participant API as PostgREST API
    participant DB as PostgreSQL + RLS

    U->>R: Interaction (e.g., submit leave request)
    R->>TQ: useMutation → mutate()
    TQ->>S: supabase.from('leave_requests').insert(...)
    S->>API: POST /rest/v1/leave_requests
    API->>DB: INSERT with RLS check (auth.uid())
    DB-->>API: 201 Created / 403 Forbidden
    API-->>S: Response JSON
    S-->>TQ: Resolved / Error
    TQ-->>R: onSuccess → invalidateQueries
    R-->>U: Toast notification + UI update
```

### 1.4 SPA Architecture Principles

| Principle | Implementation |
|---|---|
| **Client-side routing** | React Router v7 — no full page reloads |
| **Code splitting** | `React.lazy()` + `Suspense` per route |
| **Optimistic UI** | TanStack Query `onMutate` for instant feedback |
| **Offline-resilient caching** | `staleTime` / `gcTime` tuning per query |
| **JWT-based auth** | Supabase auto-refreshes tokens; stored in `localStorage` |
| **Edge-served static assets** | Vite build → Vercel CDN, no SSR required |

---

## 2. Technology Stack

### 2.1 Core Technologies

#### React 19

| Property | Detail |
|---|---|
| **Version** | `19.x` (stable) |
| **Purpose** | UI framework — component rendering, state, lifecycle |
| **Why chosen** | Industry standard, massive ecosystem, Concurrent features, excellent DevTools. React 19 ships Actions, `useActionState`, `useOptimistic`, and improved Suspense — all useful for form-heavy ERP flows. |
| **Alternatives rejected** | **Vue 3** — smaller ecosystem for enterprise UI libs. **Svelte 5** — fewer battle-tested component libraries like shadcn/ui. **Angular** — heavier framework overhead for a team this size. |

#### Vite 8

| Property | Detail |
|---|---|
| **Version** | `8.x` |
| **Purpose** | Build tool + development server |
| **Why chosen** | Near-instant HMR via native ESM in dev, Rolldown-based production bundling with excellent tree-shaking, first-class TypeScript support, and plugin ecosystem. Vite 8 ships the Rolldown bundler for faster builds. |
| **Alternatives rejected** | **Webpack 5** — slower dev server, more complex config. **Turbopack** — still tightly coupled to Next.js. **Parcel** — less ecosystem support and plugin flexibility. |

#### TypeScript 5.x

| Property | Detail |
|---|---|
| **Version** | `5.8+` |
| **Purpose** | Static type safety across the entire codebase |
| **Why chosen** | Catches bugs at compile time, enables superior IDE autocompletion, self-documents code via interfaces/types, integrates tightly with Zod for runtime + compile-time validation. |
| **Alternatives rejected** | **Plain JavaScript** — unacceptable for a data-heavy ERP with dozens of entity types. **Flow** — effectively abandoned. |

#### Bun 1.3+

| Property | Detail |
|---|---|
| **Version** | `1.3+` |
| **Purpose** | JavaScript runtime + package manager |
| **Why chosen** | Significantly faster `install` and script execution than Node + npm/pnpm. Native TypeScript execution for scripts. Compatible lockfile format (`bun.lock`). |
| **Alternatives rejected** | **Node + pnpm** — slower installs, requires separate TypeScript compilation for scripts. **Deno** — ecosystem compatibility gaps with npm packages. |

#### Tailwind CSS v4

| Property | Detail |
|---|---|
| **Version** | `4.x` |
| **Purpose** | Utility-first CSS framework |
| **Why chosen** | CSS-first configuration (no `tailwind.config.js`), native `@theme` directive for design tokens, built-in container queries, dramatically smaller output via automatic purging. Integrates perfectly with shadcn/ui's class-based theming. |
| **Alternatives rejected** | **Tailwind v3** — config-file based, larger footprint. **CSS Modules** — verbose for rapid prototyping. **Styled Components** — runtime overhead, poor server rendering. |

#### shadcn/ui

| Property | Detail |
|---|---|
| **Version** | Latest (copy-paste model, not versioned package) |
| **Purpose** | Accessible, composable UI component library |
| **Why chosen** | Components are copied into your codebase — full ownership and customizability. Built on Radix UI primitives (WAI-ARIA compliant). Styled with Tailwind. No vendor lock-in. |
| **Alternatives rejected** | **Material UI** — opinionated Material Design styling, runtime CSS-in-JS. **Ant Design** — heavy bundle, difficult to customize. **Chakra UI** — runtime theme provider overhead. |

#### Supabase

| Property | Detail |
|---|---|
| **Version** | Latest (`@supabase/supabase-js` v2) |
| **Purpose** | Backend-as-a-Service: Auth, Database, Realtime, Storage |
| **Why chosen** | Open-source Firebase alternative built on PostgreSQL. Provides Auth, PostgREST auto-generated API, Realtime subscriptions, and Storage — all in one platform. RLS provides database-level security without a custom backend. |
| **Alternatives rejected** | **Firebase** — NoSQL (Firestore) not suitable for relational employee/leave data. **Custom Express/NestJS API** — significant backend maintenance overhead for a small team. **Appwrite** — less mature PostgreSQL support. |

### 2.2 Supporting Libraries

#### React Router v7

| Property | Detail |
|---|---|
| **Version** | `7.x` |
| **Purpose** | Client-side routing with nested layouts |
| **Why chosen** | Mature, declarative routing with loader/action patterns, nested routes for layout composition, built-in `<Outlet />` for shared layouts. v7 unifies the React Router + Remix APIs. |
| **How it fits** | Defines the route tree, handles auth guards via layout routes, enables code-split lazy loading per page. |

#### TanStack Query v5

| Property | Detail |
|---|---|
| **Version** | `5.x` |
| **Purpose** | Server state management + caching |
| **Why chosen** | Declarative data fetching with automatic background refetching, cache invalidation, optimistic updates, and infinite query support. Eliminates boilerplate around loading/error states. `supabase-cache-helpers` provide Supabase-specific query key generation. |
| **How it fits** | Every Supabase query is wrapped in a `useQuery` / `useMutation` hook. The cache layer sits between the UI and the network. |

#### React Hook Form + Zod

| Property | Detail |
|---|---|
| **Version** | React Hook Form `7.x`, Zod `3.x` |
| **Purpose** | Performant form state management + schema validation |
| **Why chosen** | RHF uses uncontrolled inputs for minimal re-renders — critical for forms with 15+ fields (employee profile). Zod schemas provide both runtime validation and TypeScript type inference (`z.infer<typeof schema>`), eliminating duplicate type definitions. |
| **How it fits** | Every form component uses `useForm()` with a `zodResolver`. Schemas live in `src/validators/` and are shared between forms and API responses. |

#### React Big Calendar

| Property | Detail |
|---|---|
| **Version** | Latest |
| **Purpose** | Calendar views for events, holidays, and leave overview |
| **Why chosen** | Feature-rich calendar with month/week/day/agenda views, event drag-and-drop, and localization support. Works well with `date-fns` as its localizer. |
| **How it fits** | Renders on the Dashboard and dedicated Calendar page. Events, holidays, and birthdays are overlaid as colored calendar entries. |

#### date-fns

| Property | Detail |
|---|---|
| **Version** | `4.x` |
| **Purpose** | Lightweight, tree-shakeable date utilities |
| **Why chosen** | Functional API (pure functions, no mutation). Tree-shakeable — only imported functions are bundled. Excellent TypeScript support. |
| **Alternatives rejected** | **Moment.js** — deprecated, not tree-shakeable. **Day.js** — smaller API surface, less TypeScript ergonomics. **Luxon** — larger bundle. |

#### Zustand

| Property | Detail |
|---|---|
| **Version** | `5.x` |
| **Purpose** | Lightweight client-side state management |
| **Why chosen** | Minimal API (`create()`), no providers/context wrappers, built-in TypeScript support, middleware for persistence. Used only for UI state that doesn't belong in server cache or URL. |
| **How it fits** | Manages theme (light/dark), sidebar open/collapsed, modal state, and other ephemeral UI state. |

#### supabase-cache-helpers

| Property | Detail |
|---|---|
| **Version** | Latest |
| **Purpose** | Auto-generated TanStack Query keys for Supabase queries |
| **Why chosen** | Generates deterministic cache keys from Supabase query builders, enabling automatic cache invalidation after mutations without manual key management. |

---

## 3. Database Schema

### 3.1 Entity Relationship Diagram

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "has profile"
    PROFILES ||--o{ LEAVE_REQUESTS : "submits"
    PROFILES ||--o{ WFH_REQUESTS : "submits"
    PROFILES ||--|| LEAVE_BALANCES : "has balance per year"
    PROFILES ||--o{ NOTIFICATIONS : "receives"
    PROFILES ||--o{ EVENTS : "creates"
    PROFILES ||--o{ HOLIDAYS : "creates"
    PROFILES ||--o{ ANNOUNCEMENTS : "creates"
    PROFILES ||--o{ PROFILES : "manages (manager_id)"

    PROFILES {
        uuid id PK
        text employee_id UK
        text name
        text email UK
        text phone
        text avatar_url
        text department
        text designation
        text role
        uuid manager_id FK
        date joined_at
        text status
        text address
        text emergency_contact
        text emergency_phone
        timestamptz created_at
        timestamptz updated_at
    }

    HOLIDAYS {
        uuid id PK
        text title
        date date UK
        text description
        text type
        uuid created_by FK
        timestamptz created_at
    }

    EVENTS {
        uuid id PK
        text title
        text description
        date date
        time time
        text type
        uuid created_by FK
        timestamptz created_at
    }

    ANNOUNCEMENTS {
        uuid id PK
        text title
        text message
        boolean is_active
        uuid created_by FK
        timestamptz created_at
    }

    LEAVE_REQUESTS {
        uuid id PK
        uuid employee_id FK
        date start_date
        date end_date
        text reason
        text type
        text status
        text admin_remarks
        uuid approved_by FK
        timestamptz approved_at
        timestamptz created_at
    }

    LEAVE_BALANCES {
        uuid id PK
        uuid employee_id FK
        int year
        int sick_total
        int sick_used
        int casual_total
        int casual_used
        int emergency_total
        int emergency_used
    }

    WFH_REQUESTS {
        uuid id PK
        uuid employee_id FK
        date date
        text reason
        text status
        uuid approved_by FK
        timestamptz approved_at
        timestamptz created_at
    }

    WORK_SCHEDULE {
        uuid id PK
        int weekday
        boolean is_working
        timestamptz created_at
        timestamptz updated_at
    }

    DATE_OVERRIDES {
        uuid id PK
        date date UK
        text day_type
        text reason
        uuid created_by FK
        timestamptz created_at
    }

    NOTIFICATIONS {
        uuid id PK
        uuid recipient_id FK
        text title
        text message
        text type
        uuid related_id
        boolean is_read
        timestamptz created_at
    }
```

### 3.2 Complete SQL Schema

```sql
-- ============================================================
-- Eon8 ERP — Full Database Schema
-- PostgreSQL 15+ (Supabase)
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- 1. PROFILES
-- ============================================================
CREATE TABLE public.profiles (
    id              UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    employee_id     TEXT NOT NULL UNIQUE,
    name            TEXT NOT NULL,
    email           TEXT NOT NULL UNIQUE,
    phone           TEXT,
    avatar_url      TEXT,
    department      TEXT NOT NULL DEFAULT 'General',
    designation     TEXT NOT NULL DEFAULT 'Employee',
    role            TEXT NOT NULL DEFAULT 'employee'
                        CHECK (role IN ('admin', 'manager', 'employee')),
    manager_id      UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    joined_at       DATE NOT NULL DEFAULT CURRENT_DATE,
    status          TEXT NOT NULL DEFAULT 'active'
                        CHECK (status IN ('active', 'inactive', 'on_leave', 'terminated')),
    address         TEXT,
    emergency_contact TEXT,
    emergency_phone TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.profiles IS 'Employee profiles linked 1:1 with auth.users';

-- Indexes
CREATE INDEX idx_profiles_department ON public.profiles(department);
CREATE INDEX idx_profiles_role ON public.profiles(role);
CREATE INDEX idx_profiles_manager_id ON public.profiles(manager_id);
CREATE INDEX idx_profiles_status ON public.profiles(status);
CREATE INDEX idx_profiles_employee_id ON public.profiles(employee_id);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_profiles_updated
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Auto-create profile on auth signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, name, employee_id)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1)),
        'EMP-' || LPAD(nextval('public.employee_id_seq')::TEXT, 5, '0')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Sequence for auto-generated employee IDs
CREATE SEQUENCE IF NOT EXISTS public.employee_id_seq START WITH 1;

CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- 2. HOLIDAYS
-- ============================================================
CREATE TABLE public.holidays (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title       TEXT NOT NULL,
    date        DATE NOT NULL UNIQUE,
    description TEXT,
    type        TEXT NOT NULL DEFAULT 'public'
                    CHECK (type IN ('public', 'restricted', 'company', 'optional')),
    created_by  UUID NOT NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.holidays IS 'Company-wide holidays and observances';

CREATE INDEX idx_holidays_date ON public.holidays(date);
CREATE INDEX idx_holidays_type ON public.holidays(type);

-- ============================================================
-- 3. EVENTS
-- ============================================================
CREATE TABLE public.events (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title       TEXT NOT NULL,
    description TEXT,
    date        DATE NOT NULL,
    time        TIME,
    type        TEXT NOT NULL DEFAULT 'meeting'
                    CHECK (type IN ('meeting', 'birthday', 'training', 'party', 'other')),
    created_by  UUID NOT NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.events IS 'Team events, meetings, birthdays, and celebrations';

CREATE INDEX idx_events_date ON public.events(date);
CREATE INDEX idx_events_type ON public.events(type);

-- ============================================================
-- 4. ANNOUNCEMENTS
-- ============================================================
CREATE TABLE public.announcements (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title       TEXT NOT NULL,
    message     TEXT NOT NULL,
    is_active   BOOLEAN NOT NULL DEFAULT true,
    created_by  UUID NOT NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.announcements IS 'Company-wide announcements and notices';

CREATE INDEX idx_announcements_active ON public.announcements(is_active) WHERE is_active = true;

-- ============================================================
-- 5. LEAVE REQUESTS
-- ============================================================
CREATE TABLE public.leave_requests (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    start_date      DATE NOT NULL,
    end_date        DATE NOT NULL,
    reason          TEXT NOT NULL,
    type            TEXT NOT NULL
                        CHECK (type IN ('sick', 'casual', 'emergency')),
    status          TEXT NOT NULL DEFAULT 'pending'
                        CHECK (status IN ('pending', 'approved', 'rejected')),
    admin_remarks   TEXT,
    approved_by     UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    approved_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),

    -- Business rule: end_date must be >= start_date
    CONSTRAINT chk_leave_date_range CHECK (end_date >= start_date)
);

COMMENT ON TABLE public.leave_requests IS 'Employee leave applications with approval workflow';

CREATE INDEX idx_leave_requests_employee ON public.leave_requests(employee_id);
CREATE INDEX idx_leave_requests_status ON public.leave_requests(status);
CREATE INDEX idx_leave_requests_dates ON public.leave_requests(start_date, end_date);
CREATE INDEX idx_leave_requests_type ON public.leave_requests(type);

-- ============================================================
-- 6. LEAVE BALANCES
-- ============================================================
CREATE TABLE public.leave_balances (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    year            INT NOT NULL DEFAULT EXTRACT(YEAR FROM CURRENT_DATE)::INT,
    sick_total      INT NOT NULL DEFAULT 12,
    sick_used       INT NOT NULL DEFAULT 0 CHECK (sick_used >= 0),
    casual_total    INT NOT NULL DEFAULT 12,
    casual_used     INT NOT NULL DEFAULT 0 CHECK (casual_used >= 0),
    emergency_total INT NOT NULL DEFAULT 6,
    emergency_used  INT NOT NULL DEFAULT 0 CHECK (emergency_used >= 0),

    -- One balance record per employee per year
    CONSTRAINT uq_leave_balance_employee_year UNIQUE (employee_id, year),

    -- Used cannot exceed total
    CONSTRAINT chk_sick_balance CHECK (sick_used <= sick_total),
    CONSTRAINT chk_casual_balance CHECK (casual_used <= casual_total),
    CONSTRAINT chk_emergency_balance CHECK (emergency_used <= emergency_total)
);

COMMENT ON TABLE public.leave_balances IS 'Per-employee, per-year leave entitlements and usage';

CREATE INDEX idx_leave_balances_employee ON public.leave_balances(employee_id);
CREATE INDEX idx_leave_balances_year ON public.leave_balances(year);

-- ============================================================
-- 7. WFH REQUESTS
-- ============================================================
CREATE TABLE public.wfh_requests (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    employee_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    date        DATE NOT NULL,
    reason      TEXT NOT NULL,
    status      TEXT NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending', 'approved', 'rejected')),
    approved_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    approved_at TIMESTAMPTZ,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),

    -- One WFH request per employee per date
    CONSTRAINT uq_wfh_employee_date UNIQUE (employee_id, date)
);

COMMENT ON TABLE public.wfh_requests IS 'Work-from-home requests with approval workflow';

CREATE INDEX idx_wfh_requests_employee ON public.wfh_requests(employee_id);
CREATE INDEX idx_wfh_requests_status ON public.wfh_requests(status);
CREATE INDEX idx_wfh_requests_date ON public.wfh_requests(date);

-- ============================================================
-- 8. WORK SCHEDULE
-- ============================================================
CREATE TABLE public.work_schedule (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    weekday     INT NOT NULL UNIQUE CHECK (weekday BETWEEN 0 AND 6),
    is_working  BOOLEAN NOT NULL DEFAULT true,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.work_schedule IS 'Default weekly schedule (0=Sunday, 6=Saturday)';
COMMENT ON COLUMN public.work_schedule.weekday IS '0=Sunday, 1=Monday, ..., 6=Saturday';

CREATE TRIGGER on_work_schedule_updated
    BEFORE UPDATE ON public.work_schedule
    FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Seed default schedule (Mon-Fri working, Sat-Sun off)
INSERT INTO public.work_schedule (weekday, is_working) VALUES
    (0, false), -- Sunday
    (1, true),  -- Monday
    (2, true),  -- Tuesday
    (3, true),  -- Wednesday
    (4, true),  -- Thursday
    (5, true),  -- Friday
    (6, false); -- Saturday

-- ============================================================
-- 9. DATE OVERRIDES
-- ============================================================
CREATE TABLE public.date_overrides (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    date        DATE NOT NULL UNIQUE,
    day_type    TEXT NOT NULL
                    CHECK (day_type IN ('working', 'holiday', 'half_day')),
    reason      TEXT,
    created_by  UUID NOT NULL REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.date_overrides IS 'Per-date exceptions to the default work schedule';

CREATE INDEX idx_date_overrides_date ON public.date_overrides(date);

-- ============================================================
-- 10. NOTIFICATIONS
-- ============================================================
CREATE TABLE public.notifications (
    id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    title        TEXT NOT NULL,
    message      TEXT NOT NULL,
    type         TEXT NOT NULL DEFAULT 'info'
                     CHECK (type IN ('info', 'leave', 'wfh', 'announcement', 'event', 'system')),
    related_id   UUID,
    is_read      BOOLEAN NOT NULL DEFAULT false,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.notifications IS 'In-app notification feed per employee';

CREATE INDEX idx_notifications_recipient ON public.notifications(recipient_id);
CREATE INDEX idx_notifications_unread ON public.notifications(recipient_id, is_read)
    WHERE is_read = false;
CREATE INDEX idx_notifications_created ON public.notifications(created_at DESC);
```

### 3.3 Row Level Security Policies

```sql
-- ============================================================
-- RLS POLICIES — Every table must have RLS enabled
-- ============================================================

-- ------- PROFILES -------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Everyone can read all profiles (needed for employee directory)
CREATE POLICY "profiles_select_all"
    ON public.profiles FOR SELECT
    USING (true);

-- Users can update their own profile (limited fields)
CREATE POLICY "profiles_update_own"
    ON public.profiles FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (
        auth.uid() = id
        -- Prevent self-role-escalation: role and employee_id cannot be changed by self
        AND role = (SELECT role FROM public.profiles WHERE id = auth.uid())
        AND employee_id = (SELECT employee_id FROM public.profiles WHERE id = auth.uid())
    );

-- Admins can update any profile
CREATE POLICY "profiles_update_admin"
    ON public.profiles FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- No direct INSERT from client (handled by trigger on auth.users)
-- No DELETE from client (handled via Supabase Dashboard)

-- ------- HOLIDAYS -------
ALTER TABLE public.holidays ENABLE ROW LEVEL SECURITY;

CREATE POLICY "holidays_select_all"
    ON public.holidays FOR SELECT
    USING (true);

CREATE POLICY "holidays_insert_admin"
    ON public.holidays FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "holidays_update_admin"
    ON public.holidays FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "holidays_delete_admin"
    ON public.holidays FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- ------- EVENTS -------
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "events_select_all"
    ON public.events FOR SELECT
    USING (true);

CREATE POLICY "events_insert_admin_manager"
    ON public.events FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'manager')
        )
    );

CREATE POLICY "events_update_creator"
    ON public.events FOR UPDATE
    USING (created_by = auth.uid());

CREATE POLICY "events_delete_admin"
    ON public.events FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- ------- ANNOUNCEMENTS -------
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "announcements_select_all"
    ON public.announcements FOR SELECT
    USING (true);

CREATE POLICY "announcements_insert_admin"
    ON public.announcements FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "announcements_update_admin"
    ON public.announcements FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "announcements_delete_admin"
    ON public.announcements FOR DELETE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- ------- LEAVE REQUESTS -------
ALTER TABLE public.leave_requests ENABLE ROW LEVEL SECURITY;

-- Employees see own requests; admins/managers see all
CREATE POLICY "leave_requests_select"
    ON public.leave_requests FOR SELECT
    USING (
        employee_id = auth.uid()
        OR EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'manager')
        )
    );

-- Employees can insert own requests only
CREATE POLICY "leave_requests_insert_own"
    ON public.leave_requests FOR INSERT
    WITH CHECK (
        employee_id = auth.uid()
        AND status = 'pending'
    );

-- Admins/managers can update (approve/reject)
CREATE POLICY "leave_requests_update_admin"
    ON public.leave_requests FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'manager')
        )
    );

-- Employees can cancel (delete) own pending requests
CREATE POLICY "leave_requests_delete_own_pending"
    ON public.leave_requests FOR DELETE
    USING (
        employee_id = auth.uid()
        AND status = 'pending'
    );

-- ------- LEAVE BALANCES -------
ALTER TABLE public.leave_balances ENABLE ROW LEVEL SECURITY;

-- Employees see own balances; admins see all
CREATE POLICY "leave_balances_select"
    ON public.leave_balances FOR SELECT
    USING (
        employee_id = auth.uid()
        OR EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Only system (via trigger/RPC) modifies balances — no direct client writes
CREATE POLICY "leave_balances_modify_admin"
    ON public.leave_balances FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- ------- WFH REQUESTS -------
ALTER TABLE public.wfh_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "wfh_requests_select"
    ON public.wfh_requests FOR SELECT
    USING (
        employee_id = auth.uid()
        OR EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'manager')
        )
    );

CREATE POLICY "wfh_requests_insert_own"
    ON public.wfh_requests FOR INSERT
    WITH CHECK (
        employee_id = auth.uid()
        AND status = 'pending'
    );

CREATE POLICY "wfh_requests_update_admin"
    ON public.wfh_requests FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('admin', 'manager')
        )
    );

CREATE POLICY "wfh_requests_delete_own_pending"
    ON public.wfh_requests FOR DELETE
    USING (
        employee_id = auth.uid()
        AND status = 'pending'
    );

-- ------- WORK SCHEDULE -------
ALTER TABLE public.work_schedule ENABLE ROW LEVEL SECURITY;

CREATE POLICY "work_schedule_select_all"
    ON public.work_schedule FOR SELECT
    USING (true);

CREATE POLICY "work_schedule_modify_admin"
    ON public.work_schedule FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- ------- DATE OVERRIDES -------
ALTER TABLE public.date_overrides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "date_overrides_select_all"
    ON public.date_overrides FOR SELECT
    USING (true);

CREATE POLICY "date_overrides_modify_admin"
    ON public.date_overrides FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- ------- NOTIFICATIONS -------
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Users see only their own notifications
CREATE POLICY "notifications_select_own"
    ON public.notifications FOR SELECT
    USING (recipient_id = auth.uid());

-- Users can mark own notifications as read
CREATE POLICY "notifications_update_own"
    ON public.notifications FOR UPDATE
    USING (recipient_id = auth.uid())
    WITH CHECK (recipient_id = auth.uid());

-- System/admin can insert notifications for anyone
CREATE POLICY "notifications_insert"
    ON public.notifications FOR INSERT
    WITH CHECK (true);  -- Controlled by application logic and DB functions

-- Users can delete own notifications
CREATE POLICY "notifications_delete_own"
    ON public.notifications FOR DELETE
    USING (recipient_id = auth.uid());
```

### 3.4 Database Functions & Triggers

```sql
-- ============================================================
-- BUSINESS LOGIC FUNCTIONS
-- ============================================================

-- Approve a leave request and deduct from balance
CREATE OR REPLACE FUNCTION public.approve_leave_request(
    p_request_id UUID,
    p_admin_remarks TEXT DEFAULT NULL
)
RETURNS VOID AS $$
DECLARE
    v_request   RECORD;
    v_days      INT;
    v_col_used  TEXT;
BEGIN
    -- Fetch the request
    SELECT * INTO v_request
    FROM public.leave_requests
    WHERE id = p_request_id AND status = 'pending';

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Leave request not found or already processed';
    END IF;

    -- Calculate working days between start and end
    v_days := (v_request.end_date - v_request.start_date) + 1;

    -- Determine which balance column to update
    v_col_used := v_request.type || '_used';

    -- Update the leave balance
    EXECUTE format(
        'UPDATE public.leave_balances SET %I = %I + $1 WHERE employee_id = $2 AND year = $3',
        v_col_used, v_col_used
    ) USING v_days, v_request.employee_id, EXTRACT(YEAR FROM v_request.start_date)::INT;

    -- Update the request status
    UPDATE public.leave_requests
    SET status = 'approved',
        approved_by = auth.uid(),
        approved_at = now(),
        admin_remarks = p_admin_remarks
    WHERE id = p_request_id;

    -- Create notification for the employee
    INSERT INTO public.notifications (recipient_id, title, message, type, related_id)
    VALUES (
        v_request.employee_id,
        'Leave Approved',
        format('Your %s leave from %s to %s has been approved.',
               v_request.type, v_request.start_date, v_request.end_date),
        'leave',
        p_request_id
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Reject a leave request
CREATE OR REPLACE FUNCTION public.reject_leave_request(
    p_request_id UUID,
    p_admin_remarks TEXT DEFAULT NULL
)
RETURNS VOID AS $$
DECLARE
    v_request RECORD;
BEGIN
    SELECT * INTO v_request
    FROM public.leave_requests
    WHERE id = p_request_id AND status = 'pending';

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Leave request not found or already processed';
    END IF;

    UPDATE public.leave_requests
    SET status = 'rejected',
        approved_by = auth.uid(),
        approved_at = now(),
        admin_remarks = p_admin_remarks
    WHERE id = p_request_id;

    INSERT INTO public.notifications (recipient_id, title, message, type, related_id)
    VALUES (
        v_request.employee_id,
        'Leave Rejected',
        format('Your %s leave from %s to %s has been rejected. Remarks: %s',
               v_request.type, v_request.start_date, v_request.end_date,
               COALESCE(p_admin_remarks, 'None')),
        'leave',
        p_request_id
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Initialize leave balance for a new employee
CREATE OR REPLACE FUNCTION public.init_leave_balance()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.leave_balances (employee_id, year)
    VALUES (NEW.id, EXTRACT(YEAR FROM CURRENT_DATE)::INT)
    ON CONFLICT (employee_id, year) DO NOTHING;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_profile_created_init_balance
    AFTER INSERT ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.init_leave_balance();

-- Yearly reset of all leave balances (called via pg_cron or manual RPC)
CREATE OR REPLACE FUNCTION public.reset_yearly_leave_balances(p_year INT)
RETURNS VOID AS $$
BEGIN
    INSERT INTO public.leave_balances (employee_id, year)
    SELECT id, p_year
    FROM public.profiles
    WHERE status = 'active'
    ON CONFLICT (employee_id, year) DO NOTHING;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Notify on new announcement
CREATE OR REPLACE FUNCTION public.notify_on_announcement()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.notifications (recipient_id, title, message, type, related_id)
    SELECT
        p.id,
        'New Announcement',
        NEW.title,
        'announcement',
        NEW.id
    FROM public.profiles p
    WHERE p.status = 'active' AND p.id != NEW.created_by;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_announcement_created
    AFTER INSERT ON public.announcements
    FOR EACH ROW EXECUTE FUNCTION public.notify_on_announcement();
```

### 3.5 Supabase Storage Buckets

```sql
-- Avatar storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('avatars', 'avatars', true);

-- Storage RLS: users can upload their own avatar
CREATE POLICY "avatars_upload_own"
    ON storage.objects FOR INSERT
    WITH CHECK (
        bucket_id = 'avatars'
        AND auth.uid()::TEXT = (storage.foldername(name))[1]
    );

-- Anyone can view avatars
CREATE POLICY "avatars_select_all"
    ON storage.objects FOR SELECT
    USING (bucket_id = 'avatars');

-- Users can update/delete their own avatar
CREATE POLICY "avatars_update_own"
    ON storage.objects FOR UPDATE
    USING (
        bucket_id = 'avatars'
        AND auth.uid()::TEXT = (storage.foldername(name))[1]
    );

CREATE POLICY "avatars_delete_own"
    ON storage.objects FOR DELETE
    USING (
        bucket_id = 'avatars'
        AND auth.uid()::TEXT = (storage.foldername(name))[1]
    );
```

---

## 4. API Layer

### 4.1 TypeScript Types (shared across all modules)

```typescript
// src/types/database.ts

export type UserRole = 'admin' | 'manager' | 'employee';
export type EmployeeStatus = 'active' | 'inactive' | 'on_leave' | 'terminated';
export type LeaveType = 'sick' | 'casual' | 'emergency';
export type LeaveStatus = 'pending' | 'approved' | 'rejected';
export type HolidayType = 'public' | 'restricted' | 'company' | 'optional';
export type EventType = 'meeting' | 'birthday' | 'training' | 'party' | 'other';
export type DayType = 'working' | 'holiday' | 'half_day';
export type NotificationType = 'info' | 'leave' | 'wfh' | 'announcement' | 'event' | 'system';

export interface Profile {
  id: string;
  employee_id: string;
  name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  department: string;
  designation: string;
  role: UserRole;
  manager_id: string | null;
  joined_at: string;
  status: EmployeeStatus;
  address: string | null;
  emergency_contact: string | null;
  emergency_phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface Holiday {
  id: string;
  title: string;
  date: string;
  description: string | null;
  type: HolidayType;
  created_by: string;
  created_at: string;
}

export interface Event {
  id: string;
  title: string;
  description: string | null;
  date: string;
  time: string | null;
  type: EventType;
  created_by: string;
  created_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  is_active: boolean;
  created_by: string;
  created_at: string;
}

export interface LeaveRequest {
  id: string;
  employee_id: string;
  start_date: string;
  end_date: string;
  reason: string;
  type: LeaveType;
  status: LeaveStatus;
  admin_remarks: string | null;
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
  // Joined fields
  employee?: Profile;
  approver?: Profile;
}

export interface LeaveBalance {
  id: string;
  employee_id: string;
  year: number;
  sick_total: number;
  sick_used: number;
  casual_total: number;
  casual_used: number;
  emergency_total: number;
  emergency_used: number;
}

export interface WfhRequest {
  id: string;
  employee_id: string;
  date: string;
  reason: string;
  status: LeaveStatus;
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
  employee?: Profile;
}

export interface WorkSchedule {
  id: string;
  weekday: number;
  is_working: boolean;
  created_at: string;
  updated_at: string;
}

export interface DateOverride {
  id: string;
  date: string;
  day_type: DayType;
  reason: string | null;
  created_by: string;
  created_at: string;
}

export interface Notification {
  id: string;
  recipient_id: string;
  title: string;
  message: string;
  type: NotificationType;
  related_id: string | null;
  is_read: boolean;
  created_at: string;
}
```

### 4.2 Supabase Client Setup

```typescript
// src/lib/supabase.ts

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});
```

### 4.3 TanStack Query Hooks by Module

#### Profiles Module

```typescript
// src/hooks/use-profiles.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/types/database';

export const profileKeys = {
  all: ['profiles'] as const,
  lists: () => [...profileKeys.all, 'list'] as const,
  list: (filters: Record<string, unknown>) => [...profileKeys.lists(), filters] as const,
  details: () => [...profileKeys.all, 'detail'] as const,
  detail: (id: string) => [...profileKeys.details(), id] as const,
  me: () => [...profileKeys.all, 'me'] as const,
};

/** Fetch all profiles (admin/manager only useful, but RLS allows all to read) */
export function useProfiles(filters?: { department?: string; status?: string }) {
  return useQuery({
    queryKey: profileKeys.list(filters ?? {}),
    queryFn: async () => {
      let query = supabase
        .from('profiles')
        .select('*')
        .order('name');

      if (filters?.department) query = query.eq('department', filters.department);
      if (filters?.status) query = query.eq('status', filters.status);

      const { data, error } = await query;
      if (error) throw error;
      return data as Profile[];
    },
  });
}

/** Fetch the currently authenticated user's profile */
export function useCurrentProfile() {
  return useQuery({
    queryKey: profileKeys.me(),
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      return data as Profile;
    },
    staleTime: 5 * 60 * 1000, // Profile rarely changes — 5 min stale
  });
}

/** Update profile */
export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Profile> & { id: string }) => {
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data as Profile;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: profileKeys.all });
      queryClient.setQueryData(profileKeys.detail(data.id), data);
    },
  });
}
```

#### Leave Module

```typescript
// src/hooks/use-leave.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { LeaveRequest, LeaveBalance } from '@/types/database';

export const leaveKeys = {
  all: ['leave'] as const,
  requests: () => [...leaveKeys.all, 'requests'] as const,
  myRequests: () => [...leaveKeys.requests(), 'mine'] as const,
  allRequests: (status?: string) => [...leaveKeys.requests(), 'all', status] as const,
  balances: () => [...leaveKeys.all, 'balances'] as const,
  myBalance: (year: number) => [...leaveKeys.balances(), 'mine', year] as const,
};

/** Current user's leave requests */
export function useMyLeaveRequests() {
  return useQuery({
    queryKey: leaveKeys.myRequests(),
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('leave_requests')
        .select('*, employee:profiles!employee_id(*), approver:profiles!approved_by(*)')
        .eq('employee_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as LeaveRequest[];
    },
  });
}

/** All leave requests (admin/manager) */
export function useAllLeaveRequests(status?: string) {
  return useQuery({
    queryKey: leaveKeys.allRequests(status),
    queryFn: async () => {
      let query = supabase
        .from('leave_requests')
        .select('*, employee:profiles!employee_id(*), approver:profiles!approved_by(*)')
        .order('created_at', { ascending: false });

      if (status) query = query.eq('status', status);

      const { data, error } = await query;
      if (error) throw error;
      return data as LeaveRequest[];
    },
  });
}

/** Current user's leave balance for a given year */
export function useMyLeaveBalance(year: number) {
  return useQuery({
    queryKey: leaveKeys.myBalance(year),
    queryFn: async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('leave_balances')
        .select('*')
        .eq('employee_id', user.id)
        .eq('year', year)
        .single();

      if (error) throw error;
      return data as LeaveBalance;
    },
    staleTime: 60 * 1000, // 1 min
  });
}

/** Submit a leave request — optimistic insert */
export function useSubmitLeaveRequest() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: Omit<LeaveRequest, 'id' | 'status' | 'admin_remarks' | 'approved_by' | 'approved_at' | 'created_at' | 'employee' | 'approver'>) => {
      const { data, error } = await supabase
        .from('leave_requests')
        .insert(request)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    // Optimistic update
    onMutate: async (newRequest) => {
      await queryClient.cancelQueries({ queryKey: leaveKeys.myRequests() });
      const previous = queryClient.getQueryData<LeaveRequest[]>(leaveKeys.myRequests());

      queryClient.setQueryData<LeaveRequest[]>(leaveKeys.myRequests(), (old = []) => [
        {
          ...newRequest,
          id: crypto.randomUUID(),
          status: 'pending',
          admin_remarks: null,
          approved_by: null,
          approved_at: null,
          created_at: new Date().toISOString(),
        } as LeaveRequest,
        ...old,
      ]);

      return { previous };
    },
    onError: (_err, _newRequest, context) => {
      if (context?.previous) {
        queryClient.setQueryData(leaveKeys.myRequests(), context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: leaveKeys.requests() });
      queryClient.invalidateQueries({ queryKey: leaveKeys.balances() });
    },
  });
}

/** Approve leave (admin/manager) via RPC */
export function useApproveLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ requestId, remarks }: { requestId: string; remarks?: string }) => {
      const { error } = await supabase.rpc('approve_leave_request', {
        p_request_id: requestId,
        p_admin_remarks: remarks ?? null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: leaveKeys.all });
    },
  });
}

/** Reject leave (admin/manager) via RPC */
export function useRejectLeave() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ requestId, remarks }: { requestId: string; remarks?: string }) => {
      const { error } = await supabase.rpc('reject_leave_request', {
        p_request_id: requestId,
        p_admin_remarks: remarks ?? null,
      });
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: leaveKeys.all });
    },
  });
}
```

#### Notifications Module (with Realtime)

```typescript
// src/hooks/use-notifications.ts

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { Notification } from '@/types/database';

export const notificationKeys = {
  all: ['notifications'] as const,
  unread: () => [...notificationKeys.all, 'unread'] as const,
  list: () => [...notificationKeys.all, 'list'] as const,
};

export function useNotifications() {
  return useQuery({
    queryKey: notificationKeys.list(),
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      return data as Notification[];
    },
  });
}

export function useUnreadCount() {
  return useQuery({
    queryKey: notificationKeys.unread(),
    queryFn: async () => {
      const { count, error } = await supabase
        .from('notifications')
        .select('*', { count: 'exact', head: true })
        .eq('is_read', false);

      if (error) throw error;
      return count ?? 0;
    },
    refetchInterval: 30_000, // Poll every 30s as fallback
  });
}

/** Subscribe to realtime notification inserts */
export function useNotificationSubscription() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const channel = supabase
      .channel('notifications-realtime')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
        },
        () => {
          queryClient.invalidateQueries({ queryKey: notificationKeys.all });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);
}

export function useMarkAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (notificationId: string) => {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}

export function useMarkAllAsRead() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('is_read', false);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
}
```

---

## 5. Authentication & Authorization

### 5.1 Auth Flow

```mermaid
sequenceDiagram
    participant U as User
    participant App as React App
    participant Auth as Supabase Auth
    participant DB as PostgreSQL

    U->>App: Enter email + password
    App->>Auth: signInWithPassword()
    Auth->>DB: Verify credentials
    DB-->>Auth: JWT + refresh token
    Auth-->>App: Session { access_token, user }
    App->>App: Store in localStorage (auto by Supabase)
    App->>DB: Fetch profile (with JWT in header)
    DB-->>App: Profile { role, name, ... }
    App->>App: Route to Dashboard based on role
```

### 5.2 Auth Service

```typescript
// src/services/auth.ts

import { supabase } from '@/lib/supabase';

export const authService = {
  /** Email/password sign in */
  async signIn(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  },

  /** Sign out and clear session */
  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  /** Get current session (null if not logged in) */
  async getSession() {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) throw error;
    return session;
  },

  /** Listen for auth state changes */
  onAuthStateChange(callback: (event: string, session: unknown) => void) {
    return supabase.auth.onAuthStateChange(callback);
  },
};
```

### 5.3 Auth Provider

```typescript
// src/providers/auth-provider.tsx

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/types/database';

interface AuthContext {
  user: User | null;
  profile: Profile | null;
  session: Session | null;
  isLoading: boolean;
  isAdmin: boolean;
  isManager: boolean;
}

const AuthCtx = createContext<AuthContext | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initial session check
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) fetchProfile(session.user.id);
      else setIsLoading(false);
    });

    // Listen for changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        setSession(session);
        if (session?.user) {
          await fetchProfile(session.user.id);
        } else {
          setProfile(null);
          setIsLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId: string) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    setProfile(data as Profile | null);
    setIsLoading(false);
  }

  const value: AuthContext = {
    user: session?.user ?? null,
    profile,
    session,
    isLoading,
    isAdmin: profile?.role === 'admin',
    isManager: profile?.role === 'manager',
  };

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
```

### 5.4 Protected Route Component

```typescript
// src/components/common/protected-route.tsx

import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/providers/auth-provider';
import { Loader } from '@/components/common/loader';
import type { UserRole } from '@/types/database';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, profile, isLoading } = useAuth();

  if (isLoading) return <Loader fullScreen />;
  if (!user) return <Navigate to="/login" replace />;

  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
}
```

### 5.5 Role-Based Access Matrix

| Resource | Admin | Manager | Employee |
|---|:---:|:---:|:---:|
| View all employees | ✅ | ✅ | ✅ (directory only) |
| Edit any employee profile | ✅ | ❌ | ❌ |
| Edit own profile | ✅ | ✅ | ✅ |
| View all leave requests | ✅ | ✅ | ❌ (own only) |
| Approve/reject leave | ✅ | ✅ | ❌ |
| Submit leave request | ✅ | ✅ | ✅ |
| Manage holidays | ✅ | ❌ | ❌ |
| Create events | ✅ | ✅ | ❌ |
| Manage announcements | ✅ | ❌ | ❌ |
| Configure work schedule | ✅ | ❌ | ❌ |
| Manage date overrides | ✅ | ❌ | ❌ |
| View own notifications | ✅ | ✅ | ✅ |

---

## 6. State Management Strategy

### 6.1 State Categorization

```mermaid
graph LR
    subgraph "Server State (TanStack Query)"
        S1["Profiles"]
        S2["Leave Requests"]
        S3["Leave Balances"]
        S4["Holidays"]
        S5["Events"]
        S6["Notifications"]
        S7["Announcements"]
        S8["WFH Requests"]
        S9["Work Schedule"]
    end

    subgraph "Client State (Zustand)"
        C1["Theme (light/dark)"]
        C2["Sidebar collapsed"]
        C3["Modal open state"]
        C4["Active filters"]
    end

    subgraph "Form State (React Hook Form)"
        F1["Leave request form"]
        F2["Profile edit form"]
        F3["Holiday form"]
        F4["Event form"]
    end

    subgraph "URL State (React Router)"
        U1["Current route"]
        U2["Search params (page, filter)"]
        U3["Tab selection"]
    end
```

### 6.2 Zustand Store

```typescript
// src/store/ui-store.ts

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UIState {
  // Sidebar
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;

  // Theme
  theme: 'light' | 'dark' | 'system';
  setTheme: (theme: 'light' | 'dark' | 'system') => void;

  // Modal
  activeModal: string | null;
  modalData: unknown;
  openModal: (id: string, data?: unknown) => void;
  closeModal: () => void;
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

      theme: 'system',
      setTheme: (theme) => set({ theme }),

      activeModal: null,
      modalData: null,
      openModal: (id, data = null) => set({ activeModal: id, modalData: data }),
      closeModal: () => set({ activeModal: null, modalData: null }),
    }),
    {
      name: 'eon8-ui',
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        theme: state.theme,
      }),
    }
  )
);
```

### 6.3 TanStack Query Configuration

```typescript
// src/providers/query-provider.tsx

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import type { ReactNode } from 'react';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 2 * 60 * 1000,        // 2 minutes default stale time
      gcTime: 10 * 60 * 1000,           // 10 minutes garbage collection
      retry: 2,                          // Retry failed requests twice
      refetchOnWindowFocus: true,        // Refetch when tab regains focus
      refetchOnReconnect: true,          // Refetch when network reconnects
    },
    mutations: {
      retry: 1,
    },
  },
});

export function QueryProvider({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
    </QueryClientProvider>
  );
}
```

---

## 7. Routing Architecture

### 7.1 Complete Route Table

| Path | Component | Auth | Roles | Layout | Lazy |
|---|---|:---:|---|---|:---:|
| `/login` | `LoginPage` | ❌ | — | `AuthLayout` | ✅ |
| `/` | Redirect → `/dashboard` | ✅ | All | — | ❌ |
| `/dashboard` | `DashboardPage` | ✅ | All | `AppLayout` | ✅ |
| `/employees` | `EmployeeListPage` | ✅ | All | `AppLayout` | ✅ |
| `/employees/:id` | `EmployeeDetailPage` | ✅ | All | `AppLayout` | ✅ |
| `/employees/:id/edit` | `EmployeeEditPage` | ✅ | Admin | `AppLayout` | ✅ |
| `/profile` | `MyProfilePage` | ✅ | All | `AppLayout` | ✅ |
| `/profile/edit` | `EditMyProfilePage` | ✅ | All | `AppLayout` | ✅ |
| `/leave` | `LeavePage` | ✅ | All | `AppLayout` | ✅ |
| `/leave/apply` | `LeaveApplyPage` | ✅ | All | `AppLayout` | ✅ |
| `/leave/manage` | `LeaveManagePage` | ✅ | Admin, Manager | `AppLayout` | ✅ |
| `/wfh` | `WfhPage` | ✅ | All | `AppLayout` | ✅ |
| `/wfh/apply` | `WfhApplyPage` | ✅ | All | `AppLayout` | ✅ |
| `/wfh/manage` | `WfhManagePage` | ✅ | Admin, Manager | `AppLayout` | ✅ |
| `/calendar` | `CalendarPage` | ✅ | All | `AppLayout` | ✅ |
| `/holidays` | `HolidaysPage` | ✅ | All | `AppLayout` | ✅ |
| `/holidays/manage` | `HolidayManagePage` | ✅ | Admin | `AppLayout` | ✅ |
| `/announcements` | `AnnouncementsPage` | ✅ | All | `AppLayout` | ✅ |
| `/announcements/manage` | `AnnouncementManagePage` | ✅ | Admin | `AppLayout` | ✅ |
| `/settings` | `SettingsPage` | ✅ | Admin | `AppLayout` | ✅ |
| `/settings/schedule` | `WorkSchedulePage` | ✅ | Admin | `AppLayout` | ✅ |
| `/notifications` | `NotificationsPage` | ✅ | All | `AppLayout` | ✅ |
| `/unauthorized` | `UnauthorizedPage` | ✅ | All | `AppLayout` | ❌ |
| `*` | `NotFoundPage` | ❌ | — | `MinimalLayout` | ❌ |

### 7.2 Route Configuration

```typescript
// src/router.tsx

import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '@/components/common/protected-route';
import { AppLayout } from '@/components/layout/app-layout';
import { AuthLayout } from '@/components/layout/auth-layout';
import { Loader } from '@/components/common/loader';

// Lazy-loaded pages
const LoginPage = lazy(() => import('@/pages/login'));
const DashboardPage = lazy(() => import('@/pages/dashboard'));
const EmployeeListPage = lazy(() => import('@/pages/employees/list'));
const EmployeeDetailPage = lazy(() => import('@/pages/employees/detail'));
const EmployeeEditPage = lazy(() => import('@/pages/employees/edit'));
const MyProfilePage = lazy(() => import('@/pages/profile'));
const EditMyProfilePage = lazy(() => import('@/pages/profile/edit'));
const LeavePage = lazy(() => import('@/pages/leave'));
const LeaveApplyPage = lazy(() => import('@/pages/leave/apply'));
const LeaveManagePage = lazy(() => import('@/pages/leave/manage'));
const WfhPage = lazy(() => import('@/pages/wfh'));
const WfhApplyPage = lazy(() => import('@/pages/wfh/apply'));
const WfhManagePage = lazy(() => import('@/pages/wfh/manage'));
const CalendarPage = lazy(() => import('@/pages/calendar'));
const HolidaysPage = lazy(() => import('@/pages/holidays'));
const HolidayManagePage = lazy(() => import('@/pages/holidays/manage'));
const AnnouncementsPage = lazy(() => import('@/pages/announcements'));
const AnnouncementManagePage = lazy(() => import('@/pages/announcements/manage'));
const SettingsPage = lazy(() => import('@/pages/settings'));
const WorkSchedulePage = lazy(() => import('@/pages/settings/schedule'));
const NotificationsPage = lazy(() => import('@/pages/notifications'));
const NotFoundPage = lazy(() => import('@/pages/not-found'));
const UnauthorizedPage = lazy(() => import('@/pages/unauthorized'));

function SuspenseWrapper({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Loader fullScreen />}>{children}</Suspense>;
}

export const router = createBrowserRouter([
  // Public routes
  {
    element: <AuthLayout />,
    children: [
      {
        path: '/login',
        element: <SuspenseWrapper><LoginPage /></SuspenseWrapper>,
      },
    ],
  },

  // Protected routes — all roles
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/dashboard" replace /> },
          { path: 'dashboard', element: <SuspenseWrapper><DashboardPage /></SuspenseWrapper> },
          { path: 'employees', element: <SuspenseWrapper><EmployeeListPage /></SuspenseWrapper> },
          { path: 'employees/:id', element: <SuspenseWrapper><EmployeeDetailPage /></SuspenseWrapper> },
          { path: 'profile', element: <SuspenseWrapper><MyProfilePage /></SuspenseWrapper> },
          { path: 'profile/edit', element: <SuspenseWrapper><EditMyProfilePage /></SuspenseWrapper> },
          { path: 'leave', element: <SuspenseWrapper><LeavePage /></SuspenseWrapper> },
          { path: 'leave/apply', element: <SuspenseWrapper><LeaveApplyPage /></SuspenseWrapper> },
          { path: 'wfh', element: <SuspenseWrapper><WfhPage /></SuspenseWrapper> },
          { path: 'wfh/apply', element: <SuspenseWrapper><WfhApplyPage /></SuspenseWrapper> },
          { path: 'calendar', element: <SuspenseWrapper><CalendarPage /></SuspenseWrapper> },
          { path: 'holidays', element: <SuspenseWrapper><HolidaysPage /></SuspenseWrapper> },
          { path: 'announcements', element: <SuspenseWrapper><AnnouncementsPage /></SuspenseWrapper> },
          { path: 'notifications', element: <SuspenseWrapper><NotificationsPage /></SuspenseWrapper> },
          { path: 'unauthorized', element: <UnauthorizedPage /> },
        ],
      },
    ],
  },

  // Protected routes — admin + manager only
  {
    element: <ProtectedRoute allowedRoles={['admin', 'manager']} />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: 'leave/manage', element: <SuspenseWrapper><LeaveManagePage /></SuspenseWrapper> },
          { path: 'wfh/manage', element: <SuspenseWrapper><WfhManagePage /></SuspenseWrapper> },
        ],
      },
    ],
  },

  // Protected routes — admin only
  {
    element: <ProtectedRoute allowedRoles={['admin']} />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: 'employees/:id/edit', element: <SuspenseWrapper><EmployeeEditPage /></SuspenseWrapper> },
          { path: 'holidays/manage', element: <SuspenseWrapper><HolidayManagePage /></SuspenseWrapper> },
          { path: 'announcements/manage', element: <SuspenseWrapper><AnnouncementManagePage /></SuspenseWrapper> },
          { path: 'settings', element: <SuspenseWrapper><SettingsPage /></SuspenseWrapper> },
          { path: 'settings/schedule', element: <SuspenseWrapper><WorkSchedulePage /></SuspenseWrapper> },
        ],
      },
    ],
  },

  // Catch-all
  { path: '*', element: <SuspenseWrapper><NotFoundPage /></SuspenseWrapper> },
]);
```

---

## 8. Component Architecture

### 8.1 Component Hierarchy

```mermaid
graph TB
    App["App"]
    App --> QP["QueryProvider"]
    QP --> AP["AuthProvider"]
    AP --> TP["ThemeProvider"]
    TP --> Toast["Toaster (sonner)"]
    TP --> Router["RouterProvider"]

    Router --> AuthLayout
    Router --> AppLayout

    AuthLayout --> LoginPage

    AppLayout --> Sidebar
    AppLayout --> Header
    AppLayout --> Outlet["Page Outlet"]

    Sidebar --> SidebarNav
    Sidebar --> SidebarUserCard

    Header --> SearchBar
    Header --> NotifBell["NotificationBell"]
    Header --> UserMenu["UserDropdown"]

    Outlet --> DashboardPage
    Outlet --> EmployeePages
    Outlet --> LeavePages
    Outlet --> CalendarPage

    DashboardPage --> StatCards["StatsCards"]
    DashboardPage --> LeaveOverview["LeaveOverviewWidget"]
    DashboardPage --> UpcomingEvents["UpcomingEventsWidget"]
    DashboardPage --> AnnouncementBanner["AnnouncementBanner"]
    DashboardPage --> BirthdayWidget["BirthdayWidget"]
    DashboardPage --> QuickActions["QuickActions"]
```

### 8.2 Component Inventory

#### Shared / Common Components (`src/components/common/`)

| Component | Purpose |
|---|---|
| `Loader` | Full-screen and inline loading spinners |
| `EmptyState` | Placeholder when a list has no data |
| `ErrorFallback` | Error boundary fallback UI |
| `PageHeader` | Page title + breadcrumb + actions |
| `ConfirmDialog` | Reusable confirmation modal |
| `StatusBadge` | Color-coded status pill (pending/approved/rejected/active) |
| `AvatarWithFallback` | Profile photo with initials fallback |
| `DataTable` | Reusable table with sorting, pagination, filtering |
| `SearchInput` | Debounced search field |
| `ProtectedRoute` | Auth + role guard wrapper |

#### Layout Components (`src/components/layout/`)

| Component | Purpose |
|---|---|
| `AppLayout` | Main app shell: sidebar + header + content area |
| `AuthLayout` | Centered card layout for login page |
| `Sidebar` | Collapsible nav with role-aware menu items |
| `Header` | Top bar with search, notifications, user menu |
| `MobileSidebar` | Sheet-based sidebar for small screens |

#### Dashboard Widgets (`src/components/dashboard/`)

| Component | Purpose |
|---|---|
| `StatsCards` | Grid of metric cards (total employees, pending leaves, etc.) |
| `LeaveOverviewWidget` | Donut chart of leave balance |
| `UpcomingEventsWidget` | Next 5 events list |
| `AnnouncementBanner` | Active announcement ticker/card |
| `BirthdayWidget` | Upcoming birthdays this week/month |
| `QuickActions` | Shortcut buttons (Apply Leave, WFH, etc.) |
| `RecentActivityWidget` | Latest leave/WFH activity feed |

#### Employee Components (`src/components/employees/`)

| Component | Purpose |
|---|---|
| `EmployeeCard` | Grid card view of an employee |
| `EmployeeTable` | Table view of employees |
| `EmployeeProfileHeader` | Profile banner with avatar, name, role |
| `EmployeeForm` | Full profile edit form |
| `DepartmentFilter` | Department dropdown filter |

#### Leave Components (`src/components/leave/`)

| Component | Purpose |
|---|---|
| `LeaveRequestForm` | Form to apply for leave |
| `LeaveRequestCard` | Card view of a leave request |
| `LeaveRequestTable` | Admin table of all leave requests |
| `LeaveBalanceCard` | Visual balance bars (sick/casual/emergency) |
| `LeaveActionButtons` | Approve / Reject buttons with remarks |
| `LeaveCalendarView` | Calendar overlay showing leaves |

#### Calendar Components (`src/components/calendar/`)

| Component | Purpose |
|---|---|
| `CalendarView` | React Big Calendar wrapper |
| `CalendarToolbar` | Custom toolbar with view switcher |
| `EventPopover` | Click-on-event detail popover |
| `CalendarLegend` | Color legend for event types |

---

## 9. Folder Structure

```
eon8_erp/
├── index.html                          # Vite entry HTML
├── package.json
├── bun.lock
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── vite.config.ts
├── components.json                     # shadcn/ui config
├── .env.local                          # VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY
├── .env.example
├── .gitignore
├── .prettierrc
├── .eslintrc.cjs
├── tailwind.css                        # Tailwind v4 entry (CSS-first)
├── onpkg_docs/
│   └── spec.md                         # This document
├── supabase/
│   ├── migrations/
│   │   ├── 001_create_profiles.sql
│   │   ├── 002_create_holidays.sql
│   │   ├── 003_create_events.sql
│   │   ├── 004_create_announcements.sql
│   │   ├── 005_create_leave_requests.sql
│   │   ├── 006_create_leave_balances.sql
│   │   ├── 007_create_wfh_requests.sql
│   │   ├── 008_create_work_schedule.sql
│   │   ├── 009_create_date_overrides.sql
│   │   ├── 010_create_notifications.sql
│   │   ├── 011_rls_policies.sql
│   │   ├── 012_functions_triggers.sql
│   │   └── 013_storage_buckets.sql
│   ├── seed.sql                        # Dev seed data
│   └── config.toml                     # Supabase local config
├── public/
│   ├── favicon.ico
│   ├── logo.svg
│   └── og-image.png
├── src/
│   ├── main.tsx                        # React root entry
│   ├── app.tsx                         # Provider composition + RouterProvider
│   ├── router.tsx                      # Route definitions
│   ├── index.css                       # Global styles + Tailwind v4 @import
│   │
│   ├── components/
│   │   ├── ui/                         # shadcn/ui components (auto-generated)
│   │   │   ├── button.tsx
│   │   │   ├── card.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   ├── input.tsx
│   │   │   ├── label.tsx
│   │   │   ├── select.tsx
│   │   │   ├── sheet.tsx
│   │   │   ├── table.tsx
│   │   │   ├── tabs.tsx
│   │   │   ├── textarea.tsx
│   │   │   ├── toast.tsx
│   │   │   ├── tooltip.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── avatar.tsx
│   │   │   ├── calendar.tsx            # shadcn date picker calendar
│   │   │   ├── popover.tsx
│   │   │   ├── separator.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── switch.tsx
│   │   │   └── form.tsx                # shadcn form bindings for RHF
│   │   │
│   │   ├── layout/
│   │   │   ├── app-layout.tsx          # Sidebar + Header + Outlet
│   │   │   ├── auth-layout.tsx         # Centered card wrapper
│   │   │   ├── sidebar.tsx             # Desktop collapsible sidebar
│   │   │   ├── mobile-sidebar.tsx      # Sheet-based sidebar for mobile
│   │   │   ├── header.tsx              # Top bar
│   │   │   ├── sidebar-nav.tsx         # Nav items with role filtering
│   │   │   └── user-menu.tsx           # Avatar dropdown (profile, logout)
│   │   │
│   │   ├── common/
│   │   │   ├── loader.tsx
│   │   │   ├── empty-state.tsx
│   │   │   ├── error-fallback.tsx
│   │   │   ├── page-header.tsx
│   │   │   ├── confirm-dialog.tsx
│   │   │   ├── status-badge.tsx
│   │   │   ├── avatar-with-fallback.tsx
│   │   │   ├── data-table.tsx
│   │   │   ├── search-input.tsx
│   │   │   └── protected-route.tsx
│   │   │
│   │   ├── dashboard/
│   │   │   ├── stats-cards.tsx
│   │   │   ├── leave-overview-widget.tsx
│   │   │   ├── upcoming-events-widget.tsx
│   │   │   ├── announcement-banner.tsx
│   │   │   ├── birthday-widget.tsx
│   │   │   ├── quick-actions.tsx
│   │   │   └── recent-activity-widget.tsx
│   │   │
│   │   ├── employees/
│   │   │   ├── employee-card.tsx
│   │   │   ├── employee-table.tsx
│   │   │   ├── employee-profile-header.tsx
│   │   │   ├── employee-form.tsx
│   │   │   └── department-filter.tsx
│   │   │
│   │   ├── leave/
│   │   │   ├── leave-request-form.tsx
│   │   │   ├── leave-request-card.tsx
│   │   │   ├── leave-request-table.tsx
│   │   │   ├── leave-balance-card.tsx
│   │   │   ├── leave-action-buttons.tsx
│   │   │   └── leave-calendar-view.tsx
│   │   │
│   │   ├── wfh/
│   │   │   ├── wfh-request-form.tsx
│   │   │   ├── wfh-request-card.tsx
│   │   │   └── wfh-request-table.tsx
│   │   │
│   │   └── calendar/
│   │       ├── calendar-view.tsx
│   │       ├── calendar-toolbar.tsx
│   │       ├── event-popover.tsx
│   │       └── calendar-legend.tsx
│   │
│   ├── pages/
│   │   ├── login.tsx
│   │   ├── dashboard.tsx
│   │   ├── calendar.tsx
│   │   ├── notifications.tsx
│   │   ├── not-found.tsx
│   │   ├── unauthorized.tsx
│   │   ├── employees/
│   │   │   ├── list.tsx
│   │   │   ├── detail.tsx
│   │   │   └── edit.tsx
│   │   ├── profile/
│   │   │   ├── index.tsx
│   │   │   └── edit.tsx
│   │   ├── leave/
│   │   │   ├── index.tsx
│   │   │   ├── apply.tsx
│   │   │   └── manage.tsx
│   │   ├── wfh/
│   │   │   ├── index.tsx
│   │   │   ├── apply.tsx
│   │   │   └── manage.tsx
│   │   ├── holidays/
│   │   │   ├── index.tsx
│   │   │   └── manage.tsx
│   │   ├── announcements/
│   │   │   ├── index.tsx
│   │   │   └── manage.tsx
│   │   └── settings/
│   │       ├── index.tsx
│   │       └── schedule.tsx
│   │
│   ├── hooks/
│   │   ├── use-profiles.ts
│   │   ├── use-leave.ts
│   │   ├── use-wfh.ts
│   │   ├── use-holidays.ts
│   │   ├── use-events.ts
│   │   ├── use-announcements.ts
│   │   ├── use-notifications.ts
│   │   ├── use-work-schedule.ts
│   │   ├── use-date-overrides.ts
│   │   ├── use-debounce.ts
│   │   └── use-media-query.ts
│   │
│   ├── services/
│   │   ├── auth.ts                     # Auth helpers
│   │   └── storage.ts                  # Avatar upload helpers
│   │
│   ├── lib/
│   │   ├── supabase.ts                 # Supabase client init
│   │   ├── utils.ts                    # cn() and misc helpers
│   │   └── constants.ts               # App-wide constants
│   │
│   ├── types/
│   │   ├── database.ts                 # All DB entity types
│   │   └── ui.ts                       # UI-specific types (NavItem, etc.)
│   │
│   ├── providers/
│   │   ├── auth-provider.tsx
│   │   ├── query-provider.tsx
│   │   └── theme-provider.tsx
│   │
│   ├── store/
│   │   └── ui-store.ts                 # Zustand UI state
│   │
│   ├── validators/
│   │   ├── auth.ts                     # loginSchema
│   │   ├── profile.ts                  # profileUpdateSchema
│   │   ├── leave.ts                    # leaveRequestSchema
│   │   ├── wfh.ts                      # wfhRequestSchema
│   │   ├── holiday.ts                  # holidaySchema
│   │   ├── event.ts                    # eventSchema
│   │   └── announcement.ts            # announcementSchema
│   │
│   └── utils/
│       ├── date.ts                     # date-fns wrappers
│       ├── format.ts                   # Formatting helpers
│       └── role.ts                     # Role check helpers
│
├── tests/
│   ├── setup.ts                        # Vitest global setup
│   ├── utils.tsx                       # Test render helpers
│   ├── unit/
│   │   ├── utils/
│   │   └── validators/
│   ├── components/
│   │   ├── common/
│   │   └── leave/
│   └── e2e/
│       ├── auth.spec.ts
│       ├── leave.spec.ts
│       └── dashboard.spec.ts
│
└── playwright.config.ts
```

---

## 10. Error Handling Strategy

### 10.1 Error Boundary

```typescript
// src/components/common/error-fallback.tsx

import { Button } from '@/components/ui/button';
import { AlertTriangle } from 'lucide-react';

interface ErrorFallbackProps {
  error: Error;
  resetErrorBoundary: () => void;
}

export function ErrorFallback({ error, resetErrorBoundary }: ErrorFallbackProps) {
  return (
    <div className="flex min-h-[400px] flex-col items-center justify-center gap-4 text-center">
      <AlertTriangle className="h-12 w-12 text-destructive" />
      <h2 className="text-xl font-semibold">Something went wrong</h2>
      <p className="max-w-md text-muted-foreground">{error.message}</p>
      <Button onClick={resetErrorBoundary}>Try Again</Button>
    </div>
  );
}
```

### 10.2 API Error Handling

```typescript
// src/lib/utils.ts

import { PostgrestError } from '@supabase/supabase-js';
import { toast } from 'sonner';

/** Map Supabase error codes to user-friendly messages */
export function handleSupabaseError(error: PostgrestError) {
  const messages: Record<string, string> = {
    '23505': 'This record already exists.',
    '23503': 'Referenced record not found.',
    '42501': 'You do not have permission to perform this action.',
    'PGRST301': 'Session expired. Please log in again.',
  };

  const message = messages[error.code] ?? error.message ?? 'An unexpected error occurred.';
  toast.error(message);
}
```

### 10.3 Form Validation (Zod Schemas)

```typescript
// src/validators/leave.ts

import { z } from 'zod';

export const leaveRequestSchema = z
  .object({
    start_date: z.string().min(1, 'Start date is required'),
    end_date: z.string().min(1, 'End date is required'),
    type: z.enum(['sick', 'casual', 'emergency'], {
      required_error: 'Leave type is required',
    }),
    reason: z
      .string()
      .min(10, 'Reason must be at least 10 characters')
      .max(500, 'Reason must be under 500 characters'),
  })
  .refine(
    (data) => new Date(data.end_date) >= new Date(data.start_date),
    {
      message: 'End date must be on or after start date',
      path: ['end_date'],
    }
  );

export type LeaveRequestFormData = z.infer<typeof leaveRequestSchema>;


// src/validators/profile.ts

import { z } from 'zod';

export const profileUpdateSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z
    .string()
    .regex(/^\+?[1-9]\d{6,14}$/, 'Invalid phone number')
    .nullable()
    .optional(),
  address: z.string().max(500).nullable().optional(),
  emergency_contact: z.string().max(100).nullable().optional(),
  emergency_phone: z
    .string()
    .regex(/^\+?[1-9]\d{6,14}$/, 'Invalid phone number')
    .nullable()
    .optional(),
});

export type ProfileUpdateFormData = z.infer<typeof profileUpdateSchema>;


// src/validators/auth.ts

import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export type LoginFormData = z.infer<typeof loginSchema>;
```

### 10.4 Toast Notification Patterns

```typescript
// Mutation usage pattern with toasts
const submitLeave = useSubmitLeaveRequest();

async function handleSubmit(data: LeaveRequestFormData) {
  submitLeave.mutate(
    {
      employee_id: user.id,
      ...data,
    },
    {
      onSuccess: () => {
        toast.success('Leave request submitted successfully');
        navigate('/leave');
      },
      onError: (error) => {
        if ('code' in error) {
          handleSupabaseError(error as PostgrestError);
        } else {
          toast.error('Failed to submit leave request');
        }
      },
    }
  );
}
```

---

## 11. Performance Considerations

### 11.1 Code Splitting & Lazy Loading

Every page-level component is loaded via `React.lazy()` + `<Suspense>`. This ensures the initial bundle contains only the shell (layout, sidebar, auth check) and each page is fetched on demand.

**Expected chunk split:**

| Chunk | Contents | Est. Size (gzipped) |
|---|---|---|
| `vendor.js` | React, React DOM, React Router | ~45 KB |
| `supabase.js` | Supabase client SDK | ~15 KB |
| `query.js` | TanStack Query | ~12 KB |
| `ui.js` | shadcn/ui components (shared) | ~20 KB |
| `app.js` | Layout, auth, providers | ~8 KB |
| `dashboard.js` | Dashboard page + widgets | ~10 KB |
| `employees.js` | Employee list/detail/edit | ~12 KB |
| `leave.js` | Leave pages + forms | ~10 KB |
| `calendar.js` | React Big Calendar + views | ~25 KB |
| Per-page chunks | Individual pages | ~3–8 KB each |

### 11.2 Query Caching Strategy

| Query | `staleTime` | `gcTime` | Rationale |
|---|---|---|---|
| Current profile | 5 min | 30 min | Rarely changes |
| Employee list | 2 min | 10 min | Moderate change frequency |
| My leave requests | 1 min | 5 min | User expects fresh data |
| All leave requests (admin) | 30 sec | 5 min | May change frequently |
| Leave balances | 1 min | 10 min | Changes only on approval |
| Holidays | 10 min | 60 min | Rarely changes |
| Events | 5 min | 30 min | Moderate change frequency |
| Work schedule | 30 min | 60 min | Almost never changes |
| Notifications | 30 sec | 5 min | Fresh data expected + realtime |
| Announcements | 5 min | 30 min | Rarely changes |

### 11.3 Image Optimization

- **Avatar uploads**: Resized client-side to max 256×256px before uploading to Supabase Storage using an OffscreenCanvas or `<canvas>` element.
- **Avatar display**: Use Supabase Storage image transformations (`?width=64&height=64`) for thumbnails in lists.
- **Lazy loading**: All `<img>` tags use `loading="lazy"` and `decoding="async"`.
- **Fallback**: `<AvatarWithFallback>` renders initials when no avatar URL exists — zero network request.

### 11.4 Bundle Optimization

- **Tree shaking**: Vite 8 with Rolldown performs aggressive tree shaking. Import only named exports (e.g., `import { format } from 'date-fns'`).
- **No barrel re-exports**: Avoid `index.ts` barrel files that defeat tree shaking.
- **CSS purging**: Tailwind v4 automatically purges unused utility classes.
- **Dynamic imports**: React Big Calendar and its localizer are only loaded on the `/calendar` route.

---

## 12. Security Considerations

### 12.1 RLS Policy Strategy (Summary)

| Table | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| `profiles` | All authenticated | Trigger only | Own profile OR admin | None (admin dashboard) |
| `holidays` | All authenticated | Admin only | Admin only | Admin only |
| `events` | All authenticated | Admin + Manager | Creator only | Admin only |
| `announcements` | All authenticated | Admin only | Admin only | Admin only |
| `leave_requests` | Own OR admin/mgr | Own only (pending) | Admin/manager | Own pending only |
| `leave_balances` | Own OR admin | Admin / trigger | Admin / trigger | None |
| `wfh_requests` | Own OR admin/mgr | Own only (pending) | Admin/manager | Own pending only |
| `work_schedule` | All authenticated | Admin only | Admin only | Admin only |
| `date_overrides` | All authenticated | Admin only | Admin only | Admin only |
| `notifications` | Own only | System / trigger | Own only (mark read) | Own only |

### 12.2 Input Sanitization

- All user input is validated via **Zod schemas** before reaching Supabase.
- Text fields are trimmed and length-capped at the schema level.
- No raw HTML is rendered — React's JSX escaping prevents XSS by default.
- The `dangerouslySetInnerHTML` prop is **never used**.

### 12.3 CORS Configuration

Supabase handles CORS automatically for its hosted APIs. For the frontend:

- Vite dev server proxy is **not needed** — Supabase URLs are different-origin and CORS-enabled.
- Production: the SPA is served from Vercel and makes cross-origin requests to `*.supabase.co`.

### 12.4 Environment Variables

```bash
# .env.local (never committed)
VITE_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...

# .env.example (committed — template)
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

| Variable | Scope | Secret? | Notes |
|---|---|---|---|
| `VITE_SUPABASE_URL` | Client | No | Public project URL |
| `VITE_SUPABASE_ANON_KEY` | Client | No* | Anon key is designed to be public; RLS guards data |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | **Yes** | Never exposed to client; used only in CI/scripts |

> **\*** The Supabase anon key is safe to embed in client code because RLS policies enforce authorization at the database level. The key only grants access that RLS allows.

### 12.5 Additional Security Measures

- **HTTPS only**: Supabase and Vercel enforce TLS.
- **JWT expiry**: Supabase access tokens expire in 1 hour; auto-refresh is enabled.
- **No sensitive data in URL**: Leave reasons, personal info are never in query params.
- **CSP headers**: Configured via Vercel `vercel.json` to restrict script sources.
- **Dependency auditing**: `bun audit` in CI to flag vulnerable packages.

---

## 13. Testing Strategy

### 13.1 Testing Pyramid

```mermaid
graph TB
    subgraph "E2E Tests (Playwright)"
        E1["Login flow"]
        E2["Leave application + approval"]
        E3["Dashboard load"]
    end

    subgraph "Component Tests (Vitest + Testing Library)"
        C1["LeaveRequestForm renders & submits"]
        C2["StatusBadge shows correct variant"]
        C3["ProtectedRoute redirects unauthenticated"]
        C4["DataTable sorts and paginates"]
    end

    subgraph "Unit Tests (Vitest)"
        U1["Zod schema validation"]
        U2["Date utility functions"]
        U3["Role permission helpers"]
        U4["Supabase error mapping"]
    end

    E1 -.-> C1
    C1 -.-> U1
```

### 13.2 Vitest Configuration

```typescript
// vite.config.ts (test block)

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tsconfigPaths from 'vite-tsconfig-paths';

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/**/*.{test,spec}.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/components/ui/**'], // shadcn components are third-party
      thresholds: {
        statements: 70,
        branches: 60,
        functions: 70,
        lines: 70,
      },
    },
  },
  resolve: {
    alias: {
      '@': '/src',
    },
  },
});
```

### 13.3 Test Setup

```typescript
// tests/setup.ts

import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup();
});

// Mock Supabase client globally
vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getUser: vi.fn(),
      getSession: vi.fn(),
      signInWithPassword: vi.fn(),
      signOut: vi.fn(),
      onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
    },
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
    })),
    rpc: vi.fn(),
    channel: vi.fn(() => ({
      on: vi.fn().mockReturnThis(),
      subscribe: vi.fn(),
    })),
    removeChannel: vi.fn(),
  },
}));
```

### 13.4 Example Unit Test

```typescript
// tests/unit/validators/leave.test.ts

import { describe, it, expect } from 'vitest';
import { leaveRequestSchema } from '@/validators/leave';

describe('leaveRequestSchema', () => {
  it('validates a correct leave request', () => {
    const result = leaveRequestSchema.safeParse({
      start_date: '2026-07-10',
      end_date: '2026-07-12',
      type: 'casual',
      reason: 'Family vacation planned for next week',
    });
    expect(result.success).toBe(true);
  });

  it('rejects end_date before start_date', () => {
    const result = leaveRequestSchema.safeParse({
      start_date: '2026-07-12',
      end_date: '2026-07-10',
      type: 'casual',
      reason: 'Family vacation planned for next week',
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].path).toContain('end_date');
    }
  });

  it('rejects reason shorter than 10 characters', () => {
    const result = leaveRequestSchema.safeParse({
      start_date: '2026-07-10',
      end_date: '2026-07-10',
      type: 'sick',
      reason: 'Short',
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid leave type', () => {
    const result = leaveRequestSchema.safeParse({
      start_date: '2026-07-10',
      end_date: '2026-07-10',
      type: 'vacation',
      reason: 'Family vacation for two weeks',
    });
    expect(result.success).toBe(false);
  });
});
```

### 13.5 Example Component Test

```typescript
// tests/components/common/status-badge.test.tsx

import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusBadge } from '@/components/common/status-badge';

describe('StatusBadge', () => {
  it('renders "Pending" with warning variant', () => {
    render(<StatusBadge status="pending" />);
    const badge = screen.getByText('Pending');
    expect(badge).toBeInTheDocument();
    expect(badge).toHaveClass('bg-yellow');
  });

  it('renders "Approved" with success variant', () => {
    render(<StatusBadge status="approved" />);
    expect(screen.getByText('Approved')).toBeInTheDocument();
  });

  it('renders "Rejected" with destructive variant', () => {
    render(<StatusBadge status="rejected" />);
    expect(screen.getByText('Rejected')).toBeInTheDocument();
  });
});
```

### 13.6 Playwright E2E Configuration

```typescript
// playwright.config.ts

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'mobile-chrome', use: { ...devices['Pixel 5'] } },
  ],
  webServer: {
    command: 'bun run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
});
```

---

## 14. Deployment Strategy

### 14.1 Architecture Overview

```mermaid
graph LR
    subgraph "Developer"
        DEV["Local Dev<br/>(bun run dev)"]
    end

    subgraph "CI/CD (GitHub Actions)"
        LINT["Lint + Type Check"]
        TEST["Vitest + Playwright"]
        BUILD["bun run build"]
    end

    subgraph "Staging"
        VS["Vercel Preview<br/>(per-branch)"]
        SS["Supabase Staging<br/>(branching)"]
    end

    subgraph "Production"
        VP["Vercel Production<br/>(main branch)"]
        SP["Supabase Production"]
    end

    DEV --> |"git push"| LINT --> TEST --> BUILD
    BUILD --> |"Preview deploy"| VS
    VS --> SS
    BUILD --> |"Merge to main"| VP
    VP --> SP
```

### 14.2 Environment Configuration

| Environment | Frontend | Backend | Branch | Purpose |
|---|---|---|---|---|
| **Local Dev** | `localhost:5173` | Supabase Local (Docker) | Any | Feature development |
| **Preview** | `*.vercel.app` | Supabase Staging project | PR branches | Code review, QA |
| **Production** | `erp.celestialabs.com` | Supabase Production | `main` | Live system |

### 14.3 CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/ci.yml

name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  quality:
    name: Lint, Type Check & Test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: oven-sh/setup-bun@v2
        with:
          bun-version: latest

      - run: bun install --frozen-lockfile

      - name: Lint
        run: bun run lint

      - name: Type check
        run: bun run typecheck

      - name: Unit & component tests
        run: bun run test -- --coverage

      - name: Upload coverage
        uses: actions/upload-artifact@v4
        with:
          name: coverage
          path: coverage/

  e2e:
    name: E2E Tests
    runs-on: ubuntu-latest
    needs: quality
    steps:
      - uses: actions/checkout@v4

      - uses: oven-sh/setup-bun@v2
        with:
          bun-version: latest

      - run: bun install --frozen-lockfile

      - name: Install Playwright browsers
        run: bunx playwright install --with-deps chromium

      - name: Run E2E tests
        run: bunx playwright test
        env:
          VITE_SUPABASE_URL: ${{ secrets.STAGING_SUPABASE_URL }}
          VITE_SUPABASE_ANON_KEY: ${{ secrets.STAGING_SUPABASE_ANON_KEY }}

      - name: Upload E2E report
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: playwright-report/

  deploy:
    name: Deploy to Vercel
    runs-on: ubuntu-latest
    needs: [quality, e2e]
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

### 14.4 Package Scripts

```jsonc
// package.json (scripts section)
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint": "eslint src/ --ext .ts,.tsx",
    "lint:fix": "eslint src/ --ext .ts,.tsx --fix",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "db:migrate": "supabase db push",
    "db:reset": "supabase db reset",
    "db:seed": "supabase db seed",
    "db:types": "supabase gen types typescript --local > src/types/supabase.ts"
  }
}
```

### 14.5 Supabase Database Migrations Workflow

1. **Local development**: Run `supabase start` for a local PostgreSQL + Auth + Realtime stack.
2. **Create migration**: `supabase migration new <name>` creates a timestamped SQL file in `supabase/migrations/`.
3. **Apply locally**: `supabase db reset` drops and re-applies all migrations + seed.
4. **Push to staging**: `supabase db push --linked` applies pending migrations to the linked Supabase project.
5. **Generate types**: `supabase gen types typescript --linked > src/types/supabase.ts` regenerates TypeScript types from the live schema.
6. **Production deploy**: Migrations are applied via `supabase db push` targeting the production project in the CI deploy step.

---

## Appendix A: Key Design Decisions

| Decision | Rationale |
|---|---|
| **SPA over SSR** | No SEO requirement (internal tool). SPA gives simpler deployment (static files) and faster client-side transitions. |
| **Supabase over custom backend** | Drastically reduces backend development effort. Auth, Realtime, Storage, and auto-generated REST API are production-ready. RLS moves authorization to the database where it cannot be bypassed. |
| **RLS over middleware** | Database-level security is the strongest guarantee. Even if the frontend is compromised, RLS prevents unauthorized data access. |
| **TanStack Query over Redux** | Server state (the majority of state in this app) is best managed by a dedicated server-state library. Redux adds unnecessary boilerplate for this use case. |
| **Zustand over Context** | Zustand avoids unnecessary re-renders from React Context value changes. Its minimal API reduces boilerplate compared to Context + useReducer. |
| **shadcn/ui over MUI/Ant** | Full component ownership, no dependency lock-in, Tailwind-native styling, accessible by default (Radix primitives). |
| **Bun over Node** | Faster installs, native TS execution for scripts, lighter toolchain. Compatible with the npm ecosystem. |
| **date-fns over Moment** | Tree-shakeable, immutable API, modern TypeScript support. Moment is officially in maintenance mode. |

## Appendix B: Glossary

| Term | Definition |
|---|---|
| **RLS** | Row Level Security — PostgreSQL feature that restricts which rows a user can access based on policies |
| **PostgREST** | Auto-generated REST API from PostgreSQL schema (used by Supabase) |
| **Anon Key** | Supabase public API key that grants access governed by RLS policies |
| **Service Role Key** | Supabase server-side key that bypasses RLS — must never be exposed to the client |
| **SPA** | Single Page Application — the entire UI runs in the browser with client-side routing |
| **HMR** | Hot Module Replacement — Vite updates modules in the browser without a full page reload |
| **CSP** | Content Security Policy — HTTP header that restricts which resources the browser can load |
| **JWT** | JSON Web Token — the session token format used by Supabase Auth |
| **RPC** | Remote Procedure Call — invoking a PostgreSQL function via `supabase.rpc()` |
