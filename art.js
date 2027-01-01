/* Me, Myself & Mine: everything you see.
   The world is painted in art units, 16 to a block, on a canvas twice as fine as that (see clay.js), lit, and then scaled up in whole pixels.
   It should look like a 16-bit game: six tones per material, hard edges, light that falls off in steps.
   The rock has thickness: its front is the picture you dig through, and behind the edges the same outline is drawn again, a little smaller
   and higher each time, back to the far wall. That's all the depth there is: the rules stay flat. Text goes on top at full resolution. */

/* ---------- the rock: a pattern for every kind, worked out once, one block at a time ---------- */
/* PW is how many columns are painted at a time, starting at BASE. In the normal mine that's all of it. WP is screen units per art unit of the world */
let PW=COLS, BASE=0, CA=0, CB=COLS-1, WP=LP;
const PB=U*R, FULL=0xff000000, pack=c=>(FULL|(c[2]&255)<<16|(c[1]&255)<<8|c[0]&255)>>>0;      // real pixels in a block
let MW=PW*PB, MH=ROWS*PB;                     // and across what's painted, and down it
const OUT={d:hex('#26101a'),s:hex('#121020'),h:hex('#0a0818'),b:hex('#040308')};
const LEVELS=5, lutOf=(rm,k=1,add=[0,0,0])=>Uint32Array.from({length:LEVELS+1},(_,i)=>{const t=i/LEVELS*(rm.length-1),a=Math.min(rm.length-2,Math.floor(t));return pack(mix(rm[a],rm[a+1],t-a).map((v,j)=>clamp(v*k+add[j],0,255)))});
const LUT={}, TINT={}, SIDE={}, DEEPER={}, tintOf={d:[1.04,[4,6,-6]],s:[1.02,[10,2,-9]],h:[1,[-8,6,8]],b:[1,[0,0,6]]}; for(const m in tintOf)TINT[m]=lutOf(RAMP[m],...tintOf[m]);          // some stones have a slightly different tint
const EDGES={}; for(const m in OUT)EDGES[m]=[pack(OUT[m]),pack(mix(OUT[m],RAMP[m][1],.62))];
 for(const m of 'dshbgw'){LUT[m]=lutOf(RAMP[m]);SIDE[m]=lutOf(RAMP[m],.94,[4,2,6]);DEEPER[m]=lutOf(RAMP[m],.6,[4,2,14])}
const CUT={d:[11,1.2,1,4],s:[10.6,1.24,.92,11],h:[13.4,1.2,1,21],b:[18,1.3,.8,31]}; let GRAIN={};              // how big the stones are, how wide and how tall, and a seed
function grainOf(m){
  if(GRAIN[m])return GRAIN[m]; const [size,wx,wy,seed]=CUT[m], cw=size*wx, ch=size*wy, nx=Math.ceil(AW/cw)+3, ny=Math.ceil((ROWS+6)*U/ch)+3, n=nx*ny, f=()=>new Float32Array(n);
  const g={cw,ch,nx,x:f(),y:f(),id:f(),tx:f(),ty:f(),v:new Uint8Array(MW*(MH+PB*6)),e:new Uint8Array(MW*(MH+PB*6)),done:new Uint16Array(PW*(ROWS+6))};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=j*nx+i,a=hash(i,j,seed+91)*TAU,l=hash(i,j,seed+92);g.x[q]=(i-1+.14+.72*hash(i,j,seed))*cw;g.y[q]=(j-1+.14+.72*hash(i,j,seed+50))*ch;g.id[q]=hash(i,j,seed+90);g.tx[q]=Math.cos(a)*l;g.ty[q]=Math.sin(a)*l}
  return GRAIN[m]=g;
}
const dent=(x,y)=>haze(x*.19+3,y*.24)*.62+haze(x*.5+60,y*.56+9)*.38, [LITX,LITY]=(l=>[SUNDIR[0]/l,SUNDIR[1]/l])(Math.hypot(SUNDIR[0],SUNDIR[1]));          // which way the light comes from, on the picture
function rockTile(m,c,r){const W9=MW, P9=PW;         // fixed copies: these loops run thousands of times for every picture
 // the pattern in one block: v is the tone, 0 to 5, and e how far from a crack
  const g=grainOf(m), i0=r*P9+c%P9, x9=c%P9*PB; if(g.done[i0]===c+1)return g; g.done[i0]=c+1; const {cw,ch,nx,x:X,y:Y}=g, sq=cw/ch;
  for(let y=0;y<PB;y++){
    const wy=r*U+(y+.5)/R, b=Math.floor(wy/ch)+1; for(let x=0;x<PB;x++){
      const wx=c*U+(x+.5)/R, a=Math.floor(wx/cw)+1; let d1=1e9, d2=1e9, p=0, q=0;
      for(let j=b-1;j<=b+1;j++)for(let i=a-1;i<=a+1;i++){const k=j*nx+i,u=X[k]-wx,v=(Y[k]-wy)*sq,d=u*u+v*v;if(d<d1){d2=d1;q=p;d1=d;p=k}else if(d<d2){d2=d;q=k}}
      const ex=X[q]-X[p], ey=(Y[q]-Y[p])*sq, el=Math.sqrt(ex*ex+ey*ey)||1, e=(d2-d1)/(2*el), id=g.id[p], lit=(ex*LITX+ey*LITY)/el, dx=wx-X[p], dy=wy-Y[p]; let v=3;       // lit: 1 on the side of a stone that faces the light, -1 on the other
      if(m==='d'){                             // earth: shallow dents, shaded where the light can't reach and bright on the far rim, with pebbles in between
        const n=dent(wx,wy); if(n>.585)v=dent(wx+LITX*.75,wy+LITY*.75)>.585?2:1;else if(dent(wx+LITX*.75,wy+LITY*.75)>.585)v=4;
        if(id>.52){const s=.85+(id-.52)*2.9,u=dx/(s*1.3),w=dy/s,d=u*u+w*w,f=u*LITX+w*LITY;if(d<1)v=f>.5?5:f<-.35?3:4;else if(d<2.3&&f<-.15)v=1}
        else if(id<.3){const u=dx-1.2,w=dy+.8;if(Math.abs(w)<.26&&Math.abs(u)<1)v=v>2?2:1}
      }else if(m==='s'){                       // cobbles
        if(e<.5)v=1;else if(e<1.05)v=lit>.25?4:lit<-.2?2:3;else if(e<1.6&&lit<-.35)v=2;else if(e<1.55&&lit>.82)v=5;
        else if(id<.45){const w=dy-dx*.45-(id-.2)*4;if(Math.abs(dx)<1.5&&Math.abs(w)<.27)v=2;else if(Math.abs(dx)<1&&Math.abs(w-.5)<.27)v=4}
        if(id>.86&&v>1)v=Math.min(5,v+1);
      }else{                                   // deep rock: every piece has a bright, a middle and a dark face
        const u=dx/cw*2, w=dy/ch*2, k=u*(LITX+g.tx[p]*.55)+w*(LITY+g.ty[p]*.55), k2=u*(LITX-g.ty[p]*.8)+w*(LITY+g.tx[p]*.8); v=k>.2?4:k<-.24||k2<-.5?2:3; if(Math.abs(k-.2)<.045&&k2>-.3)v=5;
        if(e<.5)v=m==='b'?0:1;else if(e<1){if(lit<-.3)v=Math.min(v,2);else if(lit>.55&&v===3)v=4} if(m==='h'&&hash((wx*R)|0,(wy*R)|0,5)>.9985)v=5; if(m==='b')v=Math.max(0,v-1);
      }
      const i=(r*PB+y)*W9+x9+x; g.v[i]=v; g.e[i]=Math.min(127,e*25)|(m!=='d'&&g.tx[p]*g.tx[p]>.3?128:0);
    }
  }
  return g;
}

/* ---------- the land: painted once, then again only where something changes ---------- */
const EDGE2=5;                                 // the outlines behind the front reach this far past the sides of the mine
const sheets=()=>({land:mk(PW*U,ROWS*U),rim:mk(PW*U+EDGE2*2,ROWS*U),far:mk(PW*U+EDGE2*2,ROWS*U),dusk:mk(PW*U,ROWS*U),glow:mk(PW*U,ROWS*U),sig:[]});
let now=sheets(), soon=null, nextOf=''; const nextDirty=new Set(), dirty=new Set(); let RAIL=new Set(HALLS.flatMap(([r,a,b])=>Array.from({length:b-a+1},(_,n)=>(r+1)*COLS+a+n)));
const isOpen=(c,r,grid=G.grid)=>{if(c<0||c>=COLS||r>=ROWS)return false;if(r<0)return true;const k=grid[r*COLS+c];return k==='.'||k==='w'||k==='t'||k==='q'||k==='l'};
const baseOf=(k,r)=>k==='i'||k==='c'||k==='k'?(r<26?'s':'h'):k;
/* ore, ready to be set into a block: three shapes of each, bright, or dull while your pickaxe is too weak for it */
const NUGGETS=[[[4.6,4.7,2.75],[11,5.4,2.35],[6.6,11.1,2.6],[12,11.6,1.85]],[[5,10.6,2.95],[10.6,5.1,2.75],[12.4,11.2,1.95],[4.2,4.4,1.75]],[[8.1,5,2.85],[4.5,10.6,2.25],[11.4,11,2.75],[12.9,4.5,1.45]]];
const SHARDS=[[[5.2,13.4,-.42,7.6,1.75],[11,13.4,.4,8.4,1.85],[8,14,-.02,11.8,2.35]],[[10.4,13.6,.2,11,2.25],[5.4,13.6,-.3,9.2,1.95],[12.8,14,.74,5.8,1.4]],[[5,13.7,-.12,11,2.25],[9.6,13.9,.3,10,2.1],[2.7,13.8,-.56,5.6,1.35]]];
const VEINS=new Map(), veinOf=(k,n,flip,dull,bare)=>{
  const key=k+n+(flip?1:0)+(dull?1:0)+(bare?1:0); let c=VEINS.get(key); if(c)return c; const m=oreStuff(k,dull), dark=stuff([[20,10,20]],{flat:1,line:0}), F=x=>flip?16-x:x;
  c=clay(16,16,0,0,q=>{
    if(k==='c'){if(!bare)for(const [x,y,a,l,w] of SHARDS[n])q.ball(F(x),y+.2,w*1.75,1.35,dark,{z:-3,d:.1});SHARDS[n].forEach(([x,y,a,l,w],j)=>shardOn(q,F(x),y,flip?-a:a,l,w,m,j*.7))}
    else NUGGETS[n].forEach(([x,y,s],j)=>{q.ball(F(x)+.25,y+.45,s*1.32,s*1.22,dark,{z:-3,d:.1});lump(q,F(x),y,s*(k==='k'?1.14:1.04),m,n*7+j+(k==='k'?40:0),j*.2)});
  },{line:.36,ink:k==='c'?[8,34,56]:k==='k'?[3,2,8]:[44,16,18]}); VEINS.set(key,c); return c;
};
const tileImg=now.land[1].createImageData(PB,PB), tile32=new Uint32Array(tileImg.data.buffer), rimImg=now.land[1].createImageData(PB,PB), rim32=new Uint32Array(rimImg.data.buffer), farImg=now.land[1].createImageData(PB,PB), far32=new Uint32Array(farImg.data.buffer), duskImg=now.dusk[1].createImageData(PB,PB), sideImg=now.land[1].createImageData(EDGE2*R,PB), side32=new Uint32Array(sideImg.data.buffer);
function paint(c,r,grid=G.grid,sh=now){
  if(c<BASE||c>=BASE+PW)return; const at=r*COLS+c, k0=grid[at], k=grid===G.grid&&hiddenAt(at,k0)?baseOf(k0,r):k0, open=(a,b)=>isOpen(a,b,grid), here=open(c,r), ore='ick'.includes(k), dull=ore&&!reel&&locked(k);
  let sig=k+(dull?1:0); for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){if(!x&&!y)continue;const a=c+x,b=r+y;sig+=a<0||a>=COLS||b>=ROWS?'x':open(a,b)?'.':b<TOP?'.':baseOf(grid[b*COLS+a],b)} if(sh.sig[at]===sig)return; sh.sig[at]=sig;       // nothing about it has changed
  const X=(c-BASE)*PB, Y=r*PB, XU=(c-BASE)*U, X9=c%PW*PB, W9=MW, land=sh.land[1], rim=sh.rim[1], far=sh.far[1], shine=sh.glow[1]; if(r<TOP){return}
  const oU=open(c,r-1), oD=open(c,r+1), oL=open(c-1,r), oR=open(c+1,r), edge=c===0?-1:c===COLS-1?1:0;
  tile32.fill(0); rim32.fill(0); far32.fill(0); shine.clearRect(XU,r*U,U,U);
  if(edge){                                    // the mine ends here, and its last wall has a side too
    side32.fill(0); if(here)for(let y=0;y<PB;y++){const m=r<14?'d':r<26?'s':'h',v=.36+(haze(9,(r*U+y/R)*1.4)-.5)*.3;for(let x=0;x<EDGE2*R;x++)side32[y*EDGE2*R+x]=SIDE[m][v>.42?2:1]} for(const g of [rim,far])g.putImageData(sideImg,edge<0?0:X+PB+EDGE2*R,Y);
  }
  if(here){                                    // dug out: only the dusk on the wall behind it
    const D=duskImg.data; D.fill(0); const uL=!open(c-1,r-1), uR=!open(c+1,r-1);
    for(let y2=0;y2<PB;y2++)for(let x2=0;x2<PB;x2++){const x=(x2+.5)/R-.5,y=(y2+.5)/R-.5;let s=0;if(!oU)s=Math.max(s,(15-y)*.062);if(!oL)s=Math.max(s,(10-x)*.066);if(!oR)s=Math.max(s,(x-11)*.075);if(!oD)s=Math.max(s,(y-9.5)*.085);if(oU&&oL&&uL)s=Math.max(s,(11-Math.hypot(x,y*.8))*.06);if(oU&&oR&&uR)s=Math.max(s,(8-Math.hypot(15-x,y*.8))*.06);const i=(y2*PB+x2)*4;D[i]=7;D[i+1]=3;D[i+2]=16;D[i+3]=[0,64,112,158,196][clamp(Math.round(s*5.2+(SIMPLE?0:dither(x2,y2)*.7)),0,4)]}
    sh.dusk[1].putImageData(duskImg,X,Y); land.putImageData(tileImg,X,Y); rim.putImageData(rimImg,X+EDGE2*R,Y); far.putImageData(farImg,X+EDGE2*R,Y); return;
  }
  sh.dusk[1].clearRect(XU,r*U,U,U);
  const m0=baseOf(k,r), RANK='dshb', near=(a,b)=>a<0||a>=COLS||b<TOP||b>=ROWS||open(a,b)?null:baseOf(grid[b*COLS+a],b), mU=near(c,r-1), mD=near(c,r+1), mL=near(c-1,r), mR=near(c+1,r);
  const rail=oU&&RAIL.has((r-1)*COLS+c), grass=r===TOP&&oU, bare=oU||oD||oL||oR, seam=(mU&&mU!==m0)||(mD&&mD!==m0)||(mL&&mL!==m0)||(mR&&mR!==m0), Gm={}; const pat=m=>Gm[m]||(Gm[m]=rockTile(m,c,r)); let cur=pat(m0);
  const RR=3.6;
  for(let y=0;y<PB;y++)for(let x=0;x<PB;x++){
    const lx=(x+.5)/R, ly=(y+.5)/R, wx=c*U+lx, wy=r*U+ly, i=y*PB+x, w=(Y+y)*W9+X9+x; let m=m0, soft=0, mg=0;
    if(seam){                                  // layers meet in an uneven line
      soft=.9+haze(wx*.34+m0.charCodeAt(0),wy*.34)*3.9+(haze(wx*1.2,wy*1.2)-.5)*1.1; mg=9;
      for(const [q,d] of [[mU,ly],[mD,U-ly],[mL,lx],[mR,U-lx]])if(q&&q!==m0){if(RANK.indexOf(q)<RANK.indexOf(m0)){if(d<soft)m=q;mg=Math.min(mg,Math.abs(d-soft))}}
      if(m0!=='d'){const e=4+soft;for(const [a,b,d] of [[mU,mL,lx+ly],[mU,mR,U-lx+ly],[mD,mL,lx+U-ly],[mD,mR,2*U-lx-ly]])if(a==='d'&&b==='d'){if(d<e)m='d';mg=Math.min(mg,Math.abs(d-e)*.7)}}
    }
    if(m!==m0)cur=pat(m);else cur=Gm[m0]; let v=cur.v[w]; const crack=(cur.e[w]&127)/25, tones2=cur.e[w]&128?TINT:LUT;
    /* how far this spot is from the open air, and which way that is */
    let sd=99, gx=0, gy=0;
    if(bare){
      const dv=oU&&(!oD||ly<U/2)?ly:oD?U-ly:99, sv=oU&&(!oD||ly<U/2)?-1:1, dh=oL&&(!oR||lx<U/2)?lx:oR?U-lx:99, su=oL&&(!oR||lx<U/2)?-1:1;
      if(dv<RR&&dh<RR){const a=RR-dh,b=RR-dv,l=Math.sqrt(a*a+b*b);sd=RR-l;gx=su*a/l;gy=sv*b/l}else if(dv<dh){sd=dv;gy=sv}else{sd=dh;gx=su}
      if(sd<6){const flat=gy<-.5; sd-=(haze(wx*.42+20,wy*.42)*1.3-.2)*(flat?.3:1); if(m!=='d'&&crack<.8)sd-=(.8-crack)*(flat?.5:1.2)}
      if(sd<0)continue;
      if(sd<3.4){                              // the outline that is drawn again behind the front
        const top2=gy<-.35, wob3=haze(wx*.5+31,wy*.5+r*7); let u=m; if(top2&&grass)u='g';else if(top2&&rail)u=(wx+60)%5.4<2.7?'w':m;
        const q=top2?u==='g'?wob3>.55?4:3:u==='w'?3:wob3>.66?3:4:gy>.35?0:wob3>.62?1:2; rim32[i]=SIDE[u][q]; far32[i]=DEEPER[u][q];
      }
    }
    if(grass){                                 // blades hanging over the edge
      const b=wx*1.05, n=Math.floor(b), f=Math.abs(b-n-.5)*2, len=2.6+haze(wx*.3,5)*2.6+hash(n,8,50)*2.4-f*1.7; if(ly<len){const h2=hash(n,9,51);tile32[i]=LUT.g[ly<.5?5:len-ly<.8?1:ly>len*.62?2:h2>.62&&f<.6?4:3];continue}
      if(ly<len+1)v--;
    }
    if(rail&&ly<2.6&&(wx+60)%5.4<2.7){const q=(wx+60)%5.4;tile32[i]=LUT.w[ly<.5?4:ly>2||q<.5||q>2.2?1:3];continue}
    if(sd<.5&&gy>-.5){tile32[i]=EDGES[m][0];continue}
    if(sd<3){if(gy<-.5){if(sd<.5)v=5;else if(sd<1)v=4;else if(sd<1.5&&v<3)v=3}else if(gy>.5){if(sd<1.5)v=Math.max(0,Math.min(v,2)-(sd<1?1:0))}else if(gx<0){if(sd<1)v=Math.max(v,4)}else if(sd<1)v=Math.min(v,2)}
    if(seam&&mg<1.5){if(m!==m0){if(mg<1)v=Math.max(1,v-1)}else if(mg<.5)v=0;else if(mg<1)v=Math.min(5,v+1)}
    /* small notches where blocks meet, so you can see where one ends and the next begins */
    if((!oU&&y===0||!oD&&y===PB-1)&&(x<2||x>PB-3)||(!oL&&x===0||!oR&&x===PB-1)&&(y<2||y>PB-3))v=Math.max(0,v-1);
    tile32[i]=tones2[m][clamp(v,0,5)];
  }
  land.putImageData(tileImg,X,Y); rim.putImageData(rimImg,X+EDGE2*R,Y); far.putImageData(farImg,X+EDGE2*R,Y);
  if(!ore)return; const n=hash(c,r,41)*3|0, flip=hash(c,r,42)<.5; land.drawImage(veinOf(k,n,flip,dull),XU,r*U); if(k==='c'&&!dull)shine.drawImage(veinOf(k,n,flip,false,true),XU,r*U);
}
const touch=i=>{const c=i%COLS, r=i/COLS|0;for(let y=r-1;y<=r+1;y++)for(let x=c-1;x<=c+1;x++)if(x>=0&&x<COLS&&y>=0&&y<ROWS)dirty.add(y*COLS+x)};
const touchAll=()=>{for(let r=0;r<ROWS;r++)for(let c=BASE;c<Math.min(COLS,BASE+PW);c++)dirty.add(r*COLS+c)};
function flush(all=false){                     // what's on screen right away
  const a=Math.floor(view.cam/U)-1, b=a+view.H/(U*WP)+3, need=all?ROWS*U:Math.min(ROWS*U,(b+1)*U);
  const c0=Math.floor(view.left/U)-1, c1=c0+VW/U+3; for(const i of dirty){const r=i/COLS|0,c=i%COLS;if(!all&&(r<a||r>b||c<c0||c>c1))continue;paint(c,r);dirty.delete(i)} while(wallAt<need)paintWall(wallAt+8); if(mineShape==='strip')wallTo(all?1e9:view.left-BASE*U+VW+WM*2+24); if(all)while(todo.length)todo.shift()();
  if(G.ahead&&nextOf!==G.ahead){nextOf=G.ahead;soon=soon||sheets();for(let i=0;i<ALL.length;i++)nextDirty.add(i)}
}
function chores(ms,sewToo){                    // everything else a little at a time, so nothing stutters. Returns whether anything is left
  const t0=performance.now(), late=()=>performance.now()-t0>ms;
  for(const i of dirty){if(late())return true;paint(i%COLS,i/COLS|0);dirty.delete(i)}
  for(const i of nextDirty){if(late())return true;paint(i%COLS,i/COLS|0,nextOf,soon);nextDirty.delete(i)}
  if(mineShape==='strip')while(wallLeft()){if(late())return true;wallTo(wallDone+16)}
  while(wallAt<ROWS*U){if(late())return true;paintWall(wallAt+4)} while(todo.length){if(late())return true;todo.shift()()} if(sewToo&&view.clock%2===0&&!stitch())return false; return true;
}
function turnPage(){                           // the next map is ready: swap it in
  if(nextOf!==ALL){touchAll();return} for(const i of nextDirty)dirty.add(i); nextDirty.clear(); nextOf=''; [now,soon]=[soon,now];
}

