import { worlds, worldCategories, worldAuthor, worldPeriod, previewLabel, filterWorlds, wrapIndex, restoreWorld } from './worlds';
import type { PortalScene } from './portal-scene';

const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const sessionKey='otherworld-session-v1';
let saved: { world?: string; visited?: string[] } = {};
try { const value=JSON.parse(sessionStorage.getItem(sessionKey)||'{}'); if(value&&typeof value==='object')saved=value; } catch { /* Storage is optional. */ }
const visited=new Set(Array.isArray(saved.visited)?saved.visited.filter(id=>worlds.some(w=>w.id===id)):[]);
let selected=restoreWorld(new URL(location.href).searchParams.get('world') || saved.world || null);
let scene:PortalScene|undefined;
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
const enter=get<HTMLAnchorElement>('enter-world');
const previewDialog=get<HTMLDialogElement>('preview-dialog');
const peek=get<HTMLButtonElement>('peek-world');
const previewStates=new Map<number,'ready'|'error'>();
function previewStatus(){
  get('preview-status').textContent=previewStates.get(selected)==='error'?'画像読込不可 · イメージ表示':previewStates.get(selected)==='ready'?previewLabel(worlds[selected]):'プレビューを読み込み中';
}
peek.hidden=false;
peek.addEventListener('click',()=>{
  const w=worlds[selected],img=get<HTMLImageElement>('preview-image');
  get('preview-title').textContent=w.name;
  get('preview-error').hidden=true;img.hidden=false;img.alt=`${w.name}のプレビュー画像`;get('preview-caption').textContent=`${previewLabel(w)} · 静止画です`;
  img.src=w.preview.url;
  get<HTMLAnchorElement>('preview-credit').href=w.post;get('preview-credit').textContent=`${w.preview.credit} ↗`;
  get<HTMLAnchorElement>('preview-enter').href=w.url;
  previewDialog.showModal();get('close-preview').focus();
});
get('preview-image').addEventListener('error',()=>{get('preview-image').hidden=true;get('preview-error').hidden=false;});
get('close-preview').addEventListener('click',()=>previewDialog.close());
previewDialog.addEventListener('close',()=>peek.focus({preventScroll:true}));
previewDialog.addEventListener('click',e=>{
  const r=previewDialog.getBoundingClientRect();
  if(e.target===previewDialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))previewDialog.close();
});
get('preview-enter').addEventListener('click',()=>{visit(worlds[selected].id);previewDialog.close();});
document.querySelectorAll<HTMLImageElement>('.world-art img').forEach(img=>{
  img.addEventListener('error',()=>img.hidden=true);
  if(img.complete&&!img.naturalWidth)img.hidden=true;
});
function persist(){try{sessionStorage.setItem(sessionKey,JSON.stringify({world:worlds[selected].id,visited:[...visited]}));}catch{/* Private mode still works. */}}
function show(index:number, saveUrl=true){
  selected=wrapIndex(index,worlds.length);const w=worlds[selected];
  get('selected-name').textContent=w.name;get('selected-description').textContent=w.description;
  get('selected-category').textContent=worldCategories.find(c=>c.id===w.category)!.label;
  get('selected-period').textContent=worldPeriod(w);
  get('selected-author').textContent=worldAuthor(w);
  get('selected-likes').textContent=w.evidence?`♥ ${w.evidence.likes.toLocaleString('ja-JP')}`:'紹介・出典';
  get<HTMLAnchorElement>('selected-post').href=w.post;
  get('selected-post').title=w.evidence?`いいね数は ${w.evidence.observedAt.slice(0,10)} 確認時点`:'作品の紹介・出典';get('selected-post').firstChild!.textContent=w.evidence?'X ':'';
  get('selected-controls').textContent=w.controls;get('selected-note').textContent=w.note;
  get('door-number').textContent=`PORTAL ${String(selected+1).padStart(2,'0')}`;
  get('door-label').textContent=w.name.toUpperCase();
  get('visited').hidden=!visited.has(w.id);enter.href=w.url;
  document.querySelectorAll<HTMLButtonElement>('[data-door]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.door)===selected)));
  const dots=document.querySelector<HTMLElement>('.portal-dots')!;
  const active=dots.querySelector<HTMLButtonElement>('[aria-pressed="true"]')!;
  requestAnimationFrame(()=>dots.scrollTo({left:active.offsetLeft-dots.offsetLeft-(dots.clientWidth-active.offsetWidth)/2,behavior:'instant'}));
  document.querySelector<HTMLElement>('.portal')!.style.setProperty('--selected-color',w.color);
  get('return-panel').hidden=true;
  if(saveUrl){const url=new URL(location.href);url.searchParams.set('world',w.id);if(url.href!==location.href)history.pushState(null,'',url);}
  persist();scene?.select(selected);previewStatus();
}
function visit(id:string){
  const index=restoreWorld(id);if(index!==selected)show(index);
  const url=new URL(location.href);url.searchParams.set('world',worlds[selected].id);history.replaceState(null,'',url);
  visited.add(id);persist();get('visited').hidden=false;get('return-panel').hidden=false;scene?.enter();
}
enter.addEventListener('click',()=>visit(worlds[selected].id));
enter.addEventListener('auxclick',e=>{if(e.button===1)visit(worlds[selected].id);});
document.querySelectorAll<HTMLAnchorElement>('[data-visit]').forEach(a=>a.addEventListener('click',()=>visit(a.dataset.visit!)));
get('return-hub').addEventListener('click',()=>{scene?.reset();get('return-panel').hidden=true;enter.focus({preventScroll:true});});
get('previous').addEventListener('click',()=>show(selected-1));
get('next').addEventListener('click',()=>show(selected+1));
document.querySelectorAll<HTMLButtonElement>('[data-door]').forEach(b=>b.addEventListener('click',()=>show(Number(b.dataset.door))));
document.querySelectorAll<HTMLButtonElement>('[data-select-world]').forEach(b=>{b.hidden=false;b.addEventListener('click',()=>{show(restoreWorld(b.dataset.selectWorld!));window.scrollTo({top:0,behavior:'instant'});enter.focus({preventScroll:true});});});
document.querySelector<HTMLElement>('.portal-navigation')!.hidden=false;
window.addEventListener('popstate',()=>show(restoreWorld(new URL(location.href).searchParams.get('world')),false));
document.addEventListener('keydown',e=>{
  if(previewDialog.open||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||scrollY>innerHeight*.6)return;
  const target=e.target as HTMLElement;
  if(target.closest('input,select,textarea,[contenteditable="true"]'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(selected+(e.key==='ArrowRight'?1:-1));}
  if(e.key==='Escape'){scene?.reset();get('return-panel').hidden=true;}
});
const motion=get<HTMLButtonElement>('motion');motion.hidden=false;
function updateMotion(){motion.setAttribute('aria-pressed',String(paused));motion.textContent=paused?'動きを再開':'動きを止める';scene?.pause(paused);}
motion.addEventListener('click',()=>{paused=!paused;updateMotion();});
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{paused=e.matches;updateMotion();});
get<HTMLFormElement>('world-filter').hidden=false;
function filter(){
  const matches=new Set(filterWorlds(get<HTMLInputElement>('world-query').value,get<HTMLSelectElement>('world-category').value,get<HTMLSelectElement>('world-period').value).map(w=>w.id));
  document.querySelectorAll<HTMLElement>('[data-world-card]').forEach(card=>card.hidden=!matches.has(card.dataset.worldCard!));
  get('world-count').textContent=`${matches.size} の世界`;get('world-empty').hidden=matches.size!==0;
}
get('world-filter').addEventListener('input',filter);
get('world-filter').addEventListener('submit',e=>e.preventDefault());
get('world-filter').addEventListener('reset',()=>queueMicrotask(filter));
function fail(){
  scene?.dispose();scene=undefined;
  get('scene').dataset.ready='false';get('scene-status').hidden=false;
  get('scene-status').textContent='3D表示を利用できません。左右のボタンや世界一覧から訪ねられます。';
  get('preview-status').textContent='中をのぞくと画像を表示';
}
show(selected,false);updateMotion();
import('./portal-scene').then(({createPortalScene})=>{
  scene=createPortalScene(get('scene'),worlds,selected,index=>{
    if(index===selected)enter.click();else show(index);
  },fail,(index,state)=>{previewStates.set(index,state);previewStatus();});
  scene.pause(paused);get('scene-status').hidden=true;
}).catch(fail);
window.addEventListener('pagehide',()=>{scene?.dispose();scene=undefined;});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
