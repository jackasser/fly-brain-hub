import { test, expect } from '@playwright/test';
import { worlds, isRecent, filterWorlds } from '../../src/three-hub/worlds';

test('AC-27-9 all doors remain reachable on narrow screens, including wraparound',async({page})=>{
  await page.setViewportSize({width:320,height:844});
  await page.goto('/');
  await page.locator('#previous').click();
  await expect(page.locator('#selected-name')).toHaveText(worlds.at(-1)!.name);
  const selected=page.locator('[data-door][aria-pressed=true]');
  await expect(selected).toBeInViewport();
  await expect(selected).toHaveText(String(worlds.length).padStart(2,'0'));
  await page.locator('#next').click();
  await expect(page.locator('#selected-name')).toHaveText(worlds[0].name);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.getByLabel('世界を検索').fill('Slow Roads');
  await expect(page.locator('[data-world-card]:visible')).toHaveCount(1);
  await page.locator('[data-select-world=slow-roads]').click();
  await expect(page.locator('#selected-name')).toHaveText('Slow Roads');
});

test.beforeEach(async({page})=>{
  await page.route('https://pbs.twimg.com/**',route=>route.fulfill({contentType:'image/png',headers:{'access-control-allow-origin':'*'},body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64')}));
});

test('AC-27-7 actual previews load while paused and dialog preserves focus on mobile',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:390,height:844});
  await page.goto('/?world=clearwater');
  await expect(page.locator('#scene')).toHaveAttribute('data-preview-count',String(worlds.length));
  await expect(page.locator('#preview-status')).toHaveText('X投稿のプレビュー画像');
  await page.getByRole('button',{name:'中をのぞく'}).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page.locator('#preview-title')).toHaveText('Clearwater');
  await expect(page.locator('#preview-image')).toHaveAttribute('src',worlds[2].preview.url);
  await expect(page.locator('#preview-credit')).toHaveAttribute('href',worlds[2].post);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#selected-name')).toHaveText('Clearwater');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(page.locator('#peek-world')).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('AC-27-7 unavailable preview keeps the door usable and identifies the source',async({page})=>{
  await page.route('https://pbs.twimg.com/**',route=>route.abort());
  await page.goto('/');
  await expect(page.locator('#preview-status')).toContainText('画像読込不可');
  await page.locator('#peek-world').click();
  await expect(page.locator('#preview-error')).toBeVisible();
  await expect(page.locator('#preview-credit')).toHaveAttribute('href',worlds[0].post);
  await page.locator('#close-preview').click();
  await page.locator('#next').click();
  await expect(page.locator('#enter-world')).toHaveAttribute('href',worlds[1].url);
});

test('AC-27-4 WebGL renders and arrows, selection, reload and history agree', async ({ page }) => {
  await page.setViewportSize({width:1440,height:1000});
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');
  await expect(page.locator('#scene')).toHaveAttribute('data-ready','true');
  await expect(page.locator('#scene canvas')).toBeVisible();
  await page.getByRole('button',{name:'次の扉',exact:true}).click();
  await expect(page.locator('#selected-name')).toHaveText(worlds[1].name);
  await expect(page).toHaveURL(/world=bruno/);
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('#selected-name')).toHaveText('Clearwater');
  await page.reload();
  await expect(page.locator('#selected-name')).toHaveText('Clearwater');
  await page.goBack();
  await expect(page.locator('#selected-name')).toHaveText(worlds[1].name);
  await page.getByRole('button',{name:'6: Infinite Craft',exact:true}).click();
  await expect(page.locator('#selected-name')).toHaveText('Infinite Craft');
  expect(errors).toEqual([]);
});

