import {clock, decimalToMinutes, parseDuration, readTime, shift} from './time.mjs';

export const timeValue = minutes => clock(minutes % 1440).padStart(5, '0');
export function displayTime(minutes) {
  const h = Math.floor(minutes / 60) % 24;
  return (h % 12 || 12) + timeValue(minutes).slice(2) + (h < 12 ? ' AM' : ' PM');
}

function duration(text) {
  return parseDuration(text) ?? decimalToMinutes(text.trim());
}

// Ranges are ordered, disjoint minutes since clock-in. A first break
// can push the finish into a later break, so check the running finish.
export function finishAfterBreaks(needed,ranges) {
  let finish=needed;
  for(const {from,to} of ranges){
    if(from>=finish)break;
    finish+=to-from;
  }
  return finish;
}

export function plan({start, goal, rest, already, lunchOut, lunchIn, extraBreaks=[]}) {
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
  const needed = target - before;
  const result = {start, at, target, before, needed, rest:0, weekly};
  if (lunchOut !== undefined || lunchIn !== undefined) {
    if (needed <= 0) return result;
    // Both punches are offsets from clock-in. A shift can cross midnight once.
    const out = (readTime(lunchOut) - at + 1440) % 1440;
    const back = (readTime(lunchIn) - at + 1440) % 1440;
    if (!Number.isFinite(out)) return {field:'lunch-out',error:'Enter when your first break started.'};
    if (!out) return {field:'lunch-out',error:'The first break must start after you clock in.'};
    if (!Number.isFinite(back)) return {field:'lunch-in',error:'Enter when your first break ended.'};
    if (back <= out) return {field:'lunch-in',error:'Return after the break starts and within 24 hours of clock-in.'};
    result.lunch = {out, back};
    const ranges=result.ranges=[{from:out,to:back}];
    if(!Array.isArray(extraBreaks))return {error:'Check the extra break times.'};
    for(const [i,pair] of extraBreaks.entries()){
      const n=i+2;
      if(!Array.isArray(pair)||pair.length!==2||pair.some(t=>typeof t!=='string'))return {error:'Check the extra break times.'};
      const from=(readTime(pair?.[0])-at+1440)%1440;
      const to=(readTime(pair?.[1])-at+1440)%1440;
      if(!Number.isFinite(from)||from<ranges.at(-1).to)
        return {field:'out-'+n,error:'Start break '+n+' at or after the previous return. Enter breaks in order.'};
      if(!Number.isFinite(to)||to<=from)
        return {field:'back-'+n,error:'End break '+n+' after it starts and within 24 hours of clock-in.'};
      ranges.push({from,to});
    }
    result.rest=finishAfterBreaks(needed,ranges)-needed;
  } else {
    if (!/^\d{1,4}$/.test(rest) || +rest > 1438) {
      return {field:'rest', error:'Enter whole unpaid minutes from 0 to 1438. Use 0 for no unpaid break.'};
    }
    result.rest = +rest;
  }
  if (needed <= 0 || needed + result.rest >= 1440) return result;
  return {...result, end:at + needed + result.rest};
}

export function compare(p, leave) {
  if (!leave) return {error:'Enter a departure time.'};
  let unpaid = p.rest;
  if (p.lunch) {
    const elapsed = (readTime(leave) - p.at + 1440) % 1440;
    unpaid=p.ranges.reduce((total,{from,to})=>total+Math.max(0,Math.min(elapsed,to)-from),0);
  }
  const test = shift(p.start, leave, String(unpaid));
  if (test.error) return test;
  const total = p.before + test.minutes;
  return {...test, total, unpaid, difference:total - p.target};
}
