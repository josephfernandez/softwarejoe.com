import {items} from './memory.mjs';
import {deal,challenge,flip,billMove} from './pairs.mjs';
const get=id=>document.getElementById(id);
const cards=[...get('cards').children],modes=[...document.querySelectorAll('[data-mode]')];
const robot=get('robot'),manual=get('copy-deal'),events=new Set();
let game,shared,timer,busy=false;
function track(action){
  if(events.has(action))return;
  events.add(action);
  window.gtag?.('event','pairs_'+action);
}
const finished=()=>game.claimed.size===16;
const billTurn=()=>game.mode==='bill'&&game.player===1&&!finished();
const turnName=()=>game.mode==='duo'?'Player '+(game.player+1):game.player?'Bill':'You';
function focusCard(){
  const card=cards.find(c=>c.getAttribute('aria-disabled')==='false');
  if(card)card.focus({preventScroll:true});
  else get('mix').focus({preventScroll:true});
}
function render(){
  const {open,claimed,deck,mode,score,attempts,memory}=game;
  const solo=mode==='solo',duo=mode==='duo',done=finished(),bill=billTurn();
  const [a,b]=score;
  modes.forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.mode===mode)));
  get('points').textContent=solo?a+' / 8 pairs · '+attempts+(attempts===1?' guess':' guesses'):
    (duo?'Player 1':'You')+' '+a+'  ·  '+(duo?'Player 2':'Bill')+' '+b;
  get('comment').textContent=done?(solo?(attempts===8?'Perfect game!':'All eight pairs!'):
    a===b?'A tie!':duo?'Player '+(a>b?1:2)+' wins!':a>b?'You beat Bill!':'Bill wins this one!'):
    duo?'Pass the turn after a miss.':solo?'Can you finish in eight guesses?':'Bill remembers just four cards.';
  const faces=open.map(i=>(i+1)+' · '+items[deck[i]]);
  const match=open.length===2&&claimed.has(open[0]);
  const who=duo?turnName()+'’s turn. ':bill?'Bill’s turn. ':'';
  get('cue').textContent=done?get('comment').textContent+' '+get('points').textContent:
    busy?'Bill flipped '+faces[0]+'.':
    open.length===1?faces[0]+'. Find its match.':
    open.length===2?(match?'Match! '+(duo?turnName()+' goes again.':bill?'Bill goes again.':'Go again.'):
      faces.join(' and ')+'. '+(who||'Pick again.')):
    who+'Flip any two cards.';
  for(const [i,button] of cards.entries()){
    const up=open.includes(i)||claimed.has(i), taken=claimed.has(i);
    button.classList.toggle('up',up);
    button.classList.toggle('taken',taken);
    button.classList.toggle('latest',match&&open.includes(i));
    const face=button.querySelector('svg');
    face.toggleAttribute('hidden',!up);
    if(up)face.querySelector('use').setAttribute('href','#pair-'+deck[i]);
    else face.querySelector('use').removeAttribute('href');
    button.setAttribute('aria-label','Card '+(i+1)+', '+(up?items[deck[i]]+(taken?', matched':''):'face down'));
    const locked=taken||bill||open.length===1&&open[0]===i;
    button.setAttribute('aria-disabled',String(locked));
    button.tabIndex=locked?-1:0;
  }
  robot.hidden=!bill;
  robot.disabled=busy;
  robot.textContent=busy?'Bill is looking…':'Let Bill play';
  get('mind').hidden=mode!=='bill';
  get('slots').textContent=memory.length?'Oldest first · '+memory.map(c=>(c.slot+1)+' '+items[c.face]).join(', ')+'.':'No cards in memory.';
  get('mix').textContent=done?'Play again':'New deal';
  if(done)track('finished');
}
function reset({seed,mode,shared:linked}){
  clearTimeout(timer);
  busy=false;
  game=deal(seed,mode);
  shared=!!linked;
  manual.hidden=true;
  get('feedback').textContent='';
  get('mind').open=false;
  render();
}
const randomDeal=()=>crypto.getRandomValues(new Uint32Array(1))[0]||1;
function fresh(mode){
  if(!finished()&&(game.open.length||game.attempts)&&!window.confirm('Start a new game and clear this score?'))return;
  const start=game.open.length||game.attempts||mode===game.mode?randomDeal():game.seed;
  reset({seed:start,mode});
  if(location.hash.startsWith('#deal-'))history.replaceState(null,'',location.pathname+location.search);
}
for(const [i,card] of cards.entries()){
  card.onclick=()=>{
    if(billTurn()||!flip(game,i))return;
    track('started');
    if(shared)track('shared_start');
    render();
    if(billTurn())robot.focus({preventScroll:true});
    else if(finished()||game.claimed.has(i))focusCard();
  };
  card.onkeydown=e=>{
    const delta={ArrowUp:-4,ArrowDown:4,ArrowRight:1,ArrowLeft:-1}[e.key];
    if(!delta)return;
    e.preventDefault();
    for(let step=1;step<=16;step++){
      const button=cards[(i+step*delta+64)%16];
      if(button.tabIndex===0){button.focus();break}
    }
  };
}
robot.onclick=()=>{
  if(!billTurn()||busy)return;
  busy=true;
  flip(game,billMove(game));
  render();
  timer=setTimeout(()=>{
    flip(game,billMove(game));
    busy=false;
    render();
    if(billTurn())robot.focus({preventScroll:true});
    else focusCard();
  },750);
};
for(const btn of modes)btn.onclick=()=>{if(btn.dataset.mode!==game.mode)fresh(btn.dataset.mode)};
get('mix').onclick=()=>fresh(game.mode);
get('mind').ontoggle=()=>{if(get('mind').open)track('memory')};
get('send').onclick=async()=>{
  const current=game;
  const link='https://softwarejoe.com/memory-card-game/#deal-'+game.seed+'-'+game.mode;
  try{
    await navigator.clipboard.writeText(link);
    if(current!==game)return;
    get('feedback').textContent='Link copied. Same cards, fresh start.';
    manual.hidden=true;
    track('copied');
  }catch{
    if(current!==game)return;
    manual.hidden=false;
    manual.querySelector('input').value=link;
    manual.querySelector('input').select();
  }
};
get('print-cards').onclick=()=>{track('print');window.print()};
window.addEventListener('hashchange',()=>{
  if(location.hash.startsWith('#deal-')||!location.hash)reset(challenge(location.hash));
});
reset(challenge(location.hash));
get('table').hidden=get('print-cards').hidden=false;
