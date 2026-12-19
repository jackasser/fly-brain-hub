import {type Item,interactions,family,CROUCH_HEIGHT} from './model';
import {newGame,tick,act,setPlaying,taskNames,needState} from './game';
import type {HomeScene} from './scene';
const get=<T extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as T;
const host=get('home-scene'),interact=get<HTMLButtonElement>('interact'),help=get<HTMLButtonElement>('ask-help');
let ready=false;let scene:HomeScene|undefined,near:Item|undefined,game=newGame(),started=false,sound=false,audio:AudioContext|undefined;
const found=new Set<string>(),assisted=new Set<string>();let last=performance.now();let chasePhase='idle';
const sceneButtons=()=>document.querySelectorAll<HTMLButtonElement>('[data-stop],[data-walk],#crouch,#home-reset,#home-sound');sceneButtons().forEach(b=>b.disabled=true);
function stage(step:number,message:string){get('loading-stage').textContent=message;document.querySelectorAll<HTMLElement>('[data-load-step]').forEach(el=>el.dataset.active=String(Number(el.dataset.loadStep)<=step));}
stage(1,'3Dデータを読み込んでいます…');
const slowLoad=window.setTimeout(()=>{if(!ready)get('loading-hint').textContent='準備に時間がかかっています。端末や通信状況により長くなることがあります。もう少しお待ちください。';},12000);
function finishLoading(){ready=true;clearTimeout(slowLoad);get('home-loading').hidden=true;sceneButtons().forEach(b=>b.disabled=false);get<HTMLButtonElement>('game-restart').disabled=false;paintGame();}
function paintGame(){
 get('need-clock').textContent=game.complete?'クリア · バーは止まっています':game.playing?'プレイ中 · 時間とともにバーが増えます':started?'休憩中 · バーも止まっています':'開始前 · バーはまだ増えません';
 for(const [id,value] of [['hunger',game.hunger],['toilet',game.toilet],['sleep',game.sleep]] as const){get<HTMLProgressElement>(`need-${id}`).value=value;const state=needState(id,value);get(`value-${id}`).textContent=state;get(`need-${id}`).setAttribute('aria-valuetext',state);}
 document.querySelectorAll<HTMLElement>('[data-task]').forEach(el=>{const id=el.dataset.task as keyof typeof taskNames;el.textContent=`${game.done.includes(id)?'✓':'○'} ${taskNames[id]}`;el.dataset.done=String(game.done.includes(id));});
 get('game-toggle').textContent=game.complete?'午後のしたく、できた！':game.playing?'ひとやすみ':started?'つづける':'午後をはじめる';get<HTMLButtonElement>('game-toggle').disabled=!ready||!scene||game.complete;
 if(game.complete&&host.dataset.complete!=='true')scene?.finishAfternoon();host.dataset.playing=String(game.playing);host.dataset.complete=String(game.complete);scene?.setPlaying(game.playing);controls();
 if(game.complete)get('game-message').textContent='ごはんも、おひるねも、できたね。このあとは、好きなだけおさんぽしよう。';
}
function controls(){
 interact.disabled=!ready||!near;interact.textContent=near?`${near.name}${family.some(p=>p.id===near!.id)?'と話す':assisted.has(near.id)?'をする':'に触れる'}`:'近くのものに触れる';
 help.hidden=!near||!near.help||!found.has(near.id)||assisted.has(near.id);
 get('mischief').hidden=near?.id!=='blocks'||!game.playing||chasePhase!=='idle';
 get('apologize').hidden=!['chasing','scolding'].includes(chasePhase);get<HTMLButtonElement>('apologize').disabled=!game.playing;
}
function chase(phase:string){chasePhase=phase;get('family-event').hidden=phase==='idle';
 const lines:Record<string,string>={chasing:'「こらこら、積み木が通り道にあるよ！」おかあさんが、こちらへ来る。',scolding:'「踏んだら危ないよ。散らかしたら、一緒に片づけようね。」おかあさんが目の前で声をかけた。',returning:'「話してくれて、ありがとう。一緒に片づけられたね。」おかあさんは元の場所へ戻っていく。'};
 get('family-event-text').textContent=lines[phase]||'';controls();}
