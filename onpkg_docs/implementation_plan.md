# Eon8 ERP — Implementation Plan

> **Product**: Eon8 ERP — Team Management / Employee Management System
> **Version**: 1.0.0
> **Author**: CelestiaLabs Engineering
> **Created**: 2026-07-03
> **Status**: Draft

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Technology Stack](#2-technology-stack)
3. [Phase 0 — Project Setup](#3-phase-0--project-setup)
4. [Phase 1 — Authentication & Layout (Week 1–2)](#4-phase-1--authentication--layout-week-12)
5. [Phase 2 — Employee Management (Week 2–3)](#5-phase-2--employee-management-week-23)
6. [Phase 3 — Calendar + Holidays + Working Days (Week 3–5)](#6-phase-3--calendar--holidays--working-days-week-35)
7. [Phase 4 — Leave System (Week 5–6)](#7-phase-4--leave-system-week-56)
8. [Phase 5 — WFH + Events + Announcements (Week 6–7)](#8-phase-5--wfh--events--announcements-week-67)
9. [Phase 6 — Notifications + Polish (Week 7–8)](#9-phase-6--notifications--polish-week-78)
10. [Testing Plan](#10-testing-plan)
11. [Deployment Checklist](#11-deployment-checklist)
12. [Definition of Done (per Phase)](#12-definition-of-done-per-phase)
13. [Appendix — Full File Tree](#13-appendix--full-file-tree)

---

## 1. Project Overview

Eon8 ERP is an internal team/employee management system designed for small-to-mid-size organizations. It provides a single-pane-of-glass for HR operations including employee records, leave management, work-from-home requests, company calendar, holiday management, event tracking, company announcements, and a real-time notification system.

### 1.1 Target Users

| Role        | Description                                                                 |
| ----------- | --------------------------------------------------------------------------- |
| **Admin**   | HR manager or business owner. Full CRUD on all entities. Approves requests. |
| **Employee**| Team member. Views own data, submits leave/WFH requests, views calendar.    |

### 1.2 Core Modules

```mermaid
graph TD
    A[Eon8 ERP] --> B[Authentication]
    A --> C[Employee Management]
    A --> D[Calendar System]
    A --> E[Leave Management]
    A --> F[WFH System]
    A --> G[Events]
    A --> H[Announcements]
    A --> I[Notifications]
    D --> D1[Holidays]
    D --> D2[Working Days]
    D --> D3[Leave Overlay]
    D --> D4[WFH Overlay]
    D --> D5[Events Overlay]
```

### 1.3 Key Principles

- **Type-safe end-to-end**: Generated Supabase types flow from database → API → UI.
- **Optimistic UI**: TanStack Query mutations for instant feedback.
- **RLS-first security**: Every table has Row Level Security policies; no API middleware required.
- **Component-driven**: shadcn/ui primitives composed into domain components.
- **Offline-resilient**: TanStack Query cache survives page reloads via `persistQueryClient`.

---

## 2. Technology Stack

| Layer           | Technology                        | Version   | Purpose                                   |
| --------------- | --------------------------------- | --------- | ----------------------------------------- |
| Runtime         | Bun                               | 1.3+      | Package manager, script runner, bundler   |
| Framework       | React                             | 19        | UI library                                |
| Bundler         | Vite                              | 8         | Dev server, HMR, production build         |
| Language        | TypeScript                        | 5.7+      | Static typing                             |
| Styling         | Tailwind CSS                      | 4         | Utility-first CSS                         |
| Component Lib   | shadcn/ui                         | latest    | Accessible, composable UI primitives      |
| State (server)  | TanStack Query                    | 5         | Server state, caching, mutations          |
| State (client)  | Zustand                           | 5         | Client-only state (sidebar, theme)        |
| Routing         | React Router                      | 7         | Client-side routing, lazy loading         |
| Forms           | React Hook Form + Zod             | 7 / 3     | Form state, validation                    |
| Calendar        | React Big Calendar                | 1.x       | Monthly/weekly/daily calendar views       |
| Date Utility    | date-fns                          | 4         | Date formatting, manipulation             |
| Backend         | Supabase                          | latest    | Auth, Postgres, Storage, Realtime, RLS    |
| Supabase Client | @supabase/supabase-js             | 2.x       | Browser client                            |
| Caching Helper  | supabase-cache-helpers            | latest    | TanStack Query + Supabase integration     |
| Icons           | lucide-react                      | latest    | Icon library                              |
| Toasts          | sonner                            | latest    | Toast notifications                       |

### 2.1 Template: `onpkg react-vite`

The `react-vite` template from **onpkg** provides the scaffolding with React 19, Vite 8, Tailwind CSS v4, Zustand, TanStack Query, and React Router 7 pre-configured. This saves approximately 2–3 hours of boilerplate setup.

---

## 3. Phase 0 — Project Setup

> **Goal**: A running dev server with all dependencies, Supabase connected, and an initial git commit.

### 3.1 Scaffold with onpkg

```bash
onpkg template use react-vite \
  --dir /home/aswin/programming/vscode/celestialabs/eon8_erp \
  --var project_name=eon8-erp
```

This generates the standard template structure:

```
neon8_erp/
├── public/
├── src/
│   ├── assets/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── pages/
│   ├── providers/
│   ├── stores/
│   ├── types/
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── index.html
├── vite.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── tailwind.config.ts        # Tailwind v4 config (CSS-first)
├── postcss.config.js
├── bun.lock
├── package.json
└── README.md
```

### 3.2 Install Additional Dependencies

#### Production dependencies

```bash
bun add @supabase/supabase-js \
       @supabase/ssr \
       supabase-cache-helpers \
       react-hook-form \
       @hookform/resolvers \
       zod \
       react-big-calendar \
       date-fns \
       lucide-react \
       sonner
```

#### Dev dependencies

```bash
bun add -d @types/react-big-calendar \
           supabase
```

#### Dependency purpose table

| Package                        | Why                                                              |
| ------------------------------ | ---------------------------------------------------------------- |
| `@supabase/supabase-js`       | Core Supabase client for auth, database, storage, realtime       |
| `@supabase/ssr`               | SSR-safe Supabase client helpers (cookie-based auth)             |
| `supabase-cache-helpers`       | Automatic TanStack Query integration for Supabase queries        |
| `react-hook-form`             | Performant, uncontrolled form state management                   |
| `@hookform/resolvers`         | Connect Zod schemas to React Hook Form                           |
| `zod`                         | Runtime schema validation, type inference                        |
| `react-big-calendar`          | Full-featured calendar component (month/week/day/agenda)         |
| `date-fns`                    | Lightweight date utility (used as calendar localizer)            |
| `lucide-react`                | Modern, tree-shakable icon library                               |
| `sonner`                      | Elegant toast notification library                               |
| `@types/react-big-calendar`   | TypeScript types for react-big-calendar                          |
| `supabase` (CLI)              | Local dev, migrations, type generation                           |

### 3.3 Install & Configure shadcn/ui

#### Initialize shadcn

```bash
bunx --bun shadcn@latest init
```

When prompted, select:
- **Style**: New York
- **Base color**: Neutral
- **CSS variables**: Yes
- **Tailwind config path**: `tailwind.config.ts`  (or `src/index.css` for v4 CSS-first)
- **Components alias**: `@/components`
- **Utils alias**: `@/lib/utils`

#### Add all required components

```bash
bunx --bun shadcn@latest add \
  button \
  card \
  dialog \
  dropdown-menu \
  input \
  label \
  select \
  separator \
  sheet \
  sidebar \
  table \
  tabs \
  textarea \
  toast \
  badge \
  avatar \
  calendar \
  popover \
  command \
  scroll-area \
  skeleton \
  switch \
  alert-dialog \
  checkbox \
  form \
  pagination \
  tooltip \
  progress
```

> [!NOTE]
> The `form` component from shadcn/ui integrates React Hook Form + Zod natively. This is critical for our form-heavy application.

#### Verify shadcn structure

After installation, the following directories should exist:

```
src/
├── components/
│   └── ui/
│       ├── button.tsx
│       ├── card.tsx
│       ├── dialog.tsx
│       ├── dropdown-menu.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── select.tsx
│       ├── separator.tsx
│       ├── sheet.tsx
│       ├── sidebar.tsx
│       ├── table.tsx
│       ├── tabs.tsx
│       ├── textarea.tsx
│       ├── toast.tsx
│       ├── badge.tsx
│       ├── avatar.tsx
│       ├── calendar.tsx
│       ├── popover.tsx
│       ├── command.tsx
│       ├── scroll-area.tsx
│       ├── skeleton.tsx
│       ├── switch.tsx
│       ├── alert-dialog.tsx
│       ├── checkbox.tsx
│       ├── form.tsx
│       ├── pagination.tsx
│       ├── tooltip.tsx
│       └── progress.tsx
└── lib/
    └── utils.ts           # cn() helper
```

### 3.4 Supabase Setup

#### 3.4.1 Create Supabase Project

1. Go to [supabase.com/dashboard](https://supabase.com/dashboard)
2. Click **New Project**
3. Set:
   - **Name**: `eon8-erp`
   - **Database Password**: (generate a strong password, save it)
   - **Region**: Choose closest to your users
4. Wait for provisioning (~2 minutes)
5. Copy **Project URL** and **anon key** from Settings → API

#### 3.4.2 Initialize Local Supabase

```bash
bunx supabase init
```

This creates:

```
supabase/
├── config.toml
├── seed.sql
└── migrations/
```

#### 3.4.3 Link to Remote Project

```bash
bunx supabase login
bunx supabase link --project-ref <your-project-ref>
```

#### 3.4.4 Configure Environment Variables

Create `.env.local` :

```env
VITE_SUPABASE_URL=https://<your-project-ref>.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...your-anon-key
```

Create `.env.example` (committed to git):

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Add to `.gitignore` :

```gitignore
.env.local
.env*.local
```

#### 3.4.5 Generate Database Types

```bash
bunx supabase gen types typescript --project-id <your-project-ref> > src/types/database.ts
```

> [!IMPORTANT]
> Re-run this command after **every** migration to keep types in sync. Consider adding it as a script in `package.json` :
> ```json
> {
>   "scripts": {
>     "db:types": "bunx supabase gen types typescript --project-id <ref> > src/types/database.ts"
>   }
> }
> ```

### 3.5 Project Configuration Files

#### 3.5.1 Path Aliases (`tsconfig.app.json`)

Ensure the following `paths` are configured:

```json
{
  "compilerOptions": {
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  }
}
```

#### 3.5.2 Vite Path Aliases (`vite.config.ts`)

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

### 3.6 Git Setup

```bash
git init
git add .
git commit -m "chore: initial scaffold with onpkg react-vite template"
```

### 3.7 Verify Setup

```bash
bun run dev
```

Open `http://localhost:5173` — you should see the template landing page. Confirm:

- [x] No console errors
- [x] Tailwind styles apply (test with a `bg-red-500` class)
- [x] Hot Module Replacement works (edit a file, see changes instantly)
- [x] TypeScript compilation succeeds (`bun run build`)

---

## 4. Phase 1 — Authentication & Layout (Week 1–2)

> **Goal**: Users can sign up, log in, log out, reset password. Authenticated users see the main dashboard layout with sidebar navigation. Admin vs employee roles are enforced.

### 4.1 Database Migration: `profiles` Table

Create migration file:

```bash
bunx supabase migration new create_profiles_table
```

File: `supabase/migrations/<timestamp>_create_profiles_table.sql`

```sql
-- ============================================================
-- PROFILES TABLE
-- Extends auth.users with application-specific fields.
-- ============================================================

-- Custom enum for user roles
CREATE TYPE public.user_role AS ENUM ('admin', 'employee');

CREATE TABLE public.profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email         TEXT NOT NULL,
  full_name     TEXT NOT NULL DEFAULT '',
  avatar_url    TEXT,
  role          public.user_role NOT NULL DEFAULT 'employee',
  department    TEXT,
  designation   TEXT,
  phone         TEXT,
  date_of_birth DATE,
  date_of_join  DATE,
  is_active     BOOLEAN NOT NULL DEFAULT true,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Policies
-- 1. Users can read all profiles (needed for employee directory)
CREATE POLICY "Profiles are viewable by authenticated users"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (true);

-- 2. Users can update their own profile
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 3. Admins can insert profiles (invite flow)
CREATE POLICY "Admins can insert profiles"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- 4. Admins can update any profile
CREATE POLICY "Admins can update any profile"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- 5. Admins can delete profiles
CREATE POLICY "Admins can delete profiles"
  ON public.profiles FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================================
-- TRIGGER: Auto-create profile on user signup
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(
      (NEW.raw_user_meta_data->>'role')::public.user_role,
      'employee'
    )
  );
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- TRIGGER: Auto-update updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();
```

Apply migration:

```bash
bunx supabase db push
```

Regenerate types:

```bash
bun run db:types
```

### 4.2 Supabase Client

File: `src/lib/supabase.ts`

```typescript
import { createClient } from '@supabase/supabase-js';
import type { Database } from '@/types/database';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Check .env.local for VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
  );
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});
```

### 4.3 Auth Types

File: `src/types/auth.ts`

```typescript
import type { Session, User } from '@supabase/supabase-js';
import type { Database } from './database';

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type UserRole = Database['public']['Enums']['user_role'];

export interface AuthState {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  isLoading: boolean;
  isAdmin: boolean;
}

export interface AuthActions {
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

export type AuthContextType = AuthState & AuthActions;
```

### 4.4 Auth Provider

File: `src/providers/AuthProvider.tsx`

```tsx
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import { supabase } from '@/lib/supabase';
import type { AuthContextType, Profile } from '@/types/auth';
import type { Session, User } from '@supabase/supabase-js';
import { toast } from 'sonner';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAdmin = profile?.role === 'admin';

  // Fetch profile from profiles table
  const fetchProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
    return data;
  }, []);

  // Listen for auth state changes
  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user) {
        const profileData = await fetchProfile(session.user.id);
        setProfile(profileData);
      }
      setIsLoading(false);
    });

    // Subscribe to auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      setSession(session);
      setUser(session?.user ?? null);

      if (session?.user) {
        const profileData = await fetchProfile(session.user.id);
        setProfile(profileData);
      } else {
        setProfile(null);
      }
      setIsLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  // Auth actions
  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
  }, []);

  const signUp = useCallback(
    async (email: string, password: string, fullName: string) => {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
        },
      });
      if (error) throw error;
    },
    []
  );

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    toast.success('Signed out successfully');
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        profile,
        isLoading,
        isAdmin,
        signIn,
        signUp,
        signOut,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
```

### 4.5 Auth Validators

File: `src/validators/auth.ts`

```typescript
import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const signUpSchema = z
  .object({
    fullName: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type SignUpFormValues = z.infer<typeof signUpSchema>;
export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
```

### 4.6 Login Page

File: `src/pages/auth/LoginPage.tsx`

```tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import { loginSchema, type LoginFormValues } from '@/validators/auth';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<LoginFormValues>({\n    resolver: zodResolver(loginSchema),\n    defaultValues: { email: '', password: '' },\n  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      setIsSubmitting(true);
      await signIn(values.email, values.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (error: any) {
      toast.error(error.message || 'Failed to sign in');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Welcome to Eon8 ERP</CardTitle>
        <CardDescription>Sign in to your account</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="you@company.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Sign In
            </Button>
          </form>
        </Form>
        <div className="mt-4 text-center text-sm">
          <Link to="/forgot-password" className="text-primary hover:underline">
            Forgot password?
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
```

### 4.7 Forgot Password Page

File: `src/pages/auth/ForgotPasswordPage.tsx`

```tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '@/validators/auth';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useState } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  const form = useForm<ForgotPasswordFormValues>({\n    resolver: zodResolver(forgotPasswordSchema),\n    defaultValues: { email: '' },\n  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    try {
      setIsSubmitting(true);
      await resetPassword(values.email);
      setEmailSent(true);
      toast.success('Password reset email sent!');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send reset email');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (emailSent) {
    return (
      <Card className="w-full max-w-md text-center">
        <CardHeader>
          <CardTitle>Check your email</CardTitle>
          <CardDescription>
            We sent a password reset link to your email address.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link to="/login">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Login
            </Button>
          </Link>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Reset Password</CardTitle>
        <CardDescription>
          Enter your email and we'll send you a reset link.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input placeholder="you@company.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Send Reset Link
            </Button>
          </form>
        </Form>
        <div className="mt-4 text-center text-sm">
          <Link to="/login" className="text-primary hover:underline">
            <ArrowLeft className="mr-1 inline h-3 w-3" />
            Back to Login
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
```

### 4.8 Layout Components

#### 4.8.1 Auth Layout

File: `src/components/layout/AuthLayout.tsx`

```tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';

export default function AuthLayout() {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  // If user is already authenticated, redirect to dashboard
  if (session) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <Outlet />
    </div>
  );
}
```

#### 4.8.2 App Sidebar

File: `src/components/layout/AppSidebar.tsx`

```tsx
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarHeader,
  SidebarFooter,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  CalendarOff,
  Clock,
  Laptop,
  PartyPopper,
  Megaphone,
  Settings,
  LogOut,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const mainNavItems = [
  { title: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
  { title: 'Employees', icon: Users, href: '/employees' },
  { title: 'Calendar', icon: CalendarDays, href: '/calendar' },
  { title: 'Holidays', icon: CalendarOff, href: '/holidays' },
  { title: 'Leave', icon: Clock, href: '/leave' },
  { title: 'WFH', icon: Laptop, href: '/wfh' },
  { title: 'Events', icon: PartyPopper, href: '/events' },
  { title: 'Announcements', icon: Megaphone, href: '/announcements' },
];

const adminNavItems = [
  { title: 'Settings', icon: Settings, href: '/settings' },
];

export function AppSidebar() {
  const { profile, isAdmin, signOut } = useAuth();
  const location = useLocation();

  const initials = profile?.full_name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase() ?? '?';

  return (
    <Sidebar>
      <SidebarHeader className="border-b px-6 py-4">
        <Link to="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">
            E8
          </div>
          <span className="font-semibold text-lg">Eon8 ERP</span>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNavItems.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={location.pathname.startsWith(item.href)}
                  >
                    <Link to={item.href}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {isAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel>Administration</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {adminNavItems.map((item) => (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      asChild
                      isActive={location.pathname.startsWith(item.href)}
                    >
                      <Link to={item.href}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t p-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9">
            <AvatarImage src={profile?.avatar_url ?? undefined} />
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 truncate">
            <p className="text-sm font-medium truncate">{profile?.full_name}</p>
            <p className="text-xs text-muted-foreground truncate">
              {profile?.email}
            </p>
          </div>
          <button
            onClick={signOut}
            className="text-muted-foreground hover:text-foreground"
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
```

#### 4.8.3 App Header

File: `src/components/layout/AppHeader.tsx`

```tsx
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Separator } from '@/components/ui/separator';
import { Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useNotifications } from '@/hooks/useNotifications';

export function AppHeader() {
  const { unreadCount } = useNotifications();

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-background px-6">
      <SidebarTrigger />
      <Separator orientation="vertical" className="h-6" />

      {/* Breadcrumbs can be added here */}
      <div className="flex-1" />

      {/* Notification Bell */}
      <Button variant="ghost" size="icon" className="relative">
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <Badge
            variant="destructive"
            className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-[10px]"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </Badge>
        )}
      </Button>
    </header>
  );
}
```

#### 4.8.4 Dashboard Layout

File: `src/components/layout/DashboardLayout.tsx`

```tsx
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from './AppSidebar';
import { AppHeader } from './AppHeader';

export default function DashboardLayout() {
  const { session, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-1 flex-col overflow-hidden">
          <AppHeader />
          <main className="flex-1 overflow-auto p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
```

### 4.9 Route Guards

#### AuthGuard

File: `src/components/guards/AuthGuard.tsx`

```tsx
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { session, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return null;

  if (!session) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
```

#### AdminGuard

File: `src/components/guards/AdminGuard.tsx`

```tsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/providers/AuthProvider';

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { isAdmin, isLoading } = useAuth();

  if (isLoading) return null;

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
```

### 4.10 Routing Setup

File: `src/App.tsx`

```tsx
import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/providers/AuthProvider';

// Layouts
import AuthLayout from '@/components/layout/AuthLayout';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { AdminGuard } from '@/components/guards/AdminGuard';

// Auth pages (eager – small)
import LoginPage from '@/pages/auth/LoginPage';
import ForgotPasswordPage from '@/pages/auth/ForgotPasswordPage';

// Lazy-loaded pages
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'));
const EmployeeListPage = lazy(() => import('@/pages/employees/EmployeeListPage'));
const EmployeeDetailPage = lazy(() => import('@/pages/employees/EmployeeDetailPage'));
const CalendarPage = lazy(() => import('@/pages/calendar/CalendarPage'));
const HolidaysPage = lazy(() => import('@/pages/holidays/HolidaysPage'));
const LeavePage = lazy(() => import('@/pages/leave/LeavePage'));
const WfhPage = lazy(() => import('@/pages/wfh/WfhPage'));
const EventsPage = lazy(() => import('@/pages/events/EventsPage'));
const AnnouncementsPage = lazy(() => import('@/pages/announcements/AnnouncementsPage'));
const ProfilePage = lazy(() => import('@/pages/profile/ProfilePage'));
const SettingsPage = lazy(() => import('@/pages/settings/SettingsPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

function PageLoader() {
  return (
    <div className="flex h-full items-center justify-center">
      <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public / Auth routes */}
              <Route element={<AuthLayout />}>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              </Route>

              {/* Protected routes */}
              <Route element={<DashboardLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/employees" element={<EmployeeListPage />} />
                <Route path="/employees/:id" element={<EmployeeDetailPage />} />
                <Route path="/calendar" element={<CalendarPage />} />
                <Route path="/holidays" element={<HolidaysPage />} />
                <Route path="/leave" element={<LeavePage />} />
                <Route path="/wfh" element={<WfhPage />} />
                <Route path="/events" element={<EventsPage />} />
                <Route path="/announcements" element={<AnnouncementsPage />} />
                <Route path="/profile" element={<ProfilePage />} />

                {/* Admin-only routes */}
                <Route
                  path="/settings"
                  element={
                    <AdminGuard>
                      <SettingsPage />
                    </AdminGuard>
                  }
                />
              </Route>

              {/* Catch-all redirect */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </Suspense>
          <Toaster richColors position="top-right" />
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
```

### 4.11 Phase 1 — Definition of Done

- [ ] User can sign up with email + password
- [ ] User can log in and sees the dashboard layout
- [ ] User can log out
- [ ] User can request a password reset email
- [ ] Sidebar shows navigation items
- [ ] Admin-only nav items hidden for employees
- [ ] Profile auto-created on signup via DB trigger
- [ ] Protected routes redirect unauthenticated users to `/login`
- [ ] Admin routes redirect non-admins to `/dashboard`
- [ ] All pages lazy-loaded
- [ ] `profiles` table has RLS policies
- [ ] Database types generated and imported

---

## 5. Phase 2 — Employee Management (Week 2–3)

> **Goal**: Admins can CRUD employees. All authenticated users can view the employee directory. Employees can edit their own profiles.

### 5.1 Types

File: `src/types/employee.ts`

```typescript
import type { Database } from './database';

export type Employee = Database['public']['Tables']['profiles']['Row'];
export type EmployeeInsert = Database['public']['Tables']['profiles']['Insert'];
export type EmployeeUpdate = Database['public']['Tables']['profiles']['Update'];

export interface EmployeeFilters {
  search: string;
  department: string | null;
  role: string | null;
  isActive: boolean | null;
}

export interface EmployeePagination {
  page: number;
  pageSize: number;
  total: number;
}
```

### 5.2 Validators

File: `src/validators/employee.ts`

```typescript
import { z } from 'zod';

export const createEmployeeSchema = z.object({
  email: z.string().email('Invalid email address'),
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['admin', 'employee']),
  department: z.string().optional(),
  designation: z.string().optional(),
  phone: z
    .string()
    .regex(/^\+?[\d\s\-()]+$/, 'Invalid phone number')
    .optional()
    .or(z.literal('')),
  date_of_birth: z.string().optional(),
  date_of_join: z.string().optional(),
});

export const updateEmployeeSchema = z.object({
  full_name: z.string().min(2, 'Name must be at least 2 characters'),
  role: z.enum(['admin', 'employee']).optional(),
  department: z.string().optional(),
  designation: z.string().optional(),
  phone: z
    .string()
    .regex(/^\+?[\d\s\-()]+$/, 'Invalid phone number')
    .optional()
    .or(z.literal('')),
  date_of_birth: z.string().optional(),
  date_of_join: z.string().optional(),
  is_active: z.boolean().optional(),
});

export type CreateEmployeeValues = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeValues = z.infer<typeof updateEmployeeSchema>;
```

### 5.3 Hooks

File: `src/hooks/useEmployees.ts`

```typescript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { EmployeeFilters } from '@/types/employee';
import type { CreateEmployeeValues, UpdateEmployeeValues } from '@/validators/employee';
import { toast } from 'sonner';

const EMPLOYEES_KEY = ['employees'];

// Fetch all employees with filters
export function useEmployees(filters?: EmployeeFilters) {
  return useQuery({
    queryKey: [...EMPLOYEES_KEY, filters],
    queryFn: async () => {
      let query = supabase
        .from('profiles')
        .select('*', { count: 'exact' })
        .order('full_name', { ascending: true });

      if (filters?.search) {
        query = query.or(
          `full_name.ilike.%${filters.search}%,email.ilike.%${filters.search}%`
        );
      }
      if (filters?.department) {
        query = query.eq('department', filters.department);
      }
      if (filters?.role) {
        query = query.eq('role', filters.role);
      }
      if (filters?.isActive !== null && filters?.isActive !== undefined) {
        query = query.eq('is_active', filters.isActive);
      }

      const { data, error, count } = await query;
      if (error) throw error;
      return { data: data ?? [], count: count ?? 0 };
    },
  });
}

// Fetch single employee
export function useEmployee(id: string) {
  return useQuery({
    queryKey: [...EMPLOYEES_KEY, id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

// Create employee (admin invites via Supabase Auth + profile)
export function useCreateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (values: CreateEmployeeValues) => {
      // Step 1: Create auth user via Supabase Admin API
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: values.email,
        password: values.password,
        email_confirm: true,
        user_metadata: {
          full_name: values.full_name,
          role: values.role,
        },
      });
      if (authError) throw authError;

      // Step 2: Update the auto-created profile with extra fields
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          department: values.department,
          designation: values.designation,
          phone: values.phone,
          date_of_birth: values.date_of_birth || null,
          date_of_join: values.date_of_join || null,
        })
        .eq('id', authData.user.id);
      if (profileError) throw profileError;

      return authData.user;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEES_KEY });
      toast.success('Employee created successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to create employee: ${error.message}`);
    },
  });
}

// Update employee
export function useUpdateEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, values }: { id: string; values: UpdateEmployeeValues }) => {
      const { data, error } = await supabase
        .from('profiles')
        .update(values)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEES_KEY });
      queryClient.setQueryData([...EMPLOYEES_KEY, data.id], data);
      toast.success('Employee updated successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to update employee: ${error.message}`);
    },
  });
}

// Delete (deactivate) employee
export function useDeleteEmployee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      // Soft delete: set is_active = false
      const { error } = await supabase
        .from('profiles')
        .update({ is_active: false })
        .eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: EMPLOYEES_KEY });
      toast.success('Employee deactivated');
    },
    onError: (error: Error) => {
      toast.error(`Failed to deactivate employee: ${error.message}`);
    },
  });
}
```

### 5.4 Employee List Page

File: `src/pages/employees/EmployeeListPage.tsx`

Key features:
- Data table with columns: Avatar, Name, Email, Department, Designation, Role, Status, Actions
- Search input (debounced, 300ms)
- Filter by department (dropdown), role (dropdown), status (active/inactive toggle)
- Pagination (10/25/50 per page)
- "Add Employee" button (admin only) → opens a dialog with `EmployeeForm`
- Row click → navigates to `/employees/:id`

### 5.5 Employee Detail Page

File: `src/pages/employees/EmployeeDetailPage.tsx`

Key features:
- Full profile card with avatar, name, email, department, designation, phone
- Tabs: Overview, Leave Balance, Leave History, WFH History
- Edit button (admin or self) → opens dialog with `EmployeeForm` in edit mode
- Deactivate button (admin only) → confirmation dialog

### 5.6 Employee Components

| File | Purpose |
|------|---------|
| `src/components/employees/EmployeeTable.tsx` | Reusable table with sorting, column visibility |
| `src/components/employees/EmployeeForm.tsx` | React Hook Form with Zod, used in create/edit dialogs |
| `src/components/employees/EmployeeFilters.tsx` | Search + dropdowns + active toggle |
| `src/components/employees/EmployeeCard.tsx` | Card view alternative for mobile |
| `src/components/profile/AvatarUpload.tsx` | Upload avatar to Supabase Storage |

### 5.7 Avatar Upload to Supabase Storage

Create a storage bucket:

```sql
-- In Supabase Dashboard → Storage → Create Bucket
-- Name: avatars
-- Public: true
-- File size limit: 2MB
-- Allowed MIME types: image/jpeg, image/png, image/webp
```

Storage policies:

```sql
-- Anyone authenticated can upload their own avatar
CREATE POLICY "Users can upload own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);

