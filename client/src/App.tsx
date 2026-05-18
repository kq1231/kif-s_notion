import { useState, useEffect, useMemo, useCallback } from 'react';
import { Pencil, Trash2 } from 'lucide-react';

import { api } from './api';
import type { Project, Task, Idea, ViewId, StatusFilter } from './types';

import { Sidebar }       from './components/Sidebar';
import { ProjectModal }  from './components/ProjectModal';
import { SearchModal }   from './components/SearchModal';
import { DashboardView } from './views/DashboardView';
import { ProjectsView }  from './views/ProjectsView';
import { TasksView }     from './views/TasksView';
import { IdeasView }     from './views/IdeasView';
import { UndoProvider, useUndo }  from './context/UndoContext';

// ── Base path awareness ────────────────────────────────────────────────────
// When served through Abu's App Center gateway, the app lives under a prefix
// like /svc/notion. Vite injects this via the `base` config so asset URLs
// resolve correctly, but our client-side routing must also strip this prefix
// when parsing the URL and re-add it when pushing state.
const BASE_PATH: string = (typeof __APP_BASE_PATH__ !== 'undefined' ? __APP_BASE_PATH__ : '') as string;

// Strip the base path from a full pathname, giving us the app-relative path.
function stripBase(pathname: string): string {
  if (BASE_PATH && pathname.startsWith(BASE_PATH)) {
    return pathname.slice(BASE_PATH.length) || '/';
  }
  return pathname;
}

// Prepend the base path to an app-relative path for pushState/replaceState.
function withBase(appPath: string): string {
  return `${BASE_PATH}${appPath}`;
}

// ── URL ↔ view helpers ──────────────────────────────────────────────────────
const VIEW_TO_PATH: Record<string, string> = {
  dashboard: '/',
  projects:  '/projects',
  tasks:     '/tasks',
  ideas:     '/ideas',
};

function parseUrl(): { view: ViewId; selectedProjectId: string | null; statusFilter: StatusFilter } {
  const appPath = stripBase(window.location.pathname);
  const searchParams = new URLSearchParams(window.location.search);
  const statusParam = searchParams.get('status') as StatusFilter | null;
  const statusFilter: StatusFilter = statusParam && ['all', 'pending', 'done'].includes(statusParam) ? statusParam : 'all';
  const projectMatch = appPath.match(/^\/tasks\/project\/(.+)$/);
  if (projectMatch) return { view: 'tasks', selectedProjectId: projectMatch[1], statusFilter };
  const viewMap: Record<string, ViewId> = {
    '/': 'dashboard', '/projects': 'projects',
    '/tasks': 'tasks', '/ideas': 'ideas',
  };
  return { view: viewMap[appPath] ?? 'dashboard', selectedProjectId: null, statusFilter };
}

const uid = () => Math.random().toString(36).slice(2, 10);

