"""LPS kit for Blender 4.2+ / 5.x: low-poly characters, FK rig, faces, poses, expressions.

Runs inside Blender (e.g. through Blender MCP's "execute code" tool). See
docs/lps/05-blender-mcp-guide.md. Untested here (no Blender in the build
container); written against the stable bpy/bmesh API. If a call fails in your
Blender version, the error line tells you which; the guide lists the usual fixes.

Conventions
- Metres, Z up, characters stand at the origin facing -Y (Blender front view).
- Rig: 42 FK bones, every body piece is BONE-parented (rigid low-poly look, no
  weight painting). Bone rolls are aligned so that for every limb bone
  rotation X+ = flex forward, and the right side mirrors the left as (x, -y, -z).
- Eyelids and mouths are shape keys; pupils/brows are objects under the head bone.
"""
import math
import bmesh
import bpy
from mathutils import Matrix, Vector

R = math.radians


# ---------------------------------------------------------------- helpers
def srgb_to_lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_rgb(h):
    h = h.lstrip("#")
    return tuple(srgb_to_lin(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4))


def mat(hexc, rough=0.55, emit=0.0, alpha=1.0):
    key = f"lps_{hexc}_{rough}_{emit}_{alpha}"
    m = bpy.data.materials.get(key)
    if m:
        return m
    m = bpy.data.materials.new(key)
    try:
        m.use_nodes = True
    except Exception:
        pass
    rgb = hex_rgb(hexc)
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs["Base Color"].default_value = (*rgb, 1)
    b.inputs["Roughness"].default_value = rough
    if emit:
        b.inputs["Emission Color"].default_value = (*rgb, 1)
        b.inputs["Emission Strength"].default_value = emit
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
    m.diffuse_color = (*rgb, 1)
    return m


def collection(name, parent=None):
    c = bpy.data.collections.get(name)
    if not c:
        c = bpy.data.collections.new(name)
        (parent or bpy.context.scene.collection).children.link(c)
    return c


def mesh_obj(name, bm, material, coll, smooth=False):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    me.materials.append(material)
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    return ob


def bm_xform(bm, M):
    bmesh.ops.transform(bm, matrix=M, verts=bm.verts)
    return bm


def bm_cyl(p0, p1, r0, r1=None, sides=12):
    """Tapered cylinder between two world points."""
    p0, p1 = Vector(p0), Vector(p1)
    d = p1 - p0
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=sides,
                          radius1=r0, radius2=r1 if r1 is not None else r0, depth=d.length)
    rot = Vector((0, 0, 1)).rotation_difference(d.normalized()).to_matrix().to_4x4()
    return bm_xform(bm, Matrix.Translation((p0 + p1) / 2) @ rot)


def bm_box(center, size, bevel=0.0, segments=3):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bm_xform(bm, Matrix.Translation(center) @ Matrix.Diagonal((*size, 1)))
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=segments, affect="EDGES")
    return bm


def bm_sphere(center, scale, u=12, v=8):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=u, v_segments=v, radius=1.0)
    return bm_xform(bm, Matrix.Translation(center) @ Matrix.Diagonal((*scale, 1)))


def bm_disc(center, radius, normal=(0, -1, 0), segs=16):
    bm = bmesh.new()
    bmesh.ops.create_circle(bm, cap_ends=True, segments=segs, radius=radius)
    rot = Vector((0, 0, 1)).rotation_difference(Vector(normal)).to_matrix().to_4x4()
    return bm_xform(bm, Matrix.Translation(center) @ rot)


def bm_torus(center, R_, r, normal=(0, -1, 0), seg=16, ring=6):
    bm = bmesh.new()
    rows = []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        row = []
        for j in range(ring):
            b = 2 * math.pi * j / ring
            row.append(bm.verts.new(((R_ + r * math.cos(b)) * math.cos(a), (R_ + r * math.cos(b)) * math.sin(a), r * math.sin(b))))
        rows.append(row)
    for i in range(seg):
        for j in range(ring):
            bm.faces.new((rows[i][j], rows[(i + 1) % seg][j], rows[(i + 1) % seg][(j + 1) % ring], rows[i][(j + 1) % ring]))
    rot = Vector((0, 0, 1)).rotation_difference(Vector(normal)).to_matrix().to_4x4()
    return bm_xform(bm, Matrix.Translation(center) @ rot)


def bm_cone(base, tip, r, sides=6):
    return bm_cyl(base, tip, r, 0.0005, sides)


# ---------------------------------------------------------------- specs
SPECS = {
    "shika": dict(height=1.80, skin="#F2D3B3", hair="#1C1C22", hair_style="ponytail", top="#5F7A3A",
                  vest=True, sleeve="#2A3142", pants="#2A3142", shoes="#2C4A7A", wraps=True,
                  earrings=True, arm_plate=True, lid=0.55),
    "redjohn": dict(height=1.86, silhouette=True, skin="#E7C9AE", hair="#6B5B4E", hair_style="short", top="#2E2B2A",
                    coat=True, sleeve="#2E2B2A", pants="#2E2B2A", shoes="#1A1A1A", gloves="#1A1A1A",
                    hat="flatcap", hanky=True, lid=0.35),
    "follower": dict(height=1.76, skin="#EBC7A3", hair="#3A2E26", hair_style="short", top="#23252B",
                     hood=True, sleeve="#23252B", pants="#3D4E6E", shoes="#EDEDED", mask=True,
                     knife=True, phone=True, lid=0.1),
    "agentA": dict(height=1.78, skin="#E9C29C", hair="#2B211B", hair_style="short", top="#EDEFF2",
                   tie="#1E2A44", sleeve="#EDEFF2", pants="#2B3240", shoes="#1A1A1A", phone=True, lid=0.3),
    "agentB": dict(height=1.74, skin="#C99A78", hair="#141414", hair_style="short", top="#6A6F78",
                   tie="#7A1F2B", sleeve="#6A6F78", pants="#6A6F78", shoes="#1A1A1A", lid=0.3),
    "anchor": dict(height=1.70, skin="#F0CDB0", hair="#5A3A22", hair_style="bob", top="#6E1F2E",
                   sleeve="#6E1F2E", pants="#2A2A2A", shoes="#2A2A2A", lid=0.2),
    "student": dict(height=1.72, skin="#F2D3B3", hair="#3B2A20", hair_style="short", top="#8FB3D9",
                    hood=True, sleeve="#8FB3D9", pants="#33405A", shoes="#EDEDED", phone=True, lid=0.55),
    # ---- EP02
    "lawl": dict(height=1.79, skin="#F3E7DC", hair="#121216", hair_style="messy", top="#F2F2EE", sleeve="#F2F2EE",
                 pants="#4C6A99", shoes="#F3E7DC", barefoot=True, lid=0.06),
    "cop": dict(height=1.80, skin="#D9B08C", hair="#1E1E1E", hair_style="short", top="#1E2A44", sleeve="#1E2A44",
                pants="#1E2A44", shoes="#111111", hat="police", phone=True, lid=0.3),
    "labtech": dict(height=1.72, skin="#F0CDB0", hair="#7A4A2A", hair_style="short", top="#3E8A8A", sleeve="#F2F4F6",
                    pants="#3A4050", shoes="#EDEDED", phone=True, lid=0.3),
    "fbi": dict(height=1.83, skin="#C99A78", hair="#141414", hair_style="short", top="#16181D", tie="#2A3A6A",
                sleeve="#16181D", pants="#16181D", shoes="#0E0E0E", phone=True, lid=0.35),
    "sheriff": dict(height=1.86, silhouette=True, skin="#0B0B0D", hair="#0B0B0D", hair_style="short", top="#0B0B0D",
                    coat=True, sleeve="#0B0B0D", pants="#0B0B0D", shoes="#0B0B0D", hat="flatcap", lid=0.35),
    "police1": dict(height=1.80, skin="#D9B08C", hair="#1E1E1E", hair_style="short", top="#1E2A44",
                    sleeve="#1E2A44", pants="#1E2A44", shoes="#111111", hat="police", lid=0.25),
}


HEADS = 6.6  # body height in heads (frames: ~6.5-7)


def joints(H):
    """Rest joint positions (character's left = +X). Returns dict of name -> Vector."""
    hh = H / HEADS
    # From the channel's frames: a long thin neck (~0.65 head heights) between high,
    # narrow shoulders and a smooth egg head.
    J = dict(
        root=(0, 0, 0), hips=(0, 0, 0.50 * H), spine=(0, 0, 0.56 * H), chest=(0, 0, 0.66 * H),
        neck=(0, 0, 0.745 * H), head=(0, 0, H - hh), top=(0, 0, H),
    )
    for s, sx in (("L", 1), ("R", -1)):
        J[f"clav.{s}"] = (0.02 * H * sx, 0, 0.74 * H)
        J[f"shoulder.{s}"] = (0.105 * H * sx, 0, 0.735 * H)
        J[f"elbow.{s}"] = (0.125 * H * sx, 0.005 * H, 0.60 * H)
        J[f"wrist.{s}"] = (0.13 * H * sx, -0.005 * H, 0.45 * H)
        J[f"knuckle.{s}"] = (0.132 * H * sx, -0.005 * H, 0.405 * H)
        J[f"hip.{s}"] = (0.055 * H * sx, 0, 0.50 * H)
        J[f"knee.{s}"] = (0.058 * H * sx, -0.005 * H, 0.28 * H)
        J[f"ankle.{s}"] = (0.06 * H * sx, 0.01 * H, 0.045 * H)
        J[f"ball.{s}"] = (0.062 * H * sx, -0.07 * H, 0.012 * H)
        J[f"toe.{s}"] = (0.064 * H * sx, -0.105 * H, 0.012 * H)
    return {k: Vector(v) for k, v in J.items()}


FINGERS = ("index", "middle", "ring", "pinky")


def finger_points(J, s, H):
    """Fingers hang below the knuckle line, laid out front (index) to back (pinky); palm faces inward."""
    sx = 1 if s == "L" else -1
    k = J[f"knuckle.{s}"]
    pts = {}
    for i, f in enumerate(FINGERS):
        y = (-0.018 + 0.012 * i) * H
        ln = (0.05 - 0.004 * abs(i - 1.2)) * H
        b = k + Vector((0, y, 0))
        pts[f] = (b, b + Vector((0, 0, -ln * 0.55)), b + Vector((0, 0, -ln)))
    tb = J[f"wrist.{s}"] + Vector((-0.012 * H * sx, -0.022 * H, -0.015 * H))
    pts["thumb"] = (tb, tb + Vector((-0.006 * H * sx, -0.012 * H, -0.02 * H)), tb + Vector((-0.01 * H * sx, -0.02 * H, -0.04 * H)))
    return pts


# ---------------------------------------------------------------- armature
def build_armature(cid, H, coll):
    J = joints(H)
    arm_data = bpy.data.armatures.new(f"{cid}_rig")
    arm = bpy.data.objects.new(f"{cid}_rig", arm_data)
    coll.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    for o in bpy.context.selected_objects:
        o.select_set(False)
    arm.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    eb = arm_data.edit_bones
    FWD, UP = Vector((0, -1, 0)), Vector((0, 0, 1))

    def bone(name, h, t, parent=None, roll_to=FWD, connect=False):
        b = eb.new(name)
        b.head, b.tail = Vector(h), Vector(t)
        b.align_roll(roll_to)
        if parent:
            b.parent = eb[parent]
            b.use_connect = connect
        return b

    bone("root", (0, 0, 0), (0, 0.3 * H / 1.8, 0), roll_to=UP)
    bone("hips", J["hips"], J["spine"], "root")
    bone("spine", J["spine"], J["chest"], "hips", connect=True)
    bone("chest", J["chest"], J["neck"], "spine", connect=True)
    bone("neck", J["neck"], J["head"], "chest", connect=True)
    bone("head", J["head"], J["top"], "neck", connect=True)
    for s in ("L", "R"):
        palm = Vector((-1, 0, 0)) if s == "L" else Vector((1, 0, 0))
        bone(f"shoulder.{s}", J[f"clav.{s}"], J[f"shoulder.{s}"], "chest")
        bone(f"upper_arm.{s}", J[f"shoulder.{s}"], J[f"elbow.{s}"], f"shoulder.{s}", connect=True)
        bone(f"forearm.{s}", J[f"elbow.{s}"], J[f"wrist.{s}"], f"upper_arm.{s}", connect=True)
        bone(f"hand.{s}", J[f"wrist.{s}"], J[f"knuckle.{s}"], f"forearm.{s}", roll_to=palm, connect=True)
        for f, (a, b, c) in finger_points(J, s, H).items():
            par = f"hand.{s}" if f != "thumb" else f"hand.{s}"
            bone(f"{f}1.{s}", a, b, par, roll_to=palm)
            bone(f"{f}2.{s}", b, c, f"{f}1.{s}", roll_to=palm, connect=True)
        bone(f"thigh.{s}", J[f"hip.{s}"], J[f"knee.{s}"], "hips")
        bone(f"shin.{s}", J[f"knee.{s}"], J[f"ankle.{s}"], f"thigh.{s}", connect=True)
        bone(f"foot.{s}", J[f"ankle.{s}"], J[f"ball.{s}"], f"shin.{s}", roll_to=UP, connect=True)
        bone(f"toe.{s}", J[f"ball.{s}"], J[f"toe.{s}"], f"foot.{s}", roll_to=UP, connect=True)
    bpy.ops.object.mode_set(mode="OBJECT")
    arm_data.display_type = "STICK"
    arm.show_in_front = True
    return arm, J


def attach(ob, arm, bone_name):
    """Bone-parent keeping the world placement (geometry is built in world space at rest)."""
    bpy.context.view_layer.update()
    mw = ob.matrix_world.copy()
    ob.parent = arm
    ob.parent_type = "BONE"
    ob.parent_bone = bone_name
    bpy.context.view_layer.update()
    ob.matrix_world = mw
    return ob


# ---------------------------------------------------------------- face pieces with shape keys
def lid_mesh(name, c, r, skin, coll):
    """Upper eyelid as a quad strip whose lower edge sweeps down with shape key 'close' (0 open, 1 shut).

    Vertex blocks (m = n + 1 each): [0, m) lid top arc, [m, 2m) lid lower edge,
    [2m, 3m) lid-line top, [3m, 4m) lid-line bottom.
    """
    n = 10
    m = n + 1
    xs = [r * math.cos(math.pi * (1 - i / n)) for i in range(m)]
    zs = [math.sqrt(max(0.0, r * r - x * x)) for x in xs]
    lw = r * 0.16
    bm = bmesh.new()
    top = [bm.verts.new((c.x + x, c.y, c.z + z)) for x, z in zip(xs, zs)]
    bot = [bm.verts.new((c.x + x, c.y, c.z + z * 0.999)) for x, z in zip(xs, zs)]
    lt = [bm.verts.new((c.x + x * 1.06, c.y - 0.0004, c.z + z + lw * 0.5)) for x, z in zip(xs, zs)]
    lb = [bm.verts.new((c.x + x * 1.06, c.y - 0.0004, c.z + z - lw * 0.5)) for x, z in zip(xs, zs)]
    for i in range(n):
        bm.faces.new((top[i], top[i + 1], bot[i + 1], bot[i]))
    for i in range(n):
        f = bm.faces.new((lt[i], lt[i + 1], lb[i + 1], lb[i]))
        f.material_index = 1
    ob = mesh_obj(name, bm, skin, coll)
    ob.data.materials.append(mat("#111111", 0.6))
    ob.shape_key_add(name="Basis")
    sk = ob.shape_key_add(name="close", from_mix=False)
    for i in range(m):
        z_low = c.z - zs[i]  # lower edge reaches the bottom arc when shut
        sk.data[m + i].co.z = z_low
        sk.data[2 * m + i].co.z = z_low + lw * 0.5
        sk.data[3 * m + i].co.z = z_low - lw * 0.5
    return ob


MOUTH_KEYS = ("smile", "frown", "smirk", "open", "grin", "yawn", "tch", "o")


def mouth_mesh(name, c, w, coll):
    """Mouth = strip between an upper and lower line (9 columns). Basis is a thin flat line."""
    n = 8
    bm = bmesh.new()
    xs = [-w / 2 + w * i / n for i in range(n + 1)]
    up = [bm.verts.new((c.x + x, c.y, c.z + 0.002)) for x in xs]  # vertices [0, m)
    lo = [bm.verts.new((c.x + x, c.y, c.z - 0.002)) for x in xs]  # vertices [m, 2m)
    for i in range(n):
        bm.faces.new((up[i], up[i + 1], lo[i + 1], lo[i]))
    ob = mesh_obj(name, bm, mat("#3A1F1F", 0.7), coll)
    ob.shape_key_add(name="Basis")
    m = n + 1

    def key(nm, fn):
        sk = ob.shape_key_add(name=nm, from_mix=False)
        for i in range(m):
            u = i / n * 2 - 1  # -1 .. 1 across the mouth
            du, dl, dx = fn(u)
            sk.data[i].co.z += du
            sk.data[m + i].co.z += dl
            sk.data[i].co.x += dx
            sk.data[m + i].co.x += dx

    key("smile", lambda u: (0.006 * u * u, 0.006 * u * u - 0.001 * (1 - u * u), 0))
    key("frown", lambda u: (-0.005 * u * u, -0.005 * u * u, 0))
    key("smirk", lambda u: (0.007 * max(0, u) ** 2, 0.007 * max(0, u) ** 2, 0))
    key("tch", lambda u: (-0.004 * max(0, -u) ** 2, -0.006 * max(0, -u) ** 2, -0.002 * u))
    key("open", lambda u: (0.002 * (1 - u * u), -0.012 * (1 - u * u), 0))
    key("grin", lambda u: (0.008 * u * u, 0.008 * u * u - 0.008 * (1 - u * u), u * 0.004))
    key("yawn", lambda u: (0.008 * (1 - u * u), -0.030 * (1 - u * u), -u * 0.006))
    key("o", lambda u: (0.006 * (1 - u * u), -0.010 * (1 - u * u), -u * 0.008))
    return ob


# ---------------------------------------------------------------- character
def build_character(cid, spec=None, coll_name="LPS_cast"):
    sp = dict(SPECS[cid]) if spec is None else spec
    H = sp["height"]
    hh = H / HEADS
    coll = collection(f"{cid}", collection(coll_name))
    arm, J = build_armature(cid, H, coll)
    skin = mat(sp["skin"], 0.6)
    hair = mat(sp["hair"], 0.7)
    top = mat(sp["top"], 0.6)
    sleeve = mat(sp["sleeve"], 0.65)
    pants = mat(sp["pants"], 0.65)
    shoes = mat(sp["shoes"], 0.5)
    hand_mat = mat(sp["gloves"], 0.5) if sp.get("gloves") else skin
    if sp.get("silhouette"):  # the channel's Red John: pure black, faceless until the reveal
        skin = hair = top = sleeve = pants = shoes = hand_mat = mat("#0B0B0D", 0.85)
    P = {}

    def part(name, bm, material, bone_name, smooth=True):
        ob = mesh_obj(f"{cid}_{name}", bm, material, coll, smooth)
        P[name] = attach(ob, arm, bone_name)
        return ob

    # head (egg) + neck
    hc = J["head"] + Vector((0, 0, hh * 0.5))
    hw = hh * 0.42
    part("head", bm_sphere(hc, (hw, hw * 0.92, hh * 0.56), 16, 10), skin, "head", True)
    part("neck", bm_cyl(J["neck"] - Vector((0, 0, 0.01)), J["head"] + Vector((0, 0, hh * 0.15)), hw * 0.34, hw * 0.3, 8), skin, "neck")
    part("nose", bm_sphere(hc + Vector((0, -hw * 0.9, -hh * 0.10)), (hw * 0.08, hw * 0.12, hw * 0.12), 10, 8), skin, "head", True)
    part("nose_tip", bm_sphere(hc + Vector((0, -hw * 1.0, -hh * 0.13)), (hw * 0.06,) * 3, 8, 6), mat(sp.get("nose", "#E9A99A"), 0.6), "head", True)
    for s, sx in (("L", 1), ("R", -1)):
        part(f"ear.{s}", bm_sphere(hc + Vector((hw * 0.98 * sx, 0.01, -0.01)), (hw * 0.12, hw * 0.2, hw * 0.24), 8, 6), skin, "head", True)

    # eyes: ring + sclera + pupil + highlight + lid + brow (under the head bone)
    face_y = hc.y - hw * 0.86
    er = hw * 0.30
    for s, sx in (("L", 1), ("R", -1)):
        ec = Vector((hw * 0.40 * sx, face_y, hc.z + hh * 0.02))
        oval = lambda bm: bm_xform(bm, Matrix.Translation(ec) @ Matrix.Diagonal((1, 1, 1.18, 1)) @ Matrix.Translation(-ec))
        part(f"sclera.{s}", oval(bm_disc(ec, er * 0.95)), mat("#FFFFFF", 0.4), "head")
        part(f"ring.{s}", oval(bm_torus(ec + Vector((0, -0.001, 0)), er, er * 0.18)), mat("#111111", 0.5), "head", True)
        part(f"pupil.{s}", bm_disc(ec + Vector((0, -0.002, -er * 0.05)), er * 0.38), mat("#151515", 0.3), "head")
        part(f"glint.{s}", bm_disc(ec + Vector((er * 0.18, -0.0028, er * 0.12)), er * 0.1), mat("#FFFFFF", 0.2, emit=1.5), "head")
        lid = lid_mesh(f"{cid}_lid.{s}", ec + Vector((0, -0.0034, 0)), er * 1.02, skin, coll)
        P[f"lid.{s}"] = attach(lid, arm, "head")
        part(f"brow.{s}", bm_sphere(ec + Vector((0, -0.004, er * 1.55)), (er * 0.85, er * 0.16, er * 0.2), 10, 6), mat(sp.get("brow", sp["hair"]), 0.6), "head", True)
    mo = mouth_mesh(f"{cid}_mouth", Vector((0, face_y - 0.002, hc.z - hh * 0.27)), hw * 0.42, coll)
    P["mouth"] = attach(mo, arm, "head")

    # hair
    hs = sp["hair_style"]
    cap = bm_sphere(hc + Vector((0, hw * 0.06, hh * 0.04)), (hw * 1.05, hw * 1.0, hh * 0.58), 16, 10)
    bmesh.ops.delete(bm=cap, geom=[v for v in cap.verts if v.co.z < hc.z - hh * 0.05 and v.co.y < hc.y - hw * 0.2], context="VERTS")
    part("hair", cap, hair, "head", True)
    if hs == "ponytail":
        base = hc + Vector((0, hw * 0.55, hh * 0.42))
        for i, (dx, dy, dz) in enumerate(((0, 0.6, 1.2), (0.35, 0.5, 1.0), (-0.35, 0.5, 1.0), (0.18, 0.8, 0.7), (-0.18, 0.8, 0.7))):
            ln = hh * (0.42 + 0.08 * (i == 0))
            part(f"pony{i}", bm_cone(base, base + Vector((dx, dy, dz)).normalized() * ln, hw * 0.16), hair, "head")
        part("pony_tie", bm_cyl(base - Vector((0, 0.01, 0.01)), base + Vector((0, 0.02, 0.02)), hw * 0.12, hw * 0.12, 8), mat("#2A2A2A"), "head")
        for s, sx in (("L", 1), ("R", -1)):
            part(f"bang.{s}", bm_cone(hc + Vector((hw * 0.55 * sx, -hw * 0.75, hh * 0.25)), hc + Vector((hw * 0.85 * sx, -hw * 0.7, -hh * 0.15)), hw * 0.12), hair, "head")
    elif hs == "messy":  # L: shaggy mop, tufts falling down and out
        for i, (bx, by, bz, dx, dy, dz) in enumerate(((0, .72, -.7, 0, -.55, -.45), (.6, .62, -.48, .55, -.6, -.3), (-.6, .62, -.48, -.55, -.6, -.3),
                                                       (.88, .4, 0, .75, -.65, 0), (-.88, .4, 0, -.75, -.65, 0), (0, .35, .94, 0, -.55, .85),
                                                       (.2, .97, 0, .35, .85, -.3), (-.25, .95, .2, -.45, .8, .3))):
            b = hc + Vector((bx * hw, bz * hw, by * hh * 0.55))
            part(f"tuft{i}", bm_cone(b, b + Vector((dx, dz, dy)).normalized() * hh * 0.36, hw * 0.3), hair, "head")
    elif hs == "bob":
        part("bob", bm_sphere(hc + Vector((0, hw * 0.1, -hh * 0.05)), (hw * 1.12, hw * 1.08, hh * 0.5), 14, 8), hair, "head", True)
    if sp.get("earrings"):
        for s, sx in (("L", 1), ("R", -1)):
            part(f"earring.{s}", bm_torus(hc + Vector((hw * 1.02 * sx, 0.0, -hh * 0.2)), 0.009, 0.003, (1, 0, 0), 10, 4), mat("#C9CED6", 0.25), "head")
    if sp.get("hat") == "flatcap":
        part("cap", bm_cyl(hc + Vector((0, 0.01, hh * 0.3)), hc + Vector((0, 0.01, hh * 0.46)), hw * 1.1, hw * 1.05, 12), mat("#3B3633", 0.8), "head")
        part("cap_brim", bm_box(hc + Vector((0, -hw * 0.95, hh * 0.32)), (hw * 1.4, hw * 0.6, 0.012)), mat("#3B3633", 0.8), "head")
    if sp.get("hat") == "police":
        part("cap", bm_cyl(hc + Vector((0, 0, hh * 0.3)), hc + Vector((0, 0, hh * 0.5)), hw * 1.08, hw * 1.15, 12), mat("#1E2A44", 0.6), "head")
        part("cap_brim", bm_box(hc + Vector((0, -hw * 0.95, hh * 0.3)), (hw * 1.2, hw * 0.5, 0.01)), mat("#111111", 0.3), "head")
    if sp.get("hood"):
        hood = bm_sphere(hc + Vector((0, hw * 0.25, -hh * 0.02)), (hw * 1.18, hw * 1.12, hh * 0.62), 14, 8)
        bmesh.ops.delete(bm=hood, geom=[v for v in hood.verts if v.co.y < hc.y - hw * 0.35], context="VERTS")
        part("hood", hood, top, "head", True)
    if sp.get("mask"):
        mk = bm_sphere(hc + Vector((0, -hw * 0.2, -hh * 0.02)), (hw * 0.95, hw * 0.85, hh * 0.5), 14, 8)
        bmesh.ops.delete(bm=mk, geom=[v for v in mk.verts if v.co.y > hc.y - hw * 0.45], context="VERTS")
        part("mask", mk, mat("#F4F1EA", 0.5), "head", True)
        for s, sx in (("L", 1), ("R", -1)):
            part(f"mask_eye.{s}", bm_disc(Vector((hw * 0.35 * sx, hc.y - hw * 0.93, hc.z + hh * 0.03)), er * 0.6, segs=10), mat("#B3171F", 0.5), "head")
        sm = bm_torus(Vector((0, hc.y - hw * 0.93, hc.z - hh * 0.12)), hw * 0.42, 0.006, (0, -1, 0), 20, 4)
        bmesh.ops.delete(bm=sm, geom=[v for v in sm.verts if v.co.z > hc.z - hh * 0.14], context="VERTS")
        part("mask_smile", sm, mat("#B3171F", 0.5), "head")

    # torso
    chest_w = 0.22 * H
    part("pelvis", bm_box(J["hips"] + Vector((0, 0, 0.015 * H)), (0.17 * H, 0.10 * H, 0.08 * H), 0.03 * H), pants, "hips")
    part("waist", bm_box((J["spine"] + J["chest"]) / 2, (0.165 * H, 0.10 * H, 0.12 * H), 0.03 * H), top, "spine")
    part("chest", bm_box((J["chest"] + J["neck"]) / 2 + Vector((0, 0, -0.005 * H)), (chest_w, 0.115 * H, 0.11 * H), 0.035 * H), top, "chest")
    if sp.get("vest"):
        part("collar", bm_torus(J["neck"] + Vector((0, 0, 0.012 * H)), hw * 0.55, hw * 0.13, (0, 0, 1), 14, 5), top, "chest", True)
        for i, (x, z) in enumerate(((-0.05, 0.71), (0.05, 0.71), (-0.05, 0.66), (0.05, 0.66))):
            part(f"pocket{i}", bm_box(Vector((x * H, -0.06 * H, z * H)), (0.04 * H, 0.012 * H, 0.04 * H), 0.003), mat("#4E6630", 0.65), "chest" if z > 0.68 else "spine")
    if sp.get("tie"):
        part("tie", bm_box(Vector((0, -0.058 * H, 0.70 * H)), (0.018 * H, 0.004, 0.12 * H)), mat(sp["tie"], 0.5), "chest")
    if sp.get("hanky"):
        part("hanky", bm_box(Vector((0.05 * H, -0.06 * H, 0.735 * H)), (0.025 * H, 0.004, 0.015 * H)), mat("#B3171F", 0.5), "chest")
    if sp.get("coat"):
        coat = bm_cyl(J["hips"] + Vector((0, 0, 0.03 * H)), J["knee.L"] * Vector((0, 1, 1)) + Vector((0, 0, 0.0)), 0.095 * H, 0.13 * H, 10)
        part("coat_skirt", coat, top, "hips")
        for s, sx in (("L", 1), ("R", -1)):
            part(f"lapel.{s}", bm_box(Vector((0.04 * H * sx, -0.06 * H, 0.72 * H)), (0.035 * H, 0.004, 0.09 * H)), mat("#3A3634", 0.6), "chest")

    # limbs
    for s, sx in (("L", 1), ("R", -1)):
        part(f"upper_arm.{s}", bm_cyl(J[f"shoulder.{s}"], J[f"elbow.{s}"], 0.026 * H, 0.022 * H), sleeve, f"upper_arm.{s}")
        part(f"forearm.{s}", bm_cyl(J[f"elbow.{s}"], J[f"wrist.{s}"], 0.021 * H, 0.017 * H), sleeve, f"forearm.{s}")
        part(f"shoulder_cap.{s}", bm_sphere(J[f"shoulder.{s}"], (0.03 * H,) * 3, 10, 6), top, f"shoulder.{s}", True)
        part(f"palm.{s}", bm_box((J[f"wrist.{s}"] + J[f"knuckle.{s}"]) / 2, (0.016 * H, 0.05 * H, 0.05 * H), 0.004), hand_mat, f"hand.{s}", True)
        for f, (a, b, c) in finger_points(J, s, H).items():
            r = 0.0062 * H if f != "thumb" else 0.0072 * H
            part(f"{f}1.{s}", bm_cyl(a, b, r, r * 0.92, 6), hand_mat, f"{f}1.{s}", True)
            part(f"{f}2.{s}", bm_cyl(b, c, r * 0.92, r * 0.8, 6), hand_mat, f"{f}2.{s}", True)
        part(f"thigh.{s}", bm_cyl(J[f"hip.{s}"], J[f"knee.{s}"], 0.036 * H, 0.03 * H), pants, f"thigh.{s}")
        part(f"shin.{s}", bm_cyl(J[f"knee.{s}"], J[f"ankle.{s}"], 0.029 * H, 0.022 * H), pants, f"shin.{s}")
        if sp.get("wraps"):
            part(f"wrap.{s}", bm_cyl(J[f"ankle.{s}"] + Vector((0, 0, 0.01 * H)), J[f"ankle.{s}"] + Vector((0, 0, 0.11 * H)), 0.025 * H, 0.027 * H), mat("#E8E6DF", 0.7), f"shin.{s}")
        if sp.get("barefoot"):
            shoes = skin
        part(f"foot.{s}", bm_box((J[f"ankle.{s}"] + J[f"ball.{s}"]) / 2 + Vector((0, 0, -0.008 * H)), (0.05 * H, 0.09 * H, 0.04 * H), 0.006), shoes, f"foot.{s}")
        part(f"toe.{s}", bm_box((J[f"ball.{s}"] + J[f"toe.{s}"]) / 2 + Vector((0, 0, 0.004 * H)), (0.048 * H, 0.04 * H, 0.022 * H), 0.006), shoes, f"toe.{s}")
    if sp.get("arm_plate"):
        part("arm_plate", bm_box((J["shoulder.L"] * 0.7 + J["elbow.L"] * 0.3) + Vector((0.025 * H, 0, 0)), (0.006, 0.07, 0.04), 0.003), mat("#B8BEC7", 0.3), "upper_arm.L")

    # props in the right hand
    hr = J["knuckle.R"]
    if sp.get("knife"):
        part("knife", bm_box(hr + Vector((0, -0.04 * H, -0.02 * H)), (0.004, 0.012 * H, 0.09 * H)), mat("#C9CED6", 0.2), "hand.R")
    if sp.get("phone"):
        ph = part("phone", bm_box(hr + Vector((0.01 * H, -0.03 * H, 0.0)), (0.004, 0.04 * H, 0.08 * H), 0.002), mat("#101418", 0.3), "hand.R")
        ph.hide_render = ph.hide_viewport = False

    arm["lps_id"] = cid
    arm["lid_default"] = sp.get("lid", 0.3)
    set_expression(arm, "neutral", None)
    return arm


# ---------------------------------------------------------------- poses (degrees, bone-local XYZ)
def sym(d):
    """Expand {'thigh': (x, y, z)} to both sides (right = x, -y, -z); keys with .L/.R are kept."""
    out = {}
    for k, v in d.items():
        if k.endswith(".L") or k.endswith(".R") or k in ("root", "hips", "spine", "chest", "neck", "head", "root_loc", "hips_loc"):
            out[k] = v
        else:
            out[f"{k}.L"] = v
            out[f"{k}.R"] = (v[0], -v[1], -v[2])
    return out


def curl(a1, a2=None, thumb=None):
    a2 = a1 * 1.1 if a2 is None else a2
    d = {}
    for f in FINGERS:
        d[f"{f}1"] = (a1, 0, 0)
        d[f"{f}2"] = (a2, 0, 0)
    if thumb is not None:
        d["thumb1"], d["thumb2"] = (thumb, 0, 0), (thumb, 0, 0)
    return d


SIT = dict(hips_loc=(0, -0.22, 0), thigh=(88, 0, 4), shin=(-88, 0, 0), foot=(0, 0, 0))
LIE = dict(root=(-90, 0, 0), root_loc=(0, 0, 0.065))

POSES = {
    "stand_idle": sym(dict(upper_arm=(4, 0, 6), forearm=(8, 0, 0), **curl(14))),
    "stand_coat": sym(dict(upper_arm=(2, 0, 3), forearm=(14, 0, 0), spine=(4, 0, 0), head=(6, 0, 0), **curl(25))),
    "hands_in_pockets_slouch": sym(dict(spine=(-4, 0, 0), chest=(8, 0, 0), neck=(10, 0, 0), head=(-6, 0, 0),
                                       upper_arm=(-12, 0, 8), forearm=(28, 0, -6), hand=(10, 0, 0), **curl(60, thumb=20),
                                       hips_loc=(0, -0.01, 0))),
    "seal_rat": sym(dict(chest=(4, 0, 0), upper_arm=(38, 0, 18), forearm=(95, 0, -8), hand=(0, 0, 0), **curl(70, 60, 30))),
    "stand_seal": sym(dict(chest=(2, 0, 0), upper_arm=(38, 0, 18), forearm=(95, 0, -8), **curl(70, 60, 30))),
    "stand_seal_mirror": sym(dict(chest=(2, 0, 0), upper_arm=(38, 0, 18), forearm=(95, 0, -8), **curl(70, 60, 30))),
    "thumb_twitch": {**sym(dict(upper_arm=(38, 0, 18), forearm=(95, 0, -8), **curl(70, 60, 30))), "thumb1.R": (55, 0, 0)},
    "lie_clouds": {**LIE, **sym(dict(upper_arm=(-150, 0, 40), forearm=(120, 0, 0), **curl(30))),
                   "thigh.L": (35, 0, 4), "shin.L": (-70, 0, 0), "thigh.R": (0, 0, -3)},
    "lie_catch_paper": {**LIE, **sym(dict(upper_arm=(-150, 0, 40), forearm=(120, 0, 0))), "upper_arm.R": (-110, 0, 10),
                        "forearm.R": (10, 0, 0), **{k + ".R": v for k, v in curl(55).items()},
                        "thigh.L": (35, 0, 4), "shin.L": (-70, 0, 0)},
    "lie_yawn_stretch": {**LIE, **sym(dict(upper_arm=(-170, 0, 12), forearm=(15, 0, 0), **curl(10))), "head": (-10, 0, 0),
                         "thigh.L": (20, 0, 4), "shin.L": (-40, 0, 0)},
    "sit_bed_edge": {**SIT, **sym(dict(spine=(18, 0, 0), chest=(14, 0, 0), head=(-18, 0, 0), upper_arm=(30, 0, 6),
                                       forearm=(70, 0, 0), **curl(35))), "thigh.L": (80, 0, 10), "thigh.R": (80, 0, -10)},
    "sit_bed_edge_footslide": {**SIT, **sym(dict(spine=(18, 0, 0), chest=(14, 0, 0), head=(-18, 0, 0), upper_arm=(30, 0, 6),
                                                 forearm=(70, 0, 0), **curl(35))), "thigh.L": (78, 0, 10), "shin.L": (-80, 0, 0)},
    "reach_lamp": {**SIT, **sym(dict(spine=(10, 0, 0))), "chest": (0, -20, 0), "upper_arm.R": (60, 0, -30), "forearm.R": (15, 0, 0)},
    "sit_wall_lean": {"hips_loc": (0, -0.42, 0.02), "spine": (-14, 0, 0), "head": (14, 0, 0),
                      **sym(dict(thigh=(70, 0, 12), shin=(-110, 0, 0), upper_arm=(18, 0, 10), forearm=(50, 0, 0), **curl(30)))},
    "sit_wall_seal": {"hips_loc": (0, -0.42, 0.02), "spine": (-8, 0, 0),
                      **sym(dict(thigh=(70, 0, 12), shin=(-110, 0, 0), upper_arm=(40, 0, 18), forearm=(95, 0, -8), **curl(70, 60, 30)))},
    "guest_chair_slouch": {**SIT, "hips_loc": (0, -0.24, 0.05), "spine": (-14, 0, 0), "chest": (6, 0, 0), "head": (6, 8, 0),
                           "thigh.L": (75, 0, -18), "shin.L": (-60, 0, 0), "thigh.R": (88, 0, -2), "shin.R": (-88, 0, 0),
                           **sym(dict(upper_arm=(10, 0, 22), forearm=(30, 0, 0), **curl(20)))},
    "anchor_sit": {**SIT, "spine": (10, 0, 0), **sym(dict(upper_arm=(28, 0, 8), forearm=(65, 0, 0), **curl(20)))},
    "sit_desk_type": {**SIT, "spine": (8, 0, 0), "head": (6, 0, 0), **sym(dict(upper_arm=(35, 0, 10), forearm=(70, 0, -10), hand=(-15, 0, 0), **curl(25)))},
    "sit_desk_phone": {**SIT, "spine": (10, 0, 0), "head": (16, 0, 0), **sym(dict(upper_arm=(30, 0, 8), forearm=(95, 0, -12), hand=(10, 0, 0), **curl(40)))},
    "sit_desk_slip_file": {**SIT, "spine": (14, 0, 0), "chest": (0, 0, -10), "upper_arm.R": (20, 0, -16), "forearm.R": (50, 0, 0),
                           **{k + ".R": v for k, v in curl(30).items()}},
    "sit_armchair_grip": {**SIT, "spine": (-6, 0, 0), "head": (8, 0, 0), **sym(dict(upper_arm=(10, 0, 14), forearm=(55, 0, 0), **curl(75, 80, 30)))},
    "sit_phone_look": {**SIT, "spine": (2, 0, 0), "head": (14, 0, 8), "upper_arm.R": (30, 0, -8), "forearm.R": (105, 0, 0),
                       **{k + ".R": v for k, v in curl(45).items()}, "upper_arm.L": (10, 0, 14), "forearm.L": (55, 0, 0)},
    "student_desk": {**SIT, "spine": (14, 0, 0), "head": (20, 0, 0), **sym(dict(upper_arm=(36, 0, 12), forearm=(100, 0, -14), hand=(-10, 0, 0), **curl(35)))},
    "admire_tilt": {"head": (4, 0, 12), "spine": (-3, 0, 0), **sym(dict(upper_arm=(-18, 0, 6), forearm=(40, 0, 0), **curl(40)))},
    "walk_a": sym(dict(spine=(4, 0, 0))) | {"thigh.L": (24, 0, 0), "shin.L": (-8, 0, 0), "foot.L": (-10, 0, 0),
                                            "thigh.R": (-18, 0, 0), "shin.R": (-20, 0, 0), "foot.R": (12, 0, 0),
                                            "upper_arm.L": (-16, 0, 5), "upper_arm.R": (16, 0, -5), "forearm.L": (12, 0, 0), "forearm.R": (22, 0, 0),
                                            "hips_loc": (0, -0.012, 0)},
    "walk_b": sym(dict(spine=(4, 0, 0))) | {"thigh.R": (24, 0, 0), "shin.R": (-8, 0, 0), "foot.R": (-10, 0, 0),
                                            "thigh.L": (-18, 0, 0), "shin.L": (-20, 0, 0), "foot.L": (12, 0, 0),
                                            "upper_arm.R": (-16, 0, -5), "upper_arm.L": (16, 0, 5), "forearm.R": (12, 0, 0), "forearm.L": (22, 0, 0),
                                            "hips_loc": (0, -0.012, 0)},
    "cuffed_walk_a": sym(dict(chest=(10, 0, 0), head=(12, 0, 0), upper_arm=(-35, 0, 8), forearm=(40, 0, 25))) | {"thigh.L": (18, 0, 0), "shin.L": (-8, 0, 0), "thigh.R": (-12, 0, 0), "shin.R": (-16, 0, 0)},
    "cuffed_walk_b": sym(dict(chest=(10, 0, 0), head=(12, 0, 0), upper_arm=(-35, 0, 8), forearm=(40, 0, 25))) | {"thigh.R": (18, 0, 0), "shin.R": (-8, 0, 0), "thigh.L": (-12, 0, 0), "shin.L": (-16, 0, 0)},
    "sneak_a": sym(dict(spine=(22, 0, 0), head=(-14, 0, 0), upper_arm=(20, 0, 14), forearm=(50, 0, 0), **curl(60))) | {"hips_loc": (0, -0.08, 0), "thigh.L": (55, 0, 4), "shin.L": (-60, 0, 0), "thigh.R": (10, 0, -4), "shin.R": (-50, 0, 0)},
    "sneak_b": sym(dict(spine=(22, 0, 0), head=(-14, 0, 0), upper_arm=(20, 0, 14), forearm=(50, 0, 0), **curl(60))) | {"hips_loc": (0, -0.08, 0), "thigh.R": (55, 0, -4), "shin.R": (-60, 0, 0), "thigh.L": (10, 0, 4), "shin.L": (-50, 0, 0)},
    "frozen_step": sym(dict(spine=(18, 0, 0), head=(-10, 0, 0))) | {"hips_loc": (0, -0.06, 0), "thigh.L": (60, 0, 4), "shin.L": (-75, 0, 0),
                                                                     "thigh.R": (-6, 0, -4), "shin.R": (-20, 0, 0), "upper_arm.R": (150, 0, -12), "forearm.R": (40, 0, 0),
                                                                     "upper_arm.L": (30, 0, 25), "forearm.L": (30, 0, 0)},
    "frozen_coat": sym(dict(spine=(6, 0, 0))) | {"thigh.L": (22, 0, 0), "shin.L": (-10, 0, 0), "thigh.R": (-14, 0, 0), "shin.R": (-18, 0, 0),
                                                  "upper_arm.L": (-10, 0, 8), "upper_arm.R": (14, 0, -8)},
    "door_open_step": sym(dict(spine=(4, 0, 0))) | {"thigh.L": (20, 0, 0), "shin.L": (-10, 0, 0), "upper_arm.R": (40, 0, -20), "forearm.R": (30, 0, 0)},
    "unmask_reach": sym(dict(upper_arm=(38, 0, 18), forearm=(95, 0, -8))) | {"upper_arm.R": (95, 0, -18), "forearm.R": (120, 0, 0)},
    "unmask_pull": sym(dict(upper_arm=(10, 0, 10), forearm=(20, 0, 0))) | {"upper_arm.R": (70, 0, -40), "forearm.R": (60, 0, 0), "head": (-6, 0, 0)},
    "paint_brush_a": {"upper_arm.R": (95, 0, -25), "forearm.R": (35, 0, 0), "hand.R": (10, 0, 0), "spine": (4, -6, 0), **{k + ".R": v for k, v in curl(65, 70, 40).items()}},
    "paint_brush_b": {"upper_arm.R": (75, 0, -45), "forearm.R": (55, 0, 0), "hand.R": (-12, 0, 0), "spine": (4, 6, 0), **{k + ".R": v for k, v in curl(65, 70, 40).items()}},
    "phone_type": sym(dict(upper_arm=(28, 0, 8), forearm=(105, 0, -18), hand=(12, 0, 0), **curl(40))) | {"head": (22, 0, 0)},
    "car_seat": {**SIT, "head": (10, 0, 0), **sym(dict(upper_arm=(-20, 0, 6), forearm=(40, 0, 20)))},
    # EP02: L's crouch, feet on the seat (seat top 0.5 m); hips drop so the feet land on it
    "crouch_chair": {"hips_loc": (0, -0.21, 0), "spine": (24, 0, 0), "head": (-18, 0, 0),
                     **sym(dict(thigh=(132, 0, 9), shin=(-146, 0, 0), foot=(14, 0, 0), upper_arm=(54, 0, 3), forearm=(43, 0, 0), **curl(30)))},
    "crouch_type": {"hips_loc": (0, -0.21, 0), "spine": (28, 0, 0), "head": (-16, 0, 0),
                    **sym(dict(thigh=(132, 0, 9), shin=(-146, 0, 0), foot=(14, 0, 0), upper_arm=(69, 0, 0), forearm=(32, 0, 0), **curl(15)))},
    "crouch_eat": {"hips_loc": (0, -0.21, 0), "spine": (23, 0, 0), "head": (-17, 0, 0),
                   **sym(dict(thigh=(132, 0, 9), shin=(-146, 0, 0), foot=(14, 0, 0), upper_arm=(54, 0, 3), forearm=(43, 0, 0), **curl(35))),
                   "upper_arm.R": (72, 0, 6), "forearm.R": (117, 0, 0)},
    "crouch_think": {"hips_loc": (0, -0.21, 0), "spine": (23, 0, 0), "head": (-14, 0, 5),
                     **sym(dict(thigh=(132, 0, 9), shin=(-146, 0, 0), foot=(14, 0, 0), upper_arm=(54, 0, 3), forearm=(43, 0, 0), **curl(30))),
                     "upper_arm.R": (60, 0, 7), "forearm.R": (135, 0, 0), "thumb1.R": (-10, 0, 0)},
    "pigeon_hop": {}, "pigeon_frozen": {},
}

