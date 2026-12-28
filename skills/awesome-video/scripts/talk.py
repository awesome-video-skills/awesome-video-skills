#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.10,<3.14"
# dependencies = ["faster-whisper>=1.1", "numpy"]
# ///
"""Edit someone talking to camera by editing the words.

    uv run talk.py [project] --in clip.mov [--name talk] [--model small] [--lang en]
    uv run talk.py [project] --name talk --apply

The first command writes down what was said, with a time for every word, and proposes an edit in
<name>.cut.json: one piece for each phrase, with "keep" true or false and a reason. Read it, change it,
then --apply. That writes build/<name>.mp4 (the picture, cut), build/voice/*.wav (the sound, cut at the
same frames), build/voice.json and voice.js (so captions and scene times work as with voice.py),
and build/<name>.srt.

Whisper runs on this computer; the model (about 480 MB for "small") downloads once.
"""
import argparse, difflib, json, re, subprocess, sys, wave
from pathlib import Path

RATE = 48000
FILLER = {"um", "umm", "uh", "uhh", "uhm", "erm", "er", "hmm", "mm", "mhm"}


def sh(*cmd):
    r = subprocess.run([str(c) for c in cmd], capture_output=True)
    if r.returncode:
        sys.exit(f"error: {cmd[0]} failed:\n" + r.stderr.decode(errors="replace")[-900:])
    return r.stdout


def bare(w):
    return re.sub(r"[^\w']", "", w).lower()


def pcm(src, rate):
    """The clip's sound from time zero, so that it lines up with the picture."""
    import numpy as np
    raw = sh("ffmpeg", "-v", "error", "-i", src, "-map", "0:a:0", "-af", "aresample=async=1:first_pts=0", "-ac", "1", "-ar", rate, "-f", "s16le", "-")
    return np.frombuffer(raw, dtype=np.int16)


def look(src):
    p = json.loads(sh("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", src))
    video = next((s for s in p["streams"] if s["codec_type"] == "video"), None)
    if not video or not any(s["codec_type"] == "audio" for s in p["streams"]):
        sys.exit("error: the clip needs both picture and sound")
    n, d = map(int, video["avg_frame_rate"].split("/"))
    fps = min(60, round(n / d, 3)) if d else 30
    near = min((24000 / 1001, 24, 25, 30000 / 1001, 30, 50, 60000 / 1001, 60), key=lambda f: abs(f - fps))
    if video.get("color_transfer") in ("smpte2084", "arib-std-b67"):
        print("warning: this is HDR footage; it will look washed out until it is tone-mapped to SDR.")
    return (near if abs(near - fps) < .2 else fps), float(p["format"]["duration"])


def snap(words, level):
    """Whisper's times can be a third of a second out. Beside a gap, move them to where the sound starts and stops."""
    import numpy as np
    speech = np.median([level[int(w["start"] * 50):int(w["end"] * 50) + 1].max(initial=0) for w in words])
    floor = max(np.percentile(level, 10) * 2.5, speech * .05)
    if floor > speech * .4:
        return  # too noisy to tell speech from silence
    last = len(level) - 1
    for i, w in enumerate(words):
        before, after = words[i - 1]["end"] if i else 0, words[i + 1]["start"] if i + 1 < len(words) else last / 50
        s, e = min(int(w["start"] * 50), last), min(int(w["end"] * 50), last)
        if w["start"] - before > .1:
            while s < e - 3 and level[s] < floor:
                s += 1
            while s > before * 50 + 1 and level[s - 1] >= floor and w["start"] * 50 - s < 15:
                s -= 1
            w["start"] = round(s / 50, 3)
        if after - w["end"] > .1:
            while e > s + 3 and level[e] < floor:
                e -= 1
            while e < after * 50 - 1 and level[e] >= floor and e - w["end"] * 50 < 25:
                e += 1
            w["end"] = round(max(e, s + 1) / 50, 3)


def pieces(words, pause):
    """Phrases: broken at a pause or the end of a sentence. A filler word stands alone."""
    out, run = [], []

    def close():
        if run:
            out.append({"from": run[0]["start"], "to": run[-1]["end"], "text": " ".join(w["w"] for w in run), "keep": True})
            run.clear()
    for w in words:
        if run and w["start"] - run[-1]["end"] >= pause:
            close()
        if bare(w["w"]) in FILLER:
            close()
            out.append({"from": w["start"], "to": w["end"], "text": w["w"], "keep": False, "why": "filler"})
            continue
        run.append(w)
        if re.search(r"[.!?]$", w["w"]):
            close()
    close()
    # A phrase that begins again straight afterwards is usually a false start. The later one stays.
    real = [p for p in out if p["keep"]]
    for p, q in zip(real, real[1:]):
        x, y = [bare(w) for w in p["text"].split()], [bare(w) for w in q["text"].split()]
        same = next((i for i, (m, n) in enumerate(zip(x, y)) if m != n), min(len(x), len(y)))
        if (same >= 3 and same >= len(x) * .5) or (len(x) >= 4 and difflib.SequenceMatcher(None, x, y).ratio() > .8):
            p["keep"], p["why"] = False, "said again straight after"
    for i, p in enumerate(out, 1):
        p["id"] = i
    return [{k: p[k] for k in ("id", "keep", "from", "to", "text", "why") if k in p} for p in out]


