import type { Project, Task } from '../types';

interface ProjectsViewProps {
  projects: Project[];
  tasks: Task[];
  onGoProject: (id: string) => void;
  onNewProject: () => void;
}

export function ProjectsView({ projects, tasks, onGoProject, onNewProject }: ProjectsViewProps) {
  return (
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
  );
}
