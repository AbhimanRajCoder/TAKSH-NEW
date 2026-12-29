# One small piece in brushed silver and gold for each TAKSH event, set on woven cobalt cloth.
# blender -b --factory-startup -P silver.py -- --out DIR --only ventureforge,concert [--size 1200] [--samples 160]
import argparse, math, os, sys
import bpy
from mathutils import Vector

ap = argparse.ArgumentParser(); ap.add_argument('--out', required=True); ap.add_argument('--only', default='all'); ap.add_argument('--size', type=int, default=900); ap.add_argument('--samples', type=int, default=160)
args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
lin = lambda h: tuple(((c/12.92) if c <= .04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2], 16)/255 for i in (0, 2, 4)))
pi, sin, cos = math.pi, math.sin, math.cos

def solid(name, color, metallic=0, rough=.3, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF'].inputs
    b['Base Color'].default_value = (*lin(color), 1); b['Metallic'].default_value = metallic; b['Roughness'].default_value = rough; b['Coat Weight'].default_value = coat; b['Coat Roughness'].default_value = .04
    return m
def glassy(name, tint, density):
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF'].inputs
    b['Base Color'].default_value = (1, 1, 1, 1); b['Transmission Weight'].default_value = 1; b['Roughness'].default_value = .02; b['IOR'].default_value = 1.46
    v = t.nodes.new('ShaderNodeVolumeAbsorption'); v.inputs['Color'].default_value = (*tint, 1); v.inputs['Density'].default_value = density
    t.links.new(v.outputs[0], t.nodes['Material Output'].inputs['Volume']); return m
def smooth(o, mat, angle=40):
    o.data.materials.clear(); o.data.materials.append(mat)
    for p in o.data.polygons: p.use_smooth = True
    m = o.modifiers.new('n', 'WEIGHTED_NORMAL') if o.type == 'MESH' else None
    return o
def lathe(profile, mat, loc=(0, 0, 0), rot=(0, 0, 0), curve=True, steps=128):
    # profile: (radius, z) from bottom to top. Rounded through a Catmull-Rom curve unless curve is False.
    pts = profile
    if curve:
        q = [profile[0], *profile, profile[-1]]; pts = []
        for i in range(1, len(q) - 2):
            for k in range(10):
                t = k/10; f = lambda a, b, c, d: .5*((2*b) + (-a + c)*t + (2*a - 5*b + 4*c - d)*t*t + (-a + 3*b - 3*c + d)*t**3)
                pts.append(tuple(max(0, f(*[q[i+j][n] for j in (-1, 0, 1, 2)])) if n == 0 else f(*[q[i+j][n] for j in (-1, 0, 1, 2)]) for n in (0, 1)))
        pts.append(profile[-1])
    v = [(r*cos(2*pi*k/steps), r*sin(2*pi*k/steps), z) for r, z in pts for k in range(steps)]
    f = [(i*steps + k, i*steps + (k+1) % steps, (i+1)*steps + (k+1) % steps, (i+1)*steps + k) for i in range(len(pts) - 1) for k in range(steps)]
    f += [tuple(reversed(range(steps))), tuple(range((len(pts)-1)*steps, len(pts)*steps))]
    me = bpy.data.meshes.new('lathe'); me.from_pydata(v, [], f); me.validate(); o = bpy.data.objects.new('lathe', me); scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    w = o.modifiers.new('w', 'WELD'); w.merge_threshold = .0005
    if not curve: b = o.modifiers.new('b', 'BEVEL'); b.width = .035; b.segments = 5; b.limit_method = 'ANGLE'; b.angle_limit = .5
    return smooth(o, mat)
def ball(r, mat, loc, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=r, location=loc); o = bpy.context.object; o.scale = scale; return smooth(o, mat)
def ring(R, r, mat, loc, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=160, minor_segments=48, location=loc, rotation=rot); return smooth(bpy.context.object, mat)
def box(size, mat, loc, rot=(0, 0, 0), bevel=.06):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = 6; m.harden_normals = True; return smooth(o, mat)
def plate(points, depth, mat, loc=(0, 0, 0), rot=(0, 0, 0), bevel=.04):   # a flat outline given thickness
    n = len(points); v = [(x, s*depth/2, z) for s in (-1, 1) for x, z in points]
    f = [tuple(range(n)), tuple(reversed(range(n, 2*n)))] + [(i, i + n, (i+1) % n + n, (i+1) % n) for i in range(n)]
    me = bpy.data.meshes.new('plate'); me.from_pydata(v, [], f); o = bpy.data.objects.new('plate', me); scene.collection.objects.link(o); o.location = loc; o.rotation_euler = rot
    bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); o.select_set(False)
    m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = 5; m.limit_method = 'ANGLE'; m.angle_limit = .5; return smooth(o, mat)
