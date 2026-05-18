import express from 'express';
import cors from 'cors';
import { initDb } from './db';
import projectsRouter from './routes/projects';
import tasksRouter from './routes/tasks';
import ideasRouter from './routes/ideas';

const app = express();
app.use(cors());
app.use(express.json());

initDb()
  .then(() => {
    app.use('/api/projects', projectsRouter);
    app.use('/api/tasks', tasksRouter);
    app.use('/api/ideas', ideasRouter);

    const PORT = parseInt(process.env.PORT || '3001');
    app.listen(PORT, '127.0.0.1', () => console.log(`Server ready on http://127.0.0.1:${PORT}`));
  })
  .catch((err: unknown) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });
