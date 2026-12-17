// Shared attribution and click events. Form and booking success are tracked separately.
(function () {
    var KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'ref'];

    // 1. Capture UTM / ref params on landing and persist them for the session,
    //    so the original source survives navigation to the booking tool / form.
    var params = new URLSearchParams(window.location.search);
    KEYS.forEach(function (k) {
        var v = params.get(k);
        if (v) { try { sessionStorage.setItem('sj_' + k, v); } catch (e) {} }
    });

    function stored() {
        var out = {};
        KEYS.forEach(function (k) {
            var v = null;
            try { v = sessionStorage.getItem('sj_' + k); } catch (e) {}
            if (v) out[k] = v;
        });
        return out;
    }

    var attribution = stored();
    // Save the first known site path per tab, excluding arbitrary 404 URLs,
    // query strings, fragments and external referrer details.
    var entry = '';
    try {
        entry = sessionStorage.getItem('sj_entry') || '';
        if (!entry && (location.pathname === '/hi/' || location.pathname === '/app-idea/' || location.pathname === '/ai-app-rescue/' || !document.querySelector('meta[name="robots"][content*="noindex"]'))) {
            entry = location.pathname;
            sessionStorage.setItem('sj_entry', entry);
        }
    } catch (e) {}

    // 2. Only forward campaign tags to the external calendar.
    document.querySelectorAll('a[data-cta="calendar_external"]').forEach(function (a) {
        if (a.origin !== 'https://cal.com') return;
        var url = new URL(a.href);
        Object.keys(attribution).forEach(function (k) {
            if (k.startsWith('utm_')) url.searchParams.set(k, attribution[k]);
        });
        a.href = url.href;
    });

    // 3. Attach attribution to the contact form as hidden fields.
    var form = document.querySelector('.contact-form');
    if (form) {
        if (entry) attribution.landing_path = entry;
        Object.keys(attribution).forEach(function (k) {
            var input = document.createElement('input');
            input.type = 'hidden';
            input.name = k;
            input.value = attribution[k];
            form.appendChild(input);
        });
    }

    // 4. These events measure intent only.
    function track(name) {
        if (window.gtag) {
            window.gtag('event', 'cta_click', { cta_name: name });
            // The category report uses event names so no custom GA4 field is required.
            // These are the same taps as the corresponding CTA clicks, never leads.
            var category = /^(?:home|hi)_category_(ai|automation|software)$/.exec(name);
            if (category) window.gtag('event', 'service_open_' + category[1]);
        }
        if (window.plausible) window.plausible('CTA: ' + name);
    }

    // Count the first visit to each step per page view, separately from accepted leads.
    var intentSeen = new Set();
    document.querySelectorAll('[data-cta]').forEach(function (el) {
        el.addEventListener('click', function () {
            track(el.getAttribute('data-cta'));
            var href = el.getAttribute('href');
            var event = (href === '#book' || el.getAttribute('data-cta') === 'footer_book') ? 'booking_intent' :
                href === '/quote-automation/#quote-example' ? 'quote_example_open' : '';
            var name = el.getAttribute('data-cta');
            if (/^(?:guide_next_[12]|workflow_chart_(?:open|download))$/.test(name)) event = name;
            if (event && window.gtag && !intentSeen.has(event)) {
                intentSeen.add(event);
                window.gtag('event', event);
            }
        });
    });

    if (form) {
        form.addEventListener('submit', function () { track('contact_form_submit'); });
    }
})();
