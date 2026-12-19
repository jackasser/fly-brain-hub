import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { resources } from '../../src/three-hub/resources';
import { worlds } from '../../src/three-hub/worlds';
it('AC-26-4 standalone build contains all resources and page metadata', () => {
  const html = readFileSync(new URL('../../.local/three-hub-dist/resources/index.html', import.meta.url), 'utf8');
  expect(html).toContain('<title>THREE HUB');
  expect(html).toContain('lang="ja"');
  expect(html).toContain('name="description"');
  expect(html).toContain('最初の一歩は、ここから。');
  for (const resource of resources) expect(html).toContain(`href="${resource.url}"`);
});
it('AC-27-3 the main build has every world and its X evidence', () => {
  const html=readFileSync(new URL('../../.local/three-hub-dist/index.html',import.meta.url),'utf8');
  expect(html).toContain('<title>OTHERWORLD');
  for(const w of worlds){expect(html).toContain(`href="${w.url}"`);expect(html).toContain(`href="${w.post}"`);}
});