ALL_BONES_CACHE = {}


def set_pose(arm, pose_name, frame, H=None):
    """Key a full pose (every bone reset first) at a frame."""
    pose = POSES.get(pose_name, {})
    H = H or SPECS.get(arm.get("lps_id", ""), {}).get("height", 1.8)
    for pb in arm.pose.bones:
        pb.rotation_mode = "XYZ"
        rot = pose.get(pb.name, (0, 0, 0))
        pb.rotation_euler = (R(rot[0]), R(rot[1]), R(rot[2]))
        if pb.name == "root":
            pb.location = Vector(pose.get("root_loc", (0, 0, 0))) * (H / 1.8)
            pb.keyframe_insert("location", frame=frame)
        if pb.name == "hips":
            pb.location = Vector(pose.get("hips_loc", (0, 0, 0))) * (H / 1.8)
            pb.keyframe_insert("location", frame=frame)
        pb.keyframe_insert("rotation_euler", frame=frame)


# ---------------------------------------------------------------- expressions
# lid L/R (0 open .. 1 shut; None = character default), mouth shape keys, pupil scale, brow raise (m)
EXPRESSIONS = {
    "neutral": dict(lid=(None, None), mouth={}, pupil=1.0, brow=0.0),
    "default_bored": dict(lid=(0.55, 0.55), mouth={}, pupil=1.0, brow=-0.004),
    "eyes_closed": dict(lid=(1.0, 1.0), mouth={}, pupil=1.0, brow=-0.004),
    "eyes_open_rare": dict(lid=(0.0, 0.0), mouth={}, pupil=0.8, brow=0.002),
    "tch": dict(lid=(0.6, 0.45), mouth={"tch": 1.0}, pupil=1.0, brow=-0.005),
    "smirk": dict(lid=(0.45, 0.45), mouth={"smirk": 0.8}, pupil=1.0, brow=-0.002),
    "yawn": dict(lid=(0.9, 0.9), mouth={"yawn": 1.0}, pupil=1.0, brow=0.004),
    "sleepy_one_eye": dict(lid=(1.0, 0.4), mouth={}, pupil=1.0, brow=-0.003),
    "frozen_shock": dict(lid=(0.0, 0.0), mouth={"open": 0.4}, pupil=0.55, brow=0.006),
    "calm_smile": dict(lid=(0.35, 0.35), mouth={"smile": 0.3}, pupil=1.0, brow=0.0),
    "admiring": dict(lid=(0.5, 0.5), mouth={"smile": 0.5}, pupil=1.0, brow=0.002),
    "seat_stare": dict(lid=(0.3, 0.3), mouth={}, pupil=0.9, brow=0.0),
    "nervous": dict(lid=(0.1, 0.1), mouth={"frown": 0.7}, pupil=0.6, brow=0.005),
    "masked": dict(lid=(0.1, 0.1), mouth={}, pupil=0.7, brow=0.0, mask=True),
    "l_stare": dict(lid=(0.06, 0.06), mouth={}, pupil=0.62, brow=0.0),
    "l_think": dict(lid=(0.12, 0.12), mouth={}, pupil=0.62, brow=0.004),
    "l_eat": dict(lid=(0.06, 0.06), mouth={"o": 1.0}, pupil=0.62, brow=0.0),
    "l_smile": dict(lid=(0.2, 0.2), mouth={"smirk": 0.6}, pupil=0.62, brow=0.002),
    "l_alert": dict(lid=(0.0, 0.0), mouth={}, pupil=0.45, brow=0.008),
    "phone_smile": dict(lid=(0.4, 0.4), mouth={"smile": 0.8}, pupil=1.0, brow=0.0),
    "hidden_face": dict(lid=(0.35, 0.35), mouth={"smile": 0.2}, pupil=1.0, brow=0.0, no_face=True),
}


