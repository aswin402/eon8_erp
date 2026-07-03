# Changelog

All notable changes to the Eon8 ERP project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.0.1] - 2026-07-03

### Added
- **Core Architecture & Scaffolding**: Initialized project stack with React, TypeScript, Bun, Tailwind CSS v4, and `@base-ui/react` (Shadcn Nova Registry).
- **Hybrid Client Database & Authentication**:
  - Implemented hybrid client database and authentication in `src/lib/supabase.ts` supporting production Supabase as well as zero-setup LocalStorage Mock Database/Auth operations.
  - Custom React Context Auth listener and provider inside `src/providers/AuthProvider.tsx`.
  - Type-safe Zod validation schemas for forms.
  - Route guards: `AuthGuard` (locks application pages from unauthenticated users) and `AdminGuard` (requires admin role verification).
- **Global Application Sidebar & Headers**:
  - Custom sidebar layouts for quick modules navigation supporting active page highlighting and header layouts.
- **Application Modules & Page Templates**:
  - **Dashboard**: Stat summaries (staff count, WFH logs, pending leaves, upcoming holidays), announcement feeds, and action shortcuts.
  - **Employee Directory**: Profile directory with searching, filtering (by status, role, department), and detailed view pages displaying history logs.
  - **Calendar Schedule**: Dynamic monthly timeline powered by `react-big-calendar` detailing team events, leaves, and holidays.
  - **Leave Management**: Leave requests with type selectors, calendar date-ranges, and comment reasons. Supports admin-level approvals with remarks.
  - **Work From Home (WFH) Tracker**: WFH application logs and pending admin approval queues.
  - **Notice Board Feed**: Broadcast notification feed supporting pinned feeds, urgent priority cards, and author details.
  - **Corporate Events Board**: Corporate schedule event board for company outings, training workshops, and meetings.
  - **User Profile Page**: Personal information updater with upload mocks.
  - **Admin Settings**: Weekend scheduler overrides and custom team weekday parameters.

### Fixed
- Fixed TypeScript compiler errors, removed unused imports, resolved verbatim module syntax specifications, and resolved Base UI element prop type mismatches across all pages.
- Successfully verified production asset bundling with zero compilation warnings.
