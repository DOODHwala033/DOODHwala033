# Lore life-story animation: skill package

Give it a **script**, get back an **animated video** in one fixed style. The style is decoded
from the top "What if you were born as X" life-story videos (study reference @Borninlore)
and upgraded to a cinematic camera and performance level:
- chibi childhood and semi-realistic adult chapters
- rim light, dusty atmosphere, label arrows and chapter cards
- ~2–3 s per shot
- a multi-plane camera, natural blinking, gaze and gestures
- living backgrounds, device screens and motivated transitions

```
lore-life-animation/
├─ SKILL.md                  ← the skill: workflow + rules (start here)
├─ reference/
│   ├─ style-bible.md        ← every measured style rule (lines, palettes, camera, cutting, overlays)
│   ├─ story-format.md       ← the script formula (cold open → reset line → childhood → chapters → close)
│   ├─ script-to-episode.md  ← how each script line becomes a shot
│   ├─ episode-schema.md     ← every shot kind and field
│   ├─ kit-api.md            ← components, for custom shots
│   ├─ rendering-and-qc.md   ← commands, review checklist, known render bug
│   ├─ originality.md        ← what you may and may not copy
│   └─ data/                 ← measured palettes from the reference videos
├─ prompts/
│   ├─ README-other-chat-models.md ← how to use with ChatGPT, Gemini, etc.
│   ├─ system-prompt.md      ← paste into any chat model
│   └─ user-prompt-template.md
├─ examples/                 ← a complete 23-shot episode, its script and its contact sheet
└─ template/                 ← ready Remotion project (kit + episode engine + scripts)
```

## Quick start
**Claude:** upload this zip as a skill (claude.ai → Settings → Capabilities → Skills), or unzip it into
`~/.claude/skills/` for Claude Code. Then: *"Use lore-life-animation. Here's my script: …"*

**Any other chat model:** follow `prompts/README-other-chat-models.md`. The model writes one episode
file; you run three commands.

**By hand:**
```bash
cd template
npm install
npm run dev                                   # Remotion Studio → Episodes → ExampleFounder
python3 scripts/timing.py my-script.txt --md  # shot timing from your script
python3 scripts/timing.py my-script.txt > timing.json
python3 scripts/new_episode.py my-episode "My Title" timing.json   # timed skeleton
# edit src/episodes/my-episode.ts (see reference/script-to-episode.md)
npx remotion still src/index.ts MyEpisode-sheet out/sheet.png --frame=0
bash scripts/render.sh MyEpisode               # → out/MyEpisode.mp4
```
You need Node 18+, Python 3 and ffmpeg (for the frame check). `pip install faster-whisper` is only
needed to time to a recorded voiceover.

All characters, sets and code are original. Use your own characters and your own channel handle.
