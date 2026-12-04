# -*- coding: utf-8 -*-
"""Reference subtitles for the film. The picture carries no burned-in text, so this writes a
plain .srt next to the video: load it in a player, or import it into the editor that adds the captions.

The voice is the one from the 2D version, so its loudness envelope (env.json,
24 values per second) tells us where it speaks and where it pauses. Each paragraph of the script
is laid on the speech inside its own time window, in proportion to the characters spoken, so the
cues follow the pauses instead of a flat reading speed.

python3 films/inflation-3d/subs.py      (from the library root) -> films/inflation-3d/inflation_3d.srt
"""
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
FPS_ENV = 24.0
env = json.load(open(os.path.join(HERE, 'env.json')))

# (window start, window end, text) — the spoken script without the stage directions, cut into windows
# anchored on the picture events the 2D version was built to, so no cue can drift more than a breath.
SCRIPT = [
    (0.0, 10.6, "Damit du beim nächsten Date nicht wieder so endest. "
                "Und deinen Klassenkameraden beschuldigst, dir das Geld aus der Hose geklaut zu haben, "
                "erkläre ich dir jetzt, wieso du dir nichts mehr leisten kannst."),
    (10.6, 19.7, "Das Ganze liegt an der Inflation. "
                 "Und damit bei dir bei dem Wort nicht nur der Affe mit den zwei Becken anfängt zu spielen, "
                 "erkläre ich es dir jetzt."),
    (19.7, 24.2, "Inflation kommt vom lateinischen Wort „inflare“ – aufblähen."),
    (24.2, 27.4, "So wie dein Magen nach der fünften Chipspackung."),
    (27.4, 33.6, "Bildlich heißt das: Mehr Geld trifft auf die gleiche Menge an Waren, "
                 "und dadurch wird alles teurer, wodurch die Preise steigen,"),
    (33.6, 42.3, "also nicht bei einem Teil, sondern im Durchschnitt fast überall – und zwar dauerhaft. Bedeutet:"),
    (42.3, 48.4, "Während du dir früher einen fetten Burger leisten konntest, "
                 "reicht es jetzt nur noch für einen mickrigen Cheeseburger."),
    (48.4, 55.6, "Im Oktober 2026 war das Leben in Deutschland 2,8 Prozent teurer als ein Jahr davor."),
    (55.6, 56.9, "Klingt nach wenig?"),
    (56.9, 63.6, "Bleibt es dauerhaft bei 2,8 Prozent, ist dein Geld nach rund 25 Jahren "
                 "nur noch die Hälfte wert."),
    (63.6, 68.8, "Selbst beim EZB-Ziel von 2 Prozent dauert das nur etwa 35 Jahre."),
    (68.8, 74.8, "Du fragst dich, warum will die EZB überhaupt 2 Prozent und nicht null?"),
    (74.8, 77.6, "Wegen der Konjunktur, denk doch mal nach."),
    (77.6, 84.3, "Ein bisschen Inflation hält die Wirtschaft halt am Laufen: "
                 "Wer weiß, dass es morgen etwas teurer wird, kauft lieber heute."),
    (84.3, 86.8, "Fallen die Preise dagegen, warten alle ab."),
    (86.8, 94.6, "Du würdest dir wahrscheinlich trotzdem noch heute eine TK-Pizza in die Röhre schieben, "
                 "auch wenn du wüsstest, dass du sie morgen billiger bekommen würdest."),
    (94.6, 97.2, "Für mehr Wissen lass ein Abo da."),
]
MAXLEN = 42          # characters per subtitle line
MAXLINES = 2

def speech_runs(t0, t1, thr=.14):
    """Pieces of [t0, t1) in which the voice is actually speaking."""
    i0, i1 = int(t0 * FPS_ENV), min(len(env), int(t1 * FPS_ENV))
    on, runs, start = False, [], 0.0
    for i in range(i0, i1):
        loud = env[i] > thr
        if loud and not on: on, start = True, i / FPS_ENV
        elif not loud and on:
            on = False
            if i / FPS_ENV - start > .06: runs.append([start, i / FPS_ENV])
    if on: runs.append([start, i1 / FPS_ENV])
    merged = []
    for r in runs:                                   # a breath is not a cue break
        if merged and r[0] - merged[-1][1] < .22: merged[-1][1] = r[1]
        else: merged.append(r)
    return merged or [[t0, t1]]

def split_cues(text):
    """Sentence-sized cues, each at most two lines of MAXLEN characters."""
    parts = re.findall(r'[^.!?:]+[.!?:]?\s*', text)
    cues, cur = [], ''
    for p in parts:
        p = p.strip()
        if not p: continue
        cand = (cur + ' ' + p).strip()
        if cur and len(cand) > MAXLEN * MAXLINES: cues.append(cur); cur = p
        else: cur = cand
    if cur: cues.append(cur)
    out = []
    for c in cues:                                   # split anything still too long, into even halves
        while len(c) > MAXLEN * MAXLINES:
            n = max(2, round(len(c) / (MAXLEN * MAXLINES) + .49))
            want = len(c) // n
            cut = c.rfind(', ', 0, want + 12)
            if cut < want - 20: cut = c.rfind(' ', 0, want + 12)
            out.append(c[:cut + 1].strip()); c = c[cut + 1:].strip()
        out.append(c)
    return out

def wrap(c):
    if len(c) <= MAXLEN: return c
    cut = c.rfind(' ', 0, MAXLEN + 1) or len(c) // 2
    return c[:cut] + '\n' + c[cut + 1:]

def stamp(x):
    x = max(0.0, x); h, r = divmod(x, 3600); m, sec = divmod(r, 60)
    return '%02d:%02d:%02d,%03d' % (h, m, int(sec), round((sec - int(sec)) * 1000))

lines, n = [], 0
for t0, t1, text in SCRIPT:
    runs = speech_runs(t0, t1)
    total = sum(b - a for a, b in runs)
    cues = split_cues(text)
    chars = sum(len(c) for c in cues)
    def at(frac):                                    # a point in "speech time" back to real time
        want = frac * total
        for a, b in runs:
            if want <= b - a: return a + want
            want -= b - a
        return runs[-1][1]
    pos = 0
    for c in cues:
        a = at(pos / chars); pos += len(c); b = at(pos / chars)
        if b - a < .9: b = min(t1, a + .9)
        n += 1
        lines.append('%d\n%s --> %s\n%s\n' % (n, stamp(a), stamp(b - .04), wrap(c)))

open(os.path.join(HERE, 'inflation_3d.srt'), 'w', encoding='utf-8').write('\n'.join(lines))
print('srt ok —', n, 'cues')
