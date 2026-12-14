(() => {
  const library = document.querySelector('.library');
  const search = library.querySelector('.library-search');
  const field = search.querySelector('input');
  const groups = Array.from(library.querySelectorAll('details'));
  const normalize = value => value.normalize('NFKC').toLowerCase()
    .replace(/[ぁ-ゖ]/g, c => String.fromCharCode(c.charCodeAt(0) + 96)).trim();
  search.hidden = false;

  function filter() {
    const query = normalize(field.value);
    let count = 0;
    for (const group of groups) {
      const category = group.querySelector('summary span').firstChild.textContent;
      let matches = 0;
      for (const card of group.querySelectorAll('.study-card')) {
        const name = card.querySelector('h3').textContent;
        let found = 0;
        for (const link of card.querySelectorAll('a')) {
          link.hidden = !normalize(category + name + link.textContent + link.pathname).includes(query);
          if (!link.hidden) found++;
        }
        card.hidden = !found;
        matches += found;
      }
      group.hidden = !matches;
      group.open = Boolean(query && matches);
      group.querySelector('small').textContent = matches + '本';
      count += matches;
    }
    search.querySelector('[role="status"]').textContent = count ? count + '本' : '該当なし';
  }

  function reveal() {
    const target = document.getElementById(location.hash.slice(1));
    const group = target?.closest('.library-group');
    if (!group) return;
    field.value = '';
    filter();
    group.open = true;
    target.scrollIntoView({block:'start'});
  }
  field.addEventListener('input', filter);
  window.addEventListener('hashchange', reveal);
  filter();
  reveal();
})();
