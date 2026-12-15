// Prices are integer cents. The build has one upfront bill and a flat monthly fee.
export function seatCost(users, price, setup, fee) {
  const valid = (n, max) => Number.isSafeInteger(n) && n >= 0 && n <= max;
  if (!valid(users, 100000) || !users || !valid(price, 10000000)) throw RangeError('Check seats and price.');
  const monthly = users * price;
  const bill = {monthly, annual: monthly * 12, subscription: monthly * 36};
  if (setup === undefined || fee === undefined) return bill;
  if (!valid(setup, 3001000000000) || !valid(fee, 100000000)) throw RangeError('Check build costs.');
  const build = setup + fee * 36;
  const perSeat = price * 36;
  const first = perSeat ? Math.floor(build / perSeat) + 1 : null;
  const tie = perSeat && build && build % perSeat === 0 ? build / perSeat : null;
  return {...bill, build, first, tie};
}
