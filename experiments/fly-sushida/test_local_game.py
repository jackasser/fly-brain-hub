from pathlib import Path


def test_live_browser_is_local_only_and_starts_with_one_action():
    source = (Path(__file__).parent / 'live.py').read_text(encoding='utf-8')
    assert "page.goto(f'http://127.0.0.1:{PORT}/game'" in source
    assert 'sushida.net' not in source
    assert 'route.abort()' in source
    assert 'window.feedGame.start()' in source


def test_viewer_identifies_original_game_and_exposes_human_control():
    html = (Path(__file__).parent / 'viewer.html').read_text(encoding='utf-8')
    assert 'ハエのごちそう' in html
    assert '自分でプレイ' in html
    assert '公式の寿司打' not in html
