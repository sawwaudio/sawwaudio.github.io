(() => {
  const root = document.querySelector('.library');
  if (!root) {
    // Only take a history step when this tab came directly from the index.
    // From products, adjacent stories or bookmarks the ordinary anchor still works.
    const back = document.querySelector('.back-library');
    if (back && history.length > 1 && document.referrer === back.origin + back.pathname) {
      back.textContent = '← コラム一覧に戻る';
      back.addEventListener('click', event => {
        if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        history.back();
      });
    }
    return;
  }
  const search = root.querySelector('input');
  const tabs = [...root.querySelectorAll('.plant-tabs button')];
  const cards = [...root.querySelectorAll('.reading')];
  const more = root.querySelector('.more-stories');
  const clear = root.querySelector('.clear-search');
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
    clear.hidden = !!count;
    more.hidden = count <= limit;
    more.textContent = 'More ＋（残り' + Math.max(0, count-limit) + '本）';
  }
  function reset(category) {
    active = category;
    limit = 3;
    search.value = '';
  }
  // Keep searches in the current history entry, out of shared links and other tabs.
  root.querySelector('.readings').addEventListener('click', event => {
    const card = event.target.closest('.reading');
    if (!card) return;
    const library = {active, limit, query:search.value, id:card.id, top:card.getBoundingClientRect().top};
    history.replaceState({...history.state, library}, '');
  });
  tabs.forEach(button => button.addEventListener('click', () => {
    reset(button.dataset.group);
    const first = cards.find(c => c.dataset.group === active);
    history.replaceState({...history.state, library:null}, '', '#' + first.id);
    render();
  }));
  search.addEventListener('input', () => { limit = 3; render(); });
  clear.addEventListener('click', () => {
    reset(active);
    render();
    search.focus({preventScroll:true});
  });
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
  const saved = history.state?.library;
  const target = saved && cards.find(card => card.id === saved.id);
  if (target && tabs.some(tab => tab.dataset.group === saved.active)) {
    active = saved.active;
    limit = saved.limit;
    search.value = saved.query;
    render();
    // On a full reload (no back-forward cache), the browser can reapply a URL
    // fragment after deferred scripts finish. Restore the tapped row afterwards.
    window.addEventListener('pageshow', () => requestAnimationFrame(() => {
      if (target.hidden) return;
      target.focus({preventScroll:true});
      const top = saved.top < 0 || saved.top >= innerHeight ? 90 : saved.top;
      window.scrollBy({top:target.getBoundingClientRect().top - top, behavior:'instant'});
    }), {once:true});
  } else {
    openHash();
  }
})();
