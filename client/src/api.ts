import type { Project, Task, DailyLog, LogTask, LogNote, Idea } from './types';

const BASE = '/api';

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return res.json() as Promise<T>;
}

export const api = {
  // Projects
  getProjects:     ()                      => req<Project[]>('GET',    '/projects'),
  createProject:   (data: Partial<Project>)=> req<Project> ('POST',   '/projects', data),
  updateProject:   (id: string, data: Partial<Project>) => req<Project>('PATCH', `/projects/${id}`, data),
  deleteProject:   (id: string)            => req<{ success: boolean }>('DELETE', `/projects/${id}`),

  // Tasks
  getTasks: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return req<Task[]>('GET', `/tasks${qs ? '?' + qs : ''}`);
  },
  createTask:  (data: Partial<Task>)                 => req<Task>('POST',   '/tasks', data),
  updateTask:  (id: string, data: Partial<Task>)     => req<Task>('PATCH',  `/tasks/${id}`, data),
  deleteTask:  (id: string)                          => req<{ success: boolean }>('DELETE', `/tasks/${id}`),

  // Logs
  getLogs:        ()                                 => req<DailyLog[]>('GET',  '/logs'),
  createLog:      (data: Partial<DailyLog>)          => req<DailyLog> ('POST', '/logs', data),
  createLogTask:  (logId: string, data: Partial<LogTask>) => req<LogTask>('POST', `/logs/${logId}/tasks`, data),
  updateLogTask:  (id: string, data: Partial<LogTask>)    => req<LogTask>('PATCH', `/logs/tasks/${id}`, data),
  createLogNote:  (logId: string, data: Partial<LogNote>) => req<LogNote>('POST', `/logs/${logId}/notes`, data),
  deleteLog:      (id: string)                       => req<{ success: boolean }>('DELETE', `/logs/${id}`),

  // Ideas
  getIdeas:    ()                                    => req<Idea[]>('GET',    '/ideas'),
  createIdea:  (data: Partial<Idea>)                 => req<Idea>  ('POST',   '/ideas', data),
  updateIdea:  (id: string, data: Partial<Idea>)     => req<Idea>  ('PATCH',  `/ideas/${id}`, data),
  deleteIdea:  (id: string)                          => req<{ success: boolean }>('DELETE', `/ideas/${id}`),
};