get('mischief').addEventListener('click',()=>{if(scene?.mischief()){beep();host.focus({preventScroll:true});}});
get('apologize').addEventListener('click',()=>{if(game.playing)scene?.apologize();});
function beep(){if(!sound||document.hidden)return;try{audio??=new AudioContext();void audio.resume();const osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.value=440;gain.gain.setValueAtTime(.025,audio.currentTime);gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.16);osc.connect(gain).connect(audio.destination);osc.start();osc.stop(audio.currentTime+.17);}catch{sound=false;get('home-sound').textContent='音：利用不可';}}
function touch(item:Item){
 if(item.id!==near?.id)return;
 found.add(item.id);get('discovery-count').textContent=`${found.size} / ${interactions.length}`;
 get('story-title').textContent=item.name;get('story-text').textContent=assisted.has(item.id)&&item.help?item.help:item.thought;
 scene?.interact(item);beep();const before=game;game=act(game,item.id,assisted.has(item.id));
 if(game!==before&&!game.complete)get('game-message').textContent=({snack:'おやつを食べた。おなかが、すこし落ち着いた。',meal:'足がつく椅子で、ごはんを食べた。',toilet:'手伝ってもらって、トイレができた。つぎは手を洗おう。',sink:'手を洗って、さっぱり。',nap:'お昼寝して、すっきり。'} as Record<string,string>)[item.id]||'ひとつ、あそびを見つけた。';
 else if(!game.playing&&!game.complete)get('game-message').textContent=started?'休憩中です。「つづける」で暮らしが動きます。':'「午後をはじめる」で生活ゲームが始まります。';
 controls();paintGame();
}
interact.addEventListener('click',()=>{if(near)touch(near);});
help.addEventListener('click',()=>{if(!near||!found.has(near.id)||!near.help)return;assisted.add(near.id);scene?.help(near);get('story-title').textContent='いっしょに、やろう。';get('story-text').textContent=near.help||near.thought;controls();});
document.querySelectorAll<HTMLButtonElement>('[data-stop]').forEach(b=>b.addEventListener('click',()=>{scene?.goTo(b.dataset.stop!);document.querySelectorAll('[data-stop]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));get('crouch').setAttribute('aria-pressed','false');get('crouch').textContent='しゃがむ';host.focus({preventScroll:true});}));
get('crouch').addEventListener('click',()=>{const value=get('crouch').getAttribute('aria-pressed')!=='true';get('crouch').setAttribute('aria-pressed',String(value));get('crouch').textContent=value?'立つ':'しゃがむ';scene?.crouch(value);});
get('home-reset').addEventListener('click',()=>{scene?.reset();get('crouch').setAttribute('aria-pressed','false');get('crouch').textContent='しゃがむ';});
get('home-sound').addEventListener('click',()=>{sound=!sound;get('home-sound').setAttribute('aria-pressed',String(sound));get('home-sound').textContent=sound?'音：ON':'音：OFF';beep();});
document.querySelectorAll<HTMLButtonElement>('[data-walk]').forEach(b=>{
 b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);scene?.walk(b.dataset.walk!,true);});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,()=>scene?.walk(b.dataset.walk!,false));
 b.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();scene?.walk(b.dataset.walk!,true);}});
 b.addEventListener('keyup',()=>scene?.walk(b.dataset.walk!,false));b.addEventListener('blur',()=>scene?.walk(b.dataset.walk!,false));
});
get('game-toggle').addEventListener('click',()=>{started=true;game=setPlaying(game,!game.playing);last=performance.now();get('game-message').textContent=game.playing?'行きたい場所を選ぼう。困ったら、おとなに手伝ってもらおう。':'ひとやすみ。数値も時間も、ここで待っています。';paintGame();});
get('game-restart').addEventListener('click',()=>{game=newGame();started=false;assisted.clear();found.clear();scene?.clearHelp();scene?.reset();get('discovery-count').textContent=`0 / ${interactions.length}`;get('story-title').textContent='ただいま。';get('story-text').textContent='また新しい、午後のはじまり。';get('game-message').textContent='「午後をはじめる」で、もう一度。';controls();paintGame();});
const timer=window.setInterval(()=>{const now=performance.now();if(!document.hidden)game=tick(game,Math.min((now-last)/1000,2));last=now;paintGame();},500);
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden)void audio?.suspend();});
function fail(){ready=false;clearTimeout(slowLoad);get('home-loading').hidden=true;host.setAttribute('aria-busy','false');scene?.dispose();scene=undefined;near=undefined;chase('idle');document.querySelectorAll<HTMLButtonElement>('[data-stop],[data-walk],#crouch,#home-reset,#home-sound').forEach(b=>b.disabled=true);game=setPlaying(game,false);host.dataset.ready='false';host.querySelector('.loading-home')?.remove();get('home-status').hidden=false;get('home-status').textContent='この端末では3D表示を利用できません。ページを再読み込みするか、上の「扉のハブへ」から戻れます。下の資料もそのまま読めます。';interact.disabled=true;help.hidden=true;get<HTMLButtonElement>('game-restart').disabled=true;paintGame();}
import('./scene').then(async({createHomeScene})=>{scene=await createHomeScene(host,{near:item=>{near=item;controls();},touch,height:h=>{get('eye-label').textContent=`目の高さ ${Math.round(h*100)}cm`;get('crouch').setAttribute('aria-pressed',String(h===CROUCH_HEIGHT));get('crouch').textContent=h===CROUCH_HEIGHT?'立つ':'しゃがむ';document.querySelectorAll<HTMLElement>('[data-stop]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.stop===host.dataset.destination)));},chase,stage,ready:finishLoading,fail});paintGame();}).catch(fail);
window.addEventListener('pagehide',()=>{clearInterval(timer);clearTimeout(slowLoad);scene?.dispose();void audio?.close();});window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
