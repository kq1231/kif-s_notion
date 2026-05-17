-- AES Strategy: Tasks scheduled after each prayer time
ALTER TABLE tasks ADD COLUMN after_salah TEXT; -- 'fajr', 'dhuhr', 'asr', 'maghrib', 'isha', or NULL
