"""Procedural endoskeleton. Blender 4.5; no downloaded models or textures."""
import bpy
import math
import sys
from mathutils import Vector
from pathlib import Path

OUT = Path(__file__).resolve().parents[2] / '.local' / 'terminator'
OUT.mkdir(parents=True, exist_ok=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 24
scene.cycles.use_denoising = True
# EEVEE is used for the animation; Cycles is available for later final renders.
scene.render.engine = 'BLENDER_EEVEE_NEXT'
scene.eevee.taa_render_samples = 24
scene.render.resolution_x = 800
scene.render.resolution_y = 1000
scene.render.resolution_percentage = 100
scene.render.fps = 24
scene.frame_start, scene.frame_end = 1, 144
scene.world.color = (.13,.13,.13)
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.008,.013,.02,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value = .3
scene.view_settings.view_transform = 'AgX'

def material(name, color, metal=0, rough=.3, emit=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    n=m.node_tree.nodes.get('Principled BSDF')
    n.inputs['Base Color'].default_value=(*color,1)
    n.inputs['Metallic'].default_value=metal
    n.inputs['Roughness'].default_value=rough
    if emit:
        n.inputs['Emission Color'].default_value=(*color,1)
        n.inputs['Emission Strength'].default_value=emit
    return m

chrome=material('Brushed titanium',(.46,.53,.61),.88,.25)
polished=material('Polished actuator steel',(.72,.79,.86),.95,.16)
dark=material('Graphite joint housings',(.032,.044,.055),.78,.3)
black=material('Recessed sockets',(.007,.009,.012),.35,.28)
red=material('Infrared optics',(.9,.004,.001),.35,.18,7)
amber=material('Warning amber',(.95,.17,.015),.4,.27,2)
cyan=material('Platform light',(.015,.48,.7),.3,.3,3)
floor_mat=material('Stage graphite',(.025,.035,.043),.65,.38)
text_mat=material('Lettering',(.42,.58,.68),.0,.42, .7)

def finish(obj,name,mat,parent=None):
    obj.name=name
    if mat: obj.data.materials.append(mat)
    if parent: obj.parent=parent
    if obj.type=='MESH':
        for p in obj.data.polygons: p.use_smooth=True
    return obj

def ball(name,loc,scale,mat=chrome,parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=loc)
    o=bpy.context.object; o.scale=scale
    return finish(o,name,mat,parent)

def box(name,loc,size,mat=chrome,parent=None,bevel=.018):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc)
    o=bpy.context.object; o.scale=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel:
        b=o.modifiers.new('Machined edges','BEVEL'); b.width=bevel; b.segments=3
        o.modifiers.new('Weighted corner normals','WEIGHTED_NORMAL')
    return finish(o,name,mat,parent)

def rod(name,a,b,r,mat=chrome,parent=None,r2=None):
    a,b=Vector(a),Vector(b); d=b-a
    bpy.ops.mesh.primitive_cone_add(vertices=20,radius1=r,radius2=r if r2 is None else r2,depth=d.length,location=(a+b)/2)
    o=bpy.context.object; o.rotation_mode='QUATERNION'; o.rotation_quaternion=d.to_track_quat('Z','Y')
    return finish(o,name,mat,parent)

def tube(name,pts,r,mat=chrome,parent=None):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=3
    s=c.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1)
    for p,co in zip(s.bezier_points,pts): p.co=co; p.handle_left_type='AUTO'; p.handle_right_type='AUTO'
    o=bpy.data.objects.new(name,c); scene.collection.objects.link(o)
    return finish(o,name,mat,parent)

def ring(name,loc,major,minor,mat=chrome,parent=None,axis='Z'):
    bpy.ops.mesh.primitive_torus_add(major_segments=40,minor_segments=10,location=loc,major_radius=major,minor_radius=minor)
    o=bpy.context.object
    if axis=='Y': o.rotation_euler.x=math.pi/2
    if axis=='X': o.rotation_euler.y=math.pi/2
    return finish(o,name,mat,parent)

def ctrl(name,loc=(0,0,0),parent=None):
    o=bpy.data.objects.new(name,None); scene.collection.objects.link(o)
    o.empty_display_type='SPHERE'; o.empty_display_size=.06; o.location=loc; o.parent=parent
    return o

