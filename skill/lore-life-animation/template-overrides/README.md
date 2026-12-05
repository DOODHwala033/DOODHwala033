# lore-life-animation: Remotion project

```bash
npm install
npm run dev                                   # Remotion Studio: open Episodes > ExampleFounder
npx remotion still src/index.ts ExampleFounder-sheet out/sheet.png --frame=0
bash scripts/render.sh ExampleFounder         # final MP4 (concurrency 1) + frame check
```

- `src/episodes/`: your episodes (one `.ts` file each), registered in `index.ts`
- `src/LoreStyle/episode/`: the engine (types, shot library, camera presets)
- `src/LoreStyle/`: the kit (characters, sets, atmosphere, overlays, Cine camera, transitions)
- `scripts/`: timing.py, transcribe.py, new_episode.py, render.sh, check_tiles.py
- `public/`: voiceover, music and SFX files

The workflow and all the rules are in `../SKILL.md` and `../reference/`.
