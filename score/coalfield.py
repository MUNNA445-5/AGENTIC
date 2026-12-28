"""Coalfield Dawn. Original loop in D minor, 96 bpm. Render with numpy and scipy."""
import numpy as np
from scipy import signal
from scipy.io import wavfile
import sys

sr = 44100
beat = 60 / 96
N = round(beat * 128 * sr)
tau = np.pi * 2
rng = np.random.default_rng(6296)
sin, exp = np.sin, np.exp
chords, lead, groove, perc = (np.zeros((N,2),np.float32) for _ in range(4))

def put(bus, q, s, amp, pan=0):
    i = round(q * beat * sr) % N
    end = min(N-i, len(s))
    v = (amp * s)[:,None] * np.sqrt([.5-.5*pan,.5+.5*pan])
    bus[i:i+end] += v[:end]
    if end < len(v):
        bus[:len(v)-end] += v[end:]

def filt(x, cutoff, kind='lowpass', order=2):
    return signal.sosfilt(signal.butter(order,cutoff,kind,fs=sr,output='sos'), x, axis=0)

def time(duration):
    return np.arange(round(sr*duration)) / sr

def noise(t, lo, hi):
    return filt(rng.standard_normal(t.size), [lo,hi], 'bandpass')

def note(bus, q, pitch, dur, voice, amp, pan=0, bend=0):
    release = {'keys':.24, 'air':.54, 'flute':.085, 'low':.055, 'string':.135}[voice]
    t = time(dur * beat + 7*release)
    w = 440 * 2**((pitch-69)/12)*tau*t
    if voice == 'keys':
        a = .005
        s = (sin(w+.96*exp(-t/.195)*sin(2.003*w))+.25*sin(1.0017*w)+.14*exp(-t/.24)*sin(2*w)) * exp(-t/1.08)
    if voice == 'air':
        a = .43
        s = (sin(.997*w)+sin(1.004*w)+.22*sin(2.003*w))*.64
    if voice == 'low':
        a = .014
        s = (sin(w)+.28*sin(w*2)+.09*sin(w*3)+.085*exp(-t/.13)*sin(w*4))*exp(-t/2.2)
    if voice == 'string':
        a = .0025
        s = sum(v * sin(w*h*(1+.00005*h**2))*exp(-t*h**.7/.38) for h,v in enumerate([1,.5,.32,.16,.065],1))
    if voice == 'flute':
        a = .032
        vib = .085*sin(tau*5.23*t+.27)*(1-exp(-t/.25))
        p = np.cumsum(w[1]*2**((bend*exp(-t/.038)+vib)/12))
        s = (sin(p)+.18*sin(2*p)+.082*sin(3*p)+.026*sin(4*p)
             + noise(t,1300,5500)*(.039+.09*exp(-t/.07))) * (1+.036*sin(tau*5.23*t))
    env = (1-exp(-t/a))*exp(-np.maximum(0,t-dur*beat)/release)
    put(bus, q, s*env, amp, pan)

def drum(q, kind, amp, pan=0):
    t = time(.64)
    if kind == 'kick':
        s = sin(tau*(49*t+3.1*(1-exp(-t/.028))))*exp(-t/.127) + .11*noise(t,500,2600)*exp(-t/.008)
    if kind == 'rim':
        s = (.6*sin(tau*186*t)+.33*sin(tau*371*t))*exp(-t/.056) + noise(t,1100,7900)*exp(-t/.072)
        for delay in [.009,.021]:
            s += .6*noise(t,850,4600)*np.where(t>delay,exp(-(t-delay)/.025),0)
    if kind == 'shaker':
        s = noise(t,6200,13400)*exp(-t/.053)
    if kind == 'tabla':
        s = (sin(tau*(147*t+.8*(1-exp(-t/.022))))+.34*sin(tau*291*t))*exp(-t/.105)
    put(perc,q,s*(1-exp(-t/.001)),amp,pan)

harmony = {'D':(38,[50,57,60,65,69]), 'B':(34,[53,57,62,65,69]),
           'F':(29,[53,57,60,67,69]), 'C':(36,[52,55,60,62,67]),
           'A':(33,[52,55,60,64,69]), 'G':(31,[50,53,58,62,69]),
           'H':(33,[50,53,57,62,65]), 'S':(36,[53,55,60,62,67])}
theme = [[69,72,74,72,69,67],[65,67,69,65,62],[60,65,67,69,72],[67,64,62,64],
         [65,69,72,74,76,77],[74,72,69,67,65],[67,69,72,69,67],[64,67,69]]