test('AC-27-5 a 3D door opens the actual destination and retains a return point',async({page,context})=>{
  await page.setViewportSize({width:1440,height:1000});
  await context.route('https://summer-afternoon.vlucendo.com/**',route=>route.fulfill({contentType:'text/html',body:'<title>Destination fixture</title><h1>World opened</h1>'}));
  await page.goto('/?world=summer');
  await expect(page.locator('#scene')).toHaveAttribute('data-ready','true');
  const popupPromise=context.waitForEvent('page');
  const rect=(await page.locator('#scene canvas').boundingBox())!;
  await page.mouse.click(rect.x+rect.width*.66,rect.y+rect.height*.5);
  const popup=await popupPromise;
  await popup.waitForLoadState();
  await expect(popup).toHaveURL(worlds[0].url);
  await popup.close();await page.bringToFront();
  await expect(page.locator('#return-panel')).toBeVisible();
  await page.getByRole('button',{name:'ハブに戻る'}).click();
  await expect(page.locator('#visited')).toBeVisible();
  await expect(page.locator('#enter-world')).toBeFocused();
  await page.reload();
  await expect(page.locator('#visited')).toBeVisible();
  await expect(page.locator('#selected-name')).toHaveText(worlds[0].name);
});

test('AC-27-5 search, categories and periods filter actual worlds',async({page})=>{
  await page.goto('/');
  const cards=page.locator('[data-world-card]:visible');
  await expect(cards).toHaveCount(worlds.length);
  await page.getByLabel('世界を検索').fill('２Ｄ');
  await expect(cards).toHaveCount(filterWorlds('２Ｄ','all','all').length);
  await page.getByLabel('世界の種類').selectOption('nature');
  await expect(page.locator('#world-empty')).toBeVisible();
  await page.getByRole('button',{name:'クリア',exact:true}).click();
  await page.getByLabel('Xの投稿時期').selectOption('recent');
  await expect(cards).toHaveCount(worlds.filter(isRecent).length);
  await page.locator('[data-select-world=clearwater]').click();
  await expect(page.locator('#selected-name')).toHaveText('Clearwater');
});

test('AC-27-5 reduced motion is still, pause works and mobile can swipe',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  await expect(page.locator('#scene')).toHaveAttribute('data-ready','true');
  await expect(page.locator('#scene')).toHaveAttribute('data-paused','true');
  await expect(page.locator('#scene')).toHaveAttribute('data-preview-count',String(worlds.length));
  await expect(page.getByRole('button',{name:'動きを再開'})).toHaveAttribute('aria-pressed','true');
  await page.waitForTimeout(150);
  const frame=await page.locator('#scene').getAttribute('data-frame');
  await page.waitForTimeout(150);
  expect(await page.locator('#scene').getAttribute('data-frame')).toBe(frame);
  const canvas=page.locator('#scene canvas');const r=(await canvas.boundingBox())!;
  await page.mouse.move(r.x+r.width*.8,r.y+r.height*.5);await page.mouse.down();
  await page.mouse.move(r.x+r.width*.2,r.y+r.height*.5);await page.mouse.up();
  await expect(page.locator('#selected-name')).toHaveText(worlds[1].name);
  await page.getByRole('button',{name:'動きを再開'}).click();
  await expect(page.locator('#scene')).toHaveAttribute('data-paused','false');
  await page.getByRole('button',{name:'動きを止める'}).click();
  for(const width of [320,390,768,1440]){
    await page.setViewportSize({width,height:1000});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
});

test('AC-27-5 WebGL and storage failures preserve working HTML controls',async({page})=>{
  await page.addInitScript(()=>{
    const getContext=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,type:string,...args:unknown[]){if(type.includes('webgl'))return null;return Reflect.apply(getContext,this,[type,...args]);} as typeof getContext;
    Storage.prototype.getItem=()=>{throw new Error('storage disabled');};
    Storage.prototype.setItem=()=>{throw new Error('storage disabled');};
  });
  await page.goto('/?world=invalid');
  await expect(page.locator('#scene-status')).toContainText('3D表示を利用できません');
  await page.getByRole('button',{name:'次の扉',exact:true}).click();
  await expect(page.locator('#enter-world')).toHaveAttribute('href',worlds[1].url);
});

test('AC-27-5 JavaScript disabled has all links and a skip link',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();
  await page.goto('http://127.0.0.1:4327/');
  await expect(page.locator('[data-world-card]')).toHaveCount(worlds.length);
  await expect(page.locator('[data-visit]').first()).toHaveAttribute('target','_blank');
  await page.keyboard.press('Tab');await expect(page.getByText('世界一覧へスキップ')).toBeFocused();
  await page.keyboard.press('Enter');await expect(page.locator('#world-list')).toBeFocused();
  await context.close();
});
