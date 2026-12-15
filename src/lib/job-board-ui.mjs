import { original, price, act } from './job-board.mjs';

const el = id => document.getElementById(id);
const change = el('board-change');
const approve = el('board-approve');
const refresh = el('board-refresh');
const book = el('board-book');
const entries = el('board-entries');
const events = new Set();
let state = original;

function track(name) {
  if (events.has(name)) return;
  events.add(name);
  window.gtag?.('event','job_board_' + name);
}

function record(message) {
  const item = document.createElement('li');
  item.textContent = message;
  entries.append(item);
}

function display(message) {
  const { revision, approved, screen, booked } = state;
  el('office-total').textContent = price(revision);
  el('installer-total').textContent = price(screen);
  el('office-version').textContent = 'Version ' + revision;
  el('installer-version').textContent = 'Version ' + screen;
  el('office-state').textContent = approved === revision ? 'Customer approved' : 'Needs new approval';
  el('installer-state').textContent = screen === 3 ? 'Cabinets only' : 'Cabinets and shelf';
  change.textContent = revision === 3 ? 'Add $120 shelf' : 'Shelf added';
  change.disabled = revision === 4;
  approve.hidden = approved === revision;
  refresh.hidden = screen === revision;
  change.toggleAttribute('data-next', revision === 3);
  book.toggleAttribute('data-next', !booked && !change.hasAttribute('data-next'));
  el('board-status').textContent = '1 job · ' + (booked ? '1 visit at ' + price(booked) : 'No visit booked');
  el('board-message').textContent = message;
}

const log = {
  duplicate: 'Sales resent the original order. No additional job opened.',
  revised: 'Office saved version 4 with the shelf for $1,020.',
  stale: 'Installer tried to book version 3. Blocked because version 4 exists.',
  pending: 'Installer tried to book version 4 before approval. No visit booked.',
  approved: 'Customer approved version 4 for $1,020.',
  repeat: 'Installer tried to book again. No extra visit added.',
  refreshed: 'Installer opened version 4 for $1,020.',
};

function run(action) {
  const previous = state;
  const { job, message, outcome } = act(state, action);
  state = job;
  record(outcome === 'booked' ? 'Installer booked version ' + job.booked + ' at ' + price(job.booked) + '.' :
    log[outcome] + (previous.booked && outcome === 'revised' ? ' Released the old slot.' : ''));
  display(message);
  track(outcome === 'booked' && job.booked === 4 ? 'completed' : outcome);
  if (action === 'refresh' || action === 'approve' || action === 'edit') book.focus({preventScroll:true});
}

function reset() {
  state = original;
  entries.replaceChildren();
  record('Customer approved version 3 for $900. Installer opened that version.');
  el('board-history').open = false;
  display('Try adding the shelf, then book the visit from the installer’s screen.');
}

change.addEventListener('click', () => run('edit'));
approve.addEventListener('click', () => run('approve'));
book.addEventListener('click', () => run('book'));
refresh.addEventListener('click', () => run('refresh'));
el('board-resend').addEventListener('click', () => run('resend'));
el('board-reset').addEventListener('click', () => {reset(); change.focus({preventScroll:true});});
reset();
el('board-controls').hidden = false;
el('board-reset').hidden = false;
