// Every question leads to a working example. Keep the invitation independent of the score.
import { decimalToMinutes } from './time.mjs';
import { joinModel } from './joins.mjs';

const lost = 7*60 + 30 - decimalToMinutes('7.30');
const margin = (100 - 80) / 100 * 100;
const pairs = joinModel('INNER','job').result.length;
export const questions = [
  {
    prompt:'An app logs 7 h 30 min as 7.30 hours. How many minutes go missing?',
    choices:['0 min','12 min','30 min'], answer:lost+' min',
    why:'0.30 of an hour is 18 minutes. I’d store 450 whole minutes and convert them to 7.50 hours for display.',
    link:'Try the minutes chart', path:'/time-to-decimal/#chart'
  },
  {
    prompt:'A shop buys an item for $80 and sells it for $100. Its app shows a 25% gross margin. What should it show?',
    choices:['20%','25%','40%'], answer:margin+'%',
    why:'The $20 profit is 20% of the selling price. Dividing by the $80 cost gives 25% markup. I’d test both fields on this sale.',
    link:'Check the price', path:'/markup-calculator/#pricing'
  },
  {
    prompt:'Two shops each have order 42. Three pickups say 42. If the app pairs every order with every pickup of the same number, how many pairs appear?',
    choices:['2 pairs','3 pairs','6 pairs'], answer:pairs+' pairs',
    why:'Each order matches all three pickups. That gives 2 × 3 = 6 pairs. I’d match on shop and order number to get the three real pairs.',
    link:'Trace the six rows', path:'/sql-join-visualizer/?key=job#lab'
  }
];
export const invitation = 'A time app recorded 7 h 30 min as 7.30 decimal hours. How many minutes disappeared? Try three software puzzles with Joe.';
export const inviteUrl = 'https://softwarejoe.com/learn/?utm_source=bug_hunt&utm_medium=referral&utm_campaign=three_checks#bug-hunt';
