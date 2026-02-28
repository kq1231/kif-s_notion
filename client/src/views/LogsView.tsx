import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Checkbox } from '../components/Checkbox';
import { AddRow } from '../components/AddRow';
import type { DailyLog, LogTask, Project } from '../types';

interface LogEntryProps {
  log: DailyLog;
  projects: Project[];
  onToggleTask: (task: LogTask) => void;
  onAddTask: (text: string, projectId: string) => void;
  onAddNote: (text: string) => void;
  onDelete: () => void;
}

function LogEntry({ log, projects, onToggleTask, onAddTask, onAddNote, onDelete }: LogEntryProps) {
  const [taskText, setTaskText]     = useState('');
  const [noteText, setNoteText]     = useState('');
  const [taskProject, setTaskProject] = useState('');

  return (
    <div className="log-entry">
      <div className="log-date-header">
        {log.date_label}
        <button className="icon-btn danger" style={{ marginLeft: 'auto' }} onClick={onDelete}>
          <Trash2 size={13} />
        </button>
      </div>

      {log.tasks.map((task) => (
        <div key={task.id} className="task-item">
          <Checkbox checked={!!task.done} onChange={() => onToggleTask(task)} />
          <span className={`task-text ${task.done ? 'striked' : ''}`}>{task.text}</span>
          {task.project_color && (
            <span
              className="task-tag"
              style={{ background: task.project_color + '22', color: task.project_color, border: `1px solid ${task.project_color}44` }}
            >
              {task.project_name}
            </span>
          )}
        </div>
      ))}

      {log.notes.map((note) => (
        <div key={note.id} className="log-note">{note.text}</div>
      ))}

      {/* Add task row with project picker */}
      <div className="add-row" style={{ marginTop: 8 }}>
        <select
          value={taskProject}
          onChange={(e) => setTaskProject(e.target.value)}
          style={{ background: 'var(--surface2)', border: '1px solid var(--border)', color: 'var(--muted)', borderRadius: 8, padding: '7px 10px', fontSize: 12, fontFamily: 'JetBrains Mono', outline: 'none' }}
        >
          <option value="">No project</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <input
          className="add-input"
          placeholder="Add task to this log..."
          value={taskText}
          onChange={(e) => setTaskText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { onAddTask(taskText, taskProject); setTaskText(''); } }}
        />
        <button className="add-btn" onClick={() => { onAddTask(taskText, taskProject); setTaskText(''); }}>+</button>
      </div>

      {/* Add note row */}
      <div className="add-row">
        <input
          className="add-input"
          placeholder="Add note..."
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { onAddNote(noteText); setNoteText(''); } }}
        />
        <button className="add-btn" onClick={() => { onAddNote(noteText); setNoteText(''); }}>Note</button>
      </div>
    </div>
  );
}

interface LogsViewProps {
  logs: DailyLog[];
  projects: Project[];
  onToggleTask: (logId: string, task: LogTask) => void;
  onAddTask: (logId: string, text: string, projectId: string) => void;
  onAddNote: (logId: string, text: string) => void;
  onDelete: (id: string) => void;
  onAddLog: (dateLabel: string) => void;
}

export function LogsView({ logs, projects, onToggleTask, onAddTask, onAddNote, onDelete, onAddLog }: LogsViewProps) {
  return (
    <>
      {logs.map((log) => (
        <LogEntry
          key={log.id}
          log={log}
          projects={projects}
          onToggleTask={(task) => onToggleTask(log.id, task)}
          onAddTask={(text, pid) => onAddTask(log.id, text, pid)}
          onAddNote={(text) => onAddNote(log.id, text)}
          onDelete={() => onDelete(log.id)}
        />
      ))}
      <AddRow placeholder="New log date (e.g. 28 February 2026)..." onAdd={onAddLog} buttonLabel="+ Log" />
    </>
  );
}
