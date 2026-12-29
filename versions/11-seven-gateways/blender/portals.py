# TAKSH: seven rising portals, one for each pillar, that lead to the stage.
# blender -b --factory-startup -P portals.py -- --out DIR --frames 1-120 --size 1920x1080 [--samples 64]
# title.ttf and screen.jpg (16:9) must sit next to this file. Frame 1 is outside, frame 120 faces the screen.
import argparse, math, os, random, sys
import bpy
from mathutils import Vector, noise

ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True); ap.add_argument('--frames', default='1'); ap.add_argument('--size', default='1600x900'); ap.add_argument('--samples', type=int, default=64)
args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
W, H = map(int, args.size.split('x')); LAST = 120; HERE = os.path.dirname(os.path.abspath(__file__)); random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True); scene = bpy.context.scene
lin = lambda h: tuple(((c/12.92) if c <= .04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2], 16)/255 for i in (0, 2, 4)))
def add(name, data, loc=(0, 0, 0), rot=(0, 0, 0)):
    o = bpy.data.objects.new(name, data); o.location = loc; o.rotation_euler = rot; scene.collection.objects.link(o); return o

# ---- materials
def principled(name, color, rough=.5, metallic=0, **more):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF'].inputs
    b['Base Color'].default_value = (*lin(color), 1); b['Roughness'].default_value = rough; b['Metallic'].default_value = metallic
    for k, v in more.items(): b[k.replace('_', ' ')].default_value = v
    return m
def grain(m, scale, lo, hi, strength, distance=.01, stretch=(1, 1, 1), colors=None, rough=None, detail=8):
    """Uneven colour, shine and surface from one noise, in world space."""
    t = m.node_tree; b = t.nodes['Principled BSDF'].inputs; g = t.nodes.new('ShaderNodeNewGeometry'); mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = stretch
    n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = .62
    t.links.new(g.outputs['Position'], mp.inputs[0]); t.links.new(mp.outputs[0], n.inputs['Vector'])
    if colors:
        r = t.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = lo, hi; e[0].color, e[1].color = (*lin(colors[0]), 1), (*lin(colors[1]), 1); t.links.new(n.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b['Base Color'])
    if rough:
        r = t.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[3].default_value, r.inputs[4].default_value = lo, hi, *rough; t.links.new(n.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b['Roughness'])
    bump = t.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = strength; bump.inputs['Distance'].default_value = distance; t.links.new(n.outputs[0], bump.inputs['Height']); t.links.new(bump.outputs[0], b['Normal']); return m
def stone(name, dark, light, rough=(.42, .68)):
    m = grain(principled(name, light, .5), 1.7, .3, .72, .22, .012, (1, 1, 1.25), (dark, light), rough); t = m.node_tree; b = t.nodes['Principled BSDF'].inputs
    g = t.nodes.new('ShaderNodeNewGeometry'); sp = t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(g.outputs['Position'], sp.inputs[0])
    def M(op, a, c):
        n = t.nodes.new('ShaderNodeMath'); n.operation = op
        for k, v in enumerate((a, c)):
            if hasattr(v, 'is_output'): t.links.new(v, n.inputs[k])
            else: n.inputs[k].default_value = v
        return n.outputs[0]
    line = M('LESS_THAN', M('FRACT', M('DIVIDE', sp.outputs['Z'], 1.85), 0), .007)      # courses 1.85 m high
    old = b['Base Color'].links[0].from_socket; mx = t.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; t.links.new(line, mx.inputs[0]); t.links.new(old, mx.inputs[6]); mx.inputs[7].default_value = (*[c*.35 for c in lin(dark)], 1); t.links.new(mx.outputs[2], b['Base Color']); return m
