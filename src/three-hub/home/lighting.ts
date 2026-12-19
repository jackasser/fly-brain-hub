import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

// See docs/heisei-home-references.md for the public implementations consulted.
// One direction drives both the actual shadow-casting sun and the subtle light ribbons.
export const sunDirection={x:7,y:-2.4,z:3};
export function floorProjection(p:{x:number;y:number;z:number}){
 const t=(.035-p.y)/sunDirection.y;
 return {x:p.x+sunDirection.x*t,y:.035,z:p.z+sunDirection.z*t};
}
export function createDaylight(scene:T.Scene,renderer:T.WebGLRenderer){
 const sky=new T.HemisphereLight('#c6dcff','#75624b',.65);scene.add(sky);
 const sun=new T.DirectionalLight('#fff0ce',5.2);sun.name='afternoon-sun';sun.position.set(-6,2.4,-2);sun.target.position.copy(sun.position).add(new T.Vector3(sunDirection.x,sunDirection.y,sunDirection.z));scene.add(sun,sun.target);
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.2,far:22});sun.shadow.bias=-.00012;sun.shadow.normalBias=.004;sun.shadow.radius=2;
 const room=new RoomEnvironment();let pmrem:T.PMREMGenerator|undefined,environment:T.WebGLRenderTarget;
 try{pmrem=new T.PMREMGenerator(renderer);environment=pmrem.fromScene(room,.04,.1,100,{size:128});}
 catch(error){sun.shadow.dispose();throw error;}
 finally{room.dispose();pmrem?.dispose();}
 scene.environment=environment.texture;scene.environmentIntensity=.3;
 // Static, low-opacity ribbons suggest dust in the sun without continuous rendering.
 const beamMaterial=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:'varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader:'varying vec2 vUv; void main(){float edge=smoothstep(0.0,0.22,vUv.x)*(1.0-smoothstep(0.78,1.0,vUv.x));float fade=pow(1.0-vUv.y,1.6);gl_FragColor=vec4(1.0,0.91,0.73,edge*fade*0.065);}',
 });
 for(const z of [-1.85,-.6,.65]){
  const a={x:-4.66,y:1.97,z:z-.2},b={...a,z:z+.2},c=floorProjection(b),d=floorProjection(a);
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute([a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z,d.x,d.y,d.z],3));geometry.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,1,1,0,1],2));geometry.setIndex([0,1,2,0,2,3]);geometry.computeVertexNormals();const beam=new T.Mesh(geometry,beamMaterial);beam.name='window-light-ribbon';beam.renderOrder=2;scene.add(beam);
 }
 return {dispose(){scene.environment=null;environment.dispose();sun.shadow.dispose();}};
}