/* ---------- the back wall: roots, bones and old planks, softer than the front because it's further away ---------- */
function line(g,x,y,x1,y1,c,w=1){const n=Math.ceil(Math.max(Math.abs(x1-x),Math.abs(y1-y))*2)||1;for(let i=0;i<=n;i++)fx(g,lerp(x,x1,i/n),lerp(y,y1,i/n),w,w,c)}
const WM=8, WR=R; let [wallC,wallX]=mk(AW+WM*2,ROWS*U,WR), wallAt=TOP*U;                       // a little wider than the mine, for when you look at it from the side
const wallLut={d:ramp('#170c16 #261520 #35202b #4a2f38').map(pack),s:ramp('#100f1c #1c1b2e #2a2941 #3b3a58').map(pack),h:ramp('#0d0b1e #181534 #241f4b #342d66').map(pack)};
function paintWall(to){
  const from=wallAt; wallAt=Math.min(to,ROWS*U); const W=(AW+WM*2)*WR, H=(wallAt-from)*WR, img=wallX.createImageData(W,H), D=new Uint32Array(img.data.buffer), [lx,ly,lz]=SUNDIR;
  for(let y=0;y<H;y++){const wy=from+(y+.5)/WR;for(let x=0;x<W;x++){
    const wx=(x+.5)/WR-WM+40, yy=wy+(haze(wx*.075,wy*.075)-.5)*30, m=yy<14*U?'d':yy<26*U?'s':'h', s=m==='h'?19:15; let a=Math.floor(wx/s), b=Math.floor(wy/s), d1=1e9, d2=1e9, id=0, ox=0, oy=0;
    for(let j=b-1;j<=b+1;j++)for(let i=a-1;i<=a+1;i++){const u=(i+.12+.76*HAZE[(j&255)<<8|i&255])*s-wx,v=(j+.12+.76*HAZE[(i+90&255)<<8|j+31&255])*s-wy,d=u*u+v*v;if(d<d1){d2=d1;d1=d;id=HAZE[(i+7&255)<<8|j+53&255];ox=-u;oy=-v}else if(d<d2)d2=d}
    const e=Math.sqrt(d2)-Math.sqrt(d1), f=ox*LITX+oy*LITY; D[y*W+x]=wallLut[m][e<1.2?0:e<2.3&&f>0?(id>.3?3:2):e<4.4&&f<0?1:id>.62?2:1+(f>s*.12?1:0)];
  }}
  wallX.putImageData(img,0,from*WR); if(wallAt>=ROWS*U)hangUp();
}
let todo=[];                                   // jobs for spare moments, small enough that nobody notices them
const warm=()=>todo.push(...[...Object.keys(ICON).map(k=>()=>ICON[k]),()=>TOOLS[1],()=>TOOLS[2],()=>SPIKES[0],()=>SPIKES[1],()=>CHEST[0],()=>CHEST[1],()=>BATS[0],()=>BATS[1],()=>BATS[2],()=>TIMBER.post,()=>TIMBER.foot,()=>TIMBER.frame,()=>TIMBER.log,()=>trunk(0,1),()=>{bigPool=bigPool||poolOf(ROWS)},...[0,1,2,3,4].map(n=>()=>FIREBALL[n]),...'dshikcw'.split('').flatMap(k=>[0,1,2,3].map(n=>()=>chipOf(k,n))),...'ickick'.split('').flatMap((k,j)=>[0,1,2].flatMap(n=>[false,true].map(f=>()=>veinOf(k,n,f,j<3))))]);
function hangUp(){                             // things on the far wall
  const g=wallX, job=(...f)=>todo.push(...f), old=(w,h,x,y,f,o={})=>job(()=>g.drawImage(clay(w,h,0,0,f,{r:WR,line:.5,ink:[30,16,22],...o}),x+WM,y)), bone=stuff('#8f7c72',{grain:.2});
  for(let n=0;n<10;n++)job(()=>{                // roots hanging from the surface
    let x=WM+4+n*15+hash(n,1)*8, y=TOP*U, a=Math.PI/2; const len=(24+hash(n,2)*52)*2;
    for(let q=0;q<len;q++){const w=lerp(2.1,.7,q/len);g.fillStyle='rgba(20,8,14,.35)';g.fillRect(x+.8,y+.6,w,.6);g.fillStyle=q%9<5?'#6b4030':'#8a5a42';g.fillRect(x,y,w,.6);x+=Math.cos(a)*.5;y+=Math.sin(a)*.5;a+=(hash(n,q,3)-.5)*.5;a=lerp(a,Math.PI/2,.07);if(q%26===18){let u=x,z=y,b=a+(hash(n,q,4)<.5?-.9:.9);for(let j=0;j<20;j++){g.fillStyle='#6b4030';g.fillRect(u,z,.8,.6);u+=Math.cos(b)*.5;z+=Math.sin(b)*.5;b+=(hash(n,j,q)-.5)*.4}}}
  });
  old(26,26,106,9*U+4,k=>{for(let a=0;a<TAU*2.5;a+=.16){const q=1.2+a*.66;k.ball(13+Math.cos(a)*q,13+Math.sin(a)*q,1.05+a*.075,1.05+a*.075,bone,{z:a*.1})}});      // a spiral shell, some ribs and an old skull
  old(48,16,12,8.2*U,k=>{k.pill(3,5,45,3,1.4,1.2,bone);for(let n=0;n<7;n++){const x=6+n*6,h=9.5-Math.abs(n-2.6)*1.5;for(let a=0;a<1;a+=.14)k.ball(x+Math.sin(a*2.6)*3,5+a*h,.95-a*.35,.95-a*.35,bone,{z:.4})}});
  old(30,20,2.1*U-3,32.4*U-3,k=>{const m=stuff('#5b5680',{grain:.2});k.ball(13,8.5,10.5,7.4,m);k.slab(6,11,15,6.5,m,{round:2,bevel:1.6});for(const x of [9.5,17.5])k.spot(x,9.5,2.9,3,flatOf('#120f26'));k.spot(13.6,13,1,1.4,flatOf('#120f26'));for(let n=0;n<5;n++)k.mark(8+n*2.8,14.6,8+n*2.8,17,.25,flatOf('#120f26'))});
  for(let n=0;n<16;n++){const r=27+hash(n,20)*15.5,x=hash(n,21)*AW,big=hash(n,22);old(30,32,x-15,r*U-20,k=>{const m=stuff(ramp('#141a3a #1d2a55 #2a4470 #3a6590 #5a94b8'),{});for(const j of [-1,1,0])shardOn(k,15+j*3.4,28,j*.5+(big-.5)*.4,9+big*12-Math.abs(j)*4,1.7+big*1.4,m,j?0:1)},{line:.4,ink:[10,10,34]})}
  for(const [r,a,b] of HALLS){                 // planks behind the tunnels
    for(let n=0,x=a*U-3;x<(b+1)*U+3;n++){const w=5+hash(n,r,7)*2.4, gone=hash(n,r,8)<.2?6+hash(n,r,9)*15:0, h=2*U+7-gone;old(w+1,h+1,x-.5,r*U-6+gone,k=>{k.slab(.5,.5,w,h,stuff(RAMP.w.slice(0,4),{grain:.5,gx:1.7,gy:.14}),{round:.4,bevel:.7});for(const y of [5,h-5])k.spot(w/2+.5,y,.45,.45,flatOf('#1a0d12'))},{line:.45});x+=w}
    job(()=>{g.fillStyle='rgba(8,4,14,.4)';g.fillRect(WM+a*U-3,r*U-6,(b-a+1)*U+6,2*U+8)});
  }
}

/* ---------- the sky: a whole day passes in every loop ---------- */
const SKY=[[0,'#2f3d7a #7a63a8 #d98098 #ffb892 #ffe9bc'],[.16,'#2a86c8 #55b5de #96dbec #d2f1ec #fbf8de'],[.62,'#2478bd #4aacdc #8dd5ec #ccecee #f8f6e0'],[.82,'#33669f #7fa3bb #e2bf8a #ffc676 #ffe3a8'],[.97,'#281f54 #6d2f6c #cc4462 #ff7f4e #ffca6a'],[1.05,'#090b22 #14183c #242d5e #3a4679 #5b679b']].map(([t,s])=>[t,ramp(s)]);
const SUN=[[0,[255,208,184]],[.16,[255,252,242]],[.62,[255,250,236]],[.82,[255,224,172]],[.97,[255,150,122]],[1.05,[120,132,200]]];
const between=(keys,t)=>{let n=0;while(n<keys.length-2&&t>keys[n+1][0])n++;const[a,p]=keys[n],[b,q]=keys[n+1];return[p,q,clamp((t-a)/(b-a),0,1)]};
const skyAt=t=>{const[p,q,u]=between(SKY,t);return p.map((c,i)=>c.map((v,j)=>lerp(v,q[i][j],u)))}, sunAt=t=>{const[p,q,u]=between(SUN,t);return p.map((v,j)=>lerp(v,q[j],u))};
function sky(g,w,h,t,arc,base,size){           // sky in bands, stars, and the sun on its way across
  const s=skyAt(t), W=Math.round(w*R), H=Math.round(h*R), N=Math.max(5,Math.round(h/11)), img=g.createImageData(W,H), D=new Uint32Array(img.data.buffer), tint=Array.from({length:N+1},(_,n)=>{const q=Math.min(1,(n+.5)/N)*4,a=Math.min(3,Math.floor(q));return pack(mix(s[a],s[a+1],q-a))});
  for(let y=0;y<H;y++){const q=(y+.5)/H*N,n=Math.floor(q),k=(q-n-.62)/.38;for(let x=0;x<W;x++)D[y*W+x]=tint[k>0&&dither(x,y)+.5<k?n+1:n]} g.putImageData(img,0,0);
  const dark=clamp((t-.9)/.1,0,1); if(dark)for(let n=0;n<w/2.4;n++){if(hash(n,31)>dark)continue;const b=hash(n,34)<.2;fx(g,hash(n,32)*w,hash(n,33)*h*.8,b?1:.5,b?1:.5,hash(n,35)<.4?'#b9c6ff':'#ffffff')}
  const x=w*(.06+.88*clamp(t,0,1)), y=base-Math.sin(Math.PI*clamp(t,0,1))*arc, c=t>.88?[255,168,84]:[255,244,196]; disc(g,x,y,size*2.5,rgb(c,.16)); disc(g,x,y,size*1.65,rgb(c,.3)); disc(g,x,y,size,t>.88?'#ffc070':'#ffefa8'); disc(g,x-size*.12,y-size*.12,size*.78,t>.88?'#ffe0a0':'#fffce6'); return s;
}
/* three rows of hills, lit from the left: snowy peaks, rolling green and a row of pines. Each is a picture of its own, tinted by the hour when it's drawn */
const HILLS3=[0,1,2].map(n=>{
  const W=AW*R, H=86*R, [c,g]=mk(AW,86), img=g.createImageData(W,H), D=new Uint32Array(img.data.buffer), L=[ramp('#6283b0 #86a6ca #a9c6e0 #c9def0 #ffffff'),ramp('#1f5a55 #2f7a66 #479a75 #6fbd86 #a2dc97'),ramp('#0d3633 #155043 #22704c #3b9457 #73bd66')][n].map(pack);
  const PK=[[14,64,30],[44,79,38],[71,58,26],[97,72,34],[126,62,30],[148,74,34],[-8,58,28],[60,48,30],[112,50,28]], top1=x=>20+haze(x*.034+40,4)*30+haze(x*.13,5)*5, top2=x=>7+haze(x*.05+80,6)*15, zig=(v,s)=>Math.abs(((v/s)%2+2)%2-1);
  const PINES=Array.from({length:34},(_,q)=>{const x=(q-.5)*4.6+(hash(q,1,77)-.5)*3,t=11+hash(q,2,77)*12;return[x,top2(x)-2,t,t*.27+.8]}).sort((a,b)=>b[2]-a[2]);
  for(let x=0;x<W;x++){
    const wx=(x+.5)/R, h1=top1(wx), h2=top2(wx); for(let y=0;y<H;y++){
      const up=86-(y+.5)/R; if(up<[17,5,0][n])break; let v=-1;
      if(n===0){
        let best=-1e9; for(const [a,h,w] of PK){
          const jag=zig(up+a,5)*2.2+zig(up*1.7+a*3,4)*1.1, side=wx-a+jag-1.6, d=h-Math.abs(wx-a+(zig(up+a*2,7)-.5)*1.4)*h/w; if(up>=d||h<=best)continue; best=h;
          const lit=side<0, snow=up>h-15-zig(wx+a,lit?4:3)*(lit?6:9)-zig(wx*1.9,3)*2; v=snow?lit?4:3:lit?2:zig(up*.8+wx,9)>.86?0:1; if(lit&&!snow&&zig(up+wx*.7,8)>.84)v=1;
        }
      }else if(n===1){if(up<=h1){const d=h1-up, q=haze(wx*.17+3,up*.24), q2=haze(wx*.17+3+LITX*.16,up*.24-LITY*.2);v=d<.6?4:d<1.6?3:q>.6?q2>.6?1:0:q2>.6?3:2;if(d<6&&q<.34)v=3}}
      else{
        if(up<=h2){v=haze(wx*.5,up*.6)>.6?2:1;if(h2-up<.6)v=3}
        for(const [a,b,t,w] of PINES){const u=up-b;if(u<0||u>t)continue;const f=(u%3)/3,half=w*(1-u/t)*(1.18-.5*f)+.2;if(Math.abs(wx-a)<half){v=f<.18?0:wx<a-half*.15?3:wx<a+half*.4?2:1;if(f>.7&&wx<a-half*.35)v=4;break}}
      }
      if(v>=0)D[y*W+x]=L[v];
    }
  }
  g.putImageData(img,0,0); return c;
});
const [tintC,tintX]=mk(AW,86), tinted=(c,col,a,sun)=>{level(tintX);tintX.globalCompositeOperation='source-over';tintX.clearRect(0,0,AW,86);tintX.drawImage(c,0,0);tintX.globalCompositeOperation='source-atop';if(sun){tintX.globalAlpha=1;tintX.globalCompositeOperation='multiply';tintX.fillStyle=rgb(sun);tintX.fillRect(0,0,AW,86);tintX.globalCompositeOperation='destination-in';tintX.drawImage(c,0,0);tintX.globalCompositeOperation='source-atop'}tintX.globalAlpha=a;tintX.fillStyle=rgb(col);tintX.fillRect(0,0,AW,86);tintX.globalAlpha=1;return tintC};
const CLOUDS=[0,1,2].map(n=>clay([44,58,36][n],[18,22,14][n],0,0,k=>{const m=stuff(ramp('#a8bcdc #c4d4ea #dde8f4 #f2f7fc #ffffff #ffffff'),{grain:.05}),w=[44,58,36][n],h=[18,22,14][n];for(let j=0;j<11+n;j++){const a=(j+.5)/(11+n),x=4+a*(w-8),q=(2.6+hash(j,n,221)*3.4)*(.55+Math.sin(a*Math.PI)*.75);k.ball(x,h-3-q*.75,q*1.18,q,m,{z:-q*.4+hash(j,n,222)*2,clip:(u,v)=>v<h-2.2})}},{line:0,shadow:.05,ao:.24}));
const [tuftC,tuftX]=mk(AW,14), [frontC,frontX]=mk(AW,8);                          // grass behind you, and a little in front of your boots
{ const blades=(g,h0,n,s,hi)=>{for(let j=0;j<n;j++){const x=hash(j,1,s)*AW,l=(1.6+hash(j,2,s)**2*hi),b=(hash(j,3,s)-.5)*2.4,t=hash(j,4,s);for(let q=0;q<l*R;q++){const u=q/(l*R);g.fillStyle=rgb(RAMP.g[clamp(Math.round(1+t*1.6+u*2.4),0,5)]);g.fillRect(fine(x+b*u*u),fine(h0-q/R),u>.7?1/R:2/R,1/R)}}}; blades(tuftX,13,430,90,5.2); blades(frontX,8,120,93,2.8);
  const bloom2=(x,c,h)=>{tuftX.drawImage(clay(7,10,3.5,9.5,k=>{k.pill(0,0,.3,-h+1,.3,.26,stuff('#2f8449'));for(let n=0;n<5;n++){const a=n/5*TAU-.6;k.ball(.3+Math.cos(a)*1.15,-h+Math.sin(a)*1.05,.95,.85,stuff(c,{spec:.2}),{z:.6,a})}k.ball(.3,-h,.72,.68,stuff('#ffc93c'),{z:1.5})},{line:.3}),x-3.5,4)}; for(const [x,c,h] of [[8,'#ffd34d',5.5],[40.5,'#ff8fb0',6.4],[47,'#fff6ee',4.8],[97.5,'#ffd34d',6.2],[104,'#fff6ee',5],[136.5,'#ff8fb0',5.8]])bloom2(x,c,h); }

