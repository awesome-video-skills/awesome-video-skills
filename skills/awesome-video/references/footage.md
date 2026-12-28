# Real footage: cutting and grading

## Bring a clip in

```bash
node $SKILL/scripts/footage.mjs DIR --in interview.mov --name talk --from 12 --to 40
```

This extracts exact frames, lists where shots change, and draws `build/footage-talk.png`. Look at that sheet before choosing. Then:

```html
<img class="clip" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">
<script src="build/footage.js"></script>
```
```js
s.footage('.clip', 'talk', { in: 2.4 });                 // from 2.4 s into the clip
s.footage('.clip', 'talk', { in: 2.4, speed: .5 });      // half speed
s.footage('.clip', 'talk', { speed: t => 2 + (t < 1 ? t * 3 : 3 + (t - 1) * .4) }); // speed ramp: returns source seconds
```

`footage.mjs` takes pictures only. To keep the clip's sound, extract it to WAV and use it as a voice line, or as `file` in `sound.json`.

## Someone talking to camera

Edit the words, and the picture follows. Do this before any design, because the length of everything else depends on it.

```bash
uv run $SKILL/scripts/talk.py DIR --in take.mov          # writes DIR/talk.cut.json and prints the proposed edit
uv run $SKILL/scripts/talk.py DIR --apply                # after you have read and changed it
node $SKILL/scripts/footage.mjs DIR --in DIR/build/talk.mp4 --name talk
```

The first command lists every phrase with its time, and marks fillers and lines that were said again. Those marks are guesses. **Read the whole list yourself:** a repeat can be deliberate ("never, never"), and a false start can hide inside a phrase that is marked "keep". To change the edit, set `keep`, or split a piece in two with times from `words`. To correct a misheard name in the captions, change it in `words`. Lines with a `?` are sound without words: a laugh, a cough, or something that was missed.

Show the user what you removed, with the words, before you finish. Never let a cut change what the person meant.

`--apply` cuts picture and sound at the same frames and writes `build/voice.js`, so everything works as it does with narration:

```js
v.scene('open', { dur: 6, intent: 'The claim' }, s => s.footage('.clip', 'talk', { in: 0 }));
v.scene('proof', { dur: 5, intent: 'The proof' }, s => s.footage('.clip', 'talk', { in: s.start })); // film time is clip time
v.captions(VOICE, { max: 4 });                      // times are measured from the sound
```

- A join in the middle of a shot jumps. Hide it: change the scale by 12% or more at the join (`VOICE` has one line for each kept stretch, so `line.start` is the time), or cover it with the thing being talked about.
- Set graphics on the word that names them: `VOICE[0].words.find(w => /price/i.test(w.w)).start`.
- Keep words and graphics off the face. Look at the footage sheet to see where it is.
- `build/talk.srt` is the subtitle file for YouTube.
- Accents, names and two people at once are transcribed less well. Try `--model medium`, and say what you could not check.

## Cutting

- Cut on movement: the hand starts to lift in one shot and finishes in the next.
- Each new shot should change size or angle clearly. A small change looks like a mistake.
- Let the sound cross the cut. Bring in the next voice 0.2 to 0.5 s before its picture (J cut), or hold the picture's sound under the next shot (L cut).
- Remove the breath before the first word and the settling after the last one. Most clips improve when a third is removed.
- Keep an interview's meaning. Do not join words into a sentence that the person did not say.
- Hold a steady shot for 2 to 4 s. A detail needs less, a wide view needs more.

## Framing

`object-fit: cover` with `object-position` reframes a wide clip for vertical. Tween `scale` from 1 to 1.06 across a still shot for a slow push. Keep eyes on the upper third, with space in front of the face.

## Grading

Correct first, then style. `v.grade()` works like lift, gamma and gain wheels, for the whole film or one selector:

```js
v.grade({ gamma: 1.08, gain: [1.03, 1, .95] }, '.clip');                       // brighter middle, warmer lights
v.grade({ lift: [0, .012, .035], gain: [1.05, 1, .93], saturation: .88 });     // cool shadows, warm lights
```

1. **Balance:** something neutral in the shot should look neutral.
2. **Exposure:** set faces with gamma, black with lift, and the brightest areas with gain.
3. **Match:** compare neighbouring shots on the contact sheet and bring the odd one closer.
4. **Style:** move each value by 0.05 or less. If you can see the grade, halve it.

Phone and log footage needs care. HDR clips look grey until they are tone-mapped, and `footage.mjs` warns about them. Log footage needs its camera's own LUT: `ffmpeg -i log.mov -vf lut3d=camera.cube -crf 12 corrected.mp4`, then import the result.
