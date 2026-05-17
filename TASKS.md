# Kiff's Notion Tasks

## 🔴 Active

## 🟡 Up Next
- [ ] [T002] Add keyboard shortcut for quick task creation
- [ ] [T003] Calendar view with date-based task scheduling
- [ ] [T004] Daily habits tracker
- [ ] [T005] Task linking (Jira-style)
- [ ] [T006] Project descriptions

## 🟢 Backlog

## ✅ Completed
- [x] [T001] Remove buggy multi-select feature — 2026-05-14

---

## Task Descriptions

### T001: Remove Buggy Multi-Select Feature
**Problem:** Multi-select (Shift+Click, Cmd+Click range selection) is buggy and not useful enough to justify the complexity. The selection bar, copy-selected, and per-task selection checkboxes add clutter.
**Approach:** Remove `useMultiSelect` hook, selection state from `TasksView`, selection bar UI, and selection-related props from `TaskItem`. Keep the single-task copy functionality.
**Files:** `client/src/hooks/useMultiSelect.ts`, `client/src/views/TasksView.tsx`, `client/src/components/TaskItem.tsx`
**Notes:** After removal, verify Cmd+K search still works (it's independent). Keep the `formatTaskForCopy` util — it's useful for individual copies.

### T002: Add Keyboard Shortcut for Quick Task Creation
**Problem:** To add a task, you must scroll to the bottom of the pending list to find the AddRow input. No keyboard shortcut exists.
**Approach:** Add Cmd+N (or similar) shortcut that opens an inline task creation dialog at the top of the view, regardless of scroll position. Should work from any view. Pre-select the current project if viewing one.
**Files:** `client/src/App.tsx`, `client/src/views/TasksView.tsx`, possibly new `QuickAddModal.tsx`
**Notes:** Cmd+N is natural. Should also consider a floating "+" button as a visual affordance.

### T003: Calendar View with Date-Based Task Scheduling
**Problem:** No way to view tasks by date or assign tasks to specific dates. No calendar exists.
**Approach:**
1. Add `due_date` column to tasks table (migration)
2. Add date picker to task detail modal / quick add — can create tasks for ANY date
3. Create a Calendar view — clean month grid with subtle task dots/counts
4. Click a date → see that day's tasks in a list below the calendar
5. Navigate months with arrows
6. Add "Scheduled for today" section in dashboard
**Files:** New `client/src/views/CalendarView.tsx`, `migrations/006_task_due_date.sql`, `server/routes/tasks.ts`, `client/src/types/index.ts`, `client/src/components/TaskItem.tsx`, `client/src/components/TaskDetailModal.tsx`, `client/src/components/Sidebar.tsx`, `client/src/App.tsx`
**Notes:** Beautiful and simple. The calendar should feel light. Month grid with subtle dots for task days. Click a day to see its tasks. Create tasks for any date from the calendar.

### T004: Daily Habits Tracker
**Problem:** No way to track daily habits (recurring tasks that reset each day). User has specific habits to track daily.
**Habits to track:**
1. 🌅 Morning park walk
2. 🔧 Kif Diff — one task daily
3. 🦀 Rust lesson
4. 📚 CS609 university course — one video daily
5. 💰 SimplyFinance — polish/feature/transactions
6. 👨‍👩‍👧 Jerry Wise — one video daily (family systems)
7. 📖 Shuyukh al-Quran — listen to Quran (2-3 min daily)
8. ⌨️ Typing test — The Typing Cat
9. 🇯🇵 Japanese — one lesson daily

**Approach:**
1. New `habits` table (id, name, emoji, sort_order, created_at)
2. New `habit_completions` table (id, habit_id, date, completed_at)
3. Seed the 9 habits
4. Create a Habits view — simple checklist with date navigation (can go to ANY past date to log completions retroactively)
5. Show streak info (consecutive days)
6. Add to sidebar navigation
**Files:** New `client/src/views/HabitsView.tsx`, `migrations/007_habits.sql`, `server/routes/habits.ts`, `client/src/types/index.ts`, `client/src/components/Sidebar.tsx`, `client/src/App.tsx`
**Notes:** Simplicity is key. Clean checklist per day with date picker to navigate to past dates. Must support retroactive logging — user should be able to mark habits done for previous days. Design should feel light and encouraging.

### T005: Task Linking (Jira-Style)
**Problem:** No way to link related tasks together (e.g., "blocked by", "related to", "parent of").
**Approach:**
1. New `task_links` table (id, from_task_id, to_task_id, link_type, created_at)
2. Link types: 'blocks', 'blocked_by', 'related_to'
3. Add link UI in task detail modal — search for a task, pick link type
4. Show linked tasks as small clickable pills in the detail modal
5. API endpoints: POST/DELETE for links, GET linked tasks
**Files:** New `migrations/008_task_links.sql`, `server/routes/taskLinks.ts`, `client/src/components/TaskDetailModal.tsx`, `client/src/components/TaskLinkPill.tsx`, `client/src/types/index.ts`
**Notes:** Beautiful and simple. Just "related to" and "blocks/blocked_by" to start. Clickable pills, not a graph. Keep the UI minimal.

### T007: Markdown in Task Descriptions
**Problem:** Task descriptions exist but have no markdown rendering — just plain text.
**Approach:** Add a lightweight markdown renderer (e.g., `react-markdown`) for task descriptions in the detail modal. Show rendered markdown by default, with an edit button to switch to raw text.
**Files:** `client/src/components/TaskDetailModal.tsx`, `client/package.json`
**Notes:** Keep it minimal — just basic markdown (bold, italic, lists, code, links). No need for a full rich text editor. The edit mode is just a textarea, view mode renders markdown.

### T006: Project Descriptions
**Problem:** Projects have no description field — just a name and color.
**Approach:**
1. Add `description` column to projects table (migration)
2. Add description field to ProjectModal (create/edit)
3. Show description in ProjectsView and as subtitle in topbar when viewing a project
**Files:** `migrations/009_project_description.sql`, `server/routes/projects.ts`, `client/src/components/ProjectModal.tsx`, `client/src/views/ProjectsView.tsx`, `client/src/App.tsx`, `client/src/types/index.ts`
**Notes:** Simple textarea in the modal. Markdown rendering optional for later.