/* ---------- the portal: ten carved stones and what's between them ---------- */
const [ringC,ringX]=mk(76,80), [runeC,runeX]=mk(76,80), [swirlC,swirlX]=mk(50,54); let ringOf=-1; const RCX=38, RCY=40, GATE=[4.5*U,TOP*U-35.5];
const PLACE=Array.from({length:10},(_,s)=>{for(let j=0;j<10;j++)if((j%2?(10-Math.ceil(j/2))%10:Math.ceil(j/2))===s)return j});     // built from the bottom up, both sides at once
const RUNES=['010111010101010','111101101101111','101101111101101','010101111010010','110011110011110','001011111011001','111010010010111','101111010111101','010111111111010','111101111101010'];
function paintRing(n){
  if(ringOf===n)return; ringOf=n; const W=76*R, H=80*R, img=ringX.createImageData(W,H), D=new Uint32Array(img.data.buffer), L=lutOf(RAMP.s), [lx,ly,lz]=SUNDIR; runeX.clearRect(0,0,76,80);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const wx=(x+.5)/R, wy=(y+.5)/R, dx=(wx-RCX)/34.5, dy=(wy-RCY)/36.5, d=Math.sqrt(dx*dx+dy*dy); if(d>1.02||d<.6)continue; const a=(Math.atan2(dy,dx)-Math.PI/2)/TAU*10+10.5, s=Math.floor(a)%10, u=a%1, j=PLACE[s], deep2=d<.665;
    if(j>=n){if((d>.985||d<.68||u<.04||u>.96)&&d<=1&&d>.655&&(x+y)%7<3)D[y*W+x]=pack([38,50,72]);continue}
    if(d>1)continue; const su=u<.5?u:1-u, wide=su*21.7*d, ux=dx/d, uy=dy/d, lit=ux*LITX+uy*LITY, joint=(u<.5?-1:1)*(-uy*LITX+ux*LITY); let v=3;            // wide: how far from the joint between two stones, in art units
    if(deep2)v=d<.647?0:wide<.35?0:uy>0?3:1; else if(d>.984||wide<.35)v=0; else if(d>.955)v=lit>.1?5:lit<-.3?1:3; else if(d<.69)v=lit<-.1?4:2; else if(wide<.9)v=joint>.25?4:joint<-.25?2:3;
    else{const q=haze(wx*.4+s*9,wy*.45);if(q>.68)v=haze(wx*.4+s*9+LITX*.3,wy*.45+LITY*.3)>.68?2:1}
    if(!deep2&&dy<-.2&&haze(wx*.42+4,wy*.5)>.63){const q=haze(wx*.42+4+LITX*.35,wy*.5+LITY*.35);D[y*W+x]=LUT.g[v===0?0:q<.63?5:haze(wx*1.1,wy*1.1)>.55?3:2];continue}
    D[y*W+x]=L[v];
  }
  ringX.putImageData(img,0,0);
  for(let s=0;s<10;s++){
    const j=PLACE[s]; if(j>=n)continue; const a=Math.PI/2+s*TAU/10, x=RCX+Math.cos(a)*28.7-1.8, y=RCY+Math.sin(a)*30.4-3, c=PORTAL[j], k=c.c?'c':c.i?'i':c.w?'w':'s';
    [...RUNES[j]].forEach((b,q)=>{if(b!=='1')return;const u=x+q%3*1.2,v=y+(q/3|0)*1.2;fx(ringX,u-.3,v-.3,1.5,1.5,'#1a1726');fx(ringX,u,v,1.2,1.2,KCOL[k]);fx(runeX,u,v,1.2,1.2,KCOL[k])});
  }
}
/* angle and distance for every spot of the swirl are worked out once; each frame only turns them */
const SWW=50*R, SWH=54*R, SWN=SWW*SWH, swA=new Float32Array(SWN), swB=new Float32Array(SWN), swImg=swirlX.createImageData(SWW,SWH), sw32=new Uint32Array(swImg.data.buffer), swSin=Float32Array.from({length:1024},(_,i)=>Math.sin(i/1024*TAU)), swLut=Uint32Array.from({length:33},(_,i)=>{const t=i/32*5,a=Math.round(t);return pack(RAMP.p[a])});
for(let j=0;j<SWH;j++)for(let i=0;i<SWW;i++){const dx=((i+.5)/R-25)/23.6,dy=((j+.5)/R-27)/25.6,d=Math.sqrt(dx*dx+dy*dy),q=j*SWW+i;swA[q]=d>1?-1:(Math.atan2(dy,dx)/TAU*3+d*2.4+8)*1024;swB[q]=(1-d)*17+3}
function swirl(g,x,y,time,size=1){
  const t=((time*.02)%1+1)*1024|0; for(let q=0;q<SWN;q++){const a=swA[q];if(a<0){sw32[q]=0;continue}const v=swB[q]+swSin[(a-t)&1023]*7.5;sw32[q]=swLut[v<0?0:v>32?32:v|0]}
  swirlX.putImageData(swImg,0,0); if(!g)return; g.drawImage(swirlC,fine(x-25*size),fine(y-27*size),50*size,54*size);
}

/* ---------- small things: chips, dust, leaves, loot ---------- */
const view={H:1280,cam:-38,left:0,eye:AW/2,quick:0,shake:0,clock:0,squash:0,flash:0,flip:0,mood:0,bump:0,gbump:0,streak:0,edge:0,edgeC:'',show:0,gift:0,pieces:[],fx:1,fy:1};
let bits=[], pops=[], falls=[], bubble=null, waves=[], flares=[], rifts=[];
const mid=i=>[(i%COLS+.5)*U,((i/COLS|0)+.5)*U], rnd1=n=>(Math.random()-.5)*2*n;
const bit=(x,y,vx,vy,l,c,s=1,kind='',more={})=>{if(bits.length<300)bits.push({x,y,vx,vy,l,L:l,c,s,kind,...more})};
const DUST={d:['#b56a47','#955038','#d58f61'],s:['#858299','#67647c','#aca7bb'],h:['#4f4a7d','#716ba0','#393660'],w:['#b07a48','#875537','#d8a567'],t:['#b07a48','#875537','#d8a567'],i:['#ec8c3d','#ffc07c','#67647c'],k:['#14121b','#262331','#474256'],q:['#b0713e','#d8975a','#ffcf3f'],c:['#49d8ca','#a6fff0','#ffffff'],b:['#292038']};
const any=a=>a[Math.random()*a.length|0];
const CHIPS=new Map(), chipOf=(k,n)=>{const key=k+n;let c=CHIPS.get(key);if(!c){const m=k==='c'?oreStuff('c'):k==='i'?oreStuff('i'):k==='k'?oreStuff('k'):k==='w'||k==='t'||k==='q'?stuff(RAMP.w,{grain:.3}):stuff(RAMP[RAMP[k]?k:'s'],{grain:.25}),q=[1.75,1.35,1.05,.8][n];c=clay(6,6,3,3,k2=>k==='c'?shardOn(k2,0,q,n*.7,q*2.3,q*.75,m):lump(k2,0,0,q,m,n+7),{line:.3});CHIPS.set(key,c)}return c};
const crumbs=(i,k,n,pow=1)=>{const[x,y]=mid(i);for(let q=0;q<n;q++)bit(x+rnd1(6),y+rnd1(6),rnd1(1.5)*pow,-Math.random()*1.9*pow-.2,28+Math.random()*24|0,k,Math.random()*4|0,'chip')};
const puff=(x,y,n,c='rgba(230,214,204,.5)',sp=.7)=>{for(let q=0;q<n;q++)bit(x+rnd1(4),y+rnd1(2),rnd1(sp),-Math.random()*.35,16+Math.random()*14|0,c,2.4+Math.random()*2.6,'puff')};
const stars=(x,y,n,c,sp=1.6)=>{for(let q=0;q<n;q++){const a=Math.random()*TAU,v=(.3+Math.random())*sp;bit(x,y,Math.cos(a)*v,Math.sin(a)*v,16+Math.random()*16|0,c,Math.random()<.3?1:.67,'spark')}};
const wave=(x,y,c,r=26,l=22)=>waves.push({x,y,c,r,l,L:l});                                  // a ring that grows and fades
const flare=(x,y,c,p=1,l=24,rays=0)=>flares.push({x,y,c,p,l,L:l,rays});                      // light that spreads down the tunnels
const shatter=tiles=>{for(const i of tiles){const X=i%COLS*U,Y=(i/COLS|0)*U;for(let n=0;n<16;n++){const s=n>>2,u=(n%4)*4+2,x=s===0?u:s===1?15:s===2?u:0,y=s===0?0:s===1?u:s===2?15:u;bit(X+x,Y+y,(x-7.5)*.16+rnd1(.3),(y-7.5)*.16+rnd1(.3),20+n,n%3?'#6fe6ff':'#ffe07a',n%2?1.4:.8,'spark')}}};
const pieceAt=j=>{const a=Math.PI/2+PLACE.indexOf(j)*TAU/10;return[GATE[0]+Math.cos(a)*28.7,GATE[1]+Math.sin(a)*30.4]};
const pop=(i,s,c,size=44,l=52)=>{s=lingo(s,'c');const[x,y]=typeof i==='number'?mid(i):i;for(const p of pops)if(Math.abs(p.y-y)<9&&p.l>p.L-18)p.y-=10;pops.push({x,y:y-4,s,c,l,L:l,size})};
const say=(s,l=55,sure=false)=>{if(sure||!bubble||bubble.l<12)bubble={s,l,L:l}};
const ghostPos=()=>{if(G.st==='title'||G.st==='escape')return G.st==='title'||G.rival?{x:(G.st==='title'?6.15:6.3)*U,y:(TOP-HH)*U,n:0}:null;const r=G.rival;if(!r)return null;const n=Math.min(ghostAt(),r.x.length-1);return{x:r.x[n]*U,y:r.y[n]*U,n}};
const SAY={guide:['This way!','Follow me!','Come on!'],stuck:['This is where I got stuck!','Uh-oh!','Go on without me!'],taken:['Mine!','Too slow!','Got it!','Ha!','Yoink!'],hey:['Hey!','That was mine!','Thief!','No fair!','Give it back!'],lead:['Keep up!','Catch me!','Easy!'],behind:['Wait, what?','No way!','Come on!'],
  hello:['Race you!'],ready:['Again?','Ready?','Race you!','Let\u2019s go!'],lost:['Aww!','Nooo!','Next time!'],won:['I win!','Woohoo!','Too easy!'],burn:['Hot hot!','My ore!','Eek!'],bye:['See you in 10 seconds!']};
/* soft round spots of any colour, for smoke, glow and fire */
const SOFT=new Map(), softOf=c=>{let k=SOFT.get(c);if(!k){const[q,g]=mk(16,16),m=/rgba?\(([^)]+)\)/.exec(c),v=m?m[1].split(',').map(Number).slice(0,3):hex(c);for(const [r,a] of [[8,.2],[5.4,.3],[3,.5]])disc(g,8,8,r,rgb(v,a));SOFT.set(c,k=q)}return k};
const CLOUDLET=new Map(), smoke=c=>{let k=CLOUDLET.get(c);if(!k){const m=/rgba?\(([^)]+)\)/.exec(c),v=m?m[1].split(',').map(Number):[...hex(c),1],q=stuff(v.slice(0,3),{warm:0});k=clay(10,10,5,5,t=>{t.ball(-1.4,.5,2.7,2.5,q);t.ball(1.5,.7,2.5,2.3,q,{z:.3});t.ball(.2,-1.2,2.8,2.6,q,{z:.6})},{line:0,ao:.2,shadow:.06});k.a=Math.min(.8,(v[3]??1)*.86);CLOUDLET.set(c,k)}return k};
const halo=c=>{const[k,g]=mk(32,32);for(const [q,a] of [[16,.16],[11,.2],[6,.3]])disc(g,16,16,q,rgb(c,a));return k};            // three flat circles, one inside the other
const HALO={warm:halo([255,196,110]),aqua:halo([90,235,220]),lava:halo([255,110,40]),ice:halo([120,225,255]),gold:halo([255,214,90]),red:halo([255,90,80])};
const fire=(x,y,n)=>{for(let q=0;q<n;q++){const a=Math.random()*TAU,v=.4+Math.random()*2.6;bit(x+rnd1(4),y+rnd1(4),Math.cos(a)*v,Math.sin(a)*v,18+Math.random()*22|0,'',4+Math.random()*5.5,'fire')}};
/* balls and crystals for the surprises, modelled once and then reused */
const BLOBS=new Map(); let rampId=0;
function blob(g,x,y,rad,rm,line){rm.id=rm.id||++rampId;const q=Math.max(.5,Math.round(rad*2)/2),key=rm.id+'|'+q+'|'+(line||'');let c=BLOBS.get(key);if(!c){const s=Math.ceil(q*2+3);c=clay(s,s,s/2,s/2,k=>k.ball(0,0,q,q,stuff(rm,{grain:.14,spec:q>2?.35:0,gloss:10}),{d:q*.9}),{line:line?.55:0,ink:line?hex(line):undefined});BLOBS.set(key,c)}g.drawImage(c,fine(x)-c.w/2,fine(y)-c.h/2)}
function shard(g,x,y,ang,len,wide,rm,ln){const s=Math.ceil(len*2+8);g.drawImage(clay(s,s,s/2,s/2+len*.4,k=>shardOn(k,0,0,ang,len,wide*1.15,stuff(rm,{spec:.9})),{line:ln?.4:0,ink:ln?hex(ln):undefined}),x-s/2,y-s/2-len*.4)}

