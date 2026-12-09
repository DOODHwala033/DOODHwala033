---
name: lps-thumbnail
description: Make the YouTube Shorts thumbnail for an LPS episode as Remotion stills (1080x1920 and 1280x720) using the episode's real characters and sets. Use when the user asks for a thumbnail or cover image.
---

# Thumbnail

**Templates:** `src/Lps/ThumbEp56.tsx` and `src/Lps/ThumbEp54.tsx`, registered as `LpsThumbEp56` and `LpsThumbEp56Wide`.
**Examples:** `examples/EP56_thumbnail*.png`.

1. Copy `ThumbEp56.tsx` to `ThumbEpNN.tsx`. Use the episode's characters (`LpsCharacter` with real looks, poses, grips
   and expressions) in front of a simplified version of the most striking set. The light is stronger than in the episode
   (rig `k` 1.0–1.3, a strong coloured rim).
2. **Composition:**
   - the hero and the threat facing off, faces readable at phone size;
   - one prop that tells the story;
   - a "VS" split, or a diagonal.
3. **Text:**
   - two to four words max, in thick Inter or Montserrat 800 with a black stroke;
   - the two names in their signature colours;
   - the text stays clear of the YouTube UI zones: the bottom 20% in 9:16 and the bottom-right timestamp in 16:9.
4. **The `wide` prop** switches the layout for 1280×720. Register both stills in `src/Root.tsx`:
   ```tsx
   <Still id="LpsThumbEpNN" component={LpsThumbEpNN} width={1080} height={1920} defaultProps={{ wide: false }} />
   <Still id="LpsThumbEpNNWide" component={LpsThumbEpNN} width={1280} height={720} defaultProps={{ wide: true }} />
   ```
5. Render:
   ```bash
   npx remotion still LpsThumbEpNN out/LpsThumbEpNN.png
   npx remotion still LpsThumbEpNNWide out/LpsThumbEpNNWide.png
   ```
   Add `--gl=swangle` without a GPU. Check both at 25% size: does it still read?
