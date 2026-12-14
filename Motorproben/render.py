"""Offline auditions only. Run with numpy and scipy, independently of Vite."""
from pathlib import Path
import json
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt

root = Path(__file__).parent
rate = 32000
t = np.arange(rate*10)/rate
rpm = np.interp(t,[0,1,1.35,3.8,4,6.6,6.84,7.9,8,10],
                  [785,785,1850,5420,3480,5510,3800,4900,4780,1850])
load = np.interp(t,[0,.95,1.07,3.74,3.8,3.99,4.07,6.54,6.6,6.81,6.91,7.89,8.05,10],
                   [0,0,1,1,0,0,1,1,0,0,1,1,0,0])
bank = {}
for path in sorted((root.parent/'samples/gt').glob('*.wav')):
    layer, n = path.stem.split('_')
    sr, samples = wavfile.read(path)
    bank.setdefault(layer,{})[int(n)] = (samples.mean(axis=1)/32768,round(len(samples)/sr*int(n)/120))

profiles = json.loads((root.parent/'motor-profiles.json').read_text())
reference = dict(name='GT-Referenz',ratio=1,drive=0)
for profile in [reference,*profiles.values()]:
    name,ratio,drive = profile['name'],profile['ratio'],profile['drive']
    order = profile.get('order')
    phase = np.cumsum(rpm*ratio/(60*rate))
    coast = (1-load)*np.clip((rpm-900)/550,0,1)
    y = np.zeros_like(t)
    for layer, loops in bank.items():
        anchors = sorted(loops)
        for i,n in enumerate(anchors):
            a,cycles = loops[n]
            gain = np.interp(rpm,anchors,np.eye(len(anchors))[i])
            mask = gain>0
            x = phase[mask]/(2*cycles)%1*len(a)
            y[mask] += np.interp(x,np.arange(len(a)+1),np.r_[a,a[0]])*gain[mask]*(coast if layer=='off' else 1-coast)[mask]
    if order:
        angle = 2*np.pi*phase
        pulse = np.sin(angle*order+.24*np.sin(angle/2))+.42*np.sin(angle*order*2)
        pulse += .35*np.sin(angle*(order-.5))
        y += profile['body']*pulse*(.24+.36*load)
    if 'band' in profile:
        lo,hi,amount = profile['band']
        exhaust = sosfilt(butter(2,[lo,hi],btype='bandpass',fs=rate,output='sos'),y)
        y += exhaust*amount*(.4+.6*load)
    if drive:
        y = sosfilt(butter(2,profile['cutoff'],fs=rate,output='sos'),np.tanh(y*drive))
    y *= (.65+.35*load)*np.minimum(1,np.minimum(t,10-t)*12)
    y *= min(.19/np.std(y),.92/max(abs(y)))
    wavfile.write(root/(name+'.wav'),rate,np.int16(y*32767))
    print(name, round(np.std(y),3))

