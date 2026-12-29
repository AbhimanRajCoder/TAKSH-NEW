# The three Taksh scenes. blender -b --factory-startup -P scenes.py -- carved|keystone|stepwell OUT.png W H SAMPLES
# Needs the Poly Haven (CC0) 4k jpg scans sandstone_blocks_04, worn_rock_natural_01, sandstone_cracks and sandy_gravel_02 in ~/taksh/tex
import bpy, bmesh, sys, math, os, random
import numpy as np
from mathutils import Vector, Matrix
name, out, W, H, S = sys.argv[sys.argv.index('--')+1:][:5]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; random.seed(4); pi = math.pi; PORT = int(H) > int(W); TEX = os.path.expanduser('~/taksh/tex/')
def link(o): sc.collection.objects.link(o); return o
def img(k, m):
    i = bpy.data.images.load(TEX+k+'_'+m+'_4k.jpg', check_existing=True)
    if m != 'diff': i.colorspace_settings.name = 'Non-Color'
    return i
def scan(nm, side, top=None, tint=(1, 1, 1), box=False, damp=None, streaks=.5, sand=.6, wear=.5, haze=0, lumps=.03, joints=0, melt=.72):
    """Scanned stone. side/top = (scan, size in metres); box = blend three projections, for shapes without flat faces."""
    m = bpy.data.materials.new(nm); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); L = t.links.new
    def N(k, **kw):
        n = t.nodes.new('ShaderNode'+k)
        for x, y in kw.items(): setattr(n, x, y)
        return n
    def mt(op, a, b=0.0, clamp=False):
        n = N('Math', operation=op, use_clamp=clamp)
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L(v, n.inputs[i])
        return n.outputs[0]
    def mix(f, a, b, how='MIX'):
        n = N('Mix', data_type='RGBA', blend_type=how)
        for i, v in ((0, f), (6, a), (7, b)):
            if isinstance(v, tuple): n.inputs[i].default_value = (*v, 1)
            elif isinstance(v, (int, float)): n.inputs[i].default_value = v
            else: L(v, n.inputs[i])
        return n.outputs[2]
    geo = N('NewGeometry'); uv = N('UVMap', uv_map='scan'); P = geo.outputs['Position']
    def noise(s, d=8, v=None, sz=1):
        mp = N('Mapping'); L(v or P, mp.inputs[0]); mp.inputs['Scale'].default_value = (s, s, s*sz)
        n = N('TexNoise'); n.inputs['Scale'].default_value = 1; n.inputs['Detail'].default_value = d; n.inputs['Roughness'].default_value = .65; L(mp.outputs[0], n.inputs['Vector']); return n.outputs[0]
    def layer(k, size, turned=0):
        r = []
        for q in ('diff', 'rough', 'nor_gl'):
            mp = N('Mapping'); L(P if box and q != 'nor_gl' else uv.outputs[0], mp.inputs[0]); mp.inputs['Scale'].default_value = (1/size,)*3; mp.inputs['Rotation'].default_value = (0, 0, turned)
            i = N('TexImage', image=img(k, q)); L(mp.outputs[0], i.inputs[0]); r.append(i.outputs[0])
            if box and q != 'nor_gl': i.projection = 'BOX'; i.projection_blend = .35
        return r
    sp = N('SeparateXYZ'); L(P, sp.inputs[0]); nz = N('SeparateXYZ'); L(geo.outputs['Normal'], nz.inputs[0]); up = nz.outputs['Z']
    big = noise(.21, 10); flat = mt('MULTIPLY', mt('SUBTRACT', up, .55), 6, True)
    c, r, n = layer(*side)
    if top:   # a second scan, or the same one larger and turned, breaks up the repeat
        c2, r2, n2 = layer(*top); f = flat if top[0] != side[0] else mt('MULTIPLY', mt('SUBTRACT', noise(.5), .42), 6, True)
        c, r, n = mix(f, c, c2), mix(f, r, r2), mix(f, n, n2)
    c = mix(1.0, c, tint, 'MULTIPLY')
    c = mix(mt('MULTIPLY', mt('SUBTRACT', big, .45), 5, True), c, mix(1.0, c, (.70, .64, .58), 'MULTIPLY'))
    gap = None
    if joints:   # cut blocks, each a slightly different stone
        bk = N('TexBrick'); L(uv.outputs[0], bk.inputs['Vector']); wl = mt('LESS_THAN', mt('ABSOLUTE', up), .5)
        for q, v in (('Scale', 1), ('Brick Width', joints*2.2), ('Row Height', joints), ('Mortar Size', .011), ('Mortar Smooth', .5), ('Color1', (.74, .70, .66, 1)), ('Color2', (1.12, 1.08, 1.02, 1)), ('Mortar', (.34, .28, .24, 1))): bk.inputs[q].default_value = v
        c = mix(mt('MULTIPLY', wl, .85), c, mix(1.0, c, bk.outputs['Color'], 'MULTIPLY')); gap = mt('MULTIPLY', bk.outputs['Fac'], wl)
    if streaks:   # rain marks that run down the walls
        run = mt('MULTIPLY', mt('SUBTRACT', noise(1.7, 9, None, .05), .5), 6*streaks, True); wall = mt('LESS_THAN', mt('ABSOLUTE', up), .5)
        c = mix(mt('MULTIPLY', run, wall), c, mix(1.0, c, (.45, .38, .33), 'MULTIPLY'))
    if damp is not None: c = mix(mt('MULTIPLY', mt('SUBTRACT', damp+3.4, mt('ADD', sp.outputs['Z'], mt('MULTIPLY', noise(.8), 3))), .5, True), c, mix(1.0, c, (.30, .33, .23), 'MULTIPLY'))
    ao = N('AmbientOcclusion', samples=8); ao.inputs['Distance'].default_value = .7; shut = mt('SUBTRACT', 1, ao.outputs['AO'])
    if wear:   # corners rubbed paler
        bv = N('Bevel', samples=4); bv.inputs['Radius'].default_value = .045; dt = N('VectorMath', operation='DOT_PRODUCT'); L(bv.outputs[0], dt.inputs[0]); L(geo.outputs['Normal'], dt.inputs[1])
        c = mix(mt('MULTIPLY', mt('MULTIPLY', mt('SUBTRACT', 1, dt.outputs['Value']), 7, True), mt('MULTIPLY', noise(3), wear*1.5)), c, mix(1.0, c, (1.35, 1.30, 1.22), 'MULTIPLY'))
    c = mix(mt('MULTIPLY', shut, .55), c, mix(1.0, c, (.42, .34, .28), 'MULTIPLY'))
    if sand:   # sand blown on to ledges and into corners
        g, gr, gn = layer('sandy_gravel_02', 1.7); f = mt('MULTIPLY', flat, mt('ADD', mt('MULTIPLY', shut, 2.2*sand), mt('MULTIPLY', mt('SUBTRACT', noise(.9, 10), .54), 7*sand), True))
        c, r, n = mix(f, c, mix(1.0, g, (1.18, 1.20, 1.12), 'MULTIPLY')), mix(f, r, gr), mix(f, n, gn)
    nm_ = N('NormalMap', uv_map='scan'); nm_.inputs[0].default_value = 1.0; L(n, nm_.inputs[1])
    b = N('Bump'); b.inputs['Distance'].default_value = lumps; b.inputs['Strength'].default_value = .8; L(noise(1.3, 6), b.inputs['Height']); L(nm_.outputs[0], b.inputs['Normal'])
    if gap: j = N('Bump', invert=True); j.inputs['Distance'].default_value = .035; L(gap, j.inputs['Height']); L(b.outputs[0], j.inputs['Normal']); b = j
    p = N('BsdfPrincipled'); L(c, p.inputs['Base Color']); L(mt('MAXIMUM', r, .55), p.inputs['Roughness']); L(b.outputs[0], p.inputs['Normal']); p.inputs['Specular IOR Level'].default_value = .3
    o = N('OutputMaterial'); last = p.outputs[0]
    if haze:   # far ground melts into the sky behind it
        cd = N('CameraData'); lp = N('LightPath'); ms = N('MixShader'); tr = N('BsdfTransparent')
        f = mt('MULTIPLY', mt('SUBTRACT', 1, mt('EXPONENT', mt('DIVIDE', cd.outputs['View Distance'], -haze))), melt)
        L(mt('MULTIPLY', f, lp.outputs['Is Camera Ray']), ms.inputs[0]); L(last, ms.inputs[1]); L(tr.outputs[0], ms.inputs[2]); last = ms.outputs[0]
    L(last, o.inputs[0]); return m
