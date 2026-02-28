import { Router, Request, Response } from 'express';
import { all, get, run } from '../db';

interface LogRow { id: string; date_label: string; sort_order: number; created_at: string; }

function buildLog(log: LogRow) {
  const tasks = all(
    `SELECT lt.*, p.name as project_name, p.color as project_color
     FROM log_tasks lt LEFT JOIN projects p ON lt.project_id = p.id
     WHERE lt.log_id = ? ORDER BY lt.sort_order`,
    [log.id],
  );
  const notes = all('SELECT * FROM log_notes WHERE log_id = ? ORDER BY sort_order', [log.id]);
  return { ...log, tasks, notes };
}

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  const logs = all<LogRow>('SELECT * FROM daily_logs ORDER BY sort_order');
  res.json(logs.map(buildLog));
});

router.post('/', (req: Request, res: Response) => {
  const { id, date_label } = req.body as { id: string; date_label: string };
  const maxRow = get<{ m: number }>('SELECT MAX(sort_order) as m FROM daily_logs');
  const maxOrder = maxRow?.m ?? 0;
  run('INSERT INTO daily_logs (id, date_label, sort_order) VALUES (?, ?, ?)', [id, date_label, maxOrder + 1]);
  res.json(buildLog(get<LogRow>('SELECT * FROM daily_logs WHERE id = ?', [id])!));
});

router.post('/:logId/tasks', (req: Request, res: Response) => {
  const { id, project_id, text } = req.body as { id: string; project_id?: string; text: string };
  const maxRow = get<{ m: number }>('SELECT MAX(sort_order) as m FROM log_tasks WHERE log_id = ?', [req.params.logId]);
  const maxOrder = maxRow?.m ?? 0;
  run('INSERT INTO log_tasks (id, log_id, project_id, text, done, sort_order) VALUES (?, ?, ?, ?, 0, ?)',
    [id, req.params.logId, project_id ?? null, text, maxOrder + 1]);
  res.json(get('SELECT * FROM log_tasks WHERE id = ?', [id]));
});

router.patch('/tasks/:id', (req: Request, res: Response) => {
  const { done, text } = req.body as { done?: boolean; text?: string };
  if (done !== undefined) run('UPDATE log_tasks SET done = ? WHERE id = ?', [done ? 1 : 0, req.params.id]);
  if (text !== undefined) run('UPDATE log_tasks SET text = ? WHERE id = ?', [text, req.params.id]);
  res.json(get('SELECT * FROM log_tasks WHERE id = ?', [req.params.id]));
});

router.post('/:logId/notes', (req: Request, res: Response) => {
  const { id, text } = req.body as { id: string; text: string };
  const maxRow = get<{ m: number }>('SELECT MAX(sort_order) as m FROM log_notes WHERE log_id = ?', [req.params.logId]);
  const maxOrder = maxRow?.m ?? 0;
  run('INSERT INTO log_notes (id, log_id, text, sort_order) VALUES (?, ?, ?, ?)', [id, req.params.logId, text, maxOrder + 1]);
  res.json(get('SELECT * FROM log_notes WHERE id = ?', [id]));
});

router.delete('/:id', (req: Request, res: Response) => {
  run('DELETE FROM daily_logs WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

export default router;
