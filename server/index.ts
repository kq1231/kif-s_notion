import express from 'express';
import cors from 'cors';
import { initDb } from './db';
import projectsRouter from './routes/projects';
import tasksRouter from './routes/tasks';
import logsRouter from './routes/logs';
import ideasRouter from './routes/ideas';

const app = express();
app.use(cors());
app.use(express.json());

initDb()
  .then(() => {
    app.use('/api/projects', projectsRouter);
    app.use('/api/tasks', tasksRouter);
    app.use('/api/logs', logsRouter);
    app.use('/api/ideas', ideasRouter);

    const PORT = 3001;
    app.listen(PORT, () => console.log(`Server ready on http://localhost:${PORT}`));
  })
  .catch((err: unknown) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });
