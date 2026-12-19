import { expect, it } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Page from '../../src/three-hub/pages/resources.astro';
import { resources, categories, filterResources } from '../../src/three-hub/resources';

it('AC-26-1 resources have unique IDs and verified sources', () => {
  expect(resources.length).toBeGreaterThanOrEqual(8);
  expect(new Set(resources.map(r => r.id)).size).toBe(resources.length);
  for (const r of resources) {
    expect(categories.map(c => c.id)).toContain(r.category);
    expect(r.description.length).toBeGreaterThan(20);
    expect(r.sourceRefs).toContain(r.url);
    expect(r.sourceRefs.every(url => new URL(url).protocol === 'https:')).toBe(true);
    expect(r.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  }
});
it('AC-26-2 search normalizes text and combines with categories', () => {
  expect(filterResources(resources, '', 'all')).toHaveLength(resources.length);
  expect(filterResources(resources, '  ＲＥＡＣＴ  ', 'library').map(r => r.id)).toContain('fiber');
  expect(filterResources(resources, 'React', 'learn')).toHaveLength(0);
  expect(filterResources(resources, '存在しない検索語', 'all')).toHaveLength(0);
  expect(filterResources(resources, 'シーン', 'all').length).toBeGreaterThan(0);
});
it('AC-26-3 server renders the complete accessible directory', async () => {
  const container = await AstroContainer.create();
  const html = await container.renderToString(Page);
  expect(html).toContain('lang="ja"');
  expect(html).toContain('リソースを検索');
  expect(html).toContain('編集方針');
  for (const r of resources) {
    expect(html).toContain(`data-resource="${r.id}"`);
    expect(html).toContain(`href="${r.url}"`);
  }
});
