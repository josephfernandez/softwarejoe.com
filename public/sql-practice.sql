-- Software Joe | 15 SQLite practice problems
-- https://softwarejoe.com/sql-practice/?utm_source=sql_worksheet&utm_medium=referral&utm_campaign=sql_practice
-- Open a new SQLite database. Run the setup, then fix each starter query.
-- Try the other datasets online to check your results.
CREATE TABLE orders (id INTEGER PRIMARY KEY, shop TEXT, job INTEGER, dollars INTEGER);
INSERT INTO orders VALUES
  (1, 'Oak', 42, 80),
  (2, 'Elm', 42, 120),
  (3, 'Oak', 77, 80);
CREATE TABLE pickups (id INTEGER PRIMARY KEY, shop TEXT, job INTEGER, place TEXT, state TEXT);
INSERT INTO pickups VALUES
  (1, 'Oak', 42, 'North', 'Ready'),
  (2, 'Oak', 42, 'South', 'Hold'),
  (3, 'Elm', 42, 'North', 'Ready'),
  (4, 'Elm', 90, 'West', 'Ready');

-- 1. Ready for pickup
-- Return id and place for pickups whose state is Ready. Sort by id, lowest first.
SELECT id, place
FROM pickups
WHERE state <> 'Hold'
ORDER BY id;

-- 2. Orders worth at least $80
-- Return id and dollars for every order worth $80 or more. Sort by id.
SELECT id, dollars FROM orders
WHERE dollars > 80
ORDER BY id;

-- 3. Unique pickup locations
-- List each place once for Ready pickups, in alphabetical order.
SELECT place FROM pickups
WHERE state = 'Ready'
ORDER BY place;

-- 4. The two largest orders
-- Return id and dollars for the two highest prices, largest first. If prices tie, put the smaller id first.
SELECT id, dollars FROM orders
ORDER BY dollars DESC, id DESC
LIMIT 2;

-- 5. Revenue by shop
-- Return shop and total dollars for each shop with orders. Sort by shop.
SELECT shop, SUM(DISTINCT dollars)
FROM orders GROUP BY shop
ORDER BY shop;

-- 6. Shops with repeat orders
-- Return shop and order count for shops with at least two orders. Sort by shop.
SELECT shop, COUNT(*) FROM orders
GROUP BY shop ORDER BY shop;

-- 7. Ready count, including zero
-- For each shop in pickups, return shop and the number of Ready pickups. Keep shops with zero ready. Sort by shop.
SELECT shop, COUNT(*) FROM pickups
WHERE state = 'Ready'
GROUP BY shop ORDER BY shop;

-- 8. Two shops share job 42
-- Match orders to pickups using shop and job. Return order id and pickup id for matches only. Sort by order id, then pickup id.
SELECT o.id, p.id FROM orders o
JOIN pickups p ON o.job = p.job
ORDER BY o.id, p.id;

-- 9. Orders without a pickup
-- Return only the id of each order without a matching pickup. Sort by order id.
SELECT id FROM orders
WHERE job NOT IN (SELECT job FROM pickups)
ORDER BY id;

-- 10. Keep every order
-- Return order id and matching Ready pickup id. Include a single NULL for an order with no Ready pickup. Sort by order id, then pickup id.
SELECT o.id, p.id FROM orders o
LEFT JOIN pickups p ON o.shop = p.shop AND o.job = p.job
WHERE p.state = 'Ready'
ORDER BY o.id, p.id;

-- 11. Count pickups per order
-- Return every order id and its pickup count across all states. Include zero. Sort by order id.
SELECT o.id, COUNT(*) FROM orders o
LEFT JOIN pickups p ON o.shop = p.shop AND o.job = p.job
GROUP BY o.id ORDER BY o.id;

-- 12. Pickups without an order
-- Find each pickup without a matching order. Return pickup id and shop. Sort by pickup id.
SELECT id, shop FROM pickups
WHERE job NOT IN (SELECT job FROM orders)
ORDER BY id;

-- 13. Running revenue
-- Return id and the running sum of dollars within each shop, in id order. Sort the final rows by id.
SELECT id, SUM(dollars) OVER (ORDER BY id)
FROM orders ORDER BY id;

-- 14. Rank prices within each shop
-- Return id and price rank within the shop, highest price first. Equal prices share a rank. Leave no gaps. Sort output by id.
SELECT id, ROW_NUMBER() OVER (
  PARTITION BY shop ORDER BY dollars DESC)
FROM orders ORDER BY id;

-- 15. A correct total by accident
-- Return one row with total order dollars and the number of pickups matching an order. Count each order once even if it has several pickups or none.
SELECT SUM(o.dollars), COUNT(p.id)
FROM orders o JOIN pickups p
  ON o.shop = p.shop AND o.job = p.job;
