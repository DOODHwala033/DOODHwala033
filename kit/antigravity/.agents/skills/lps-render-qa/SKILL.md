---
name: lps-render-qa
description: Render the full LPS episode, mux the final mix, run frame QA (motion spikes, dead holds, lighting), make a contact sheet, fix bad shots by partial re-render + splice, and deliver. Use when the user asks to render, export, finish, QA or fix shots in a rendered video.
---

# Render, QA and deliver

## 1. Pre-flight

- `npm run lint` passes.
- The stills review is done (skill `lps-build-scenes` §8).
- `public/lpsNN/mix.mp3` exists; the composition plays it in the studio.
- Preview the hook, the hinge and the end in `npm run dev` (Remotion Studio).

## 2. Full render (video only; the audio is muxed from the WAV)

```bash
npx remotion render LpsEpNN out/lps_epNN_video.mp4 --concurrency=4 --muted
#   no GPU (cloud/CI): add --gl=swangle ; GPU desktop: default angle is fine
ffmpeg -y -i out/lps_epNN_video.mp4 -i out/lpsNN_mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest out/lps_epNN_final.mp4
```

A CPU render of 2000 frames takes about 25 min at concurrency 4. Run it in the background, and don't start a second one.

## 3. QA

```bash
python3 scripts/lps_qa.py NN out/lps_epNN_final.mp4        # uses the venv python if numpy isn't global
ffmpeg -i out/lps_epNN_final.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:"
```

- **Spikes:** every spike must be a planned beat (a hard cut, a flash, a head snap, a burst). To inspect one, tile the
  frames around it:
  ```bash
  ffmpeg -y -i out/lps_epNN_final.mp4 -vf "select='between(n,A,B)',scale=216:384,tile=10x1" -frames:v 1 out/spike.png
  ```
- **Dead holds:** none allowed. Add a camera drift, idle life or atmosphere.
- **Lighting outliers:** allowed only for planned dark or bright worlds.
- **Contact sheet**, one frame per shot at 55%:
  ```bash
  python3 - <<'EOF'
  import json,re,subprocess
  t=open('src/LpsEpNN/timing.ts').read();SH=json.loads(re.search(r'SHOT_FRAMES[^=]*= (\{.*?\});',t).group(1))
  sel="+".join(f"eq(n\\,{round(a+(b-a)*0.55)})" for a,b in SH.values())
  subprocess.run(["ffmpeg","-y","-loglevel","error","-i","out/lps_epNN_final.mp4","-vf",f"select='{sel}',scale=180:320,tile=14x3","-frames:v","1","out/lpsNN_contact.png"],check=True)
  EOF
  ```
  Look at it: the right set, cast, framing and caption on every shot.

## 4. Fix a bad shot without re-rendering everything

```bash
npx remotion render LpsEpNN out/fix.mp4 --frames=A-B --muted          # the shot's frame range, inclusive
ffmpeg -y -i out/lps_epNN_video.mp4 -i out/fix.mp4 -filter_complex \
 "[0:v]trim=end_frame=A,setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[0:v]trim=start_frame=B+1,setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1[v]" \
 -map "[v]" -c:v libx264 -crf 16 -pix_fmt yuv420p out/lps_epNN_video_fixed.mp4
```

Replace `B+1` with the actual number. Then re-mux and re-run QA.

## 5. Deliver

1. Regenerate the PDF from the final cut: `python3 scripts/lps_board.py NN --from-video out/lps_epNN_final.mp4`.
2. Give the user:
   - `out/lps_epNN_final.mp4`;
   - the premium PDF;
   - `out/lpsNN_sheet.png`;
   - `out/lpsNN_contact.png`.
3. Add a short summary:
   - **Sets:** what's in each.
   - **Wardrobe:** the garment details.
   - **Hands:** the grips and finger moments.
   - **Sound:** the one-shots, the silent hinge, loudness and clarity.
   - **QA:** the result.
