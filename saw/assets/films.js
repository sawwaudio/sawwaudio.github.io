// Leave native controls available if scripts are blocked or playback fails.
(() => {
  const works = document.querySelectorAll('.film-stage video');
  for (const film of works) {
    const start = film.parentElement.querySelector('.film-start');
    const cover = () => {
      film.controls = false;
      start.hidden = false;
    };
    const controls = () => {
      start.hidden = true;
      film.controls = true;
    };
    start.addEventListener('click', () => {
      controls();
      film.play().catch(controls);
      film.focus({ preventScroll: true });
    });
    film.addEventListener('play', () => {
      controls();
      for (const other of works) if (other !== film) other.pause();
    });
    film.addEventListener('ended', cover);
    film.addEventListener('error', controls);
    if (film.paused && !film.error) cover();
  }
})();
