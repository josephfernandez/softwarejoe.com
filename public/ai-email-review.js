(() => {
  const root = document.getElementById('email-check');
  if (!root) return;
  const choices = root.querySelector('fieldset');
  const inputs = [...choices.querySelectorAll('input')];
  const result = root.querySelector('#review-result');
  const key = root.querySelector('details');
  const reasons = {
    material: 'Walnut was a question.',
    cost: 'The quoted price only works for oak.',
    time: 'The dispatcher has not confirmed Thursday.'
  };
  let used = false;
  function clear() {
    result.textContent = '';
    result.classList.remove('complete');
  }
  choices.addEventListener('change', clear);
  root.querySelector('#review-score').addEventListener('click', () => {
    const missed = inputs.filter(input => input.value !== 'quantity' && !input.checked);
    const extra = inputs.some(input => input.value === 'quantity' && input.checked);
    const correct = missed.length === 0 && !extra;
    const points = [`You caught ${3 - missed.length} of 3 unsupported claims.`];
    if (extra) points.push('Keep the first sentence. The customer confirmed three shelves at the Ventura office.');
    for (const input of missed) points.push(reasons[input.value]);
    if (correct) points.push('Good catch. The revised quantity is the only sentence to keep as written.');
    result.textContent = points.join(' ');
    result.classList.toggle('complete', correct);
    if (!used) {
      used = true;
      window.gtag?.('event', 'ai_draft_reviewed');
    }
  });
  root.querySelector('#review-reset').addEventListener('click', () => {
    inputs.forEach(input => input.checked = false);
    clear();
    key.open = false;
    inputs[0].focus();
  });
  choices.hidden = false;
  root.querySelector('.draft-actions').hidden = false;
})();
