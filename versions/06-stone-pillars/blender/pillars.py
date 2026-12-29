# The seven pillars of TAKSH rising out of cloud, rendered as layers so that each pillar can move on the page.
# blender -b --factory-startup -P pillars.py -- --out DIR --size 1920x1080 --layers all|back,front,1,2,..,7 [--samples 128]
# title.ttf (Cinzel Decorative) must sit next to this file. Its lowercase letters are plain capitals.
import argparse, math, os, sys
import bpy
from mathutils import Vector

ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True); ap.add_argument('--size', default='1920x1080'); ap.add_argument('--layers', default='all'); ap.add_argument('--samples', type=int, default=128)
args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
W, H = map(int, args.size.split('x')); TALL = H > W
HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

NAMES = ['vision', 'innovation', 'enterprise', 'leadership', 'capital', 'collaboration', 'impact']
SHADES = ['1E6275', '2B7B8E', '3F94A2', '5BAAB3', '7FC0C4', 'A9D5D5', 'D4E6DF']
TOPS = [3.1, 3.9, 4.6, 5.3, 6.15, 7.05, 8.0] if not TALL else [4.4, 5.3, 6.2, 7.2, 8.3, 9.5, 10.8]
STEP = 1.72 if not TALL else 1.16
lin = lambda h: tuple(((c/12.92) if c <= .04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2], 16)/255 for i in (0, 2, 4)))
link = lambda t, *pairs: [t.links.new(a, b) for a, b in pairs]
def add(name, data, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, data); o.location = loc; scene.collection.objects.link(o); return o

def stone(shade):
    m = bpy.data.materials.new('stone'); m.use_nodes = True; t = m.node_tree; n = t.nodes; b = n['Principled BSDF']
    c = lin(shade); co = n.new('ShaderNodeTexCoord'); obj = n.new('ShaderNodeObjectInfo')
    shift = n.new('ShaderNodeVectorMath'); shift.operation = 'ADD'; far = n.new('ShaderNodeVectorMath'); far.operation = 'SCALE'; far.inputs[0].default_value = (37, 11, 53)
    cloud = n.new('ShaderNodeTexNoise'); cloud.inputs['Scale'].default_value = .9; cloud.inputs['Detail'].default_value = 9; cloud.inputs['Roughness'].default_value = .62; cloud.inputs['Distortion'].default_value = 1.4
    vein = n.new('ShaderNodeTexNoise'); vein.inputs['Scale'].default_value = .55; vein.inputs['Detail'].default_value = 7; vein.inputs['Distortion'].default_value = 2.6
    grain = n.new('ShaderNodeTexNoise'); grain.inputs['Scale'].default_value = 34; grain.inputs['Detail'].default_value = 6; grain.inputs['Roughness'].default_value = .7
    r1 = n.new('ShaderNodeValToRGB'); e = r1.color_ramp.elements; e[0].position = .3; e[1].position = .72
    e[0].color = (*[v*.66 for v in c], 1); e[1].color = (*[min(1, v*1.06 + .01) for v in c], 1)
    r2 = n.new('ShaderNodeValToRGB'); e = r2.color_ramp.elements; e[0].position = .47; e[0].color = (0, 0, 0, 1); e[1].position = .53; e[1].color = (0, 0, 0, 1); k = e.new(.5); k.color = (1, 1, 1, 1)
    vm = n.new('ShaderNodeMix'); vm.data_type = 'RGBA'; vm.inputs[7].default_value = (*[min(1, v*.7 + .22) for v in c], 1)
    va = n.new('ShaderNodeMath'); va.operation = 'MULTIPLY'; va.inputs[1].default_value = .16
    rough = n.new('ShaderNodeMapRange'); rough.inputs['To Min'].default_value = .3; rough.inputs['To Max'].default_value = .62
    bump = n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = .16; bump.inputs['Distance'].default_value = .02
    link(t, (obj.outputs['Random'], far.inputs['Scale']), (co.outputs['Object'], shift.inputs[0]), (far.outputs[0], shift.inputs[1]),
         (shift.outputs[0], cloud.inputs['Vector']), (shift.outputs[0], vein.inputs['Vector']), (shift.outputs[0], grain.inputs['Vector']),
         (cloud.outputs[0], r1.inputs[0]), (vein.outputs[0], r2.inputs[0]), (r2.outputs[0], va.inputs[0]), (va.outputs[0], vm.inputs[0]), (r1.outputs[0], vm.inputs[6]), (vm.outputs[2], b.inputs['Base Color']),
         (cloud.outputs[0], rough.inputs[0]), (rough.outputs[0], b.inputs['Roughness']), (grain.outputs[0], bump.inputs['Height']), (bump.outputs[0], b.inputs['Normal']))
    b.inputs['Specular IOR Level'].default_value = .5; b.inputs['Coat Weight'].default_value = .18; b.inputs['Coat Roughness'].default_value = .22
    return m

