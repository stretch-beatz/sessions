# Strudel visualisers

These visualisers are defined in [prebake.strudle](./prebake.strudle).
Load that prebake into Strudel before running the examples below. They draw
onto canvases; starting a visualiser does not automatically add its canvas to
Hydra or open a separate window. See
[Canvas and separate displays](#canvas-and-separate-displays) for how to show
them.

## MIDI controls

`MidiVisualiser` displays two rows of eight MIDI CC meters, laid out for a
Novation Launch Control: CC 21–28 on top and CC 41–48 below. The `cc` function
is obtained from Strudel's `midin`; values are read from its first cycle.

```js
const cc = await midin('Launch Control')
const midiVis = new MidiVisualiser(
  { cc, width: 960, height: 540, refreshMs: 500 },
  { 47: 'Drum bank' }
)
midiVis.start()
```

The optional second argument maps CC numbers to display values. Values can be
plain values or patterns; a pattern's first event in cycle 0 is displayed.
This changes the text above the meter, not the meter's CC value.

## Space

`SpaceVisualiser` displays the Sun, Moon and Mars around a zodiac wheel, with
distances in kilometres. It uses Astronomy Engine and the current date and
time. Supply an observer for the desired location:

```js
const { Observer, Equator, KM_PER_AU } =
  await import('https://esm.run/astronomy-engine@2.1.19')
const observer = new Observer(53.38, -1.46, 0) // latitude, longitude, height
const spaceVis = new SpaceVisualiser({ observer, Equator, KM_PER_AU })
spaceVis.start()
```

Optional settings are `width` (960), `height` (540), and `refreshMs` (60000).
Position angles use right ascension; this is a visualisation, not a local
sky chart.

## Patterns and values

`PatternVisualiser` shows pattern previews, current values, cycle views and
text in a configurable set of rows. Create it before registering entries:

```js
const patternVis = new PatternVisualiser({
  rows: 4, width: 960, height: 540, refreshMs: 500, leftPadding: 80
})

const melody = note('c4 e4 g4 a4')
melody.vis('Melody')
melody.vis_value('Current note')
melody.vis_cycles('Next cycles', 4)
vis_text('Key', 'C major')

patternVis.start()
```

- `.vis(label)` shows a cached preview of cycles 0–4. Optional
  `.vis(label, detailLabel, detailValue)` adds a detail to that row.
- `.vis_text(label)` and `vis_text(label, value)` show text. Pattern values
  use the first event in cycle 0; all text entries share one row.
- `.vis_value(label, offset)` and `vis_value(label, value, offset)` sample
  the value at the current cycle time plus an optional offset in cycles.
- `.vis_cycles(label, count, offset)` shows `count` whole cycles starting at
  the current cycle plus an optional whole-cycle offset.

Entries with the same label and display type replace each other. When all
rows are occupied, additional entries are rejected with a console warning.
`patternVis.clear()` removes all entries. Creating another
`PatternVisualiser` stops the previous default; the registration methods
always target the most recently created one.

## Scrolling lyrics

`LyricsVisualiser` scrolls lyric events on the Strudel cycle clock, with a
fixed playhead and an underline for an active event.

```js
const lyricsVis = new LyricsVisualiser({
  lanes: 2, cycles: 4, playhead: 0.5,
  width: 960, height: 180, fontSize: 28
})
pure('Hello').vis_lyrics('Soprano', 0)
pure('World').vis_lyrics('Bass', 1)
lyricsVis.start()
```

Options also include `pattern` (an initial pattern on lane 0), `fontFamily`
(`'monospace'`), `color` (`'white'`) and `playheadColor` (`'white'`).
`playhead` is a fraction from 0 to 1; lanes are zero-indexed. Events may
contain text directly or an object with `text`, `label` or `value`, plus
optional `lane` and `color`.

`.vis_lyrics(label, lane)` registers or replaces a labelled pattern on the
most recently created lyrics visualiser; the lane defaults to 0.
`lyricsVis.add(label, pattern, lane)` does the same explicitly, and
`lyricsVis.clear()` removes all patterns. Creating a new lyrics visualiser
stops the previous default.

## Score

`createScoreVisualiser()` creates a score with up to two voice groups, each
with its name above two adjacent rows of two 4/4 bars and optional lyrics. A
red playhead moves across each group's upper row. Every two cycles, each
lower row moves to the top of its group and the next two bars appear below.

`await createScoreVisualiser({ width, height, leftPadding })` loads VexFlow
and its fonts. Defaults are 960 × 540 and zero left padding; width must be at
least 800, height at least 200, and padding between zero and half the width.
Each cycle is treated as one 4/4 bar. Notes in a group must be monophonic,
with boundaries on a sixteenth-note grid; tuplets and overlapping notes are
not supported. Note events can contain note names, MIDI pitches or positive
frequencies, and may specify a colour. Each group can also have a lyrics
pattern. Labels can be strings or text patterns sampled in cycle 0.

The first score created is the default for calls without a score argument.
Create further scores for additional voices and pass the intended instance as
the second argument:

```js
const score = await createScoreVisualiser()
const secondScore = await createScoreVisualiser()
const thirdScore = await createScoreVisualiser()

const soprano = note('c4 d4 e4 f4')
const sopranoWords = pure('Hello')
const alto = note('a3 b3 c4 d4')
const tenor = note('c3 d3 e3 f3')
const tenorWords = pure('World')
const bass = note('c2 g2 c3 g2')

soprano.vis_score_notes('Soprano') // default score
sopranoWords.vis_score_lyrics('Soprano')
alto.vis_score_notes('Alto')
tenor.vis_score_notes('Tenor', secondScore)
tenorWords.vis_score_lyrics('Tenor', secondScore)
bass.vis_score_notes('Bass', thirdScore)

score.start()
secondScore.start()
thirdScore.start()
```

For a complete example using one score, see [90s.js](./90s.js).
Registering notes or lyrics with an existing group label replaces that kind
of pattern without replacing the other. `score.clear()` removes its groups.
Errors during rendering stop the score and are shown on its canvas and in
the console.

Calling `secondScore.useAsDefault()` changes the default explicitly; creating
another score does not stop or replace the existing default. To make a newly
created score the default when re-evaluating a session, call
`score.useAsDefault()` **before registering its patterns** and stop any old
scores you no longer need:

```js
const score = await createScoreVisualiser()
score.useAsDefault()
note('c4 d4 e4 f4').vis_score_notes('Soprano')
score.start()
score.addDisplayButton('Open score display')
```

## Canvas and separate displays

Each visualiser exposes `canvas`, `start()` and `stop()`. A canvas can be
used as a Hydra source, for example after `await initHydra(...)`:

```js
s1.init({ src: score.canvas })
src(s1).out(o0)
```

For examples using MIDI, space and patterns together, see
[Space & Midi & Pattern Vis Prebake.js](./Space%20%26%20Midi%20%26%20Pattern%20Vis%20Prebake.js).

All visualisers based on `CachedCanvasVisualiser` can mirror their existing
canvas into a separate window. This does not move or replace `score.canvas`,
so it can still be used by Hydra in the main window. Browsers require a user
gesture to open a popup, and may block it depending on browser settings. Add
buttons to the floating bar on the right, above the bottom controls of the
Strudel page:

```js
score.addDisplayButton('Open score display')
secondScore.addDisplayButton('Open second score')

// Hydra can continue using the same source:
s1.init({ src: score.canvas })
```

The label is optional and also acts as the button's stable ID. When the code
is re-evaluated, the same ID reuses the button and points it at the newest
visualiser. Once clicked successfully, the button disappears; later evaluations
keep the window open and update it to mirror the new canvas. If the window
is closed, the next evaluation creates the button again.

To use the same label for different displays, or change a label without
changing its identity, pass a unique, stable ID as the second argument:

```js
score.addDisplayButton('Open score display', 'soprano-score')
secondScore.addDisplayButton('Open score display', 'bass-score')
```

`removeDisplayButton()` removes a pending button without closing its window.

Drag the opened window to the desired screen and use its **Fullscreen** button
(press Escape to exit fullscreen). Repeat with another button for each score.
`openWindow()` focuses an already-open display; `closeWindow()` closes it.
Stopping a visualiser does not close its display. The mirror retains the
canvas aspect ratio, so its fullscreen window may have black margins.
