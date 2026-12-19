"""Local reward-learning demo. The server owns the environment and neural policy."""
import json
import queue
import threading
import time
import numpy as np
from http.server import ThreadingHTTPServer
import live
from demo import LOCAL, Reservoir
from learning import World, Policy, observe, train, motor_groups, motor_activity
from visual import build_geometry, frame_activity


class Handler(live.Handler):
    def do_GET(self):
        path = self.path.split('?')[0]
        if path in ('/', '/rl-canvas.js', '/effects.mjs'):
            file = 'rl-viewer.html' if path == '/' else path[1:]
            self.send((live.HERE / file).read_bytes(), 'text/html; charset=utf-8' if path == '/' else 'text/javascript')
        else:
            super().do_GET()

    def do_POST(self):
        if self.path != '/action' or self.headers.get('Origin') != f'http://127.0.0.1:{live.PORT}':
            self.send(b'Forbidden', 'text/plain', 403)
            return
        try:
            size = int(self.headers.get('Content-Length', 0))
            if not 0 < size < 2048:
                raise ValueError()
            action = json.loads(self.rfile.read(size))['action']
            if action not in ('before', 'after', 'human', 'bite', 'stop', 'train'):
                raise ValueError()
            if action == 'stop':
                live.stop.set()
                live.update(active=False, status='停止')
            else:
                live.commands.put(action)
            self.send(b'{}', 'application/json')
        except (ValueError, KeyError, TypeError):
            self.send(b'Invalid action', 'text/plain', 400)


def controller():
    try:
        reservoir = Reservoir()
        live.brain_geometry = build_geometry(reservoir.brain.positions, reservoir.inputs, reservoir.outputs)
        groups = motor_groups(reservoir.brain, np.concatenate([*reservoir.inputs, reservoir.outputs]))
        live.update(neurons=reservoir.brain.n, connections=len(reservoir.brain.weights))

        def progress(status, curve):
            live.update(status=status, curve=curve or [], ready=False, active=False)

        def learn():
            initial, trained, report = train(reservoir, progress, live.stop.is_set)
            np.savez(LOCAL / 'rl-policy.npz', initial=initial.weights, trained=trained.weights, outputs=reservoir.outputs)
            (LOCAL / 'rl-report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
            return initial, trained, report

        if (LOCAL / 'rl-policy.npz').exists():
            saved = np.load(LOCAL / 'rl-policy.npz', allow_pickle=False)
            if not np.array_equal(saved['outputs'], reservoir.outputs):
                raise ValueError('読み出し対象が異なります。学習ファイルを再作成してください')
            initial, trained = Policy(2048), Policy(2048)
            initial.weights, trained.weights = saved['initial'], saved['trained']
            report = json.loads((LOCAL / 'rl-report.json').read_text(encoding='utf-8'))
        else:
            initial, trained, report = learn()
        reservoir.activity('a', 999)
        live.update(ready=True, report=report, curve=report['curve'], status='準備完了：学習前と学習後を比べてください',
                    motor=motor_activity(np.zeros(reservoir.brain.n), groups, reservoir.steps))
        env, mode, sequence, tick = None, 'after', 0, 0
        while not live.shutdown.is_set():
            bite = False
            while not live.commands.empty():
                command = live.commands.get()
                if command in ('before', 'after', 'human'):
                    mode = command
                    env = World(123456)  # matched food stream for before/after demonstrations
                    tick = time.monotonic()
                    live.stop.clear()
                    live.update(active=True, mode=mode, status={'before':'学習前を再生中', 'after':'学習後を再生中', 'human':'手動：Space／食べるボタン'}[mode])
                elif command == 'bite' and mode == 'human':
                    bite = True
                elif command == 'train':
                    env = None
                    live.stop.clear()
                    try:
                        initial, trained, report = learn()
                        live.update(report=report, curve=report['curve'], status='再学習完了')
                    except InterruptedError:
                        live.update(status='学習を停止：前のモデルを保持')
                    live.update(ready=True, active=False)
            if live.stop.is_set():
                env = None
                live.update(active=False, status='停止')
                live.stop.clear()
            now = time.monotonic()
            if env is not None and not env.done and (now >= tick or bite):
                started = time.perf_counter()
                position = env.position
                if mode == 'human':
                    action = int(bite)
                    motor = motor_activity(np.zeros(reservoir.brain.n), groups, reservoir.steps)
                    frame = dict(rates=[], stimulated=[])
                    spikes, activity = 0, np.zeros(2048)
                else:
                    activity = observe(reservoir, position, 3000000 + sequence)
                    action = (trained if mode == 'after' else initial).action(activity)
                    motor = motor_activity(reservoir.last_counts, groups, reservoir.steps)
                    frame = frame_activity(reservoir.last_counts, live.brain_geometry['indices'], reservoir.last_input, reservoir.steps)
                    spikes = reservoir.total_spikes
                if live.stop.is_set():
                    continue
                reward = env.step(action)
                sequence += 1
                live.update(world=env.summary(), observed=position, decision='食べる' if action else '待つ',
                            key='e' if action else '—', key_sequence=sequence, motor=motor,
                            brain_frame=frame, spikes=spikes, ms=round((time.perf_counter()-started)*1000,1),
                            activity=[float(v.max()) for v in np.array_split(activity,96)])
                live.event(dict(kind='rl-step', mode=mode, observation=position, action=action, reward=reward))
                tick = now + .25
                if env.done:
                    live.update(active=False, status=f'終了：{env.eaten}/{env.limit} 個・空振り {env.mistakes} 回・報酬 {env.reward:.2f}')
            time.sleep(.015)
    except Exception as error:
        live.update(active=False, ready=False, status='エラーで停止', error=str(error))


def run():
    LOCAL.mkdir(parents=True, exist_ok=True)
    server = ThreadingHTTPServer(('127.0.0.1', live.PORT), Handler)
    threading.Thread(target=controller, daemon=True).start()
    print(f'Open http://127.0.0.1:{live.PORT}', flush=True)
    try:
        server.serve_forever()
    finally:
        live.stop.set()
        live.shutdown.set()
        server.server_close()
