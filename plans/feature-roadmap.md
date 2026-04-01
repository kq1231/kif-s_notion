# Kif's Notion - Feature Implementation Roadmap

## Overview

This document outlines the implementation plan for 18 feature requests, designed with creativity and innovation in mind. Think of this as building a **next-generation personal productivity system** that combines the best of Notion, Islamic productivity principles, and modern UX.

---

## Phase 1: Bug Fixes (Critical Foundation)

### 1.1 Fix Pending Count Shows 0 When Done Tab is Open

**Current Issue:** In [`App.tsx:232`](client/src/App.tsx:232), the pending count uses `filteredTasks.filter((t) => !t.done).length` but `filteredTasks` is already filtered by `statusFilter`. When viewing "done" tab, this correctly shows 0 pending, but the label is misleading.

**Fix:** Change the pending count to always show total pending tasks for the current context (project or all), regardless of filter:
```tsx
// Current (line 232):
{filteredTasks.filter((t) => !t.done).length} pending

// Should be:
const pendingCount = selectedProjectId 
  ? tasks.filter((t) => t.project_id === selectedProjectId && !t.done).length 
  : tasks.filter((t) => !t.done).length;
// Display: "{pendingCount} pending"
```

**Files to Modify:**
- [`client/src/App.tsx`](client/src/App.tsx) - Lines 232-233

---

### 1.2 Fix Task Reorder Mixing Pending with Completed

**Current Issue:** In [`TasksView.tsx:48-55`](client/src/views/TasksView.tsx:48), drag-and-drop reordering operates on `filteredTasks` which may be filtered by status. When reordering, it mixes tasks across status boundaries.

**Fix:** 
1. Restrict drag-and-drop to only work within the same status group
2. When `statusFilter === 'all'`, separate pending and done tasks visually into two groups
3. Each group has its own `SortableContext`

**Files to Modify:**
- [`client/src/views/TasksView.tsx`](client/src/views/TasksView.tsx) - Reorder logic
- [`client/src/styles/globals.css`](client/src/styles/globals.css) - Visual separation styles

---

### 1.3 Add Deletion Confirmation Dialog

**Current Issue:** Deleting tasks/projects happens immediately without confirmation.

**Fix:** Create a reusable confirmation modal component with a sleek design.

**New Files:**
- `client/src/components/ConfirmDialog.tsx`

**Files to Modify:**
- [`client/src/components/TaskItem.tsx`](client/src/components/TaskItem.tsx) - Add confirmation before delete
- [`client/src/App.tsx`](client/src/App.tsx) - Add confirmation for project deletion

---

### 1.4 Implement Undo Functionality

**Current Issue:** No way to undo deletions or status changes.

**Fix:** Implement an undo system using:
1. A global state/context for recent actions
2. A toast notification with "Undo" button that appears at the bottom
3. 5-second window to undo before action is permanent

**New Files:**
- `client/src/context/UndoContext.tsx`
- `client/src/components/Toast.tsx`

**Files to Modify:**
- [`client/src/App.tsx`](client/src/App.tsx) - Wrap with UndoProvider
- [`client/src/views/TasksView.tsx`](client/src/views/TasksView.tsx) - Use undo for deletions

---

### 1.5 Add Tab Status to URL

**Current Issue:** Status filter (all/pending/done) is not reflected in URL, making it impossible to bookmark or share filtered views.

**Fix:** Add query parameter for status filter.

**Files to Modify:**
- [`client/src/App.tsx`](client/src/App.tsx) - Update `parseUrl` and `goView` functions
- Update URL when status filter changes: `/tasks/project/123?status=pending`

---

## Phase 2: Multi-Select & Copy

### 2.1 Multi-Select Functionality

**Implementation:**
1. Add checkbox column to task list for selection
2. Support Shift+Click for range selection
3. Support Cmd/Ctrl+Click for individual toggle
4. Show selection count in topbar when items selected
5. Bulk actions: Delete, Mark done, Mark pending, Copy

**New Files:**
- `client/src/hooks/useMultiSelect.ts`

