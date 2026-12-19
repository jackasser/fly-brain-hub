// Original vocabulary and rules for the local feeding game.
export const FOODS=[
  {name:'熟したバナナ',word:'banana',kind:'banana',color:'#ebc957'},
  {name:'甘いりんご',word:'ringo',kind:'apple',color:'#ed7963'},
  {name:'ぶどうの果汁',word:'budou',kind:'grapes',color:'#b99ade'},
  {name:'発酵したもも',word:'momo',kind:'apple',color:'#f4ad94'},
  {name:'酵母のごちそう',word:'koubo',kind:'yeast',color:'#d6b98c'},
  {name:'やわらかい梨',word:'nashi',kind:'apple',color:'#bcca76'},
  {name:'熟したいちご',word:'ichigo',kind:'berry',color:'#e96d7b'},
  {name:'みかんのしずく',word:'mikan',kind:'apple',color:'#eca24f'},
  {name:'甘い果汁',word:'kajuu',kind:'drop',color:'#eac975'},
  {name:'発酵のかおり',word:'hakko',kind:'yeast',color:'#dec8a2'},
  {name:'とろけるマンゴー',word:'mango-',kind:'apple',color:'#f0b75c'},
  {name:'小さなベリー',word:'beri-',kind:'grapes',color:'#c69bd7'},
  {name:'熟れた果実',word:'kajitsu',kind:'apple',color:'#d8915f'},
  {name:'りんごジュース',word:'ringoju-su',kind:'drop',color:'#dfa775'},
  {name:'ぶどうのしずく',word:'budouju-su',kind:'drop',color:'#b298d4'},
  {name:'バナナのかおり',word:'kanjuku',kind:'banana',color:'#dfc463'},
];

export class FeedingGame{
  constructor(foods=FOODS){this.foods=foods;this.phase='ready';this.score=0;this.eaten=0;this.missed=0;this.mistakes=0;this.combo=0;this.best=0;this.progress=0;this.itemId=0;this.duration=60000;this.lifetime=8000;this.lastEvent=null;}
  start(now){Object.assign(this,{phase:'playing',started:now,ended:null,score:0,eaten:0,missed:0,mistakes:0,combo:0,best:0,progress:0,itemId:0,cursor:0,lastEvent:null});this.next(now);}
  next(now){this.food=this.foods[this.cursor++%this.foods.length];this.itemId++;this.arrived=now;this.progress=0;}
  remaining(now){return this.phase==='ready'?60:Math.max(0,Math.ceil((this.duration-((this.ended??now)-this.started))/1000));}
  update(now){if(this.phase!=='playing')return;if(now-this.started>=this.duration){this.phase='finished';this.ended=this.started+this.duration;return;}if(now-this.arrived>=this.lifetime){this.missed++;this.combo=0;this.lastEvent={kind:'miss',at:now};this.next(now);}}
  key(key,now){this.update(now);if(this.phase!=='playing')return false;
    if(key!==this.food.word[this.progress]){this.mistakes++;this.combo=0;this.lastEvent={kind:'wrong',at:now};return false;}
    this.progress++;
    if(this.progress===this.food.word.length){this.eaten++;this.combo++;this.best=Math.max(this.best,this.combo);const gain=100+Math.min(this.combo,10)*10;this.score+=gain;this.lastEvent={kind:'eat',at:now,gain};this.next(now);}
    return true;
  }
  stop(now){if(this.phase==='playing'){this.phase='stopped';this.ended=now;}}
  summary(now){this.update(now);return {phase:this.phase,score:this.score,eaten:this.eaten,missed:this.missed,mistakes:this.mistakes,combo:this.combo,best:this.best,remaining:this.remaining(now),itemId:this.itemId};}
}
