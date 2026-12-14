(() => {
  const names = {
    en:'English', zh:'简体中文', 'zh-Hant':'繁體中文', ja:'日本語', ko:'한국어',
    ar:'العربية', tr:'Türkçe', es:'Español', pt:'Português', id:'Bahasa Indonesia',
    th:'ไทย', vi:'Tiếng Việt'
  };
  const storageKey = 'site-language';
  const currentUrl = new URL(location.href);
  const requested = currentUrl.searchParams.get('lang');
  const valid = value => value === 'auto' || Object.hasOwn(names, value);
  let preference = 'auto', hasPreference = false;
  try {
    const saved = localStorage.getItem(storageKey);
    if (valid(saved)) { preference = saved; hasPreference = true; }
  } catch {}
  function remember(value) {
    preference = value;
    hasPreference = true;
    try { localStorage.setItem(storageKey, value); } catch {}
  }
  if (valid(requested)) {
    remember(requested);
    currentUrl.searchParams.delete('lang');
    history.replaceState(history.state, '', currentUrl.pathname + currentUrl.search + currentUrl.hash);
  }
  function detect() {
    for (const tag of navigator.languages?.length ? navigator.languages : [navigator.language]) {
      const parts = (tag || '').toLowerCase().split(/[-_]/);
      if (parts[0] === 'zh')
        return !parts.includes('hans') && parts.some(p => ['hant','tw','hk','mo'].includes(p))
          ? 'zh-Hant' : 'zh';
      if (Object.hasOwn(names, parts[0])) return parts[0];
    }
    return 'en';
  }

  const partPattern = /\{(\d+)\}/g;
  const originals = new WeakMap(), bindings = new Map(), peers = new Map(), options = new Map();
  let dictionary, language = preference === 'auto' ? detect() : preference;
  const text = (key, fallback = key) => dictionary?.[language]?.[key] || fallback;
  function renderElement(element) {
    const key = element.dataset.i18n;
    if (!key) return;
    if (!originals.has(element)) originals.set(element, [...element.childNodes]);
    const source = originals.get(element);
    const translated = text(key, '');
    if (!translated) {
      element.replaceChildren(...source);
      return;
    }
    const parts = source.filter(node => node.nodeType === Node.ELEMENT_NODE);
    const nodes = translated.split(partPattern).map((part, index) =>
      index % 2 ? parts[Number(part)] : part);
    if (nodes.includes(undefined)) element.replaceChildren(...source);
    else element.replaceChildren(...nodes);
  }
  function render() {
    language = preference === 'auto' ? detect() : preference;
    document.documentElement.lang = dictionary?.[language] ? language : 'en';
    document.documentElement.dir = document.documentElement.lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(renderElement);
    for (const [attribute, selector] of [['aria-label', 'aria'], ['content', 'content']])
      for (const node of document.querySelectorAll('[data-i18n-' + selector + ']')) {
        const key = node.getAttribute('data-i18n-' + selector);
        const fallback = node.dataset.i18nOriginal ??= node.getAttribute(attribute);
        node.setAttribute(attribute, text(key, fallback));
      }
    for (const [element, renderValue] of bindings)
      if (element.isConnected) renderValue();
      else bindings.delete(element);
    for (const [link, original] of peers) {
      const url = new URL(original);
      if (hasPreference) url.searchParams.set('lang', preference);
      else url.searchParams.delete('lang');
      link.href = url.href;
    }
    for (const [value, button] of options)
      button.setAttribute('aria-pressed', String(preference === value));
    if (picker) {
      picker.querySelector('summary').setAttribute('aria-label', text('language', 'Language')
        + ' · ' + names[language]);
      picker.querySelector('[data-language-code]').textContent = language === 'zh-Hant' ? '繁' : language.toUpperCase();
      options.get('auto').textContent = text('automatic', 'Automatic');
    }
  }

  const host = document.querySelector('[data-language-switcher]');
  let picker;
  if (host) {
    picker = document.createElement('details');
    picker.className = 'site-language';
    const summary = document.createElement('summary');
    summary.innerHTML = '<span class="site-language-globe" aria-hidden="true"></span><span data-language-code></span><span class="site-language-arrow" aria-hidden="true"></span>';
    const menu = document.createElement('div');
    menu.className = 'site-language-menu';
    for (const [value, name] of [['auto','Automatic'], ...Object.entries(names)]) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = name;
      if (value !== 'auto') button.lang = value;
      button.dir = 'auto';
      button.onclick = () => {
        remember(value);
        picker.open = false;
        render();
        summary.focus();
      };
      options.set(value, button);
      menu.append(button);
    }
    picker.append(summary, menu);
    host.append(picker);
    document.addEventListener('pointerdown', event => {
      if (!picker.contains(event.target)) picker.open = false;
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && picker.open && picker.contains(document.activeElement)) {
        picker.open = false;
        summary.focus();
      }
    });
  }
  for (const link of document.querySelectorAll('[data-language-peer]'))
    peers.set(link, link.href);

  window.siteLanguage = {
    text,
    get locale() { return document.documentElement.lang; },
    bind(element, renderValue) {
      delete element.dataset.i18n;
      if (renderValue) { bindings.set(element, renderValue); renderValue(); }
      else bindings.delete(element);
    }
  };
  render();
  addEventListener('languagechange', () => { if (preference === 'auto') render(); });
  addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) {
      hasPreference = valid(event.newValue);
      preference = hasPreference ? event.newValue : 'auto';
      render();
    }
  });
  fetch('/assets/translations.json?v=1').then(response => {
    if (!response.ok) throw Error('Translations unavailable');
    return response.json();
  }).then(messages => {
    dictionary = messages;
    render();
  }).catch(() => {});
})();
