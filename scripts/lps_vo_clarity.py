"""Voice clarity per shot (speech band 300 Hz-4 kHz and broadband), from the mix stems.
python3 scripts/lps_vo_clarity.py <out_mix_stems.npz> <srcDir> <publicDir>
e.g. python3 scripts/lps_vo_clarity.py out/lps03_mix_stems.npz src/LpsEp03 public/lps03
Target: >= 12 dB in the speech band wherever speech exists (word-tail-only windows don't count).
"""
import sys
import numpy as np, json, re
from numpy.fft import rfft, rfftfreq
STEMS, SRCD, PUB = sys.argv[1:4]
d=np.load(STEMS); sr=44100
src=open(f'{SRCD}/timing.ts').read(); SH=json.loads(re.search(r"SHOT_FRAMES[^=]*= (\{.*?\});",src).group(1))
caps=json.load(open(f'{PUB}/voiceover.json'))
mask=np.zeros(len(d['vo']),bool)
for c in caps: mask[int(c['startMs']/1000*sr):int(c['endMs']/1000*sr)]=True
def band_db(x):
    if len(x)<2048: return -240
    S=np.abs(rfft(x*np.hanning(len(x))))**2; f=rfftfreq(len(x),1/sr)
    return 10*np.log10(S[(f>300)&(f<4000)].sum()+1e-20)
db=lambda x: 20*np.log10(np.sqrt(np.mean(x**2))+1e-12)
full=[];band=[];low=[]
for sid,(a,b) in sorted(SH.items(),key=lambda x:x[1][0]):
    i0,i1=int(a/30*sr),int(b/30*sr); m=mask[i0:i1]
    if m.sum()<sr*0.1: continue
    vv=d['vo'][i0:i1][m]; rest=(d['bed']+d['amb']+d['sfx'])[i0:i1][m]
    f_=db(vv)-db(rest); b_=band_db(vv)-band_db(rest)
    full.append((sid,f_)); band.append((sid,b_))
fb=np.array([x[1] for x in full]); bb=np.array([x[1] for x in band])
print('broadband SNR: min %.1f median %.1f | speech-band SNR: min %.1f median %.1f'%(fb.min(),np.median(fb),bb.min(),np.median(bb)))
print('speech-band < 12 dB:',[(s,round(v,1)) for s,v in band if v<12])
print('broadband < 8 dB:',[(s,round(v,1)) for s,v in full if v<8])