def tube(points, r, mat):
    cu = bpy.data.curves.new('tube', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 12; cu.resolution_u = 32; cu.use_fill_caps = True
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(len(points) - 1)
    for b, p in zip(sp.bezier_points, points): b.co = p; b.handle_left_type = b.handle_right_type = 'AUTO'
    cu.materials.append(mat); o = bpy.data.objects.new('tube', cu); scene.collection.objects.link(o); return o
def group(tilt, spin=0, up=0):   # everything made so far leans together
    root = bpy.data.objects.new('lean', None); scene.collection.objects.link(root)
    for o in list(scene.collection.objects):
        if o is not root and not o.parent and o.type in ('MESH', 'CURVE'): o.parent = root
    root.rotation_euler = (0, math.radians(tilt), math.radians(spin)); root.location.z = up

def rocket():
    lathe([(.0, .62), (.40, .64), (.62, 1.1), (.70, 1.75), (.65, 2.33), (.0, 2.36)], PALE)
    lathe([(.665, 2.33), (.645, 2.5), (.43, 3.1), (.15, 3.52), (0, 3.66)], INK)
    ring(.655, .035, GOLD, (0, 0, 2.33)); ring(.63, .05, GOLD, (0, 0, 1.12))
    ring(.26, .06, GOLD, (0, -.665, 1.82), (pi/2, 0, 0)); ball(.25, TEAL, (0, -.6, 1.82), (1, .4, 1))
    for k in range(3):
        a = 2*pi*k/3 + .5; plate([(.48, 1.55), (.78, 1.28), (1.12, .72), (1.16, .18), (.82, .5), (.45, .72)], .13, GLASS, rot=(0, 0, a), bevel=.05)
    lathe([(.42, .3), (.30, .5), (.26, .68)], GOLD); group(16, -8, .12)
def megaphone():
    lathe([(.22, 0), (.27, .25), (.42, .9), (.72, 1.6), (1.22, 2.15), (1.16, 2.16), (.66, 1.66), (.36, .95), (.2, .3)], PALE)
    ring(1.19, .075, GOLD, (0, 0, 2.15)); lathe([(.0, -.62), (.40, -.6), (.44, -.3), (.36, 0), (.29, .28), (0, .3)], INK); ring(.36, .04, GOLD, (0, 0, .02))
    lathe([(0, .7), (.24, .74), (.30, .95), (.18, 1.2), (0, 1.26)], TEALM)
    plate([(-.16, 0), (.16, 0), (.22, -1.0), (-.10, -1.0)], .24, GLASS, loc=(.36, 0, .12), rot=(0, pi/2 - .15, 0) if 0 else (0, -pi/2, 0), bevel=.07)
    root = bpy.data.objects.new('lean', None); scene.collection.objects.link(root)
    for o in list(scene.collection.objects):
        if o is not root and not o.parent and o.type in ('MESH', 'CURVE'): o.parent = root
    root.rotation_euler = (math.radians(38), math.radians(62), 0); root.location = (-.75, 0, 1.45)
def coins():
    n = [3, 6, 10]
    for j, x in enumerate((-1.12, 0, 1.12)):
        box((.98, .98, .34), [INK, TEAL, GLASS][j], (x, 0, .17), bevel=.07)
        for k in range(n[j]):
            dx, dy = .025*sin(k*2.4 + j), .025*cos(k*1.7 + j); lathe([(0, 0), (.40, 0), (.42, .02), (.42, .13), (.40, .15), (.33, .15), (.33, .135), (0, .135)], GOLD, (x + dx, dy, .345 + k*.158), curve=False)
def rings():
    ring(1.02, .26, GLASS, (-.62, 0, 1.28), (pi/2, 0, math.radians(24))); ring(1.02, .26, GOLD, (.62, .05, 1.28), (pi/2, 0, math.radians(-58)))
def sprout():
    lathe([(0, 0), (.78, 0), (.86, .10), (1.0, .98), (1.02, 1.06), (.92, 1.08), (.90, 1.0), (0, 1.0)], GLASS, curve=False)
    ball(.88, INK, (0, 0, .93), (1, 1, .16)); tube([(0, 0, .95), (.05, 0, 1.6), (-.02, 0, 2.3)], .075, GOLD)
    for side, z, s in ((1, 2.2, 1), (-1, 1.95, .82)):
        n, m, L = 40, 18, 1.45*s; v, f = [], []
        for i in range(n + 1):
            t = i/n; half = .46*s*sin(pi*t**.8)*(1 - .12*t) + .002
            for j in range(m + 1):
                u = j/m*2 - 1; v.append((side*(L*t*.92), u*half, z + .95*s*t - .42*s*t*t + .20*s*u*u*sin(pi*t)))
        f = [(i*(m+1) + j, i*(m+1) + j + 1, (i+1)*(m+1) + j + 1, (i+1)*(m+1) + j) for i in range(n) for j in range(m)]
        me = bpy.data.meshes.new('leaf'); me.from_pydata(v, [], f); o = bpy.data.objects.new('leaf', me); scene.collection.objects.link(o); o.rotation_euler[2] = math.radians(-28)
        q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .07; q.offset = 0; b = o.modifiers.new('ss', 'SUBSURF'); b.levels = b.render_levels = 2; smooth(o, TEALM)
def bulb():
    lathe([(.36, 1.05), (.42, 1.25), (.66, 1.62), (.98, 2.1), (1.06, 2.62), (.86, 3.15), (.45, 3.45), (0, 3.52)], CLEAR); ball(.34, GOLD, (0, 0, 2.45))
    tube([(0, 0, 1.0), (0, 0, 1.6), (0, 0, 2.2)], .05, GOLD)
    lathe([(0, .18), (.22, .2), (.36, .36), (.40, .44), (.40, 1.12), (.36, 1.16), (0, 1.16)], INK, curve=False)
    for z in (.55, .74, .93): ring(.405, .055, GOLD, (0, 0, z))
    group(-14, 0, .05)
def king():
    lathe([(0, 0), (.92, 0), (.96, .06), (.96, .24), (.82, .34), (.80, .44), (.60, .56), (.40, .95), (.32, 1.6), (.36, 2.1), (.52, 2.26), (.52, 2.36), (.38, 2.42), (.40, 2.55), (.58, 3.0), (.50, 3.10), (.2, 3.22), (0, 3.25)], INK)
    ring(.95, .05, GOLD, (0, 0, .28)); ring(.51, .06, GOLD, (0, 0, 2.31)); ring(.56, .04, GOLD, (0, 0, 3.03))
    box((.15, .15, .62), GOLD, (0, 0, 3.5), bevel=.04); box((.46, .15, .15), GOLD, (0, 0, 3.56), bevel=.04)
    lathe([(0, 0), (.62, 0), (.64, .05), (.64, .16), (.52, .26), (.30, .5), (.22, .95), (.34, 1.08), (.24, 1.16), (0, 1.18)], GLASS, (1.35, -.55, 0)); ball(.36, GLASS, (1.35, -.55, 1.42))
def mic():
    o = ball(.68, GOLD, (0, 0, 2.75)); w = o.copy(); w.data = o.data.copy(); scene.collection.objects.link(w); bpy.data.objects.remove(o)
    w.modifiers.clear(); d = w.modifiers.new('w', 'WIREFRAME'); d.thickness = .035; w.data.materials.clear(); w.data.materials.append(GOLD); w.scale = (1, 1, 1)
    bpy.data.objects.remove(w)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5, radius=.66, location=(0, 0, 2.75)); g = bpy.context.object; bpy.ops.object.modifier_add(type='WIREFRAME'); g.modifiers[-1].thickness = .026; g.data.materials.append(GOLD)
    ball(.60, INK, (0, 0, 2.75)); ring(.67, .07, GOLD, (0, 0, 2.62))
    lathe([(0, .05), (.26, .06), (.30, .12), (.36, 1.2), (.47, 2.15), (.50, 2.3), (.44, 2.38), (0, 2.38)], GLASS); lathe([(0, 0), (.27, 0), (.30, .06), (.31, .26), (0, .27)], GOLD, curve=False); box((.13, .06, .36), GOLD, (0, -.40, 1.55), bevel=.03)
    group(24, -10, .10)