def brass(color, rough):
    m = bpy.data.materials.new('brass'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF'].inputs
    b['Base Color'].default_value = (*lin(color), 1); b['Metallic'].default_value = 1; b['Roughness'].default_value = rough; return m
GOLD, BRONZE = brass('F0CF86', .24), brass('8A6426', .3)

# One pillar: a flat face for the name, fluted on the other sides, with a step below the top.
def section(s, flute):
    h, pts = .5*s, []
    for side in range(4):
        a = side*math.pi/2; line = [(-h + .07*s, -h)]
        if side:   # five flutes
            w = (2*h - .24*s)/5
            for k in range(5):
                x0 = -h + .12*s + k*w
                line += [(x0 + w*(.08 + .84*j/10), -h + flute*math.sin(math.pi*j/10)) for j in range(11)]
        line.append((h - .07*s, -h))
        pts += [(x*math.cos(a) - y*math.sin(a), x*math.sin(a) + y*math.cos(a)) for x, y in line]
    return pts
def shaft(i):
    rings = [(-9, 1, .05), (TOPS[i] - .62, 1, .05), (TOPS[i] - .5, 1, 0), (TOPS[i] - .34, 1, 0), (TOPS[i] - .34, .985, 0), (TOPS[i] - .30, .985, 0), (TOPS[i] - .30, 1, 0), (TOPS[i], 1, 0)]
    v, f = [], []
    for z, s, fl in rings: v += [(x, y, z) for x, y in section(s, fl)]
    n = len(section(1, 0))
    for r in range(len(rings) - 1):
        f += [(r*n + k, r*n + (k+1) % n, (r+1)*n + (k+1) % n, (r+1)*n + k) for k in range(n)]
    f.append(tuple((len(rings)-1)*n + k for k in range(n)))
    me = bpy.data.meshes.new('shaft'); me.from_pydata(v, [], f); me.materials.append(stone(SHADES[i])); me.materials.append(GOLD); o = add('shaft', me)
    for p in me.polygons: p.material_index = int(4*n <= p.index < 5*n)   # the reveal below the top is brass
    m = o.modifiers.new('b', 'BEVEL'); m.width = .022; m.segments = 3; m.limit_method = 'ANGLE'; m.angle_limit = math.radians(40)
    return o
def name(i):
    cu = bpy.data.curves.new('name', 'FONT'); cu.body = NAMES[i]; cu.font = bpy.data.fonts.load(os.path.join(HERE, 'title.ttf'), check_existing=True)
    cu.size = .43 if not TALL else .47; cu.extrude = .012; cu.bevel_depth = .007; cu.bevel_resolution = 2; cu.space_character = 1.12; cu.align_x = 'RIGHT'; cu.align_y = 'CENTER'
    cu.materials.append(GOLD if i < 4 else BRONZE); o = add('name', cu, (0, -.512, TOPS[i] - .60)); o.rotation_euler = (math.pi/2, -math.pi/2, 0); return o

pillars = []
for i in range(7):
    root = add(f'pillar{i+1}', None, ((i - 3)*STEP, (3 - i)*.32, 0)); root.rotation_euler[2] = math.radians(17)
    parts = [shaft(i), name(i)]
    for p in parts: p.parent = root
    pillars.append(parts)

# A sea of cloud: noise that thins out with height.
def cloud(label, y0, y1, level, puff, scale, density):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.name = label
    o.scale = (90 if y1 > 5 else 34, y1 - y0, 9); o.location = (0, (y0 + y1)/2, level - 2.5); bpy.ops.object.transform_apply(scale=True, location=True)
    m = bpy.data.materials.new(label); m.use_nodes = True; t = m.node_tree; n = t.nodes; n.remove(n['Principled BSDF'])
    v = n.new('ShaderNodeVolumePrincipled'); v.inputs['Color'].default_value = (1, 1, 1, 1); v.inputs['Anisotropy'].default_value = .25
    co = n.new('ShaderNodeTexCoord'); no = n.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = scale; no.inputs['Detail'].default_value = 7; no.inputs['Roughness'].default_value = .56; no.inputs['Distortion'].default_value = .25
    sep = n.new('ShaderNodeSeparateXYZ'); drop = n.new('ShaderNodeMapRange'); drop.inputs['From Min'].default_value = level - puff; drop.inputs['From Max'].default_value = level + puff
    sub = n.new('ShaderNodeMath'); sub.operation = 'SUBTRACT'; edge = n.new('ShaderNodeMapRange'); edge.inputs['From Min'].default_value = -.08; edge.inputs['From Max'].default_value = .10; edge.inputs['To Max'].default_value = density
    big = n.new('ShaderNodeMapRange'); big.inputs['From Min'].default_value = .32; big.inputs['From Max'].default_value = .68
    link(t, (co.outputs['Object'], no.inputs['Vector']), (co.outputs['Object'], sep.inputs[0]), (sep.outputs['Z'], drop.inputs[0]), (no.outputs[0], big.inputs[0]), (big.outputs[0], sub.inputs[0]), (drop.outputs[0], sub.inputs[1]),
         (sub.outputs[0], edge.inputs[0]), (edge.outputs[0], v.inputs['Density']), (v.outputs[0], n['Material Output'].inputs['Volume']))
    o.data.materials.clear(); o.data.materials.append(m); return o
back = cloud('back', 2.6, 46, 1.1, 1.7, .34, 1.6)
front = cloud('front', -5.2, -1.75, .35 if not TALL else .75, 1.15, .62, 3.4)

sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 3.9; sun.angle = math.radians(1.6); sun.color = (1, .86, .69)
add('sun', sun).rotation_euler = (Vector((0, 0, 0)) - Vector((-8, -6, 5))).to_track_quat('-Z', 'Y').to_euler()
world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True; t = world.node_tree; n = t.nodes
co = n.new('ShaderNodeTexCoord'); sep = n.new('ShaderNodeSeparateXYZ'); ramp = n.new('ShaderNodeValToRGB'); e = ramp.color_ramp.elements
e[0].position = 0; e[0].color = (*lin('F3F7F9'), 1); e[1].position = 1; e[1].color = (*lin('86B4D9'), 1)
for p, c in ((.10, 'E3EEF4'), (.28, 'CADFED'), (.5, 'B2D0E6')): k = e.new(p); k.color = (*lin(c), 1)
link(t, (co.outputs['Generated'], sep.inputs[0]), (sep.outputs['Z'], ramp.inputs[0]), (ramp.outputs[0], n['Background'].inputs['Color']))

cam = bpy.data.cameras.new('cam'); co = add('cam', cam); scene.camera = co; cam.sensor_fit = 'HORIZONTAL'
if TALL: cam.lens = 66; co.location = (0, -17, 3.4); cam.shift_y = .64
else: cam.lens = 43; co.location = (-.7, -18.6, 3.0); cam.shift_y = .092
co.rotation_euler = (math.pi/2, 0, 0)

scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
for kind in ('OPTIX', 'METAL'):
    try: prefs.compute_device_type = kind
    except TypeError: continue
    prefs.get_devices()
    for d in prefs.devices: d.use = d.type == kind
    break
c = scene.cycles; c.device = 'GPU'; c.samples = args.samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .015
c.use_denoising = True; c.max_bounces = 32; c.volume_bounces = 32; c.sample_clamp_indirect = 8
r = scene.render; r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100; r.use_persistent_data = True; r.image_settings.file_format = 'PNG'
scene.view_settings.view_transform = 'Khronos PBR Neutral'
for layer in args.layers.split(','):
    one = layer.isdigit(); whole = layer == 'all'
    r.film_transparent = one or layer == 'front'; r.image_settings.color_mode = 'RGBA' if r.film_transparent else 'RGB'
    back.hide_render = one or layer == 'front'; front.hide_render = not (whole or layer == 'front')
    for i, parts in enumerate(pillars):   # the others stay, unseen, for their shadows and reflections
        for p in parts: p.visible_camera = whole or layer == str(i + 1); p.hide_render = layer in ('back', 'front')
    r.filepath = os.path.join(args.out, f'{layer}.png'); bpy.ops.render.render(write_still=True)
