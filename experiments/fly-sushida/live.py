"""Local viewer and original feeding-game controller."""
from __future__ import annotations

import base64
import io
import json
import queue
import subprocess
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

from demo import LOCAL, ALPHABET, Reservoir, WordGate, choose_key, normalize_ocr
from visual import build_geometry, frame_activity

HERE = Path(__file__).resolve().parent
PORT = 8766
state = dict(status='起動中', active=False, ocr='', confidence=0, key='—', spikes=0,
             ms=0, typed='', events=[], crop=[25, 225, 450, 32], error=None)
picture = b''
ocr_picture = b''
brain_geometry = {}
commands = queue.Queue()
stop = threading.Event()
shutdown = threading.Event()
lock = threading.Lock()


def update(**values):
    with lock:
        state.update(values)


def event(record):
    record = dict(time=time.time(), **record)
    with lock:
        state['events'] = (state['events'] + [record])[-50:]
    with (LOCAL / 'live.jsonl').open('a', encoding='utf-8') as stream:
        stream.write(json.dumps(record, ensure_ascii=False) + '\n')


class Handler(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def send(self, body, content_type, status=200):
        self.send_response(status)
        self.send_header('Content-Type', content_type)
        self.send_header('Cache-Control', 'no-store')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        path = self.path.split('?')[0]
        if path == '/':
            self.send((HERE / 'viewer.html').read_bytes(), 'text/html; charset=utf-8')
        elif path in ('/game', '/game.js', '/game-model.mjs'):
            filename = 'game.html' if path == '/game' else path[1:]
            self.send((HERE / filename).read_bytes(), 'text/html; charset=utf-8' if path == '/game' else 'text/javascript')
        elif path == '/state':
            with lock:
                payload = json.dumps(state, ensure_ascii=False).encode()
            self.send(payload, 'application/json')
        elif path == '/frame.png':
            self.send(picture, 'image/png')
        elif path == '/ocr.png':
            self.send(ocr_picture, 'image/png')
        elif path == '/brain.json':
            self.send(json.dumps(brain_geometry).encode(), 'application/json')
        elif path == '/visuals.js':
            self.send((HERE / 'visuals.js').read_bytes(), 'text/javascript')
        elif path in ('/vendor/three.module.js', '/vendor/three.core.js'):
            self.send((HERE.parents[1] / 'node_modules/three/build' / path.rsplit('/', 1)[1]).read_bytes(), 'text/javascript')
        else:
            self.send(b'Not found', 'text/plain', 404)

    def do_POST(self):
        origin = self.headers.get('Origin')
        if self.path != '/action' or origin != f'http://127.0.0.1:{PORT}':
            self.send(b'Forbidden', 'text/plain', 403)
            return
        try:
            size = int(self.headers.get('Content-Length', '0'))
            if not 0 < size < 2048:
                raise ValueError('Invalid size')
            data = json.loads(self.rfile.read(size))
            action = data.get('action')
            if action not in ('start', 'human', 'stop', 'key', 'crop'):
                raise ValueError('Unknown action')
            if action == 'key' and data.get('key') not in ALPHABET:
                raise ValueError('Invalid key')
            if action == 'stop':
                stop.set()  # checked between every key, even while a word is being sent
                update(active=False, status='停止')
            else:
                commands.put(data)
            self.send(b'{}', 'application/json')
        except (ValueError, TypeError):
            self.send(b'Invalid action', 'text/plain', 400)


class OCR:
    def __init__(self):
        self.errors = (LOCAL / 'ocr-errors.log').open('a', encoding='utf-8')
        self.process = subprocess.Popen(['node', str(HERE / 'ocr.mjs')], stdin=subprocess.PIPE,
                                        stdout=subprocess.PIPE, stderr=self.errors,
                                        text=True, encoding='utf-8', bufsize=1)
        self.responses = queue.Queue()
        threading.Thread(target=self._read, daemon=True).start()
        try:
            first = self.responses.get(timeout=120)
            if not first.get('ready'):
                raise RuntimeError(f'OCR failed to start: {first}')
        except Exception:
            self.close()
            raise

    def _read(self):
        for line in self.process.stdout:
            try:
                self.responses.put(json.loads(line))
            except ValueError:
                self.responses.put({'error': 'Invalid OCR response'})
        self.responses.put({'error': 'OCR worker exited'})

    def read(self, image):
        if Image.open(io.BytesIO(image)).getextrema() == (255, 255):
            return dict(text='', confidence=0)
        self.process.stdin.write(json.dumps({'image': base64.b64encode(image).decode()}) + '\n')
        self.process.stdin.flush()
        try:
            result = self.responses.get(timeout=15)
        except queue.Empty as error:
            raise RuntimeError('OCR応答が15秒以内に返りませんでした。ocr-errors.logを確認してください') from error
        if 'error' in result:
            raise RuntimeError(result['error'])
        return result

    def close(self):
        self.process.terminate()
        self.process.wait(timeout=5)
        self.errors.close()


def crop_for_ocr(frame, crop):
    x, y, w, h = map(int, crop)
    image = Image.open(io.BytesIO(frame)).convert('RGB')
    if min(x, y) < 0 or min(w, h) <= 0 or x + w > image.width or y + h > image.height:
        raise ValueError('OCR範囲がゲーム画面の外です')
    image = ImageOps.grayscale(image.crop((x, y, x + w, y + h)))
    # Isolate the white lettering on the original game’s dark word panel.
    dark = np.asarray(image)[0] < 85
    edges = np.flatnonzero(np.diff(np.r_[False, dark, False].astype(int)))
    runs = [(a, b) for a, b in zip(edges[::2], edges[1::2]) if b - a >= 60]
    if not runs:
        # No text panel: blank OCR input, never interpret a menu as a target.
        image = Image.new('L', (100, h), 255)
    else:
        a, b = max(runs, key=lambda run: run[1] - run[0])
        image = image.crop((int(a) + 2, 0, int(b) - 2, h))
        image = image.point(lambda value: 0 if value > 175 else 255)
    image = ImageOps.expand(image, border=6, fill=255)
    image = image.resize((image.width * 3, image.height * 3))
    out = io.BytesIO()
    image.save(out, format='PNG')
    return out.getvalue()


def controller():
    global picture, ocr_picture, brain_geometry
    ocr = None
    try:
        from playwright.sync_api import sync_playwright
        reservoir = Reservoir()
        brain_geometry = build_geometry(reservoir.brain.positions, reservoir.inputs, reservoir.outputs)
        model = np.load(LOCAL / 'readout.npz', allow_pickle=False)
        if (float(model['accuracy']) < 0.95 or not np.array_equal(model['outputs'], reservoir.outputs)
                or str(model['alphabet']) != ALPHABET or int(model['steps']) != reservoir.steps):
            raise RuntimeError('読み出し未検証です。先に train を実行してください')
        weights, bias = model['weights'], model['bias']
        reservoir.activity('a', 777777)  # compile the CPU kernel before the timed game
        update(status='OCR起動中', neurons=reservoir.brain.n,
               accuracy=float(model['accuracy']), connections=len(reservoir.brain.weights))
        ocr = OCR()
        event(dict(kind='session', **reservoir.metadata()))
        with sync_playwright() as p:
            browser = p.chromium.launch(channel='chrome', headless=True)
            page = browser.new_page(viewport={'width': 1100, 'height': 850}, device_scale_factor=1)
            page.route('**/*', lambda route: route.continue_() if route.request.url.startswith(f'http://127.0.0.1:{PORT}/') else route.abort())
            page.goto(f'http://127.0.0.1:{PORT}/game', wait_until='domcontentloaded')
            canvas = page.locator('canvas').first
            canvas.wait_for(state='visible', timeout=60000)
            gate = WordGate()
            active, deadline, sequence = False, 0, 0
            mode, item_id = 'brain', None
            update(status='準備完了：脳モデル、または自分でプレイを選択', ready=True)
            while not shutdown.is_set():
                while not commands.empty():
                    command = commands.get()
                    action = command['action']
                    if action in ('start', 'human'):
                        gate = WordGate()
                        item_id = None
                        stop.clear()
                        mode = 'brain' if action == 'start' else 'human'
                        page.evaluate('window.feedGame.start()')
                        active, deadline = mode == 'brain', time.monotonic() + 120
                        update(active=active, mode=mode, status='脳モデルでプレイ中' if active else '自分でプレイ中：ゲーム画面をクリックして入力', error=None, ocr='', typed='')
                        event(dict(kind='original-game-start', mode=mode))
                    elif action == 'key' and mode == 'human':
                        page.keyboard.press(command['key'])
                    elif action == 'crop':
                        crop = command['crop']
                        if len(crop) != 4:
                            raise ValueError('Invalid crop')
                        crop_for_ocr(picture, crop)
                        update(crop=list(map(int, crop)))
                if stop.is_set() or (active and time.monotonic() >= deadline):
                    page.evaluate('window.feedGame.stop()')
                    stop.clear()
                    active = False
                    update(active=False, status='停止')
                summary = page.evaluate('window.feedGame.summary()')
                update(game=summary)
                if summary['phase'] == 'finished':
                    active = False
                    update(active=False, status=f"終了：栄養 {summary['score']} / 食べた数 {summary['eaten']}")
                if summary['itemId'] != item_id:
                    item_id = summary['itemId']
                    gate = WordGate()
                picture = canvas.screenshot(timeout=10000)
                if not active:
                    time.sleep(0.12)
                    continue
                ocr_picture = crop_for_ocr(picture, state['crop'])
                result = ocr.read(ocr_picture)
                word = normalize_ocr(result['text'], result['confidence'])
                update(ocr=result['text'].strip(), confidence=result['confidence'])
                if gate.observe(word):
                    decoded = ''
                    for letter in word:
                        if stop.is_set() or time.monotonic() >= deadline:
                            break
                        started = time.perf_counter()
                        activity = reservoir.activity(letter, 1000000 + sequence)
                        key = choose_key(activity, weights, bias)
                        sequence += 1
                        if key is None:
                            gate.fail('神経活動からキーを選べませんでした')
                            active = False
                            update(active=False, status='停止', error=gate.error)
                            break
                        if stop.is_set():
                            break
                        # The only source of this keyboard value is the activity readout.
                        page.keyboard.press(key)
                        decoded += key
                        ms = (time.perf_counter() - started) * 1000
                        update(key=key, spikes=reservoir.total_spikes, ms=round(ms, 1), typed=decoded,
                               key_sequence=sequence,
                               brain_frame=frame_activity(reservoir.last_counts, brain_geometry['indices'],
                                                          reservoir.last_input, reservoir.steps),
                               activity=[float(group.max()) for group in np.array_split(activity, 96)])
                        event(dict(kind='key', key=key, spikes=reservoir.total_spikes, ms=round(ms, 2),
                                   seed=1000000 + sequence - 1))
                    gate.sent(word)
                    event(dict(kind='word', ocr=word, decoded=decoded))
                    picture = canvas.screenshot()
                    # Allow the next food to render before observing again.
                    time.sleep(0.25)
    except Exception as error:
        message = str(error) or type(error).__name__
        update(active=False, status='エラーで停止（再起動が必要）', error=message)
        event(dict(kind='error', error=message))
    finally:
        if ocr:
            ocr.close()


def run():
    LOCAL.mkdir(parents=True, exist_ok=True)
    server = ThreadingHTTPServer(('127.0.0.1', PORT), Handler)
    worker = threading.Thread(target=controller, daemon=True)
    worker.start()
    print(f'Open http://127.0.0.1:{PORT}', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        stop.set()
    finally:
        stop.set()
        shutdown.set()
        worker.join(timeout=20)
        server.server_close()
