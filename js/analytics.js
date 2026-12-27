// The consent library is self-hosted. No Google Analytics request before opt-in.
(() => {
    const cc = window.CookieConsent;
    if (!cc) return;
    const property = 'G-8JCW99QD75';
    const path = '/life-list-100-legal/';
    const home = 'https://siyuanhe0812-code.github.io' + path;
    const store = 'https://apps.apple.com/app/life-list-100/id6841518629';
    const storeButtons = document.querySelectorAll('a[href="' + store + '"]');
    const campaign = 'll100_pilot';
    const media = new Map([
        ['youtube', 'video'], ['instagram', 'social'], ['facebook', 'social'],
        ['reddit', 'social'], ['substack', 'email']
    ]);
    let activeStore = store;
    function setStore(url) {
        activeStore = url;
        for (const link of storeButtons) link.href = url;
    }
    function campaignChannel(config) {
        const query = new URLSearchParams(location.search);
        const single = key => query.getAll(key).length === 1 ? query.get(key).toLowerCase() : '';
        const source = single('utm_source');
        const medium = single('utm_medium');
        const pilot = single('utm_campaign') === campaign && media.has(source)
            && (media.get(source) === medium || (source === 'substack' && medium === 'referral'));
        if (media.has(source) || source === 'google') {
            config.campaign_source = source;
            config.campaign_medium = ['social', 'organic', 'email', 'referral', 'video'].includes(medium)
                ? medium : 'referral';
        }
        if (pilot) config.campaign_name = campaign;
        return pilot ? source : 'website';
    }
    const settings = document.getElementById('privacy-choice');
    const disabled = 'ga-disable-' + property;
    window[disabled] = true;
    let started = false;

    function gtag() { window.dataLayer.push(arguments); }

    function clearAnalytics() {
        // Keep the preference cookie and leave other GitHub Pages sites alone.
        for (const pair of document.cookie.split(';')) {
            const name = pair.split('=')[0].trim();
            if (!/^ll100_+ga(?:_|$)/.test(name)) continue;
            for (const domain of ['', '; Domain=' + location.hostname]) {
                document.cookie = name + '=; Max-Age=0; Path=' + path + domain + '; SameSite=Lax';
            }
        }
    }

    function hasConsent() {
        return cc.validConsent() && cc.acceptedCategory('analytics');
    }

    function update() {
        if (!hasConsent()) {
            window[disabled] = true;
            setStore(store);
            clearAnalytics();
            if (started) location.reload();
            return;
        }
        if (started || location.origin + path !== home ||
            ![path, path + 'index.html'].includes(location.pathname)) return;
        started = true;
        window[disabled] = false;
        window.dataLayer = window.dataLayer || [];
        gtag('consent', 'default', {
            analytics_storage: 'granted', ad_storage: 'denied',
            ad_user_data: 'denied', ad_personalization: 'denied'
        });
        gtag('js', new Date());
        const config = {
            allow_google_signals: false, allow_ad_personalization_signals: false,
            cookie_prefix: 'll100', cookie_path: path, cookie_domain: 'none',
            cookie_expires: 90 * 86400, cookie_update: false,
            page_location: home, page_referrer: '', page_title: document.title
        };
        // Exclude arbitrary query strings, referrer paths and URL fragments.
        if (/^https?:\/\//.test(document.referrer)) {
            config.page_referrer = new URL(document.referrer).origin + '/';
        }
        const channel = campaignChannel(config);
        // Only a fixed Apple campaign code is forwarded, never the raw query string.
        setStore('https://apps.apple.com/app/apple-store/id6841518629?pt=129744999&ct='
            + campaign + '_' + channel + '&mt=8');
        gtag('config', property, config);
        const script = document.createElement('script');
        script.async = true;
        script.referrerPolicy = 'origin';
        script.src = 'https://www.googletagmanager.com/gtag/js?id=' + property;
        document.head.appendChild(script);
    }

    document.addEventListener('click', e => {
        const link = e.target.closest('a');
        if (!link || link.href !== activeStore || !started || window[disabled] || !hasConsent()) return;
        gtag('event', 'store_click', {
            send_to: property, store: 'app_store',
            placement: link.closest('#download') ? 'bottom' : 'hero'
        });
    });

    const channel = window.BroadcastChannel ? new BroadcastChannel('ll100-cookie-settings') : null;
    if (channel) channel.onmessage = () => location.reload();
    window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
    const reopen = () => cc.show(true);
    const showSettings = location.hash === '#cookie-settings';
    cc.run({
        mode: 'opt-in', revision: 1, hideFromBots: false, autoShow: !showSettings,
        cookie: { name: 'll100_consent', path, domain: '', expiresAfterDays: 180 },
        categories: { necessary: { enabled: true, readOnly: true }, analytics: {} },
        guiOptions: { consentModal: { layout: 'box', position: 'bottom right', equalWeightButtons: true } },
        language: {
            default: 'en',
            translations: { en: {
                consentModal: {
                    title: 'Help us understand what works',
                    description: 'May we use Google Analytics cookies to measure visits and clicks, and add a channel code to App Store links so Apple can report downloads by source? You can change your choice anytime in Cookie settings. <a href="privacy.html#website-analytics">Privacy policy</a>',
                    acceptAllBtn: 'Allow analytics', acceptNecessaryBtn: 'Decline'
                },
                preferencesModal: {
                    title: 'Cookie settings', acceptAllBtn: 'Allow analytics',
                    acceptNecessaryBtn: 'Decline', savePreferencesBtn: 'Save choices',
                    sections: [
                        { title: 'Remember my choice', linkedCategory: 'necessary' },
                        { title: 'Google Analytics and App Store campaign links', linkedCategory: 'analytics' }
                    ]
                }
            }}
        },
        onConsent: update,
        onChange: () => { channel?.postMessage('changed'); update(); }
    }).then(() => {
        settings.hidden = document.getElementById('choice-divider').hidden = false;
        settings.addEventListener('click', reopen);
        if (showSettings) {
            history.replaceState(null, '', location.pathname + location.search);
            reopen();
        }
    });
})();
