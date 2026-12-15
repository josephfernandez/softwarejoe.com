import { drawChart } from './clock-chart.mjs';
import { convertSchedule, formats, plainText } from './clock-format.mjs';

const el = id => document.getElementById(id);
const input = el('times');
const copy = el('copy-times');
const seen = new Set();
function event(action) {
  if (seen.has(action)) return;
  seen.add(action);
  window.gtag?.('event', 'clock_format_' + action);
}

let text = '';
function show(value, used = false) {
  text = '';
  el('manual-copy').hidden = true;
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
  el('rule').hidden = !valid || !rows.some(r => r.note?.includes(' hr '));
  if (!valid) return;

  text = plainText(rows);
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
  if (used) event(rows.length > 1 ? 'list' : rows[0].note.includes(' hr ') ? 'range' : 'single');
}
input.addEventListener('input', () => show(input.value, true));
for (const button of document.querySelectorAll('[data-clock-example]')) {
  button.addEventListener('click', () => {
    const now = new Date();
    const options = {
      now: formats(now.getHours() * 60 + now.getMinutes()).military,
      night: '1730–0200',
      list: '0730–1530\n11 AM to 7:30 PM\n1730–0200',
      clear: '',
    };
    const key = button.dataset.clockExample;
    input.value = options[key];
    show(input.value);
    if (key !== 'clear') event('example');
    else input.focus();
  });
}
copy.addEventListener('click', async () => {
  const original = text;
  if (!original) return;
  try {
    await navigator.clipboard.writeText(original);
    if (text === original) el('copy-status').textContent = 'Copied';
    event('copy');
  } catch {
    if (text !== original) return;
    const box = el('manual-copy');
    box.value = original;
    box.hidden = false;
    box.focus();
    box.select();
    el('copy-status').textContent = 'Select and copy the text below.';
  }
});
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
