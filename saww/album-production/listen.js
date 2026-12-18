const samples = document.querySelectorAll('.tracks audio');
const notice = document.querySelector('[role="status"]');
const clock = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');

for (const sample of samples) {
  const row = sample.closest('article');
  const title = row.querySelector('h3').textContent.trim();
  // 1曲を通して聴く：アルバムの音源の中の、その曲の位置（data-start）から長さ（data-dur）ぶん。
  const start = Number(sample.dataset.start || 0);
  const length = () => Number(sample.dataset.dur) || sample.duration;
  const local = () => Math.max(0, sample.currentTime - start);
  const play = document.createElement('button');
  const time = document.createElement('span');
  time.className = 'time';
  const wave = document.createElement('div');
  wave.className = 'wave';
  const seek = document.createElement('input');
  seek.type = 'range';
  seek.disabled = true;
  seek.value = 0;
  seek.step = 0.01;
  seek.setAttribute('aria-label', title + ' 再生位置');
  for (const peak of sample.dataset.peaks.split(' ')) {
    const bar = document.createElement('i');
    bar.style.height = peak * 2 + 'px';
    wave.append(bar);
  }
  wave.append(seek);
  function refresh() {
    play.setAttribute('aria-label', title + (sample.paused ? ' を再生' : ' を一時停止'));
    row.classList.toggle('playing', !sample.paused);
    document.body.classList.toggle('listening', [...samples].some(a => !a.paused));
    const d = length();
    if (!sample.paused && sample.currentTime >= start + d) { sample.pause(); sample.currentTime = start; }
    const t = Math.min(local(), d || 0);
    time.textContent = clock(t);
    if (!Number.isFinite(d) || !d) return;
    seek.max = d;
    seek.disabled = false;
    seek.value = t;
    seek.setAttribute('aria-valuetext', clock(t) + ' / ' + clock(d));
    wave.style.setProperty('--pos', 100 * t / d + '%');
    const count = wave.children.length - 1;
    for (let i = 0; i < count; i++) {
      wave.children[i].style.color = i < count * t / d ? "var(--gold)" : "";
    }
  }
  play.onclick = async () => {
    notice.textContent = '';
    if (!sample.paused) return sample.pause();
    for (const other of samples) if (other !== sample) other.pause();
    try {
      await sample.play();
    } catch (e) {
      if (e.name !== 'AbortError') notice.textContent = '再生を開始できませんでした。通信状況をご確認ください。';
    }
  };
  seek.oninput = () => { sample.currentTime = start + Number(seek.value); refresh(); };
  for (const event of ['play','pause','ended','durationchange','timeupdate']) {
    sample.addEventListener(event, refresh);
  }
  refresh();
  row.append(play, wave, time);
  sample.controls = false;
  row.classList.add('player');
}

// Use the original tap for playback so iOS can start audio without a second tap.
document.querySelector('.sleeve').addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (![...samples].some(a => !a.paused)) {
    document.querySelector('.player button').click();
  }
});
