"""Realistic revision, preserving the original model and motion study."""
import ast
import bpy
import math
import sys
from pathlib import Path
from mathutils import Vector

HERE=Path(__file__).resolve().parent
OUT=HERE.parents[1]/'.local/terminator'
bpy.ops.wm.open_mainfile(filepath=str(OUT/'terminator.blend'))
scene=bpy.context.scene
scene.frame_set(1)
chrome=bpy.data.materials['Brushed titanium']
polished=bpy.data.materials['Polished actuator steel']
dark=bpy.data.materials['Graphite joint housings']
black=bpy.data.materials['Recessed sockets']
red=bpy.data.materials['Infrared optics']
amber=bpy.data.materials['Warning amber']
cyan=bpy.data.materials['Platform light']
floor_mat=bpy.data.materials['Stage graphite']
text_mat=bpy.data.materials['Lettering']
# Reuse primitive builders without executing the original scene/save operations.
source=ast.parse((HERE/'build_scene.py').read_text(encoding='utf-8-sig'))
exec(compile(ast.Module(body=[n for n in source.body if isinstance(n,ast.FunctionDef)],type_ignores=[]),str(HERE/'build_scene.py'),'exec'))
head=bpy.data.objects['Head_CTRL']; torso=bpy.data.objects['Torso_CTRL']
root=bpy.data.objects['Root_CTRL']
head.scale=(1.13,1.13,1.13)

def remove(obj):
    bpy.data.objects.remove(obj,do_unlink=True)

for o in list(head.children): remove(o)
for o in list(scene.objects):
    if o.type=='FONT' or o.name.startswith(('Illuminated perimeter','Perimeter index','Status LED')): remove(o)

def aged_metal(mat,base,rough_min,rough_max):
    nodes=mat.node_tree.nodes; links=mat.node_tree.links
    bsdf=nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value=(*base,1)
    bsdf.inputs['Metallic'].default_value=.96
    tc=nodes.new('ShaderNodeTexCoord')
    noise=nodes.new('ShaderNodeTexNoise'); noise.name='Subtle machining variation'; noise.inputs['Scale'].default_value=19
    noise.inputs['Detail'].default_value=3
    links.new(tc.outputs['Generated'],noise.inputs['Vector'])
    ramp=nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position=.12; ramp.color_ramp.elements[0].color=(rough_min,rough_min,rough_min,1)
    ramp.color_ramp.elements[1].position=.86; ramp.color_ramp.elements[1].color=(rough_max,rough_max,rough_max,1)
    links.new(noise.outputs['Fac'],ramp.inputs[0]); links.new(ramp.outputs[0],bsdf.inputs['Roughness'])
    mapping=nodes.new('ShaderNodeVectorMath'); mapping.operation='MULTIPLY'; mapping.inputs[1].default_value=(2,2,90)
    links.new(tc.outputs['Generated'],mapping.inputs[0])
    fine=nodes.new('ShaderNodeTexNoise'); fine.name='Hairline brushed grain'; fine.inputs['Scale'].default_value=90; fine.inputs['Detail'].default_value=2
    links.new(mapping.outputs[0],fine.inputs['Vector'])
    bump=nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=.14; bump.inputs['Distance'].default_value=.00024
    links.new(fine.outputs['Fac'],bump.inputs['Height']); links.new(bump.outputs['Normal'],bsdf.inputs['Normal'])
    mat.diffuse_color=(*base,1)

aged_metal(chrome,(.34,.365,.39),.23,.29)
aged_metal(polished,(.57,.59,.61),.14,.19)
aged_metal(dark,(.065,.074,.085),.29,.36)
rubber=material('Hydraulic rubber',(.016,.019,.023),.0,.54)
brass=material('Aged connector brass',(.28,.19,.085),.83,.31)
optic=material('Deep red lens',(.035,.0003,.0001),.3,.22)
red.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=2.1

