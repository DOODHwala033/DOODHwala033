"""LPS-EP01 shot builder: reads storyboard.json and lays out the whole episode in one scene.

What it builds
- Render settings (EEVEE, 1080x1920, 30 fps, AgX), a world colour.
- All sets (lps_sets) and the cast (lps_kit), the cast parked off-stage.
- Per shot: set visibility, cast placement at anchors, pose + expression keys,
  a camera with its move (push / orbit / crane / pan) aimed by a Track To
  empty, and a timeline marker bound to that camera (so cuts play back live).

Usage inside Blender (see docs/lps/05-blender-mcp-guide.md):
    import sys; sys.path.insert(0, "<repo>/blender/lps")
    import lps_shots; lps_shots.build_all("<repo>/blender/lps/storyboard.json")
"""
import json
import math

import bpy
from mathutils import Matrix, Vector

import lps_kit as K
import lps_sets as ST

R = math.radians
PARK = Vector((0, 0, -200))  # cast waits here when not in a shot


def setup_render(fps, frames, res):
    sc = bpy.context.scene
    for eng in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):
        try:
            sc.render.engine = eng
            break
        except Exception:
            continue
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = 100
    sc.render.fps = fps
    sc.frame_start, sc.frame_end = 0, frames - 1
    try:
        sc.view_settings.view_transform = "AgX"
        sc.view_settings.look = "AgX - Medium High Contrast"
    except Exception:
        pass
    w = bpy.data.worlds.get("LPS_world") or bpy.data.worlds.new("LPS_world")
    try:
        w.use_nodes = True
    except Exception:
        pass
    bg = w.node_tree.nodes.get("Background")
    if bg:
        bg.inputs[0].default_value = (0.05, 0.06, 0.08, 1)
        bg.inputs[1].default_value = 0.4
    sc.world = w


def clear_lps():
    """Remove only what this kit created (LPS_* collections); the rest of the file is untouched."""
    for top in ("LPS_sets", "LPS_cast", "LPS_cams"):
        c = bpy.data.collections.get(top)
        if not c:
            continue
        for ch in list(c.children_recursive) + [c]:
            for o in list(ch.objects):
                bpy.data.objects.remove(o, do_unlink=True)
        for ch in list(c.children_recursive):
            bpy.data.collections.remove(ch)
        bpy.data.collections.remove(c)
    bpy.context.scene.timeline_markers.clear()


def _constant(ob):
    ad = ob.animation_data
    if ad and ad.action:
        try:
            curves = ad.action.fcurves
        except AttributeError:  # Blender 5 layered actions
            curves = [fc for layer in ad.action.layers for strip in layer.strips for bag in strip.channelbags for fc in bag.fcurves]
        for fc in curves:
            if fc.data_path in ("hide_render", "hide_viewport", "location", "rotation_euler"):
                for kp in fc.keyframe_points:
                    kp.interpolation = "CONSTANT"


def key_hide(ob, hidden, frame):
    ob.hide_render = ob.hide_viewport = hidden
    ob.keyframe_insert("hide_render", frame=frame)
    ob.keyframe_insert("hide_viewport", frame=frame)


def bone_point(arm, part):
    """World position of a named body part at the current frame."""
    pb = arm.pose.bones
    M = lambda b: arm.matrix_world @ pb[b].matrix
    L = lambda b: pb[b].length
    if part == "eyes":
        return M("head") @ Vector((0, L("head") * 0.52, L("head") * 0.35))
    if part == "head":
        return M("head") @ Vector((0, L("head") * 0.5, 0))
    if part == "chest":
        return M("chest") @ Vector((0, L("chest") * 0.4, 0))
    if part == "hips":
        return M("hips") @ Vector((0, 0, 0))
    if part in ("hand_r", "phone"):
        return M("hand.R") @ Vector((0, L("hand.R"), 0))
    return M("chest") @ Vector((0, 0, 0))