def listen(a, root, plan):
    import numpy as np
    src = Path(a.input).resolve()
    if not src.exists():
        sys.exit(f"error: {src} does not exist")
    if plan.exists() and not a.again:
        sys.exit(f"error: {plan.name} exists, and may hold your edits. Use --apply, or --again to start over")
    fps, length = look(src)
    from faster_whisper import WhisperModel
    print(f"listening to {length:.0f}s of sound", flush=True)
    sound = pcm(src, 16000).astype(np.float32) / 32768
    model = WhisperModel(a.model, device="cpu", compute_type="int8")
    found, about = model.transcribe(sound, language=a.lang, word_timestamps=True, condition_on_previous_text=False, vad_filter=True,
                                    initial_prompt="Um, so, uh, this is, this is word for word." if a.lang in (None, "en") else None)
    words = [{"w": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)} for s in found for w in s.words if w.word.strip()]
    if not words:
        sys.exit("error: no words were found in this clip")
    hop = 320  # 1/50 s
    level = np.sqrt(np.convolve(sound ** 2, np.ones(hop) / hop, "same")[::hop] + 1e-12)
    snap(words, level)
    parts = pieces(words, a.pause)
    # Sound where no word was heard: a cough, a laugh, a filler that Whisper left out, or a missed word.
    spoken = np.zeros(len(level), bool)
    for w in words:
        spoken[int(w["start"] * 50):int(w["end"] * 50) + 1] = True
    loud = (level > np.median(level[spoken]) * .35) & ~spoken if spoken.any() else ~spoken
    odd, start = [], None
    for i, on in enumerate(list(loud) + [False]):
        if on and start is None:
            start = i
        elif not on and start is not None:
            if i - start >= 12:
                odd.append([round(start / 50, 2), round(i / 50, 2)])
            start = None
    plan.write_text(json.dumps({"in": str(src), "fps": fps, "lang": about.language, "pieces": parts, "sound_without_words": odd, "words": words}, ensure_ascii=False, indent=1), "utf8")
    for p in parts:
        print(f"{'keep' if p['keep'] else 'CUT '} {p['id']:>3}  {p['from']:7.2f}-{p['to']:<7.2f} {p['text']}{'   <- ' + p['why'] if 'why' in p else ''}")
    for s, e in odd:
        print(f"  ?      {s:7.2f}-{e:<7.2f} sound, but no words were heard here")
    kept = sum(p["to"] - p["from"] for p in parts if p["keep"])
    print(f"\n{length:.1f}s of clip, about {kept:.1f}s of kept speech. Edit {plan.name}, show the user what goes, then run --apply.")


def ranges(plan, fps, length, lead, tail):
    """Kept time in whole frames. Pauses shorter than lead + tail are left as they were spoken."""
    ps, out = sorted(plan["pieces"], key=lambda p: p["from"]), []
    for i, p in enumerate(ps):
        if not p["keep"]:
            continue
        # Never reach into a neighbour's words: stop half way.
        lo = (ps[i - 1]["to"] + p["from"]) / 2 if i else 0
        hi = (p["to"] + ps[i + 1]["from"]) / 2 if i + 1 < len(ps) else length
        s, e = max(p["from"] - lead, min(lo, p["from"]), 0), min(p["to"] + tail, max(hi, p["to"]), length)
        s, e = int(s * fps), min(int(e * fps + .999), int(length * fps))
        if out and s <= out[-1][1] and ps[i - 1]["keep"]:
            out[-1][1] = max(e, out[-1][1])
        else:
            out.append([max(s, out[-1][1]) if out else s, e])
    return [r for r in out if r[1] > r[0]]


