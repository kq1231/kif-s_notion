import Fuse from 'fuse.js';
import type { Task, Project, Idea } from '../types';

type SearchableItem = 
  | { type: 'task'; item: Task }
  | { type: 'project'; item: Project }
  | { type: 'idea'; item: Idea };

export function fuzzySearch(items: SearchableItem[], query: string): SearchableItem[] {
  const fuse = new Fuse(items, {
    keys: ['item.text', 'item.name'],
    threshold: 0.4,
    includeScore: true,
  });
  
  return fuse.search(query).map((r) => r.item);
}

export function formatSearchResults(items: SearchableItem[]): string {
  return items.map((item) => {
    if (item.type === 'task') {
      return `[${item.item.done ? 'x' : ' '}] ${item.item.text}`;
    }
    if (item.type === 'project') {
      return `📁 ${item.item.name}`;
    }
    if (item.type === 'idea') {
      return `💡 ${item.item.text}`;
    }
    return '';
  }).join('\n');
}