function seeArt(name,a,b,c,d,e,f){
  const p=G.you;
  if(name==='chip'){const[x,y]=mid(a),q=locked(b);for(let n=0;n<(q?2:3);n++)q?bit(lerp(x,p.x*U,.35)+rnd1(3),lerp(y,p.y*U,.35)+rnd1(3),rnd1(1.2),-Math.random()*1.4,14+Math.random()*8|0,'#ff9a8a',1,'spark'):bit(lerp(x,p.x*U,.35)+rnd1(3),lerp(y,p.y*U,.35)+rnd1(3),rnd1(1.2),-Math.random()*1.4,20+Math.random()*12|0,b,1+Math.random()*3|0,'chip');if(!q&&Math.random()<.4)puff(lerp(x,p.x*U,.3),lerp(y,p.y*U,.3),1,'rgba(214,196,190,.4)',.4);if(b==='c'&&!q)stars(x,y,2,'#a6fff0',1)}
  else if(name==='take'||name==='broke'){
    for(const i of a){touch(i);crumbs(i,b,b==='c'?12:8,b==='c'?1.4:1)} const[x,y]=mid(a[0]); puff(x,y,3);
    if(name==='broke'){pop(a[0],'Nothing','#b9adb6',36,40);return}
    const bag=K[b].bag; if(bag&&bag!=='s')a.forEach((i,n)=>{const[u,v]=mid(i);bit(u,v,rnd1(.9),-1.2-Math.random()*.8,46+n*4,'',1,'loot',{k:bag,to:'you'})});
    if(d){const n=++view.streak;pops=pops.filter(p=>!p.steal);pop([x,y-14],`${n<2?'Stolen!':n===2?'Double steal!':n===3?'Triple steal!':`Steal x${n}!`} +${c}`,'#ffd84d',56+Math.min(5,n)*3,64);pops[pops.length-1].steal=true;stars(x,y,16,'#ffe07a',2.2);wave(x,y,'#ffd84d',20+Math.min(5,n)*4,24);flare(x,y,[1,.82,.35],1.15,26);shatter(a);view.shake=3}
    else if(c>1)pop(e==='bot'?[x,y-13]:a[0],'+'+c,b==='c'?'#a6fff0':KCOL[bag]||'#fff',b==='c'?60:e==='bot'?36:44);
    if(b==='c'){stars(x,y,22,'#a6fff0',2.4);wave(x,y,'#a6fff0',34,28);wave(x,y,'#ffffff',20,18);flare(x,y,[.45,1,.95],1.8,44,9);view.shake=4}else if(b==='i'){stars(x,y,6,'#ffd9a8',1.4);flare(x,y,[1,.7,.35],.9,14)}
    view.bump=8;
  }
  else if(name==='fell'){falls.push({c:a,l:34,gold:G.twist==='gold'});for(let n=0;n<34;n++)bit(a*U+8+rnd1(26),18+rnd1(16),rnd1(.8),-Math.random()*.6,70+Math.random()*50|0,rgb(any(RAMP[G.twist==='gold'?'y':'g'])),Math.random()*4|0,'leaf');for(let n=0;n<4;n++)bit(a*U+8+rnd1(18),34+rnd1(10),(a<4?1:-1)*(.7+Math.random()*.8),-.06-Math.random()*.22,150,'#2b2233',1,'bird');view.shake=3}
  else if(name==='gold'){const[x,y]=mid(a);pop([x,y-26],'+1 crystal','#a6fff0',52,70);stars(x,y-20,26,'#ffe07a',2.6);wave(x,y-20,'#ffe07a',44,32);flare(x,y-20,[1,.85,.4],1.6,44,10);bit(x,y-20,0,-1.6,60,'',1,'loot',{k:'c',to:'you'})}
  else if(name==='taken'){view.streak=0;for(const i of a){touch(i);crumbs(i,b,4);const[x,y]=mid(i);stars(x,y,4,'#aef3ff',1.2);bit(x,y,rnd1(.8),-1.2,44,'',1,'loot',{k:K[b].bag,to:'ghost'})}pop(a[0],'Taken','#9ff0ff',40);if(b==='c')wave(...mid(a[0]),'#6fe6ff',26,24);if(Math.random()<.5)say(any(SAY.taken));view.gbump=8}
  else if(name==='hey'){view.mood=48;say(any(SAY.hey),62);const q=ghostPos();if(q)for(let n=0;n<6;n++)bit(q.x+rnd1(4),q.y-12,rnd1(.8),-.6-Math.random()*.7,20,'rgba(255,190,180,.8)',2,'puff')}
  else if(name==='back'){touch(a);const[x,y]=mid(a);stars(x,y,2,'#bfefff',.8)}
  else if(name==='locked')pop(a,`Needs ${NEEDS[b]===3?'an':'a'} ${TOOL[NEEDS[b]].toLowerCase()}`,'#ffab9c',40,60);
  else if(name==='pull'){const[x,y]=mid(a);bit(x,y,(p.x*U-x)*.05,(p.y*U-y)*.05,16,'#fff',1,'spark')}
  else if(name==='jump')puff(p.x*U,(p.y+HH)*U,4);
  else if(name==='land'){puff(p.x*U,(p.y+HH)*U,Math.min(8,a*.5|0));view.squash=Math.min(1,a/20)}
  else if(name==='foot')puff(p.x*U-p.f*4,(p.y+HH)*U,1,'rgba(230,214,204,.35)',.3);
  else if(name==='warp'){for(let n=0;n<40;n++){const u=n/39;bit(lerp(a,c,u)*U+rnd1(2),lerp(b,d,u)*U+rnd1(2),rnd1(.4),rnd1(.4),16+n*.5|0,n%2?'#aef3ff':'#fff',2,'spark')}stars(c*U,d*U,30,'#aef3ff',3);rifts.push({x:a*U,y:b*U,l:34,L:34},{x:c*U,y:d*U,l:44,L:44});wave(a*U,b*U,'#aef3ff',24,22);wave(c*U,d*U,'#ffffff',40,30);flare(c*U,d*U,[.5,.95,1],1.7,38,8);view.quick=26;view.shake=5;bubble=null}
  else if(name==='lob')puff(a*U,b*U,3);
  else if(name==='boom'){
    const X=a*U,Y=b*U; for(const [i,k] of c){touch(i);crumbs(i,k,3,2)} fire(X,Y,30); for(let n=0;n<14;n++)bit(X+rnd1(18),Y+rnd1(18),rnd1(.7),-.2-Math.random()*.7,40+Math.random()*34|0,'rgba(58,48,60,.75)',5+Math.random()*5,'puff');
    wave(X,Y,'#fffbe0',46,22);wave(X,Y,'#ff8a2a',62,34);flare(X,Y,[1,.72,.36],2,40,11);view.shake=7;view.streak+=e; if(d)pop([X,Y-14],`Boom! +${d}`,'#ffb03a',68,74);for(let n=0;n<Math.min(6,c.length);n++){const k=K[c[n*3%c.length][1]].bag;if(k)bit(X+rnd1(14),Y+rnd1(14),rnd1(1.4),-1.6,50+n*3,'',1,'loot',{k,to:'you'})}
  }
  else if(name==='oldboom'){const X=a*U,Y=b*U;wave(X,Y,'#aef3ff',46,24);stars(X,Y,26,'#aef3ff',2.6);flare(X,Y,[.5,.9,1],1.1,24)}
  else if(name==='pry'){const[x,y]=mid(a);for(let n=0;n<3;n++)bit(x+rnd1(5),y+rnd1(3),rnd1(1.1),-Math.random()*1.3,20,'q',2+Math.random()*2|0,'chip');stars(x,y-2,1,'#ffe07a',.8)}
  else if(name==='chest'){
    const[x,y]=mid(a), T={c:'+1 crystal',tnt:`+${c} dynamite`,bats:'Bats!',s:`+${c} stone`,i:`+${c} iron`,k:`+${c} coal`}[b]; pop([x,y-14],T,b==='c'?'#a6fff0':b==='tnt'?'#ffb03a':b==='bats'?'#e7c8ff':'#ffe07a',62,86);
    stars(x,y-3,30,b==='c'?'#a6fff0':'#ffe07a',2.4);wave(x,y,'#fff0a8',34,28);flare(x,y-4,b==='c'?[.45,1,.95]:[1,.85,.45],1.6,46,9);view.shake=3;
    if(KINDS.includes(b))for(let n=0;n<Math.min(5,c);n++)bit(x+rnd1(4),y-4,rnd1(1.3),-1.8-Math.random(),48+n*4,'',1,'loot',{k:b,to:'you'});
  }
  else if(name==='rattle'){for(let n=0;n<8;n++)bit(a*U+rnd1(6),b*U+2,rnd1(.3),Math.random()*.4,30+Math.random()*20|0,b<26?'s':'h',2+Math.random()*2|0,'chip');pop([a*U,b*U+12],'!','#ffab9c',56,30)}
  else if(name==='pour'){pop([a*U,b*U-14],'Run!','#ffb768',58,50);view.shake=Math.max(view.shake,3);for(let n=0;n<14;n++)bit(a*U+rnd1(7),b*U+rnd1(4),rnd1(1.1),-Math.random()*1.5,30+Math.random()*16|0,any(['#ffc247','#ff8a2a','#fff2b0']),Math.random()<.5?2:1,'ember',{hot:1})}
  else if(name==='eek'){
    const X=a*U,Y=(b+HH)*U; pop([X,b*U-16],d?`${any(['Yikes!','Hot!','Eek!'])} -${d}`:any(['Yikes!','Hot!','Eek!']),'#ffab9c',54,58); view.shake=Math.max(view.shake,2); view.bump=8;
    for(let n=0;n<8;n++)bit(X+rnd1(6),Y-1,rnd1(1.2),-.8-Math.random()*1.4,26+Math.random()*14|0,any(['#ffc247','#ff8a2a','#fff2b0']),Math.random()<.4?2:1,'ember',{hot:1}); puff(X,Y-1,5,'rgba(70,58,70,.7)',.6);
    if(c)bit(X+p.f*4,b*U-3,p.f*.3,-1.9,52,'',1,'burn',{k:K[c].bag});
  }
  else if(name==='oops'){const q=ghostPos();if(q)pop([q.x,q.y-16],`Oops! -${b}`,'#9ff0ff',42,50);view.gbump=8;say(any(SAY.burn),50)}
  else if(name==='shatter'){for(let n=0;n<16;n++)bit(a*U+rnd1(4),b*U-3,rnd1(2),-Math.random()*2.2,30+Math.random()*20|0,b<26?'s':'h',Math.random()*4|0,'chip');puff(a*U,b*U-2,8);view.shake=2}
  else if(name==='wake'){puff(a*U,b*U,2);pop([a*U,b*U-4],'!','#ffd84d',48,26)}
  else if(name==='bat'){if(c<0){pop([a*U,b*U-8],`${any(['How rude!','Ouch!','Pfft!'])} ${c}`,'#ff8a7a',50,60);stars(a*U,b*U,10,'#ff7a63',1.8);view.shake=3;return}pop([a*U,b*U-8],d?'Golden bat! +1 crystal':`Got one! +${c}`,d?'#ffe07a':'#e7c8ff',d?46:54,60);stars(a*U,b*U,18,'#c9a0ff',2);wave(a*U,b*U,'#c9a0ff',24,22);flare(a*U,b*U,[.8,.6,1],.9,20)}
  else if(name==='saw'){const[x,y]=mid(a);for(let n=0;n<2;n++)bit(x+rnd1(5),y+rnd1(5),rnd1(1),-Math.random(),18,b,2+Math.random()*2|0,'chip')}
  else if(name==='caught'){wave(a*U,b*U,'#ff7a63',60,34);wave(a*U,b*U,'#fff',34,22);flare(a*U,b*U,[1,.4,.35],1.6,44,8);stars(a*U,b*U,30,'#ffb0a6',2.8);view.shake=6;view.edge=0}
  else if(name==='lap'){view.edge=0;view.streak=0}
  else if(name==='level'){wave(p.x*U,p.y*U,'#fff6e6',34,26);flare(p.x*U,p.y*U,[1,.95,.8],1.5,44,8);for(let i=0;i<ALL.length;i++)if('ic'.includes(ALL[i]))dirty.add(i)}
  else if(name==='nowarp')pop([p.x*U,p.y*U-14],'Too hot down there','#ffab9c',38);
  else if(name==='flip'){view.flip=26;view.edge=36;view.edgeC=a>0?'gold':'ice';if(Math.random()<.45)say(any(a<0?SAY.lead:SAY.behind))}
  else if(name==='start'){G.run.skin=wear;if(arcade()&&S.loop>1){if(S.mode==='endless')turnPage();else touchAll();view.cam=camGoal();view.quick=20}bubble=null;view.gift=view.show=0;view.pieces=[];wave(p.x*U,(p.y+HH)*U,'#fff6e6',18,14);puff(p.x*U,(p.y+HH)*U,6)}
  else if(name==='ready'){if(mineShape==='strip')newWindow();else touchAll();bits=[];pops=[];falls=[];waves=[];flares=[];rifts=[];view.edge=0;view.show=view.gift?110:0;bubble=null;view.cam=camGoal();view.mood=0;view.streak=0;if(G.rival&&SKINS[G.rival.skin]&&G.rival.skin!==wear&&!FIGS.has(G.rival.skin+'ghostrun000'))sewing.unshift(...outfit('ghost',G.rival.skin)); if(G.twist){const k=G.twist;todo.unshift(()=>emblem(k))} if(G.twist==='thief')sewing.unshift(...outfit('thief',wear)); if(G.rival)say(any(caved()?SAY.guide:S.loop===2?SAY.hello:SAY.ready),200,true)}
  else if(name==='finish'){view.shake=a.win?3:5;view.flash=0;view.edge=0;if(a.win){wave(p.x*U,p.y*U,'#ffe07a',70,34);wave(p.x*U,p.y*U,'#ffffff',44,24);flare(p.x*U,p.y*U,[1,.9,.6],1.6,40)}if(!a.first)say(any(a.win?SAY.lost:SAY.won),80,true);if(a.win)stars(p.x*U,p.y*U,40,'#ffe07a',3)}
  else if(name==='rewind'){view.flash=.2;bubble=null;falls=[]}
  else if(name==='panel'){touchAll();view.cam=camGoal();bits=[];pops=[]}
  else if(name==='buy'){if(a==='pick')view.gift=S.lvl;if(a==='portal')view.pieces.push(S.portal-1)}
  else if(name==='escape'){touchAll();view.cam=camGoal();bits=[];pops=[];bubble=null}
}

/* ---------- once per step ---------- */
const camGoal=()=>{if(reel)return reel.cam;const v=view.H/(U*WP);if(lesson&&inStep('hands'))return TOP*U-view.H/WP*.7;if(G.st==='title')return TOP*U-view.H/WP*.63;return clamp(G.you.y-v*.42+(G.st==='run'?clamp(G.you.vy*.05,-1,1):0),-2.4,ROWS-v+5)*U};           // a little past the bottom, so you're never under your thumbs
function artTick(){
  view.clock++; for(const k of ['squash','mood','flip','bump','gbump','edge','show'])view[k]=k==='squash'?view[k]*.8:Math.max(0,view[k]-1);
  if(mineShape==='strip')followLeft(); view.shake*=.86; view.flash*=.86; view.cam+=(camGoal()-view.cam)*(G.st==='rewind'||view.quick-->0?.45:.16);
  const y=G.you, g=ghostPos(); if(bubble&&--bubble.l<=0)bubble=null; if(G.st==='escape'&&G.hold===140&&G.rival)say(any(SAY.bye),150,true);
  trickTick();
  for(const b of bits){
    b.l--; const age=b.L-b.l;
    if(b.kind==='burn'){b.vy=Math.min(2.6,b.vy+.13);if(!solid(Math.floor((b.x+b.vx)/U),Math.floor(b.y/U)))b.x+=b.vx;if(b.vy>0&&solid(Math.floor(b.x/U),Math.floor((b.y+3+b.vy)/U))){b.vx=b.vy=0;b.y=Math.floor((b.y+3)/U+.4)*U-3}else b.y+=b.vy;if(b.l<30&&b.l%3===0)bit(b.x+rnd1(3),b.y-2,rnd1(.2),-.4-Math.random()*.4,20,b.l%2?'#ff8a2a':'rgba(70,58,70,.8)',2,b.l%2?'ember':'puff',b.l%2?{hot:1}:{});continue}
    if(b.kind==='loot'){
      if(age<9){b.x+=b.vx;b.y+=b.vy;b.vy+=.14}
      else{const tx=b.to==='you'?y.x*U:g?g.x:b.x, ty=(b.to==='you'?y.y*U:g?g.y:b.y)-3;b.x+=(tx-b.x)*.27;b.y+=(ty-b.y)*.27;if(Math.hypot(tx-b.x,ty-b.y)<4){b.l=0;stars(tx,ty,3,b.to==='you'?KCOL[b.k]:'#aef3ff',.9)}}
    }else if(b.kind==='puff'||b.kind==='spark'||b.kind==='fire'){b.x+=b.vx;b.y+=b.vy;b.vx*=.92;b.vy*=.92}
    else if(b.kind==='leaf'){b.vy=Math.min(.55,b.vy+.02);b.x+=b.vx+Math.sin(b.l*.13+b.L)*.35;b.y+=b.vy;b.vx*=.97;if(solid(Math.floor(b.x/U),Math.floor(b.y/U)))b.vy=b.vx=0}
    else if(b.kind==='ember'){b.x+=b.vx+Math.sin(b.l*.1)*.2;b.y+=b.vy}
    else if(b.kind==='bird'){b.x+=b.vx;b.y+=b.vy+Math.sin(b.l*.15+b.vx*9)*.2}
    else{
      b.vy+=.15; if(solid(Math.floor((b.x+b.vx)/U),Math.floor(b.y/U)))b.vx*=-.4;else b.x+=b.vx;
      if(solid(Math.floor(b.x/U),Math.floor((b.y+b.vy)/U))){b.vy*=-.35;b.vx*=.6}else b.y+=b.vy;
    }
  }
  bits=bits.filter(b=>b.l>0); for(const p of pops){p.y-=p.l>p.L-12?1:.18;p.l--} pops=pops.filter(p=>p.l>0); for(const f of falls){f.l--;if(f.l===9){const d=f.c<4?-1:1,x=f.c*U+8;for(let n=0;n<16;n++)bit(x+d*n*3.4,TOP*U-2,d*(.2+n*.05)+rnd1(.2),-.15-Math.random()*.5,24+n,'rgba(226,206,186,.6)',3,'puff');view.shake=2.5}} falls=falls.filter(f=>f.l>0);
  for(const a of [waves,flares,rifts])for(let n=a.length-1;n>=0;n--)if(--a[n].l<=0)a.splice(n,1);
  if(G.st==='ready'){                          // new things get their moment before the clock starts
    if(view.show===104){const c=[0,[1,.76,.45],[.82,.82,1],[1,1,1],[.45,1,.95]][S.lvl]||[1,1,1];flare(y.x*U,y.y*U-23,c,1.3,96,8);wave(y.x*U,y.y*U-23,'#fff6e6',24,22);stars(y.x*U,y.y*U-23,18,'#fff6d6',1.8)}
    if(view.pieces.length&&view.clock%14===0){const[x,yy]=pieceAt(view.pieces.shift());wave(x,yy,'#7df0dc',26,30);flare(x,yy,[.5,1,.95],1.2,40,6);stars(x,yy,20,'#d9fffb',1.8)}
  }
  if(G.st==='run'&&view.streak>1&&view.clock%3===0)bit(y.x*U+rnd1(6),y.y*U+5,rnd1(.2),-.5,20,'#ffd84d',1,'spark');
  const mid9=view.left+VW/2; view.eye+=(mid9+(G.st==='title'?Math.sin(view.clock*.008)*10:(y.x*U-mid9)*.34)-view.eye)*.1;
  if(view.clock%9===0&&G.st!=='title'&&bits.length<120){                       // dust in the light, embers down deep
    const x=view.left+Math.random()*VW, yy=view.cam+Math.random()*view.H/WP; if(yy>TOP*U+8&&isOpen(x/U|0,yy/U|0))bit(x,yy,rnd1(.12),-.05,90,'rgba(255,236,200,.45)',.67,'ember');
    if(G.twist==='lava'){const l=lavaAt(G.t)*U;bit(Math.random()*AW,l-2,rnd1(.2),-.5-Math.random()*.5,60,'#ffb347',1,'ember',{hot:1})}
  }
}
const dayTime=()=>{if(caved())return Math.min(.96,.06+G.far/430);const c=view.clock%680;return G.st==='run'||G.st==='freeze'||G.st==='rewind'?G.t/RUN*1.02:G.st==='ready'?.03:G.st==='escape'?.12:c<600?c/600:1-(c-600)/80};

