export interface Project {
  id: string;
  name: string;
  color: string;
  created_at: string;
}

export interface Task {
  id: string;
  project_id: string;
  text: string;
  done: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  description: string | null;
  project_name?: string;
  project_color?: string;
}

export interface LogTask {
  id: string;
  log_id: string;
  project_id: string | null;
  text: string;
  done: number;
  sort_order: number;
  project_name?: string;
  project_color?: string;
}

export interface LogNote {
  id: string;
  log_id: string;
  text: string;
  sort_order: number;
}

export interface DailyLog {
  id: string;
  date_label: string;
  sort_order: number;
  created_at: string;
  tasks: LogTask[];
  notes: LogNote[];
}

export interface Idea {
  id: string;
  text: string;
  done: number;
  sort_order: number;
  created_at: string;
}

export type ViewId = 'dashboard' | 'projects' | 'tasks' | 'ideas';
export type StatusFilter = 'all' | 'pending' | 'done';
