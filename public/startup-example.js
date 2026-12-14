// Keep the worked example readable when scripts are disabled.
(() => {
    const example = document.getElementById('startup-example');
    if (!example) return;
    const get = id => example.querySelector('#' + id);
    const orders = get('weekly-orders');
    const delay = get('launch-weeks');
    if (!delay) return;
    const format = cents => (cents / 100).toLocaleString('en-US', {
        style: 'currency', currency: 'USD', minimumFractionDigits: cents % 100 ? 2 : 0
    });
    const build = 7500, annualFeeSaving = 12 * (150 - 100), year = 52;
    function update() {
        const count = orders.valueAsNumber;
        const weeks = year - delay.valueAsNumber;
        // Compare exact amounts in 52nds of a dollar before rounding for display.
        const extra = build * year - annualFeeSaving * weeks;
        const value = count * weeks * 4;
        const gap = value * year - extra;
        const hours = count * weeks / 10;
        get('order-count').value = count;
        get('delay-count').value = delay.value;
        get('startup-balance').textContent = !gap ? 'Break-even' :
            format(Math.round(Math.abs(gap) * 100 / year)) + (gap > 0 ? ' above break-even' : ' short of break-even');
        get('startup-time').textContent = weeks ?
            'In ' + weeks + (weeks === 1 ? ' week, ' : ' weeks, ') +
            hours.toLocaleString('en-US') + (hours === 1 ? ' staff hour saved is worth ' : ' staff hours saved are worth ') +
            format(value * 100) + '. The extra cost is ' + format(Math.round(extra * 100 / year)) + '.' :
            'There are no weeks left to save time in year one. You still pay the full build fee.';
        get('order-threshold').textContent = weeks ?
            'At this launch date, it takes at least ' + Math.ceil(extra / (weeks * 4 * year)).toLocaleString('en-US') +
            ' orders a week to cover the extra cost in year one.' :
            'No order volume can recover the build cost by the end of this year.';
    }
    const once = new Set();
    function track(name) {
        if (!once.has(name)) window.gtag?.('event', name);
        once.add(name);
    }
    for (const input of [orders, delay]) {
        input.addEventListener('input', update);
        input.addEventListener('change', () => {
            track('startup_example_used');
            if (input === delay) track('startup_delay_used');
        });
    }
    get('launch-eight').onclick = () => {
        orders.value = '40';
        delay.value = '8';
        update();
        track('startup_delay_sample');
    };
    get('launch-reset').onclick = () => {
        orders.value = orders.defaultValue;
        delay.value = delay.defaultValue;
        update();
    };
    document.querySelector('[data-cta="startup_workbook"]').onclick = () => track('startup_workbook_requested');
    update();
    window.addEventListener('pageshow', update);
    example.querySelector('.startup-controls').hidden = false;
    example.querySelector('.launch-presets').hidden = false;
})();
