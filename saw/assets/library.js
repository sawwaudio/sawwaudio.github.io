(() => {
  const root = document.querySelector('.library');
  const search = root.querySelector('input');
  const tabs = [...root.querySelectorAll('.plant-tabs button')];
  const cards = [...root.querySelectorAll('.reading')];
  const more = root.querySelector('.more-stories');
  const normalize = s => s.normalize('NFKC').toLowerCase().trim()
    .replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 96));
  const index = cards.map(c => normalize(c.dataset.group + (c.dataset.tags || '') + c.textContent + c.pathname));
  let active = tabs[0].dataset.group, limit = 3;
  root.querySelector('.plant-tabs').hidden = search.parentElement.hidden = false;

  function render() {
    const query = normalize(search.value);
    let count = 0;
    tabs.forEach(b => b.setAttribute('aria-pressed', String(!query && b.dataset.group === active)));
    cards.forEach((card, i) => {
      const match = query ? index[i].includes(query) : card.dataset.group === active;
      card.hidden = !match || ++count > limit;
    });
    root.querySelector('[role=status]').textContent = count ? count + '本' : '該当なし';
    more.hidden = count <= limit;
    more.textContent = 'More ＋（残り' + Math.max(0, count-limit) + '本）';
  }
  function reset(category) {
    active = category;
    limit = 3;
    search.value = '';
  }
  function remember() {
    const first = cards.find(c => c.dataset.group === active);
    history.replaceState(history.state, '', '#' + first.id);
  }
  tabs.forEach(button => button.addEventListener('click', () => {
    reset(button.dataset.group);
    remember();
    render();
  }));
  search.addEventListener('input', () => { limit = 3; render(); });
  more.addEventListener('click', () => {
    const hidden = new Set(cards.filter(c => c.hidden));
    limit += 3;
    render();
    cards.find(c => hidden.has(c) && !c.hidden)?.focus();
  });
  function openHash() {
    const card = document.getElementById(location.hash.slice(1))?.closest('.reading');
    if (card) {
      reset(card.dataset.group);
      const offset = cards.filter(c => c.dataset.group === active).indexOf(card);
      limit = Math.ceil((offset + 1) / 3) * 3;
    }
    render();
    if (card) (limit > 3 ? card : root).scrollIntoView({block:'start',behavior:'instant'});
  }
  window.addEventListener('hashchange', openHash);
  openHash();
})();
