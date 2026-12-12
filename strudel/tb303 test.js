//@title TB303 test
//@by stretch_beatz

const tb303 = register('tb303', function(wave, tune, cutoff, res, envMod, decay, accent, drive, pat) {
  // Always grab the incoming pattern from the last actual argument passed
  const p = arguments[arguments.length - 1];

  // If fewer than 8 knobs were passed, shift undefined into the omitted slots
  const n = arguments.length - 1;
  wave   = reify(n > 0 ? wave   : 0);     // 0 = Sawtooth (default), 1 = Square
  tune   = reify(n > 1 ? tune   : 0.5);   // 0.5 = Center detent (0 semitones)
  cutoff = reify(n > 2 ? cutoff : 0.5);   // 0.5 = ~450Hz sweet spot
  res    = reify(n > 3 ? res    : 0);     // 0 = Clean bass (Roland manual start)
  envMod = reify(n > 4 ? envMod : 0.5);   // 0.5 = Classic pluck depth
  decay  = reify(n > 5 ? decay  : 0.35);  // 0.35 = ~220ms (Roland manual start)
  accent = reify(n > 6 ? accent : 0.5);   // 0.5 = Moderate accent circuit response
  drive  = reify(n > 7 ? drive  : 0);     // 0 = Clean hardware out

  const acc = p.withValue(() => 1).mul(accent);

  return p
    .add(note(tune.sub(0.5).mul(10)))
    .s(chooseWith(wave,["sawtooth","square"]))
    .ftype("ladder")
    .lpf(cutoff.pow(2).range(65, 3200).add(acc.mul(350)))
    .lpq(res.range(1, 24))
    .lpenv(envMod.range(0, 7).add(acc.mul(4.5)))
    .lpa(0.004)
    .lpd(decay.range(0.04, 0.65).sub(acc.mul(0.04)).fmap(v => Math.max(v, 0.03)))
    .lps(0)
    .adsr("0.004:0.18:0.45:0.04")
    .gain(acc.range(0.8, 1.35))
    .distort(drive.range(1, 4.5).add(acc.mul(1.2)), drive.range(0.1, 0.65));
}, false);




//note("c2 c3 c2 eb2").tb303()// (uses all 8 Roland defaults)
// note("c2 c3 c2 eb2").tb303(1, 0.5, 0.3)// (overrides wave, tune, cutoff; defaults the rest)
//$: note("c2 c3 c2 eb2").tb303(0, 0.5, 0.3, 0.8, 0.6, 0.4, "0 1 0 1", 0.5)

setcpm(134/4)


// --- 1. PRIMARY 303 ACID LINE (Square wave + DOD Heavy Rock grit) ---
const acid1 = note("g2 g1 g2 g2 g2 g2 b2 g2 b2 g2 g2 b2 g2 g2 g2 b2")
  .tb303(0, 0,0,0,0,0,0,0)  

// --- 2. LAYERED HARMONY 303 LINE (Octave/Fifth counter-pulse) ---
const acid2 = note("g3 ~ g2 b2 ~ g3 d3 ~ b2 ~ g2 d3 g3 ~ b2 ~")
.tb303(1,1,1,1,1,1,1,1)
// --- 3. HIGH TENSION STRING / SUPERSAW STABS ---
const strings = note("<[g5,b5,d6] ~ ~ ~ [f#5,b5,d6] ~ ~ ~>*2")

// --- 4. CHOPPED "THINK" STYLE BREAKBEAT LAYER ---
const breakbeat = s("breaks165")
  .slice(8, "0 1 2 3 [4 5] 6 [7 7] 2")
  .loopAt(1)
  .hpf(500)                           // Carve out sub-bass for the kick
  .gain(0.6)

// --- 5. DRIVING 909 RHYTHM SECTION ---
const drums909 = stack(
  s("bd*4").bank("RolandTR909").distort("1.3:0.2"),
  s("~ oh ~ oh").bank("RolandTR909").gain(0.55),
  s("~ cp ~ cp").bank("RolandTR909").room(0.3).gain(0.45)
)

// --- MASTER MIX & SIDECHAIN PUMPING ---
// Ducking the melodic/break layers against the 4/4 kick pulse
const sidechain = "<0.25 1 1 1>*4"

$: stack(
  drums909,
  stack(
    acid1, 
   acid2, 
    strings,
    breakbeat).gain(sidechain)
)
