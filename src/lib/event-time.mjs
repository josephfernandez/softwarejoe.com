import {isOffset} from './zone-offset.mjs';
import {cityName,zoneFor} from './zone-places.mjs';
import {clock,inZone} from './zone-converter.mjs';
import {meetingCalendar} from './team-meeting.mjs';

export const eventLengths=[15,30,45,60,90];
export const eventPath='/embed/event-time/';
const fixed={'-08:00':'PST (fixed)','-05:00':'EST (fixed)'};
const label=id=>cityName(id)||fixed[id]||(isOffset(id)?'UTC'+id:'')||id.split('/').at(-1).replaceAll('_',' ').replace('Calcutta','Kolkata');
const namePattern=/[\p{Cc}\p{Cs}\u2028\u2029\u202a-\u202e\u2066-\u2069\ufffd]/u;

export function eventHash({seconds,host,minutes,title}){
  if(!Number.isSafeInteger(seconds)||seconds < -86400||seconds>4102531200||
      !eventLengths.includes(minutes)||typeof title!=='string'||title.length>52||namePattern.test(title)||
      typeof host!=='string'||host.length>80||
      !(cityName(host)||isOffset(host)||/^[A-Za-z][\w+-]*(?:\/[\w+-]+){0,2}$/.test(host)))
    throw new RangeError('Check the time, title and location.');
  const home=inZone(seconds,zoneFor(host));
  if(home.year<1970||home.year>2099||home.second!==0)throw new RangeError('Check the event date and time.');
  return '#'+new URLSearchParams({start:String(seconds),host,minutes:String(minutes),title:title.trim()});
}

export function readEvent(hash){
  if(!hash?.startsWith('#')||hash.length>1200)return null;
  const p=new URLSearchParams(hash.slice(1));
  const item={seconds:Number(p.get('start')),host:p.get('host'),minutes:Number(p.get('minutes')),title:p.get('title')};
  try{return eventHash(item)===hash?item:null}catch{return null}
}

function day(t){
  return t.toPlainDate().toLocaleString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'});
}

export function eventReading(item,zone){
  const start=inZone(item.seconds,zoneFor(zone)),end=inZone(item.seconds+60*item.minutes,zoneFor(zone));
  const changed=start.offset!==end.offset;
  const differentDate=day(start)!==day(end);
  const fmt=t=>clock(t)+(changed?' UTC'+t.offset:'');
  return {zone:label(zone),date:day(start),start:fmt(start),end:fmt(end),next:differentDate?day(end):'',
    offset:changed?'':isOffset(zone)&&!fixed[zone]?'Fixed offset':'UTC'+start.offset};
}

export function eventFile(item,now){
  eventHash(item);
  const title=item.title||'Meeting in '+label(item.host);
  return meetingCalendar([item.seconds],item.minutes,[],now,Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join(''),title);
}

export function eventFrame(hash){
  if(!readEvent(hash))throw RangeError('Choose an event first.');
  const url='https://softwarejoe.com'+eventPath+hash.replaceAll('&','&amp;');
  return '<iframe src="'+url+'" title="Event in your local time" width="520" height="490" style="width:100%;max-width:520px;border:0" loading="lazy" referrerpolicy="no-referrer"></iframe>';
}
