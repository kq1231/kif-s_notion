import { useState, useEffect, useRef } from 'react';
import { Search, X, ArrowUp, ArrowDown, CornerDownLeft } from 'lucide-react';
import type { Task, Project, Idea } from '../types';

interface SearchModalProps {
  isOpen: boolean;
  tasks: Task[];
  projects: Project[];
  ideas: Idea[];
  onClose: () => void;
  onSelectTask: (task: Task) => void;
  onSelectProject: (project: Project) => void;
  onSelectIdea: (idea: Idea) => void;
}

export function SearchModal({
  isOpen,
  tasks,
  projects,
  ideas,
  onClose,
  onSelectTask,
  onSelectProject,
  onSelectIdea,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Array<{ type: string; item: any; id: string }>>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKey);
      document.body.style.overflow = 'hidden';
      setTimeout(() => inputRef.current?.focus(), 10);
    }
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const q = query.toLowerCase();
    const matches: Array<{ type: string; item: any; id: string }> = [];

    tasks.forEach((t) => {
      if (t.text.toLowerCase().includes(q)) {
        matches.push({ type: 'task', item: t, id: t.id });
      }
    });

    projects.forEach((p) => {
      if (p.name.toLowerCase().includes(q)) {
        matches.push({ type: 'project', item: p, id: p.id });
      }
    });

    ideas.forEach((i) => {
      if (i.text.toLowerCase().includes(q)) {
        matches.push({ type: 'idea', item: i, id: i.id });
      }
    });

    setResults(matches.slice(0, 10));
    setSelectedIndex(0);
  }, [query, tasks, projects, ideas]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      setSelectedIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      const result = results[selectedIndex];
      if (result.type === 'task') onSelectTask(result.item);
      if (result.type === 'project') onSelectProject(result.item);
      if (result.type === 'idea') onSelectIdea(result.item);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="search-modal">
        <div className="search-input-wrap">
          <Search size={16} className="search-icon" />
          <input
            ref={inputRef}
            type="text"
            className="search-input"
            placeholder="Search tasks, projects, ideas..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button className="search-close" onClick={onClose}>
            <X size={16} />
          </button>
        </div>

        {results.length > 0 && (
          <div className="search-results">
            {results.map((result, idx) => (
              <div
                key={result.id}
                className={`search-result ${idx === selectedIndex ? 'selected' : ''}`}
                onClick={() => {
                  if (result.type === 'task') onSelectTask(result.item);
                  if (result.type === 'project') onSelectProject(result.item);
                  if (result.type === 'idea') onSelectIdea(result.item);
                  onClose();
                }}
              >
                <span className="search-result-type">
                  {result.type === 'task' && '📋'}
                  {result.type === 'project' && '📁'}
                  {result.type === 'idea' && '💡'}
                </span>
                <span className="search-result-text">
                  {result.item.text || result.item.name}
                </span>
              </div>
            ))}
          </div>
        )}

        {query && results.length === 0 && (
          <div className="search-empty">No results found</div>
        )}

        <div className="search-hints">
          <span><ArrowUp size={12} /> <ArrowDown size={12} /> Navigate</span>
          <span><CornerDownLeft size={12} /> Select</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
}
