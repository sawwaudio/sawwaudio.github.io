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

(() => {
  const shelf = document.getElementById("jackets");
  const controls = document.querySelector(".track-controls");
  if (!shelf || !controls) return;
  const [prev, next] = controls.querySelectorAll("button");
  function refresh() {
    const end = shelf.scrollWidth - shelf.clientWidth;
    controls.hidden = end <= 1;
    prev.disabled = shelf.scrollLeft <= 1;
    next.disabled = shelf.scrollLeft >= end - 1;
  }
  function move(direction) {
    const step = shelf.children[1].offsetLeft - shelf.children[0].offsetLeft;
    const count = Math.max(1, Math.floor(shelf.clientWidth / step));
    shelf.scrollBy({left: direction * count * step, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"});
  }
  prev.onclick = () => move(-1);
  next.onclick = () => move(1);
  shelf.addEventListener("scroll", refresh, {passive: true});
  window.addEventListener("resize", refresh);
  refresh();
})();
