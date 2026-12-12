// Keep the worked example readable when scripts are disabled.
(() => {
    const example = document.getElementById('startup-example');
    if (!example) return;
    const slider = example.querySelector('#weekly-orders');
    const dollars = new Intl.NumberFormat('en-US', {
        style: 'currency', currency: 'USD', maximumFractionDigits: 0
    });
    const premium = 7500 + 12 * (100 - 150);
    function update() {
        const orders = slider.valueAsNumber;
        const hours = orders * 52 * (10 - 4) / 60;
        const value = Math.round(hours * 40);
        const difference = value - premium;
        example.querySelector('#order-count').value = orders;
        example.querySelector('#startup-balance').textContent = difference === 0
            ? 'Break-even'
            : dollars.format(Math.abs(difference)) + (difference > 0 ? ' above break-even' : ' short of break-even');
        example.querySelector('#startup-time').textContent =
            'At ' + orders + (orders === 1 ? ' order' : ' orders') + ' a week, ' +
            hours.toLocaleString('en-US') + ' staff hours saved per year are worth ' + dollars.format(value) + '.';
    }
    slider.addEventListener('input', update);
    slider.addEventListener('change', () => {
        window.gtag?.('event', 'startup_example_used');
    }, {once:true});
    update();
    example.querySelector('.startup-controls').hidden = false;
})();
