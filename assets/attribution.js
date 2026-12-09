/* RastaRoots sales attribution.
   Works out where this visit came from (UTM tags first, then the referring site)
   and adds it as UTM tags to every link into shop.rastarootslife.com, so Shopify
   records the real source of each order (Instagram, TikTok, Google, newsletter...)
   instead of just "rastarootslife.com". No cookies: the source is kept in
   sessionStorage for this tab only, and not at all if analytics was declined. */
(function () {
  var SHOP = 'shop.rastarootslife.com';
  var KEY = 'rrAttr';
  var denied = false;
  try { denied = localStorage.getItem('rrCookieConsent') === 'denied'; } catch (e) {}

  function fromReferrer(ref) {
    if (!ref) return null;
    var h;
    try { h = new URL(ref).hostname.replace(/^www\./, ''); } catch (e) { return null; }
    if (/(^|\.)rastarootslife\.com$/.test(h)) return null; // internal
    var map = [
      [/instagram\.com$/, 'instagram', 'social'],
      [/(facebook\.com|fb\.com|fb\.me)$/, 'facebook', 'social'],
      [/tiktok\.com$/, 'tiktok', 'social'],
      [/threads\.(net|com)$/, 'threads', 'social'],
      [/(youtube\.com|youtu\.be)$/, 'youtube', 'social'],
      [/(t\.co|x\.com|twitter\.com)$/, 'x', 'social'],
      [/linkedin\.com|lnkd\.in$/, 'linkedin', 'social'],
      [/pinterest\./, 'pinterest', 'social'],
      [/(whatsapp\.com|wa\.me)$/, 'whatsapp', 'social'],
      [/(chatgpt\.com|openai\.com)$/, 'chatgpt', 'ai'],
      [/perplexity\.ai$/, 'perplexity', 'ai'],
      [/gemini\.google\.com$/, 'gemini', 'ai'],
      [/copilot\.microsoft\.com$/, 'copilot', 'ai'],
      [/claude\.ai$/, 'claude', 'ai'],
      [/(list-manage\.com|mailchimp\.com|mailchi\.mp|eepurl\.com)$/, 'rootz-letter', 'email'],
      [/(mail\.google\.com|outlook\.|mail\.yahoo\.)/, 'webmail', 'email'],
      [/(^|\.)google\./, 'google', 'organic'],
      [/bing\.com$/, 'bing', 'organic'],
      [/duckduckgo\.com$/, 'duckduckgo', 'organic'],
      [/(yahoo\.|ecosia\.org$)/, h.split('.')[0], 'organic']
    ];
    for (var i = 0; i < map.length; i++) {
      if (map[i][0].test(h)) return { s: map[i][1], m: map[i][2] };
    }
    return { s: h, m: 'referral' };
  }

  // 1. What brought this visit here?
  var q = new URLSearchParams(location.search);
  var attr = null;
  if (q.get('utm_source')) {
    attr = { s: q.get('utm_source'), m: q.get('utm_medium') || '',
             c: q.get('utm_campaign') || '', t: q.get('utm_content') || '' };
  } else {
    attr = fromReferrer(document.referrer);
  }
  var stored = null;
  try { stored = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) {}
  if (attr) {
    if (!denied) { try { sessionStorage.setItem(KEY, JSON.stringify(attr)); } catch (e) {} }
  } else {
    attr = stored || { s: 'direct', m: 'none' };
  }

  var fbclid = q.get('fbclid');
  try {
    if (fbclid) sessionStorage.setItem('rrFbclid', fbclid);
    else fbclid = sessionStorage.getItem('rrFbclid');
  } catch (e) {}

  // 2. Tag every link into the shop
  var page = (location.pathname.replace(/^\/|\.html$/g, '') || 'home').slice(0, 60);
  function tag(a) {
    var u;
    try { u = new URL(a.href); } catch (e) { return; }
    if (u.hostname !== SHOP) return;
    if (!u.searchParams.get('utm_source')) {
      u.searchParams.set('utm_source', attr.s);
      u.searchParams.set('utm_medium', attr.m || 'none');
      if (attr.c) u.searchParams.set('utm_campaign', attr.c);
      // content = the original post/link (if tagged) + the site page the buy click came from
      u.searchParams.set('utm_content', (attr.t ? attr.t + '__' : '') + 'site-' + page);
    }
    // Meta ad clicks: pass the click id on to the shop so the sale can be matched to
    // the ad, but only if the visitor allowed marketing cookies.
    if (fbclid && typeof window.rrAdsAllowed === 'function' && window.rrAdsAllowed()) {
      u.searchParams.set('fbclid', fbclid);
    }
    a.href = u.toString();
  }
  function tagAll() {
    var links = document.querySelectorAll('a[href*="' + SHOP + '"]');
    for (var i = 0; i < links.length; i++) tag(links[i]);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tagAll);
  else tagAll();
  // catch links added later (menus, popups)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="' + SHOP + '"]');
    if (!a) return;
    tag(a);
    // Google Analytics: record the buy click with its source, so GA reports show
    // which channel (and which page) sends people to the shop.
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'shop_click', {
        click_source: attr.s,
        click_medium: attr.m || 'none',
        click_campaign: attr.c || '(none)',
        click_page: page,
        link_url: a.href,
        transport_type: 'beacon'
      });
    }
    // Meta pixel (only loaded if marketing cookies were allowed)
    if (typeof window.fbq === 'function') {
      window.fbq('trackCustom', 'ShopClick', { source: attr.s, page: page });
    }
  }, true);
})();
