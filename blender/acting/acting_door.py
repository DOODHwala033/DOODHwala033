"""Blender acting test: "pulls a door marked PUSH" (the Polystick DIO / Fort Knox comedy beat), 5 s @ 30 fps.

What it tests against the reference: one smooth SKINNED body (skin modifier + subdivision, distance-weighted
to a rig) instead of rigid parts; IK arms and legs so hands stay on the handle and feet stay planted while the
body leans; Bezier-eased keys with overlap (head/hands lag the body); face swaps + red skin + anger vein.

    ~/.venvs/bpy/bin/python blender/acting/acting_door.py -- --out out/acting_door --res 540 960 [--frames 1 150] [--engine EEVEE|CYCLES|WORKBENCH]
"""
import math, os, sys
import bpy  # noqa: E402  (bpy first: it makes bmesh/mathutils importable)
import bmesh
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ARGV = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []


def arg(name, n=1, default=None):
    if name in ARGV:
        i = ARGV.index(name)
        return ARGV[i + 1:i + 1 + n] if n > 1 else ARGV[i + 1]
    return default


OUT = os.path.abspath(arg("--out", default="out/acting_door"))
RES = [int(x) for x in arg("--res", 2, ["540", "960"])]
FR = [int(x) for x in arg("--frames", 2, ["1", "150"])]
ENGINE = arg("--engine", default="EEVEE")
STILLS = arg("--stills", default="")  # comma list of frames -> PNG stills only

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = 30
sc.frame_start, sc.frame_end = 1, 150


# ---------------------------------------------------------------- materials
def lin(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


def mat(name, hexc, rough=0.55, metal=0.0, emit=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*lin(hexc), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*lin(hexc), 1)
        b.inputs["Emission Strength"].default_value = emit
    return m


def img_mat(name, path, emit=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(path)
    t.extension = "CLIP"
    nt.links.new(t.outputs["Color"], b.inputs["Base Color"])
    nt.links.new(t.outputs["Alpha"], b.inputs["Alpha"])
    b.inputs["Roughness"].default_value = 0.6
    if emit:
        nt.links.new(t.outputs["Color"], b.inputs["Emission Color"])
        b.inputs["Emission Strength"].default_value = emit
    m.surface_render_method = "DITHERED"
    return m


M = {
    "skin": mat("skin", "#E8C19E", 0.5), "head": mat("head_skin", "#E8C19E", 0.5), "jacket": mat("jacket", "#1C1E26", 0.6),
    "pants": mat("pants", "#24242A", 0.7), "shoes": mat("shoes", "#2A1E18", 0.45), "gold": mat("gold", "#E8C24A", 0.3, 0.7),
    "wall": mat("wall", "#B9BEC6", 0.85), "floor": mat("floor", "#6A6E78", 0.6), "door": mat("door", "#8E96A2", 0.35, 0.55),
    "steel": mat("steel", "#C9CED6", 0.25, 0.9), "glow": mat("glow", "#FFF4DC", 0.5, 0, 6.0), "puff": mat("puff", "#FFFFFF", 0.9, 0, 0.6),
    "cap": mat("cap", "#141418", 0.55), "hair": mat("hair", "#141418", 0.6),
}


def link(ob):
    sc.collection.objects.link(ob)
    return ob


def bm_obj(name, bm, material):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new(name, me))
    me.materials.append(material)
    for p in me.polygons:
        p.use_smooth = True
    return ob


# ---------------------------------------------------------------- the body: one skinned mesh (skin modifier + subdiv)
S = (1, -1)  # .R is +X (character faces +Y, so its right is +X)
V = {}  # name -> (co, (rx, ry))


def v(name, co, r):
    V[name] = (Vector(co), r)


v("hips_c", (0, 0, 0.95), (0.15, 0.11)); v("spine_c", (0, 0, 1.12), (0.13, 0.1)); v("chest_c", (0, 0, 1.31), (0.17, 0.115))
v("chest_t", (0, 0, 1.44), (0.15, 0.095)); v("neck1", (0, 0, 1.52), (0.05, 0.05)); v("neck2", (0, 0, 1.64), (0.046, 0.046))
E = [("hips_c", "spine_c"), ("spine_c", "chest_c"), ("chest_c", "chest_t"), ("chest_t", "neck1"), ("neck1", "neck2")]
for s, sd in zip(S, ("R", "L")):
    v(f"sh.{sd}", (s * 0.2, 0, 1.42), (0.062, 0.062)); v(f"el.{sd}", (s * 0.25, -0.03, 1.15), (0.048, 0.048))
    v(f"wr.{sd}", (s * 0.28, 0.02, 0.9), (0.037, 0.034)); v(f"palm.{sd}", (s * 0.285, 0.03, 0.835), (0.045, 0.026))
    v(f"f1.{sd}", (s * 0.29, 0.038, 0.772), (0.032, 0.021)); v(f"f2.{sd}", (s * 0.29, 0.042, 0.73), (0.024, 0.017))
    v(f"t1.{sd}", (s * 0.272, 0.068, 0.84), (0.017, 0.017)); v(f"t2.{sd}", (s * 0.268, 0.092, 0.81), (0.014, 0.014))
    v(f"hp.{sd}", (s * 0.095, 0, 0.93), (0.088, 0.088)); v(f"kn.{sd}", (s * 0.1, 0.03, 0.52), (0.062, 0.062))
    v(f"an.{sd}", (s * 0.1, 0, 0.09), (0.047, 0.047)); v(f"toe.{sd}", (s * 0.1, 0.15, 0.035), (0.05, 0.034))
    E += [("chest_t", f"sh.{sd}"), (f"sh.{sd}", f"el.{sd}"), (f"el.{sd}", f"wr.{sd}"), (f"wr.{sd}", f"palm.{sd}"),
          (f"palm.{sd}", f"f1.{sd}"), (f"f1.{sd}", f"f2.{sd}"), (f"palm.{sd}", f"t1.{sd}"), (f"t1.{sd}", f"t2.{sd}"),
          ("hips_c", f"hp.{sd}"), (f"hp.{sd}", f"kn.{sd}"), (f"kn.{sd}", f"an.{sd}"), (f"an.{sd}", f"toe.{sd}")]
names = list(V)
sk_me = bpy.data.meshes.new("skel")
sk_me.from_pydata([V[n][0] for n in names], [(names.index(a), names.index(b)) for a, b in E], [])
skel = link(bpy.data.objects.new("skel", sk_me))
mod = skel.modifiers.new("skin", "SKIN")
mod.use_smooth_shade = True
for i, n in enumerate(names):
    skel.data.skin_vertices[0].data[i].radius = V[n][1]
skel.data.skin_vertices[0].data[names.index("hips_c")].use_root = True
sub = skel.modifiers.new("sub", "SUBSURF")
sub.levels = sub.render_levels = 2
dg = bpy.context.evaluated_depsgraph_get()
body_me = bpy.data.meshes.new_from_object(skel.evaluated_get(dg))
bpy.data.objects.remove(skel)
body = link(bpy.data.objects.new("body", body_me))
for p in body_me.polygons:
    p.use_smooth = True

# ---------------------------------------------------------------- the rig (character faces +Y)
BONES = [("hips", (0, 0, 0.95), (0, 0, 1.08), None), ("spine", (0, 0, 1.08), (0, 0, 1.25), "hips"),
         ("chest", (0, 0, 1.25), (0, 0, 1.45), "spine"), ("neck", (0, 0, 1.45), (0, 0, 1.6), "chest"),
         ("head", (0, 0, 1.6), (0, 0, 1.86), "neck")]
for s, sd in zip(S, ("R", "L")):
    BONES += [(f"upper_arm.{sd}", (s * 0.2, 0, 1.42), (s * 0.25, -0.03, 1.15), "chest"),
              (f"forearm.{sd}", (s * 0.25, -0.03, 1.15), (s * 0.28, 0.02, 0.9), f"upper_arm.{sd}"),
              (f"hand.{sd}", (s * 0.28, 0.02, 0.9), (s * 0.285, 0.03, 0.82), f"forearm.{sd}"),
              (f"fing1.{sd}", (s * 0.285, 0.03, 0.82), (s * 0.29, 0.038, 0.772), f"hand.{sd}"),
              (f"fing2.{sd}", (s * 0.29, 0.038, 0.772), (s * 0.29, 0.042, 0.73), f"fing1.{sd}"),
              (f"thumb.{sd}", (s * 0.272, 0.068, 0.84), (s * 0.268, 0.092, 0.81), f"hand.{sd}"),
              (f"thigh.{sd}", (s * 0.095, 0, 0.95), (s * 0.1, 0.03, 0.52), "hips"),
              (f"shin.{sd}", (s * 0.1, 0.03, 0.52), (s * 0.1, 0, 0.09), f"thigh.{sd}"),
              (f"foot.{sd}", (s * 0.1, 0, 0.09), (s * 0.1, 0.15, 0.035), f"shin.{sd}")]
arm_data = bpy.data.armatures.new("rig")
arm = link(bpy.data.objects.new("rig", arm_data))
bpy.context.view_layer.objects.active = arm
arm.select_set(True)
bpy.ops.object.mode_set(mode="EDIT")
for n, h, t, p in BONES:
    eb = arm_data.edit_bones.new(n)
    eb.head, eb.tail = Vector(h), Vector(t)
    eb.roll = 0
    if p:
        eb.parent = arm_data.edit_bones[p]
        eb.use_connect = (Vector(h) - arm_data.edit_bones[p].tail).length < 1e-4
bpy.ops.object.mode_set(mode="OBJECT")

# distance weights: each vertex to its two nearest bone segments, w ~ 1/d^8 (smooth bends, firm limbs)
SEG = {n: (Vector(h), Vector(t)) for n, h, t, _ in BONES}


def seg_d(p, a, b):
    ab = b - a
    k = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared))
    return (p - (a + ab * k)).length


groups = {n: body.vertex_groups.new(name=n) for n in SEG}
ZONE = {"skin": ("hand", "fing", "thumb", "neck", "head"), "jacket": ("chest", "spine", "upper_arm", "forearm"),
        "pants": ("hips", "thigh", "shin"), "shoes": ("foot",)}
for zn in ("skin", "jacket", "pants", "shoes"):
    body_me.materials.append(M[zn])
zone_idx = {zn: i for i, zn in enumerate(("skin", "jacket", "pants", "shoes"))}


def zone_of(bone):
    for zn, pre in ZONE.items():
        if bone.startswith(pre):
            return zn
    return "jacket"


for vt in body_me.vertices:
    ds = sorted((seg_d(vt.co, a, b), n) for n, (a, b) in SEG.items())[:2]
    ws = [1 / (d + 1e-3) ** 8 for d, _ in ds]
    tot = sum(ws)
    for (d, n), w in zip(ds, ws):
        groups[n].add([vt.index], w / tot, "REPLACE")
