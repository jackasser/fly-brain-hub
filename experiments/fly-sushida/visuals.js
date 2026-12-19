import * as THREE from '/vendor/three.module.js';

// Live views use measured events; the fly's body motion is explicitly illustrative.
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const material = (color, extra={}) => new THREE.MeshStandardMaterial({color, roughness:.55, ...extra});
const dark = material(0x283533), shell = material(0xa67a49), red = material(0xd84739,{roughness:.3});
const wingMat = material(0xcee9ed,{transparent:true,opacity:.38,side:THREE.DoubleSide,depthWrite:false});
function mesh(parent, geometry, mat, pos, scale=[1,1,1]) {
  const obj=new THREE.Mesh(geometry,mat);obj.position.set(...pos);obj.scale.set(...scale);parent.add(obj);return obj;
}
const sphere=new THREE.SphereGeometry(1,24,16);
const box=new THREE.BoxGeometry(1,1,1);
function ball(parent,mat,pos,scale){return mesh(parent,sphere,mat,pos,scale);}
function rod(parent,a,b,r=.027,mat=dark){
  const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
  const obj=mesh(parent,new THREE.CylinderGeometry(r,r,delta.length(),8),mat,start.clone().add(end).multiplyScalar(.5).toArray());
  obj.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());return obj;
}
function setup(id, cameraPosition, target){
  const canvas=document.getElementById(id),host=canvas.parentElement;
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(36,1,.1,80);camera.position.set(...cameraPosition);camera.lookAt(...target);
  scene.add(new THREE.HemisphereLight(0xdff9eb,0x353025,2.5));
  const light=new THREE.DirectionalLight(0xffe5b6,3);light.position.set(3,6,4);scene.add(light);
  const rim=new THREE.DirectionalLight(0x76dce5,2);rim.position.set(-3,3,-3);scene.add(rim);
  const resize=new ResizeObserver(()=>{const {width,height}=host.getBoundingClientRect();renderer.setSize(width,height,false);camera.aspect=width/Math.max(height,1);camera.updateProjectionMatrix();});resize.observe(host);
  canvas.dataset.ready='true';
  return {renderer,scene,camera,canvas,host};
}

function makeOperator(){
  const view=setup('fly-pc',[5,3.5,6],[.25,.8,0]);
  const {scene}=view;
  mesh(scene,box,material(0x456157),[.1,.35,0],[4.7,.17,2.8]);
  for(const x of [-1.9,2])for(const z of [-1.1,1.1])rod(scene,[x,.3,z],[x,-.55,z],.07);
  // Monitor and its real game image.
  mesh(scene,box,dark,[1.25,1.52,-.85],[1.75,1.15,.12]);
  rod(scene,[1.25,.48,-.87],[1.25,1,-.87],.09);
  mesh(scene,box,dark,[1.25,.47,-.85],[.8,.05,.45]);
  const screenCanvas=document.createElement('canvas');screenCanvas.width=500;screenCanvas.height=420;
  const screenContext=screenCanvas.getContext('2d');
  const texture=new THREE.CanvasTexture(screenCanvas);texture.colorSpace=THREE.SRGBColorSpace;
  mesh(scene,new THREE.PlaneGeometry(1.6,.99),new THREE.MeshBasicMaterial({map:texture}),[1.25,1.52,-.782]);
  mesh(scene,box,dark,[.85,.49,.27],[1.72,.09,.71]);
  const keys=new Map();
  ['qwertyuiop','asdfghjkl','zxcvbnm-'].forEach((row,r)=>[...row].forEach((key,c)=>{
    const mat=material(0xa8beb3,{emissive:0xaddb84,emissiveIntensity:0});
    const obj=mesh(scene,box,mat,[.12+c*.15+r*.04,.553,.04+r*.2],[.123,.055,.16]);keys.set(key,obj);
  }));
  // Original six-legged geometric fly, oriented toward the keyboard.
  const fly=new THREE.Group();scene.add(fly);
  ball(fly,shell,[-1.2,1.0,.25],[.56,.32,.36]);
  ball(fly,shell,[-.63,1.13,.25],[.38,.36,.33]);
  ball(fly,shell,[-.15,1.21,.25],[.32,.29,.34]);
  for(const side of [-1,1]){
    mesh(fly,new THREE.IcosahedronGeometry(1,3),red,[-.02,1.25,.25+side*.255],[.23,.24,.19]);
    rod(fly,[.02,1.4,.25+side*.1],[.24,1.58,.25+side*.15],.014);
    ball(fly,dark,[.25,1.59,.25+side*.15],[.025,.035,.025]);
  }
  for(let i=0;i<4;i++){
    const ring=mesh(fly,new THREE.TorusGeometry(.30-i*.036,.022,8,32),dark,[-1.04-i*.15,1,.25]);ring.rotation.y=Math.PI/2;ring.scale.y=.84;
  }
  const wings=[];
  for(const side of [-1,1]){
    const wing=new THREE.Group();wing.position.set(-.55,1.36,.25);fly.add(wing);
    ball(wing,wingMat,[-.58,.025,side*.4],[.82,.018,.29]);
    for(let i=0;i<3;i++)rod(wing,[0,.05,0],[-1.08+i*.14,.05,side*(.29+i*.13)],.006,material(0x8dabad));
    wing.rotation.y=side*.14;wings.push(wing);
  }
  const front=[], legs=[];
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const leg=new THREE.Group();fly.add(leg);legs.push({obj:leg,side:side===-1?'L':'R',index:i});
      const z=.25+side*.23;
      if(i===0){rod(leg,[-.4,1.1,z],[.07,.88,z+side*.2]);rod(leg,[.07,.88,z+side*.2],[.48,.58,.25+side*.17]);front.push(leg);}
      else {const x=-.65-(i-1)*.48;rod(leg,[x,1,z],[x-.15,.67,z+side*.35]);rod(leg,[x-.15,.67,z+side*.35],[x+.02,.45,z+side*.5]);}
    }
  }
  return {...view,keys,front,legs,wings,screenContext,texture};
}

