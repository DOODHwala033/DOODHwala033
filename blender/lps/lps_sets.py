"""LPS-EP01 sets: blockouts + lights + named anchors (Blender 4.2+ / 5.x).

Every set lives in its own collection, 40 m apart along X, so one .blend holds
the whole episode; lps_shots.py keys each set's visibility per shot so only the
active set (and its lights) renders. These are BLOCKOUTS: dress them further
(see docs/lps/03-character-bible.md §5) — the anchors stay valid.
"""
import math
import bpy
from mathutils import Vector

from lps_kit import bm_box, bm_cyl, bm_disc, bm_sphere, collection, mat, mesh_obj

R = math.radians
OFFSET = {"rooftop": 0, "cbi": 40, "studio": 80, "darkroom": 120, "motel_ext": 160, "motel_room": 200, "student": 240,
          "l_room": 280, "lab": 320, "car": 360, "office": 400}

# anchor -> (set, local xyz, yaw deg). Yaw 0 = facing -Y.
ANCHORS = {
    "lie_spot": ("rooftop", (0, 0, 0), 0),
    "roof_stand": ("rooftop", (1.5, 1.0, 0), 0),
    "roof.pigeon": ("rooftop", (1.5, -2.6, 0), 90),
    "cbi.center": ("cbi", (0, 0, 0.8), 0),
    "cbi.desk2": ("cbi", (-2.2, -1.0, 0), 0),
    "cbi.desk5": ("cbi", (0.0, 1.2, 0), 180),
    "cbi.desk5_drawer": ("cbi", (0.35, 0.75, 0.55), 180),
    "cbi.doorway": ("cbi", (0, 4.6, 0), 180),
    "cbi.evidence_wall": ("cbi", (0, 4.8, 1.6), 180),
    "cbi.wall_front": ("cbi", (0.4, 3.6, 0), 180),
    "cbi.calendar": ("cbi", (-3.9, 2.5, 1.7), 90),
    "studio.guest": ("studio", (0.8, 0, 0), 200),
    "studio.host": ("studio", (-0.8, 0, 0), 160),
    "darkroom.chair": ("darkroom", (0, 0, 0), 180),
    "darkroom.table": ("darkroom", (-0.6, 0.1, 0.6), 180),
    "motel.door7": ("motel_ext", (0, 3.0, 1.1), 180),
    "motel.lot": ("motel_ext", (0.5, -4.0, 0), 0),
    "motel.lot_b": ("motel_ext", (1.3, -3.6, 0), 180),
    "motel.car_back": ("motel_ext", (-4.0, -6.0, 0.15), 90),
    "room.bed_edge": ("motel_room", (-1.4, -0.9, 0), 150),
    "room.bed_edge_stand": ("motel_room", (-1.25, -0.6, 0), 150),
    "room.wall_sit": ("motel_room", (-1.9, -1.9, 0), 200),
    "room.wall_paint": ("motel_room", (1.6, 0.2, 0), 90),
    "room.doorway": ("motel_room", (0.0, 2.35, 0), 0),
    "room.doorway_in": ("motel_room", (0.0, 1.8, 0), 0),
    "room.step_in": ("motel_room", (0.1, 1.2, 0), 0),
    "room.bulb": ("motel_room", (0.0, 2.0, 2.45), 0),
    "room.door_handle": ("motel_room", (0.38, 2.42, 1.0), 0),
    "room.floor_mid": ("motel_room", (-0.5, 0.3, 0), 0),
    "student.chair": ("student", (0, 0, 0), 0),
    # ---- EP02
    "lroom.chair": ("l_room", (0, 0, 0.5), 0),          # character origin ON the seat top (crouch poses)
    "lroom.laptop": ("l_room", (0, -0.55, 0.78), 0),
    "lroom.plate": ("l_room", (0.35, -0.5, 0.74), 0),
    "cbi.archive": ("cbi", (3.9, 2.0, 1.4), -90),
    "cbi.briefing": ("cbi", (2.4, -3.2, 0.9), 0),
    "cbi.briefing_screen": ("cbi", (2.4, -4.4, 1.6), 0),
    "cbi.brief1": ("cbi", (2.0, -2.6, 0), 180),
    "cbi.brief2": ("cbi", (2.8, -2.6, 0), 180),
    "cbi.clock": ("cbi", (-4.36, -1.5, 2.3), 90),
    "darkroom.wall": ("darkroom", (0, 2.6, 1.5), 180),
    "darkroom.wall_front": ("darkroom", (0, 1.8, 0), 180),
    "darkroom.table": ("darkroom", (-0.6, 0.1, 0.6), 180),
    "darkroom.pace": ("darkroom", (0.8, -0.6, 0), 90),
    "lab.bench": ("lab", (0, 0, 0), 0),
    "car.driver": ("car", (0, 0, 0.35), 0),
    "office.desk": ("office", (0, 0, 0), 0),
    "office.clock": ("office", (0.5, -0.5, 0.8), 0),
    "office.screen": ("office", (0, -0.6, 1.0), 0),
    "office.door": ("office", (0, 2.4, 1.0), 180),
    "office.door_in": ("office", (0, 1.8, 0), 180),
    "office.lot": ("office", (6.0, 0, 0), 180),
    "office.lot_b": ("office", (6.8, 0.4, 0), 180),
}


