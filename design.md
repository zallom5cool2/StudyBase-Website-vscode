# Study Base — Design

Personal school hub for one student (Selim), web only, used on iPhone / iPad / MacBook. Dark, high-contrast interface with ice-blue accents and a blocky, Minecraft-inspired GUI language (beveled panels, pixel type, hotbar navigation, XP-style progress bars). Its job: hold every task, exam, subject, goal and countdown in one place, and make "what do I need to finish tonight" answerable in one second.

## Brand & Colors

Web/desktop tokens live in `packages/web/src/web/styles.css` as CSS variables (dark only — no light mode).

| Token | Value | Use |
|-------|-------|-----|
| `--deep` | `#05090D` | Page background base |
| `--panel` | `#0C141C` | Panels, cards |
| `--panel-2` | `#111C26` | Raised rows, inputs |
| `--panel-3` | `#16232F` | Hover states |
| `--ice` | `#8CE8FF` | Primary accent: bars, active nav, key numbers |
| `--ice-bright` | `#CFF7FF` | Highlights, hover glow |
| `--ice-dim` | `#3C7C93` | Muted accent, hairlines |
| `--fg` | `#E6F3F8` | Primary text |
| `--fg-muted` | `#7E97A5` | Secondary text |
| `--border` | `rgba(140,232,255,.14)` | Hairlines |
| `--emerald` | `#5CE6A8` | Completed / positive |
| `--redstone` | `#FF6B6B` | Overdue / destructive |
| `--gold` | `#FFC663` | Exams, warnings |

Blocky bevel: every panel/button uses 2px radius plus `inset` box-shadows (light top-left, dark bottom-right) to read as an extruded block. Background has a faint 32px grid + vignette.

## Typography

- **Display**: `Silkscreen` (pixel) — page titles, nav labels, stat numbers, all-caps micro-labels. Used in short bursts only.
- **Body**: `Poppins` — task text, forms, long strings. 400/500/600.
- Micro-labels: 10–11px, uppercase, `letter-spacing: .12em`, `--fg-muted`.

## Pages

Shared shell: `components/layout.tsx` — left rail on ≥1024px, bottom hotbar (Minecraft hotbar slots) on mobile.

- **Home** (`pages/index.tsx`) — greeting "Good Morning Selim" + full date, today's XP-style progress bar (x/y tasks → %), "Finish tonight" block, today's tasks, three countdowns, monthly goals snapshot, sleep/heart status.
- **Dashboard** (`pages/dashboard.tsx`) — subject list (sci-style rows) each with today's tasks + per-subject progress, assignment tracker table, exam countdown column, overall progress tracker.
- **Calendar** (`pages/calendar.tsx`) — month grid, past days crossed off, today highlighted, dots for tasks/exams/breaks; add task / exam / break inline; countdowns to weekend (Egypt: Fri–Sat), next break, summer break.
- **Planner** (`pages/planner.tsx`) — weekly homework planner Sun→Sat columns, daily to-do list for the selected day.
- **Balance** (`pages/balance.tsx`) — sleep hours + time-off log with heart bar, study minutes, monthly goals.
- **Resources** (`pages/resources.tsx`) — "START WORK NOW" heading over the five fixed links.

## Key Flows

1. Add a task from Calendar / Planner / Home → it appears everywhere the day matches (Home today list, Dashboard subject row, Calendar cell) because all views read the same `tasks` table.
2. Tick a task → optimistic update → today's percentage bar and subject progress move immediately.
3. Add exam / break dates in Calendar → countdowns on Home and Dashboard recalculate client-side from local dates.

## Architecture

- Dates stored as `YYYY-MM-DD` text — no timezone drift; all math in `lib/dates.ts`.
- API: oRPC procedures per feature in `packages/web/src/api/routes/` (`subjects`, `tasks`, `exams`, `breaks`, `goals`, `wellbeing`), Drizzle + Turso.
- Data hooks in `src/web/queries/`, one file per feature, optimistic toggles for task completion.
- No auth — single-user personal tool.
