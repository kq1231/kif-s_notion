import { useState, useEffect, useRef, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import { X, Calendar, CheckSquare, Square } from 'lucide-react';
import type { Task } from '../types';
import { formatDate } from '../utils/dateUtils';

interface TaskDetailModalProps {
  task: Task;
  onClose: () => void;
  onToggle: () => void;
  onSaveEdit: (newText: string) => void;
  onSaveDescription: (description: string | null) => void;
}

export function TaskDetailModal({ task, onClose, onToggle, onSaveEdit, onSaveDescription }: TaskDetailModalProps) {
  const [titleText, setTitleText]   = useState(task.text);
  const [descText, setDescText]     = useState(task.description ?? '');
  const [editingTitle, setEditingTitle] = useState(false);
  const titleRef = useRef<HTMLTextAreaElement>(null);
  const descRef  = useRef<HTMLTextAreaElement>(null);

  // Sync if task changes externally
  useEffect(() => { setTitleText(task.text); }, [task.text]);
  useEffect(() => { setDescText(task.description ?? ''); }, [task.description]);

  // Auto-resize title textarea
  useEffect(() => {
    if (editingTitle && titleRef.current) {
      const el = titleRef.current;
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  }, [editingTitle]);

  // Auto-resize desc textarea
  useEffect(() => {
    if (descRef.current) {
      const el = descRef.current;
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }
  }, [descText]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose]);

  const handleTitleSave = () => {
    if (titleText.trim() && titleText.trim() !== task.text) {
      onSaveEdit(titleText.trim());
    }
    setEditingTitle(false);
  };

  const handleDescBlur = useCallback(() => {
    const trimmed = descText.trim() || null;
    onSaveDescription(trimmed);
  }, [descText, onSaveDescription]);

  return (
    <div className="task-detail-overlay" onClick={onClose}>
      <div className="task-detail-modal" onClick={(e) => e.stopPropagation()}>

        {/* MARK: - Header */}
        <div className="task-detail-header">
          <button
            className="task-detail-done-btn"
            onClick={onToggle}
            title={task.done ? 'Mark pending' : 'Mark done'}
          >
            {task.done
              ? <CheckSquare size={20} className="done-icon checked" />
              : <Square size={20} className="done-icon" />}
          </button>

          {editingTitle ? (
            <textarea
              ref={titleRef}
              className="task-detail-title-input"
              value={titleText}
              onChange={(e) => {
                setTitleText(e.target.value);
                e.target.style.height = 'auto';
                e.target.style.height = `${e.target.scrollHeight}px`;
              }}
              onBlur={handleTitleSave}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleTitleSave(); }
                if (e.key === 'Escape') { setTitleText(task.text); setEditingTitle(false); }
              }}
            />
          ) : (
            <h2
              className={`task-detail-title ${task.done ? 'striked' : ''}`}
              onDoubleClick={() => setEditingTitle(true)}
              title="Double-click to edit"
            >
              {task.text}
            </h2>
          )}

          <button className="icon-btn task-detail-close" onClick={onClose} title="Close">
            <X size={16} />
          </button>
        </div>

        {/* MARK: - Meta */}
        <div className="task-detail-meta">
          <span className={`task-tag ${task.done ? 'tag-done' : 'tag-pending'}`}>
            {task.done ? 'done' : 'todo'}
          </span>
          {task.project_name && task.project_color && (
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
          <span className="task-detail-date">
            <Calendar size={11} />
            {task.done && task.completed_at
              ? `Completed ${formatDate(task.completed_at)}`
              : `Added ${formatDate(task.created_at)}`}
          </span>
        </div>

        {/* MARK: - Description Split */}
        <div className="task-detail-body">
          <div className="task-detail-split">
            <div className="task-desc-editor">
              <div className="task-desc-label">Description · Markdown</div>
              <textarea
                ref={descRef}
                className="task-desc-textarea task-detail-desc-textarea"
                placeholder="Add a description...&#10;&#10;Supports **bold**, *italic*, `code`, tables, lists, and more."
                value={descText}
                onChange={(e) => {
                  setDescText(e.target.value);
                  e.target.style.height = 'auto';
                  e.target.style.height = `${e.target.scrollHeight}px`;
                }}
                onBlur={handleDescBlur}
              />
            </div>
            <div className="task-desc-preview">
              <div className="task-desc-label">Preview</div>
              <div className="task-desc-rendered task-detail-rendered">
                {descText.trim()
                  ? <ReactMarkdown>{descText}</ReactMarkdown>
                  : <span className="task-desc-empty">Nothing to preview yet.</span>
                }
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
