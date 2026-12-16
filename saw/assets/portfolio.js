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
  // A tap on the edge of the next item should reveal its entire note.
  rail.querySelectorAll('details').forEach(note => {
    note.addEventListener('toggle', () => {
      if (!note.open) return;
      const bounds = rail.getBoundingClientRect();
      const item = note.getBoundingClientRect();
      if (item.left < bounds.left - 1 || item.right > bounds.right + 1) {
        rail.scrollBy({left: item.left - bounds.left, behavior: reduced.matches ? 'instant' : 'smooth'});
      }
    });
  });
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

(() => {
  if (!window.HTMLDialogElement) return;
  const viewer = document.createElement('dialog');
  viewer.className = 'art-view';
  viewer.setAttribute('aria-label', '作品の拡大表示');
  viewer.innerHTML = `
    <div class="view-bar"><strong></strong><button aria-label="閉じる" autofocus>×</button></div>
    <div class="view-stage"></div>
    <div class="view-bar">
      <button aria-label="前の作品">←</button>
      <output aria-live="polite"></output>
      <button aria-label="拡大">＋</button>
      <button aria-label="次の作品">→</button>
    </div>`;
  document.body.append(viewer);
  const [close, prev, zoom, next] = viewer.querySelectorAll('button');
  const stage = viewer.querySelector('.view-stage');
  const film = document.querySelector('.bloom video');
  const expand = document.querySelector('.expand-film');
  const drawings = [...document.querySelectorAll('.ipad-drawings a')];
  const designs = [expand, ...document.querySelectorAll('.view-mark')];
  let group, index, start;
  const number = n => String(n).padStart(2, '0');
  function magnify(on, x = .5, y = .5) {
    stage.classList.toggle('detail', on);
    zoom.textContent = on ? '−' : '＋';
    zoom.setAttribute('aria-label', on ? '全体を表示' : '拡大');
    stage.scrollLeft = on ? stage.scrollWidth * x - stage.clientWidth / 2 : 0;
    stage.scrollTop = on ? stage.scrollHeight * y - stage.clientHeight / 2 : 0;
  }
  function release() {
    const player = stage.querySelector('video');
    if (player) {
      player.pause();
      if (player.readyState) film.currentTime = player.ended ? 0 : player.currentTime;
    }
    stage.replaceChildren();
  }
  function show(i) {
    index = (i + group.length) % group.length;
    const item = group[index];
    const movie = item === expand;
    const drawing = group === drawings;
    release();
    viewer.querySelector('strong').textContent = drawing ? 'iPad Drawings' :
      movie ? 'Kamon Bloom' : item.textContent.trim();
    viewer.querySelector('output').textContent = number(index + 1) + '  /  ' + number(group.length);
    zoom.hidden = movie;
    if (movie) {
      film.pause();
      const player = film.cloneNode(false);
      player.controls = true;
      player.muted = true;
      player.currentTime = film.ended ? 0 : film.currentTime;
      stage.append(player);
      player.play().catch(() => {});
    } else {
      const image = new Image();
      image.alt = drawing ? item.querySelector('img').alt : item.textContent.trim();
      image.classList.toggle('mark', !drawing);
      image.src = item.href;
      image.onclick = e => {
        const rect = image.getBoundingClientRect();
        magnify(!stage.classList.contains('detail'), (e.clientX-rect.left)/rect.width, (e.clientY-rect.top)/rect.height);
      };
      stage.append(image);
    }
    magnify(false);
  }
  expand.hidden = false;
  for (const items of [drawings, designs]) {
    items.forEach((item, i) => {
      item.setAttribute('aria-haspopup', 'dialog');
      item.onclick = e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        // Safari does not focus a button on tap. Restore the actual opener.
        item.focus({ preventScroll: true });
        group = items;
        viewer.showModal();
        show(i);
      };
    });
  }
  close.onclick = () => viewer.close();
  viewer.onclose = release;
  stage.onclick = e => { if (e.target === stage) viewer.close(); };
  prev.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  zoom.onclick = () => magnify(!stage.classList.contains('detail'));
  viewer.onkeydown = e => {
    if (e.target.tagName === 'VIDEO') return;
    if (e.key === 'ArrowLeft') prev.click();
    if (e.key === 'ArrowRight') next.click();
  };
  stage.ontouchstart = e => {
    start = e.touches.length === 1 && e.target.tagName === 'IMG' && !stage.classList.contains('detail') ? e.touches[0] : null;
  };
  stage.ontouchend = e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy)*1.5)) {
      if (e.cancelable) e.preventDefault();
      show(index + (dx < 0 ? 1 : -1));
    }
    start = null;
  };
})();