root=ctrl('Root_CTRL')
torso=ctrl('Torso_CTRL',(0,0,1.27),root)
# Spine and abdominal machinery: open negative spaces are intentional.
for i in range(8):
    z=.02+i*.075
    rod('Spinal column', (0,.07,z),(0,.07,z+.065),.064,dark,torso)
    ring('Vertebral flange',(0,.07,z+.03),.069,.012,chrome,torso)
for sign in [-1,1]:
    rod('Abdominal piston', (sign*.12,-.055,.05),(sign*.20,-.06,.41),.028,chrome,torso)
    rod('Abdominal ram', (sign*.10,-.06,-.03),(sign*.18,-.06,.32),.014,polished,torso)
    tube('Spinal hydraulic cable',[(sign*.10,.14,.02),(sign*.15,.17,.22),(sign*.12,.17,.55)],.013,black,torso)
    box('Pelvis wing',(sign*.16,.005,-.025),(.25,.20,.16),chrome,torso,bevel=.055)
    ball('Hip joint',(sign*.215,0,-.015),(.09,.095,.09),dark,torso)
box('Pelvic bridge',(0,-.08,-.085),(.19,.16,.19),dark,torso,.04)
box('Pelvis front plate',(0,-.174,-.065),(.12,.028,.105),chrome,torso,.018)

# Four curved ribs per side, central sternum and collar.
box('Sternum',(0,-.17,.48),(.09,.075,.39),chrome,torso,.02)
for sign in [-1,1]:
    for i in range(4):
        z=.35+i*.085; width=.245+i*.018
        tube('Titanium rib',[(sign*.045,-.165,z),(sign*.18,-.16,z-.027),
             (sign*width,-.06,z+.005),(sign*(width-.025),.11,z+.045),(sign*.075,.14,z+.055)],.028,chrome,torso)
    rod('Clavicle',(sign*.035,-.055,.76),(sign*.38,0,.74),.048,chrome,torso)
    rod('Shoulder mounting axle',(sign*.30,0,.71),(sign*.46,0,.71),.055,dark,torso)
    box('Upper chest plate',(sign*.15,-.13,.69),(.23,.075,.13),chrome,torso,.025)
    for j in range(3):
        box('Chest vent',(sign*(.075+j*.057),-.172,.7),(.018,.012,.057),black,torso,.004)
    rod('Scapula strut',(sign*.10,.14,.46),(sign*.32,.11,.72),.039,chrome,torso)
box('Status module',(0,-.217,.51),(.044,.025,.07),black,torso,.005)
for i in range(3): ball('Status LED',(0,-.235,.49+i*.02),(.006,.006,.006),amber,torso)
rod('Neck vertebra',(0,0,.77),(0,0,.94),.043,polished,torso)
for z in [.8,.845,.89]: ring('Neck bearing',(0,0,z),.047,.011,dark,torso)
for sign in [-1,1]: rod('Neck tendon',(sign*.10,.02,.76),(sign*.075,-.045,.96),.016,polished,torso)

head=ctrl('Head_CTRL',(0,0,.94),torso)
head.scale=(1.08,1.08,1.08)
ball('Cranium',(0,.006,.165),(.168,.128,.18),chrome,head)
box('Occipital housing',(0,.09,.12),(.235,.11,.22),dark,head,.045)
box('Forehead plate',(0,-.095,.23),(.25,.07,.11),chrome,head,.025)
# Recesses sit forward of the curved skull, with deeply seated optical emitters.
for sign,side in [(-1,'L'),(1,'R')]:
    ball('Eye socket '+side,(sign*.076,-.112,.155),(.073,.055,.056),black,head)
    ring('Orbital steel rim',(sign*.076,-.155,.16),.044,.012,dark,head,axis='Y')
    rod('Optic barrel',(sign*.076,-.14,.16),(sign*.076,-.181,.16),.029,chrome,head)
    ball('Eye_'+side,(sign*.076,-.187,.16),(.023,.012,.022),red,head)
    brow=box('Angled brow',(sign*.078,-.157,.213),(.15,.058,.035),chrome,head,.01)
    brow.rotation_euler.y=sign*-.13
    cheek=box('Cheekbone',(sign*.116,-.125,.073),(.058,.063,.11),chrome,head,.018)
    cheek.rotation_euler.y=sign*-.28
    rod('Jaw hydraulic',(sign*.133,-.035,.1),(sign*.113,-.086,-.045),.02,polished,head)
    rod('Temple bolt',(sign*.15,-.01,.155),(sign*.181,-.01,.155),.035,dark,head)
    rod('Temple bolt cap',(sign*.18,-.01,.155),(sign*.186,-.01,.155),.021,chrome,head)
box('Nasal bridge',(0,-.148,.112),(.037,.047,.065),chrome,head,.01)
ball('Nasal cavity',(0,-.17,.065),(.023,.016,.026),black,head)
box('Mouth shadow',(0,-.117,.007),(.183,.048,.065),black,head,.012)
box('Upper maxilla',(0,-.14,.039),(.185,.05,.026),chrome,head,.006)
box('Mandible',(0,-.106,-.045),(.20,.095,.044),chrome,head,.013)
for i in range(8):
    x=(i-3.5)*.022
    box('Upper tooth',(x,-.15,.02),(.018,.028,.027),polished,head,.004)
    box('Lower tooth',(x,-.146,-.019),(.018,.028,.024),polished,head,.004)

arms=[]
for sign,side in [(-1,'L'),(1,'R')]:
    upper=ctrl('Arm_'+side+'_CTRL',(sign*.405,0,.70),torso)
    ball('Shoulder ball',(0,0,0),(.106,.103,.10),dark,upper)
    ring('Shoulder bearing',(sign*.064,0,0),.079,.016,chrome,upper,'X')
    rod('Humerus',(0,0,-.06),(0,0,-.36),.041,chrome,upper)
    for x in [-.052,.052]:
        rod('Bicep hydraulic',(x,-.014,-.08),(x,-.014,-.27),.025,dark,upper)
        rod('Bicep rod',(x,-.014,-.20),(x,-.014,-.365),.013,polished,upper)
    ball('Elbow',(0,0,-.395),(.065,.065,.065),dark,upper)
    rod('Elbow axle',(-.081,0,-.395),(.081,0,-.395),.041,chrome,upper)
    fore=ctrl('Forearm_'+side+'_CTRL',(0,0,-.395),upper)
    for x in [-.04,.04]: rod('Radius / ulna',(x,0,-.035),(x*.65,0,-.33),.023,chrome,fore)
    rod('Forearm sleeve',(0,.015,-.075),(0,.015,-.24),.052,dark,fore,r2=.036)
    rod('Wrist actuator',(0,-.025,-.12),(0,-.025,-.34),.018,polished,fore)
    for z in [-.09,-.235]: ring('Forearm clamp',(0,.01,z),.051,.008,chrome,fore)
    ball('Wrist',(0,0,-.35),(.043,.041,.043),dark,fore)
    hand=ctrl('Hand_'+side+'_CTRL',(0,0,-.37),fore)
    box('Palm',(0,0,-.052),(.105,.052,.10),chrome,hand,.014)
    for j in range(4):
        x=(j-1.5)*.028
        rod('Metacarpal',(x,-.032,-.014),(x,-.032,-.093),.008,polished,hand)
        pts=[(x,0,-.095),(x,-.008,-.14),(x,-.027,-.177),(x,-.047,-.198)]
        for k in range(3):
            ball('Finger knuckle',pts[k],(.012,.013,.012),dark,hand)
            rod('Finger phalanx',pts[k],pts[k+1],.009,chrome,hand)
    for a,b in [((sign*.052,0,-.022),(sign*.082,-.018,-.065)),((sign*.082,-.018,-.065),(sign*.077,-.048,-.105))]:
        ball('Thumb knuckle',a,(.016,.015,.016),dark,hand); rod('Thumb',a,b,.012,chrome,hand)
    arms.append((sign,upper,fore,hand))

legs=[]
for sign,side in [(-1,'L'),(1,'R')]:
    thigh=ctrl('Thigh_'+side+'_CTRL',parent=root)
    ball('Femoral joint',(0,0,0),(.088,.089,.085),dark,thigh)
    rod('Femur',(0,0,-.045),(0,0,-.50),.052,chrome,thigh)
    for x in [-.065,.065]:
        rod('Thigh actuator sleeve',(x,.01,-.09),(x,.01,-.36),.031,chrome,thigh)
        rod('Thigh actuator ram',(x,.01,-.24),(x,.01,-.515),.017,polished,thigh)
    tube('Thigh cable',[(0,.067,-.06),(.025,.086,-.26),(0,.06,-.50)],.014,black,thigh)
    shin=ctrl('Shin_'+side+'_CTRL',parent=root)
    rod('Knee hinge',(-.09,0,0),(.09,0,0),.057,chrome,shin)
    ball('Patella',(0,-.045,0),(.065,.045,.064),dark,shin)
    for x in [-.05,.05]:
        rod('Tibial cylinder',(x,0,-.065),(x,0,-.34),.026,dark,shin)
        rod('Tibial piston',(x,0,-.24),(x*.65,0,-.53),.015,polished,shin)
    rod('Shin backbone',(0,.033,-.055),(0,.033,-.53),.034,chrome,shin)
    box('Shin shield',(0,-.046,-.18),(.098,.04,.25),chrome,shin,.022)
    for z in [-.09,-.31]: ring('Tibial collar',(0,0,z),.073,.011,chrome,shin)
    foot=ctrl('Foot_'+side+'_CTRL',parent=root)
    ball('Ankle',(0,0,.015),(.05,.065,.049),dark,foot)
    box('Heel',(0,.04,-.045),(.15,.14,.105),dark,foot,.02)
    box('Foot chassis',(0,-.075,-.045),(.163,.27,.08),chrome,foot,.018)
    for j in range(4):
        x=(j-1.5)*.038
        box('Toe',(x,-.227,-.052),(.033,.10,.068),chrome,foot,.01)
        rod('Foot tendon',(x,.015,.006),(x,-.193,.006),.009,polished,foot)
    legs.append((sign,thigh,shin,foot))

def pose_link(obj,start,end):
    obj.location=start; obj.rotation_mode='QUATERNION'
    obj.rotation_quaternion=(Vector(end)-Vector(start)).to_track_quat('-Z','Y')
    obj.keyframe_insert('location'); obj.keyframe_insert('rotation_quaternion')

# Analytic two-link leg placement keeps flat feet above the platform.
for frame in range(1,145):
    scene.frame_set(frame)
    t=(frame-1)/24
    phase=2*math.pi*t/1.5
    gait=1 if t<3.8 else max(0,1-(t-3.8)/.65)
    lift=.012*(1-math.cos(phase*2))*gait
    root.location.z=lift; root.keyframe_insert('location')
    torso.rotation_euler=(.018*gait, .015*math.sin(phase)*gait,.025*math.sin(phase)*gait)
    torso.keyframe_insert('rotation_euler')
    for sign,thigh,shin,foot in legs:
        p=phase+(math.pi if sign==1 else 0)
        fy=.235*math.cos(p)*gait
        fz=.103+.11*max(0,math.sin(p))*gait-lift
        hip=Vector((sign*.215,0,1.25))
        ankle=Vector((sign*.215,fy,fz+.015))
        d=ankle-hip; dist=d.length; direction=d.normalized()
        l1,l2=.56,.59
        along=(l1*l1-l2*l2+dist*dist)/(2*dist)
        bend=math.sqrt(max(.0001,l1*l1-along*along))
        forward=Vector((0,direction.z,-direction.y))
        knee=hip+direction*along+forward*bend
        pose_link(thigh,hip,knee); pose_link(shin,knee,ankle)
        foot.location=(sign*.215,fy,fz); foot.keyframe_insert('location')
    look=max(0,min(1,(t-3.6)/1.1)); look=look*look*(3-2*look)
    head.rotation_euler=(.025*math.sin(t*2),-.03, -.48*look)
    head.keyframe_insert('rotation_euler')
    for sign,upper,fore,hand in arms:
        upper.rotation_euler=(sign*.27*math.cos(phase)*gait,sign*-.07,0)
        fore.rotation_euler=(.16+.10*(1+sign*math.sin(phase))*gait,0,0)
        if sign==1:
            upper.rotation_euler.x+=1.08*look
            fore.rotation_euler.x+=.34*look
            hand.rotation_euler.y=-.32*look
            hand.keyframe_insert('rotation_euler')
        upper.keyframe_insert('rotation_euler'); fore.keyframe_insert('rotation_euler')

# Machined presentation plinth and concentric floor markings.
rod('Circular display plinth',(0,0,-.11),(0,0,-.025),1.13,floor_mat)
for rad in [1.02,1.10]: ring('Illuminated perimeter',(0,0,-.006),rad,.006,cyan)
for i in range(48):
    a=i*2*math.pi/48
    o=box('Perimeter index',(1.065*math.cos(a),1.065*math.sin(a),-.003),(.023,.007,.003),chrome,bevel=0)
    o.rotation_euler.z=a
box('Studio floor',(0,0,-.16),(200,200,.1),floor_mat,bevel=0)

def area(name,loc,energy,color,size,target=(0,0,1.4),size_y=None):
    d=bpy.data.lights.new(name,'AREA'); d.energy=energy; d.color=color
    d.shape='DISK' if size_y is None else 'RECTANGLE'; d.size=size
    if size_y: d.size_y=size_y
    o=bpy.data.objects.new(name,d); scene.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()

area('Large softbox',(-3,-4,5),600,(.76,.88,1),4)
area('Tall reflection strip',(2,-1.7,3.5),450,(1,.80,.62),1.3,size_y=4)
area('Cold rim',(-1,2.0,3.5),600,(.12,.55,1),2)
area('Red edge',(2.5,1.5,2),450,(1,.055,.02),2)
area('Face fill',(0,-4,2.1),120,(.8,.9,1),2)

bpy.ops.object.camera_add(location=(3.1,-6.8,3.1))
cam=bpy.context.object; cam.name='Camera'; scene.camera=cam; cam.data.type='PERSP'; cam.data.lens=57
target=Vector((0,0,1.32))
for f,loc in [(1,(3.1,-6.8,3.1)),(96,(2.6,-6.9,2.9)),(144,(2.3,-6.8,2.85))]:
    cam.location=loc; cam.rotation_euler=(target-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.keyframe_insert('location',frame=f); cam.keyframe_insert('rotation_euler',frame=f)

def title(name,text,loc,size,mat):
    c=bpy.data.curves.new(name,'FONT'); c.body=text; c.size=size; c.space_character=1.2
    o=bpy.data.objects.new(name,c); scene.collection.objects.link(o); o.parent=cam; o.location=loc; c.materials.append(mat)
    return o
# Camera-space typography sits at a fixed distance, outside the robot silhouette.
title('Series label','CYBERDYNE  /  SYSTEMS LAB',(-.245,.278,-1.08),.008,text_mat)
title('Main label','T-800',(-.245,.244,-1.08),.028,text_mat)
title('Subtitle','ENDOSKELETON',(-.243,.228,-1.08),.0075,text_mat)
title('Footer','MOTION STUDY   /   01',(-.245,-.29,-1.08),.008,text_mat)
title('Footer right','HK SYSTEMS',(.14,-.29,-1.08),.007,amber)

scene.use_nodes=True
tree=scene.node_tree; tree.nodes.clear()
rl=tree.nodes.new('CompositorNodeRLayers'); glare=tree.nodes.new('CompositorNodeGlare')
glare.glare_type='FOG_GLOW'; glare.quality='MEDIUM'; glare.threshold=4; glare.mix=-.85
out=tree.nodes.new('CompositorNodeComposite'); tree.links.new(rl.outputs['Image'],glare.inputs['Image']); tree.links.new(glare.outputs['Image'],out.inputs['Image'])
scene['README']='6-second endoskeleton motion study. Space: play. Orange empties ending CTRL are editable articulated controls. Frames 1-96: walk in place. 97-144: look and arm raise. Original procedural fan-art model; no external assets.'
scene.timeline_markers.new('WALK IN PLACE',frame=1)
scene.timeline_markers.new('ACQUIRE TARGET',frame=97)
scene.timeline_markers.new('HOLD',frame=133)
for screen in bpy.data.screens:
    for a in screen.areas:
        if a.type=='VIEW_3D':
            a.spaces.active.region_3d.view_perspective='CAMERA'
            a.spaces.active.shading.type='MATERIAL'
            a.spaces.active.overlay.show_overlays=False
scene.frame_set(1)
scene.render.image_settings.file_format='PNG'
scene.render.filepath=str(OUT/'preview.png')
bpy.ops.wm.save_as_mainfile(filepath=str(OUT/'terminator.blend'))
print('MODEL_SAVED',len(scene.objects),'objects',flush=True)
if '--still' in sys.argv:
    bpy.ops.render.render(write_still=True)
if '--animate' in sys.argv:
    scene.render.image_settings.file_format='FFMPEG'
    scene.render.ffmpeg.format='MPEG4'; scene.render.ffmpeg.codec='H264'
    scene.render.ffmpeg.constant_rate_factor='MEDIUM'
    scene.render.filepath=str(OUT/'terminator-motion.mp4')
    bpy.ops.render.render(animation=True)

