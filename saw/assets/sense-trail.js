(() => {
  const rail = document.getElementById('sense-links');
  const [prev, next] = document.querySelectorAll('.trail-head button');

  function update() {
    const end = rail.scrollWidth - rail.clientWidth;
    prev.hidden = next.hidden = end <= 1;
    prev.disabled = rail.scrollLeft <= 1;
    next.disabled = rail.scrollLeft >= end - 1;
  }

  function slide(direction) {
    const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
    rail.scrollBy({left: direction * step});
  }

  prev.addEventListener('click', () => slide(-1));
  next.addEventListener('click', () => slide(1));
  rail.addEventListener('scroll', update, {passive: true});
  // A sliver of the next card may already be visible to the browser.
  rail.addEventListener('focusin', ({target}) => {
    if (target.matches('a:focus-visible')) {
      target.scrollIntoView({block: 'nearest', inline: 'nearest', behavior: 'instant'});
    }
  });
  new ResizeObserver(update).observe(rail);
  update();
})();