-- Anyone can view avatars (public bucket)
CREATE POLICY "Avatars are publicly viewable"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'avatars');

-- Users can update their own avatar
CREATE POLICY "Users can update own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars' AND
  (storage.foldername(name))[1] = auth.uid()::text
);
```

File: `src/hooks/useAvatarUpload.ts`

```typescript
import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/AuthProvider';
import { toast } from 'sonner';

export function useAvatarUpload() {
  const { user } = useAuth();
  const [isUploading, setIsUploading] = useState(false);

  const uploadAvatar = async (file: File): Promise<string | null> => {
    if (!user) return null;

    try {
      setIsUploading(true);

      const fileExt = file.name.split('.').pop();
      const filePath = `${user.id}/avatar.${fileExt}`;;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      // Update profile with new avatar URL
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: data.publicUrl })
        .eq('id', user.id);

      if (updateError) throw updateError;

      toast.success('Avatar updated!');
      return data.publicUrl;
    } catch (error: any) {
      toast.error(`Upload failed: ${error.message}`);
      return null;
    } finally {
      setIsUploading(false);
    }
  };

  return { uploadAvatar, isUploading };
}
```

### 5.8 Profile Page (Self-edit)

File: `src/pages/profile/ProfilePage.tsx`

Key features:
- Displays current user's full profile
- Avatar upload with preview
- Editable fields: name, phone, date of birth (restricted — cannot change own role, email, department, designation)
- Uses `updateEmployeeSchema` subset
- Change password section (optional, calls `supabase.auth.updateUser()`)

### 5.9 Phase 2 — Definition of Done

- [ ] Admin can view all employees in a data table
- [ ] Admin can create a new employee (creates auth user + profile)
- [ ] Admin can edit any employee's profile
- [ ] Admin can deactivate an employee
- [ ] All users can view the employee directory
- [ ] Employees can edit their own profile (restricted fields)
- [ ] Avatar upload works and displays in sidebar + profile
- [ ] Search and filters work on the employee list
- [ ] Pagination works correctly
- [ ] Zod validation prevents invalid form submissions
- [ ] Database types regenerated and matching schema

---

## 6. Phase 3 — Calendar + Holidays + Working Days (Week 3–5)

> **Goal**: A unified calendar view showing holidays, leaves, WFH days, and events. Admins can manage holidays and working day configuration.

### 6.1 Database Migrations

#### 6.1.1 Holidays Table

```bash
bunx supabase migration new create_holidays_table
```

```sql
CREATE TABLE public.holidays (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  date        DATE NOT NULL,
  type        TEXT NOT NULL DEFAULT 'public',  -- 'public', 'optional', 'restricted'
  description TEXT,
  is_active   BOOLEAN NOT NULL DEFAULT true,
  created_by  UUID REFERENCES public.profiles(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(date, name)
);

ALTER TABLE public.holidays ENABLE ROW LEVEL SECURITY;

-- All authenticated users can view holidays
CREATE POLICY "Holidays viewable by all authenticated"
  ON public.holidays FOR SELECT
  TO authenticated
  USING (true);

-- Only admins can manage holidays
CREATE POLICY "Admins can manage holidays"
  ON public.holidays FOR ALL
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

CREATE TRIGGER holidays_updated_at
  BEFORE UPDATE ON public.holidays
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
```

#### 6.1.2 Work Schedule Table

```bash
bunx supabase migration new create_work_schedule_table
```

```sql
CREATE TABLE public.work_schedule (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),  -- 0=Sunday, 6=Saturday
  is_working  BOOLEAN NOT NULL DEFAULT true,
  start_time  TIME,
  end_time    TIME,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(day_of_week)
);