def apply(a, root, path):
    import numpy as np
    if not path.exists():
        sys.exit(f"error: no {path.name}. Run with --in first")
    plan = json.loads(path.read_text("utf8"))
    src, fps = plan["in"], plan["fps"]
    if not Path(src).exists():
        sys.exit(f"error: {src} has moved")
    _, length = look(src)
    cuts = ranges(plan, fps, length, a.lead, a.tail)
    if not cuts:
        sys.exit("error: every piece is cut")
    build = root / "build"
    (build / "voice").mkdir(parents=True, exist_ok=True)
    old = build / "voice.json"
    if old.exists() and any(not l["id"].startswith(a.name + "-") for l in json.loads(old.read_text("utf8"))):
        sys.exit("error: build/voice.json holds narration from voice.py. Use one or the other in a project")
    for f in (build / "voice").glob(f"{a.name}-[0-9]*.wav"):
        f.unlink()

    graph = f"[0:v]fps={fps}:start_time=0,select='" + "+".join(f"between(n,{s},{e - 1})" for s, e in cuts) + f"',setpts=N/({fps}*TB)[v]"
    movie = build / f"{a.name}.mp4"
    sh("ffmpeg", "-y", "-v", "error", "-i", src, "-filter_complex", graph, "-map", "[v]", "-r", fps, "-c:v", "libx264", "-crf", "14", "-preset", "fast", "-pix_fmt", "yuv420p", movie)

    sound, lines, at = pcm(src, RATE), [], 0
    dead = [p for p in plan["pieces"] if not p["keep"]]
    for i, (s, e) in enumerate(cuts, 1):
        x, y = s / fps, e / fps
        clip = sound[round(x * RATE):round(y * RATE)].astype(np.float32)
        n = min(len(clip) // 2, int(.008 * RATE))  # a short fade stops clicks at the joins
        if n:
            clip[:n] *= np.linspace(0, 1, n)
            clip[-n:] *= np.linspace(1, 0, n)
        ident = f"{a.name}-{i:02d}"
        with wave.open(str(build / "voice" / f"{ident}.wav"), "wb") as f:
            f.setnchannels(1); f.setsampwidth(2); f.setframerate(RATE)
            f.writeframes(clip.astype(np.int16).tobytes())
        t = at / fps
        ws = [{"w": w["w"], "start": round(max(0, w["start"] - x) + t, 3), "end": round(min(y, w["end"]) - x + t, 3)} for w in plan["words"]
              if x <= (w["start"] + w["end"]) / 2 < y and not any(p["from"] <= (w["start"] + w["end"]) / 2 <= p["to"] for p in dead)]
        lines.append({"id": ident, "file": f"voice/{ident}.wav", "text": " ".join(w["w"] for w in ws), "start": round(t, 3), "end": round(t + (e - s) / fps, 3), "dur": round((e - s) / fps, 3), "source": round(x, 3), "words": ws})
        at += e - s
    data = json.dumps(lines, ensure_ascii=False, indent=1)
    (build / "voice.json").write_text(data, "utf8")
    (build / "voice.js").write_text("window.VOICE = " + data + ";\nVOICE.at = id => typeof id === 'number' ? VOICE.slice(id)[0] : VOICE.find(l => l.id === id);\n", "utf8")

    stamp = lambda t: f"{int(t // 3600):02d}:{int(t // 60 % 60):02d}:{int(t % 60):02d},{int(round(t % 1 * 1000)) % 1000:03d}"
    srt, group = [], []
    for w in (w for l in lines for w in l["words"]):
        if group and (len(group) == 7 or w["start"] - group[-1]["end"] > .5 or re.search(r"[.!?]$", group[-1]["w"])):
            srt.append(group); group = []
        group.append(w)
    srt += [group] if group else []
    for g, h in list(zip(srt, srt[1:])):  # no one-word leftovers
        if len(h) == 1 and h[0]["start"] - g[-1]["end"] < .3 and not re.search(r"[.!?]$", g[-1]["w"]):
            g.append(h.pop())
    srt = [g for g in srt if g]
    (build / f"{a.name}.srt").write_text("\n".join(f"{i}\n{stamp(g[0]['start'])} --> {stamp(g[-1]['end'])}\n{' '.join(w['w'] for w in g)}\n" for i, g in enumerate(srt, 1)), "utf8")
    print(f"{length:.1f}s became {at / fps:.2f}s with {len(cuts) - 1} joins.\n" + "\n".join(f"  {l['start']:6.2f}  from {l['source']:7.2f}  {l['text']}" for l in lines))
    print(f"\nNow run footage.mjs with --in {movie} --name {a.name}{f' --max {int(at / fps) + 1}' if at / fps > 90 else ''}")


p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
p.add_argument("project", nargs="?", default=".")
p.add_argument("--in", dest="input")
p.add_argument("--name", default="talk")
p.add_argument("--model", default="small", help="tiny, base, small, medium or large-v3")
p.add_argument("--lang", help="such as en or es; found automatically if you leave it out")
p.add_argument("--pause", type=float, default=.45, help="a gap this long starts a new piece")
p.add_argument("--lead", type=float, default=.08, help="kept before the first word of a piece")
p.add_argument("--tail", type=float, default=.18, help="kept after its last word")
p.add_argument("--again", action="store_true")
p.add_argument("--apply", action="store_true")
a = p.parse_args()
if not re.fullmatch(r"[\w-]+", a.name):
    sys.exit("error: --name must be letters, digits, _ or -")
root = Path(a.project).resolve()
if not root.is_dir():
    sys.exit(f"error: {root} is not a folder. Start a project with new.mjs")
if a.apply:
    apply(a, root, root / f"{a.name}.cut.json")
elif a.input:
    listen(a, root, root / f"{a.name}.cut.json")
else:
    sys.exit("error: give --in clip.mov, or --apply")
