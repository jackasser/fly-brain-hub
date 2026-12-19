import {canStand,type Point} from './model';
export function lineClear(a:Point,b:Point){const n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.06));for(let i=0;i<=n;i++)if(!canStand(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n))return false;return true;}
const grid:Point[]=[];const ids=new Map<string,number>();
for(let x=-18;x<=18;x++)for(let z=-16;z<=16;z++)if(canStand(x*.25,z*.25)){ids.set(`${x},${z}`,grid.length);grid.push({x:x*.25,z:z*.25});}
const neighbors=grid.map(p=>[[1,0],[-1,0],[0,1],[0,-1]].flatMap(([dx,dz])=>{const n=ids.get(`${Math.round(p.x*4)+dx},${Math.round(p.z*4)+dz}`);return n!==undefined&&lineClear(p,grid[n])?[n]:[];}));
export function findPath(from:Point,to:Point):Point[]{
 if(!canStand(from.x,from.z)||!canStand(to.x,to.z))return [];
 if(lineClear(from,to))return [from,to];
 const closest=(p:Point)=>grid.map((v,i)=>({i,d:Math.hypot(v.x-p.x,v.z-p.z)})).sort((a,b)=>a.d-b.d).find(n=>lineClear(p,grid[n.i]))?.i;
 const start=closest(from),end=closest(to);if(start===undefined||end===undefined)return [];
 const queue=[start],previous=new Map<number,number>([[start,-1]]);let head=0;
 while(head<queue.length){const id=queue[head++];if(id===end)break;for(const next of neighbors[id])if(!previous.has(next)){previous.set(next,id);queue.push(next);}}
 if(!previous.has(end))return [];
 const route:Point[]=[to];let id=end;while(id!==-1){route.push(grid[id]);id=previous.get(id)!;}route.push(from);route.reverse();
 const smooth:Point[]=[from];for(let i=0;i<route.length-1;){let next=route.length-1;while(next>i+1&&!lineClear(route[i],route[next]))next--;smooth.push(route[next]);i=next;}return smooth;
}