ALTER TABLE public.work_schedule ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Work schedule viewable by all authenticated"
  ON public.work_schedule FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Admins can manage work schedule"
  ON public.work_schedule FOR ALL
  TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin')
  );

-- Seed default schedule (Mon-Fri working, Sat-Sun off)
INSERT INTO public.work_schedule (day_of_week, is_working, start_time, end_time) VALUES
  (0, false, NULL, NULL),         -- Sunday
  (1, true, '09:00', '18:00'),    -- Monday
  (2, true, '09:00', '18:00'),    -- Tuesday
  (3, true, '09:00', '18:00'),    -- Wednesday
  (4, true, '09:00', '18:00'),    -- Thursday
  (5, true, '09:00', '18:00'),    -- Friday
  (6, false, NULL, NULL);         -- Saturday
```

#### 6.1.3 Date Overrides Table

```bash
bunx supabase migration new create_date_overrides_table
```

```sql
CREATE TABLE public.date_overrides (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date        DATE NOT NULL UNIQUE,
  is_working  BOOLEAN NOT NULL,
  reason      TEXT,
  created_by  UUID REFERENCES public.profiles(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.date_overrides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Date overrides viewable by all authenticated"
  ON public.date_overrides FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage date overrides"
  ON public.date_overrides FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
```

### 6.2 Calendar Page

File: `src/pages/calendar/CalendarPage.tsx`

#### Key Implementation Details

```tsx
import { Calendar, dateFnsLocalizer } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import { enUS } from 'date-fns/locale/en-US';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const locales = { 'en-US': enUS };
const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});
```

Features:
- **View modes**: Month (default), Week, Day, Agenda
- **Event color coding**:
  - 🔴 Red: Holidays
  - 🟢 Green: Approved leaves
  - 🟡 Yellow: Pending leaves
  - 🔵 Blue: WFH days
  - 🟣 Purple: Events
  - ⚫ Gray: Non-working days
- **Custom day cell**: Render a colored dot grid at the bottom of each day cell
- **Click handlers**: Day click opens a popover showing all events for that day
- **Toolbar**: Custom toolbar with date navigation + view switching + legend

#### Calendar Event Type

File: `src/types/calendar.ts`

```typescript
export type CalendarEventType = 'holiday' | 'leave' | 'wfh' | 'event';

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  type: CalendarEventType;
  status?: string;
  allDay?: boolean;
  resource?: Record<string, unknown>;
}

