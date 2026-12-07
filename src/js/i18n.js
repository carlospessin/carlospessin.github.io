(() => {
  const storageKey = 'pessin-language';
  const supported = new Set(['pt-BR', 'en']);
  const portuguese = new Map(Object.entries(portfolioTranslations).map(([pt, en]) => [en, pt]));

  function preferredLanguage() {
    try {
      const saved = localStorage.getItem(storageKey);
      if (supported.has(saved)) return saved;
    } catch { /* The site also works when browser storage is unavailable. */ }

    const languages = navigator.languages?.length ? navigator.languages : [navigator.language || 'en'];
    const preferred = languages.find(language => /^(pt|en)(-|$)/i.test(language)) || 'en';
    return /^pt(-|$)/i.test(preferred) ? 'pt-BR' : 'en';
  }

  // Keep references to text nodes so switching languages preserves links, SVGs and markup.
  const textNodes = [];
  const walker = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (node.parentElement.closest('script, style')) continue;
    const english = node.nodeValue.trim();
    if (portuguese.has(english)) textNodes.push({ node, original: node.nodeValue, english });
  }

  const attributes = [];
  for (const element of document.querySelectorAll('[alt], [aria-label], meta[name="description"]')) {
    for (const name of ['alt', 'aria-label', 'content']) {
      const english = element.getAttribute(name);
      if (portuguese.has(english)) attributes.push({ element, name, english });
    }
  }

  const buttons = document.querySelectorAll('[data-language]');
  const status = document.querySelector('.language-status');

  function applyLanguage(language, announce = false) {
    document.documentElement.lang = language;
    const translate = english => language === 'pt-BR' ? portuguese.get(english) : english;

    for (const entry of textNodes) {
      entry.node.nodeValue = entry.original.replace(entry.english, translate(entry.english));
    }
    for (const entry of attributes) entry.element.setAttribute(entry.name, translate(entry.english));
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.language === language));
    if (announce && status) status.textContent = language === 'pt-BR' ? 'Idioma alterado para português' : 'Language changed to English';
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const language = button.dataset.language;
      if (!supported.has(language)) return;
      try { localStorage.setItem(storageKey, language); } catch { /* Apply the choice even without storage. */ }
      applyLanguage(language, true);
    });
  }

  applyLanguage(preferredLanguage());
})();
