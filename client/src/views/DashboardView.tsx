import type { Project, Task, Idea } from '../types';

interface DashboardViewProps {
  projects: Project[];
  tasks: Task[];
  ideas: Idea[];
  onGoProject: (id: string) => void;
  onNewProject: () => void;
}

export function DashboardView({ projects, tasks, ideas, onGoProject, onNewProject }: DashboardViewProps) {
  const totalDone    = tasks.filter((t) => t.done).length;
  const totalPending = tasks.length - totalDone;

  return (
    <>
      <div className="stat-chips">
        <div className="stat-chip"><span className="val">{tasks.length}</span><span className="lbl">Total Tasks</span></div>
        <div className="stat-chip"><span className="val" style={{ color: 'var(--done-text)' }}>{totalDone}</span><span className="lbl">Completed</span></div>
        <div className="stat-chip"><span className="val" style={{ color: 'var(--pending-text)' }}>{totalPending}</span><span className="lbl">Pending</span></div>
        <div className="stat-chip"><span className="val" style={{ color: 'var(--idea-text)' }}>{ideas.filter((i) => !i.done).length}</span><span className="lbl">Ideas</span></div>
        <div className="stat-chip"><span className="val">{projects.length}</span><span className="lbl">Projects</span></div>
      </div>

      <div className="projects-grid">
        {projects.map((p) => {
          const pts  = tasks.filter((t) => t.project_id === p.id);
          const done = pts.filter((t) => t.done).length;
          const pct  = pts.length ? Math.round((done / pts.length) * 100) : 0;
          return (
            <div key={p.id} className="project-card" onClick={() => onGoProject(p.id)}>
              <div className="project-card-title" style={{ color: p.color }}>{p.name}</div>
              <div className="project-progress-bar">
                <div className="project-progress-fill" style={{ width: `${pct}%`, background: p.color }} />
              </div>
              <div className="project-meta"><span>{done}/{pts.length} tasks</span><span>{pct}%</span></div>
            </div>
          );
        })}
        <div
          className="project-card"
          style={{ border: '1px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', fontSize: 13 }}
          onClick={onNewProject}
        >
          + New Project
        </div>
      </div>
    </>
  );
}
