import {it,expect} from 'vitest';
import {sunDirection,floorProjection} from '../../src/three-hub/home/lighting';
it('AC-28-9 sunbeams enter the left window and land inside the room',()=>{
 expect(sunDirection.x).toBeGreaterThan(0);expect(sunDirection.y).toBeLessThan(0);
 for(const z of [-2,-.5,.8]){const from={x:-4.68,y:1.8,z},to=floorProjection(from);expect(to.y).toBeCloseTo(.035);expect(to.x).toBeGreaterThan(-4.68);expect(to.x).toBeLessThan(4.8);expect(Math.abs(to.z)).toBeLessThan(4.3);expect((to.z-from.z)/(to.x-from.x)).toBeCloseTo(sunDirection.z/sunDirection.x);}
});
