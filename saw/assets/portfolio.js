(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function gallery(rail) {
    const head = rail.previousElementSibling;
    const [prev, next] = head.querySelectorAll('button');
    const counter = head.querySelector('.work-position');
    const pieces = [...rail.children];
    const number = i => String(i).padStart(2, '0');
    function update() {
      const bounds = rail.getBoundingClientRect();
      const shown = pieces.filter(piece => {
        const box = piece.getBoundingClientRect();
        return box.left >= bounds.left - 2 && box.right <= bounds.right + 2;
      });
      if (shown.length) {
        const start = number(pieces.indexOf(shown[0]) + 1);
        const end = number(pieces.indexOf(shown[shown.length - 1]) + 1);
        counter.textContent = (start === end ? start : start + '–' + end) + ' / ' + number(pieces.length);
      }
      prev.disabled = rail.scrollLeft <= 1;
      next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1;
    }
    function slide(direction) {
      const edge = rail.getBoundingClientRect().left;
      const distances = pieces.map(piece => piece.getBoundingClientRect().left - edge);
      const step = direction > 0 ? distances.find(dx => dx > 2) : distances.reverse().find(dx => dx < -2);
      if (step != null) rail.scrollBy({left: step, behavior: reduced.matches ? 'instant' : 'smooth'});
    }
    prev.onclick = () => slide(-1);
    next.onclick = () => slide(1);
    rail.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(rail);
    update();
  }

  const rail = document.querySelector('.design-examples');
  gallery(rail);
  gallery(document.querySelector('.ipad-drawings'));
  const film = rail.querySelector('video');
  const toggle = rail.querySelector('.bloom button');
  if (film && toggle) {
    film.controls = false;
    toggle.hidden = false;
    function syncPlayback() {
      const action = film.paused ? '再生' : '一時停止';
      toggle.textContent = (film.paused ? '▶ ' : 'Ⅱ ') + action;
      toggle.setAttribute('aria-label', 'Kamon Bloom を' + action);
    }
    toggle.onclick = () => {
      if (!film.paused) return film.pause();
      film.play().catch(error => {
        if (error.name === 'AbortError') return;
        toggle.hidden = true;
        film.controls = true;
      });
    };
    film.addEventListener('play', syncPlayback);
    film.addEventListener('pause', syncPlayback);
    syncPlayback();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting && !film.matches(':fullscreen')) film.pause();
    });
    observer.observe(film);
  }
})();
