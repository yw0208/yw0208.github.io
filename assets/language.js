// The English document remains readable without JS. Short labels carry a
// data-zh translation; longer passages with markup use paired data-only blocks.
const siteLanguage = (() => {
  const root = document.documentElement;
  const toggle = document.querySelector('.language-switch');
  const preferenceKey = 'wei-yao-language';
  const bindings = [];
  const subscribers = [];
  function preferredLanguage() {
    const requested = new URLSearchParams(location.search).get('lang');
    if (requested === 'zh' || requested === 'en') return requested;
    try {
      if (localStorage.getItem(preferenceKey) === 'zh') return 'zh';
    } catch { /* Storage can be blocked. */ }
    return 'en';
  }
  let current = preferredLanguage();
  const text = (en, zh) => current === 'zh' ? zh : en;

  // Change only the direct text node, preserving icons, superscripts and links.
  document.querySelectorAll('[data-zh]').forEach(element => {
    const node = [...element.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.data.trim());
    if (!node) return;
    const en = node.data;
    const zh = en.replace(en.trim(), element.dataset.zh);
    bindings.push(() => { node.data = text(en, zh); });
  });
  for (const [key, attr] of [['label', 'aria-label'], ['alt', 'alt'], ['content', 'content']]) {
    document.querySelectorAll('[data-zh-' + key + ']').forEach(element => {
      const en = element.getAttribute(attr);
      const zh = element.getAttribute('data-zh-' + key);
      bindings.push(() => element.setAttribute(attr, text(en, zh)));
    });
  }

  // Carry the language across documents even on file:// or with storage off.
  const links = [...document.querySelectorAll('a[href]')].filter(a => {
    const href = a.getAttribute('href');
    return !href.startsWith('#') && !/^(?:[a-z]+:|\/\/)/i.test(href) && a.pathname.endsWith('index.html');
  }).map(a => [a, a.getAttribute('href')]);

  function render() {
    root.lang = text('en', 'zh-CN');
    toggle.lang = text('zh-CN', 'en');
    toggle.querySelector('span').textContent = text('中文', 'EN');
    toggle.setAttribute('aria-label', text('切换到中文', 'Switch to English'));
    toggle.hidden = false;
    bindings.forEach(update => update());
    const explicit = new URLSearchParams(location.search).has('lang');
    links.forEach(([a, href]) => {
      const url = new URL(href, location.href);
      url.searchParams.set('lang', current);
      a.setAttribute('href', current === 'zh' || explicit
        ? href.split(/[?#]/)[0] + url.search + url.hash : href);
    });
    subscribers.forEach(update => update());
  }

  toggle.addEventListener('click', () => {
    // Keep the current section in view as the translated copy changes height.
    const top = document.querySelector('.site-header').offsetHeight;
    const anchor = [...document.querySelectorAll('main > section, .project, .highlight, #videos video')]
      .filter(el => el.offsetHeight && el.getBoundingClientRect().top <= top + 12).pop();
    const before = anchor?.getBoundingClientRect().top;
    current = current === 'zh' ? 'en' : 'zh';
    try { localStorage.setItem(preferenceKey, current); } catch { /* The URL still records it. */ }
    const url = new URL(location.href);
    url.searchParams.set('lang', current);
    try {
      history.replaceState(history.state, '', url);
    } catch {
      // Some browsers restrict changing query strings on local files.
      location.replace(url);
      return;
    }
    render();
    if (anchor) window.scrollBy({top: anchor.getBoundingClientRect().top - before, behavior: 'instant'});
  });

  // Back/forward can restore an earlier language URL without reloading the page.
  function restoreLanguage() {
    const next = preferredLanguage();
    if (next === current) return;
    current = next;
    render();
  }
  window.addEventListener('popstate', restoreLanguage);
  window.addEventListener('pageshow', event => {
    if (event.persisted) restoreLanguage();
  });
  render();
  return {
    text,
    onChange(update) { subscribers.push(update); update(); }
  };
})();
