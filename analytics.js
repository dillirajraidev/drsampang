/* Basic consent mode: no Google resource is requested until analytics is accepted. */
(() => {
  'use strict';
  const id = 'G-0C6VHVREN9';
  const key = 'ds-analytics-consent-v1';
  const denied = {analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'};
  let choice = null, loaded = false;
  try { const saved = localStorage.getItem(key); if (saved === 'accepted' || saved === 'declined') choice = saved; } catch {}
  window['ga-disable-' + id] = choice !== 'accepted';
  function startAnalytics() {
    if (loaded || choice !== 'accepted') return;
    loaded = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){window.dataLayer.push(arguments);};
    window.gtag('consent','default',denied);
    window.gtag('consent','update',{...denied, analytics_storage:'granted'});
    window.gtag('js',new Date());
    let referrer = '';
    try { if (document.referrer) referrer = new URL(document.referrer).origin; } catch {}
    window.gtag('config',id,{
      allow_google_signals:false, allow_ad_personalization_signals:false,
      page_location:location.origin + location.pathname,
      page_referrer:referrer
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(tag);
  }
  function clearAnalyticsCookies() {
    for (const name of document.cookie.split(';').map(v=>v.split('=')[0].trim()).filter(n=>/^_ga(?:_|$)|^_gid$|^_gat/.test(n))) {
      document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax; Secure';
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname + '; SameSite=Lax; Secure';
    }
  }
  const banner = document.createElement('section');
  banner.className = 'analytics-consent';
  banner.hidden = true;
  banner.setAttribute('aria-labelledby','analytics-title');
  banner.innerHTML = '<h2 id="analytics-title"></h2><p id="analytics-copy"></p><div class="analytics-actions"><button type="button" data-choice="accepted"></button><button type="button" data-choice="declined"></button><a href="/privacy"></a></div>';
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'analytics-settings';
  const target = document.querySelector('.footer-links') || document.querySelector('footer') || document.querySelector('main');
  target?.append(settings);
  document.body.append(banner);
  function translate() {
    const ne = document.documentElement.lang === 'ne';
    banner.querySelector('h2').textContent = ne ? 'एनालिटिक्स प्राथमिकता' : 'Analytics preferences';
    banner.querySelector('p').textContent = ne ? 'तपाईंको अनुमति भएमा मात्र Google Analytics बाट साइटको भ्रमण मापन गरिन्छ। अस्वीकार गर्दा पनि वेबसाइट पूर्ण रूपमा चल्छ।' : 'With your permission, Google Analytics measures visits to this site. Declining does not affect any website features.';
    banner.querySelector('[data-choice="accepted"]').textContent = ne ? 'स्वीकार गर्नुहोस्' : 'Accept analytics';
    banner.querySelector('[data-choice="declined"]').textContent = ne ? 'अस्वीकार गर्नुहोस्' : 'Decline analytics';
    banner.querySelector('a').textContent = ne ? 'गोपनीयता' : 'Privacy';
    settings.textContent = ne ? 'एनालिटिक्स सेटिङ' : 'Analytics settings';
  }
  translate();
  new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  function setChoice(value) {
    const wasLoaded = loaded;
    choice = value;
    try { localStorage.setItem(key,choice); } catch {}
    banner.hidden = true;
    if (choice === 'accepted') { startAnalytics(); }
    else {
      window['ga-disable-' + id] = true;
      clearAnalyticsCookies();
      // Reload to remove any loaded third-party script, without loading it again.
      if(wasLoaded) location.reload();
    }
    settings.focus({preventScroll:true});
  }
  banner.querySelectorAll('[data-choice]').forEach(btn=>btn.addEventListener('click',()=>setChoice(btn.dataset.choice)));
  settings.addEventListener('click',()=>{banner.hidden=false;banner.querySelector('[data-choice="accepted"]').focus({preventScroll:true});});
  if (choice === null) banner.hidden = false;
  else if (choice === 'accepted') startAnalytics();
})();
