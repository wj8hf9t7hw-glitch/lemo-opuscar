"""Voice + synthesized foley for «Jimmy erklärt: Inflation, Teil 1» (Sci-Fi Sitcom Toon). No music: the trending sound goes on in the TikTok app.
python3 films/inflation-full/mix.py   (from the library root) → films/inflation-full/out/mix.wav"""
import json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'core', 'audio'))
import sfx
from sfx import SR, t_, env_exp, noise, hp, lp, bp, norm, add
ev = json.load(open(os.path.join(HERE, 'events.json'))); DUR = ev['dur']; buf = np.zeros((int(DUR * SR), 2)); rng = np.random.default_rng(5)
def sweep_noise(d, f0, f1, v=1.0):
    n = noise(d); out = np.zeros_like(n)
    for i in range(0, len(n), 480):
        hi = min(len(n), i + 480); f = f0 + (f1 - f0) * i / len(n); out[i:hi] = bp(n[max(0, i - 2000):hi], f * .7, f * 1.4)[-(hi - i):]
    return norm(out * np.sin(np.pi * t_(d) / d) ** 1.5) * v
def tone_sweep(d, f0, f1, v=1.0, tau=None):
    tt = t_(d); f = f0 * (f1 / f0) ** (tt / d); x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return norm(x * (env_exp(d, tau) if tau else np.sin(np.pi * tt / d))) * v
def boing(v=1.0):
    d = .45; tt = t_(d); f = 180 + 120 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt * 6); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .14)) * v
def squish(v=1.0): d = .3; return norm(lp(noise(d), 900) * np.abs(np.sin(2 * np.pi * 7 * t_(d))) * env_exp(d, .1)) * v
def cymbal(v=1.0):
    d = .5; tt = t_(d); x = hp(noise(d), 3500) * env_exp(d, .14) + sum(np.sin(2 * np.pi * f * tt + rng.random() * 6) for f in [3120, 4470, 5310, 6830]) * env_exp(d, .09) * .25
    x[:48] *= np.linspace(0, 1, 48); return norm(x) * v
def kazoo(notes, v=1.0):
    out = []
    for f, d in notes:
        tt = t_(d); ph = np.cumsum(f * (1 + .012 * np.sin(2 * np.pi * 6 * tt))) / SR; saw = 2 * (ph % 1) - 1
        out.append(bp(saw, 500, 3200) * np.minimum(1, tt / .02) * np.minimum(1, (d - tt) / .04))
    return norm(np.concatenate(out)) * v
def blip(v=1.0, f=1600): d = .08; return norm(np.sin(2 * np.pi * f * t_(d)) * env_exp(d, .02)) * v
def trem(d, v=1.0):
    tt = t_(d); x = sum(np.sin(2 * np.pi * f * tt) for f in [392, 466, 554]) * (0.6 + .4 * np.sin(2 * np.pi * 14 * tt)); return norm(x * np.minimum(1, tt / .1) * np.minimum(1, (d - tt) / .2)) * v
def crunch(v=1.0): d = .18; return norm(bp(noise(d), 1500, 6000) * (rng.random(int(round(d * SR))) > .6) * env_exp(d, .06)) * v
def marimba(f, v=1.0):
    d = .25; tt = t_(d); return norm(np.sin(2 * np.pi * f * tt) * env_exp(d, .06) + .2 * np.sin(2 * np.pi * f * 4 * tt) * env_exp(d, .015)) * v
