import {eventFor,interpolate} from '/effects.mjs';
import {FOODS} from '/game-model.mjs';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
canvas.width=1000;canvas.height=840;ctx.scale(2,2);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const text=(s,x,y,size=14,color='#edf2d8',align='left')=>{ctx.fillStyle=color;ctx.font=`${size}px "Arial", "Yu Gothic", sans-serif`;ctx.textAlign=align;ctx.fillText(s,x,y);};
function round(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}}
function ellipse(x,y,rx,ry,color){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
function food(f,x,y,scale=1){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  ellipse(0,32,43,8,'#10251a55');
  if(f.kind==='banana'){
    ctx.lineCap='round';ctx.lineWidth=21;ctx.strokeStyle=f.color;ctx.beginPath();ctx.arc(-9,-9,35,.04,Math.PI*.79);ctx.stroke();
    ctx.lineWidth=2;ctx.strokeStyle='#aa873c';ctx.beginPath();ctx.arc(-8,-11,34,.05,Math.PI*.77);ctx.stroke();
    for(const [x,y]of[[8,15],[-7,21],[18,9]])ellipse(x,y,2.5,1.5,'#947445');
  }else if(f.kind==='grapes'){
    for(const [x,y]of[[-14,-12],[12,-12],[-25,7],[0,5],[24,9],[-12,25],[12,25],[0,41]]){ellipse(x,y,12,13,f.color);ellipse(x-3,y-5,3,2,'#ffffff55');}
    ctx.strokeStyle='#799451';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,-22);ctx.lineTo(5,-36);ctx.stroke();
  }else if(f.kind==='yeast'){
    ellipse(0,24,38,12,'#6e7350');for(let i=0;i<10;i++)ellipse(Math.sin(i*2.4)*26,15-Math.cos(i*1.9)*11,12,10,i%2?f.color:'#efddb9');
    for(let i=0;i<3;i++)ellipse(-16+i*17,-20-i*4,3+i,3+i,'#e8d69a');
  }else if(f.kind==='drop'){
    ctx.fillStyle=f.color;ctx.beginPath();ctx.moveTo(0,-35);ctx.bezierCurveTo(-4,-16,-30,3,-26,20);ctx.bezierCurveTo(-20,48,23,48,26,20);ctx.bezierCurveTo(30,3,4,-16,0,-35);ctx.fill();ellipse(-9,15,5,10,'#fff4c977');
  }else if(f.kind==='berry'){
    ctx.fillStyle=f.color;ctx.beginPath();ctx.moveTo(0,38);ctx.bezierCurveTo(-62,-8,-20,-36,0,-19);ctx.bezierCurveTo(25,-40,60,-5,0,38);ctx.fill();
    for(let i=0;i<10;i++)ellipse(Math.sin(i*5)*19,Math.cos(i*3)*20,1.5,2,'#ffe1a1');ellipse(0,-21,22,6,'#799451');
  }else{
    ellipse(-12,0,23,29,f.color);ellipse(12,0,23,29,f.color);ellipse(-17,-12,7,10,'#ffffff35');
    ctx.strokeStyle='#634a30';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,-20);ctx.lineTo(3,-40);ctx.stroke();
    ctx.save();ctx.translate(14,-34);ctx.rotate(-.4);ellipse(0,0,14,6,'#97bb6f');ctx.restore();
  }ctx.restore();
}
function fly(x,y,chew){ctx.save();ctx.translate(x,y);ellipse(-14,1,18,12,'#b29b67');ellipse(3,0,13,13,'#706c48');ellipse(14,-3,11,10,'#b8a577');ellipse(17,-6,5,7,'#df7861');ellipse(-5,-13,18,6,'#cfe4d899');for(let i=0;i<3;i++){ctx.strokeStyle='#536749';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-12+i*10,7);ctx.lineTo(-17+i*12,22+(chew?Math.sin(i+chew)*3:0));ctx.stroke();}ctx.restore();}