export const EVENT_COLORS: Record<CalendarEventType, string> = {
  holiday: '#ef4444',  // red-500
  leave: '#22c55e',    // green-500
  wfh: '#3b82f6',      // blue-500
  event: '#a855f7',    // purple-500
};
```

#### Calendar Data Hook

File: `src/hooks/useCalendarEvents.ts`

```typescript
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import type { CalendarEvent } from '@/types/calendar';

export function useCalendarEvents(startDate: Date, endDate: Date) {
  return useQuery({
    queryKey: ['calendar-events', startDate.toISOString(), endDate.toISOString()],
    queryFn: async (): Promise<CalendarEvent[]> => {
      const start = startDate.toISOString().split('T')[0];
      const end = endDate.toISOString().split('T')[0];

      // Fetch all event sources in parallel
      const [holidays, leaves, wfhDays, events] = await Promise.all([
        supabase
          .from('holidays')
          .select('*')
          .gte('date', start)
          .lte('date', end)
          .eq('is_active', true),
        supabase
          .from('leave_requests')
          .select('*, profiles!leave_requests_user_id_fkey(full_name)')
          .gte('end_date', start)
          .lte('start_date', end)
          .in('status', ['approved', 'pending']),
        supabase
          .from('wfh_requests')
          .select('*, profiles!wfh_requests_user_id_fkey(full_name)')
          .gte('date', start)
          .lte('date', end)
          .eq('status', 'approved'),
        supabase
          .from('events')
          .select('*')
          .gte('end_date', start)
          .lte('start_date', end),
      ]);

      const calendarEvents: CalendarEvent[] = [];

      // Map holidays
      holidays.data?.forEach((h) => {
        calendarEvents.push({
          id: h.id,
          title: `🎉 ${h.name}`,
          start: new Date(h.date),
          end: new Date(h.date),
          type: 'holiday',
          allDay: true,
        });
      });

      // Map leaves
      leaves.data?.forEach((l) => {
        calendarEvents.push({
          id: l.id,
          title: `🏖️ ${l.profiles?.full_name ?? 'Unknown'} - ${l.leave_type}`,
          start: new Date(l.start_date),
          end: new Date(l.end_date),
          type: 'leave',
          status: l.status,
          allDay: true,
        });
      });

      // Map WFH
      wfhDays.data?.forEach((w) => {
        calendarEvents.push({
          id: w.id,
          title: `🏠 ${w.profiles?.full_name ?? 'Unknown'} - WFH`,
          start: new Date(w.date),
          end: new Date(w.date),
          type: 'wfh',
          allDay: true,
        });
      });

      // Map events
      events.data?.forEach((e) => {
        calendarEvents.push({
          id: e.id,
          title: `📅 ${e.title}`,
          start: new Date(e.start_date),
          end: new Date(e.end_date),
          type: 'event',
          allDay: e.is_all_day,
        });
      });

      return calendarEvents;
    },
  });
}
```

### 6.3 Holiday Management

#### Hooks

File: `src/hooks/useHolidays.ts`

- `useHolidays(year?: number)` — fetch holidays for a year
- `useCreateHoliday()` — admin creates a holiday
- `useUpdateHoliday()` — admin edits a holiday
- `useDeleteHoliday()` — admin removes a holiday

#### Pages

File: `src/pages/holidays/HolidaysPage.tsx`

Features:
- Table view: Date, Name, Type, Description, Actions
- Year picker filter
- "Add Holiday" button (admin only)
- Inline or dialog edit
- Delete confirmation dialog

### 6.4 Working Days Configuration

File: `src/pages/settings/WorkSchedulePage.tsx` (nested inside Settings)

Features:
- 7-day grid (Sun–Sat)
- Toggle switches for each day (working/non-working)
- Time pickers for start/end (when working=true)
- Date overrides table below: add specific dates as working/non-working
- Save button → batch upsert

### 6.5 Phase 3 — Definition of Done

- [ ] Calendar page renders with month/week/day/agenda views
- [ ] Holidays display as red events on the calendar
- [ ] Holiday CRUD works (admin only)
- [ ] Work schedule configuration page works
- [ ] Date overrides can be added/removed
- [ ] Non-working days render as grey on the calendar
- [ ] Calendar navigation works
- [ ] Custom toolbar with legend displays
- [ ] All tables have RLS policies
- [ ] Database types regenerated

---

## 7. Phase 4 — Leave System (Week 5–6)

> **Goal**: Employees can request leave. Admins can approve/reject. Leave balances are tracked automatically.

### 7.1 Database Migrations

#### 7.1.1 Leave Requests Table

```sql
-- Leave type enum
CREATE TYPE public.leave_type AS ENUM (
  'casual', 'sick', 'earned', 'maternity', 'paternity', 'unpaid', 'other'
);

