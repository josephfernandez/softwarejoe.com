import {deviceDate} from './date-offset.mjs';
import {countTo,readTarget} from './countdown.mjs';
const get=id=>document.getElementById(id);
function draw(){
  const day=deviceDate();
  const target=readTarget(location.hash,day);
  const result=target&&countTo(day,target);
  get('amount').textContent=result?.headline||'Choose a date';
  get('target').textContent=result?.label||'Start a countdown';
  get('detail').textContent=result?.detail||'';
  get('link').href='https://softwarejoe.com/days-until-calculator/?via=widget'+(target?'#until='+target:'');
}
draw();
window.addEventListener('hashchange',draw);
window.addEventListener('pageshow',draw);
document.addEventListener('visibilitychange',draw);
setInterval(draw,15000);
