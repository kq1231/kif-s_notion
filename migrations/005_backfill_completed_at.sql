-- Backfill completed_at for tasks that are done but have no completed_at
UPDATE tasks SET completed_at = updated_at WHERE done = 1 AND completed_at IS NULL;
