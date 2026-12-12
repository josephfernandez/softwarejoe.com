// The same booking can coexist with a price hold. Revisions require fresh approval.
(() => {
  const root = document.getElementById('job-example');
  if (!root) return;
  const fieldset = root.querySelector('fieldset');
  const reset = root.querySelector('button');
  const field = key => root.querySelector('#job-' + key);
  let counted = false;

  function showJob() {
    const changed = field('change').checked;
    if (!changed) field('approve').checked = false;
    field('approval').hidden = !changed;
    const held = changed && !field('approve').checked;
    const booked = field('call').checked;
    const duplicate = field('copy').checked;
    const amount = changed ? '$500' : '$360';
    field('price').textContent = amount;
    field('stage').textContent = held ? 'Awaiting approval · v2' : changed ? 'Approved · v2' : 'Approved · v1';
    root.classList.toggle('held', held);
    const state = held ? 'One job on hold.' : booked ? 'One visit booked.' : 'One job ready to schedule.';
    const copy = held ? ' The old signature cannot approve v2.' : ' Duplicate filed, no extra job.';
    field('order').textContent = state + (duplicate ? copy : '');
    field('follow').textContent = booked ? 'Stop the scheduling reminder. The phone booking is recorded.'
      : held ? 'Pause scheduling until the customer approves v2.' : 'Remind the coordinator to book the visit.';
    field('invoice').textContent = held ? 'Blocked. Only $360 has been approved.'
      : 'Wait for installation and a check against the ' + amount + ' quote.';
    const next = held ? (booked ? 'Confirm the new price before dispatch.' : 'Get approval for the $500 revision.')
      : booked ? 'The installer records the finished work.' : 'The coordinator calls to arrange a visit.';
    field('next').textContent = 'Next up · ' + next;
  }

  fieldset.addEventListener('change', () => {
    showJob();
    if (!counted) {
      counted = true;
      window.gtag?.('event', 'workflow_example_used');
    }
  });
  reset.addEventListener('click', () => {
    fieldset.querySelectorAll('input').forEach(input => input.checked = false);
    showJob();
    field('change').focus();
  });
  showJob();
  fieldset.hidden = false;
  reset.hidden = false;
})();
