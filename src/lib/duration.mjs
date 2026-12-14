import {readTime} from './time.mjs';
import {displayTime} from './clock-out.mjs';

export const cases=[
  {id:'daytime',label:'Daytime',from:'08:15',to:'16:45'},
  {id:'overnight',label:'Overnight',from:'22:45',to:'06:15'},
  {id:'spring',label:'Spring forward',from:'01:30',to:'03:30',date:'2026-03-08',zone:'America/Los_Angeles'},
  {id:'fall',label:'Fall back',from:'01:30',to:'01:30',date:'2026-11-01',zone:'America/Los_Angeles',first:'0',second:'1'},
  {id:'flight',label:'Flight',from:'09:00',to:'17:30',date:'2026-06-15',zone:'America/Los_Angeles',arrival:'America/New_York'}
];

export function span(sec){
  const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;
  return [h&&h.toLocaleString('en-US')+' hr',m&&m+' min',s&&s+' sec'].filter(Boolean).join(' ')||'0 min';
}

export function seconds(time,part='0'){
  if(!/^(?:[0-5]?\d)$/.test(part))return NaN;
  return readTime(time)*60+Number(part);
}

export function timeLabel(s){
  const label=displayTime(Math.floor(s/60));
  return s%60===0?label:label.replace(' ',':'+String(s%60).padStart(2,'0')+' ');
}

// Split at whole hours so a reader can add the differences without borrowing.
export function hops(start,end){
  const first=Math.ceil(start/3600)*3600,last=Math.floor(end/3600)*3600;
  const boundaries=[...new Set([start,first,last,end])].filter(s=>s>=start&&s<=end);
  return boundaries.slice(1).map((v,i)=>({from:boundaries[i],to:v,elapsed:v-boundaries[i]}));
}

export function clockSpan(start,finish,day='auto'){
  const tomorrow=day==='next'||(day==='auto'&&finish<start);
  const end=finish+(tomorrow?86400:0);
  return {elapsed:end-start,tomorrow,steps:hops(start,end)};
}

export function totals(elapsed,breakText){
  if(!/^\d{1,7}$/.test(breakText))return {error:'Enter whole break minutes. Use 0 for no break.'};
  const rest=Number(breakText)*60;
  if(rest>elapsed)return {error:'The break is longer than the time between these clocks.'};
  const net=elapsed-rest;
  return {net,rest,minutes:net/60,hours:net/3600};
}
