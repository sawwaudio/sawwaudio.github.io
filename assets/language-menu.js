// Translate in place. Only the Japanese text, never a page URL, form field or
// visitor's input, is matched against a first-party dictionary.
(() => {
  const slot = document.querySelector("[data-saw-language]");
  if (!slot) return;
  const languages = new Map([
    ["ja", "日本語"], ["en", "English"], ["ko", "한국어"],
    ["zh-CN", "简体中文"], ["zh-TW", "繁體中文"], ["th", "ไทย"],
    ["vi", "Tiếng Việt"], ["id", "Bahasa Indonesia"], ["fr", "Français"],
    ["de", "Deutsch"], ["es", "Español"], ["pt", "Português"], ["it", "Italiano"]
  ]);
  const preference = "saw-language";
  const dictionaries = new URL("languages/", document.currentScript.src);
  const root = document.documentElement;
  const details = document.createElement("details");
  details.className = "language-picker";
  details.translate = false;
  details.innerHTML = '<summary aria-label="Language / 言語"><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg><span>JA</span></summary><div class="language-options"><div class="language-translations"></div><p role="status" hidden></p></div>';
  const summary = details.querySelector("summary");
  const grid = details.querySelector(".language-translations");
  const status = details.querySelector("[role=status]");
  const partial = document.createElement("p");
  partial.className = "language-note wrap";
  partial.hidden = true;

  // Save the original text once. Updating the text nodes leaves media,
  // event listeners, IDs, form values and scrollable rails intact.
  const entries = [];
  const record = (node, attribute, text) => {
    const key = text.trim();
    if (/[ぁ-ヿ一-鿿]/.test(key)) entries.push({node, attribute, text, key});
  };
  for (const el of document.querySelectorAll("title, body *")) {
    if (el.closest('script, style, noscript, textarea, select, [contenteditable], [translate="no"]')) continue;
    for (const attr of ["alt", "aria-label", "placeholder", "title"]) {
      if (el.hasAttribute(attr)) record(el, attr, el.getAttribute(attr));
    }
    for (const child of el.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) record(child, null, child.data);
    }
  }

  // Offers in #apps open the same instrument and mode in its supported locale.
  const instruments = [...document.querySelectorAll('#apps a[href*="lang=ja"]')]
    .map(link => [link, link.getAttribute("href")]);
  const appLanguages = new Set(["ja", "en", "ko", "es", "pt", "fr", "de", "zh"]);

  function render(code, words) {
    let missing = false;
    for (const {node, attribute, text, key} of entries) {
      if (!node.isConnected) continue;
      const translated = words[key];
      if (!translated && !attribute && /[ぁ-んァ-ヶ]/.test(key)) missing = true;
      const value = translated ? text.replace(key, () => translated) : text;
      if (attribute) node.setAttribute(attribute, value);
      else node.data = value;
    }
    const appLanguage = code.split("-")[0];
    for (const [link, href] of instruments) {
      link.setAttribute("href", appLanguages.has(appLanguage) ? href.replace("lang=ja", "lang=" + appLanguage) : href);
    }
    root.lang = code;
    partial.hidden = code === "ja" || !missing;
    partial.textContent = words["このページは一部のみ翻訳されています。"] || "";
    const short = {"zh-CN":"简", "zh-TW":"繁"}[code] || code.toUpperCase();
    summary.querySelector("span").textContent = short;
    summary.setAttribute("aria-label", "Language / 言語 · " + languages.get(code));
    for (const button of grid.children) {
      button.setAttribute("aria-pressed", String(button.lang === code));
    }
  }

  function preferred() {
    const requested = new URLSearchParams(location.search).get("lang");
    if (languages.has(requested)) return requested;
    try { return localStorage.getItem(preference) || "ja"; }
    catch { return "ja"; }
  }

  // A later choice always wins, including switching back to Japanese
  // before a slow download completes.
  let request = 0;
  async function choose(code, manual) {
    if (!languages.has(code)) return;
    const current = ++request;
    status.hidden = true;
    grid.setAttribute("aria-busy", "true");
    let words = {};
    try {
      if (code !== "ja") {
        const response = await fetch(new URL(code + ".json", dictionaries), {mode:"same-origin"});
        if (!response.ok) throw new Error();
        words = await response.json();
        if (!words["本文へ移動"] || !words["聴覚"]) throw new Error();
      }
    } catch {
      if (current !== request) return;
      status.textContent = "読み込めませんでした。もう一度お試しください。 / Could not load. Please try again.";
      status.hidden = false;
      return;
    } finally {
      if (current === request) grid.removeAttribute("aria-busy");
    }
    if (current !== request) return;
    render(code, words);
    if (manual) {
      try { localStorage.setItem(preference, code); } catch { /* Private browsing */ }
      const url = new URL(location.href);
      if (url.searchParams.has("lang") && url.searchParams.get("lang") !== code) {
        url.searchParams.set("lang", code);
        history.replaceState(history.state, "", url);
      }
      if (details.open) {
        details.open = false;
        summary.focus({preventScroll:true});
      }
    }
  }

  for (const [code, name] of languages) {
    const button = document.createElement("button");
    button.type = "button";
    button.lang = code;
    button.textContent = name;
    button.setAttribute("aria-pressed", String(code === "ja"));
    button.addEventListener("click", () => choose(code, true));
    grid.append(button);
  }
  slot.replaceWith(details);
  document.querySelector("main").prepend(partial);
  details.addEventListener("keydown", event => {
    if (event.key === "Escape" && details.open) {
      details.open = false;
      summary.focus({preventScroll:true});
    }
  });
  document.addEventListener("pointerdown", event => {
    if (details.open && !details.contains(event.target)) details.open = false;
  });
  function restore() {
    const lang = preferred();
    if (lang !== root.lang) choose(lang, false);
  }
  window.addEventListener("pageshow", event => {
    if (event.persisted) restore();
  });
  restore();
})();