for p in body_me.polygons:
    c = p.center
    n = min(SEG, key=lambda k: seg_d(c, *SEG[k]))
    zn = zone_of(n)
    if n == "neck" and c.z < 1.56:
        zn = "jacket"  # the collar line: chest top stays jacket
    p.material_index = zone_idx[zn]
body.parent = arm
am = body.modifiers.new("arm", "ARMATURE")
am.object = arm


# ---------------------------------------------------------------- head, face decals, cap, hair (parented to the head bone)
def parent_to_bone(ob, bone, world=None):
    ob.parent = arm
    ob.parent_type = "BONE"
    ob.parent_bone = bone
    bpy.context.view_layer.update()
    ob.matrix_world = world if world is not None else ob.matrix_world


HC = Vector((0, 0.005, 1.735))
R, EGG = 0.13, 1.14
bm = bmesh.new()
bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=28, radius=R)
bmesh.ops.scale(bm, vec=(1, 0.97, EGG), verts=bm.verts)
headob = bm_obj("head", bm, M["head"])
parent_to_bone(headob, "head", Matrix.Translation(HC))
# ears
for s in S:
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=0.032)
    bmesh.ops.scale(bm, vec=(0.45, 0.8, 1), verts=bm.verts)
    e = bm_obj("ear", bm, M["head"])
    parent_to_bone(e, "head", Matrix.Translation(HC + Vector((s * R * 0.98, -0.005, -0.01))))


def face_patch(name, path):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=1.0)
    bmesh.ops.delete(bm, geom=[x for x in bm.verts if x.co.y < 0.25], context="VERTS")
    uv = bm.loops.layers.uv.new()
    for f in bm.faces:
        for lp in f.loops:
            co = lp.vert.co
            lp[uv].uv = (0.5 + co.x * 0.5, 0.5 + co.z * 0.5)
    bmesh.ops.scale(bm, vec=(R * 1.006, R * 0.97 * 1.006, R * EGG * 1.006), verts=bm.verts)
    ob = bm_obj(name, bm, img_mat(name, path))
    parent_to_bone(ob, "head", Matrix.Translation(HC))
    return ob


FACES = {k: face_patch(f"face_{k}", os.path.join(HERE, "faces", f"{k}.png")) for k in ("stern", "blink", "strain", "rage", "deadpan", "smug")}
# anger vein (billboard on the temple) + steam puffs
bm = bmesh.new()
bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.05)
uv = bm.loops.layers.uv.new()
for f in bm.faces:
    for lp in f.loops:
        lp[uv].uv = (lp.vert.co.x / 0.1 + 0.5, lp.vert.co.y / 0.1 + 0.5)
bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(90), 3, "X"))
vein = bm_obj("vein", bm, img_mat("vein", os.path.join(HERE, "faces", "vein.png"), emit=0.4))
parent_to_bone(vein, "head", Matrix.Translation(HC + Vector((0.085, 0.12, 0.09))) @ Matrix.Rotation(math.radians(30), 4, "Z"))
PUFFS = []
for i in range(3):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=2, radius=0.035 + i * 0.01)
    pf = bm_obj(f"puff{i}", bm, M["puff"])
    parent_to_bone(pf, "head", Matrix.Translation(HC + Vector((0.06 - i * 0.05, -0.02, 0.2 + i * 0.04))))
    PUFFS.append(pf)
# Jotaro's cap (fused to hair at the back) + back spikes
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=32, radius1=R * 1.07, radius2=R * 1.05, depth=0.1)
cap = bm_obj("cap", bm, M["cap"])
parent_to_bone(cap, "head", Matrix.Translation(HC + Vector((0, -0.005, R * EGG * 0.7))) @ Matrix.Rotation(math.radians(-8), 4, "X"))
bm = bmesh.new()
bmesh.ops.create_cube(bm, size=1)
bmesh.ops.scale(bm, vec=(R * 1.5, R * 0.6, 0.014), verts=bm.verts)
brim = bm_obj("brim", bm, M["cap"])
parent_to_bone(brim, "head", Matrix.Translation(HC + Vector((0, R * 0.95, R * EGG * 0.5))) @ Matrix.Rotation(math.radians(12), 4, "X"))
bm = bmesh.new()
bmesh.ops.create_cube(bm, size=1)
bmesh.ops.scale(bm, vec=(0.05, 0.01, 0.028), verts=bm.verts)
badge = bm_obj("badge", bm, M["gold"])
parent_to_bone(badge, "head", Matrix.Translation(HC + Vector((0, R * 1.08, R * EGG * 0.68))))
for i in range(7):
    a = (i / 6 - 0.5) * 2.0
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=8, radius1=0.035, radius2=0.0, depth=0.15)
    sp = bm_obj(f"spike{i}", bm, M["hair"])
    d = Vector((math.sin(a) * 0.6, -1, -0.35)).normalized()
    rot = Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4()
    parent_to_bone(sp, "head", Matrix.Translation(HC + Vector((math.sin(a) * R * 0.9, -R * 0.75, R * EGG * 0.42))) @ rot @ Matrix.Translation((0, 0, 0.06)))
# collar ring on the neck
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=False, segments=28, radius1=0.07, radius2=0.064, depth=0.11)
collar = bm_obj("collar", bm, M["jacket"])
parent_to_bone(collar, "chest", Matrix.Translation((0, 0, 1.5)))

