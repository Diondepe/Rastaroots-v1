/* RastaRoots cookie settings.
   Analytics: Google Analytics for aggregate visit statistics only (UK PECR
   statistical-purposes exemption), on unless the visitor switches it off.
   Marketing: the Meta (Facebook/Instagram) pixel. Advertising cookies are NOT
   exempt, so it is off until the visitor says yes. While META_PIXEL_ID is empty,
   nothing about marketing is shown or loaded.
   Choices are stored in localStorage: rrCookieConsent and rrAdsConsent
   (granted | denied). */
(function () {
  var META_PIXEL_ID = '1515470027314697';
  var KEY = 'rrCookieConsent';
  var ADS = 'rrAdsConsent';
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function g() { window.dataLayer = window.dataLayer || []; window.dataLayer.push(arguments); }
  function isOn() { return get() !== 'denied'; }
  function getAds() { try { return localStorage.getItem(ADS); } catch (e) { return null; } }
  function setAds(v) { try { localStorage.setItem(ADS, v); } catch (e) {} }
  function adsOn() { return !!META_PIXEL_ID && getAds() === 'granted'; }
  var pixelLoaded = false;
  function loadPixel() {
    if (pixelLoaded || !adsOn()) return;
    pixelLoaded = true;
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', META_PIXEL_ID);
    window.fbq('track', 'PageView');
  }
  function clearMeta() {
    var host = location.hostname.replace(/^www\./, '');
    ['_fbp', '_fbc'].forEach(function (n) {
      ['', '; domain=.' + host, '; domain=' + location.hostname].forEach(function (d) {
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
      });
    });
  }
  window.rrAdsAllowed = adsOn;
  function apply(on) { g('consent', 'update', { analytics_storage: on ? 'granted' : 'denied' }); }
  function clearGa() {
    var host = location.hostname.replace(/^www\./, '');
    document.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (n === '_ga' || n.indexOf('_ga_') === 0) {
        ['', '; domain=.' + host, '; domain=' + location.hostname].forEach(function (d) {
          document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d;
        });
      }
    });
  }
  function css() {
    if (document.getElementById('rr-cc-css')) return;
    var s = document.createElement('style');
    s.id = 'rr-cc-css';
    s.textContent = '#rr-cc{position:fixed;left:16px;right:16px;bottom:16px;z-index:10000;max-width:440px;margin:0 auto;background:#06170e;color:#fff9ee;border:1px solid rgba(244,216,138,.35);border-radius:14px;padding:18px 18px 16px;font:15px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 12px 32px rgba(0,0,0,.35)}' +
      '#rr-cc p{margin:0 0 12px}#rr-cc a{color:#f4d88a}#rr-cc strong{color:#f4d88a}' +
      '#rr-cc .rr-cc-row{display:flex;gap:10px;flex-wrap:wrap}' +
      '#rr-cc button{flex:1 1 auto;min-height:44px;border-radius:999px;padding:10px 16px;font:600 14px system-ui,sans-serif;cursor:pointer;border:1px solid #f4d88a}' +
      '#rr-cc .rr-cc-toggle{background:#f4d88a;color:#06170e}#rr-cc .rr-cc-close{background:transparent;color:#f4d88a}' +
      '@media (max-width:700px){#rr-cc{bottom:86px}}';
    document.head.appendChild(s);
  }
  function close() { var b = document.getElementById('rr-cc'); if (b) b.remove(); }
  function show() {
    css(); close();
    var on = isOn();
    var d = document.createElement('div');
    d.id = 'rr-cc';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'Cookie settings');
    d.innerHTML = '<p><strong>Cookie settings</strong></p>' +
      '<p>We use Google Analytics cookies to count visits and see which pages people find useful. ' +
      (META_PIXEL_ID ? '' : 'No advertising cookies, and nothing is used to target you. ') +
      'Analytics is currently <strong>' + (on ? 'on' : 'off') + '</strong>. ' +
      '<a href="/privacy.html#privacy-details">Privacy</a></p>' +
      (META_PIXEL_ID ? '<p>Marketing cookies (Meta, for our Facebook and Instagram ads) are <strong>' + (adsOn() ? 'on' : 'off') + '</strong>.</p>' : '') +
      '<div class="rr-cc-row"><button type="button" class="rr-cc-toggle">' + (on ? 'Turn analytics off' : 'Turn analytics on') + '</button>' +
      (META_PIXEL_ID ? '<button type="button" class="rr-cc-ads">' + (adsOn() ? 'Turn marketing off' : 'Turn marketing on') + '</button>' : '') +
      '<button type="button" class="rr-cc-close">Close</button></div>';
    document.body.appendChild(d);
    d.querySelector('.rr-cc-toggle').addEventListener('click', function () {
      var next = !isOn();
      set(next ? 'granted' : 'denied');
      apply(next);
      if (!next) clearGa();
      show();
    });
    var ab = d.querySelector('.rr-cc-ads');
    if (ab) ab.addEventListener('click', function () {
      var next = !adsOn();
      setAds(next ? 'granted' : 'denied');
      if (next) loadPixel(); else { clearMeta(); if (window.fbq) window.fbq('consent', 'revoke'); }
      show();
    });
    d.querySelector('.rr-cc-close').addEventListener('click', close);
    d.querySelector('.rr-cc-toggle').focus();
  }
  // First visit, once the pixel is set up: ask before any marketing cookie is set.
  // "Allow" and "No thanks" are equally prominent, as the ICO expects.
  function ask() {
    css(); close();
    var d = document.createElement('div');
    d.id = 'rr-cc';
    d.setAttribute('role', 'dialog');
    d.setAttribute('aria-label', 'Marketing cookies');
    d.innerHTML = '<p><strong>Can we use marketing cookies?</strong></p>' +
      '<p>They let Meta tell us which of our Facebook and Instagram ads bring people here, and show RastaRoots to people who have visited. ' +
      'Say no and the site works just the same. <a href="/privacy.html#privacy-details">Privacy</a></p>' +
      '<div class="rr-cc-row"><button type="button" class="rr-cc-toggle rr-cc-yes">Allow</button>' +
      '<button type="button" class="rr-cc-toggle rr-cc-no">No thanks</button></div>';
    document.body.appendChild(d);
    d.querySelector('.rr-cc-yes').addEventListener('click', function () { setAds('granted'); loadPixel(); close(); });
    d.querySelector('.rr-cc-no').addEventListener('click', function () { setAds('denied'); close(); });
  }
  window.rrCookieSettings = function (e) { if (e && e.preventDefault) e.preventDefault(); show(); };
  function init() {
    if (!isOn()) apply(false);
    if (META_PIXEL_ID) { if (getAds() === null) ask(); else loadPixel(); }
    document.querySelectorAll('[data-cookie-settings]').forEach(function (a) { a.addEventListener('click', window.rrCookieSettings); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
