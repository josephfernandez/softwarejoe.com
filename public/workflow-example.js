// The same booking can coexist with a price hold. Revisions require fresh approval.
(() => {
  const root = document.getElementById('job-example');
  if (!root) return;
  const fieldset = root.querySelector('fieldset');
  const reset = root.querySelector('button');
  const field = key => root.querySelector('#job-' + key);
  const seen = new Set();
  const work = field('work');
  function record(name) {
    if (seen.has(name)) return;
    seen.add(name);
    window.gtag?.('event',name);
  }

  function showJob() {
    const changed = field('change').checked;
    if (!changed) field('approve').checked = false;
    field('approval').hidden = !changed;
    const held = changed && !field('approve').checked;
    const booked = field('call').checked;
    const duplicate = field('copy').checked;
    const shelves = changed ? 3 : 2;
    const hours = shelves + 1;
    const total = shelves * 60 + hours * 80;
    const amount = '$' + total;
    const eligible = booked && !held;
    if (!eligible) work.value = 'waiting';
    field('report').hidden = !eligible;
    const finished = work.value === 'match' || work.value === 'extra';
    const review = work.value === 'extra';
    field('math').textContent = shelves + ' shelves × $60 + ' + hours + ' hours × $80';
    root.classList.toggle('review', review);
    field('price').textContent = amount;
    field('stage').textContent = held ? 'Awaiting approval · v2' : changed ? 'Approved · v2' : 'Approved · v1';
    root.classList.toggle('held', held);
    const state = held ? 'One job on hold.' : finished ? 'One job completed.' : booked ? 'One visit booked.' : 'One job ready to schedule.';
    const copy = held ? ' The old signature cannot approve v2.' : ' Duplicate filed, no extra job.';
    field('order').textContent = state + (duplicate ? copy : '');
    field('follow').textContent = booked ? 'Stop the scheduling reminder. The phone booking is recorded.'
      : held ? 'Pause scheduling until the customer approves v2.' : 'Remind the coordinator to book the visit.';
    field('install').textContent = held ? 'Wait for approval before dispatch.'
      : !booked ? 'Waiting for a visit.'
      : review ? (hours + 1) + ' hours worked. Materials and labor total $' + (total + 80) + '.'
      : finished ? 'Finished in ' + hours + ' hours, as quoted.'
      : 'Visit booked. Record the hours when work ends.';
    field('invoice').textContent = held ? 'Blocked. Only $360 has been approved.'
      : review ? 'Hold for review. The extra $80 is outside the ' + amount + ' approval.'
      : finished ? 'One ' + amount + ' draft ready for review. Nothing sent.'
      : 'Wait for installation and a check against the ' + amount + ' quote.';
    const next = held ? (booked ? 'Confirm the new price before dispatch.' : 'Get approval for the $500 revision.')
      : review ? 'Check the extra hour with the estimator before billing.'
      : finished ? 'The office checks the draft against the signed quote.'
      : booked ? 'Choose the installer’s report above.' : 'The coordinator calls to arrange a visit.';
    field('next').textContent = 'Next up · ' + next;
  }

  fieldset.addEventListener('change', event => {
    // An installation report belongs to one approved revision.
    if (event.target === field('change')) work.value = 'waiting';
    showJob();
    record('workflow_example_used');
    if (event.target === work && work.value === 'extra') record('workflow_invoice_hold');
    if (event.target === work && work.value === 'match') record('workflow_invoice_draft');
  });
  reset.addEventListener('click', () => {
    fieldset.querySelectorAll('input').forEach(input => input.checked = false);
    showJob();
    field('change').focus();
  });
  showJob();
  window.addEventListener('pageshow', showJob);
  fieldset.hidden = false;
  reset.hidden = false;
})();
