import numpy as np

from demo import normalize_ocr, choose_key, WordGate


def test_ocr_accepts_only_supported_confident_roman_letters():
    assert normalize_ocr(' S U S H I \n', 94) == 'sushi'
    assert normalize_ocr('kare-', 94) == 'kare-'
    assert normalize_ocr('abc!', 94) is None
    assert normalize_ocr('', 99) is None
    assert normalize_ocr('sushi', 30) is None
    assert normalize_ocr('すし', 99) is None


def test_readout_uses_activity_and_rejects_silent_or_invalid_brain():
    weights = np.eye(2)
    assert choose_key(np.array([0., 3.]), weights, np.zeros(2), 'ab') == 'b'
    assert choose_key(np.array([3., 0.]), weights, np.zeros(2), 'ab') == 'a'
    assert choose_key(np.zeros(2), weights, np.array([99., 0.]), 'ab') is None
    assert choose_key(np.array([np.nan, 1.]), weights, np.zeros(2), 'ab') is None


def test_word_gate_requires_stability_and_never_replays_stale_word():
    gate = WordGate()
    assert not gate.observe('sushi')
    assert gate.observe('sushi')
    gate.sent('sushi')
    assert not gate.observe('sushi')
    assert not gate.observe(None)
    assert not gate.observe('sushi')
    assert not gate.observe('maguro')
    assert gate.observe('maguro')


def test_word_gate_stops_after_input_failure():
    gate = WordGate()
    gate.fail('readout rejected')
    assert not gate.observe('sushi')
    assert gate.error == 'readout rejected'


def test_ocr_crop_isolates_dark_word_panel():
    import io
    from PIL import Image, ImageDraw
    from live import crop_for_ocr
    image = Image.new('RGB', (500, 420), '#cfa050')
    draw = ImageDraw.Draw(image)
    draw.rectangle((150, 180, 350, 270), fill='#211b0b')
    draw.text((220, 232), 'sushi', fill='white')
    buf = io.BytesIO()
    image.save(buf, format='PNG')
    cropped = Image.open(io.BytesIO(crop_for_ocr(buf.getvalue(), [25, 225, 450, 32])))
    assert cropped.width < 700
    assert cropped.getpixel((0, 0)) == 255


def test_blank_frame_never_reaches_ocr_worker():
    import io
    from PIL import Image
    from live import OCR
    buffer = io.BytesIO()
    Image.new('L', (120, 40), 255).save(buffer, format='PNG')
    # No subprocess object: this must return before touching worker IO.
    assert OCR.read(object(), buffer.getvalue()) == {'text': '', 'confidence': 0}
