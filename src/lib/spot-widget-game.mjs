import {draw} from './spot-scenes.mjs';
import {words,markBoards,createTargets,bindPictures} from './spot-board.mjs';
import {widgetRound,fullGame} from './spot-widget.mjs';

const byId=id=>document.getElementById(id);
const boards=[...document.querySelectorAll('.board')];
const pictures=boards.map(b=>b.querySelector('canvas'));
const found=new Set();
const text=byId('descriptions'), status=byId('feedback'), next=byId('more');
let game,goal;

function refresh(){
 const done=goal===found.size;
 markBoards(boards,game,found,null);
 byId('score').textContent=found.size+' of '+goal;
 document.querySelectorAll('.target,#descriptions button').forEach((btn,i)=>{
  btn.setAttribute('aria-pressed',String(found.has(i%game.spots.length)));
 });
 next.href=fullGame(game,done);
 next.textContent=done?'Next puzzle at Software Joe ↗':'Play full size at Software Joe ↗';
}
function choose(i){
 if(found.size===goal)return;
 if(found.has(i)){status.textContent='You already found that one.';return}
 if(i<0||!(game.mask&(1<<i))){status.textContent='That part matches. Try another spot.';return}
 found.add(i);
 status.textContent=found.size===goal?'You found all '+goal+'!':game.spots[i][4];
 refresh();
}
function load(){
 const current=widgetRound(location.hash);
 game=current.game;
 goal=game.short?2:5;
 found.clear();
 byId('boards').hidden=false;
 text.hidden=true;
 byId('switch').textContent='Text clues';
 byId('round').textContent=current.label+' · '+game.name;
 pictures.forEach((canvas,i)=>{
  draw(canvas.getContext('2d'),game.index,i?game.mask:0);
  canvas.setAttribute('aria-label',game.name+(i?', second picture':', first picture'));
 });
 createTargets(boards,game,choose);
 text.replaceChildren();
 game.spots.forEach((spot,i)=>{
  const btn=document.createElement('button');
  const [a,b]=words[game.index][i];
  btn.textContent=spot[3]+' · '+a+' → '+(game.mask&(1<<i)?b:a);
  btn.onclick=()=>choose(i);
  text.append(btn);
 });
 status.textContent='Find '+goal+' changes. Tap either picture.';
 refresh();
 byId('play').hidden=false;
 byId('switch').hidden=false;
}
byId('switch').onclick=()=>{
 const reading=text.hidden;
 text.hidden=!reading;
 byId('boards').hidden=reading;
 byId('switch').textContent=reading?'Pictures':'Text clues';
 if(found.size!==goal)status.textContent=reading?'Pick any description that changes.':'Tap either picture.';
};
bindPictures(pictures,()=>game,choose);
if(pictures.every(c=>c.getContext('2d'))){
 load();
 window.addEventListener('hashchange',load);
}
