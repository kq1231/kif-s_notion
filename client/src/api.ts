import type { Project, Task, Idea } from './types';

const BASE = `${import.meta.env.BASE_URL}api`.replace(/\/+/g, '/').replace(':/', '://');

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

  // Ideas
  getIdeas:    ()                                    => req<Idea[]>('GET',    '/ideas'),
  createIdea:  (data: Partial<Idea>)                 => req<Idea>  ('POST',   '/ideas', data),
  updateIdea:  (id: string, data: Partial<Idea>)     => req<Idea>  ('PATCH',  `/ideas/${id}`, data),
  deleteIdea:  (id: string)                          => req<{ success: boolean }>('DELETE', `/ideas/${id}`),
};
