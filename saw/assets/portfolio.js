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
  update();
})();
