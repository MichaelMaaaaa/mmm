/* Me, Myself & Mine: things.
   Tools, ore, creatures and icons, modelled like the miners in clay.js. Sizes are in art units, 16 to a block. */

/* ---------- colours, dark to light ---------- */
const RAMP={
  d:ramp('#2f1420 #57282b #7f4030 #a65b3c #cd8752 #f0c184'), s:ramp('#1e1c35 #393860 #595b84 #7d83a8 #a9b0cb #dbe2ee'),
  h:ramp('#120e29 #231d4d #38306e #524793 #7a6cc0 #b7abec'), b:ramp('#08060f #120f20 #1f1a34 #30294b #463d68 #63588a'),
  g:ramp('#0e3936 #176344 #2b9048 #55bd4e #98e05e #dcf78f'), w:ramp('#2c1319 #572a20 #85492b #b3733b #dba25c #f8d592'),
  i:ramp('#5a2414 #96461a #d9742a #f79b4a #ffc684 #fff0d2'), c:ramp('#0a3f55 #11707f #27aaa6 #5fe6d4 #b4fff2 #ffffff'),
  y:ramp('#6b3f0c #a8700f #dc9f22 #f7c843 #ffe383 #fff8d4'), i0:ramp('#38262a #50383a #6b4f4a #85695f #9f8678 #bba596'), c0:ramp('#1a2b3e #264258 #365b70 #4a7488 #658f9f #8bb0bd'), k:ramp('#050409 #100e17 #1f1c2a #353146 #5c566e #a8a2be'),
  fire:ramp('#5a1c22 #b3301c #ee6a22 #ffa834 #ffe070 #fffbe6'), p:ramp('#0a2a4a #12557a #1f93a6 #4fd6cc #a8f7e8 #f8fffd')};
const KCOL={w:'#d8a567',s:'#aca7bb',i:'#ffa04d',c:'#6ff5e2',k:'#cfc9de'};
const oreStuff=(k,dull)=>k==='i'?stuff(RAMP[dull?'i0':'i'],{spec:dull?.25:1,gloss:11,grain:.12,warm:0}):k==='c'?stuff(RAMP[dull?'c0':'c'],{spec:dull?.2:.9,gloss:8}):k==='k'?stuff(RAMP.k,{spec:1,gloss:9,shine:[226,222,244]}):stuff(RAMP[k],{grain:.2});
const WOOD=stuff(RAMP.w,{grain:.5,gx:.5,gy:3.6,spec:.12,gloss:9}), OAK=stuff(RAMP.w,{grain:.55,gx:3.4,gy:.5}), STEEL=metal('#aeb8c8'), IRONY=metal('#5d6476'), BRASS=metal('#e8b23a');

/* ---------- rocks and gems made of flat faces ---------- */
function lump(k,x,y,q,m,seed=0,z=0){            // a boulder: a flat top and seven sides
  const N=7, P=[], Q=[]; for(let n=0;n<N;n++){const a=n/N*TAU+hash(seed,n,61)*.5,l=q*(.86+hash(seed,n,62)*.26);P.push([x+Math.cos(a)*l*1.06,y+Math.sin(a)*l*.96]);Q.push([x-q*.08+Math.cos(a)*l*.52,y-q*.13+Math.sin(a)*l*.48])}
  for(let n=0;n<N;n++){const j=(n+1)%N,a=Math.atan2((P[n][1]+P[j][1])/2-y,(P[n][0]+P[j][0])/2-x);k.poly([P[n],P[j],Q[j],Q[n]],m,{z:z+.4,n:[Math.cos(a)*.8,Math.sin(a)*.8,.62]})} k.poly(Q,m,{z:z+1,n:[.06,.03,1]}); if(m.spec>.5){const a=Q.reduce((b,p)=>p[0]+p[1]<b[0]+b[1]?p:b);k.pill(a[0]+q*.16,a[1]+q*.2,a[0]+q*.42,a[1]+q*.16,q*.13,q*.1,GLINT2,{z:z+1})}
}
const GLINT2=stuff([[255,255,255]],{flat:1,line:0});
function shardOn(k,x,y,ang,len,w,m,z=0){        // a crystal growing from x,y; angle 0 points up
  const c=Math.cos(ang), s=Math.sin(ang), at=(u,v)=>[x+u*c+v*s,y+u*s-v*c], t=len*.66, a=-w, b=-w*.18, d=w, turn=(nx,ny,nz)=>[nx*c-ny*s,nx*s+ny*c,nz];
  k.poly([at(a,0),at(b,0),at(b,t),at(a,t)],m,{z:z+.3,n:[.06,-.2,1]}); k.poly([at(b,0),at(d,0),at(d,t),at(b,t)],m,{z:z+.3,n:[.62,.2,.75]}); k.poly([at(a,t),at(b,t),at(-w*.1,len)],m,{z:z+.35,n:[-.2,-.5,1]}); k.poly([at(b,t),at(d,t),at(-w*.1,len)],m,{z:z+.35,n:[.4,-.25,.9]}); k.poly([at(d*.62,0),at(d,0),at(d,t),at(d*.62,t)],m,{z:z+.36,n:[.9,.5,.4]});
  if(m.spec>.5)k.pill(...at(b,len*.12),...at(b,t*1.02),.17,.17,GLINT2,{z:z+.5});
}

