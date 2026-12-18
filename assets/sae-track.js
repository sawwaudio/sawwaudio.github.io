(() => {
  const audio = document.querySelector('audio');
  const play = document.querySelector('#play');
  const status = document.querySelector('#status');
  const share = document.querySelector('#share');
  const link = document.querySelector('#url');
  const seek = document.querySelector('.wave input');
  const bars = document.querySelectorAll('.wave i');
  function progress() {
    const time = audio.currentTime;
    seek.value = time;
    document.querySelector('#clock').textContent = '0:' + String(Math.floor(time)).padStart(2,'0');
    bars.forEach((bar, i) => bar.classList.toggle('heard', i < time / 20 * bars.length));
  }
  function state() {
    play.textContent = audio.paused ? '▶' : 'Ⅱ';
    play.setAttribute('aria-label', audio.paused ? '20秒試聴する' : '一時停止');
  }
  audio.onplay = audio.onpause = state;
  audio.ontimeupdate = progress;
  audio.onended = () => { audio.currentTime = 0; progress(); };
  seek.oninput = () => { audio.currentTime = Number(seek.value); progress(); };
  play.onclick = async () => {
    status.textContent = '';
    if (!audio.paused) return audio.pause();
    try { await audio.play(); }
    catch (error) {
      if (error.name !== 'AbortError') {
        status.textContent = '試聴できません。映像ページからも聴けます。';
        audio.controls = true;
        play.parentElement.hidden = true;
      }
    }
  };
  window.addEventListener('pagehide', () => audio.pause());
  share.onclick = async () => {
    status.textContent = '';
    link.hidden = true;
    if (navigator.share) {
      try { await navigator.share({title:document.title, url:link.value}); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    try {
      await navigator.clipboard.writeText(link.value);
      status.textContent = '曲のURLをコピーしました。';
    } catch {
      link.hidden = false;
      link.select();
      status.textContent = 'このURLをコピーして共有できます。';
    }
  };
  state();
  audio.controls = false;
  play.parentElement.hidden = share.hidden = false;
})();
