import { setupPractice } from './clock-practice-ui.mjs';
import { drawChart } from './clock-chart.mjs';
import { cardText, convertSchedule, formats, plainText } from './clock-format.mjs';

const el = id => document.getElementById(id);
const input = el('times');
const copy = el('copy-times');
const seen = new Set();
function event(action) {
  if (seen.has(action)) return;
  seen.add(action);
  window.gtag?.('event', 'clock_format_' + action);
}

let text = '', schedule = '', revision = 0;
function show(value, used = false) {
  revision++;
  text = schedule = '';
  el('shift-sum').hidden = el('copy-card').hidden = el('card-next').hidden = true;
  el('manual-copy').hidden = true;
  el('manual-copy').value = '';
  el('copy-status').textContent = '';
  const { error, rows = [] } = convertSchedule(value);
  const invalid = rows.filter(row => row.error);
  const issues = invalid.map(row => 'Line ' + row.line + ' · ' + row.error);
  el('times-error').textContent = error || issues.slice(0,3).join(' ') + (issues.length > 3 ? ' Check ' + (issues.length - 3) + ' more lines.' : '');
  input.setAttribute('aria-invalid', String(Boolean(error || invalid.length)));
  const valid = rows.length > 0 && !invalid.length;
  copy.disabled = !valid;
  if (!valid) copy.textContent = 'Copy result';
  el('readings').tabIndex = rows.length > 2 ? 0 : -1;
  el('readings').hidden = !valid;
  el('rule').hidden = !valid || !rows.some(r => Number.isInteger(r.duration));
  if (!valid) return;

  text = plainText(rows);
  schedule = cardText(rows);
  el('copy-card').hidden = !schedule;
  if (rows.length > 1 && rows.every(r => Number.isInteger(r.duration))) {
    const gross = rows.reduce((sum,r) => sum + r.duration, 0);
    const h = Math.floor(gross/60), m = gross%60;
    const total = m ? (h ? h+' hr ' : '') + m+' min' : h + (h===1 ? ' hour' : ' hours');
    el('shift-sum').textContent = rows.length + ' shifts · ' + total + ' before breaks';
    el('shift-sum').hidden = false;
  }
  const blocks = rows.map(row => {
    const block = el('reading-template').content.cloneNode(true);
    for (const key of ['regular','military','clock','note']) {
      const target = block.querySelector('.' + key);
      target.textContent = row[key];
      target.hidden = !row[key];
    }
    return block;
  });
  el('readings').replaceChildren(...blocks);
  copy.textContent = rows.length === 1 ? 'Copy result' : 'Copy ' + rows.length + ' rows';
  if (used) event(rows.length > 1 ? 'list' : Number.isInteger(rows[0].duration) ? 'range' : 'single');
}
input.addEventListener('input', () => show(input.value, true));
// Refresh only the clock label. Never change a reading the visitor is working on.
let tick;
function localNow() {
  const now = new Date();
  const value = formats(now.getHours() * 60 + now.getMinutes()).military;
  el('local-now').textContent = value;
  clearTimeout(tick);
  if (!document.hidden) tick = setTimeout(localNow, 60000 - now.getSeconds()*1000 - now.getMilliseconds());
  return value;
}
document.addEventListener('visibilitychange',localNow);
window.addEventListener('pageshow',localNow);
window.addEventListener('focus',localNow);
localNow();
for (const button of document.querySelectorAll('[data-clock-example]')) {
  button.addEventListener('click', () => {
    const options = {
      now: localNow(),
      night: '1730–0200',
      list: '0730–1530\n11 AM to 7:30 PM\n1730–0200',
      clear: '',
    };
    const key = button.dataset.clockExample;
    input.value = options[key];
    show(input.value);
    if (key === 'now') event('now');
    if (key !== 'clear') event('example');
    else input.focus();
  });
}
copy.addEventListener('click', () => writeCopy(false));
el('copy-card').addEventListener('click', () => writeCopy(true));
async function writeCopy(forCard) {
  const original = forCard ? schedule : text;
  if (!original) return;
  const ticket = ++revision;
  el('card-next').hidden = el('manual-copy').hidden = true;
  el('copy-status').textContent = '';
  el('manual-copy').value = '';
  try {
    await navigator.clipboard.writeText(original);
    if (ticket !== revision) return;
    el('copy-status').textContent = forCard ? 'Shifts copied' : 'Copied';
    el('card-next').hidden = !forCard;
    event(forCard ? 'card_copy' : 'copy');
  } catch {
    if (ticket !== revision) return;
    el('card-next').hidden = !forCard;
    const box = el('manual-copy');
    box.value = original;
    box.hidden = false;
    box.focus();
    box.select();
    el('copy-status').textContent = 'Select and copy the text below.';
  }
}
const faces=el('clock-faces'), image=el('clock-image'), save=el('save-clock');
const hourly=image.getAttribute('src'), description=image.alt;
function updateChart(){
  const m = Number(el('chart-minute').value);
  for (const cell of document.querySelectorAll('[data-hour]')) {
    const row = formats(Number(cell.dataset.hour) * 60 + m);
    cell.textContent = row[cell.dataset.format];
  }
  const label=String(m).padStart(2,'0');
  el('image-error').textContent='';
  try {
    let url=hourly;
    if(m){
      const canvas=document.createElement('canvas');
      drawChart(canvas,m);
      url=canvas.toDataURL('image/png');
      if(!url.startsWith('data:image/png'))throw new Error('Image unavailable');
    }
    image.alt=m?'Military time at '+m+' minutes past each hour. For example, 5:'+label+' PM is 17'+label+'.':description;
    if(image.getAttribute('src')!==url)image.src=url;
    save.href=url;
    save.download='military-time-chart'+(m?'-'+label:'')+'.png';
    save.hidden=faces.hidden=false;
  } catch {
    faces.open=false;
    save.hidden=faces.hidden=true;
    el('image-error').textContent='Image unavailable. You can still print the table or choose :00 for the hourly image.';
  }
}
el('chart-minute').addEventListener('change',()=>{updateChart();event('chart')});
window.addEventListener('pageshow',updateChart);
save.addEventListener('click',()=>event('png'));
faces.addEventListener('toggle',()=>{if(faces.open)event('faces')});
el('print-chart').addEventListener('click', () => {event('print'); window.print();});
show(input.value);
el('convert').inert = false;
el('adjust-chart').hidden = false;
setupPractice(event);
