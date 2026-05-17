import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';

const DB_PATH        = path.join(__dirname, '..', 'workspace.db');
const MIGRATIONS_DIR = path.join(__dirname, '..', 'migrations');

async function main(): Promise<void> {
  const SQL = await initSqlJs();

  let db;
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run('PRAGMA foreign_keys = ON');

  // Create migrations tracking table if it doesn't exist
  db.run(`CREATE TABLE IF NOT EXISTS _migrations (
    filename TEXT PRIMARY KEY,
    applied_at TEXT DEFAULT (datetime('now'))
  )`);

  // Get already-applied migrations
  const applied = new Set<string>(
    (db.exec(`SELECT filename FROM _migrations`) ?? [])
      .flatMap((r) => r.values.map((v) => v[0] as string))
  );

  const files = fs.readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    if (applied.has(file)) {
      console.log(`Skipping (already applied): ${file}`);
      continue;
    }
    console.log(`Running migration: ${file}`);
    const sql = fs.readFileSync(path.join(MIGRATIONS_DIR, file), 'utf8');
    try {
      db.run(sql);
      console.log(`  done`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      // Treat "duplicate column" as already applied — column exists from a prior run
      if (msg.includes('duplicate column name') || msg.includes('already exists')) {
        console.log(`  skipped (already applied): ${msg}`);
      } else {
        throw err;
      }
    }
    // Record as applied regardless — prevents retry on next run
    db.run(`INSERT OR IGNORE INTO _migrations (filename) VALUES (?)`, [file]);
  }

  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
  db.close();

  console.log('\nMigration complete! workspace.db is ready.');
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
