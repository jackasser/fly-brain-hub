"""Small, local-only samples of real coordinates and measured neural activity."""
import numpy as np


def build_geometry(positions, inputs, outputs, limit=4200):
    finite = np.isfinite(positions).all(axis=1)
    valid = np.flatnonzero(finite)
    roles = np.zeros(len(positions), dtype=int)
    roles[np.concatenate(inputs)] = 1
    roles[outputs] = 2
    rng = np.random.default_rng(20260922)
    selected = []
    for role, budget in [(1, limit // 3), (2, limit // 3), (0, limit // 3)]:
        candidates = valid[roles[valid] == role]
        selected.extend(rng.permutation(candidates)[:budget].tolist())
    indices = np.array(sorted(selected), dtype=int)
    # Shared transform preserves the spatial relationships and proportions.
    bounds = np.percentile(positions[valid], [1, 99], axis=0)
    center = bounds.mean(axis=0)
    scale = max(float((bounds[1] - bounds[0]).max()), 1.)
    xyz = (positions[indices] - center) / scale * 5
    return dict(indices=indices.tolist(), positions=xyz.round(5).tolist(),
                roles=roles[indices].tolist(), total=len(positions),
                missing=int((~finite).sum()), sampled=len(indices))


def frame_activity(counts, indices, stimulated, steps):
    indices = np.asarray(indices, dtype=int)
    return dict(rates=(counts[indices] / steps).round(3).tolist(),
                stimulated=np.isin(indices, stimulated).astype(int).tolist())
