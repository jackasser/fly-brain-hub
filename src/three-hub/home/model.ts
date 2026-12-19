export const EYE_HEIGHT=.85;
export const CROUCH_HEIGHT=.5;
export type Point={x:number;z:number};
export const start={x:.1,z:3.3,yaw:.22,pitch:0};
export const family=[
 {id:'mother',name:'おかあさん',x:3.6,z:-.65,height:1.61,seated:false,shirt:'#a88572',pants:'#767963',hair:'#38322c',yaw:-.65},
 {id:'father',name:'おとうさん',x:0,z:-2.6,height:1.73,seated:false,shirt:'#718b90',pants:'#746d5e',hair:'#2d2d29',yaw:.2},
 {id:'great-grandfather',name:'ひいおじいちゃん',x:-3.3,z:2.7,height:1.65,seated:true,shirt:'#9a947d',pants:'#625f54',hair:'#d2cfc2',yaw:Math.PI},
] as const;
export const helperPositions={meal:{x:3,z:-.45},toilet:{x:3.35,z:3.1},sink:{x:3.7,z:2.2}};
export const helperFor={meal:'mother',toilet:'father',sink:'father'} as const;
// Coordinates in metres. These are designed dimensions, not anthropometric standards.
export const obstacles=[
 {x:-2,z:0,w:1.5,d:1.1}, // low table
 {x:-2.6,z:2.65,w:2.4,d:.85}, // sofa
 {x:-2.8,z:-3.3,w:1.6,d:.7}, // television cabinet
 {x:2.15,z:-1.6,w:1.8,d:1.25}, // dining table
 {x:2.3,z:-3.65,w:4.5,d:.65}, // kitchen
 {x:4.05,z:3.25,w:.62,d:1}, // toilet
 {x:4.55,z:1.55,w:.75,d:.65}, // basin
 {x:2.8,z:3.6,w:.12,d:1.5,blocksSight:true}, // partition with a doorway at z 2..2.85
 {x:2.8,z:1.55,w:.12,d:.9,blocksSight:true},
 {x:3.9,z:1.1,w:2.3,d:.12,blocksSight:true},
];
export function canStand(x:number,z:number){
 const radius=.17;
 return Math.abs(x)<4.8-radius&&Math.abs(z)<4.3-radius&&!obstacles.some(o=>Math.abs(x-o.x)<o.w/2+radius&&Math.abs(z-o.z)<o.d/2+radius);
}
export function move(p:Point,dx:number,dz:number):Point{
 // Substeps prevent tunnelling through a thin partition at low frame rates.
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.08));let {x,z}=p;
 for(let i=0;i<steps;i++){if(canStand(x+dx/steps,z))x+=dx/steps;if(canStand(x,z+dz/steps))z+=dz/steps;}
 return {x,z};
}
export const interactions=[
 {id:'tv',name:'テレビ',x:-2.8,z:-3.2,range:2.1,thought:'まあるい画面の奥に、ちいさな空。ボタンを押すと、おはなしが始まった。'},
 {id:'blocks',name:'つみき',x:-3.75,z:.95,range:1.6,thought:'ひとつ、ふたつ。もうひとつ。ぼくのまちに、たかい塔ができた。'},
 {id:'book',name:'えほん',x:-1.2,z:1.6,range:1.4,thought:'ぺらり。きいろいおうちから、ねこが顔を出した。つぎのページは、どこへ行こう。'},
 {id:'snack',name:'おやつ',x:-2,z:0,range:1.6,thought:'きょうのおやつは、ビスケット。ちいさなお皿なら、じぶんで手が届く。'},
 {id:'meal',name:'ごはん',x:2.15,z:-1.6,range:2,thought:'奥のおかずに、とどかない。おとなの椅子では、あしも、ぶらぶら。',help:'子ども用の椅子と足置きを用意してもらった。お皿も手前へ。足の下にも、ちゃんと居場所ができた。'},
 {id:'toilet',name:'トイレ',x:4.05,z:3.25,range:1.7,thought:'おとなの便座は、穴がおおきい。あしを置くところもない。ひとりでは、ちょっと心もとない。',help:'補助便座と足置きを用意してもらった。おとながそばにいる。急がなくて、いいんだ。'},
 {id:'sink',name:'てあらい',x:4.55,z:1.55,range:1.5,thought:'水の音はするのに、蛇口がとおい。ここからは、洗面台の奥もよく見えない。',help:'おとなに台を用意してもらった。少し高いところから、蛇口と手が見える。いっしょに手を洗おう。'},
 {id:'nap',name:'おひるね',x:-2.6,z:2.65,range:1.7,thought:'やわらかい毛布。テレビの声が、とおくなる。ひとやすみしたら、またあそぼう。'},
 {id:'mother',name:'おかあさん',x:3.6,z:-.65,range:1.5,thought:'「おなか、すいた？　お皿を近くにしようね。やってみたいこと、教えて。」おかあさんが、こちらを向いた。'},
 {id:'father',name:'おとうさん',x:0,z:-2.6,range:1.5,thought:'「届かないところは、一緒にやろう。トイレも、手を洗うときも、呼んでね。」大きな手が、そばにある。'},
 {id:'great-grandfather',name:'ひいおじいちゃん',x:-3.3,z:2.7,range:1.3,thought:'「おお、じょうずに積んだなあ。ひいじいちゃんにも、見せてくれるかい。」ゆっくりした声。ここは、待っていてくれる場所。'},
] as const;
export type Item={id:typeof interactions[number]['id'];name:string;x:number;z:number;range:number;thought:string;help?:string};
export const stops=[
 {id:'tv',label:'テレビへ',x:-2.3,z:-1.9,yaw:.35,pitch:0},
 {id:'blocks',label:'つみきへ',x:-3.5,z:1.8,yaw:.25,pitch:-.52},
 {id:'book',label:'えほんへ',x:-.3,z:1.7,yaw:1.4,pitch:-.6},
 {id:'snack',label:'おやつへ',x:-2,z:.85,yaw:0,pitch:-.35},
 {id:'meal',label:'ごはんへ',x:2.15,z:-.35,yaw:0,pitch:0},
 {id:'toilet',label:'トイレへ',x:3.7,z:2.35,yaw:-2.8,pitch:-.3},
 {id:'sink',label:'てあらいへ',x:3.65,z:1.6,yaw:-Math.PI/2,pitch:-.05},
 {id:'nap',label:'おひるねへ',x:-2.5,z:1.85,yaw:3.02,pitch:-.2},
 {id:'mother',label:'おかあさんへ',x:3.45,z:.55,yaw:-.12,pitch:.25},
 {id:'father',label:'おとうさんへ',x:0,z:-1.4,yaw:0,pitch:.3},
 {id:'great-grandfather',label:'ひいおじいちゃんへ',x:-4.15,z:2.4,yaw:-1.91,pitch:.1},
];
export function canInteract(p:Point,item:Item){
 const distance=Math.hypot(p.x-item.x,p.z-item.z);if(distance>item.range)return false;
 const steps=Math.max(1,Math.ceil(distance/.04));
 for(let i=1;i<steps;i++){const x=p.x+(item.x-p.x)*i/steps,z=p.z+(item.z-p.z)*i/steps;if(obstacles.filter(w=>w.blocksSight).some(w=>Math.abs(x-w.x)<w.w/2&&Math.abs(z-w.z)<w.d/2))return false;}
 return true;
}
export function nearest(p:Point,items:readonly Item[]=interactions){return items.filter(i=>canInteract(p,i)).sort((a,b)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(p.x-b.x,p.z-b.z))[0];}
