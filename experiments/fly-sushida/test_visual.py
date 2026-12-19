import numpy as np
from visual import build_geometry, frame_activity


def test_geometry_is_deterministic_and_excludes_missing_coordinates():
    positions = np.arange(90, dtype=float).reshape(30, 3)
    positions[4] = np.nan
    a = build_geometry(positions, [np.array([0, 4, 7])], np.array([2, 8]), limit=12)
    b = build_geometry(positions, [np.array([0, 4, 7])], np.array([2, 8]), limit=12)
    assert a == b
    assert a['missing'] == 1
    assert len(a['indices']) <= 12
    assert 4 not in a['indices']
    assert np.isfinite(a['positions']).all()
    roles = dict(zip(a['indices'], a['roles']))
    assert roles[0] == 1
    assert roles[2] == 2


def test_frame_activity_uses_actual_spikes_and_current_input():
    frame = frame_activity(np.array([0, 6, 12, 3]), [0, 1, 2], np.array([1]), 12)
    assert frame['rates'] == [0, .5, 1]
    assert frame['stimulated'] == [0, 1, 0]
    assert frame_activity(np.zeros(4), [0, 1], np.array([], dtype=int), 12)['rates'] == [0, 0]
