(() => {
  const upcoming = document.querySelector("[data-saww-upcoming]");
  const empty = document.querySelector("[data-saww-empty]");
  let timer;
  function update() {
    clearTimeout(timer);
    const now = Date.now();
    let delay = Infinity;
    for (const event of [...upcoming.children]) {
      const remaining = Date.parse(event.dataset.eventEnd) - now;
      if (remaining <= 0) event.remove();
      else delay = Math.min(delay, remaining);
    }
    empty.hidden = upcoming.childElementCount > 0;
    upcoming.hidden = !empty.hidden;
    if (Number.isFinite(delay)) timer = setTimeout(update, Math.min(delay, 86400000));
  }
  update();
  window.addEventListener("pageshow", update);
  document.addEventListener("visibilitychange", update);
})();
