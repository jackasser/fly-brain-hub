import {it,expect} from 'vitest';
import {experimental_AstroContainer as AstroContainer} from 'astro/container';
import Home from '../../src/three-hub/pages/worlds/heisei-home.astro';
import {EYE_HEIGHT,CROUCH_HEIGHT,move,canStand,stops,interactions,canInteract,family,helperPositions} from '../../src/three-hub/home/model';
import {worlds,filterWorlds} from '../../src/three-hub/worlds';

it('AC-28-1 movement respects furniture, boundaries and reachable stops',()=>{
 expect(EYE_HEIGHT).toBe(.85);expect(CROUCH_HEIGHT).toBeLessThan(EYE_HEIGHT);
 for(const stop of stops)expect(canStand(stop.x,stop.z)).toBe(true);
 expect(canStand(6,0)).toBe(false);
 expect(canStand(-2,0)).toBe(false);
 const origin={x:0,z:3};expect(move(origin,0,-.2).z).toBeCloseTo(2.8);
 const blocked=move({x:-2,z:1.1},0,-.6);expect(blocked.z).toBeGreaterThanOrEqual(.72);expect(canStand(blocked.x,blocked.z)).toBe(true);
 expect(canInteract({x:4,z:4},interactions[0])).toBe(false);
 expect(canInteract({x:2.6,z:3.25},interactions.find(i=>i.id==='toilet')!)).toBe(false);
 for(const item of interactions){const stop=stops.find(s=>s.id===item.id)!;expect(canInteract(stop,item)).toBe(true);}
});
it('AC-28-6 family includes parents and a seated great-grandfather, with reachable assistance',()=>{
 expect(family.map(p=>p.id)).toEqual(['mother','father','great-grandfather']);
 expect(family.find(p=>p.id==='great-grandfather')!.seated).toBe(true);
 for(const p of family)expect(interactions.some(i=>i.id===p.id)).toBe(true);
 for(const id of ['meal','toilet','sink'] as const){const stop=stops.find(s=>s.id===id)!;expect(Math.hypot(stop.x-helperPositions[id].x,stop.z-helperPositions[id].z)).toBeLessThan(1.8);}
});
it('AC-28-2 original and requested destinations never fabricate X evidence',()=>{
 const home=worlds.find(w=>w.id==='heisei-home')!,shop=worlds.find(w=>w.id==='hyakkaten')!;
 expect(home.url).toBe('/worlds/heisei-home/');expect(home.kind).toBe('original');expect(home.evidence).toBeNull();
 expect(shop.url).toBe('https://hyakkaten.tsumugiya-it.com/');expect(shop.kind).toBe('link');expect(shop.evidence).toBeNull();
 expect(filterWorlds('平成','all','original')).toContain(home);
 expect(filterWorlds('','all','recent')).not.toContain(home);
 expect(filterWorlds('','all','archive')).not.toContain(shop);
});
it('AC-28-4 HTML contains sources, fictional-setting disclosure and an escape link',async()=>{
 const html=await (await AstroContainer.create()).renderToString(Home);
 expect(html).toContain('/?world=heisei-home');expect(html).toContain('架空');
 expect(html).toContain('mhlw.go.jp');expect(html).toContain('平成の図鑑');
 expect(html).toContain('0.85');expect(html).toContain('noscript');
 expect(html).toContain('id="home-loading"');expect(html).toContain('家を読み込んでいます');expect(html).toContain('aria-busy="true"');
});
