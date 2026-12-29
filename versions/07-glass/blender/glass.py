# The seven pillars of TAKSH as glass, in a pale studio.
# blender -b --factory-startup -P glass.py -- --out DIR --look spiral|line --size 1920x1080 --frames 1-49 [--samples 128]
# title.ttf (Cinzel Decorative) must sit next to this file.
import argparse, math, os, sys
import bpy
from mathutils import Vector

ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True); ap.add_argument('--look', default='spiral'); ap.add_argument('--size', default='1920x1080'); ap.add_argument('--frames', default='1'); ap.add_argument('--samples', type=int, default=128)
args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
W, H = map(int, args.size.split('x')); LAST = 49
HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True); scene = bpy.context.scene
lin = lambda h: tuple(((c/12.92) if c <= .04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2], 16)/255 for i in (0, 2, 4)))
TINTS = [(.03, .47, .64), (.05, .57, .72), (.08, .65, .77), (.11, .71, .81), (.15, .76, .85), (.22, .82, .88), (.36, .88, .92)]   # what each glass lets through
def add(name, data, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, data); o.location = loc; scene.collection.objects.link(o); return o
def solid(name, color, metallic=0, rough=.4, coat=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF'].inputs
    b['Base Color'].default_value = (*lin(color), 1); b['Metallic'].default_value = metallic; b['Roughness'].default_value = rough; b['Coat Weight'].default_value = coat; b['Coat Roughness'].default_value = .05
    return m
def glass(i):   # clear at the surface, coloured by depth
    m = bpy.data.materials.new(f'glass{i}'); m.use_nodes = True; t = m.node_tree; b = t.nodes['Principled BSDF'].inputs
    b['Base Color'].default_value = (1, 1, 1, 1); b['Transmission Weight'].default_value = 1; b['Roughness'].default_value = .015; b['IOR'].default_value = 1.46
    v = t.nodes.new('ShaderNodeVolumeAbsorption'); v.inputs['Color'].default_value = (*TINTS[i], 1); v.inputs['Density'].default_value = [1.9, 1.65, 1.4, 1.15, .9, .68, .42][i]
    t.links.new(v.outputs[0], t.nodes['Material Output'].inputs['Volume']); return m
GOLD, INK = solid('gold', 'E2BC72', 1, .16), solid('ink', '132B45', 0, .22, 1)

def pillar(i, height, w=.92, d=.92, base=0):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.name = f'pillar{i+1}'; o.scale = (w, d, height); o.location = (0, 0, height/2 + base); bpy.ops.object.transform_apply(location=True, scale=True)
    m = o.modifiers.new('b', 'BEVEL'); m.width = .055; m.segments = 6; m.harden_normals = True
    for p in o.data.polygons: p.use_smooth = True
    o.data.materials.append(glass(i)); return o

rig = add('rig', None)
if args.look == 'spiral':
    for i in range(7):
        a = math.radians(-90 - i*360/7); r = 1.72
        o = pillar(i, 1.15 + .62*i, .95, .95); o.location = (r*math.cos(a), r*math.sin(a), .012); o.rotation_euler[2] = a; o.parent = rig
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=.62, location=(0, 0, .632)); s = bpy.context.object; s.data.materials.append(GOLD); s.parent = rig
    # Teal glass turns gold green, so the ball is redder to light that has passed through a pillar.
    t = GOLD.node_tree; n = t.nodes; g = n.new('ShaderNodeBsdfGlossy'); g.inputs['Color'].default_value = (2.3, .62, .16, 1); g.inputs['Roughness'].default_value = .16; mix = n.new('ShaderNodeMixShader'); path = n.new('ShaderNodeLightPath')
    for a, b in ((path.outputs['Is Transmission Ray'], mix.inputs[0]), (n['Principled BSDF'].outputs[0], mix.inputs[1]), (g.outputs[0], mix.inputs[2]), (mix.outputs[0], n['Material Output'].inputs['Surface'])): t.links.new(a, b)
    for p in s.data.polygons: p.use_smooth = True
