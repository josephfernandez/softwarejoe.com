import {draw,puzzle} from './spot-scenes.mjs';

const game=puzzle(2);
const [cx,cy,fixed]=game.spots[0];
const el=id=>document.getElementById(id);
const canvas=el('planet'),c=canvas.getContext('2d'),slider=el('radius');
const art=document.createElement('canvas');
art.width=1440;
art.height=960;
draw(art.getContext('2d'),game.index);
const half=80;
let x,y;
const sent=new Set();
function track(action){
  if(sent.has(action))return;
  sent.add(action);
  window.gtag?.('event','hitbox_video_'+action);
}
function render(){
  const radius=Number(slider.value),distance=Math.hypot(x-cx,y-cy);
  const hit=distance<=radius;
  // Use the same image coordinates and inclusive circle as the full game.
  c.setTransform(4,0,0,4,320,320);
  c.drawImage(art,(cx-half)*2,(cy-half)*2,half*4,half*4,-half,-half,half*2,half*2);
  c.save();
  c.beginPath();
  c.arc(0,0,radius,0,2*Math.PI);
  c.strokeStyle='#152846';
  c.lineWidth=2.4;
  c.stroke();
  c.setLineDash([3,2]);
  c.strokeStyle='#fff';
  c.lineWidth=1.05;
  c.stroke();
  c.restore();
  c.beginPath();
  c.moveTo(0,0);
  c.lineTo(x-cx,y-cy);
  c.lineWidth=0.8;
  c.strokeStyle='#142644';
  c.stroke();
  c.save();
  c.translate(x-cx,y-cy);
  c.beginPath();
  c.arc(0,0,5,0,2*Math.PI);
  c.fillStyle=hit?'#67ffbd':'#ff8064';
  c.fill();
  c.strokeStyle='#13243a';
  c.lineWidth=1.2;
  c.stroke();
  c.beginPath();
  c.moveTo(-3,0);c.lineTo(3,0);
  c.moveTo(0,-3);c.lineTo(0,3);
  c.stroke();
  c.restore();
  // Magnify the original art before adding the marker. One grid unit matters here.
  const lensX=x<cx?54:-54,lensY=y<cy?54:-54;
  c.save();
  c.translate(lensX,lensY);
  c.beginPath();
  c.arc(0,0,21,0,Math.PI*2);
  c.fillStyle='#142644';
  c.fill();
  c.save();
  c.clip();
  c.imageSmoothingEnabled=false;
  c.drawImage(art,2*x-5,2*y-5,10,10,-25,-25,50,50);
  c.beginPath();
  c.arc(5*(cx-x),5*(cy-y),radius*5,0,Math.PI*2);
  c.strokeStyle='#142644';
  c.lineWidth=2;
  c.stroke();
  c.setLineDash([2.5,1.5]);
  c.lineWidth=1;
  c.strokeStyle='white';
  c.stroke();
  c.restore();
  c.lineWidth=1;
  c.strokeStyle='#fff6d7';
  c.beginPath();
  c.arc(0,0,21,0,Math.PI*2);
  c.stroke();
  c.beginPath();
  c.arc(0,0,2.2,0,Math.PI*2);
  c.fillStyle=hit?'#67ffbd':'#ff8064';
  c.fill();
  c.strokeStyle='#13243a';
  c.stroke();
  c.restore();
  el('size').textContent=String(radius);
  el('verdict').textContent=hit?'Hit':'Miss';
  el('verdict').classList.toggle('hit',hit);
  const digits=distance!==radius&&Math.abs(radius-distance)<.005?4:2;
  el('measure').textContent=distance.toFixed(digits)+' units from center';
}
function replay(){
  x=47.5;y=97.5;
  slider.value='53';
  render();
}
function move(dx,dy){
  const clamp=v=>Math.min(half,Math.max(-half,v));
  x=cx+clamp(dx);
  y=cy+clamp(dy);
  render();
  track('tap');
}
canvas.onclick=e=>{
  const rect=canvas.getBoundingClientRect();
  move(((e.clientX-rect.left)/rect.width*2-1)*half,((e.clientY-rect.top)/rect.height*2-1)*half);
};
canvas.onkeydown=e=>{
  const step={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
  if(!step||e.altKey||e.ctrlKey||e.metaKey)return;
  e.preventDefault();
  move(x-cx+step[0],y-cy+step[1]);
};
slider.oninput=()=>{render();track('radius')};
el('fix').onclick=()=>{slider.value=String(fixed);render();track('fix')};
el('original').onclick=()=>{replay();track('replay')};
replay();
el('retry').hidden=false;
