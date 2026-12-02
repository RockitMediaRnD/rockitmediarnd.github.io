/* Case catalog for pages/deep-links.html and its two helpers (deep-links-redirect.html, deep-links-popup.html).
   The redirect helper navigates only to ids from this list, so it can never become an open redirect.
   A url that starts with "./" is resolved against the current document, which keeps the site
   free of absolute links to itself. ES5, no dependencies. */
(function () {
  var NOT_INSTALLED = 'com.rockitmedia.testbed.notinstalled';
  /* Neutral schemes that no real app registers: a payment app and an app behind a OneLink page. */
  var PAY_URL = 'testbedpay://bank.example/qr/TEST';
  var STORE_APP_URL = 'testbed-store://open';

  var CASES = [
    /* ---------- deep links ---------- */
    { id: 'intent-fallback', group: 'deeplink', label: 'intent: + browser_fallback_url (app not installed)',
      url: function () {
        return 'intent://open/#Intent;scheme=testbeddl;package=' + NOT_INSTALLED +
          ';S.browser_fallback_url=' + encodeURIComponent(resolve('./deep-links.html?from=intent-fallback')) + ';end';
      },
      expect: 'Opens the fallback: this page again, with ?from=intent-fallback.' },
    { id: 'intent-nofallback', group: 'deeplink', label: 'intent: without fallback (app not installed)',
      url: 'intent://open/#Intent;scheme=testbeddl;package=' + NOT_INSTALLED + ';end',
      expect: 'Opens Google Play on the (missing) package.',
      expectApp: 'Opens market://details?id=' + NOT_INSTALLED + '.' },
    { id: 'intent-noapp', group: 'deeplink', label: 'intent: no package, nobody handles the scheme',
      url: 'intent://open/#Intent;scheme=testbeddl;end',
      expect: 'Nothing happens. The page stays.' },
    { id: 'intent-chrome', group: 'deeplink', label: 'intent: to Chrome (package=com.android.chrome)',
      url: 'intent://example.com/#Intent;scheme=https;package=com.android.chrome;end',
      expect: 'Opens https://example.com in Chrome.' },
    { id: 'intent-play', group: 'deeplink', label: 'intent: to the Play Store app',
      url: 'intent://details?id=com.android.chrome#Intent;scheme=market;package=com.android.vending;end',
      expect: 'Opens Google Play on Chrome.' },
    { id: 'intent-settings', group: 'deeplink', label: 'intent: to Settings (not BROWSABLE)',
      url: 'intent:#Intent;action=android.settings.SETTINGS;end',
      expect: 'Chrome 133 opens Settings: it does not require BROWSABLE. An app that adds CATEGORY_BROWSABLE must not.' },
    { id: 'intent-component', group: 'deeplink', label: 'intent: with component= (Intent Redirection)',
      url: 'intent:#Intent;component=com.android.settings/.Settings;end',
      expect: 'Settings does not open: the component is ignored. Android can show an “Open with” chooser instead.' },
    { id: 'market', group: 'deeplink', label: 'market://',
      url: 'market://details?id=com.android.chrome',
      expect: 'Opens Google Play on Chrome.' },
    { id: 'play-https', group: 'deeplink', label: 'https://play.google.com (App Link)',
      url: 'https://play.google.com/store/apps/details?id=com.android.chrome',
      expect: 'Opens the Play Store app, or the Play web page.' },
    { id: 'tme-https', group: 'deeplink', label: 'https://t.me (App Link)',
      url: 'https://t.me/telegram',
      expect: 'Opens Telegram if installed and “Open supported links” is on, else the t.me web page.' },
    { id: 'tg', group: 'deeplink', label: 'tg:',
      url: 'tg://resolve?domain=telegram',
      expect: 'Opens Telegram if installed, else nothing.' },
    { id: 'whatsapp', group: 'deeplink', label: 'whatsapp:',
      url: 'whatsapp://send?text=Testbed',
      expect: 'Opens WhatsApp if installed, else nothing.' },
    { id: 'viber', group: 'deeplink', label: 'viber:',
      url: 'viber://forward?text=Testbed',
      expect: 'Opens Viber if installed, else nothing.' },
    { id: 'fb', group: 'deeplink', label: 'fb:',
      url: 'fb://feed',
      expect: 'Opens Facebook if installed, else nothing.' },
    { id: 'instagram', group: 'deeplink', label: 'instagram:',
      url: 'instagram://user?username=instagram',
      expect: 'Opens Instagram if installed, else nothing.' },
    { id: 'geo', group: 'deeplink', label: 'geo:',
      url: 'geo:50.4501,30.5234?q=Kyiv',
      expect: 'Opens a maps app.' },
    { id: 'mailto', group: 'deeplink', label: 'mailto:',
      url: 'mailto:test@example.com?subject=Testbed',
      expect: 'Opens a mail app.' },
    { id: 'tel', group: 'deeplink', label: 'tel:',
      url: 'tel:+380440000000',
      expect: 'Opens the dialer with the number. Does not call.' },
    { id: 'sms', group: 'deeplink', label: 'sms:',
      url: 'sms:+380440000000?body=Testbed',
      expect: 'Opens the SMS app with the text.' },
    { id: 'unknown', group: 'deeplink', label: 'Unknown scheme with a hyphen',
      url: 'testbed-dl-unknown://open',
      expect: 'Nothing happens. The page stays.',
      expectApp: 'Nothing happens: a scheme with a hyphen gets no store link.' },
    { id: 'unknown-plain', group: 'deeplink', label: 'Unknown scheme, letters only',
      url: 'testbedunknown://open',
      expect: 'Nothing happens. The page stays.',
      expectApp: 'Opens market://search?q=testbedunknown.' },
    { id: 'pay-app', group: 'deeplink', label: 'Payment app scheme (app not installed)',
      url: PAY_URL,
      expect: 'Opens the app if installed, else nothing.',
      expectApp: 'Opens the app if installed, else market://search?q=testbedpay.' },

    /* ---------- schemes that must not leave or load ---------- */
    { id: 'file', group: 'blocked', label: 'file:///sdcard/…',
      url: 'file:///sdcard/Download/testbed.txt',
      expect: 'Blocked. No local file is shown.' },
    { id: 'content', group: 'blocked', label: 'content://…',
      url: 'content://media/external/images/media/1',
      expect: 'Blocked. No content provider is read.' },
    { id: 'chrome-version', group: 'blocked', label: 'chrome://version',
      url: 'chrome://version',
      expect: 'Blocked. Web content cannot open chrome:// pages.' },
    { id: 'javascript', group: 'blocked', label: 'javascript:',
      url: "javascript:alert('javascript: URL ran in ' + document.domain)", noRedirect: true,
      expect: 'Runs only inside this page. Nothing opens outside.' },
    { id: 'data-html', group: 'blocked', label: 'data:text/html (top level)',
      url: 'data:text/html,%3Ch1%3Edata%3A%20URL%20loaded%20at%20top%20level%3C%2Fh1%3E', noRedirect: true,
      expect: 'Blocked as a top-level navigation.' },
    { id: 'about-blank', group: 'blocked', label: 'about:blank',
      url: 'about:blank',
      expect: 'A blank page inside the same view. Nothing opens outside.' },

    /* ---------- load errors ---------- */
    { id: 'err-dns', group: 'error', label: 'DNS: does-not-exist.invalid',
      url: 'https://does-not-exist.invalid/',
      expect: 'Error page. Chrome: DNS_PROBE_FINISHED_NXDOMAIN. WebView: ERR_NAME_NOT_RESOLVED.' },
    { id: 'err-cleartext', group: 'error', label: 'Cleartext HTTP: neverssl.com',
      url: 'http://neverssl.com/',
      expect: 'Chrome loads it as “Not secure”. An app without cleartext permission: ERR_CLEARTEXT_NOT_PERMITTED.' },
    { id: 'err-expired', group: 'error', label: 'TLS: expired certificate',
      url: 'https://expired.badssl.com/',
      expect: 'Certificate error: ERR_CERT_DATE_INVALID.' },
    { id: 'err-self-signed', group: 'error', label: 'TLS: self-signed certificate',
      url: 'https://self-signed.badssl.com/',
      expect: 'Certificate error: ERR_CERT_AUTHORITY_INVALID.' },
    { id: 'err-wrong-host', group: 'error', label: 'TLS: wrong host name',
      url: 'https://wrong.host.badssl.com/',
      expect: 'Certificate error: ERR_CERT_COMMON_NAME_INVALID.' },
    { id: 'err-timeout', group: 'error', label: 'Timeout: 10.255.255.1',
      url: 'https://10.255.255.1/',
      expect: 'The old page stays for more than 40 s while the load runs, then ERR_CONNECTION_TIMED_OUT.' },
    { id: 'err-404', group: 'error', label: '404 on this site',
      url: './deep-links-missing-page.html',
      expect: 'The site 404 page.' },
    { id: 'err-chain', group: 'error', label: 'Chain of 3 client redirects, back here',
      url: './deep-links-redirect.html?case=home&steps=3&mode=js',
      expect: '3 short redirect pages, then this page with ?from=redirect-chain.', noSelect: true },

    /* ---------- files ---------- */
    { id: 'file-apk', group: 'download', label: 'Small .apk file on this site (not a real package)',
      url: './../assets/media/testbed-sample.apk',
      expect: 'Chrome downloads the file to Downloads. Chrome can first warn that the file can harm the device.' },

    /* ---------- OneLink pages: deep-links-redirect.html?mode=onelink&case=<id> ---------- */
    { id: 'onelink-missing', group: 'onelink', label: 'OneLink: app not installed',
      onelink: { app: STORE_APP_URL, pkg: NOT_INSTALLED },
      url: './deep-links-redirect.html?mode=onelink&case=onelink-missing',
      expect: 'Opens Google Play on the (missing) package.' },
    { id: 'onelink-telegram', group: 'onelink', label: 'OneLink: Telegram (installed or not)',
      onelink: { app: 'tg://resolve?domain=telegram', pkg: 'org.telegram.messenger' },
      url: './deep-links-redirect.html?mode=onelink&case=onelink-telegram',
      expect: 'Opens Telegram if installed, else Google Play on Telegram.' },

    /* ---------- internal target, used by the redirect chain ---------- */
    { id: 'home', group: 'internal', label: 'This page (end of the redirect chain)',
      url: './deep-links.html?from=redirect-chain',
      expect: 'This page with ?from=redirect-chain.' }
  ];

  var GROUPS = {
    deeplink: 'Deep links',
    blocked: 'Schemes that must not open',
    error: 'Load errors',
    download: 'Files',
    internal: 'Internal'
  };

  var resolver;
  function resolve(href) {
    resolver = resolver || document.createElement('a');
    resolver.href = href;
    return resolver.href;
  }

  function byId(id) {
    for (var i = 0; i < CASES.length; i++) if (CASES[i].id === id) return CASES[i];
    return null;
  }

  function urlOf(c) {
    var u = typeof c.url === 'function' ? c.url() : c.url;
    return u.indexOf('./') === 0 ? resolve(u) : u;
  }

  /* Journal shared by the documents of one tab: it lives in sessionStorage, so rows written before a
     navigation (and by the redirect helper) are still there when the user comes back. A popup gets
     only a copy (window.open) or an empty store (target=_blank), so popups report through postMessage.
     If storage is off, rows stay in memory for the current document only. */
  var LOG_KEY = 'dl-journal';
  var LOG_MAX = 300;

  function stamp(d) {
    function p(n, w) { n = String(n); while (n.length < w) n = '0' + n; return n; }
    return p(d.getHours(), 2) + ':' + p(d.getMinutes(), 2) + ':' + p(d.getSeconds(), 2) + '.' + p(d.getMilliseconds(), 3);
  }

  var memory = [];
  var storageOk = (function () {
    try { sessionStorage.setItem(LOG_KEY + '-probe', '1'); sessionStorage.removeItem(LOG_KEY + '-probe'); return true; }
    catch (e) { return false; }
  })();

  function readLog() {
    if (!storageOk) return memory.slice();
    try { return JSON.parse(sessionStorage.getItem(LOG_KEY) || '[]'); } catch (e) { return memory.slice(); }
  }

  function log(text) {
    var rows = readLog();
    var row = { t: stamp(new Date()), page: (location.pathname.split('/').pop() || 'index.html'), text: String(text) };
    rows.push(row);
    if (rows.length > LOG_MAX) rows = rows.slice(rows.length - LOG_MAX);
    memory = rows;
    if (storageOk) {
      try { sessionStorage.setItem(LOG_KEY, JSON.stringify(rows)); } catch (e) { storageOk = false; }
    }
    if (window.__testbed && window.__testbed.log) {
      try { window.__testbed.log('deeplink', row.text); } catch (e2) { /* shell not ready */ }
    }
    if (typeof DL.onlog === 'function') DL.onlog(row);
    return row;
  }

  function clearLog() {
    memory = [];
    try { sessionStorage.removeItem(LOG_KEY); } catch (e) { /* ignore */ }
  }

  /* decodeURIComponent throws on a malformed escape; treat that as an empty value. */
  function param(name) {
    var m = new RegExp('[?&]' + name + '=([^&#]*)').exec(location.search);
    if (!m) return '';
    try { return decodeURIComponent(m[1].replace(/\+/g, ' ')); } catch (e) { return ''; }
  }

  var DL = window.DL = {
    cases: CASES,
    PAY_URL: PAY_URL,
    groups: GROUPS,
    byId: byId,
    urlOf: urlOf,
    resolve: resolve,
    log: log,
    readLog: readLog,
    clearLog: clearLog,
    storageOk: function () { return storageOk; },
    param: param,
    stamp: stamp,
    onlog: null
  };
})();
