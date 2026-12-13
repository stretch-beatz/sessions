
//@title TB303 Test 3
//@by stretch___beatz

const cc = await midin('Launch Control')
const kb = await midikeys('Launch Control')

var scale_select = cc(28).range(0,1)??0
var bass_scale = chooseWith(scale_select,['c1:minor','c1:major','g1:minor',])
var lead_scale = chooseWith(scale_select,['c3:minor','c3:major','g3:minor'])
var drum_bank = chooseWith(cc(48),['tr909','tr808','linn'])

samples('github:tidalcycles/dirt-samples/master')
samples('github:creativenucleus/strudel-m8-168-dnb-jungle')
samples('github:neshanjo/strudel-producer-space-samples')
// Strudel
$: stack(
  s("bd")
    .euclid(cc(26).range(0,16).round(),16)
    .bank(drum_bank)
    .color("blue"),  
  s("sd").n(2)
    .euclidRot(cc(46).range(0,8).round(),16, 0)
    .every(4, rev)
    .bank(drum_bank)
    .color("purple").every(4,jux(rev)),
  note(  baseMidin(base, cc, 25, 4, 7))
    .scale(bass_scale)
    .euclidLegato(cc(45).range("<1>",16).round(),16).slow(2)
    .wave_u(cc(21))
    .cutoff_u(cc(41))
    .res_u(cc(22))
    .envmod_u(cc(42))
    .decay_u(cc(23))
    .accent_u(
      cc(43))
      // base(cc(43).range(0,16),3)
        // .euclidLegato(6,16))
    .drive_u(cc(24))
    .tb303()  
  )
  .pianoroll()

await initHydra({ feedStrudel:1, detectAudio:true }) //strudel = s0

// Load the visualisers
const midiVis = new MidiVisualiser({cc}, {
  21: 'Wave',   22: 'Resonance', 23: 'Decay',  24: 'Drive', 25: '303 Tune',
  41: 'Cutoff', 42: 'Env Mod',   43: 'Accent',              45: '303 Rhythm',
  26: 'BD Rhythm', 46: 'SD Rhythm',
  28: 'Scale', 48: 'Drum Bank',
  47: 'Shake'
})

midiVis.start()
midiVis.addDisplayButton('Open Midi Vis')

// Hydra

s1.init({src: midiVis.canvas})
src(s1)
  .scrollY(
    ()=> a.fft[0]*(cc(47).firstCycleValues?.[0] ?? 0)
  )
  .out(o0)
  