/* ---------- tools ---------- */
const HAFT=stuff(RAMP.w,{grain:.3,gx:.6,gy:4,spec:.3,gloss:10}), HEADS2=[null,stuff(RAMP.w,{grain:.35,gx:3,gy:1,spec:.2}),stuff(RAMP.s,{grain:.34,gx:2,gy:2,spec:.25,gloss:10}),metal('#b9c6d8'),stuff(RAMP.c,{spec:1,gloss:7})];
const pickaxe=(m,crystal,bind)=>clay(14,9,0,4.5,k=>{
  k.pill(.9,0,11.6,0,.92,.88,HAFT,{z:0}); for(let n=0;n<3;n++)k.pill(1.4+n*1.15,0,1.75+n*1.15,0,1.04,1.04,leather('#7a3a2c'),{z:.12});
  if(crystal)for(const s of [-1,1]){k.poly([[13,s*-.3],[13.2,s*1.6],[11.4,s*3.4],[8.9,s*4.05],[10.9,s*2.3],[11.2,s*-.3]],m,{z:.9,bevel:.95,tilt:[0,s*.3-.1]});k.poly([[13.1,s*.2],[13.2,s*1.6],[11.7,s*3],[12,s*1]],m,{z:2,n:[.5,s*.4-.3,.7]})}
  else for(const s of [-1,1]){k.pill(12.05,s*.2,11.9,s*1.9,1.12,1.0,m,{z:.9});k.pill(11.9,s*1.9,9.3,s*3.95,1.0,.24,m,{z:.9})}
  k.slab(10.75,-1.35,2.1,2.7,bind||IRONY,{z:1.6,round:.5,bevel:.5});
});
const TOOLS=later({1:()=>pickaxe(HEADS2[1],0,leather('#5a3425')),2:()=>pickaxe(HEADS2[2],0,leather('#5a3425')),3:()=>pickaxe(HEADS2[3]),4:()=>pickaxe(HEADS2[4],1,BRASS),rusty:()=>pickaxe(stuff('#a8582c',{grain:.8,gx:2.4,gy:2.4,spec:.2}),0,stuff('#6b3a22',{grain:.5}))});

/* ---------- what you collect, and the icons ---------- */
const HEARTS2=[['#ff4f5e',.95],['#4a3848',.1]].map(([c,s])=>clay(9,8,0,0,k=>{const m=stuff(c,{spec:s,gloss:10});k.pill(2.75,2.75,4.35,6.35,2.2,.75,m,{d:.8});k.pill(6.25,2.75,4.65,6.35,2.2,.75,m,{d:.8})}));
const ICON=later({
  k:()=>clay(9,8,0,0,k=>{const m=oreStuff('k');lump(k,5.4,2.9,2.5,m,3);lump(k,2.7,5.2,2.4,m,8,.6);lump(k,6.6,5.6,2.1,m,5,.9)}),
  w:()=>clay(10,8,0,0,k=>{k.pill(2.6,4.2,7.2,3.9,2.95,2.95,WOOD,{z:0,d:.9});const p=k.ball(7.4,3.9,1.75,2.85,stuff(RAMP.w,{grain:.1}),{z:2.4,d:.5});k.dye((u,v)=>{const q=Math.hypot((u-7.4)/1.75,(v-3.9)/2.85);return q>.82?stuff('#6b4326'):q%.3<.12?stuff('#c08a55'):stuff('#f2cf98')},p);k.pill(3.4,2.2,2.7,.9,.7,.5,WOOD,{z:2.6})}),
  s:()=>clay(10,8,0,0,k=>{const m=stuff(RAMP.s,{grain:.22});lump(k,5.9,3,2.7,m,2);lump(k,3,5.1,2.6,m,11,.7);lump(k,7.3,5.8,1.9,m,6,1)}),
  i:()=>clay(10,8,0,0,k=>{const m=oreStuff('i');lump(k,5.8,2.9,2.7,m,4);lump(k,2.9,5.1,2.5,m,9,.7);lump(k,7.2,5.7,2,m,7,1)}),
  c:()=>clay(9,9,0,0,k=>{const m=oreStuff('c');shardOn(k,2.6,8,-.42,5.4,1.35,m);shardOn(k,6.6,8,.42,5.6,1.4,m,.2);shardOn(k,4.5,8.5,0,8,1.75,m,1.6)}),
  magnet:()=>clay(12,10,0,0,k=>{const m=stuff('#e2453f',{spec:1,gloss:12});k.ring(6,5,3.75,1.7,m,{clip:(u,v)=>v>4.9});for(const x of [.6,8.1]){k.slab(x,1.6,3.35,3.6,m,{round:.5,bevel:1.3,high:1.6});k.slab(x,.5,3.35,2.1,STEEL,{z:.1,round:.5,bevel:1.2,high:1.6})}}),
  warp:()=>clay(12,12,6,6,k=>{const p=k.ball(0,0,5.4,5.4,flatOf('#1b86a0'),{d:2});k.dye((u,v)=>{const l=Math.hypot(u,v);if(l<1.1)return flatOf('#ffffff');const a=((Math.atan2(v,u)/TAU*2+l*.17+4)%1+1)%1;return a<.42?flatOf(a<.2?'#c9fff6':'#5fe6d4'):l>4.4?flatOf('#0f4f70'):null},p)}),
  portal:()=>clay(12,12,6,6,k=>{k.ball(0,0,4,4,stuff(RAMP.p,{spec:.6,gloss:6}),{d:1.6,z:-.4});const p=k.ring(0,0,4.35,1.3,stuff(RAMP.s,{grain:.4}));k.dye((u,v)=>{const a=(Math.atan2(v,u)/TAU+1)%1*8;return a%1<.13?stuff('#2a2738'):null},p);k.ball(-.2,-.3,1.1,1.1,stuff('#f4fffb'),{z:1.6})}),
  lock:()=>clay(14,17,7,10,k=>{k.ring(0,-3.4,3.1,1.25,metal('#b8c0d4'),{z:-.6});k.slab(-2.6-1.35,-3.6,1.5,4,metal('#b8c0d4'),{round:.2,bevel:.4,z:-.5});k.slab(2.6-.15,-3.6,1.5,4,metal('#b8c0d4'),{round:.2,bevel:.4,z:-.5});k.slab(-5.6,-1.4,11.2,7.6,GOLDEN2,{round:1.3,bevel:1.3});k.mark(0,1.2,0,3.9,.75,flatOf('#4a2608'));k.mark(0,1.3,0,1.4,1.35,flatOf('#4a2608'))}),
  heart:()=>HEARTS2[0], heart0:()=>HEARTS2[1], bot:()=>BOTS.you, pick1:()=>slant(1), pick2:()=>slant(2), pick3:()=>slant(3), pick4:()=>slant(4),
  tnt:()=>clay(10,11,0,0,k=>{const m=stuff('#e8483e',{spec:.75,gloss:12});for(const [x,z] of [[1.9,0],[8.1,0],[5,2]])k.slab(x-1.6,2.2,3.2,8.5,m,{z,round:.7,bevel:.7,bend:.85});k.slab(.3,5.4,9.4,2.1,leather('#4a2c22'),{z:4.6,round:.4,bevel:.5});for(const [x,z] of [[1.9,0],[8.1,0],[5,2]])k.ball(x,2.7,1.35,.65,stuff('#f7d9c4'),{z:z+1.9,d:.6});k.pill(5,2.4,6,1.1,.4,.36,cloth('#d9c39a'),{z:5});k.pill(6,1.1,7.6,.9,.36,.3,cloth('#d9c39a'),{z:5});k.ball(8.1,.95,.85,.8,stuff([hex('#ff9a3a'),hex('#ffe07a'),hex('#fffbe0')]),{z:5.4})})
});
const slant=n=>{const[c,g]=mk(16,16);g.translate(3,13);g.rotate(-Math.PI/4);g.imageSmoothingEnabled=true;g.drawImage(TOOLS[n],0,-4.5);return c};
const GAUNT=skin=>{const S=SKINS[skin]||SKINS.classic;return clay(9,8,0,0,k=>{k.pill(.6,5.4,3,4.9,1.9,1.9,S.sleeve||S.shirt);k.ball(5.1,4,2.75,2.6,S.glove,{z:.6});for(let n=0;n<3;n++)k.ball(6.4+n*.1,2.4+n*1.5,1.15,.95,S.glove,{z:2});k.ball(4.6,1.9,1.05,1.3,S.glove,{z:2.2,a:.5})})};
ICON.pick0=GAUNT(wear);
const BOOT=clay(10,7,0,0,k=>{const m=leather('#a06a40');k.pill(3.1,1.7,3.2,4,1.7,1.8,m);k.pill(3.3,4.3,7.4,4.6,1.75,1.55,m,{z:.4,clip:(u,v)=>v<5.7});k.slab(1.2,5.45,8.1,1.05,leather('#4a2f22'),{z:1.4,round:.4,bevel:.4});k.slab(1.1,.6,4.1,1.2,furry('#e8d2ae'),{z:1.3,round:.5,bevel:.5});for(let n=0;n<2;n++)k.mark(4.2,2.7+n*1.1,5.2,2.4+n*1.1,.2,flatOf('#f2dfb8'))});
const STICK=clay(5,9,2.5,4.5,k=>{k.slab(-1.55,-2.1,3.1,6.2,stuff('#e8483e',{spec:.8,gloss:12}),{round:.6,bevel:.6,bend:.85});k.slab(-1.6,-.1,3.2,1.6,stuff('#ffe9c4'),{z:.5,round:.1,bevel:.2,bend:.85});k.ball(0,-2,1.35,.55,stuff('#f7d9c4'),{z:1.8,d:.5});k.pill(0,-2.2,.3,-3.6,.32,.28,cloth('#e2cfa6'),{z:2.2})});

/* ---------- the robot ---------- */
const robotOf=(shell,trim,glass,eye)=>clay(13,11,6.5,6,k=>{
  k.pill(0,-3.6,0,-5,.3,.28,GREY,{z:.5}); k.ball(0,-5.2,.7,.68,stuff('#ff5a4a',{spec:1}),{z:.8}); for(const s of [-1,1]){k.ball(s*5,.2,1.05,1.7,trim,{z:.1});k.pill(s*3.4,2.4,s*4.7,3.4,.7,.5,IRONY,{z:-.6})}
  k.ball(0,-.1,4.95,4.05,shell,{d:3.4}); k.slab(-3.6,-2.1,7.2,3.7,glass,{z:2.3,round:1.6,bevel:.7}); for(const x of [-1.75,1.75]){k.spot(x,-.35,.8,1.05,eye);k.spot(x-.25,-.7,.25,.28,GLINT)} k.mark(-3,2.35,3,2.35,.16,flatOf('#7a8696')); k.slab(-1.5,3.4,3,1.1,IRONY,{z:1.2,round:.4,bevel:.4});
});
const BOTS={you:robotOf(stuff('#eef4fa',{spec:.9,gloss:14}),stuff('#f2a02a',{spec:.8}),stuff('#17384a',{spec:.5,gloss:10}),flatOf('#7dffe9'))}; BOTS.ghost=recast(BOTS.you,...CAST.ghost);

