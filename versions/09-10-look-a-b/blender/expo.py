# TAKSH as a walk-in exhibition: seven tall columns printed with real photographs, giant letters on a sunlit floor.
# blender -b --factory-startup -P expo.py -- --out DIR --view front|low|over --size 1920x1080 [--samples 128]
# title.ttf and photos/1-vision.jpg ... 7-impact.jpg (2:1) must sit next to this file.
import argparse, glob, math, os, sys
import bpy
from mathutils import Vector

ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True); ap.add_argument('--view', default='front'); ap.add_argument('--size', default='1920x1080'); ap.add_argument('--samples', type=int, default=128); ap.add_argument('--frames', default='')   # --view flight --frames 1-48
args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
W, H = map(int, args.size.split('x')); HERE = os.path.dirname(os.path.abspath(__file__))
bpy.ops.wm.read_factory_settings(use_empty=True); scene = bpy.context.scene
lin = lambda h: tuple(((c/12.92) if c <= .04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2], 16)/255 for i in (0, 2, 4)))
def add(name, data, loc=(0, 0, 0)):
    o = bpy.data.objects.new(name, data); o.location = loc; scene.collection.objects.link(o); return o
def solid(name, color, rough=.4, coat=0, metallic=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF'].inputs
    b['Base Color'].default_value = (*lin(color), 1); b['Roughness'].default_value = rough; b['Coat Weight'].default_value = coat; b['Coat Roughness'].default_value = .04; b['Metallic'].default_value = metallic; return m
def box(name, size, loc, mat, bevel=.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc); o = bpy.context.object; o.name = name; o.scale = size; bpy.ops.object.transform_apply(location=False, scale=True)
    if bevel: m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = 3
    o.data.materials.append(mat); return o

# Floor: polished concrete, faintly uneven.
f = solid('floor', 'D9E4E9', .16); t = f.node_tree; b = t.nodes['Principled BSDF'].inputs
n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .55; n.inputs['Detail'].default_value = 9; n.inputs['Roughness'].default_value = .62
co = t.nodes.new('ShaderNodeTexCoord'); t.links.new(co.outputs['Object'], n.inputs['Vector'])
r = t.nodes.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .3; r.inputs['From Max'].default_value = .7; r.inputs['To Min'].default_value = .09; r.inputs['To Max'].default_value = .30; t.links.new(n.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], b['Roughness'])
c = t.nodes.new('ShaderNodeValToRGB'); c.color_ramp.elements[0].position = .3; c.color_ramp.elements[1].position = .72; c.color_ramp.elements[0].color = (*lin('9DB6C4'), 1); c.color_ramp.elements[1].color = (*lin('BCD0DA'), 1); t.links.new(n.outputs[0], c.inputs[0]); t.links.new(c.outputs[0], b['Base Color'])
box('floor', (60, 60, .2), (0, 10, -.1), f, 0)
WALL = solid('wall', 'D2E3EB', .75); STEEL = solid('steel', '2B468B', .35)
box('back', (60, .4, 16), (0, 12, 8), WALL, 0); box('left', (.4, 40, 16), (-17, 0, 8), WALL, 0); box('right', (.4, 40, 16), (24, 0, 8), WALL, 0)
for k in range(9): box('beam', (.35, 40, .7), (-16 + 4*k, 0, 12.2), WALL, 0)   # their shadows cross the floor and columns
for k in range(4): box('cross', (40, .35, .5), (0, -9 + 6*k, 12.9), WALL, 0)

# Columns: a different crop of the photograph on the front and on the side.
FOCUS = [.47, .33, .37, .55, .80, .56, .53]; SIDES = ['2B468B', 'C2A060', '132B45', '368B9E', '132B45', 'C2A060', '2B468B']
def printed(path, focus, w, h):
    m = solid('print', 'FFFFFF', .42, .25); t = m.node_tree; img = t.nodes.new('ShaderNodeTexImage'); img.image = bpy.data.images.load(path); img.interpolation = 'Cubic'; img.extension = 'EXTEND'
    uv = t.nodes.new('ShaderNodeUVMap'); mp = t.nodes.new('ShaderNodeMapping'); s = min(1, w/h/2); mp.inputs['Scale'].default_value = (s, min(1, 2*h/w) if s == 1 else 1, 1); mp.inputs['Location'].default_value = (max(0, min(1 - s, focus - s/2)), 0, 0)
    t.links.new(uv.outputs[0], mp.inputs[0]); t.links.new(mp.outputs[0], img.inputs[0]); t.links.new(img.outputs[0], t.nodes['Principled BSDF'].inputs['Base Color']); return m