function AppInner() {
  const { addUndo } = useUndo();
  const [view, setView]                       = useState<ViewId>(() => parseUrl().view);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(() => parseUrl().selectedProjectId);
  const [statusFilter, setStatusFilter]       = useState<StatusFilter>(() => parseUrl().statusFilter);

  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks]       = useState<Task[]>([]);
  const [ideas, setIdeas]       = useState<Idea[]>([]);
  const [loading, setLoading]   = useState(true);

  // null = closed, 'new' = creating, Project = editing
  const [projectModal, setProjectModal] = useState<null | 'new' | Project>(null);

  // Search modal state
  const [searchOpen, setSearchOpen] = useState(false);

  // Cmd+K to open search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // ── Load all data on mount ──────────────────────────────────────────────
  const loadAll = useCallback(async () => {
    setLoading(true);
    const [p, t, i] = await Promise.all([
      api.getProjects(), api.getTasks(), api.getIdeas(),
    ]);
    setProjects(p); setTasks(t); setIdeas(i);
    setLoading(false);
  }, []);

  useEffect(() => { void loadAll(); }, [loadAll]);

  // Keep state in sync with browser back / forward buttons
  useEffect(() => {
    const onPop = () => {
      const { view, selectedProjectId, statusFilter } = parseUrl();
      setView(view);
      setSelectedProjectId(selectedProjectId);
      setStatusFilter(statusFilter);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // ── Derived state ───────────────────────────────────────────────────────
  const filteredTasks = useMemo(() => {
    let src = selectedProjectId ? tasks.filter((t) => t.project_id === selectedProjectId) : tasks;
    if (statusFilter === 'done')    src = src.filter((t) => t.done);
    if (statusFilter === 'pending') src = src.filter((t) => !t.done);
    return src;
  }, [tasks, selectedProjectId, statusFilter]);

  const projectMap  = useMemo(() => Object.fromEntries(projects.map((p) => [p.id, p])), [projects]);
  const totalPending = tasks.filter((t) => !t.done).length;

  // ── Project CRUD ────────────────────────────────────────────────────────
  const handleSaveProject = async (data: Pick<Project, 'name' | 'color'>) => {
    if (projectModal === 'new') {
      const p = await api.createProject({ id: uid(), ...data });
      setProjects((prev) => [...prev, p]);
    } else if (projectModal) {
      const p = await api.updateProject((projectModal as Project).id, data);
      setProjects((prev) => prev.map((x) => (x.id === p.id ? p : x)));
    }
    setProjectModal(null);
  };

  const handleDeleteProject = async (id: string) => {
    await api.deleteProject(id);
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setTasks((prev) => prev.filter((t) => t.project_id !== id));
    if (selectedProjectId === id) { setSelectedProjectId(null); setView('projects'); }
  };

  // ── Task CRUD ───────────────────────────────────────────────────────────
  const handleToggleTask = async (task: Task) => {
    const updated = await api.updateTask(task.id, { done: task.done ? 0 : 1 } as Partial<Task>);
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, ...updated } : t)));
  };

  const handleAddTask = async (projectId: string, text: string) => {
    if (!text.trim()) return;
    await api.createTask({ id: uid(), project_id: projectId, text: text.trim() });
    const all = await api.getTasks();
    setTasks(all);
  };

  const handleSaveTaskEdit = async (task: Task, newText: string) => {
    const updated = await api.updateTask(task.id, { text: newText });
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, ...updated } : t)));
  };

  const handleSaveTaskDescription = async (task: Task, description: string | null) => {
    const updated = await api.updateTask(task.id, { description } as Partial<Task>);
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, ...updated } : t)));
  };

  const handleDeleteTask = async (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;
    await api.deleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
    addUndo(`Deleted "${task.text}"`, async () => {
      const restored = await api.createTask({ id: task.id, project_id: task.project_id, text: task.text });
      setTasks((prev) => [...prev, restored]);
    });
  };

  // Optimistic reorder — persists sort_order to server in background
  const handleReorderTasks = async (reordered: Task[]) => {
    setTasks((prev) => {
      const ids = new Set(reordered.map((t) => t.id));
      const others = prev.filter((t) => !ids.has(t.id));
      return [...others, ...reordered];
    });
    await Promise.all(
      reordered.map((t, i) => api.updateTask(t.id, { sort_order: i + 1 } as Partial<Task>)),
    );
  };

  // ── Idea CRUD ───────────────────────────────────────────────────────────
  const handleToggleIdea = async (idea: Idea) => {
    const updated = await api.updateIdea(idea.id, { done: idea.done ? 0 : 1 } as Partial<Idea>);
    setIdeas((prev) => prev.map((i) => (i.id === idea.id ? { ...i, ...updated } : i)));
  };

  const handleAddIdea = async (text: string) => {
    const i = await api.createIdea({ id: uid(), text: text.trim() });
    setIdeas((prev) => [...prev, i]);
  };

  const handleDeleteIdea = async (id: string) => {
    await api.deleteIdea(id);
    setIdeas((prev) => prev.filter((i) => i.id !== id));
  };

  // ── Navigation ──────────────────────────────────────────────────────────
  const goProject = (id: string) => {
    window.history.pushState({}, '', withBase(`/tasks/project/${id}`));
    setSelectedProjectId(id); setView('tasks'); setStatusFilter('all');
  };
  const goView = (v: ViewId) => {
    const path = VIEW_TO_PATH[v];
    window.history.pushState({}, '', withBase(path));
    setView(v); setSelectedProjectId(null); setStatusFilter('all');
  };

  // Update URL when status filter changes
  const handleSetStatusFilter = (f: StatusFilter) => {
    setStatusFilter(f);
    const url = new URL(window.location.href);
    if (f === 'all') {
      url.searchParams.delete('status');
    } else {
      url.searchParams.set('status', f);
    }
    window.history.replaceState({}, '', url.pathname + url.search);
  };

  // ── Search handlers ──────────────────────────────────────────────────
  const handleSearchTask = (task: Task) => {
    if (task.project_id) {
      goProject(task.project_id);
    } else {
      goView('tasks');
    }
    setSearchOpen(false);
  };

  const handleSearchProject = (project: Project) => {
    goProject(project.id);
    setSearchOpen(false);
  };

  const handleSearchIdea = (_idea: Idea) => {
    goView('ideas');
    setSearchOpen(false);
  };

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <>
    <div className="app">
      {projectModal !== null && (
        <ProjectModal
          initial={projectModal === 'new' ? null : projectModal as Project}
          onClose={() => setProjectModal(null)}
          onSave={handleSaveProject}
        />
      )}

      <SearchModal
        isOpen={searchOpen}
        tasks={tasks}
        projects={projects}
        ideas={ideas}
        onClose={() => setSearchOpen(false)}
        onSelectTask={handleSearchTask}
        onSelectProject={handleSearchProject}
        onSelectIdea={handleSearchIdea}
      />

      <Sidebar
        view={view}
        selectedProjectId={selectedProjectId}
        projects={projects}
        tasks={tasks}
        ideas={ideas}
        totalPending={totalPending}
        onGoView={goView}
        onGoProject={goProject}
        onNewProject={() => setProjectModal('new')}
      />

      <main className="main">
        {/* ── Topbar ── */}
        <div className="topbar">
          <div className="topbar-title">
            {view === 'dashboard' && 'Dashboard'}
            {view === 'projects'  && 'Projects'}
            {view === 'tasks'     && (selectedProjectId ? projectMap[selectedProjectId]?.name : 'All Tasks')}
            {view === 'ideas'     && 'Ideas'}
            {view === 'tasks' && <span>{selectedProjectId ? tasks.filter((t) => t.project_id === selectedProjectId && !t.done).length : tasks.filter((t) => !t.done).length} pending</span>}
          </div>

          {view === 'tasks' && (
            <div className="filters">
              {(['all', 'pending', 'done'] as StatusFilter[]).map((f) => (
                <button
                  key={f}
                  className={`filter-btn ${statusFilter === f ? 'active' : ''}`}
                  onClick={() => handleSetStatusFilter(f)}
                >
                  {f}
                </button>
              ))}
            </div>
          )}

          {view === 'tasks' && selectedProjectId && (
            <>
              <button className="icon-btn" title="Edit project" onClick={() => setProjectModal(projectMap[selectedProjectId])}>
                <Pencil size={14} />
              </button>
              <button className="icon-btn danger" title="Delete project" onClick={() => handleDeleteProject(selectedProjectId)}>
                <Trash2 size={14} />
              </button>
            </>
          )}
        </div>

        {/* ── Content ── */}
        <div className="content">
          {loading && <div className="loading">loading...</div>}

          {!loading && view === 'dashboard' && (
            <DashboardView
              projects={projects} tasks={tasks} ideas={ideas}
              onGoProject={goProject} onNewProject={() => setProjectModal('new')}
            />
          )}

          {!loading && view === 'projects' && (
            <ProjectsView
              projects={projects} tasks={tasks}
              onGoProject={goProject} onNewProject={() => setProjectModal('new')}
            />
          )}

          {!loading && view === 'tasks' && (
            <TasksView
              tasks={filteredTasks}
              selectedProjectId={selectedProjectId}
              projectName={selectedProjectId ? projectMap[selectedProjectId]?.name ?? '' : ''}
              statusFilter={statusFilter}
              onSetStatusFilter={handleSetStatusFilter}
              onToggle={handleToggleTask}
              onSaveEdit={handleSaveTaskEdit}
              onSaveDescription={handleSaveTaskDescription}
              onDelete={handleDeleteTask}
              onAdd={(text) => selectedProjectId && handleAddTask(selectedProjectId, text)}
              onReorder={handleReorderTasks}
            />
          )}

          {!loading && view === 'ideas' && (
            <IdeasView
              ideas={ideas}
              onToggle={handleToggleIdea}
              onDelete={handleDeleteIdea}
              onAdd={handleAddIdea}
            />
          )}
        </div>
      </main>
    </div>
    </>
  );
}

export default function App() {
  return (
    <UndoProvider>
      <AppInner />
    </UndoProvider>
  );
}
