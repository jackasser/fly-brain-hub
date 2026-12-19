import {test,expect} from '@playwright/test';
test('AC-28-10 loading is visible before scripts arrive and ends after the first frame',async({page})=>{
 let release!:()=>void;const scripts=new Promise<void>(resolve=>release=resolve);
 await page.route('**/*.js',async route=>{await scripts;await route.continue();});
 try{await page.goto('/worlds/heisei-home/',{waitUntil:'commit'});await expect(page.locator('#home-loading')).toContainText('家を読み込んでいます');await expect(page.locator('#home-loading')).toBeVisible();await expect(page.locator('#game-toggle')).toBeDisabled();await expect(page.locator('#home-scene')).toHaveAttribute('aria-busy','true');}
 finally{release();}
 await expect(page.locator('#home-scene')).toHaveAttribute('data-ready','true',{timeout:20000});await expect(page.locator('#home-loading')).toBeHidden();await expect(page.locator('#home-scene')).toHaveAttribute('aria-busy','false');expect(Number(await page.locator('#home-scene').getAttribute('data-frame'))).toBeGreaterThan(0);await expect(page.locator('#game-toggle')).toBeEnabled();
});
test('AC-28-3/5 child view, assistance and a complete playable afternoon',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/worlds/heisei-home/');const scene=page.locator('#home-scene');await expect(scene).toHaveAttribute('data-ready','true',{timeout:20000});
 await expect(scene).toHaveAttribute('data-lighting','sunlit');await expect(page.locator('#value-hunger')).toHaveText('少しおなかがすいた');await expect(page.locator('#hint-hunger')).toContainText('食べると減る');await expect(page.locator('#need-clock')).toContainText('開始前');
 await expect(scene).toHaveAttribute('data-eye','0.85');await page.locator('#crouch').click();await expect(scene).toHaveAttribute('data-eye','0.5');
 await page.locator('#home-reset').click();await expect(scene).toHaveAttribute('data-eye','0.85');
 await scene.focus();await page.keyboard.down('KeyW');await page.waitForTimeout(400);await page.keyboard.up('KeyW');expect(Number(await scene.getAttribute('data-z'))).toBeLessThan(3.3);
 await page.locator('#game-toggle').click();await expect(scene).toHaveAttribute('data-playing','true');
 for(const id of ['meal','toilet','sink']){
  await page.locator(`[data-stop=${id}]`).click();await expect(scene).toHaveAttribute('data-near',id);
  await expect(page.locator('#ask-help')).toBeHidden();await page.locator('#interact').click();await expect(page.locator(`[data-task=${id}]`)).toHaveAttribute('data-done','false');
  await page.locator('#ask-help').click();await expect(scene).toHaveAttribute('data-help',id);await page.locator('#interact').click();await expect(page.locator(`[data-task=${id}]`)).toHaveAttribute('data-done','true');
  if(id==='meal')await expect(page.locator('#value-hunger')).toHaveText('おなかはいっぱい');
 }
 await expect(scene).toHaveAttribute('data-eye','1.07');
 await page.locator('[data-stop=blocks]').click();await expect(scene).toHaveAttribute('data-eye','0.85');await expect(scene).toHaveAttribute('data-near','blocks');await page.locator('#interact').click();
 await page.locator('#game-toggle').click();const sleep=await page.locator('#need-sleep').getAttribute('value');await page.locator('[data-stop=nap]').click();await page.locator('#interact').click();await expect(page.locator('#need-sleep')).toHaveAttribute('value',sleep!);await expect(scene).toHaveAttribute('data-complete','false');
 await page.locator('#game-toggle').click();await page.locator('#interact').click();await expect(scene).toHaveAttribute('data-complete','true');await expect(page.locator('#need-sleep')).toHaveAttribute('value','0');
 await page.locator('#game-restart').click();await expect(scene).toHaveAttribute('data-complete','false');await expect(scene).toHaveAttribute('data-playing','false');await expect(page.locator('#need-hunger')).toHaveAttribute('value','58');await expect(page.locator('[data-task][data-done=true]')).toHaveCount(0);
 await expect(page.locator('.home-header a').first()).toHaveAttribute('href','/?world=heisei-home');expect(errors).toEqual([]);
});
test('AC-28-4 320px screen retains movement, controls and sources',async({page})=>{
 await page.setViewportSize({width:320,height:844});await page.goto('/worlds/heisei-home/');await expect(page.locator('#home-scene')).toHaveAttribute('data-ready','true',{timeout:20000});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.locator('[data-stop=toilet]').click();await page.locator('#interact').click();await expect(page.locator('#story-text')).toContainText('便座');await page.locator('#ask-help').click();await expect(page.locator('#story-text')).toContainText('補助便座');
 await expect(page.locator('#home-sources')).toContainText('平成の図鑑');await expect(page.getByRole('button',{name:'前へ歩く'})).toBeVisible();
});
test('AC-28-4 WebGL unavailable and no JavaScript still offer a way home',async({page,browser})=>{
 await page.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=(()=>null) as typeof HTMLCanvasElement.prototype.getContext;});
 await page.goto('/worlds/heisei-home/');await expect(page.locator('#home-status')).toBeVisible({timeout:20000});await expect(page.locator('#home-loading')).toBeHidden();await expect(page.locator('#game-toggle')).toBeDisabled();await expect(page.locator('.home-header a').first()).toHaveAttribute('href','/?world=heisei-home');
 const context=await browser.newContext({javaScriptEnabled:false});const plain=await context.newPage();await plain.goto('http://127.0.0.1:4327/worlds/heisei-home/');await expect(plain.locator('.home-nojs')).toContainText('扉のハブに戻る');await context.close();
});
test('AC-28-2 original and requested doors have honest labels and working previews',async({page})=>{
 await page.goto('/?world=heisei-home');await expect(page.locator('#selected-period')).toHaveText('オリジナル作品');await expect(page.locator('#enter-world')).toHaveAttribute('href','/worlds/heisei-home/');await expect(page.locator('#selected-likes')).not.toContainText('♥');
 await page.locator('#peek-world').click();await expect(page.locator('#preview-caption')).toHaveText('作品のプレビュー画像 · 静止画です');await expect(page.locator('#preview-error')).toBeHidden();await page.locator('#close-preview').click();
 await page.locator('#next').click();await expect(page.locator('#selected-name')).toHaveText('つむぎや百貨店');await expect(page.locator('#enter-world')).toHaveAttribute('href','https://hyakkaten.tsumugiya-it.com/');await expect(page.locator('#selected-period')).toHaveText('指定リンク');
});
// Family interactions and pursuit exercise the rendered scene, not a test-only API.
test('AC-28-6/7 family talks, parent pursues, pause holds and tidying reconciles',async({page})=>{
 await page.goto('/worlds/heisei-home/');const scene=page.locator('#home-scene');await expect(scene).toHaveAttribute('data-family','3',{timeout:20000});
 for(const id of ['mother','father','great-grandfather']){await page.locator(`[data-stop=${id}]`).click();await expect(scene).toHaveAttribute('data-near',id);await page.locator('#interact').click();await expect(page.locator('#story-text')).toContainText('「');}
 await page.locator('#game-toggle').click();await page.locator('[data-stop=blocks]').click();await page.locator('#mischief').click();await expect(scene).toHaveAttribute('data-chase','chasing');
 await page.locator('#game-toggle').click();const frozenPhase=await scene.getAttribute('data-chase');expect(['chasing','scolding']).toContain(frozenPhase);await page.waitForTimeout(600);await expect(scene).toHaveAttribute('data-chase',frozenPhase!);await expect(page.locator('#apologize')).toBeDisabled();
 await page.locator('#game-toggle').click();await expect(scene).toHaveAttribute('data-chase','scolding',{timeout:20000});await expect(page.locator('#family-event-text')).toContainText('危ない');
 await page.locator('#apologize').click();await expect(scene).toHaveAttribute('data-chase','returning');await expect(page.locator('#family-event-text')).toContainText('ありがとう');
 await page.locator('#crouch').click();await page.locator('#game-restart').click();await expect(scene).toHaveAttribute('data-chase','idle');await expect(scene).toHaveAttribute('data-eye','0.85');await expect(page.locator('#crouch')).toHaveAttribute('aria-pressed','false');await expect(page.locator('[data-stop][aria-pressed=true]')).toHaveCount(0);
});
test('AC-28-4/5 hidden time is not charged and a lost renderer disables actions',async({page})=>{
 await page.goto('/worlds/heisei-home/');await expect(page.locator('#home-scene')).toHaveAttribute('data-ready','true',{timeout:20000});await page.clock.install();await page.locator('#game-toggle').click();
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});
 const value=await page.locator('#need-hunger').getAttribute('value');await page.clock.runFor(20000);await expect(page.locator('#need-hunger')).toHaveAttribute('value',value!);
 await page.evaluate(()=>{Object.defineProperty(document,'hidden',{value:false,configurable:true});document.dispatchEvent(new Event('visibilitychange'));});await page.clock.runFor(500);expect(Number(await page.locator('#need-hunger').getAttribute('value'))-Number(value)).toBeLessThan(.1);
 await page.locator('[data-stop=toilet]').click();await page.locator('#interact').click();await expect(page.locator('#ask-help')).toBeVisible();
 await page.locator('#home-scene canvas').evaluate(canvas=>canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true})));await page.clock.runFor(1000);
 await expect(page.locator('#home-status')).toBeVisible();await expect(page.locator('#interact')).toBeDisabled();await expect(page.locator('#ask-help')).toBeHidden();await expect(page.locator('#game-toggle')).toBeDisabled();await expect(page.locator('[data-stop=toilet]')).toBeDisabled();
});
