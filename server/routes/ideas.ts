import { Router, Request, Response } from 'express';
import { all, get, run } from '../db';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.json(all('SELECT * FROM ideas ORDER BY sort_order'));
});

router.post('/', (req: Request, res: Response) => {
  const { id, text } = req.body as { id: string; text: string };
  const maxRow = get<{ m: number }>('SELECT MAX(sort_order) as m FROM ideas');
  const maxOrder = maxRow?.m ?? 0;
  run('INSERT INTO ideas (id, text, done, sort_order) VALUES (?, ?, 0, ?)', [id, text, maxOrder + 1]);
  res.json(get('SELECT * FROM ideas WHERE id = ?', [id]));
});

router.patch('/:id', (req: Request, res: Response) => {
  const { done, text } = req.body as { done?: boolean; text?: string };
  if (done !== undefined) run('UPDATE ideas SET done = ? WHERE id = ?', [done ? 1 : 0, req.params.id]);
  if (text !== undefined) run('UPDATE ideas SET text = ? WHERE id = ?', [text, req.params.id]);
  res.json(get('SELECT * FROM ideas WHERE id = ?', [req.params.id]));
});

router.delete('/:id', (req: Request, res: Response) => {
  run('DELETE FROM ideas WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

export default router;
