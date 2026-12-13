-- Software Joe | SQL join visualizer | Fictional data
-- https://softwarejoe.com/sql-join-visualizer/
-- Run once in a fresh SQLite database.
CREATE TABLE orders (id INTEGER PRIMARY KEY, shop TEXT, job INTEGER);
CREATE TABLE pickups (id INTEGER PRIMARY KEY, shop TEXT, job INTEGER, place TEXT, state TEXT);
INSERT INTO orders VALUES
  (1, 'Oak', 42),
  (2, 'Elm', 42),
  (3, 'Oak', 77);
INSERT INTO pickups VALUES
  (1, 'Oak', 42, 'North', 'Ready'),
  (2, 'Oak', 42, 'South', 'Hold'),
  (3, 'Elm', 42, 'North', 'Ready'),
  (4, 'Elm', 90, 'West', 'Ready');
