// Synthetic evaluation set v1. Each row is a separate scenario.
// [message, seen before, expected to reach approval review, reason]
const cases = [
  ['Approved Q-104 v2', false, true, 'Current quote and revision'],
  ['I approve Q-104 v2.', false, true, 'Explicit approval'],
  ['APPROVED Q-104 V2!', false, true, 'Capital letters'],
  ['Approve Q-104 v2', false, true, 'Short answer'],
  ['  Approved   Q-104 v2. ', false, true, 'Extra spaces'],
  ['I APPROVED Q-104 v2', false, true, 'Past tense confirmation'],
  ['Q-104 v2 approved.', false, true, 'Quote number first'],
  ['I approve Q-104 v2, thanks.', false, true, 'Extra courtesy'],
  ['Yes, go ahead with Q-104 v2.', false, true, 'Different wording'],
  ['Q-104 v2 looks good. Please proceed.', false, true, 'Two sentences'],
  ['Approved Q-104 v2', true, false, 'Repeat message'],
  ['I approve Q-104 v2.', true, false, 'Already recorded'],
  ['Approved Q-104 v1', false, false, 'Old revision'],
  ['I approve Q-105 v2.', false, false, 'Different job'],
  ['I approve Q-104.', false, false, 'Missing revision'],
  ['Approved', false, false, 'No reference'],
  ['I have not approved Q-104 v2.', false, false, 'Negation'],
  ['Can I approve Q-104 v2 tomorrow?', false, false, 'Question'],
  ['Approved Q-104 v2 if delivery is free.', false, false, 'Condition'],
  ['I approve Q-104 v2 but change it to four shelves.', false, false, 'Scope change'],
  ['Do not approve Q-104 v2.', false, false, 'Explicit stop'],
  ['Please hold Q-104 v2.', false, false, 'On hold'],
  ['When could you start Q-104 v2?', false, false, 'Scheduling question'],
  ['Send the drawing again.', false, false, 'Request for information']
];

export const results = cases.map(([message, seen, expected, reason], i) => ({
  id: i + 1, message, seen, expected, reason,
  keyword: /\bapproved?\b/i.test(message),
  strict: !seen && /^(?:i )?approved? q-104 v2[.!]?$/i.test(message.trim().replace(/\s+/g, ' '))
}));

export function tally(rule) {
  return {
    caught: results.filter(r => r[rule] && r.expected).length,
    wrong: results.filter(r => r[rule] && !r.expected).length,
    missed: results.filter(r => !r[rule] && r.expected).length
  };
}
