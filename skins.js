/* Me, Myself & Mine: the miners.
   One body with joints, dressed in different ways. Everything is measured in art units from the ground between the feet, facing right.
   A pose says where the feet, hands and head are; an outfit says what they look like. */

/* ---------- poses ---------- */
const STAND={b:0,lean:0,hx:0,hy:0,feet:[[-1.8,0],[1.75,0]],hands:[[-3.75,-4.75],[3.75,-4.9]],eyes:'open',mouth:'smile',hat:0,sway:0};
const POSES={
  idle:{}, idle2:{b:.34,hands:[[-3.85,-4.5],[3.85,-4.65]],sway:.15}, blink:{eyes:'shut'},
  jump:{b:-.5,feet:[[-2.3,-.7],[2.5,-2.5]],hands:[[-4.9,-9.6],[4.7,-10]],mouth:'grin',hat:.35,sway:.7},
  fall:{b:-.5,feet:[[-2.9,-1.1],[2.7,-.4]],hands:[[-5.4,-10.6],[5.3,-10.9]],mouth:'oh',hat:-1,sway:-1},
  eek:{b:-1,feet:[[-1.5,-1.9],[2.3,-2.4]],hands:[[-5.6,-12.6],[6.3,-12.7]],eyes:'wide',mouth:'oh',hat:-1.2,sway:-.8}
};
for(let n=0;n<8;n++){                          // a stride in eight steps
  const a=n/8*TAU, foot=q=>[Math.cos(q)*3.3+.1,-Math.max(0,-Math.sin(q))*2.5], c=Math.cos(a);
  POSES['run'+n]={b:-.6*Math.abs(Math.sin(a))+.15,lean:.75,feet:[foot(a),foot(a+Math.PI)],hands:[[-1.6-c*3,-5.3-Math.max(0,-c)*1.2],[2.9+c*2.4,-5.5-Math.max(0,c)*1.1]],sway:.45+.3*Math.sin(a*2),mouth:'smile'};
}
for(const n in POSES)POSES[n]={...STAND,...POSES[n]};

/* ---------- what everything is made of ---------- */
const INKS=flatOf('#22121f'), WHITES=flatOf('#fffdf6'), GLINT=flatOf('#ffffff'), LIPS=flatOf('#7a2434'), TONGUE=flatOf('#e8687a');
const skinOf=c=>stuff(c,{spec:.12,gloss:9}), cloth=(c,g=.16)=>stuff(c,{grain:g,gx:3.4,gy:3.4}), knit=c=>stuff(c,{grain:.34,gx:1.2,gy:4.4}), leather=c=>stuff(c,{spec:.42,gloss:14,grain:.08}), hard=c=>stuff(c,{spec:.95,gloss:26}), metal=(c,g=.05)=>stuff(c,{spec:1,gloss:16,grain:g,warm:0}), furry=c=>stuff(c,{grain:.42,gx:2.6,gy:1.3}), hairy=c=>stuff(c,{spec:.4,gloss:9,grain:.34,gx:2.8,gy:.8}), lamp=c=>stuff([hex('#fff2b0'),hex('#fffbe0'),hex('#ffffff')],{warm:0});
const GREY=metal('#8f97a8'), DARKMETAL=metal('#4b5162'), GOLDEN2=metal('#f2b632'), GLASS=lamp();

/* ---------- the body ---------- */
function legs(k,P,S){
  for(const n of [1,0]){
    const [x,y]=P.feet[n], z=n?-2.4:.2, hip=n?1.45:-1.4;
    k.pill(hip+P.lean*.25,-4.9+P.b,x*.92,y-2.1,1.75,1.45,S.pants,{z}); if(S.boots)shoe(k,x,y,S,z+.5);
  }
}
function shoe(k,x,y,S,z){
  k.pill(x-.65,y-1.75,x-.55,y-1.35,1.5,1.5,S.boots,{z:z+.1}); k.pill(x-.7,y-1.25,x+1.25,y-1.12,1.42,1.28,S.boots,{z:z+.5,clip:(u,v)=>v<y-.2});
  k.slab(x-2.15,y-.62,4.75,.66,S.sole?dullOf(S.sole):INKSOLE,{z:z+1.5,round:.3,bevel:.4}); if(S.cuff)k.slab(x-2.15,y-3.05,3.2,.95,S.cuff,{z:z+1.6,round:.45,bevel:.5});
}
const INKSOLE=leather('#3a2622'), DULL=new Map(), dullOf=m=>{let d=DULL.get(m);if(!d)DULL.set(m,d={...m,spec:0});return d};
function arm(k,P,S,n){                         // 0 is the arm close to you, 1 the one behind the body
  const [x,y]=P.hands[n], z=n?-5:3.3, sx=(n?2.65:-2.6)+P.lean, sy=(n?-7.95:-7.75)+P.b, mx=(sx+x)/2+(n?.5:-.55), my=(sy+y)/2+.35;
  k.pill(sx,sy,mx,my,1.35,1.2,S.sleeve||S.shirt,{z}); k.pill(mx,my,x,y,1.2,1.02,S.forearm||S.sleeve||S.shirt,{z:z+.1}); if(S.wrist)k.pill(lerp(mx,x,.72),lerp(my,y,.72),lerp(mx,x,.9),lerp(my,y,.9),1.32,1.32,S.wrist,{z:z+.2}); k.ball(x,y+.25,1.3,1.25,S.glove,{z:z+.5});
}
function trunk2(k,P,S){                        // the chest, and whatever is worn on it
  const x=P.lean*.7, b=P.b, p=k.pill(P.lean*.95,-7.55+b,P.lean*.4,-5.75+b,3.2,3.35,S.shirt,{z:.7,d:.85});
  if(S.bib){
    const c=(v)=>lerp(P.lean*.95,P.lean*.4,clamp((v+7.55-b)/1.8,0,1))+.35; k.dye((u,v)=>{const e=u-c(v);return v>-5.35+b||(v>-7.5+b&&Math.abs(e)<2)||(v<=-7.5+b&&(Math.abs(e+1.75)<.5||Math.abs(e-1.75)<.5))?S.pants:null},p);
    k.spot(c(-7.1)-1.65,-7.05+b,.4,.4,S.button||GOLDEN2,{on:p}); k.spot(c(-7.1)+1.65,-7.05+b,.4,.4,S.button||GOLDEN2,{on:p});
  }
  if(S.belt){k.dye((u,v)=>v>-5.35+b&&v<-4.35+b?S.belt:null,p);k.slab(x-.25,-5.55+b,1.7,1.35,S.buckle||GOLDEN2,{z:3.45,round:.25,bevel:.35})}
  if(S.wear)S.wear(k,P,p); return p;
}

/* ---------- the head ---------- */
let faceR=R, F2=null; const toPix=v=>Math.round(v*faceR)/faceR, headAt=P=>[toPix(.45+P.lean*1.25+P.hx),toPix(-11.55+P.b*1.05+P.hy)];     // always on whole pixels, so a face never changes shape
/* eyes and mouths are set pixel by pixel, with a drawing for every pixel size. K: the eye, W: its glint, B: a brow, L: lips, T: tongue.
   at: where the near eye, the far eye and the mouth go, measured in pixels from the middle of the head */
const FACES={
  2:{at:[[0,-2],[5,-2],[2,4]],open:['.KK','WKK','KKK','KKK','.K.'],small:['WK','KK','KK'],shut:['K.K','.K.'],wide:['.WW.','WWWW','WKKW','WKKW','.WW.'],frown:[['KK..','.KKK'],['..KK','KKK.'],-1,-4],brow:['.BB','BBB'],
     smile:['L...L','.LLL.'],grin:['LLLLL','LWWWL','.LLL.'],oh:['.LL.','LLLL','LTTL','.LL.'],grr:['.LLL.','L...L'],specs:[['.GGGG.','GVVVVG','GVKKVG','GVKKVG','.GGGG.'],['GGGG.','VVVVG','VKKVG','VKKVG','GGGG.']],arm:'GGGG'},
  1.5:{at:[[0,-1],[4,-1],[1,4]],open:['WK','KK','KK','KK'],small:['K','K'],shut:['..','KK'],wide:['.WW','WWW','WKW','.WW'],frown:[['K..','.KK'],['..K','KK.'],-1,-2],brow:['BBB'],
     smile:['L..L','.LL.'],grin:['LLLL','LWWL','.LL.'],oh:['.L.','LTL','.L.'],grr:['LLL'],specs:[['GGGG','GVVG','GVKG','GGGG'],['GGGG','VVVG','VKVG','GGGG']],arm:'GG'},
  1:{at:[[0,-1],[3,-1],[1,2]],open:['K','K','K'],small:['K'],shut:['.','K'],wide:['WW','WK','WW'],frown:[['K.','.K'],['.K','K.'],-1,-2],brow:['BB'],
     smile:['LL'],grin:['WW','LL'],oh:['L','L'],grr:['LL'],specs:[['GGG','GKG'],['GGG','GKG']],arm:'G'}};
F2=FACES[R]; const onFace=(k,X,Y,at,rows,inks,o,dx=0,dy=0)=>k.dots(X+(at[0]+dx)/faceR,Y+(at[1]+dy)/faceR,rows,inks,o);
function eyes(k,P,S,X,Y,on){
  const m=S.eye||INKS, w=P.eyes==='wide'||P.eyes==='shut'?P.eyes:S.small?'small':'open', o={on}, ink={K:m,W:w==='wide'?WHITES:GLINT,B:P.angry?INKS:S.brow}, E=F2[w], [A,B]=F2.at, h=F2.open.length, dx=w==='wide'?-1:w==='small'&&faceR>1?1:0, dy=w==='shut'?Math.floor(h/2)-(faceR>1.5?0:1):w==='small'?1:0; X+=toPix(S.faceX||0); Y+=toPix(S.faceY||0);
  onFace(k,X,Y,A,E,ink,o,dx,dy); onFace(k,X,Y,B,E,ink,o,dx,dy); if(S.lash&&w==='open'){onFace(k,X,Y,A,['K'],ink,o,-1,0);onFace(k,X,Y,B,['K'],ink,o,E[0].length,0)}
  if(P.angry){const [l,r,x,y]=F2.frown;onFace(k,X,Y,A,l,{K:INKS},o,x,y+2);onFace(k,X,Y,B,r,{K:INKS},o,0,y+2)}else if(S.brow){const y=-1-F2.brow.length+(faceR<2?0:1);onFace(k,X,Y,A,F2.brow,ink,o,-1,y);onFace(k,X,Y,B,F2.brow,ink,o,0,y)}
}
function mouth(k,P,S,X,Y,on){const m=P.angry?'grr':P.mouth==='grin'||P.mouth==='oh'?P.mouth:'smile';onFace(k,X+toPix(S.faceX||0),Y+toPix(S.faceY||0),F2.at[2],F2[m],{L:LIPS,T:TONGUE,W:WHITES},{on},m==='oh'?1:0,m==='grr'?1:0)}
function skull(k,P,S){                         // a plain face: everything else is put on top of it
  const [X,Y]=headAt(P), p=k.ball(X,Y,4.75,4.35,S.skin,{z:2.7,d:2.7}); if(S.hairBack)S.hairBack(k,P,X,Y);
  if(S.blush)k.spot(X-.15,Y+1.75,.95,.6,S.blush,{on:p}); if(S.freckles)for(const[x,y]of[[.1,1.35],[.75,1.75],[-.45,1.95],[4.0,1.5]])k.spot(X+x,Y+y,.2,.2,S.freckles,{on:p});
  eyes(k,P,S,X,Y,p); mouth(k,P,S,X,Y,p); if(S.nose!==0)k.ball(X+2.25,Y+1.5,.62,.52,S.nose||S.skin,{z:4.95,d:.7}); if(S.ear!==0)k.ball(X-2.75,Y+.75,1.05,1.25,S.skin,{z:4.6,d:.8}); if(S.earring)k.ball(X-2.75,Y+2.1,.42,.42,S.earring,{z:6.2});
  return p;
}
function helmet(k,P,m,o={}){                   // a hard hat with a lamp
  const [X,Y0]=headAt(P), Y=Y0+P.hat;
  const dome=k.ball(X-.1,Y-1.45,5.2,4.4,m,{z:2.8,d:3.9,clip:(u,v)=>v<Y-1.25}); k.ball(X+.62,Y-1.4,6.05,1.0,m,{z:3,d:3.6});
  const rib=o.rib||m; k.pill(X+2.1,Y-2.4,X+1.75,Y-4.55,.5,.55,rib,{z:6.1,z1:4.9}); k.pill(X+1.75,Y-4.55,X-.4,Y-5.65,.55,.42,rib,{z:4.9,z1:2.9});
  if(o.lamp!==0){k.pill(X+3.2,Y-3,X+4.6,Y-2.95,1.5,1.55,DARKMETAL,{z:5.6});k.ball(X+4.85,Y-2.95,1.12,1.22,GLASS,{z:6.9,d:.7})} return dome;
}

