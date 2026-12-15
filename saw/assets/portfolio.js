(() => {
  const rail = document.querySelector('.design-examples');
  const [prev, next] = document.querySelectorAll('.portfolio-head button');
  function update() {
    prev.disabled = rail.scrollLeft <= 1;
    next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1;
  }
  function slide(direction) {
    const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
    rail.scrollBy({left: direction * step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  prev.onclick = () => slide(-1);
  next.onclick = () => slide(1);
  rail.addEventListener('scroll', update, {passive:true});
  new ResizeObserver(update).observe(rail);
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
  update();
})();
