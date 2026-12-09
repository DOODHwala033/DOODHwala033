---
description: Make a new InkRush/LPS episode from a script (legacy workflow entry point; the skills hold the steps).
---

# /new-episode

1. Read the user's script and character sheet.
2. Follow the skill `lps-episode` (`.agents/skills/lps-episode/SKILL.md`) from step 0, in order, with every gate.
3. It calls `lps-voiceover`, `lps-storyboard-pdf`, `lps-build-scenes`, `lps-sound-mix` and `lps-render-qa` (plus
   `lps-thumbnail` if asked).
4. If the user asked only for planning, stop after the premium PDF and wait for approval.
