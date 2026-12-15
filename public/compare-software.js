(() => {
  const root = document.querySelector('#compare-quotes');
  if (!root) return;
  for (const link of document.querySelectorAll('a[data-quote-file]')) {
    link.addEventListener('click', () => {
      window.gtag?.('event', link.dataset.quoteFile === 'request' ? 'quote_request_word' : 'quote_example_word');
    }, {once:true});
  }
  const get = selector => root.querySelector(selector);
  const fields = [...root.querySelectorAll('input')];
  const periods = [...root.querySelectorAll('[data-months]')];
  const save = get('#bid-download');
  const note = get('#bid-note');
  const scenario = get('#bid-scenario');
  const breakdown = get('#bid-breakdown');
  const [timeline, costs] = breakdown.querySelectorAll('tbody');
  const samples = {
    integration: [1500, 0, 2.5, 4000, 0, 0, 40],
    bids: fields.map(f => f.defaultValue),
    buy: [600, 250, 6, 12000, 100, 1, 40],
    connect: [3000, 300, 2, 12000, 100, 1, 40]
  };
  const money = cents => (cents / 100).toLocaleString('en-US', {
    style: 'currency', currency: 'USD', minimumFractionDigits: cents % 100 ? 2 : 0
  });
  let months = 36;
  let counted = false;

  function crossover(a, b) {
    const initial = a.setup - b.setup;
    const ongoing = a.monthly - b.monthly;
    if (!initial && !ongoing) return 'Both bids have the same setup and monthly costs.';
    if (!ongoing) return 'Monthly costs match. The gap stays the same.';
    const winner = ongoing > 0 ? 'B' : 'A';
    if (initial * Math.sign(ongoing) >= 0) return winner + ' costs less from month 1 onward.';
    const gap = Math.abs(initial);
    const saving = Math.abs(ongoing);
    const first = Math.floor(gap / saving) + 1;
    const tie = gap % saving ? '' : 'The totals match in month ' + (first - 1) + '. ';
    return tie + winner + ' first costs less in month ' + first + '.';
  }

  function renderRows(body, rows) {
    body.replaceChildren();
    for (const [label, a, b, selected] of rows) {
      const row = body.insertRow();
      if (selected) row.className = 'is-period';
      const heading = document.createElement('th');
      heading.scope = 'row';
      heading.textContent = label;
      row.append(heading);
      row.insertCell().textContent = money(a);
      row.insertCell().textContent = money(b);
    }
  }

  function update(track = false) {
    periods.forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.months === months)));
    get('#bid-period').textContent = months + ' months including staff time';
    fields.forEach(f => f.setAttribute('aria-invalid', String(!f.validity.valid)));
    const bad = fields.find(f => !f.validity.valid);
    save.disabled = breakdown.hidden = !!bad;
    get('#bid-cash').textContent = '';
    if (bad) {
      const bid = bad.closest('fieldset')?.querySelector('legend').textContent;
      get('#bid-difference').textContent = 'Check inputs';
      get('#bid-totals').textContent = [bid, bad.parentElement.textContent.trim()].filter(Boolean).join(' · ');
      get('#bid-switch').textContent = 'Enter 0 to ' + bad.max + ' with up to two decimal places.';
      return;
    }
    // Money is in cents. Hours are hundredths so rounding happens once per month.
    const values = fields.map(f => Math.round(f.valueAsNumber * 100));
    const rate = values[6];
    function quote(i) {
      const [setup, fee, hours] = values.slice(i, i + 3);
      const labor = Math.round(hours * rate / 100);
      const monthly = fee + labor;
      const supplier = setup + months * fee;
      const staff = months * labor;
      return {setup, fee, hours, labor, monthly, supplier, staff, total: supplier + staff};
    }
    const a = quote(0), b = quote(3);
    const diff = a.total - b.total;
    get('#bid-difference').textContent = diff
      ? (diff > 0 ? 'B' : 'A') + ' costs ' + money(Math.abs(diff)) + ' less'
      : 'Same total cost';
    get('#bid-totals').textContent = 'A ' + money(a.total) + ' · B ' + money(b.total);
    get('#bid-switch').textContent = crossover(a, b);
    const cash = a.supplier - b.supplier;
    if (cash !== diff) {
      get('#bid-cash').textContent = cash
        ? 'You pay the supplier ' + money(Math.abs(cash)) + ' less with ' + (cash > 0 ? 'B.' : 'A.')
        : 'You pay both suppliers the same amount.';
    }
    const years = periods.map(button => {
      const n = +button.dataset.months;
      return [button.textContent, a.setup + n * a.monthly, b.setup + n * b.monthly, n === months];
    });
    renderRows(timeline, years);
    get('#bid-caption').textContent = 'Cost breakdown over ' + months + ' months';
    renderRows(costs, [
      ['Supplier', a.supplier, b.supplier],
      ['Staff time', a.staff, b.staff],
      ['Total', a.total, b.total, true]
    ]);
    if (track && !counted) {
      counted = true;
      window.gtag?.('event', 'quote_comparison_used');
    }
    return [a, b, rate, years];
  }
  root.addEventListener('input', event => {
    if (!fields.includes(event.target)) return;
    scenario.value = 'edited';
    note.textContent = '';
    update(true);
  });
  periods.forEach(b => b.addEventListener('click', () => {
    months = +b.dataset.months;
    update(true);
  }));
  function loadScenario(key, track = false) {
    scenario.value = key;
    fields.forEach((f, i) => { f.value = samples[key][i]; });
    note.textContent = {
      bids: '',
      buy: 'A is the subscription app. B is the custom build.',
      connect: 'A is the connector. B is the custom build.',
      integration: 'A needs 30 manual fixes a month at five minutes each. B syncs edits automatically.'
    }[key];
    update(track);
  }
  document.querySelector('#try-integration')?.addEventListener('click', event => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    months = 36;
    loadScenario('integration', true);
    const url = new URL(location.href);
    url.searchParams.set('compare', 'integration');
    url.hash = root.id;
    if (url.href !== location.href) history.pushState(null, '', url);
    scenario.focus({preventScroll:true});
    root.scrollIntoView();
  });
  scenario.addEventListener('change', () => loadScenario(scenario.value, true));
  get('#bid-reset').addEventListener('click', () => {
    months = 36;
    loadScenario('bids');
  });
  get('#bid-import').addEventListener('click', () => {
    const source = document.querySelector('#software-estimate')?.dataset;
    if (!source?.setupCents || !source.monthlyCents) {
      note.textContent = 'Check the estimate above first. Quote B is unchanged.';
      return;
    }
    fields[3].value = (+source.setupCents / 100).toFixed(2);
    fields[4].value = (+source.monthlyCents / 100).toFixed(2);
    scenario.value = 'edited';
    note.textContent = 'Copied setup and fees once. Check the remaining staff hours in B.';
    update(true);
  });
  save.addEventListener('click', () => {
    const values = update(true);
    if (!values) return;
    const [a, b, rate, years] = values;
    const csv = [
      ['Software Joe comparison (USD)', 'Quote A', 'Quote B'],
      ['Months', months, months],
      ['Hourly staff cost', rate / 100, rate / 100],
      ...Object.entries({setup:'Setup',fee:'Monthly fees',hours:'Monthly staff hours',
        labor:'Monthly staff cost',monthly:'Total each month',
        supplier:'Supplier payments for selected period',staff:'Staff time value for selected period',
        total:'Total for selected period'})
        .map(([key, label]) => [label, a[key] / 100, b[key] / 100]),
      ...years.map(([label, x, y]) => ['Total including staff time at ' + label, x / 100, y / 100]),
      ['Timing', get('#bid-switch').textContent, ''],
      ['Assumptions', 'Flat monthly costs. Excludes financing and exit costs.', '']
    ].map(row => row.join(',')).join('\r\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], {type:'text/csv;charset=utf-8'}));
    link.download = 'software-bids-' + months + '-months.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  });
  const preset = new URLSearchParams(location.search).get('compare');
  loadScenario(Object.hasOwn(samples, preset) ? preset : 'bids');
  window.addEventListener('pageshow', () => update());
  get('#bid-controls').hidden = get('#bid-inputs').hidden = false;
  get('.bid-actions').hidden = false;
})();