# ---------------------------------------------------------------- WARDROBE: clothes he WEARS, not paint on the skin
# Garments are their own meshes: cut from the body, pushed off it (air between cloth and skin, sleeves and
# trouser legs flaring toward the hem), given real thickness (solidify) and a fabric shader (sheen + weave +
# soft rumples). The long coat tails are cloth-simulated: pinned at the waist, colliding with the legs.


def fabric(name, hexc, rough=0.72, sheen=0.22, weave=0.012, rumple=0.035):
    m = mat(name, hexc, rough)
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Sheen Weight"].default_value = sheen
    b.inputs["Sheen Roughness"].default_value = 0.35
    b.inputs["Sheen Tint"].default_value = (*lin("#6A7488"), 1)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    fine = nt.nodes.new("ShaderNodeTexNoise")  # the weave
    fine.inputs["Scale"].default_value = 1400
    fine.inputs["Detail"].default_value = 1
    soft = nt.nodes.new("ShaderNodeTexNoise")  # broad rumples in the cloth
    soft.inputs["Scale"].default_value = 7
    soft.inputs["Detail"].default_value = 1.5
    for n in (fine, soft):
        nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
    b1 = nt.nodes.new("ShaderNodeBump")
    b1.inputs["Strength"].default_value = weave
    b2 = nt.nodes.new("ShaderNodeBump")
    b2.inputs["Strength"].default_value = rumple
    nt.links.new(fine.outputs["Fac"], b1.inputs["Height"])
    nt.links.new(soft.outputs["Fac"], b2.inputs["Height"])
    nt.links.new(b1.outputs["Normal"], b2.inputs["Normal"])
    nt.links.new(b2.outputs["Normal"], b.inputs["Normal"])
    return m


F = {"coat": fabric("coat_fabric", "#1C1E2C"), "pants": fabric("pants_fabric", "#23232A", sheen=0.18)}
collar.data.materials[0] = F["coat"]
csol = collar.modifiers.new("thick", "SOLIDIFY")
csol.thickness, csol.offset = 0.007, 1


def nearest_bone(co):
    return min(SEG, key=lambda k: seg_d(co, *SEG[k]))


def garment(name, keep, offset, material, thickness=0.007):
    bm = bmesh.new()
    bm.from_mesh(body_me)
    drop = [f for f in bm.faces if not keep(f.calc_center_median(), nearest_bone(f.calc_center_median()))]
    bmesh.ops.delete(bm, geom=drop, context="FACES")
    bm.normal_update()
    for vt in bm.verts:
        vt.co += vt.normal * offset(vt.co, nearest_bone(vt.co))
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = link(bpy.data.objects.new(name, me))
    for vg in body.vertex_groups:  # same group order -> the copied skin weights stay valid
        ob.vertex_groups.new(name=vg.name)
    me.materials.append(material)
    for p_ in me.polygons:
        p_.use_smooth = True
        p_.material_index = 0
    ob.parent = arm
    a_ = ob.modifiers.new("arm", "ARMATURE")
    a_.object = arm
    so = ob.modifiers.new("thick", "SOLIDIFY")
    so.thickness, so.offset, so.use_rim = thickness, -1, True
    return ob


def ramp(z, z0, z1):  # 0 at z0 -> 1 at z1
    return max(0.0, min(1.0, (z - z0) / (z1 - z0)))


ELB_Z, WR_Z, KN_Z, AN_Z = 1.15, 0.9, 0.52, 0.09
jacket = garment(
    "jacket",
    keep=lambda c, b: b.startswith(("chest", "spine", "upper_arm", "forearm")) or (b == "neck" and c.z < 1.56),
    offset=lambda co, b: (0.009 + 0.012 * ramp(co.z, ELB_Z, WR_Z)) if b.startswith(("forearm", "upper_arm")) else 0.016,
    material=F["coat"])
pants = garment(
    "pants",
    keep=lambda c, b: b.startswith(("hips", "thigh", "shin")),
    offset=lambda co, b: 0.012 + (0.012 * ramp(co.z, KN_Z, AN_Z) if b.startswith("shin") else 0.0),
    material=F["pants"])

# the coat tails: an open-fronted skirt from the waist to just above the knee, cloth-simulated
TAIL_U, TAIL_V, GAP = 44, 16, math.radians(26)
bm = bmesh.new()
grid = []
for j in range(TAIL_V + 1):
    t = j / TAIL_V
    z = 1.07 - t * 0.55
    rx, ry = 0.19 + t * 0.07, 0.145 + t * 0.06
    row = []
    for i in range(TAIL_U + 1):
        th = GAP + (2 * math.pi - 2 * GAP) * i / TAIL_U  # 0 = +Y (front); the front stays open
        row.append(bm.verts.new((rx * math.sin(th), ry * math.cos(th), z)))
    grid.append(row)
for j in range(TAIL_V):
    for i in range(TAIL_U):
        bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
tails_me = bpy.data.meshes.new("coat_tails")
bm.to_mesh(tails_me)
bm.free()
tails = link(bpy.data.objects.new("coat_tails", tails_me))
tails_me.materials.append(F["coat"])
for p_ in tails_me.polygons:
    p_.use_smooth = True
gh = tails.vertex_groups.new(name="hips")
gpin = tails.vertex_groups.new(name="pin")
for vt in tails_me.vertices:
    gh.add([vt.index], 1.0, "REPLACE")
    row_ = round((1.07 - vt.co.z) / 0.55 * TAIL_V)
    gpin.add([vt.index], 1.0 if row_ == 0 else (0.5 if row_ == 1 else 0.0), "REPLACE")