-- Leave status enum
CREATE TYPE public.leave_status AS ENUM (
  'pending', 'approved', 'rejected', 'cancelled'
);

-- ============================================================
-- LEAVE REQUESTS
-- ============================================================
CREATE TABLE public.leave_requests (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  leave_type    public.leave_type NOT NULL,
  start_date    DATE NOT NULL,
  end_date      DATE NOT NULL,
  days_count    NUMERIC(4,1) NOT NULL,  -- supports half days
  reason        TEXT NOT NULL,
  status        public.leave_status NOT NULL DEFAULT 'pending',
  approved_by   UUID REFERENCES public.profiles(id),
  admin_remarks TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT valid_date_range CHECK (end_date >= start_date),
  CONSTRAINT positive_days CHECK (days_count > 0)
);

ALTER TABLE public.leave_requests ENABLE ROW LEVEL SECURITY;

-- Users can view their own leave requests
CREATE POLICY "Users can view own leaves"
  ON public.leave_requests FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- Admins can view all leave requests
CREATE POLICY "Admins can view all leaves"
  ON public.leave_requests FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Users can create their own leave requests
CREATE POLICY "Users can create own leave requests"
  ON public.leave_requests FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Users can cancel their own pending requests
CREATE POLICY "Users can cancel own pending leaves"
  ON public.leave_requests FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND status = 'pending')
  WITH CHECK (user_id = auth.uid() AND status = 'cancelled');

-- Admins can update any leave request (approve/reject)
CREATE POLICY "Admins can update leave requests"
  ON public.leave_requests FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE TRIGGER leave_requests_updated_at
  BEFORE UPDATE ON public.leave_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- LEAVE BALANCES
-- ============================================================
CREATE TABLE public.leave_balances (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  leave_type  public.leave_type NOT NULL,
  total       NUMERIC(4,1) NOT NULL DEFAULT 0,
  used        NUMERIC(4,1) NOT NULL DEFAULT 0,
  remaining   NUMERIC(4,1) GENERATED ALWAYS AS (total - used) STORED,
  year        INT NOT NULL DEFAULT EXTRACT(YEAR FROM now()),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(user_id, leave_type, year),
  CONSTRAINT non_negative_used CHECK (used >= 0),
  CONSTRAINT used_not_exceed_total CHECK (used <= total)
);

ALTER TABLE public.leave_balances ENABLE ROW LEVEL SECURITY;

-- Users can view own balances
CREATE POLICY "Users can view own leave balances"
  ON public.leave_balances FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- Admins can view all balances
CREATE POLICY "Admins can view all leave balances"
  ON public.leave_balances FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Admins can manage balances
CREATE POLICY "Admins can manage leave balances"
  ON public.leave_balances FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE TRIGGER leave_balances_updated_at
  BEFORE UPDATE ON public.leave_balances
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();

-- ============================================================
-- FUNCTION: Handle leave approval → update balances
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_leave_approval()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- When a leave is approved, increment used days
  IF NEW.status = 'approved' AND OLD.status = 'pending' THEN
    UPDATE public.leave_balances
    SET used = used + NEW.days_count
    WHERE user_id = NEW.user_id
      AND leave_type = NEW.leave_type
      AND year = EXTRACT(YEAR FROM NEW.start_date);

    -- If no balance row exists, create one with 0 total (will go negative, flagged in UI)
    IF NOT FOUND THEN
      INSERT INTO public.leave_balances (user_id, leave_type, total, used, year)
      VALUES (NEW.user_id, NEW.leave_type, 0, NEW.days_count, EXTRACT(YEAR FROM NEW.start_date));
    END IF;
  END IF;

  -- When an approved leave is cancelled, restore the days
  IF NEW.status = 'cancelled' AND OLD.status = 'approved' THEN
    UPDATE public.leave_balances
    SET used = GREATEST(used - OLD.days_count, 0)
    WHERE user_id = OLD.user_id
      AND leave_type = OLD.leave_type
      AND year = EXTRACT(YEAR FROM OLD.start_date);
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER on_leave_status_change
  AFTER UPDATE OF status ON public.leave_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_leave_approval();

-- ============================================================
-- FUNCTION: Initialize leave balances for new employee
-- ============================================================
CREATE OR REPLACE FUNCTION public.initialize_leave_balances()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  current_year INT := EXTRACT(YEAR FROM now());
BEGIN
  INSERT INTO public.leave_balances (user_id, leave_type, total, year) VALUES
    (NEW.id, 'casual',    12, current_year),
    (NEW.id, 'sick',      10, current_year),
    (NEW.id, 'earned',    15, current_year),
    (NEW.id, 'maternity',  0, current_year),
    (NEW.id, 'paternity',  0, current_year),
    (NEW.id, 'unpaid',     0, current_year);
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_profile_created_init_leaves
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.initialize_leave_balances();
```

### 7.2 Leave Types & Validators

File: `src/types/leave.ts`

```typescript
import type { Database } from './database';

export type LeaveRequest = Database['public']['Tables']['leave_requests']['Row'];
export type LeaveBalance = Database['public']['Tables']['leave_balances']['Row'];
export type LeaveType = Database['public']['Enums']['leave_type'];
export type LeaveStatus = Database['public']['Enums']['leave_status'];

export const LEAVE_TYPE_LABELS: Record<LeaveType, string> = {
  casual: 'Casual Leave',
  sick: 'Sick Leave',
  earned: 'Earned Leave',
  maternity: 'Maternity Leave',
  paternity: 'Paternity Leave',
  unpaid: 'Unpaid Leave',
  other: 'Other',
};
```

File: `src/validators/leave.ts`

```typescript
import { z } from 'zod';

export const createLeaveRequestSchema = z.object({
  leave_type: z.enum(['casual', 'sick', 'earned', 'maternity', 'paternity', 'unpaid', 'other']),
  start_date: z.string().min(1, 'Start date is required'),
  end_date: z.string().min(1, 'End date is required'),
  reason: z.string().min(10, 'Please provide a detailed reason (min 10 chars)'),
}).refine(
  (data) => new Date(data.end_date) >= new Date(data.start_date),
  { message: 'End date must be on or after start date', path: ['end_date'] }
);

export const approveLeaveSchema = z.object({
  status: z.enum(['approved', 'rejected']),
  admin_remarks: z.string().optional(),
});

