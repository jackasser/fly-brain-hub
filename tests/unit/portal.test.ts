import { expect, it } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Portal from '../../src/three-hub/pages/index.astro';
import { worlds, filterWorlds, wrapIndex, restoreWorld } from '../../src/three-hub/worlds';

it('AC-27-1 worlds have observed X evidence and playable HTTPS destinations', () => {
  expect(worlds.length).toBeGreaterThanOrEqual(13);
  expect(new Set(worlds.map(w => w.url)).size).toBe(worlds.length);
  expect(new Set(worlds.map(w => w.id)).size).toBe(worlds.length);
  for (const w of worlds.filter(w=>w.kind==='x')) {
    expect(new URL(w.url).protocol).toBe('https:');
    expect(w.post).toMatch(/^https:\/\/x.com\/\w+\/status\/\d+$/);
    expect(w.evidence!.likes).toBeGreaterThanOrEqual(500);
    expect(w.evidence!.source).toContain('https://cdn.syndication.twimg.com/tweet-result');
    expect(Date.parse(w.evidence!.observedAt)).not.toBeNaN();
    expect(Date.parse(w.evidence!.postedAt)).not.toBeNaN();
    expect(w.sourceRefs).toContain(w.post);
    expect(w.sourceRefs).toContain(w.url);
  }
});
it('AC-27-2 filters and restoration are deterministic', () => {
  expect(filterWorlds('', 'all', 'all')).toHaveLength(worlds.length);
  expect(filterWorlds(' ＩＮＦＩＮＩＴＥ ', 'create', 'archive').map(w => w.id)).toEqual(['infinite-craft']);
  expect(filterWorlds('Infinite', 'nature', 'all')).toHaveLength(0);
  expect(filterWorlds('', 'all', 'recent').map(w => w.id)).toContain('clearwater');
  expect(filterWorlds('存在しない世界', 'all', 'all')).toHaveLength(0);
  expect(wrapIndex(-1, worlds.length)).toBe(worlds.length - 1);
  expect(wrapIndex(worlds.length, worlds.length)).toBe(0);
  expect(restoreWorld('bogus')).toBe(0);
  expect(restoreWorld('infinite-craft')).toBe(worlds.findIndex(w => w.id === 'infinite-craft'));
});
it('AC-27-3 server renders world links and X sources without JavaScript', async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Portal);
  expect(html).toContain('OTHERWORLD');
  expect(html).toContain('href="https://tsumugiya-it.com/"');
  expect(html).toContain('つむぎや株式会社');
  expect(html).toContain('ハブに戻る');
  expect(html).toContain('別タブ');
  expect(html).toContain('イメージ');
  for (const w of worlds) {
    expect(html).toContain(`href="${w.url}"`);
    expect(html).toContain(`href="${w.post}"`);
  }
});
