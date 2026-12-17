// One viewer for product photographs, marks and drawings. The original links
// keep working without JavaScript and when opened in a separate browser tab.
(() => {
  if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'art-view';
  dialog.setAttribute('aria-labelledby','v-title');
  const button = (key, label, path, extra = '') =>
    `<button type="button" class="v-${key} ${extra}" aria-label="${label}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg></button>`;
  dialog.innerHTML = `
    <div class="v-top">
      <div><small class="v-section"></small><strong id="v-title" class="v-title"></strong></div>
      ${button('close','閉じる','M5 5L19 19M5 19L19 5','v-ring')}
    </div>
    <div class="v-stage"></div>
    <div class="v-bottom">
      <div class="v-caption"><div class="v-label" aria-live="polite"></div><output></output></div>
      <div class="v-palette" role="group" aria-label="家紋の配色" hidden></div>
      <div class="v-controls">
        ${button('prev','前へ','M20 12H4M11 5L4 12L11 19','v-ring')}
        <div class="v-scale">
          ${button('minus','縮小','M5 12H19')}
          <button type="button" class="v-reset" aria-label="表示を100%に戻す"></button>
          ${button('plus','拡大','M5 12H19M12 5V19')}
        </div>
        ${button('next','次へ','M4 12H20M13 5L20 12L13 19','v-ring')}
      </div>
    </div>`;
  document.body.append(dialog);
  const node = key => dialog.querySelector('.v-' + key);
  const stage = node('stage'), palette = node('palette');
  const film = document.querySelector('.bloom video');
  const expand = document.querySelector('.expand-film');
  if (expand) expand.hidden = false;
  const two = n => String(n).padStart(2, '0');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  let items, index, opener, visual;
  let scale = 1, x = 0, y = 0, tone = 0;
  // Ink and paper sampled from the B label proofs, in product number order.
  const colors = [
    ['白地に墨', '#000000', '#ffffff'], ['saw', '#ffffff', '#138218'],
    ['13   SLEEP', '#441445'], ['14   FOCUS', '#12512e'], ['15   GROUND', '#122b4a'],
    ['16   ELEGANCE', '#353132'], ['17   ENERGIZE', '#723f12'], ['18   APPETITE', '#8f0f3e'],
    ['01   NIGHT', '#321c47'], ['02   MORNING', '#5e6825'],
    ['03   BOTANICAL LAYERS', '#6f1137'], ['04   FOREST', '#7e2d16']
  ];
  function colorize(i) {
    tone = i;
    const [name, ink, ground] = colors[i];
    visual.style.background = ground || (i < 8 ? '#fffbf2' : '#fffbf1');
    visual.style.color = ink;
    visual.setAttribute('aria-label', '篠崎颯太の家紋　' + name);
    node('label').textContent = name;
    [...palette.children].forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
  }
  function makePalette() {
    colors.forEach(([name, ink, ground], i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.style.setProperty('--ink-sample', i === 1 ? ground : ink);
      b.title = name;
      b.setAttribute('aria-label', name);
      b.onclick = () => colorize(i);
      palette.append(b);
    });
  }
  function render() {
    if (!visual || visual.tagName === 'VIDEO') return;
    const dx = Math.max(0, (visual.offsetWidth * scale - stage.clientWidth) / 2);
    const dy = Math.max(0, (visual.offsetHeight * scale - stage.clientHeight) / 2);
    x = clamp(x, -dx, dx);
    y = clamp(y, -dy, dy);
    visual.style.transform = `translate3d(${x}px,${y}px,0) scale(${scale})`;
    stage.dataset.zoom = scale > 1 ? 'detail' : 'fit';
    node('reset').textContent = Math.round(scale * 100) + '%';
    node('minus').disabled = scale <= .5;
    node('plus').disabled = scale >= 4;
  }
  function zoom(value, anchor = {x:0, y:0}, dest = anchor) {
    if (node('scale').hidden) return;
    const next = clamp(value, .5, 4);
    x = dest.x + (x - anchor.x) * next / scale;
    y = dest.y + (y - anchor.y) * next / scale;
    scale = next;
    render();
  }
  function reset() { x = y = 0; scale = 1; render(); }
  function release() {
    if (visual?.tagName === 'VIDEO') {
      visual.pause();
      if (visual.readyState) film.currentTime = visual.ended ? 0 : visual.currentTime;
    }
    stage.replaceChildren();
    visual = null;
    pointers.clear();
    lastTap = null;
  }
  function show(i) {
    release();
    index = (i + items.length) % items.length;
    const link = items[index];
    const gallery = link.closest('.yadom-gallery');
    const drawing = link.closest('.ipad-drawings');
    const movie = link === expand, crest = link.matches('.view-mark');
    const img = link.querySelector('img');
    const landscape = link.dataset.landscape;
    const product = gallery?.dataset.title;
    node('section').textContent = landscape ? 'saw   /   PHOTO' : product ? gallery.dataset.series :
      drawing ? 'sawww   /   DRAWING' : 'sawww   /   DESIGN';
    node('title').textContent = landscape || (movie ? 'Kamon Bloom' : drawing ? 'iPad Drawings' : product || img.alt);
    node('label').textContent = gallery ? link.previousElementSibling.textContent :
      drawing || landscape ? img.alt : movie ? '映像・無音' : 'ロゴ';
    const single = items.length === 1;
    node('prev').disabled = node('next').disabled = single;
    dialog.querySelector('output').hidden = single;
    dialog.querySelector('output').textContent = two(index + 1) + '  /  ' + two(items.length);
    palette.hidden = !crest;
    node('scale').hidden = movie;
    delete stage.dataset.zoom;
    if (movie) {
      film.pause();
      visual = film.cloneNode(false);
      visual.controls = true;
      visual.muted = true;
      visual.currentTime = film.ended ? 0 : film.currentTime;
      stage.append(visual);
      visual.play().catch(() => {});
    } else if (crest) {
      visual = document.createElement('div');
      visual.className = 'v-crest v-square';
      visual.setAttribute('role','img');
      stage.append(visual);
      if (!palette.childElementCount) makePalette();
      colorize(tone);
    } else {
      visual = new Image();
      visual.alt = img.alt;
      visual.draggable = false;
      visual.onload = render;
      visual.src = link.href;
      if (!gallery && !drawing && !landscape) visual.className = 'v-square';
      stage.append(visual);
    }
    reset();
  }
  // Use the midpoint of two contacts as the zoom anchor, allowing simultaneous pan.
  const pointers = new Map();
  let start, lastTap;
  function position(event) {
    const box = stage.getBoundingClientRect();
    return { x:event.clientX - box.left - box.width / 2, y:event.clientY - box.top - box.height / 2 };
  }
  function pair() {
    const [a, b] = pointers.values();
    return { x:(a.x+b.x)/2, y:(a.y+b.y)/2, distance:Math.max(1, Math.hypot(a.x-b.x,a.y-b.y)) };
  }
  stage.onpointerdown = e => {
    if (e.button !== 0 || node('scale').hidden || pointers.size >= 2) return;
    const point = position(e);
    pointers.set(e.pointerId,point);
    stage.setPointerCapture(e.pointerId);
    start = pointers.size === 1 ? point : null;
    if (!start) lastTap = null;
  };
  stage.onpointermove = e => {
    const old = pointers.get(e.pointerId);
    if (!old) return;
    const before = pointers.size === 2 ? pair() : null;
    const point = position(e);
    pointers.set(e.pointerId, point);
    if (before) {
      const after = pair();
      zoom(scale * after.distance / before.distance, before, after);
    } else if (scale > 1) {
      x += point.x-old.x;
      y += point.y-old.y;
      render();
    }
  };
  stage.onpointerup = e => {
    if (!pointers.delete(e.pointerId) || !start || pointers.size) return;
    const end = position(e);
    const dx = end.x-start.x, dy = end.y-start.y;
    start = null;
    if (scale <= 1 && Math.abs(dx) > Math.max(42, Math.abs(dy)*1.4)) {
      show(index + (dx < 0 ? 1 : -1));
    } else if (Math.hypot(dx,dy) < 9) {
      if (e.pointerType === 'mouse' || (lastTap && e.timeStamp-lastTap.time < 350 &&
          Math.hypot(lastTap.x-end.x,lastTap.y-end.y) < 32)) {
        if (scale > 1) reset(); else zoom(2, end);
        lastTap = null;
      } else lastTap = {...end,time:e.timeStamp};
    }
  };
  stage.onpointercancel = e => { pointers.delete(e.pointerId); start = lastTap = null; };
  stage.addEventListener('wheel', e => {
    if (node('scale').hidden || e.metaKey) return;
    e.preventDefault();
    zoom(scale * Math.exp(-clamp(e.deltaY,-120,120) * .003), position(e));
  }, {passive:false});
  const steps = [.5, .75, 1, 1.25, 1.5, 2, 2.5, 3, 4];
  node('minus').onclick = () => zoom([...steps].reverse().find(n => n < scale) ?? .5);
  node('plus').onclick = () => zoom(steps.find(n => n > scale) ?? 4);
  node('reset').onclick = reset;
  node('prev').onclick = () => show(index - 1);
  node('next').onclick = () => show(index + 1);
  node('close').onclick = () => dialog.close();
  dialog.onclose = () => {
    release();
    opener.focus({preventScroll:true});
  };
  dialog.onkeydown = e => {
    if (e.target.tagName === 'VIDEO' || e.ctrlKey || e.metaKey || e.altKey) return;
    const actions = {ArrowLeft:'prev',ArrowRight:'next','+':'plus','=':'plus','-':'minus','0':'reset'};
    if (!actions[e.key]) return;
    e.preventDefault();
    node(actions[e.key]).click();
  };
  new ResizeObserver(render).observe(stage);
  for (const selector of ['[data-landscape]', '.yadom-gallery a', '.ipad-drawings a', '.expand-film,.view-mark,.view-logo']) {
    const links = [...document.querySelectorAll(selector)];
    links.forEach((link, i) => {
      link.setAttribute('aria-haspopup','dialog');
      link.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
        e.preventDefault();
        opener = link;
        items = links;
        dialog.showModal();
        show(i);
        node('close').focus({preventScroll:true});
      });
    });
  }
})();