def stinger(v=1.0): return kazoo([(392, .08), (523, .22)], v)
def sad(v=1.0): return kazoo([(392, .2), (370, .2), (349, .2), (330, .5)], v)
for e in ev['ev']:
    t, k = e['t'], e['type']
    if k == 'panic': add(buf, trem(1.0, .07), t)
    elif k == 'cut': add(buf, sfx.whoosh(.16, .05), t - .08)
    elif k == 'point': add(buf, sfx.whoosh(.22, .16), t - .1, pan=.3)
    elif k == 'blip': add(buf, blip(.12), t); add(buf, blip(.1), t + .1)
    elif k == 'aim': add(buf, tone_sweep(.25, 600, 1800, .08), t)
    elif k == 'portal': add(buf, sfx.thump(.35, 45), t); add(buf, sweep_noise(.9, 3000, 300, .14), t); add(buf, tone_sweep(1.0, 200, 900, .07), t + .1)
    elif k == 'rush': add(buf, sweep_noise(.4, 400, 3000, .16), t)
    elif k == 'swirl': add(buf, sfx.whoosh(.5, .16), t)
    elif k == 'land': add(buf, boing(.25), t); add(buf, sfx.thump(.3, 70), t)
    elif k == 'squish': add(buf, squish(.16), t)
    elif k == 'clash': add(buf, cymbal(.2), t, pan=rng.uniform(-.2, .2))
    elif k == 'title': add(buf, sfx.pop(.2), t); add(buf, kazoo([(523, .12), (659, .12), (784, .35)], .1), t + .05)
    elif k == 'type':
        for i in range(int(e['d'] / .06)): add(buf, sfx.click(1.3, .05), t + i * .06 + rng.uniform(0, .02))
    elif k == 'inflate': add(buf, tone_sweep(.5, 300, 900, .08), t)
    elif k == 'crunch': add(buf, crunch(.16), t); add(buf, sfx.pop(.08), t)
    elif k == 'pop': add(buf, sfx.pop(.14), t)
    elif k == 'tick': add(buf, marimba(660 * 2 ** (e.get('i', 0) / 12), .08), t)
    elif k == 'stinger': add(buf, stinger(.1), t)
    elif k == 'up': add(buf, tone_sweep(.18, 500, 1100, .06), t)
    elif k == 'flip':
        for i in range(8): add(buf, sfx.click(.8, .07), t + i / 6)
    elif k == 'shrink': add(buf, tone_sweep(.5, 900, 250, .1), t)
    elif k == 'sad': add(buf, sad(.09), t)
    elif k == 'drop': add(buf, sfx.whoosh(.15, .06), t - .1); add(buf, sfx.thump(.2, 120), t + .2)
    elif k == 'roll':
        for i in range(int(e['d'] / .06)): add(buf, sfx.click(1.1, .04), t + i * .06)
    elif k == 'zap': add(buf, bp(noise(.4), 2000, 8000) * env_exp(.4, .1) * .12, t)
    elif k == 'snip':
        for i in range(3): add(buf, sfx.clack(1.2, .1), t + i * .17)
    elif k == 'shrug': add(buf, kazoo([(330, .1), (392, .15)], .06), t)
    elif k == 'run':
        for i in range(int(e['d'] / .14)): add(buf, sfx.step(.06), t + i * .14)
    elif k == 'down': add(buf, tone_sweep(.4, 700, 250, .08), t)
    elif k == 'swish': add(buf, sfx.whoosh(.3, .12), t)
    elif k == 'boing': add(buf, boing(.22), t)
    elif k == 'flap': add(buf, sfx.whoosh(.2, .1), t); add(buf, blip(.08, 900), t + .15)
    elif k == 'stamp': add(buf, sfx.thump(.35, 60), t + .1); add(buf, sfx.clack(.7, .15), t + .1)
buf *= .72
vw = os.path.join(HERE, 'out', 'voice.wav'); os.makedirs(os.path.dirname(vw), exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(HERE, 'voice', 'stimme_v4.wav'), '-ac', '1', '-ar', str(SR), vw], check=True)
_, v = wavfile.read(vw); v = v.astype(np.float64) / 32768.0
v = sfx.compress(v / max(1e-9, np.abs(v).max()) * .9, thr=.2, ratio=3.0) * 1.6
add(buf, v[:len(buf)], 0.0, gain=.7)
buf[:, 0] = sfx.limit(buf[:, 0], .95); buf[:, 1] = sfx.limit(buf[:, 1], .95)
wavfile.write(os.path.join(HERE, 'out', 'mix.wav'), SR, (np.clip(buf, -1, 1) * 32767).astype(np.int16)); print('mix ok', DUR)
