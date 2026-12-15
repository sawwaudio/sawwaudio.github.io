(() => {
  const trail = document.querySelector('.sense-trail');
  const button = trail.querySelector('button');
  const pair = trail.querySelector('.trail-pair');
  const cards = Array.from(pair.children);
  let start = 0;
  function showPair() {
    pair.replaceChildren(cards[start], cards[(start + 1) % cards.length]);
    start = (start + 2) % cards.length;
  }
  showPair();
  button.hidden = false;
  button.addEventListener('click', showPair);
})();
