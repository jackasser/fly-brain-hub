import * as THREE from 'three';
import type { World } from './worlds';
import { coverUv, portalPlacement } from './portal-preview';

export interface PortalScene {
  select(index: number): void;
  enter(): void;
  reset(): void;
  pause(value: boolean): void;
  dispose(): void;
}

/** A deep code corridor with sourced still previews and procedural fallbacks. */
export function createPortalScene(host: HTMLElement, worlds: World[], initial: number,
  onDoor: (index: number) => void, onFailure: () => void,
  onPreview: (index:number,state:'ready'|'error')=>void = ()=>{}): PortalScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setClearColor('#030906');
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2('#030906', .018);
  const camera = new THREE.PerspectiveCamera(53, 1, .1, 150);
  const target = new THREE.Vector3(0, 2.7, -9);
  camera.position.set(0, 2.7, 3.5);
  scene.add(new THREE.HemisphereLight('#d5ffe2', '#153521', 2.5));
  const sun = new THREE.DirectionalLight('#e1ffe8', 3.2);
  sun.position.set(-3, 9, 6); scene.add(sun);

  const basic = (color: THREE.ColorRepresentation, opacity = 1) => new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity });
  const solid = (color: THREE.ColorRepresentation) => new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: .15 });
  function box(parent: THREE.Object3D, x: number, y: number, z: number, sx: number, sy: number, sz: number, material: THREE.Material) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material);
    mesh.position.set(x, y, z); parent.add(mesh); return mesh;
  }
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), solid('#040e08'));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -.025; scene.add(floor);
  const grid = new THREE.GridHelper(140, 100, '#2d8a52', '#124d2d');
  grid.position.y = .005;
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = .42; scene.add(grid);
  // Long luminous rails lead the eye to the portals.
  for (const x of [-12, -7, 7, 12]) box(scene, x, .017, -16, .024, .02, 70, basic('#5bff95', .33));
  // Repeated architecture, visible in perspective, gives the room a real scale.
  for(let n=0;n<13;n++){
    const z=2-n*7;
    for(const side of [-1,1]){
      box(scene,side*11,4.7,z,.38,9.4,.55,solid('#0c1d13'));
      box(scene,side*10.77,4.7,z+.3,.035,9.3,.035,basic('#75ffac',.55));
      box(scene,side*8,.03,z,2.8,.025,.065,basic('#55dc8c',.4));
    }
    box(scene,0,9.4,z,22,.3,.5,solid('#14291d'));
    box(scene,0,9.22,z+.3,21.5,.025,.035,basic('#70ffab',.38));
  }
  for(const x of [-2.3,2.3])box(scene,x,.025,-42,.035,.025,100,basic('#75ffae',.48));

  const textures: THREE.Texture[] = [];
  const codeCanvas = document.createElement('canvas');
  codeCanvas.width = 1024; codeCanvas.height = 1024;
  const code = codeCanvas.getContext('2d')!;
  code.fillStyle = '#010804'; code.fillRect(0,0,1024,1024);
  code.font = '15px monospace';
  const glyphs = '01アイウエオカキクケコサシスセソ<>/{}';
  for (let col = 0; col < 60; col++) for (let row = 0; row < 58; row++) {
    const v = ((col * 31 + row * 17) % 53) / 53;
    code.fillStyle = `rgba(71,224,119,${v > .55 ? .08 + v * .33 : .02})`;
    code.fillText(glyphs[(col * 7 + row * 13) % glyphs.length], col * 18, row * 18);
  }
  const codeTexture = new THREE.CanvasTexture(codeCanvas);
  codeTexture.wrapS = codeTexture.wrapT = THREE.RepeatWrapping;
  codeTexture.repeat.set(3,1); textures.push(codeTexture);
  const matrix = new THREE.Mesh(new THREE.PlaneGeometry(75, 19), new THREE.MeshBasicMaterial({ map: codeTexture, transparent: true, opacity: .25 }));
  matrix.position.set(0,8,-72); scene.add(matrix);
  for(const side of [-1,1]){
    const wall=new THREE.Mesh(new THREE.PlaneGeometry(100,13),new THREE.MeshBasicMaterial({map:codeTexture,transparent:true,opacity:.26,side:THREE.DoubleSide}));
    wall.position.set(side*17,6.5,-38);wall.rotation.y=side*Math.PI/2;scene.add(wall);
  }
  for (let i = 0; i < 18; i++) {
    const x = (i - 8.5) * 3.3;
    box(scene,x,6,-16 - (i%3),.02,12,.02,basic('#25a256', .25));
  }

  const gl = document.createElement('canvas'); gl.width = gl.height = 128;
  const gc = gl.getContext('2d')!;
  const gradient = gc.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,'rgba(120,255,161,.48)'); gradient.addColorStop(.3,'rgba(75,255,143,.13)'); gradient.addColorStop(1,'rgba(40,255,120,0)');
  gc.fillStyle=gradient; gc.fillRect(0,0,128,128);
  const glow = new THREE.CanvasTexture(gl); textures.push(glow);
  const hits: THREE.Mesh[] = [];
  const leaves: THREE.Group[] = [];
  const miniatures: THREE.Object3D[][]=[];
  const previewPlanes: THREE.Mesh<THREE.PlaneGeometry,THREE.MeshBasicMaterial>[]=[];
  const groups = worlds.map((world,index) => {
    const group = new THREE.Group(); scene.add(group);
    const frame = solid('#15271d');
    box(group,-1.65,2.75,0,.23,5.5,.35,frame);
    box(group,1.65,2.75,0,.23,5.5,.35,frame);
    box(group,0,5.5,0,3.55,.24,.35,frame);
    box(group,0,.13,.05,3.65,.23,1,solid('#183221'));
    for (const x of [-1.52,1.52]) box(group,x,2.8,.21,.028,5.32,.025,basic('#8cffba'));
    box(group,0,5.42,.21,3.06,.028,.025,basic('#9dffba'));
    box(group,0,.26,.4,3.25,.018,.06,basic(world.color));
    const aura = new THREE.Mesh(new THREE.PlaneGeometry(6.5,8.5),new THREE.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
    aura.position.set(0,2.8,-.25); group.add(aura);
    const miniatureStart=group.children.length;
    const skyCanvas=document.createElement('canvas'); skyCanvas.width=64; skyCanvas.height=256;
    const ctx=skyCanvas.getContext('2d')!;
    const sky=ctx.createLinearGradient(0,0,0,256); sky.addColorStop(0,'#071b22'); sky.addColorStop(.55,world.color); sky.addColorStop(1,'#153d30');ctx.fillStyle=sky;ctx.fillRect(0,0,64,256);
    const skyTexture=new THREE.CanvasTexture(skyCanvas); skyTexture.colorSpace=THREE.SRGBColorSpace; textures.push(skyTexture);
    const back=new THREE.Mesh(new THREE.PlaneGeometry(3,5.2),new THREE.MeshBasicMaterial({map:skyTexture}));
    back.position.set(0,2.8,-.62); group.add(back);
    const moon=new THREE.Mesh(new THREE.SphereGeometry(.32,24,16),basic('#fff3ce'));
    moon.position.set(.8,4.55,-.34);group.add(moon);
    box(group,0,.51,-.1,3,.65,1,solid(world.scene==='water'||world.scene==='town'?'#20757a':'#2a6740'));
    if(world.scene==='forest'||world.scene==='mountain') {
      for(let n=0;n<9;n++) {
        const x=(n%3-1)*.92;const y=.9+(n%4)*.25;
        const mountain=world.scene==='mountain';
        const trunk=box(group,x,y,-.25+(n%2)*.25,.08,.8,.08,solid('#5a4939'));
        const tree=new THREE.Mesh(new THREE.ConeGeometry(mountain?.7:.38,mountain?2.6:1.5, mountain?4:7),solid(n%2?'#3f8c62':'#215a47'));
        tree.position.set(x,y+.85,-.2+(n%2)*.15);group.add(tree);trunk.visible=!mountain;
      }
      if(world.scene==='mountain')box(group,.3,2.45,.1,.35,3.4,.35,solid('#665f84'));
    } else if (world.scene==='water') {
      for(let n=0;n<7;n++) {
        const ripple=new THREE.Mesh(new THREE.TorusGeometry(.18+n*.11,.009,4,48),basic('#a5ffed',.8-n*.08));
        ripple.position.set(-.1,1.55+n*.1,-.12);ripple.scale.y=.35; group.add(ripple);
      }
      for(let n=0;n<4;n++) { const rock=new THREE.Mesh(new THREE.IcosahedronGeometry(.3+n*.04,0),solid('#78908c'));rock.position.set(n%2?1:-1,.8+n*.23,.07);group.add(rock); }
    } else if(world.scene==='elements') {
      ['#66b8fa','#fe9757','#d6eeee','#88bc62'].forEach((color,n)=>{
        const element=new THREE.Mesh(n===1?new THREE.ConeGeometry(.42,.85,4):new THREE.IcosahedronGeometry(.43, n===0?1:0),solid(color));
        element.position.set(n%2?.7:-.7,2+Math.floor(n/2)*1.4,0);element.rotation.z=.2;group.add(element);
      });
    } else {
      for(let n=0;n<8;n++) {
        const x=(n%3-1)*.8;const height=.65+(n%4)*.45;
        const color=world.scene==='town'?['#cf9b82','#dccc9b','#ce8292'][n%3]:['#466a62','#507870','#637d80'][n%3];
        box(group,x,.8+height/2,-.22+(n%2)*.2,.58,height,.45,solid(color));
        box(group,x,.85+height*.65,.04+(n%2)*.2,.13,.22,.025,basic('#fbdfa4'));
        if(world.scene==='town') {const roof=new THREE.Mesh(new THREE.ConeGeometry(.46,.35,4),solid('#a55950'));roof.position.set(x,.98+height,-.15);roof.rotation.y=Math.PI/4;group.add(roof);}
      }
      box(group,0,.87,.35,.4,.025,.6,solid('#798f88'));
    }
    miniatures.push(group.children.slice(miniatureStart));
    // Recessed reveals put the image beyond a thick, illuminated threshold.
    for(const x of [-1.54,1.54])box(group,x,2.8,-.45,.09,5.25,1.1,solid('#122f20'));
    const preview=new THREE.Mesh(new THREE.PlaneGeometry(3,5.2),new THREE.MeshBasicMaterial({color:'#ffffff',toneMapped:false}));
    preview.position.set(0,2.8,-.57);preview.visible=false;group.add(preview);previewPlanes.push(preview);
    // An open physical leaf reveals the view instead of tinting over it.
    const hinge=new THREE.Group();hinge.position.set(-1.5,.2,.25);group.add(hinge);leaves.push(hinge);
    box(hinge,1.47,2.57,0,2.94,5.14,.07,new THREE.MeshStandardMaterial({color:'#082115',transparent:true,opacity:.3,metalness:.7,roughness:.2}));
    for(const x of [0,2.94])box(hinge,x,2.57,.025,.027,5.14,.04,basic('#65d98c',.55));
    box(hinge,2.63,2.4,.1,.04,.32,.06,basic('#bcffd1'));
    hinge.rotation.y=-1.18;
    const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=128;
    const sc=signCanvas.getContext('2d')!;sc.fillStyle='#a1f8bb';sc.textAlign='center';sc.font='20px monospace';sc.fillText(`${String(index+1).padStart(2,'0')} / ${world.scene.toUpperCase()}`,256,38);sc.font='bold 29px sans-serif';sc.fillStyle='#e3f5e9';sc.fillText(world.name,256,88);
    const signTexture=new THREE.CanvasTexture(signCanvas);textures.push(signTexture);
    const sign=new THREE.Mesh(new THREE.PlaneGeometry(3.4,.85),new THREE.MeshBasicMaterial({map:signTexture,transparent:true,depthWrite:false}));sign.position.set(0,6.1,.05);group.add(sign);
    const hit=new THREE.Mesh(new THREE.PlaneGeometry(3.4,5.5),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(0,2.8,.5);hit.userData.index=index;group.add(hit);hits.push(hit);
    return group;
  });

  const particlePositions = new Float32Array(360*3);
  for(let n=0;n<360;n++){particlePositions[n*3]=((n*73)%101)/101*50-25;particlePositions[n*3+1]=((n*37)%97)/97*14;particlePositions[n*3+2]=-((n*43)%89)/89*27;}
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(particlePositions,3));
  const particles=new THREE.Points(pg,new THREE.PointsMaterial({color:'#6bffa1',size:.027,transparent:true,opacity:.55}));scene.add(particles);
  let selected=initial, paused=matchMedia('(prefers-reduced-motion: reduce)').matches, entering=false, disposed=false, visible=true, frame=0, last=0, elapsed=0;
  let driftX=0,driftY=0;
  const offsetFor=(n:number)=>{let d=n-selected;if(d>worlds.length/2)d-=worlds.length;if(d< -worlds.length/2)d+=worlds.length;return d;};
  groups.forEach((g,n)=>{const p=portalPlacement(offsetFor(n));g.position.set(p.x,0,p.z);g.rotation.y=p.rotation;});
  function draw(time:number) {
    frame=0;if(disposed||document.hidden||!visible)return;
    if(!paused && time-last < 1000/30){frame=requestAnimationFrame(draw);return;}
    const dt=Math.min((time-last)/1000||.016,.05);last=time;if(!paused)elapsed+=dt;
    let moving=false;
    groups.forEach((g,n)=>{const p=portalPlacement(offsetFor(n)),tx=p.x,tz=p.z;
      if(Math.abs(g.position.x-tx)>worlds.length*2)g.position.x=tx;
      moving ||= Math.abs(g.position.x-tx)>.003;
      g.position.x=paused?tx:THREE.MathUtils.damp(g.position.x,tx,7,dt);g.position.z=paused?tz:THREE.MathUtils.damp(g.position.z,tz,7,dt);
      g.rotation.y=paused?p.rotation:THREE.MathUtils.damp(g.rotation.y,p.rotation,7,dt);
      leaves[n].rotation.y=paused?-1.18:THREE.MathUtils.damp(leaves[n].rotation.y,entering&&n===selected?-1.65:-1.18,5,dt);
    });
    camera.position.x=paused?0:driftX*.65;camera.position.y=2.7+(paused?0:driftY*.22);
    const z=entering&&!paused?1.5:3.5;camera.position.z=paused?3.5:THREE.MathUtils.damp(camera.position.z,z,4,dt);camera.lookAt(target);
    if(!paused){codeTexture.offset.y=elapsed*.018;particles.position.y=-((elapsed*.11)%1);}
    renderer.render(scene,camera);host.dataset.frame=String(Number(host.dataset.frame||0)+1);
    if(!paused||moving)frame=requestAnimationFrame(draw);
  }
  function wake(){if(!frame&&!disposed&&!document.hidden&&visible){last=performance.now();frame=requestAnimationFrame(draw);}}
  const loader=new THREE.TextureLoader().setCrossOrigin('anonymous');
  host.dataset.previewCount='0';
  worlds.forEach((world,index)=>{
    const texture=loader.load(world.preview.url,loaded=>{
      if(disposed){loaded.dispose();return;}
      const crop=coverUv(loaded.image.width,loaded.image.height,3,5.2);
      loaded.colorSpace=THREE.SRGBColorSpace;loaded.repeat.set(crop.repeatX,crop.repeatY);loaded.offset.set(crop.offsetX,crop.offsetY);
      previewPlanes[index].material.map=loaded;previewPlanes[index].material.needsUpdate=true;previewPlanes[index].visible=true;
      miniatures[index].forEach(o=>o.visible=false);
      host.dataset.previewCount=String(Number(host.dataset.previewCount)+1);
      onPreview(index,'ready');wake();
    },undefined,()=>{if(!disposed){onPreview(index,'error');wake();}});
    textures.push(texture);
  });
  function resize(){const w=host.clientWidth,h=host.clientHeight;renderer.setSize(w,h);camera.aspect=w/h;camera.clearViewOffset();if(w>760)camera.setViewOffset(w,h,-w*.16,0,w,h);camera.fov=w<=760?58:53;camera.updateProjectionMatrix();wake();}
  const observer=new ResizeObserver(resize);observer.observe(host);
  const intersection=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)wake();else{cancelAnimationFrame(frame);frame=0;}},{threshold:0});intersection.observe(host);
  const ray=new THREE.Raycaster();const pointer=new THREE.Vector2();let downX=0,downY=0;
  const hitAt=(event:PointerEvent)=>{const r=renderer.domElement.getBoundingClientRect();pointer.set((event.clientX-r.left)/r.width*2-1,-(event.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);return ray.intersectObjects(hits)[0]?.object.userData.index as number|undefined;};
  function pointerDown(e:PointerEvent){downX=e.clientX;downY=e.clientY;}
  function pointerUp(e:PointerEvent){const dx=e.clientX-downX,dy=e.clientY-downY;if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>20)return;if(Math.abs(dx)>45){onDoor((selected+(dx<0?1:worlds.length-1))%worlds.length);return;}const index=hitAt(e);if(index!==undefined)onDoor(index);}
  function pointerMove(e:PointerEvent){const r=host.getBoundingClientRect();driftX=(e.clientX-r.left)/r.width-.5;driftY=(e.clientY-r.top)/r.height-.5;renderer.domElement.style.cursor=hitAt(e)!==undefined?'pointer':'grab';}
  function visibility(){if(document.hidden){cancelAnimationFrame(frame);frame=0;}else wake();}
  function contextLost(e:Event){e.preventDefault();cancelAnimationFrame(frame);frame=0;onFailure();}
  renderer.domElement.addEventListener('pointerdown',pointerDown);renderer.domElement.addEventListener('pointerup',pointerUp);renderer.domElement.addEventListener('pointermove',pointerMove);renderer.domElement.addEventListener('webglcontextlost',contextLost);
  document.addEventListener('visibilitychange',visibility);resize();wake();
  host.dataset.ready='true';host.querySelector('.scene-fallback')?.remove();
  return {
    select(index){selected=index;entering=false;wake();},enter(){entering=true;wake();},reset(){entering=false;wake();},pause(value){paused=value;host.dataset.paused=String(paused);wake();},
    dispose(){disposed=true;cancelAnimationFrame(frame);observer.disconnect();intersection.disconnect();document.removeEventListener('visibilitychange',visibility);renderer.domElement.removeEventListener('pointerdown',pointerDown);renderer.domElement.removeEventListener('pointerup',pointerUp);renderer.domElement.removeEventListener('pointermove',pointerMove);renderer.domElement.removeEventListener('webglcontextlost',contextLost);scene.traverse(o=>{if(o instanceof THREE.Mesh||o instanceof THREE.Points||o instanceof THREE.LineSegments){o.geometry.dispose();const materials=Array.isArray(o.material)?o.material:[o.material];materials.forEach(m=>m.dispose());}});textures.forEach(t=>t.dispose());renderer.dispose();renderer.domElement.remove();},
  };
}
