from pathlib import Path
import bpy
from mathutils import Vector

out=Path(__file__).resolve().parents[2]/'.local/terminator'
assert (out/'terminator-realistic.blend').exists(), 'Realistic revision not built'
bpy.ops.wm.open_mainfile(filepath=str(out/'terminator-realistic.blend'))
scene=bpy.context.scene
assert scene.render.engine=='CYCLES'
skull=bpy.data.objects['Cast cranial shell']
assert len(skull.data.vertices)>500
assert skull.parent==bpy.data.objects['Head_CTRL']
for name in ['Brushed titanium','Polished actuator steel']:
    mat=bpy.data.materials[name]
    bsdf=next(n for n in mat.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    assert bsdf.inputs['Roughness'].is_linked and bsdf.inputs['Normal'].is_linked
bolts=[o for o in scene.objects if o.name.startswith('Socket bolt')]
assert len(bolts)>=30 and all(o.parent is not None for o in bolts)
for name in ['Head_CTRL','Arm_R_CTRL','Thigh_L_CTRL']:
    o=bpy.data.objects[name]; scene.frame_set(1); a=o.matrix_world.copy()
    scene.frame_set(120)
    assert any(abs(a[i][j]-o.matrix_world[i][j])>.005 for i in range(4) for j in range(4)),name
for frame in range(1,145):
    scene.frame_set(frame)
    for side in ['L','R']:
        foot=bpy.data.objects[f'Foot_{side}_CTRL']
        for o in foot.children:
            if o.type=='MESH':
                assert min((o.matrix_world@Vector(c)).z for c in o.bound_box)>-.03,(frame,o.name)
assert (out/'terminator.blend').exists(), 'Original missing'
print('PASS: revised geometry, surface shaders, parented details, motion and mesh floor clearance')
