// Quantity is stored in hundredths. Round each extended price to cents before adding.
export const limit = 40;
export const example = [
  ['Installation hours', '18', '80', 'charge'],
  ['Shelf sets', '10', '170', 'charge'],
  ['Delivery', '1', '60', 'charge'],
  ['Installation hours for two more shelves', '3', '80', 'addition'],
  ['Two additional shelves', '1', '120', 'addition'],
  ['Customer pickup', '1', '60', 'credit'],
  ['Optional finish', '1', '90', 'pending']
];

function hundredths(raw, max) {
  const match = /^(\d{1,10})(?:\.(\d{0,2}))?$/.exec(raw.trim().replace(/^\./, '0.'));
  if (!match) return null;
  const value = 100 * Number(match[1]) + Number((match[2] ?? '').padEnd(2, '0'));
  return value <= max ? value : null;
}

export function invoice(rows, tax = '', paid = '') {
  if (!rows.length || rows.length > limit) throw new RangeError('Invalid line count');
  const errors = [];
  const totals = {charge: 0, addition: 0, credit: 0, pending: 0};
  const amounts = rows.map(([kind, quantity, price], i) => {
    if (!Object.hasOwn(totals, kind)) throw new RangeError('Unknown line type');
    const qty = hundredths(quantity, 999999);
    const rate = hundredths(kind === 'pending' && !price.trim() ? '0' : price, 99999999);
    if (!qty) errors.push(['quantity', i, 'Use a quantity from 0.01 to 9999.99.']);
    if (rate === null) errors.push(['price', i, 'Enter 0 to 999999.99 with up to two decimal places.']);
    if (!qty || rate === null) return null;
    const amount = Math.round(qty * rate / 100);
    totals[kind] += amount;
    return kind === 'credit' ? -amount : amount;
  });
  const salesTax = hundredths(tax.trim() || '0', 999999999999);
  const deposit = hundredths(paid.trim() || '0', 999999999999);
  if (salesTax === null) errors.push(['tax', 0, 'Use a dollar amount from 0 to 9999999999.99.']);
  if (deposit === null) errors.push(['paid', 0, 'Use a dollar amount from 0 to 9999999999.99.']);
  if (errors.length) return {errors, amounts};
  if (rows.every(([kind]) => kind === 'pending')) {
    errors.push(['kind', 0, 'Add a billable line. Pending items stay off the invoice.']);
  }
  const subtotal = totals.charge + totals.addition - totals.credit;
  const total = subtotal + salesTax;
  if (subtotal < 0) errors.push(['kind', rows.findIndex(([kind]) => kind === 'credit'), 'Credits exceed charges. Check the credit amounts.']);
  else if (deposit > total) errors.push(['paid', 0, 'Payments exceed this invoice. Check the amount already paid.']);
  if (errors.length) return {errors, amounts};
  return {errors, amounts, totals, salesTax, deposit, subtotal, total, due: total - deposit};
}