/* ---------- light: spreads through tunnels, soaks into rock, and falls off in steps, the way a 16-bit console would fake it ---------- */
/* the light is worked out for LW cells from cell LX on, two to a block */
let LW=AW/8, LX=0; const LMAX=60; let Lr=new Float32Array(LW*LMAX), Lg=Lr.slice(), Lb=Lr.slice(), La=Lr.slice(), [lightC,lightX]=mk(LW*8,LMAX*8,1), lightImg=lightX.createImageData(LW*8,LMAX*8), light32=new Uint32Array(lightImg.data.buffer);
const STEPS=SIMPLE?5:7, SOFTEN=SIMPLE?0:.5;
const AMB=[[6,[.86,.85,.9]],[9,[.7,.62,.68]],[16,[.56,.54,.68]],[27,[.5,.49,.72]],[43,[.43,.43,.7]]];
function spread(h){const W9=LW, R9=Lr, G9=Lg, B9=Lb, A9=La;         // fixed copies: these loops run thousands of times for every picture
 // every cell takes the brightest of what its neighbours pass on, twice in each direction
  for(let n=0;n<2;n++){
    for(let j=0,q=0;j<h;j++)for(let i=0;i<W9;i++,q++){
      const a=A9[q],d=a*a*1.06;let r=R9[q],g=G9[q],b=B9[q],v; if(i){v=R9[q-1]*a;if(v>r)r=v;v=G9[q-1]*a;if(v>g)g=v;v=B9[q-1]*a;if(v>b)b=v}
      if(j){const u=q-W9;v=R9[u]*a;if(v>r)r=v;v=G9[u]*a;if(v>g)g=v;v=B9[u]*a;if(v>b)b=v;if(i){v=R9[u-1]*d;if(v>r)r=v;v=G9[u-1]*d;if(v>g)g=v;v=B9[u-1]*d;if(v>b)b=v}if(i<W9-1){v=R9[u+1]*d;if(v>r)r=v;v=G9[u+1]*d;if(v>g)g=v;v=B9[u+1]*d;if(v>b)b=v}} R9[q]=r;G9[q]=g;B9[q]=b;
    }
    for(let j=h-1;j>=0;j--)for(let i=W9-1;i>=0;i--){
      const q=j*W9+i,a=A9[q],d=a*a*1.06;let r=R9[q],g=G9[q],b=B9[q],v; if(i<W9-1){v=R9[q+1]*a;if(v>r)r=v;v=G9[q+1]*a;if(v>g)g=v;v=B9[q+1]*a;if(v>b)b=v}
      if(j<h-1){const u=q+W9;v=R9[u]*a;if(v>r)r=v;v=G9[u]*a;if(v>g)g=v;v=B9[u]*a;if(v>b)b=v;if(i<W9-1){v=R9[u+1]*d;if(v>r)r=v;v=G9[u+1]*d;if(v>g)g=v;v=B9[u+1]*d;if(v>b)b=v}if(i){v=R9[u-1]*d;if(v>r)r=v;v=G9[u-1]*d;if(v>g)g=v;v=B9[u-1]*d;if(v>b)b=v}} R9[q]=r;G9[q]=g;B9[q]=b;
    }
  }
}
const STEPOF=Float32Array.from({length:258},(_,i)=>Math.round(Math.min(i,256)/256*STEPS)/STEPS*255); let litAt=-9, litX=0, litY=0, litH=0;       // the step that belongs to every brightness; when and where the light was last worked out
function light(g,top,AH,day,lamps){            // the light belongs to the mine, not to the screen, so it can be used for two frames in a row
  const age=view.clock-litAt; if(age!==1||litY*8>top||(litY+litH)*8<Math.min(top+AH,litY*8+LMAX*8)||g!==lo){shineOn(top,AH,day,lamps);litAt=view.clock}
  g.globalCompositeOperation='multiply'; g.drawImage(lightC,0,0,LW*8,litH*8,litX*8,litY*8-top,LW*8,litH*8); g.globalCompositeOperation='source-over';
}
function shineOn(top,AH,day,lamps){const W9=LW, R9=Lr, G9=Lg, B9=Lb, A9=La, out9=light32, X9=LX, H9=ROWS, T9=TOP;         // fixed copies: these loops run thousands of times for every picture
 const y0=Math.floor(top/8)-1, h=Math.min(LMAX,Math.ceil(AH/8)+4), s=sunAt(day), dark=G.twist==='dark'&&G.st!=='panel', AWL=W9*8; litX=X9; litY=y0; litH=h;
  for(let j=0;j<h;j++){const r=(y0+j)>>1;const sunny=r<T9, a1=sunny?s[0]/255:0, a2=sunny?s[1]/255:0, a3=sunny?s[2]/255:0; for(let i=0,q=j*W9;i<W9;i+=2){const a=sunny?.99:isOpen(i+X9>>1,r)?.925:.8;for(let n=0;n<2&&i+n<W9;n++,q++){A9[q]=a;R9[q]=a1;G9[q]=a2;B9[q]=a3}}}
  for(const [x,y,c,p] of lamps){
    const fx2=x/8-.5-X9, fy=y/8-.5-y0, i0=Math.floor(fx2), j0=Math.floor(fy);
    for(let j=j0;j<=j0+1;j++)for(let i=i0;i<=i0+1;i++){if(i<0||i>=W9||j<0||j>=h)continue;const q=j*W9+i, v=p*.88**Math.hypot(fx2-i,fy-j);R9[q]=Math.max(R9[q],c[0]*v);G9[q]=Math.max(G9[q],c[1]*v);B9[q]=Math.max(B9[q],c[2]*v)}
  }
  spread(h);
  for(let j=0;j<h;j++){
    const[p,q,u]=between(AMB,(y0+j)/2), k=dark?.05:1, a0=lerp(p[0],q[0],u)*k, a1=lerp(p[1],q[1],u)*k, a2=lerp(p[2],q[2],u)*k;
    for(let i=0;i<W9;i++){const n=j*W9+i;R9[n]=Math.min(1,a0+R9[n]*.95);G9[n]=Math.min(1,a1+G9[n]*.95);B9[n]=Math.min(1,a2+B9[n]*.95)}
  }
  const H8=h*8, out=out9, soft=SOFTEN/STEPS;
  for(let j=-1;j<h;j++){
    const a=Math.max(0,j)*W9, b=Math.min(h-1,j+1)*W9, Y0=j*8+4; for(let i=-1;i<W9;i++){     // between the middles of four cells
      const c=Math.max(0,i), d=Math.min(W9-1,i+1), A=a+c, B=a+d, C=b+c, E=b+d, X0=i*8+4, x0=X0<0?4:0, x1=X0+8>AWL?4:8;
      const ra=R9[A],rb=R9[B],rc=R9[C],rd=R9[E],ga=G9[A],gb=G9[B],gc=G9[C],gd=G9[E],ba=B9[A],bb=B9[B],bc=B9[C],bd=B9[E];
      if(!soft&&Math.abs(ra-rb)+Math.abs(ra-rc)+Math.abs(ra-rd)+Math.abs(ga-gb)+Math.abs(ga-gc)+Math.abs(ga-gd)+Math.abs(ba-bb)+Math.abs(ba-bc)+Math.abs(ba-bd)<.012){
        const m=Math.max(ra,ga,ba,.004), k=STEPOF[m*256|0]/m, col=(FULL|(ba*k&255)<<16|(ga*k&255)<<8|ra*k&255)>>>0; for(let y=0;y<8;y++){const Y=Y0+y;if(Y>=0&&Y<H8)out.fill(col,Y*AWL+X0+x0,Y*AWL+X0+x1)} continue;
      }
      for(let y=0;y<8;y++){
        const Y=Y0+y; if(Y<0||Y>=H8)continue; const v=(y+.5)/8, rl=ra+(rc-ra)*v, gl=ga+(gc-ga)*v, bl=ba+(bc-ba)*v, dr=(rb+(rd-rb)*v-rl)/8, dg=(gb+(gd-gb)*v-gl)/8, db=(bb+(bd-bb)*v-bl)/8; let r=rl+dr*(x0+.5), g2=gl+dg*(x0+.5), b2=bl+db*(x0+.5), o=Y*AWL+X0+x0;
        for(let x=x0;x<x1;x++,o++,r+=dr,g2+=dg,b2+=db){const m=r>g2?r>b2?r:b2:g2>b2?g2:b2, q=soft?m+BAYER[(Y&3)*4+(X0+x&3)]*soft:m, k=m<.004?0:STEPOF[q<0?0:q>1?256:q*256|0]/m; out[o]=FULL|(b2*k&255)<<16|(g2*k&255)<<8|r*k&255}
      }
    }
  }
  lightX.putImageData(lightImg,0,0,0,0,AWL,H8);
}

/* ---------- people ---------- */
const STANDS=1.5;                              // everyone stands a little back from the edge of the floor
const [slashC,slashX]=mk(38,38); for(let y=0;y<38*R;y++)for(let x=0;x<38*R;x++){const u=(x+.5)/R-19,v=(y+.5)/R-19,l=Math.hypot(u,v),a=-Math.atan2(v,u);if(a<0||a>1.3)continue;const q=1-a/1.3;if(l>16.4||l<16.4-3.2*q)continue;slashX.fillStyle=a<.4?'rgba(255,255,255,.95)':a<.85?'rgba(214,232,255,.6)':'rgba(190,214,255,.3)';slashX.fillRect(x/R,y/R,1/R,1/R)}          // the arc a tool leaves behind
function miner(g,x,y,o){                      // x and y are the middle of the body
  const F=o.f<0?-1:1, P=POSES[o.pose]||STAND, dig=!!o.dig, tool=o.lvl?o.rust?TOOLS.rusty:TOOLS[o.lvl]:null, big=o.huge?2:o.tiny?.62:1, p=(o.swing%10)/10, off=p<.4?lerp(-1.15,.4,ease(p/.4)):lerp(.4,-1.15,(p-.4)/.6), c=fig(o.set,POSES[o.pose]?o.pose:'idle',F<0,dig,o.skin||wear), k=o.size||1;
  g.save(); if(o.alpha!=null)g.globalAlpha=o.alpha; g.translate(fine(x),fine(y+HH*U-STANDS)); if(k!==1||o.sx)g.scale(k*(o.sx||1),k*(o.sy||1));
  if(!dig&&tool){g.save();g.translate(F*(P.lean+.6),-4.3+P.b);g.scale(F*big,big);g.rotate(-2.42+P.sway*.12);g.drawImage(tool,-1.5,-4.5);g.restore()}         // slung over the shoulder
  g.drawImage(c,-FIG.x,-FIG.y); if(G.twist==='heads'){g.save();g.scale(F,1);g.drawImage(mug(o.set,o.skin||wear),-18.6,-36.5,36,30);g.restore()}
  if(dig){
    const a=F>0?o.ang:Math.PI-o.ang;  g.translate(F*(P.lean-1.5),-7.7+P.b); g.scale(F,1);
    if(tool){
      if(o.long){g.rotate(a);g.fillStyle='#4f2c1e';g.fillRect(3,-1.1,o.long,2.2);g.fillStyle='#a06b3f';g.fillRect(3,-.75,o.long,1.1);g.drawImage(armOf(o.set,o.skin||wear),-1.8,-2.5);g.translate(o.long,0);g.rotate(off*.5);g.scale(big,big);g.drawImage(tool,1,-4.5)}
      else{g.rotate(a+off);if(p>.1&&p<.55){const q=g.globalAlpha;g.globalAlpha=q*.6*Math.sin((p-.1)/.45*Math.PI);g.drawImage(slashC,-19*big,-19*big,38*big,38*big);g.globalAlpha=q} g.save();g.scale(big,big);g.drawImage(tool,2.4,-4.5);g.restore();g.drawImage(armOf(o.set,o.skin||wear),-1.8,-2.5)}
    }else{g.rotate(a);g.drawImage(armOf(o.set,o.skin||wear),-1.8+(p<.4?lerp(0,4.6,ease(p/.4)):lerp(4.6,0,(p-.4)/.6)),-2.5)}
  }
  g.restore();
}
const pose=(vx,vy,walk,ground)=>!ground?(vy<0?'jump':'fall'):Math.abs(vx)>.6?'run'+(((Math.floor(walk*3.4)%8)+8)%8):view.clock%170<7?'blink':view.clock%104<52?'idle':'idle2';
const strideOf=(x,f)=>x*f*2.85;                // legs move with the ground, so nobody slides
function drawGhost(g){
  if(G.st==='title'){const c=view.clock%680;miner(g,6.15*U,(TOP-HH)*U-(c>300&&c<330?Math.abs(Math.sin((c-300)/30*TAU))*5:0),{set:'ghost',f:-1,lvl:3,pose:c%150<7?'blink':c%110<55?'idle':'idle2',alpha:.9});return}
  if(G.st==='escape'){if(!G.rival)return;const t=G.hold;miner(g,6.3*U,(TOP-HH)*U-(t>150&&t<290?Math.abs(Math.sin((t-150)*.12))*4:0),{set:'ghost',skin:G.rival.skin,f:-1,lvl:G.rival.lvl,pose:'idle',alpha:.9});return}
  const q=ghostPos(); if(!q)return; const r=G.rival, n=q.n, m=Math.max(0,n-1), vx=(r.x[n]-r.x[m])*60, vy=(r.y[n]-r.y[m])*60, going=G.st==='run'||G.st==='freeze';
  const tgt=going?r.g[n]:-1, [tx,ty]=tgt>=0?mid(tgt):[0,0], set=view.mood>0?'mad':'ghost', shake=view.mood>30?rnd1(1):0;
  const o={set,skin:r.skin,f:r.f[n],lvl:r.lvl||0,pose:going?(r.eeks||[]).some(([t])=>n>=t&&n-t<24)?'eek':pose(vx,vy,strideOf(r.x[n],r.f[n]||1),Math.abs(vy)<.7):view.clock%130<7?'blink':view.clock%104<52?'idle':'idle2',dig:tgt>=0,ang:Math.atan2(ty-q.y,tx-q.x),swing:n};
  if(going)for(const [d,a] of [[9,.1],[6,.18],[3,.28]]){const e=Math.max(0,n-d);miner(g,r.x[e]*U,r.y[e]*U,{...o,alpha:a,dig:false})}
  miner(g,q.x+shake+(G.st==='ready'?-13:0),q.y+(going?0:Math.sin(view.clock*.08)*.6),{...o,alpha:.88,f:G.st==='ready'?1:o.f});
}
function drawYou(g){
  if(reel){reel.film.act(g,reel.t);return}      // in a film, everybody follows the script
  const p=G.you, on=G.st==='run', s=view.squash, eek=on&&G.t-p.eek<24; if(G.st==='title'){const c=view.clock%680;miner(g,2.85*U,(TOP-HH)*U-(c>120&&c<150?Math.abs(Math.sin((c-120)/30*TAU))*5:0),{set:'you',f:1,lvl:4,pose:c%170<7?'blink':c%104<52?'idle':'idle2'});return} let x=p.x*U, y=p.y*U, size=1, alpha=1;
  if(G.st==='escape'){const t=G.hold;if(t>250){const u=ease(clamp((t-250)/45,0,1));y=lerp(y,GATE[1],u);size=1-u*.9;alpha=u<1?1:0}else if(t>228)y-=Math.sin((t-228)/22*Math.PI)*5}
  if(on&&view.streak>1)for(let k=Math.min(4,view.streak);k>0;k--){const n=G.run.x.length-1-k*3;if(n>=0)miner(g,G.run.x[n]*U,G.run.y[n]*U,{set:'gold',f:G.run.f[n],lvl:0,pose:'idle',swing:0,alpha:.5-.09*k})}
  const lift=G.st==='ready'&&view.show>0&&S.lvl?ease(clamp((110-view.show)/10,0,1))*ease(clamp(view.show/10,0,1)):0;
  if(lift>.05){g.save();g.translate(fine(x),fine(y-10-14*lift));g.rotate(-Math.PI/2);g.drawImage(TOOLS[S.lvl],-7,-4.5);g.restore()}
  if(G.twist==='ghost'&&live2()){alpha=.62;y+=Math.sin(view.clock*.12)*1.5}
  miner(g,x,y,{set:G.twist==='thief'?'thief':'you',huge:G.twist==='giant',tiny:G.twist==='arms',rust:G.twist==='rust',long:G.twist==='arm'&&p.tgt>=0?clamp(Math.hypot(mid(p.tgt)[0]-x,mid(p.tgt)[1]-y)-17,0,64):0,f:p.f,lvl:lift>.05?0:S.lvl,pose:eek?'eek':G.st==='escape'?(G.hold>228?'jump':'idle'):pose(on?p.vx:0,p.vy,p.walk,on?p.ground:true),dig:on&&inp.dig&&!odd().nodig&&!eek,ang:p.tgt>=0?Math.atan2(mid(p.tgt)[1]-y,mid(p.tgt)[0]-x):Math.atan2(p.aim[1],p.aim[0]),swing:p.swing,sx:1+s*.3,sy:1-s*.3,size,alpha});
}

