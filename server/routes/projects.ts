import { Router, Request, Response } from 'express';
import { all, get, run } from '../db';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  res.json(all('SELECT * FROM projects ORDER BY created_at'));
});

router.get('/:id', (req: Request, res: Response) => {
  const project = get('SELECT * FROM projects WHERE id = ?', [req.params.id]);
  if (!project) return res.status(404).json({ error: 'Not found' });
  res.json(project);
});

router.post('/', (req: Request, res: Response) => {
  const { id, name, color } = req.body as { id: string; name: string; color?: string };
  run('INSERT INTO projects (id, name, color) VALUES (?, ?, ?)', [id, name, color ?? '#888888']);
  res.json(get('SELECT * FROM projects WHERE id = ?', [id]));
});

router.patch('/:id', (req: Request, res: Response) => {
  const { name, color } = req.body as { name?: string; color?: string };
  if (name)  run('UPDATE projects SET name = ? WHERE id = ?',  [name,  req.params.id]);
  if (color) run('UPDATE projects SET color = ? WHERE id = ?', [color, req.params.id]);
  res.json(get('SELECT * FROM projects WHERE id = ?', [req.params.id]));
});

router.delete('/:id', (req: Request, res: Response) => {
  run('DELETE FROM projects WHERE id = ?', [req.params.id]);
  res.json({ success: true });
});

export default router;