STONE = stone('stone', 'D3DADA', 'F1F1EC')
TINTS = [None, ('2E5C9A', '3563A2'), ('3A82A5', '448DAE'), ('62A7B8', '72B2C1'), ('8DBAC4', 'B0D2D8'), ('BAD2D5', 'D6E6E6'), ('DAE0DF', 'F6F4EF')]     # deep outside, brighter with every step in
FLOOR = grain(principled('floor', 'C9D6DB'), .8, .3, .7, .02, .01, (1, 1, 1), ('A7BBC5', 'CFDCE0'), (.05, .22))
SILVER = grain(principled('silver', 'E4E8EA', .2, 1), 2.4, .3, .7, .05, .02, (1, 1, 1), ('D3D9DC', 'F6F6F3'), (.12, .24), 2)
GOLD = principled('gold', 'D9B672', .36, 1, Emission_Color=(*lin('C2A060'), 1), Emission_Strength=.16)
INK = principled('ink', '132B45', .45)
SEAT = principled('seat', '1B2F52', .7)
CLOTH = principled('cloth', '2B468B', .82, 0, Sheen_Weight=.7, Sheen_Roughness=.35)
t = CLOTH.node_tree; g = t.nodes.new('ShaderNodeNewGeometry'); weave = []
for axis, k in (('Z', 'BANDS'), ('X', 'BANDS')):
    w = t.nodes.new('ShaderNodeTexWave'); w.bands_direction = axis; w.inputs['Scale'].default_value = 9; w.inputs['Distortion'].default_value = 1.2; w.inputs['Detail Scale'].default_value = 6; t.links.new(g.outputs['Position'], w.inputs['Vector']); weave.append(w)
mx = t.nodes.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; t.links.new(weave[0].outputs[1], mx.inputs[0]); t.links.new(weave[1].outputs[1], mx.inputs[1])
bp = t.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .6; bp.inputs['Distance'].default_value = .012; t.links.new(mx.outputs[0], bp.inputs['Height']); t.links.new(bp.outputs[0], t.nodes['Principled BSDF'].inputs['Normal'])
def glow(name, color, power):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF'].inputs; b['Base Color'].default_value = (0, 0, 0, 1); b['Emission Color'].default_value = (*lin(color), 1); b['Emission Strength'].default_value = power; return m
WARM = glow('warm', 'FFCB86', 9)

# ---- shapes
def box(name, x0, x1, y0, y1, z0, z1, mat, bevel=.03):
    v = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    me = bpy.data.meshes.new(name); me.from_pydata(v, [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]); me.materials.append(mat); o = add(name, me)
    if bevel: m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = 3; m.harden_normals = True
    return o
def text(body, font, size, depth, mat, loc, rot, bevel=.01, spacing=1.0):
    c = bpy.data.curves.new(body, 'FONT'); c.body = body; c.font = bpy.data.fonts.load(os.path.join(HERE, font), check_existing=True); c.size = size; c.extrude = depth; c.bevel_depth = bevel; c.bevel_resolution = 4; c.resolution_u = 20; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.space_character = spacing; c.materials.append(mat)
    return add(body, c, loc, rot)