/* ---------- bats, the robot, dynamite, and the ones chasing you ---------- */
const BLADE=clay(8,8,4,4,k=>{for(let n=0;n<10;n++){const a=n/10*TAU;k.poly([[Math.cos(a-.2)*2.2,Math.sin(a-.2)*2.2],[Math.cos(a+.08)*3.5,Math.sin(a+.08)*3.5],[Math.cos(a+.36)*2.2,Math.sin(a+.36)*2.2]],STEEL,{z:0,bevel:.4})}k.ball(0,0,2.6,2.6,STEEL,{z:.2,d:.7});k.ball(0,0,.85,.85,IRONY,{z:1.2})},{line:.3});
function robot2(g,x,y,f,cut,set,alpha,shine){
  const T=view.clock, X=fine(x*U), Y=fine(y*U+Math.sin(T*.12)*1.2);
  if(shine){fx(g,X-2.3,Y-1,1,1.4,'#c9fff6');fx(g,X+1.3,Y-1,1,1.4,'#c9fff6');if(T>>4&1)fx(g,X-.4,Y-5.5,.8,.8,'#ffb0a6');g.globalAlpha=.8;fx(g,X-1.5,Y+4.5,3,1.5,'#6fe6ff');fx(g,X-1,Y+6,2,1+(T>>1&1),'#c9fff6');g.globalAlpha=1;return}
  g.globalAlpha=alpha; if(cut>=0){const[cx,cy]=mid(cut),a=Math.atan2(cy-Y,cx-X),jig=T>>1&1?.4:-.4,bx=X+Math.cos(a)*9.5+jig,by=Y+Math.sin(a)*9.5;line(g,X-1,Y-1,bx-1,by-1,'#23273a',2);line(g,X-.5,Y-.5,bx-.5,by-.5,'#8f97a8',1);g.save();g.translate(bx,by);g.rotate(T*.7);g.drawImage(BLADE,-4,-4);g.restore()}
  g.save();g.translate(X,Y);g.scale(f,1);g.rotate(cut>=0?.1:Math.sin(T*.05)*.05);g.drawImage(BOTS[set],-6.5,-6);g.restore();g.globalAlpha=1;
}
function critters(g,shine){                   // drawn in the light, then again for whatever glows by itself
  const live=G.st==='run'||G.st==='ready'||G.st==='freeze', T=view.clock;
  if(live)for(const b of G.bats){
    const x=fine(b.x*U), y=fine(b.y*U), w=b.fly?(T>>2)+(b.x*9|0)&1:2, B=b.gold?GOLDBATS:b.rude?REDBATS:BATS; if(b.gold&&T%5===0&&!shine)bit(b.x*U+rnd1(6),b.y*U+rnd1(5),0,.1,22,'#ffe07a',1,'spark');
    if(shine)g.globalAlpha=.34; if(b.fly)g.drawImage(B[w],x-5.5,y-4.4);else g.drawImage(B[2],x-3.5,Math.floor(b.y)*U-.6+(Math.sin(T*.05+b.x*7)>.9?.67:0)); g.globalAlpha=1;
  }
  if(!shine&&(live||G.st==='rewind'))for(const d of G.drips){
    const m=d.r<26?0:1, X=d.c*U+2, Y=fine(d.y*U); if(d.st==='fall')for(let q=1;q<4;q++){g.globalAlpha=.16;g.drawImage(SPIKES[m],X,Y-q*4);g.globalAlpha=1} g.drawImage(SPIKES[m],X+(d.st==='shake'&&!CALM?(T>>1&1?.7:-.7):0),Y-(d.st==='fall'?0:1.2));
    if(d.st==='shake'&&T%3===0)bit(d.c*U+8+rnd1(5),Y+3,rnd1(.2),.3,26,m?'h':'s',3,'chip');
  }
  if(G.army&&G.twist==='army'&&(live||G.st==='rewind'))for(const b of G.army)robot2(g,b.x,b.y,b.f,G.st==='run'?b.cut:-1,'you',1,shine);
  if(G.bot&&G.st!=='escape')robot2(g,G.bot.x,G.bot.y,G.bot.f,G.st==='run'?G.bot.cut:-1,'you',1,shine);
  const r=G.rival; if(r&&r.bx&&r.bx.length&&(live||G.st==='rewind')){const n=Math.min(ghostAt(),r.bx.length-1);robot2(g,r.bx[n],r.by[n],1,-1,'ghost',.7,shine)}
  if(!shine)for(const b of G.bombs){g.save();g.translate(b.x*U,b.y*U);g.rotate((FUSE-b.l)*.4);g.drawImage(STICK,-2.5,-4.5);g.restore();if(b.l%2===0)bit(b.x*U,b.y*U-5,rnd1(.5),-.6,12,b.l%4?'#ffe07a':'#ff8a2a',1,'spark')}
}
function drawHunters(g){
  for(const h of G.hunt){
    const q=hunterAt(h); if(!q)continue; const o=h.run, n=q.n, m=Math.max(0,n-1), vx=(o.x[n]-o.x[m])*60, vy=(o.y[n]-o.y[m])*60, tgt=o.g[n]??-1, [tx,ty]=tgt>=0?mid(tgt):[0,0];
    if(n===0&&G.st==='run'){puff(q.x*U,(q.y+HH)*U,5,'rgba(255,150,140,.6)');wave(q.x*U,q.y*U,'#ff7a63',18,16)}
    const l={set:'mad',skin:o.skin,f:o.f[n]||1,lvl:o.lvl||0,pose:pose(vx,vy,strideOf(o.x[n],o.f[n]||1),Math.abs(vy)<.7),dig:tgt>=0,ang:Math.atan2(ty-q.y*U,tx-q.x*U),swing:n};
    for(const [d,a] of [[6,.14],[3,.26]]){const e=Math.max(0,n-d);miner(g,o.x[e]*U,o.y[e]*U,{...l,alpha:a,dig:false})} miner(g,q.x*U,q.y*U,{...l,alpha:.94});
  }
}

/* ---------- lava ----------
   The rules move drops, eight by eight to a block. Here the drops become one smooth body: a glowing front you look into,
   a surface that reaches back to the wall, and dark crust drifting on top. */
let sheet=new Uint8Array(0);
function gather(q,W,H,r0,r1,wall){            // drops falling over a ledge become one sheet of lava, bent at the top, without holes
  if(sheet.length<q.length)sheet=new Uint8Array(q.length); const m=sheet, C=W/8; r0=Math.max(0,r0-32); r1=Math.min(H,r1+8); m.set(q.subarray(r0*W,r1*W),r0*W);
  const rock=(x,y)=>x<0||x>=W||y>=H||wall[(y>>3)*C+(x>>3)], ARC=[0,0,1,3];
  for(let r=r0>>3;r<(r1>>3);r++)for(let c=0;c<C;c++)for(const d of [-1,1]){
    const y=r*8+7, x=d>0?c*8+7:c*8; if(rock(x,y)||!rock(x,y+1)||rock(x+d,y)||rock(x+d,y+1))continue;       // a ledge
    let fed=false; for(let k=0;k<4;k++)if(q[y*W+x-d*k])fed=true;
    let top=-1, end=-1, a=9, b=0, first=true;
    const pour=()=>{if(top<0||!b)return;const lip=first&&fed&&top-y<9;for(let k=lip?1:a;k<=b;k++)for(let v=lip?y+ARC[k]:top+(k===a&&b>a?1:0);v<=end;v++)if(rock(x+d*k,v))break;else m[v*W+x+d*k]=1};
    for(let v=y;v<r1&&!rock(x+d,v);v++){
      let any=false; for(let k=1;k<4;k++){const u=x+d*k;if(rock(u,v)||!q[v*W+u])continue;any=true;if(!rock(u,v+1)&&!q[(v+1)*W+u]){a=Math.min(a,k);b=Math.max(b,k)}}
      if(any){if(top<0)top=v;end=v}else if(top>=0&&v-end>6){pour();first=false;top=-1;a=9;b=0}
    }
    pour();
  }
  for(let x=0;x<W;x++)for(let y=r0,last=-9;y<r1;y++)if(m[y*W+x]){for(let v=last+1;last>=0&&y-last<6&&v<y;v++)m[v*W+x]=1;last=y}
  for(let y=r0+1;y<r1-1;y++)for(let x=0;x<W;x++){const i=y*W+x;if(m[i]&&!m[i-W]&&!m[i+W]&&!rock(x,y+1))m[i]=0}           // a single stray drop in the air isn't worth drawing
  for(let y=r0;y<r1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(m[i]||!m[i-1]||rock(x,y))continue;if(m[i+1])m[i]=1;else if(x<W-2&&m[i+2]&&!rock(x+1,y))m[i]=m[i+1]=1}
  return m;
}
const HEAT=ramp('#4a0d1c #8c1a1e #c8361b #f0641d #ff962b #ffc849 #ffee98 #fffdf0'), heat8=HEAT.map(pack), hotOf=t=>heat8[t<0?0:t>7?7:Math.round(t)];       // eight tones, from dark crust to white heat
const poolOf=rows=>{const f=mk(AW,rows*U), p=mk(AW,rows*U), a=f[1].createImageData(MW,rows*PB), b=p[1].createImageData(MW,rows*PB);return{rows,front:f,back:p,a,b,f32:new Uint32Array(a.data.buffer),b32:new Uint32Array(b.data.buffer),wet:new Set(),at:-99,q:null}};
let bigPool=null, smallPool=null;
/* Every drop spreads a little, so drops that touch melt into one body with a soft outline. Rock beside lava counts as lava, so it sits flush
   against floors and walls. Three maps, one value per drop: how much lava, how much of it is falling, and how deep below the surface. */
const SKIN=.3, SYRUP=.55; let LV=new Float32Array(0), LF=LV, LD=LV, L0=LV, L1=LV, L2=LV;
function smear(src,out,W,h){                   // a soft 5 by 5 brush, sideways and then up and down
  for(let y=0;y<h;y++){const o=y*W;let any=false;for(let x=0;x<W;x++)if(src[o+x]){any=true;break}if(!any){L2.fill(0,o,o+W);continue}
    for(let x=0;x<W;x++){const p=o+(x<2?0:x-2),q=o+(x<1?0:x-1),r=o+(x>W-2?W-1:x+1),t=o+(x>W-3?W-1:x+2);L2[o+x]=(src[p]+src[t]+4*(src[q]+src[r])+6*src[o+x])/16}}
  for(let y=0;y<h;y++){const o=y*W,p=(y<2?0:y-2)*W,q=(y<1?0:y-1)*W,r=(y>h-2?h-1:y+1)*W,t=(y>h-3?h-1:y+2)*W;for(let x=0;x<W;x++)out[o+x]=(L2[p+x]+L2[t+x]+4*(L2[q+x]+L2[r+x])+6*L2[o+x])/16}
}
function melt(L,q,W,H,a,b,T,moving,wall,eye){ // works out rows a to b of the picture, only where there is lava
  const C=W/8, r0=Math.max(0,a*8), r1=Math.min(H,(b+1)*8), y0=Math.max(0,r0-6), y1=Math.min(H,r1+4), h=y1-y0, n=W*h, m=moving&&wall?gather(q,W,H,r0,r1,wall):q, solidB=(c,r)=>wall?c<0||c>=C||r*8>=H||!!wall[r*C+c]:false;
  if(L0.length<n){LV=new Float32Array(n);LF=new Float32Array(n);LD=new Float32Array(n);L0=new Float32Array(n);L1=new Float32Array(n);L2=new Float32Array(n)}
  for(const i of L.wet){const c=i%COLS,r=i/COLS|0;if(r<a||r>b)continue;for(let y=0;y<PB;y++){const o=(r*PB+y)*MW+c*PB;L.f32.fill(0,o,o+PB);L.b32.fill(0,o,o+PB)}}
  /* the lava itself, how deep each drop is, and whether it hangs in a narrow stream */
  LV.fill(0,0,n); LF.fill(0,0,n); LD.fill(0,0,n);
  for(let x=0;x<W;x++)for(let y=y0;y<y1;y++){if(!m[y*W+x])continue;let e=y;while(e<y1&&m[e*W+x])e++;let up=0;while(up<30&&y-up-1>=Math.max(0,r0-32)&&m[(y-up-1)*W+x])up++;const tall=clamp((e-y+up-4)/4,0,1);for(let v=y;v<e;v++){const i=(v-y0)*W+x;LV[i]=1;LF[i]=tall;LD[i]=Math.min(16,v-y+up)}y=e}
  for(let y=0;y<h;y++)for(let x=0;x<W;x++){if(!LV[y*W+x])continue;let e=x;while(e<W&&LV[y*W+e])e++;const r=(y+y0)>>3,k=solidB((x-1)>>3,r)&&solidB(e>>3,r)?0:clamp((10-(e-x))/3,0,1);for(let u=x;u<e;u++)LF[y*W+u]*=k;x=e}
  if(wall)for(let r=y0>>3;r<=(y1-1)>>3;r++)for(let c=0;c<C;c++){if(!wall[r*C+c])continue; const X=c*8,Y=r*8;       // two drops deep into the rock
    const copy=(x,y,u,v)=>{if(y<y0||y>=y1||v<y0||v>=y1||u<0||u>=W)return;const i=(y-y0)*W+x,j=(v-y0)*W+u;if(LV[j]&&!wall[(v>>3)*C+(u>>3)]){LV[i]=1;LF[i]=LF[j];LD[i]=LD[j]}};
    for(let k=0;k<8;k++)for(let d=0;d<2;d++){copy(X+k,Y+d,X+k,Y-1);copy(X+k,Y+7-d,X+k,Y+8);copy(X+d,Y+k,X-1,Y+k);copy(X+7-d,Y+k,X+8,Y+k)}
    for(let d=0;d<4;d++){const u=d&1,v=d>>1;copy(X+u,Y+v,X-1,Y-1);copy(X+7-u,Y+v,X+8,Y-1);copy(X+u,Y+7-v,X-1,Y+8);copy(X+7-u,Y+7-v,X+8,Y+8)}
  }
  for(let i=0;i<n;i++){LF[i]*=LV[i];LD[i]*=LV[i]} smear(LV,L0,W,h); smear(LF,L1,W,h); LF.set(L1.subarray(0,n)); smear(LD,L1,W,h); LD.set(L1.subarray(0,n));
  if(moving&&L.mem&&L.mem.length===n&&L.y0===y0&&L.q===q&&Math.abs(T-L.at)<9)for(let i=0;i<n;i++){const v=L.mem[i]=L.mem[i]*(1-SYRUP)+L0[i]*SYRUP;LV[i]=v}else{LV.set(L0.subarray(0,n));L.mem=LV.slice(0,n)} L.y0=y0;       // it follows its drops lazily, which makes it look thick
  const hot2=new Uint8Array(C*(b+2)); for(let y=0;y<h;y++)for(let x=0;x<W;x++)if(LV[y*W+x]>.12)for(let d=0;d<4;d++){const u=clamp(x+(d&1?2:-2),0,W-1)>>3,v=(y+y0+(d>1?3:-2))>>3;if(v>=a&&v<=b)hot2[v*C+u]=1}
  const now2=new Set(), wobX=new Float32Array(PB), at=(M,k,fx,fy,o)=>{const p=M[o]+(M[o+k]-M[o])*fx,q2=M[o+W]+(M[o+W+k]-M[o+W])*fx;return p+(q2-p)*fy};
  for(let r=a;r<=b;r++)for(let c=0;c<C;c++){
    if(!hot2[r*C+c]||solidB(c,r))continue; now2.add(r*COLS+c); for(let k=0;k<PB;k++){const wx=c*U+(k+.5)/R;wobX[k]=Math.sin(wx*.42+T*.06)*.13+Math.sin(wx*.17-T*.035)*.15}
    for(let Y=r*PB;Y<(r+1)*PB;Y++){ const wy=(Y+.5)/R, base=wy/2-1.03-y0;
      for(let k=0;k<PB;k++){
        const X=c*PB+k, wx=(X+.5)/R, cy=clamp(base-wobX[k],0,h-1.001), iy=cy|0, fy=cy-iy; let cx=clamp(wx/2-.5,0,W-1.001), ix=cx|0, f=0, v=at(LV,1,cx-ix,fy,iy*W+ix);
        if(v<.04)continue; f=clamp(at(LF,1,cx-ix,fy,iy*W+ix)/v,0,1); if(f>.05){cx=clamp(cx+(haze(wy*.21-T*.15,7)-.5)*.7*f+(haze(wx*.7+30,wy*.4-T*.28)-.5)*.5*f,0,W-1.001);ix=cx|0;v=at(LV,1,cx-ix,fy,iy*W+ix)}
        if(v<SKIN)continue; const d=v<.6875?(v-SKIN)*5.32:v<.9375?2.06+(v-.6875)*8:4.06+(v-.9375)*32; let g2=3, g1=3;       // d: how far inside the outline
        if(f<.98){const deep=at(LD,1,cx-ix,fy,iy*W+ix)/v*2, cr=haze(wx*.15+T*.0042,wy*.21-T*.002)*.72+haze(wx*.4-T*.005+40,wy*.46+9)*.28+Math.min(.05,deep*.003);
          g1=d<.55?6:d<1.05?5:d<1.6?4:cr>.69?1:cr>.605?2:cr>.57?4:cr<.33?4:3}                            // a bright line on top, dark crust with a glowing rim, hot spots
        if(f>.02){const q=haze(wx*1.05+7,wy*.1-T*.07), q2=haze(wx*2.1+20,wy*.24-T*.168); g2=d<.55?3+(q>.55?1:0):3.1+Math.min(1,d/3)*1.1+(q-.5)*4.4+(q2-.5)*1.1}
        L.f32[Y*MW+X]=hotOf(g1+(g2-g1)*f+f*(1-f)*2);
      }
    }
  }
  /* the surface, seen from a little above, reaches back to the wall */
  for(const i of [...now2]){ const c=i%COLS, r=i/COLS|0;
    for(let k=0;k<PB;k++){ const X=c*PB+k, wx=(X+.5)/R;
      for(let Y=r*PB;Y<(r+1)*PB;Y++){
        if(!L.f32[Y*MW+X]||Y>0&&L.f32[(Y-1)*MW+X]||Y===r*PB&&(r===0||solidB(c,r-1)||r===a))continue; const top=Y/R, cy=clamp(top/2-.6-y0,0,h-1.001), iy=cy|0, cx=clamp(wx/2-.5,0,W-1.001), ix=cx|0, v=at(LV,1,cx-ix,cy-iy,iy*W+ix), f=v>.04?clamp(at(LF,1,cx-ix,cy-iy,iy*W+ix)/v,0,1):0;
        const back=(3.9+(top-(a+b+1)*U/2)*.012)*(1-f); if(back<.7)continue; const rw=Math.max(0,Math.floor((top-1)/U)), wl=wall&&(c===0||wall[rw*C+c-1])&&eye>c*U?(eye-c*U)*DX:0, wr=wall&&(c===COLS-1||wall[rw*C+c+1])&&eye<(c+1)*U?((c+1)*U-eye)*DX:0;
        for(let y=Y-1;y>=Math.max(a*PB,Math.round((top-back)*R));y--){
          const u=(top-(y+.5)/R)/back; if(L.f32[y*MW+X]||wall&&wall[(y/PB|0)*C+c])break; if(wx-c*U<wl*u||(c+1)*U-wx<wr*u)continue;
          const n1=haze(wx*.24+T*.011,u*1.4+T*.006+top*.1); L.b32[y*MW+X]=hotOf(u<.16?6:u>.84?2:n1>.62?3:n1<.36?5:4); if(y<r*PB)now2.add((y/PB|0)*COLS+c);
        }
      }
    }
  }
  const paint2=new Set(now2); for(const i of L.wet)if((i/COLS|0)>=a&&(i/COLS|0)<=b)paint2.add(i); for(const i of paint2){const c=i%COLS*PB,r=(i/COLS|0)*PB;L.front[1].putImageData(L.a,0,0,c,r,PB,PB);L.back[1].putImageData(L.b,0,0,c,r,PB,PB)}
  for(const i of L.wet)if((i/COLS|0)<a||(i/COLS|0)>b)now2.add(i); L.wet=now2; L.q=q; L.at=T;
}
/* the manual draws a small tank of its own; part: 'back' is the surface behind you, 'front' is what you wade into */
function drawLava(g,q,W,H,a,b,T,moving,embers,wall,part,eye=AW/2){
  smallPool=smallPool||poolOf(3); if(part!=='front')melt(smallPool,q,W,H,a,b,T,moving,wall,eye); if(part!=='front')g.drawImage(smallPool.back[0],0,0); if(part!=='back')g.drawImage(smallPool.front[0],0,0);
}
function pools(g,part,a,b){
  if(!G.lava)return; bigPool=bigPool||poolOf(ROWS); const moving=G.still<=6, L=bigPool, T=view.clock;
  if(part==='back'&&(L.q!==G.lava||Math.abs(T-L.at)>=(moving?3:9)||L.a0!==a||L.b0!==b)){melt(L,G.lava,LW2,LH2,a,b,T,moving,G.wall,view.eye);L.a0=a;L.b0=b;
    if(G.st==='run'||G.st==='ready')for(const i of L.wet)if(Math.random()<(moving?.09:.02)){const X=i%COLS*U+Math.random()*U,Y=(i/COLS|0)*U+Math.random()*U;if(isOpen(X/U|0,Y/U|0))bit(X,Y,rnd1(.3),-.3-Math.random()*.6,40,any(['#ffb347','#ffd36a','#ff8a2a']),Math.random()<.4?1:.67,'ember',{hot:1})}}
  const y=a*U, h=(b-a+1)*U; g.drawImage(L[part][0],0,y,AW,h,0,y,AW,h);
}
/* a whole mine full of it, for when it rises */
let seaC=null, crestC=null;
function sea(){
  if(seaC)return; const [c,g]=mk(AW,64), img=g.createImageData(MW,64*R), D=new Uint32Array(img.data.buffer); for(let y=0;y<64*R;y++)for(let x=0;x<MW;x++){const wx=x/R,wy=y/R,k=Math.min(1,Math.min(wy,64-wy)/8),n=.47+(haze(wx*.13+3,wy*.17)*.7+haze(wx*.36+50,wy*.4)*.3-.47)*k;D[y*MW+x]=hotOf(n>.66?1:n>.59?2:n>.56?4:n<.34?4:3)} g.putImageData(img,0,0); seaC=c;
  const [d,e]=mk(AW,12), im2=e.createImageData(MW,12*R), E=new Uint32Array(im2.data.buffer); for(let y=0;y<12*R;y++)for(let x=0;x<MW;x++){const wx=(x+.5)/R,wy=(y+.5)/R,n=haze(wx*.24,wy*.5+20),q=wy-5,u=1-wy/5;E[y*MW+x]=hotOf(wy<5?u>.86?2:u<.16?6:n>.62?3:n<.36?5:4:q<.55?7:q<1.1?6:q<2?5:q<2.8?4:3)} e.putImageData(im2,0,0); crestC=d;
}
function rise(g,y,top,AH){                     // the surface at y, waves included
  sea(); const T=view.clock; for(let k=0,Y=y+6;Y<top+AH;k++,Y+=60)g.drawImage(seaC,0,2,AW,60,0,Y+Math.sin(T*.03+k)*0,AW,60.4);
  for(let x=0;x<AW;x+=1){const w=Math.sin(x*.13+T*.08)*1.2+Math.sin(x*.31-T*.05)*.6;g.drawImage(crestC,x,0,1,12,x,y-5+fine(w),1,12)}
}

