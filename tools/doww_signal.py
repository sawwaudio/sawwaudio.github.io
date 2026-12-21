"""Generate the waveform envelopes plus 30 Hz control signals from the published FLACs."""
from pathlib import Path
from subprocess import check_output
import json
import numpy as np

folder = Path(__file__).resolve().parents[1]/'assets/apps/doww'
waves = {}
for name in ('tidal-seam','02','low-extraction-ab','doww-loop','sae-loop','ssa-loop','six-lines','six-lines-ab'):
    file = folder / (name+'.flac')
    if not file.exists():
        print('missing', file)
        continue
    assert file.open('rb').read(4) == b'fLaC'
    pcm = np.frombuffer(check_output(['ffmpeg','-v','error','-xerror','-c:a','flac','-i',file,'-ac','1','-ar','48000','-f','f32le','-']),'<f4')
    bins = 1024 if name == 'tidal-seam' else 512
    edges = np.arange(bins) * len(pcm) // bins
    peaks = np.maximum.reduceat(abs(pcm), edges)
    waves[name]=[round(100*float(p)**.64) for p in peaks]
    if name=='tidal-seam':
        pad = np.pad(pcm, (1250,2846))
        frames = np.lib.stride_tricks.sliding_window_view(pad,4096)[:-1:1600]
        # Limit FFT working memory for a full-length performance.
        bands = []
        window = np.hanning(4096)
        slices = ((2,10),(10,165),(165,1400))
        energy = np.empty((3, len(frames)))
        for i in range(0, len(frames), 128):
            power = abs(np.fft.rfft(frames[i:i+128]*window))**2
            for band,(lo,hi) in enumerate(slices):
                energy[band,i:i+128] = np.sqrt(power[:,lo:hi].sum(axis=1))
        for e in energy:
            bands.append(np.clip((e/np.percentile(e,99))**.68,0,1))
        waves['signal'] = np.round(np.stack(bands,axis=1).flatten()*255).astype(int).tolist()
(folder/'signal.js').write_text('window.dowwAudio='+json.dumps(waves,separators=(',',':'))+';\n')