**Files to Modify:**
- [`client/src/views/TasksView.tsx`](client/src/views/TasksView.tsx) - Add selection state
- [`client/src/components/TaskItem.tsx`](client/src/components/TaskItem.tsx) - Add selection checkbox
- [`client/src/styles/globals.css`](client/src/styles/globals.css) - Selection styles

---

### 2.2 Copy Selected Tasks

**Implementation:**
1. Add "Copy Selected" button when tasks are selected
2. Copy to clipboard in a formatted text structure:
   ```
   [ ] Task 1
   [ ] Task 2
   [x] Completed Task 3
   ```
3. Include project name in copied text when viewing all tasks

**Files to Modify:**
- [`client/src/views/TasksView.tsx`](client/src/views/TasksView.tsx) - Add copy functionality

---

### 2.3 Double-Click to Edit

**Current Issue:** Edit mode is activated via pencil icon click only.

**Fix:** Add `onDoubleClick` handler to TaskItem to enter edit mode.

**Files to Modify:**
- [`client/src/components/TaskItem.tsx`](client/src/components/TaskItem.tsx) - Add double-click handler

---

## Phase 3: AES Feature (After Each Salah)

### 3.1 Database Schema Changes

**New Migration:** Add prayer time tracking to tasks.

```sql
-- Migration: 002_aes_strategy.sql
ALTER TABLE tasks ADD COLUMN after_salah TEXT; -- 'fajr', 'dhuhr', 'asr', 'maghrib', 'isha', or NULL
```

**Files to Create:**
- `migrations/002_aes_strategy.sql`

**Files to Modify:**
- [`server/routes/tasks.ts`](server/routes/tasks.ts) - Handle `after_salah` field
- [`client/src/types/index.ts`](client/src/types/index.ts) - Add `after_salah` to Task interface

---

### 3.2 Prayer Time Calculation

**Implementation:**
1. Use a library like `adhan-js` for accurate prayer time calculation
2. Calculate prayer times based on user's location (ask for permission or manual input)
3. Store user's location/preferences in localStorage or database
4. Auto-detect timezone and location via browser API

**New Files:**
- `client/src/utils/prayerTimes.ts`
- `client/src/components/LocationInput.tsx`

---

### 3.3 AES Task View

**Implementation:**
1. Create a new view showing tasks grouped by prayer time
2. Show current prayer period with highlighted styling
3. Visual timeline showing prayer times and task counts
4. Beautiful UI with Islamic-inspired design elements

**New Files:**
- `client/src/views/AESView.tsx`
- `client/src/components/PrayerTimeline.tsx`

**Files to Modify:**
- [`client/src/App.tsx`](client/src/App.tsx) - Add AES view route
- [`client/src/components/Sidebar.tsx`](client/src/components/Sidebar.tsx) - Add AES nav item
- [`client/src/types/index.ts`](client/src/types/index.ts) - Add 'aes' to ViewId

---

## Phase 4: Cmd+K Search

### 4.1 Global Search Modal

**Implementation:**
1. Create a searchable modal triggered by Cmd+K
2. Search across tasks, projects, and ideas
3. Implement fuzzy matching using `fuse.js`
4. Beautiful spotlight-style UI

**New Files:**
- `client/src/components/SearchModal.tsx`
- `client/src/utils/fuzzySearch.ts`

**Files to Modify:**
- [`client/src/App.tsx`](client/src/App.tsx) - Add keyboard shortcut listener

---

### 4.2 Search Features

1. **Fuzzy Matching:** Match partial text, typos, and abbreviations
2. **Keyboard Navigation:** Arrow keys to navigate results, Enter to select
3. **Quick Actions:** Create new task from search if no results
4. **Recent Searches:** Show recent searches and recently viewed items
5. **Search Operators:** `project:xyz`, `status:pending`, `after:fajr`

---

## Phase 5: Notion-Style Pages with Widgets

### 5.1 Concept: Flexible Page System

This is a **major paradigm shift** from the current rigid structure. Instead of fixed views (Tasks, Logs, Ideas), users can create **custom pages** with **draggable widgets**.

**Vision:** Think Notion meets Islamic productivity meets beautiful design.

**Page Types:**
1. **Daily Page** - A page for each day with widgets
2. **Project Page** - Dashboard for a project
3. **Freeform Page** - Blank canvas with widgets

