import {calendar, standard} from './calendar.mjs';
const day = 86400000;
const stamp = value => Date.parse(value+'T00:00:00Z');
const date = time => new Date(time).toISOString().slice(0,10);

export function nextMonday(now=new Date()){
  const today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
  return date(today+((8-now.getDay())%7)*day);
}

// A kickoff weekday is a full working day. Sign-off needs its own later day.
export function projectTimeline(project,start,hours,review){
  const kickoff=stamp(start);
  if(!/^20\d\d-\d\d-\d\d$/.test(start)||!Number.isFinite(kickoff)||date(kickoff)!==start)
    return {error:'Choose a valid start date from 2000 through 2099.'};
  if(!Number.isInteger(hours)||hours<1||hours>8)
    return {error:'Use 1 to 8 whole hours per workday.'};
  if(!Number.isInteger(review)||review<0||review>5)
    return {error:'Choose a review day.'};
  const first=calendar({start:date(kickoff-day),offset:1}).finish;
  function plan(total){
    const days=Math.ceil(total/hours);
    const ready=calendar({start:date(kickoff-day),offset:days}).finish;
    const meeting=calendar({start:ready,offset:1,week:review?[review]:standard}).finish;
    return {total,days,ready,meeting};
  }
  const effort=project.core+project.testHours;
  const manual=plan(effort),connected=plan(effort+project.link);
  return {first,manual,connected,daysSaved:(stamp(connected.meeting)-stamp(manual.meeting))/day};
}