function makeBrain(){
  const view=setup('brain-live',[.3,1.8,6.8],[0,1.7,0]);
  const group=new THREE.Group();view.scene.add(group);group.rotation.y=-.24;
  let dragging=false,lastX=0;
  view.canvas.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;view.canvas.setPointerCapture(e.pointerId);});
  view.canvas.addEventListener('pointermove',e=>{if(dragging){group.rotation.y+=(e.clientX-lastX)*.009;lastX=e.clientX;}});
  view.canvas.addEventListener('pointerup',()=>dragging=false);
  document.getElementById('brain-view').addEventListener('click',e=>{
    const whole=e.target.dataset.whole!=='true';e.target.dataset.whole=String(whole);
    view.camera.position.set(...(whole?[.3,.4,8.9]:[.3,1.8,6.8]));
    view.camera.lookAt(...(whole?[0,0,0]:[0,1.7,0]));e.target.textContent=whole?'脳を拡大':'中枢神経系の全体';
  });
  return {...view,group};
}

let operator,brain,geometry,rates=[],stimulated=[],sequence=-1,lastPulse=-1e9,latest={active:false},seenAt=0;
try {operator=makeOperator();} catch(error){document.getElementById('fly-fallback').textContent='3D表示を利用できません。ゲーム操作は引き続き使えます。';}
try {brain=makeBrain();} catch(error){document.getElementById('brain-fallback').textContent='WebGL非対応のため3D表示はできません。下の発火グラフをご覧ください。';}

async function loadBrain(){
  if(!brain)return;
  try{
    const data=await(await fetch('/brain.json')).json();
    if(!data.positions?.length){setTimeout(loadBrain,1000);return;}
    geometry=data;
    const positions=new Float32Array(data.positions.length*3),colors=new Float32Array(positions.length);
    data.positions.forEach(([x,y,z],i)=>{positions.set([x,-z,y],i*3);colors.set([.08,.19,.19],i*3);});
    const buffer=new THREE.BufferGeometry();buffer.setAttribute('position',new THREE.BufferAttribute(positions,3));buffer.setAttribute('color',new THREE.BufferAttribute(colors,3));
    buffer.setAttribute('glow',new THREE.BufferAttribute(new Float32Array(data.positions.length),1));
    const mat=new THREE.ShaderMaterial({
      transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,vertexColors:true,
      vertexShader:`attribute float glow; varying vec3 tint; varying float strength;
        void main(){tint=color;strength=glow;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);gl_PointSize=1.7+glow*9.0;}`,
      fragmentShader:`varying vec3 tint; varying float strength;
        void main(){float r=length(gl_PointCoord-0.5)*2.0;if(r>1.0)discard;
        float a=pow(1.0-r,1.4);gl_FragColor=vec4(tint*(1.0+strength),a);}`
    });
    brain.points=new THREE.Points(buffer,mat);brain.group.add(brain.points);
    document.getElementById('brain-detail').textContent=`実座標 ${data.sampled.toLocaleString()} 点を抽出 / 座標欠損 ${data.missing.toLocaleString()} 個を省略 · ドラッグで回転`;
    brain.canvas.dataset.points=String(data.sampled);
  }catch(error){document.getElementById('brain-fallback').textContent='脳の座標を読み込み待ちです。';setTimeout(loadBrain,2000);}
}
loadBrain();

