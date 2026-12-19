"""Reward learning through fixed real-connectome features; no target-action labels."""
import numpy as np


class World:
    def __init__(self, seed, limit=20):
        self.rng = np.random.default_rng(seed)
        self.limit = limit
        self.eaten = self.missed = self.mistakes = self.completed = 0
        self.reward = 0.
        self.done = False
        self.last = '待っています'
        self.next()

    def next(self):
        self.position = int(self.rng.integers(0, 3))
        self.speed = int(self.rng.integers(1, 3))
        self.food = int(self.rng.integers(0, 4))

    def step(self, action):
        if self.done:
            return 0.
        reward = 0.
        self.last = '待つ'
        if action:
            if 8 <= self.position <= 10:
                reward = 1.
                self.eaten += 1
                self.completed += 1
                self.last = 'ぱくっ！ +1'
                self.next()
            else:
                self.mistakes += 1
                reward = -.15
                self.last = '空振り −0.15'
        if reward != 1:
            self.position += self.speed
            if self.position >= 12:
                self.missed += 1
                self.completed += 1
                reward -= .2
                self.last = '通過 −0.2'
                self.next()
        self.reward += reward
        self.done = self.completed >= self.limit
        return reward

    def summary(self):
        return {k: getattr(self, k) for k in ('position', 'speed', 'food', 'eaten', 'missed', 'mistakes', 'completed', 'limit', 'reward', 'done', 'last')}


class Policy:
    def __init__(self, dimensions, seed=93):
        self.weights = np.random.default_rng(seed).normal(0, .01, (dimensions, 2))

    def action(self, feature):
        if not np.isfinite(feature).all() or np.linalg.norm(feature) < 1e-8:
            return 0
        return int(np.argmax(feature @ self.weights))

    def update(self, x, action, reward, next_x, done):
        target = reward + (0 if done else .9 * np.max(next_x @ self.weights))
        error = np.clip(target - x @ self.weights[:, action], -2, 2)
        self.weights[:, action] += .2 * error * x


def features(activity):
    activity = np.asarray(activity, dtype=float)
    return activity / max(float(np.linalg.norm(activity)), 1e-8)


def observe(reservoir, position, seed):
    # Spatial bins have arbitrary fixed neural codes, never correct-action codes.
    from demo import ALPHABET
    return features(reservoir.activity(ALPHABET[int(position)], seed))


def motor_groups(brain, injected):
    groups = {}
    allowed = np.asarray(brain.superclass) == 'vnc_motor'
    allowed[np.asarray(injected, dtype=int)] = False
    types = np.asarray(brain.cell_type).astype(str)
    # Literal muscle annotation only. No arbitrary mappings of descending cell types.
    legs = np.isin(types, ['Ti flexor MN', 'Ti extensor MN', 'Tr flexor MN', 'Tr extensor MN'])
    wings = np.char.startswith(types, 'DLMn') | np.char.startswith(types, 'DVMn')
    for part, mask in [('legs', legs), ('wings', wings)]:
        for side in ('L', 'R'):
            groups[f'{part}_{side}'] = np.flatnonzero(allowed & mask & (brain.side == side))
    return groups


def motor_activity(counts, groups, steps):
    return {name: dict(rate=float(np.mean(counts[idx]) / steps) if len(idx) else 0.,
                       spikes=int(np.sum(counts[idx])), neurons=len(idx)) for name, idx in groups.items()}


def evaluate(policy, bank, seeds):
    totals = dict(eaten=0, missed=0, mistakes=0, reward=0.)
    for seed in seeds:
        env = World(seed)
        rng = np.random.default_rng(seed + 50000)
        while not env.done:
            x = bank[int(rng.integers(len(bank))), env.position]
            env.step(policy.action(x))
        for key in totals:
            totals[key] += getattr(env, key)
    totals['foods'] = totals['eaten'] + totals['missed']
    totals['success'] = totals['eaten'] / totals['foods']
    return totals


def train(reservoir, progress, cancelled=lambda: False):
    banks = []
    for split, offset in [('train', 200000), ('held-out', 800000)]:
        samples = []
        for trial in range(6):
            rows = []
            for position in range(12):
                if cancelled():
                    raise InterruptedError('学習停止')
                rows.append(observe(reservoir, position, offset + trial * 12 + position))
            samples.append(rows)
            progress(f'実配線の活動を測定：{split} {trial+1}/6', None)
        banks.append(np.asarray(samples))
    bank, held = banks
    initial = Policy(bank.shape[-1])
    policy = Policy(bank.shape[-1])
    seeds = list(range(7000, 7040))
    before = evaluate(initial, held, seeds)
    curve = []
    rng = np.random.default_rng(20260922)
    recent = []
    for episode in range(600):
        if cancelled():
            raise InterruptedError('学習停止')
        env = World(episode + 100)
        epsilon = max(.06, .8 * (1 - episode / 500))
        x = bank[int(rng.integers(6)), env.position]
        while not env.done:
            action = int(rng.integers(2)) if rng.random() < epsilon else policy.action(x)
            reward = env.step(action)
            next_x = bank[int(rng.integers(6)), env.position]
            policy.update(x, action, reward, next_x, env.done)
            x = next_x
        recent.append(env.reward)
        if (episode + 1) % 25 == 0:
            curve.append(dict(episode=episode+1, reward=float(np.mean(recent[-25:]))))
            progress(f'報酬から学習中：{episode+1}/600 試行', curve.copy())
    after = evaluate(policy, held, seeds)
    report = dict(before=before, after=after, curve=curve, episodes=600,
                  evaluation_episodes=len(seeds), training_feature_trials=72, held_out_feature_trials=72,
                  train_neural_seed_range=[200000,200071], evaluation_neural_seed_range=[800000,800071],
                  evaluation_world_seeds=seeds, algorithm='linear Q-learning, alpha=.2, gamma=.9; fixed connectome',
                  observation='12 position bins, artificial fixed visual_projection stimulation; neural reset per observation',
                  **reservoir.metadata())
    return initial, policy, report
