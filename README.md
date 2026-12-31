<div align="center">

<a href="https://github.com/awesome-video-skills/awesome-video-skills/releases/download/v1.1.0/launch.mp4"><img src="media/launch.webp" width="100%" alt="The words Awesome Video rise behind a mountain at dawn. A request is typed into a box, the box opens into a timeline, and a coffee advert plays"></a>

# Awesome Video Skills for Claude, Codex and other agents

**Ask Claude for a video. Get a finished one.**

Free, open-source video skills for Claude Code, Codex, Cursor and other coding agents, in one install. They teach your agent to plan, draw, animate, voice, edit and check a video, and you get an MP4.<br>Claude wrote every move above in code, over public-domain photographs. No After Effects and no video model.<br>**[▶ Watch it with sound](https://youtu.be/DCE_Y5snzQM)** (32 seconds)

[![MIT licence](https://img.shields.io/badge/licence-MIT-0e1036)](LICENSE) [![Checks](https://github.com/awesome-video-skills/awesome-video-skills/actions/workflows/check.yml/badge.svg)](https://github.com/awesome-video-skills/awesome-video-skills/actions/workflows/check.yml) [![Agent Skills](https://img.shields.io/badge/format-Agent%20Skills-2338e0)](https://agentskills.io)

**English** · [简体中文](README.zh-CN.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Español](README.es.md) · [Português](README.pt-BR.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [हिन्दी](README.hi.md) · [नेपाली](README.ne.md)

</div>

## Install the video skills

**Claude Code**

```bash
npx skills add awesome-video-skills/awesome-video-skills
```

Or, inside Claude Code:

```
/plugin marketplace add awesome-video-skills/awesome-video-skills
/plugin install awesome-video@awesome-video-skills
```

**Codex, Cursor and other agents**

```bash
npx skills add awesome-video-skills/awesome-video-skills -a codex
```

Change the last word for your agent. The skill goes into `.agents/skills/awesome-video` in your project.

| Agent | Use | Tested |
|---|---|---|
| Codex | `-a codex` | Works |
| Cursor | `-a cursor` | Works |
| Gemini CLI | `-a gemini-cli` | Install only |
| GitHub Copilot | `-a github-copilot` | Install only |
| OpenCode | `-a opencode` | Install only |
| Windsurf | `-a windsurf` | Install only |

You need [Node 20+](https://nodejs.org), [ffmpeg](https://ffmpeg.org) and Chrome, Edge, Brave or Chromium. For narration and for cutting speech, add [uv](https://docs.astral.sh/uv/). There is no account, no API key and no watermark.

It is built for Claude Code and uses the open [Agent Skills](https://agentskills.io) format, so any agent that reads `SKILL.md` and can run commands should be able to use it. If yours gives you trouble, [tell us](https://github.com/awesome-video-skills/awesome-video-skills/issues).

This is one skill that you install, called `awesome-video`, not a list of links. It covers all the video skills [in the table below](#video-skills-your-agent-gets). Guides: [install](https://awesome-video-skills.github.io/install/) · [video skills for Codex and other agents](https://awesome-video-skills.github.io/agents/) · [how the launch film was made](https://awesome-video-skills.github.io/examples/launch-video/) · [turn a CSV into a video](https://awesome-video-skills.github.io/examples/csv-to-video/) · [same prompt, with and without the skill](https://awesome-video-skills.github.io/examples/sky-pinball/) · [compared with HyperFrames and Remotion](https://awesome-video-skills.github.io/compare/)

## Make a video with Claude

> Make a 30 second launch video for this repo. Look at the README and the app first.

> Make a launch video for my app, like the ones Apple and Notion make. Here are three screenshots.

> Explain how QR codes survive damage, in a 40 second video with a voice.

> Turn `sales.csv` into a vertical video about our best month.

> Make a 25 second film about my site, example.com. Use the real screens.

> Here is me talking for four minutes. Cut the pauses and mistakes, and make a vertical short with captions.

> Cut `interview.mov` to the part from 0:40 to 1:25, make it vertical and warm it up a bit.

## Videos made with Claude Code

<!-- films -->
<table>
<tr>
<td colspan="2"><a href="https://github.com/awesome-video-skills/awesome-video-skills/releases/download/v1.1.0/launch.mp4"><img src="media/launch-2.webp" width="100%" alt="A list of skills stops on Colour grading, a slider recolours a red sky, and the frame changes shape for YouTube, Shorts and the feed"></a><br><b>Launch film</b> · 0:32 · 60 fps · <a href="https://github.com/awesome-video-skills/awesome-video-skills/releases/download/v1.1.0/launch.mp4">▶ MP4</a> · <a href="examples/launch">&lt;/&gt;</a></td>
</tr>
<tr>
<td width="50%"><a href="https://github.com/awesome-video-skills/awesome-video-skills/releases/download/v1.0.0/solar-shadow.mp4"><img src="media/solar-shadow.webp" width="100%" alt="A solar panel casts a long shadow that shrinks as the years pass"></a><br><b>Solar shadow</b> · 0:30 · <a href="https://github.com/awesome-video-skills/awesome-video-skills/releases/download/v1.0.0/solar-shadow.mp4">▶ MP4</a> · <a href="examples/solar-shadow">&lt;/&gt;</a></td>
<td width="50%"><a href="https://github.com/awesome-video-skills/awesome-video-skills/releases/download/v1.0.0/broken-tiles.mp4"><img src="media/broken-tiles.webp" width="100%" alt="A wrecking ball smashes a QR code made of tiles, and a scanner still reads it"></a><br><b>Broken tiles</b> · 0:37 · <a href="https://github.com/awesome-video-skills/awesome-video-skills/releases/download/v1.0.0/broken-tiles.mp4">▶ MP4</a> · <a href="examples/broken-tiles">&lt;/&gt;</a></td>
</tr>
<tr>
<td align="center"><a href="https://github.com/awesome-video-skills/awesome-video-skills/releases/download/v1.0.0/sky-pinball.mp4"><img src="media/sky-with.webp" width="62%" alt="The sky drawn as a pinball machine"></a><br><b>Sky pinball</b> · 0:22 · <a href="https://github.com/awesome-video-skills/awesome-video-skills/releases/download/v1.0.0/sky-pinball.mp4">▶ MP4</a> · <a href="examples/sky-pinball">&lt;/&gt;</a></td>
<td align="center"><a href="https://github.com/awesome-video-skills/awesome-video-skills/releases/download/v1.0.0/one-dot.mp4"><img src="media/one-dot.webp" width="100%" alt="A dot becomes shapes, a path, mountains and type"></a><br><b>One dot</b> · 0:30 · <a href="https://github.com/awesome-video-skills/awesome-video-skills/releases/download/v1.0.0/one-dot.mp4">▶ MP4</a> · <a href="examples/one-dot">&lt;/&gt;</a></td>
</tr>
</table>
<!-- /films -->

The *Launch film* took several rounds of review, and the coffee app in it is invented; [its photographs are CC0](examples/launch/CREDITS.md). *Solar shadow*, *Broken tiles* and *Sky pinball* were each made from one short prompt, by a Claude that had never seen this project and had only the skill. In *Solar shadow* the length of the shadow is the price of one watt, to scale, from [Our World in Data](https://ourworldindata.org/grapher/solar-pv-prices) (CC BY 4.0). The code in *Broken tiles* is real: smash and all, [ZXing](https://github.com/zxing-cpp/zxing-cpp) reads it straight from the video. Try your phone.

### Is it better than plain Claude?

See for yourself. Same model, same computer, same prompt: *"make me a 20-ish second vertical video for tiktok that explains why the sky is blue, with a voiceover. make it look really good"*

| With the skill | Without it |
|:---:|:---:|
| <img src="media/sky-with.webp" width="260" alt="Flat, bold pinball artwork"> | <img src="media/sky-without.webp" width="260" alt="Glowing waves and a view from space"> |
| It chose a pinball machine | It chose space and glowing waves |

Claude can already make a good video by itself, and this is one run of each, not a benchmark. What the skill adds is a point of view, and a process that you can repeat, edit and check.

## Video skills your agent gets

| Skill | What it can do |
|---|---|
| **Motion graphics** | Shape morphs, motion paths, masks, springs, type that changes width, 3D, shutter motion blur |
| **Launch videos** | Working interface, a pointer that clicks, a camera that follows it, and type that stands behind a mountain |
| **Camera** | Pushes, pans, and parallax over as many layers as you like |
| **Your product** | Captures real screens, colours, type and wording from a site or a local app |
| **Talking videos** | Transcribes on your computer, proposes which pauses, fillers and false starts to cut, then captions the result with measured word times |
| **Video editing** | Real footage with exact frames, speed ramps, reframing, J and L cuts |
| **Colour** | Lift, gamma and gain, film grain, photographs recoloured from noon to night |
| **Voiceover** | Natural narration that runs on your computer, with estimated word timings for captions |
| **Sound** | Music and effects made from the timeline, ducked under the voice, mixed to -14 LUFS |
| **Formats** | Wide, vertical and square, up to 4K |

## Why the results look different

**It decides before it draws.** The skill makes Claude write one sentence that the video must say, choose a visual world from the subject, and list the clichés it will not use. Purple gradients are on that list.

**The voice sets the timing.** Narration is made first, so the length of each scene comes from real speech. The start and end of each line are measured; word times inside a line are estimated.

**Sound comes from the picture.** Each landing on the timeline leaves a mark, and the soundtrack is built from those marks.

**It checks its own work.** `check.mjs` opens the film and measures it: text that is too small, words that collide, colours that you cannot read, lines that leave before you finish them, scenes that sit still like slides, and bad loudness. Then Claude looks at a contact sheet and fixes what the numbers cannot see.

```
FAIL  0:01.0  overlap       #hook "frame 0030 of 1029" collides with #hook "this video."
FAIL  0:32.3  contrast      #end "Free. MIT licence." has 3.0:1 against its background; it needs 4.5:1
FAIL  0:10.6  small-text    #cutroom "script" is 26px; the minimum at this size is 28px
```

## How it works

```mermaid
flowchart LR
  A[Brief] --> B[Script and voice] --> C[Still frames] --> D[Motion] --> E[Sound] --> F[Check]
  F -- fix --> C
  F --> G[MP4]
```

A film is one web page whose picture depends only on the time. [`stage.js`](skills/awesome-video/assets/stage.js) is the timeline, a single file with no dependencies. The renderer photographs each frame, so a slow computer gives the same film as a fast one.

```js
v.scene('hook', { dur: 2.4 }, s => {
  s.tween('h1', { fontStretch: ['62%', '125%'], y: [340, 0] }, { dur: .7, ease: 'outExpo', stagger: .07 });
  s.sfx('thud', .12);
});
```

You can use it without Claude too:

```bash
git clone https://github.com/awesome-video-skills/awesome-video-skills && cd awesome-video-skills
node skills/awesome-video/scripts/new.mjs my-video --format vertical
node skills/awesome-video/scripts/render.mjs my-video --draft
```

<details>
<summary><b>What is in the box</b></summary>

```
skills/awesome-video/
├── SKILL.md            the method, in under 100 lines
├── references/         launch, story, look, motion, engine, sound, formats, footage, review
├── scripts/            new, capture, voice, talk, render, sound, photo, footage, check, preview
└── assets/             stage.js, four open fonts, the starting template
examples/               full source of the films on this page
```

</details>

## Questions about video skills

**What is a video skill?** A folder of instructions and scripts that an agent such as Claude Code or Codex loads when you ask for a video. This one holds the method, the timeline engine, the renderer, the sound tools and the checker.

**Can Claude make videos?** Yes, by writing them as code. With this skill, Claude Code plans the film, draws it as a web page, renders every frame, adds voice, music and effects, and saves an MP4.

**Can Claude edit videos?** Yes. It can trim, reframe, grade and caption your footage, and cut the pauses and mistakes from a video of someone talking.

**Is there a video skill for Codex?** Yes, this one. Add `-a codex` to the install command, then ask Codex for a video.

**Does it work in the Claude app?** Use it in a coding agent instead. It needs Node, ffmpeg and a browser on your computer, and we have not tested it in the Claude chat app.

**Is this for watching videos or making them?** Making them. It can also cut, reframe, grade and caption footage that you already have.

**What does it cost?** The skill is free and MIT licensed. You need your own access to Claude.

**Where does it run?** Rendering, narration and sound run on your computer. Claude reads whatever you show it, as in any Claude Code session.

**Do I need After Effects or Remotion?** No. The skill has its own small timeline, `stage.js`, and renders with a Chromium browser and ffmpeg.

## Honest limits

- It draws and edits. It does not generate photorealistic people or places; for those, bring footage or use a video model, then edit the clips here.
- Claude can measure the sound but cannot hear it. Listen once before you post.
- The built-in music is simple. A licensed track will lift a serious launch, and the skill can mix it in.
- It is tested on macOS and Linux. Windows should work but has not been tested yet; reports are welcome.
- Cuts to a talking video are proposals. Claude can mistake a deliberate repeat for a mistake, so read the list of what it removed. We have tested this in English only.
- Voices are best in English. Other languages work, with less even quality.

## Other good tools

If this is not what you need, look at [HyperFrames](https://github.com/heygen-com/hyperframes) (HTML video with a large catalogue), [Remotion](https://github.com/remotion-dev/remotion) (video in React; companies may need a licence), [Motion Canvas](https://github.com/motion-canvas/motion-canvas) (animation in TypeScript) and [Manim](https://github.com/ManimCommunity/manim) (mathematics). We studied them, and HyperFrames' public writing on craft shaped several numbers in our references. All text and code here is our own.

## Contribute

Films, fixes, translations and better advice are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). Made something? Put it in [Discussions](https://github.com/awesome-video-skills/awesome-video-skills/discussions).

Code is [MIT](LICENSE). Bundled fonts use the SIL Open Font License; see [NOTICES](skills/awesome-video/assets/NOTICES.md). This is an independent project and is not affiliated with Anthropic.
