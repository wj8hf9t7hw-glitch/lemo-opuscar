# TREATMENT · «Jimmy erklärt: Inflation, Teil 1» — 3D-Fassung

Neuer Film in `films/inflation-3d/`. Ton, Länge und Szenenraster sind gesetzt:
`films/inflation-full/voice/stimme_v4.wav` (97,0 s, unverändert), Video 98,6 s, 1080 × 1920, **30 fps**,
Szenenstarts aus `films/inflation-full/TIMELINE.md`, Schlüsselwörter zu den Zeiten aus `index.html`.
Keine eingebrannten Untertitel, unteres Bildviertel (y > 1440 px) bleibt frei. Keine Musik: Stimme + Foley.

---

## 1. Stilwahl

Gesucht war ein three.js-Stil aus `styles/`: lustiges Erklärvideo mit Maskottchen, Cartoon-Look, am Handy lesbar.

| Kandidat | Wofür er spricht | Wogegen |
|---|---|---|
| **Brick Toy · 积木玩具** (`styles/brick-toy`) | Figuren sind im Stil vorgesehen und werden *aus Steinen gebaut*; große, ablesbare Posen; gesättigte Spielzeugfarben, die am Handy knallen; jede Requisite der 2D-Fassung (Pistole, Portal, Kiosk, Burger, Schein, Hamsterrad, Ofen) lässt sich aus Steinen bauen; „break without harm", „rebuild into something else" und „the scale reveal" sind genau die Bilder, die Inflation braucht (der Burger verliert Steine, der Schein zerfällt in zwei Hälften) | teuerster Stil im Rendering (GTAO, physikalisches Bokeh, 2× Supersampling) |
| **Paper Pop-up Book** (`styles/paper-popup`) | flache Papierfiguren mit Sprechblasen, sehr witzig, sehr lesbar | die Figuren bleiben flach — eine „3D-Version" des ohnehin flachen 2D-Films würde sich kaum unterscheiden |
| **Crayon World 3D** (`styles/crayon-world`) | warmer Kinder-Look, 3D-Welt | „die Kamera ist jemand, nie im Bild" ist der native Zug des Stils — ein Erzähler-Maskottchen *im* Bild arbeitet dagegen; der Wachsmalstift-Renderer (Marching Squares + Canvas2D pro Bild) ist auf dieser Maschine zu langsam für 2 958 Bilder |

**Gewählt: Brick Toy.** Er ist der einzige der drei, der echte 3D-Figuren mit Schauspiel erlaubt, und er
übersetzt den Witz der 2D-Fassung am direktesten: alles, was teurer wird, kleiner wird oder zerfällt,
kann man aus Steinen *zeigen*. Die Rendering-Kosten werden über eine projekteigene Post-Kette gelöst
(Szene in 2×, GTAO und Bokeh in 1× — Invarianten bleiben, nur billiger gerechnet).

Alle Invarianten aus `STYLE.md` bleiben: glänzendes ABS mit Clearcoat, Noppen auf jeder Oberseite,
GTAO in den Fugen, neutrales Tageslicht-HDRI + Softboxen, physikalisches Bokeh, 2× Supersampling,
echter Schreibtisch mit echter Holzmaserung, Figuren auf Zwölfern, Kamera auf Einsern,
Spielzeugpalette gegen gedämpfte Wirklichkeit. **Nie** der Markenname, kein Logo, keine Minifiguren-Silhouette:
die Figuren sind sichtbar aus Steinen gestapelt, die Noppen tragen keine Schrift.

## 2. Drei Erzählstrukturen

Der Text liegt fest, die Szenenstarts auch — zu entscheiden ist, *was für ein Ort* der Film ist.

1. **Steinszene für Steinszene.** Jede der 25 Szenen ist ihr eigener kleiner Aufbau, zwischen den Szenen
   wird hart geschnitten. Sicher, aber der Film wäre nur die 2D-Fassung in Plastik, ohne eigenen Gedanken.
2. **Ein Schreibtisch, eine Fahrt.** Alle Schauplätze stehen nebeneinander auf *einem* Tisch, die Kamera
   fährt an ihnen entlang. Sehr schön — aber 98,6 s in einer Fahrt macht die Schnitte unmöglich, die
   die Stimme verlangt (25 Einsätze, manche 0,9 s auseinander).
