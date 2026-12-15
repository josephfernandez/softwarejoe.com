import {resolveCivilTime} from './duration-zone.mjs';
import {meetingCalendar} from './team-meeting.mjs';

export function timeChoices(date,time,zone){
  const match=/^([01]\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?$/.exec(time);
  if(!match)return {error:'Enter a time including minutes.'};
  const seconds=Number(match[1])*3600+Number(match[2])*60+Number(match[3]||0);
  return resolveCivilTime(date,seconds,zone);
}

export function ageClock(start,end){
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>end)return null;
  const seconds=end-start;
  const billion=1000000000;
  const step=Math.max(1,Math.ceil(seconds/billion));
  return {
    seconds,minutes:Math.floor(seconds/60),hours:Math.floor(seconds/3600),
    first:start+billion,step,milestone:start+step*billion
  };
}

export function billionEvent({step,milestone},now,id){
  return meetingCalendar([milestone],15,[],now,id,step+' billion seconds old');
}
