// A percentage is stored in hundredths of one percentage point.
// Weighted contributions remain unrounded until the final display.
const full = 10000;
function requireInteger(value, min, max) {
  if (!Number.isSafeInteger(value) || value < min || value > max) throw new RangeError('Outside supported range');
}

export function weighted(items, weight) {
  requireInteger(weight, 1, full);
  let base = 0, total = weight;
  for (const item of items) {
    requireInteger(item.grade, 0, full);
    requireInteger(item.weight, 0, full);
    base += item.grade * item.weight;
    total += item.weight;
  }
  if (total !== full) throw new RangeError('Weights must total 100%.');
  return { base, weight, total };
}

// earned is in hundredths of a point. Possible scores are whole points.
export function points(earned, possible, exam) {
  requireInteger(possible, 0, 100000);
  requireInteger(earned, 0, possible * 100);
  requireInteger(exam, 1, 100000);
  return { base: earned * 100, weight: exam, total: possible + exam };
}

export function goalFor(model, goal, questions = 0) {
  requireInteger(goal, 0, full);
  requireInteger(questions, 0, 100000);
  const { base, weight, total } = model;
  const missing = goal * total - base;
  const secured = missing <= 0;
  const impossible = missing > weight * full;
  const need = Math.ceil(Math.max(0, missing) / weight);
  const correct = !questions || impossible ? null : Math.ceil(Math.max(0, missing) * questions / (weight * full));
  return { need, secured, impossible, correct, miss: correct === null ? null : questions - correct };
}

export function projection(model, examGrade, goal, units = full) {
  requireInteger(units, 1, 100000);
  requireInteger(examGrade, 0, units);
  requireInteger(goal, 0, full);
  // A score like 2/3 cannot be represented exactly as a decimal percent.
  const n = model.base * units + examGrade * full * model.weight;
  const denominator = model.total * units;
  const value = Math.round(n / denominator);
  const meets = n >= goal * denominator;
  return { value, meets, roundedUpToGoal: !meets && value === goal };
}

export function percent(value) {
  return (value / 100).toLocaleString('en-US', { maximumFractionDigits: 2 }) + '%';
}
