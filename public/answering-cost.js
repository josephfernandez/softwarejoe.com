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
  let used = false;
  function calculate(event) {
    const bad = inputs.find(el => !el.validity.valid);
    for (const el of inputs) el.setAttribute('aria-invalid', String(!el.validity.valid));
    if (bad) {
      const group = bad.closest('fieldset')?.querySelector('legend').textContent || 'Call volume';
      summary.textContent = 'Check inputs';
      results[0].textContent = group + ' · ' + bad.parentElement.textContent.trim();
      results[1].textContent = bad.validationMessage;
      return;
    }
    const calls = inputs[0].valueAsNumber;
    const minutes100 = calls * Math.round(inputs[1].valueAsNumber * 100);
    const bills = [...root.querySelectorAll('fieldset')].map((plan,i) => {
      const [base, allowance, overage] = [...plan.querySelectorAll('input')].map(el=>el.valueAsNumber);
      const unit = units[i].value;
      const usage100 = unit === 'call' ? calls * 100 : minutes100;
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
  const reset = root.querySelector('#phone-reset');
  reset.addEventListener('click', () => {
    inputs.forEach(el => { el.value = el.defaultValue; });
    units.forEach(el => { el.selectedIndex = 0; });
    calculate();
    inputs[0].focus();
  });
  root.addEventListener('input', calculate);
  calculate();
  root.querySelector('#phone-inputs').hidden = false;
  reset.hidden = false;
})();
