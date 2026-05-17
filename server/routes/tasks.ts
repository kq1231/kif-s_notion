import { Router, Request, Response } from 'express';
import { all, get, run } from '../db';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const { status, project } = req.query as { status?: string; project?: string };
  let query = `SELECT t.*, p.name as project_name, p.color as project_color
               FROM tasks t JOIN projects p ON t.project_id = p.id WHERE 1=1`;
  const params: unknown[] = [];
  if (status === 'done')    query += ' AND t.done = 1';
  if (status === 'pending') query += ' AND t.done = 0';
  if (project)              { query += ' AND t.project_id = ?'; params.push(project); }
  query += ' ORDER BY t.project_id, t.sort_order';
  res.json(all(query, params));
});

router.get('/project/:projectId', (req: Request, res: Response) => {
  res.json(all('SELECT * FROM tasks WHERE project_id = ? ORDER BY sort_order', [req.params.projectId]));
});

router.post('/', (req: Request, res: Response) => {
  const { id, project_id, text } = req.body as { id: string; project_id: string; text: string };
  const maxRow = get<{ m: number }>('SELECT MAX(sort_order) as m FROM tasks WHERE project_id = ?', [project_id]);
  const maxOrder = maxRow?.m ?? 0;
  run('INSERT INTO tasks (id, project_id, text, done, sort_order) VALUES (?, ?, ?, 0, ?)', [id, project_id, text, maxOrder + 1]);
  res.json(get('SELECT * FROM tasks WHERE id = ?', [id]));
});

router.patch('/:id', (req: Request, res: Response) => {
  const { done, text, sort_order, description } = req.body as { done?: boolean; text?: string; sort_order?: number; description?: string | null };
  if (done !== undefined) {
    const doneVal = done ? 1 : 0;
    const completedAt = done ? "datetime('now')" : 'NULL';
    run(`UPDATE tasks SET done = ?, updated_at = datetime('now'), completed_at = ${completedAt} WHERE id = ?`, [doneVal, req.params.id]);
  }
  if (text !== undefined)         run("UPDATE tasks SET text = ?, updated_at = datetime('now') WHERE id = ?", [text, req.params.id]);
  if (sort_order !== undefined)   run("UPDATE tasks SET sort_order = ? WHERE id = ?", [sort_order, req.params.id]);
  if (description !== undefined)  run("UPDATE tasks SET description = ?, updated_at = datetime('now') WHERE id = ?", [description ?? null, req.params.id]);
  res.json(get('SELECT * FROM tasks WHERE id = ?', [req.params.id]));
});

router.delete('/:id', (req: Request, res: Response) => {
  run('DELETE FROM tasks WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

export default router;
