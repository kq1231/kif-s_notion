# Kif's Notion

A small Notion-style workspace for projects, tasks and ideas. It runs on your own computer and keeps everything in one SQLite file.

- **Dashboard:** every project with its progress.
- **Tasks:** drag to reorder, filter by status, and open one to write a description in Markdown.
- **Ideas:** a separate place for things that aren't tasks yet.
- **Search:** press `Ctrl+K` or `Cmd+K` anywhere. It forgives typos.

## Run it

```bash
npm install
cd client && npm install && cd ..
npm run migrate
npm run dev
```

Then open http://127.0.0.1:5173. Run `npm run migrate` only once, since it creates the database file.

## How it's built

| Part | Made with |
| :-- | :-- |
| `client/` | React, TypeScript, Vite, dnd-kit for dragging, Fuse.js for search |
| `server/` | Express and sql.js, on port 3001 |
| `migrations/` | The database, as plain SQL files |

There is no sign-in, and the server listens only on your own machine.