export type CreateLeaveRequestValues = z.infer<typeof createLeaveRequestSchema>;
export type ApproveLeaveValues = z.infer<typeof approveLeaveSchema>;
```

### 7.3 Leave Hooks

File: `src/hooks/useLeaves.ts`

- `useLeaveRequests(filters)` — list with status/type/user filter
- `useMyLeaveRequests()` — current user's requests
- `useLeaveBalances(userId?)` — current user's or specific user's balances
- `useCreateLeaveRequest()` — employee submits new request
- `useApproveLeave()` — admin approves/rejects
- `useCancelLeave()` — employee cancels own pending request

### 7.4 Leave Pages

File: `src/pages/leave/LeavePage.tsx`

**Employee View**:
- Leave balance cards at the top
- "Request Leave" button → opens dialog
- Table of own leave requests with status badges
- Cancel button on pending requests

**Admin View** (same page, conditional):
- Additional tab: "Pending Approvals" showing all pending requests across employees
- Approve/Reject buttons with optional remarks dialog
- Filter by employee, leave type, date range

### 7.5 Leave Form Component

File: `src/components/leave/LeaveRequestForm.tsx`

Features:
- Leave type dropdown
- Date range picker (start date → end date)
- Auto-calculate days count (excluding weekends and holidays)
- Show remaining balance for selected leave type in real-time
- Warn if requesting more than remaining balance
- Reason textarea
- Submit button

### 7.6 Days Count Calculation

File: `src/lib/leave-utils.ts`

```typescript
import { eachDayOfInterval, isSameDay } from 'date-fns';

export function calculateLeaveDays(
  startDate: Date,
  endDate: Date,
  holidays: Date[],
  nonWorkingDays: number[]  // 0=Sunday, 6=Saturday
): number {
  const allDays = eachDayOfInterval({ start: startDate, end: endDate });

  return allDays.filter((day) => {
    // Exclude non-working days
    if (nonWorkingDays.includes(day.getDay())) return false;
    // Exclude holidays
    if (holidays.some((h) => isSameDay(h, day))) return false;
    return true;
  }).length;
}
```

### 7.7 Phase 4 — Definition of Done

- [ ] Employee can submit a leave request with validation
- [ ] Days are auto-calculated excluding weekends and holidays
- [ ] Leave balance is displayed per type
- [ ] Balance check warns when insufficient
- [ ] Admin sees pending approval requests
- [ ] Admin can approve/reject with remarks
- [ ] Leave balance auto-updates on approval (DB trigger)
- [ ] Leave balance auto-restores on cancellation
- [ ] New employees get default leave balances (DB trigger)
- [ ] Leave requests appear on the calendar
- [ ] RLS policies enforce user-level data access
- [ ] Status badges render correctly (pending=yellow, approved=green, rejected=red)

---

## 8. Phase 5 — WFH + Events + Announcements (Week 6–7)

> **Goal**: Complete the remaining modules and build the dashboard.

### 8.1 WFH Module

#### 8.1.1 Database Migration

```bash
bunx supabase migration new create_wfh_system
```

```sql
CREATE TYPE public.wfh_status AS ENUM ('pending', 'approved', 'rejected', 'cancelled');

CREATE TABLE public.wfh_requests (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  date          DATE NOT NULL,
  reason        TEXT NOT NULL,
  status        public.wfh_status NOT NULL DEFAULT 'pending',
  approved_by   UUID REFERENCES public.profiles(id),
  admin_remarks TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(user_id, date)
);

ALTER TABLE public.wfh_requests ENABLE ROW LEVEL SECURITY;

-- RLS: Same pattern as leave_requests
CREATE POLICY "Users can view own WFH" ON public.wfh_requests FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "Admins can view all WFH" ON public.wfh_requests FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));
CREATE POLICY "Users can create own WFH" ON public.wfh_requests FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can cancel own pending WFH" ON public.wfh_requests FOR UPDATE TO authenticated
  USING (user_id = auth.uid() AND status = 'pending')
  WITH CHECK (user_id = auth.uid() AND status = 'cancelled');
CREATE POLICY "Admins can update WFH" ON public.wfh_requests FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE TRIGGER wfh_requests_updated_at
  BEFORE UPDATE ON public.wfh_requests FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
```

#### 8.1.2 WFH Implementation Files

| File | Purpose |
|------|---------|
| `src/types/wfh.ts` | WFH request type, status type |
| `src/validators/wfh.ts` | Zod schema for create/approve |
| `src/hooks/useWfh.ts` | TanStack Query hooks: list, create, approve, cancel |
| `src/pages/wfh/WfhPage.tsx` | Request form + history table (employee) / approval list (admin) |
| `src/components/wfh/WfhRequestForm.tsx` | Date picker + reason field |
| `src/components/wfh/WfhApprovalCard.tsx` | Admin approval card with approve/reject actions |

### 8.2 Events Module

#### 8.2.1 Database Migration

```bash
bunx supabase migration new create_events_table
```

```sql
CREATE TYPE public.event_type AS ENUM (
  'meeting', 'training', 'celebration', 'team_outing', 'company_wide', 'other'
);

CREATE TABLE public.events (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  description TEXT,
  event_type  public.event_type NOT NULL DEFAULT 'other',
  start_date  TIMESTAMPTZ NOT NULL,
  end_date    TIMESTAMPTZ NOT NULL,
  location    TEXT,
  is_all_day  BOOLEAN NOT NULL DEFAULT false,
  created_by  UUID REFERENCES public.profiles(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),

  CONSTRAINT valid_event_dates CHECK (end_date >= start_date)
);

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Events viewable by all authenticated" ON public.events
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admins can manage events" ON public.events
  FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE TRIGGER events_updated_at
  BEFORE UPDATE ON public.events FOR EACH ROW EXECUTE FUNCTION public.update_updated_at();
```

#### 8.2.2 Events Implementation Files

| File | Purpose |
|------|---------|
| `src/types/event.ts` | Event type definitions |
| `src/validators/event.ts` | Zod schema for create/update |
| `src/hooks/useEvents.ts` | TanStack Query hooks: list, create, update, delete |
| `src/pages/events/EventsPage.tsx` | Event list with badges + create dialog (admin) |
| `src/components/events/EventForm.tsx` | Title, description, type, date range, location, all-day toggle |
| `src/components/events/EventCard.tsx` | Event card with type badge, dates, description |

### 8.3 Announcements Module

#### 8.3.1 Database Migration

```bash
bunx supabase migration new create_announcements_system
```

```sql
CREATE TYPE public.announcement_priority AS ENUM ('low', 'normal', 'high', 'urgent');

CREATE TABLE public.announcements (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title       TEXT NOT NULL,
  content     TEXT NOT NULL,
  priority    public.announcement_priority NOT NULL DEFAULT 'normal',
  is_pinned   BOOLEAN NOT NULL DEFAULT false,
  published   BOOLEAN NOT NULL DEFAULT true,
  created_by  UUID REFERENCES public.profiles(id),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Track which users have read which announcements
CREATE TABLE public.announcement_reads (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  announcement_id UUID NOT NULL REFERENCES public.announcements(id) ON DELETE CASCADE,
  user_id         UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  read_at         TIMESTAMPTZ NOT NULL DEFAULT now(),

  UNIQUE(announcement_id, user_id)
);

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcement_reads ENABLE ROW LEVEL SECURITY;

-- Announcements: all authenticated can view published
CREATE POLICY "Published announcements viewable by all"
  ON public.announcements FOR SELECT TO authenticated USING (published = true);
CREATE POLICY "Admins can manage announcements"
  ON public.announcements FOR ALL TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role = 'admin'));

-- Reads: users can view own reads
CREATE POLICY "Users can view own reads"
  ON public.announcement_reads FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users can mark as read"
  ON public.announcement_reads FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());
```

#### 8.3.2 Announcements Implementation Files

| File | Purpose |
|------|---------|
| `src/types/announcement.ts` | Announcement type, priority, read tracking |
| `src/validators/announcement.ts` | Zod schema for create/update |
| `src/hooks/useAnnouncements.ts` | List, create, update, delete, markAsRead |
| `src/pages/announcements/AnnouncementsPage.tsx` | Feed view with priority badges, pin indicator, read/unread |
| `src/components/announcements/AnnouncementForm.tsx` | Title, content, priority, pin toggle |
| `src/components/announcements/AnnouncementCard.tsx` | Card with priority badge, timestamp, read indicator |

### 8.4 Dashboard Page

File: `src/pages/dashboard/DashboardPage.tsx`

The dashboard is **role-aware** and shows different widgets:

#### Admin Dashboard Widgets

- Total Employees count card
- Pending Leave Requests card
- Pending WFH Requests card
- Today's Attendance / WFH count card
- Upcoming Holidays list
- Upcoming Events list
- Recent Leave Requests table
- Recent Announcements widget
- Mini Calendar widget

#### Employee Dashboard Widgets

- Today's Status card (Working Day/Holiday/Leave/WFH)
- Leave Balance Summary cards
- Upcoming Leaves list
- Recent Announcements (focusing on unread)
- Upcoming Events in next 14 days
- Next Holiday card
- Mini Calendar widget

#### Dashboard Hook

File: `src/hooks/useDashboardData.ts`

```typescript
import { useQueries } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/AuthProvider';
import { format } from 'date-fns';

