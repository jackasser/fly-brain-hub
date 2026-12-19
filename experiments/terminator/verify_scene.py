"""Run with Blender --background --python verify_scene.py."""
from pathlib import Path
import bpy

root = Path(__file__).resolve().parents[2]
path = root / '.local/terminator/terminator.blend'
assert path.exists(), f'Missing scene: {path}'
bpy.ops.wm.open_mainfile(filepath=str(path))
scene = bpy.context.scene
for name in ['Head_CTRL', 'Torso_CTRL', 'Thigh_L_CTRL', 'Thigh_R_CTRL',
             'Shin_L_CTRL', 'Shin_R_CTRL', 'Arm_L_CTRL', 'Arm_R_CTRL',
             'Foot_L_CTRL', 'Foot_R_CTRL', 'Eye_L', 'Eye_R', 'Camera']:
    assert name in bpy.data.objects, name
assert scene.frame_end == 144 and scene.render.fps == 24
for name in ['Head_CTRL', 'Thigh_L_CTRL', 'Arm_R_CTRL']:
    obj = bpy.data.objects[name]
    scene.frame_set(1)
    start = obj.matrix_world.copy()
    changed = False
    for frame in [13, 25, 49, 109, 144]:
        scene.frame_set(frame)
        changed |= any(abs(start[i][j]-obj.matrix_world[i][j]) > .005 for i in range(4) for j in range(4))
    assert changed, f'No visible motion: {name}'
for frame in range(1,145):
    scene.frame_set(frame)
    for side in ['L','R']:
        assert bpy.data.objects[f'Foot_{side}_CTRL'].matrix_world.translation.z >= .095, (frame,side)
assert len([o for o in scene.objects if o.type == 'MESH']) > 100
print('PASS: model structure, animated controls, 144-frame motion, foot clearance')