**Widgets Available:**
1. **Task List Widget** - Show tasks filtered by project, status, AES, etc.
2. **Calendar Widget** - Mini calendar view
3. **Notes Widget** - Rich text notes (markdown supported)
4. **Prayer Times Widget** - Show today's prayer times
5. **Progress Widget** - Show completion stats
6. **Quick Actions Widget** - One-click task creation
7. **Clock/Timer Widget** - Current time, countdown to next prayer
8. **Quote Widget** - Random Islamic quotes/hadith
9. **Habit Tracker Widget** - Track daily habits
10. **Embed Widget** - Embed external content (YouTube, etc.)

---

### 5.2 Database Schema for Pages

```sql
-- Migration: 003_pages.sql
CREATE TABLE pages (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  icon TEXT, -- emoji or icon name
  type TEXT NOT NULL DEFAULT 'freeform', -- 'daily', 'project', 'freeform'
  layout TEXT, -- JSON array of widget positions
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE widgets (
  id TEXT PRIMARY KEY,
  page_id TEXT NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
  type TEXT NOT NULL, -- 'task_list', 'calendar', 'notes', 'prayer_times', etc.
  config TEXT, -- JSON configuration for the widget
  position_x INTEGER NOT NULL DEFAULT 0,
  position_y INTEGER NOT NULL DEFAULT 0,
  width INTEGER NOT NULL DEFAULT 1, -- grid units
  height INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0
);
```

---

### 5.3 Page Editor

**Implementation:**
1. Drag-and-drop widget placement using `react-grid-layout`
2. Widget configuration panel (slide-out or modal)
3. Page settings (title, icon, type)
4. Duplicate page functionality

**New Files:**
- `client/src/views/PageView.tsx`
- `client/src/components/PageEditor.tsx`
- `client/src/components/Widget.tsx`
- `client/src/components/widgets/TaskListWidget.tsx`
- `client/src/components/widgets/CalendarWidget.tsx`
- `client/src/components/widgets/NotesWidget.tsx`
- `client/src/components/widgets/PrayerTimesWidget.tsx`
- `client/src/components/widgets/ProgressWidget.tsx`
- `client/src/components/widgets/QuickActionsWidget.tsx`
- `client/src/components/widgets/ClockWidget.tsx`
- `client/src/components/widgets/QuoteWidget.tsx`

---

### 5.4 Daily Tasks Integration

**Replace Daily Logs with Daily Pages:**
1. Each day automatically gets a "Daily Page"
2. Daily pages show tasks scheduled for that day
3. Users can add widgets to customize their daily view
4. Calendar view shows all daily pages

**Migration Path:**
1. Convert existing daily logs to daily pages
2. Preserve log tasks and notes as widgets on the page

---

### 5.5 Widget System Architecture

```mermaid
graph TB
    subgraph Pages [Page System]
        PageView[PageView.tsx]
        PageEditor[PageEditor.tsx]
        WidgetRenderer[WidgetRenderer.tsx]
    end

    subgraph Widgets [Widget Types]
        TaskList[TaskListWidget]
        Calendar[CalendarWidget]
        Notes[NotesWidget]
        Prayer[PrayerTimesWidget]
        Progress[ProgressWidget]
        QuickActions[QuickActionsWidget]
        Clock[ClockWidget]
        Quote[QuoteWidget]
    end

    subgraph Core [Core System]
        TaskStore[Task Context]
        ProjectStore[Project Context]
        PrayerStore[Prayer Times]
    end

    PageView --> PageEditor
    PageView --> WidgetRenderer
    WidgetRenderer --> Widgets
    Widgets --> Core
```

---

## Phase 6: Task Enhancements

### 6.1 Task Creation & Completion Timestamps

**Database Changes:**
```sql
-- Already exists: created_at, updated_at
-- Add completion timestamp:
ALTER TABLE tasks ADD COLUMN completed_at TEXT;
```

**Files to Modify:**
- [`server/routes/tasks.ts`](server/routes/tasks.ts) - Set completed_at when task is marked done
- [`client/src/components/TaskItem.tsx`](client/src/components/TaskItem.tsx) - Display timestamps

