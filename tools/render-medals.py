"""Run blender -b --factory-startup -t 4 -P tools/render-medals.py from racing/.
UI art only. All dimensions in the XY plane, camera above the positive Z axis.
"""
from pathlib import Path
from math import cos, sin, tau, radians
import bpy
from mathutils import Vector

out = Path(__file__).resolve().parents[1] / 'medals'
out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 12
scene.cycles.use_denoising = True
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = 512
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'WEBP'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.quality = 96
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Very High Contrast'
scene.view_settings.exposure = -.53
scene.world = bpy.data.worlds.new('Studio')
scene.world.color = (.18, .2, .28)
bpy.ops.object.camera_add(location=(1.9, -1.6, 9.5))
cam = bpy.context.object
cam.data.type = 'ORTHO'
cam.data.ortho_scale = 2.19
cam.rotation_euler = (radians(9.56), radians(11.16), radians(-1.9))
cam.location = cam.rotation_euler.to_matrix() @ Vector((0,0,10))
scene.camera = cam

def area(x,y,z,width,height,energy,tint=(1,1,1)):
    bpy.ops.object.light_add(type='AREA', location=(x,y,z))
    obj = bpy.context.object
    obj.rotation_euler = (-obj.location).to_track_quat('-Z','Y').to_euler()
    obj.data.shape = 'RECTANGLE'
    obj.data.size = width
    obj.data.size_y = height
    obj.data.energy = energy
    obj.data.color = tint

area(-3,4,4,5,2,410)
area(3,-1,2,.48,5,220,(.7,.85,1))
area(-.9,.65,4,.85,5,72)
area(1.7,-3,1,3,.6,125)
area(-3,-1,-1,.6,3,200,(.65,.85,1))

def material(name,color,rough=.24,metal=.93):
    m = bpy.data.materials.new(name)
    if not m.use_nodes:
        m.use_nodes = True
    s = m.node_tree.nodes.get('Principled BSDF')
    s.inputs['Base Color'].default_value = (*color,1)
    s.inputs['Roughness'].default_value = rough
    s.inputs['Metallic'].default_value = metal
    return m

def mesh(points,faces,mat,bevel=0):
    data = bpy.data.meshes.new(mat.name)
    data.from_pydata(points,[],faces)
    obj = bpy.data.objects.new(mat.name,data)
    scene.collection.objects.link(obj)
    data.materials.append(mat)
    if bevel:
        b = obj.modifiers.new('Polished edge','BEVEL')
        b.width = bevel
        b.segments = 3
        obj.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    return obj

def polar(a,r):
    return cos(a)*r, sin(a)*r

def lathe(profile,mat,n=128,start=0,end=tau):
    closed = end-start==tau
    pts,faces = [],[]
    k=len(profile)
    for i in range(n+int(not closed)):
        a = start+(end-start)*i/n
        pts.extend([(*polar(a,r),z) for r,z in profile])
    for i in range(n):
        for j in range(k):
            a,b=i*k,((i+1)%n if closed else i+1)*k
            h=(j+1)%k
            faces.append((a+j,b+j,b+h,a+h))
    if not closed:
        faces.extend([tuple(range(k)),tuple(reversed(range(n*k,n*k+k)))])
    mesh(pts,faces,mat)

def solid(xy,z1,z2,mat,bevel=0):
    pts = [(x,y,z) for z in [z1,z2] for x,y in xy]
    n = len(xy)
    faces = [tuple(reversed(range(n))),tuple(range(n,n*2))]
    for i in range(n):
        j = (i+1)%n
        faces.append((i,j,n+j,n+i))
    obj = mesh(pts,faces,mat,bevel)
    if obj.data.polygons[1].normal.z < 0:
        obj.data.flip_normals()

def band(inner,outer,z,mat,cut=.01,n=128,start=0,end=tau):
    lathe([(outer,z-.04),(outer,z-cut),(outer-cut,z),(inner+cut,z),(inner,z-cut),(inner,z-.04)],mat,n,start,end)

