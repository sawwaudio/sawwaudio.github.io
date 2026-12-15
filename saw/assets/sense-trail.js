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
  // Keep each visit separate, including repeated visits to the same sense.
  rail.addEventListener('click', event => {
    const card = event.target.closest('a');
    if (!card || event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const sawTrail = {href: card.href, left: rail.scrollLeft, keyboard: event.detail === 0};
    history.replaceState({...history.state, sawTrail}, '');
  });
  window.addEventListener('pageshow', event => {
    const {sawTrail, ...other} = history.state || {};
    if (!sawTrail) return;
    history.replaceState(other, '');
    if (!event.persisted && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') return;
    const card = [...rail.children].find(link => link.href === sawTrail.href);
    if (!card) return;
    // Wait for the browser's own scroll restoration before handling a rebuilt page or rotation.
    requestAnimationFrame(() => {
      rail.scrollTo({left: sawTrail.left, behavior: 'instant'});
      card.scrollIntoView({block: 'nearest', inline: 'nearest', behavior: 'instant'});
      if (sawTrail.keyboard) card.focus({preventScroll: true});
      update();
    });
  });
  new ResizeObserver(update).observe(rail);
  update();
})();
