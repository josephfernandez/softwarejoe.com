(() => {
  const choices = document.querySelector('#call-choices');
  if (!choices) return;
  const count = document.querySelector('#call-count');
  const advice = document.querySelector('#call-advice');
  const reset = document.querySelector('#clear-calls');
  const scenarios = [
    ['Hours and coverage', 'Check the hours and service list.'],
    ['Unconfirmed appointment', 'Keep booking confirmation with the dispatcher.'],
    ['Corrected request', 'Verify that the correction reaches the original request.'],
    ['Unapproved price', 'Route unapproved prices and locations to the owner.'],
    ['Human callback', 'Check where callback requests arrive.']
  ];
  const inputs = scenarios.map(([name], index) => {
    const label = document.createElement('label');
    label.textContent = (index + 1) + '. ' + name;
    const select = document.createElement('select');
    select.add(new Option('Not tested',''));
    select.add(new Option('Pass','pass'));
    select.add(new Option('Needs work','fail'));
    label.append(select);
    choices.append(label);
    return select;
  });
  let completed = false;
  function summarize() {
    const passed = inputs.filter(field => field.value === 'pass').length;
    const left = inputs.filter(field => !field.value).length;
    if (!left && !completed) {
      completed = true;
      window.gtag?.('event', 'receptionist_test_completed');
    }
    const issues = scenarios.filter((_,i) => inputs[i].value === 'fail');
    count.textContent = passed + ' of 5 passed';
    advice.textContent = issues.length
      ? issues.map(item => item[1]).join(' ') + ' Retest after changes.'
      : left ? left + (left === 1 ? ' call still to test.' : ' calls still to test.')
        : 'All five sample checks passed. Try different wording and add cases from your own business.';
  }
  choices.addEventListener('change', summarize);
  reset.addEventListener('click', () => {
    inputs.forEach(input => { input.value = ''; });
    summarize();
    inputs[0].focus();
  });
  choices.hidden = false;
  reset.hidden = false;
  summarize();
})();