tails.parent = arm
ta = tails.modifiers.new("arm", "ARMATURE")
ta.object = arm
cl = tails.modifiers.new("cloth", "CLOTH")
cs = cl.settings
cs.quality, cs.mass, cs.air_damping = 14, 0.55, 2.0
cs.tension_stiffness = cs.compression_stiffness = 40
cs.shear_stiffness, cs.bending_stiffness = 20, 3.0  # stiff wool: hangs and swings, does not crumple
cs.vertex_group_mass, cs.pin_stiffness = "pin", 1.0
# no body collision: fast legs tunnel through the cloth and bunch it at the waist; an open-fronted, flared
# coat swings clear of the legs on its own (tested: with collision the tails crumple, without they hang and swing)
cl.collision_settings.use_collision = False
cl.point_cache.frame_start, cl.point_cache.frame_end = 1, 150
tso = tails.modifiers.new("thick", "SOLIDIFY")
tso.thickness, tso.offset = 0.007, -1

# buttons down the front + the gold chain (Jotaro's), riding the chest/spine bones
for k, z in enumerate((1.42, 1.34, 1.26, 1.18, 1.11)):
    ry = 0.095 + (0.115 - 0.095) * (1 - abs(z - 1.31) / 0.13) if z > 1.18 else 0.105
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=0.011, radius2=0.011, depth=0.006)
    bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(90), 3, "X"))
    bt = bm_obj(f"button{k}", bm, M["gold"])
    parent_to_bone(bt, "chest" if z > 1.25 else "spine", Matrix.Translation((0, ry + 0.026, z)))
for k in range(8):
    t = k / 7
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=False, segments=10, radius1=0.009, radius2=0.009, depth=0.004)
    ln = bm_obj(f"chain{k}", bm, M["gold"])
    x, z = -0.045 - 0.07 * t, 1.47 - 0.2 * t - 0.05 * math.sin(t * math.pi)
    parent_to_bone(ln, "chest", Matrix.Translation((x, 0.13 + 0.01 * math.sin(t * math.pi), z)) @ Matrix.Rotation(math.radians(90 if k % 2 else 0), 4, "Z") @ Matrix.Rotation(math.radians(90), 4, "X"))

# ---------------------------------------------------------------- IK: hands on the handle, feet planted
def empty(name, loc):
    e = link(bpy.data.objects.new(name, None))
    e.location = loc
    e.empty_display_size = 0.05
    return e


IK = {}
for s, sd in zip(S, ("R", "L")):
    IK[f"hand.{sd}"] = empty(f"hand_ik.{sd}", (s * 0.28, 0.02, 0.86))
    IK[f"elbow.{sd}"] = empty(f"elbow_pole.{sd}", (s * 0.55, -0.6, 1.0))
    IK[f"foot.{sd}"] = empty(f"foot_ik.{sd}", (s * 0.1, 0, 0.09))
    IK[f"knee.{sd}"] = empty(f"knee_pole.{sd}", (s * 0.12, 0.9, 0.55))
    pb = arm.pose.bones[f"forearm.{sd}"]
    c = pb.constraints.new("IK")
    c.target, c.pole_target, c.chain_count, c.pole_angle, c.use_stretch = IK[f"hand.{sd}"], IK[f"elbow.{sd}"], 2, math.radians(-90), True
    for b in (f"upper_arm.{sd}", f"forearm.{sd}"):
        arm.pose.bones[b].ik_stretch = 0.08
    pb = arm.pose.bones[f"shin.{sd}"]
    c = pb.constraints.new("IK")
    c.target, c.pole_target, c.chain_count, c.pole_angle = IK[f"foot.{sd}"], IK[f"knee.{sd}"], 2, math.radians(-90)
    c = arm.pose.bones[f"foot.{sd}"].constraints.new("COPY_ROTATION")
    c.target = IK[f"foot.{sd}"]
for pb in arm.pose.bones:
    pb.rotation_mode = "XYZ"


# ---------------------------------------------------------------- the set: wall, steel door (hinge on the far side), handle, PUSH sign
def box(name, center, size, material):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    ob = bm_obj(name, bm, material)
    ob.location = center
    for p in ob.data.polygons:
        p.use_smooth = False
    return ob


box("floor", (0, 0, -0.05), (12, 12, 0.1), M["floor"])
WY = 0.85  # wall centre; its front face is at y = 0.75
box("wall_l", (-1.9, WY, 1.5), (2.9, 0.2, 3.0), M["wall"])
box("wall_r", (1.9, WY, 1.5), (2.9, 0.2, 3.0), M["wall"])
box("wall_t", (0, WY, 2.6), (0.9, 0.2, 0.8), M["wall"])
box("frame", (0, 0.745, 2.17), (0.98, 0.02, 0.06), M["steel"])
hinge = empty("hinge", (-0.45, 0.78, 0))
door = box("door", (0.45, 0, 1.08), (0.9, 0.05, 2.14), M["door"])
door.parent = hinge
door.location = (0.45, 0, 1.08)
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=16, radius1=0.016, radius2=0.016, depth=0.34)
bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(90), 3, "Y"))
handle = bm_obj("handle", bm, M["steel"])
handle.parent = hinge
handle.location = (0.63, -0.075, 1.05)
for x in (0.48, 0.78):
    st = box("standoff", (x, -0.05, 1.05), (0.025, 0.05, 0.025), M["steel"])
    st.parent = hinge
    st.location = (x, -0.05, 1.05)
