import { useState, KeyboardEvent } from 'react';
import type { Project } from '../types';

const PALETTE = [
  '#5b8fa8','#c8a96e','#8fa85b','#a85b8f','#5ba87a',
  '#5a7a8f','#a8765b','#8f5b8f','#5b8f8f','#a85b5b',
];

interface ProjectModalProps {
  onClose: () => void;
  onSave: (data: Pick<Project, 'name' | 'color'>) => void;
  initial?: Project | null;
}

export function ProjectModal({ onClose, onSave, initial }: ProjectModalProps) {
  const [name, setName]   = useState(initial?.name  ?? '');
  const [color, setColor] = useState(initial?.color ?? PALETTE[0]);

  const handleSave = () => {
    if (name.trim()) onSave({ name: name.trim(), color });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">{initial ? 'Edit Project' : 'New Project'}</div>

        <div className="field">
          <label>Name</label>
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && handleSave()}
            placeholder="Project name..."
          />
        </div>

        <div className="field">
          <label>Color</label>
          <div className="color-row">
            {PALETTE.map((c) => (
              <div
                key={c}
                className={`color-swatch ${color === c ? 'selected' : ''}`}
                style={{ background: c }}
                onClick={() => setColor(c)}
              />
            ))}
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>
            {initial ? 'Save' : 'Create'}
          </button>
        </div>
      </div>
    </div>
  );
}
