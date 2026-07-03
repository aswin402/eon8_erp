# Eon8 ERP — Team Management & Employee Portal 🚀

A modern, light-weight, and highly-performant Team Management ERP designed for small-to-medium teams. Built with React 19, Bun, TypeScript, Tailwind CSS v4, `@base-ui/react` (Shadcn Nova), and a hybrid client configuration (supporting production Supabase or a robust local mock database).

---

## ✨ Core Features

1. **Dashboard & Summary Stats**: Overview metrics (total staff, pending leaves, today's remote workers, upcoming holidays), announcement alerts, and quick action shortcuts.
2. **Employee Directory**: Full searchable list of team members with custom profile pages, designations, departments, contact info, and status toggles.
3. **Interactive Calendar**: Full month/week/day calendar view powered by `react-big-calendar` visualizing holidays, leaves, WFH logs, and corporate events.
4. **Leave Management System**: Request casual, sick, or earned leaves with custom date-ranges and reasons. Admins can view a pending queue to approve/reject with feedback remarks.
5. **Work From Home (WFH) Planner**: Submit, track, and process remote work schedules.
6. **Notice Board Announcements**: Create priority-tagged (Urgent, High, Normal, Low) corporate notice broadcasts, pinned to the top of the company feed.
7. **Company Events Board**: Event creation and scheduling for meetings, workshops, team outings, and company milestones.
8. **Admin Settings Override**: Customize active company workdays and weekend calendars.
9. **Interactive Mock Mode**: Auto-seeding localStorage database fallback that enables full, zero-setup functionality immediately.

---

## 🛠️ Tech Stack

- **Runtime & Tooling**: [Bun](https://bun.sh/)
- **Frontend Framework**: [React 19](https://react.dev/)
- **Bundler & Build Tool**: [Vite 8](https://vite.dev/)
- **Styling Engine**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Headless UI Component Primitives**: `@base-ui/react` (Shadcn Nova Registry)
- **Database & Auth**: [Supabase](https://supabase.com/) & LocalStorage Fallback

---

## 🚀 Getting Started

### 1. Installation

Install all package dependencies using Bun:
```bash
bun install
```

### 2. Environment Variables

Create a `.env` file in the root of the project to connect your production Supabase database:
```env
VITE_SUPABASE_URL=your-supabase-url
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```
> [!NOTE]
> If these variables are not supplied or contain placeholders, the app automatically boots in **Mock Mode** using `localStorage` to seed, query, and mutate mock tables (including Auth, Profiles, Leaves, WFH, Events, and Announcements).

### 3. Running Development Server

Start the local development server:
```bash
bun run dev
```

### 4. Seed Credentials (Mock Mode)

When running in Mock Mode, you can sign in with the following default credentials:
* **Admin Role (Team Leader)**:
  * **Email**: `admin@eon8.com`
  * **Password**: `admin123`
* **Employee Role**:
  * **Email**: `employee@eon8.com`
  * **Password**: `employee123`

### 5. Production Build

Compile and build production-ready assets:
```bash
bun run build
```

---

## 📂 Project Structure

```text
src/
├── components/
│   ├── guards/       # Route guards (AuthGuard, AdminGuard)
│   ├── layout/       # App layout (Header, Sidebar, DashboardLayout)
│   └── ui/           # Base UI primitives (Select, Dialog, Form, Button)
├── hooks/            # TanStack queries for employees, leaves, settings
├── lib/              # Supabase hybrid client (production client & mock DB)
├── pages/            # Modules (Dashboard, Leaves, WFH, Calendar, Events)
├── providers/        # Context providers (AuthProvider)
├── types/            # TypeScript database and auth schema definitions
└── index.css         # Tailwind v4 import & custom theme config
```

---

## 📜 License

MIT
