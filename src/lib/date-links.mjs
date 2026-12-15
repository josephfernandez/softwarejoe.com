import {compareDates} from './date-offset.mjs';

const calculator='https://softwarejoe.com/days-from-today/';
const widget='https://softwarejoe.com/embed/days-from-today/';

export function readPlan(hash,today){
  const match=/^#(?:plan=(\d{4}-\d{2}-\d{2}),|days=)(-?\d{1,4}),([01])$/.exec(hash);
  if(!match)return null;
  const [ ,date,amount,flag]=match;
  const start=date||today, federal=flag==='1';
  const result=compareDates(start,amount,federal);
  if(result.error)return null;
  return {start,days:result.days,federal,automatic:!date};
}

// Keep both finishes in a shared race, even after a rematch or a change of holidays.
export function readRace(hash){
  if(!/^#race=\d{4}-\d\d-\d\d,(20|30),[01]$/.test(hash))return null;
  const plan=readPlan(hash.replace('#race=','#plan='));
  if(!plan||!compareDates(plan.start,20,plan.federal).business||!compareDates(plan.start,30).date)return null;
  return plan;
}

// A shared result keeps the chosen start. A publisher's iframe always starts
// on the reader's local date, even when the publisher used a custom date.
export function dateLinks(start,amount,federal,referral=false){
  const {days,error}=compareDates(start,amount,federal);
  if(error)return null;
  const choice=days+','+Number(!!federal);
  const campaign=referral?'?utm_source=softwarejoe_widget&utm_medium=referral&utm_campaign=date_planner':'';
  const link=calculator+campaign+'#plan='+start+','+choice;
  return {link,...widgetOptions(days,federal)};
}

export function widgetOptions(days=30,federal=false){
  if(!Number.isInteger(days)||!days||Math.abs(days)>1000)throw new RangeError('Invalid day count');
  const preview=widget+'#days='+days+','+Number(!!federal);
  const code='<iframe src="'+preview+'" title="Calendar and business day calculator" width="100%" height="500" loading="lazy" referrerpolicy="no-referrer" style="border:0"></iframe>';
  return {preview,code};
}