NAMES = ['VISION', 'INNOVATION', 'ENTERPRISE', 'LEADERSHIP', 'CAPITAL', 'COLLABORATION', 'IMPACT']
GAP, DEEP, OPEN, TALL = 7.5, 1.5, 4.1, 7.4     # distance between portals, thickness, half the opening, height of the opening
EYE = 21     # from here, outside, every portal shows a rim round the one before it
for i, name in enumerate(NAMES):
    y = i*GAP; d = EYE + y; out, top = d*(.312 + .043*i), 2.1 + d*(.415 + .045*i); mat = stone(f'stone{i}', *TINTS[i]) if i else CLOTH
    for s in (-1, 1): box(f'pillar{i}', min(s*OPEN, s*out), max(s*OPEN, s*out), y, y + DEEP, -1.4, top, mat)
    box(f'lintel{i}', -OPEN + .002, OPEN - .002, y + .001, y + DEEP - .001, TALL, top - .001, mat, 0)
    for s in (-1, 1): box('rim', min(s*(out - .07), s*(out + .012)), max(s*(out - .07), s*(out + .012)), y - .02, y + .1, 0, top + .012, GOLD, 0)
    box('rim', -out, out, y - .02, y + .1, top - .07, top + .012, GOLD, 0)
    # a thin gold edge with light behind it runs round every opening
    for s in (-1, 1): box('edge', min(s*OPEN, s*(OPEN - .05)), max(s*OPEN, s*(OPEN - .05)), y + DEEP - .16, y + DEEP - .08, .02, TALL - .05, WARM, 0)
    box('edge', -OPEN, OPEN, y + DEEP - .16, y + DEEP - .08, TALL - .05, TALL, WARM, 0)
    text(name.lower(), 'title.ttf', .92, .03, GOLD, (-OPEN - .95, y - .03, 3.9), (math.pi/2, -math.pi/2, 0), .006, 1.12)
    if i < 6:   # long woven cloths hang between the portals
        for s in (-1, 1):
            n, m = 150, 26; x0, y0, y1, top_ = s*(OPEN + 1.9), y + DEEP + .5, y + GAP - .5, min(top - .6, 12); ph = random.random()*9
            vs = [(x0 + (.16*math.sin(a*30 + ph) + .07*math.sin(a*71 + ph*2))*(.55 + .45*(1 - b)), y0 + (y1 - y0)*a, .35 + (top_ - .35)*b) for b in [k/m for k in range(m + 1)] for a in [k/n for k in range(n + 1)]]
            me = bpy.data.meshes.new('cloth'); me.from_pydata(vs, [], [(r*(n+1) + c, r*(n+1) + c + 1, (r+1)*(n+1) + c + 1, (r+1)*(n+1) + c) for r in range(m) for c in range(n)]); me.materials.append(CLOTH); me.shade_smooth(); add('cloth', me)
            box('rail', x0 - .05, x0 + .05, y0 - .5, y1 + .5, top_, top_ + .1, GOLD, .02)
# the name in silver, on the cloth that covers the first portal
zc = (TALL + 2.1 + EYE*.415)/2
text('TAKSH', 'title.ttf', 3.0, .2, SILVER, (0, -.26, zc - .12), (math.pi/2, 0, 0), .045, 1.03)

# ---- ground, pool, far hills
box('floor', -OPEN - 40, OPEN + 40, -1.2, 120, -.4, 0, FLOOR, 0)
for k in range(4): box('step', -11 - k*.0, 11, -1.2 - .75*(k + 1), -1.2 - .75*k, -1.5, -.13*(k + 1), STONE, .02)
WATER = principled('water', '0F3048', .015, 0, IOR=1.33); grain(WATER, 1.6, .3, .7, .05, .02, (1, .5, 1), detail=2); box('water', -200, 200, -120, -1.0, -1.4, -.62, WATER, 0)
box('path', -2.6, 2.6, -120, -4.1, -1.4, -.55, FLOOR, .03)
for k, (dist, hgt, c) in enumerate(((330, 17, '9DBACA'), (470, 34, 'B7CEDA'))):     # low hills in haze
    m = bpy.data.materials.new('hill'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF'].inputs; b['Base Color'].default_value = (0, 0, 0, 1); b['Specular IOR Level'].default_value = 0; b['Emission Color'].default_value = (*lin(c), 1); b['Emission Strength'].default_value = .8
    xs = [-900 + 1800*j/600 for j in range(601)]; hs = [hgt*(.75 + .75*noise.fractal(Vector((x*.0045 + 9*k, k*3.1, 0)), 1.25, 2, 7)) for x in xs]
    me = bpy.data.meshes.new('hill'); me.from_pydata([(x, dist, z) for x, h in zip(xs, hs) for z in (-3, h)], [], [(2*j, 2*j+2, 2*j+3, 2*j+1) for j in range(600)]); me.materials.append(m); add('hill', me)

# ---- the stage
SY = 6*GAP + 17; HALL = stone('hall', 'CFE0E2', 'EAF0EE')
box('stage', -11, 11, SY - 4.5, SY + 2, 0, 1.0, INK, .03); box('lip', -11, 11, SY - 4.53, SY - 4.49, .9, .95, WARM, 0)
box('frame', -8.3, 8.3, SY + .02, SY + .5, 1.7, 11.05, INK, .04)
me = bpy.data.meshes.new('screen'); me.from_pydata([(-8, SY, 1.95), (8, SY, 1.95), (8, SY, 10.95), (-8, SY, 10.95)], [], [(0, 1, 2, 3)]); uv = me.uv_layers.new(); 
for l, c in zip(uv.data, ((0, 0), (1, 0), (1, 1), (0, 1))): l.uv = c
sc = bpy.data.materials.new('film'); sc.use_nodes = True; t = sc.node_tree; im = t.nodes.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.join(HERE, 'screen.jpg')); b = t.nodes['Principled BSDF'].inputs; b['Base Color'].default_value = (0, 0, 0, 1); t.links.new(im.outputs[0], b['Emission Color']); b['Emission Strength'].default_value = 1.5; me.materials.append(sc); add('screen', me)
for s in (-1, 1): box('wall', min(s*11, s*24), max(s*11, s*24), SY + .4, SY + 1.6, 0, 40, HALL, .03)
box('wallTop', -11, 11, SY + .6, SY + 1.6, 0, 40, HALL, 0)
# people who watch: only ever seen from behind, against the screen
def lathe(name, prof, mat, sx=1, sy=1, seg=20):
    vs = [(math.cos(a*math.tau/seg)*r*sx, math.sin(a*math.tau/seg)*r*sy, z) for z, r in prof for a in range(seg)]
    me = bpy.data.meshes.new(name); me.from_pydata(vs, [], [(j*seg + a, j*seg + (a+1) % seg, (j+1)*seg + (a+1) % seg, (j+1)*seg + a) for j in range(len(prof)-1) for a in range(seg)]); me.materials.append(mat); me.shade_smooth(); return me