def loft(name,levels,mat,parent,n=48):
    verts=[]
    for z,w,d,cy in levels:
        for i in range(n):
            a=i*2*math.pi/n
            verts.append((w*math.cos(a),cy+d*math.sin(a),z))
    faces=[]
    for k in range(len(levels)-1):
        for i in range(n): faces.append((k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i))
    faces.append(tuple(reversed(range(n)))); faces.append(tuple((len(levels)-1)*n+i for i in range(n)))
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); me.update()
    o=bpy.data.objects.new(name,me); scene.collection.objects.link(o); finish(o,name,mat,parent)
    sub=o.modifiers.new('Cast contour smoothing','SUBSURF'); sub.levels=2
    bpy.context.view_layer.objects.active=o; o.select_set(True)
    bpy.ops.object.modifier_apply(modifier=sub.name)
    o.select_set(False)
    return o

def cut(obj,cutter):
    bpy.context.view_layer.update()
    mod=obj.modifiers.new('Machined recess','BOOLEAN'); mod.operation='DIFFERENCE'; mod.object=cutter; mod.solver='EXACT'
    bpy.context.view_layer.objects.active=obj
    bpy.ops.object.modifier_apply(modifier=mod.name); remove(cutter)

def brow_wedge(sign):
    outline=[(.015,.196),(.018,.217),(.10,.239),(.142,.221),(.13,.204),(.07,.214)]
    verts=[(sign*x,y,z) for y in [-.143,-.107] for x,z in outline]
    n=len(outline)
    faces=[tuple(reversed(range(n))),tuple(range(n,n*2))]
    faces += [(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    me=bpy.data.meshes.new('Angular brow'); me.from_pydata(verts,[],faces); me.update()
    o=bpy.data.objects.new('Cast angular brow',me); scene.collection.objects.link(o)
    finish(o,'Cast angular brow',chrome,head)
    bevel=o.modifiers.new('Cast bevel','BEVEL'); bevel.width=.005; bevel.segments=3
    o.modifiers.new('Normals','WEIGHTED_NORMAL')

skull=loft('Cast cranial shell',[
    (.045,.072,.060,.014),(.07,.108,.077,.021),(.115,.138,.10,.025),
    (.17,.158,.123,.026),(.23,.161,.125,.032),(.28,.15,.118,.035),
    (.325,.107,.087,.036),(.346,.035,.027,.036),(.35,.001,.001,.036)],chrome,head)
for sign,side in [(-1,'L'),(1,'R')]:
    cutter=ball('Socket cutter',(sign*.074,-.098,.174),(.069,.089,.056),None,head)
    cut(skull,cutter)
    ball('Deep orbital shadow '+side,(sign*.074,-.075,.174),(.059,.05,.046),black,head)
    ring('Optic retaining ring',(sign*.074,-.122,.169),.028,.007,polished,head,'Y')
    rod('Optical assembly',(sign*.074,-.099,.169),(sign*.074,-.136,.169),.023,dark,head)
    ball('Lens glass '+side,(sign*.074,-.137,.169),(.021,.01,.021),optic,head)
    ball('Eye_'+side,(sign*.074,-.146,.169),(.006,.003,.006),red,head)
    # Brow ridge angles down toward the nasal bridge; cheek arch wraps to the temple.
    brow_wedge(sign)
    tube('Zygomatic arch',[(sign*.038,-.105,.096),(sign*.099,-.104,.103),(sign*.14,-.065,.125),(sign*.15,.018,.13)],.014,chrome,head)
    rod('Jaw hinge axle',(sign*.122,.018,.077),(sign*.151,.018,.077),.028,dark,head)
    ring('Jaw bearing outer race',(sign*.154,.018,.077),.023,.004,polished,head,'X')
    tube('Mandibular ramus',[(sign*.139,.012,.067),(sign*.13,-.003,.002),(sign*.103,-.082,-.032),(sign*.05,-.124,-.047)],.019,chrome,head)
    rod('Masseter actuator sleeve',(sign*.135,-.034,.102),(sign*.124,-.066,.022),.014,dark,head)
    rod('Masseter actuator rod',(sign*.124,-.066,.04),(sign*.108,-.086,-.036),.007,polished,head)
    rod('Temporal bearing',(sign*.149,.024,.178),(sign*.17,.024,.178),.026,chrome,head)
    ring('Temporal machined groove',(sign*.172,.024,.178),.019,.004,dark,head,'X')
    for j in range(3):
        tube('Temple seam',[(sign*(.146-j*.009),.018,.23+j*.017),(sign*(.14-j*.009),.068,.24+j*.015),(sign*(.12-j*.009),.104,.24+j*.012)],.0015,dark,head)
    tube('Cranial rear seam',[(sign*.018,.151,.17),(sign*.09,.137,.23),(sign*.107,.095,.29)],.002,dark,head)

# Angular nasal aperture and arched jaw/teeth replace the flat stacked boxes.
nasal=loft('Nasal bridge',[(.081,.014,.012,-.12),(.115,.02,.021,-.122),(.15,.014,.018,-.112),(.205,.010,.01,-.10)],chrome,head,24)
ball('Nasal aperture',(0,-.118,.081),(.019,.008,.026),black,head)
tube('Upper dental arch',[(-.092,-.091,.042),(-.055,-.121,.031),(0,-.132,.03),(.055,-.121,.031),(.092,-.091,.042)],.014,chrome,head)
tube('Lower dental arch',[(-.100,-.084,-.017),(-.065,-.12,-.027),(0,-.135,-.03),(.065,-.12,-.027),(.100,-.084,-.017)],.015,chrome,head)
box('Chin casting',(0,-.118,-.046),(.096,.055,.029),chrome,head,.009)
for i in range(10):
    x=(i-4.5)*.0164; yy=-.144+.048*(abs(x)/.082)**2
    for upper in [True,False]:
        o=box('Dental steel insert',(x,yy,.013 if upper else -.011),(.0135,.024,.023 if upper else .019),polished,head,.003)
        o.rotation_euler.z=-x*3.5

def bolt(name,loc,parent,r=.008,axis='Y'):
    # An actual hexagonal socket, recessed into a round steel fastener.
    vec={'X':Vector((1,0,0)),'Y':Vector((0,-1,0)),'Z':Vector((0,0,1))}[axis]
    center=Vector(loc)
    o=rod('Socket bolt '+name,center-vec*.002,center+vec*.004,r,polished,parent)
    bpy.ops.mesh.primitive_cylinder_add(vertices=6,radius=r*.49,depth=.001,location=center+vec*.0047)
    hole=bpy.context.object; hole.rotation_mode='QUATERNION'; hole.rotation_quaternion=vec.to_track_quat('Z','Y')
    finish(hole,'Hex socket',black,parent)
    return o

for sign in [-1,1]:
    for z in [.248,.285]: bolt('cranial',(sign*.096,-.079,z),head,.005)
    bolt('cheek',(sign*.119,-.098,.116),head,.005)
    for z in [.37,.455,.54,.625]:
        bolt('rib root',(sign*.032,-.212,z),torso,.006)
    for x in [.07,.225]:
        for z in [.66,.725]: bolt('clavicle',(sign*x,-.174,z),torso,.008)
    for x in [.075,.23]: bolt('pelvis',(sign*x,-.106,-.015),torso,.009)
    for j in range(3):
        x=sign*(.11+j*.022)
        tube('Braided thoracic hose',[(x,.08,.61),(x+sign*.04,.105,.41),(x+sign*.025,.035,.20),(x,-.005,.05)],.008,rubber,torso)
        rod('Hose connector',(x,0,.045),(x,0,.08),.013,brass,torso)
    # Diagonal braces give the open ribcage a plausible internal load path.
    rod('Thoracic diagonal brace',(sign*.08,.12,.30),(sign*.265,.09,.69),.018,dark,torso)
    for j in range(6):
        ring('Abdominal piston gland',(sign*.144,-.057,.16+j*.014),.024,.0035,dark,torso)

for sign,side in [(-1,'L'),(1,'R')]:
    arm=bpy.data.objects[f'Arm_{side}_CTRL']; fore=bpy.data.objects[f'Forearm_{side}_CTRL']
    thigh=bpy.data.objects[f'Thigh_{side}_CTRL']; shin=bpy.data.objects[f'Shin_{side}_CTRL']
    hand=bpy.data.objects[f'Hand_{side}_CTRL']; foot=bpy.data.objects[f'Foot_{side}_CTRL']
    # Shoulder outer hub, concentric race and fastener circle.
    rod('Shoulder hub',(sign*.083,0,0),(sign*.12,0,0),.074,chrome,arm)
    ring('Shoulder inner race',(sign*.124,0,0),.051,.006,polished,arm,'X')
    for j in range(8):
        a=j*math.tau/8
        bolt('shoulder',(sign*.127,.061*math.sin(a),.061*math.cos(a)),arm,.006,'X')
    for ob,length,rad in [(arm,.30,.052),(fore,.26,.042),(thigh,.44,.065),(shin,.48,.05)]:
        for z in [-.095,-length]:
            for x in [-rad,rad]:
                ring('Piston shaft seal',(x,.01,z),.020,.004,rubber,ob)
                ring('Piston retaining collar',(x,.01,z-.012),.023,.004,polished,ob)
        for j in range(2):
            x=(-1 if j==0 else 1)*rad
            tube('Service hydraulic hose',[(x,.04,-.06),(x*1.24,.076,-length*.45),(x*1.1,.067,-length*.85),(x,.034,-length)],.007,rubber,ob)
            rod('Crimped hose terminal',(x,.034,-length),(x,.034,-length+.024),.011,brass,ob)
    for z in [-.085,-.275]:
        for x in [-.032,.032]: bolt('shin plate',(x,-.069,z),shin,.006)
    for x in [-.038,.038]:
        for z in [-.027,-.077]: bolt('palm',(x,-.031,z),hand,.005)
    for j in range(4):
        x=(j-1.5)*.028
        tube('Flexor tendon',[(x,-.032,-.01),(x,-.039,-.085),(x,-.023,-.135),(x,-.038,-.175)],.003,brass,hand)
    for x in [-.056,.056]:
        for y in [-.155,.015]: bolt('foot',(x,y,.003),foot,.006,'Z')
    # Dark patella with visible retaining hardware and oil-sealed hinge rings.
    for x in [-.037,.037]: bolt('knee',(x,-.086,0),shin,.007)
    for x in [-.086,.086]: ring('Knee hinge seal',(x,0,0),.047,.007,rubber,shin,'X')

# Small surface wear marks placed on broad machined panels, not uniform dirt.
for sign in [-1,1]:
    for i in range(7):
        x=sign*(.083+i*.018)
        tube('Clavicle hairline',[(x,-.169,.72-i*.002),(x+sign*.02,-.169,.709-i*.002)],.00045,dark,torso)

# Seamless studio floor and much softer, nearly neutral lighting.
remove(bpy.data.objects['Circular display plinth'])
bpy.ops.mesh.primitive_cylinder_add(vertices=128,radius=1.13,depth=.085,location=(0,0,-.068))
plinth=finish(bpy.context.object,'Machined circular stage',floor_mat)
edge=plinth.modifiers.new('Edge machining','BEVEL'); edge.width=.012; edge.segments=3
plinth.modifiers.new('Normals','WEIGHTED_NORMAL')
profile=[(-40,-.111),(1.5,-.111)]
for i in range(1,33):
    angle=i*math.pi/64
    profile.append((1.5+2*math.sin(angle),1.889-2*math.cos(angle)))
profile.append((3.5,25))
verts=[(x,y,z) for x in [-40,40] for y,z in profile]
n=len(profile); faces=[(i,i+1,n+i+1,n+i) for i in range(n-1)]
mesh=bpy.data.meshes.new('Cyclorama'); mesh.from_pydata(verts,[],faces); mesh.update()
backdrop=bpy.data.objects.new('Seamless studio cyclorama',mesh); scene.collection.objects.link(backdrop)
finish(backdrop,'Seamless studio cyclorama',floor_mat)
for name in ['Cold rim','Red edge','Large softbox','Tall reflection strip','Face fill']:
    if name in bpy.data.objects: remove(bpy.data.objects[name])
floor_mat.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.55
floor_mat.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.026,.03,.036,1)
floor_mat.node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value=.25
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.065,.075,.095,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.28
area('Neutral key',(-3,-4,4.5),650,(.88,.94,1),3.2,size_y=4)
area('White strip reflection',(2,-1,3.8),520,(1,.93,.84),.9,size_y=3.5)
area('Silver edge',(-1.3,2,3.4),850,(.7,.83,1),2.2)
area('Low frontal fill',(0,-4,1.5),95,(.87,.92,1),2.0)
area('Overhead',(0,.2,5),420,(1,.96,.89),2.3)

cam=scene.camera; cam.animation_data_clear()
cam.data.lens=68
target=Vector((0,-.01,1.34))
for f,loc in [(1,(2.65,-6.5,2.66)),(96,(2.2,-6.5,2.6)),(144,(1.95,-6.45,2.55))]:
    cam.location=loc; cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.keyframe_insert('location',frame=f); cam.keyframe_insert('rotation_euler',frame=f)
focus=ctrl('Focus target',(0,0,1.7))
cam.data.dof.use_dof=True; cam.data.dof.focus_object=focus; cam.data.dof.aperture_fstop=8
scene.render.engine='CYCLES'
prefs=bpy.context.preferences.addons['cycles'].preferences
prefs.compute_device_type='OPTIX'; prefs.get_devices()
for dev in prefs.devices: dev.use=dev.type=='OPTIX'
scene.cycles.device='GPU'; scene.cycles.samples=64; scene.cycles.use_denoising=True
scene.cycles.max_bounces=8; scene.cycles.diffuse_bounces=3; scene.cycles.glossy_bounces=4
scene.cycles.adaptive_threshold=.035
scene.render.resolution_x=960; scene.render.resolution_y=1200
scene.render.resolution_percentage=100
scene.frame_set(1)
scene.render.image_settings.file_format='PNG'
scene.render.filepath=str(OUT/'realistic-preview.png')
scene['README']='Realistic revision: cast skull with cut orbital cavities, nested optical lenses, socket bolts, oil seals, hose fittings, anisotropic micrograin. Cycles / OptiX. Existing 144-frame articulated motion retained. Original version remains terminator.blend.'
for screen in bpy.data.screens:
    for area_ in screen.areas:
        if area_.type=='VIEW_3D':
            area_.spaces.active.shading.type='MATERIAL'
            area_.spaces.active.region_3d.view_perspective='CAMERA'
            area_.spaces.active.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'terminator-realistic.blend'))
