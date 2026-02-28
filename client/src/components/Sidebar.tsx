import { LayoutDashboard, FolderOpen, CheckSquare, BookOpen, Lightbulb, Plus } from 'lucide-react';
import type { Project, Task, Idea, ViewId } from '../types';

interface SidebarProps {
  view: ViewId;
  selectedProjectId: string | null;
  projects: Project[];
  tasks: Task[];
  ideas: Idea[];
  totalPending: number;
  onGoView: (v: ViewId) => void;
  onGoProject: (id: string) => void;
  onNewProject: () => void;
}

const NAV_ITEMS: { id: ViewId; label: string; Icon: React.ElementType }[] = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard },
  { id: 'projects',  label: 'Projects',  Icon: FolderOpen },
  { id: 'tasks',     label: 'All Tasks', Icon: CheckSquare },
  { id: 'logs',      label: 'Daily Logs',Icon: BookOpen },
  { id: 'ideas',     label: 'Ideas',     Icon: Lightbulb },
];

export function Sidebar({
  view,
  selectedProjectId,
  projects,
  tasks,
  ideas,
  totalPending,
  onGoView,
  onGoProject,
  onNewProject,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        Kif's Workspace
        <span>Personal OS</span>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-title">Navigation</div>
        {NAV_ITEMS.map(({ id, label, Icon }) => (
          <div
            key={id}
            className={`sidebar-item ${view === id && !selectedProjectId ? 'active' : ''}`}
            onClick={() => onGoView(id)}
          >
            <Icon size={14} />
            {label}
            {id === 'tasks' && <span className="sidebar-badge">{totalPending}</span>}
            {id === 'ideas' && <span className="sidebar-badge">{ideas.filter((i) => !i.done).length}</span>}
          </div>
        ))}
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-title">Projects</div>
        {projects.map((p) => {
          const pending = tasks.filter((t) => t.project_id === p.id && !t.done).length;
          return (
            <div
              key={p.id}
              className={`sidebar-item ${selectedProjectId === p.id ? 'active' : ''}`}
              onClick={() => onGoProject(p.id)}
            >
              <span className="dot" style={{ background: p.color }} />
              {p.name}
              <span className="sidebar-badge">{pending}</span>
            </div>
          );
        })}
        <div className="sidebar-item" onClick={onNewProject} style={{ marginTop: 4 }}>
          <Plus size={14} style={{ color: 'var(--accent)' }} />
          <span style={{ color: 'var(--accent)', fontSize: 12 }}>New Project</span>
        </div>
      </div>
    </aside>
  );
}
