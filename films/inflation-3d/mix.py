"""Voice + synthesized brick foley for «Jimmy erklärt: Inflation, Teil 1 — 3D» (Brick Toy).
No music: hard ABS plastic, wood and a glockenspiel are the whole palette.
python3 films/inflation-3d/mix.py   (from the library root) -> films/inflation-3d/out/mix.wav"""
import json, os, subprocess, sys
import numpy as np
from scipy.io import wavfile
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'core', 'audio'))
import sfx
from sfx import SR, t_, env_exp, noise, hp, lp, bp, norm, add

ev = json.load(open(os.path.join(HERE, 'events.json')))
DUR = ev['dur']
buf = np.zeros((int(DUR * SR), 2))
rng = np.random.default_rng(11)

# —— the material: hard ABS, wood, a little metal ——
def brick_click(v=1.0, p=1.0):
    """A stud snapping home: a short transient plus the two resonances of a plastic shell."""
    d = .09; tt = t_(d)
    x = hp(noise(d), 2200) * env_exp(d, .006) * 1.4
    for f, a, tau in ((2900 * p, .55, .022), (4600 * p, .35, .014), (1150 * p, .25, .030)):
        x = x + a * np.sin(2 * np.pi * f * tt) * env_exp(d, tau)
    x[:24] *= np.linspace(0, 1, 24)
    return norm(x) * v

def wood_clack(v=1.0, p=1.0):
    """Plastic landing on the desk."""
    d = .14; tt = t_(d)
    x = lp(noise(d), 4200) * env_exp(d, .008)
    for f, a, tau in ((430 * p, .6, .055), (780 * p, .35, .035), (1600 * p, .2, .018)):
        x = x + a * np.sin(2 * np.pi * f * tt) * env_exp(d, tau)
    return norm(x) * v

def rattle(d=.5, v=1.0, n=14):
    out = np.zeros(int(round(d * SR)))
    for i in range(n):
        c = brick_click(1.0, rng.uniform(.75, 1.35)); at = int(rng.uniform(0, d - .1) * SR)
        out[at:at + len(c)] += c * rng.uniform(.3, 1.0)
    return norm(out) * v

def glock(f, v=1.0, d=.55):
    tt = t_(d)
    x = (np.sin(2 * np.pi * f * tt) * env_exp(d, .22)
         + .45 * np.sin(2 * np.pi * f * 2.76 * tt) * env_exp(d, .07)
         + .18 * np.sin(2 * np.pi * f * 5.4 * tt) * env_exp(d, .03))
    x[:48] *= np.linspace(0, 1, 48)
    return norm(x) * v

def toy(f, v=1.0, d=.4):
    tt = t_(d)
    x = (np.sin(2 * np.pi * f * tt) * env_exp(d, .16) + .3 * np.sin(2 * np.pi * f * 2 * tt) * env_exp(d, .06)
         + .5 * hp(noise(d), 3000) * env_exp(d, .004))
    return norm(x) * v

def phrase(notes, inst=glock, v=1.0, gap=.0):
    """notes: (midi, length) — laid out one after the other."""
    out = np.zeros(1)
    pos = 0.0; total = sum(d for _, d in notes) + .5
    out = np.zeros(int(round(total * SR)))
    for m, d in notes:
        x = inst(440 * 2 ** ((m - 69) / 12), 1.0)
        at = int(pos * SR); out[at:at + len(x)] += x[:len(out) - at]
        pos += d + gap
    return norm(out) * v

def cymbal(v=1.0):
    d = .55; tt = t_(d)
    x = hp(noise(d), 3600) * env_exp(d, .16) + sum(np.sin(2 * np.pi * f * tt + rng.random() * 6) for f in [3120, 4470, 5310, 6830]) * env_exp(d, .10) * .25
    x[:48] *= np.linspace(0, 1, 48)
    return norm(x) * v

def sweep_noise(d, f0, f1, v=1.0):
    n = noise(d); out = np.zeros_like(n)
    for i in range(0, len(n), 480):
        hi = min(len(n), i + 480); f = f0 + (f1 - f0) * i / len(n)
        out[i:hi] = bp(n[max(0, i - 2000):hi], f * .7, f * 1.4)[-(hi - i):]
    return norm(out * np.sin(np.pi * t_(d) / d) ** 1.5) * v