carbon = material('Black ceramic',(.009,.013,.028),.34,.38)
ink = material('Sapphire enamel',(.014,.028,.065),.22,.55)
ruby = material('Apex red',(.85,.002,.04),.21,.38)
white = material('Porcelain',(.95,.97,1),.2,.5)

def jewel():
    # A brilliant in side view, with a split pavilion and a broad table.
    colors=[(.008,.025,.5),(.04,.18,.98),(.015,.66,1),(.1,.94,1),(.58,.93,1),(.93,.99,1),(.39,.17,.98)]
    cuts=[material('Prism',color,.21,.42) for color in colors]
    a,b,c,d = [(-.39,.38,.28),(-.21,.41,.32),(.21,.41,.32),(.39,.38,.28)]
    e,f,g,h,i = [(-.71,.075,.22),(-.39,.075,.36),(0,.075,.42),(.39,.075,.36),(.71,.075,.22)]
    j,k,l = [(-.18,-.34,.28),(0,-.624,.19),(.18,-.34,.28)]
    for p,q,r,idx in [
        (e,f,a,2),(a,f,b,5),(b,f,g,2),(b,g,c,4),(c,g,h,5),(c,h,d,2),(d,h,i,1),
        (e,j,f,1),(e,k,j,3),(j,k,g,2),(f,j,g,4),(k,l,g,1),(g,l,h,3),(h,l,i,0),(l,k,i,6)]:
        pts=[(x,y+.025,z) for x,y,z in (p,q,r)]
        mesh(pts,[(0,1,2)],cuts[idx])
    solid([(x,y+.025) for x,y,z in [a,b,c,d,i,k,e]],.13,.185,white,.009)

def medal(tier,color,rank):
    gem = tier=='diamond'
    metal = material(tier,color,.225)
    satin = material('Satin',tuple(v*.46 for v in color),.32)
    edge = material('Edge',tuple(v**.58 for v in color),.16)
    lathe([(1,-.078),(1,.015),(.975,.045),(.01,.045),(.01,-.11),(.96,-.11)],metal,96)
    band(.87,1,.079,metal,.027,96)
    band(.79,.907,.089,carbon,.012)
    band(.752,.807,.115,edge,.015)
    band(.900,.919,.104,edge,.006)
    for side in [0,180]:
        for i in range(-4,4):
            a=radians(side+i*7)
            r=.809 if i%2 else .849
            band(r,r+.04,.091,metal,.001,4,a,a+radians(7))
    for offset in [90,270]:
        for sign in [-1,1]:
            a,b=sorted([radians(offset+sign*u) for u in [19,57]])
            band(.839,.866,.095,metal,.005,16,a,b)
        for i in range(rank):
            a=radians(offset+(i-(rank-1)/2)*8)
            band(.812,.897,.107,edge,.009,3,a-.039,a+.039)
    lathe([(.76,.044),(.76,.095),(.69,.103),(0,.103),(0,.044)],ink if gem else satin)
    band(.681,.704,.113,metal,.006)
    if gem:
        jewel()
    else:
        # Raised version of the game's two-piece favicon mark.
        for points,mat in [
            ([(4,52),(33,12),(46,12),(51,35),(39,35),(37,25),(18,52)],edge),
            ([(31,39),(60,39),(53,47),(54,52),(42,52),(41,47),(25,47)],ruby)]:
            xy=[((x-30)*.019,(34-y)*.019) for x,y in points]
            solid(xy,.096,.17,carbon,.009)
            solid(xy,.163,.234,mat,.018)
    scene.render.filepath=str(out/(tier+'.webp'))
    bpy.ops.render.render(write_still=True)
    for obj in list(scene.objects):
        if obj.type=='MESH':
            bpy.data.objects.remove(obj,do_unlink=True)

medal('gold',(1,.51,.04),3)
medal('silver',(.61,.74,.91),2)
medal('bronze',(.64,.191,.056),1)
medal('diamond',(.075,.69,1),4)