/* ---------- bats: two beats of the wings, and asleep ---------- */
const batOf=c=>later({0:()=>batPic(c,0),1:()=>batPic(c,1),2:()=>batPic(c,2)}), batPic=(c,n)=>{
  const f=furry(c), w=stuff(c,{grain:.12}), e=flatOf('#ffd84d'), wing=(k,s,up)=>{const y=up?-2.9:1.1; k.poly([[s*.8,-.6],[s*2.8,y*.8-.5],[s*5.3,y],[s*4.7,y+1.7],[s*3.5,y*.45+1.5],[s*2.3,y*.3+1.9],[s*.9,1]],w,{z:-.4,bevel:.7,high:.6}); k.pill(s*.8,-.5,s*2.9,y*.8-.5,.34,.3,f,{z:.5}); k.pill(s*2.9,y*.8-.5,s*5.2,y,.3,.18,f,{z:.5})};
  const fly=up=>clay(11,8,5.5,4.4,k=>{wing(k,-1,up);wing(k,1,up);k.ball(0,.2,1.65,1.85,f,{z:.6});for(const s of [-1,1])k.poly([[s*.25,-1.1],[s*1.35,-2.75],[s*1.5,-.8]],f,{z:.9,bevel:.4});for(const s of [-1,1])k.spot(s*.68,-.35,.42,.48,e);k.spot(-.35,.75,.16,.3,WHITES);k.spot(.35,.75,.16,.3,WHITES)});
  return n<2?fly(!n):clay(7,10,3.5,0,k=>{k.pill(-.7,.4,-.6,1.6,.3,.3,GREY);k.pill(.7,.4,.6,1.6,.3,.3,GREY);k.ball(0,4.2,2.15,3.3,f,{z:0,d:1.8});k.pill(-1.55,2.2,-.55,6.4,1.25,.8,w,{z:.9});k.pill(1.55,2.2,.55,6.4,1.25,.8,w,{z:.9});k.ball(0,7.2,1.45,1.25,f,{z:1.2});for(const s of [-1,1])k.poly([[s*.3,7.9],[s*1.2,9.3],[s*1.5,7.4]],f,{z:1.2,bevel:.4});k.mark(-.85,7.3,-.3,7.35,.15,INKS);k.mark(.85,7.3,.3,7.35,.15,INKS)});
};
const BATS=batOf('#8f6cc4'), GOLDBATS=batOf('#f2b22a'), REDBATS=batOf('#d9443c');

/* ---------- chest, dripstone, lantern ---------- */
/* a boulder that sits on the grass: the one you jump over in the tutorial */
const BOULDER=later({0:()=>clay(24,20,12,19,k=>{const m=stuff(RAMP.s,{grain:.34,spec:.2});lump(k,.4,-7.6,8.4,m,12);lump(k,-7,-3.2,3.9,m,5,.6);lump(k,7.4,-2.9,3.3,m,9,.6)},{line:.5})});
const CHEST=later({0:()=>clay(14,11,0,0,k=>{const m=stuff('#a8642f',{grain:.4,gx:.5,gy:3,spec:.25,gloss:10});k.slab(.5,4.9,13,5.7,m,{z:.4,round:.5,bevel:.7});k.pill(3,3.7,11,3.7,2.95,2.95,m,{z:-.4,d:.9,clip:(u,v)=>v<5.2});k.slab(.4,.9,13.2,4.4,m,{z:-.2,round:1.6,bevel:2.3,high:2.4,clip:(u,v)=>v<5.1});k.slab(.3,4.6,13.4,1.05,BRASS,{z:2.1,round:.3,bevel:.35});for(const x of [1.6,10.7]){k.slab(x,.85,1.7,9.8,BRASS,{z:2,round:.3,bevel:.4})}k.slab(5.2,3.7,3.6,3.7,BRASS,{z:2.8,round:.6,bevel:.6});k.spot(7,5.1,.58,.62,INKS);k.mark(7,5.2,7,6.4,.25,INKS)}),
  1:()=>clay(14,11,0,0,k=>{const m=stuff('#a8642f',{grain:.4,gx:.5,gy:3,spec:.25,gloss:10});k.slab(.7,.4,12.6,4.6,stuff('#6b3f22',{grain:.3,gx:.5,gy:3}),{z:-1.6,round:1.2,bevel:.8});for(const x of [1.6,10.7])k.slab(x,.4,1.7,4.6,BRASS,{z:-1.2,round:.3,bevel:.3});k.slab(.8,3.7,12.4,2.6,flatOf('#1a0d12'),{z:-.6,round:.2,bevel:.1});for(let n=0;n<8;n++)k.ball(2.2+n*1.38,5.1-Math.sin(n*2.3)*.55,1.15,.95,BRASS,{z:-.2+(n%3)*.2});k.slab(.5,5.6,13,5,m,{z:.4,round:.5,bevel:.7});k.slab(.3,5.2,13.4,1.05,BRASS,{z:1.6,round:.3,bevel:.35});for(const x of [1.6,10.7])k.slab(x,5.6,1.7,5,BRASS,{z:1.6,round:.3,bevel:.4})})});
const SPIKES=later({0:()=>spike('s'),1:()=>spike('h')}), spike=m=>clay(12,22,6,0,k=>{const q=stuff(RAMP[m],{grain:.5,gx:.8,gy:1.5,spec:.2,gloss:8});k.pill(-3.4,-1,-3.7,9.5,2.3,.25,q,{z:-1});k.pill(3.7,-1,4,7.5,2,.25,q,{z:-1});k.pill(0,-1.5,.1,9,4.4,2.2,q,{z:0});k.pill(.1,9,.2,20.6,2.25,.3,q,{z:0,clip:(u,v)=>v>8.6});for(let n=0;n<5;n++)k.pill(-2.4+n*.35,3+n*3.1,1.9-n*.3,3.7+n*3,.36,.3,q,{z:3.1-n*.6})});
const LANTERN=clay(7,11,3.5,0,k=>{k.pill(0,-1,0,1.6,.22,.22,GREY,{z:.4});k.ring(0,2,.75,.24,IRONY,{z:.6});k.poly([[-1.5,3.4],[1.5,3.4],[2.3,4.6],[-2.3,4.6]],IRONY,{z:.8,bevel:.5});k.slab(-1.7,4.4,3.4,4.2,stuff([hex('#ffb03a'),hex('#ffcf66'),hex('#ffe9a0'),hex('#fffbe0')],{spec:.2}),{z:0,round:.8,bevel:.9});k.ball(0,6.6,.75,1.35,flatOf('#ffffff'),{z:1.4,d:.3});for(const x of [-1.9,1.4])k.slab(x,4.3,.5,4.4,IRONY,{z:1.1,round:.2,bevel:.2});k.slab(-2.3,8.4,4.6,1.1,IRONY,{z:.9,round:.35,bevel:.4})});

/* ---------- trees ---------- */
function canopy(name,seed){                    // round clumps of leaves: the crown in full sun, the middle, and the underside in the shade
  const rm=RAMP[name], set=(...q)=>stuff(q.map(i=>rm[i])), h=(a,b)=>hash(a,b,seed), zone=(u,v)=>{const q=v-u*.16+Math.sin(u*.21+seed)*1.6;return q<19?0:q<30?1:2};
  const inner=[set(2,3,3,3,4),set(1,2,2,3,3),set(0,1,1,2,2)], clump=[set(2,3,4,4,5),set(1,2,3,3,4),set(0,1,2,2,3)], tip=[set(3,4,5,5,5),set(2,3,4,4,5),set(1,2,3,3,4)];
  const B=[[33,25,15,4],[17.5,30,11.5,3],[48.5,30,11.5,3],[25,14.5,10.5,2.4],[41.5,15.5,10,2.2],[9.5,34.5,7,4.4],[56.5,34.5,7,4.4]];
  return clay(66,50,0,0,k=>{
    const ids=B.map(([x,y,q,z])=>k.ball(x,y,q,q*.93,inner[1],{z:z-q*.6,d:q*.6})); k.dye((u,v)=>inner[zone(u,v)],ids);
    const spots=[]; B.forEach(([x,y,q,z],b)=>{const N=Math.round(q*q/15);for(let j=0;j<N;j++){const a=j*2.4+b+h(j,b)*.7,l=Math.sqrt((j+.6)/N)*.94,s=3.3+h(j,b+9)*1.7,u=x+Math.cos(a)*q*l,v=y+Math.sin(a)*q*.9*l;spots.push([u,v,s,z+Math.sqrt(1-l*l*.9)*q*.5-q*.3+(v-y)/q*1.2])}});
    spots.sort((a,b)=>a[1]-b[1]); spots.forEach(([u,v,s,z],j)=>{const t=zone(u,v); k.ball(u,v,s*1.14,s*.9,clump[t],{z:z+j*.05,d:s*.7});
      for(let n=0;n<5;n++){const a=(.1+n*.2+h(j,n)*.12)*Math.PI,q=s*(1+h(n,j)*.12);k.ball(u+Math.cos(a)*q*1.1,v+Math.sin(a)*q*.86,1.25,1,clump[t],{z:z+j*.05+.3,d:.7})}       // leaves along the lower edge
      if(h(j,31)<.72)k.ball(u-s*.34,v-s*.36,s*.42,s*.27,tip[t],{z:z+j*.05+s*.62,d:.4})});                                                                                    // and a spot of sun on the shoulder
    if(name==='g')for(let j=0;j<5;j++){const[u,v,s,z]=spots[(j*7+5)%spots.length];k.ball(u+.4,v+.5,1.15,1.15,stuff('#ff5f52',{spec:.9}),{z:z+s+3})}
  },{ink:name==='g'?[12,34,34]:[78,44,8],shadow:0,ao:.16,seams:0,line:.5});
}
const TREES={get g(){return grown('g')},get y(){return grown('y')}}, forest={}, grown=n=>forest[n]||(forest[n]=[canopy(n,80),canopy(n,84)]);

/* ---------- fire: a ball that cools from white to smoke ---------- */
const FIREBALL=later(Object.fromEntries([0,1,2,3,4].map(n=>[n,()=>clay(20,20,10,10,k=>{const m=stuff([ramp('#ffd45a #fff0a0 #fffbe6 #ffffff'),ramp('#f7861e #ffb52e #ffe06a #fff8d0'),ramp('#c2341a #ee6a1e #ff9f30 #ffd45e'),ramp('#6b1c1c #a5301e #dd5a20 #f79036'),ramp('#241a26 #3a2c38 #544452 #75626c')][n],{grain:.35,gx:.9,gy:.9});k.ball(0,0,6.6,6.4,m,{d:4.4});for(let j=0;j<7;j++){const a=j/7*TAU+n,q=4.4+hash(j,n,411)*1.2;k.ball(Math.cos(a)*q,Math.sin(a)*q,3+hash(j,n,412)*1.3,2.8+hash(j,n,413)*1.2,m,{z:-.6+hash(j,n,414)*1.6})}},{line:0,shadow:.08,ao:.3})])));

/* ---------- what the surprises bring along ---------- */
const FELT=c=>cloth(c), KIT=later({
  pack:()=>clay(16,24,8,12,k=>{const m=FELT('#4d8a56');k.pill(-5.6,-8.6,5.6,-8.6,2.5,2.5,FELT('#d9708c'));for(const x of [-3.2,3.2])k.slab(x-.6,-11,1.2,5,leather('#5a3425'),{z:2.3,round:.3,bevel:.3});k.slab(-6.2,-7,12.4,16,m,{round:2,bevel:1.8,z:.4});k.slab(-6.3,-7,12.6,6.4,FELT('#5fa869'),{round:2,bevel:1.4,z:1.6});k.slab(-4,1.6,8,5.6,FELT('#3f7547'),{round:1,bevel:.8,z:2.2});k.slab(-1,-2.4,2,3.4,BRASS,{z:3,round:.4,bevel:.4})}),
  tax:()=>clay(16,30,8,15,k=>{const c=stuff('#2e3754',{grain:.12,spec:.15});k.pill(0,5,0,9.5,3.8,4.6,c);k.slab(-1.1,2.6,2.2,7,WHITES,{z:3.6,round:.3,bevel:.2});k.poly([[0,3.2],[-1.6,2.4],[-1.6,4.4]],stuff('#c43a34'),{z:4.2,bevel:.4});k.poly([[0,3.2],[1.6,2.4],[1.6,4.4]],stuff('#c43a34'),{z:4.2,bevel:.4});k.ball(0,-1.2,4.3,3.9,skinOf('#f7c096'),{z:1.4,d:2.6});
    k.slab(-3.3,-11.4,6.6,7.4,stuff('#23202e',{spec:.3}),{z:1.6,round:.6,bevel:1,bend:.6});k.slab(-3.35,-6,6.7,1.3,stuff('#c43a34'),{z:2.6,round:.2,bevel:.3,bend:.6});k.ball(0,-4.2,5.7,1.05,stuff('#23202e',{spec:.3}),{z:2.2,d:2.6});for(const x of [-1.5,1.5]){k.spot(x,-1.4,.55,.85,INKS);k.spot(x-.15,-1.75,.2,.22,GLINT)}k.ring(1.5,-1.35,1.25,.24,GOLDEN2,{z:3.9});for(const q of [-1,1])k.pill(0,.7,q*2.8,.2,.8,.3,hairy('#4a2f1c'),{z:4});k.slab(3,6.4,4.6,5,leather('#7a4b2c'),{z:4,round:.6,bevel:.6});k.slab(4.4,5.6,1.8,1.2,GOLDEN2,{z:4.4,round:.4,bevel:.3});k.ball(3.6,7,1.2,1.2,skinOf('#f7c096'),{z:4.6})}),
  jet:()=>clay(10,18,5,8,k=>{for(const [x,z] of [[-2,0],[1.9,.8]]){k.slab(x-1.9,-5,3.8,9.4,STEEL,{z,round:1.6,bevel:1,bend:.85});k.ball(x,-5.2,1.75,2.1,stuff('#e2453f',{spec:.9}),{z:z+.3});k.poly([[x-1.1,4.2],[x+1.1,4.2],[x+1.8,6.6],[x-1.8,6.6]],IRONY,{z,bevel:.6})}k.slab(-3.9,-1.6,7.8,1.5,leather('#5a3425'),{z:2.4,round:.4,bevel:.4})}),
  boot:()=>clay(12,9,6,7.5,k=>{const m=metal('#8b94a8');k.pill(-1.4,-4.4,-1.2,-2.4,2.1,2.3,m);k.pill(-1.6,-2.2,2.4,-1.8,2.3,1.95,m,{z:.5,clip:(u,v)=>v<.2});k.slab(-4.2,-.6,8.6,1.5,IRONY,{z:1.6,round:.4,bevel:.5});for(const [x,y] of [[-2.2,-3.4],[0,-1.9],[2.4,-1.8]])k.ball(x,y,.45,.45,BRASS,{z:2.3})}),
  blade:()=>clay(10,20,5,10,k=>{k.slab(-4,-1.4,5,2.8,IRONY,{z:-.6,round:.5,bevel:.6});k.poly([[-1.6,-8],[1.2,-8.6],[2.9,-3],[2.9,3],[1.8,8.4],[-1.2,8]],metal('#e2b13a'),{bevel:1.3,tilt:[-.25,-.1]});for(let n=0;n<4;n++)k.slab(.2,-7.4+n*4.1,1.6,2,stuff('#2b2433'),{z:1.4,round:.2,bevel:.2,a:-.4});k.pill(2.5,-3.6,2.5,3.6,.6,.6,STEEL,{z:1.2})}),
  sack:()=>clay(14,17,7,9,k=>{const m=stuff('#a9743f',{grain:.35,gx:3,gy:3});k.ball(0,1,5.7,5.6,m);k.pill(0,-4.4,.2,-6.6,1.7,2.3,m,{z:.2});k.pill(-1.8,-4.4,1.8,-4.4,.8,.8,leather('#6b3a22'),{z:2.6});k.spot(1.6,4.2,1.7,1.4,flatOf('#241219'));k.slab(-3.6,.2,2.9,2.7,FELT('#7a94b8'),{z:4.6,round:.3,bevel:.3,a:.2})}),
  clover:()=>clay(11,12,5.5,5,k=>{const m=stuff('#35a852',{spec:.35,gloss:9});k.pill(0,0,1,5.6,.5,.42,stuff('#1f7a3c'),{z:-.4});for(let n=0;n<4;n++){const a=n/4*TAU+.78;for(const s of [-.27,.27])k.ball(Math.cos(a+s)*3.3,Math.sin(a+s)*3.3,1.28,1.28,m,{z:n*.05});k.pill(Math.cos(a)*.5,Math.sin(a)*.5,Math.cos(a)*2.6,Math.sin(a)*2.6,.35,1,m,{z:-.2});k.mark(Math.cos(a)*.8,Math.sin(a)*.8,Math.cos(a)*3.4,Math.sin(a)*3.4,.2,flatOf('#14602c'))}}),
  crate:()=>clay(18,16,9,8,k=>{k.slab(-7,-5.6,14,12.4,OAK,{round:.5,bevel:.8});for(const y of [-5.6,-.7,4.2])k.slab(-7.2,y,14.4,2.5,OAK,{z:.7,round:.4,bevel:.5});for(const x of [-7,4.8])k.slab(x,-5.6,2.3,12.4,OAK,{z:1.2,round:.4,bevel:.5});k.slab(-3.6,-2.9,7.2,5.6,stuff('#d9443c',{spec:.4}),{z:1.7,round:.6,bevel:.5});k.poly([[0,-2],[2,1.8],[-2,1.8]],stuff('#ffe9c4'),{z:2.4,bevel:.3});k.mark(0,-.9,0,.7,.28,INKS);k.spot(0,1.35,.3,.28,INKS)}),
  chute:()=>clay(26,16,13,14,k=>{const p=k.ball(0,-2,11.4,10.4,stuff('#fff4e6',{spec:.2}),{d:6,clip:(u,v)=>v<-2.5+Math.abs(Math.sin(u*.55))*-1.1});k.dye((u,v)=>{const a=Math.atan2(u,-v+3)/.42;return((Math.floor(a+40.5))%2)?stuff('#ef5a4a',{spec:.2}):null},p)}),
  coin:()=>clay(13,13,6.5,6.5,k=>{k.ball(0,0,5.7,5.7,GOLDEN2,{d:1.6});k.ring(0,0,4.7,.85,metal('#ffd86a'),{z:1});for(const [x0,y0,x1,y1] of [[-2.6,-1.9,-.8,.1],[-.8,-1.9,-2.6,.1]])k.mark(x0,y0+.8,x1,y1+.8,.5,flatOf('#5e2f08'));for(const [x0,y0,x1,y1] of [[.8,-1.2,2.5,-1.2],[2.5,-1.2,2.5,.2],[2.5,.2,.8,1.8],[.8,1.8,2.7,1.8]])k.mark(x0,y0,x1,y1,.48,flatOf('#5e2f08'))}),
  cross:()=>clay(16,16,8,8,k=>{const m=stuff('#ef3f46',{grain:.25,gx:1.6,gy:1.6,spec:.3});k.pill(-5,-4.8,5,5,1.6,1.3,m);k.pill(5,-5,-4.8,4.8,1.5,1.35,m,{z:.3})}),
  spike:()=>clay(10,10,1,5,k=>{k.poly([[0,-4.2],[8.4,0],[0,0]],STEEL,{n:[-.2,-.75,.7]});k.poly([[0,4.2],[8.4,0],[0,0]],STEEL,{n:[.3,.8,.5]});k.slab(-1,-4.6,1.8,9.2,IRONY,{z:.6,round:.3,bevel:.4})}),
  planet:()=>clay(40,40,20,20,k=>{const p=k.ball(0,0,17,17,stuff(ramp('#0b2a5a #14499a #2f7fd0 #6fbcf0 #d8f4ff'),{spec:.5,gloss:7}));k.dye((u,v)=>{const n=haze(u*.16+9,v*.18+4)*.65+haze(u*.45+3,v*.45)*.35;return n>.56?stuff(ramp('#0f3a2a #1f6a40 #46a35a #94d27a #e8f7c0')):null},p);k.dye((u,v)=>haze(u*.14+40,v*.36+8)>.7?stuff('#ffffff',{warm:0}):null,p)},{ink:[10,20,60]}),
  disco:()=>clay(21,21,10.5,10.5,k=>{const p=k.ball(0,0,9,9,metal('#b9c6da'));k.dye((u,v)=>{const r=Math.sqrt(Math.max(.02,1-(v/9)**2)),x=Math.asin(clamp(u/9/r,-1,1))/Math.PI*9+20,y=Math.asin(clamp(v/9,-1,1))/Math.PI*9+20;if(x%1<.12||y%1<.12)return stuff('#3b4258',{warm:0});const h=hash(x|0,y|0,351);return h<.16?stuff('#ff8fb8',{spec:.9}):h<.3?stuff('#7ddcff',{spec:.9}):h<.42?stuff('#ffe07a',{spec:.9}):h>.8?stuff('#ffffff',{warm:0,spec:1}):null},p)}),
  rung:()=>clay(16,8,8,0,k=>{for(const x of [-5.4,5.4])k.pill(x,-2,x,10,1.05,1.05,WOOD);k.pill(-5.4,4,5.4,4,.95,.95,OAK,{z:.5})},{line:.4}),
  cage:()=>clay(28,38,14,32,k=>{k.slab(-11.5,-31,23,3.2,BRASS,{z:1,round:.6,bevel:.7});k.slab(-11.5,-1.8,23,2.6,BRASS,{z:1,round:.5,bevel:.6});for(const x of [-11.5,9.3])k.slab(x,-30,2.2,30,BRASS,{z:.6,round:.4,bevel:.5});k.ball(0,-32.4,2.2,1.6,IRONY,{z:.8})}),
  clock:()=>clay(20,20,10,10,k=>{k.ball(0,0,9,9,GOLDEN2,{d:2.2});const p=k.ball(0,0,7.4,7.4,stuff('#fff6e6',{spec:.2}),{z:1.2,d:1});for(let n=0;n<12;n++){const a=n/12*TAU;k.spot(Math.sin(a)*6,-Math.cos(a)*6,n%3?.32:.6,n%3?.32:.6,INKS,{on:p})}k.pill(0,0,0,-4.8,.55,.4,stuff('#2b2433'),{z:2.6});k.pill(0,0,3.4,1.2,.6,.45,stuff('#2b2433'),{z:2.6});k.ball(0,0,.95,.95,stuff('#e2453f',{spec:.8}),{z:3})}),
  mug:()=>clay(20,22,9,13,k=>{const m=stuff('#f7efe2',{spec:.7,gloss:12});k.ring(6.6,.6,3.1,1.2,m,{z:-.4});k.slab(-6.4,-5.4,13,13,m,{round:2,bevel:1.4,bend:.8});k.ball(0,-5.1,6.1,1.9,m,{z:3,d:1.4});k.ball(0,-5,5.2,1.35,stuff('#5a3018',{spec:.8,gloss:6}),{z:4,d:.5});k.slab(-3.4,-1,6.8,4.4,stuff('#e2453f',{spec:.4}),{z:4.4,round:1.6,bevel:.8});for(const [x,q] of [[-2.6,0],[.4,.9],[3.2,.2]])k.pill(x,-7.6-q,x+.9,-10.6-q,.75,.4,stuff('#ffffff',{warm:0}),{z:5,line:0})}),
  map:()=>clay(22,20,11,10,k=>{const m=stuff('#ecd6a2',{grain:.22,gx:2,gy:2});k.poly([[-9.6,-7.4],[-3.4,-8.6],[3.2,-7.2],[9.6,-8.4],[9.2,7.6],[3,8.6],[-3.2,7.2],[-9.4,8.4]],m,{bevel:.9});for(const x of [-3.3,3.1])k.mark(x,-8,x-.1,8,.22,stuff('#b08a50'));for(let n=0;n<7;n++)k.spot(-7.4+n*1.7,4.4-Math.sin(n*.9)*3.4,.5,.42,stuff('#8a5a2c'));k.pill(3.6,-4.2,7.2,-.4,.75,.75,stuff('#e8343c',{spec:.4}),{z:1.4});k.pill(7.2,-4.2,3.6,-.4,.75,.75,stuff('#e8343c',{spec:.4}),{z:1.5});k.poly([[-6.4,-1.6],[-4.4,-5.2],[-2.4,-1.6]],stuff('#6fa86a'),{z:.9,bevel:.6})}),
  cheese:()=>clay(22,18,11,9,k=>{const m=stuff('#ffc83a',{spec:.35,gloss:10,grain:.05});k.poly([[-9.6,7.4],[-9.6,1.4],[9.4,-6],[9.4,7.4]],m,{bevel:.9});k.poly([[-9.6,1.4],[9.4,-6],[9.4,-7.6],[-6.4,-3]],stuff('#ffe58a',{spec:.3}),{z:.6,bevel:.7});for(const [x,y,q] of [[-5,4.4,1.7],[1.2,1.6,2],[5.6,4.6,1.7],[-1.2,6,1.1],[6.6,-1.8,1.2]]){k.spot(x,y,q,q,stuff('#a8690f'));k.spot(x+.3,y+.45,q*.72,q*.68,stuff('#d9931c'))}}),
  clap:()=>clay(22,22,11,11,k=>{const m=stuff('#2c2836',{spec:.3,gloss:12});k.slab(-9.4,-2.6,18.8,12.4,m,{round:.8,bevel:.7});const p=k.slab(-9.4,-5.2,18.8,3.2,m,{z:.5,round:.4,bevel:.4}),q=k.slab(-9.6,-9,19.2,3.2,m,{z:.7,a:-.13,round:.4,bevel:.4});k.dye((u,v)=>((u+v*.7+60)%4.4<2.2)?WHITES:null,[p,q]);for(const [y,w] of [[1,14],[4,14],[7,8]])k.mark(-7,y,-7+w,y,.28,flatOf('#d9d2e4'));k.ball(-8.4,-5.4,.9,.9,GOLDEN2,{z:2})}),
  lolly:()=>clay(20,24,10,9.5,k=>{k.pill(0,6,0,13.4,.85,.85,stuff('#fff6ec',{spec:.4}),{z:-.6});const p=k.ball(0,0,8,8,stuff('#fff6ec',{spec:.9,gloss:10}),{d:3.4});k.dye((u,v)=>{const l=Math.hypot(u,v);return((Math.atan2(v,u)/TAU*5+l*.24)%1+1)%1<.5?stuff('#ff5fa8',{spec:.9,gloss:10}):null},p)}),
  popper:()=>clay(24,24,5,19,k=>{k.poly([[-3.6,3.6],[8.4,-1.4],[1.6,-8.6]],stuff('#f2b632',{spec:.6}),{bevel:1.7});k.dye((u,v)=>((u*.75-v+50)%3.4<1.4)?stuff('#e8434a',{spec:.6}):null);k.ball(5.2,-5.2,5,2,stuff('#7a2438'),{z:1,a:.8,d:.6});const C=['#ff5a6e','#ffd84d','#7ef29a','#6fc8ff','#c79bff'];for(let n=0;n<20;n++){const a=-.8+(hash(n,1,501)-.5)*1.3,l=6+hash(n,2,501)*12;k.slab(5+Math.cos(a)*l,-5+Math.sin(a)*l,1.7,1.1,stuff(C[n%5],{spec:.3}),{a:n,z:2,round:.2,bevel:.3})}}),
  flake:()=>clay(24,24,12,12,k=>{const m=stuff(ramp('#5fa8d8 #8fd0f0 #c4ecfb #f0fcff #ffffff'),{spec:.6});for(let n=0;n<6;n++){const a=n*TAU/6,c=Math.cos(a),s=Math.sin(a);k.pill(0,0,c*10,s*10,1.05,.8,m);for(const q of [4.6,7.4])for(const b of [-.95,.95])k.pill(c*q,s*q,c*q+Math.cos(a+b)*(11-q)*.52,s*q+Math.sin(a+b)*(11-q)*.52,.8,.55,m)}k.ball(0,0,1.8,1.8,m,{z:.6})}),
  arrow:()=>clay(14,14,7,7,k=>k.poly([[0,-6],[5.6,.2],[2.2,.2],[2.2,5.6],[-2.2,5.6],[-2.2,.2],[-5.6,.2]],stuff('#ffd84d',{spec:.6}),{bevel:1.1})),
  rubber:()=>clay(18,18,9,9,k=>{k.ball(0,0,7.8,7.8,stuff('#ff5fa8',{spec:1,gloss:14}));k.dye((u,v)=>Math.abs(v-.4+u*.2)<1.3?stuff('#ffe07a',{spec:1,gloss:14}):null)}),
  peek:()=>clay(24,16,12,8,k=>{for(const x of [-4.6,4.6]){k.ball(x,0,3.3,4.2,stuff('#fffdf4',{spec:.4}),{d:1.6});k.spot(x+.9,.5,1.5,2,INKS);k.spot(x+.4,-.4,.55,.6,GLINT)}}),
  tooth:()=>clay(5,6,2.5,1,k=>k.poly([[-1.8,0],[1.8,0],[0,4.2]],stuff('#fff4dc',{spec:.4}),{bevel:.8}))
});
