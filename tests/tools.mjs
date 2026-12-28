#!/usr/bin/env node
// The slideshow check, the capture tool, and the cut of a talking clip.
//   node tests/tools.mjs        (needs FFmpeg, uv and a Chromium browser; downloads no speech model)
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const S = join(dirname(fileURLToPath(import.meta.url)), '../skills/awesome-video/scripts'), film = join(mkdtempSync(join(tmpdir(), 'tools-')), 'film');
const sh = (c, a, ok = true) => { const r = spawnSync(c, a, { encoding: 'utf8', maxBuffer: 1 << 28 }); if (ok && r.status) throw new Error(`${c} ${a[0]}: ${r.stderr || r.stdout}`); return r; };
const node = (f, a, ok) => sh('node', [join(S, f), ...a], ok);
let bad = 0; const expect = (name, ok, got) => { if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : '\n     got: ' + JSON.stringify(got)}`); };
node('new.mjs', [film]);

// 1. Four scenes that arrive and wait are a slideshow. The same four with a slow move are not.
const page = move => `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="base.css"><style>section{background:#ddd;color:#222}h1{position:absolute;left:200px;top:300px;font-size:200px}</style>
<div id="stage">${[0, 1, 2, 3].map(i => `<section id="s${i}"><h1>Scene ${i}</h1></section>`).join('')}</div><script src="stage.js"></script>
<script>const v = Stage.video({ width: 1920, height: 1080, fps: 10 }); for (let i = 0; i < 4; i++) v.scene('s' + i, { dur: 2.5 + i * .3 }, s => { s.tween('h1', { y: [300, 0], opacity: [0, 1] }, { dur: .5 }); ${move ? "s.tween('h1', { x: [0, 260] }, { at: .5, dur: 3, ease: 'linear' });" : ''} }); v.ready();</script>`;
const slides = move => { writeFileSync(join(film, 'index.html'), page(move)); node('render.mjs', [film, '--draft', '--no-audio']); return JSON.parse(node('check.mjs', [film, '--video', 'build/draft.mp4', '--json'], false).stdout).findings.filter(f => f.rule === 'slideshow'); };
const a = slides(false), b = slides(true);
expect('scenes that arrive and wait are reported', a.length === 1 && /4 of 4/.test(a[0].msg), a);
expect('scenes that keep moving are not', b.length === 0, b);

// 2. Capture a page: exact colours, words, the logo, and a clear failure.
const site = join(film, 'site.html');
writeFileSync(site, `<!doctype html><title>Kettle</title><body style="margin:0;background:#fff3dc;color:#0e1036;font:16px Georgia"><header><a href="/"><svg class="logo" width="40" height="40"><rect width="40" height="40" fill="currentColor"/></svg></a></header><h1>Tea at four</h1><div class="card" style="width:300px;height:200px;background:#2338e0"></div><button>Start the kettle</button><div class="cookie">We use cookies</div><div style="height:2000px"></div>`);
node('capture.mjs', [film, '--url', site, '--name', 'kettle', '--pick', '.card', '--hide', '.cookie']);
const k = JSON.parse(readFileSync(join(film, 'kettle.json'), 'utf8'));
expect('colours are exact', k.fills[0] === '#fff3dc' && k.fills.includes('#2338e0') && k.inks.includes('#0e1036'), [k.fills, k.inks]);
expect('words are copied exactly', k.headings[0] === 'Tea at four' && k.buttons[0] === 'Start the kettle', [k.headings, k.buttons]);
expect('the screen, the page, the element and the logo are saved', ['kettle.png', 'kettle-full.jpg', 'kettle-1.png', 'kettle-logo.svg'].every(f => existsSync(join(film, 'img', f))), k.files);
expect('a page that does not open is an error', node('capture.mjs', [film, '--url', 'http://127.0.0.1:59999'], false).status === 1);

// 3. Cut a clip in which every second has its own grey and its own tone. Seconds 1 and 3 stay.
const clip = join(film, 'clip.mp4'), tone = [300, 500, 700, 900, 1100];
sh('ffmpeg', ['-y', '-v', 'error', '-f', 'lavfi', '-i', "color=c=black:s=320x240:r=30000/1001:d=5,format=gray,geq=lum='40+floor(T)*40',format=yuv420p", '-f', 'lavfi', '-i', `aevalsrc='.4*sin(2*PI*t*(300+200*floor(t)))':s=48000:d=5`, '-c:v', 'libx264', '-crf', '8', '-c:a', 'aac', '-shortest', clip]);
const w = (t, s) => ({ w: t, start: s, end: s + .8 });
writeFileSync(join(film, 'talk.cut.json'), JSON.stringify({ in: clip, fps: 30000 / 1001, words: ['zero', 'one', 'two', 'three', 'four'].map((t, i) => w(t, i + .1)), pieces: [0, 1, 2, 3, 4].map(i => ({ id: i + 1, keep: i % 2 === 1, from: i + .1, to: i + .9, text: 'x' })) }));
sh('uv', ['run', join(S, 'talk.py'), film, '--apply']);
const voice = JSON.parse(readFileSync(join(film, 'build/voice.json'), 'utf8')), len = +sh('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=duration', '-of', 'csv=p=0', join(film, 'build/talk.mp4')]).stdout;
const grey = t => Math.round((spawnSync('ffmpeg', ['-v', 'error', '-ss', String(t), '-i', join(film, 'build/talk.mp4'), '-frames:v', '1', '-vf', 'scale=1:1,format=gray', '-f', 'rawvideo', '-']).stdout[0] - 40) / 40);
const pitch = f => { const s = spawnSync('ffmpeg', ['-v', 'error', '-i', join(film, 'build', f), '-f', 's16le', '-']).stdout, x = new Int16Array(s.buffer.slice(s.byteOffset, s.byteOffset + (s.length & ~1))), q = x.subarray(x.length / 3 | 0, x.length * 2 / 3 | 0); let n = 0; for (let i = 1; i < q.length; i++) if (q[i - 1] < 0 && q[i] >= 0) n++; return tone.map(t => Math.abs(t - n / q.length * 48000)).reduce((m, d, i, l) => d < l[m] ? i : m, 0); };
expect('only the kept words remain', voice.map(l => l.text).join(' ') === 'one three', voice.map(l => l.text));
expect('picture and sound have the same length', Math.abs(len - voice.at(-1).end) < .002, [len, voice.at(-1).end]);
expect('the picture is from the kept seconds', voice.map(l => grey((l.start + l.end) / 2)).join() === '1,3', voice.map(l => grey((l.start + l.end) / 2)));
expect('the sound is from the same seconds', voice.map(l => pitch(l.file)).join() === '1,3', voice.map(l => pitch(l.file)));
expect('subtitles are written', /-->/.test(readFileSync(join(film, 'build/talk.srt'), 'utf8')));
console.log(bad ? `\n${bad} failed` : '\nAll passed'); process.exit(bad ? 1 : 0);
