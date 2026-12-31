# Author: Claude Opus 5.6
# yaca 宣发片的实物底片：Blender（bpy 5.3，Cycles 路径追踪）在 Mac Studio 上渲染。屏幕留给真机录像，底片只负责机身、桌面与光。
#   python plate.py <镜头> <输出.png> [宽] [采样]
# 输出：<镜头>.png 是整幅画面（屏幕按录像的平均亮度发光，光会落到桌面上）；<镜头>.json 记屏幕四角在画面里的像素坐标，供页面把录像贴进去；<镜头>_glass.png 是熄屏时玻璃上的反光。
import bpy, sys, json, math, os
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
shot, out = sys.argv[1], sys.argv[2]; W = int(sys.argv[3]) if len(sys.argv) > 3 else 1920; SPP = int(sys.argv[4]) if len(sys.argv) > 4 else 96
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
C = lambda h, k=1: tuple([(((h >> s & 255) / 255) ** 2.2) * k for s in (16, 8, 0)] + [1])
def mat(name, color, rough=.5, metal=0, coat=0, emit=0, bump=0, scale=400, trans=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; n = m.node_tree.nodes; b = n['Principled BSDF']; L = m.node_tree.links
    b.inputs['Base Color'].default_value = color; b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = .04; b.inputs['Transmission Weight'].default_value = trans
    if emit: b.inputs['Emission Color'].default_value = color; b.inputs['Emission Strength'].default_value = emit
    if bump: t = n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 6; u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump; u.inputs['Distance'].default_value = .0004; L.new(t.outputs[0], u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal'])
    return m
def wood():
    # 深胡桃木桌面：沿 X 方向的年轮，粗糙度随纹理变
    m = bpy.data.materials.new('desk'); m.use_nodes = True; n = m.node_tree.nodes; L = m.node_tree.links; b = n['Principled BSDF']
    co = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.1, 9, 9); L.new(co.outputs['Object'], mp.inputs[0])
    a = n.new('ShaderNodeTexNoise'); a.inputs['Scale'].default_value = 3.2; a.inputs['Detail'].default_value = 12; a.inputs['Roughness'].default_value = .62; a.inputs['Distortion'].default_value = .7; L.new(mp.outputs[0], a.inputs['Vector'])
    r = n.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position = .32; e[0].color = C(0x2a1c14); e[1].position = .72; e[1].color = C(0x6b4a33); L.new(a.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color'])
    q = n.new('ShaderNodeMapRange'); q.inputs[3].default_value = .34; q.inputs[4].default_value = .52; L.new(a.outputs[0], q.inputs[0]); L.new(q.outputs[0], b.inputs['Roughness'])
    u = n.new('ShaderNodeBump'); u.inputs['Strength'].default_value = .12; u.inputs['Distance'].default_value = .0006; L.new(a.outputs[0], u.inputs['Height']); L.new(u.outputs[0], b.inputs['Normal']); return m
def box(name, size, at, m, bevel=.002, rot=(0, 0, 0), seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at, rotation=rot); o = bpy.context.object; o.name = name; o.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel: v = o.modifiers.new('b', 'BEVEL'); v.width = bevel; v.segments = seg; v.limit_method = 'ANGLE'
    bpy.ops.object.shade_smooth_by_angle(angle=.6); o.data.materials.append(m); return o
def frame(name, w, h, b, low, d, m, bevel):
    # 一整块边框：外框减内框，四角没有拼缝；开口内沿也倒角
    import bmesh
    me = bpy.data.meshes.new(name); g = bmesh.new(); X, T, B = w / 2 + b, h / 2 + b, -h / 2 - low; o = [(-X, T), (X, T), (X, B), (-X, B)]; i = [(-w / 2, h / 2), (w / 2, h / 2), (w / 2, -h / 2), (-w / 2, -h / 2)]
    V = [[g.verts.new((x, y, z)) for x, z in r] for y in (-d / 2, d / 2) for r in (o, i)]
    for k in range(4):
        n = (k + 1) % 4; g.faces.new((V[0][k], V[1][k], V[1][n], V[0][n])); g.faces.new((V[2][n], V[3][n], V[3][k], V[2][k])); g.faces.new((V[0][n], V[2][n], V[2][k], V[0][k])); g.faces.new((V[1][k], V[3][k], V[3][n], V[1][n]))
    bmesh.ops.recalc_face_normals(g, faces=g.faces); g.to_mesh(me); g.free(); ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    v = ob.modifiers.new('b', 'BEVEL'); v.width = bevel; v.segments = 5; v.limit_method = 'ANGLE'; bpy.ops.object.shade_smooth_by_angle(angle=.6); me.materials.append(m); return ob
def text(s, size, at, rot, m, parent=None):
    c = bpy.data.curves.new(s, 'FONT'); c.body = s; c.size = size; c.align_x = 'CENTER'; c.extrude = .0002; o = bpy.data.objects.new(s, c); sc.collection.objects.link(o); o.location = at; o.rotation_euler = rot; c.materials.append(m); o.parent = parent; return o
def area(at, look, size, power, color=0xffffff, sy=None):
    d = bpy.data.lights.new('a', 'AREA'); d.size = size; d.energy = power; d.color = C(color)[:3]
    if sy: d.shape = 'RECTANGLE'; d.size_y = sy
    o = bpy.data.objects.new('a', d); sc.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector(look) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); return o
PL = mat('plastic', C(0x17181b), .42, bump=.25, scale=900); GL = mat('gloss', C(0x0b0c0e), .12, coat=.6); AL = mat('alu', C(0xb9bdc4), .28, 1); KEY = mat('key', C(0x1c1d20), .5, bump=.2, scale=1200); GREY = mat('legend', C(0xb9bdc4), .6)
WALL = mat('wall', C(0xc9ccd2), .9, bump=.35, scale=260); LED = mat('led', C(0x4aa3ff), .4, emit=6)
def screen(parent, w, h, at, emit):
    # 发光面：亮度取录像的平均值，偏冷白；玻璃另放一层
    bpy.ops.mesh.primitive_plane_add(size=1, location=at, rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; o.scale = (w, h, 1); o.name = 'screen'; o.data.materials.append(mat('panel', C(EMIT) if emit else C(0x020203), .35 if emit else .08, emit=emit, coat=0 if emit else 1)); o.parent = parent; return o
def empty(at=(0, 0, 0), rot=(0, 0, 0)): o = bpy.data.objects.new('e', None); sc.collection.objects.link(o); o.location = at; o.rotation_euler = rot; return o
def monitor(at, emit, yaw=0, tilt=-.05):
    # 一台 16:9 的办公显示器：屏幕 0.41 × 0.2305 米（18.5 寸，1366 × 768），黑色磨砂边框，厚机身，圆底座
    w, h, b = .41, .2305, .017; z = .13 + h / 2; e = empty((at[0], at[1], 0), (0, 0, yaw)); p = empty((0, 0, z), (tilt, 0, 0)); p.parent = e
    def ch(o): o.parent = p; return o
    ch(frame('bezel', w, h, b, b * 1.75, .03, PL, .0024))
    ch(box('back', (w * .92, .034, h * .9), (0, .03, 0), PL, .012)); ch(box('led', (.006, .001, .0018), (w / 2 - .004, -.0154, -h / 2 - b * .95), LED, 0))
    s = screen(p, w, h, (0, -.0095, 0), emit)
    n = box('neck', (.06, .022, .16), (0, .05, .085), PL, .006); n.parent = e
    bpy.ops.mesh.primitive_cylinder_add(radius=.115, depth=.012, location=(0, .045, .006), vertices=128); d = bpy.context.object; d.scale = (1.15, .85, 1); v = d.modifiers.new('b', 'BEVEL'); v.width = .004; v.segments = 5; v.limit_method = 'ANGLE'; bpy.ops.object.shade_smooth_by_angle(angle=.6); d.data.materials.append(PL); d.parent = e
    return s
def keyboard(at, yaw=0):
    e = empty(at, (0, 0, yaw)); u = .0188; box('kb', (.445, .15, .014), (0, 0, .009), PL, .004, (.03, 0, 0)).parent = e
    rows = [(0, [1, None, 1, 1, 1, 1, .5, 1, 1, 1, 1, .5, 1, 1, 1, 1]), (1.35, [1] * 13 + [2]), (2.35, [1.5] + [1] * 12 + [1.5]), (3.35, [1.75] + [1] * 11 + [2.25]), (4.35, [2.25] + [1] * 10 + [2.75]), (5.35, [1.25, 1.25, 1.25, 6.25, 1.25, 1.25, 1.25, 1.25])]
    def cap(x, y, w): box('cap', (w * u - .0024, u - .0024, .008), (-.214 + (x + w / 2) * u, .058 - y * u, .0225 - y * .0006 * .9), KEY, .0018, (.03, 0, 0), 3).parent = e
    for y, r in rows:
        x = 0
        for w in r:
            if w is None: x += 1; continue
            if w == .5: x += .5; continue
            cap(x, y, w); x += w
    for y in (1.35, 2.35): [cap(15.35 + i, y, 1) for i in range(3)]
    for x, y in ((16.35, 4.35), (15.35, 5.35), (16.35, 5.35), (17.35, 5.35)): cap(x, y, 1)
    for r in range(5): [cap(18.7 + i, 1.35 + r, 1) for i in range(4)]
def mouse(at, yaw=0):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=64, ring_count=32, location=(at[0], at[1], .001), rotation=(0, 0, yaw)); o = bpy.context.object; o.scale = (.031, .056, .034); o.data.materials.append(PL); bpy.ops.object.shade_smooth()
    f = lambda d: (at[0] - math.sin(yaw) * d, at[1] + math.cos(yaw) * d)
    bpy.ops.mesh.primitive_cylinder_add(radius=.0085, depth=.0055, location=(*f(.027), .0245), rotation=(0, math.pi / 2, yaw)); w = bpy.context.object; w.data.materials.append(GL); bpy.ops.object.shade_smooth_by_angle(angle=.6)
def tower(at, yaw=0):
    e = empty(at, (0, 0, yaw)); box('case', (.18, .42, .4), (0, 0, .2), PL, .004).parent = e
    for z in (.36, .31): box('bay', (.15, .004, .042), (0, -.211, z), GL, .001).parent = e
    for x in (.03, .055):
        box('usb', (.0148, .0016, .0072), (x, -.2106, .235), AL, .0006).parent = e; box('hollow', (.0128, .0012, .0052), (x, -.2113, .235), GL, 0).parent = e; box('tongue', (.0112, .0014, .0018), (x, -.2115, .2362), mat('tongue', C(0xe8e8e8), .5), 0).parent = e
    bpy.ops.mesh.primitive_cylinder_add(radius=.009, depth=.004, location=(-.05, -.2115, .237), rotation=(math.pi / 2, 0, 0)); b = bpy.context.object; b.data.materials.append(AL); b.parent = e; box('pled', (.003, .002, .003), (-.02, -.2125, .237), LED, 0).parent = e
    for i in range(14): box('vent', (.13, .002, .0025), (0, -.2108, .06 + i * .0095), GL, 0).parent = e
TW = ((.0, .3, -.12), -.32)
def tower_slot(dy, x=.03, z=.235):
    # 机箱正面第一个 USB 口的世界坐标；dy 是离面板的距离
    a = TW[1]; y = -.2115 + dy; return (TW[0][0] + math.cos(a) * x - math.sin(a) * y, TW[0][1] + math.sin(a) * x + math.cos(a) * y, TW[0][2] + z)
def stick(at, rot):
    # U 盘：铝壳加黑色塑料，插头朝 -Y
    e = empty(at, rot); box('body', (.0185, .043, .0085), (0, 0, 0), mat('stick', C(0x000080), .3, coat=.5), .0022).parent = e; box('plug', (.0122, .0125, .0046), (0, -.0275, 0), AL, .0004).parent = e
    for x in (-.0028, .0028): box('hole', (.0022, .0022, .0002), (x, -.029, .0023), GL, 0).parent = e
    bpy.ops.mesh.primitive_torus_add(major_radius=.0042, minor_radius=.0009, location=(0, .0245, 0)); o = bpy.context.object; o.data.materials.append(AL); o.parent = e; return e
def tablet(at, lean, emit, yaw=0):
    # 华硕 VivoTab Smart ME400C（K0X）：262.5 × 171 × 9.7 毫米，屏幕 223.6 × 125.8 毫米。底边着地，向后靠
    W2, H2, D = .2625, .171, .0097; e = empty((at[0], at[1], at[2]), (0, 0, yaw)); p = empty((0, 0, H2 / 2 * math.cos(lean) + .002), (-lean, 0, 0)); p.parent = e
    box('shell', (W2, D, H2), (0, D / 2 + .0006, 0), PL, .0042).parent = p; g = box('glass', (W2 - .0022, .0012, H2 - .0022), (0, 0, 0), GL, .0005); g.parent = p
    s = screen(p, .2236, .1258, (0, -.0008, .002), emit)
    text('ASUS', .0062, (-.099, -.0009, .0735), (math.pi / 2, 0, 0), GREY, p)
    for x, z in ((-.0021, .0021), (.0021, .0021), (-.0021, -.0021), (.0021, -.0021)): q = box('win', (.0038, .0002, .0038), (x, -.0009, -.0735 + z), GREY, 0); q.parent = p
    bpy.ops.mesh.primitive_cylinder_add(radius=.0016, depth=.0004, location=(0, -.0008, .0775), rotation=(math.pi / 2, 0, 0)); c = bpy.context.object; c.data.materials.append(mat('lens', C(0x1a2436), .05, coat=1)); c.parent = p
    box('stand', (.12, .004, .11), (0, .042, H2 / 2 * -.35), AL, .001, (.62, 0, 0)).parent = p; return s
def phone(at, look, emit):
    # 手机竖拿着对准显示器：机身 72 × 150 × 8 毫米，屏幕 67 × 145。取景画面由页面贴进去
    d = (Vector(look) - Vector(at)).normalized(); e = empty(at); e.rotation_euler = d.to_track_quat('Y', 'Z').to_euler()
    box('phone', (.072, .008, .15), (0, .0042, 0), mat('phone', C(0x23262c), .3, .6), .0038).parent = e; g = box('pglass', (.0706, .0008, .1486), (0, -.0002, 0), GL, .0003); g.parent = e
    return screen(e, .067, .145, (0, -.0008, 0), emit)
def room(tone=0xc9ccd2):
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, .1, 0)); o = bpy.context.object; o.scale = (3.4, 1.5, 1); o.data.materials.append(wood()); bpy.ops.mesh.primitive_plane_add(size=6, location=(0, .85, 1), rotation=(math.pi / 2, 0, 0)); bpy.context.object.data.materials.append(WALL)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = C(0x9fb0cc); w.node_tree.nodes['Background'].inputs[1].default_value = .18
def camera(at, look, mm, focus=None, f=5.6):
    d = bpy.data.cameras.new('c'); d.lens = mm; d.sensor_width = 36; o = bpy.data.objects.new('c', d); sc.collection.objects.link(o); o.location = at; o.rotation_euler = (Vector(look) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); sc.camera = o
    if focus: d.dof.use_dof = True; d.dof.focus_distance = (Vector(focus) - Vector(at)).length; d.dof.aperture_fstop = f
EMIT = 0xa9c8dc
GLASS = shot.endswith('_glass'); base = shot.replace('_glass', ''); E = 0 if GLASS else 1.15
room()
if base in ('desk', 'desk_side'):
    S = monitor((0, .12), E, 0); keyboard((-.02, -.2, 0)); mouse((.3, -.19), .12); tower((.52, .22, 0), -.12); stick((-.33, -.17, .005), (0, 0, .7))
    area((-1.1, -.9, 1.5), (0, .1, .2), .9, 26, 0xfff1dd); area((1.4, -.2, 1.2), (.1, .1, .2), .5, 9, 0xcfe0ff)
    if base == 'desk': camera((0, -1.16, .5), (0, .045, .185), 46, (0, .11, .25), 8)
    else: camera((-.62, -.86, .46), (.06, .06, .19), 45, (0, .11, .25), 7)
if base == 'phone':
    M = monitor((0, .12), E, 0); keyboard((-.02, -.2, 0)); mouse((.3, -.19), .12); tower((.52, .22, 0), -.12); S = phone((.135, -.36, .245), (-.02, .11, .25), .8)
    area((-1.1, -.9, 1.5), (0, .1, .2), .9, 26, 0xfff1dd); area((1.4, -.2, 1.2), (.1, .1, .2), .5, 9, 0xcfe0ff); camera((.05, -.92, .36), (.035, -.1, .215), 46, (.13, -.35, .245), 5.6)
if base in ('tablet', 'tablet_side'):
    S = tablet((0, 0, 0), .30, E); stick((.2, -.04, .005), (0, 0, -.5))
    area((-.7, -.7, .95), (0, 0, .08), .6, 9, 0xfff1dd); area((.9, -.1, .7), (0, 0, .08), .35, 3.4, 0xcfe0ff)
    if base == 'tablet': camera((0, -.55, .245), (0, .01, .078), 50, (0, .02, .085), 9)
    else: camera((-.36, -.44, .25), (.02, .0, .07), 50, (0, .02, .085), 7)
if base == 'stick':
    S = None; tower((.0, .3, -.12), -.32); stick(tuple(tower_slot(-.055)), (0, 0, math.pi - .32)); area((-.6, -.5, .7), (0, 0, .1), .4, 6, 0xfff1dd); area((.7, -.3, .5), (0, 0, .1), .3, 3, 0xcfe0ff); q = tower_slot(-.03); camera((q[0] - .16, q[1] - .24, q[2] + .11), (q[0] + .012, q[1], q[2]), 58, q, 8)
r = sc.render; r.engine = 'CYCLES'; cy = sc.cycles; p = bpy.context.preferences.addons['cycles'].preferences; p.compute_device_type = 'METAL'; p.get_devices()
for d in p.devices: d.use = d.type == 'METAL'
cy.device = 'GPU'; cy.samples = SPP; cy.use_adaptive_sampling = True; cy.adaptive_threshold = .01; cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'; cy.max_bounces = 10; cy.seed = 7
r.resolution_x = W; r.resolution_y = W * 9 // 16; r.resolution_percentage = 100; r.film_transparent = False; r.image_settings.file_format = 'PNG'; r.image_settings.color_depth = '8'; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35
bpy.context.view_layer.update()
QUADS = {}
for key, S in (('quad', S), ('back', globals().get('M'))):
    if not S: continue
    q = [S.matrix_world @ Vector((x, y, 0)) for x, y in ((-.5, .5), (.5, .5), (.5, -.5), (-.5, -.5))]; v = [world_to_camera_view(sc, sc.camera, k) for k in q]; QUADS[key] = [[round(k.x * 1920, 3), round((1 - k.y) * 1080, 3)] for k in v]
if QUADS: json.dump(QUADS, open(os.path.splitext(out)[0] + '.json', 'w'))   # 四角按 1920 × 1080 画面的像素给出
r.filepath = os.path.abspath(out); bpy.ops.render.render(write_still=True); print('saved', out)
