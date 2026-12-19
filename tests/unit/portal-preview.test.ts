import { expect, it } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import Page from '../../src/three-hub/pages/index.astro';
import { worlds } from '../../src/three-hub/worlds';
import { coverUv, portalPlacement } from '../../src/three-hub/portal-preview';

it('AC-27-8 doors recede symmetrically toward the corridor vanishing point',()=>{
  expect(portalPlacement(0)).toEqual({x:0,z:-7.5,rotation:0});
  expect(portalPlacement(2).z).toBeLessThan(portalPlacement(1).z);
  expect(portalPlacement(-2).z).toBe(portalPlacement(2).z);
  expect(portalPlacement(-2).x).toBe(-portalPlacement(2).x);
});

it('AC-27-6 every preview has an official image and explicit attribution', () => {
  for(const w of worlds.filter(w=>w.kind==='x')){
    expect(new URL(w.preview.url).hostname).toBe('pbs.twimg.com');
    expect(w.preview.post).toBe(w.post);
    expect(w.preview.credit).toContain(w.evidence!.handle);
    expect(w.preview.width).toBeGreaterThan(0);
    expect(w.preview.height).toBeGreaterThan(0);
  }
});
it('AC-27-6 portrait doors crop centrally without distorting images',()=>{
  const wide=coverUv(1920,1080,3,5.2);
  expect(wide.repeatX).toBeCloseTo((3/5.2)/(1920/1080));
  expect(wide.repeatY).toBe(1);
  expect(wide.offsetX).toBeCloseTo((1-wide.repeatX)/2);
  const tall=coverUv(600,1200,3,5.2);
  expect(tall.repeatX).toBe(1);
  expect(tall.repeatY).toBeCloseTo((600/1200)/(3/5.2));
  expect(coverUv(0,0,3,5.2)).toEqual({repeatX:1,repeatY:1,offsetX:0,offsetY:0});
});
it('AC-27-6 HTML offers actual previews, their sources and a full-image dialog',async()=>{
  const container=await AstroContainer.create();
  const html=await container.renderToString(Page);
  expect(html).toContain('中をのぞく');
  expect(html).toContain('id="preview-dialog"');
  expect(html).toContain('X投稿のプレビュー画像');
  for(const w of worlds)expect(html).toContain(w.preview.url.replaceAll('&','&amp;'));
});
