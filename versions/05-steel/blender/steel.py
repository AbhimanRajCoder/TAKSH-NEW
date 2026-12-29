# TAKSH in polished steel in a red studio.
# blender -b --factory-startup -P steel.py -- --out DIR --size 1920x980 --frames 1-25 [--samples 160]
# title.ttf (Cinzel Decorative Black) must sit next to this file. The camera swings from -SWING to +SWING degrees over the frames.
import argparse, math, os, sys
import bpy
from mathutils import Vector

ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True)
ap.add_argument('--size', default='1920x980')
ap.add_argument('--frames', default='21')
ap.add_argument('--samples', type=int, default=160)
args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
W, H = map(int, args.size.split('x'))
TALL, LAST, SWING = H > W, 25, 8
HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def material(name, color, metallic, rough, shine=.5):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF'].inputs
    b['Base Color'].default_value = (*color, 1); b['Metallic'].default_value = metallic; b['Roughness'].default_value = rough
    b['Specular IOR Level'].default_value = shine
    return m
polished = material('polished', (.93, .94, .96), 1, .045)
brushed = material('brushed', (.86, .88, .91), 1, .07)
red = material('red', (.74, .0025, .010), 0, .16, .32)
# The floor mirrors a fixed small share at every angle, so words printed over it stay readable.
t = red.node_tree; g = t.nodes.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .13
d = t.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs['Color'].default_value = (.74, .0025, .010, 1)
mix = t.nodes.new('ShaderNodeMixShader'); mix.inputs[0].default_value = .055
t.links.new(d.outputs[0], mix.inputs[1]); t.links.new(g.outputs[0], mix.inputs[2]); t.links.new(mix.outputs[0], t.nodes['Material Output'].inputs['Surface'])
wall = material('wall', (.74, .0025, .010), 0, .9, 0)
block = material('block', (.74, .0025, .010), 0, .3, .2)

# Fine vertical brushing, and a slight unevenness so that the flat faces do not look computed.
t = brushed.node_tree; n = t.nodes; b = n['Principled BSDF']
co = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.2, 1, 260)
grain = n.new('ShaderNodeTexNoise'); grain.inputs['Scale'].default_value = 3; grain.inputs['Detail'].default_value = 4
wave = n.new('ShaderNodeTexNoise'); wave.inputs['Scale'].default_value = .5; wave.inputs['Detail'].default_value = 0
b1 = n.new('ShaderNodeBump'); b1.inputs['Strength'].default_value = .05; b1.inputs['Distance'].default_value = .02
b2 = n.new('ShaderNodeBump'); b2.inputs['Strength'].default_value = .10; b2.inputs['Distance'].default_value = .12
for a, c in ((co.outputs['Object'], mp.inputs['Vector']), (mp.outputs[0], grain.inputs['Vector']), (co.outputs['Object'], wave.inputs['Vector']),
             (grain.outputs[0], b1.inputs['Height']), (wave.outputs[0], b2.inputs['Height']), (b1.outputs[0], b2.inputs['Normal']), (b2.outputs[0], b.inputs['Normal'])): t.links.new(a, c)

def add(name, data, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, data); o.location = loc; scene.collection.objects.link(o); return o