print('REALISTIC MODEL SAVED',len(scene.objects),'objects',flush=True)
if '--still' in sys.argv: bpy.ops.render.render(write_still=True)
if '--closeup' in sys.argv:
    cam.animation_data_clear(); cam.data.lens=85
    cam.location=(.65,-2.5,2.55); target=Vector((0,0,2.15))
    cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
    focus.location=(0,-.05,2.35); cam.data.dof.aperture_fstop=5.6
    scene.render.filepath=str(OUT/'realistic-detail.png'); bpy.ops.render.render(write_still=True)
if '--animate' in sys.argv:
    # Reload the saved full-body shot after any detail render.
    bpy.ops.wm.open_mainfile(filepath=str(OUT/'terminator-realistic.blend'))
    scene=bpy.context.scene; scene.cycles.samples=32; scene.cycles.adaptive_threshold=.06
    scene.render.resolution_x=800; scene.render.resolution_y=1000
    scene.render.image_settings.file_format='FFMPEG'; scene.render.ffmpeg.format='MPEG4'; scene.render.ffmpeg.codec='H264'
    scene.render.ffmpeg.constant_rate_factor='HIGH'; scene.render.filepath=str(OUT/'terminator-realistic-motion.mp4')
    bpy.ops.render.render(animation=True)
