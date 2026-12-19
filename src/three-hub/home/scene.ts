import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {createDaylight} from './lighting';
import {createFamily} from './family';
import {findPath} from './navigation';
import {start,stops,move,nearest,canStand,canInteract,interactions,family,helperPositions,helperFor,EYE_HEIGHT,CROUCH_HEIGHT,type Item} from './model';
type Callbacks={near:(item:Item|undefined)=>void;touch:(item:Item)=>void;height:(height:number)=>void;chase:(phase:string)=>void;stage:(step:number,text:string)=>void;ready:()=>void;fail:()=>void};
export async function createHomeScene(host:HTMLElement,cb:Callbacks){
 const present=()=>new Promise<void>(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
 cb.stage(2,"光と影を準備しています…");await present();
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false});renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;host.replaceChildren(renderer.domElement);
 const scene=new T.Scene();scene.background=new T.Color('#c6dcdf');scene.fog=new T.Fog('#dbe2d7',18,45);
 const camera=new T.PerspectiveCamera(69,1,.025,50);camera.rotation.order='YXZ';
 let daylight:ReturnType<typeof createDaylight>;
 try{daylight=createDaylight(scene,renderer);}catch(error){renderer.dispose();renderer.domElement.remove();throw error;}host.dataset.lighting='sunlit';cb.stage(3,'部屋と家族を組み立てています…');await present();
 const materials=new Map<string,T.MeshStandardMaterial>();const textures:T.Texture[]=[];const interactive:T.Object3D[]=[];const helpers:Record<string,T.Group>={};const changes:Record<string,()=>void>={};
 function mat(c:string){if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.85}));return materials.get(c)!;}
 function box(x:number,y:number,z:number,w:number,h:number,d:number,c:string,parent:T.Object3D=scene){const m=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(.025,w*.12,h*.12,d*.12)),mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 function cylinder(x:number,y:number,z:number,r:number,h:number,c:string,parent:T.Object3D=scene){const m=new T.Mesh(new T.CylinderGeometry(r,r,h,32),mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
 function ball(x:number,y:number,z:number,r:number,c:string,parent:T.Object3D=scene){const m=new T.Mesh(new T.SphereGeometry(r,32,20),mat(c));m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
 function ring(x:number,y:number,z:number,r:number,t:number,c:string,parent:T.Object3D=scene){const m=new T.Mesh(new T.TorusGeometry(r,t,12,40),mat(c));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m;}
 function canvas(draw:(ctx:CanvasRenderingContext2D)=>void,w=512,h=512){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d')!);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;textures.push(t);return t;}
 function picture(x:number,y:number,z:number,w:number,h:number,texture:T.Texture){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:texture,roughness:1,side:T.DoubleSide,transparent:true,alphaTest:.05}));m.position.set(x,y,z);scene.add(m);return m;}
 const wood=canvas(c=>{
  c.fillStyle='#b38b63';c.fillRect(0,0,1024,1024);
  for(let row=0;row<12;row++)for(let col=-1;col<3;col++){
   const x=col*440+(row%3)*147,y=row*86,shade=(row*13+col*7)%17;
   c.fillStyle=`rgb(${166+shade},${126+shade},${87+shade})`;c.fillRect(x,y,439,85);
   c.save();c.beginPath();c.rect(x+1,y+1,437,83);c.clip();
   for(let line=0;line<65;line++){const gy=y+line*1.4;c.strokeStyle=line%3?'#563c2320':'#f5d7a035';c.lineWidth=line%4===0?1.1:.45;c.beginPath();c.moveTo(x,gy);c.bezierCurveTo(x+100,gy+Math.sin(line*.3)*4,x+310,gy-2,x+440,gy+1);c.stroke();}
   if((row+col)%3===0){for(let ring=1;ring<10;ring++){c.strokeStyle='#543b2020';c.beginPath();c.ellipse(x+200,y+43,ring*6,ring*.9,.03,0,Math.PI*2);c.stroke();}}
   c.restore();c.strokeStyle='#4e38233d';c.lineWidth=.7;c.strokeRect(x,y,440,86);
  }
 },1024,1024);wood.wrapS=wood.wrapT=T.RepeatWrapping;wood.repeat.set(2,2);wood.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const woodBump=wood.clone();woodBump.colorSpace=T.NoColorSpace;textures.push(woodBump);
 const floor=box(0,-.055,0,9.8,.1,8.8,'#b59167');floor.material=new T.MeshStandardMaterial({map:wood,bumpMap:woodBump,bumpScale:.003,roughness:.48,envMapIntensity:.55});
 const tatami=canvas(c=>{c.fillStyle='#b5b185';c.fillRect(0,0,512,512);for(let y=0;y<512;y+=3){c.fillStyle=y%2?'#66664228':'#e7dd9a44';c.fillRect(0,y,512,1);}for(let x=0;x<512;x+=8){c.fillStyle='#77784d22';c.fillRect(x,0,1,512);}});
 for(let x=0;x<2;x++)for(let z=0;z<3;z++){const m=box(-3.55+x*1.9,.007,-1.3+z*1.3,1.88,.025,1.28,'#b5b185');m.material=new T.MeshStandardMaterial({map:tatami});for(const side of [-1,1])box(m.position.x+side*.91,.025,m.position.z,.045,.01,1.28,'#5a634d');}
 box(0,1.35,-4.4,9.9,2.7,.15,'#e7dbc2');box(-4.9,.3,0,.15,.6,8.9,'#e7dbc2');box(-4.9,2.55,0,.15,.3,8.9,'#e7dbc2');box(-4.9,1.5,-3.65,.15,1.8,1.5,'#e7dbc2');box(-4.9,1.5,3.1,.15,1.8,2.6,'#e7dbc2');box(4.9,1.35,0,.15,2.7,8.9,'#e8dfce');box(0,1.35,4.4,9.9,2.7,.15,'#e2d4b8');box(0,2.73,0,9.9,.08,8.9,'#e7dfcc');
 for(const x of [-4.8,-.45,4.8])box(x,1.35,-4.28,.09,2.7,.1,'#86684a');for(const z of [-4.25,4.25])box(0,2.5,z,9.7,.12,.12,'#967550');
 for(const z of [-4.25,4.25])box(0,.09,z,9.7,.18,.08,'#917354');
 // A partly slid-open shoji makes the direction of daylight visible.
 const paper=box(-4.79,1.48,-1.72,.06,1.75,2.25,'#f4f0de');paper.castShadow=false;
 paper.material=new T.MeshStandardMaterial({color:'#f8f4e8',emissive:'#fff0c9',emissiveIntensity:.25,roughness:1});
 for(let z=-2.8;z<=-.6;z+=.55)box(-4.7,1.5,z,.05,1.7,.025,'#a78e68');for(let y=.68;y<=2.34;y+=.33)box(-4.69,y,-1.7,.05,.025,2.25,'#a78e68');
 for(const z of [-2.88,-.56,.52,1.7])box(-4.71,1.5,z,.08,1.78,.04,'#78654c');
 for(const y of [.61,1.5,2.38])box(-4.72,y,-.6,.08,.045,4.65,'#78654c');
 box(-4.7,.57,-.6,.32,.07,4.75,'#ac8b64');
 const glass=box(-4.81,1.5,.57,.014,1.72,2.15,'#e9f5f1');glass.castShadow=false;glass.material=new T.MeshPhysicalMaterial({color:'#d7edf0',transparent:true,opacity:.07,roughness:.09,metalness:0,depthWrite:false});
 // Original garden geometry, viewed through the clear half of the window.
 box(-8,-.08,0,6,.1,10,'#657d45');for(let n=0;n<14;n++){const bush=ball(-6.2-(n%3)*.7,.35+(n%4)*.13,-4+n*.6,.4,'#728647');bush.scale.set(1,1.3,1.2);bush.castShadow=false;}
 for(let n=0;n<16;n++)box(-8.8,.65,-4.5+n*.6,.06,1.3,.45,'#b4a893');
 for(const y of [.3,.9])box(-8.72,y,0,.08,.07,10,'#8d846e');
 const skyTex=canvas(c=>{const g=c.createLinearGradient(0,0,0,512);g.addColorStop(0,'#87b6ce');g.addColorStop(.65,'#d7e2d9');g.addColorStop(1,'#e9e8cd');c.fillStyle=g;c.fillRect(0,0,512,512);});const skyView=new T.Mesh(new T.PlaneGeometry(12,8),new T.MeshBasicMaterial({map:skyTex,side:T.DoubleSide,fog:false}));skyView.position.set(-10,3,0);skyView.rotation.y=Math.PI/2;scene.add(skyView);
 // Fusuma panels and recessed round pulls.
 for(const x of [-2.6,-.9]){box(x,1.23,4.29,1.66,2.4,.05,'#ddd2b5');box(x-.79,1.23,4.24,.04,2.4,.04,'#8b7453');const pull=cylinder(x+.55,1.14,4.22,.045,.02,'#514b3b');pull.rotation.x=Math.PI/2;}
 // Low table and cushions.
 box(-2,.36,0,1.5,.08,1.1,'#805535');for(const x of [-2.6,-1.4])for(const z of [-.4,.4])box(x,.17,z,.07,.34,.07,'#67452f');
 for(const [x,z,c] of [[-3.2,0,'#667568'],[-2,-1.05,'#b37959'],[-.85,.15,'#8b9475']] as const){const cushion=box(x,.065,z,.55,.12,.5,c);cushion.rotation.y=.12;}
 const plate=cylinder(-2,.413,0,.2,.022,'#f7ecd7');interactive.push(plate);plate.userData.item='snack';const cookies:T.Mesh[]=[];for(let i=0;i<5;i++){const a=i*1.256;cookies.push(cylinder(-2+Math.cos(a)*.105,.44,Math.sin(a)*.105,.048,.023,'#cda064'));}let cookie=0;changes.snack=()=>{cookies[cookie++%cookies.length].visible=!cookies[(cookie-1)%cookies.length].visible;};
 cylinder(-1.5,.45,-.22,.05,.12,'#d9ddc3');cylinder(-1.5,.512,-.22,.043,.003,'#776e36');box(-2.45,.45,-.24,.22,.08,.13,'#d9e0d4');box(-2.45,.51,-.24,.11,.06,.04,'#fff9e6');
 // CRT television, video deck and cabinet.
 box(-2.8,.25,-3.3,1.6,.5,.7,'#7b563b');for(const x of [-3.28,-2.8,-2.32])box(x,.23,-2.938,.44,.33,.015,'#3a3027');box(-2.7,.19,-2.91,.42,.06,.04,'#595956');for(let i=0;i<6;i++)box(-3.44+i*.045,.3,-2.9,.035,.2,.025,i%2?'#bcb6a0':'#242d31');
 const crt=box(-2.8,.96,-3.3,1.05,.84,.65,'#4c5354');interactive.push(crt);crt.userData.item='tv';box(-2.87,.99,-2.95,.88,.63,.05,'#263536');
 const show=canvas(c=>{c.fillStyle='#95b7b1';c.fillRect(0,0,512,384);c.fillStyle='#d8e2c4';for(const [x,y] of [[80,70],[340,85],[250,45]]){c.beginPath();c.ellipse(x,y,65,22,0,0,7);c.fill();}c.fillStyle='#e6c97c';c.beginPath();c.arc(395,65,33,0,7);c.fill();c.fillStyle='#6e9477';c.beginPath();c.ellipse(250,380,400,175,0,0,7);c.fill();c.fillStyle='#ece1b3';c.fillRect(190,200,100,100);c.fillStyle='#b97654';c.beginPath();c.moveTo(170,200);c.lineTo(240,140);c.lineTo(310,200);c.fill();c.fillStyle='#334f4e';c.fillRect(227,247,25,53);},512,384);
 const screen=picture(-2.88,1,-2.918,.78,.55,show);screen.material=new T.MeshStandardMaterial({map:show,emissiveMap:show,emissive:'#ffffff',emissiveIntensity:.2});let tvOn=true;changes.tv=()=>{tvOn=!tvOn;screen.visible=tvOn;};for(let i=0;i<4;i++)box(-2.33,.92+i*.048,-2.955,.055,.015,.02,'#929997');
 // Calendar, clock and child's drawing are made here, not copied from period media.
 const calendar=canvas(c=>{c.fillStyle='#fff9df';c.fillRect(0,0,512,512);c.fillStyle='#9d6651';c.fillRect(0,0,512,90);c.fillStyle='#fff9df';c.font='36px serif';c.fillText('2000 / 8',160,60);c.fillStyle='#625c49';c.font='25px serif';for(let n=1;n<=31;n++)c.fillText(String(n),35+((n-1)%7)*65,160+Math.floor((n-1)/7)*65);});picture(-.9,1.65,-4.305,.46,.55,calendar);
 const clock=canvas(c=>{c.clearRect(0,0,512,512);c.fillStyle='#f6efda';c.beginPath();c.arc(256,256,240,0,7);c.fill();c.strokeStyle='#74644d';c.lineWidth=18;c.stroke();c.fillStyle='#655843';c.font='30px serif';c.fillText('12',239,70);c.fillText('3',446,267);c.fillText('6',248,465);c.fillText('9',45,267);c.lineWidth=9;c.beginPath();c.moveTo(256,86);c.lineTo(256,256);c.lineTo(390,256);c.stroke();});picture(-2.8,2.1,-4.29,.43,.43,clock);
 // Sofa, sleeping blanket and floor picture book.
 box(-2.6,.28,2.65,2.4,.4,.85,'#7e8770');box(-2.6,.62,2.97,2.4,.6,.18,'#727d65');for(const x of [-3.75,-1.45])box(x,.52,2.65,.15,.47,.85,'#6c765f');box(-3.25,.51,2.64,.5,.13,.57,'#e2c896');const blanket=box(-2.18,.51,2.65,1.05,.08,.73,'#c4b796');interactive.push(blanket);blanket.userData.item='nap';changes.nap=()=>{blanket.material=mat('#ead8af');};
 const bookTex=canvas(c=>{c.fillStyle='#f8eac6';c.fillRect(0,0,512,320);c.fillStyle='#c49659';c.fillRect(90,120,100,120);c.fillStyle='#98634d';c.beginPath();c.moveTo(65,120);c.lineTo(140,55);c.lineTo(215,120);c.fill();c.fillStyle='#797760';c.beginPath();c.arc(365,160,48,0,7);c.fill();c.beginPath();c.moveTo(320,140);c.lineTo(320,90);c.lineTo(350,118);c.moveTo(380,118);c.lineTo(410,90);c.lineTo(410,140);c.fill();c.fillStyle='#272b28';c.fillRect(345,155,7,7);c.fillRect(377,155,7,7);c.fillStyle='#d2bb8d';c.fillRect(252,0,4,320);},512,320);
 const book=picture(-1.2,.035,1.6,.52,.34,bookTex);book.rotation.x=-Math.PI/2;book.rotation.z=.25;interactive.push(book);book.userData.item='book';changes.book=()=>{book.rotation.z+=.3;};
 const blockGroup=new T.Group();scene.add(blockGroup);for(let i=0;i<6;i++)box(-3.9+(i%3)*.14,.06+Math.floor(i/3)*.12,.9+((i%2)*.17),.12,.12,.12,['#ba6953','#c8ad64','#77968d'][i%3],blockGroup);interactive.push(blockGroup);blockGroup.userData.item='blocks';let stacked=false;changes.blocks=()=>{stacked=!stacked;blockGroup.children.forEach((b,i)=>b.position.set(stacked?-3.75:-3.9+(i%3)*.14,stacked?.06+i*.12:.06+Math.floor(i/3)*.12,stacked?.95:.9+(i%2)*.17));};
 // Adult dining table: the far plate starts beyond easy reach.
 const dining=box(2.15,.74,-1.6,1.8,.09,1.25,'#a77a4c');dining.userData.item='meal';interactive.push(dining);for(const x of [1.4,2.9])for(const z of [-2.08,-1.12])box(x,.36,z,.075,.72,.075,'#87623e');
 for(const [x,z] of [[1,-1.6],[3.3,-1.6],[2.15,-2.55]]){box(x,.44,z,.43,.075,.45,'#9c7750');box(x,.7,z-.19,.43,.55,.065,'#9c7750');for(const dx of [-.17,.17])for(const dz of [-.17,.17])box(x+dx,.22,z+dz,.05,.44,.05,'#87623e');}
 const mealPlate=cylinder(2.15,.8,-1.9,.19,.025,'#ede5d0');const rice=ball(2.15,.84,-1.9,.12,'#f9f2df');rice.scale.y=.5;cylinder(2.58,.84,-1.7,.09,.13,'#855147');box(1.7,.807,-1.7,.24,.012,.015,'#665143');
 const mealHelp=new T.Group();helpers.meal=mealHelp;scene.add(mealHelp);mealHelp.visible=false;box(2.15,.57,-.57,.42,.1,.4,'#c2a373',mealHelp);box(2.15,.24,-.72,.46,.05,.26,'#b89b6b',mealHelp);for(const x of [1.99,2.31])box(x,.29,-.55,.045,.58,.34,'#a98759',mealHelp);
 // Kitchen: enamel cupboards, refrigerator, kettle, rice cooker and wall shelf.
 box(2.3,.43,-3.65,4.5,.86,.65,'#c0c6af');box(2.3,.885,-3.65,4.6,.05,.7,'#e6ddc8');for(let x=.35;x<4.4;x+=.65){box(x,.44,-3.313,.62,.75,.025,'#d3d2b9');box(x,.66,-3.29,.16,.025,.025,'#8a8f84');}box(4.15,1.14,-3.8,1,2.1,.84,'#deddd0');box(4.15,1.4,-3.368,.99,.035,.02,'#b1b5a9');box(3.8,1.67,-3.345,.035,.3,.04,'#8e958e');
 cylinder(2.3,1.02,-3.6,.19,.24,'#efe3c8');ball(2.3,1.14,-3.6,.19,'#ddd4c1').scale.y=.3;cylinder(1.1,1.04,-3.55,.14,.25,'#a98a70');ring(1.1,1.21,-3.55,.13,.014,'#5c5b4c').rotation.x=0;box(1.6,1.8,-4.1,2.8,.06,.35,'#a18763');for(let i=0;i<5;i++)cylinder(.5+i*.24,1.93,-4.1,.075,.2,['#e6dec4','#b7b8a0'][i%2]);
 // Bathroom with a reachable doorway; toilet is clean and purely symbolic.
 box(3.9,.02,2.75,2.1,.04,3.15,'#c3cbbf');box(2.8,1.25,3.6,.12,2.5,1.5,'#e5ddc9');box(2.8,1.25,1.55,.12,2.5,.9,'#e5ddc9');box(3.9,1.25,1.1,2.3,2.5,.12,'#e5ddc9');box(2.8,2.25,2.42,.12,.5,.9,'#d9c8a9');
 const bowl=ball(4.05,.3,3.25,.28,'#ebe9da');bowl.scale.set(1,.85,1.35);cylinder(4.05,.16,3.28,.16,.28,'#e1e2d4');box(4.05,.65,3.67,.49,.5,.2,'#e7e6d8');const seat=ring(4.05,.48,3.25,.23,.052,'#f4f0de');seat.scale.y=1.24;interactive.push(seat);seat.userData.item='toilet';const dark=cylinder(4.05,.461,3.25,.2,.01,'#85948c');dark.scale.z=1.3;
 const toiletHelp=new T.Group();helpers.toilet=toiletHelp;scene.add(toiletHelp);toiletHelp.visible=false;ring(4.05,.53,3.25,.135,.063,'#c3d8ac',toiletHelp);box(4.05,.14,2.74,.68,.27,.34,'#c7b587',toiletHelp);
 box(4.55,.4,1.55,.75,.8,.65,'#d4dbce');const basin=box(4.55,.84,1.55,.79,.1,.68,'#ede9d8');interactive.push(basin);basin.userData.item='sink';const well=cylinder(4.52,.898,1.58,.22,.012,'#b5c7bf');well.scale.z=.8;box(4.78,1,1.55,.035,.23,.035,'#8d9994');box(4.7,1.105,1.55,.19,.035,.035,'#9da9a3');box(4.8,1.48,1.55,.02,.56,.54,'#a7babc');
 const sinkHelp=new T.Group();helpers.sink=sinkHelp;scene.add(sinkHelp);sinkHelp.visible=false;box(3.94,.11,1.6,.43,.22,.5,'#c4a67a',sinkHelp);
 // Fine original surface grain: subdued wood, woven upholstery and painted plaster.
 const grain=canvas(c=>{c.fillStyle='#aa835d';c.fillRect(0,0,512,512);for(let i=0;i<700;i++){const y=(i*97)%512;c.strokeStyle=i%2?'#392b1915':'#ffe4ac24';c.lineWidth=.5+(i%3)*.3;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(180,y-3,320,y+4,512,y);c.stroke();}});grain.wrapS=grain.wrapT=T.RepeatWrapping;
 const fabric=canvas(c=>{c.fillStyle='#b4b4aa';c.fillRect(0,0,512,512);for(let i=0;i<512;i+=3){c.fillStyle=i%2?'#74766c':'#d1cec0';c.fillRect(i,0,1,512);c.fillRect(0,i,512,1);}});fabric.wrapS=fabric.wrapT=T.RepeatWrapping;fabric.repeat.set(3,3);fabric.colorSpace=T.NoColorSpace;
 for(const color of ['#805535','#67452f','#a77a4c','#87623e','#7b563b','#9c7750']){const m=mat(color);m.map=grain;m.color.set(color==='#7b563b'?'#baa18a':'#d7b38c');m.bumpMap=woodBump;m.bumpScale=.002;m.roughness=.42;m.needsUpdate=true;}
 for(const color of ['#7e8770','#727d65','#6c765f','#c4b796','#e2c896']){const m=mat(color);m.bumpMap=fabric;m.bumpScale=.007;m.roughness=1;m.needsUpdate=true;}
 const plaster=canvas(c=>{c.fillStyle='#dcdad3';c.fillRect(0,0,512,512);for(let i=0;i<18000;i++){c.fillStyle=i%2?'#ffffff38':'#514c3c20';c.fillRect((i*73)%512,(i*151+Math.floor(i/512)*47)%512,1,1);}});plaster.colorSpace=T.NoColorSpace;plaster.wrapS=plaster.wrapT=T.RepeatWrapping;plaster.repeat.set(4,3);
 for(const color of ['#e7dbc2','#e8dfce','#e2d4b8','#e5ddc9','#e7dfcc']){const m=mat(color);m.color.set('#e4ddd0');m.bumpMap=plaster;m.bumpScale=.008;m.roughness=.98;}
 for(const color of ['#ebe9da','#e7e6d8','#ede9d8','#f4f0de']){mat(color).roughness=.24;mat(color).envMapIntensity=.7;}
 // Folded cloth, a corded telephone and a lived-in basket near the sofa.
 for(let i=0;i<8;i++)box(-2.65+i*.13,.563,2.65,.025,.006,.72,'#d8c9a8');
 box(-.9,.42,3.55,.55,.8,.4,'#937655');box(-.9,.86,3.55,.26,.06,.2,'#c5c1ae');const receiver=box(-.9,.92,3.55,.3,.05,.065,'#e0d9c1');receiver.rotation.y=.13;for(let i=0;i<9;i++)box(-.96+(i%3)*.05,.9,3.61+Math.floor(i/3)*.035,.025,.008,.02,'#716e61');
 cylinder(-4.1,.19,-3.45,.22,.36,'#a59167');for(let i=0;i<7;i++){const leaf=ball(-4.1+Math.sin(i)*.14,.61+(i%3)*.09,-3.45+Math.cos(i)*.14,.17,'#647654');leaf.scale.set(.45,1.6,.22);leaf.rotation.z=Math.sin(i)*.7;}
 const people=createFamily();const liveItems:Item[]=interactions.map(i=>({...i}));for(const p of people.values()){scene.add(p);interactive.push(p);}host.dataset.family=String(people.size);
 // A restrained contact-darkening layer anchors figures even when they stand in shade.
 const contact=canvas(c=>{const g=c.createRadialGradient(256,256,12,256,256,250);g.addColorStop(0,'rgba(34,28,20,.24)');g.addColorStop(.4,'rgba(34,28,20,.12)');g.addColorStop(1,'rgba(34,28,20,0)');c.fillStyle=g;c.fillRect(0,0,512,512);});
 for(const person of family.filter(p=>!p.seated)){const shadow=new T.Mesh(new T.PlaneGeometry(.67,.48),new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));shadow.rotation.x=-Math.PI/2;shadow.position.set(0,.005,.06);people.get(person.id)!.add(shadow);}
 function updatePerson(id:string){const p=people.get(id)!;const index=liveItems.findIndex(i=>i.id===id);liveItems[index]={...liveItems[index],x:p.position.x,z:p.position.z};}
 function resetPeople(){for(const p of family){const actor=people.get(p.id)!;actor.position.set(p.x,0,p.z);actor.rotation.y=p.yaw;updatePerson(p.id);}host.dataset.helper='';}
 // Soft pendant and everyday details.
 cylinder(.4,2.27,-.3,.29,.13,'#e8debc');box(.4,2.52,-.3,.018,.4,.018,'#796d54');const glow=new T.PointLight('#fff1c9',2.5,8,2);glow.position.set(.4,2.12,-.3);scene.add(glow);
 let position={x:start.x,z:start.z},yaw=start.yaw,pitch=start.pitch,eye=EYE_HEIGHT,assisted=false,dead=false,frame=0,previous=0,inView=true;const keys=new Set<string>();const abort=new AbortController();const signal=abort.signal;let current:Item|undefined;let focusId='';let playing=false;let chasePhase='idle',chaseAge=0,replan=0;let route:{x:number;z:number}[]=[];const chaser=people.get('mother')!;
 function sync(){camera.position.set(position.x,eye,position.z);camera.rotation.set(pitch,yaw,0);host.dataset.x=position.x.toFixed(3);host.dataset.z=position.z.toFixed(3);host.dataset.eye=String(eye);const focused=liveItems.find(i=>i.id===focusId&&canInteract(position,i));const next=focused||nearest(position,liveItems);host.dataset.near=next?.id||'';if(next!==current){current=next;cb.near(current);}cb.height(eye);}
 function phase(value:string){if(!['chasing','returning'].includes(value))for(const leg of chaser.userData.walkLegs as T.Group[])leg.rotation.x=0;chasePhase=value;host.dataset.chase=value;cb.chase(value);}
 function updateChase(dt:number){
  if(!playing||!['chasing','returning'].includes(chasePhase))return;
  chaseAge+=dt;replan-=dt;const home=family[0],target=chasePhase==='chasing'?position:{x:home.x,z:home.z};
  const distance=Math.hypot(target.x-chaser.position.x,target.z-chaser.position.z);
  if(chasePhase==='chasing'&&(distance<.85||chaseAge>=12)){chaser.position.y=0;phase('scolding');return;}
  if(chasePhase==='returning'&&distance<.08){chaser.position.set(home.x,0,home.z);chaser.rotation.y=home.yaw;updatePerson('mother');phase('idle');return;}
  if(replan<=0){route=findPath({x:chaser.position.x,z:chaser.position.z},target).slice(1);replan=.7;}
  const point=route[0];if(point){const dx=point.x-chaser.position.x,dz=point.z-chaser.position.z,d=Math.hypot(dx,dz),step=Math.min(d,dt*(chasePhase==='chasing'?1.12:.75));if(d>.001){chaser.position.x+=dx/d*step;chaser.position.z+=dz/d*step;chaser.rotation.y=Math.atan2(dx,dz);}if(d<.08)route.shift();}
  for(const [i,leg] of (chaser.userData.walkLegs as T.Group[]).entries())leg.rotation.x=Math.sin(chaseAge*8+i*Math.PI)*.22;chaser.position.y=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.sin(chaseAge*13)*.006;updatePerson('mother');
 }
 let firstFrame=true;
 function draw(now:number){frame=0;if(dead||document.hidden||!inView)return;const elapsed=previous?Math.min((now-previous)/1000,1):.016,dt=Math.min(elapsed,.15);previous=now;let f=Number(keys.has('forward'))-Number(keys.has('back')),r=Number(keys.has('right'))-Number(keys.has('left'));if(f||r){focusId='';host.dataset.destination='';const n=Math.hypot(f,r);f/=n;r/=n;if(assisted){eye=EYE_HEIGHT;assisted=false;}const old=position;position=move(position,(-Math.sin(yaw)*f+Math.cos(yaw)*r)*dt*.95,(-Math.cos(yaw)*f-Math.sin(yaw)*r)*dt*.95);if([...people.values()].some(p=>!family.find(f=>f.id===p.userData.item)?.seated&&Math.hypot(position.x-p.position.x,position.z-p.position.z)<.28))position=old;}updateChase(elapsed);sync();try{renderer.render(scene,camera);}catch{cb.fail();return;}if(firstFrame){firstFrame=false;host.dataset.ready='true';host.setAttribute('aria-busy','false');cb.ready();}host.dataset.frame=String(Number(host.dataset.frame||0)+1);if(keys.size||playing&&['chasing','returning'].includes(chasePhase))wake();}
 function wake(){if(!dead&&!frame&&!document.hidden&&inView)frame=requestAnimationFrame(draw);}
 // Yield before installing callbacks: the returned scene must reach the client
 // before any observer or frame can report a failure and request disposal.
 cb.stage(4,'部屋を画面に描いています…');await present();
 const resize=new ResizeObserver(()=>{const {width,height}=host.getBoundingClientRect();renderer.setSize(width,height);camera.aspect=width/Math.max(1,height);camera.updateProjectionMatrix();wake();});resize.observe(host);
 const observer=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;if(!inView)keys.clear();else wake();});observer.observe(host);
 const codes:Record<string,string>={KeyW:'forward',ArrowUp:'forward',KeyS:'back',ArrowDown:'back',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};
 document.addEventListener('keydown',e=>{if((e.target as HTMLElement).closest('button,a,input,select,textarea')||!inView||e.ctrlKey||e.metaKey||e.altKey)return;if(codes[e.code]){e.preventDefault();keys.add(codes[e.code]);wake();}if(e.code==='KeyE'&&!e.repeat&&current){e.preventDefault();cb.touch(current);}},{signal});
 document.addEventListener('keyup',e=>{if(codes[e.code])keys.delete(codes[e.code]);},{signal});window.addEventListener('blur',()=>keys.clear(),{signal});document.addEventListener('visibilitychange',()=>{keys.clear();previous=0;if(!document.hidden)wake();},{signal});
 let dragging=false,lastX=0,lastY=0,travel=0;const dom=renderer.domElement;
 dom.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;travel=0;dom.setPointerCapture(e.pointerId);host.focus({preventScroll:true});},{signal});
 dom.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;travel+=Math.abs(dx)+Math.abs(dy);yaw-=dx*.003;pitch=T.MathUtils.clamp(pitch-dy*.003,-1.2,1.2);lastX=e.clientX;lastY=e.clientY;wake();},{signal});
 dom.addEventListener('pointerup',e=>{dragging=false;if(travel<6){const rect=dom.getBoundingClientRect();const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);const hit=ray.intersectObjects(interactive,true)[0];if(hit){let obj:T.Object3D|null=hit.object;while(obj&&!obj.userData.item)obj=obj.parent;const item=liveItems.find(i=>i.id===obj?.userData.item);if(item&&canInteract(position,item)){focusId=item.id;sync();cb.touch(item);}}}},{signal});dom.addEventListener('pointercancel',()=>dragging=false,{signal});
 dom.addEventListener('webglcontextlost',e=>{e.preventDefault();cb.fail();},{signal});
 sync();wake();
 return {
  goTo(id:string){const s=stops.find(s=>s.id===id);if(!s)return;keys.clear();focusId=id;host.dataset.destination=id;const person=people.get(id);position={x:s.x,z:s.z};if(person&&!canInteract(position,liveItems.find(i=>i.id===id)!)){const item=liveItems.find(i=>i.id===id)!;const candidates=[];for(let n=0;n<24;n++){const a=n*Math.PI/12,p={x:item.x+Math.sin(a),z:item.z+Math.cos(a)};if(canStand(p.x,p.z)&&canInteract(p,item))candidates.push(p);}candidates.sort((a,b)=>Math.hypot(a.x-position.x,a.z-position.z)-Math.hypot(b.x-position.x,b.z-position.z));if(candidates.length)position=candidates[0];}yaw=person?Math.atan2(position.x-person.position.x,position.z-person.position.z):s.yaw;pitch=s.pitch;eye=EYE_HEIGHT;assisted=false;sync();wake();},
  crouch(value:boolean){eye=value?CROUCH_HEIGHT:EYE_HEIGHT;assisted=false;wake();},
  walk(direction:string,active:boolean){if(active)keys.add(direction);else keys.delete(direction);wake();},
  interact(item:Item){if(!canInteract(position,item))return;changes[item.id]?.();const person=people.get(item.id);if(person)person.rotation.y=Math.atan2(position.x-person.position.x,position.z-person.position.z);wake();},
  help(item:Item){if(!canInteract(position,item)||!helpers[item.id])return;helpers[item.id].visible=true;if(item.id==='meal'){eye=1.02;mealPlate.position.z=-1.2;rice.position.z=-1.2;}if(item.id==='sink')eye=1.07;assisted=true;host.dataset.help=item.id;const id=item.id as keyof typeof helperPositions;const who=helperFor[id],person=people.get(who)!,p=helperPositions[id];if(who==='mother'&&chasePhase!=='idle')phase('idle');person.position.set(p.x,0,p.z);person.rotation.y=Math.atan2(position.x-p.x,position.z-p.z);updatePerson(who);host.dataset.helper=who;sync();wake();},
  reset(){focusId='';host.dataset.destination='';position={x:start.x,z:start.z};yaw=start.yaw;pitch=start.pitch;eye=EYE_HEIGHT;assisted=false;keys.clear();sync();wake();},
  clearHelp(){phase('idle');resetPeople();stacked=false;blockGroup.children.forEach((b,i)=>b.position.set(-3.9+(i%3)*.14,.06+Math.floor(i/3)*.12,.9+(i%2)*.17));tvOn=true;screen.visible=true;cookie=0;cookies.forEach(c=>c.visible=true);book.rotation.z=.25;blanket.material=mat('#c4b796');for(const group of Object.values(helpers))group.visible=false;mealPlate.position.z=rice.position.z=-1.9;host.dataset.help='';eye=EYE_HEIGHT;assisted=false;wake();},
  setPlaying(value:boolean){if(playing===value)return;playing=value;previous=0;wake();},
  finishAfternoon(){phase('idle');const p=family[0];chaser.position.set(p.x,0,p.z);chaser.rotation.y=p.yaw;updatePerson(p.id);wake();},
  mischief(){if(!playing||chasePhase!=='idle'||current?.id!=='blocks')return false;stacked=false;blockGroup.children.forEach((b,i)=>b.position.set(-3.85+(i%3)*.19,.06,.8+Math.floor(i/3)*.26));chaseAge=0;replan=0;phase('chasing');wake();return true;},
  apologize(){if(!['chasing','scolding'].includes(chasePhase))return;stacked=true;blockGroup.children.forEach((b,i)=>b.position.set(-3.75,.06+i*.12,.95));chaseAge=0;replan=0;phase('returning');wake();},
  dispose(){if(dead)return;dead=true;abort.abort();cancelAnimationFrame(frame);resize.disconnect();observer.disconnect();const geos=new Set<T.BufferGeometry>(),mats=new Set<T.Material>();scene.traverse(o=>{if(o instanceof T.Mesh){geos.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])mats.add(m);}});for(const g of geos)g.dispose();for(const m of new Set([...mats,...materials.values()]))m.dispose();for(const t of textures)t.dispose();daylight.dispose();renderer.dispose();dom.remove();},
 };
}
export type HomeScene=Awaited<ReturnType<typeof createHomeScene>>;