/* ---------- hats, hair and faces that several of them share ---------- */
const BLUSH=skinOf('#f29a86'), FUR=furry('#f4efe8'), BLACKBOOT=leather('#2c2530'), PAWS=leather('#5a3a28');
const sag=(P,q=1)=>P.sway*q;                    // loose things trail behind: they hang while you stand and fly up while you fall
function floppy(k,P,m,band,o={}){
  const [X,Y0]=headAt(P), Y=Y0+P.hat; k.pill(X-.3,Y-4.7,X+.2,Y-3,2.7,3.5,m,{z:3,d:.9}); k.dye((u,v)=>v>Y-3.45&&v<Y-2.35?band:null,k.pill(X+.1,Y-3.6,X+.2,Y-2.9,3.45,3.6,m,{z:3.05,d:.92}));
  k.ball(X+.4,Y-2,o.wide||7,1.35,m,{z:3.2,d:3.4,a:o.a??.05}); if(!o.plain)k.pill(X-.9,Y-6.6,X+.7,Y-6.2,.7,.6,m,{z:4.6});
}
function beard(k,P,m,o={}){
  const [X,Y]=headAt(P), l=o.long??1; k.ball(X+1.1,Y+3,4.2,3,m,{z:2.95,d:2.5}); k.pill(X+1,Y+4.2,X+.5,Y+4.6+2.6*l,3,1.1,m,{z:3.6,d:.75}); k.ball(X-2.9,Y+1.4,1.5,2.4,m,{z:3.2,d:1.9}); k.spot(X+2.3,Y+3.5,.8,.5,LIPS);
  k.pill(X+2.1,Y+2.2,X-.2,Y+3,.95,.55,m,{z:4.9}); k.pill(X+2.5,Y+2.2,X+4.4,Y+2.9,.95,.5,m,{z:4.8}); k.ball(X+2.3,Y+1.55,.85,.7,o.nose||skinOf('#f0a184'),{z:5.5,d:.8});
}
function specs(k,P,m,o={}){                    // glasses, with the eyes behind them
  const [X,Y]=headAt(P), [A]=F2.at, [near,far]=F2.specs, y=faceR>1?-1:0, ink={G:m,V:LENS,K:P.eyes==='shut'?LENS:INKS}; onFace(k,X,Y,A,near,ink,{},-1,y); onFace(k,X,Y,A,far,ink,{},near[0].length-1-(faceR<1.5?1:0),y); onFace(k,X,Y,A,[F2.arm],ink,{},-1-F2.arm.length,y+1);
}
const LENS=flatOf('#e9f6ff');
function locks(k,P,m,o={}){                    // a full head of hair around the face
  const [X,Y]=headAt(P); k.ball(X-.35,Y-.7,5.15,4.55,m,{z:2.4,d:2.6,clip:(u,v)=>v<Y-1.5||u<X-2.2-(v-Y)*.12}); k.ball(X-3.6,Y+.9,1.75,3.1+(o.long||0),m,{z:2.9,d:2.2}); if(o.fringe!==0){k.pill(X-2.6,Y-2.5,X+1.2,Y-2.3,1.5,1.15,m,{z:4});k.pill(X+1.4,Y-2.8,X+4,Y-1.8,1.2,.75,m,{z:3.9})}
}
function braid(k,P,m,tie,x,y,o={}){             // three knots and a ribbon
  const s=sag(P); for(let n=0;n<3;n++)k.ball(x-n*.35-Math.abs(s)*n*.35,y+n*1.75*(1+s*.35)-(s<0?-s*n*2.1:0),1.35-n*.14,1.25,m,{z:(o.z??4.2)-n*.1}); const e=3; k.ball(x-1.1-Math.abs(s),y+5*(1+s*.3)-(s<0?-s*6.2:0),.85,.7,tie,{z:(o.z??4.2)+.4}); k.ball(x-1.3-Math.abs(s),y+6.1*(1+s*.3)-(s<0?-s*7.4:0),.8,.95,m,{z:o.z??4});
}
function hood(k,P,m,o={}){                      // a onesie: a soft hood with a face looking out
  const [X,Y]=headAt(P); k.ball(X-.25,Y-.25,5.6,5.05,m,{z:1.9,d:3.2}); const S=o.S, p=k.ball(X+.95,Y+.7,3.95,3.35,S.skin,{z:3.9,d:1.5}); k.ring(X+.9,Y+.65,4.05,.62,o.trim||m,{z:4.1,sx:1,clip:(u,v)=>v<Y+3.6}); if(S.blush){k.spot(X-.45,Y+2.05,.85,.5,S.blush,{on:p});k.spot(X+4,Y+2,.6,.42,S.blush,{on:p})}
  eyes(k,P,{...S,faceY:(S.faceY||0)+.1},X,Y,p); mouth(k,P,{...S,faceY:.15},X,Y,p); if(S.nose!==0)k.ball(X+2.25,Y+1.55,S.nose?.95:.6,S.nose?.85:.5,S.nose||S.skin,{z:5.3,d:.8}); return p;
}
function skirt(k,P,m,o={}){
  const a=(P.feet[0][0]+P.feet[1][0])*.18, w=o.wide||4.7, y=(o.y??-1.9)+P.b*.5; k.poly([[-2.9+P.lean*.6,-5.9+P.b],[3+P.lean*.6,-5.9+P.b],[w-.5+a,y-.6],[w-1.1+a,y],[-w+.9+a,y],[-w+.3+a,y-.6]],m,{z:.9,bevel:1.7,high:2.3}); if(o.hem)k.dye((u,v)=>v>y-1.05?o.hem:null,undefined);
}
const stripes=(k,a,b,f)=>k.dye((u,v)=>f(u,v)?a:b);

