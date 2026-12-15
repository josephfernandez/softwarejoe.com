(() => {
  const root = document.getElementById('software-estimate');
  if (!root) return;
  const fields = [...root.querySelectorAll('input')];
  const buttons = [...root.querySelectorAll('button[data-sample]')];
  const samples = [
    [48, 12, 12, 125, 0, 125],
    [140, 32, 28, 125, 0, 200],
    [260, 60, 80, 125, 0, 400]
  ];
  const toggle = root.querySelector('#budget-switch');
  const tasks = [
    ['Enter orders by hand', 'Import orders automatically'],
    ['Update the calendar by hand', 'Sync the calendar'],
    ['Upload estimates by hand', 'Import revised estimates']
  ];
  let project = 0;
  let savedHours = samples[0][1];
  const total = root.querySelector('#year-cost');
  const parts = root.querySelector('#cost-parts');
  const detail = root.querySelector('#cost-detail');
  const whole = new Intl.NumberFormat('en-US', { style:'currency', currency:'USD', maximumFractionDigits:0 });
  const precise = new Intl.NumberFormat('en-US', { style:'currency', currency:'USD' });
  const money = cents => (cents % 100 ? precise : whole).format(cents / 100);
  const comparison = document.getElementById('developer-rates');
  const prices = [...document.querySelectorAll('#developer-rates td[data-cents]')];
  function compareRates(hours, setup, monthly) {
    if (!comparison) return;
    const valid = hours !== undefined;
    comparison.querySelector('#rate-basis').textContent = valid
      ? hours + (hours === 1 ? ' hour, ' : ' hours, ') + money(setup) + ' setup and ' + money(monthly) + ' per month'
      : 'Check the calculator inputs above to compare rates.';
    for (const cell of prices) {
      cell.textContent = valid ? money(hours * Number(cell.dataset.cents) + setup + monthly * 12) : '—';
    }
    const spread = Number(prices[2].dataset.cents) - Number(prices[0].dataset.cents);
    comparison.querySelector('#rate-spread').textContent = valid
      ? 'First-year difference between the 25th and 75th percentiles is ' + money(hours * spread) + '.' : '';
  }
  function update() {
    const values = fields.map(input => input.valueAsNumber);
    buttons.forEach((button,i) => {
      const selected = samples[i].every((v,j) => values[j] === v ||
        (j === 1 && values[j] === 0 && i === project && !root.dataset.edited));
      button.setAttribute('aria-pressed', String(selected));
    });
    const invalid = fields.filter(input => !input.validity.valid);
    for (const input of fields) input.setAttribute('aria-invalid', String(invalid.includes(input)));
    if (toggle) toggle.hidden = invalid.length > 0;
    if (invalid.length) {
      compareRates();
      delete root.dataset.setupCents;
      delete root.dataset.monthlyCents;
      const field = invalid[0];
      total.textContent = 'Check inputs';
      parts.textContent = field.parentElement.textContent.trim() + ' must be between 0 and ' + field.max + '.';
      detail.textContent = field.step === '1' ? 'Enter whole hours.' : 'Enter up to two decimal places.';
      return;
    }
    const [core, integration, test, rate, setup, monthly] = values;
    const rateCents = Math.round(rate * 100);
    const hours = core + integration + test;
    const upfront = hours * rateCents + Math.round(setup * 100);
    const recurring = Math.round(monthly * 100) * 12;
    compareRates(hours, Math.round(setup * 100), recurring / 12);
    root.dataset.setupCents = String(upfront);
    root.dataset.monthlyCents = String(recurring / 12);
    total.textContent = money(upfront + recurring);
    parts.textContent = hours + (hours === 1 ? ' hour' : ' hours') + ' · ' + money(upfront) + ' upfront + ' + money(recurring) + ' recurring';
    if (integration) savedHours = integration;
    if (toggle) {
      const actions = root.dataset.edited ? ['Remove integration hours', 'Add integration hours'] : tasks[project];
      const delta = rateCents ? money(savedHours * rateCents) : savedHours + (savedHours === 1 ? ' hour' : ' hours');
      toggle.textContent = integration ? actions[0] + ' · −' + delta : actions[1] + ' · +' + delta;
    }
    detail.textContent = total.textContent + ' in year one' + (!rateCents
      ? ' from setup and monthly fees alone.'
      : integration ? ', including ' + money(integration * rateCents) + ' for integration work.'
      : ' without integration. Allow for the time your team will spend doing the work by hand.');
  }
  let used = false;
  function onEdit() {
    update();
    root.dispatchEvent(new Event('budgetchange'));
    if (!used && fields.every(field => field.validity.valid)) {
      used = true;
      window.gtag?.('event', 'software_estimate_used');
    }
  }
  root.dataset.project='internal';
  root.addEventListener('input',()=>{root.dataset.edited='true'});
  function loadExample(index, manual = false) {
    project = index;
    savedHours = samples[index][1];
    root.dataset.project=['internal','mvp','portal'][index];
    delete root.dataset.edited;
    fields.forEach((field,j) => { field.value = manual && j === 1 ? 0 : samples[index][j]; });
  }
  const params = new URLSearchParams(window.location.search);
  const preset = params.get('project') || '';
  const requested = ['internal','mvp','portal'].indexOf(preset.replace(/-manual$/, ''));
  if (requested >= 0) loadExample(requested, preset.endsWith('-manual'));
  buttons.forEach((button,i) => button.addEventListener('click', () => {
    loadExample(i);
    onEdit();
  }));
  toggle?.addEventListener('click', () => {
    fields[1].value = fields[1].valueAsNumber ? 0 : savedHours;
    onEdit();
  });
  root.addEventListener('input', onEdit);
  if (comparison) {
    comparison.querySelector('#rate-apply').addEventListener('click', () => {
      const rate = root.querySelector('#build-rate');
      root.dataset.edited='true';
      rate.value = (Number(prices[1].dataset.cents) / 100).toFixed(2);
      onEdit();
      rate.focus({preventScroll:true});
      rate.scrollIntoView({block:'center'});
      window.gtag?.('event','developer_rate_applied');
    });
    comparison.querySelector('#rate-actions').hidden = false;
  }
  update();
  window.addEventListener('pageshow', update);
  root.querySelector('.budget-controls').hidden = false;
  root.querySelector('.budget-fields').hidden = false;
})();
