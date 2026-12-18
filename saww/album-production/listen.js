const samples = document.querySelectorAll('.tracks audio');
for (const sample of samples) {
  sample.addEventListener('play', () => {
    for (const other of samples) {
      if (other !== sample) other.pause();
    }
  });
}