def _objs(arm):
    return {o.name.split("_", 1)[1]: o for o in arm.children}


def set_expression(arm, name, frame):
    e = EXPRESSIONS.get(name) or EXPRESSIONS["neutral"]
    O = _objs(arm)
    dflt = arm.get("lid_default", 0.3)
    for s, v in zip(("L", "R"), e["lid"]):
        lid = O.get(f"lid.{s}")
        if lid and lid.data.shape_keys:
            kb = lid.data.shape_keys.key_blocks["close"]
            kb.value = dflt if v is None else v
            if frame is not None:
                kb.keyframe_insert("value", frame=frame)
    mo = O.get("mouth")
    if mo and mo.data.shape_keys:
        for k in MOUTH_KEYS:
            kb = mo.data.shape_keys.key_blocks.get(k)
            if kb:
                kb.value = e["mouth"].get(k, 0.0)
                if frame is not None:
                    kb.keyframe_insert("value", frame=frame)
    for s in ("L", "R"):
        p = O.get(f"pupil.{s}")
        if p:
            p.scale = (e["pupil"],) * 3
            if frame is not None:
                p.keyframe_insert("scale", frame=frame)
        b = O.get(f"brow.{s}")
        if b:
            b.delta_location = (0, 0, e["brow"])
            if frame is not None:
                b.keyframe_insert("delta_location", frame=frame)
    # faceless silhouette: hide every face piece (Red John until his reveal)
    for k in ("sclera.L", "sclera.R", "ring.L", "ring.R", "pupil.L", "pupil.R", "glint.L", "glint.R",
              "lid.L", "lid.R", "brow.L", "brow.R", "mouth"):
        m = O.get(k)
        if m and arm.get("lps_id") in ("redjohn", "sheriff"):
            hide = e.get("no_face", False)
            m.hide_render = m.hide_viewport = hide
            if frame is not None:
                m.keyframe_insert("hide_render", frame=frame)
                m.keyframe_insert("hide_viewport", frame=frame)
    for k in ("mask", "mask_eye.L", "mask_eye.R", "mask_smile"):
        m = O.get(k)
        if m:
            hide = not e.get("mask", False)
            m.hide_render = m.hide_viewport = hide
            if frame is not None:
                m.keyframe_insert("hide_render", frame=frame)
                m.keyframe_insert("hide_viewport", frame=frame)