def candles():
    for x, lo, a, b, hi, m in ((-1.35, .35, .6, 1.35, 1.7, INK), (-.45, .7, 1.0, 1.75, 2.2, TEAL), (.45, .95, 1.2, 2.3, 2.6, GLASS), (1.35, 1.6, 1.95, 3.15, 3.6, GOLD)):
        lathe([(0, lo), (.045, lo), (.045, hi), (0, hi)], GOLD, (x, 0, 0), curve=False).modifiers['b'].width = .01; box((.62, .62, b - a), m, (x, 0, (a + b)/2), bevel=.07)
    box((3.8, 1.05, .2), INK, (0, 0, .1), bevel=.08); 
    for x in (-1.35, -.45, .45, 1.35): lathe([(0, .2), (.045, .2), (.045, 1.7), (0, 1.7)], GOLD, (x, 0, 0), curve=False).modifiers['b'].width = .01
def speaker():
    box((1.9, 1.35, 3.0), INK, (0, 0, 1.5), bevel=.16)
    for z, r in ((1.02, .70), (2.3, .42)):
        ring(r, .065, GOLD, (0, -.69, z), (pi/2, 0, 0)); lathe([(r - .02, 0), (r*.72, -.10), (r*.45, -.26), (0, -.28)][::-1], TEALM, (0, -.70, z), (pi/2, 0, 0)); ball(r*.36, GOLD if r > .5 else GLASS, (0, -.62, z), (1, .7, 1))
