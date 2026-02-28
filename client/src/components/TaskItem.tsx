import { useState, KeyboardEvent, useRef, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Pencil, Trash2, GripVertical, Check } from 'lucide-react';
import { Checkbox } from './Checkbox';
import type { Task } from '../types';

interface TaskItemProps {
  task: Task;
  showProject?: boolean;
  onToggle: () => void;
  onSaveEdit: (newText: string) => void;
  onDelete: () => void;
}

export function TaskItem({ task, showProject = false, onToggle, onSaveEdit, onDelete }: TaskItemProps) {
  const [editing, setEditing]   = useState(false);
  const [editText, setEditText] = useState(task.text);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea on mount and content change
  useEffect(() => {
    if (editing && textareaRef.current) {
      const el = textareaRef.current;
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  }, [editing]);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleSave = () => {
    if (editText.trim()) {
      onSaveEdit(editText.trim());
    }
    setEditing(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    }
    if (e.key === 'Escape') {
      setEditText(task.text);
      setEditing(false);
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`task-item ${isDragging ? 'dragging' : ''}`}
    >
      {/* Drag handle — only visible on hover via CSS */}
      <span className="drag-handle" {...attributes} {...listeners}>
        <GripVertical size={14} />
      </span>

      <Checkbox checked={!!task.done} onChange={onToggle} />

      {editing ? (
        <textarea
          ref={textareaRef}
          className="inline-textarea"
          value={editText}
          onChange={(e) => {
            setEditText(e.target.value);
            // Auto-resize as user types
            e.target.style.height = 'auto';
            e.target.style.height = `${e.target.scrollHeight}px`;
          }}
          onBlur={handleSave}
          onKeyDown={handleKeyDown}
        />
      ) : (
        <span className={`task-text ${task.done ? 'striked' : ''}`}>{task.text}</span>
      )}

      {showProject && task.project_color && (
        <span
          className="task-tag"
          style={{
            background: task.project_color + '22',
            color: task.project_color,
            border: `1px solid ${task.project_color}44`,
          }}
        >
          {task.project_name}
        </span>
      )}

      <span className={`task-tag ${task.done ? 'tag-done' : 'tag-pending'}`}>
        {task.done ? 'done' : 'todo'}
      </span>

      <div className="task-actions">
        {editing ? (
          <button className="icon-btn" onClick={handleSave} title="Save">
            <Check size={13} />
          </button>
        ) : (
          <button
            className="icon-btn"
            onClick={() => { setEditText(task.text); setEditing(true); }}
            title="Edit"
          >
            <Pencil size={13} />
          </button>
        )}
        <button className="icon-btn danger" onClick={onDelete} title="Delete">
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
}
