import { useState, useEffect, useMemo, useCallback } from 'react';
import { Pencil, Trash2 } from 'lucide-react';

import { api } from './api';
import type { Project, Task, DailyLog, LogTask, Idea, ViewId, StatusFilter } from './types';

import { Sidebar }       from './components/Sidebar';
import { ProjectModal }  from './components/ProjectModal';
import { DashboardView } from './views/DashboardView';
import { ProjectsView }  from './views/ProjectsView';
import { TasksView }     from './views/TasksView';
import { LogsView }      from './views/LogsView';
import { IdeasView }     from './views/IdeasView';

// ── URL ↔ view helpers ──────────────────────────────────────────────────────
const VIEW_TO_PATH: Record<string, string> = {
  dashboard: '/',
  projects:  '/projects',
  tasks:     '/tasks',
  logs:      '/logs',
  ideas:     '/ideas',
};

function parseUrl(): { view: ViewId; selectedProjectId: string | null } {
  const path = window.location.pathname;
  const projectMatch = path.match(/^\/tasks\/project\/(.+)$/);
  if (projectMatch) return { view: 'tasks', selectedProjectId: projectMatch[1] };
  const viewMap: Record<string, ViewId> = {
    '/': 'dashboard', '/projects': 'projects',
    '/tasks': 'tasks', '/logs': 'logs', '/ideas': 'ideas',
  };
  return { view: viewMap[path] ?? 'dashboard', selectedProjectId: null };
}

const uid = () => Math.random().toString(36).slice(2, 10);

export default function App() {
  const [view, setView]                       = useState<ViewId>(() => parseUrl().view);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(() => parseUrl().selectedProjectId);
  const [statusFilter, setStatusFilter]       = useState<StatusFilter>('all');

  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks]       = useState<Task[]>([]);
  const [logs, setLogs]         = useState<DailyLog[]>([]);
  const [ideas, setIdeas]       = useState<Idea[]>([]);
  const [loading, setLoading]   = useState(true);

  // null = closed, 'new' = creating, Project = editing
  const [projectModal, setProjectModal] = useState<null | 'new' | Project>(null);

  // ── Load all data on mount ──────────────────────────────────────────────
  const loadAll = useCallback(async () => {
    setLoading(true);
    const [p, t, l, i] = await Promise.all([
      api.getProjects(), api.getTasks(), api.getLogs(), api.getIdeas(),
    ]);
    setProjects(p); setTasks(t); setLogs(l); setIdeas(i);
    setLoading(false);
  }, []);

  useEffect(() => { void loadAll(); }, [loadAll]);

  // Keep state in sync with browser back / forward buttons
  useEffect(() => {
    const onPop = () => {
      const { view, selectedProjectId } = parseUrl();
      setView(view);
      setSelectedProjectId(selectedProjectId);
      setStatusFilter('all');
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
    const updated = await api.updateTask(task.id, { done: !task.done } as Partial<Task>);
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

  const handleDeleteTask = async (id: string) => {
    await api.deleteTask(id);
    setTasks((prev) => prev.filter((t) => t.id !== id));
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
    const updated = await api.updateIdea(idea.id, { done: !idea.done } as Partial<Idea>);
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

  // ── Log CRUD ────────────────────────────────────────────────────────────
  const handleAddLog = async (dateLabel: string) => {
    const l = await api.createLog({ id: uid(), date_label: dateLabel.trim() });
    setLogs((prev) => [...prev, l]);
  };

  const handleToggleLogTask = async (logId: string, task: LogTask) => {
    const updated = await api.updateLogTask(task.id, { done: !task.done } as Partial<LogTask>);
    setLogs((prev) => prev.map((l) => l.id === logId
      ? { ...l, tasks: l.tasks.map((t) => (t.id === task.id ? { ...t, ...updated } : t)) }
      : l,
    ));
  };

  const handleAddLogTask = async (logId: string, text: string, projectId: string) => {
    if (!text.trim()) return;
    const t = await api.createLogTask(logId, { id: uid(), text: text.trim(), project_id: projectId || undefined });
    setLogs((prev) => prev.map((l) => l.id === logId
      ? { ...l, tasks: [...l.tasks, { ...t, project_name: projectMap[projectId]?.name, project_color: projectMap[projectId]?.color }] }
      : l,
    ));
  };

  const handleAddLogNote = async (logId: string, text: string) => {
    if (!text.trim()) return;
    const n = await api.createLogNote(logId, { id: uid(), text: text.trim() });
    setLogs((prev) => prev.map((l) => l.id === logId ? { ...l, notes: [...l.notes, n] } : l));
  };

  const handleDeleteLog = async (id: string) => {
    await api.deleteLog(id);
    setLogs((prev) => prev.filter((l) => l.id !== id));
  };

  // ── Navigation ──────────────────────────────────────────────────────────
  const goProject = (id: string) => {
    window.history.pushState({}, '', `/tasks/project/${id}`);
    setSelectedProjectId(id); setView('tasks'); setStatusFilter('all');
  };
  const goView = (v: ViewId) => {
    window.history.pushState({}, '', VIEW_TO_PATH[v]);
    setView(v); setSelectedProjectId(null); setStatusFilter('all');
  };

  // ── Render ──────────────────────────────────────────────────────────────
  return (
    <div className="app">
      {projectModal !== null && (
        <ProjectModal
          initial={projectModal === 'new' ? null : projectModal as Project}
          onClose={() => setProjectModal(null)}
          onSave={handleSaveProject}
        />
      )}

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
            {view === 'logs'      && 'Daily Logs'}
            {view === 'ideas'     && 'Ideas'}
            {view === 'tasks' && <span>{filteredTasks.filter((t) => !t.done).length} pending</span>}
          </div>

          {view === 'tasks' && (
            <div className="filters">
              {(['all', 'pending', 'done'] as StatusFilter[]).map((f) => (
                <button
                  key={f}
                  className={`filter-btn ${statusFilter === f ? 'active' : ''}`}
                  onClick={() => setStatusFilter(f)}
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
              onSetStatusFilter={setStatusFilter}
              onToggle={handleToggleTask}
              onSaveEdit={handleSaveTaskEdit}
              onDelete={handleDeleteTask}
              onAdd={(text) => selectedProjectId && handleAddTask(selectedProjectId, text)}
              onReorder={handleReorderTasks}
            />
          )}

          {!loading && view === 'logs' && (
            <LogsView
              logs={logs} projects={projects}
              onToggleTask={handleToggleLogTask}
              onAddTask={handleAddLogTask}
              onAddNote={handleAddLogNote}
              onDelete={handleDeleteLog}
              onAddLog={handleAddLog}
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
  );
}
