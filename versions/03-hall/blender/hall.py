"""TAKSH: a flooded rock-cut hall that turns from sandstone into gold-seamed metal.

blender -b --factory-startup -P hall.py -- --out DIR [--frames 1-120] [--size 1600x900] [--samples 96]
Frames 1..120 are the scroll flight. --view NAME renders one of the still cameras instead.
"""
import argparse, math, os, random, sys
import bpy
from mathutils import Matrix, Vector, noise

ap = argparse.ArgumentParser()
ap.add_argument('--out', required=True)
ap.add_argument('--frames', default='1')
ap.add_argument('--size', default='1600x900')
ap.add_argument('--samples', type=int, default=96)
ap.add_argument('--view', default='')
args = ap.parse_args(sys.argv[sys.argv.index('--') + 1:])
W, H = map(int, args.size.split('x'))
PORTRAIT = H > W
LAST = 120
HERE = os.path.dirname(os.path.abspath(__file__))
random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
pi, tau = math.pi, math.tau

# ---------------------------------------------------------------- materials
class Nodes:
    def __init__(self, name):
        self.mat = bpy.data.materials.new(name)
        self.mat.use_nodes = True
        self.t = self.mat.node_tree
        self.t.nodes.clear()
        self.out = self.add('OutputMaterial')
    def add(self, kind, **kw):
        n = self.t.nodes.new('ShaderNode' + kind)
        for k, v in kw.items(): setattr(n, k, v)
        return n
    def link(self, a, b): self.t.links.new(a, b)
    def set(self, node, **kw):
        for k, v in kw.items():
            s = node.inputs[k.replace('_', ' ')]
            if hasattr(v, 'is_output'): self.link(v, s)
            else: s.default_value = v
        return node
    def math(self, op, a, b=0.0, c=0.0, clamp=False):
        n = self.add('Math', operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b, c)):
            if hasattr(v, 'is_output'): self.link(v, n.inputs[i])
            else: n.inputs[i].default_value = v
        return n.outputs[0]
    def noise(self, vec, scale, detail=6, rough=0.55):
        n = self.set(self.add('TexNoise'), Scale=scale, Detail=detail, Roughness=rough)
        self.link(vec, n.inputs['Vector'])
        return n.outputs[0]
    def ramp(self, fac, stops):
        n = self.add('ValToRGB')
        self.link(fac, n.inputs[0])
        els = n.color_ramp.elements
        while len(els) < len(stops): els.new(0.5)
        for e, (p, c) in zip(els, stops): e.position, e.color = p, (*c, 1)
        return n.outputs[0]

MARIGOLD, GOLD, ICE = (1.0, 0.43, 0.09), (0.95, 0.60, 0.24), (0.42, 0.85, 1.0)

def stone(name, evolves=True, tint=1.0):
    """Sandstone. With `evolves`, it becomes dark metal with glowing gold seams further down the hall."""
    n = Nodes(name)
    geo = n.add('NewGeometry')
    pos = geo.outputs['Position']
    big, mid, fine = n.noise(pos, 0.55, 5), n.noise(pos, 3.2, 8, 0.62), n.noise(pos, 38, 4, 0.7)
    sep = n.add('SeparateXYZ'); n.link(pos, sep.inputs[0])
    comb = n.add('CombineXYZ')
    n.link(n.math('MULTIPLY', sep.outputs['X'], 0.12), comb.inputs[0])
    n.link(n.math('MULTIPLY', sep.outputs['Y'], 0.12), comb.inputs[1])
    n.link(n.math('MULTIPLY', sep.outputs['Z'], 2.6), comb.inputs[2])
    strata = n.noise(comb.outputs[0], 1.3, 5, 0.6)
    tone = n.math('ADD', n.math('MULTIPLY', big, 0.4), n.math('ADD', n.math('MULTIPLY', mid, 0.3), n.math('MULTIPLY', strata, 0.3)))
    col = n.ramp(tone, [(0.30, (0.085*tint, 0.045*tint, 0.032*tint)), (0.44, (0.25*tint, 0.125*tint, 0.075*tint)),
                        (0.56, (0.44*tint, 0.25*tint, 0.15*tint)), (0.72, (0.62*tint, 0.42*tint, 0.27*tint))])
    ao = n.set(n.add('AmbientOcclusion', samples=6), Distance=0.35)
    grime = n.set(n.add('Mix', data_type='RGBA', blend_type='MULTIPLY'), Factor=0.85)
    n.link(col, grime.inputs[6])
    n.link(n.ramp(ao.outputs['AO'], [(0.25, (0.16, 0.11, 0.10)), (0.85, (1, 1, 1))]), grime.inputs[7])
    height = n.math('ADD', n.math('MULTIPLY', mid, 0.7), n.math('ADD', n.math('MULTIPLY', fine, 0.16), n.math('MULTIPLY', strata, 0.45)))
    bump = n.set(n.add('Bump'), Strength=0.55, Distance=0.06); n.link(height, bump.inputs['Height'])
    # Damp, darker and shinier near the waterline.
    wet = n.math('SUBTRACT', 1.0, n.math('MULTIPLY', n.math('SUBTRACT', sep.outputs['Z'], n.math('MULTIPLY', mid, 0.5)), 1.6), clamp=True)
    damp = n.set(n.add('Mix', data_type='RGBA', blend_type='MULTIPLY'))
    n.link(n.math('MULTIPLY', wet, 0.65), damp.inputs[0]); n.link(grime.outputs[2], damp.inputs[6]); damp.inputs[7].default_value = (0.3, 0.3, 0.32, 1)
    rock = n.add('BsdfPrincipled')
    n.link(damp.outputs[2], rock.inputs['Base Color'])
    n.link(n.math('SUBTRACT', 0.86, n.math('MULTIPLY', wet, 0.55)), rock.inputs['Roughness'])
    n.link(bump.outputs[0], rock.inputs['Normal'])
    if not evolves:
        n.link(rock.outputs[0], n.out.inputs[0]); return n.mat
    # How far this point has evolved: 0 stone, 1 metal.
    prog = n.math('DIVIDE', n.math('SUBTRACT', sep.outputs['Y'], 11.0), 15.0)
    evo = n.math('ADD', prog, n.math('MULTIPLY', n.math('SUBTRACT', n.noise(pos, 0.7, 1, 0.4), 0.5), 1.7))
    vor = n.set(n.add('TexVoronoi', feature='DISTANCE_TO_EDGE'), Scale=0.85)
    warp = n.set(n.add('VectorMath', operation='ADD'))
    wn = n.set(n.add('TexNoise'), Scale=1.4, Detail=1); n.link(pos, wn.inputs['Vector'])
    ws = n.add('VectorMath', operation='SCALE'); ws.inputs['Scale'].default_value = 0.22
    n.link(wn.outputs[1], ws.inputs[0]); n.link(pos, warp.inputs[0]); n.link(ws.outputs[0], warp.inputs[1]); n.link(warp.outputs[0], vor.inputs['Vector'])
    seam = n.math('LESS_THAN', vor.outputs[0], n.math('MULTIPLY', n.math('SUBTRACT', 1.0, n.math('MULTIPLY', n.math('ABSOLUTE', n.math('SUBTRACT', prog, 0.55)), 1.5), clamp=True), 0.0062))
    metal = n.set(n.add('BsdfPrincipled'), Metallic=1.0)
    n.link(n.ramp(mid, [(0.35, (0.045, 0.10, 0.13)), (0.65, (0.13, 0.22, 0.26))]), metal.inputs['Base Color'])
    n.link(n.math('ADD', 0.15, n.math('MULTIPLY', mid, 0.22)), metal.inputs['Roughness'])
    mb = n.set(n.add('Bump'), Strength=0.08, Distance=0.03); n.link(mid, mb.inputs['Height']); n.link(mb.outputs[0], metal.inputs['Normal'])
    turn = n.math('MULTIPLY', n.math('SUBTRACT', evo, 0.47), 9.0, clamp=True)
    body = n.add('MixShader'); n.link(turn, body.inputs[0]); n.link(rock.outputs[0], body.inputs[1]); n.link(metal.outputs[0], body.inputs[2])
    glow = n.set(n.add('Emission'), Color=(*MARIGOLD, 1), Strength=4.0)
    # The front where stone gives way to metal burns too.
    front = n.math('LESS_THAN', n.math('ABSOLUTE', n.math('SUBTRACT', evo, 0.49)), 0.006)
    lit = n.math('MAXIMUM', seam, front)
    final = n.add('MixShader'); n.link(lit, final.inputs[0]); n.link(body.outputs[0], final.inputs[1]); n.link(glow.outputs[0], final.inputs[2])
    n.link(final.outputs[0], n.out.inputs[0])
    return n.mat