bridge = [[70,69,67,62],[65,69,72],[74,72,70,69,65],[67,64],
          [62,65,67,70,69],[65,62,65,69],[70,72,74,77,74],[72,70,67]]
starts = {6:[0,.76,1,2.52,3,3.52],5:[0,1,1.52,2.52,3],4:[0,1.52,2,3.25],3:[0,1,1.52],2:[0,2]}

for b,name in enumerate('DBFCDBFA' 'DBFCGBAC' 'GHBCGHBS' 'DBFCDBAC'):
    q = b*4
    root, tones = harmony[name]
    drop = b in [0,1,16,17,18,19,31]
    full = 8 <= b < 16 or 24 <= b < 31
    for j,n in enumerate(tones):
        note(chords,q+.025*j,n,2.65,'keys',.055,(-1)**j*.33)
        if j!=4:
            note(chords,q+.032*j,n,3.6,'air',.029,(-1)**j*.72)
    if b not in [0,16,31]:
        for j,(pos,idx) in enumerate(zip([.51,1.52,2.28,3.02,3.53],[1,3,2,4,2])):
            note(chords,q+pos,tones[idx]+(12 if idx==1 else 0),.58,'string',.041 if j%2 else .053,(1 if j%2 else -1)*.58)
    if drop:
        note(groove,q,root,3.38,'low',.117)
    else:
        note(groove,q+.04,root,1.29,'low',.193)
        note(groove,q+1.54,root+(12 if full and b%2 else 0),.65,'low',.156)
        note(groove,q+2.59,root,1.11,'low',.18)
        drum(q,'kick',.50)
        if full:
            drum(q+1.52,'kick',.32)
        if b%8!=7:
            drum(q+2.52,'kick',.415)
        for off in [1.014,3.017]:
            drum(q+off,'rim',.102 if full else .085,-.1)
        for j in range(8):
            drum(q+j*.5+.018*(j%2)+rng.uniform(0,.008),'shaker',(.06 if j%2 else .027)*rng.uniform(.79,1.04),rng.uniform(.18,.55))
        if b%4==3:
            for pos,vel in [(2.75,.064),(3.53,.12),(3.77,.081)]:
                drum(q+pos,'tabla',vel,-.39)
    motif = (bridge if 16<=b<24 else theme)[b%8]
    if b==31: motif = [67,64,62]
    if b==15: motif = [67,69,72]
    if b==26: motif = [69,72,77,76,72]
    if b==30: motif = [69,72,76,72,69,67]
    offsets = starts[len(motif)]+[3.83 if b!=31 else 3.1]
    flute = 8<=b<16 or 20<=b<31
    for j,n in enumerate(motif):
        pos = offsets[j]
        d = offsets[j+1]-pos
        if flute:
            note(lead,q+pos,n,d*.84,'flute',.135 if d>.5 else .11,.055,-.62 if j==0 else np.sign(motif[j-1]-n)*.37)
        if not flute or full:
            note(lead,q+pos,n,d*.86,'keys',.046 if flute else .159,-.13)
        if not flute or b>=24:
            note(lead,q+pos+.009,n+12,d*.72,'string',.032 if flute else .049,.19)
    if len(motif)<=3 and b!=31:
        for j,n in enumerate(tones[1:4]):
            note(lead,q+2.76+j*.26,n+12,.55,'string',.071,.45)

def space(x):
    # Convolve with a short diffuse stereo room and fold its tail into the downbeat.
    t = time(3.3)
    wet = np.zeros_like(x)
    for i in range(2):
        ir = noise(t,240,5900)*exp(-t/.53)*(t>.028)
        ir /= np.linalg.norm(ir)
        y = signal.oaconvolve(x[:,i],ir)
        wet[:,i] = y[:N]
        wet[:len(y)-N,i] += y[N:]
    return wet

echo = np.roll(lead[:,::-1],round(sr*beat*.75),axis=0)*.223 + np.roll(lead,round(sr*beat*1.5),axis=0)*.093
mix = chords+groove+lead+echo+perc+space(.24*chords+.34*lead+.16*echo+.081*perc)
mix = filt(np.concatenate([mix[-sr:],mix]),28,'highpass')[sr:]
mix = np.tanh(1.64*mix)
mix *= .645/np.max(np.abs(mix))
wavfile.write(sys.argv[1],sr,mix.astype(np.float32))