def anchor_world(name):
    st, p, yaw = ANCHORS[name]
    return Vector(p) + Vector((OFFSET[st], 0, 0)), yaw, st


def _sun(name, coll, energy, color, rot, angle=0.5):
    d = bpy.data.lights.new(name, "SUN")
    d.energy, d.color, d.angle = energy, color, math.radians(angle)
    o = bpy.data.objects.new(name, d)
    o.rotation_euler = tuple(R(a) for a in rot)
    coll.objects.link(o)
    return o


def _point(name, coll, loc, energy, color, radius=0.05):
    d = bpy.data.lights.new(name, "POINT")
    d.energy, d.color, d.shadow_soft_size = energy, color, radius
    o = bpy.data.objects.new(name, d)
    o.location = loc
    coll.objects.link(o)
    return o


def _area(name, coll, loc, rot, energy, color, size=2.0):
    d = bpy.data.lights.new(name, "AREA")
    d.energy, d.color, d.size = energy, color, size
    o = bpy.data.objects.new(name, d)
    o.location, o.rotation_euler = loc, tuple(R(a) for a in rot)
    coll.objects.link(o)
    return o


def _rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))


def build_sets():
    root = collection("LPS_sets")
    built = {}

    def S(name):
        c = collection(f"set_{name}", root)
        built[name] = c
        return c, Vector((OFFSET[name], 0, 0))

    def box(c, o, nm, center, size, col, rough=0.7, bevel=0.0):
        return mesh_obj(nm, bm_box(o + Vector(center), size, bevel), mat(col, rough), c)

    # ---------------- rooftop
    c, o = S("rooftop")
    box(c, o, "roof_floor", (0, 0, -0.1), (12, 12, 0.2), "#B9B4AA", 0.9)
    for i, (x, y, sx, sy) in enumerate(((0, 6, 12, 0.2), (0, -6, 12, 0.2), (6, 0, 0.2, 12), (-6, 0, 0.2, 12))):
        box(c, o, f"parapet{i}", (x, y, 0.5), (sx, sy, 1.0), "#A39E94", 0.9)
    mesh_obj("water_tank", bm_cyl(o + Vector((-4, 4, 0)), o + Vector((-4, 4, 2.2)), 1.0, 1.0, 12), mat("#7C8A96", 0.6), c)
    for i in range(3):
        box(c, o, f"ac{i}", (3.5 + i * 0.9, 4.5, 0.4), (0.8, 0.8, 0.8), "#D8D8D2", 0.5, 0.02)
    box(c, o, "laundry_line", (-2, -4, 1.7), (5, 0.01, 0.01), "#333333")
    for i in range(5):
        box(c, o, f"laundry{i}", (-4 + i, -4, 1.45), (0.5, 0.01, 0.5), ("#E86A5A", "#F4F1EA", "#7AA6D6", "#F2C14E", "#F4F1EA")[i])
    for i in range(8):
        a = i * 0.8
        box(c, o, f"casefile{i}", (math.cos(a) * 1.0 + 0.2, math.sin(a) * 1.0, 0.003), (0.22, 0.3, 0.005), "#F3EEDF", 0.8)
    for i in range(14):  # skyline beyond the parapet
        h = 6 + (i * 37 % 11) * 2.2
        box(c, o, f"city{i}", (-26 + i * 4, 18 + (i % 3) * 3, h / 2 - 8), (3.2, 3.2, h), ("#9DB4CC", "#B9C7D6", "#8EA3BA")[i % 3], 0.8)
    _sun("sun_roof", c, 4.0, _rgb("#FFE7C2"), (50, 0, 30), 0.5)
    _area("sky_rim", c, o + Vector((0, 8, 4)), (-60, 0, 180), 300, _rgb("#8EC5FF"), 8)

    # ---------------- CBI bullpen
    c, o = S("cbi")
    box(c, o, "cbi_floor", (0, 0, -0.05), (9, 10, 0.1), "#6B6F78", 0.8)
    box(c, o, "cbi_back_wall", (0, 5, 1.5), (9, 0.2, 3), "#D9D4C7")
    box(c, o, "cbi_left_wall", (-4.5, 0, 1.5), (0.2, 10, 3), "#CFC9BB")
    for i in range(3):
        for j in range(3):
            x, y = -2.2 + i * 2.2, -1.0 + j * 1.1
            box(c, o, f"desk{i}{j}", (x, y + 0.2, 0.72), (1.4, 0.7, 0.05), "#8A6A4A", 0.6)
            box(c, o, f"monitor{i}{j}", (x, y + 0.45, 1.0), (0.5, 0.04, 0.32), "#1B1E24", 0.3)
            box(c, o, f"chair{i}{j}", (x, y - 0.35, 0.45), (0.45, 0.45, 0.06), "#2B2F38")
    box(c, o, "corkboard", (-4.38, 1.0, 1.6), (0.04, 2.4, 1.2), "#B08A5A", 0.9)
    box(c, o, "calendar", (-4.36, 2.5, 1.7), (0.02, 0.4, 0.5), "#F4F1EA", 0.8)
    mesh_obj("smiley_wall", bm_disc(o + Vector((0, 4.88, 1.6)), 0.5, (0, -1, 0), 24), mat("#B3171F", 0.5), c)
    box(c, o, "doorway_frame", (0, 4.75, 1.1), (1.1, 0.3, 2.2), "#2A2A2A")
    _area("cbi_overhead", c, o + Vector((0, 0, 3.2)), (0, 0, 0), 900, _rgb("#DDE7F2"), 6)
    _area("cbi_window_rim", c, o + Vector((4, -3, 2)), (70, 0, 50), 400, _rgb("#FFC98A"), 3)
    _point("cbi_door_backlight", c, o + Vector((0, 5.6, 1.8)), 800, _rgb("#FFE2B0"), 0.3)

    # ---------------- TV studio
    c, o = S("studio")
    box(c, o, "studio_floor", (0, 0, -0.05), (8, 8, 0.1), "#1D1F26", 0.3)
    box(c, o, "led_wall", (0, 3, 1.8), (6, 0.1, 3.2), "#2B3A66", 0.3)
    mesh_obj("live_bug", bm_box(o + Vector((-2.4, 2.94, 3.0)), (0.6, 0.02, 0.22)), mat("#E0252B", 0.4, emit=3), c)
    for x in (-0.8, 0.8):
        box(c, o, f"guest_chair{x}", (x, 0.1, 0.45), (0.55, 0.55, 0.08), "#E8E6DF", 0.5)
        box(c, o, f"guest_back{x}", (x, 0.38, 0.8), (0.55, 0.08, 0.6), "#E8E6DF", 0.5)
    _area("studio_key", c, o + Vector((0, -3, 3)), (55, 0, 0), 800, _rgb("#FFF3E0"), 3)
    _area("studio_rim", c, o + Vector((2.5, 2, 2.5)), (-60, 0, 140), 500, _rgb("#FF4FA3"), 2)

    # ---------------- Red John's dark room
    c, o = S("darkroom")
    box(c, o, "dark_floor", (0, 0, -0.05), (6, 6, 0.1), "#1A1614", 0.9)
    box(c, o, "armchair_seat", (0, 0.05, 0.45), (0.7, 0.65, 0.12), "#4A1E1E", 0.8)
    box(c, o, "armchair_back", (0, 0.4, 0.85), (0.7, 0.15, 0.75), "#4A1E1E", 0.8)
    box(c, o, "side_table", (-0.6, 0.1, 0.55), (0.4, 0.4, 0.05), "#3A2A20", 0.6)
    mesh_obj("teacup", bm_cyl(o + Vector((-0.55, 0.05, 0.58)), o + Vector((-0.55, 0.05, 0.64)), 0.035, 0.045, 10), mat("#EDEAE2", 0.3), c)
    tv = box(c, o, "crt_tv", (0, -2.2, 0.7), (0.8, 0.6, 0.6), "#222222", 0.4)
    mesh_obj("tv_screen", bm_box(o + Vector((0, -1.89, 0.72)), (0.6, 0.01, 0.42)), mat("#9FC4FF", 0.2, emit=4), c)
    _area("tv_glow", c, o + Vector((0, -1.8, 0.75)), (90, 0, 0), 120, _rgb("#9FC4FF"), 0.6)
    _point("dark_red_rim", c, o + Vector((1.2, 1.2, 1.6)), 60, _rgb("#B3171F"), 0.1)

    # ---------------- motel exterior
    c, o = S("motel_ext")
    box(c, o, "lot", (0, -4, -0.05), (24, 16, 0.1), "#2E3138", 0.25)
    box(c, o, "motel_block", (0, 4.5, 2.6), (20, 3, 5.2), "#C9B79C", 0.8)
    for i in range(8):
        box(c, o, f"door{i}", (-8.4 + i * 2.4, 2.95, 1.05), (0.9, 0.06, 2.1), "#6E4A33", 0.6)
        box(c, o, f"window{i}", (-7.4 + i * 2.4, 2.95, 1.4), (0.9, 0.05, 0.8), "#FFE2A8" if i != 3 else "#1A1A22", 0.3)
    mesh_obj("neon_sign", bm_box(o + Vector((6, 2.8, 4.6)), (2.6, 0.1, 0.7)), mat("#FF3D7F", 0.3, emit=8), c)
    for i, x in enumerate((-4.0, 3.5)):
        box(c, o, f"car{i}", (x, -6.0, 0.6), (1.9, 4.2, 1.0), ("#3C5A7A", "#1E2A44")[i], 0.35, 0.05)
    _sun("moon", c, 0.6, _rgb("#7A8CC7"), (60, 0, -30), 1.0)
    _point("neon_glow", c, o + Vector((6, 2.0, 4.4)), 600, _rgb("#FF3D7F"), 0.5)
    dawn = _sun("dawn_sun", c, 5.0, _rgb("#FF9A4D"), (82, 0, 180), 0.5)
    dawn["lps_time"] = "dawn"

    # ---------------- motel room (the bulb room)
    c, o = S("motel_room")
    box(c, o, "room_floor", (0, 0, -0.05), (5, 5, 0.1), "#5A4636", 0.95)
    box(c, o, "room_back_wall", (0, 2.5, 1.35), (5, 0.12, 2.7), "#8C7F6A")
    box(c, o, "room_left_wall", (-2.5, 0, 1.35), (0.12, 5, 2.7), "#8C7F6A")
    box(c, o, "room_right_wall", (2.5, 0, 1.35), (0.12, 5, 2.7), "#8C7F6A")
    box(c, o, "bed", (-1.5, -1.5, 0.28), (1.6, 2.0, 0.5), "#E8E1D0", 0.8)
    box(c, o, "nightstand", (-0.4, -2.2, 0.3), (0.45, 0.45, 0.6), "#6E4A33", 0.6)
    mesh_obj("lamp", bm_sphere(o + Vector((-0.4, -2.2, 0.8)), (0.12, 0.12, 0.16), 10, 6), mat("#F2E3C2", 0.5), c)
    box(c, o, "door", (0.0, 2.42, 1.05), (0.9, 0.05, 2.1), "#6E4A33", 0.6)
    mesh_obj("bulb", bm_sphere(o + Vector((0, 2.0, 2.45)), (0.04, 0.04, 0.055), 10, 6), mat("#FFE1A8", 0.2, emit=12), c)
    bulb = _point("bulb_light", c, o + Vector((0, 2.0, 2.4)), 120, _rgb("#FFC07A"), 0.02)
    if hasattr(bulb.data, "use_soft_falloff"):
        bulb.data.use_soft_falloff = False  # crisp, long shadows (the story depends on them)
    lamp = _point("bedside_lamp", c, o + Vector((-0.4, -2.2, 0.9)), 40, _rgb("#FFD9A0"), 0.1)
    lamp["lps_role"] = "lamp"
    dawn2 = _sun("door_sunrise", c, 6.0, _rgb("#FFB070"), (80, 0, 180), 0.5)
    dawn2["lps_time"] = "dawn"

    # ---------------- student desk (gag)
    c, o = S("student")
    box(c, o, "st_floor", (0, 0, -0.05), (5, 5, 0.1), "#C8B89E", 0.9)
    box(c, o, "st_desk", (0, -0.45, 0.72), (1.2, 0.6, 0.05), "#B08A5A", 0.6)
    box(c, o, "st_book", (0, -0.4, 0.85), (0.35, 0.03, 0.25), "#3B6EA5", 0.6)
    box(c, o, "st_wall", (0, -1.6, 1.4), (5, 0.1, 2.8), "#E7DCC8")
    _area("st_lamp", c, o + Vector((0.6, -0.8, 1.6)), (40, 0, 30), 200, _rgb("#FFE2B0"), 0.5)
    _area("st_rim", c, o + Vector((-1.5, 1.5, 2.0)), (-50, 0, 210), 200, _rgb("#8EC5FF"), 2)
    # ---------------- EP02: L's room (dark, laptop glow, monitor wall, sugar towers)
    c, o = S("l_room")
    box(c, o, "lr_floor", (0, 0, -0.05), (6, 6, 0.1), "#26282E", 0.8)
    box(c, o, "lr_wall", (0, -2.5, 1.5), (6, 0.1, 3), "#1E2026")
    for i in range(6):
        mesh_obj(f"lr_monitor{i}", bm_box(o + Vector((-1.5 + (i % 3) * 1.5, -2.4, 1.2 + (i // 3) * 0.9)), (1.2, 0.05, 0.7)), mat("#9FC4FF", 0.3, emit=1.5), c)
    box(c, o, "lr_seat", (0, 0, 0.47), (0.52, 0.52, 0.06), "#3B3F4A", 0.5)
    box(c, o, "lr_table", (0, -0.6, 0.72), (1.0, 0.6, 0.04), "#3A2E26", 0.6)
    mesh_obj("lr_laptop", bm_box(o + Vector((0, -0.62, 0.86)), (0.34, 0.02, 0.22)), mat("#EEF2F8", 0.3, emit=2.0), c)
    for i in range(4):
        box(c, o, f"sugar{i}", (0.6 + 0.12 * i, -0.65, 0.74 + 0.05 * (i + 1)), (0.08, 0.08, 0.1 * (i + 1)), "#F4F1EA", 0.6)
    _area("lr_laptop_glow", c, o + Vector((0, -0.5, 0.95)), (-70, 0, 0), 60, _rgb("#DDE8FF"), 0.4)
    _area("lr_rim", c, o + Vector((1.5, 1.5, 2.0)), (-50, 0, 140), 250, _rgb("#6E9CFF"), 2)
    # ---------------- EP02: lab
    c, o = S("lab")
    box(c, o, "lab_floor", (0, 0, -0.05), (6, 6, 0.1), "#D7DEE2", 0.4)
    box(c, o, "lab_bench", (0, -0.6, 0.9), (2.0, 0.7, 0.06), "#E8EEF0", 0.3)
    mesh_obj("lab_microscope", bm_cyl(o + Vector((0.4, -0.6, 0.93)), o + Vector((0.4, -0.6, 1.25)), 0.05, 0.03, 10), mat("#2B2F38", 0.3), c)
    _area("lab_key", c, o + Vector((0, 0, 3)), (0, 0, 0), 700, _rgb("#E6F4F4"), 3)
    # ---------------- EP02: car interior at night
    c, o = S("car")
    box(c, o, "car_seat", (0, 0.1, 0.3), (0.6, 0.6, 0.12), "#1E1E22")
    box(c, o, "car_dash", (0, -0.8, 0.8), (1.6, 0.4, 0.3), "#121214")
    _point("car_streetlight", c, o + Vector((1.5, 0, 2)), 200, _rgb("#FFB45A"), 0.2)
    # ---------------- EP02: the sheriff's office
    c, o = S("office")
    box(c, o, "of_floor", (0, 0, -0.05), (8, 6, 0.1), "#4A3E34", 0.8)
    box(c, o, "of_desk", (0, -0.55, 0.72), (1.4, 0.7, 0.05), "#5A3E2A", 0.6)
    mesh_obj("of_monitor", bm_box(o + Vector((0, -0.75, 1.0)), (0.55, 0.04, 0.35)), mat("#BFD4FF", 0.3, emit=2.0), c)
    box(c, o, "of_blinds", (0, -2.0, 1.5), (3, 0.05, 1.6), "#8C8270", 0.7)
    _point("of_police_red", c, o + Vector((-1, -2.5, 1.5)), 300, _rgb("#FF3040"), 0.3)
    _point("of_police_blue", c, o + Vector((1, -2.5, 1.5)), 300, _rgb("#3060FF"), 0.3)
    return built