def plain(nm, col, rough=.5, metal=0.0):
    m = bpy.data.materials.new(nm); m.use_nodes = True; p = m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value = (*col, 1); p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    return m
def copper():   # hand-beaten, dulled by weather in patches
    m = plain('copper', (.80, .38, .20), .4, 1.0); t = m.node_tree; p = t.nodes['Principled BSDF']; L = t.links.new; g = t.nodes.new('ShaderNodeNewGeometry')
    def noise(s):
        n = t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = s; n.inputs['Detail'].default_value = 8; L(g.outputs['Position'], n.inputs['Vector']); return n.outputs[0]
    a = noise(.9); q = t.nodes.new('ShaderNodeMapRange'); q.inputs[1].default_value, q.inputs[2].default_value, q.inputs[3].default_value, q.inputs[4].default_value = .35, .65, .28, .58; L(a, q.inputs[0]); L(q.outputs[0], p.inputs['Roughness'])
    r = t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .35, .62; r.color_ramp.elements[0].color, r.color_ramp.elements[1].color = (.86, .43, .23, 1), (.66, .33, .19, 1); L(a, r.inputs[0]); L(r.outputs[0], p.inputs['Base Color'])
    b = t.nodes.new('ShaderNodeBump'); b.inputs['Distance'].default_value = .02; b.inputs['Strength'].default_value = .35; L(noise(5), b.inputs['Height']); L(b.outputs[0], p.inputs['Normal']); return m
