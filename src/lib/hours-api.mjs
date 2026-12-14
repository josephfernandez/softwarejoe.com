// 2027 office-hours snapshots. The source office determines the weekday.
export const key = zone => zone.split('/')[1].replaceAll('_','-').toLowerCase();
export const endpoint = (from,to) => '/hours/2027/'+from+'/'+to+'.json';

export function summary(report) {
  return {
    year:2027,
    from:report.from,
    to:report.to,
    weekdays:report.days.length,
    shared_minutes:report.total,
    days_without_overlap:report.days.filter(day=>!day.minutes).length,
    first_30_min_start:report.earliest || null,
    last_30_min_start:report.latest || null
  };
}

export function describe(body,from,to) {
  const minutes=body?.shared_minutes, missed=body?.days_without_overlap;
  const time=t=>typeof t==='string' && /^(?:09|1[0-6]):[0-5]\d$/.test(t) && t<='16:30';
  const a=body?.first_30_min_start,b=body?.last_30_min_start;
  const hasSlot=time(a)&&time(b)&&a<=b;
  if (body?.year!==2027 || body.from!==from || body.to!==to || body.weekdays!==261 ||
      !Number.isInteger(missed) || missed<0 || missed>261 ||
      !Number.isInteger(minutes) || minutes<(261-missed) || minutes>(261-missed)*480 ||
      !(hasSlot || (a===null && b===null)) || (hasSlot && (missed>0 || minutes<30*261))) {
    throw new Error('Unexpected office-hours data');
  }
  const hours=(minutes/60).toLocaleString('en-US',{maximumFractionDigits:2});
  return {hours, explanation:minutes===0 ? 'Both offices open on weekdays, but their hours never overlap.' :
    hasSlot ? 'Start a 30-minute call '+(a===b?'at '+a:'between '+a+' and '+b)+' in the first city and it fits every weekday.' :
    'No single 30-minute start works every weekday. '+missed+' weekdays have no overlap.'};
}
