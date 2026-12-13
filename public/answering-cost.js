(() => {
  const root = document.querySelector('#answering-cost');
  if (!root) return;
  const inputs = [...root.querySelectorAll('input')];
  const units = [...root.querySelectorAll('select')];
  const summary = root.querySelector('#phone-difference');
  const results = [root.querySelector('#phone-ai'), root.querySelector('#phone-live')];
  const usd = new Intl.NumberFormat('en-US', {style:'currency', currency:'USD'});
  const money = cents => usd.format(cents / 100);
  const count = new Intl.NumberFormat('en-US', {maximumFractionDigits:2});
  const unique = root.querySelector('#phone-unique');
  const context = root.querySelector('#phone-context');
  const presets = root.querySelector('#phone-presets');
  let used = false;
  function calculate(event) {
    const byCaller = units.some(el => el.value === 'caller');
    unique.disabled = !byCaller;
    unique.parentElement.hidden = !byCaller;
    unique.max = inputs[0].value || '0';
    const bad = inputs.find(el => !el.disabled && !el.validity.valid);
    for (const el of inputs) el.setAttribute('aria-invalid', String(!el.disabled && !el.validity.valid));
    if (bad) {
      const group = bad.closest('fieldset')?.querySelector('legend').textContent || 'Call volume';
      summary.textContent = 'Check inputs';
      results[0].textContent = bad === unique ? 'Distinct callers cannot exceed monthly calls' :
        group + ' · ' + bad.parentElement.textContent.trim();
      results[1].textContent = bad.validationMessage;
      return;
    }
    const calls = inputs[0].valueAsNumber;
    const minutes100 = calls * Math.round(inputs[1].valueAsNumber * 100);
    const bills = [...root.querySelectorAll('fieldset')].map((plan,i) => {
      const [base, allowance, overage] = [...plan.querySelectorAll('input')].map(el=>el.valueAsNumber);
      const unit = units[i].value;
      const usage100 = unit === 'caller' ? unique.valueAsNumber * 100 : unit === 'call' ? calls * 100 : minutes100;
      const extra100 = Math.max(0, usage100 - allowance * 100);
      const cents = Math.round(base*100) + Math.round(extra100 * Math.round(overage*100) / 100);
      results[i].textContent = (i ? 'Live' : 'AI') + ' · ' + money(cents) + ' for ' + count.format(usage100/100) + ' ' + unit + (usage100===100?'':'s');
      return cents;
    });
    const delta = bills[1]-bills[0];
    summary.textContent = delta === 0 ? 'Same monthly cost' :
      (delta>0?'AI':'Live') + ' costs ' + money(Math.abs(delta)) + ' less';
    if (event && !used) {
      used = true;
      window.gtag?.('event','answering_cost_used');
    }
  }
  presets.querySelectorAll('button').forEach(button => {
    button.addEventListener('click', () => {
      const n = Number(button.dataset.load);
      inputs[0].value = 80 * n;
      inputs[1].value = '2.55';
      unique.value = 60 * n;
      const plans = [['caller',79,100,0.79], ['minute',349,200,1.99]];
      root.querySelectorAll('fieldset').forEach((plan,i) => {
        units[i].value = plans[i][0];
        plan.querySelectorAll('input').forEach((el,j) => { el.value = plans[i][j+1]; });
      });
      context.textContent = 'Published rates · ' + 60*n + ' callers · ' + 204*n + ' billed minutes';
      calculate(true);
      summary.scrollIntoView({block:'center'});
    });
  });
  presets.hidden = false;
  const reset = root.querySelector('#phone-reset');
  reset.addEventListener('click', () => {
    inputs.forEach(el => { el.value = el.defaultValue; });
    units.forEach(el => { el.selectedIndex = 0; });
    context.textContent = 'Custom example · Fictional prices';
    calculate();
    inputs[0].focus();
  });
  root.addEventListener('input', event => {
    context.textContent = 'Edited inputs · Verify the rates and billing units against your quote';
    calculate(event);
  });
  calculate();
  root.querySelector('#phone-inputs').hidden = false;
  reset.hidden = false;
})();