def blink(arm, frame):
    """2-frame shut blink, eased 2 in / 3 out, returning to the current lid values."""
    O = _objs(arm)
    for s in ("L", "R"):
        lid = O.get(f"lid.{s}")
        if not (lid and lid.data.shape_keys):
            continue
        kb = lid.data.shape_keys.key_blocks["close"]
        base = kb.value
        for df, v in ((-2, base), (0, 1.0), (2, 1.0), (5, base)):
            kb.value = v
            kb.keyframe_insert("value", frame=frame + df)


def pupil_look(arm, frame, x=0.0, z=0.0):
    """Shift both pupils (metres) to steer the gaze; ~0.006 is a full side look."""
    O = _objs(arm)
    for s in ("L", "R"):
        for nm in (f"pupil.{s}", f"glint.{s}"):
            p = O.get(nm)
            if p:
                p.delta_location = (x, 0, z)
                p.keyframe_insert("delta_location", frame=frame)


def build_pigeon(coll_name="LPS_cast"):
    coll = collection("pigeon", collection(coll_name))
    grey, dark = mat("#8C8F99", 0.7), mat("#4A4D57", 0.7)
    body = mesh_obj("pigeon_body", bm_sphere(Vector((0, 0, 0.09)), (0.06, 0.1, 0.06), 10, 6), grey, coll, True)
    for nm, bm, m in (("head", bm_sphere(Vector((0, -0.09, 0.15)), (0.032,) * 3, 8, 6), dark),
                      ("beak", bm_cone(Vector((0, -0.115, 0.15)), Vector((0, -0.14, 0.145)), 0.008, 5), mat("#E0B050", 0.5)),
                      ("tail", bm_box(Vector((0, 0.11, 0.08)), (0.05, 0.06, 0.01)), dark)):
        o = mesh_obj(f"pigeon_{nm}", bm, m, coll, nm == "head")
        o.parent = body
    return body
