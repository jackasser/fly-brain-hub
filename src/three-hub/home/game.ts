export type Task='meal'|'toilet'|'sink'|'play'|'nap';
export type Game={hunger:number;toilet:number;sleep:number;playing:boolean;complete:boolean;done:Task[]};
export const taskNames:Record<Task,string>={meal:'ごはん',toilet:'トイレ',sink:'てあらい',play:'あそぶ',nap:'おひるね'};
export const needs=[
 {id:'hunger',label:'おなかのすき具合',action:'ごはん・おやつを食べると減る'},
 {id:'toilet',label:'トイレに行きたい度',action:'手伝ってもらってトイレをすると減る'},
 {id:'sleep',label:'ねむさ',action:'おひるねすると減る'},
] as const;
export function needState(id:typeof needs[number]['id'],value:number){
 const level=value<25?0:value<60?1:value<80?2:3;
 return {
  hunger:['おなかはいっぱい','少しおなかがすいた','おなかがすいた','とてもおなかがすいた'],
  toilet:['まだ行かなくて大丈夫','少し行きたい','そろそろ行きたい','トイレに行きたい'],
  sleep:['すっきり、元気','少しねむい','ねむくなってきた','とてもねむい'],
 }[id][level];
}
export const newGame=():Game=>({hunger:58,toilet:38,sleep:45,playing:false,complete:false,done:[]});
const clamp=(v:number)=>Math.max(0,Math.min(100,v));
export const setPlaying=(g:Game,playing:boolean):Game=>({...g,playing:playing&&!g.complete});
export function tick(g:Game,seconds:number):Game{
 if(!g.playing||!Number.isFinite(seconds)||seconds<=0)return g;
 return {...g,hunger:clamp(g.hunger+seconds*.07),toilet:clamp(g.toilet+seconds*.05),sleep:clamp(g.sleep+seconds*.06)};
}
export function act(g:Game,id:string,assisted:boolean):Game{
 if(!g.playing||(['meal','toilet','sink'].includes(id)&&!assisted))return g;
 if(!['snack','meal','toilet','sink','tv','blocks','book','nap'].includes(id))return g;
 const next={...g,done:[...g.done]};let task:Task|undefined;
 if(id==='snack')next.hunger=clamp(g.hunger-18);
 if(id==='meal'){next.hunger=clamp(g.hunger-65);task='meal';}
 if(id==='toilet'){next.toilet=0;task='toilet';}
 if(id==='sink')task='sink';
 if(['tv','blocks','book'].includes(id))task='play';
 if(id==='nap'){next.sleep=0;task='nap';}
 if(task&&!next.done.includes(task))next.done.push(task);
 next.complete=next.done.length===5;if(next.complete)next.playing=false;
 return next;
}