let latest={},previous=null,fromX=450,toX=450,movedAt=0,shownX=450;
let effect=null,startedAt=-1e6,finishedAt=-1e6,particles=[],combo=0;
const fruit=w=>FOODS[[0,1,2,4][w.food]];
window.addEventListener('fly-state',e=>{
 const s=e.detail,w=s.world,now=performance.now();
 const kind=eventFor(previous,w);
 const restart=kind==='reset'||(s.active&&!latest.active&&(!w?.completed));
 if(restart){particles=[];effect=null;combo=0;startedAt=now;finishedAt=-1e6;}
 if(w){
  if(kind&&kind!=='reset'){
   effect={kind,at:now,x:shownX,food:fruit(previous),gain:w.eaten-(previous?.eaten||0)};
   combo=kind==='eat'?combo+1:0;
   if(kind==='eat'&&!reduced.matches)for(let i=0;i<20;i++){const angle=i*2.39996;particles.push({at:now,x:shownX,y:179,vx:Math.cos(angle)*(30+i%5*12),vy:Math.sin(angle)*65-35,color:['#e9ef9a','#bfe9a4','#fbca82','#a1e5c8'][i%4]});}
  }
  if(w.done&&!previous?.done){finishedAt=now;if(!reduced.matches)for(let i=0;i<65;i++)particles.push({at:now+((i*73)%550),x:(i*83)%500,y:-10,vx:Math.sin(i)*35,vy:70+i%7*15,color:['#e9ef9a','#bfe9a4','#fbca82'][i%3],confetti:true});}
  if(!previous||restart||w.position!==previous.position||w.completed!==previous.completed){toX=440-w.position*32;fromX=(!previous||restart||w.completed!==previous.completed)?490:shownX;movedAt=now;}
  previous={...w};
 }
 latest=s;
});
function star(x,y,r,color){ctx.save();ctx.translate(x,y);ctx.fillStyle=color;ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rr=i%2?r*.3:r;ctx.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}ctx.closePath();ctx.fill();ctx.restore();}
function draw(now){
 const w=latest.world,motion=latest.active&&!reduced.matches,age=effect?(now-effect.at)/1000:99;
 const glow=effect?.kind==='eat'?Math.max(0,1-age/1):0;
 const shake=effect?.kind==='wrong'&&age<.3&&!reduced.matches?Math.sin(age*80)*(1-age/.3)*4:0;
 const bg=ctx.createLinearGradient(0,0,500,420);bg.addColorStop(0,'#284b38');bg.addColorStop(.6,'#132e26');bg.addColorStop(1,'#10241e');ctx.fillStyle=bg;ctx.fillRect(0,0,500,420);
 // Ambient orchard silhouettes and drifting light; these are game decoration.
 for(let i=0;i<9;i++){ellipse(i*72-25,90+(i%3)*31,37,69,'#6587600d');const t=motion?now/2000:0;ellipse((i*67+32)%500,90+(i*47)%195+Math.sin(t+i)*6,1.4,1.4,'#e3eeaa55');}
 text('FLY FEAST',22,32,21,'#f1efc6');text('THE LITTLE ORCHARD',23,49,9,'#aac19d');
 round(346,16,133,34,17,'#12291f','#658356');text(w?`${w.completed} / ${w.limit} FOOD`:'READY TO FEAST',413,38,14,'#dbeaac','center');
 const progress=w?w.completed/w.limit:0;round(22,64,456,4,2,'#ffffff10');if(progress)round(22,64,456*progress,4,2,'#c4dc8a');
 ctx.save();ctx.translate(shake,0);
 // The capture zone matches observed position bins 8..10.
 const zone=latest.active&&w&&w.position>=8&&w.position<=10;
 const halo=ctx.createRadialGradient(139,180,5,139,180,105);halo.addColorStop(0,`rgba(195,225,121,${.12+glow*.35})`);halo.addColorStop(1,'rgba(195,225,121,0)');ctx.fillStyle=halo;ctx.fillRect(32,80,214,210);
 round(99,110,90,119,22,zone?'#c9e88730':'#c9e88710',zone?'#e6f5ad':'#78945c');
 text(zone?'NOW!':'CATCH ZONE',144,102,13,zone?'#edf8ba':'#b2c39b','center');
 round(19,211,462,27,13,'#344e34','#688057');round(25,216,450,4,2,'#ffffff0c');
 const offset=motion?(now/35)%36:0;for(let i=0;i<15;i++){ctx.fillStyle='#b9cc841c';ctx.fillRect(22+i*36-offset,231,17,2);}
 // Successful food travels to the mouth; future food never appears on the result screen.
 shownX=interpolate(fromX,toX,now-movedAt,reduced.matches||!latest.active);
 if(w&&!w.done){const bob=motion?Math.sin(now/200)*2:0;ctx.save();ctx.translate(shownX,178+bob);ctx.rotate(motion?Math.sin(now/330)*.04:0);food(fruit(w),0,0,.77);ctx.restore();text(fruit(w).name,330,96,13,'#d3ddba','center');}
 if(!w){food(FOODS[0],360,174,.8);text('待って、届いたら、食べる。',250,284,19,'#e3eac2','center');}
 const jump=glow&&!reduced.matches?Math.sin(Math.min(1,age/.4)*Math.PI)*12:0;
 ctx.save();ctx.translate(57,183-jump);ctx.scale(1+glow*.13,1-glow*.08);fly(0,0,glow&&!reduced.matches?now/70:0);ctx.restore();
 if(effect?.kind==='eat'&&age<.4&&!reduced.matches){const t=Math.min(1,age/.4),e=1-(1-t)**2;food(effect.food,effect.x+(76-effect.x)*e,177-30*Math.sin(t*Math.PI),.75*(1-t));}
 if(glow){ctx.globalAlpha=glow;ctx.strokeStyle='#e1f3a1';ctx.lineWidth=2;ctx.beginPath();ctx.arc(70,176,18+(reduced.matches?0:age*65),0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
 ctx.restore();
 // Finite effects: no success is inferred from a policy decision.
 particles=particles.filter(p=>now-p.at<(p.confetti?2400:900));
 if(!reduced.matches)for(const p of particles){const t=(now-p.at)/1000;if(t<0)continue;ctx.globalAlpha=Math.max(0,1-t/(p.confetti?2.4:.9));const x=p.x+p.vx*t,y=p.y+p.vy*t+45*t*t;if(p.confetti){ctx.save();ctx.translate(x,y);ctx.rotate(t*3+p.x);ctx.fillStyle=p.color;ctx.fillRect(-3,-2,6,4);ctx.restore();}else star(x,y,3,p.color);}ctx.globalAlpha=1;
 if(w&&!w.done){
  let label=latest.active?'じっと待って、チャンスを狙おう':'ひとやすみ',color='#b3c8a7';
  if(age<.85){label=effect.kind==='eat'?`ぱくっ！  +${effect.gain}`:effect.kind==='wrong'?'おっと、まだ届かない！':'エサが通り過ぎた…';color=effect.kind==='eat'?'#e1f2a7':'#f0b292';}
  const lift=age<.85&&effect?.kind==='eat'&&!reduced.matches?age*12:0;
  text(label,250,280-lift,21,color,'center');
  if(combo>1&&age<.85)text(`${combo} IN A ROW`,250,302,11,'#cadf91','center');
 }
 round(20,326,460,75,15,'#10251fcc','#50674b');
 for(const [x,label,value]of[[42,'食べたエサ',w?.eaten||0],[196,'空振り',w?.mistakes||0],[340,'合計報酬',(w?.reward||0).toFixed(2)]]){text(label,x,349,14,'#9fb698');text(String(value),x,385,27,'#edf1cf');}
 if(latest.active&&now-startedAt<800){const t=(now-startedAt)/800;ctx.globalAlpha=reduced.matches?1:Math.min(1,(1-t)*3);round(149,119,202,61,25,'#e4edb7');text('いただきます！',250,158,23,'#28412b','center');ctx.globalAlpha=1;}
 if(w?.done){
  const t=reduced.matches?1:Math.min(1,(now-finishedAt)/450);const scale=.9+.1*(1-(1-t)**3);ctx.fillStyle='#071b1688';ctx.fillRect(0,75,500,246);ctx.save();ctx.translate(250,196);ctx.scale(scale,scale);round(-200,-107,400,224,24,'#213e30','#9cb675');
  for(let i=0;i<3;i++)star(-45+i*45,-69,i===1?17:12,w.eaten===w.limit?'#e9d78a':'#bdce9b');
  text(w.eaten===w.limit&&w.mistakes===0?'PERFECT FEAST':'FEAST COMPLETE',0,-31,22,'#ecedbd','center');text('ごちそうさまでした！',0,-3,17,'#c8dab4','center');
  text(`${w.eaten} / ${w.limit}`,0,49,43,'#f2f2d3','center');text(`空振り ${w.mistakes} 回  ·  報酬 ${w.reward.toFixed(2)}`,0,80,13,'#b8cda9','center');text('下のボタンでもう一度',0,102,13,'#91ac8c','center');ctx.restore();
 }
 canvas.dataset.effect=effect?.kind||'none';canvas.dataset.finished=String(!!w?.done);
 requestAnimationFrame(draw);
}
requestAnimationFrame(draw);
