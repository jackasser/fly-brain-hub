import {FeedingGame} from '/game-model.mjs';
const game=new FeedingGame(),canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
ctx.scale(2,2);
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
function render(now){
  game.update(now);
  const gradient=ctx.createLinearGradient(0,0,0,420);gradient.addColorStop(0,'#243c2b');gradient.addColorStop(1,'#101e18');ctx.fillStyle=gradient;ctx.fillRect(0,0,500,420);
  text('FLY FEAST',22,31,17,'#e5eaba');text('小さなハエの、ごちそう時間。',22,53,11,'#aabca2');
  round(373,14,106,46,12,'#12271e','#446047');text(`残り ${String(game.remaining(now)).padStart(2,'0')} 秒`,426,44,18,'#dce8b3','center');
  // Original woodland belt, with soft seed flecks instead of borrowed assets.
  for(let i=0;i<8;i++){ctx.strokeStyle='#87a87019';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(i*80-30,75);ctx.quadraticCurveTo(i*80,120,i*80-15,200);ctx.stroke();}
  round(18,175,464,25,12,'#314b32','#53734b');
  const offset=reduced.matches?0:(now/45)%40;
  for(let i=-1;i<13;i++){ctx.fillStyle='#7e98652a';ctx.fillRect(i*40-offset,181,20,2);}
  const eating=game.lastEvent?.kind==='eat'&&now-game.lastEvent.at<650;
  fly(47,145,eating?now/70:0);
  if(game.phase==='playing'){
    const t=Math.min(1,(now-game.arrived)/game.lifetime),x=reduced.matches?310:430-t*330;
    food(game.food,x,133,.8);
    text(game.food.name,250,92,17,'#e9dfb2','center');
    // Stable, high-contrast OCR row. The entire target remains visible after each key.
    round(25,209,450,61,12,'#13221a','#55704b');
    ctx.font='23px "Arial", sans-serif';ctx.textAlign='left';const w=ctx.measureText(game.food.word).width;
    text(game.food.word,250-w/2,250,23,'#ffffff');
    const done=game.food.word.slice(0,game.progress);ctx.font='23px Arial';const doneWidth=ctx.measureText(done).width;
    if(doneWidth){ctx.fillStyle='#bde275';ctx.fillRect(250-w/2,258,doneWidth,3);}
    round(25,282,450,4,2,'#283d2c');round(25,282,450*(1-t),4,2,'#b8ce78');
    text(`${game.combo} COMBO`,25,309,12,'#c8d593');text(`あと ${game.food.word.length-game.progress} 文字`,475,309,12,'#b7c6aa','right');
    if(eating)text(`+${game.lastEvent.gain} ぱくっ！`,115,129,17,'#dbea9b');
  }else if(game.phase==='ready'){
    food({kind:'banana',color:'#e5c75a'},220,137,.7);food({kind:'apple',color:'#df7b60'},350,139,.65);
    text('流れてくるエサを、文字でキャッチ。',250,238,18,'#edf1d2','center');
    text('下のボタンから始めよう',250,268,13,'#a9bfa0','center');
  }else{
    round(70,206,360,100,16,'#22382a','#779155');
    text(game.phase==='finished'?'ごちそうさまでした！':'ひとやすみ',250,238,22,'#e7edb5','center');
    text(`${game.eaten} 個のエサをキャッチ`,250,266,18,'#c4dfa0','center');
    text(`最高 ${game.best} 連続  ·  入力ミス ${game.mistakes} 回`,250,290,12,'#a8bb9e','center');
  }
  round(18,333,464,70,13,'#1d3024','#3b563a');
  for(const [x,label,value]of[[40,'栄養ポイント',game.score],[220,'食べたエサ',game.eaten],[380,'逃したエサ',game.missed]]){text(label,x,354,11,'#a8b99b');text(String(value),x,387,26,'#e0e8b5');}
  requestAnimationFrame(render);
}
window.addEventListener('keydown',e=>{if(/^[a-z-]$/i.test(e.key)){e.preventDefault();game.key(e.key.toLowerCase(),performance.now());}});
window.feedGame={start(){game.start(performance.now());},stop(){game.stop(performance.now());},summary(){return game.summary(performance.now());}};
requestAnimationFrame(render);