/* ---------- props ---------- */
const TRUNKS=new Map(), trunk=(r,last)=>{const v=r%3,key=v+(last?3:0);let c=TRUNKS.get(key);if(!c)TRUNKS.set(key,c=clay(20,16,10,0,k=>{
  const m=stuff(RAMP.w.slice(0,5),{grain:.62,gx:1.5,gy:.2}); k.pill(0,-9,0,last?15:26,4.5,last?4.9:4.5,m,{d:.85}); for(let n=0;n<4;n++){const x=-3+n*2+hash(n,v,301)*.8;k.pill(x,-3+hash(n,v,302)*6,x+.3,8+hash(n,v,303)*10,.55,.4,m,{z:3.3-Math.abs(x)*.45})} if(v===1&&!last){k.ball(1.2,8,1.5,1.9,m,{z:3.2,d:.7});k.ball(1.2,8,.7,1,stuff('#2e1812'),{z:4})}
  if(last)for(const [x,q] of [[-5.6,1.5],[5.8,1.6],[-1.8,1.2],[2.6,1.3]])k.pill(x*.45,11,x,15.6,1.7,q*.6,m,{z:2.6-Math.abs(x)*.3});
},{line:.5}));return c};
const TIMBER=later({post:()=>post(0),foot:()=>post(1),frame:()=>frame2(),log:()=>clay(12,66,6,66,k=>k.pill(0,-68,0,3,4.5,4.6,stuff(RAMP.w.slice(0,5),{grain:.62,gx:1.5,gy:.2}),{d:.85}),{line:.5})}), post=last=>clay(9,16,4.5,0,k=>{const m=stuff(RAMP.w.slice(1),{grain:.55,gx:3,gy:.4,spec:.12,gloss:8});k.slab(-2.6,-3,5.2,last?18.6:24,m,{round:.5,bevel:.9});k.mark(-.9,-1,-.7,15,.14,stuff('#4f2c1e'));k.mark(1.1,3,1.2,18,.12,stuff('#4f2c1e'));if(last)k.slab(-3.7,13,7.4,2.9,stuff(RAMP.w.slice(0,4),{grain:.5,gx:.5,gy:3}),{z:.7,round:.5,bevel:.7})},{line:.5});
const frame2=()=>clay(46,18,23,0,k=>{const m=stuff(RAMP.w.slice(1),{grain:.6,gx:.4,gy:3.2,spec:.15,gloss:8}), n=stuff(RAMP.w.slice(1),{grain:.5,gx:1.6,gy:1.6});for(const s of [-1,1])k.pill(s*1.5,13.4,s*9.2,4.6,1.15,1.15,n,{z:-1.4});k.slab(-21.6,.1,43.2,5.1,m,{z:.6,round:.6,bevel:1});for(const x of [-18.6,-1.4,16.4]){k.slab(x-.5,.3,3.2,4.7,IRONY,{z:1.5,round:.4,bevel:.4});k.ball(x+1.1,1.6,.45,.45,STEEL,{z:2.1});k.ball(x+1.1,3.8,.45,.45,STEEL,{z:2.1})}},{line:.5});
const [ovalC,ovalX]=mk(24,8); disc(ovalX,12,4,10.5,'rgba(10,4,20,.5)',3.4);
const lanternAt=(c,r)=>[c*U+8+(c%2?13:-13),r*U+11];
/* where a spot on the front ends up when it's pushed back: t is 0 at the front and 1 at the far wall */
const DX=.058, DY=4.3, DK=.021; let midY=0;
const pushX=(x,t)=>view.eye+(x-view.eye)*(1-DX*t), pushY=(y,t)=>y-t*(DY+(y-midY)*DK);
function slice(g,c,t,m,top,AH){         // a whole layer, pushed back by t. m: how far it sticks out past the sides
  const y0=Math.max(0,top-2), y1=Math.min(ROWS*U,top+AH+14); if(y1<=y0)return; const x=pushX(BASE*U-m,t), X=pushX((BASE+PW)*U+m,t), y=pushY(y0,t), Y=pushY(y1,t); g.drawImage(c,0,y0,PW*U+m*2,y1-y0,x,y,X-x,Y-y);
}
function under(g,x,y,w,a=1){                   // a soft shadow on the floor below something
  const c=Math.floor(x/U); let r=Math.floor(y/U); for(let n=0;n<4;n++,r++)if(solid(c,r))break; if(!solid(c,r))return; const d=r*U-y, q=clamp(1-d/46,0,1)*a; if(q<=.02||d<-3)return; g.globalAlpha=q; g.drawImage(ovalC,x-w*(1.15-q*.15),r*U-STANDS-1.6,w*2*(1.15-q*.15),3.4); g.globalAlpha=1;
}
const RAILS=(g,a,b)=>{for(const i of RAIL){const r=i/COLS|0,c=i%COLS;if(r<a||r>b||!isOpen(c,r)||isOpen(c,r+1))continue;const y=(r+1)*U;for(const [t,k] of [[.8,.72],[.22,1]]){const x0=pushX(c*U,t),x1=pushX((c+1)*U,t),yy=pushY(y,t);fx(g,x0,yy-1,x1-x0+.4,1.3,'#2a2436');fx(g,x0,yy-1,x1-x0+.4,.67,k<1?'#7f879c':'#b9c2d4');fx(g,x0,yy-1,x1-x0+.4,.34,k<1?'#a5adc0':'#eef3fb')}}};
function props(g,a,b){
  RAILS(g,a,b); const sw=view.clock;
  for(let r=a;r<=b;r++)for(let c=CA;c<=CB;c++){
    const i=r*COLS+c, k=G.grid[i], X=c*U, Y=r*U;
    if(k==='w'){
      const last=G.grid[i+COLS]!=='w', first=G.grid[i-COLS]!=='w', dy=last?-STANDS+.6:0; if(last)under(g,X+8,Y+15,8,.8); g.drawImage(trunk(r,last),X-2,Y+dy);
      const d=G.dmg[i]/K.w.hp; if(d>0){const n=Math.ceil(d*6*R), left=G.you.x*U<X+8;for(let q=0;q<n;q++){const h=Math.max(.5,(n-q)/R*1.35),x=left?X+3.6+q/R:X+12.2-q/R;fx(g,x,Y+9-h/2,1/R,h,q>n-3?'#4f2c1e':q%3?'#f4d59f':'#dcb27a');fx(g,x,Y+9-h/2-1/R,1/R,1/R,'#2e1812')}}
      if(first){const t=TREES[G.twist==='gold'?'y':'g'][c>4?1:0];g.drawImage(t,fine(X+8-33+Math.sin(sw*.025+c)*.9),Y-32)}
    }else if(r<TOP&&k==='s'){under(g,X+8,Y+15,10,.9);g.drawImage(BOULDER[0],X-4,Y+16-19-STANDS+.5);                 // the ground is painted from the grass down, so a rock on top of it is a thing of its own
    }else if(k==='q'){const d=G.dmg[i]/K.q.hp,j=d>0&&!CALM?Math.sin(sw*1.1)*(d>.6?1:.6):0;under(g,X+8,Y+15,8.5);g.drawImage(CHEST[0],fine(X+1+j),Y+5-STANDS-(d>.75&&sw%6<3?1:0));
    }else if(k==='t'){
      const first=G.grid[i-COLS]!=='t', last=G.grid[i+COLS]!=='t'; if(last)under(g,X+8,Y+15,6,.8); g.drawImage(last?TIMBER.foot:TIMBER.post,X+3.5,Y-(last?STANDS:0));
      if(first){
        const x0=Math.max(0,X+8-23), x1=Math.min(AW,X+8+23); g.drawImage(TIMBER.frame,x0-(X-15),0,x1-x0,18,x0,Y,x1-x0,18);
        const[lx,ly]=lanternAt(c,r); if(lx>2&&lx<AW-2&&isOpen(lx/U|0,r)){g.save();g.translate(lx,Y+4.6);g.rotate(Math.sin(sw*.045+c*2)*.09);g.drawImage(LANTERN,-3.5,0);g.restore()}
      }
      const d=G.dmg[i]/K.t.hp;if(d>0)for(let q=0;q<Math.ceil(d*4.4*R);q++){const h=Math.max(.5,(14-q)/R*1.1);fx(g,(G.you.x*U<X+8?X+5.4+q/R:X+10.4-q/R),Y+7-h/2,1/R,h,'#f4d59f')}
    }else if(G.dmg[i]>0&&K[k]){g.drawImage(CRACKS[clamp(G.dmg[i]/K[k].hp*4|0,0,3)],X,Y)}
  }
  if(G.st==='run'||G.st==='freeze')for(const i of G.opens){under(g,i%COLS*U+8,(i/COLS|0)*U+15,8.5);g.drawImage(CHEST[1],i%COLS*U+1,(i/COLS|0)*U+5-STANDS)}
  for(const f of falls){const t=1-f.l/34, dir=f.c<4?-1:1;g.save();g.globalAlpha=clamp(f.l/10,0,1);g.translate(f.c*U+8,TOP*U);g.rotate(dir*ease(t)*1.35);g.drawImage(TIMBER.log,-6,-66);g.drawImage(TREES[f.gold?'y':'g'][f.c>4?1:0],-33,-96);g.restore()}
}
const CRACKS=[1,2,3,4].map(n=>{const[c,g]=mk(U,U);for(let a=0;a<n*2+1;a++){let x=8,y=8,t=a/(n*2+1)*TAU+hash(a,3)*1.1;for(let k=0;k<(2+n*1.7)*R;k++){const w=lerp(1,.34,k/((2+n*1.7)*R));fx(g,x+.34,y+.34,w,w,'rgba(255,240,230,.26)');fx(g,x,y,w,w,'rgba(12,5,18,.92)');x+=Math.cos(t)/R;y+=Math.sin(t)/R;if(k%2)t+=(hash(a,k,n)-.5)*.95}}return c});

let cellarC=null; const cellar=()=>{                    // the rock under the last row, darker with every step down
  if(cellarC)return cellarC; const [c,g]=mk(PW*U,U*6), img=g.createImageData(MW,PB*6), D=new Uint32Array(img.data.buffer); for(let r=0;r<6;r++){const L=lutOf(RAMP.b,Math.max(0,1-r*.18));for(let q=0;q<PW;q++)rockTile('b',q,ROWS+r);const v=GRAIN.b.v;for(let i=0;i<MW*PB;i++)D[r*PB*MW+i]=L[v[(ROWS+r)*PB*MW+i]]}
  g.putImageData(img,0,0); return cellarC=c;
};

