"""Fixed MaleCNS reservoir. Legacy character training and reward-learning demo."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import time
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
LOCAL = ROOT / '.local/fly-sushida'
ALPHABET = 'abcdefghijklmnopqrstuvwxyz-'
os.environ.setdefault('NUMBA_NUM_THREADS', '4')
os.environ.setdefault('FLY_DATA', str(LOCAL / 'data'))


def normalize_ocr(text, confidence):
    value = re.sub(r'\s+', '', text).lower()
    return value if confidence >= 65 and re.fullmatch('[a-z][a-z-]{0,59}', value) else None


def choose_key(activity, weights, bias, alphabet=ALPHABET):
    if not np.all(np.isfinite(activity)) or np.linalg.norm(activity) < 1e-8:
        return None
    scores = activity @ weights + bias
    if not np.all(np.isfinite(scores)):
        return None
    return alphabet[int(np.argmax(scores))]


class WordGate:
    def __init__(self):
        self.previous = None
        self.last_sent = None
        self.error = None

    def observe(self, word):
        ready = bool(word and word == self.previous and word != self.last_sent and not self.error)
        self.previous = word
        return ready

    def sent(self, word):
        self.last_sent = word

    def fail(self, reason):
        self.error = reason


def verified_data():
    from flybrain.data import FILES, ensure_data
    folder = ensure_data(LOCAL / 'data')
    for name, expected in FILES.items():
        with (folder / name).open('rb') as stream:
            actual = hashlib.file_digest(stream, 'sha256').hexdigest()
        if actual != expected:
            raise RuntimeError(f'Invalid connectome checksum: {name}')
    return folder, FILES


class Reservoir:
    """An artificial character encoder; readout cells never receive direct injection."""
    steps = 12

    def __init__(self):
        from flybrain import FlyBrain
        folder, self.hashes = verified_data()
        self.brain = FlyBrain(data=folder, device='cpu', seed=0)
        candidates = self.brain.cells(['visual_projection'])
        if len(candidates) < 26 * 8:
            raise RuntimeError('Missing visual projection annotations')
        rng = np.random.default_rng(20260922)
        self.inputs = np.array_split(rng.permutation(candidates), len(ALPHABET))
        # Observe downstream neurons reached through actual edges, excluding injected cells.
        from scipy import sparse
        matrix = sparse.csc_matrix((self.brain.weights, self.brain.indices, self.brain.indptr),
                                  shape=(self.brain.n, self.brain.n))
        reach = np.asarray(abs(matrix[:, candidates]).sum(axis=1)).ravel()
        reach[candidates] = 0
        self.outputs = np.argsort(reach)[-2048:]
        self.slots = np.full(self.brain.n, -1, dtype=np.int32)
        self.slots[self.outputs] = np.arange(len(self.outputs))
        self.total_spikes = 0

    def activity(self, letter, seed):
        # Every character is a fresh trial, matching training and inference.
        self.brain.reset(seed)
        drive = self.inputs[ALPHABET.index(letter)]
        feature = np.zeros(len(self.outputs), dtype=np.float32)
        self.last_counts = np.zeros(self.brain.n, dtype=np.int32)
        self.last_input = drive
        self.total_spikes = 0
        for _ in range(self.steps):
            fired = self.brain.step(inject=[(drive, 0.8)])
            self.total_spikes += len(fired)
            self.last_counts[fired] += 1
            slots = self.slots[fired]
            feature[slots[slots >= 0]] += 1
        return feature / self.steps

    def metadata(self):
        return dict(dataset='MaleCNS v1.0 / fly.ai brain-v1', sha256=self.hashes,
                    neurons=self.brain.n, connections=len(self.brain.weights),
                    input='artificial letter-specific visual_projection stimulation',
                    output='2048 downstream cells; injected cells excluded',
                    steps=self.steps, dt=self.brain.dt, gain=self.brain.gain,
                    tonic=float(self.brain.tonic), noise_hz=self.brain.noise_hz,
                    source='https://github.com/alextitonis/fly.ai', flybrain='0.1.0')


def train():
    model = Reservoir()
    features, labels = [], []
    start = time.perf_counter()
    for trial in range(6):
        for i, letter in enumerate(ALPHABET):
            features.append(model.activity(letter, 1000 + trial * len(ALPHABET) + i))
            labels.append(i)
        print(f'training {trial + 1}/6 ({time.perf_counter() - start:.1f}s)', flush=True)
    X = np.asarray(features)
    Y = np.eye(len(ALPHABET))[labels]
    mean, target_mean = X.mean(0), Y.mean(0)
    centered = X - mean
    # Dual ridge avoids solving a 2048 by 2048 system.
    W = centered.T @ np.linalg.solve(centered @ centered.T + 0.1 * np.eye(len(X)), Y - target_mean)
    b = target_mean - mean @ W
    results = []
    for trial in range(3):
        for i, letter in enumerate(ALPHABET):
            t = time.perf_counter()
            activity = model.activity(letter, 90000 + trial * len(ALPHABET) + i)
            prediction = choose_key(activity, W, b)
            results.append(dict(expected=letter, predicted=prediction,
                                ms=round((time.perf_counter() - t) * 1000, 2)))
    accuracy = sum(r['expected'] == r['predicted'] for r in results) / len(results)
    # Ablation: remove propagation, while keeping the same artificial input,
    # output population, noise seeds, and trained readout.
    original_weights = model.brain.weights
    model.brain.weights = np.zeros_like(original_weights)
    disconnected = []
    try:
        for i, letter in enumerate(ALPHABET):
            disconnected.append(choose_key(model.activity(letter, 90000 + i), W, b))
    finally:
        model.brain.weights = original_weights
    report = dict(**model.metadata(), held_out_accuracy=accuracy, held_out_trials=len(results),
                  zero_activity_key=choose_key(np.zeros_like(X[0]), W, b),
                  disconnected_accuracy=sum(a == b for a, b in zip(ALPHABET, disconnected)) / len(ALPHABET),
                  disconnected_predictions=disconnected,
                  median_ms=float(np.median([r['ms'] for r in results])), results=results,
                  claim='External OCR recognises text; an engineered neural channel and trained readout transmit characters. No biological literacy or wiring advantage demonstrated.')
    LOCAL.mkdir(parents=True, exist_ok=True)
    (LOCAL / 'evaluation.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    np.savez(LOCAL / 'readout.npz', weights=W, bias=b, outputs=model.outputs,
             accuracy=accuracy, steps=model.steps, alphabet=ALPHABET)
    print(json.dumps({k:v for k,v in report.items() if k != 'results'}, indent=2), flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('command', choices=['train', 'run'])
    args = parser.parse_args()
    if args.command == 'train':
        train()
    else:
        from rl_live import run
        run()
