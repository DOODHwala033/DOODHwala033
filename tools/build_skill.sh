#!/usr/bin/env bash
# Assemble the lore-life-animation skill package (docs + runnable Remotion
# template + scripts + examples) and zip it.
#   bash tools/build_skill.sh            -> out/lore-life-animation-skill.zip
set -euo pipefail
cd "$(dirname "$0")/.."
SKILL=skill/lore-life-animation
BUILD=out/skill-build
DEST=$BUILD/lore-life-animation
rm -rf "$BUILD"
mkdir -p "$DEST/template/src" "$DEST/reference/data" "$DEST/examples"

# docs
cp "$SKILL/SKILL.md" "$SKILL/README.md" "$DEST/"
cp -r "$SKILL/reference/." "$DEST/reference/"
cp -r "$SKILL/prompts" "$DEST/"
cp docs/borninlore-decode/palettes.json docs/borninlore-decode/palette_swatches.png "$DEST/reference/data/"

# runnable template = kit + engine + episodes + project config
cp remotion.config.ts tsconfig.json eslint.config.mjs "$DEST/template/"
cp src/index.ts "$DEST/template/src/"
cp -r src/LoreStyle src/episodes "$DEST/template/src/"
cp -r "$SKILL/template-overrides/." "$DEST/template/"
mkdir -p "$DEST/template/scripts"
cp "$SKILL"/scripts/* "$DEST/template/scripts/"
chmod +x "$DEST"/template/scripts/*

# examples
cp src/episodes/example-founder.ts "$SKILL/examples/example-founder.script.md" "$DEST/examples/"
for f in "$SKILL"/examples/*.jpg "$SKILL"/examples/*.png; do [ -e "$f" ] && cp "$f" "$DEST/examples/"; done

# zip
rm -f out/lore-life-animation-skill.zip
(cd "$BUILD" && zip -qr ../lore-life-animation-skill.zip lore-life-animation -x '*/node_modules/*' '*/out/*' '*.DS_Store')
echo "built out/lore-life-animation-skill.zip ($(du -h out/lore-life-animation-skill.zip | cut -f1))"
(cd "$BUILD" && find lore-life-animation -type f | sort | sed 's/^/  /' | head -100)
