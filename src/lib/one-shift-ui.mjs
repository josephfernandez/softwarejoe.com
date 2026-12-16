import {oneShift} from './one-shift.mjs';
import {clock,decimal} from './time.mjs';

export function mountShift(box,review,project){
  const get=s=>box.querySelector(s);
  const list=get('.os-list'), total=get('.os-total'),bar=get('.os-bar');
  const [start,end]=box.querySelectorAll('input');
  const times=el=>[...el.querySelectorAll('input')].map(i=>i.value);
  const button=get('.os-review');
  function render(){
    const r=oneShift(start.value,end.value,[...list.children].map(times));
    total.querySelector('strong').textContent=r.error?'':Math.floor(r.minutes/60)+'h '+r.minutes%60+'m';
    total.querySelector('span').textContent=r.error?'':decimal(r.minutes)+' hours';
    bar.hidden=!!r.error;
    bar.replaceChildren();
    if(!r.error)for(const {from,to} of r.ranges){
      const gap=document.createElement('i');
      gap.style.left=100*from/r.gross+'%';
      gap.style.width=100*(to-from)/r.gross+'%';
      bar.append(gap);
    }
    get('.os-math').textContent=r.error||clock(r.gross)+' elapsed − '+r.unpaid+' min unpaid'+(r.overnight?' · Overnight':'');
    if(button)button.disabled=!!r.error;
    if(project)project(r,start.value);
    return r;
  }
  function label(){
    [...list.children].forEach((row,i)=>{
      const [out,back]=row.querySelectorAll('span');
      out.textContent='Out '+(i+1);
      back.textContent='Back '+(i+1);
      row.querySelector('button').setAttribute('aria-label','Remove break '+(i+1));
    });
  }
  function mode(example){
    get('.os-intro strong').textContent=example?'Example shift':'Your shift';
    get('.os-clear').textContent=example?'Clear example':'Clear';
  }
  function add(from='',to=''){
    const row=get('template').content.firstElementChild.cloneNode(true);
    const [out,back]=row.querySelectorAll('input');
    out.value=from;back.value=to;
    row.querySelector('button').onclick=()=>{
      mode(false);row.remove();label();render();get('.os-add').focus();
    };
    list.append(row);label();
    return out;
  }
  get('.os-add').onclick=()=>{mode(false);add().focus();render()};
  get('.os-clear').onclick=()=>{
    mode(false);start.value=end.value='';list.replaceChildren();render();start.focus();
  };
  get('.os-night').onclick=()=>{
    mode(true);start.value='21:00';end.value='05:00';list.replaceChildren();
    add('23:45','00:15');add('02:30','02:45');render();
  };
  box.addEventListener('input',()=>{mode(false);render()});
  box.addEventListener('change',render);
  if(button)button.onclick=()=>{
    const r=render();
    if(!r.error)review(r.row);
  };
  add('12:00','12:45');render();
}