/* ---------- the wardrobe: 'on' in the comments below means which way the light falls on it is worked out for you ---------- */
const SKINS={
  /* ----- miners ----- */
  classic:{name:'Dusty',line:'The one who started it all.',group:'Miners',skin:skinOf('#f7c096'),shirt:cloth('#e2503f'),pants:cloth('#4569b8'),bib:1,glove:leather('#b98650'),boots:leather('#7a4b33'),blush:BLUSH,
    hairBack(k,P,X,Y){k.ball(X-3.1,Y+.2,1.9,2.6,hairy('#8a5230'),{z:2.8,d:2})},top(k,P){helmet(k,P,hard('#ffc531'))}},
  gus:{name:'Old Gus',line:'Forty years down here. Still no crystal.',group:'Miners',skin:skinOf('#f0b48c'),shirt:cloth('#b8433a'),pants:cloth('#7a5a3c'),glove:skinOf('#f0b48c'),boots:leather('#5b3a28'),nose:0,ear:0,brow:flatOf('#f3eee4'),
    wear(k,P,p){k.dye((u,v)=>((u*1.15+40)%2.1<.55)!==((v*1.15+40)%2.1<.55)?cloth('#8e2c30'):null,p);const x=P.lean*.7;for(const s of [-1.9,1.9])k.pill(x+s,-8.9+P.b,x+s*.95,-5+P.b,.48,.48,leather('#4a2f22'),{z:3});k.dye((u,v)=>v>-5.15+P.b?cloth('#7a5a3c'):null,p)},
    top(k,P){beard(k,P,hairy('#efe9de'));floppy(k,P,cloth('#8a5c38'),leather('#3f281e'))}},
  ruby:{name:'Ruby',line:'Fastest pick in the valley.',group:'Miners',skin:skinOf('#fbcba6'),shirt:cloth('#2fa39a'),pants:cloth('#c98b4e'),bib:1,glove:leather('#7a4b33'),boots:leather('#5c3a2c'),blush:BLUSH,freckles:flatOf('#d98a62'),lash:1,
    back(k,P){const [X,Y]=headAt(P),s=sag(P),m=hairy('#d3502c');k.pill(X-3.6,Y-1.4,X-6.3-Math.abs(s)*.5,Y+.4+s*1.2,1.9,2.1,m,{z:-1});k.pill(X-6.3-Math.abs(s)*.5,Y+.4+s*1.2,X-6.9-Math.abs(s),Y+3.8+(s<0?s*6:s),2.05,.7,m,{z:-1.1})},
    hairBack(k,P,X,Y){const m=hairy('#d3502c');k.ball(X-3.2,Y+.1,1.8,3,m,{z:2.9,d:2});k.pill(X-1.8,Y-2,X+.9,Y-2.1,1.35,1,m,{z:3.9});k.pill(X+1.2,Y-2.3,X+4,Y-1.6,1.1,.8,m,{z:3.8});k.ball(X-4.3,Y-1.3,.95,.95,cloth('#2fa39a'),{z:3.3})},top(k,P){helmet(k,P,hard('#f3efe6'),{rib:hard('#e2503f')})}},
  jo:{name:'Big Jo',line:'Carries two pickaxes, just in case.',group:'Miners',skin:skinOf('#8d5334'),shirt:cloth('#f28a1e'),sleeve:cloth('#4a5468'),pants:cloth('#39415a'),glove:leather('#e0a83a'),boots:leather('#6b4a35'),blush:skinOf('#a85a3c'),lash:1,earring:metal('#ffcf3f'),
    back(k,P){const [X,Y]=headAt(P),m=stuff('#3a2220',{grain:.75,gx:2.2,gy:2.2,spec:.2,gloss:6});k.ball(X-4.6,Y-3.6+sag(P,-.3),3.3,3.2,m,{z:-1.4});k.ball(X+4.6,Y-4.6+sag(P,-.3),2.7,2.7,m,{z:-1.8})},
    wear(k,P,p){const x=P.lean*.8,b=P.b;k.dye((u,v)=>Math.abs(v+6.1-b)<.55||Math.abs(Math.abs(u-x)-1.7)<.45&&v<-6.4+b?stuff('#f4f0c8',{spec:.5}):v>-4.7+b?cloth('#39415a'):Math.abs(u-x)<.22?cloth('#a84f12'):null,p)},
    hairBack(k,P,X,Y){k.ball(X-.25,Y-1.1,5,4.2,stuff('#3a2220',{grain:.75,gx:2.2,gy:2.2,spec:.2,gloss:6}),{z:2.9,d:2.8,clip:(u,v)=>v<Y-2.1+(u<X-2.4?2.6:0)})},top(k,P){const [X,Y]=headAt(P);k.ball(X+.1,Y-1.95,5.1,1.05,cloth('#e2503f'),{z:3,d:3.2});k.pill(X+2.6,Y-2.9,X+3.8,Y-2.9,1.35,1.4,DARKMETAL,{z:4.9});k.ball(X+4.05,Y-2.9,1.02,1.1,GLASS,{z:6.2,d:.7})}},
  fern:{name:'Doc Fern',line:'Geologist. Talks to rocks. They talk back.',group:'Miners',skin:skinOf('#f2bd93'),shirt:cloth('#b9a26a'),sleeve:cloth('#f1ece0'),pants:cloth('#6d7a4c'),glove:skinOf('#f2bd93'),boots:leather('#6b4a2e'),blush:BLUSH,lash:1,belt:leather('#4a2f22'),
    back(k,P){const [X,Y]=headAt(P),m=hairy('#2d2430');k.ball(X-2.6,Y-5,2.4,2.1,m,{z:0});k.pill(X-5.2,Y-6.3,X-.2,Y-3.6,.3,.3,cloth('#f2b632',0),{z:2.1})},
    wear(k,P,p){const x=P.lean*.8,b=P.b;for(const s of [-1.75,1.75]){k.slab(x+s-.95,-7.35+b,1.9,1.45,cloth('#a08a54'),{z:3.1,round:.25,bevel:.35});k.slab(x+s-.95,-7.35+b,1.9,.5,cloth('#8a7444'),{z:3.3,round:.2,bevel:.2})}},
    hairBack(k,P,X,Y){locks(k,P,hairy('#2d2430'))},small:1,top(k,P){specs(k,P,flatOf('#d8403c'))}},
  pearl:{name:'Granny Pearl',line:'Brought snacks. And dynamite.',group:'Miners',skin:skinOf('#f5c3a2'),shirt:knit('#8d5fb0'),pants:cloth('#5b6fa8'),glove:skinOf('#f5c3a2'),boots:leather('#6b3f46'),blush:BLUSH,wrist:knit('#c9a3e0'),brow:flatOf('#c9c4cf'),
    legs(k,P,S){legs(k,P,{...S,pants:cloth('#e9d9cf')});skirt(k,P,S.pants,{hem:null})},back(k,P){const [X,Y]=headAt(P);k.ball(X-1.8,Y-5.3,2.6,2.3,hairy('#d9d5df'),{z:0})},
    wear(k,P,p){const x=P.lean*.8,b=P.b;k.dye((u,v)=>Math.abs(u-x-.2)<.5?knit('#c9a3e0'):null,p);for(let n=0;n<5;n++)k.ball(x-1.9+n*1,-7.7+b+Math.sin(n/4*Math.PI)*.75,.46,.46,stuff('#fff4e6',{spec:1,gloss:12}),{z:3.8})},
    hairBack(k,P,X,Y){locks(k,P,hairy('#d9d5df'))},small:1,top(k,P){specs(k,P,flatOf('#e0a92e'))}},

  /* ----- holidays ----- */
  santa:{name:'Santa',line:'Coal is for the naughty. And for dynamite.',group:'Holidays',skin:skinOf('#f8bd9c'),shirt:cloth('#d8323a'),pants:cloth('#d8323a'),glove:cloth('#2f7a48'),wrist:FUR,boots:BLACKBOOT,cuff:FUR,nose:0,ear:0,blush:BLUSH,brow:flatOf('#ffffff'),belt:leather('#2c2530'),
    wear(k,P,p){const x=P.lean*.8;k.dye((u,v)=>Math.abs(u-x-.35)<.6&&v<-5.6+P.b?FUR:null,p)},
    top(k,P){beard(k,P,hairy('#fbf7f0'),{long:1.15});const [X,Y0]=headAt(P),Y=Y0+P.hat,m=cloth('#d8323a'),s=sag(P);k.ball(X-.2,Y-2.4,4.8,3.9,m,{z:2.6,d:3.2,clip:(u,v)=>v<Y-1.9});k.pill(X-.4,Y-4.9,X-4,Y-5.6-Math.max(0,-s)*1.6,2.5,1.7,m,{z:2.6});k.pill(X-4,Y-5.6-Math.max(0,-s)*1.6,X-6.3,Y-2.7+(s<0?s*4.6:s*.6),1.7,1,m,{z:2.5});k.ball(X-6.5,Y-1.7+(s<0?s*5.6:s*.6),1.45,1.4,FUR,{z:3.2});k.pill(X-4.3,Y-2.05,X+4.6,Y-2.15,1.3,1.25,FUR,{z:3.2})}},
  jingle:{name:'Jingle',line:'Toy maker by day, digger by night.',group:'Holidays',skin:skinOf('#fbcfae'),shirt:cloth('#2f9a57'),pants:cloth('#f3efe6'),glove:cloth('#d8323a'),boots:cloth('#2f9a57'),blush:BLUSH,freckles:flatOf('#d98a62'),lash:1,ear:0,belt:leather('#5a3a28'),
    legs(k,P,S){for(const n of [1,0]){const [x,y]=P.feet[n],z=n?-2.4:.2,p=k.pill((n?1.45:-1.4)+P.lean*.25,-4.9+P.b,x*.92,y-2.1,1.7,1.4,S.pants,{z});k.dye((u,v)=>(v+40)%1.7<.85?cloth('#d8323a',.05):null,p);shoe(k,x,y,S,z+.5);k.pill(x+1.7,y-1.4,x+2.9,y-2.4,.8,.5,S.boots,{z:z+1});k.ball(x+3,y-2.8,.55,.55,GOLDEN2,{z:z+1.6})}},
    wear(k,P,p){const x=P.lean*.9,b=P.b;for(let n=-2;n<3;n++)k.poly([[x+n*1.35-.75,-8.7+b],[x+n*1.35+.75,-8.7+b],[x+n*1.35,-6.8+b-Math.abs(n)*.2]],cloth('#d8323a'),{z:3-Math.abs(n)*.4,bevel:.5});k.ball(x+.1,-6.6+b,.5,.5,GOLDEN2,{z:3.7})},
    hairBack(k,P,X,Y){locks(k,P,hairy('#c9702c'));k.poly([[X-1.9,Y+.1],[X-6.2,Y-1.6],[X-2.7,Y+2.1]],skinOf('#fbcfae'),{z:4.9,bevel:.9})},
    top(k,P){const [X,Y0]=headAt(P),Y=Y0+P.hat,m=cloth('#2f9a57'),s=sag(P);braid(k,P,hairy('#c9702c'),cloth('#d8323a'),X-3.9,Y0+2.8);k.ball(X-.2,Y-2.5,4.7,3.6,m,{z:2.7,d:3.2,clip:(u,v)=>v<Y-2});k.pill(X-.6,Y-5,X-3.4,Y-7-Math.max(0,-s),2.2,1.3,m,{z:2.7});k.pill(X-3.4,Y-7-Math.max(0,-s),X-6.2,Y-6.1+s*.8,1.3,.55,m,{z:2.6});k.ball(X-6.7,Y-5.8+s,.8,.8,GOLDEN2,{z:3});k.pill(X-4.2,Y-2.1,X+4.5,Y-2.2,1.05,1,cloth('#d8323a'),{z:3.3})}},
  melt:{name:'Mr. Melt',line:'Please stay away from the lava.',group:'Holidays',skin:stuff('#eef4fb',{grain:.1,spec:.25,gloss:10}),shirt:stuff('#eef4fb',{grain:.1,spec:.25,gloss:10}),pants:stuff('#eef4fb',{grain:.1}),boots:stuff('#e2ebf6',{grain:.1}),sole:stuff('#cfdcec'),glove:cloth('#d8323a'),sleeve:leather('#6b4630'),ear:0,nose:0,blush:stuff('#f7cdd2'),
    wear(k,P,p){const x=P.lean*.7,b=P.b;k.ball(x,-5.4+b,3.95,3.7,this.shirt,{z:.4,d:3});for(let n=0;n<3;n++)k.ball(x+.9-n*.05,-7.3+b+n*1.7,.5,.5,stuff('#262230',{spec:.8}),{z:3.2-Math.abs(n-1)*-.1});},
    top(k,P){const [X,Y0]=headAt(P),Y=Y0+P.hat,s=sag(P),r=cloth('#d8323a'),h=stuff('#2c2836',{spec:.3,gloss:10,grain:.08});k.pill(X+2.1,Y0+1.35,X+6.3,Y0+1.75,.95,.18,stuff('#f28a2a',{spec:.3,grain:.2,gx:1,gy:3}),{z:4.8});
      k.pill(X-3.4,Y0+4.2,X+3.4,Y0+4.3,1.25,1.2,r,{z:3.6});k.pill(X-3.2,Y0+4.6,X-4.7-Math.abs(s),Y0+8+s*2.6,1.15,1.25,r,{z:4});k.dye((u,v)=>v>Y0+3&&v<Y0+9&&u<X+5&&((u*.9+v*.5+60)%2.6<.8)?cloth('#ffe9d6'):null,undefined);
      k.slab(X-3.2,Y-8.6,6.6,6.6,h,{z:2.4,round:.7,bevel:1,bend:.62});k.ball(X+.1,Y-2.4,5.6,1.1,h,{z:3,d:3.3});k.slab(X-3.15,Y-4.35,6.5,1.35,r,{z:3.2,round:.2,bevel:.4,bend:.62});k.ball(X+2.1,Y-4.4,.6,.6,stuff('#e8434a',{spec:.8}),{z:5.6});k.ball(X+1.2,Y-4.9,.95,.6,cloth('#2f9a57'),{z:5.3,a:-.5})}},
  crumbs:{name:'Crumbs',line:'Runs, runs, as fast as you can.',group:'Holidays',skin:stuff('#c07a3c',{grain:.3,gx:3,gy:3}),shirt:stuff('#c07a3c',{grain:.3,gx:3,gy:3}),pants:stuff('#c07a3c',{grain:.3,gx:3,gy:3}),glove:stuff('#c07a3c',{grain:.3,gx:3,gy:3}),boots:stuff('#b06c32',{grain:.3}),sole:stuff('#8e5226'),ear:0,nose:0,blush:stuff('#f08a84'),wrist:stuff('#fff6ec',{spec:.4}),cuff:stuff('#fff6ec',{spec:.4}),
    wear(k,P,p){const x=P.lean*.7,b=P.b;for(const [n,c] of [[0,'#e8434a'],[1,'#3fae5e']])k.ball(x+.5,-6.7+b+n*2.1,.85,.8,stuff(c,{spec:.9,gloss:14,grain:.2,gx:4,gy:4}),{z:3.1})},
    top(k,P){const [X,Y]=headAt(P),w=stuff('#fff6ec',{spec:.5,gloss:12});for(let n=0;n<9;n++){const a=Math.PI*(1.02+n/8*.92),q=n%2?4.05:4.5;k.ball(X+.1+Math.cos(a)*q,Y-.1+Math.sin(a)*(q-.35),.62,.62,w,{z:3.6+Math.sin(n/8*Math.PI)*.8})}
      k.pill(X-.2,Y-3.5,X+1.4,Y-3.3,.5,.45,w,{z:5.1});k.poly([[X-.5,Y+4.6],[X-2.6,Y+3.4],[X-2.6,Y+6]],stuff('#e8434a',{spec:.5}),{z:4.4,bevel:.7});k.poly([[X-.1,Y+4.6],[X+2,Y+3.4],[X+2,Y+6]],stuff('#e8434a',{spec:.5}),{z:4.4,bevel:.7});k.ball(X-.3,Y+4.65,.75,.75,stuff('#ff6f74',{spec:.7}),{z:4.9})}},
  dasher:{name:'Dasher',line:'Taking a break from flying.',group:'Holidays',skin:skinOf('#f7c096'),shirt:furry('#9a6238'),pants:furry('#9a6238'),glove:PAWS,boots:PAWS,blush:BLUSH,nose:stuff('#f0303a',{spec:1,gloss:9}),
    back(k,P){const [X,Y]=headAt(P),m=stuff('#d8b48a',{grain:.2,gx:1,gy:3});for(const s of [-1,1]){const x=X-.2+s*2.6;k.pill(x,Y-4,x+s*2.1,Y-8,.85,.7,m,{z:0});k.pill(x+s*1.1,Y-6,x+s*3.9,Y-6.7,.6,.4,m,{z:0});k.pill(x+s*2.1,Y-8,x+s*1.1,Y-10,.62,.38,m,{z:0});k.pill(x+s*2.1,Y-8,x+s*3.7,Y-9.7,.62,.38,m,{z:0})} k.ball(-3.4+P.lean*.4,-4.7+P.b,1.5,1.3,FUR,{z:-3})},
    wear(k,P,p){k.spot(P.lean*.7+.5,-5.6+P.b,2.05,2.5,furry('#e6c9a0'),{on:p})},head(k,P,S){const [X,Y]=headAt(P),m=furry('#9a6238');k.ball(X-4.9,Y-2.1+sag(P,-.8),2.1,1.05,m,{z:2,a:-.45});k.ball(X-4.9,Y-2.05+sag(P,-.8),1.3,.55,skinOf('#e8a79a'),{z:3,a:-.45,d:.6});k.ball(X+4.8,Y-2.8+sag(P,-.8),1.6,.95,m,{z:1,a:.5});hood(k,P,m,{S,trim:furry('#b87a48')})},
    top(k,P){const [X,Y]=headAt(P);k.pill(X-3.3,Y+4.4,X+3.2,Y+4.5,.85,.85,cloth('#d8323a'),{z:3.7});k.ball(X+.5,Y+5.3,.95,.95,GOLDEN2,{z:4.6});k.mark(X+.1,Y+5.6,X+.9,Y+5.6,.16,INKS)}},
  midnight:{name:'Midnight',line:'Ten, nine, eight...',group:'Holidays',skin:skinOf('#e8ac80'),shirt:stuff('#2b2a3a',{spec:.45,gloss:10,grain:.1}),pants:stuff('#2b2a3a',{spec:.2,grain:.1}),glove:stuff('#f7f4ee'),boots:stuff('#1f1d29',{spec:1,gloss:10}),blush:BLUSH,lash:1,
    wear(k,P,p){const x=P.lean*.8+.35,b=P.b;k.dye((u,v)=>{const w=1.55*(1-(v+8.9-b)/4.4);return v<-4.6+b&&Math.abs(u-x)<w?stuff('#f7f4ee',{grain:.05}):Math.abs(Math.abs(u-x)-w-.35)<.35&&v<-4.6+b?stuff('#f2b632',{spec:.9}):null},p);k.poly([[x,-7.6+b],[x-1.75,-8.5+b],[x-1.75,-6.7+b]],stuff('#f2b632',{spec:.8}),{z:3.6,bevel:.6});k.poly([[x,-7.6+b],[x+1.75,-8.5+b],[x+1.75,-6.7+b]],stuff('#f2b632',{spec:.8}),{z:3.6,bevel:.6});k.ball(x,-7.6+b,.55,.55,stuff('#ffd86a',{spec:.8}),{z:4.2})},
    hairBack(k,P,X,Y){locks(k,P,hairy('#5a2f63'),{long:.8})},
    top(k,P){const [X,Y0]=headAt(P),Y=Y0+P.hat,g=stuff('#f2b632',{spec:1,gloss:12});const star=(x,y,q,z)=>{const p=[];for(let n=0;n<10;n++){const a=n/10*TAU-Math.PI/2,l=n%2?q*.55:q;p.push([x+Math.cos(a)*l,y+Math.sin(a)*l])}return k.poly(p,g,{z,bevel:.45})};star(X+.8,Y0+.6,2.35,4.9);star(X+3.75,Y0+.6,2.05,4.7);for(const [x,q] of [[.8,1],[3.75,.88]]){k.spot(X+x,Y0+.65,1.05*q,1.05*q,WHITES);if(P.eyes==='shut')k.mark(X+x-.6,Y0+.75,X+x+.6,Y0+.75,.2,INKS);else k.spot(X+x+.15,Y0+.7,.55*q,.68*q,INKS)} k.pill(X-2.6,Y0+.3,X-.6,Y0+.3,.22,.22,g,{z:4.9});
      const c=[[X-1.1,Y-9.2],[X+3.1,Y-3.1],[X-3.7,Y-4]];const p=k.poly(c,stuff('#e8434a',{spec:.5}),{z:3.2,bevel:1.9,high:1.6});k.dye((u,v)=>((v*1.05+u*.45+60)%2.7<1.15)?stuff('#ffd86a',{spec:.8}):null,p);for(let n=0;n<6;n++)k.ball(X-3.7+n*1.36,Y-3.75+n*.17,.72,.62,stuff('#fff6ec'),{z:4.3});k.ball(X-1.1,Y-9.3,1.15,1.1,stuff('#fff0b8',{spec:.3,grain:.4,gx:3,gy:3}),{z:3.4})}},
  lion:{name:'Lucky Lion',line:'Drums, firecrackers and good fortune.',group:'Holidays',skin:skinOf('#f2bd93'),shirt:cloth('#d62f35'),pants:cloth('#d62f35'),glove:FUR,wrist:furry('#ffc531'),cuff:furry('#ffc531'),boots:furry('#f2a92c'),sole:furry('#b8432c'),blush:BLUSH,
    back(k,P){const s=sag(P);k.pill(-2.6+P.lean*.3,-4.6+P.b,-6.2,-6.4+P.b+s*1.2,1,.8,cloth('#d62f35'),{z:-4});k.ball(-6.8,-7+P.b+s*1.4,1.5,1.5,furry('#ffc531'),{z:-3.8})},
    wear(k,P,p){k.dye((u,v)=>{const q=(v*.95+40),r=Math.floor(q),x=u*.85+(r%2?.5:0)+40;return (q-r)>.62-Math.abs((x-Math.floor(x))-.5)*.9&&(q-r)<.95-Math.abs((x-Math.floor(x))-.5)*.6?stuff('#ffc531',{spec:.6}):null},p)},
    head(k,P,S){const [X,Y]=headAt(P),r=furry('#d62f35'),y=furry('#ffc531');k.ball(X-4.4,Y-4+sag(P,-.6),1.7,1.5,y,{z:2.4});k.ball(X+4.6,Y-4.2+sag(P,-.6),1.4,1.3,y,{z:1.2});hood(k,P,r,{S,trim:FUR});for(let n=0;n<7;n++){const a=Math.PI*(.12+n/6*.76);k.ball(X+.9+Math.cos(a)*4.3,Y+.8+Math.sin(a)*3.9,1.05,1.15,FUR,{z:4.2})}},
    top(k,P){const [X,Y0]=headAt(P),Y=Y0+P.hat*.3;for(const [x,q] of [[-1.35,1],[2.75,.88]]){k.ball(X+x,Y-4.3,1.95*q,1.8*q,FUR,{z:3.3,d:1.6});k.ball(X+x+.1,Y-4.2,1.45*q,1.35*q,stuff('#fffdf6',{spec:.6}),{z:4.4,d:1});k.spot(X+x+.4,Y-4.05,.68*q,.75*q,INKS);k.spot(X+x+.15,Y-4.4,.25,.25,GLINT)} k.ball(X+.75,Y-6.3,1.05,1.05,metal('#ffd86a'),{z:3.8});k.pill(X+.6,Y-6.9,X+.2,Y-9.2,.85,.3,stuff('#3fae5e',{spec:.6}),{z:2.6})}},
  hopper:{name:'Hopper',line:'Hid the eggs too well. Keeps digging.',group:'Holidays',skin:skinOf('#fbcfae'),shirt:furry('#e8b7d4'),pants:furry('#e8b7d4'),glove:FUR,boots:FUR,sole:furry('#d9c9d4'),blush:BLUSH,lash:1,nose:stuff('#f2829a',{spec:.5}),
    back(k,P){const [X,Y]=headAt(P),m=furry('#e8b7d4'),i=skinOf('#fbd9e4'),s=sag(P);for(const [x,q,z] of [[2.1,.25,-1],[-2.1,-.2,-.6]]){const tx=X+x+q*3+(s<0?0:-s*1.2),ty=Y-9.3+(s>0?s*1.4:s*-.2);k.pill(X+x,Y-3.6,tx,ty,1.45,1.15,m,{z});k.pill(X+x+.15,Y-4.6,tx+.05,ty+.5,.75,.55,i,{z:z+1.1,d:.5})} k.ball(-3.7+P.lean*.4,-4.4+P.b,1.7,1.65,FUR,{z:-3})},
    wear(k,P,p){k.spot(P.lean*.7+.5,-5.6+P.b,2.05,2.5,FUR,{on:p})},head(k,P,S){hood(k,P,furry('#e8b7d4'),{S,trim:FUR})}},
  jack:{name:'Jack',line:'Light\u2019s on. Somebody\u2019s home.',group:'Holidays',skin:stuff('#ef7f22'),shirt:cloth('#5d4a72'),pants:cloth('#4a3b2e'),glove:cloth('#c9a35c'),wrist:stuff('#e8c35a',{grain:.8,gx:4,gy:1}),cuff:stuff('#e8c35a',{grain:.8,gx:4,gy:1}),boots:leather('#3f2f2c'),
    wear(k,P,p){const x=P.lean*.7,b=P.b;k.slab(x+.6,-6.5+b,1.9,1.8,cloth('#c2603a'),{z:3.1,round:.2,bevel:.3,a:.12});for(const [a,c] of [[.45,-6.7],[2.5,-6.4],[.5,-4.7],[2.5,-4.6]])k.spot(x+a,c+b,.2,.2,flatOf('#f2d9a0'));k.pill(x-2.6,-8.5+b,x+3,-8.6+b,.95,.95,stuff('#e8c35a',{grain:.9,gx:4,gy:1.2}),{z:3})},
    head(k,P){const [X,Y]=headAt(P),m=stuff('#f08a24',{spec:.35,gloss:12,grain:.1});const ps=[];for(const n of [-2,2,-1,1,0])ps.push(k.ball(X+n*1.95,Y-.1,2.35-Math.abs(n)*.12,4.65-Math.abs(n)*.42,m,{z:3-Math.abs(n)*.75,d:2.6}));k.pill(X+.1,Y-4.2,X-.9,Y-6.4,.95,.7,stuff('#5f8a3a',{grain:.4,gx:4,gy:1}),{z:3.4});k.pill(X-.9,Y-6.4,X-2,Y-6.9,.7,.4,stuff('#5f8a3a',{grain:.4}),{z:3.4});k.ball(X-2.4,Y-4.7,1.6,.85,stuff('#4f9a4a',{grain:.2}),{z:4,a:-.35});
      const G=flatOf('#ffe45a'),H=flatOf('#fff7c4'),tri=(x,y,q,u,v)=>v<y+q*.75&&v>y-q&&Math.abs(u-x)<(v-y+q)*.62;k.dye((u,v)=>{const e=P.eyes==='shut'?.25:P.eyes==='wide'?1.7:1.35;if(P.eyes==='shut'?Math.abs(v-Y-.4)<.28&&(Math.abs(u-X-.4)<1.1||Math.abs(u-X-3.5)<.9):tri(X+.4,Y+.35,e,u,v)||tri(X+3.5,Y+.35,e*.86,u,v))return v>Y+.55?H:G;const x=(u-X-1.8)/2.9,m=Y+2.1+x*x*-.9;if(Math.abs(x)<1&&v>m&&v<m+1.55-Math.abs(x)*.5&&!(((u-X+30)%1.9<.62)&&v<m+.62)&&!(((u-X+31)%2.1<.55)&&v>m+.95))return v>m+.7?H:G;return null},ps)}},
  hazel:{name:'Hazel',line:'Lost her broom. Found a pickaxe.',group:'Holidays',skin:skinOf('#a8cf7e'),shirt:cloth('#6a3f94'),pants:cloth('#4a2d6b'),glove:cloth('#2f2638'),boots:leather('#33283f'),blush:skinOf('#8ab862'),lash:1,buckle:GOLDEN2,belt:leather('#2f2638'),
    legs(k,P,S){for(const n of [1,0]){const [x,y]=P.feet[n],z=n?-2.4:.2,p=k.pill((n?1.45:-1.4)+P.lean*.25,-4.9+P.b,x*.92,y-2.1,1.6,1.35,cloth('#f28a1e'),{z});k.dye((u,v)=>(v+40)%1.6<.8?cloth('#3a2a4a'):null,p);shoe(k,x,y,S,z+.5)}skirt(k,P,S.shirt,{y:-2.5,wide:4.9})},
    hairBack(k,P,X,Y){locks(k,P,hairy('#ef7a2c'),{long:1.6})},top(k,P){const [X,Y0]=headAt(P),Y=Y0+P.hat,m=cloth('#4a2d6b'),s=sag(P);k.pill(X+.1,Y-3,X-.6,Y-6.6,3.7,2.1,m,{z:2.8,d:.9});k.pill(X-.6,Y-6.6,X-2.4,Y-9.4,2.1,1.1,m,{z:2.9,d:.9});k.pill(X-2.4,Y-9.4,X-4.8,Y-9.9+s*1.2,1.1,.4,m,{z:3});const p=k.pill(X-.1,Y-3.6,X+.1,Y-2.8,3.55,3.85,m,{z:2.9,d:.92});k.dye((u,v)=>v>Y-3.7&&v<Y-2.3?cloth('#f28a1e'):null,p);k.slab(X+.7,Y-4,1.9,1.9,GOLDEN2,{z:6.1,round:.3,bevel:.4});k.spot(X+1.65,Y-3.05,.5,.5,cloth('#f28a1e'));k.ball(X+.3,Y-2,7.3,1.35,m,{z:3,d:3.3,a:-.05})}},
  bones:{name:'Bones',line:'Never left work. Not even once.',group:'Holidays',skin:stuff('#efe6d2',{spec:.4,gloss:10,grain:.1}),shirt:stuff('#2a2433'),pants:cloth('#574a5e'),glove:stuff('#efe6d2',{spec:.3}),boots:leather('#5b4636'),
    legs(k,P,S){for(const n of [1,0]){const [x,y]=P.feet[n],z=n?-2.4:.2;k.pill((n?1.35:-1.3)+P.lean*.25,-4.7+P.b,x*.92,y-2.1,.72,.66,S.skin,{z});k.ball(lerp(n?1.35:-1.3,x*.92,.5),lerp(-4.7+P.b,y-2.1,.5),.95,.8,S.skin,{z:z+.3});shoe(k,x,y,S,z+.5)}k.pill(-1.7+P.lean*.4,-4.6+P.b,1.8+P.lean*.4,-4.6+P.b,1.15,1.15,S.skin,{z:.6})},
    wear(k,P,p){const x=P.lean*.8+.3,b=P.b,m=this.skin;k.dye(()=>stuff('#241d2e'),p);k.pill(x,-8.6+b,x-.1,-4.4+b,.5,.5,m,{z:3.4});for(let n=0;n<3;n++)for(const s of [-1,1])k.pill(x,-8+b+n*1.3,x+s*(2.7-n*.25),-7.5+b+n*1.3,.44,.38,m,{z:3.3,z1:2.2})},sleeve:stuff('#efe6d2',{spec:.3}),
    head(k,P,S){const [X,Y]=headAt(P),m=S.skin;k.slab(X-1.9,Y+1.6,5.4,3.2,m,{z:2.9,round:1.2,bevel:1.2});const p=k.ball(X-.1,Y-.4,4.75,4.1,m,{z:2.7,d:2.8});const D=flatOf('#1d1522'),e=P.eyes==='wide'?1.25:1;for(const [x,q] of [[.75,1],[3.45,.86]]){k.spot(X+x,Y+.35,1.35*q*e,1.5*e,D);if(P.eyes!=='shut'){k.spot(X+x+.15,Y+.45,.5,.55,flatOf('#7df0ff'));k.spot(X+x+.05,Y+.3,.22,.22,GLINT)}} k.spot(X+2.25,Y+2,.42,.6,D);for(let n=0;n<5;n++)k.mark(X-.6+n*1,Y+3.1,X-.6+n*1,Y+4.2,.14,D);k.mark(X-1.1,Y+3.05,X+3.7,Y+3.05,.15,D)},
    top(k,P){helmet(k,P,stuff('#a86a3a',{spec:.5,gloss:14,grain:.5,gx:1.4,gy:1.4}))}},

  /* ----- animatronics ----- */
  will:{name:'Windup Will',line:'Tin toy, 1952. Batteries not included.',group:'Animatronics',skin:metal('#d9dee8'),shirt:stuff('#d9443c',{spec:1,gloss:18}),pants:stuff('#3f66b5',{spec:.9,gloss:18}),sleeve:metal('#c3cad8'),glove:stuff('#d9443c',{spec:1}),boots:stuff('#3a4a78',{spec:1,gloss:18}),sole:DARKMETAL,
    back(k,P){const y=-6.8+P.b,x=-3.4+P.lean*.6;k.pill(x,y,x-2.2,y,.55,.55,GREY,{z:-3});k.ring(x-3.1,y-1.45,1.15,.5,GOLDEN2,{z:-2.6,sx:.8});k.ring(x-3.1,y+1.45,1.15,.5,GOLDEN2,{z:-2.6,sx:.8})},
    wear(k,P,p){const x=P.lean*.7,b=P.b;k.slab(x-3.2,-8.9+b,6.6,5.2,this.shirt,{z:1.4,round:1.1,bevel:.9,bend:.5});k.slab(x-1.5,-7.7+b,3.6,2.5,metal('#f0e2b8'),{z:3.1,round:.5,bevel:.35});for(const s of [-1,1])for(const q of [0,1])k.ball(x+.2+s*2.6,-8.2+b+q*3.6,.33,.33,GOLDEN2,{z:3});k.ring(x+.3,-6.5+b,.75,.24,stuff('#d9443c'),{z:3.6});k.mark(x+.3,-6.5+b,x+.75,-6.9+b,.16,INKS)},
    head(k,P){const [X,Y]=headAt(P),m=metal('#d9dee8');k.slab(X-4.3,Y-3.7,8.9,7.4,m,{z:2.7,round:2.2,bevel:1.6,bend:.45});k.dye((u,v)=>v<Y-2.1?stuff('#3f66b5',{spec:.9,gloss:18}):null,undefined);k.ball(X-3.9,Y+.4,1.1,1.5,GOLDEN2,{z:4.4,d:.8});for(const [x,q] of [[.75,1],[3.35,.88]]){k.ball(X+x,Y+.2,1.4*q,1.45*q,stuff('#fff8e8',{spec:.8}),{z:4.9,d:.7});if(P.eyes==='shut')k.mark(X+x-.9*q,Y+.3,X+x+.9*q,Y+.3,.24,INKS);else{k.spot(X+x+.2,Y+.3,.68*q*(P.eyes==='wide'?.7:1),.8*q*(P.eyes==='wide'?.7:1),INKS);k.spot(X+x-.05,Y-.05,.25,.25,GLINT)}} if(P.angry){k.mark(X-.4,Y-1.7,X+1.8,Y-.9,.3,INKS);k.mark(X+2.7,Y-.9,X+4.5,Y-1.6,.28,INKS)} k.slab(X+.3,Y+2.05,3.6,1.15,DARKMETAL,{z:4.7,round:.35,bevel:.3});for(let n=0;n<4;n++)k.mark(X+.9+n*.8,Y+2.2,X+.9+n*.8,Y+3.05,.16,GOLDEN2);k.ball(X-.6,Y+1.7,.55,.5,stuff('#f08a84'),{z:4.9})},
    top(k,P){const [X,Y]=headAt(P);k.pill(X+.1,Y-3.5,X+.1,Y-6.2,.35,.3,GREY,{z:3});k.ball(X+.1,Y-6.7,.95,.95,stuff('#ff5a4a',{spec:1,gloss:9}),{z:3})}},
  moley:{name:'Moleworth',line:'Star of the 6 o\u2019clock show. Then the power went out.',group:'Animatronics',skin:furry('#7d5a48'),shirt:furry('#7d5a48'),pants:furry('#6d4c3c'),sleeve:furry('#7d5a48'),forearm:GREY,glove:metal('#e2b7a8'),boots:metal('#caa094'),sole:DARKMETAL,
    wear(k,P,p){const x=P.lean*.7+.4,b=P.b;k.spot(x,-5.7+b,2.2,2.6,furry('#c9a68a'),{on:p});k.mark(x,-8.3+b,x,-3.2+b,.16,INKS);for(const [u,v] of [[-1.9,-7.7],[2,-7.6]])k.ball(x+u,v+b,.42,.42,GREY,{z:3.2});k.poly([[x,-7.9+b],[x-1.9,-8.9+b],[x-1.9,-6.9+b]],stuff('#3f66b5',{spec:.3}),{z:3.6,bevel:.6});k.poly([[x,-7.9+b],[x+1.9,-8.9+b],[x+1.9,-6.9+b]],stuff('#3f66b5',{spec:.3}),{z:3.6,bevel:.6});k.ball(x,-7.9+b,.6,.6,GOLDEN2,{z:4.2})},
    front(k,P){for(const n of [0]){const [x,y]=P.hands[n];for(let q=0;q<3;q++)k.pill(x-.8+q*.8,y+1,x-1+q*1,y+2.5,.42,.14,metal('#f2ece0'),{z:4.6})}},
    head(k,P){const [X,Y]=headAt(P),m=furry('#7d5a48'),open=P.mouth==='smile'?.5:1.5;k.ball(X-3.2,Y-3.3,1.35,1.3,m,{z:2.4});k.ball(X-3.1,Y-3.2,.75,.7,skinOf('#e2a79a'),{z:3.4,d:.5});const p=k.ball(X-.3,Y-.3,4.8,4.3,m,{z:2.7,d:2.8});k.pill(X+.8,Y+2.9+open*.5,X+4.2,Y+2.6+open*.6,1.5,.95,furry('#b98f76'),{z:3.4});k.spot(X+2.9,Y+2.2+open*.35,2.2,.35+open*.4,flatOf('#2a1520'));for(let n=0;n<3;n++)k.spot(X+1.8+n*1.1,Y+2.35,.24,.38,WHITES);
      k.pill(X+1.2,Y+.9,X+4.9,Y+1.1,2,1.3,furry('#b98f76'),{z:4.2});k.mark(X-.4,Y-4.4,X+.2,Y-.6,.15,INKS,{on:p});k.mark(X-4.6,Y+.7,X-1.6,Y+1.1,.15,INKS,{on:p});for(let n=0;n<7;n++){const a=n/7*TAU;k.ball(X+5.8+Math.cos(a)*.95,Y+.85+Math.sin(a)*.95,.55,.55,skinOf('#f28a9a'),{z:6})}k.ball(X+5.8,Y+.85,.75,.75,skinOf('#f7a8b0'),{z:6.4});
      for(const [x,q] of [[.35,1],[3,.86]]){k.ring(X+x,Y-1.2,1.35*q,.42,DARKMETAL,{z:5.2});k.ball(X+x,Y-1.2,1.2*q,1.2*q,stuff(P.angry?'#ff3a2a':'#ffb02a',{spec:1,gloss:7}),{z:5,d:.6});if(P.eyes==='shut')k.spot(X+x,Y-1.2,1.15*q,1.15*q,DARKMETAL);else{k.spot(X+x+.15,Y-1.1,.42,.5,flatOf('#5a1a08'));k.spot(X+x-.25,Y-1.55,.28,.28,GLINT)}} k.pill(X-4.7,Y-1.5,X-1,Y-1.3,.5,.5,leather('#3a2622'),{z:3.9})},
    top(k,P){const [X,Y]=headAt(P);k.pill(X-1.6,Y-4.3,X-1.9,Y-6.2,.3,.25,GREY,{z:3});k.pill(X-1.9,Y-6.2,X-2.8,Y-6.8,.22,.18,GREY,{z:3})}},
  ticktock:{name:'Tick-Tock',line:'Hoots every ten seconds. Exactly.',group:'Animatronics',skin:metal('#c98a3a'),shirt:metal('#b87a30'),pants:metal('#8a5a26'),sleeve:metal('#a86c2a'),glove:metal('#e0b05a'),boots:metal('#e0b05a'),sole:DARKMETAL,
    back(k,P){const s=sag(P);for(let n=0;n<3;n++)k.ball(-3.4-n*.7+P.lean*.3,-3.4+P.b+n*.6+s*.8,1.6,.75,metal(n%2?'#8a5a26':'#c98a3a'),{z:-4+n*.1,a:-.5})},
    wear(k,P,p){const x=P.lean*.7+.35,b=P.b;k.ball(x-.35,-5.9+b,3.7,3.6,this.shirt,{z:.6,d:3});k.ball(x,-5.9+b,2.55,2.5,GOLDEN2,{z:2.4,d:1.4});k.ball(x,-5.9+b,2.1,2.05,stuff('#fff4dc',{spec:.3}),{z:3.2,d:.7});for(let n=0;n<12;n+=3){const a=n/12*TAU;k.spot(x+Math.sin(a)*1.55,-5.9+b-Math.cos(a)*1.5,.24,.24,INKS)}k.mark(x,-5.9+b,x+.1,-7.1+b,.17,INKS);k.mark(x,-5.9+b,x+.95,-5.5+b,.17,flatOf('#c23b3b'))},
    head(k,P){const [X,Y]=headAt(P),m=metal('#c98a3a');k.poly([[X-4.2,Y-1.6],[X-4.4,Y-6.2],[X-.6,Y-3.8]],m,{z:2.4,bevel:1.1});k.poly([[X+4.3,Y-1.8],[X+4.9,Y-6],[X+1.2,Y-3.8]],m,{z:2.2,bevel:1.1});k.ball(X-.1,Y,4.95,4.35,m,{z:2.7,d:2.8});for(let n=0;n<4;n++)k.ball(X-3.9+n*.25,Y+.4+n*1.05,1.1,.7,metal(n%2?'#8a5a26':'#a86c2a'),{z:3.9,a:.5});
      for(const [x,q,e] of [[.15,1,1],[3.35,.86,0]]){for(let n=0;n<10;n++){const a=n/10*TAU+.2;k.ball(X+x+Math.cos(a)*2.05*q,Y-.3+Math.sin(a)*2.05,.45,.45,GOLDEN2,{z:4.6+e})}k.ring(X+x,Y-.3,1.75*q,.5,GOLDEN2,{z:4.9+e});k.ball(X+x,Y-.3,1.5*q,1.5*q,stuff(P.angry?'#ff4a3a':'#7df0dc',{spec:1,gloss:8,warm:0}),{z:4.6+e,d:.7});if(P.eyes==='shut')k.spot(X+x,Y-.3,1.45*q,1.45*q,metal('#a86c2a'));else{k.spot(X+x+.15,Y-.2,.6*q*(P.eyes==='wide'?.6:1),.7*(P.eyes==='wide'?.6:1),INKS);k.spot(X+x-.3,Y-.75,.3,.3,GLINT)}}
      k.poly([[X+1.2,Y+1.2],[X+3.1,Y+1.2],[X+2.6,Y+3.4+(P.mouth==='smile'?0:.5)]],metal('#ffd86a'),{z:5,bevel:.8})},
    top(k,P){const [X,Y]=headAt(P);k.pill(X+.1,Y-4.2,X+.1,Y-5.4,.4,.4,GREY,{z:3});for(let n=0;n<8;n++){const a=n/8*TAU;k.ball(X+.1+Math.cos(a)*1.15,Y-6+Math.sin(a)*1.15*.5,.4,.4,GOLDEN2,{z:3.2+Math.sin(a)})}k.ball(X+.1,Y-6,1.05,.6,GOLDEN2,{z:3.4})}},
  waddles:{name:'Waddles',line:'Retired from the ice show. Slightly haunted.',group:'Animatronics',skin:stuff('#2f3a52',{spec:.8,gloss:14}),shirt:stuff('#2f3a52',{spec:.8,gloss:14}),pants:stuff('#2f3a52',{spec:.6}),sleeve:stuff('#2f3a52',{spec:.8}),forearm:GREY,glove:stuff('#2f3a52',{spec:.8}),boots:stuff('#f2912a',{spec:.7}),sole:stuff('#b8611c'),
    legs(k,P,S){for(const n of [1,0]){const [x,y]=P.feet[n],z=n?-2.4:.2;k.pill((n?1.4:-1.35)+P.lean*.25,-4.4+P.b,x*.92,y-1.5,.7,.62,GREY,{z});for(let q=-1;q<2;q++)k.pill(x-.6,y-.75,x+1.5+Math.abs(q)*-.3,y-.6+q*.1,.8,.72,S.boots,{z:z+.6+q*.2,clip:(u,v)=>v<y});}},
    wear(k,P,p){const x=P.lean*.7,b=P.b;k.ball(x,-5.8+b,3.85,3.85,this.shirt,{z:.5,d:3});k.ball(x+.7,-5.4+b,2.85,3.1,stuff('#eef2f8',{spec:.5}),{z:1.7,d:1.9});k.mark(x+.7,-8+b,x+.7,-2.6+b,.14,flatOf('#7a869e'));for(const v of [-6.6,-4.4])for(const u of [-.9,2.3])k.spot(x+u,v+b,.3,.3,GREY);k.poly([[x+.6,-8.2+b],[x-1.4,-9.2+b],[x-1.4,-7.2+b]],stuff('#d9443c',{spec:.4}),{z:3.8,bevel:.6});k.poly([[x+.6,-8.2+b],[x+2.6,-9.2+b],[x+2.6,-7.2+b]],stuff('#d9443c',{spec:.4}),{z:3.8,bevel:.6});k.ball(x+.6,-8.2+b,.6,.6,stuff('#ff7a6a',{spec:.6}),{z:4.4})},
    head(k,P,S){const [X,Y]=headAt(P);const p=k.ball(X-.1,Y-.1,4.85,4.5,S.skin,{z:2.7,d:2.9});k.dye((u,v)=>((u-X-1.1)/2.1)**2+((v-Y-.4)/2.6)**2<1||((u-X-3.6)/1.5)**2+((v-Y-.4)/2.4)**2<1||((u-X-2.2)/2.6)**2+((v-Y-2.4)/1.7)**2<1?stuff('#eef2f8',{spec:.4}):null,p);k.mark(X-4.4,Y-.6,X-1.3,Y-1.1,.14,flatOf('#11182a'),{on:p});for(const v of [-2.3,1.8])k.spot(X-2.9,Y+v,.33,.33,GREY,{on:p});
      for(const [x,q] of [[1,1],[3.55,.86]]){k.ball(X+x,Y+.1,1.15*q,1.3,stuff(P.angry?'#ff3a2a':'#141a28',{spec:1,gloss:9}),{z:5,d:.6});if(P.eyes==='shut')k.spot(X+x,Y+.1,1.1*q,1.25,stuff('#c4ccda'));else k.spot(X+x+.1,Y+.15,.52*q,.6,flatOf(P.angry?'#fff0b0':'#5fe6ff'))}
      const o=P.mouth==='smile'?.25:1.1;k.poly([[X+1.5,Y+2.2+o],[X+5.6,Y+2+o*1.3],[X+2,Y+3.3+o]],stuff('#d9741c',{spec:.4}),{z:4.8,bevel:.6});k.poly([[X+1.1,Y+1.4],[X+6.3,Y+2.1],[X+1.4,Y+2.9]],stuff('#f7a23a',{spec:.8}),{z:5.2,bevel:.8})},
    top(k,P){const [X,Y]=headAt(P);k.pill(X-1.2,Y-4.3,X-1.2,Y-5.2,.28,.28,GREY,{z:3});k.ball(X-1.2,Y-5.7,.6,.6,stuff('#ff5a4a',{spec:1}),{z:3})}},
  patches:{name:'Patches',line:'Half fur, half screws, all cat.',group:'Animatronics',skin:furry('#6f8fb0'),shirt:furry('#6f8fb0'),pants:furry('#6f8fb0'),sleeve:furry('#6f8fb0'),forearm:GREY,glove:furry('#dfe6ee'),boots:furry('#dfe6ee'),sole:DARKMETAL,
    back(k,P){const s=sag(P),q=[[-2.8,-3.8],[-5,-3.5],[-6.6,-5.2],[-6.4,-7.6]];for(let n=0;n<3;n++)k.pill(q[n][0]+P.lean*.3,q[n][1]+P.b+s*n*.6,q[n+1][0],q[n+1][1]+P.b+s*(n+1)*.6,.8,.75,n===1?GREY:furry('#6f8fb0'),{z:-4})},
    wear(k,P,p){const x=P.lean*.7+.4,b=P.b;k.spot(x,-5.5+b,2.1,2.5,furry('#dfe6ee'),{on:p});k.slab(x-2.6,-6.6+b,1.7,1.7,cloth('#c2603a'),{z:2.5,round:.2,bevel:.3,a:-.15});k.pill(x-3.3,-8.4+b,x+2.8,-8.5+b,.7,.7,leather('#d9443c'),{z:3.4});k.ball(x+.3,-7.7+b,.95,.95,GOLDEN2,{z:4.2});k.mark(x-.1,-7.5+b,x+.7,-7.5+b,.15,INKS)},
    head(k,P){const [X,Y]=headAt(P),m=furry('#6f8fb0'),w=furry('#dfe6ee');k.poly([[X-4.3,Y-1.4],[X-4.1,Y-6.6],[X-.4,Y-3.6]],m,{z:2.6,bevel:1.2});k.poly([[X-3.5,Y-2.4],[X-3.5,Y-5.3],[X-1.6,Y-3.7]],skinOf('#e8a0a8'),{z:3.8,bevel:.6});k.pill(X+4,Y-2.4,X+4.4,Y-5.9,.55,.35,GREY,{z:2.4});k.pill(X+4.4,Y-5.9,X+1.6,Y-3.8,.35,.5,GREY,{z:2.4});k.pill(X+4.2,Y-4,X+2.9,Y-4.6,.3,.3,GREY,{z:2.2});
      const p=k.ball(X-.1,Y,4.8,4.25,m,{z:2.7,d:2.8});k.dye((u,v)=>u>X+2.35+Math.sin(v*2.2)*.35&&v<Y+.9+Math.sin(u*2)*.3?GREY:null,p);k.mark(X+2.35,Y-4,X+2.4,Y+.8,.17,INKS,{on:p});for(let n=0;n<3;n++)k.mark(X+1.9,Y-3.2+n*1.1,X+2.9,Y-3.1+n*1.1,.13,flatOf('#f2d9a0'),{on:p});k.ball(X+1.5,Y+2.35,1.35,1.05,w,{z:4.6,d:1});k.ball(X+3.3,Y+2.35,1.2,1,w,{z:4.5,d:1});k.ball(X+2.4,Y+1.55,.62,.45,stuff('#f2829a',{spec:.8}),{z:5.6});
      if(P.eyes==='shut')k.mark(X-.1,Y+.3,X+1.3,Y+.3,.2,INKS);else{k.spot(X+.6,Y+.1,.95,1.2,flatOf('#e8f25a'));k.spot(X+.7,Y+.1,P.eyes==='wide'?.6:.28,1,INKS);k.spot(X+.35,Y-.4,.25,.28,GLINT)} k.ring(X+3.6,Y+.05,1,.35,DARKMETAL,{z:4.9});k.ball(X+3.6,Y+.05,.85,.85,stuff('#ff3a2a',{spec:1,gloss:7}),{z:5,d:.4});for(const s of [-1,1])k.mark(X+.2,Y+2.5,X-1.8,Y+2.2+s*.5,.12,WHITES);if(P.angry)k.mark(X-.6,Y-1.6,X+1.5,Y-.8,.28,INKS);if(P.mouth!=='smile')k.spot(X+2.4,Y+3.6,.7,.7,LIPS)}},

  /* ----- just for fun ----- */
  rex:{name:'Rex',line:'Extinct? Never heard of it.',group:'Just for fun',skin:skinOf('#f7c096'),shirt:cloth('#5fb04e'),pants:cloth('#5fb04e'),glove:cloth('#5fb04e'),boots:cloth('#4f9a44'),sole:cloth('#f3e6c0'),blush:BLUSH,
    back(k,P){const s=sag(P),m=cloth('#5fb04e'),t=cloth('#f2a23a');k.pill(-1.8+P.lean*.3,-4+P.b,-5,-2.4+P.b*.5+s*.7,2.3,1.4,m,{z:-3.4});k.pill(-5,-2.4+P.b*.5+s*.7,-8,-2.9+s*1.5,1.4,.4,m,{z:-3.5});for(const [x,y] of [[-3.6,-6.2],[-5.3,-4.4],[-7,-3.8]])k.poly([[x-.9,y+1.1+P.b*.6+s*.5],[x-.2,y-.9+P.b*.6+s*.5],[x+.9,y+.9+P.b*.6+s*.5]],t,{z:-2.6,bevel:.5});const [X,Y]=headAt(P);for(let n=0;n<4;n++){const a=Math.PI*(1.0+n*.155);k.poly([[X-.3+Math.cos(a-.17)*5,Y-.2+Math.sin(a-.17)*4.6],[X-.3+Math.cos(a)*7.4,Y-.2+Math.sin(a)*6.9],[X-.3+Math.cos(a+.17)*5,Y-.2+Math.sin(a+.17)*4.6]],t,{z:.6,bevel:.6})}},
    wear(k,P,p){k.dye((u,v)=>((u-P.lean*.7-.6)/2.1)**2+((v+5.6-P.b)/2.7)**2<1?(v+40)%1.15<.25?cloth('#d9c48a'):cloth('#f3e6c0'):null,p)},
    head(k,P,S){const [X,Y]=headAt(P);hood(k,P,cloth('#5fb04e'),{S});for(let n=0;n<6;n++){const a=Math.PI*(1.12+n/5*.76);k.poly([[X+.9+Math.cos(a-.12)*3.9,Y+.65+Math.sin(a-.12)*3.9],[X+.9+Math.cos(a)*2.7,Y+.65+Math.sin(a)*2.75],[X+.9+Math.cos(a+.12)*3.9,Y+.65+Math.sin(a+.12)*3.9]],stuff('#fffaf0'),{z:4.9,bevel:.35})}for(const [x,q] of [[-1.3,1],[2.9,.85]]){k.ball(X+x,Y-4.4,1.35*q,1.3*q,stuff('#fffdf6',{spec:.6}),{z:3.5,d:1});k.spot(X+x+.35,Y-4.3,.55*q,.7*q,INKS)}}},
  shadow:{name:'Shadow',line:'You never saw this one coming.',group:'Just for fun',skin:skinOf('#f2bd93'),shirt:cloth('#33384f'),pants:cloth('#2b2f44'),glove:cloth('#20232f'),boots:cloth('#20232f'),sole:cloth('#15171f'),wrist:cloth('#c23b3b'),belt:cloth('#c23b3b'),buckle:cloth('#a02c30'),nose:0,ear:0,
    back(k,P){const [X,Y]=headAt(P),s=sag(P),r=cloth('#d9443c');k.pill(X-4.2,Y-1.6,X-7.2-Math.abs(s),Y-1+s*1.4,.95,.75,r,{z:1});k.pill(X-4.2,Y-1.3,X-6.6-Math.abs(s),Y+1.4+s*2,.9,.6,r,{z:.8});k.pill(X-6.2,Y+7.6+P.b*.4,X+1,Y-3.8,.5,.42,DARKMETAL,{z:-4});k.slab(X-7.6,Y+5.6,3,.7,GOLDEN2,{z:-3.6,a:-1,round:.2,bevel:.3})},
    wear(k,P,p){const x=P.lean*.8;k.mark(x-1.9,-8.8+P.b,x+1,-5.6+P.b,.2,cloth('#20232f'),{on:p});k.mark(x+2.3,-8.8+P.b,x+.6,-7+P.b,.2,cloth('#20232f'),{on:p})},
    head(k,P,S){const [X,Y]=headAt(P),m=cloth('#33384f'),p=k.ball(X,Y,4.8,4.4,m,{z:2.7,d:2.8});k.dye((u,v)=>Math.abs(v-Y-.35)<1.45&&u>X-1.6?S.skin:null,p);eyes(k,P,{...S,brow:INKS},X,Y,p);k.ball(X+.1,Y-2.15,5,1.05,cloth('#d9443c'),{z:3,d:3});k.slab(X+.9,Y-3,2.9,1.5,metal('#c3cad8'),{z:5.7,round:.3,bevel:.35})}},
  queen:{name:'Her Majesty',line:'These rocks are all hers.',group:'Just for fun',skin:skinOf('#c98a5e'),shirt:stuff('#7a3fa8',{spec:.3,grain:.08}),pants:stuff('#7a3fa8',{spec:.3}),glove:stuff('#f7f4ee'),boots:stuff('#c23b6b',{spec:.6}),blush:skinOf('#d9785a'),lash:1,earring:stuff('#fff4e6',{spec:1}),
    legs(k,P,S){legs(k,P,{...S,pants:cloth('#f1e3e8')});skirt(k,P,stuff('#7a3fa8',{spec:.3,grain:.08}),{wide:5.2,y:-1.7})},
    back(k,P){const s=sag(P),m=cloth('#c2283f');k.poly([[-3.4+P.lean,-8.8+P.b],[2.8+P.lean,-8.8+P.b],[2.6,-1.8+P.b*.4],[-6.4-Math.abs(s)*1.6,-1.6+s*(s<0?4.5:.8)]],m,{z:-6,bevel:1.6})},
    wear(k,P,p){const x=P.lean*.9+.2,b=P.b;for(let n=0;n<7;n++)k.ball(x-3+n*1,-8.6+b+Math.sin(n/6*Math.PI)*.9,.9,.85,FUR,{z:2.9+Math.sin(n/6*Math.PI)*.7});k.ball(x+.1,-7+b,.65,.65,stuff('#5fe6d4',{spec:1,gloss:8}),{z:3.9});k.dye((u,v)=>Math.abs(u-x)<.5&&v>-6.3+b?stuff('#ffd86a',{spec:.6}):null,p)},
    hairBack(k,P,X,Y){const m=stuff('#3a2230',{grain:.5,gx:2,gy:2,spec:.35,gloss:9});locks(k,P,m,{long:1.4});for(let n=0;n<3;n++)k.ball(X-4.2-n*.15,Y+.4+n*1.9,1.6,1.4,m,{z:3-n*.2})},
    top(k,P){const [X,Y0]=headAt(P),Y=Y0+P.hat,g=metal('#ffcf3f');for(let n=0;n<5;n++){const a=n/4,x=X-3.7+a*7.8,y=Y-3.1-Math.sin(a*Math.PI)*.6;k.poly([[x-1.1,y],[x,y-3.4-(n===2?.9:0)],[x+1.1,y]],g,{z:4-Math.abs(n-2)*.6,bevel:.6});k.ball(x,y-3.5-(n===2?.9:0),.55,.55,stuff(['#ff5a6e','#5fe6d4','#ff5a6e','#5fe6d4','#ff5a6e'][n],{spec:1}),{z:4.6-Math.abs(n-2)*.5})}k.pill(X-3.8,Y-2.7,X+4.2,Y-2.7,.95,.95,g,{z:4.2});for(let n=0;n<3;n++)k.ball(X-1.6+n*2.2,Y-2.7,.55,.55,stuff(n%2?'#5fe6d4':'#ff5a6e',{spec:1}),{z:5})}},
  spike:{name:'Spike',line:'Free hugs. No takers so far.',group:'Just for fun',skin:stuff('#58a65c'),shirt:stuff('#58a65c'),pants:stuff('#c2673c',{grain:.15}),glove:stuff('#58a65c'),boots:stuff('#a8522e',{grain:.15}),sole:stuff('#7a3a22'),blush:stuff('#f08a84'),nose:0,ear:0,
    legs(k,P,S){for(const n of [1,0]){const [x,y]=P.feet[n];k.pill((n?1.4:-1.35),-3.6+P.b,x*.92,y-1.9,1.2,1.1,S.boots,{z:n?-2.4:.2});shoe(k,x,y,S,n?-1.9:.7)}const b=P.b,q=P.lean*.4;k.poly([[-3.6+q,-5.8+b],[3.8+q,-5.8+b],[3+q,-2.3+b],[-2.8+q,-2.3+b]],S.pants,{z:2.2,bevel:1.5,high:2});k.slab(-4.1+q,-6.7+b,8.4,1.6,stuff('#d9804e',{grain:.12}),{z:3.2,round:.5,bevel:.6})},
    wear(k,P,p){this.ribs(k,p)},ribs(k,p){k.dye((u,v)=>{const q=(u+40.35)%1.75;return q<.42?stuff('#3f8a48'):null},p);k.dye((u,v)=>{const a=Math.floor((u+40)/1.75),y=(v*.8+a*.5+40)%1.6;return Math.abs((u+40)%1.75-1.1)<.2&&y<.28?stuff('#f4ffd8',{flat:1,ramp:[hex('#f4ffd8')]}):null},p)},
    head(k,P,S){const [X,Y]=headAt(P);const p=k.pill(X,Y-1.4,X,Y+.6,4.55,4.6,S.skin,{z:2.5,d:.62});this.ribs(k,p);k.spot(X-.4,Y+2.05,.85,.5,S.blush);k.spot(X+4,Y+2,.6,.4,S.blush);eyes(k,P,S,X,Y,p);mouth(k,P,S,X,Y,p)},
    top(k,P){const [X,Y0]=headAt(P),Y=Y0+P.hat*.4;for(let n=0;n<6;n++){const a=n/6*TAU+.3;k.ball(X+Math.cos(a)*1.55,Y-6.4+Math.sin(a)*1.05,1.15,.95,stuff('#ff7fb0',{spec:.3}),{z:3.4+Math.sin(a),a})}k.ball(X,Y-6.4,.85,.75,stuff('#ffe066',{grain:.4}),{z:4.9})}},
  nova:{name:'Nova',line:'Took a wrong turn at the moon.',group:'Just for fun',skin:skinOf('#a86c48'),shirt:stuff('#e9edf4',{spec:.35,gloss:12,grain:.06}),pants:stuff('#e9edf4',{spec:.3,grain:.06}),sleeve:stuff('#e9edf4',{spec:.35,grain:.06}),glove:stuff('#f28a2a',{spec:.4}),wrist:stuff('#f28a2a',{spec:.4}),boots:stuff('#c4ccda',{spec:.4}),sole:DARKMETAL,cuff:stuff('#f28a2a',{spec:.4}),blush:skinOf('#c9785a'),lash:1,
    back(k,P){k.slab(-5.4+P.lean*.7,-9.4+P.b,4,6.2,stuff('#aeb8c8',{spec:.5}),{z:-5,round:1,bevel:1});k.slab(-5.2+P.lean*.7,-8.4+P.b,2,1.1,stuff('#f28a2a'),{z:-3.8,round:.3,bevel:.3})},
    wear(k,P,p){const x=P.lean*.7+.4,b=P.b;k.slab(x-1.7,-7.2+b,3.6,2.3,stuff('#7d889c',{spec:.4}),{z:3,round:.4,bevel:.4});k.ball(x-.9,-6.5+b,.45,.45,stuff('#ff5a4a',{spec:.8}),{z:3.6});k.ball(x+.2,-6.5+b,.45,.45,stuff('#7ef29a',{spec:.8}),{z:3.6});k.slab(x-1.2,-5.7+b,2.6,.45,flatOf('#8df0ff'),{z:3.7});},
    head(k,P,S){const [X,Y]=headAt(P),w=stuff('#eef1f6',{spec:.7,gloss:16});k.ball(X-.2,Y-.3,5.7,5.25,w,{z:1.9,d:3.3});k.ball(X+1,Y+.35,4.15,3.65,stuff('#26304a',{spec:.2}),{z:3.8,d:1.2});const p=k.ball(X+1.1,Y+.65,3.65,3.25,S.skin,{z:4,d:1.4});k.ball(X-.2,Y-1.6,3.4,1.9,hairy('#2c1c22'),{z:4.3,d:1.3,a:-.25});k.ball(X+3,Y-1.9,1.9,1.1,hairy('#2c1c22'),{z:4.2,d:1.1,a:.3});k.spot(X-.5,Y+2.05,.8,.45,S.blush,{on:p});eyes(k,P,{...S,faceY:.1},X,Y,p);mouth(k,P,{...S,faceY:.1},X,Y,p);k.ball(X+2.25,Y+1.55,.58,.48,S.skin,{z:5.2,d:.7});k.ring(X+1,Y+.35,4.2,.6,stuff('#c4ccda',{spec:.9}),{z:4.4});
      k.ball(X+1.4,Y-4.2,4.3,1.55,stuff('#ffb03a',{spec:1,gloss:10}),{z:3.6,d:2.4,a:.1});k.ball(X-4.7,Y+.5,1.2,1.7,stuff('#f28a2a',{spec:.5}),{z:3.4});k.mark(X-1.4,Y+3.3,X-3,Y+3.1,.2,GLINT)}},
  dan:{name:'Deep Dan',line:'Wrong kind of deep. Right kind of brave.',group:'Just for fun',skin:skinOf('#f7c096'),shirt:cloth('#a8996e'),pants:cloth('#a8996e'),glove:leather('#6b4a2e'),wrist:leather('#4a3426'),boots:metal('#8a6a3a'),sole:DARKMETAL,belt:leather('#4a3426'),
    back(k,P){const [X,Y]=headAt(P),s=sag(P),m=stuff('#3a4252',{spec:.4,grain:.5,gx:.6,gy:4});k.pill(X-3,Y-3.4,X-6.6,Y-5.6+s,.75,.75,m,{z:-1});k.pill(X-6.6,Y-5.6+s,X-8,Y-1.6+s*.6,.75,.75,m,{z:-1.1});k.pill(X-8,Y-1.6+s*.6,X-5,Y+3.4,.75,.75,m,{z:-1.2})},
    head(k,P,S){const [X,Y]=headAt(P),m=metal('#c98a3a',.12),d=metal('#8a5a26'),y=-8.1+P.b;k.ball(P.lean*.9+.2,y+.2,4.2,1.5,m,{z:2,d:2.6});for(let n=0;n<5;n++)k.ball(P.lean*.9-3+n*1.6,y+.35+Math.sin(n/4*Math.PI)*.7,.42,.42,GOLDEN2,{z:4.2});k.ball(X-.1,Y-.4,5.35,5,m,{z:2.4,d:3.4});k.dye((u,v)=>Math.abs(v-Y+3.2)<.2?d:null,undefined);
      k.ball(X+2,Y+.15,3.15,3.05,stuff('#22405a',{spec:.2}),{z:4.9,d:.7});const p=k.ball(X+2,Y+.35,2.75,2.65,S.skin,{z:5,d:.8});const o={...S,faceX:.05,faceY:-.35};eyes(k,P,o,X-.15,Y,p);mouth(k,P,{...S,faceX:-.2,faceY:-.75},X,Y,p);k.ring(X+2,Y+.15,3,.72,d,{z:5.4});for(let n=0;n<8;n++){const a=n/8*TAU+.4;k.ball(X+2+Math.cos(a)*3,Y+.15+Math.sin(a)*3,.38,.38,GOLDEN2,{z:6.1})}k.mark(X+.3,Y+1.2,X+1.9,Y-1.5,.2,GLINT);k.ring(X-3.6,Y+.1,1.35,.5,d,{z:4.2,sx:.62});k.ball(X-3.6,Y+.1,.8,1.2,stuff('#5f9ab8',{spec:1}),{z:4,d:.5});k.pill(X-.2,Y-5,X-.2,Y-6.1,1,.85,d,{z:3.2});k.ring(X-.2,Y-6.7,.8,.3,GOLDEN2,{z:3.4,sx:1.2})}}
};

/* ---------- putting it together ---------- */
const FIG={w:24,h:28,x:12,y:26};                // the size of a figure's picture, and where its feet are in it
function burglar(k,P){                          // a mask and a striped shirt, over whatever you wear
  const [X,Y]=headAt(P), m=stuff('#2a2230',{spec:.2}); k.slab(X-4.6,Y-.75,9.5,2.5,m,{z:5.1,round:.9,bevel:.5,bend:.4});
  for(const [x,q] of [[.95,1],[3.5,.88]]){k.spot(X+x,Y+.45,.95*q,.8,WHITES);if(P.eyes!=='shut')k.spot(X+x+.15,Y+.5,.42,.55,INKS)}
}
function model(skin,pose,{flip=false,bare=false,angry=false,thief=false,r}={}){       // bare: without the arm close to you, which then holds a tool
  const S0=SKINS[skin]||SKINS.classic, S=thief?{...S0,sleeve:cloth('#f4efe6')}:S0, P=angry?{...POSES[pose],angry:true}:POSES[pose];
  return clay(FIG.w,FIG.h,FIG.x,FIG.y,k=>{
    if(S.back)S.back(k,P); arm(k,P,S,1); if(S.legs)S.legs(k,P,S);else legs(k,P,S); const p=trunk2(k,P,S); if(thief)k.dye((u,v)=>v<-3.4+P.b&&v>-9.6+P.b?((v+40)%1.7<.85?cloth('#2f2636'):cloth('#f4efe6')):null,p);
    if(S.head)S.head(k,P,S);else skull(k,P,S); if(S.top)S.top(k,P,S); if(thief)burglar(k,P); if(!bare)arm(k,P,S,0); if(S.front&&!bare)S.front(k,P,S);
  },{flip,r,keep:true});
}
const modelAt=(r,...a)=>{const was=[faceR,F2];faceR=r;F2=FACES[r];try{return model(...a)}finally{[faceR,F2]=was}};           // the same miner with bigger or smaller pixels
/* the arm that swings the pickaxe: drawn pointing right, turned while you dig */
const reach2=skin=>{const S=SKINS[skin]||SKINS.classic;return clay(10,5,1.8,2.5,k=>{k.pill(0,0,2.5,.15,1.4,1.2,S.sleeve||S.shirt);k.pill(2.4,.15,4.6,0,1.2,1.05,S.forearm||S.sleeve||S.shirt,{z:.1});if(S.wrist)k.pill(3.7,0,4.3,0,1.35,1.35,S.wrist,{z:.2});k.ball(5.3,0,1.45,1.4,S.glove,{z:.5})})};

