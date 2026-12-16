// Prices are integer cents. The build has one upfront bill and a flat monthly fee.
export function seatCost(users, price, setup, fee, base = 0, included = 0) {
  const valid = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max;
  if (!valid(users, 100000) || !users || !valid(price, 10000000)) throw RangeError('Check seats and price.');
  if (!valid(base, 10000000) || !valid(included, 100000)) throw RangeError('Check base price and included users.');
  const monthly = base + Math.max(0, users - included) * price;
  const bill = {monthly, annual: monthly * 12, subscription: monthly * 36};
  if (setup === undefined || fee === undefined) return bill;
  if (!valid(setup, 3001000000000) || !valid(fee, 100000000)) throw RangeError('Check build costs.');
  const build = setup + fee * 36;
  const perSeat = price * 36;
  // Compare the fixed charges first. A tie can span every included seat.
  const remaining = build - base * 36;
  const first = remaining < 0 ? 1 : perSeat ? included + Math.floor(remaining / perSeat) + 1 : null;
  const tie = perSeat && remaining >= 0 && remaining % perSeat === 0
    ? (included + remaining / perSeat || null) : null;
  return {...bill, build, first, tie};
}
