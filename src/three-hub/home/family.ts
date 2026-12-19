import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {family} from './model';
// Original, clothed figures. Adult proportions are design approximations.
export function createFamily(){
 const people=new Map<string,T.Group>();
 for(const person of family){
  const root=new T.Group();root.name=person.name;root.userData.item=person.id;root.userData.walkLegs=[];root.position.set(person.x,0,person.z);root.rotation.y=person.yaw;people.set(person.id,root);
  const skin=new T.MeshStandardMaterial({color:person.seated?'#c5a286':'#dab699',roughness:.88});
  const cloth=new T.MeshStandardMaterial({color:person.shirt,roughness:1}),pants=new T.MeshStandardMaterial({color:person.pants,roughness:1});
  const hair=new T.MeshStandardMaterial({color:person.hair,roughness:1}),dark=new T.MeshStandardMaterial({color:'#45423a',roughness:.8}),white=new T.MeshStandardMaterial({color:'#e2dbc9',roughness:1});
  function mesh(geometry:T.BufferGeometry,material:T.Material,x:number,y:number,z:number,parent:T.Object3D=root){const m=new T.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
  function ellipsoid(x:number,y:number,z:number,rx:number,ry:number,rz:number,material:T.Material,parent:T.Object3D=root){const m=mesh(new T.SphereGeometry(1,24,16),material,x,y,z,parent);m.scale.set(rx,ry,rz);return m;}
  function limb(a:number[],b:number[],radius:number,material:T.Material){const v1=new T.Vector3(...a),v2=new T.Vector3(...b),delta=v2.clone().sub(v1);const m=mesh(new T.CapsuleGeometry(radius,Math.max(.001,delta.length()-radius*2),5,12),material,0,0,0);m.position.copy(v1.add(v2).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return m;}
  const hip=person.seated?.55:.88,shoulder=hip+.48,headY=shoulder+.21;
  const torso=mesh(new RoundedBoxGeometry(.37,.49,.22,3,.07),cloth,0,hip+.25,0);torso.rotation.x=person.seated?.07:0;
  mesh(new RoundedBoxGeometry(.3,.15,.21,2,.035),pants,0,hip-.025,0);
  for(const side of [-1,1]){
   const x=side*.095;
   if(person.seated){limb([x,hip,0],[x,.52,.31],.079,pants);limb([x,.52,.31],[x,.13,.38],.058,pants);ellipsoid(x,.075,.43,.078,.045,.135,white);}
   else{const thigh=limb([x,hip-.02,0],[x,.47,.018],.074,pants),shin=limb([x,.47,.018],[x,.105,.035],.055,pants),shoe=ellipsoid(x,.055,.085,.074,.043,.14,white);const pivot=new T.Group();pivot.position.set(x,hip-.02,0);root.add(pivot);root.updateMatrixWorld(true);const knee=ellipsoid(x,.47,.018,.061,.065,.063,pants);for(const part of [thigh,shin,shoe,knee])pivot.attach(part);root.userData.walkLegs.push(pivot);}
   const elbow=[side*.24,shoulder-.25,.065],hand=person.seated?[side*.15,.67,.29]:[side*.205,hip+.03,.11];
   ellipsoid(side*.175,shoulder-.047,0,.064,.072,.071,cloth);limb([side*.18,shoulder-.035,0],elbow,.068,cloth);ellipsoid(elbow[0],elbow[1],elbow[2],.046,.048,.046,skin);limb(elbow,hand,.046,skin);ellipsoid(hand[0],hand[1]-.035,hand[2],.04,.068,.025,skin);
   for(let finger=0;finger<3;finger++)limb([hand[0]+(finger-1)*.013,hand[1]-.045,hand[2]+.016],[hand[0]+(finger-1)*.013,hand[1]-.09,hand[2]+.017],.0065,skin);
  }
  limb([0,shoulder-.02,0],[0,headY-.085,0],.052,skin);
  const head=new T.Group();head.position.set(0,headY,0);root.add(head);root.userData.head=head;
  ellipsoid(0,0,0,.101,.137,.104,skin,head);
  const hairCap=mesh(new T.SphereGeometry(1,28,16,0,Math.PI*2,0,Math.PI*.52),hair,0,.025,-.009,head);hairCap.scale.set(.105,.123,.107);
  if(person.id==='mother'){ellipsoid(0,-.03,-.074,.106,.128,.043,hair,head);ellipsoid(.005,.015,-.13,.07,.066,.044,hair,head);}
  for(const side of [-1,1]){
   ellipsoid(side*.102,-.014,0,.018,.033,.014,skin,head);
   ellipsoid(side*.038,.014,.094,.016,.006,.007,white,head);ellipsoid(side*.038,.014,.102,.005,.006,.003,dark,head);
   const brow=mesh(new RoundedBoxGeometry(.039,.007,.006,1,.003),hair,side*.038,.037,.098,head);brow.rotation.z=side*.08;
   if(person.seated){const glasses=mesh(new T.TorusGeometry(.033,.0028,6,24),dark,side*.038,.011,.113,head);glasses.scale.y=.8;}
  }
  ellipsoid(0,-.015,.108,.014,.025,.025,skin,head);const lip=mesh(new T.TorusGeometry(.022,.002,6,20,Math.PI*.65),new T.MeshStandardMaterial({color:'#9a7361',roughness:1}),0,-.044,.094,head);lip.rotation.z=Math.PI*1.175;
  if(person.seated){mesh(new T.BoxGeometry(.019,.003,.005),dark,0,.018,.113,head);for(let i=0;i<3;i++)mesh(new T.BoxGeometry(.043,.0015,.003),skin,-.001,.071+i*.009,.085,head);}
  // Shirt placket, buttons and a soft folded collar.
  mesh(new T.BoxGeometry(.018,.39,.006),white,0,hip+.25,.114);
  for(let i=0;i<4;i++)ellipsoid(.018,hip+.1+i*.09,.121,.007,.007,.003,dark);
  for(const side of [-1,1]){const collar=mesh(new RoundedBoxGeometry(.082,.045,.012,2,.008),white,side*.05,shoulder-.015,.102);collar.rotation.z=side*.45;}
  const scale=person.height/1.715;root.scale.setScalar(scale);
 }
 return people;
}