def generic():
    for x, y, h, m in ((-.85, .1, 1.0, TEAL), (.15, .45, 1.9, GLASS), (.95, -.25, .6, INK)): box((.92, .92, h), m, (x, y, h/2), (0, 0, .28), .06)
    ball(.52, GOLD, (.95, -.25, 1.13))

def taksh():     # the name itself, leaning back on the cloth
    c = bpy.data.curves.new('taksh', 'FONT'); c.body = 'TAKSH'; c.font = bpy.data.fonts.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'title.ttf')); c.size = 2.5; c.extrude = .20; c.bevel_depth = .035; c.bevel_resolution = 5; c.resolution_u = 24; c.align_x = 'CENTER'; c.materials.append(PALE)
    o = bpy.data.objects.new('taksh', c); scene.collection.objects.link(o); o.rotation_euler = (math.radians(62), 0, 0); o.location = (0, .1, .52)

ALL = {'taksh': (taksh, 1.0), 'ventureforge': (rocket, 1.85), 'brandstorm': (megaphone, 1.45), 'investors-arena': (coins, 1.05), 'startup-dealroom': (rings, 1.3), 'emerging-ventures': (sprout, 1.55), 'mentor-hours': (bulb, 1.8), 'boardroom-challenge': (king, 1.9), 'founder-session': (mic, 1.8), 'dalaal-street': (candles, 1.75), 'concert': (speaker, 1.5), 'generic': (generic, 1.0)}
def link(t, *pairs):
    for a, b in pairs: t.links.new(a, b)
