(() => {
  const ja = document.documentElement.lang.startsWith('ja');
  const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  document.querySelectorAll('.study .listen').forEach(row => {
    const audio = row.querySelector('audio');
    const button = row.querySelector('button');
    const seek = row.querySelector('input');
    const label = row.querySelector('output');
    const title = audio.getAttribute('aria-label');
    function update() {
      const playing = !audio.paused;
      button.classList.toggle('playing', playing);
      const action = ja ? (playing ? '一時停止' : '再生') : (playing ? 'Pause' : 'Play');
      button.setAttribute('aria-label', action + ' ' + title);
      seek.value = audio.currentTime;
      seek.style.setProperty('--pos', 100 * seek.value / seek.max + '%');
      label.value = clock(audio.currentTime) + ' / ' + clock(seek.max);
      seek.setAttribute('aria-valuetext', label.value);
    }
    function nativeControls() {
      audio.controls = true;
      button.hidden = seek.hidden = label.hidden = true;
    }
    audio.addEventListener('play', () => {
      document.querySelectorAll('video,audio').forEach(other => {
        if (other !== audio && !other.muted && !other.paused) other.pause();
      });
      update();
    });
    for (const event of ['pause','timeupdate','ended']) audio.addEventListener(event, update);
    audio.addEventListener('error', nativeControls);
    button.onclick = () => {
      if (!audio.paused) return audio.pause();
      if (audio.ended) audio.currentTime = 0;
      audio.play().catch(error => {
        if (error.name !== 'AbortError') nativeControls();
      });
    };
    seek.oninput = () => {
      if (!audio.readyState && audio.networkState !== HTMLMediaElement.NETWORK_LOADING) audio.load();
      audio.currentTime = Number(seek.value);
      update();
    };
    update();
    audio.controls = false;
    button.hidden = seek.hidden = label.hidden = false;
  });
})();