bm = bmesh.new()
bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
uv = bm.loops.layers.uv.new()
for f in bm.faces:
    for lp in f.loops:
        lp[uv].uv = (lp.vert.co.x + 0.5, lp.vert.co.y + 0.5)
bmesh.ops.scale(bm, vec=(0.34, 0.133, 1), verts=bm.verts)
bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.radians(90), 3, "X"))
sign = bm_obj("sign", bm, img_mat("push", os.path.join(HERE, "faces", "push_sign.png"), emit=0.15))
sign.parent = hinge
sign.location = (0.63, -0.028, 1.4)
# the bright room behind the door
box("beyond", (0, 2.5, 1.5), (3, 0.1, 3), M["glow"])

# ---------------------------------------------------------------- keyframing helpers (Bezier, auto-clamped = eased)
def key(target, path, frame, value):
    setattr(target, path, value)
    target.keyframe_insert(data_path=path, frame=frame)


def keys(target, path, seq):
    for f, val in seq:
        key(target, path, f, val)


def finish_curves(constant_paths=()):
    for ob in bpy.data.objects:
        for src in (ob, ob.data if ob.data else None):
            ad = getattr(src, "animation_data", None) if src is not None else None
            if not ad or not ad.action:
                continue
            for fc in ad.action.fcurves:
                for kp in fc.keyframe_points:
                    kp.interpolation = "CONSTANT" if any(fc.data_path.startswith(c) for c in constant_paths) else "BEZIER"
                    kp.handle_left_type = kp.handle_right_type = "AUTO_CLAMPED"


PB = arm.pose.bones
D = math.radians

# ---- body path: walk in (2.5 steps), plant, pull (lean back), spring forward, push, turn to camera
keys(arm, "location", [(1, (0.1, -0.78, 0)), (7, (0.1, -0.55, 0.02)), (13, (0.1, -0.3, 0)), (19, (0.1, -0.04, 0.02)),
                       (25, (0.1, 0.2, 0)), (29, (0.1, 0.25, -0.01)), (34, (0.1, 0.22, 0)),
                       (40, (0.1, 0.21, 0)), (52, (0.1, 0.1, -0.05)), (58, (0.1, 0.07, -0.06)), (80, (0.1, 0.07, -0.06)),
                       (85, (0.1, 0.27, 0.0)), (92, (0.1, 0.22, 0)), (104, (0.1, 0.24, 0)), (114, (0.1, 0.3, 0)), (124, (0.1, 0.3, 0)),
                       (150, (0.1, 0.3, 0))])
# feet: R steps first, then L lands forward, R behind (braced stance); arcs on the lift
FT = {"R": [(1, (0.2, -0.78, 0.09)), (3, (0.2, -0.78, 0.09)), (7, (0.2, -0.52, 0.2)), (11, (0.2, -0.3, 0.09)),
            (17, (0.2, -0.3, 0.09)), (21, (0.21, -0.1, 0.18)), (25, (0.22, 0.04, 0.09)), (150, (0.22, 0.04, 0.09))],
      "L": [(1, (0.0, -0.78, 0.09)), (9, (0.0, -0.78, 0.09)), (13, (0.0, -0.45, 0.2)), (17, (0.0, -0.1, 0.09)),
            (27, (0.0, -0.1, 0.09)), (31, (-0.01, 0.14, 0.17)), (35, (-0.01, 0.34, 0.09)), (150, (-0.01, 0.34, 0.09))]}
for sd, seq in FT.items():
    keys(IK[f"foot.{sd}"], "location", seq)
# hands: swing while walking (opposite to the feet), reach (anticipation), grip the handle, release, push, cap tip
H = (0.18, 0.705, 1.05)  # handle, world (door closed)
keys(IK["hand.R"], "location", [(1, (0.39, -0.78, 0.86)), (7, (0.4, -0.66, 0.9)), (13, (0.39, -0.24, 0.86)), (19, (0.4, -0.18, 0.9)),
                                (24, (0.39, 0.18, 0.88)), (27, (0.42, 0.12, 0.93)), (33, (0.3, H[1], H[2])), (35, (0.28, H[1], H[2])),
                                (82, (0.28, H[1], H[2])), (87, (0.42, 0.25, 0.97)), (93, (0.39, 0.22, 0.86)), (103, (0.38, 0.32, 1.05)),
                                (109, (0.28, 0.66, 1.3)), (112, (0.26, 0.72, 1.3)), (122, (0.2, 1.0, 1.28)), (128, (0.38, 0.4, 0.95)),
                                (136, (0.33, 0.3, 0.9)), (142, (0.27, 0.24, 0.95)), (150, (0.27, 0.24, 0.95))])
keys(IK["hand.L"], "location", [(1, (-0.19, -0.6, 0.9)), (7, (-0.18, -0.68, 0.86)), (13, (-0.19, -0.2, 0.9)), (19, (-0.18, -0.26, 0.86)),
                                (25, (-0.17, 0.2, 0.9)), (34, (-0.18, 0.2, 0.86)), (42, (-0.12, 0.38, 1.0)), (47, (0.08, H[1], H[2])),
                                (82, (0.08, H[1], H[2])), (88, (-0.18, 0.28, 0.96)), (94, (-0.18, 0.2, 0.86)), (130, (-0.18, 0.24, 0.86)), (138, (-0.21, 0.27, 0.92)), (144, (-0.17, 0.24, 0.95)), (150, (-0.17, 0.24, 0.95))])