def silver(name, dark, light, rough, metal=1):
    m = solid(name, light, metal, .2); t = m.node_tree; b = t.nodes['Principled BSDF'].inputs; n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 3; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .65
    co = t.nodes.new('ShaderNodeTexCoord'); r = t.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = .3, .62; e[0].color, e[1].color = (*lin(dark), 1), (*lin(light), 1)
    k = t.nodes.new('ShaderNodeMapRange'); k.inputs[1].default_value, k.inputs[2].default_value, k.inputs[3].default_value, k.inputs[4].default_value = .3, .7, *rough
    bp = t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .10; bp.inputs['Distance'].default_value = .02
    link(t, (co.outputs['Object'], n.inputs['Vector']), (n.outputs[0], r.inputs[0]), (r.outputs[0], b['Base Color']), (n.outputs[0], k.inputs[0]), (k.outputs[0], b['Roughness']), (n.outputs[0], bp.inputs['Height']), (bp.outputs[0], b['Normal'])); return m
def cloth(wide):
    m = solid('cloth', '27408A', 0, .85); t = m.node_tree; b = t.nodes['Principled BSDF'].inputs; b['Sheen Weight'].default_value = .2; b['Sheen Roughness'].default_value = .4
    co = t.nodes.new('ShaderNodeTexCoord'); wv = []
    for axis in 'XY':
        w = t.nodes.new('ShaderNodeTexWave'); w.bands_direction = axis; w.inputs['Scale'].default_value = 185 if not wide else 230; w.inputs['Distortion'].default_value = 1.1; w.inputs['Detail Scale'].default_value = 3; link(t, (co.outputs['UV'], w.inputs['Vector'])); wv.append(w)
    mx = t.nodes.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; bp = t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .4; bp.inputs['Distance'].default_value = .012
    link(t, (wv[0].outputs[1], mx.inputs[0]), (wv[1].outputs[1], mx.inputs[1]), (mx.outputs[0], bp.inputs['Height']), (bp.outputs[0], b['Normal']))
    n, L = 300, 22; v, uv = [], []     # one length of cloth: it falls down the back, lies flat under the piece and ripples round it
    for j in range(n + 1):
        for i in range(n + 1):
            x, q = (i/n - .5)*L, j/n*L - 8; back = max(0, q - 3.2); R = 2.2; a = min(back/R, pi/2); y = min(q, 3.2) + R*sin(a); z = R*(1 - cos(a)) + max(0, back - R*pi/2)
            far = min(1, max(0, (math.hypot(x, q) - 1.7)/3)); far = far*far*(3 - 2*far); u = x*.93 + q*.36 + .5*sin(q*.7)
            f = far*(.62*max(0, sin(u*1.45))**3 + .40*max(0, sin(u*2.35 + 1.2))**4 + .05*sin(q*1.1 + x*.6)); v.append((x, y - f*sin(a), z + f*cos(a))); uv.append((i/n, j/n))
    f = [(j*(n+1) + i, j*(n+1) + i + 1, (j+1)*(n+1) + i + 1, (j+1)*(n+1) + i) for j in range(n) for i in range(n)]
    me = bpy.data.meshes.new('cloth'); me.from_pydata(v, [], f); l = me.uv_layers.new()
    for k in me.loops: l.data[k.index].uv = uv[k.vertex_index]
    o = bpy.data.objects.new('cloth', me); scene.collection.objects.link(o); smooth(o, m).modifiers.clear()