photos = sorted(glob.glob(os.path.join(HERE, 'photos', '*.jpg'))); assert len(photos) == 7
SPOT = [(-8.9, .2), (-6.0, 2.2), (-3.1, .7), (-.1, 2.9), (3.0, .9), (6.1, 2.6), (9.3, .6)]
for i, ((x, y), p) in enumerate(zip(SPOT, photos)):
    w, h = 2.25, 3.4 + 1.0*i
    o = box(f'pillar{i+1}', (w, w, h), (x, y, h/2 + .06), WALL, 0); o.rotation_euler[2] = math.radians([-14, 9, -8, 12, -10, 8, 14][i])
    front, side = printed(p, FOCUS[i], w, h), solid('side', SIDES[i], .38)
    o.data.materials.clear(); o.data.materials.append(front); o.data.materials.append(side); o.data.materials.append(side)
    uv = o.data.uv_layers[0]
    for f_ in o.data.polygons:
        nx, ny, nz = f_.normal; f_.material_index = 2 if abs(nz) > .5 else (1 if abs(nx) > .5 else 0)
        for li in f_.loop_indices:
            v = o.data.vertices[o.data.loops[li].vertex_index].co; u = (v.x*-ny if abs(ny) > .5 else v.y*nx)/w + .5; uv.data[li].uv = (u, v.z/h + .5)
    box('plinth', (w - .14, w - .14, .08), (x, y, .03), solid('dark', '132B45', .5), 0).rotation_euler[2] = o.rotation_euler[2]

cu = bpy.data.curves.new('taksh', 'FONT'); cu.body = 'TAKSH'; cu.font = bpy.data.fonts.load(os.path.join(HERE, 'title.ttf')); cu.size = 3.7; cu.extrude = .3; cu.bevel_depth = .025; cu.bevel_resolution = 4; cu.align_x = 'CENTER'; cu.resolution_u = 24; cu.space_character = 1.04
cu.materials.append(solid('letters', '0C1E34', .3)); o = add('TAKSH', cu, (0, -3.6, 0)); o.rotation_euler[0] = math.pi/2
bpy.context.view_layer.update(); zs = [(o.matrix_world @ Vector(v)).z for v in o.bound_box]; o.location.z -= min(zs)

sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 6.2; sun.angle = math.radians(.6); sun.color = (1, .93, .82); s = add('sun', sun); s.rotation_euler = (Vector((0, 0, 0)) - Vector((-8, -7, 10))).to_track_quat('-Z', 'Y').to_euler()
world = bpy.data.worlds.new('w'); scene.world = world; world.use_nodes = True; bg = world.node_tree.nodes['Background']; bg.inputs[0].default_value = (*lin('CFE2EE'), 1); bg.inputs[1].default_value = .8

cam = bpy.data.cameras.new('cam'); co = add('cam', cam); scene.camera = co; cam.sensor_fit = 'HORIZONTAL'
VIEWS = {'front': ((-1.5, -23, 2.6), (.3, 0, 4.3), 35), 'low': ((-7.5, -13.5, 1.1), (1.2, 0, 4.4), 24), 'over': ((-9.5, -18.5, 10.5), (.6, .2, 3.5), 30),
         'tall': ((-12.5, -22, 10.8), (.35, .1, 3.2), 19)}
def aim(loc, look, lens):
    co.location = loc; co.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); cam.lens = lens
    cam.dof.focus_distance = (Vector((0, -1, 2)) - Vector(loc)).length
cam.dof.use_dof = True; cam.dof.aperture_fstop = 4
if H > W: cam.sensor_fit = 'VERTICAL'

scene.render.engine = 'CYCLES'; prefs = bpy.context.preferences.addons['cycles'].preferences; prefs.compute_device_type = 'OPTIX'; prefs.get_devices()
for d in prefs.devices: d.use = d.type == 'OPTIX'
c = scene.cycles; c.device = 'GPU'; c.samples = args.samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .012; c.use_denoising = True; c.sample_clamp_indirect = 10
r = scene.render; r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGB'
scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - High Contrast'; scene.view_settings.exposure = .1
if args.frames:   # one move, from between the letters up to the 'over' view, slowing to a stop
    a, z = map(int, args.frames.split('-')); LAST = 60; r.use_persistent_data = True
    A, B = VIEWS['low'], VIEWS['over']
    for f in range(a, z + 1):
        t = (f - 1)/(LAST - 1); k = 1 - (1 - t)**2.6; mix = lambda u, v: tuple(x + (y - x)*k for x, y in zip(u, v))
        aim(mix(A[0], B[0]), mix(A[1], B[1]), A[2] + (B[2] - A[2])*k); r.filepath = os.path.join(args.out, f'{f:02d}.png'); bpy.ops.render.render(write_still=True)
else:
    aim(*VIEWS[args.view]); r.filepath = os.path.join(args.out, '01.png'); bpy.ops.render.render(write_still=True)