# spine chain (FK, local X = pitch forward+, local Y = twist) — overlap: chest leads, neck/head trail by 2-3 frames
keys(PB["spine"], "rotation_euler", [(1, (D(4), 0, 0)), (25, (D(4), 0, 0)), (29, (D(8), 0, 0)), (34, (D(3), 0, 0)),
                                     (52, (D(-10), D(4), 0)), (80, (D(-12), D(4), 0)), (85, (D(10), 0, 0)), (92, (D(2), 0, 0)),
                                     (110, (D(8), D(-6), 0)), (122, (D(4), 0, 0)), (150, (D(0), D(-8), 0))])
keys(PB["chest"], "rotation_euler", [(1, (D(2), D(3), 0)), (7, (D(2), D(-3), 0)), (13, (D(2), D(3), 0)), (19, (D(2), D(-3), 0)),
                                     (25, (D(2), 0, 0)), (33, (D(8), D(-6), 0)), (54, (D(-14), D(-4), 0)), (80, (D(-16), D(-4), 0)),
                                     (87, (D(12), 0, 0)), (94, (D(0), 0, 0)), (112, (D(10), D(-10), 0)), (126, (D(0), D(-4), 0)),
                                     (150, (D(-2), D(-10), 0))])
keys(PB["neck"], "rotation_euler", [(1, (D(4), 0, 0)), (35, (D(4), 0, 0)), (56, (D(10), 0, 0)), (80, (D(12), 0, 0)),
                                    (89, (D(-4), 0, 0)), (96, (D(6), 0, 0)), (104, (D(4), 0, 0)), (126, (D(0), 0, 0)), (150, (D(-2), 0, 0))])
keys(PB["head"], "rotation_euler", [(1, (D(0), 0, 0)), (37, (D(0), 0, 0)), (58, (D(8), D(-6), D(4))), (66, (D(8), D(6), D(-4))),
                                    (74, (D(8), D(-6), D(4))), (82, (D(8), 0, 0)), (90, (D(-6), 0, 0)), (96, (D(12), D(10), 0)),
                                    (104, (D(10), D(12), 0)), (120, (D(2), 0, 0)), (128, (D(0), D(-38), D(-4))), (150, (D(-4), D(-42), D(-6)))])
# fingers: open on the reach, curl into a grip, open on release, flat palm for the push, curl to the brim
for sd, (g0, g1) in {"R": (33, 82), "L": (46, 82)}.items():
    for b, amt in ((f"fing1.{sd}", 85), (f"fing2.{sd}", 70), (f"thumb.{sd}", 40)):
        keys(PB[b], "rotation_euler", [(1, (D(amt * 0.25), 0, 0)), (g0 - 6, (D(-8), 0, 0)), (g0, (D(amt), 0, 0)), (g1, (D(amt), 0, 0)),
                                       (g1 + 5, (D(-6), 0, 0)), (g1 + 12, (D(amt * 0.25), 0, 0)), (150, (D(amt * 0.25), 0, 0))])
for b, amt in (("fing1.R", 85), ("fing2.R", 70)):
    keys(PB[b], "rotation_euler", [(104, (D(-12), 0, 0)), (124, (D(-12), 0, 0)), (136, (D(amt * 0.3), 0, 0)), (144, (D(amt * 1.0), 0, 0))])
# effort tremble on the pull: high-frequency noise on the hips, only while straining
for i in range(3):
    fc = arm.animation_data.action.fcurves.find("location", index=i)
    nm = fc.modifiers.new("NOISE")
    nm.scale, nm.strength = 1.6, 0.012 if i != 2 else 0.006
    nm.use_restricted_range, nm.frame_start, nm.frame_end, nm.blend_in, nm.blend_out = True, 54, 82, 3, 3
# door: closed until the push lands, then swings open (away from him)
keys(hinge, "rotation_euler", [(1, (0, 0, 0)), (112, (0, 0, 0)), (124, (0, 0, D(-100))), (128, (0, 0, D(-96))), (150, (0, 0, D(-98)))])

# ---- face swaps (constant), red skin, vein + steam on the rage
FACE_TL = [(1, "stern"), (14, "blink"), (16, "stern"), (38, "strain"), (56, "rage"), (83, "stern"), (90, "deadpan"),
           (124, "smug"), (138, "blink"), (140, "smug")]
for k, ob in FACES.items():
    for f, nm in FACE_TL:
        key(ob, "hide_render", f, nm != k)
        key(ob, "hide_viewport", f, nm != k)
hb = M["head"].node_tree.nodes["Principled BSDF"].inputs["Base Color"]
for f, c in ((1, "#E8C19E"), (54, "#E8C19E"), (60, "#E04A3A"), (80, "#E04A3A"), (90, "#E8C19E"), (150, "#E8C19E")):
    hb.default_value = (*lin(c), 1)
    hb.keyframe_insert("default_value", frame=f)
for f, sc_ in ((1, 0.0), (56, 0.0), (59, 1.3), (62, 1.0), (80, 1.0), (84, 0.0)):
    key(vein, "scale", f, (sc_, sc_, sc_))
for i, pf in enumerate(PUFFS):
    seq = [(1, 0.0)]
    for c0 in (58 + i * 3, 68 + i * 3):
        seq += [(c0, 0.0), (c0 + 3, 1.0), (c0 + 9, 0.0)]
    seq += [(150, 0.0)]
    for f, k in seq:
        key(pf, "scale", f, (k, k, k))