HAIR = [principled('hair', c, .55) for c in ('0B0A0B', '17110F', '0F0D12')]; WEAR = [principled('wear', c, .85) for c in ('132B45', '2B468B', 'B9CBD3', '2F6F80', '20262E', 'D9E2E4', '8A7350', '3A4658')]
heads = [lathe('head', [(-.13, .03), (-.11, .075), (-.04, .102), (.03, .112), (.08, .1), (.115, .066), (.128, .01)], m, 1, 1.15) for m in HAIR]
long = [lathe('long', [(-.34, .05), (-.32, .12), (-.2, .135), (-.06, .122), (.03, .12), (.08, .106), (.12, .068), (.134, .01)], m, 1, 1) for m in HAIR]
body = [lathe('body', [(0, .2), (.3, .215), (.44, .235), (.53, .215), (.585, .15), (.62, .07), (.7, .058)], m, 1.18, .62) for m in WEAR]
for r in range(7):
    y = 6*GAP + 4.2 + r*1.05
    for k in range(-13, 14):
        x = k*.66 + (.33 if r % 2 else 0)
        if abs(x) < 1.0 or abs(x) > 8.6: continue
        box('seat', x - .25, x + .25, y + .02, y + .1, .42, .92, SEAT, .03)
        if random.random() < .12: continue
        x += random.uniform(-.05, .05); z = .42 + random.uniform(-.05, .05); lean = random.uniform(-.12, .12)
        add('body', random.choice(body), (x, y + .16, z), (0, lean*.4, lean)); add('head', random.choice(long if random.random() < .42 else heads), (x + lean*.2, y + .17, z + .8), (random.uniform(-.1, .1), lean, lean*2))

