# Using this skill with any chat model

The package works in three ways.

## A. Claude (claude.ai, Claude Code, Claude Desktop): as a Skill
- **claude.ai / Desktop**: Settings → Capabilities → Skills → *Upload skill*, and choose the zip.
  Then say: "Use the lore-life-animation skill. Here is my script: …"
- **Claude Code**: unzip into `~/.claude/skills/lore-life-animation/` (personal) or
  `.claude/skills/lore-life-animation/` inside a project. Then ask: "Make a lore-style video from script.txt".

Claude with code execution can run the whole pipeline: timing → episode → contact sheet → render.
Rendering needs Node 18+ and about 1 GB of disk for Chrome and dependencies.

## B. Any chat model WITHOUT code execution (ChatGPT, Gemini, Grok, DeepSeek, local LLMs…)
The model writes the episode file. You run the commands on your computer.

1. Unzip the package. In a terminal:
   ```bash
   cd lore-life-animation/template
   npm install
   ```
2. Start a new chat. Paste **`prompts/system-prompt.md`** as the first message (or as custom
   instructions / system prompt). If the chat accepts files, also attach:
   - `reference/episode-schema.md`
   - `reference/script-to-episode.md`
   - `examples/example-founder.ts`
3. Optional, for exact voiceover sync: on your computer run
   `python3 scripts/transcribe.py public/vo/ep.mp3 > words.json` and
   `python3 scripts/timing.py script.txt --words words.json --md`, and paste the table into the chat.
   Without a voiceover, `python3 scripts/timing.py script.txt --md` gives estimated timing.
4. Send your script using **`prompts/user-prompt-template.md`**.
5. The model replies with one TypeScript file. Save it as `template/src/episodes/<slug>.ts` and add it
   to `template/src/episodes/index.ts`:
   ```ts
   import mySlug from "./my-slug";
   export const EPISODES: Episode[] = [exampleFounder, mySlug];
   ```
6. Check and preview:
   ```bash
   npx tsc --noEmit
   npx remotion still src/index.ts <Id>-sheet out/<Id>-sheet.png --frame=0
   ```
   If tsc shows an error, paste it back to the model ("fix this error"). Send the model the
   contact-sheet image and ask for fixes if a shot looks wrong.
7. Render:
   ```bash
   bash scripts/render.sh <Id>
   ```
   Your video is `out/<Id>.mp4`.

## C. Agents with a shell (Cursor, Codex, Aider, Open Interpreter…)
Point the agent at `SKILL.md` ("Follow lore-life-animation/SKILL.md to animate script.txt") and let it
run the workflow itself.
