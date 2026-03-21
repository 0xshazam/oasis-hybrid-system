-- Default Moroccan monitoring locations pre-seeded for the Oasis Digital Twin
-- Only ONE location is active at a time — the scheduler focuses on it every 5s.
-- The UI Location Switcher calls PUT /api/locations/{id}/activate to change it.

INSERT INTO locations (name, latitude, longitude, active, created_at)
SELECT 'Ouarzazate', 30.9189, -6.8934, true, NOW()
WHERE NOT EXISTS (SELECT 1 FROM locations WHERE name = 'Ouarzazate');

INSERT INTO locations (name, latitude, longitude, active, created_at)
SELECT 'Errachidia', 31.9314, -4.4249, false, NOW()
WHERE NOT EXISTS (SELECT 1 FROM locations WHERE name = 'Errachidia');

INSERT INTO locations (name, latitude, longitude, active, created_at)
SELECT 'Zagora', 30.3315, -5.8381, false, NOW()
WHERE NOT EXISTS (SELECT 1 FROM locations WHERE name = 'Zagora');

INSERT INTO locations (name, latitude, longitude, active, created_at)
SELECT 'Midelt', 32.6848, -4.7340, false, NOW()
WHERE NOT EXISTS (SELECT 1 FROM locations WHERE name = 'Midelt');