def metal(name, color, rough=0.18):
    n = Nodes(name)
    pos = n.add('NewGeometry').outputs['Position']
    b = n.set(n.add('BsdfPrincipled'), Metallic=1.0, Base_Color=(*color, 1))
    n.link(n.math('ADD', rough, n.math('MULTIPLY', n.math('SUBTRACT', n.noise(pos, 2.5, 3, 0.5), 0.4), 0.22)), b.inputs['Roughness'])
    n.link(b.outputs[0], n.out.inputs[0]); return n.mat

def glow(name, color, strength):
    n = Nodes(name)
    n.link(n.set(n.add('Emission'), Color=(*color, 1), Strength=strength).outputs[0], n.out.inputs[0]); return n.mat

def water():
    n = Nodes('water')
    pos = n.add('NewGeometry').outputs['Position']
    b = n.set(n.add('BsdfPrincipled'), Base_Color=(0.004, 0.028, 0.034, 1), Roughness=0.025, IOR=1.33)
    a = n.set(n.add('TexNoise', noise_dimensions='4D'), Scale=1.1, Detail=3); n.link(pos, a.inputs['Vector'])
    c = n.set(n.add('TexNoise', noise_dimensions='4D'), Scale=7, Detail=2); n.link(pos, c.inputs['Vector'])
    for tex, speed in ((a, 0.8), (c, 1.6)):
        w = tex.inputs['W']; w.default_value = 0; w.keyframe_insert('default_value', frame=1)
        w.default_value = speed; w.keyframe_insert('default_value', frame=LAST)
    bump = n.set(n.add('Bump'), Strength=0.16, Distance=0.05)
    n.link(n.math('ADD', a.outputs[0], n.math('MULTIPLY', c.outputs[0], 0.12)), bump.inputs['Height']); n.link(bump.outputs[0], b.inputs['Normal'])
    n.link(b.outputs[0], n.out.inputs[0]); return n.mat

STONE, CLIFF = stone('stone'), stone('cliff', False, 0.62)
GOLDM, DARK = metal('gold', GOLD, 0.24), metal('dark', (0.07, 0.13, 0.16), 0.12)
CLAY = stone('clay', False, 0.9)
FLAME, LAMP, COLD = glow('flame', (1.0, 0.36, 0.06), 2.6 if args.view.startswith('prop-') else 26), glow('lamp', MARIGOLD, 14), glow('cold', ICE, 3.2)

# ---------------------------------------------------------------- mesh helpers
def mesh(name, verts, faces, mat, smooth=False, bevel=0.0):
    m = bpy.data.meshes.new(name); m.from_pydata(verts, [], faces); m.validate(); m.materials.append(mat)
    if smooth: m.shade_smooth()
    o = bpy.data.objects.new(name, m); scene.collection.objects.link(o)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 2; b.limit_method = 'ANGLE'
    return o

def copy(o, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    c = o.copy(); c.location, c.rotation_euler = loc, rot
    c.scale = scale if hasattr(scale, '__len__') else (scale,) * 3
    scene.collection.objects.link(c); return c

def hide(o): o.location.z = -500; return o   # parked far below as an instance source

def box(name, x, y, z, w, d, h, mat, bevel=0.025):
    v = [(x + sx*w/2, y + sy*d/2, z + sz*h/2) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)]
    return mesh(name, v, [(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)], mat, bevel=bevel)

def lathe(name, prof, mat, seg=48, flute=None, caps=True):
    """prof: [(z, r, sides, flute_depth)]; sides 4/8 give square and octagonal sections."""
    verts, faces = [], []
    for z, r, sides, fl in prof:
        for i in range(seg):
            a = i / seg * tau
            k = 1.0
            if sides:
                step = tau / sides; off = (a + step/2) % step - step/2
                k = 1 / math.cos(off)
            if fl: k *= 1 - fl * (1 - abs(math.cos(a * (flute or 12))))
            verts.append((math.cos(a)*r*k, math.sin(a)*r*k, z))
    for j in range(len(prof) - 1):
        for i in range(seg):
            a, b = j*seg + i, j*seg + (i+1) % seg
            faces.append((a, b, b+seg, a+seg))
    if caps: faces += [tuple(range(seg))[::-1], tuple(range((len(prof)-1)*seg, len(prof)*seg))]
    o = mesh(name, verts, faces, mat)
    o.data.shade_smooth()
    es = o.modifiers.new('es', 'EDGE_SPLIT'); es.split_angle = math.radians(32)
    return o

def sweep(name, path, w, d, mat, bevel=0.0, closed=False):
    """Rectangular section swept along a path in the XZ plane; w is across the path, d along Y."""
    verts, faces, n = [], [], len(path)
    for i, (x, z) in enumerate(path):
        a, b = path[(i-1) % n if closed else max(i-1, 0)], path[(i+1) % n if closed else min(i+1, n-1)]
        t = Vector((b[0]-a[0], b[1]-a[1])).normalized(); nx, nz = -t.y, t.x
        for s, y in ((-1, 0), (1, 0), (1, d), (-1, d)): verts.append((x + nx*w/2*s, y, z + nz*w/2*s))
    for i in range(n if closed else n-1):
        j = (i+1) % n
        for k in range(4): faces.append((i*4+k, i*4+(k+1)%4, j*4+(k+1)%4, j*4+k))
    if not closed: faces += [(3,2,1,0), tuple((n-1)*4+k for k in range(4))]
    return mesh(name, verts, faces, mat, bevel=bevel)

def horseshoe(r, zc, foot, peak=0.0, n=72):
    """Chaitya arch: legs pull in at the foot, crown rises to a soft point."""
    pts = [(-r*0.86, foot)]
    for i in range(n+1):
        a = math.radians(212) - math.radians(244) * i / n
        x, z = math.cos(a)*r, math.sin(a)*r
        z += peak * max(0, 1 - abs(x)/(r*0.42))**2
        pts.append((x, zc + z))
    return pts + [(r*0.86, foot)]

# ---------------------------------------------------------------- pillars
def pillar():
    p = [(-0.6,.62,4,0),(0.12,.62,4,0),(0.14,.55,4,0),(0.3,.55,4,0),(0.32,.48,4,0),(0.46,.48,4,0)]
    p += [(0.48 + 0.62*t, 0.30 + 0.20*math.sin(pi*(0.12+0.8*t)), 0, 0.10) for t in [i/12 for i in range(13)]]
    p += [(1.13,.37,0,0),(1.2,.37,0,0),(1.22,.31,8,0),(2.1,.30,8,0),(2.12,.335,8,0),(2.2,.335,8,0),(2.22,.295,8,0),
          (3.1,.285,8,0),(3.12,.33,0,0),(3.17,.345,0,0),(3.22,.33,0,0)]
    p += [(3.24 + 0.55*t, 0.27 + 0.21*math.sin(pi*(0.1+0.75*t)), 0, 0.14) for t in [i/12 for i in range(13)]]
    p += [(3.82,.36,0,0),(3.86,.36,0,0),(3.88,.43,4,0),(3.98,.43,4,0),(4.0,.5,4,0),(4.1,.5,4,0),(4.12,.57,4,0),(4.24,.57,4,0),(4.26,.46,4,0),(4.7,.46,4,0)]
    p = [(z, r * (1.35 if s == 4 else 1), s, f) for z, r, s, f in p]
    o = lathe('pillar', p, STONE, 96, 12)
    return hide(o)

BAY, BAYS, PX = 2.3, 16, 3.55
PIL = pillar()
RING = hide(lathe('ring', [(0,.352,8,0),(0.035,.352,8,0)], COLD, 48))
for i in range(BAYS):
    y = 2.2 + i*BAY
    for s in (-1, 1):
        # Lathe squares have their corners on the axes, so turn them to sit flat.
        copy(PIL, (s*PX, y, 0), (0, 0, pi/4))
        if i >= 8:
            for z in (1.26, 3.04): copy(RING, (s*PX, y, z), (0, 0, pi/4))
END = 2.2 + (BAYS-1)*BAY

# Beam, frieze and aisle walls
for s in (-1, 1):
    box('beam', s*PX, END/2+1, 4.92, 1.0, END+3, 0.44, STONE)
    box('beam2', s*(PX-0.1), END/2+1, 5.24, 0.95, END+3, 0.18, STONE)
    box('aisle', s*6.3, END/2+1, 3, 0.4, END+3, 8, STONE, 0)
    box('aisleroof', s*5.1, END/2+1, 5.3, 2.8, END+3, 0.3, STONE, 0)
    box('aisleend', s*5, END+2.6, 3, 3.4, 0.4, 8, DARK, 0)
dent = hide(box('dent', 0, 0, 0, 0.16, 0.2, 0.2, STONE, 0.015))
niche = hide(sweep('niche', horseshoe(0.30, 0.34, 0.0, 0.12, 28), 0.075, 0.10, STONE))
for s in (-1, 1):
    for k in range(int((END+2)/0.34)): copy(dent, (s*(PX-0.56), 1 + k*0.34, 5.08))
    for k in range(int((END+1)/0.77)): copy(niche, (s*(PX-0.5), 1.4 + k*0.77, 5.36), (0, 0, s*pi/2), 0.85)

# Vault, ribs and purlins
VZ, VR = 5.5, 3.45
def arc(r, a0=-0.18, n=48): return [(-math.cos(a0+(pi-2*a0)*i/n)*r, VZ + math.sin(a0+(pi-2*a0)*i/n)*r) for i in range(n+1)]
sweep('vault', arc(VR+0.28), 0.12, END+3, STONE)
rib = hide(sweep('rib', arc(VR), 0.36, 0.17, STONE, 0.02))
ribglow = hide(sweep('ribglow', arc(VR-0.185), 0.012, 0.05, COLD))
for k in range(int((END+2)/0.766)):
    y = 1.0 + k*0.766
    copy(rib, (0, y, 0))
    if y > 17 and k % 3 == 0: copy(ribglow, (0, y+0.06, 0))
for i in range(9):
    a = 0.25 + (pi-0.5)*i/8
    o = box('purlin', 0, 0, 0, 0.13, END+3, 0.1, STONE, 0)
    o.location = (-math.cos(a)*(VR+0.12), END/2+1, VZ+math.sin(a)*(VR+0.12)); o.rotation_euler = (0, a-pi/2, 0)

