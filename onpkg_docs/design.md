# Eon8 ERP — Design Document

> **Product**: Eon8 ERP — Team Management / Employee Management System
> **Version**: 1.0.0
> **Last Updated**: 2026-07-03
> **Author**: Celestialabs Engineering
> **Status**: Living Document

---

## Table of Contents

1. [Design Philosophy & Principles](#1-design-philosophy--principles)
2. [Design System](#2-design-system)
3. [Layout System](#3-layout-system)
4. [Page-by-Page Design Specifications](#4-page-by-page-design-specifications)
5. [Component Library](#5-component-library)
6. [Interaction Patterns](#6-interaction-patterns)
7. [Animation & Micro-interactions](#7-animation--micro-interactions)
8. [Accessibility](#8-accessibility)
9. [Dark Mode](#9-dark-mode)

---

## 1. Design Philosophy & Principles

Eon8 ERP draws direct inspiration from the design language of **Linear**, **Notion**, and the **Vercel Dashboard**. The interface must feel like a precision tool — fast, quiet, and powerful — not a cluttered enterprise relic.

### 1.1 Core Principles

| # | Principle | Description |
|---|-----------|-------------|
| 1 | **Clarity over decoration** | Every pixel earns its place. No gradients for the sake of gradients, no drop shadows for drama. If an element doesn't aid comprehension, it's removed. |
| 2 | **Function drives form** | The UI is shaped by what the user needs to *do*, not by what looks impressive in a screenshot. Workflows dictate layout — never the reverse. |
| 3 | **Consistent spatial rhythm** | A strict 4px base grid governs all spacing. Components breathe evenly. Alignment is non-negotiable. |
| 4 | **Typography as hierarchy** | Type weight, size, and color do the heavy lifting for visual hierarchy — not boxes, dividers, or color fills. |
| 5 | **Accessible by default** | WCAG 2.1 AA compliance is the floor, not the ceiling. Color is never the *sole* indicator of state. Keyboard navigation works everywhere. |
| 6 | **Dark mode from day one** | Dark mode is not a filter applied after the fact. Both themes are designed simultaneously with dedicated color tokens. |
| 7 | **Progressive disclosure** | Show what matters now; reveal complexity on demand. Dashboards show summaries; detail views show depth. |
| 8 | **Responsive, not adaptive** | The same application — not a different, lesser one — runs on mobile. Layouts reflow; features do not disappear. |

### 1.2 Design Inspirations

| Tool | What We Borrow |
|------|----------------|
| **Linear** | Sidebar navigation structure, keyboard-first interactions, muted color palette with selective vibrancy, smooth transitions |
| **Notion** | Content density, clean card layouts, typographic hierarchy, breadcrumb navigation |
| **Vercel Dashboard** | Stat card design, monochrome + accent color approach, table design, subtle borders, dark mode excellence |
| **Cal.com** | Calendar styling patterns, date-picker UI, scheduling flows |

### 1.3 Anti-Patterns (Explicitly Avoided)

- ❌ Heavy gradients or glassmorphism on primary surfaces
- ❌ Rounded-full cards (pill-shaped containers for content)
- ❌ Excessive color — the interface is mostly neutral; color is reserved for *meaning*
- ❌ Fixed-width layouts that waste horizontal space on wide screens
- ❌ Modal-heavy workflows where inline editing would suffice
- ❌ Auto-playing animations or decorative motion

---

## 2. Design System

### 2.1 Color Palette

The color system uses HSL values configured through Tailwind CSS v4's `@theme` directive. Every color has explicit light and dark mode values.

#### 2.1.1 Brand Colors

The primary brand color is an **indigo-violet** — professional, distinctive, and suitable for enterprise SaaS without feeling cold or corporate.

```css
/* tailwind.css — @theme block */
@theme {
  /* ─── Brand / Primary ─── */
  --color-primary-50:  238 100% 97%;    /* hsl(238, 100%, 97%) — tinted background */
  --color-primary-100: 238 95% 93%;     /* hsl(238, 95%, 93%)  — hover bg */
  --color-primary-200: 238 90% 85%;     /* hsl(238, 90%, 85%)  — light accent */
  --color-primary-300: 238 85% 74%;     /* hsl(238, 85%, 74%)  — secondary accent */
  --color-primary-400: 238 80% 63%;     /* hsl(238, 80%, 63%)  — hover state */
  --color-primary-500: 238 76% 55%;     /* hsl(238, 76%, 55%)  — DEFAULT / buttons / links */
  --color-primary-600: 238 72% 48%;     /* hsl(238, 72%, 48%)  — pressed state */
  --color-primary-700: 238 68% 40%;     /* hsl(238, 68%, 40%)  — dark accent */
  --color-primary-800: 238 60% 32%;     /* hsl(238, 60%, 32%)  — very dark */
  --color-primary-900: 238 55% 24%;     /* hsl(238, 55%, 24%)  — near-black */
  --color-primary-950: 238 50% 14%;     /* hsl(238, 50%, 14%)  — deepest */
}
```

#### 2.1.2 Semantic Colors

| Token | Purpose | Light Mode HSL | Dark Mode HSL |
|-------|---------|---------------|--------------|
| `--color-success-50` | Success tinted bg | `142 76% 96%` | `142 40% 12%` |
| `--color-success-100` | Success light | `142 72% 88%` | `142 38% 18%` |
| `--color-success-500` | Success default | `142 71% 45%` | `142 71% 45%` |
| `--color-success-600` | Success dark | `142 76% 36%` | `142 65% 55%` |
| `--color-success-700` | Success darker | `142 72% 29%` | `142 60% 65%` |
| `--color-warning-50` | Warning tinted bg | `38 92% 95%` | `38 40% 12%` |
| `--color-warning-100` | Warning light | `38 90% 86%` | `38 38% 18%` |
| `--color-warning-500` | Warning default | `38 92% 50%` | `38 92% 50%` |
| `--color-warning-600` | Warning dark | `32 95% 44%` | `38 80% 60%` |
| `--color-warning-700` | Warning darker | `26 90% 37%` | `38 70% 65%` |
| `--color-error-50` | Error tinted bg | `0 86% 97%` | `0 40% 12%` |
| `--color-error-100` | Error light | `0 93% 90%` | `0 38% 18%` |
| `--color-error-500` | Error default | `0 84% 60%` | `0 84% 60%` |
| `--color-error-600` | Error dark | `0 72% 51%` | `0 75% 68%` |
| `--color-error-700` | Error darker | `0 74% 42%` | `0 70% 72%` |
| `--color-info-50` | Info tinted bg | `210 100% 97%` | `210 40% 12%` |
| `--color-info-100` | Info light | `210 95% 90%` | `210 38% 18%` |
| `--color-info-500` | Info default | `210 90% 56%` | `210 90% 56%` |
| `--color-info-600` | Info dark | `210 85% 46%` | `210 80% 65%` |

#### 2.1.3 Calendar-Specific Colors

These are the **most critical color tokens** in the system. Every calendar day cell, legend item, badge, and stat card references these.

| Calendar Type | Emoji | Token Prefix | Light 500 (HSL) | Light bg/50 (HSL) | Dark 500 (HSL) | Dark bg/50 (HSL) | Usage |
|---------------|-------|-------------|-----------------|-------------------|----------------|-------------------|-------|
| **Working Day** | 🟢 | `--color-cal-working` | `152 69% 41%` | `152 68% 95%` | `152 60% 50%` | `152 40% 12%` | Normal working days on calendar, attendance confirmed |
| **Holiday** | 🔴 | `--color-cal-holiday` | `346 84% 55%` | `346 82% 96%` | `346 75% 60%` | `346 40% 12%` | Public holidays, company holidays |
| **Leave** | 🟡 | `--color-cal-leave` | `40 96% 50%` | `40 92% 95%` | `40 90% 55%` | `40 40% 12%` | Approved/pending leave days |
| **WFH** | 🔵 | `--color-cal-wfh` | `206 90% 54%` | `206 88% 96%` | `206 82% 58%` | `206 40% 12%` | Work-from-home days |
| **Event** | 🟣 | `--color-cal-event` | `270 76% 55%` | `270 74% 96%` | `270 68% 60%` | `270 40% 12%` | Company events, meetings, milestones |

```css
@theme {
  /* ─── Calendar Colors ─── */
  --color-cal-working-50:  152 68% 95%;
  --color-cal-working-100: 152 65% 88%;
  --color-cal-working-500: 152 69% 41%;
  --color-cal-working-600: 152 72% 33%;

  --color-cal-holiday-50:  346 82% 96%;
  --color-cal-holiday-100: 346 78% 90%;
  --color-cal-holiday-500: 346 84% 55%;
  --color-cal-holiday-600: 346 80% 46%;

  --color-cal-leave-50:    40 92% 95%;
  --color-cal-leave-100:   40 88% 86%;
  --color-cal-leave-500:   40 96% 50%;
  --color-cal-leave-600:   36 95% 42%;

  --color-cal-wfh-50:      206 88% 96%;
  --color-cal-wfh-100:     206 85% 88%;
  --color-cal-wfh-500:     206 90% 54%;
  --color-cal-wfh-600:     206 86% 45%;

  --color-cal-event-50:    270 74% 96%;
  --color-cal-event-100:   270 70% 88%;
  --color-cal-event-500:   270 76% 55%;
  --color-cal-event-600:   270 72% 46%;
}
```

#### 2.1.4 Neutral / Gray Scale

The neutral palette uses a slightly cool-toned gray (blue undertone at `220` hue) to avoid the warmth of pure gray, aligning with the professional tool aesthetic.

```css
@theme {
  /* ─── Neutrals (Cool Gray) ─── */
  --color-gray-50:  220 20% 98%;    /* page background (light) */
  --color-gray-100: 220 16% 96%;    /* card background, alt rows */
  --color-gray-150: 220 14% 93%;    /* subtle separator */
  --color-gray-200: 220 13% 89%;    /* borders, dividers */
  --color-gray-300: 220 12% 79%;    /* disabled text, placeholder */
  --color-gray-400: 220 10% 63%;    /* muted text, icons */
  --color-gray-500: 220 9% 46%;     /* secondary text */
  --color-gray-600: 220 10% 36%;    /* primary text (light mode) */
  --color-gray-700: 220 12% 26%;    /* headings */
  --color-gray-800: 220 14% 18%;    /* near-black text */
  --color-gray-900: 220 18% 11%;    /* page background (dark) */
  --color-gray-950: 220 22% 7%;     /* deepest dark surface */
}
```

#### 2.1.5 Surface & Background Tokens (Semantic Aliases)

These semantic tokens map to the raw palette. Components reference these — never raw gray values.

| Token | Light Mode | Dark Mode | Usage |
|-------|-----------|-----------|-------|
| `--bg-page` | `gray-50` | `gray-950` | Root page background |
| `--bg-surface` | `white` | `gray-900` | Cards, dialogs, popovers |
| `--bg-surface-raised` | `white` | `gray-800` | Elevated cards, dropdowns |
| `--bg-surface-sunken` | `gray-100` | `gray-950` | Input fields, code blocks |
| `--bg-surface-overlay` | `white` | `gray-900` | Modals, sheets |
| `--bg-sidebar` | `gray-50` | `gray-900` | Sidebar background |
| `--border-default` | `gray-200` | `gray-800` | Default borders |
| `--border-subtle` | `gray-150` | `gray-850` | Subtle separators |
| `--border-strong` | `gray-300` | `gray-700` | Emphasized borders |
| `--text-primary` | `gray-800` | `gray-100` | Primary body text |
| `--text-secondary` | `gray-500` | `gray-400` | Secondary/muted text |
| `--text-tertiary` | `gray-400` | `gray-500` | Placeholders, hints |
| `--text-inverse` | `white` | `gray-950` | Text on filled buttons |

---

### 2.2 Typography

#### 2.2.1 Font Family

```css
@theme {
  --font-sans: 'Inter', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont,
               'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  --font-mono: 'JetBrains Mono', 'Fira Code', ui-monospace, SFMono-Regular,
               'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace;
}
```

**Why Inter?** — Inter is purpose-built for screen readability. Its tall x-height, open apertures, and extensive OpenType features (tabular numbers, case-sensitive forms) make it ideal for data-heavy enterprise UIs. Google Fonts provides it at zero cost.

#### 2.2.2 Type Scale

All sizes use `rem` units. The scale follows a 1.25 (Major Third) ratio for harmonious progression.

| Token | Size (rem) | Size (px) | Weight | Line Height | Letter Spacing | Usage |
|-------|-----------|-----------|--------|-------------|----------------|-------|
| `--text-display` | 2.25rem | 36px | 700 | 1.2 | -0.025em | Hero headings (login page) |
| `--text-h1` | 1.875rem | 30px | 700 | 1.25 | -0.02em | Page titles |
| `--text-h2` | 1.5rem | 24px | 600 | 1.3 | -0.015em | Section headings |
| `--text-h3` | 1.25rem | 20px | 600 | 1.35 | -0.01em | Card titles, sub-sections |
| `--text-h4` | 1.125rem | 18px | 600 | 1.4 | -0.005em | Widget headings |
| `--text-h5` | 1rem | 16px | 600 | 1.45 | 0 | Small headings |
| `--text-h6` | 0.875rem | 14px | 600 | 1.45 | 0.01em | Overline headings |
| `--text-body-lg` | 1rem | 16px | 400 | 1.6 | 0 | Primary body text |
| `--text-body` | 0.875rem | 14px | 400 | 1.6 | 0 | Default body text (most UI text) |
| `--text-body-sm` | 0.8125rem | 13px | 400 | 1.55 | 0.005em | Dense tables, secondary info |
| `--text-caption` | 0.75rem | 12px | 400 | 1.5 | 0.01em | Timestamps, captions, labels |
| `--text-overline` | 0.6875rem | 11px | 600 | 1.4 | 0.08em | Overline text (uppercase labels) |

#### 2.2.3 Font Weight Map

| Token | Weight | Usage |
|-------|--------|-------|
| `--font-regular` | 400 | Body text, descriptions |
| `--font-medium` | 500 | Buttons, navigation items, input labels |
| `--font-semibold` | 600 | Headings, stat values, emphasis |
| `--font-bold` | 700 | Page titles, display text |

#### 2.2.4 Responsive Typography

| Breakpoint | `h1` | `h2` | `h3` | `body` |
|-----------|------|------|------|--------|
| Mobile (< 768px) | 1.5rem (24px) | 1.25rem (20px) | 1.125rem (18px) | 0.875rem (14px) |
| Tablet (768–1024px) | 1.75rem (28px) | 1.375rem (22px) | 1.25rem (20px) | 0.875rem (14px) |
| Desktop (> 1024px) | 1.875rem (30px) | 1.5rem (24px) | 1.25rem (20px) | 0.875rem (14px) |

---

### 2.3 Spacing System

The spacing system is built on a **4px base unit**. All spacing values are multiples of 4.

#### 2.3.1 Spacing Scale

| Token | Value | Pixels | Usage |
|-------|-------|--------|-------|
| `--space-0` | 0 | 0px | No spacing |
| `--space-0.5` | 0.125rem | 2px | Hairline gaps (icon-text micro gap) |
| `--space-1` | 0.25rem | 4px | Tightest gap (badge padding, pill) |
| `--space-1.5` | 0.375rem | 6px | Compact padding |
| `--space-2` | 0.5rem | 8px | Inline element spacing, icon gaps |
| `--space-3` | 0.75rem | 12px | Component internal padding |
| `--space-4` | 1rem | 16px | Default component padding |
| `--space-5` | 1.25rem | 20px | Card padding, form field gap |
| `--space-6` | 1.5rem | 24px | Section separator, card gap |
| `--space-8` | 2rem | 32px | Page section spacing |
| `--space-10` | 2.5rem | 40px | Large section spacing |
| `--space-12` | 3rem | 48px | Page vertical padding |
| `--space-16` | 4rem | 64px | Hero section spacing |
| `--space-20` | 5rem | 80px | Page top/bottom margins |

#### 2.3.2 Component Spacing Rules

| Context | Rule |
|---------|------|
| **Card internal padding** | `--space-5` (20px) on desktop, `--space-4` (16px) on mobile |
| **Card gap (grid)** | `--space-6` (24px) on desktop, `--space-4` (16px) on mobile |
| **Form field vertical gap** | `--space-5` (20px) |
| **Form field label-to-input** | `--space-1.5` (6px) |
| **Button internal padding** | `--space-2` (8px) vertical, `--space-4` (16px) horizontal |
| **Table cell padding** | `--space-3` (12px) vertical, `--space-4` (16px) horizontal |
| **Page content padding** | `--space-8` (32px) on desktop, `--space-4` (16px) on mobile |
| **Section heading to content** | `--space-4` (16px) |
| **Section to section** | `--space-8` (32px) |
| **Sidebar item padding** | `--space-2` (8px) vertical, `--space-3` (12px) horizontal |
| **Dialog padding** | `--space-6` (24px) |
| **Toast padding** | `--space-3` (12px) vertical, `--space-4` (16px) horizontal |

---

### 2.4 Shadows & Borders

#### 2.4.1 Shadow Tokens

Shadows are subtle and layered. In dark mode, shadows are nearly invisible — elevation is communicated through background lightness instead.

| Token | Light Mode Value | Dark Mode Value | Usage |
|-------|-----------------|----------------|-------|
| `--shadow-xs` | `0 1px 2px 0 rgb(0 0 0 / 0.05)` | `0 1px 2px 0 rgb(0 0 0 / 0.3)` | Input focus ring, small items |
| `--shadow-sm` | `0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.08)` | `0 1px 3px 0 rgb(0 0 0 / 0.4)` | Cards, dropdowns |
| `--shadow-md` | `0 4px 6px -1px rgb(0 0 0 / 0.08), 0 2px 4px -2px rgb(0 0 0 / 0.06)` | `0 4px 6px -1px rgb(0 0 0 / 0.5)` | Raised cards, popovers |
| `--shadow-lg` | `0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.06)` | `0 10px 15px -3px rgb(0 0 0 / 0.6)` | Dialogs, modals |
| `--shadow-xl` | `0 20px 25px -5px rgb(0 0 0 / 0.08), 0 8px 10px -6px rgb(0 0 0 / 0.06)` | `0 20px 25px -5px rgb(0 0 0 / 0.7)` | Command palettes, large overlays |

#### 2.4.2 Border Radius Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-none` | 0 | No rounding |
| `--radius-sm` | 0.25rem (4px) | Badges, small chips |
| `--radius-md` | 0.375rem (6px) | Buttons, inputs, small cards |
| `--radius-lg` | 0.5rem (8px) | Cards, dialogs |
| `--radius-xl` | 0.75rem (12px) | Large cards, modals |
| `--radius-2xl` | 1rem (16px) | Feature cards, hero elements |
| `--radius-full` | 9999px | Avatars, pills, circular buttons |

#### 2.4.3 Border Width Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `--border-width-default` | 1px | Standard borders — cards, inputs, dividers |
| `--border-width-thick` | 2px | Active tab indicators, focus rings |
| `--border-width-heavy` | 3px | Left-accent borders on status cards |

---

### 2.5 Icons

#### 2.5.1 Icon Library

**Lucide React** — Ships with shadcn/ui. Lucide provides a clean, consistent, 24×24 stroke-based icon set that matches the minimal aesthetic.

```bash
# Already included via shadcn/ui
npm install lucide-react
```

#### 2.5.2 Icon Sizing Convention

| Token | Size | Stroke Width | Usage |
|-------|------|-------------|-------|
| `--icon-xs` | 14px | 1.5px | Inline with `caption` text, badge icons |
| `--icon-sm` | 16px | 1.5px | Inline with `body-sm` text, table actions |
| `--icon-md` | 20px | 2px | Default — buttons, nav items, form icons |
| `--icon-lg` | 24px | 2px | Section headers, stat cards |
| `--icon-xl` | 32px | 2px | Empty states, feature highlights |
| `--icon-2xl` | 48px | 1.5px | Hero empty states, onboarding |

#### 2.5.3 Icon Color Rules

| Context | Color Token |
|---------|-------------|
| Navigation (inactive) | `--text-secondary` |
| Navigation (active) | `--color-primary-500` |
| Body text inline | `--text-tertiary` |
| Stat card accent | Respective semantic color (`success`, `warning`, etc.) |
| Interactive (button) | Inherits button text color |
| Destructive action | `--color-error-500` |

#### 2.5.4 Key Icon Assignments

| Feature | Icon (Lucide name) |
|---------|-------------------|
| Dashboard | `LayoutDashboard` |
| Calendar | `CalendarDays` |
| Employees | `Users` |
| Leave | `CalendarOff` |
| WFH | `Home` |
| Events | `PartyPopper` |
| Holidays | `Palmtree` |
| Announcements | `Megaphone` |
| Profile | `UserCircle` |
| Settings | `Settings` |
| Notifications | `Bell` |
| Search | `Search` |
| Add/Create | `Plus` |
| Edit | `Pencil` |
| Delete | `Trash2` |
| Approve | `Check` |
| Reject | `X` |
| Filter | `SlidersHorizontal` |
| Download | `Download` |
| Upload | `Upload` |
| Log Out | `LogOut` |
| Sun (light mode) | `Sun` |
| Moon (dark mode) | `Moon` |
| Chevron (expand) | `ChevronDown` |
| Menu (mobile) | `Menu` |
| Close | `X` |

---

## 3. Layout System

### 3.1 Overall Page Structure

```
┌─────────────────────────────────────────────────────────────────┐
│  ┌──────────┐  ┌────────────────────────────────────────────┐  │
│  │          │  │  Header (breadcrumb + search + actions)    │  │
│  │          │  ├────────────────────────────────────────────┤  │
│  │          │  │                                            │  │
│  │ Sidebar  │  │                                            │  │
│  │ (240px)  │  │           Main Content Area                │  │
│  │          │  │                                            │  │
│  │          │  │                                            │  │
│  │          │  │                                            │  │
│  │          │  │                                            │  │
│  └──────────┘  └────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

| Region | Width | Height | Position | Notes |
|--------|-------|--------|----------|-------|
| **Sidebar** | 240px expanded / 64px collapsed | 100vh | Fixed left | Scrollable if nav overflows |
| **Header** | Full remaining width | 56px | Fixed top (right of sidebar) | Contains breadcrumbs, search, user menu |
| **Content** | Full remaining width | calc(100vh - 56px) | Scrollable | Padding: 32px desktop, 16px mobile |

### 3.2 Sidebar Design

#### 3.2.1 Sidebar Structure

```
┌────────────────────────┐
│  ◈  Eon8 ERP           │  ← Logo + product name
│                        │
│  ── MAIN ──────────    │  ← Group label (overline text)
│  ◻ Dashboard           │
│  ◻ Calendar            │
│                        │
│  ── MANAGEMENT ────    │
│  ◻ Employees           │
│  ◻ Leave Management    │
│  ◻ WFH Requests        │
│                        │
│  ── CONTENT ───────    │
│  ◻ Events              │
│  ◻ Holidays            │
│  ◻ Announcements       │
│                        │
│  ── ACCOUNT ───────    │
│  ◻ Profile             │
│  ◻ Settings            │  ← Admin only
│                        │
│ ┌────────────────────┐ │
│ │ 🌙 Dark Mode Toggle│ │  ← Bottom of sidebar
│ │ ◻ Collapse Sidebar │ │
│ └────────────────────┘ │
└────────────────────────┘
```

#### 3.2.2 Sidebar States

| State | Behavior | Visual |
|-------|----------|--------|
| **Expanded (default)** | 240px wide, icon + label visible | Full text labels, group headers visible |
| **Collapsed** | 64px wide, icon-only | Tooltip on hover shows label, group headers hidden |
| **Mobile (hidden)** | 0px — off-screen | Triggered via hamburger menu in header |
| **Mobile (open)** | 280px overlay (Sheet from shadcn) | Slide from left with backdrop overlay |

#### 3.2.3 Sidebar Item States

| State | Background | Text Color | Icon Color | Border |
|-------|-----------|------------|------------|--------|
| **Default** | Transparent | `--text-secondary` | `--text-tertiary` | None |
| **Hover** | `--bg-surface-sunken` | `--text-primary` | `--text-secondary` | None |
| **Active** | `primary-50` (light) / `primary-950` (dark) | `--color-primary-500` | `--color-primary-500` | Left 3px solid `primary-500` |
| **Disabled** | Transparent | `--text-tertiary` | `--text-tertiary` | None |
| **Focus** | Transparent | `--text-primary` | `--text-primary` | 2px ring `primary-300` |

### 3.3 Header Design

```
┌────────────────────────────────────────────────────────────────┐
│  ☰ (mobile) │ Dashboard > Calendar     🔍     🔔 (3)   👤 AS ▾│
│             │ ← breadcrumbs            search  bell    avatar │
└────────────────────────────────────────────────────────────────┘
```

| Element | Position | Behavior |
|---------|----------|----------|
| **Hamburger** | Left (mobile only) | Toggles mobile sidebar |
| **Breadcrumbs** | Left | Auto-generated from route. Max 3 levels; middle levels truncated. |
| **Search** | Center-right | Icon button → expands to input. Searches employees, leaves, events. |
| **Notifications Bell** | Right | Badge with unread count. Opens dropdown. |
| **User Avatar** | Far right | Dropdown: Profile, Settings, Theme Toggle, Logout |

### 3.4 Responsive Breakpoints

```css
@theme {
  --breakpoint-sm:  640px;   /* Small phone landscape */
  --breakpoint-md:  768px;   /* Tablet portrait — sidebar hides */
  --breakpoint-lg:  1024px;  /* Tablet landscape / small laptop */
  --breakpoint-xl:  1280px;  /* Desktop */
  --breakpoint-2xl: 1440px;  /* Wide desktop — max-width content */
}
```

| Breakpoint | Sidebar | Content Grid | Cards per Row | Table |
|-----------|---------|-------------|--------------|-------|
| **< 768px (Mobile)** | Hidden (sheet) | 1 column | 1 | Horizontal scroll or card view |
| **768–1024px (Tablet)** | Collapsed (64px) | 2 columns | 2 | Full table, fewer columns |
| **1024–1440px (Desktop)** | Expanded (240px) | 3-4 columns | 3–4 | Full table |
| **> 1440px (Wide)** | Expanded (240px) | 4+ columns (max-w-7xl centered) | 4 | Full table with extra columns |

### 3.5 Content Area Grid

The content area uses CSS Grid with auto-fill/minmax for responsive card layouts:

```css
.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: var(--space-6);
}
```

For stat card rows (fixed 4-up on desktop):

```css
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);  /* Desktop */
  gap: var(--space-4);
}

@media (max-width: 1024px) {
  .stat-grid { grid-template-columns: repeat(2, 1fr); }
}

@media (max-width: 640px) {
  .stat-grid { grid-template-columns: 1fr; }
}
```

---

## 4. Page-by-Page Design Specifications

### 4.1 Login Page

**Purpose**: Authentication entry point. Sets the first impression of the product's quality.

#### Layout

```
┌────────────────────────────────────────────────────────┐
│                                                        │
│          ┌────────────────────────────────┐             │
│          │                                │             │
│          │       ◈  Eon8 ERP              │             │
│          │       "Team Management,        │             │
│          │        Simplified."            │             │
│          │                                │             │
│          │   ┌──────────────────────┐     │             │
│          │   │  Email               │     │             │
│          │   └──────────────────────┘     │             │
│          │   ┌──────────────────────┐     │             │
│          │   │  Password       👁   │     │             │
│          │   └──────────────────────┘     │             │
│          │                                │             │
│          │   ☐ Remember me  Forgot?       │             │
│          │                                │             │
│          │   ┌──────────────────────┐     │             │
│          │   │     Sign In →        │     │             │
│          │   └──────────────────────┘     │             │
│          │                                │             │
│          └────────────────────────────────┘             │
│                                                        │
│          © 2026 Celestialabs. All rights reserved.     │
└────────────────────────────────────────────────────────┘
```

#### Component Breakdown

| Component | Spec |
|-----------|------|
| **Background** | `--bg-page` with subtle radial gradient: `primary-500` at 5% opacity fading from center-top |
| **Card** | Max-width 420px, centered, `--bg-surface`, `--shadow-lg`, `--radius-xl`, padding `--space-8` |
| **Logo** | Product icon + "Eon8 ERP" in `--text-h3` weight 700 |
| **Tagline** | `--text-body` in `--text-secondary`, margin-bottom `--space-8` |
| **Email input** | shadcn `<Input>`, label "Email address", type="email", autoComplete="email" |
| **Password input** | shadcn `<Input>`, type="password" with visibility toggle icon button |
| **Remember me** | shadcn `<Checkbox>` + label, left-aligned |
| **Forgot password** | Text link, `--color-primary-500`, right-aligned on same row as remember me |
| **Submit button** | shadcn `<Button>` variant="default" (primary), full width, size="lg" |
| **Footer** | `--text-caption`, `--text-tertiary`, centered below card |

#### Interactive States

| State | Behavior |
|-------|----------|
| **Loading** | Button shows spinner + "Signing in…", inputs disabled |
| **Error (invalid credentials)** | Red border on both inputs, error message below password: "Invalid email or password" |
| **Error (network)** | Toast notification (destructive variant): "Unable to connect. Please try again." |
| **Validation** | Real-time: email format check, password min-length (shown as helper text) |

#### Mobile Adaptation

- Card becomes full-width with 16px horizontal padding
- Gradient background simplifies to solid `--bg-page`
- Logo scales down slightly

---

### 4.2 Admin Dashboard

**Purpose**: Command center for admins. Provides a bird's-eye view of the organization's status.

#### Layout

```
┌─────────────────────────────────────────────────────────────┐
│  Page Title: "Dashboard"                          Today ▾   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │Total     │ │Pending   │ │Today's   │ │Upcoming  │      │
│  │Employees │ │Leaves    │ │Attendance│ │Holidays  │      │
│  │   142    │ │    8     │ │  128/142 │ │    3     │      │
│  │ ↑ +5     │ │ ↑ +2    │ │ 90.1%   │ │ This mo. │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
│                                                             │
│  ┌──────────────────────────────────┐ ┌──────────────────┐ │
│  │  Recent Leave Requests          │ │ Upcoming Events  │ │
│  │  ┌──────────────────────────┐   │ │ ┌──────────────┐ │ │
│  │  │ Arun K. — CL — 3 days   │   │ │ │ Team Standup │ │ │
│  │  │ Jul 5–7 — ⏳ Pending     │   │ │ │ Jul 4, 10am  │ │ │
│  │  ├──────────────────────────┤   │ │ ├──────────────┤ │ │
│  │  │ Priya M. — SL — 1 day   │   │ │ │ Town Hall    │ │ │
│  │  │ Jul 4 — ✅ Approved      │   │ │ │ Jul 8, 3pm   │ │ │
│  │  └──────────────────────────┘   │ │ └──────────────┘ │ │
│  │            View All →           │ │    View All →    │ │
│  └──────────────────────────────────┘ └──────────────────┘ │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Recent Announcements                                │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │ 📢 Q3 Goals Published — Jul 1 — by Admin       │  │  │
│  │  ├────────────────────────────────────────────────┤  │  │
│  │  │ 📢 Office Closed Jul 15 — Jun 28 — by HR      │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

#### Stat Cards Row

| Card | Icon | Label | Value Format | Trend | Color |
|------|------|-------|-------------|-------|-------|
| Total Employees | `Users` | "Total Employees" | Integer (e.g., 142) | `+N this month` | `--color-primary-500` |
| Pending Leaves | `CalendarOff` | "Pending Leaves" | Integer (e.g., 8) | `+N today` | `--color-cal-leave-500` |
| Today's Attendance | `UserCheck` | "Today's Attendance" | Fraction + % (128/142 — 90.1%) | ↑/↓ vs yesterday | `--color-cal-working-500` |
| Upcoming Holidays | `Palmtree` | "Upcoming Holidays" | Integer (e.g., 3) | "This month" | `--color-cal-holiday-500` |
| Events This Week | `PartyPopper` | "Events This Week" | Integer (e.g., 2) | "Next 7 days" | `--color-cal-event-500` |

#### Section Breakdown

| Section | Layout | Max Items | Component |
|---------|--------|-----------|-----------|
| **Recent Leave Requests** | Table on desktop / Cards on mobile | 5 most recent | `LeaveRequestCard` / table rows |
| **Upcoming Events** | Vertical list | 5 nearest | `EventCard` (compact) |
| **Quick Actions** | Button row / grid | 4 items | "Add Employee", "Create Event", "Post Announcement", "Add Holiday" |
| **Recent Announcements** | Feed list | 3 most recent | `AnnouncementCard` (compact) |

#### Interactive States

| State | Behavior |
|-------|----------|
| **Loading** | Skeleton shimmer on all stat cards and lists simultaneously |
| **Empty (new org)** | Full-page empty state: illustration + "Welcome to Eon8 ERP" + setup wizard CTA |
| **Error** | Inline error banner above content: "Unable to load dashboard data. Retry." |

#### Mobile Adaptation

- Stat cards stack 1 per row (scrollable horizontal carousel alternative)
- Leave requests → card layout (no table)
- Events and announcements stack vertically
- Quick actions become a 2×2 grid

---

### 4.3 Employee Dashboard

**Purpose**: Personal hub for non-admin employees. Shows their own status, leaves, and company updates.

#### Layout

```
┌─────────────────────────────────────────────────────────────┐
│  "Good morning, Arun 👋"                         Thu, Jul 3 │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  🟢 Today: Working Day                                │ │
│  │  You're in office today. No scheduled events.         │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐      │
│  │ CL       │ │ SL       │ │ EL       │ │ WFH      │      │
│  │ Balance  │ │ Balance  │ │ Balance  │ │ Taken    │      │
│  │  8/12    │ │  5/6     │ │  2/15    │ │  4 days  │      │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘      │
│                                                             │
│  ┌────────────────────────┐  ┌───────────────────────────┐ │
│  │  My Upcoming Leaves    │  │  Upcoming Events          │ │
│  │  • Jul 5–7 (CL) ⏳     │  │  • Town Hall — Jul 8     │ │
│  │  • Jul 15 (EL) ✅      │  │  • Team Outing — Jul 20  │ │
│  │        Apply Leave →   │  │                           │ │
│  └────────────────────────┘  └───────────────────────────┘ │
│                                                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  📢 Recent Announcements                              │ │
│  │  • Q3 Goals Published — Jul 1                         │ │
│  │  • Office Closed Jul 15 — Jun 28                      │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

#### Today's Status Card

| Status | Color | Icon | Background | Border |
|--------|-------|------|------------|--------|
| Working Day | `cal-working-500` | `Briefcase` | `cal-working-50` | Left 3px `cal-working-500` |
| Holiday | `cal-holiday-500` | `Palmtree` | `cal-holiday-50` | Left 3px `cal-holiday-500` |
| On Leave | `cal-leave-500` | `CalendarOff` | `cal-leave-50` | Left 3px `cal-leave-500` |
| WFH | `cal-wfh-500` | `Home` | `cal-wfh-50` | Left 3px `cal-wfh-500` |

#### Leave Balance Cards

Each card shows: Leave type label, used/total as progress bar, remaining count.

| Element | Design |
|---------|--------|
| Card width | Equal-width in 4-column grid |
| Progress bar | Thin (4px) rounded bar, filled portion uses leave type color |
| Label | `--text-caption`, `--text-secondary` |
| Value | `--text-h3`, `--text-primary`, weight 700 |
| Total | `--text-caption`, `--text-tertiary`, e.g., "of 12" |

---

### 4.4 Calendar Page

**Purpose**: Unified calendar showing working days, holidays, leaves, WFH, and events with color coding.

#### Layout

```
┌─────────────────────────────────────────────────────────────┐
│  Calendar                                                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  ← Jul 2026 →    │ Month │ Week │ Day │ Agenda │    │   │
│  ├──────────────────────────────────────────────────────┤   │
│  │  Mon   Tue   Wed   Thu   Fri   Sat   Sun             │   │
│  │  ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐ ┌───┐         │   │
│  │  │ 1 │ │ 2 │ │ 3 │ │ 4 │ │ 5 │ │ 6 │ │ 7 │         │   │
│  │  │🟢 │ │🟢 │ │🟢 │ │🟣 │ │🟡 │ │   │ │🔴 │         │   │
│  │  └───┘ └───┘ └───┘ └───┘ └───┘ └───┘ └───┘         │   │
│  │  ...                                                  │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                             │
│  Legend: 🟢 Working  🔴 Holiday  🟡 Leave  🔵 WFH  🟣 Event │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  + Apply Leave   + Request WFH   + Add Event (admin) │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

#### React Big Calendar Configuration

| Setting | Value | Notes |
|---------|-------|-------|
| **Views** | `month`, `week`, `day`, `agenda` | Default: `month` |
| **Start of week** | Monday | Configurable in admin settings |
| **Event styling** | Custom `eventPropGetter` | Returns background and border color based on event type |
| **Day cell styling** | Custom `dayPropGetter` | Applies background tint for holiday/weekend days |
| **Toolbar** | Custom toolbar component | Matches shadcn/ui style — uses `<Button>` and `<ToggleGroup>` |
| **Popup** | Custom overlay on "show more" | Uses shadcn `<Popover>` |
| **Height** | `calc(100vh - 200px)` | Fills available space with header and action bar |

#### Color Legend Component

A horizontal bar below the calendar toolbar:

```
┌─────────────────────────────────────────────────────────────┐
│  ● Working Day   ● Holiday   ● Leave   ● WFH   ● Event    │
└─────────────────────────────────────────────────────────────┘
```

Each legend item: 8px colored circle + label in `--text-body-sm`.

#### Day Click Interaction

1. User clicks a day cell
2. A shadcn `<Popover>` or `<Dialog>` opens anchored to the cell
3. Shows:
   - Date (e.g., "Thursday, July 3, 2026")
   - Day type badge (Working Day / Holiday / etc.)
   - List of events/leaves/WFH on that day
   - Quick action buttons: "Apply Leave", "Request WFH"
4. If admin: additional "Add Event" and "Add Holiday" buttons

#### Mobile Adaptation

- Calendar switches to **agenda view** by default on mobile (< 768px)
- View toggle becomes a `<Select>` dropdown instead of toggle group
- Legend wraps to 2 rows
- Action buttons stack vertically

---

### 4.5 Employees Page (Admin)

**Purpose**: Admin-only page to view, search, filter, and manage all employees.

#### Layout

```
┌─────────────────────────────────────────────────────────────┐
│  Employees                              + Add Employee      │
│                                                             │
│  ┌────────────────────┐ ┌────────┐ ┌────────┐ ┌──┐ ┌──┐   │
│  │ 🔍 Search...       │ │Dept ▾  │ │Status ▾│ │≡ │ │⊞ │   │
│  └────────────────────┘ └────────┘ └────────┘ └──┘ └──┘   │
│                                                 Table Grid  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ ☐ │ Avatar │ Name       │ Email         │ Dept   │ … │   │
│  ├───┼────────┼────────────┼───────────────┼────────┼───┤   │
│  │ ☐ │  AS    │ Arun S.    │ arun@co.in    │ Engg   │ ⋯ │   │
│  │ ☐ │  PM    │ Priya M.   │ priya@co.in   │ Design │ ⋯ │   │
│  │ ☐ │  RK    │ Rahul K.   │ rahul@co.in   │ HR     │ ⋯ │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                             │
│  Showing 1–20 of 142         ← 1 2 3 ... 8 →               │
└─────────────────────────────────────────────────────────────┘
```

#### Table Columns

| Column | Width | Content | Sortable |
|--------|-------|---------|----------|
| **Checkbox** | 40px | Select row | No |
| **Avatar** | 48px | 32px circle avatar (initials fallback) | No |
| **Name** | 180px flex | Full name, clickable → detail page | Yes |
| **Email** | 200px flex | Email address | Yes |
| **Department** | 120px | Department badge | Yes |
| **Designation** | 140px | Job title text | Yes |
| **Status** | 100px | Badge: Active (green) / Inactive (gray) / On Leave (amber) | Yes |
| **Join Date** | 110px | Formatted date (e.g., "Jul 1, 2024") | Yes |
| **Actions** | 48px | `⋯` menu → Edit, View, Deactivate | No |

#### Grid View (Alternative)

When user toggles to grid view, each employee is rendered as a card:

```
┌──────────────────────────┐
│        ┌────┐            │
│        │ AS │  (avatar)  │
│        └────┘            │
│     Arun Shankar         │
│     Senior Engineer      │
│     Engineering          │
│                          │
│  ● Active     📧 ✉      │
└──────────────────────────┘
```

Card size: min 260px, uses auto-fill grid.

#### Filter Controls

| Filter | Type | Options |
|--------|------|---------|
| **Search** | Text input with debounce (300ms) | Searches name and email |
| **Department** | `<Select>` multi | All departments from data |
| **Status** | `<Select>` | All, Active, Inactive, On Leave |
| **Role** | `<Select>` | All, Admin, Manager, Employee |

#### Add Employee Dialog

Uses shadcn `<Dialog>` (or full page on mobile):

| Field | Type | Validation |
|-------|------|-----------|
| First Name | Text | Required, min 2 chars |
| Last Name | Text | Required, min 1 char |
| Email | Email | Required, valid email, unique |
| Phone | Tel | Optional, format validation |
| Department | Select | Required |
| Designation | Text | Required |
| Role | Select | Employee / Manager / Admin |
| Join Date | Date Picker | Required, defaults to today |
| Avatar | File Upload | Optional, max 2MB, JPG/PNG |

#### Interactive States

| State | Behavior |
|-------|----------|
| **Loading** | Table skeleton: 5 rows of shimmer blocks matching column widths |
| **Empty** | Illustration + "No employees yet" + "Add your first employee" CTA |
| **Empty search** | "No employees match your filters" + "Clear filters" link |
| **Error** | Inline error banner above table |

#### Mobile Adaptation

- Forces card/grid view (table is hidden)
- Search is full-width
- Filters collapse into a "Filters" sheet button
- Add Employee opens as full-screen sheet

---

### 4.6 Leave Management

**Purpose**: Employees apply for leave; admins approve/reject. Central leave tracking.

#### Layout — Tab Structure

```
┌─────────────────────────────────────────────────────────────┐
│  Leave Management                        + Apply Leave      │
│                                                             │
│  ┌────────────────┬──────────────────┐                      │
│  │  My Leaves     │  Leave Requests  │  ← Tabs (admin)     │
│  └────────────────┴──────────────────┘                      │
│                                                             │
│  ── PENDING (2) ──────────────────────────────────────      │
│  ┌────────────────────────────────────────────────────┐     │
│  │  CL — Jul 5–7 (3 days)                    ⏳       │     │
│  │  Reason: Family function                           │     │
│  │  Applied: Jul 1, 2026                              │     │
│  │                              [Cancel Request]      │     │
│  └────────────────────────────────────────────────────┘     │
│                                                             │
│  ── APPROVED (5) ─────────────────────────────────────      │
│  ┌────────────────────────────────────────────────────┐     │
│  │  EL — Jul 15 (1 day)                      ✅       │     │
│  │  Reason: Personal work                             │     │
│  │  Approved by: Admin — Jul 2                        │     │
│  └────────────────────────────────────────────────────┘     │
│                                                             │
│  ── REJECTED (1) ─────────────────────────────────────      │
│  ┌────────────────────────────────────────────────────┐     │
│  │  SL — Jun 20 (1 day)                      ❌       │     │
│  │  Reason: Feeling unwell                            │     │
│  │  Rejected: "Insufficient notice" — Jun 19          │     │
│  └────────────────────────────────────────────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

#### Leave Request Card

| Element | Spec |
|---------|------|
| **Container** | `--bg-surface`, `--border-default`, `--radius-lg`, padding `--space-5` |
| **Left accent** | 3px border-left in leave type color |
| **Leave type badge** | Pill: "CL" / "SL" / "EL" / "LOP" — colored per type |
| **Date range** | `--text-body`, `--text-primary`, bold dates |
| **Duration** | `--text-body-sm`, `--text-secondary`, "(3 days)" |
| **Reason** | `--text-body`, `--text-secondary`, max 2 lines with truncation |
| **Status badge** | Top-right: Pending (amber), Approved (green), Rejected (red) |
| **Applied date** | `--text-caption`, `--text-tertiary` |
| **Actions (employee)** | "Cancel Request" (only for pending) — destructive ghost button |
| **Actions (admin)** | "Approve" (success) + "Reject" (destructive) buttons |

#### Apply Leave Dialog

```
┌────────────────────────────────────────┐
│  Apply for Leave                    ✕  │
├────────────────────────────────────────┤
│                                        │
│  Leave Type                            │
│  ┌────────────────────────────────┐    │
│  │  Casual Leave (CL)          ▾ │    │
│  └────────────────────────────────┘    │
│                                        │
│  Date Range                            │
│  ┌──────────────┐  ┌──────────────┐   │
│  │  Start Date  │  │  End Date    │   │
│  └──────────────┘  └──────────────┘   │
│                                        │
│  Duration: 3 working days              │
│                                        │
│  Reason                                │
│  ┌────────────────────────────────┐    │
│  │                                │    │
│  │  (textarea)                    │    │
│  │                                │    │
│  └────────────────────────────────┘    │
│                                        │
│  Your CL balance: 8/12 remaining      │
│                                        │
│  ┌──────────┐  ┌──────────────────┐   │
│  │  Cancel   │  │  Submit Request  │   │
│  └──────────┘  └──────────────────┘   │
└────────────────────────────────────────┘
```

| Field | Component | Validation |
|-------|-----------|-----------|
| Leave Type | `<Select>` | Required. Options: CL, SL, EL, LOP |
| Start Date | shadcn `<DatePicker>` | Required. Must be today or future. Cannot be a holiday/weekend. |
| End Date | shadcn `<DatePicker>` | Required. Must be ≥ start date. |
| Duration | Computed display | Auto-calculated excluding holidays/weekends |
| Reason | `<Textarea>` | Required, min 10 chars, max 500 chars |
| Balance info | Read-only text | Shows remaining balance for selected type |

#### Admin: Leave Requests Tab

Shows all employees' leave requests with additional columns:

| Column | Content |
|--------|---------|
| Employee | Avatar + name (linked to profile) |
| Leave Type | Badge |
| Dates | Range + duration |
| Reason | Truncated with expand |
| Status | Badge |
| Actions | Approve / Reject with optional remarks dialog |

#### Admin: Approve/Reject Dialog

```
┌────────────────────────────────────┐
│  Reject Leave Request?         ✕   │
├────────────────────────────────────┤
│  Employee: Arun Shankar            │
│  Dates: Jul 5–7 (CL, 3 days)      │
│                                    │
│  Remarks (optional)                │
│  ┌──────────────────────────────┐  │
│  │  Insufficient notice period  │  │
│  └──────────────────────────────┘  │
│                                    │
│  ┌────────┐  ┌─────────────────┐  │
│  │ Cancel  │  │ Confirm Reject  │  │
│  └────────┘  └─────────────────┘  │
└────────────────────────────────────┘
```

#### Leave Balance Summary Sidebar

On desktop (> 1024px), a right sidebar (280px) shows the employee's leave balance summary. On tablet/mobile, this becomes a collapsible section above the list.

```
┌───────────────────────┐
│  Leave Balances       │
│                       │
│  Casual Leave         │
│  ████████░░░░  8/12   │
│                       │
│  Sick Leave           │
│  █████████░░░  5/6    │
│                       │
│  Earned Leave         │
│  ██░░░░░░░░░░  2/15   │
│                       │
│  LOP Taken: 0 days    │
└───────────────────────┘
```

---

### 4.7 WFH Management

**Purpose**: Employees request work-from-home days; admins approve/reject.

#### Layout

Mirrors Leave Management with simplified fields:

| Difference from Leave | Detail |
|----------------------|--------|
| **No leave type** | WFH is a single type |
| **Single date or range** | Date picker with optional end date |
| **No balance tracking** | WFH has no balance; only count shown |
| **Reason field** | Same as leave |
| **Calendar display** | WFH days show blue on calendar |

#### WFH Request Card

Same structure as `LeaveRequestCard` but with:
- Blue accent border (instead of amber)
- "WFH" badge in `--color-cal-wfh-500`
- No leave type selector

---

### 4.8 Events Page

**Purpose**: View and manage company events — team meetings, social events, milestones.

#### Layout

```
┌─────────────────────────────────────────────────────────────┐
│  Events                                 + Create Event      │
│                                                             │
│  ┌────────────────┬──────────────────┐                      │
│  │  Upcoming      │  Past            │                      │
│  └────────────────┴──────────────────┘                      │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  🟣 Town Hall Meeting                                │   │
│  │  📅 Jul 8, 2026 — 3:00 PM to 4:30 PM                │   │
│  │  📍 Main Conference Room                              │   │
│  │  Quarterly business review and team updates.          │   │
│  │                                     [Edit] [Delete]   │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  🟣 Team Outing                                      │   │
│  │  📅 Jul 20, 2026 — All Day                           │   │
│  │  📍 Wonderla, Bangalore                               │   │
│  │  Annual team outing — bus departs at 8 AM.            │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

#### Event Card

| Element | Spec |
|---------|------|
| **Container** | `--bg-surface`, `--border-default`, `--radius-lg`, padding `--space-5` |
| **Left accent** | 3px border-left `--color-cal-event-500` |
| **Title** | `--text-h4`, `--text-primary` |
| **Date & time** | `--text-body`, `--text-secondary`, icon `CalendarDays` inline |
| **Location** | `--text-body-sm`, `--text-tertiary`, icon `MapPin` inline |
| **Description** | `--text-body`, `--text-secondary`, max 3 lines |
| **Event type badge** | Top-right: "Meeting" / "Social" / "Milestone" / "Other" — colored pills |
| **Actions** | Edit + Delete (admin only), ghost buttons |

#### Event Type Badges

| Type | Background | Text Color |
|------|-----------|------------|
| Meeting | `primary-50` | `primary-600` |
| Social | `cal-event-50` | `cal-event-600` |
| Milestone | `success-50` | `success-600` |
| Holiday Related | `cal-holiday-50` | `cal-holiday-600` |
| Other | `gray-100` | `gray-600` |

#### Create Event Dialog

| Field | Type | Validation |
|-------|------|-----------|
| Title | Text | Required, max 100 chars |
| Description | Textarea | Optional, max 1000 chars |
| Event Type | Select | Required: Meeting, Social, Milestone, Other |
| Start Date | DatePicker | Required |
| Start Time | TimePicker | Optional (if all-day unchecked) |
| End Date | DatePicker | Optional, defaults to start date |
| End Time | TimePicker | Optional |
| All Day | Checkbox | If checked, time fields hidden |
| Location | Text | Optional |

---

### 4.9 Holidays Page

**Purpose**: View and manage the company holiday calendar for the year.

#### Layout

```
┌─────────────────────────────────────────────────────────────┐
│  Holidays — 2026                  ◂ 2025 │ 2026 │ 2027 ▸   │
│                                          + Add Holiday      │
│                                                             │
│  ── JANUARY ──────────────────────────────────────────      │
│  (No holidays)                                              │
│                                                             │
│  ── JANUARY 26 ───────────────────────────────────────      │
│  ┌────────────────────────────────────────────────────┐     │
│  │  🔴 Republic Day                                   │     │
│  │  Monday, January 26, 2026 — National Holiday       │     │
│  │                                     [Edit] [Delete]│     │
│  └────────────────────────────────────────────────────┘     │
│                                                             │
│  ── AUGUST 15 ────────────────────────────────────────      │
│  ┌────────────────────────────────────────────────────┐     │
│  │  🔴 Independence Day                               │     │
│  │  Friday, August 15, 2026 — National Holiday        │     │
│  └────────────────────────────────────────────────────┘     │
│                                                             │
│  Total: 12 holidays in 2026                                 │
└─────────────────────────────────────────────────────────────┘
```

#### Holiday Card

| Element | Spec |
|---------|------|
| **Container** | `--bg-surface`, left 3px border `cal-holiday-500`, `--radius-lg`, padding `--space-4` |
| **Name** | `--text-h4`, `--text-primary` |
| **Date** | `--text-body`, `--text-secondary`, formatted as "Friday, August 15, 2026" |
| **Type** | Badge: "National Holiday" / "Company Holiday" / "Optional Holiday" |
| **Actions** | Edit + Delete (admin only) |

#### Mobile Adaptation

- Year selector becomes a `<Select>` dropdown
- Holiday cards full-width, stacked
- Grouped by month with sticky month headers

---

### 4.10 Announcements Page

**Purpose**: Company-wide announcements feed. Timeline/feed layout.

#### Layout

```
┌─────────────────────────────────────────────────────────────┐
│  Announcements                      + New Announcement      │
│                                                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  📢  Q3 Goals Published                               │ │
│  │                                                        │ │
│  │  We're excited to share the Q3 goals for all teams.   │ │
│  │  Please review your department's objectives and align │ │
│  │  your individual goals accordingly.                   │ │
│  │                                                        │ │
│  │  Posted by Admin · Jul 1, 2026                        │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  📢  Office Closure — July 15                         │ │
│  │                                                        │ │
│  │  The office will remain closed on July 15 (Tuesday)   │ │
│  │  on account of the company foundation day.            │ │
│  │                                                        │ │
│  │  Posted by HR · Jun 28, 2026                          │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

#### Announcement Card

| Element | Spec |
|---------|------|
| **Container** | `--bg-surface`, `--border-default`, `--radius-lg`, padding `--space-6` |
| **Icon** | `Megaphone` in `--color-primary-500`, size `--icon-lg` |
| **Title** | `--text-h3`, `--text-primary` |
| **Body** | `--text-body`, `--text-secondary`, rendered markdown (bold, italic, links) |
| **Meta** | `--text-caption`, `--text-tertiary`: "Posted by {author} · {date}" |
| **Actions** | Admin only: Edit (pencil), Delete (trash) — icon buttons, top-right |
| **Max width** | 720px, centered in content area (like a blog/feed) |

#### Create Announcement Dialog

| Field | Type | Validation |
|-------|------|-----------|
| Title | Text | Required, max 200 chars |
| Message | Rich Textarea | Required, min 20 chars, supports basic markdown |
| Priority | Select | Normal / Important / Urgent |
| Pinned | Checkbox | If pinned, shows at top of feed always |

---

### 4.11 Profile Page

**Purpose**: Employee views and edits their personal information.

#### Layout

```
┌─────────────────────────────────────────────────────────────┐
│  My Profile                                     [Edit]      │
│                                                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  ┌────────┐                                           │ │
│  │  │        │  Arun Shankar                             │ │
│  │  │  (img) │  Senior Software Engineer                 │ │
│  │  │        │  Engineering Department                   │ │
│  │  └────────┘  arun@company.in · +91 98765 43210        │ │
│  │              Joined: Jul 1, 2024                      │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                             │
│  ── Personal Information ─────────────────────────────      │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  First Name    │ Arun         │ Last Name │ Shankar    │ │
│  │  Email         │ arun@co.in   │ Phone     │ +91 987... │ │
│  │  Date of Birth │ Mar 15, 1995 │ Gender    │ Male       │ │
│  │  Address       │ 123 4th Main, Bangalore               │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                             │
│  ── Emergency Contact ────────────────────────────────      │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Name     │ Meena S.    │ Relation │ Spouse             │ │
│  │  Phone    │ +91 98765...│                                │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                             │
│  ── Security ─────────────────────────────────────────      │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  [Change Password]                                     │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

#### Avatar Section

| Element | Spec |
|---------|------|
| **Avatar size** | 96px circle |
| **Fallback** | Initials (2 chars) on `--color-primary-100` background, `--color-primary-600` text |
| **Upload** | Click avatar → file picker. Preview before save. Max 2MB, JPG/PNG. |
| **Remove** | "Remove photo" link below avatar (visible only when photo exists) |

#### Form Sections

All forms use a 2-column grid on desktop, single column on mobile. Fields are displayed as read-only text by default. Clicking "Edit" toggles to editable `<Input>` fields with Save/Cancel buttons.

#### Change Password Section

| Field | Type | Validation |
|-------|------|-----------|
| Current Password | Password | Required |
| New Password | Password | Required, min 8 chars, 1 uppercase, 1 number |
| Confirm Password | Password | Must match new password |

---

### 4.12 Settings Page (Admin)

**Purpose**: Admin configures organization-wide policies and preferences.

#### Layout — Tab/Section Structure

```
┌─────────────────────────────────────────────────────────────┐
│  Settings                                                    │
│                                                             │
│  ┌──────────────────┬───────────────┬──────────────────┐    │
│  │  Work Schedule   │  Leave Policy │  Date Overrides  │    │
│  └──────────────────┴───────────────┴──────────────────┘    │
│                                                             │
│  ── Work Schedule ────────────────────────────────────      │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Working Days:                                         │ │
│  │  ☑ Mon  ☑ Tue  ☑ Wed  ☑ Thu  ☑ Fri  ☐ Sat  ☐ Sun    │ │
│  │                                                        │ │
│  │  Working Hours: 09:00 AM — 06:00 PM                    │ │
│  │  Week Starts On: Monday  ▾                             │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                             │
│  ── Leave Policy ─────────────────────────────────────      │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Type           │ Annual Balance │ Carry Forward │ Max │ │
│  │  ───────────────┼────────────────┼───────────────┼─────│ │
│  │  Casual Leave   │      12        │      3        │  3  │ │
│  │  Sick Leave     │       6        │      0        │  2  │ │
│  │  Earned Leave   │      15        │      5        │ 10  │ │
│  │                              [Edit Policy]             │ │
│  └────────────────────────────────────────────────────────┘ │
│                                                             │
│  ── Date Overrides ───────────────────────────────────      │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  Override specific dates that differ from the standard │ │
│  │  schedule (e.g., Saturday working, Wednesday off).     │ │
│  │                                                        │ │
│  │  Date       │ Override To    │ Reason       │ Actions  │ │
│  │  Jul 12     │ Working Day    │ Makeup day   │ ✏ 🗑     │ │
│  │  Jul 16     │ Holiday        │ Foundation   │ ✏ 🗑     │ │
│  │                                                        │ │
│  │                           [+ Add Override]             │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

#### Work Schedule Settings

| Field | Component | Details |
|-------|-----------|---------|
| Working Days | 7× shadcn `<Checkbox>` | Mon–Sun toggles. At least 1 required. |
| Working Hours Start | `<TimePicker>` | Default: 09:00 |
| Working Hours End | `<TimePicker>` | Default: 18:00 |
| Week Starts On | `<Select>` | Monday / Sunday |

#### Leave Policy Table

| Column | Description |
|--------|-------------|
| Leave Type | Name (CL, SL, EL, LOP) |
| Annual Balance | Max days per year |
| Carry Forward | Max days carried to next year |
| Max Consecutive | Max consecutive days allowed |

Editing opens a dialog with `<Input type="number">` fields.

#### Date Overrides

| Field | Component |
|-------|-----------|
| Date | `<DatePicker>` |
| Override To | `<Select>`: Working Day / Holiday / Half Day |
| Reason | Text input |

---

## 5. Component Library

### 5.1 Complete Component Inventory

| Component | Variants | States | Source |
|-----------|----------|--------|--------|
| `StatCard` | Default, Compact, Wide | Default, Loading (skeleton), Error | Custom |
| `LeaveRequestCard` | Employee view, Admin view | Pending, Approved, Rejected, Loading | Custom |
| `LeaveBalanceCard` | Default, Compact | Default, Depleted (red bar), Loading | Custom |
| `EmployeeRow` | Table row variant | Default, Selected, Hover | Custom (uses shadcn Table) |
| `EmployeeCard` | Grid card variant | Default, Hover, Selected | Custom |
| `AnnouncementCard` | Full, Compact | Default, Pinned, Loading | Custom |
| `EventCard` | Full, Compact, Calendar popup | Default, Past (dimmed), Loading | Custom |
| `HolidayCard` | Default | Default, Past (dimmed) | Custom |
| `NotificationItem` | Default | Unread, Read, Action-required | Custom |
| `CalendarDayCell` | Month view cell | Working, Holiday, Leave, WFH, Event, Today | Custom (RBC override) |
| `CalendarLegend` | Horizontal, Vertical | Default | Custom |
| `StatusBadge` | Pending, Approved, Rejected, Active, Inactive | Default | Custom (uses shadcn Badge) |
| `EmptyState` | Illustration + CTA | Default | Custom |
| `LoadingState` | Skeleton, Spinner, Overlay | Default | Custom |
| `TodayStatusCard` | Working, Holiday, Leave, WFH | Default | Custom |
| `UserAvatarMenu` | Header dropdown | Open, Closed | Custom (uses shadcn DropdownMenu) |
| `SidebarNavItem` | Default, With badge (count) | Default, Active, Hover, Collapsed | Custom |
| `PageHeader` | With actions, Without actions | Default | Custom |
| `SearchInput` | Expandable, Full-width | Default, Focused, Loading | Custom (uses shadcn Input) |
| `FilterBar` | Horizontal filters | Default, Active filters shown | Custom |
| `DataTable` | Sortable, Selectable | Default, Loading, Empty, Error | Custom (uses shadcn Table) |
| `DateRangePicker` | Single date, Range | Default, Focused, Error | Custom (uses shadcn Calendar) |
| `ConfirmDialog` | Default, Destructive | Open, Closed | Custom (uses shadcn AlertDialog) |
| `FormSection` | Editable, Read-only | View, Edit | Custom |

### 5.2 StatCard Specification

```tsx
interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  trend?: {
    direction: 'up' | 'down' | 'neutral';
    value: string; // e.g., "+5 this month"
  };
  color: 'primary' | 'success' | 'warning' | 'error' | 'info'
    | 'cal-working' | 'cal-holiday' | 'cal-leave' | 'cal-wfh' | 'cal-event';
  loading?: boolean;
}
```

**Visual Structure**:
```
┌──────────────────────────┐
│  ┌──┐                    │
│  │🏷│  Total Employees   │   ← icon (colored bg circle) + label
│  └──┘                    │
│                          │
│  142                     │   ← value (--text-h2, --font-bold)
│  ↑ +5 this month         │   ← trend (green for up, red for down)
└──────────────────────────┘
```

| Element | Spec |
|---------|------|
| Container | `--bg-surface`, `--border-default`, `--radius-lg`, padding `--space-5` |
| Icon container | 40px circle, colored `{color}-50` bg, `{color}-500` icon |
| Label | `--text-body-sm`, `--text-secondary`, `--font-medium` |
| Value | `--text-h2`, `--text-primary`, `--font-bold` |
| Trend up | `--color-success-500` text, `TrendingUp` icon |
| Trend down | `--color-error-500` text, `TrendingDown` icon |
| Loading state | Skeleton shimmer on icon, label, value, trend |

### 5.3 StatusBadge Specification

```tsx
interface StatusBadgeProps {
  status: 'pending' | 'approved' | 'rejected' | 'active' | 'inactive' | 'on-leave' | 'wfh';
}
```

| Status | Background | Text | Icon | Border |
|--------|-----------|------|------|--------|
| `pending` | `warning-50` | `warning-700` | `Clock` (xs) | `warning-200` |
| `approved` | `success-50` | `success-700` | `Check` (xs) | `success-200` |
| `rejected` | `error-50` | `error-700` | `X` (xs) | `error-200` |
| `active` | `success-50` | `success-700` | `●` dot | `success-200` |
| `inactive` | `gray-100` | `gray-600` | `●` dot | `gray-200` |
| `on-leave` | `cal-leave-50` | `cal-leave-700` | `CalendarOff` (xs) | `cal-leave-200` |
| `wfh` | `cal-wfh-50` | `cal-wfh-700` | `Home` (xs) | `cal-wfh-200` |

Badge styling: `--radius-full`, `--text-caption`, `--font-medium`, padding `--space-1` horizontal, `--space-0.5` vertical.

### 5.4 EmptyState Specification

```tsx
interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}
```

**Visual Structure**:
```
┌──────────────────────────────────────┐
│                                      │
│          ┌──────────────┐            │
│          │    (icon)     │            │
│          │   48px gray   │            │
│          └──────────────┘            │
│                                      │
│        No employees yet              │  ← --text-h4
│   Add your first team member to      │  ← --text-body, --text-secondary
│   get started with Eon8 ERP.         │
│                                      │
│        [+ Add Employee]              │  ← Primary button
│                                      │
└──────────────────────────────────────┘
```

---

## 6. Interaction Patterns

### 6.1 Toast Notifications

Using shadcn's `<Toaster>` (Sonner):

| Action | Toast Type | Message Pattern | Duration |
|--------|-----------|-----------------|----------|
| Leave submitted | Success | "Leave request submitted successfully" | 4s |
| Leave approved | Success | "Leave approved for {name}" | 4s |
| Leave rejected | Info | "Leave request rejected" | 4s |
| Employee added | Success | "Employee {name} added successfully" | 4s |
| Employee deleted | Destructive | "Employee removed" with Undo action | 6s |
| Announcement posted | Success | "Announcement published" | 4s |
| Network error | Destructive | "Something went wrong. Please try again." | 6s |
| Validation error | Warning | Specific field error message | 5s |
| Settings saved | Success | "Settings saved" | 3s |

Toast positioning: **Bottom-right** on desktop, **top-center** on mobile.

### 6.2 Confirmation Dialogs

Used before all destructive actions:

| Action | Dialog Title | Description | Confirm Button |
|--------|-------------|-------------|---------------|
| Delete employee | "Remove Employee?" | "This will permanently remove {name} from the system. This action cannot be undone." | "Remove" (destructive) |
| Reject leave | "Reject Leave?" | "Reject {name}'s leave request for {dates}?" | "Reject" (destructive) |
| Cancel leave | "Cancel Leave Request?" | "Your leave request for {dates} will be cancelled." | "Yes, Cancel" (destructive) |
| Delete event | "Delete Event?" | "This will permanently delete '{title}'." | "Delete" (destructive) |
| Delete holiday | "Remove Holiday?" | "Remove '{name}' from the holiday calendar?" | "Remove" (destructive) |
| Delete announcement | "Delete Announcement?" | "This announcement will be removed for all employees." | "Delete" (destructive) |

### 6.3 Optimistic UI Updates

| Action | Optimistic Behavior | Rollback on Failure |
|--------|-------------------|-------------------|
| Approve leave | Badge immediately changes to "Approved", row moves to approved section | Revert badge, show error toast |
| Reject leave | Badge changes to "Rejected" | Revert badge, show error toast |
| Delete table row | Row fades out immediately | Row fades back in, show error toast |
| Toggle setting | Switch reflects new state immediately | Switch reverts, show error toast |

### 6.4 Loading Patterns

| Context | Pattern | Implementation |
|---------|---------|---------------|
| **Page initial load** | Full skeleton screen matching layout | shadcn `<Skeleton>` components |
| **Table data loading** | 5 skeleton rows matching column structure | `<Skeleton>` in table cells |
| **Card loading** | Skeleton matching card layout | `<Skeleton>` blocks |
| **Button action** | Button shows spinner, text changes, disabled | `<Button disabled>` + `<Loader2>` icon |
| **Inline save** | Small spinner next to save button | `<Loader2 className="animate-spin">` |
| **Search** | Debounced input with subtle loading indicator | Spinner in input right slot |
| **Calendar** | Full calendar skeleton with gray blocks | Custom skeleton overlay |

---

## 7. Animation & Micro-interactions

### 7.1 Transition Tokens

```css
@theme {
  --duration-instant:  75ms;
  --duration-fast:    150ms;
  --duration-normal:  200ms;
  --duration-slow:    300ms;
  --duration-slower:  500ms;

  --ease-default:     cubic-bezier(0.4, 0, 0.2, 1);
  --ease-in:          cubic-bezier(0.4, 0, 1, 1);
  --ease-out:         cubic-bezier(0, 0, 0.2, 1);
  --ease-in-out:      cubic-bezier(0.4, 0, 0.2, 1);
  --ease-spring:      cubic-bezier(0.34, 1.56, 0.64, 1);
}
```

### 7.2 Animation Inventory

| Animation | Trigger | Duration | Easing | CSS / Details |
|-----------|---------|----------|--------|--------------|
| **Page enter** | Route change | 200ms | `ease-out` | `opacity: 0 → 1`, `translateY: 8px → 0` |
| **Card hover** | Mouse enter | 150ms | `ease-default` | `translateY: 0 → -2px`, `shadow-sm → shadow-md` |
| **Button press** | Mouse down | 75ms | `ease-in` | `scale: 1 → 0.97` |
| **Button release** | Mouse up | 150ms | `ease-spring` | `scale: 0.97 → 1` |
| **Sidebar collapse** | Toggle click | 300ms | `ease-in-out` | Width `240px → 64px`, labels fade out |
| **Sidebar expand** | Toggle click | 300ms | `ease-in-out` | Width `64px → 240px`, labels fade in |
| **Mobile sidebar open** | Hamburger click | 300ms | `ease-out` | Slide from left + backdrop fade-in |
| **Mobile sidebar close** | Close/backdrop click | 200ms | `ease-in` | Slide to left + backdrop fade-out |
| **Dropdown open** | Click trigger | 150ms | `ease-out` | `opacity: 0 → 1`, `scale: 0.95 → 1`, `translateY: -4px → 0` |
| **Dropdown close** | Click outside | 100ms | `ease-in` | `opacity: 1 → 0`, `scale: 1 → 0.95` |
| **Toast enter** | Action fires | 300ms | `ease-spring` | Slide in from right + `opacity: 0 → 1` |
| **Toast exit** | Auto-dismiss | 200ms | `ease-in` | Slide out to right + `opacity: 1 → 0` |
| **Notification bell** | New notification | 500ms | `ease-spring` | Subtle `rotate: -15deg → 15deg → 0` (bell ring) |
| **Skeleton shimmer** | During loading | 1.5s loop | `linear` | Background gradient slides left→right |
| **Calendar view switch** | View toggle click | 200ms | `ease-in-out` | Cross-fade between views |
| **Badge count update** | Data change | 300ms | `ease-spring` | `scale: 1 → 1.2 → 1` on count badge |
| **Row delete** | Delete confirmed | 300ms | `ease-in` | `opacity: 1 → 0`, `height → 0`, `margin → 0` |
| **Dialog open** | Click trigger | 200ms | `ease-out` | Backdrop fade-in + dialog `scale: 0.95 → 1`, `opacity: 0 → 1` |
| **Dialog close** | Close action | 150ms | `ease-in` | Reverse of open |
| **Checkbox toggle** | Click | 150ms | `ease-spring` | Check mark draws in (stroke-dasharray animation) |
| **Switch toggle** | Click | 200ms | `ease-spring` | Thumb slides with slight overshoot |
| **Tab switch** | Click tab | 200ms | `ease-default` | Active indicator slides to new tab position |
| **Focus ring** | Tab focus | 150ms | `ease-out` | Ring fades in with slight scale from 0.98 → 1 |

### 7.3 Reduced Motion

All animations respect `prefers-reduced-motion`:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

## 8. Accessibility

### 8.1 Standards

- **Target**: WCAG 2.1 Level AA compliance
- **Testing tools**: axe-core (automated), manual keyboard testing, VoiceOver / NVDA testing

### 8.2 Color Contrast Requirements

| Element | Minimum Ratio | Standard |
|---------|--------------|----------|
| Body text on background | 4.5:1 | AA Normal |
| Heading text on background | 3:1 | AA Large |
| Input text | 4.5:1 | AA Normal |
| Placeholder text | 3:1 | AA (informational) |
| Icon-only controls | 3:1 | AA (non-text) |
| Focus indicator | 3:1 against adjacent colors | AA |
| Status badge text on badge bg | 4.5:1 | AA Normal |
| Calendar cell text | 4.5:1 on colored background | AA Normal |

### 8.3 Keyboard Navigation

| Key | Global Behavior |
|-----|----------------|
| `Tab` | Move forward through focusable elements |
| `Shift+Tab` | Move backward through focusable elements |
| `Enter` / `Space` | Activate focused button/link/checkbox |
| `Escape` | Close open dialog/dropdown/modal/sidebar |
| `Arrow keys` | Navigate within calendars, dropdowns, radio groups, tables |
| `/` | Focus search input (global shortcut) |

| Component | Keyboard Interactions |
|-----------|---------------------|
| **Sidebar** | `Tab` moves between items, `Enter` navigates, `Escape` closes mobile sidebar |
| **Calendar** | Arrow keys navigate days, `Enter` selects day, `Page Up/Down` change month |
| **Table** | Arrow keys navigate rows, `Enter` opens row detail, `Space` toggles checkbox |
| **Dialog** | `Tab` cycles within dialog (focus trap), `Escape` closes, initial focus on first input |
| **Dropdown** | `Arrow Down/Up` navigate options, `Enter` selects, `Escape` closes |
| **Tabs** | `Arrow Left/Right` switch tabs, `Enter/Space` activates |
| **Date Picker** | Arrow keys navigate calendar, `Enter` selects date, `Escape` closes |
| **Toast** | Focusable action button, auto-dismiss pauses on hover/focus |

### 8.4 Focus Indicators

```css
/* Global focus-visible ring */
*:focus-visible {
  outline: 2px solid hsl(var(--color-primary-500));
  outline-offset: 2px;
  border-radius: var(--radius-sm);
}

/* Remove default outline (replaced by focus-visible) */
*:focus:not(:focus-visible) {
  outline: none;
}
```

### 8.5 ARIA Labels & Roles

| Component | ARIA Attributes |
|-----------|----------------|
| Sidebar | `<nav aria-label="Main navigation">`, `role="navigation"` |
| Sidebar toggle | `aria-expanded="true/false"`, `aria-controls="sidebar"` |
| Notification bell | `aria-label="Notifications, {count} unread"` |
| Search | `<input role="searchbox" aria-label="Search employees, events, and leaves">` |
| Stat card | `role="status"`, `aria-label="{label}: {value}"` |
| Status badge | `aria-label="{status}"` (e.g., "Approved") |
| Calendar | `role="grid"`, `aria-label="Calendar"`, cells `role="gridcell"` |
| Table | `role="table"`, `<th scope="col">`, `aria-sort` on sortable columns |
| Dialog | `role="dialog"`, `aria-modal="true"`, `aria-labelledby` referencing title |
| Tab list | `role="tablist"`, tabs `role="tab"`, panels `role="tabpanel"` |
| Empty state | `role="status"`, `aria-live="polite"` |
| Loading skeleton | `aria-busy="true"`, `aria-label="Loading..."` |
| Toast | `role="alert"` for destructive, `role="status"` for informational |
| Dark mode toggle | `aria-label="Toggle dark mode"`, `aria-pressed="true/false"` |
| Avatar (decorative) | `aria-hidden="true"` (name is in adjacent text) |
| Avatar (meaningful) | `alt="{name}'s avatar"` |

### 8.6 Screen Reader Announcements

| Event | Announcement |
|-------|-------------|
| Page navigation | Route title announced via `<title>` update |
| Leave submitted | "Leave request submitted for {dates}" |
| Leave approved/rejected | "Leave request {approved/rejected}" |
| Notification received | "New notification: {title}" |
| Table sorted | "Table sorted by {column}, {ascending/descending}" |
| Filter applied | "{N} results found" |
| Error occurred | Error message read aloud via `role="alert"` |

---

## 9. Dark Mode

### 9.1 Implementation Strategy

Dark mode uses CSS custom properties with the `class` strategy (not `media`):

```html
<!-- Light mode (default) -->
<html class="light">

<!-- Dark mode -->
<html class="dark">
```

```typescript
// Theme detection and persistence
const getInitialTheme = (): 'light' | 'dark' => {
  const stored = localStorage.getItem('eon8-theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};
```

### 9.2 Complete Dark Mode Color Mapping

| Token | Light Mode | Dark Mode |
|-------|-----------|-----------|
| `--bg-page` | `hsl(220 20% 98%)` — near-white | `hsl(220 22% 7%)` — near-black |
| `--bg-surface` | `hsl(0 0% 100%)` — white | `hsl(220 18% 11%)` — dark gray |
| `--bg-surface-raised` | `hsl(0 0% 100%)` — white | `hsl(220 14% 15%)` — lighter dark |
| `--bg-surface-sunken` | `hsl(220 16% 96%)` — light gray | `hsl(220 22% 7%)` — deepest dark |
| `--bg-surface-overlay` | `hsl(0 0% 100%)` — white | `hsl(220 18% 13%)` — overlay dark |
| `--bg-sidebar` | `hsl(220 20% 98%)` — page color | `hsl(220 18% 9%)` — sidebar dark |
| `--border-default` | `hsl(220 13% 89%)` — light border | `hsl(220 14% 18%)` — dark border |
| `--border-subtle` | `hsl(220 14% 93%)` — faintest | `hsl(220 14% 14%)` — faintest dark |
| `--border-strong` | `hsl(220 12% 79%)` — visible | `hsl(220 12% 26%)` — visible dark |
| `--text-primary` | `hsl(220 14% 18%)` — near-black | `hsl(220 16% 94%)` — near-white |
| `--text-secondary` | `hsl(220 9% 46%)` — mid gray | `hsl(220 10% 63%)` — mid light |
| `--text-tertiary` | `hsl(220 10% 63%)` — light gray | `hsl(220 9% 46%)` — muted |
| `--text-inverse` | `hsl(0 0% 100%)` — white | `hsl(220 22% 7%)` — near-black |

### 9.3 Component-Specific Dark Mode Adjustments

| Component | Light Behavior | Dark Behavior |
|-----------|---------------|---------------|
| **Cards** | White bg + subtle shadow | `gray-900` bg + stronger border (shadows invisible on dark bg) |
| **Stat card icon circle** | `{color}-50` bg + `{color}-500` icon | `{color}-950` bg + `{color}-400` icon (brighter icon on dark circle) |
| **Table rows** | White bg, `gray-100` hover | `gray-900` bg, `gray-800` hover |
| **Table alt rows** | `gray-50` | `gray-950` (darker than primary bg) |
| **Status badges** | Light tinted bg + dark text | Dark tinted bg + lighter text |
| **Calendar day cells** | White bg, colored event dots | `gray-900` bg, colored event dots (brighter) |
| **Calendar today** | `primary-50` bg | `primary-950` bg with `primary-400` border |
| **Input fields** | White bg, `gray-200` border | `gray-900` bg, `gray-700` border |
| **Sidebar** | `gray-50` bg | `gray-900` bg, `gray-800` border-right |
| **Sidebar active item** | `primary-50` bg | `primary-950/40` bg (40% opacity to blend) |
| **Header** | White bg, `gray-200` border-bottom | `gray-900` bg, `gray-800` border-bottom |
| **Scrollbar** | Default OS | Custom: `gray-700` thumb on `gray-900` track |
| **Code/mono text** | `gray-100` bg | `gray-800` bg |
| **Dropdown menus** | White bg, shadow-md | `gray-800` bg, `gray-700` border, shadow-xl |
| **Toasts** | White bg, shadow-lg | `gray-800` bg, `gray-700` border |
| **Dialogs** | White bg, shadow-xl, dark backdrop | `gray-900` bg, `gray-700` border, darker backdrop (0.6 opacity) |

### 9.4 Dark Mode Toggle

| Element | Spec |
|---------|------|
| Location | Sidebar bottom (primary), user dropdown menu (secondary) |
| Component | shadcn `<Switch>` with `Sun` and `Moon` icons |
| Animation | Icons cross-fade with 200ms transition. `Sun` rotates 90° out, `Moon` rotates 90° in. |
| Persistence | `localStorage.setItem('eon8-theme', theme)` |
| System sync | `window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', ...)` |
| Transition | `<html>` gets `transition: background-color 300ms` to avoid jarring flash |

### 9.5 Preventing Flash of Wrong Theme (FOWT)

```html
<!-- Inline script in <head> to run before body renders -->
<script>
  (function() {
    var theme = localStorage.getItem('eon8-theme');
    if (!theme) {
      theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }
    document.documentElement.classList.add(theme);
  })();
</script>
```

---

## Appendix A: shadcn/ui Component Usage Map

This maps every shadcn/ui primitive used across the application.

| shadcn Component | Used In |
|-----------------|---------|
| `Button` | All pages — primary, secondary, destructive, ghost, outline variants |
| `Input` | Login, forms, search, settings |
| `Label` | All form fields |
| `Select` | Filters, form selects, leave type, event type |
| `Checkbox` | Employee table selection, settings weekday toggles, remember me |
| `Switch` | Dark mode toggle, boolean settings |
| `Textarea` | Leave reason, announcement body, event description |
| `Dialog` | Add employee, apply leave, request WFH, create event/holiday/announcement |
| `AlertDialog` | All destructive confirmations (delete, reject) |
| `Sheet` | Mobile sidebar, mobile filters |
| `Popover` | Calendar day details, notification dropdown |
| `DropdownMenu` | User menu, table row actions (⋯) |
| `Tabs` | Leave management (My Leaves / Requests), Settings tabs |
| `Table` | Employees, leave requests, holidays, settings |
| `Badge` | Status badges, department badges, event type badges |
| `Avatar` | Employee avatars, user menu avatar |
| `Calendar` | Date pickers (shadcn calendar, not React Big Calendar) |
| `Card` | Stat cards, employee cards, announcement cards |
| `Skeleton` | All loading states |
| `Separator` | Section dividers in sidebar, forms |
| `Tooltip` | Collapsed sidebar items, icon-only buttons |
| `Toggle` / `ToggleGroup` | Calendar view switcher, table/grid view toggle |
| `Breadcrumb` | Header navigation |
| `ScrollArea` | Sidebar scroll, long lists in dialogs |
| `Toaster` (Sonner) | All toast notifications |
| `Progress` | Leave balance bars |
| `Command` | (Future) Command palette (Cmd+K) |

---

## Appendix B: File Structure Recommendation

```
src/
├── app/                         # Next.js app router / page routes
│   ├── (auth)/
│   │   └── login/
│   ├── (dashboard)/
│   │   ├── layout.tsx           # Sidebar + header layout
│   │   ├── page.tsx             # Dashboard (role-based)
│   │   ├── calendar/
│   │   ├── employees/
│   │   ├── leaves/
│   │   ├── wfh/
│   │   ├── events/
│   │   ├── holidays/
│   │   ├── announcements/
│   │   ├── profile/
│   │   └── settings/
│   └── globals.css              # @theme definitions
├── components/
│   ├── ui/                      # shadcn/ui primitives (auto-generated)
│   ├── layout/
│   │   ├── sidebar.tsx
│   │   ├── sidebar-nav-item.tsx
│   │   ├── header.tsx
│   │   ├── breadcrumbs.tsx
│   │   └── page-header.tsx
│   ├── dashboard/
│   │   ├── stat-card.tsx
│   │   ├── today-status-card.tsx
│   │   └── leave-balance-card.tsx
│   ├── calendar/
│   │   ├── calendar-toolbar.tsx
│   │   ├── calendar-day-cell.tsx
│   │   ├── calendar-legend.tsx
│   │   └── day-detail-popover.tsx
│   ├── employees/
│   │   ├── employee-row.tsx
│   │   ├── employee-card.tsx
│   │   ├── employee-form.tsx
│   │   └── employee-filters.tsx
│   ├── leaves/
│   │   ├── leave-request-card.tsx
│   │   ├── apply-leave-dialog.tsx
│   │   ├── leave-balance-sidebar.tsx
│   │   └── approve-reject-dialog.tsx
│   ├── events/
│   │   ├── event-card.tsx
│   │   └── create-event-dialog.tsx
│   ├── holidays/
│   │   ├── holiday-card.tsx
│   │   └── add-holiday-dialog.tsx
│   ├── announcements/
│   │   ├── announcement-card.tsx
│   │   └── create-announcement-dialog.tsx
│   ├── shared/
│   │   ├── status-badge.tsx
│   │   ├── empty-state.tsx
│   │   ├── loading-state.tsx
│   │   ├── search-input.tsx
│   │   ├── filter-bar.tsx
│   │   ├── data-table.tsx
│   │   ├── confirm-dialog.tsx
│   │   ├── date-range-picker.tsx
│   │   └── notification-item.tsx
│   └── theme/
│       ├── theme-provider.tsx
│       └── theme-toggle.tsx
├── lib/
│   ├── utils.ts                 # cn() helper, date formatters
│   └── constants.ts             # Calendar colors, leave types
└── styles/
    └── calendar.css             # React Big Calendar overrides
```

---

## Appendix C: React Big Calendar Theme Overrides

React Big Calendar ships with its own CSS. We override it completely to match the Eon8 design system.

```css
/* styles/calendar.css */

/* ─── Toolbar ─── */
.rbc-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  margin-bottom: var(--space-4);
  gap: var(--space-3);
}

.rbc-toolbar button {
  /* Reset to shadcn button ghost variant */
  all: unset;
  cursor: pointer;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius-md);
  font-size: var(--text-body);
  font-weight: var(--font-medium);
  color: var(--text-secondary);
  transition: all var(--duration-fast) var(--ease-default);
}

.rbc-toolbar button:hover {
  background: var(--bg-surface-sunken);
  color: var(--text-primary);
}

.rbc-toolbar button.rbc-active {
  background: var(--color-primary-50);
  color: var(--color-primary-600);
}

.dark .rbc-toolbar button.rbc-active {
  background: hsl(238 50% 14% / 0.5);
  color: hsl(238 85% 74%);
}

/* ─── Month View Grid ─── */
.rbc-month-view {
  border: 1px solid var(--border-default);
  border-radius: var(--radius-lg);
  overflow: hidden;
}

.rbc-header {
  padding: var(--space-3);
  font-size: var(--text-caption);
  font-weight: var(--font-semibold);
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid var(--border-default);
  background: var(--bg-surface-sunken);
}

.rbc-day-bg {
  transition: background var(--duration-fast) var(--ease-default);
}

.rbc-day-bg:hover {
  background: var(--bg-surface-sunken);
}

.rbc-today {
  background: var(--color-primary-50) !important;
}

.dark .rbc-today {
  background: hsl(238 50% 14% / 0.3) !important;
}

.rbc-off-range-bg {
  background: var(--bg-surface-sunken);
  opacity: 0.5;
}

/* ─── Events ─── */
.rbc-event {
  border-radius: var(--radius-sm);
  padding: 2px var(--space-1);
  font-size: var(--text-caption);
  font-weight: var(--font-medium);
  border: none;
  /* Colors set via eventPropGetter */
}

.rbc-event:focus {
  outline: 2px solid var(--color-primary-500);
  outline-offset: 1px;
}

/* ─── Date Cell Number ─── */
.rbc-date-cell {
  padding: var(--space-1) var(--space-2);
  text-align: right;
  font-size: var(--text-body-sm);
  color: var(--text-secondary);
}

.rbc-date-cell.rbc-now {
  font-weight: var(--font-bold);
  color: var(--color-primary-600);
}
```

---

> **End of Design Document**
>
> This is a living document. As Eon8 ERP evolves, so should this spec. All changes should be reviewed by design and engineering leads before implementation.
