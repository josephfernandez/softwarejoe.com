export function clock(mins) {
  return Math.floor(mins / 60) + ':' + String(mins % 60).padStart(2, '0');
}

export const decimal = mins => (mins / 60).toFixed(2);

export function readTime(value) {
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) return NaN;
  const [h, m] = value.split(':').map(Number);
  return h * 60 + m;
}

export function shift(start, end, rest, lunchOut='', lunchIn='') {
  if (!start && !end && (!rest || rest === '0') && !lunchOut && !lunchIn) return {minutes:0, empty:true};
  const a = readTime(start);
  const b = readTime(end);
  if (!Number.isFinite(a + b)) return {error:'Enter both times.'};
  if (a === b) return {error:'Choose different start and end times.'};
  const overnight = b < a;
  const duration = b - a + (overnight ? 1440 : 0);
  if (rest && !/^\d{1,4}$/.test(rest)) return {error:'Enter whole break minutes.'};
  let lunch=0;
  if (lunchOut || lunchIn) {
    // Measure each punch from clock-in so an overnight lunch can cross midnight.
    const fromStart=value=>(readTime(value)-a+1440)%1440;
    const out=fromStart(lunchOut), back=fromStart(lunchIn);
    if (!Number.isFinite(out+back)) return {error:'Enter both lunch times or leave both blank.'};
    if (out>=duration || back>duration) return {error:'Keep both lunch times inside the shift.'};
    if (back<=out) return {error:'Lunch must end after it starts.'};
    lunch=back-out;
  }
  const unpaid=lunch+Number(rest || 0);
  if (unpaid >= duration) return {error:'Break time must be shorter than the shift.'};
  return {minutes:duration-unpaid, lunch, overnight, start:a, end:b};
}

export function timesheet(rows, rate, threshold, multiplier) {
  const days = rows.map(row=>shift(...row));
  for (let i=1; i<days.length; i++) {
    const prev=days[i-1], day=days[i];
    if (prev.overnight && day.start < prev.end) {
      day.error='Overlaps the previous overnight shift.';
    }
  }
  if (days.some(d=>d.error)) return {days, error:'Check the marked shifts.'};
  if (!/^(?:\d{1,5}(?:\.\d{1,2})?|\.\d{1,2})?$/.test(rate)) {
    return {days,error:'Use an hourly rate from 0 to 99,999.99.'};
  }
  if (threshold!=='' && (!/^\d{1,3}$/.test(threshold) || +threshold<1 || +threshold>168)) {
    return {days,error:'Use a weekly limit of 1 to 168 whole hours, or leave it blank.'};
  }
  if (!['1','1.5','2'].includes(multiplier)) return {days,error:'Choose an overtime rate.'};
  let minutes=0, extra=0;
  const weeks=[];
  for (let i=0; i<days.length; i+=7) {
    const sum=days.slice(i,i+7).reduce((n,d)=>n+d.minutes,0);
    const overtime=threshold==='' ? 0 : Math.max(0,sum-Number(threshold)*60);
    weeks.push({minutes:sum, extra:overtime});
    minutes+=sum;
    extra+=overtime;
  }
  // Sum in minutes and apply the chosen multiplier before rounding once to cents.
  const cents=rate==='' ? null : Math.round(Math.round(Number(rate)*100)*(minutes-extra+extra*Number(multiplier))/60);
  return {days,weeks,minutes,extra,cents};
}

// Keep the comparison in whole minutes so displayed decimal rounding never changes the difference.
export function compareWeeks(sheet) {
  if(sheet.error||sheet.weeks?.length!==2||sheet.weeks.some(w=>!w.minutes))return null;
  const [a,b]=sheet.weeks;
  return {
    change:b.minutes-a.minutes,
    shifts:[0,7].map(start=>sheet.days.slice(start,start+7).filter(day=>!day.empty).length)
  };
}

export function parseDuration(text) {
  const match=/^(\d{1,5}):([0-5]\d)$/.exec(text.trim());
  return match ? Number(match[1])*60 + Number(match[2]) : null;
}

export function decimalToMinutes(value) {
  if (!/^(?:\d{1,5}(?:\.\d{1,6})?|\.\d{1,6})$/.test(value)) return null;
  const [h, fraction=''] = value.split('.');
  const scale = 10 ** fraction.length;
  return Number(h)*60 + Math.round(Number(fraction)*60/scale);
}