3. **Jimmy baut die Erklärung.** Leere Grundplatte, jeder Begriff wird vor der Kamera zusammengesteckt
   und wieder umgeworfen. Starker Zug des Mediums — kostet aber Zeit, die der Text nicht hergibt:
   wer baut, erklärt nicht gleichzeitig.

**Gewählt: 1 + 2 als Hybrid.** Jede Szene ist ein eigener Aufbau (Schnitte, wo die Stimme sie verlangt),
aber *alle stehen auf demselben Nussbaum-Schreibtisch*, in derselben Beleuchtung, mit denselben
Haushaltsgegenständen am Rand — und das Finale fährt zurück, bis man den ganzen Tisch mit allen
Aufbauten nebeneinander sieht (**the scale reveal**). Damit bekommt die Schnittfolge einen Ort,
und der Film endet mit einem Bild, das die 2D-Fassung nicht haben kann.

## 3. Logline und Bogen

> Ein gelangweiltes Maskottchen schießt dir ein Portal in eine Spielzeugwelt, in der alles jedes Jahr
> ein bisschen kleiner wird — und am Ende steht die ganze Welt als Haufen Steine auf einem Schreibtisch.

- **Setup** (0–19 s): die Blamage beim Date, die falsche Beschuldigung, Jimmy schießt das Portal.
- **Wende** (19–48 s): das Wort wird erklärt — aufblähen, mehr Geld, gleiche Waren, der Burger schrumpft.
- **Zuspitzung** (48–69 s): 2,8 %, der Schein wird halbiert, 25 Jahre, 35 Jahre.
- **Auflösung** (69–95 s): warum die EZB das will, das Hamsterrad, die graue Warte-Welt, die TK-Pizza.
- **Ende** (95–98,6 s): Jimmy winkt, Kamera zieht zurück: alles war Spielzeug auf einem Tisch.

## 4. Benchmark

- **Lernen von:** Tischplatten-Stop-Motion in Makro (weiche Softbox-Reflexe auf glänzendem Plastik,
  Figuren, die in gehaltenen Posen springen, Kamera, die ruhig weiterfährt, während die Figuren steppen)
  und von Spielzeug-Makrofotografie (flache Schärfe, echte Gegenstände unscharf dahinter, Augenhöhe der Figur).
- **Nicht übernehmen:** keine Figur, kein Set, keine Musik, kein Markenname, keine Minifiguren-Silhouette,
  keine Noppen-Beschriftung. Kein Logo, keine echte Person, keine echte Marke im Bild
  (der Burger ist neutral, der 100er ist erfunden).

## 5. Figuren (eigene Entwürfe, aus Steinen gebaut)

| Figur | Bau |
|---|---|
| **Jimmy** (Erzähler) | oranger Hoodie: Torso aus zwei 2×3-Steinen in Orange, Kapuze als Rundstein-Kragen + Schrägstein hinten; Kopf hellbeige 2×2-Rundstein mit gedruckten Augen (halbe Lider = gelangweilt) und einem Mund, der nach `env.json` öffnet; braune Strubbelhaare aus vier kurzen Rundsteinen in zwei Höhen. Arme: Rundsteine, Drehung nur am Schultergelenk. |
| **„Du"** | rote Cap (2×2-Platte + Schirm-Fliese), grauer Hoodie, hochgezogene Brauen, Schweißtropfen als durchsichtige Rundsteine |
| **Ben** | lila Mütze (2×2-Rundstein), blaues Shirt, Lider 60 % unten, ein Augenzucken |
| **Das Date** | dunkelblauer Haarknoten (Rundstein auf 1×1-Platte), gelber Pullover |
| **Becken-Wesen** | cremefarbener runder Blob (2×2-Rundstein + Kuppel), rosa 1×1-Ärmchen, zwei goldene Fliesen als Becken |

Requisiten: Preisauszeichner-Pistole (einziges Leuchten im Film, cyan durchsichtig), Portalring aus
cyanen Rundsteinen, Rechnung (weiße Fliese, 38,50 €), Chipstüten, Kiosk mit Preisschildern,
neutraler Burger ohne Logo, Anzeigetafel 2,8 %, erfundener 100er-Schein, Hamsterrad, Bank mit Uhr,
Ofen mit TK-Pizza.

## 6. Kamera: acht Einstellungen, jede mit Grund