# ---------------------------------------------------------------- facade
FR, FZ = 3.15, 5.0
def facade():
    outer = [(-11, -1), (-11, 15.5), (11, 15.5), (11, -1)]
    cu = bpy.data.curves.new('facade', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = 0.6; cu.bevel_depth = 0.03
    path = horseshoe(FR, FZ, -1, 0.9)
    for pts in (outer, path[::-1]):
        sp = cu.splines.new('POLY'); sp.points.add(len(pts)-1); sp.use_cyclic_u = True
        for q, (x, z) in zip(sp.points, pts): q.co = (x, z, 0, 1)
    o = bpy.data.objects.new('facade', cu); scene.collection.objects.link(o); cu.materials.append(STONE)
    o.rotation_euler = (pi/2, 0, 0); o.location = (0, 0.3, 0)
facade()
for i, (w, d) in enumerate([(0.26, 0.5), (0.2, 0.75), (0.3, 1.0), (0.16, 1.2), (0.34, 0.85)]):
    o = sweep('archivolt', horseshoe(FR + 0.16 + i*0.27, FZ, -1, 0.9 + i*0.16), w, d, STONE, 0.02); o.location.y = -0.3 - d
trim = sweep('trim', horseshoe(FR + 0.30, FZ, -1, 0.98), 0.05, 0.05, GOLDM); trim.location.y = -1.1
bead = hide(mesh('bead', *(lambda: ([(math.cos(a)*math.sin(b)*0.065, math.sin(a)*math.sin(b)*0.065, math.cos(b)*0.065) for b in [pi*(j+0.5)/8 for j in range(8)] for a in [tau*i/12 for i in range(12)]],
        [(j*12+i, j*12+(i+1)%12, (j+1)*12+(i+1)%12, (j+1)*12+i) for j in range(7) for i in range(12)]))(), GOLDM, True))
def along(path, step):
    acc, out = 0, []
    for (x0, z0), (x1, z1) in zip(path, path[1:]):
        L = math.hypot(x1-x0, z1-z0); s = (-acc) % step if out else 0
        while s < L: out.append((x0+(x1-x0)*s/L, z0+(z1-z0)*s/L, math.atan2(z1-z0, x1-x0))); s += step
        acc += L
    return out
for x, z, _ in along(horseshoe(FR + 0.86, FZ, -1, 1.35), 0.2): copy(bead, (x, -1.52, z))
def petal_mesh(mat, nu=10, nv=14):
    v = []
    for j in range(nv+1):
        t = j/nv; w = 0.19*math.sin(pi*(0.13+0.87*t)**0.85)**0.8 if j < nv else 0.002
        for i in range(nu+1):
            u = i/nu*2-1
            v.append((u*w, -0.10*math.sin(pi*t*0.9) + 0.07*u*u - 0.02*math.exp(-(u*5)**2)*math.sin(pi*t) - 0.10*t**3, 0.46*t))
    f = [(j*(nu+1)+i, j*(nu+1)+i+1, (j+1)*(nu+1)+i+1, (j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)]
    o = mesh('petal', v, f, mat, True); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = 0.014
    return hide(o)
petal = petal_mesh(STONE)
for x, z, a in along(horseshoe(FR + 1.42, FZ, -1, 1.75), 0.3): copy(petal, (x, -1.0, z), (0, -a, 0))
# Fan of timber-like ribs inside the crown of the arch
for i in range(13):
    a = pi*(i+0.5)/13; r0, r1 = 1.75, 3.3
    o = box('fan', (r0+r1)/2, 0, 0, r1-r0, 0.12, 0.07, STONE, 0.01); o.location = (0, 0.1, FZ+0.35); o.rotation_euler = (0, -a, 0)
sweep('fanring', [(math.cos(pi*i/40)*1.75, FZ+0.35+math.sin(pi*i/40)*1.75) for i in range(41)][::-1], 0.12, 0.2, STONE, 0.01)
sweep('fanring2', [(math.cos(pi*i/40)*2.5, FZ+0.35+math.sin(pi*i/40)*2.5) for i in range(41)][::-1], 0.07, 0.16, STONE, 0.01)

# Tiers of small arches and railings across the facade
mini = hide(sweep('mini', horseshoe(0.62, 0.95, 0.0, 0.26, 36), 0.17, 0.34, STONE, 0.012))
mini2 = hide(sweep('mini2', horseshoe(0.46, 0.95, 0.0, 0.2, 36), 0.07, 0.2, STONE))
back = glow('nicheglow', MARIGOLD, 1.5)
nl = hide(mesh('nl', [(-.34,0,.5),(.34,0,.5),(.34,0,1.2),(0,0,1.55),(-.34,0,1.2)], [(0,1,2,3,4)], back))
post = hide(box('post', 0, 0, 0, 0.13, 0.16, 0.62, STONE, 0.012))
def clear(x, z): return math.hypot(x, max(z-FZ, 0)) > FR + 1.95
for z in (1.2, 4.0, 6.8, 9.6, 12.4):
    for s in (-1, 1):
        x0 = 5.15 if z < 6.5 else (4.7 if z < 8 else (2.6 if z < 10 else 0.0))
        w = 11 - x0
        for q, (dz, hh, dd) in enumerate([(-0.12, 0.16, 0.42), (-0.36, 0.12, 0.3), (-1.02, 0.12, 0.3)]):
            box('band', s*(x0+w/2), -0.3-dd/2, z+dz, w, dd, hh, STONE)
        k = 0
        while x0 + 0.15 + k*0.27 < 11: copy(post, (s*(x0+0.15+k*0.27), -0.42, z-0.69)); k += 1
        k = 0
        while x0 + 0.85 + k*1.5 < 10.9:
            x = s*(x0+0.85+k*1.5); k += 1
            if not clear(x, z+0.8): continue
            copy(mini, (x, -0.66, z)); copy(mini2, (x, -0.5, z)); copy(nl, (x, -0.315, z))

# ---------------------------------------------------------------- cliff around the facade
def cliff():
    nx, nz, x0, x1, z0, z1 = 420, 200, -46, 46, -1.5, 33
    verts, faces = [], []
    for j in range(nz+1):
        for i in range(nx+1):
            x, z = x0+(x1-x0)*i/nx, z0+(z1-z0)*j/nz
            p = Vector((x*0.13, z*0.10, 3.1))
            big = noise.ridged_multi_fractal(p, 0.9, 2.1, 6, 1.0, 2.0)
            det = noise.fractal(Vector((x*0.9, z*1.8, 1.7)), 0.7, 2.0, 6)
            ledge = math.sin(z*1.7 + noise.noise(Vector((x*0.15, z*0.2, 0)))*5) * 0.22
            edge = max(abs(x)-11, z-15.5, 0)
            soft = min(1, edge/3)
            y = -2.2 - big*2.7*soft - det*1.3*(0.3+0.7*soft) - ledge*1.6*soft - max(0, abs(x)-13)*0.42 + max(0, z-17)*0.42
            top = 0.60 + 0.16*noise.noise(Vector((x*0.09, 5.5, 0))) + 0.05*noise.noise(Vector((x*0.5, 2, 0)))
            verts.append((x, y, z if z < 16 else 16 + (z-16)*top*0.62))
    for j in range(nz):
        for i in range(nx):
            cx, cz = x0+(x1-x0)*(i+.5)/nx, z0+(z1-z0)*(j+.5)/nz
            if abs(cx) < 11 and cz < 15.5: continue
            a = j*(nx+1)+i; faces.append((a, a+1, a+nx+2, a+nx+1))
    mesh('cliff', verts, faces, CLIFF, True)
    for s in (-1, 1): box('reveal', s*11.3, -1.4, 7, 0.7, 3.2, 17.4, CLIFF, 0)
    box('reveal', 0, -1.4, 15.85, 23, 3.2, 0.7, CLIFF, 0)
cliff()

# ---------------------------------------------------------------- forecourt: ghats, standards, water
WATER = mesh('water', [(-60,-80,0),(60,-80,0),(60,END+12,0),(-60,END+12,0)], [(0,1,2,3)], water())
for s in (-1, 1):
    for k in range(9):
        box('ghat', s*(7.1+k*0.62+4), -33, -0.32+k*0.27, 8, 60, 0.27, STONE, 0.02)

def standard(x, y):
    p = [(-0.5,1.05,4,0),(0.35,1.05,4,0),(0.37,.86,4,0),(0.7,.86,4,0)]
    p += [(0.72+0.8*t, 0.42+0.24*math.sin(pi*(0.1+0.8*t)), 0, 0.12) for t in [i/12 for i in range(13)]]
    p += [(1.55,.4,0,0),(1.6,.38,0,0.09),(6.0,.31,0,0.09),(6.02,.39,0,0),(6.12,.41,0,0),(6.2,.39,0,0)]
    p += [(6.22+0.75*t, 0.33+0.26*math.sin(pi*(0.1+0.75*t)), 0, 0.14) for t in [i/12 for i in range(13)]]
    p += [(7.0,.45,0,0),(7.05,.6,0,0),(7.2,.6,0,0),(7.24,.5,0,0),(7.3,.2,0,0),(7.42,.2,0,0)]
    o = lathe('standard', p, STONE, 128, 12); o.location = (x, y, 0); o.rotation_euler.z = pi/4
    wheel(x, y, 8.45, 1.02)

def torus(name, R, r, mat, seg=96, sec=12):
    v = [((R+math.cos(b)*r)*math.cos(a), math.sin(b)*r, (R+math.cos(b)*r)*math.sin(a)) for a in [tau*i/seg for i in range(seg)] for b in [tau*j/sec for j in range(sec)]]
    f = [(i*sec+j, i*sec+(j+1)%sec, ((i+1)%seg)*sec+(j+1)%sec, ((i+1)%seg)*sec+j) for i in range(seg) for j in range(sec)]
    return mesh(name, v, f, mat, True)

def wheel(x, y, z, R):
    parts = [torus('rim', R, 0.09, GOLDM), torus('rim2', R*0.80, 0.03, GOLDM), torus('hub', R*0.2, 0.06, GOLDM)]
    for o in parts: o.location = (x, y, z)
    for i in range(24):
        a = tau*i/24
        o = box('spoke', R*0.52, 0, 0, R*0.72, 0.05, 0.045, GOLDM, 0.01); o.location = (x, y, z); o.rotation_euler = (0, -a, 0)
        copy(bead, (x+math.cos(a)*R*1.1, y, z+math.sin(a)*R*1.1), scale=1.1)
for s in (-1, 1): standard(s*5.75, -5.2)

# ---------------------------------------------------------------- lamps
bowl = hide(lathe('bowl', [(0,.05,0,0),(0.015,.1,0,0),(0.06,.155,0,0),(0.09,.17,0,0),(0.092,.155,0,0),(0.06,.13,0,0),(0.045,.02,0,0)], CLAY, 28))
flame = hide(lathe('flame', [(0.15*t, 0.028*math.sin(pi*t**0.62)**0.9 + 0.001, 0, 0) for t in [i/16 for i in range(17)]], FLAME, 20))
def diya(x, y, z=0.0, k=1.0):
    copy(bowl, (x, y, z), (0, 0, random.random()*6), k); copy(flame, (x+0.05*k, y, z+0.06*k), scale=k*1.15)
for i in range(90):
    s = random.choice((-1, 1)); y = -34 + random.random()*32
    diya(s*(2.0 + random.random()**1.3*4.6), y, -0.01, 1.0 + random.random()*0.5)
for s in (-1, 1):
    for k in range(9):
        for j in range(24):
            if random.random() < 0.5: diya(s*(7.36+k*0.62), -3.6 - j*1.25 - random.random()*0.4, -0.185+k*0.27, 1.05)
if args.view == 'lamps':
    for x, y, k in ((0.72, -18.35, 1.25), (1.55, -18.1, 1.1), (1.28, -17.2, 1.2), (0.2, -17.4, 1.1), (2.2, -16.9, 1.2)): diya(x, y, -0.01, k)
for i in range(BAYS):
    y = 2.2 + i*BAY
    for s in (-1, 1):
        if i < 9:
            for dx, dy in ((-.45,-.5),(.45,-.5),(-.62,.1)): diya(s*(PX+dx*1.05), y+dy*1.05, -0.01, 1.1)
        L = bpy.data.lights.new('aisle', 'POINT'); warm = max(0, 1 - i/11)
        L.color = tuple(a*warm + b*(1-warm) for a, b in zip((1, .58, .28), (.35, .78, 1))); L.energy = 62 if warm > .3 else 60; L.shadow_soft_size = 0.18
        o = bpy.data.objects.new('aisle', L); o.location = (s*5.1, y+BAY/2, 2.5); scene.collection.objects.link(o)

# ---------------------------------------------------------------- the sphere at the end of the hall
SY, SZ = END + 1.0, 3.75
apse = [(math.sin(a)*4.6, SY+3.2+math.cos(a)*2.4) for a in [(-pi/2)+pi*i/40 for i in range(41)]]
mesh('apse', [(x, y, z) for z in (-1, 12) for x, y in apse], [(i, i+1, i+42, i+41) for i in range(40)], DARK, True)
base = lathe('altar', [(-0.5,2.5,0,0),(0.16,2.5,0,0),(0.18,2.3,0,0),(0.42,2.3,0,0),(0.44,2.05,0,0),(0.5,1.95,0,.05),(0.8,1.6,0,.05),(0.82,1.75,0,0),(0.95,1.75,0,0),(0.97,1.2,0,0),(1.05,1.0,0,0)], DARK, 160, 16)
base.location = (0, SY, 0)
for r, z in ((2.52, 0.1), (2.31, 0.36), (1.76, 0.89)):
    t = torus('altarglow', r, 0.014, COLD, 160, 8); t.rotation_euler.x = pi/2; t.location = (0, SY, z)
gold_petal = petal_mesh(GOLDM)
for ring, (n, r, z, tilt, k) in enumerate([(20, 1.62, 0.95, 1.05, 2.2), (16, 1.25, 1.0, 0.7, 2.0), (12, 0.9, 1.05, 0.35, 1.7)]):
    for i in range(n):
        a = tau*(i+ring*0.5)/n
        copy(gold_petal, (math.cos(a)*r, SY+math.sin(a)*r, z), (tilt, 0, a+pi/2), k)

pivot = bpy.data.objects.new('pivot', None); pivot.location = (0, SY, SZ); scene.collection.objects.link(pivot)
def attach(o, par): o.parent = par; return o
def ball(name, r, mat, seg=96):
    v = [(math.cos(a)*math.sin(b)*r, math.sin(a)*math.sin(b)*r, math.cos(b)*r) for b in [pi*(j+0.5)/(seg//2) for j in range(seg//2)] for a in [tau*i/seg for i in range(seg)]]
    f = [(j*seg+i, (j+1)*seg+i, (j+1)*seg+(i+1)%seg, j*seg+(i+1)%seg) for j in range(seg//2-1) for i in range(seg)]
    return mesh(name, v, f + [tuple(range(seg)), tuple(range((seg//2-1)*seg, seg//2*seg))[::-1]], mat, True)
attach(ball('core', 0.82, glow('core', (1.0, 0.50, 0.15), 3)), pivot)
# Shell of overlapping gold scales on a golden-angle spiral; the core shows through the gaps.
scale = hide(lathe('scale', [(-0.02,.088,0,0),(0.006,.088,0,0),(0.02,.078,0,0),(0.02,.062,0,0),(0.01,.056,0,0),(0.022,.042,0,0),(0.036,.022,0,0),(0.04,.002,0,0)], GOLDM, 36))
N = 270
for i in range(N):
    z = 1 - 2*(i+0.5)/N; a = i*2.399963; r = math.sqrt(1-z*z); nrm = Vector((math.cos(a)*r, math.sin(a)*r, z))
    o = copy(scale); o.scale = (1.2,)*3; o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = nrm.to_track_quat('Z', 'Y'); o.location = nrm*1.02; attach(o, pivot)
def spin(o, axis, turns, start=0.0):
    o.rotation_euler[axis] = start; o.keyframe_insert('rotation_euler', frame=1, index=axis)
    o.rotation_euler[axis] = start + tau*turns; o.keyframe_insert('rotation_euler', frame=LAST, index=axis)
spin(pivot, 2, 0.25)
for k, (R, tilt, mat, teeth, turns) in enumerate([(1.42, (0.5, 0.2), GOLDM, 48, .3), (1.72, (1.25, 0.5), DARK, 0, -.25), (2.02, (0.15, -0.35), GOLDM, 72, .2), (2.36, (1.5, 0.0), GOLDM, 96, -.12)]):
    hub = bpy.data.objects.new('hub', None); hub.location = (0, SY, SZ); hub.rotation_euler = (tilt[0], tilt[1], 0); scene.collection.objects.link(hub)
    band = lathe('armil', [(-.055,R,0,0),(-.055,R+.045,0,0),(.055,R+.045,0,0),(.055,R,0,0),(-.055,R,0,0)], mat, 180, caps=False); attach(band, hub)
    line = lathe('armline', [(-.008,R-.004,0,0),(.008,R-.004,0,0)], COLD if k % 2 else LAMP, 180, caps=False); attach(line, hub)
    for i in range(teeth):
        a = tau*i/teeth; t = box('tooth', 0, 0, 0, 0.05, 0.022, 0.07 if i % 4 else 0.15, mat, 0.004)
        t.location = (math.cos(a)*(R+.06), math.sin(a)*(R+.06), 0); t.rotation_euler = (0, 0, a); attach(t, hub)
    spin(hub, 2, turns)
# Halo behind the sphere: a mandala of light on the apse
for r, n, k in ((2.9, 24, 1.5), (3.45, 32, 1.8)):
    for i in range(n):
        a = tau*i/n; copy(gold_petal, (math.cos(a)*r, SY+2.6, SZ+0.2+math.sin(a)*r), (0, pi/2-a, 0), k)
    t = torus('halo', r-0.06, 0.018, COLD, 160, 8); t.location = (0, SY+2.6, SZ+0.2)

def area(loc, target, size, energy, color):
    L = bpy.data.lights.new('area', 'AREA'); L.size = size; L.energy = energy; L.color = color
    o = bpy.data.objects.new('area', L); o.location = loc; o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = False; scene.collection.objects.link(o); return o
area((0, SY-1.5, 9.5), (0, SY, 3), 2.5, 700, (.62, .88, 1)); area((-3, SY-6, 5.5), (0, SY, SZ), 1.5, 260, (1, .62, .3)); area((3, SY-6, 5.5), (0, SY, SZ), 1.5, 260, (.5, .85, 1))
area((0, 4, 7.6), (0, 0, 3), 2.5, 300, (1, .56, .25)).visible_glossy = False         # warm spill out of the doorway
area((-30, -22, 17), (4, -1, 7), 5, 3900, (1, .58, .30))      # last sun raking the facade
area((20, -22, 9), (0, -1, 6), 16, 2700, (.22, .55, .85))      # cool fill
for s in (-1, 1): area((s*4.4, -4.6, 0.5), (s*6.5, -0.5, 9), 1.0, 300, (1, .52, .2))

# ---------------------------------------------------------------- title in the water
def title():
    cu = bpy.data.curves.new('title', 'FONT'); cu.body = 'TAKSH'; cu.font = bpy.data.fonts.load(os.path.join(HERE, 'title.ttf'))
    cu.align_x = 'CENTER'; cu.size = 3.5; cu.extrude = 0.24; cu.bevel_depth = 0.03; cu.bevel_resolution = 3; cu.space_character = 1.0
    cu.materials.append(GOLDM)
    o = bpy.data.objects.new('title', cu); o.rotation_euler = (pi/2, 0, 0); scene.collection.objects.link(o)
    bpy.context.view_layer.update()
    k = (8.4 if PORTRAIT else 11.0) / o.dimensions.x
    o.scale = (k,)*3; o.location = (0, -15, 0.12)
    area((-5, -39, 9), (0, -15, 1.4), 8, 5200, (1, .80, .56)); area((9, -22, 3), (0, -15, 1.4), 4, 700, (.35, .78, 1))
# The mark, traced from the team's artwork: half of it, in units where the whole is 309 wide. The other half is mirrored.
MARK = [[(28,76),(43,62),(175,62),(175,90),(147,116),(28,116)],
        [(28,135),(144,135),(175,166),(175,338),(131,338),(131,196),(106,173),(82,196),(82,254),(28,228)]]
def rounded(pts, rad=6, k=5):
    out = []
    for i, p in enumerate(pts):
        p, a, b = Vector(p), Vector(pts[i-1]), Vector(pts[(i+1) % len(pts)])
        a, b = p + (a-p).normalized()*rad, p + (b-p).normalized()*rad
        out += [a*(1-t)**2 + p*2*t*(1-t) + b*t*t for t in [j/k for j in range(k+1)]]
    return out
def mark(width, depth):
    cu = bpy.data.curves.new('mark', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = depth/2; cu.bevel_depth = width*.006; cu.bevel_resolution = 2
    k = width/309
    for half in MARK:
        for side in (1, -1):
            pts = rounded(half); sp = cu.splines.new('POLY'); sp.points.add(len(pts)-1); sp.use_cyclic_u = True
            for q, v in zip(sp.points, pts): q.co = ((v.x-182.5)*k*side, (200-v.y)*k, 0, 1)
    cu.materials.append(GOLDM); o = bpy.data.objects.new('mark', cu); o.rotation_euler = (pi/2, 0, 0); scene.collection.objects.link(o)
    return o
if args.view in ('', 'title'): title(); mark(3.0, .3).location = (0, -1.3, 12.9)

# ---------------------------------------------------------------- air, sky, camera
def haze():
    n = Nodes('haze')
    v = n.set(n.add('VolumePrincipled'), Color=(.86, .93, 1, 1), Density=0.003, Anisotropy=0.45)
    n.link(v.outputs[0], n.out.inputs['Volume'])
    o = box('haze', 0, -8, 14, 96, 130, 30, n.mat, 0); o.visible_shadow = False
haze()
world = bpy.data.worlds.new('dusk'); scene.world = world; world.use_nodes = True
wt = world.node_tree; wt.nodes.clear()
co, sp, ra = wt.nodes.new('ShaderNodeTexCoord'), wt.nodes.new('ShaderNodeSeparateXYZ'), wt.nodes.new('ShaderNodeValToRGB')
bg, wo = wt.nodes.new('ShaderNodeBackground'), wt.nodes.new('ShaderNodeOutputWorld')
wt.links.new(co.outputs['Generated'], sp.inputs[0]); wt.links.new(sp.outputs['Z'], ra.inputs[0]); 
cl = wt.nodes.new('ShaderNodeTexNoise'); cl.inputs['Scale'].default_value = 2.2; cl.inputs['Detail'].default_value = 8; cl.inputs['Distortion'].default_value = 0.6
mp = wt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 4.5); wt.links.new(co.outputs['Generated'], mp.inputs[0]); wt.links.new(mp.outputs[0], cl.inputs['Vector'])
cr = wt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = 0.5; cr.color_ramp.elements[1].position = 0.78; wt.links.new(cl.outputs[0], cr.inputs[0])
cm = wt.nodes.new('ShaderNodeMix'); cm.data_type = 'RGBA'; cm.inputs[7].default_value = (.72, .36, .25, 1); wt.links.new(cr.outputs[0], cm.inputs[0]); wt.links.new(ra.outputs[0], cm.inputs[6])
st = wt.nodes.new('ShaderNodeTexVoronoi'); st.inputs['Scale'].default_value = 190; wt.links.new(co.outputs['Generated'], st.inputs['Vector'])
sr = wt.nodes.new('ShaderNodeValToRGB'); sr.color_ramp.elements[0].color = (1.0, .95, .85, 1); sr.color_ramp.elements[1].color = (0, 0, 0, 1); sr.color_ramp.elements[1].position = 0.055; wt.links.new(st.outputs[0], sr.inputs[0])
sm = wt.nodes.new('ShaderNodeMix'); sm.data_type = 'RGBA'; sm.blend_type = 'ADD'; sm.inputs[0].default_value = 1; wt.links.new(cm.outputs[2], sm.inputs[6]); wt.links.new(sr.outputs[0], sm.inputs[7]); wt.links.new(sm.outputs[2], bg.inputs[0]); wt.links.new(bg.outputs[0], wo.inputs[0])
stops = [(0.0, (.85,.36,.16)), (0.14, (.62,.36,.27)), (0.32, (.17,.31,.39)), (0.5, (.03,.115,.19)), (1.0, (.008,.04,.085))]
while len(ra.color_ramp.elements) < len(stops): ra.color_ramp.elements.new(0.5)
for e, (p, c) in zip(ra.color_ramp.elements, stops): e.position, e.color = p, (*c, 1)
bg.inputs[1].default_value = 0.68

cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); scene.collection.objects.link(co); scene.camera = co
cam.clip_end = 400; cam.sensor_fit = 'HORIZONTAL' if not PORTRAIT else 'VERTICAL'; cam.sensor_width = cam.sensor_height = 36
VIEWS = {  # name: eye, target, lens, fstop, focus distance (0 = no blur)
    'pillars': ((2.2, 5.0, 1.0), (-3.6, 13.5, 3.4), 26, 0, 0),
    'turning': ((-1.9, 11.0, 1.5), (3.6, 20.0, 3.3), 28, 0, 0),
    'sphere': ((1.9, SY-6.4, 2.3), (0.1, SY, SZ-0.1), 34, 1.6, 6.3),
    'lamps': ((1.2, -20.0, 0.42), (0.75, -4, 2.3), 34, 1.0, 1.75),
    'arch': ((-7.5, -15.5, 1.3), (0.6, -1, 5.4), 26, 0, 0),
}
if args.view.startswith('prop-'): pass
elif args.view:
    eye, tgt, lens, stop, foc = VIEWS[args.view]
    co.location = eye; co.rotation_euler = (Vector(tgt)-Vector(eye)).to_track_quat('-Z', 'Y').to_euler(); cam.lens = lens
    if foc: cam.dof.use_dof = True; cam.dof.aperture_fstop = stop; cam.dof.focus_distance = foc
else:
    #        frame   y      z    look-z  lens(landscape, portrait)
    PATH = [(1,   -34.0, 2.9, 5.7, 25, 25), (28, -15.0, 4.4, 4.9, 24, 25), (44, -2.0, 2.6, 3.7, 22, 24),
            (62,   7.0, 1.9, 3.3, 20, 23), (90, 21.0, 2.0, 3.4, 21, 25), (120, SY-7.6, 2.9, 3.55, 26, 24)]
    def key(o, path, f, idx=-1): o.keyframe_insert(path, frame=f, index=idx)
    for f, y, z, lz, l0, l1 in PATH:
        if PORTRAIT and f == 1: y += 1.5
        if PORTRAIT and f == LAST: y -= 2.6
        co.location = (0, y, z); key(co, 'location', f)
        co.rotation_euler = (pi/2 + math.atan2(lz - z, 16), 0, 0); key(co, 'rotation_euler', f)
        cam.lens = l1 if PORTRAIT else l0; key(cam, 'lens', f)
bpy.context.preferences.edit.keyframe_new_interpolation_type = 'BEZIER'

# ---------------------------------------------------------------- separate objects for the programme page
def prop(kind):
    for o in list(scene.objects):
        if o.location.z > -400 and o is not co: bpy.data.objects.remove(o)
    dark = metal('dark2', (0.10, 0.20, 0.24), 0.14); rough = stone('propstone', False, 1.1)
    dark_petal = petal_mesh(metal('dp', (0.10, 0.22, 0.26), 0.16))
    eye, tgt, lens = (0, -7, 2.6), (0, 0, 0.42), {'coins': 80, 'lotus': 64, 'lamp': 98, 'rings': 80}[kind]
    def empty(loc, rot, k=1.0):
        e = bpy.data.objects.new('empty', None); e.location, e.rotation_euler, e.scale = loc, rot, (k,)*3; scene.collection.objects.link(e); return e
    if kind == 'coins':
        face = hide(lathe('coin', [(0,.5,0,0),(.09,.5,0,0),(.09,.44,0,0),(.07,.43,0,0),(.07,.001,0,0)], GOLDM, 96))
        def coin(loc, rot, design):
            e = empty(loc, rot); attach(copy(face), e); n = 8 if design else 12
            for i in range(n):
                a = tau*i/n
                if design: attach(copy(gold_petal, (math.cos(a)*.08, math.sin(a)*.08, .085), (pi/2-.12, 0, a+pi/2), .66), e)
                else:
                    sp = box('sp', 0, 0, 0, .22, .03, .03, GOLDM, .006); sp.location = (math.cos(a)*.22, math.sin(a)*.22, .078); sp.rotation_euler.z = a; attach(sp, e)
                    attach(copy(bead, (math.cos(a)*.385, math.sin(a)*.385, .08), scale=.34), e)
            attach(copy(bead, (0, 0, .08), scale=.9), e)
        for sx, sy, n in ((-.62, .25, 7), (.5, .42, 11), (.06, -.5, 4)):
            for i in range(n): coin((sx+random.uniform(-.035, .035), sy+random.uniform(-.035, .035), i*.094), (0, 0, random.random()*6), i % 2)
        coin((-.98, -.62, .30), (1.18, 0.1, -.45), 1); coin((1.0, -.42, .42), (1.32, 0, .5), 0)
    if kind == 'lotus':
        for ring, (n, r, z, tilt, k) in enumerate([(12, .5, .25, 1.35, 2.9), (11, .42, .3, .95, 2.75), (9, .32, .34, .55, 2.5), (7, .2, .36, .22, 2.1)]):
            for i in range(n):
                a = tau*(i+ring*.5)/n; copy(gold_petal if ring % 2 else dark_petal, (math.cos(a)*r, math.sin(a)*r, z), (tilt, 0, a+pi/2), k)
        ball('core', .2, glow('c', (1, .55, .2), 9), 48).location = (0, 0, .75)
        lathe('ped', [(-.5,.9,0,0),(-.4,.9,0,0),(-.38,.8,0,0),(-.1,.62,0,.06),(.05,.7,0,0),(.12,.7,0,0),(.16,.5,0,0),(.3,.4,0,0)], rough, 128, 16)
        eye = (0, -7, 3.2)
    if kind == 'lamp':
        lathe('lamp', [(z, rad, 0, 0) for z, rad in [(0,.62),(.05,.62),(.08,.55),(.12,.5),(.2,.26),(.26,.14),(.3,.17),(.34,.14),(.42,.10),(.62,.085),(.66,.15),(.72,.17),(.78,.15),(.82,.085),
              (1.02,.075),(1.06,.13),(1.1,.13),(1.14,.07),(1.3,.09),(1.36,.2),(1.42,.44),(1.5,.52),(1.53,.52),(1.49,.42),(1.46,.08),(1.6,.06),(1.68,.12),(1.76,.13),(1.86,.07),(1.98,.02),(2.05,.004)]], GOLDM, 128)
        for i in range(7):
            a = tau*(i+.25)/7; copy(flame, (math.cos(a)*.5, math.sin(a)*.5, 1.53), scale=1.7)
            L = bpy.data.lights.new('f', 'POINT'); L.energy = 5; L.color = (1, .5, .18); L.shadow_soft_size = .05
            e = bpy.data.objects.new('f', L); e.location = (math.cos(a)*.56, math.sin(a)*.56, 1.72); scene.collection.objects.link(e)
        tgt = (0, 0, 1.0); eye = (0, -7.4, 2.5)
    if kind == 'rings':
        for loc, rot, mat in (((-.52, 0, .55), (pi/2, 0, .25), GOLDM), ((.52, .02, .55), (pi/2-.5, .55, -.3), dark), ((0, 0, 1.3), (pi/2+.55, .25, .1), rough)):
            e = empty(loc, rot)
            attach(lathe('band', [(-.11,.66,0,0),(-.13,.70,0,0),(-.13,.80,0,0),(-.11,.84,0,0),(.11,.84,0,0),(.13,.80,0,0),(.13,.70,0,0),(.11,.66,0,0),(-.11,.66,0,0)], mat, 160, caps=False), e)
            for i in range(24): attach(copy(bead, (math.cos(tau*i/24)*.845, math.sin(tau*i/24)*.845, 0), scale=.8), e)
        tgt = (0, 0, .92); eye = (0, -7, 1.8)
    co.location = eye; co.rotation_euler = (Vector(tgt)-Vector(eye)).to_track_quat('-Z', 'Y').to_euler(); cam.lens = lens; cam.sensor_fit = 'HORIZONTAL'
    area((-3.5, -3, 4.5), tgt, 2.2, 420, (1, .82, .62)); area((4, -1, 2.5), tgt, 2, 330, (.35, .78, 1)); area((0, 4, 4), tgt, 3, 420, (1, .6, .32)); area((0, -6, .3), tgt, 3, 60, (.7, .85, 1))
    scene.render.film_transparent = True
if args.view.startswith('prop-'): prop(args.view[5:])

# ---------------------------------------------------------------- render
scene.render.engine = 'CYCLES'
prefs = bpy.context.preferences.addons['cycles'].preferences
for kind in ('OPTIX', 'METAL'):
    try: prefs.compute_device_type = kind
    except TypeError: continue
    prefs.get_devices()
    for d in prefs.devices: d.use = d.type == kind
    break
c = scene.cycles
c.device = 'GPU'; c.samples = args.samples; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02
c.use_denoising = True
try: c.denoiser = 'OPTIX'
except TypeError: pass
c.max_bounces = 7; c.diffuse_bounces = 3; c.glossy_bounces = 4; c.volume_bounces = 0; c.sample_clamp_indirect = 6; c.caustics_reflective = False
r = scene.render
r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, 100
r.use_persistent_data = True; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA' if args.view.startswith('prop-') else 'RGB'; r.use_motion_blur = False
scene.view_settings.view_transform = 'AgX'; scene.view_settings.look = 'AgX - Medium High Contrast'; scene.view_settings.exposure = 0.1
os.makedirs(args.out, exist_ok=True)
if args.view:
    r.filepath = os.path.join(args.out, args.view + '.png'); bpy.ops.render.render(write_still=True)
else:
    span, _, step = args.frames.partition(':'); a, _, b = span.partition('-')
    for f in range(int(a), int(b or a)+1, int(step or 1)):
        scene.frame_set(f); r.filepath = os.path.join(args.out, f'{f:04d}.png'); bpy.ops.render.render(write_still=True)
