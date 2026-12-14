import {clock, decimalToMinutes, parseDuration, readTime, shift} from './time.mjs';

export const timeValue = minutes => clock(minutes % 1440).padStart(5, '0');
export function displayTime(minutes) {
  const h = Math.floor(minutes / 60) % 24;
  return (h % 12 || 12) + timeValue(minutes).slice(2) + (h < 12 ? ' AM' : ' PM');
}

function duration(text) {
  return parseDuration(text) ?? decimalToMinutes(text.trim());
}

export function plan({start, goal, rest, already}) {
  const at = readTime(start);
  if (!Number.isFinite(at)) return {field:'start', error:'Enter a clock-in time.'};
  const weekly = already !== undefined;
  const target = duration(goal);
  const before = weekly ? duration(already) : 0;
  if (!target || target > (weekly ? 10080 : 1439)) {
    return {field:weekly?'week':'daily', error:'Enter a positive goal up to '+(weekly?'168 hours':'23:59')+'. Try 7:30 or 7.5 for seven and a half hours.'};
  }
  if (before === null || before > 10080) {
    return {field:'already', error:'Enter 0 to 168 hours worked before this shift. Use 34:45 or 34.75.'};
  }
  if (!/^\d{1,4}$/.test(rest) || +rest > 1438) {
    return {field:'rest', error:'Enter whole unpaid minutes from 0 to 1438. Use 0 for no unpaid break.'};
  }
  const needed = target - before;
  const result = {start, at, target, before, needed, rest:+rest, weekly};
  if (needed <= 0 || needed + result.rest >= 1440) return result;
  return {...result, end:at + needed + result.rest};
}

export function compare(p, leave) {
  if (!leave) return {error:'Enter a departure time.'};
  const test = shift(p.start, leave, String(p.rest));
  if (test.error) return test;
  const total = p.before + test.minutes;
  return {...test, total, difference:total - p.target};
}