/* ---------- who is who: the same figure in the colours of a ghost, a pursuer or gold ---------- */
let wear='classic'; try{const s=localStorage.getItem('ten-second-mine-skin');if(SKINS[s])wear=s}catch{}
const CAST={ghost:[ramp('#0d3f5c #1a6f94 #37a9cf #74d8f0 #b8f5ff #ffffff'),{push:1.15,lift:.09}],mad:[ramp('#4a0b24 #93203c #dc474f #ff8d82 #ffc9c0 #fff4f0'),{push:1.1,lift:.1}],gold:[ramp('#5f3207 #a5660f #e39a22 #ffcd45 #ffeaa2 #ffffff'),{push:1.1,lift:.06}]};
const FIGS=new Map(), ARMS=new Map(), DARKS=new Map();
function fig(set,pose,flip=false,bare=false,skin=wear){
  if(!SKINS[skin])skin='classic'; const key=skin+set+pose+(flip?1:0)+(bare?1:0); let c=FIGS.get(key); if(c)return c;
  if(set==='you')c=model(skin,pose,{flip,bare}); else if(set==='thief')c=model(skin,pose,{flip,bare,thief:true}); else{const from=set==='mad'?model(skin,pose,{flip,bare,angry:true}):fig('you',pose,flip,bare,skin);c=recast(from,...CAST[set]);if(set==='ghost')delete from.px}
  FIGS.set(key,c); return c;
}
function armOf(set,skin=wear){const key=skin+set;let c=ARMS.get(key);if(!c){c=reach2(skin);if(CAST[set])c=recast(c,...CAST[set]);ARMS.set(key,c)}return c}
const darkOf=c=>{let d=DARKS.get(c);if(!d)DARKS.set(c,d=shade2(c));return d};                        // its shadow
/* faces for the race bar and the menus */
const MUGS=new Map(), mug=(set,skin=wear)=>{const key=skin+set;let c=MUGS.get(key);if(!c){const[k,g]=mk(18,16);g.drawImage(fig(set,'idle',false,false,skin),3,4,18,16,0,0,18,16);MUGS.set(key,c=k)}return c};
/* everything the chosen miner will need, made one at a time while there's nothing better to do */
let sewing=[]; const outfit=(set,skin)=>[false,true].flatMap(bare=>Object.keys(POSES).flatMap(pose=>[false,true].map(flip=>[set,pose,flip,bare,skin])));
const sew=()=>{sewing=['you','ghost','mad'].flatMap(set=>outfit(set,wear))}, stitch=()=>{while(sewing.length){const[set,pose,flip,bare,skin]=sewing.shift();if(FIGS.has(skin+set+pose+(flip?1:0)+(bare?1:0)))continue;const c=fig(set,pose,flip,bare,skin);if(set==='you'&&!bare)darkOf(c);return true}return false}; sew();