def build_all(json_path, rebuild=True):
    sb = json.load(open(json_path))
    shots, fps = sb["shots"], sb["fps"]
    frames = shots[-1]["f1"]
    if rebuild:
        clear_lps()
    setup_render(fps, frames, sb["resolution"])
    sets = ST.build_sets()

    # cast
    cast_ids = sorted({c["c"] for s in shots for c in s["cast"]})
    rigs = {}
    for cid in cast_ids:
        rigs[cid] = K.build_pigeon() if cid == "pigeon" else K.build_character(cid)
        rigs[cid].location = PARK
        rigs[cid].keyframe_insert("location", frame=0)

    cams = K.collection("LPS_cams")
    dawn_from = next((s["f0"] for s in shots if s["id"] == "S34"), 10 ** 9)  # EP01 only
    lamp_off = next((s["f0"] for s in shots if s["id"] == "S19"), -10) + 4
    prev_set = None
    for i, s in enumerate(shots):
        f0, f1 = s["f0"], s["f1"]
        dawn = f0 >= dawn_from
        # ---- set + light visibility (only on change, to keep the key count low)
        if s["set"] != prev_set or f0 in (dawn_from,):
            for name, coll in sets.items():
                for ob in coll.objects:
                    hidden = name != s["set"]
                    if not hidden and ob.get("lps_time") == "dawn":
                        hidden = not dawn
                    if not hidden and ob.name in ("moon", "neon_glow") and dawn:
                        hidden = True
                    key_hide(ob, hidden, f0)
            prev_set = s["set"]
        # ---- cast
        present = {c["c"] for c in s["cast"]}
        for cid, rig in rigs.items():
            if cid not in present:
                rig.location = PARK
                rig.keyframe_insert("location", frame=f0)
        for c in s["cast"]:
            rig = rigs[c["c"]]
            p, yaw_anchor, _ = ST.anchor_world(c["at"])
            rig.location = p
            rig.rotation_euler = (0, 0, R(c["yaw"]))
            rig.keyframe_insert("location", frame=f0)
            rig.keyframe_insert("rotation_euler", frame=f0)
            if c["c"] == "pigeon":
                for k in c["keys"]:
                    if k[1] == "pigeon_hop":
                        for df, dz in ((0, 0.0), (6, 0.15), (12, 0.25)):
                            rig.location = p + Vector((0, -df * 0.01, dz))
                            rig.keyframe_insert("location", frame=f0 + k[0] + df)
                continue
            last = None
            for k in c["keys"]:
                K.set_pose(rig, k[1], f0 + k[0])
                if k[2]:
                    K.set_expression(rig, k[2], f0 + k[0])
                last = k
            # hold the last pose to the end of the shot so nothing drifts across the cut
            K.set_pose(rig, last[1], f1 - 1)
            if last[2]:
                K.set_expression(rig, last[2], f1 - 1)
        # bedside lamp switch (S19)
        lamp = bpy.data.objects.get("bedside_lamp")
        if lamp and s["id"] == "S19":
            key_hide(lamp, False, f0)
            key_hide(lamp, True, lamp_off)

    for rig in rigs.values():
        _constant(rig)
    for coll in sets.values():
        for ob in coll.objects:
            _constant(ob)

    # ---- cameras (after posing, so targets follow the real bodies)
    sc = bpy.context.scene
    for s in shots:
        f0, f1 = s["f0"], s["f1"]
        cam_spec, mv = s["cam"], s["cam"]["move"]
        sc.frame_set((f0 + f1) // 2)
        tgt = cam_spec["target"]
        who, _, part = tgt.partition(".")
        if who in rigs and who != "pigeon":
            T = bone_point(rigs[who], part)
            yaw = next((c["yaw"] for c in s["cast"] if c["c"] == who), 0)
        else:
            T, yaw, _ = ST.anchor_world(tgt)
            T = T + Vector((0, 0, 0.15)) if tgt == "roof.pigeon" else T
        cd = bpy.data.cameras.new(f"cam_{s['id']}")
        cd.lens = cam_spec["lens"]
        cd.clip_start, cd.clip_end = 0.02, 400
        cam = bpy.data.objects.new(f"cam_{s['id']}", cd)
        cams.objects.link(cam)
        aim = bpy.data.objects.new(f"aim_{s['id']}", None)
        aim.empty_display_size = 0.1
        cams.objects.link(aim)
        tc = cam.constraints.new("TRACK_TO")
        tc.target, tc.track_axis, tc.up_axis = aim, "TRACK_NEGATIVE_Z", "UP_Y"

        def place(az, el, dist, dz, frame, pan=0.0):
            fwd = Matrix.Rotation(R(yaw + az), 4, "Z") @ Vector((0, -1, 0))
            e = R(min(el, 89.0))
            pos = T + fwd * dist * math.cos(e) + Vector((0, 0, dist * math.sin(e) + dz))
            right = Vector((fwd.y, -fwd.x, 0))
            cam.location = pos
            aim.location = T + right * dist * math.tan(R(pan))
            cam.keyframe_insert("location", frame=frame)
            aim.keyframe_insert("location", frame=frame)

        az, el, dist = cam_spec["az"], cam_spec["el"], cam_spec["dist"]
        place(az, el, dist, 0.0, f0)
        place(az + mv.get("orbit", 0), el, dist * (1 - mv.get("push", 0)), mv.get("crane", 0), f1 - 1, mv.get("pan", 0))
        m = sc.timeline_markers.new(s["id"], frame=f0)
        m.camera = cam
    sc.camera = bpy.data.objects.get(f"cam_{shots[0]['id']}")
    sc.frame_set(0)
    print(f"LPS: built {len(shots)} shots, {frames} frames, cast {cast_ids}")
    return rigs


def render_shot(shot_id, json_path, out_dir):
    """Render one shot to PNGs (out_dir/S07_####.png)."""
    sb = json.load(open(json_path))
    s = next(x for x in sb["shots"] if x["id"] == shot_id)
    sc = bpy.context.scene
    sc.frame_start, sc.frame_end = s["f0"], s["f1"] - 1
    sc.camera = bpy.data.objects[f"cam_{shot_id}"]
    sc.render.filepath = f"{out_dir}/{shot_id}_"
    bpy.ops.render.render(animation=True)