def mesh(nm, v, f, mat, smooth=False):
    me = bpy.data.meshes.new(nm); me.from_pydata(v, [], f); me.update(); me.materials.append(mat)
    me.polygons.foreach_set('use_smooth', [smooth]*len(me.polygons)); return link(bpy.data.objects.new(nm, me))
def box(x0, x1, y0, y1, z0, z1, mat, bevel=.03, set_=None):
    v = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    o = mesh('b', v, [(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)], mat)
    if bevel: q = o.modifiers.new('b', 'BEVEL'); q.width = bevel; q.segments = 2
    if set_ is not None: o['set'] = set_
    return o
def lumpy(o, *steps, stretch=None):   # steps = (size, height) of each layer of clouds
    for s, a in steps:
        t = bpy.data.textures.new('t', 'CLOUDS'); t.noise_scale = s; t.noise_depth = 5
        d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = a; d.mid_level = .5; d.texture_coords = 'GLOBAL'
        if stretch: d.texture_coords = 'OBJECT'; d.texture_coords_object = stretch
    return o
def solid(o, voxel, smooth):
    r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True; w = o.modifiers.new('s', 'SMOOTH'); w.factor = .5; w.iterations = smooth; return o
def hull(pts, mat):
    b = bmesh.new(); [b.verts.new(p) for p in pts]; r = bmesh.ops.convex_hull(b, input=b.verts); bmesh.ops.delete(b, geom=[g for g in r['geom_interior'] if isinstance(g, bmesh.types.BMVert)], context='VERTS')
    bmesh.ops.recalc_face_normals(b, faces=b.faces); me = bpy.data.meshes.new('h'); b.to_mesh(me); b.free(); me.materials.append(mat); return link(bpy.data.objects.new('h', me))
def bake(objs):   # apply modifiers, then lay the scans flat on the main direction of every face
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get()
    new = [(o, bpy.data.meshes.new_from_object(o.evaluated_get(dg))) for o in objs]
    for k, (o, me) in enumerate(new):
        o.modifiers.clear(); o.data = me; n = len(me.loops)
        if not n: continue
        co = np.empty(len(me.vertices)*3); me.vertices.foreach_get('co', co); co = co.reshape(-1, 3); vi = np.empty(n, int); me.loops.foreach_get('vertex_index', vi)
        no = np.empty(len(me.polygons)*3); me.polygons.foreach_get('normal', no); no = no.reshape(-1, 3); tot = np.empty(len(me.polygons), int); me.polygons.foreach_get('loop_total', tot)
        ax = np.repeat(np.abs(no).argmax(1), tot); q = co[vi]; rnd = random.Random(o.get('set', k+100)); u = np.where(ax == 0, q[:, 1], q[:, 0])+rnd.uniform(0, 9); v = np.where(ax == 2, q[:, 1], q[:, 2])+rnd.uniform(0, 9)*('set' not in o)
        me.uv_layers.new(name='scan').data.foreach_set('uv', np.stack([u, v], 1).ravel())
def rubble(mat, spots):   # broken stones: a few shapes, reused at many sizes and angles
    kinds = []
    for i in range(7):
        o = lumpy(solid(hull([Vector((random.gauss(0, 1), random.gauss(0, .8), random.gauss(0, .55))).normalized()*random.uniform(.75, 1.1) for _ in range(15)], mat), .05, 3), (.5, .16), (.14, .05)); kinds.append(o)
    bake(kinds)
    for x, y, r in spots:
        o = link(bpy.data.objects.new('s', random.choice(kinds).data)); o.location = (x, y, r*.15); o.scale = (r, r*random.uniform(.7, 1), r*random.uniform(.5, .9)); o.rotation_euler = (random.uniform(-.4, .4), random.uniform(-.4, .4), random.uniform(0, 6.3))
    for o in kinds: o.hide_render = True
MARK = [[(28,76),(43,62),(175,62),(175,90),(147,116),(28,116)], [(28,135),(144,135),(175,166),(175,338),(131,338),(131,196),(106,173),(82,196),(82,254),(28,228)]]
def mark(width, depth, loc, mat):
    cu = bpy.data.curves.new('mark', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = depth/2; k = width/309
    for half in MARK:
        for s in (1, -1):
            sp = cu.splines.new('POLY'); sp.points.add(len(half)-1); sp.use_cyclic_u = True
            for q, (x, y) in zip(sp.points, half): q.co = ((x-182.5)*k*s, (200-y)*k, 0, 1)
    o = link(bpy.data.objects.new('mark', cu)); o.rotation_euler = (pi/2, 0, 0); o.location = loc; cu.materials.append(mat); bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); n = link(bpy.data.objects.new('m', me)); n.matrix_world = o.matrix_world; bpy.data.objects.remove(o); return n
def person(x, y, z, k=1.0, col=(.70, .66, .58), turn_=0.0, step=.16):   # joints wrapped in cloth, 1.75 m tall
    R = Matrix.Rotation(turn_, 3, 'Z'); base = Vector((x, y, z))
    def body(mat, *limbs):
        v, f = [], []
        for pts in limbs:
            for (p0, r0), (p1, r1) in zip(pts, pts[1:]):
                p0, p1 = Vector(p0), Vector(p1); m = max(2, int((p1-p0).length/(min(r0, r1)*.45))+1)
                for i in range(m+1):
                    c, r = p0.lerp(p1, i/m), r0+(r1-r0)*i/m; b = len(v); v.append(c+Vector((0, 0, r)))
                    for a in range(1, 6): v += [c+Vector((math.sin(pi*a/6)*math.cos(pi*j/5), math.sin(pi*a/6)*math.sin(pi*j/5), math.cos(pi*a/6)))*r for j in range(10)]
                    v.append(c-Vector((0, 0, r))); e = len(v)-1
                    f += [(b, b+1+j, b+1+(j+1) % 10) for j in range(10)]+[(b+1+a*10+j, b+11+a*10+j, b+11+a*10+(j+1) % 10, b+1+a*10+(j+1) % 10) for a in range(4) for j in range(10)]+[(e, b+41+(j+1) % 10, b+41+j) for j in range(10)]
        o = mesh('p', [R @ (q*k)+base for q in v], f, mat, True); solid(o, .013*k, 5); bake([o])
    skin, cloth = plain('skin', (.20, .10, .06), .55), plain('cloth', col, .95); s = step
    body(plain('hair', (.012, .009, .008), .6), [((0, .02, 1.665), .098), ((0, .035, 1.62), .09)])
    body(skin, [((0, -.015, 1.63), .088), ((0, -.02, 1.57), .066)], [((0, .01, 1.42), .055), ((0, 0, 1.56), .05)], [((-.27, -s*.9, .86), .035), ((-.27, -s*1.1, .78), .03)], [((.27, s*.8, .84), .035), ((.27, s*.8, .76), .03)])
    body(cloth, [((-.10, .02, 1.37), .095), ((.10, .02, 1.37), .095)], [((-.075, 0, 1.38), .115), ((-.06, 0, 1.12), .115), ((-.075, 0, .95), .125), ((-.085, 0, .62), .12)], [((.075, 0, 1.38), .115), ((.06, 0, 1.12), .115), ((.075, 0, .95), .125), ((.085, 0, .62), .12)],
         [((-.19, .01, 1.38), .062), ((-.25, .03, 1.12), .050), ((-.27, -s*.9, .88), .042)], [((.19, .01, 1.38), .062), ((.25, .05, 1.12), .050), ((.27, s*.8, .86), .042)])
    body(plain('trousers', (.045, .04, .045), .95), [((-.085, 0, .82), .088), ((-.09, -s*.35, .46), .062), ((-.09, -s*.9+.05, .08), .05)], [((.085, 0, .82), .088), ((.09, s*.15, .46), .062), ((.09, s*.9, .10), .05)])
    body(plain('shoe', (.03, .018, .012), .5), [((-.09, -s*.9+.05, .045), .045), ((-.10, -s*.9-.12, .035), .036)], [((.09, s*.9+.02, .06), .045), ((.10, s*.9-.14, .035), .036)])
def sky(elev, rot, strength=.12, dust=2.0):
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; t = w.node_tree; s = t.nodes.new('ShaderNodeTexSky')
    s.sun_elevation, s.sun_rotation = math.radians(elev), math.radians(rot)
    for a, v in (('sun_disc', True), ('sun_size', math.radians(1.2)), ('aerosol_density', dust), ('dust_density', dust)):
        try: setattr(s, a, v)
        except Exception: pass
    b = t.nodes['Background'] if 'Background' in t.nodes else t.nodes.new('ShaderNodeBackground'); t.links.new(s.outputs[0], b.inputs[0]); b.inputs[1].default_value = strength
    o = t.nodes.get('World Output') or t.nodes.new('ShaderNodeOutputWorld'); t.links.new(b.outputs[0], o.inputs[0])
def camera(loc, tgt, lens, f=0, focus=0):
    c = bpy.data.cameras.new('c'); o = link(bpy.data.objects.new('c', c)); o.location = loc; o.rotation_euler = (Vector(tgt)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); c.lens = lens; c.clip_end = 5000; sc.camera = o
    if f: c.dof.use_dof = True; c.dof.aperture_fstop = f; c.dof.focus_distance = focus
def turn(pr, mat, loc, n=64, flute=0):
    v = [(math.cos(2*pi*i/n)*r_*(1+flute*abs(math.sin(8*2*pi*i/n)))+loc[0], math.sin(2*pi*i/n)*r_*(1+flute*abs(math.sin(8*2*pi*i/n)))+loc[1], z+loc[2]) for z, r_ in pr for i in range(n)]
    return mesh('t', v, [(j*n+i, j*n+(i+1)%n, (j+1)*n+(i+1)%n, (j+1)*n+i) for j in range(len(pr)-1) for i in range(n)], mat, True)
def chhatri(x, y, k, st):   # domed pavilion
    box(x-2.1*k, x+2.1*k, y-2.1*k, y+2.1*k, 0, .5*k, st, .04)
    for a in (-1, 1):
        for b in (-1, 1): turn([(.5*k, .26*k), (.7*k, .26*k), (.72*k, .17*k), (2.9*k, .15*k), (2.95*k, .27*k), (3.2*k, .30*k)], st, (x+a*1.55*k, y+b*1.55*k, 0), 20)
    box(x-2.0*k, x+2.0*k, y-2.0*k, y+2.0*k, 3.2*k, 3.5*k, st, .03); box(x-2.6*k, x+2.6*k, y-2.6*k, y+2.6*k, 3.5*k, 3.65*k, st, .03)
    turn([(3.65*k, 1.75*k), (3.95*k, 1.75*k), (4.0*k, 1.6*k)] + [((4.0+1.7*math.sin(q))*k, (1.62*math.cos(q)**.85*(1+.12*math.sin(2*q))+.02)*k) for q in [pi/2*i/16 for i in range(1, 16)]] + [(5.75*k, .16*k), (5.9*k, .22*k), (6.0*k, .07*k), (6.6*k, .01*k)], st, (x, y, 0), 96, .025)
def ground(mat, amp=1.2, scale=14, n=420, far=2600):   # fine near the middle, coarse towards the horizon
    g = [(lambda u: math.copysign(abs(u)**3, u)*far)(2*i/n-1) for i in range(n+1)]
    o = mesh('g', [(x, y, 0) for y in g for x in g], [(j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i) for j in range(n) for i in range(n)], mat, True)
    for s, a in ((scale, amp), (scale*.16, amp*.12)):
        t = bpy.data.textures.new('g', 'CLOUDS'); t.noise_scale = s; t.noise_depth = 4; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = a; d.direction = 'Z'
    return o
def hills(mat, high=42):   # low worn hills, mostly lost in haze
    from mathutils import noise
    v, f, nx, ny = [], [], 360, 26
    for j in range(ny+1):
        for i in range(nx+1):
            x, y = (i/nx-.5)*5200, 1250+j*45; e = math.sin(pi*j/ny); h = max(0, noise.fractal(Vector((x/520, y/420, 3.7)), .9, 2.1, 7)+.10)
            v.append((x, y, -3+high*e*(h**.8)*1.5))
    f = [(j*(nx+1)+i, j*(nx+1)+i+1, (j+1)*(nx+1)+i+1, (j+1)*(nx+1)+i) for j in range(ny) for i in range(nx)]; return mesh('hills', v, f, mat, True)

earth = lambda **k: scan('earth', ('sandy_gravel_02', 2.5), ('sandy_gravel_02', 7.3, 1.1), tint=(1.16, 1.20, 1.14), streaks=0, sand=0, wear=0, haze=560, lumps=.06, **k)
if name == 'carved':       # a raw block of sandstone, half worked into the Taksh mark
    st = scan('raw', ('sandstone_cracks', 3.4), tint=(.90, .87, .79), box=True, streaks=.7, sand=.5, wear=.3, lumps=.05); cut = scan('cut', ('worn_rock_natural_01', 2.4), tint=(1.12, .94, .78), streaks=0, sand=0, wear=.3)
    pts = [(random.uniform(-4.5, 4.5), random.uniform(-1.75, -1.45), random.uniform(.6, 8.9)) for _ in range(12)]
    pts += [(sx*random.uniform(4.1, 4.9), y, z) for sx in (-1, 1) for y in (-1.6, .6, 2.7) for z in (-1, 2.2+random.random(), 5.3+random.random(), 8.2+random.random())]+[(x+random.uniform(-.5, .5), y, 9.2+random.uniform(-.5, 1.0)) for x in (-3.2, -1, 1.4, 3.3) for y in (-1.2, 2.2)]
    beds = link(bpy.data.objects.new('beds', None)); beds.scale = (5, 5, .55); beds.rotation_euler = (.05, .07, 0)
    body = solid(hull(pts, st), .05, 3); lumpy(body, (2.6, .75)); lumpy(body, (1, .42), stretch=beds); lumpy(body, (.55, .16), (.16, .05))
    tool = mark(6.0, 3.6, (0, -2.0, 4.9), cut); q = body.modifiers.new('cut', 'BOOLEAN'); q.object = tool; q.operation = 'DIFFERENCE'; q.solver = 'EXACT'; tool.hide_render = True
    bake([body]); mark(5.9, .5, (0, -.45, 4.9), copper())
    rubble(st, [(random.gauss(0, 3.6), -1.9-abs(random.gauss(0, 1.3)), .04+.42*random.random()**4) for _ in range(330)]+[(sx*random.uniform(4.7, 6.8), random.uniform(-2, 2), .05+.5*random.random()**3) for sx in (-1, 1) for _ in range(28)])
    o = ground(earth(), amp=.5, scale=6); bake([o]); hills(earth(melt=.94)); sky(17, 256, .13)
    camera((-9.5, -23 if not PORT else -30, 1.1), (-5.2 if not PORT else 0, 0, 5.4 if not PORT else 7.6), 32 if not PORT else 34)
