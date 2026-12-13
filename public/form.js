// Email, phone and calendar links remain usable when the form script is unavailable.
(function () {
    var form = document.getElementById('contact-form');
    if (!form) return;

    var loadedAt = Date.now();
    var btn = form.querySelector('button[type="submit"]');
    var status = document.getElementById('form-status');

    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        if (btn.disabled || !form.reportValidity()) return;
        var label = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Sending…';
        status.textContent = '';
        status.className = 'form-status';

        try {
            // Rapid autofill can submit before the server's three-second minimum.
            var wait = 3200 - (Date.now() - loadedAt);
            if (wait > 0) await new Promise(function (resolve) { setTimeout(resolve, wait); });
            if (!form.checkValidity()) {
                form.reportValidity();
                btn.disabled = false;
                btn.textContent = label;
                return;
            }
            var data = Object.fromEntries(new FormData(form));
            data.t = loadedAt;
            var response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
            if (!response.ok || (await response.json()).accepted !== true) {
                throw new Error('Delivery unconfirmed');
            }
        } catch (err) {
            btn.disabled = false;
            btn.textContent = label;
            status.textContent = 'We couldn’t confirm delivery. Your message is still here. Try again or email joe@softwarejoe.com directly.';
            status.className = 'form-status error';
            status.scrollIntoView({block: 'nearest'});
            return;
        }

        try {
            if (typeof window.gtag === 'function') {
                window.gtag('event', 'generate_lead', { method: 'contact_accepted' });
            }
        } finally {
            window.location.href = '/thanks/';
        }
    });

    var panel = document.getElementById('message-panel');
    var link = document.getElementById('write-joe');
    if (panel) panel.hidden = false;
    if (link) link.hidden = false;
})();