export function useDashboardData() {
  const { isAdmin, user } = useAuth();
  const today = format(new Date(), 'yyyy-MM-dd');

  return useQueries({
    queries: [
      {
        queryKey: ['dashboard', 'employee-count'],
        queryFn: async () => {
          const { count } = await supabase
            .from('profiles')
            .select('*', { count: 'exact', head: true })
            .eq('is_active', true);
          return count ?? 0;
        },
        enabled: isAdmin,
      },
      {
        queryKey: ['dashboard', 'pending-leaves'],
        queryFn: async () => {
          const { count } = await supabase
            .from('leave_requests')
            .select('*', { count: 'exact', head: true })
            .eq('status', 'pending');
          return count ?? 0;
        },
        enabled: isAdmin,
      },
      {
        queryKey: ['dashboard', 'today-wfh'],
        queryFn: async () => {
          const { count } = await supabase
            .from('wfh_requests')
            .select('*', { count: 'exact', head: true })
            .eq('date', today)
            .eq('status', 'approved');
          return count ?? 0;
        },
      },
      {
        queryKey: ['dashboard', 'my-leave-balances'],
        queryFn: async () => {
          const { data } = await supabase
            .from('leave_balances')
            .select('*')
            .eq('user_id', user!.id)
            .eq('year', new Date().getFullYear());
          return data ?? [];
        },
        enabled: !isAdmin && !!user,
      },
      {
        queryKey: ['dashboard', 'recent-announcements'],
        queryFn: async () => {
          const { data } = await supabase
            .from('announcements')
            .select('*')
            .eq('published', true)
            .order('created_at', { ascending: false })
            .limit(5);
          return data ?? [];
        },
      },
    ],
  });
}
```

### 8.5 Phase 5 — Definition of Done

- [ ] WFH request flow works end-to-end
- [ ] WFH days appear as blue markers on the calendar
- [ ] Events CRUD works (admin only)
- [ ] Events appear as purple markers on the calendar
- [ ] Event type badges display correctly
- [ ] Announcements CRUD works (admin only)
- [ ] Announcement feed displays with priority badges
- [ ] Mark as read works
- [ ] Dashboard shows correct widgets per role
- [ ] Stat cards fetch real data from Supabase
- [ ] All new tables have RLS policies
- [ ] Database types regenerated

---

## 9. Phase 6 — Notifications + Polish (Week 7–8)

> **Goal**: Real-time notifications, UI polish, mobile responsiveness, dark mode, and production readiness.

### 9.1 Notifications System

#### 9.1.1 Database Migration

```bash
bunx supabase migration new create_notifications_system
```

```sql
CREATE TYPE public.notification_type AS ENUM (
  'leave_approved',
  'leave_rejected',
  'wfh_approved',
  'wfh_rejected',
  'new_holiday',
  'new_event',
  'new_announcement',
  'general'
);

CREATE TABLE public.notifications (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type        public.notification_type NOT NULL,
  title       TEXT NOT NULL,
  message     TEXT NOT NULL,
  link        TEXT,                  -- e.g., '/leave'
  is_read     BOOLEAN NOT NULL DEFAULT false,
  metadata    JSONB DEFAULT '{}',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Users can only see their own notifications
CREATE POLICY "Users can view own notifications"
  ON public.notifications FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- Users can mark their own as read
CREATE POLICY "Users can update own notifications"
  ON public.notifications FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- Enable Realtime for notifications table
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;

-- ============================================================
-- TRIGGER: Create notification on leave approval/rejection
-- ============================================================
CREATE OR REPLACE FUNCTION public.notify_leave_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  admin_name TEXT;
BEGIN
  IF NEW.status IN ('approved', 'rejected') AND OLD.status = 'pending' THEN
    SELECT full_name INTO admin_name
    FROM public.profiles WHERE id = NEW.approved_by;

    INSERT INTO public.notifications (user_id, type, title, message, link, metadata)
    VALUES (
      NEW.user_id,
      CASE WHEN NEW.status = 'approved' THEN 'leave_approved'::public.notification_type
           ELSE 'leave_rejected'::public.notification_type END,
      'Leave Request ' || initcap(NEW.status::text),
      'Your ' || NEW.leave_type || ' leave (' || NEW.start_date || ' to ' || NEW.end_date ||
        ') has been ' || NEW.status || ' by ' || COALESCE(admin_name, 'Admin') ||
        CASE WHEN NEW.admin_remarks IS NOT NULL THEN '. Remarks: ' || NEW.admin_remarks ELSE '' END,
      '/leave',
      jsonb_build_object('leave_id', NEW.id)
    );
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_leave_status_notify
  AFTER UPDATE OF status ON public.leave_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_leave_status_change();

-- ============================================================
-- TRIGGER: Create notification on WFH approval/rejection
-- ============================================================
CREATE OR REPLACE FUNCTION public.notify_wfh_status_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF NEW.status IN ('approved', 'rejected') AND OLD.status = 'pending' THEN
    INSERT INTO public.notifications (user_id, type, title, message, link, metadata)
    VALUES (
      NEW.user_id,
      CASE WHEN NEW.status = 'approved' THEN 'wfh_approved'::public.notification_type
           ELSE 'wfh_rejected'::public.notification_type END,
      'WFH Request ' || initcap(NEW.status::text),
      'Your WFH request for ' || NEW.date || ' has been ' || NEW.status,
      '/wfh',
      jsonb_build_object('wfh_id', NEW.id)
    );
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_wfh_status_notify
  AFTER UPDATE OF status ON public.wfh_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_wfh_status_change();

-- ============================================================
-- TRIGGER: Notify all users on new holiday
-- ============================================================
CREATE OR REPLACE FUNCTION public.notify_new_holiday()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, message, link, metadata)
  SELECT
    p.id,
    'new_holiday'::public.notification_type,
    'New Holiday: ' || NEW.name,
    NEW.name || ' on ' || NEW.date || COALESCE(' — ' || NEW.description, ''),
    '/holidays',
    jsonb_build_object('holiday_id', NEW.id)
  FROM public.profiles p WHERE p.is_active = true;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_new_holiday_notify
  AFTER INSERT ON public.holidays
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_holiday();

-- ============================================================
-- TRIGGER: Notify all users on new event
-- ============================================================
CREATE OR REPLACE FUNCTION public.notify_new_event()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO public.notifications (user_id, type, title, message, link, metadata)
  SELECT
    p.id,
    'new_event'::public.notification_type,
    'New Event: ' || NEW.title,
    NEW.title || ' — ' || NEW.start_date || COALESCE(' at ' || NEW.location, ''),
    '/events',
    jsonb_build_object('event_id', NEW.id)
  FROM public.profiles p WHERE p.is_active = true;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_new_event_notify
  AFTER INSERT ON public.events
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_event();

-- ============================================================
-- TRIGGER: Notify all users on new announcement
-- ============================================================
CREATE OR REPLACE FUNCTION public.notify_new_announcement()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF NEW.published = true THEN
    INSERT INTO public.notifications (user_id, type, title, message, link, metadata)
    SELECT
      p.id,
      'new_announcement'::public.notification_type,
      'New Announcement: ' || NEW.title,
      LEFT(NEW.content, 200),
      '/announcements',
      jsonb_build_object('announcement_id', NEW.id)
    FROM public.profiles p WHERE p.is_active = true;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_new_announcement_notify
  AFTER INSERT ON public.announcements
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_announcement();
```

#### 9.1.2 Realtime Notification Hook

File: `src/hooks/useNotifications.ts`

```typescript
import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/providers/AuthProvider';
import type { Database } from '@/types/database';

type Notification = Database['public']['Tables']['notifications']['Row'];

export function useNotifications() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch notifications
  const query = useQuery({
    queryKey: ['notifications', user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user!.id)
        .order('created_at', { ascending: false })
        .limit(50);
      if (error) throw error;
      return data as Notification[];
    },
    enabled: !!user,
  });

  // Calculate unread count
  useEffect(() => {
    if (query.data) {
      setUnreadCount(query.data.filter((n) => !n.is_read).length);
    }
  }, [query.data]);

  // Subscribe to realtime notifications
  useEffect(() => {
    if (!user) return;

    const channel = supabase
      .channel('notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          // Add new notification to the cache
          queryClient.setQueryData(
            ['notifications', user.id],
            (old: Notification[] | undefined) => {
              return [payload.new as Notification, ...(old ?? [])];
            }
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, queryClient]);

  // Mark single notification as read
  const markAsRead = useMutation({
    mutationFn: async (notificationId: string) => {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('id', notificationId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  // Mark all as read
  const markAllAsRead = useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true })
        .eq('user_id', user!.id)
        .eq('is_read', false);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });

  return {
    notifications: query.data ?? [],
    unreadCount,
    isLoading: query.isLoading,
    markAsRead: markAsRead.mutate,
    markAllAsRead: markAllAsRead.mutate,
  };
}
```

#### 9.1.3 Notification Panel Component

File: `src/components/notifications/NotificationPanel.tsx`

Features:
- Dropdown from the bell icon in the header
- List of notifications with type icons, titles, messages, relative timestamps, and unread indicators
- "Mark all as read" button in header
- Empty state when no notifications

### 9.2 UI Polish

#### 9.2.1 Loading Skeletons

Create skeleton components for every page:
- `TableSkeleton`
- `StatCardSkeleton`
- `CalendarSkeleton`
- `ProfileSkeleton`
- `FormSkeleton`
- `FeedSkeleton`

#### 9.2.2 Empty States

File: `src/components/common/EmptyState.tsx`

```tsx
import type { LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="rounded-full bg-muted p-4 mb-4">
        <Icon className="h-8 w-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      <p className="text-sm text-muted-foreground mt-1 max-w-sm">{description}</p>
      {action && (
        <Button onClick={action.onClick} className="mt-4">
          {action.label}
        </Button>
      )}
    </div>
  );
}
```

#### 9.2.3 Error Boundary

File: `src/components/common/ErrorBoundary.tsx`

```tsx
import { Component, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
            <h2 className="text-lg font-semibold">Something went wrong</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {this.state.error?.message ?? 'An unexpected error occurred.'}
            </p>
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => this.setState({ hasError: false, error: null })}
            >
              Try Again
            </Button>
          </div>
        )
      );
    }
    return this.props.children;
  }
}
```

#### 9.2.4 Dark Mode

File: `src/stores/themeStore.ts`

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'light' | 'dark' | 'system';

interface ThemeState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'system',
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'eon8-theme' }
  )
);
```

