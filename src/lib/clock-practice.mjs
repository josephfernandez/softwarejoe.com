import { formats } from './clock-format.mjs';

const pickups = [
  ['Maple twists', 0, 0],
  ['Coffee cart', 6, 10],
  ['Jelly rings', 12, 12],
  ['Office delivery', 13, 17],
  ['Glazed dozen', 18, 23],
];

export function ticket(label, minutes, reverse, slot) {
  const hour = Math.floor(minutes / 60);
  const { military, regular } = formats(minutes);
  const target = reverse ? 'military' : 'regular';
  const answer = reverse ? military : regular;
  const options = [(minutes + 720) % 1440, (minutes + 60) % 1440]
    .map(value => formats(value)[target]);
  options.splice(slot, 0, answer);
  let rule;
  if (hour === 0) rule = 'The hour 00 runs from midnight to 12:59 AM.';
  else if (hour === 12) rule = 'The hour 12 runs from noon to 12:59 PM.';
  else if (hour < 12) rule = 'Keep the morning hour. Use two digits for the hour in military time.';
  else rule = reverse
    ? 'Add 12 to the PM hour. ' + (hour - 12) + ' + 12 = ' + hour + '.'
    : 'Subtract 12 from the hour. ' + hour + ' − 12 = ' + (hour - 12) + ' PM.';
  return { label, minutes, reverse, options, answer, prompt: reverse ? regular : military,
    explanation: military + ' is ' + regular + '. ' + rule };
}

export function practiceRound(random = Math.random) {
  const pick = n => Math.floor(n * random());
  const flip = pick(2);
  return pickups.map(([label, low, high], i) => {
    const hour = low + pick(high - low + 1);
    const minutes = hour * 60 + pick(12) * 5;
    return ticket(label, minutes, (i + flip) % 2 === 1, pick(3));
  });
}