for name, (make, mid) in ALL.items():
    if args.only != 'all' and name not in args.only.split(','): continue
    bpy.ops.wm.read_factory_settings(use_empty=True); scene = bpy.context.scene
    GOLD, INK, PALE, TEALM = silver('gold', 'B8903F', 'E9C479', (.14, .28)), silver('dark', '17233A', '22375C', (.18, .34)), silver('silver', 'A9B3BA', 'F4F4F0', (.12, .30)), silver('steel', '5C7F90', '8FB2BF', (.16, .32))
    GLASS, TEAL, CLEAR = PALE, TEALM, PALE
    make()
    cloth(name == 'taksh')
    def area(loc, w, h, power, color=(1, 1, 1)):
        l = bpy.data.lights.new('soft', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y, l.energy, l.color = w, h, power, color
        o = bpy.data.objects.new('soft', l); scene.collection.objects.link(o); o.location = loc; o.rotation_euler = (Vector((0, 0, 1.4)) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    area((-6, -1.5, 6.5), 1.5, 1.5, 1500, (1, .93, .82)); area((6, -3, 5), 1.4, 6, 260, (.80, .90, 1)); area((-1, 1.5, 9), 5, 1.6, 240)
    if name == 'taksh': area((-3, -13, 9.5), 9, 2.2, 1500, (1, .97, .93))
    w = bpy.data.worlds.new('w'); scene.world = w; w.use_nodes = True; t = w.node_tree; n = t.nodes   # pale above, a dark line at the horizon for the metal to reflect
    co = n.new('ShaderNodeTexCoord'); sep = n.new('ShaderNodeSeparateXYZ'); ramp = n.new('ShaderNodeValToRGB'); mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = -1
    e = ramp.color_ramp.elements; e[0].position = 0; e[0].color = (*lin('DDEAF0'), 1); e[1].position = 1; e[1].color = (1, 1, 1, 1)
    for p, c in ((.44, 'C9DDE7'), (.50, '6E8FA3'), (.56, 'D5E6EE'), (.72, 'F4FAFC')): k = e.new(p); k.color = (*lin(c), 1)
    for a, b in ((co.outputs['Generated'], sep.inputs[0]), (sep.outputs['Z'], mr.inputs['Value']), (mr.outputs[0], ramp.inputs[0]), (ramp.outputs[0], n['Background'].inputs['Color'])): t.links.new(a, b)
    n['Background'].inputs['Strength'].default_value = .3
    cam = bpy.data.cameras.new('cam'); c = bpy.data.objects.new('cam', cam); scene.collection.objects.link(c); scene.camera = c; cam.lens = 47 if name == 'taksh' else 86
    c.location = (0, -12, 6.4) if name == 'taksh' else (2.9, -11.2, 5.4); c.rotation_euler = (Vector((0, 0, mid)) - c.location).to_track_quat('-Z', 'Y').to_euler()
    scene.render.engine = 'CYCLES'; prefs = bpy.context.preferences.addons['cycles'].preferences
    for kind in ('OPTIX', 'METAL'):
        try: prefs.compute_device_type = kind
        except TypeError: continue
        prefs.get_devices()
        for d in prefs.devices: d.use = d.type == kind
        break
    y = scene.cycles; y.device = 'GPU'; y.samples = args.samples; y.use_adaptive_sampling = True; y.adaptive_threshold = .012; y.use_denoising = True; y.max_bounces = 20; y.transmission_bounces = 20; y.sample_clamp_indirect = 10; y.film_transparent_glass = False
    r = scene.render; r.resolution_x, r.resolution_y = (args.size*2, args.size*5//6) if name == 'taksh' else (args.size, args.size); r.resolution_percentage = 100; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGB'
    scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast'; r.filepath = os.path.join(args.out, f'{name}.png'); bpy.ops.render.render(write_still=True)
