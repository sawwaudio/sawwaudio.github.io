(() => {
  const schedule = document.querySelector("[data-saww-schedule]");
  if (!schedule) return;
  const upcoming = schedule.querySelector("[data-saww-upcoming]");
  const archive = schedule.querySelector("[data-saww-archive]");
  const past = schedule.querySelector("[data-saww-past]");
  const empty = schedule.querySelector("[data-saww-empty]");
  const events = [...upcoming.children];

  function update() {
    const now = Date.now();
    for (const event of events) {
      if (Date.parse(event.dataset.eventEnd) <= now && event.parentElement !== past) {
        past.prepend(event);
      }
    }
    archive.hidden = past.childElementCount === 0;
    empty.hidden = upcoming.childElementCount > 0;
    upcoming.hidden = !empty.hidden;
  }
  update();
  window.addEventListener("pageshow", update);
  setInterval(update, 60_000);
})();