else:
    for i in range(7):
        o = pillar(i, 1.3 + .5*i, .82, .62); o.location = ((i - 3)*1.42, -1.25, .012); o.rotation_euler[2] = math.radians(16); o.parent = rig
    cu = bpy.data.curves.new('taksh', 'FONT'); cu.body = 'TAKSH'; cu.font = bpy.data.fonts.load(os.path.join(HERE, 'title.ttf')); cu.size = 3.3; cu.extrude = .22; cu.bevel_depth = .03; cu.bevel_resolution = 5; cu.align_x = 'CENTER'; cu.resolution_u = 24
    cu.materials.append(INK); add('TAKSH', cu, (0, .9, .62)).rotation_euler[0] = math.pi/2

# Studio: one pale sheet, floor and wall.
prof = [(-60, 0), (9, 0)] + [(9 + 9*math.sin(a), 9 - 9*math.cos(a)) for a in [math.pi/2*k/32 for k in range(1, 33)]] + [(18, 60)]
me = bpy.data.meshes.new('sweep'); me.from_pydata([(s*90, y, z) for y, z in prof for s in (-1, 1)], [], [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(len(prof)-1)])
for p in me.polygons: p.use_smooth = True
me.materials.append(solid('sheet', 'F1F6F8', 0, .6)); add("sweep", me)
def area(loc, target, w, h, power, color=(1, 1, 1)):
    l = bpy.data.lights.new('soft', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y, l.energy, l.color = w, h, power, color
    o = add('soft', l, loc); o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); return o
area((-7, 5, 9), (0, 0, 1.5), 3.2, 3.2, 1500, (1, .95, .87))     # from behind, so light falls through the glass towards us
area((0, 6, 16), (0, 14, 3), 26, 6, 1500)
area((8, -4, 7), (0, 0, 2), 2, 8, 500, (.86, .94, 1))
area((-10, -7, 5), (0, 0, 2), 1.4, 9, 420)
world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True; world.node_tree.nodes['Background'].inputs[0].default_value = (*lin('DCE9F0'), 1); world.node_tree.nodes['Background'].inputs[1].default_value = .85

cam = bpy.data.cameras.new('cam'); co = add('cam', cam); scene.camera = co; cam.sensor_fit = 'HORIZONTAL'
tall = H > W
if args.look == 'spiral':
    cam.lens = 62; look = Vector((0, 0, 2.1)); co.location = (0, -21, 8.2)
    cam.lens = 69 if not tall else 118; cam.shift_x = -.16 if not tall else 0; cam.shift_y = 0 if not tall else .07
else: cam.lens = 52; look = Vector((0, 0, 1.75)); co.location = (0, -16.5, 2.9)
co.rotation_euler = (look - co.location).to_track_quat('-Z', 'Y').to_euler()

scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
for kind in ('OPTIX', 'METAL'):
    try: prefs.compute_device_type = kind
    except TypeError: continue
    prefs.get_devices()
    for d in prefs.devices: d.use = d.type == kind
    break
c = scene.cycles; c.device = 'GPU'; c.samples = args.samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .012; c.use_denoising = True
c.max_bounces = 24; c.transmission_bounces = 24; c.glossy_bounces = 10; c.sample_clamp_indirect = 12; c.caustics_refractive = True; c.blur_glossy = .6
r = scene.render; r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100; r.use_persistent_data = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGB'
scene.view_settings.view_transform = 'Khronos PBR Neutral'
a, _, z = args.frames.partition('-')
for f in range(int(a), int(z or a) + 1):
    rig.rotation_euler[2] = math.radians(360*(f - 1)/LAST) if args.look == 'spiral' else 0
    if args.look == 'spiral':   # how red, by the pillar in front
        k = (f - 1)/7 % 7; reds = [2.3, 2.3, 2.2, 2, 1.75, 1.35, 1.02]; i = int(k); g.inputs['Color'].default_value[0] = reds[i] + (reds[(i + 1) % 7] - reds[i])*(k - i)
    r.filepath = os.path.join(args.out, f'{f:02d}.png'); bpy.ops.render.render(write_still=True)