window.addEventListener('fly-state',e=>{
  const s=e.detail;latest=s;seenAt=performance.now();
  if(s.key_sequence!==undefined&&s.key_sequence!==sequence){
    sequence=s.key_sequence;lastPulse=seenAt;
    rates=s.brain_frame?.rates||[];stimulated=s.brain_frame?.stimulated||[];
    document.getElementById('visual-key').textContent=(s.key||'—').toUpperCase();
  }
});

let lastDraw=0;
function animate(now){
  requestAnimationFrame(animate);
  if(document.hidden||now-lastDraw<32)return;lastDraw=now;
  const fresh=latest.active&&now-seenAt<1800;
  const age=(now-lastPulse)/1000;
  const pulse=fresh?Math.exp(-age*3):0;
  if(operator&&visible(operator.host)){
    const actionPulse=latest.motor?(latest.key==='e'?pulse:0):pulse;
    operator.legs.forEach(({obj,side,index})=>{const m=latest.motor?.['legs_'+side]?.rate||0;const amplitude=fresh?Math.min(.14,Math.sqrt(m)*.6):0;obj.rotation.x=reduced.matches?0:Math.sin(now/90+index)*amplitude;obj.position.y=0;});
    operator.front.forEach((leg,i)=>{leg.position.y=reduced.matches?0:Math.sin(age*32+i*Math.PI)*.075*actionPulse;});
    operator.wings.forEach((wing,i)=>{const m=latest.motor?.['wings_'+(i===0?'L':'R')]?.rate||0;const amplitude=latest.motor?(fresh?Math.min(.25,Math.sqrt(m)):0):.035*pulse;wing.rotation.x=reduced.matches?0:Math.sin(now/35+i)*amplitude;});
    operator.canvas.dataset.motor=JSON.stringify(latest.motor||{});
    for(const [key,obj]of operator.keys){const value=key===latest.key?pulse:0;obj.material.emissiveIntensity=value*1.5;obj.position.y=.553-(reduced.matches?0:value*.035);}
    const game=document.getElementById('game');if(game instanceof HTMLCanvasElement||(game.complete&&game.naturalWidth)){operator.screenContext.drawImage(game,0,0,500,420);operator.texture.needsUpdate=true;}
    operator.renderer.render(operator.scene,operator.camera);operator.canvas.dataset.pulse=pulse.toFixed(3);
  }
  if(brain&&visible(brain.host)){
    if(brain.points){
      const colors=brain.points.geometry.attributes.color;
      const glow=brain.points.geometry.attributes.glow;
      const envelope=fresh?(reduced.matches?1:Math.max(.2,pulse)):0;
      for(let i=0;i<geometry.roles.length;i++){
        const activity=Math.sqrt(rates[i]||0)*envelope, input=(stimulated[i]||0)*envelope;
        const role=geometry.roles[i];
        colors.setXYZ(i,.15+activity*(role===2?1:.95),.34+input*.85+activity*(role===2?.25:.46),.34+input*.95+activity*(role===2?.7:.08));
        glow.setX(i,Math.max(activity,input));
      }
      colors.needsUpdate=true;glow.needsUpdate=true;brain.canvas.dataset.sequence=String(sequence);brain.canvas.dataset.active=String(fresh);
    }
    brain.renderer.render(brain.scene,brain.camera);
  }
}
function visible(element){const r=element.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight;}
requestAnimationFrame(animate);