---

### 6.2 Task Descriptions

**Implementation:**
1. Add description field to tasks
2. Show description in expanded task view
3. Markdown support for descriptions
4. Click task to expand and see full details

**Database Changes:**
```sql
ALTER TABLE tasks ADD COLUMN description TEXT;
```

**New Files:**
- `client/src/components/TaskDetail.tsx`

**Files to Modify:**
- [`client/src/components/TaskItem.tsx`](client/src/components/TaskItem.tsx) - Add expand/collapse
- [`server/routes/tasks.ts`](server/routes/tasks.ts) - Handle description field

---

### 6.3 Subtasks

**Implementation:**
1. Create subtasks table with parent-child relationship
2. Add subtask UI within task detail view
3. Progress indicator for parent task based on subtask completion
4. Drag-and-drop reordering of subtasks

**Database Changes:**
```sql
CREATE TABLE subtasks (
  id TEXT PRIMARY KEY,
  task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
  text TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0
);
```

**New Files:**
- `client/src/components/SubtaskList.tsx`
- `server/routes/subtasks.ts`

---

## Phase 7: Advanced Features

### 7.1 Export & Backup

**Implementation:**
1. Export to JSON (full data backup)
2. Export to CSV (tasks only, for spreadsheets)
3. Export to Markdown (for LLM sharing, Notion import)
4. Import from JSON backup
5. Auto-backup to local storage

**New Files:**
- `client/src/utils/export.ts`
- `client/src/views/SettingsView.tsx`

---

### 7.2 LLM Agent Integration

**Implementation:**
1. Create API endpoint for LLM integration
2. Allow LLM to query tasks, create tasks, update status
3. Natural language task creation
4. AI-powered task suggestions

**New Files:**
- `server/routes/agent.ts`
- `client/src/views/AgentView.tsx` (optional UI for agent interaction)

---

### 7.3 ASCII Art & Creativity

**Implementation:**
1. Add decorative ASCII art to empty states
2. Fun ASCII art for celebrations (task completion milestones)
3. Customizable ASCII themes
4. ASCII art in terminal/logs

**Examples:**
```
╭─────────────────────────────────────╮
│  🎉 All tasks completed! Great job!  │
│                                     │
│    ★   ★   ★   ★   ★               │
│   ╱╲ ╱╲ ╱╲ ╱╲ ╱╲                    │
│  ╱  ╲╱  ╲╱  ╲╱  ╲                   │
╰─────────────────────────────────────╯
```

**New Files:**
- `client/src/utils/asciiArt.ts`
- `client/src/components/EmptyState.tsx`

---

## Architecture Diagram

```mermaid
graph TB
    subgraph Frontend [React Frontend]
        App[App.tsx]
        Router[URL Router]
        
        subgraph Views [Page Views]
            Dashboard[DashboardView]
            Tasks[TasksView]
            AES[AESView]
            Pages[PageView - Notion Style]
            Search[SearchModal]
        end
        
        subgraph Components [UI Components]
            TaskItem[TaskItem]
            Widget[Widget System]
            Toast[Toast/Undo]
            Confirm[ConfirmDialog]
        end
        
        subgraph Context [State Management]
            UndoCtx[UndoContext]
            TaskCtx[TaskContext]
            PageCtx[PageContext]
        end
        
        API[api.ts]
    end

    subgraph Backend [Express Backend]
        Server[server/index.ts]
        
        subgraph Routes [API Routes]
            TaskRoutes[tasks.ts]
            PageRoutes[pages.ts]
            AgentRoutes[agent.ts]
        end
        
        DB[SQLite Database]
    end

    App --> Router
    Router --> Views
    Views --> Components
    Views --> Context
    API --> Server
    Server --> Routes
    Routes --> DB
```

---

## Data Flow Diagram

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant UndoCtx
    participant Backend
    participant Database

    User->>Frontend: Create/Edit/Delete Task
    Frontend->>UndoCtx: Store action for undo
    Frontend->>Backend: API Request
    Backend->>Database: SQL Query
    Database-->>Backend: Result
    Backend-->>Frontend: JSON Response
    Frontend-->>User: UI Update + Toast

    Note over Frontend,UndoCtx: If user clicks Undo within 5s
    User->>Frontend: Click Undo
    Frontend->>UndoCtx: Get previous state
    Frontend->>Backend: Restore previous state
    Backend->>Database: Update
    Frontend-->>User: Restored