def tone_sweep(d, f0, f1, v=1.0, tau=None):
    tt = t_(d); f = f0 * (f1 / f0) ** (tt / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return norm(x * (env_exp(d, tau) if tau else np.sin(np.pi * tt / d))) * v

def crunch(v=1.0):
    d = .22
    return norm(bp(noise(d), 1400, 6500) * (rng.random(int(round(d * SR))) > .55) * env_exp(d, .07)) * v

def squish(v=1.0):
    d = .3
    return norm(lp(noise(d), 900) * np.abs(np.sin(2 * np.pi * 7 * t_(d))) * env_exp(d, .1)) * v

# —— the cue list ——
for e in ev['ev']:
    t, k = e['t'], e['type']
    if k == 'cue':        add(buf, rattle(.7, .09), t)
    elif k == 'panic':    add(buf, sfx.creak(.09), t); add(buf, sfx.heartbeat(.08), t + .1)
    elif k == 'clack':    add(buf, wood_clack(.18), t)
    elif k == 'cut':      add(buf, sfx.whoosh(.13, .045), t - .07)
    elif k == 'point':    add(buf, sfx.whoosh(.2, .10), t - .1, pan=.25)
    elif k == 'blip':     add(buf, brick_click(.13), t); add(buf, brick_click(.1, 1.2), t + .11)
    elif k == 'aim':      add(buf, tone_sweep(.25, 700, 2100, .07), t)
    elif k == 'portal':   add(buf, sfx.thump(.3, 45), t); add(buf, sweep_noise(.9, 3200, 320, .12), t); add(buf, tone_sweep(1.0, 220, 980, .06), t + .1)
    elif k == 'rush':     add(buf, sweep_noise(.45, 420, 3200, .15), t)
    elif k == 'swirl':    add(buf, sfx.whoosh(.5, .14), t)
    elif k == 'land':     add(buf, sfx.thump(.28, 72), t); add(buf, rattle(.4, .16, 9), t + .02)
    elif k == 'squish':   add(buf, squish(.14), t)
    elif k == 'clash':    add(buf, cymbal(.21), t, pan=rng.uniform(-.25, .25))
    elif k == 'title':    add(buf, wood_clack(.2, .8), t); add(buf, phrase([(72, .14), (76, .14), (79, .5)], glock, .11), t + .04)
    elif k == 'pop':      add(buf, brick_click(.17, rng.uniform(.9, 1.1)), t)
    elif k == 'type':
        for i in range(int(e['d'] / .06)): add(buf, sfx.click(1.5, .045), t + i * .06 + rng.uniform(0, .02))
    elif k == 'inflate':  add(buf, tone_sweep(.5, 320, 950, .07), t)
    elif k == 'crunch':   add(buf, crunch(.15), t); add(buf, brick_click(.07, 1.3), t)
    elif k == 'tick':     add(buf, glock(659.25 * 2 ** (e.get('i', 0) / 24), .07, .35), t)
    elif k == 'up':       add(buf, tone_sweep(.16, 520, 1150, .05), t); add(buf, brick_click(.06, 1.25), t)
    elif k == 'flip':
        for i in range(9): add(buf, sfx.click(.85, .06), t + i / 6)
    elif k == 'shrink':   add(buf, tone_sweep(.5, 950, 260, .09), t)
    elif k == 'sad':      add(buf, phrase([(67, .2), (65, .2), (63, .2), (60, .6)], toy, .085), t)
    elif k == 'roll':
        for i in range(int(e['d'] / .06)): add(buf, sfx.click(1.15, .035), t + i * .06)
    elif k == 'snip':
        for i in range(3): add(buf, wood_clack(.17, 1.9), t + i * .17)
    elif k == 'shrug':    add(buf, phrase([(64, .12), (67, .25)], toy, .07), t)
    elif k == 'run':
        for i in range(int(e['d'] / .14)): add(buf, sfx.step(.055), t + i * .14, pan=-.15 + .3 * (i % 2))
    elif k == 'down':     add(buf, tone_sweep(.4, 720, 260, .07), t)
    elif k == 'stinger':  add(buf, phrase([(74, .1), (79, .3)], glock, .085), t)
    elif k == 'flap':     add(buf, sfx.whoosh(.18, .08), t); add(buf, wood_clack(.12, 1.4), t + .15)
    elif k == 'swish':    add(buf, sfx.whoosh(.3, .10), t)
    elif k == 'stamp':    add(buf, sfx.thump(.3, 60), t + .08); add(buf, wood_clack(.22, .9), t + .08)

# —— ambience ——
# room tone: a quiet desk, so the silences are not digital black
tone = lp(sfx.brown(DUR), 320)[:len(buf)] * .006
buf[:, 0] += tone; buf[:, 1] += np.roll(tone, 977)
# the hamster wheel rattles while it turns
t = 77.58
while t < 84.30:
    add(buf, brick_click(.035, rng.uniform(.6, .9)), t, pan=-.2); t += .085
# the bench clock: the one small real sound under the silence of waiting
t = 84.40
while t < 86.95:
    add(buf, wood_clack(.045, 2.6), t, pan=-.35); t += .5
# the oven hums while the pizza is inside
hum_d = 94.40 - 86.98
hum = (lp(sfx.brown(hum_d), 180) * .012 + .004 * np.sin(2 * np.pi * 100 * t_(hum_d)))
hum *= np.minimum(1, t_(hum_d) / .6) * np.minimum(1, (hum_d - t_(hum_d)) / .8)
add(buf, hum, 86.98, pan=.15)
buf *= .72

# —— the voice, unchanged ——
vw = os.path.join(HERE, 'out', 'voice.wav'); os.makedirs(os.path.dirname(vw), exist_ok=True)
src = os.path.join(HERE, 'voice', 'stimme_v4.wav')   # the 2D version's final voice, copied in unchanged
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', str(SR), vw], check=True)
_, v = wavfile.read(vw); v = v.astype(np.float64) / 32768.0
v = sfx.compress(v / max(1e-9, np.abs(v).max()) * .9, thr=.2, ratio=3.0) * 1.6
add(buf, v[:len(buf)], 0.0, gain=.7)

buf[:, 0] = sfx.limit(buf[:, 0], .95); buf[:, 1] = sfx.limit(buf[:, 1], .95)
wavfile.write(os.path.join(HERE, 'out', 'mix.wav'), SR, (np.clip(buf, -1, 1) * 32767).astype(np.int16))
print('mix ok', DUR)
