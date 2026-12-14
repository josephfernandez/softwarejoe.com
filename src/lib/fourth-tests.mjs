// Each candidate passes the three quiz examples. Run the fourth to distinguish it.
export const reviews = [
  {number:2, title:'Last or largest?', candidate:'max(data)',
   arg:'[9, 4]', got:'9', want:'4',
   clue:'Try two readings where the second is lower.',
   lesson:'In each original list, the largest number happened to come last. A falling reading separates position from size.'},
  {number:13, title:'After closing', candidate:'hour >= 9 and hour != 17',
   arg:'18', got:'True', want:'False',
   clue:'The tests cover opening and closing. What happens an hour after closing?',
   lesson:'Excluding the closing hour leaves every later hour open. Check both sides of each boundary.'},
  {number:19, title:'A code in the middle', candidate:"text.replace('ID-', '', 1)",
   arg:"'XID-7'", got:"'X7'", want:"'XID-7'",
   clue:'Put the letters ID- somewhere other than the beginning.',
   lesson:'Limiting a replacement to one occurrence still lets it start in the middle. A prefix must start at position zero.'},
  {number:28, title:'Two products, same quantity', candidate:'sum(set(items.values()))',
   arg:'{2: 5, 7: 5}', got:'5', want:'10',
   clue:'What if two different products have the same quantity?',
   lesson:'The product IDs are distinct. Quantities can repeat, and both fives contribute to the total. A set silently drops one.'}
];
