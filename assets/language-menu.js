// The public site path is shared by the review and production builds.
(() => {
  const slot = document.querySelector("[data-saw-language], .langsw");
  if (!slot) return;

  const languages = [
    ["ja", "日本語"], ["en", "English"], ["ko", "한국어"],
    ["zh-CN", "简体中文"], ["zh-TW", "繁體中文"], ["th", "ไทย"],
    ["vi", "Tiếng Việt"], ["id", "Bahasa Indonesia"], ["fr", "Français"],
    ["de", "Deutsch"], ["es", "Español"], ["pt", "Português"], ["it", "Italiano"],
  ];
  const canonical = document.querySelector('link[rel="canonical"]');
  const path = canonical ? new URL(canonical.href).pathname : location.pathname;
  const isSaw = slot.hasAttribute("data-saw-language");
  const translated = location.hostname === "sawwaudio-github-io.translate.goog";
  const source = isSaw ? "ja" : document.documentElement.lang.split("-")[0];
  const nativeLinks = [...slot.querySelectorAll("a[data-lsw]")];
  const nativeCodes = new Set(nativeLinks.map(link => link.hreflang));
  const isJapanese = source === "ja";
  const details = document.createElement("details");
  details.className = "language-picker keep notranslate";
  details.translate = false;
  details.innerHTML = '<summary><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg><span></span></summary><div class="language-options"></div>';
  const summary = details.querySelector("summary");
  summary.setAttribute("aria-label", "Language / 言語");
  summary.querySelector("span").textContent = source === "en" ? "EN" : "JA";
  const panel = details.querySelector(".language-options");

  if (isSaw) {
    const original = document.createElement("a");
    original.href = translated ? "https://sawwaudio.github.io" + path + location.hash : "#";
    original.lang = "ja";
    original.hreflang = "ja";
    original.textContent = "日本語";
    if (!translated) {
      original.setAttribute("aria-current", "true");
      original.addEventListener("click", event => {
        event.preventDefault();
        details.open = false;
        summary.focus();
      });
    }
    nativeLinks.push(original);
    nativeCodes.add("ja");
  }
  nativeLinks.forEach(link => {
    if (link.hreflang === "en") link.textContent = "English";
    panel.append(link);
    if (!link.matches("[data-lsw][aria-current]")) return;
    link.addEventListener("click", event => {
      event.preventDefault();
      details.open = false;
      summary.focus();
    });
  });

  const label = document.createElement("p");
  label.textContent = isJapanese ? "Google 翻訳で公開ページを表示 ↗" : "Translate the public page with Google ↗";
  panel.append(label);
  const grid = document.createElement("div");
  grid.className = "language-translations";
  panel.append(grid);

  for (const [code, name] of languages) {
    if (nativeCodes.has(code)) continue;
    const link = document.createElement("a");
    const destination = new URL("https://sawwaudio-github-io.translate.goog");
    destination.pathname = path;
    destination.search = new URLSearchParams({_x_tr_sl: source, _x_tr_tl: code, _x_tr_hl: code});
    destination.hash = location.hash;
    link.className = "keep";
    link.href = destination.href;
    link.lang = code;
    link.hreflang = code;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = name;
    link.addEventListener("click", () => {
      destination.hash = location.hash;
      link.href = destination.href;
    });
    grid.append(link);
  }

  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = "/assets/language-menu.css?v=2";
  document.head.append(stylesheet);
  slot.replaceWith(details);

  details.addEventListener("keydown", event => {
    if (event.key === "Escape" && details.open) {
      details.open = false;
      summary.focus();
    }
  });
  document.addEventListener("pointerdown", event => {
    if (details.open && !details.contains(event.target)) details.open = false;
  });
})();