elif name == 'keystone':   # a colossal arch that stands only because of its keystone
    st = scan('st', ('worn_rock_natural_01', 2.6), ('worn_rock_natural_01', 6.1, .8), tint=(1.16, 1.0, .85), streaks=.6, sand=.5, wear=.6, lumps=.05); R0, R1, D, n = 12.0, 16.6, 5.0, 17; zc = 11.0; blocks = []
    def worn(o, w=.12):
        b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = 2; blocks.append(lumpy(solid(o, .065, 3), (1.6, .16), (.45, .10), (.14, .035)))
    for i in range(n):
        a0, a1 = pi*i/n, pi*(i+1)/n; g = .003; a0 += g; a1 -= g; key = i == n//2
        r1 = R1 + (1.9 if key else random.uniform(-.25, .25)); r0 = R0 - (1.0 if key else random.uniform(-.1, .1)); y = -.7 if key else random.uniform(-.12, .12)
        q = [(math.cos(a)*r, z, math.sin(a)*r+zc) for z in (-D/2+y, D/2) for a, r in ((a0, r0), (a0, r1), (a1, r1), (a1, r0))]
        o = mesh('v', q, [(0,1,2,3),(7,6,5,4),(0,4,5,1),(1,5,6,2),(2,6,7,3),(3,7,4,0)], copper() if key else st)
        if key: b = o.modifiers.new('b', 'BEVEL'); b.width = .08; b.segments = 3
        else: worn(o)
    for s in (-1, 1):
        for k in range(4): x0, x1 = sorted((s*(R0-.05-(k == 0)*.7), s*(R1+.05+(k == 0)*.7))); worn(box(x0, x1, -D/2-.1*(k == 0), D/2, -1.5+k*3.13, 1.62+k*3.13, st, 0))
    bake(blocks); mark(2.1, .3, (0, -D/2-.72, zc+(R0+R1)/2+.2), plain('ink', (.012, .02, .11), .45))
    rubble(st, [(sx*random.uniform(10.2, 19)+random.gauss(0, .6), random.uniform(-6.5, 4), .05+.75*random.random()**5) for sx in (-1, 1) for _ in range(110)]+[(random.uniform(-40, 40), random.uniform(-36, 40), .03+.3*random.random()**6) for _ in range(260)])
    o = ground(earth(), amp=1.3, scale=22); bake([o]); hills(earth(melt=.94))
    person(3.1, 16, .1, 1, (.72, .68, .60), 2.9); person(4.3, 15.4, .1, .95, (.28, .045, .05), 3.3, .1); sky(13, 262, .15, 3)
    camera((-7.0, -47 if not PORT else -66, 1.8), (.6, 0, 13.4 if not PORT else 25), 27 if not PORT else 34)
else:                      # a stepwell: many small climbs to the same monument
    lv, sz, rise = 9, 9.0, 2.7; st = scan('st', ('sandstone_blocks_04', 2.8), ('worn_rock_natural_01', 2.1), tint=(1.10, .98, .84), damp=-lv*rise+.5, streaks=.5, sand=.55, wear=.9, joints=.45); dome = scan('dome', ('worn_rock_natural_01', 2.0), tint=(1.16, 1.0, .84), box=True, streaks=.5, sand=0, wear=.5)
    def flight(x, top, y0, l):   # one triangular pair of stairs against a wall
        k = 9; w = sz/2/k; z0 = top-rise-.2; hs = [top-rise*i/k+random.uniform(-.018, .012) for i in range(k)]; p = [(x-sz/2, z0)]
        for i in range(k-1, -1, -1): p += [(x-w*(i+1), hs[i]), (x-w*i, hs[i])]
        p = p[:-1]
        for i in range(k): p += ([(x+w*i, hs[i])] if i else [])+[(x+w*(i+1), hs[i])]
        p.append((x+sz/2, z0)); n = len(p); o = mesh('f', [(a, y, b) for y in (y0-1.15, y0) for a, b in p], [tuple(range(n)), tuple(range(2*n-1, n-1, -1))]+[(i, i+n, (i+1) % n+n, (i+1) % n) for i in range(n)], st)
        b = o.modifiers.new('b', 'BEVEL'); b.width = .022; b.segments = 2; b.limit_method = 'ANGLE'; o['set'] = l
    for l in range(lv):
        top = -l*rise; half = 40.5 - l*4.5+4.5; y = 34 - l*2.6; box(-70, 70, y, y+2.75, top-rise, top, st, .045, l); c = int(half//sz)
        for i in range(-c, c+1): flight(i*sz + (l % 2)*sz/2, top, y, l)
        for s in (-1, 1): a, b = sorted((s*(half-2), s*70)); box(a, b, y-26-l, y+1, top-rise, top, st, .045, l)
    land = earth(); box(-2600, 2600, 36.7, 3000, -3, 0, land, 0, 0); box(-1500, -70, -300, 36.7, -3, 0, land, 0, 0); box(70, 1500, -300, 36.7, -3, 0, land, 0, 0); hills(earth(melt=.94))
    for x, y, k in ((-13, 41, 1.15), (27, 41, 1.15), (-31, 46, 1.0), (45, 46, 1.0)): chhatri(x, y, k, dome)
    box(2.2, 11.8, 40.0, 42.0, 0, 1.25, st, .06, 3); box(1.7, 12.3, 39.6, 42.4, 0, .4, st, .05, 4)
    bake([o for o in bpy.data.objects if o.type == 'MESH']); mark(9, .7, (7, 41, 5.2), copper())
    rubble(dome, [(random.uniform(-70, 75), random.uniform(37, 75), .03+.35*random.random()**5) for _ in range(420)])
    wt = plain('water', (.012, .035, .035), .03); wt.node_tree.nodes['Principled BSDF'].inputs['IOR'].default_value = 1.33; bt = -lv*rise+.5; mesh('w', [(-80,-60,bt),(80,-60,bt),(80,40,bt),(-80,40,bt)], [(0,1,2,3)], wt)
    person(4.5, 34-8*2.6-.6, -7*rise, 1.0, (.74, .70, .62), 1.5); person(-9, 34-4*2.6-.5, -4*rise, 1.0, (.33, .05, .055), -1.4); person(13.5, 34-2*2.6-.5, -2*rise, 1.0, (.05, .07, .20), 1.7)
    sky(21, 258, .15); camera((-19, -14, 3.0) if not PORT else (-9, -26, 4.0), (3.0, 34, 5.0) if not PORT else (5.5, 34, 7.0), 24 if not PORT else 27)
sc.render.engine = 'CYCLES'; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'OPTIX'; p.get_devices()
for d in p.devices: d.use = d.type == 'OPTIX'
sc.cycles.device = 'GPU'; sc.cycles.samples = int(S); sc.cycles.use_denoising = True; sc.render.resolution_x, sc.render.resolution_y = int(W), int(H)
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = 0
sc.render.filepath = out; bpy.ops.render.render(write_still=True)