def box(x, w, z0, z1, y, d):
    me = bpy.data.meshes.new('block')
    v = [(sx*w/2, sy*d/2, z) for z in (z0, z1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    me.from_pydata(v, [], [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); me.materials.append(block)
    o = add('block', me, (x, y, 0)); m = o.modifiers.new('b', 'BEVEL'); m.width = .035; m.segments = 4; m.harden_normals = True
    for p in me.polygons: p.use_smooth = True
    return o

# The whole word as one piece, so the overlaps drawn into the font stay. It hangs just above the floor.
cu = bpy.data.curves.new('taksh', 'FONT'); cu.body = 'TAKSH'; cu.font = bpy.data.fonts.load(os.path.join(HERE, 'title.ttf'))
cu.size = 3.4; cu.extrude = .30; cu.bevel_depth = .05; cu.bevel_resolution = 6; cu.offset = -.025; cu.resolution_u = 24
probe = add('probe', cu); bpy.context.view_layer.update()
me = bpy.data.meshes.new_from_object(probe.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(probe)
me.materials.clear(); me.materials.append(polished); me.materials.append(brushed)
for p in me.polygons:
    p.material_index = 1 if abs(p.normal.z) > .999 else 0
    p.use_smooth = p.material_index == 0
xs, ys = [v.co.x for v in me.vertices], [v.co.y for v in me.vertices]
total = max(xs) - min(xs)
add('TAKSH', me, (-(max(xs)+min(xs))/2, 0, .32 - min(ys))).rotation_euler = (math.pi/2, 0, 0)

# Red blocks rising to the right behind it.
for x, w, h, y, d in ((-7.6, 2.6, .5, 3.6, 2.4), (-4.9, 2.6, 1.0, 4.4, 2.4), (-2.2, 2.6, 1.6, 3.8, 2.4), (.5, 2.6, 2.4, 4.6, 2.4), (3.2, 2.6, 3.3, 4.0, 2.4), (5.9, 2.6, 4.4, 4.8, 2.4), (8.6, 2.6, 5.8, 4.2, 2.4)):
    box(x, w, -.5, h, y, d)

# Studio: a floor that curves up into the back wall.
prof = [(-40, 0), (9, 0)] + [(9 + 7*math.sin(a), 7 - 7*math.cos(a)) for a in [math.pi/2*k/24 for k in range(1, 25)]] + [(16, 40)]
me = bpy.data.meshes.new('sweep')
me.from_pydata([(s*60, y, z) for y, z in prof for s in (-1, 1)], [], [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(len(prof)-1)])
for p in me.polygons: p.use_smooth = True
me.materials.append(red); me.materials.append(wall); add('sweep', me)
for p in me.polygons: p.material_index = int(p.index > 0)
for px, py, rad in ((total/2 - .5, -2.1, .36), (-total/2 + 1.1, -1.9, .2)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=rad, location=(px, py, rad)); s = bpy.context.object; s.data.materials.append(polished)
    for p in s.data.polygons: p.use_smooth = True

def area(loc, target, w, h, power, color=(1, 1, 1)):
    l = bpy.data.lights.new('soft', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y, l.energy, l.color = w, h, power, color
    o = add('soft', l, loc); o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
area((-7, -6, 9), (0, 0, 1.5), 4, 4, 900)
area((8, -3, 6), (1, 0, 2), 1.2, 7, 130, (.86, .93, 1))
area((0, 5, 11), (0, 3, 0), 16, 3, 520).visible_glossy = False   # else it shows as a pale bar on the floor
area((-15, -16, 4), (0, 0, 2), 1.5, 9, 260)

# What the steel sees behind the camera: a pale ceiling fading to a dark floor line.
world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True
t = world.node_tree; n = t.nodes
co = n.new('ShaderNodeTexCoord'); sep = n.new('ShaderNodeSeparateXYZ'); ramp = n.new('ShaderNodeValToRGB'); mr = n.new('ShaderNodeMapRange')
mr.inputs['From Min'].default_value = -.35; mr.inputs['From Max'].default_value = .75
e = ramp.color_ramp.elements; e[0].position = 0; e[0].color = (.22, .004, .008, 1); e[1].position = 1; e[1].color = (.9, .94, 1, 1)
for pos, v in ((.20, (.34, .006, .012)), (.255, (.05, .012, .016)), (.292, (.03, .034, .042)), (.305, (.92, .95, 1)), (.335, (.62, .66, .72)), (.40, (1, 1, 1)), (.55, (.22, .25, .30)), (.72, (.95, .97, 1))):
    k = e.new(pos); k.color = (*v, 1)
# Full strength in reflections only, so it does not wash out the red.
lp = n.new('ShaderNodeLightPath'); st = n.new('ShaderNodeMapRange'); st.inputs['To Min'].default_value = .12; st.inputs['To Max'].default_value = 1.0
t.links.new(lp.outputs['Is Glossy Ray'], st.inputs['Value']); t.links.new(st.outputs[0], n['Background'].inputs['Strength'])
for a, c in ((co.outputs['Generated'], sep.inputs[0]), (sep.outputs['Z'], mr.inputs['Value']), (mr.outputs[0], ramp.inputs[0]), (ramp.outputs[0], n['Background'].inputs['Color'])): t.links.new(a, c)

cam = bpy.data.cameras.new('cam'); co = add('cam', cam); scene.camera = co; cam.sensor_fit = 'HORIZONTAL'
cam.lens = 46 if TALL else 50
dist = total * (1.50 if TALL else 1.78); look = Vector((0, 0, 1.5)); height = 2.6; cam.shift_y = -.40 if TALL else -.035
cam.dof.use_dof = True; cam.dof.focus_distance = dist - .4; cam.dof.aperture_fstop = 2.8

scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
for kind in ('OPTIX', 'METAL'):
    try: prefs.compute_device_type = kind
    except TypeError: continue
    prefs.get_devices()
    for d in prefs.devices: d.use = d.type == kind
    break
c = scene.cycles; c.device = 'GPU'; c.samples = args.samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .01
c.use_denoising = True; c.max_bounces = 10; c.glossy_bounces = 8; c.sample_clamp_indirect = 8
r = scene.render; r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100; r.use_persistent_data = True; r.image_settings.file_format = 'WEBP'; r.image_settings.quality = 80; r.image_settings.color_mode = 'RGB'
scene.view_settings.view_transform = 'Standard'; scene.view_settings.exposure = 0
a, _, z = args.frames.partition('-')
for f in range(int(a), int(z or a) + 1):
    turn = math.radians(SWING * (2*(f-1)/(LAST-1) - 1))
    co.location = (dist*math.sin(turn), -dist*math.cos(turn), height)
    co.rotation_euler = (look - co.location).to_track_quat('-Z', 'Y').to_euler()
    r.filepath = os.path.join(args.out, f'{f:02d}.webp'); bpy.ops.render.render(write_still=True)