File: `src/providers/ThemeProvider.tsx`

```tsx
import { useEffect } from 'react';
import { useThemeStore } from '@/stores/themeStore';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { theme } = useThemeStore();

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  return <>{children}</>;
}
```

#### 9.2.5 Mobile Responsiveness Checklist

- [ ] Sidebar collapses to sheet on mobile
- [ ] Data tables switch to card layout on mobile
- [ ] Forms are single-column on mobile
- [ ] Calendar view defaults to agenda on mobile
- [ ] Dashboard cards stack vertically on mobile
- [ ] Touch targets are at least 44×44px

#### 9.2.6 Performance Optimization

| Optimization | Implementation |
|-------------|----------------|
| **Lazy loading** | All page components use `React.lazy()` |
| **Query caching** | `staleTime: 5min` for list queries, `staleTime: 10min` for config |
| **Debounced search** | 300ms debounce on all search inputs |
| **Image optimization** | Avatar images served via Supabase Storage CDN with `?width=80` transform |
| **Bundle splitting** | Vite auto-splits per route due to lazy imports |

### 9.3 Phase 6 — Definition of Done

- [ ] Notifications created automatically on leave/WFH approval/rejection
- [ ] Notifications created on new holiday, event, announcement
- [ ] Realtime notification delivery works
- [ ] Notification bell shows unread count
- [ ] Notification panel displays with mark-as-read
- [ ] All pages have loading skeletons
- [ ] All list pages have empty states
- [ ] Error boundary wraps all route pages
- [ ] Toast notifications show for all CRUD actions
- [ ] Dark mode toggle works
- [ ] Mobile responsive on all pages
- [ ] Build produces no TypeScript errors

---

## 10. Testing Plan

### 10.1 Testing Stack

- **Vitest**: Unit tests, component tests
- **@testing-library/react**: Component rendering, user interactions
- **MSW (Mock Service Worker)**: API mocking for Supabase calls
- **Playwright**: E2E tests

### 10.2 Test Categories

#### Unit Tests

| Target | File Pattern | Coverage Goal |
|--------|-------------|---------------|
| Zod validators | `src/validators/__tests__/*.test.ts` | 100% of schemas |
| Utility functions | `src/lib/__tests__/*.test.ts` | 100% of pure functions |
| Date calculations | `src/lib/__tests__/leave-utils.test.ts` | All edge cases |

#### Component Tests

| Component | Scenarios |
|-----------|----------|
| `LoginPage` | Renders form, validates inputs, redirects on success |
| `EmployeeForm` | Renders all fields, validates, submits correctly |
| `LeaveRequestForm` | Date calculation, balance check, validation |

#### E2E Tests (Playwright)

| Test Suite | Scenario |
|------------|----------|
| `auth.spec.ts` | Full login, forgot password, logout flow |
| `employees.spec.ts` | Create employee, view list, edit, deactivate |
| `leave.spec.ts` | Submit leave, approve, check balance, cancel |

### 10.3 Test Commands

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test"
  }
}
```

---

## 11. Deployment Checklist

### 11.1 Environment Variables (Production)

- `VITE_SUPABASE_URL` : Production Supabase URL
- `VITE_SUPABASE_ANON_KEY` : Production anon key

### 11.2 Build Optimization

```bash
bun run build
```

- [ ] Build completes without errors
- [ ] Bundle size is reasonable (< 500KB gzipped)
- [ ] Source maps excluded from production

### 11.3 Supabase Production Project

- [ ] Create separate Supabase project for production
- [ ] Run all migrations against production database
- [ ] Configure production RLS policies
- [ ] Set up Supabase Auth email templates
- [ ] Configure custom SMTP for auth emails
- [ ] Set up Storage bucket with correct policies
- [ ] Enable Realtime for `notifications` table
- [ ] Create the first admin user manually in Supabase Dashboard

### 11.4 Hosting (Vercel / Netlify / Cloudflare Pages)

- [ ] Connect Git repo to Vercel
- [ ] Set environment variables in Vercel dashboard
- [ ] Configure build command: `bun run build`
- [ ] Configure output directory: `dist`
- [ ] Set up custom domain

### 11.5 CI/CD Pipeline (GitHub Actions)

File: `.github/workflows/ci.yml`

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  lint-and-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: oven-sh/setup-bun@v2
        with:
          bun-version: latest
      - run: bun install --frozen-lockfile
      - run: bun run lint
      - run: bun run test
      - run: bun run build
```

---

## 12. Definition of Done (per Phase)

| Phase | Module | Key Deliverables | Gate |
|-------|--------|-----------------|------|
| **0** | Setup | Running dev server, all deps installed, Supabase connected | `bun run dev` works |
| **1** | Auth & Layout | Login, logout, reset, sidebar, routing, RLS | Can log in and see dashboard shell |
| **2** | Employees | CRUD employees, filters, pagination, avatar, profile | Admin can create/edit/view employees |
| **3** | Calendar | Calendar view, holidays CRUD, working days config | Calendar shows holidays with color coding |
| **4** | Leaves | Leave request, approval, balance tracking | End-to-end leave flow with auto balance update |
| **5** | WFH + Events + Announcements + Dashboard | All remaining modules, dashboard widgets | Dashboard shows real data, all modules work |
| **6** | Notifications + Polish | Realtime notifications, skeletons, dark mode, mobile | Production-ready, build passes |

---

## 13. Appendix — Full File Tree

```
eon8_erp/
├── .env.example
├── .env.local
├── .github/
│   └── workflows/
│       └── ci.yml
├── .gitignore
├── index.html
├── package.json
├── bun.lock
├── vite.config.ts
├── tsconfig.json
├── tsconfig.app.json
├── tsconfig.node.json
├── postcss.config.js
├── tailwind.config.ts
├── components.json
├── public/
│   └── favicon.svg
├── supabase/
│   ├── config.toml
│   ├── seed.sql
│   └── migrations/
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── assets/
│   ├── components/
│   │   ├── ui/                          # shadcn/ui primitives
│   │   ├── layout/
│   │   │   ├── AuthLayout.tsx
│   │   │   ├── DashboardLayout.tsx
│   │   │   ├── AppSidebar.tsx
│   │   │   └── AppHeader.tsx
│   │   ├── guards/
│   │   │   ├── AuthGuard.tsx
│   │   │   └── AdminGuard.tsx
│   │   ├── common/
│   │   │   ├── EmptyState.tsx
│   │   │   ├── ErrorBoundary.tsx
│   │   │   └── PageTitle.tsx
│   │   ├── skeletons/
│   │   ├── dashboard/
│   │   ├── employees/
│   │   ├── leave/
│   │   ├── wfh/
│   │   ├── events/
│   │   ├── announcements/
│   │   ├── notifications/
│   │   └── calendar/
│   ├── hooks/
│   ├── lib/
│   │   ├── supabase.ts
│   │   ├── utils.ts
│   │   └── leave-utils.ts
│   ├── pages/
│   │   ├── auth/
│   │   │   ├── LoginPage.tsx
│   │   │   └── ForgotPasswordPage.tsx
│   │   ├── dashboard/
│   │   │   └── DashboardPage.tsx
│   │   ├── employees/
│   │   ├── calendar/
│   │   ├── holidays/
│   │   ├── leave/
│   │   ├── wfh/
│   │   ├── events/
│   │   ├── announcements/
│   │   ├── profile/
│   │   └── settings/
│   ├── providers/
│   │   ├── AuthProvider.tsx
│   │   └── ThemeProvider.tsx
│   ├── stores/
│   │   └── themeStore.ts
│   ├── types/
│   └── validators/
└── onpkg_docs/
    └── implementation_plan.md          # This file
```

---

## 14. Timeline Summary

```mermaid
gantt
    title Eon8 ERP Implementation Timeline
    dateFormat  YYYY-MM-DD
    axisFormat  %b %d

    section Phase 0
    Project Setup           :done, p0, 2026-07-03, 1d

    section Phase 1
    Auth & Supabase Client  :p1a, after p0, 3d
    Layout & Routing        :p1b, after p1a, 4d
    Migration & RLS         :p1c, after p1b, 3d

    section Phase 2
    Employee Types & Hooks  :p2a, after p1c, 2d
    Employee Pages & Forms  :p2b, after p2a, 4d
    Profile & Avatar        :p2c, after p2b, 2d

    section Phase 3
    Calendar DB & Holidays  :p3a, after p2c, 3d
    Calendar Page           :p3b, after p3a, 4d
    Working Days Config     :p3c, after p3b, 3d

    section Phase 4
    Leave DB & Functions    :p4a, after p3c, 3d
    Leave Pages & Forms     :p4b, after p4a, 4d

    section Phase 5
    WFH Module              :p5a, after p4b, 3d
    Events Module           :p5b, after p5a, 2d
    Announcements Module    :p5c, after p5b, 2d
    Dashboard               :p5d, after p5c, 2d

    section Phase 6
    Notifications System    :p6a, after p5d, 3d
    UI Polish & Dark Mode   :p6b, after p6a, 3d
    Testing & Deployment    :p6c, after p6b, 3d
```

---

*End of Implementation Plan*