def soft(loc, w, d, power):
    l = bpy.data.lights.new('soft', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y, l.energy, l.color = w, d, power, (1, .95, .88); o = add('soft', l, loc); o.visible_camera = False; o.visible_glossy = False
for i in range(6): soft((0, i*GAP + DEEP + 3, 12.5), 16, 5, 420 + 90*i)
soft((0, 6*GAP + 8, 14), 24, 11, 3200)
# ---- morning light
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 4.6; sun.angle = math.radians(.8); sun.color = (1, .86, .68); add('sun', sun, rot=(Vector((0, 0, 0)) - Vector((-9, -9, 7.2))).to_track_quat('-Z', 'Y').to_euler())
world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True; t = world.node_tree; bg = t.nodes['Background']
co = t.nodes.new('ShaderNodeTexCoord'); sp = t.nodes.new('ShaderNodeSeparateXYZ'); r = t.nodes.new('ShaderNodeValToRGB'); t.links.new(co.outputs['Generated'], sp.inputs[0]); t.links.new(sp.outputs['Z'], r.inputs[0])
e = r.color_ramp.elements; e[0].position, e[1].position = 0, .62; e[0].color, e[1].color = (*lin('F3E9DC'), 1), (*lin('5F93C4'), 1); mid = e.new(.16); mid.color = (*lin('CFE2EC'), 1)
cl = t.nodes.new('ShaderNodeTexNoise'); cl.inputs['Scale'].default_value = 2.6; cl.inputs['Detail'].default_value = 9; cl.inputs['Roughness'].default_value = .6; mp = t.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 4.5); t.links.new(co.outputs['Generated'], mp.inputs[0]); t.links.new(mp.outputs[0], cl.inputs['Vector'])
cr = t.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = .52; cr.color_ramp.elements[1].position = .78; t.links.new(cl.outputs[0], cr.inputs[0]); mix = t.nodes.new('ShaderNodeMix'); mix.data_type = 'RGBA'; t.links.new(cr.outputs[0], mix.inputs[0]); t.links.new(r.outputs[0], mix.inputs[6]); mix.inputs[7].default_value = (*lin('FAF6F0'), 1); t.links.new(mix.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = .95

# ---- one walk: outside, through the seven, to the screen
cam = bpy.data.cameras.new('cam'); co = add('cam', cam); scene.camera = co; cam.clip_end = 900
def pose(f):     # the camera stays level and shifts, as for a building, so uprights stay upright
    k = (f - 1)/(LAST - 1); e_ = k*k*(3 - 2*k)*.55 + k*.45; tall = H > W; back = 22.8 if tall else 15.2; turn = 3.4*GAP if tall else 5.2*GAP; y0 = -EYE if not tall else -27
    y = y0 + (SY - back - y0)*e_; near = min(1, max(0, (y + 13)/13)); near = near*near*(3 - 2*near); far = min(1, max(0, (y - turn)/(SY - back - turn))); far = far*far*(3 - 2*far)
    cam.sensor_fit = 'HORIZONTAL' if not tall else 'VERTICAL'; cam.sensor_width = cam.sensor_height = 36; cam.lens = 20 + 4*near if not tall else 24
    z = 2.1 + 1.5*far; rise = (.235 if not tall else .185)*(1 - near) + .08*near*(1 - far) + ((5.15 - z)/back)*far
    co.location = (0, y, z); co.rotation_euler = (math.pi/2, 0, 0); cam.shift_y = rise*cam.lens/36
    cam.dof.use_dof = far > 0; cam.dof.focus_distance = SY - y; cam.dof.aperture_fstop = .55/max(far, .02)     # the crowd softens as the screen takes over

scene.render.engine = 'CYCLES'; prefs = bpy.context.preferences.addons['cycles'].preferences; prefs.compute_device_type = 'OPTIX'; prefs.get_devices()
for d in prefs.devices: d.use = d.type == 'OPTIX'
c = scene.cycles; c.device = 'GPU'; c.samples = args.samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .015; c.use_denoising = True; c.sample_clamp_indirect = 8; c.max_bounces = 8
r = scene.render; r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGB'; r.use_persistent_data = True
scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast'; scene.view_settings.exposure = .25
for f in (range(int(args.frames.split('-')[0]), int(args.frames.split('-')[1]) + 1) if '-' in args.frames else [int(x) for x in args.frames.split(',')]):
    pose(f); r.filepath = os.path.join(args.out, f'{f:03d}.png'); bpy.ops.render.render(write_still=True)
