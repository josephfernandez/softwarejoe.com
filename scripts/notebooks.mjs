// Store the same notebooks on the website and in the public source tree.
import {pythonBook} from './python-book.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {schema} from '../src/lib/joins.mjs';
import {queries,match,prices,startPrices} from '../src/lib/join-totals.mjs';

const site='https://softwarejoe.com/';
function sqlBook(){
  const cells=[];
  const add=(cell_type,id,source)=>cells.push({cell_type,id,metadata:{},source,
      ...(cell_type==='code'?{outputs:[],execution_count:null}:{})});
  const md=(id,source)=>add('markdown',id,source);
  const code=(id,source)=>add('code',id,source);
  const lab=site+'sql-join-visualizer/?utm_source=sql_notebook&utm_medium=referral&utm_campaign=join_totals';
  md('start',`# Can the wrong SQL join give the right total?

**Joe Fernandez · [Software Joe](${lab}#join-totals)**

A sales report passes a spot check for $280. One order is missing and another was counted twice. Can you find the two orders before looking at the answer?

Run the cells in order in a Python 3 notebook. Everything happens in a temporary SQLite database. The three fictional orders have dollar values in whole dollars. Each order should count once even when it has no pickup. A pickup without an order contributes nothing.

[Trace each pair visually](${lab}&join=LEFT#lab) or start below. The links are optional. All code works offline in Jupyter with Python 3.9+.`);
  code('setup',`import sqlite3
from itertools import product

db = sqlite3.connect(":memory:")
db.executescript("""
${schema}
ALTER TABLE orders ADD COLUMN dollars INTEGER;
""")

original = (${startPrices.join(', ')})
def load(values):
    db.executemany("UPDATE orders SET dollars = ? WHERE id = ?",
                   [(price, i) for i, price in enumerate(values, start=1)])

def rows(sql):
    return db.execute(sql).fetchall()

load(original)
print("Orders (id, shop, job, dollars)", rows("SELECT * FROM orders ORDER BY id"))
print("Pickups (id, shop, job, place, state)", rows("SELECT * FROM pickups ORDER BY id"))`);
  md('first','## 1. Which order appears twice?\n\nTwo shops use order number 42. Even after checking the shop, one order has two matching pickup rows. Predict which order IDs appear before running the query.');
  code('pairs',`pairs = """
SELECT o.id, p.id, o.dollars
FROM orders o
JOIN pickups p ${match}
ORDER BY o.id, p.id
"""
print("Order ID, pickup ID, dollars")
for pair in rows(pairs):
    print(pair)`);
  md('second','## 2. Break a passing test\n\nCompare the report with the sum of the three order amounts. Predict what happens to each total if you change only order 3 from $80 to $95.');
  code('change',`report = """
${queries.inner}
"""
for amounts in [original, (80, 120, 95)]:
    load(amounts)
    print(amounts, "expected", sum(amounts), "report", rows(report)[0][0])
load(original)`);
  md('third','## 3. Is LEFT JOIN enough?\n\nCheck the row IDs before summing the dollars. Python displays an SQL NULL as None. Which order still appears twice?');
  code('left',`print(rows("""
SELECT o.id, p.id, o.dollars
FROM orders o
LEFT JOIN pickups p ${match}
ORDER BY o.id, p.id
"""))`);
  md('fourth','## 4. Try a repair\n\nEdit the query in the next cell to return a single total. Test it against every way of assigning $80, $95 or $120 to each order. Try LEFT JOIN first. Then try SUM(DISTINCT o.dollars). Does it recognize two separate orders with the same price?');
  code('practice',`def check(query):
    failures = []
    try:
        for amounts in product([${prices.join(', ')}], repeat=3):
            load(amounts)
            result = rows(query)
            if result != [(sum(amounts),)]:
                failures.append((amounts, sum(amounts), result))
    finally:
        load(original)
    print(27 - len(failures), "of 27 totals correct")
    if failures:
        print("First mismatch (prices, expected, result)", failures[0])

candidate = """
${queries.left}
"""
check(candidate)`);
  md('fifth','## 5. Keep the pickup count too\n\nReturn two values in one row. Count each order value once and count all matching pickup rows. Hint: group the pickups by shop and job before joining to orders. Keep orders with no matching group. Use zero for the missing count. Try your query above the answer key.');
  code('try-summary',`# Edit this starting query. It still repeats an order value.
attempt = """
SELECT SUM(o.dollars), COUNT(p.id)
FROM orders o
LEFT JOIN pickups p ${match}
"""
print("Expected [(280, 3)]. Your query returned", rows(attempt))`);
  md('answers',`## Answer key

1. Order 1 matches pickups 1 and 2. Order 2 matches pickup 3. Order 3 has no pickup. The INNER JOIN sums order 1 twice, order 2 once and order 3 zero times.
2. The error equals the value of order 1 minus the value of order 3. When they are equal the errors cancel. Change the third value to $95 and the report falls $15 short.
3. LEFT JOIN restores order 3 but repeats order 1.
4. DISTINCT inside SUM collapses equal dollar values, even when they belong to different orders. For a total of orders alone, leave the pickups out.
5. Grouping the pickups first makes each shop and job appear at most once on the pickup side. This example assumes a unique order per shop and job. The pickup count includes every matching pickup record regardless of state.

The 27 tests vary only the prices. They do not measure how often real reports fail.`);
  code('verify',Object.entries(queries).filter(([name])=>name!=='summary').map(([name,sql])=>
    'print("'+name+'")\ncheck("""\n'+sql+'\n""")').join('\n\n'));
  code('summary',`summary = """
${queries.summary}
"""
for amounts in product([${prices.join(', ')}], repeat=3):
    load(amounts)
    assert rows(summary) == [(sum(amounts), 3)]
load(original)
print("All 27 totals and counts passed.", rows(summary))`);
  md('extension',`## One more test

What if a third pickup arrives for order 1? Predict the total and pickup count before you run the last cell. The savepoint rolls back the extra row so you can repeat the test. [Compare the original data and all five join diagrams](${lab}#cheat-sheet).`);
  code('more',`db.execute("SAVEPOINT extra")
try:
    db.execute("INSERT INTO pickups VALUES (5, 'Oak', 42, 'East', 'Ready')")
    print("Original INNER JOIN", rows(report))
    print("Grouped pickups", rows(summary))
    assert rows(summary) == [(280, 4)]
finally:
    db.execute("ROLLBACK TO extra")
    db.execute("RELEASE extra")`);
  return {nbformat:4,nbformat_minor:5,metadata:{kernelspec:{display_name:'Python 3',language:'python',name:'python3'}},cells};
}
for(const [slug,notebook] of [['python-debugging',pythonBook(site)],['sql-join-practice',sqlBook()]]){
  const target=slug+'.ipynb';
  const expected=JSON.stringify(notebook,null,1)+'\n';
  if(process.argv.includes('--write'))writeFileSync('public/'+target,expected);
  else for(const dir of ['public','dist']){
    assert.equal(readFileSync(dir+'/'+target,'utf8'),expected,'Regenerate '+slug+' with npm run notebooks');
  }
  if(!process.argv.includes('--write')){
    const path=slug.startsWith('sql')?'sql-join-visualizer':'python-quiz';
    const endpoint='https://colab.research.google.com/github/josephfernandez/softwarejoe.com/blob/master/public/'+target;
    for(const file of ['dist/'+path+'/index.html','README.md']){
      assert(readFileSync(file,'utf8').includes(endpoint),'Colab destination missing on '+file);
    }
  }
  console.log(target+' verified, '+notebook.cells.length+' cells.');
}