```

---

## Implementation Order Summary

| Phase | Feature | Priority | Complexity | Files Changed |
|-------|---------|----------|------------|---------------|
| 1 | Bug Fixes | Critical | Low | 5-7 files |
| 2 | Multi-Select & Copy | High | Medium | 4-5 files |
| 3 | AES Feature | High | Medium | 8-10 files |
| 4 | Cmd+K Search | Medium | Medium | 3-4 files |
| 5 | Notion-Style Pages | High | High | 20-25 files |
| 6 | Task Enhancements | Medium | Medium | 10-12 files |
| 7 | Advanced Features | Low | Variable | 10-15 files |

---

## Creative Vision: The Ultimate Productivity Experience

### What Makes This Special

1. **Islamic Productivity Integration**
   - AES (After Each Salah) strategy embedded naturally
   - Prayer times widget always visible
   - Tasks can be scheduled around prayer times
   - Beautiful Islamic-inspired design elements

2. **Notion-Like Flexibility**
   - Create custom pages with drag-and-drop widgets
   - Daily pages that feel like a fresh start
   - Project dashboards with multiple views
   - Mix and match widgets to create your perfect workflow

3. **LLM-Ready**
   - Copy tasks in a format perfect for sharing with AI
   - Future: Built-in AI assistant for task management
   - Natural language task creation

4. **Beautiful & Functional**
   - Clean, minimal design
   - ASCII art for personality
   - Smooth animations
   - Keyboard-first navigation

### Example Daily Page Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  📅 Tuesday, April 1, 2026                    Fajr: 5:12 AM    │
│                                               Dhuhr: 12:30 PM   │
│  ┌─────────────────────┐  ┌─────────────────┐ Asr: 4:15 PM     │
│  │ ⏰ Prayer Times     │  │ 📋 After Fajr   │ Maghrib: 6:45 PM  │
│  │                     │  │                 │ Isha: 8:00 PM    │
│  │  ☁️ Fajr    5:12   │  │ [ ] Quran      │                   │
│  │  ☀️ Dhuhr  12:30   │  │ [ ] Exercise   │                   │
│  │  🌤️ Asr    4:15    │  │ [ ] Breakfast  │                   │
│  │  🌅 Maghrib 6:45   │  └─────────────────┘                   │
│  │  🌙 Isha   8:00    │                                        │
│  └─────────────────────┘  ┌─────────────────┐                   │
│                          │ 📋 After Dhuhr  │                   │
│  ┌─────────────────────┐  │                 │                   │
│  │ 📊 Progress        │  │ [ ] Work task 1 │                   │
│  │                     │  │ [ ] Meeting    │                   │
│  │  ████████░░ 80%    │  │ [ ] Review PR  │                   │
│  │  8/10 tasks done   │  └─────────────────┘                   │
│  └─────────────────────┘                                        │
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐
│  │ 📝 Notes                                                    │
│  │                                                             │
│  │ Today's focus: Complete the AES feature implementation...   │
│  │                                                             │
│  └─────────────────────────────────────────────────────────────┘
│                                                                 │
│  ┌─────────────────────────────────────────────────────────────┐
│  │ 💡 "The best among you are those who learn and teach."     │
│  │     - Prophet Muhammad ﷺ                                   │
│  └─────────────────────────────────────────────────────────────┘
└─────────────────────────────────────────────────────────────────┘
```

---

## Questions Resolved

1. ✅ AES = After Each Salah (Islamic prayer times)
2. ✅ Bug fixes priority: Pending count, reorder bug, deletion confirmation, undo
3. ✅ Multi-select for copying tasks to share with LLMs
4. ✅ Notion-style pages with widgets replaces simple calendar view
5. ✅ Tab status added to URL as query params
6. ✅ Task creation/completion timestamps included
7. ✅ Creative ASCII art and beautiful design elements