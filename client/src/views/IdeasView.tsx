import { Trash2 } from 'lucide-react';
import { Checkbox } from '../components/Checkbox';
import { AddRow } from '../components/AddRow';
import type { Idea } from '../types';

interface IdeasViewProps {
  ideas: Idea[];
  onToggle: (idea: Idea) => void;
  onDelete: (id: string) => void;
  onAdd: (text: string) => void;
}

export function IdeasView({ ideas, onToggle, onDelete, onAdd }: IdeasViewProps) {
  return (
    <>
      <div style={{ marginBottom: 16, fontSize: 12, color: 'var(--muted)', fontFamily: 'JetBrains Mono' }}>
        {ideas.filter((i) => !i.done).length} active · {ideas.filter((i) => i.done).length} shipped
      </div>

      <div className="ideas-grid">
        {ideas.map((idea) => (
          <div key={idea.id} className="idea-card" style={{ opacity: idea.done ? 0.5 : 1 }}>
            <div className="idea-pill">{idea.done ? 'shipped' : 'idea'}</div>
            <div style={{ fontSize: 13, lineHeight: 1.5, textDecoration: idea.done ? 'line-through' : 'none', color: idea.done ? 'var(--muted)' : 'var(--text)', flex: 1 }}>
              {idea.text}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10 }}>
              <button className="icon-btn danger" style={{ opacity: 1 }} onClick={() => onDelete(idea.id)}>
                <Trash2 size={13} />
              </button>
              <Checkbox checked={!!idea.done} onChange={() => onToggle(idea)} />
            </div>
          </div>
        ))}

        <div style={{ background: 'var(--surface2)', border: '1px dashed var(--border)', borderRadius: 10, padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <AddRow placeholder="New idea..." onAdd={onAdd} buttonLabel="Add" />
        </div>
      </div>
    </>
  );
}