| Nr. | Zeit | Einstellung | Bewegung | Warum |
|---|---|---|---|---|
| 1 | 0,00 | Medium, Augenhöhe der Figuren | langsamer Push, Fokus auf „Du" | die Figur wird groß genommen, die Blamage auch |
| 2 | 3,05 | Halbtotale Flur | leichter Schwenk mit dem Zeigefinger | die Anschuldigung braucht beide im Bild |
| 3 | 5,04 | Extreme Makro auf Bens Kopf | minimaler Push | Deadpan lebt von Nähe |
| 4 | 7,10 | Froschperspektive auf Jimmy | Rack Focus Pistole → Portal | der Kleine wird heldisch |
| 5 | 10,98 | Rush auf den Ring, Ring füllt das Bild | Handheld-Shake beim Aufprall | körperlicher Schock |
| 6 | 17,38 / 56,46 | Frontale Nahaufnahme | fixiert | Entscheidung, Spott |
| 7 | 33,76 / 77,58 | Weite über den ganzen Aufbau | seitliche Fahrt | die Maßstabs-Ironie |
| 8 | 95,02 | Hohe Weite, Rückfahrt über den Tisch | Crane zurück, Fokus zieht auf | **Signature Shot**: es war die ganze Zeit Spielzeug |

Übergänge im Medium, nicht als Blende: ein Stein, der vor die Linse gesetzt wird (13,00 / 39,22),
ein Whip über die Tischplatte (27,61 / 69,12), das Portal selbst (10,98),
ein Aufbau, der in sich zusammenfällt und als nächster wieder hochkommt (57,57 / 84,40).

## 7. Beat Sheet (Sekunden ab Videostart; Szenenstarts = TIMELINE.md)

| t | Bild | Schlüsselwort (erscheint bei) |
|---|---|---|
| 0,00 | Pizzeria, Rechnung 38,50 €, Panik ab 1,30, leeres Portemonnaie | — |
| 3,05 | Flur, „Du" zeigt auf Ben (Zeigen bei 4,20) | — |
| 5,04 | Ben Nahaufnahme, Augenzucken 6,05 | — |
| 7,10 | Jimmy, Pistole; Zielen 9,40, Portal 9,65 | — |
| 10,98 | Rush ins Portal, Wirbel 11,54, Landung 12,32 | Terminalzeile 11,87 |
| 13,00 | Becken-Wesen kommt | — |
| 15,22 | Becken klappert (5 Schläge, 3/s) | — |
| 17,38 | Jimmy gelangweilt | **INFLATION** 18,89 · **TEIL 1** 19,04 |
| 19,84 | Retro-Bildschirm | `> inflare (lat.)` 20,19 · `= aufblähen` 23,43 · Bauch-Pop 23,66 |
| 24,27 | Bauch bläht sich | 1× 24,62 · 2× 25,12 · 3× 25,62 · 4× 26,12 · 5× 26,62 |
| 27,61 | Kiosk | **MEHR GELD** 29,17 · **GLEICHE WAREN** 30,32 · **TEURER** 32,07 |
| 33,76 | Kiosk weit, Preise steigen 34,26 / 37,05–37,97 | Kalender blättert 38,46 |
| 39,22 | Burger | **FRÜHER** 42,55 · Schrumpfen 47,03 · **HEUTE** 47,45 |
| 47,86 | „Du" traurig (Nahaufnahme) | — |
| 48,71 | Anzeigetafel, Zähler 52,05 → 53,35 | **2,8 %** · Quelle Destatis |
| 55,58 | „Du" ratlos | **KLINGT NACH WENIG?** 55,90 |
| 56,46 | Jimmy lacht leise | — |
| 57,57 | Jahreszähler 60,15 → 62,00, Schere 62,21, Schnitt 62,77 | **NUR NOCH HALB** 62,92 |
| 63,92 | halber Schein liegt da | **EZB-ZIEL: 2 %** 64,24 · **35 JAHRE** 66,94 → 68,20 |
| 69,12 | Flur, Jimmy zuckt 73,52 | **?** 69,77 · **2 % ≠ 0 %?** 71,41 · **KONJUNKTUR** 75,44 |
| 77,58 | Hamsterrad, „Du" rennt 81,01 → 82,92 | **WIRTSCHAFT** 77,77 · **MORGEN TEURER** 81,01 · **HEUTE KAUFEN!** 83,17 |
| 84,40 | Graue Welt, Preis fällt 84,61 → 85,52 | **WARTEN …** 85,98 |
| 86,98 | Küche, Pizza in den Ofen 88,23 → 90,05 | **TK-PIZZA** 87,09 · Denkblase „Morgen billiger?" 91,08 |
| 95,02 | Outro, Rückfahrt über den Tisch | **JIMMY ERKLÄRT** 95,02 · **+ ABO** 95,87 |

