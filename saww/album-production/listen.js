const samples = document.querySelectorAll('.tracks audio');
const notice = document.querySelector('[role="status"]');
const clock = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');

for (const sample of samples) {
  const row = sample.closest('article');
  const title = row.querySelector('h3').textContent.trim();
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
    const t = sample.currentTime;
    time.textContent = clock(t);
    if (!Number.isFinite(sample.duration) || !sample.duration) return;
    seek.max = sample.duration;
    seek.disabled = false;
    seek.value = t;
    seek.setAttribute('aria-valuetext', clock(t) + ' / ' + clock(sample.duration));
    wave.style.setProperty('--pos', 100 * t / sample.duration + '%');
    const count = wave.children.length - 1;
    for (let i = 0; i < count; i++) {
      wave.children[i].style.color = i < count * t / sample.duration ? "var(--gold)" : "";
    }
  }
  play.onclick = async () => {
    notice.textContent = '';
    if (!sample.paused) return sample.pause();
    for (const other of samples) if (other !== sample) other.pause();
    try {
      await sample.play();
    } catch (e) {
      if (e.name !== 'AbortError') notice.textContent = '試聴を開始できませんでした。通信状況をご確認ください。';
    }
  };
  seek.oninput = () => { sample.currentTime = Number(seek.value); refresh(); };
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
