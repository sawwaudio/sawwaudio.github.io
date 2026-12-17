"""Generate the waveform envelopes plus 30 Hz control signals from the published FLACs."""
from pathlib import Path
from subprocess import check_output
import json
import numpy as np

folder = Path(__file__).resolve().parents[1]/'assets/apps/doww'
waves = {}
for name in ('tidal-seam','01','02','03','low-extraction-ab','space','back','relay','doww-loop','sae-loop','ssa-loop'):
    file = folder / (name+'.flac')
    if not file.exists():
        print('missing', file)
        continue
    assert file.open('rb').read(4) == b'fLaC'
    pcm = np.frombuffer(check_output(['ffmpeg','-v','error','-xerror','-c:a','flac','-i',file,'-ac','1','-ar','48000','-f','f32le','-']),'<f4')
    peaks = np.max(abs(pcm.reshape(1024 if name=='tidal-seam' else 512,-1)),axis=1)
    waves[name]=[round(100*float(p)**.64) for p in peaks]
    if name=='tidal-seam':
        pad = np.pad(pcm, (1250,2846))
        frames = np.lib.stride_tricks.sliding_window_view(pad,4096)[:-1:1600]
        power = abs(np.fft.rfft(frames*np.hanning(4096)))**2
        bands = []
        for lo,hi in [(2,10),(10,165),(165,1400)]:
            e = np.sqrt(power[:,lo:hi].sum(axis=1))
            bands.append(np.clip((e/np.percentile(e,99))**.68,0,1))
        waves['signal'] = np.round(np.stack(bands,axis=1).flatten()*255).astype(int).tolist()
(folder/'signal.js').write_text('window.dowwAudio='+json.dumps(waves,separators=(',',':'))+';\n')