## 8. Cue-Map (ohne Musik)

Kein Takt­raster, weil keine Musik: das Raster ist die Stimme. Alle Schnitte liegen in den Atempausen
(die Zeiten oben stammen aus den Silbenspitzen der Aufnahme). Drei Beschleunigungen und drei Atempausen:

- **schnell**: 0–13 s (fünf Schnitte in 13 s), 24–34 s (Chips + Preise), 77–84 s (Hamsterrad)
- **langsam**: 19,8–24,3 s (der Bildschirm, ein Blick), 48,7–55,6 s (die Zahl steht), 86,9–95,0 s (die Küche)
- **Stille**: 47,86–48,71 (Du traurig, nur Raumton) und 94,42–95,02 (Jimmy seufzt, nur Raumton) —
  danach kommt jeweils der wichtigste Ton der Umgebung: der Tafel-Klack und der Abo-Stempel.

## 9. Sound-Design-Tabelle

| Abschnitt | Ambience | Hauptgeräusch | Musik |
|---|---|---|---|
| 0–10,98 Pizzeria / Flur | Raumton Zimmer | Plastikklacke auf Holz, Noppen-Klick, Papierfliese | — |
| 10,98–19,84 Portal / Welt | Raumton + Nachhall | Portal-Sweep (cyan), Aufprall-Thump, Beckenschläge | — |
| 19,84–27,61 Bildschirm / Bauch | Raumton | Tasten-Klicks, Aufblas-Sweep, Chips-Knirschen | — |
| 27,61–39,22 Kiosk | Raumton | Noppen-Klicks beim Aufstecken, Preis-Ticks, Kalender-Blättern | — |
| 39,22–48,71 Burger / Tafel | Raumton | Steine, die abgenommen werden; Zähler-Rollen; Tafel-Klack | — |
| 48,71–63,92 Zahlen / Schein | Raumton | Jahres-Ticks, Scherenschnitt (3 Klacke), Bruch | — |
| 63,92–77,58 Flur / Konjunktur | Raumton | Schulterzucken (Spielzeugklavier, zwei Töne), Glockenspiel-Stinger | — |
| 77,58–86,98 Rad / graue Welt | Raumton, Rad-Rattern | Schritte, fallender Ton, Uhrticken | — |
| 86,98–98,6 Küche / Outro | Raumton, Ofenbrummen | Ofenklappe, Pizza-Schub, Stempel | — |

Jedes sichtbare Ereignis bekommt einen Ton (`window.EV` → `mix.py`, Prinzip aus `films/inflation-full/mix.py`).
Lautheit −14 LUFS, True Peak unter −1 dBTP.

## 10. Typografie und Titel

- Fredoka (Beschriftungen, Zahlen, Preisfliesen) und Lilita One (Titel, Schilder) aus `core/fonts/`.
- Schilder sind **Spielzeug**: eine Fliese auf zwei 1×1-Steinen, die ins Bild fällt und wippt —
  nie eine freischwebende Schrift. Titel springen in 12-fps-Stufen ein, wie ein gesetzter Stein.
- Alles auf Deutsch, wie in der 2D-Fassung. Alles oberhalb y = 1440 px; das untere Viertel bleibt leer.
- Keine eingebrannten Untertitel. Dazu liegt eine `inflation_3d.srt` bei: reine Referenz, nicht ins Bild
  gerendert, erzeugt von `subs.py` aus dem Skript und der Lautstärkekurve der Stimme (`env.json`).

## 11. Was geprüft wird, bevor abgegeben wird

Standbilder an allen 25 Szenenstarts: Figur sichtbar und mindestens ein Drittel der Bildhöhe oder klar
gestaffelt, Text lesbar, nichts unterhalb y = 1440, Bild passt zum gesprochenen Satz.
Dazu Kontaktbogen, Lautheitsmessung, und der Vergleich mit `styles/brick-toy/poster.jpg`.