# ---------------------------------------------------------------- lights, world, camera (follows the walk, slow push)
def light(kind, loc, rot, energy, color=(1, 1, 1), size=1.0):
    ld = bpy.data.lights.new(kind, kind)
    ld.energy, ld.color = energy, color
    if kind == "AREA":
        ld.size = size
    ob = link(bpy.data.objects.new(kind, ld))
    ob.location, ob.rotation_euler = loc, [D(x) for x in rot]
    return ob


light("SUN", (3, -3, 6), (48, 12, 40), 3.0, (1, 0.97, 0.92))
light("AREA", (2.2, -1.2, 2.2), (65, 0, 60), 220, (1, 0.95, 0.9), 2.0)
light("AREA", (-2.4, -1.0, 2.0), (65, 0, -60), 120, (0.8, 0.88, 1.0), 2.5)
light("AREA", (-0.6, 2.0, 2.6), (-60, 0, 180), 260, (0.75, 0.85, 1.0), 1.5)
w = bpy.data.worlds.new("w")
sc.world = w
w.use_nodes = True
w.node_tree.nodes["Background"].inputs[0].default_value = (*lin("#9DB4CC"), 1)
w.node_tree.nodes["Background"].inputs[1].default_value = 0.7
camd = bpy.data.cameras.new("cam")
camd.lens = 40
cam = link(bpy.data.objects.new("cam", camd))
sc.camera = cam
tgt = empty("cam_target", (0.1, -0.55, 1.3))
tc = cam.constraints.new("TRACK_TO")
tc.target, tc.track_axis, tc.up_axis = tgt, "TRACK_NEGATIVE_Z", "UP_Y"
keys(cam, "location", [(1, (1.75, -0.35, 1.5)), (34, (1.6, 0.0, 1.48)), (80, (1.45, 0.05, 1.46)), (110, (1.5, -0.05, 1.5)), (150, (1.35, 0.05, 1.5))])
keys(tgt, "location", [(1, (0.12, -0.6, 1.25)), (25, (0.14, 0.25, 1.28)), (60, (0.14, 0.28, 1.3)), (112, (0.14, 0.42, 1.3)), (150, (0.12, 0.3, 1.45))])


def fixed_cam(name, loc, target, lens):
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    c = link(bpy.data.objects.new(name, cd))
    c.location = loc
    c.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return c


camB = fixed_cam("camB_strain", (0.55, 1.45, 1.62), (0.1, 0.16, 1.38), 36)     # front 3/4 on the pull + rage
camC = fixed_cam("camC_sign", (-0.72, -0.62, 2.0), (0.62, 0.72, 1.36), 36)        # over the shoulder onto PUSH
camD = fixed_cam("camD_push", (1.3, 1.3, 1.5), (0.12, 0.42, 1.3), 30)           # front 3/4 on the push
camE = fixed_cam("camE_smug", (1.3, 0.22, 1.66), (0.1, 0.3, 1.45), 38)          # he turns to us: the smirk
for f, c in ((1, cam), (35, camB), (90, camC), (101, camD), (125, camE)):
    m = sc.timeline_markers.new(f"cut{f}", frame=f)
    m.camera = c
# the near wall is still there for light and shadow, the cameras just see through it
for nm in ("wall_r",):
    bpy.data.objects[nm].visible_camera = False
# during the front close-up the door leaf is hidden from the camera too (the handle and his hands stay)
for ob in (door, sign):
    for f, vis in ((1, True), (35, False), (90, True)):
        ob.visible_camera = vis
        ob.keyframe_insert("visible_camera", frame=f)
finish_curves(constant_paths=("hide_render", "hide_viewport"))

# ---------------------------------------------------------------- render
if arg("--cam", default="") == "wide":  # debug: one full-body front-3/4 camera, no cuts
    dbg = fixed_cam("cam_debug", (1.6, 2.2, 1.3), (0.1, 0.1, 0.8), 28)
    for m in list(sc.timeline_markers):
        sc.timeline_markers.remove(m)
    sc.camera = dbg
    for ob in (door, sign):
        ob.animation_data_clear()
        ob.visible_camera = False
    bpy.data.objects["wall_l"].visible_camera = False
sc.render.resolution_x, sc.render.resolution_y = RES
sc.view_settings.view_transform = "Standard"
sc.view_settings.look = "None"
if ENGINE == "CYCLES":
    sc.render.engine = "CYCLES"
    sc.cycles.samples, sc.cycles.use_denoising = 32, True
elif ENGINE == "WORKBENCH":
    sc.render.engine = "BLENDER_WORKBENCH"
else:
    sc.render.engine = "BLENDER_EEVEE_NEXT"
    sc.eevee.taa_render_samples = 16
os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, "acting_door.blend"))
if STILLS:
    want = sorted(int(x) for x in STILLS.split(","))
    for f in range(1, want[-1] + 1):  # the coat's cloth sim needs every frame in order
        sc.frame_set(f)
        if f in want:
            sc.render.filepath = os.path.join(OUT, f"still_{f:04d}.png")
            bpy.ops.render.render(write_still=True)
else:
    sc.frame_start, sc.frame_end = FR
    sc.render.filepath = os.path.join(OUT, "f_")
    bpy.ops.render.render(animation=True)
print("DONE", OUT)
