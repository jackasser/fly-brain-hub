import {it,expect} from 'vitest';
import {findPath,lineClear} from '../../src/three-hub/home/navigation';
import {canStand} from '../../src/three-hub/home/model';
it('AC-28-7 parents walk around a table and through the bathroom doorway',()=>{
 for(const [from,to] of [[{x:3.6,z:-.65},{x:-3.5,z:1.8}],[{x:0,z:-2.6},{x:3.7,z:2.35}],[{x:-2,z:1},{x:-2,z:-1}]] as const){
  const path=findPath(from,to);expect(path.length).toBeGreaterThan(1);expect(path.at(-1)).toEqual(to);
  path.forEach((p,i)=>{expect(canStand(p.x,p.z)).toBe(true);if(i)expect(lineClear(path[i-1],p)).toBe(true);});
 }
 expect(lineClear({x:-2,z:1},{x:-2,z:-1})).toBe(false);
 expect(findPath({x:99,z:99},{x:0,z:0})).toEqual([]);
});
