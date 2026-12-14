export const projects = [
  {
    id: 'internal', name: 'Internal tool',
    first: 'Give the office one screen to review incoming orders, flag duplicates and assign an owner.',
    sync: 'Import orders from the sales app', manual: 'Staff enter each order by hand.',
    test: 'Enter the same order twice. The reviewer should see a warning before a second job opens.',
    core: 48, link: 12, testHours: 12, monthly: 125
  },
  {
    id: 'mvp', name: 'Startup MVP',
    first: 'Let a customer submit a service request and a dispatcher assign it to a worker. Leave billing for later.',
    sync: 'Send assignments to a shared calendar', manual: 'The dispatcher updates the calendar by hand.',
    test: 'Reassign a visit. The new worker should see it once and the previous worker should see it leave their list.',
    core: 140, link: 32, testHours: 28, monthly: 200
  },
  {
    id: 'portal', name: 'Customer portal',
    first: 'Let customers sign in, upload files and approve the latest estimate for their job.',
    sync: 'Pull revisions from the quoting app', manual: 'The office uploads each revised estimate by hand.',
    test: 'Open an old approval link after a price change. The customer should be asked to review the new version.',
    core: 260, link: 60, testHours: 80, monthly: 400
  }
];
export const rate = 125;

export const portalFee = projects.find(p => p.id === 'portal').link * rate;

// Compare in dollar-minutes to keep the threshold exact before rounding for display.
export function portalComparison(weekly, minutes, hourly) {
  if (![weekly, minutes, hourly].every(Number.isInteger) ||
      weekly < 0 || weekly > 100 || minutes < 0 || minutes > 60 || hourly < 0 || hourly > 999) return null;
  const perWeek = 50 * minutes * hourly;
  const difference = weekly * perWeek - portalFee * 60;
  return {
    minimum: perWeek ? Math.ceil(portalFee * 60 / perWeek) : null,
    difference: difference / 60,
    value: weekly * perWeek / 60
  };
}
