import {it,expect} from 'vitest';
import {newGame,tick,act,setPlaying,needState} from '../../src/three-hub/home/game';
it('AC-28-8 needs use understandable words that reflect relief and rising need',()=>{
 expect(needState('hunger',58)).toBe('少しおなかがすいた');
 expect(needState('hunger',act(setPlaying(newGame(),true),'meal',true).hunger)).toBe('おなかはいっぱい');
 expect(needState('toilet',0)).toBe('まだ行かなくて大丈夫');
 expect(needState('toilet',100)).toBe('トイレに行きたい');
 expect(needState('sleep',60)).toBe('ねむくなってきた');
 expect(needState('sleep',0)).toBe('すっきり、元気');
});
it('time only advances while playing and parameters remain bounded',()=>{
 const idle=newGame();expect(tick(idle,60)).toEqual(idle);
 const playing=setPlaying(idle,true);const next=tick(playing,10);
 expect(next.hunger).toBeGreaterThan(playing.hunger);expect(next.toilet).toBeGreaterThan(playing.toilet);expect(next.sleep).toBeGreaterThan(playing.sleep);
 expect(tick(playing,100000).hunger).toBe(100);expect(tick(playing,-5)).toEqual(playing);
 expect(tick(setPlaying(next,false),100)).toEqual(setPlaying(next,false));
});
it('actions need play and appropriate assistance, restore needs and complete an afternoon',()=>{
 let g=newGame();expect(act(g,'snack',true)).toEqual(g);g=setPlaying(g,true);
 expect(act(g,'meal',false)).toEqual(g);expect(act(g,'toilet',false)).toEqual(g);
 expect(act(g,'mother',false)).toBe(g);
 const snack=act(g,'snack',false);expect(snack.hunger).toBeLessThan(g.hunger);expect(snack.done).not.toContain('meal');
 for(const action of ['meal','toilet','sink','blocks','nap'] as const)g=act(g,action,true);
 expect(g.complete).toBe(true);expect(g.playing).toBe(false);expect(g.done).toHaveLength(5);
 expect(g.hunger).toBeGreaterThanOrEqual(0);expect(g.toilet).toBe(0);expect(g.sleep).toBe(0);
 expect(tick(g,100)).toEqual(g);expect(setPlaying(g,true).playing).toBe(false);
 expect(newGame().done).toEqual([]);
});