/* ---------- one picture of the world ---------- */
const [skyC,skyX]=mk(AW,180), skyLay=mk(AW,180)[0]; let skyKey='';
let LOH=330; const [loC,lo]=mk(VW,LOH);
const [beamC,beamX]=mk(64,48); for(let y=0;y<48*R;y++)for(let x=0;x<64*R;x++){const u=(x+.5)/R,v=(y+.5)/R-24,l=Math.hypot(u,v),w=Math.abs(v)/(u+3);if(w>.4||l>50)continue;const a=(l<18?.4:l<34?.26:.14)*(w<.24?1:.55);beamX.fillStyle=`rgba(255,226,164,${a})`;beamX.fillRect(x/R,y/R,1/R,1/R)}          // the headlamp: a cone in three steps
const topOf=()=>Math.floor(view.cam*R+1e-6)/R; const leftOf=()=>Math.floor(view.left*R+1e-6)/R;          // the camera moves in whole pixels
let fancy=2;                                   // 2: everything. 1 and 0 leave things out when a phone can't keep up
function paintSky(g,day,ground,odd2){
  const sh=Math.max(150,ground), key=Math.round(day*110)+'|'+sh, s=skyAt(day);
  if(skyKey!==key){
    skyKey=key; if(skyC.h<sh){skyC.height=Math.round(sh*R);skyC.h=sh;level(skyX)} sky(skyX,AW,sh,day,sh*.66,sh-14,6.4); const sun=sunAt(day).map(v=>55+v*.8);
    HILLS3.forEach((c,n)=>skyX.drawImage(tinted(c,mix(s[3],s[4],.4),[.5,.26,.06][n],sun),0,sh-86+[4,8,10][n]));
  }
  g.save(); g.beginPath(); g.rect(0,0,AW,ground+1); g.clip(); g.translate(0,ground-sh); g.drawImage(skyC,0,0,AW,sh,0,0,AW,sh);
  [[14,30,0],[88,20,1],[150,52,2]].forEach(([x,y,n])=>{g.globalAlpha=day>.9?.22:.92;g.drawImage(CLOUDS[n],fine((x+view.clock*(.05+n*.02))%(AW+70)-62),sh-128+y);g.globalAlpha=1});
  if(odd2.sky)odd2.sky(g,sh); g.restore();
}
function paintWorld(){
  lo.dx=leftOf(); CA=Math.max(0,Math.floor(lo.dx/U)-1); CB=Math.min(COLS-1,Math.ceil((lo.dx+VW)/U)+1); LX=LW*8<AW?(Math.floor(lo.dx/16)-3)*2:0;
  const g=lo, AH=Math.ceil(view.H/WP)+2, top=topOf(), odd2=reel?reel.fx:caved()?FX.cavein:live2()||G.st==='rewind'?FX[G.twist]||NONE:NONE, day=odd2.day??dayTime(), ground=TOP*U-top, going=G.st==='run'||G.st==='freeze', p=G.you, T=view.clock, title=G.st==='title', gate=title?10:reel?reel.gate:S.portal;          // gate: how many pieces of the portal are standing
  flush(); midY=top+AH/2; level(g); g.globalAlpha=1; g.globalCompositeOperation='source-over'; g.imageSmoothingEnabled=false; px(g,0,0,AW,AH,'#07050b');
  const r0=Math.max(0,Math.floor(top/U)), r1=Math.min(ROWS-1,Math.ceil((top+AH)/U));
  if(ground>-6){
    paintSky(g,day,Math.max(0,ground),odd2); g.save(); g.translate(0,-top); const y=pushY(TOP*U,1);
    fx(g,0,y-2.6,AW,8,rgb(mix(RAMP.g[1],skyAt(day)[4],.12))); g.drawImage(tuftC,0,0,AW,14,0,y-13.6,AW,11.6);
    paintRing(gate); if(gate>=10){const o=G.st==='escape'?clamp((G.hold-60)/70,0,1):reel?reel.swirl:1;if(o>0)swirl(g,GATE[0],GATE[1],T,ease(o))} g.drawImage(ringC,GATE[0]-RCX,GATE[1]-RCY); g.restore();
  }
  /* the mine, from the far wall to the front */
  g.save(); g.translate(0,-top); const y9=pushY(TOP*U,1); g.beginPath(); g.rect(0,Math.max(y9,top),AW,AH); g.clip();
  slice(g,wallC,1,WM,top,AH); slice(g,now.dusk[0],1,0,top,AH); if(fancy)casts(g); g.restore(); g.save(); g.translate(0,-top);
  if(fancy>1){for(let n=6;n>0;n--)slice(g,n>3?now.far[0]:now.rim[0],n/6.6,EDGE2,top,AH)}else for(const n of [5,3,1])slice(g,n>3?now.far[0]:now.rim[0],n/5.6,EDGE2,top,AH);
  const sy=Math.max(0,top), h=Math.min(top+AH-sy,ROWS*U-sy); if(h>0)g.drawImage(now.land[0],0,sy,PW*U,h,BASE*U,sy,PW*U,h); g.restore();
  if(ROWS*U-top<AH)for(let x=Math.floor(lo.dx/(PW*U))*PW*U;x<lo.dx+loC.w;x+=PW*U){if(Math.round(x/(PW*U))%2){g.save();g.translate(x+PW*U,0);g.scale(-1,1);g.drawImage(cellar(),0,ROWS*U-top);g.restore()}else g.drawImage(cellar(),x,ROWS*U-top)}
  if(odd2===FX.ice)g.translate(0,-top); if(odd2.back)odd2.back(g,top,AH); if(odd2===FX.ice)g.translate(0,top);
  g.translate(0,-top);
  if(ground>-8)for(let c=0;c<COLS;c++)if(!isOpen(c,TOP))g.drawImage(tuftC,c*U,0,U,14,c*U,TOP*U-14.4,U,12);           // the grass grows behind the trees, so you can see yourself chop
  props(g,r0,r1); pools(g,'back',r0,r1);
  if(odd2===FX.rainbow)odd2.front(g,top,AH);
  { const q=ghostPos(); if(G.st!=='escape'||G.hold<250)under(g,(title?2.85*U:p.x*U),(title?TOP-.01:p.y+HH-.01)*U,6.2); if(q)under(g,q.x+(G.st==='ready'?-13:0),q.y+HH*U-.2,6,.55); for(const h2 of G.hunt){const e=hunterAt(h2);if(e)under(g,e.x*U,(e.y+HH)*U-.2,6,.7)} }
  critters(g,false); drawGhost(g); drawHunters(g); if(odd2.behind&&G.st!=='panel')odd2.behind(g); drawYou(g); if(odd2.front&&odd2!==FX.rainbow)odd2.front(g,top,AH);
  if(ground>-8)for(let c=0;c<COLS;c++)if(!isOpen(c,TOP)&&G.grid[(TOP-1)*COLS+c]!=='w')g.drawImage(frontC,c*U,0,U,8,c*U,TOP*U-7.4,U,8);
  for(const b of bits){
    if(b.kind==='spark'||b.kind==='fire'||b.hot)continue; const u=b.l/b.L;
    if(b.kind==='chip'){g.globalAlpha=Math.min(1,b.l/8);g.save();g.translate(fine(b.x),fine(b.y));g.rotate((b.l>>2)*(b.vx>0?.6:-.6));g.drawImage(chipOf(b.c,b.s),-3,-3);g.restore();g.globalAlpha=1}
    else if(b.kind==='puff'){const q=smoke(b.c),s=b.s*(1.5-u*.85);g.globalAlpha=q.a*Math.min(1,u*1.7);g.drawImage(q,b.x-s,b.y-s,s*2,s*2);g.globalAlpha=1}
    else if(b.kind==='bird'){const x=fine(b.x),y=fine(b.y),w=b.l>>2&1;for(const s of [-1,1])for(let q=0;q<4;q++)fx(g,x+s*q*.67,y+(w?-q*.45:q*.34),.7,.67,b.c);fx(g,x-.3,y,.9,1,b.c)}
    else if(b.kind==='burn'){const v=clamp(b.l/26,0,1),w=9*v;if(w>.5)g.drawImage(ICON[b.k],b.x-w/2,b.y+3-w*.9,w,w*.9)}
    else if(b.kind==='loot')g.drawImage(ICON[b.k],fine(b.x)-ICON[b.k].w/2,fine(b.y)-ICON[b.k].h/2);
    else if(b.kind==='leaf'){g.globalAlpha=Math.min(1,b.l/12);g.save();g.translate(b.x,b.y);g.rotate(b.l*.09+b.s);g.scale(1,.5+.5*Math.abs(Math.sin(b.l*.11+b.s)));g.fillStyle=b.c;g.fillRect(-1.2,-.55,2.4,1.1);g.fillRect(-.7,-.85,1.5,1.7);g.restore();g.globalAlpha=1}
    else{g.globalAlpha=b.l<8?b.l/8:1;fx(g,b.x-b.s/2,b.y-b.s/2,b.s,b.s,b.c);g.globalAlpha=1}
  }
  // light
  const lamps=[], q=ghostPos(), wob=1+Math.sin(T*.31)*.02, dark=G.twist==='dark', px0=title?2.85*U:p.x*U;
  lamps.push([px0+p.f*3,p.y*U-5,[1,.86,.62],(G.st==='escape'&&G.hold>290?0:1.12)*wob]); if(q)lamps.push([q.x,q.y,view.mood>0?[1,.45,.42]:[.42,.85,1],dark?.75:.7]);
  for(let r=r0;r<=r1;r++)for(let c=CA;c<=CB;c++){
    const k=G.grid[r*COLS+c]; if(k==='c'&&(reel||!locked(k))&&r<lavaAt(G.t)&&!hiddenAt(r*COLS+c,k))lamps.push([c*U+8,r*U+8,[.3,1,.93],(dark?.3:.62)+Math.sin(T*.05+c*2+r)*.05]);
    else if(k==='t'&&G.grid[(r-1)*COLS+c]!=='t'&&!dark){const[x,y]=lanternAt(c,r);if(x>2&&x<AW-2&&isOpen(x/U|0,r))lamps.push([x,y,[1,.72,.38],.95+Math.sin(T*.21+c*3)*.05])}
  }
  if(G.lava)for(let r=r0;r<=r1;r++)for(let c=0;c<COLS;c++){const n=wet(c,r);if(n>3)lamps.push([c*U+8,r*U+8,[1,.45,.16],(.5+.38*Math.min(1,n/30))+Math.sin(T*.06+c*2+r)*.05])}
  for(let Q2=G.grid.indexOf('q');Q2>=0;Q2=G.grid.indexOf('q',Q2+1))lamps.push([Q2%COLS*U+8,(Q2/COLS|0)*U+9,[1,.86,.45],dark?.5:.66+Math.sin(T*.08)*.08]);
  if(gate>=10)lamps.push([GATE[0],GATE[1],[.5,1,.95],.9]);
  for(const h2 of G.hunt){const e=hunterAt(h2);if(e)lamps.push([e.x*U,e.y*U,[1,.4,.36],.72])} for(const b of G.bombs)lamps.push([b.x*U,b.y*U,[1,.7,.35],.8+Math.random()*.3]); if(G.bot)lamps.push([G.bot.x*U,G.bot.y*U,[.55,1,.95],dark?.6:.5]);
  for(const f of flares)lamps.push([f.x,f.y,f.c,f.p*Math.min(1,f.l/f.L*1.5)]);
  if(odd2.lamps)odd2.lamps(lamps);
  const lava=lavaAt(G.t)*U; if(G.twist==='lava')for(let x=8;x<AW;x+=16)lamps.push([x,lava-4,[1,.45,.16],1]);
  level(g); light(g,top,AH,day,lamps);
  // things that shine by themselves
  g.translate(0,-top); pools(g,'front',r0,r1); g.globalAlpha=dark?.35:.82; if(h>0)g.drawImage(now.glow[0],0,sy,PW*U,h,BASE*U,sy,PW*U,h); g.globalAlpha=1;
  if(gate&&ground>-6){          // the runes glow, but not through whoever stands in front of them
    g.save();g.beginPath();g.rect(0,0,AW,TOP*U);for(const [x,y] of [[px0,title?(TOP-HH)*U:p.y*U],q?[q.x+(G.st==='ready'?-13:0),q.y]:[-99,0]])if(y>0)g.rect(x-6.4,y-11.4,12.8,19);g.clip('evenodd');g.globalAlpha=.75+Math.sin(T*.07)*.2;g.drawImage(runeC,GATE[0]-RCX,GATE[1]-RCY);g.restore();g.globalAlpha=1}
  if(G.twist==='lava'&&lava<top+AH)rise(g,lava,top,AH);
  g.globalCompositeOperation='lighter'; const glow=(n,x,y,r,a)=>{g.globalAlpha=a;g.drawImage(HALO[n],x-r,y-r,r*2,r*2);g.globalAlpha=1};
  if(p.y>TOP&&!title&&G.st!=='escape'&&fancy){const dig=G.st==='run'&&inp.dig,a=dig?Math.atan2(p.aim[1],p.aim[0]):p.f>0?.12:Math.PI-.12;view.beam=view.beam==null?a:view.beam+Math.atan2(Math.sin(a-view.beam),Math.cos(a-view.beam))*.22;g.save();g.translate(p.x*U+p.f*4,p.y*U-7);g.rotate(view.beam);g.globalAlpha=dark?.6:.34;g.drawImage(beamC,2,-24);g.restore();g.globalAlpha=1}
  glow('warm',px0+p.f*7,p.y*U-8,11,G.st==='escape'&&G.hold>280?0:.26); if(q)glow(view.mood>0?'red':'ice',q.x,q.y-2,17,.4);
  for(const [x,y,c,s] of lamps)if(c[0]===1&&c[2]===.38)glow('warm',x,y+1,16,.4*s);else if(c[2]===.16&&c[1]===.45&&G.twist!=='lava')glow('red',x,y,21,.32*s);else if(c[0]===.3)glow('aqua',x,y,14,.26*s);
  if(gate>=10)glow('aqua',GATE[0],GATE[1],46,.4+Math.sin(T*.06)*.08); if(S.lvl===4&&going)glow('aqua',p.x*U+p.f*6,p.y*U,9,.4);
  critters(g,true); g.globalCompositeOperation='source-over';  for(const b of bits)if(b.kind==='fire'){const u=b.l/b.L,s=b.s*(1.15-u*.4),n=u>.82?0:u>.6?1:u>.4?2:u>.2?3:4;g.globalAlpha=n>3?u*3.4:1;g.save();g.translate(b.x,b.y);g.rotate(b.L+b.l*.05);g.drawImage(FIREBALL[n],-s,-s,s*2,s*2);g.restore()} g.globalCompositeOperation='lighter'; for(const b of bits)if(b.kind==='fire'&&b.l/b.L>.45){const s=b.s*1.7;g.globalAlpha=.13;disc(g,b.x,b.y,s*.8,'#ff9a3a')} g.imageSmoothingEnabled=false; g.globalAlpha=1;
  for(const h2 of G.hunt){const e=hunterAt(h2);if(e)glow('red',e.x*U,e.y*U-2,16,.45)} for(const b of G.bombs)glow('gold',b.x*U,b.y*U-4,10,.7);
  for(const f of flares)if(f.rays){            // rays turning slowly around the source
    const u=1-f.l/f.L, r=lerp(16,58,ease(Math.min(1,u*2.2))), a=f.l/f.L>.5?1:f.l/f.L>.25?.6:.3, c=f.c.map(v=>v*255); g.save(); g.translate(fine(f.x),fine(f.y)); g.rotate(CALM?.2:(T>>1)*.04);
    for(const [q,k] of [[1,.12],[.68,.14],[.4,.18]]){g.fillStyle=rgb(c,k*a);for(let n=0;n<f.rays;n++){g.rotate(TAU/f.rays);const l=r*q*(n%2?.72:1);g.beginPath();g.moveTo(0,0);g.lineTo(l,-l*.14);g.lineTo(l,l*.14);g.fill()}} g.restore();
  }
  for(const w of waves){const u=ease(1-w.l/w.L);g.globalAlpha=w.l/w.L>.55?1:w.l/w.L>.25?.6:.3;hoop(g,w.x,w.y,2+w.r*u,lerp(2.4,.5,u),w.c)} g.globalAlpha=1;
  for(const b of bits)if(b.kind==='spark'||b.hot){g.globalAlpha=Math.min(1,b.l/8);fx(g,b.x-b.s/2,b.y-b.s/2,b.s,b.s,b.c);if(b.s>=1){g.globalAlpha*=.4;fx(g,b.x-b.s,b.y-b.s/6,b.s*2,b.s/3,b.c);fx(g,b.x-b.s/6,b.y-b.s,b.s/3,b.s*2,b.c)}} g.globalAlpha=1; g.globalCompositeOperation='source-over';
  for(let r=r0;r<=r1;r++)for(let c=CA;c<=CB;c++){const i=r*COLS+c,k=G.grid[i],moved=G.moved&&G.moved.has(i)&&'ick'.includes(k);if(!reel&&locked(k)||hiddenAt(i,k)||(k!=='c'&&k!=='q'&&!moved&&!(k==='i'&&G.twist==='rush')))continue;const t=(T+hash(c,r,6)*200)%(k==='q'||moved?60:110);if(t<14){const x=c*U+4+hash(c,r,7)*8,y=r*U+3+hash(c,r,8)*7,n=1.9*Math.sin(t/14*Math.PI);fx(g,x-n,y-.17,n*2,.34,'#fff');fx(g,x-.17,y-n,.34,n*2,'#fff');fx(g,x-.5,y-.5,1,1,'#fff')}}
  if(odd2.glow)odd2.glow(g,top,AH);
  for(const w of rifts)swirl(g,w.x,w.y,T*2.4,Math.max(.05,.56*Math.sin(Math.PI*Math.min(1,(1-w.l/w.L)*1.15+.06))));
  // what past you will take, and what you're aiming at
  if(G.rival&&(G.st==='ready'||G.st==='run')){
    for(let j=G.ri;j<G.rival.ev.length;j++){const i=G.rival.ev[j][1],k=G.base[i];if(!ORE.includes(k)||G.grid[i]!==k||(i/COLS|0)>=lavaAt(G.t))continue;const wood=k==='w'||k==='t';if(wood&&G.grid[i-COLS]===k)continue;let tall=1;while(wood&&G.grid[i+tall*COLS]===k)tall++;const X=i%COLS*U,Y=(i/COLS|0)*U,h2=tall*U;if(Y+h2<top||Y>top+AH)continue;
      const soonish=going&&G.rival.ev[j][0]-G.gt<150; g.strokeStyle='rgba(12,40,60,.55)'; g.lineWidth=1.7; g.strokeRect(X+.5,Y+.5,15,h2-1); g.strokeStyle=soonish&&(T>>3)%2&&!CALM?'#ffffff':'#6fe6ff'; g.lineWidth=1; g.setLineDash([3.4,2.6]); g.lineDashOffset=-(T>>(soonish?1:3))%6; g.strokeRect(X+.5,Y+.5,15,h2-1); g.setLineDash([])}
  }
  if(G.st==='run'&&p.tgt>=0){const X=p.tgt%COLS*U,Y=(p.tgt/COLS|0)*U,c=locked(G.grid[p.tgt])?'#ff7a63':'#fff';for(const [u,v] of [[0,0],[1,0],[0,1],[1,1]])for(const [o,k] of [[.45,'rgba(10,4,16,.6)'],[0,c]]){fx(g,X-1+u*13+o,Y-1+v*17+o,5,1,k);fx(g,X-1+u*17+o,Y-1+v*13+o,1,5,k)}}
  level(g); if(odd2.last)odd2.last(g,top,AH);
}
function casts(g){                             // shadows on the far wall
  const go=(c,ox,oy,x,y,a)=>{if(y<TOP*U+4)return;g.globalAlpha=a;g.drawImage(darkOf(c),fine(pushX(x,.9)-ox+2.6),fine(pushY(y,.9)-oy+1.2))}, p=G.you, on=G.st==='run', q=ghostPos();
  if(G.st!=='escape')go(fig('you',on?pose(p.vx,p.vy,p.walk,p.ground):'idle',p.f<0),FIG.x,FIG.y,p.x*U,(p.y+HH)*U,.42); for(const b of G.bats)if(b.fly)go(BATS[(view.clock>>2)+(b.x*9|0)&1],5.5,4.4,b.x*U,b.y*U,.34); if(G.bot)go(BOTS.you,6.5,6,G.bot.x*U,G.bot.y*U,.34);
  for(const h of G.hunt){const e=hunterAt(h);if(e)go(fig('mad','idle',(h.run.f[e.n]||1)<0,false,h.run.skin||wear),FIG.x,FIG.y,e.x*U,(e.y+HH)*U,.3)} for(const d of G.drips)if(d.st!=='fall')go(SPIKES[d.r<26?0:1],6,0,d.c*U+8,d.y*U,.4); g.globalAlpha=1;
}
