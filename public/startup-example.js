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
    const year = 52;
    const inputs = [
        ['build', 'Build cost', 9999999],
        ['rate', 'Staff rate', 9999],
        ['current', 'Current app cost', 999999],
        ['new', 'New tool cost', 999999],
        ['saved', 'Minutes saved', 1440]
    ].map(([id, label, max]) => ({field: get('startup-' + id), label, max}));
    const volumeField = get('order-count');
    const save = get('save-startup');
    function scale(count) {
        const max = [100, 1000, 10000, 100000, 1000000].find(n => n >= count);
        orders.max = String(max);
        get('volume-max').textContent = max.toLocaleString('en-US');
        get('volume-mid').textContent = (max / 2).toLocaleString('en-US');
    }
    const summary = example.querySelector('.startup-summary');
    const threshold = get('order-threshold');
    const countdown = get('launch-countdown');
    const calendarLabel = new Intl.DateTimeFormat('en-US', {
        month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'
    });
    // Use the reader's calendar date. A launch week is seven dates across clock changes.
    function launchDate(start, weeks) {
        return new Date(Date.UTC(start.getFullYear(), start.getMonth(), start.getDate() + weeks * 7));
    }
    function showLaunchDate(valid) {
        if (!countdown) return;
        const now = new Date();
        const target = launchDate(now, delay.valueAsNumber);
        const show = valid && delay.valueAsNumber > 0 && target.getUTCFullYear() <= 2200;
        get('launch-plan').hidden = !show;
        countdown.href = '/days-until-calculator/';
        if (!show) {
            get('launch-start').textContent = '';
            return;
        }
        get('launch-start').textContent = 'If you start today, you’d launch on ' + calendarLabel.format(target) + '.';
        countdown.href = '/days-until-calculator/#until=' + target.toISOString().slice(0, 10);
        countdown.textContent = 'Open launch countdown →';
    }
    function update() {
        const count = orders.valueAsNumber;
        const weeks = year - delay.valueAsNumber;
        get('delay-count').value = delay.value;
        const rawVolume = volumeField.value.trim();
        const invalidVolume = !/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(rawVolume) || Number(rawVolume.replaceAll(',', '')) > 1000000;
        volumeField.setAttribute('aria-invalid', String(invalidVolume));
        let error = invalidVolume ? 'Enter 0 to 1,000,000 whole orders per week.' : '';
        const values = inputs.map(({field, label, max}) => {
            const raw = field.value.trim();
            const valid = /^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(raw);
            const value = Number(raw.replaceAll(',', ''));
            const invalid = !valid || value > max;
            field.setAttribute('aria-invalid', String(invalid));
            if (invalid && !error) error = label + ' must be a whole number from 0 to ' + max.toLocaleString('en-US') + '.';
            return value;
        });
        get('startup-error').textContent = error;
        summary.hidden = threshold.hidden = !!error;
        showLaunchDate(!error);
        save.disabled = !!error;
        if (error) return;
        const [build, rate, current, newFee, minutes] = values;
        // Work in 1/(52 * 60) dollars so fee and minute prorations stay exact.
        const unit = year * 60;
        const money = amount => {
            const raw = BigInt(amount);
            return format(Number(((raw < 0n ? -raw : raw) * 100n + 1560n) / 3120n));
        };
        const feeSaving = (current - newFee) * 12 * 60;
        const perOrder = rate * minutes * year;
        const extra = build * unit - feeSaving * weeks;
        const value = BigInt(count * weeks) * BigInt(perOrder);
        const gap = value - BigInt(extra);
        save.onclick = () => {
            if (save.disabled) return;
            save.dispatchEvent(new CustomEvent('export-plan', {
                detail: [count, year - weeks, build, current, newFee, minutes, rate]
            }));
        };
        const totalMinutes = count * weeks * minutes;
        const saved = [Math.floor(totalMinutes / 60).toLocaleString('en-US') + 'h', totalMinutes % 60 + 'm'].join(' ');
        get('startup-balance').textContent = !gap ? 'Break-even' :
            money(gap) + (gap > 0 ? ' above break-even' : ' short of break-even');
        get('startup-time').textContent = weeks ?
            'Time saved over ' + weeks + (weeks === 1 ? ' week' : ' weeks') + ' is ' + saved + ', worth ' + money(value) + '. ' +
            (extra < 0 ? 'The new tool also saves ' + money(extra) + ' in costs.' : 'The extra cost is ' + money(extra) + '.') :
            'There are no weeks left to save time in year one. The build fee is ' + money(build * unit) + '.';
        if (extra <= 0) {
            threshold.textContent = 'The build and new fees fit within the current app budget even without staff time savings.';
        } else if (!weeks || !perOrder) {
            threshold.textContent = 'No order volume can recover the extra cost with these settings.';
        } else {
            const minimum = Math.ceil(extra / (weeks * perOrder));
            threshold.textContent = 'At this launch date, it takes at least ' + minimum.toLocaleString('en-US') +
                (minimum === 1 ? ' order' : ' orders') + ' a week to cover the extra cost in year one.';
        }
        const weekly = count * perOrder + feeSaving;
        const latest = get('startup-latest');
        const volume = count.toLocaleString('en-US') + (count === 1 ? ' order' : ' orders') + ' a week';
        if (weekly < 0 && !build) {
            latest.textContent = 'Only a full year of waiting avoids a loss at ' + volume + '.';
        } else if (!build) {
            latest.textContent = 'Every launch week breaks even or better at ' + volume + '.';
        } else if (weekly * year < build * unit) {
            latest.textContent = 'At ' + volume + ', even an immediate launch falls short.';
        } else {
            const wait = year - Math.ceil(build * unit / weekly);
            const limit = calendarLabel.format(launchDate(new Date(), wait));
            latest.textContent = wait ?
                'To break even at ' + volume + ', launch within ' + wait + (wait === 1 ? ' week' : ' weeks') + ' (by ' + limit + ').' :
                'At ' + volume + ', only an immediate launch covers costs.';
        }
    }
    const once = new Set();
    function track(name) {
        if (!once.has(name)) window.gtag?.('event', name);
        once.add(name);
    }
    function setVolume(n) {
        scale(n);
        orders.value = String(n);
        volumeField.value = String(n);
    }
    function typedVolume() {
        const n = Number(volumeField.value.replaceAll(',', ''));
        if (Number.isInteger(n) && n >= 0 && n <= 1000000) {
            scale(n);
            orders.value = String(n);
        }
        update();
    }
    volumeField.addEventListener('input', typedVolume);
    volumeField.addEventListener('change', () => { if (!summary.hidden) track('startup_example_used'); });
    example.addEventListener('input', () => { get('plan-status').textContent = ''; });
    for (const input of [orders, delay]) {
        input.addEventListener('input', () => {
            if (input === orders) volumeField.value = orders.value;
            update();
        });
        input.addEventListener('change', () => {
            track('startup_example_used');
            if (input === delay) track('startup_delay_used');
        });
    }
    for (const {field} of inputs) {
        field.addEventListener('input', () => {
            get('startup-dispatch').hidden = true;
            update();
        });
        field.addEventListener('change', () => { if (!summary.hidden) track('startup_costs_used'); });
    }
    function resetPrices() {
        get('plan-status').textContent = '';
        get('startup-dispatch').hidden = true;
        for (const {field} of inputs) field.value = field.defaultValue;
    }
    // Open the worked case on the first visit, preserving a reader’s own figures.
    document.querySelector('[data-cta="startup_cost_intro"]')?.addEventListener('click', event => {
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        if ([orders, volumeField, delay, ...inputs.map(item => item.field)].some(field => field.value !== field.defaultValue)) return;
        loadEightWeeks();
    }, {once:true});
    function loadEightWeeks() {
        resetPrices();
        setVolume(40);
        delay.value = '8';
        update();
    }
    if (countdown) countdown.onclick = () => track('startup_countdown');
    get('launch-eight').onclick = () => {
        loadEightWeeks();
        track('startup_delay_sample');
    };
    get('launch-reset').onclick = () => {
        resetPrices();
        setVolume(Number(orders.defaultValue));
        delay.value = delay.defaultValue;
        update();
    };
    document.querySelector('[data-cta="startup_workbook"]').onclick = () => track('startup_workbook_requested');
    if (window.location && new URLSearchParams(window.location.search).get('plan') === 'dispatch') {
        get('startup-build').value = '25000';
        get('startup-new').value = '200';
        setVolume(124);
        delay.value = '0';
        get('startup-dispatch').hidden = false;
    }
    typedVolume();
    window.addEventListener('pageshow', typedVolume);
    window.addEventListener('focus', update);
    // A tab left open overnight should still show dates relative to today.
    if (window.setInterval) {
        let last = new Date().toDateString();
        window.setInterval(() => {
            const day = new Date().toDateString();
            if (last !== day) {
                last = day;
                update();
            }
        }, 30000);
    }
    example.querySelector('.startup-controls').hidden = false;
    example.querySelector('.launch-presets').hidden = false;
})();
