/* Me, Myself & Mine: how Cave-in looks.
   The mine is hundreds of blocks long, so only a window of it is painted. The window moves along with you, and everything behind you comes down. */

/* ---------- the shape of the long mine ---------- */
const SHAPES={}, STEP9=12, STRIPSIZE={PW:36,VW:192,LOH:440};           // columns painted at a time, art units across the screen (12 blocks instead of 9), and down it
function swap(was,to){                         // put one set of canvases away and take out the other
  SHAPES[was]={PW,BASE,MW,MH,WP,GRAIN,now,soon,nextOf,RAIL,wallC,wallX,wallAt,LW,LX,Lr,Lg,Lb,La,lightC,lightX,lightImg,light32,cellarC,LOH,VW};
  AW=COLS*U; const q=SHAPES[to];
  if(q)({PW,BASE,MW,MH,WP,GRAIN,now,soon,nextOf,RAIL,wallC,wallX,wallAt,LW,LX,Lr,Lg,Lb,La,lightC,lightX,lightImg,light32,cellarC,LOH,VW}=q);
  else{
    ({PW,VW,LOH}=STRIPSIZE); BASE=0; MW=PW*PB; MH=ROWS*PB; WP=720/VW; GRAIN={}; now=sheets(); soon=null; nextOf=''; RAIL=new Set(); cellarC=null; wallAt=ROWS*U; [wallC,wallX]=mk(PW*U+WM*2,ROWS*U,WR);
    LW=VW/8+12; Lr=new Float32Array(LW*LMAX); Lg=Lr.slice(); Lb=Lr.slice(); La=Lr.slice(); [lightC,lightX]=mk(LW*8,LMAX*8,1); lightImg=lightX.createImageData(LW*8,LMAX*8); light32=new Uint32Array(lightImg.data.buffer);
  }
}
function refit(was,to){                        // the mine has another shape from now on
  swap(was,to); const wide=to==='strip'?2:0; loC.w=VW+wide; loC.h=LOH; loC.width=Math.round(loC.w*R); loC.height=Math.round(LOH*R); dirty.clear(); nextDirty.clear(); litAt=-9; view.left=0; view.eye=VW/2; if(typeof fit==='function')fit();
}
function borrow(f){                            // paint something in the shape of the normal mine, like the instructions, whatever is being played
  if(mineShape==='plain')return f(); const was=mineShape; [COLS,ROWS,TOP]=MINESIZE.plain; swap(was,'plain'); try{return f()}finally{[COLS,ROWS,TOP]=MINESIZE[was];swap('plain',was)}
}
function wallStrip(x0,x1){                     // the far wall between two places in the window, in art units
  const W=Math.round((x1-x0)*WR), H=ROWS*U*WR, img=wallX.createImageData(W,H), D=new Uint32Array(img.data.buffer);
  for(let y=0;y<H;y++){const wy=(y+.5)/WR;for(let x=0;x<W;x++){
    const wx=x0+(x+.5)/WR-WM+BASE*U, yy=wy+(haze(wx*.05,wy*.075)-.5)*34, m=yy<8*U?'d':yy<13.6*U?'s':'h', s=m==='h'?19:15; let a=Math.floor(wx/s), b=Math.floor(wy/s), d1=1e9, d2=1e9, id=0, ox=0, oy=0;
    for(let j=b-1;j<=b+1;j++)for(let i=a-1;i<=a+1;i++){const u=(i+.12+.76*HAZE[(j&255)<<8|i&255])*s-wx,v=(j+.12+.76*HAZE[(i+90&255)<<8|j+31&255])*s-wy,d=u*u+v*v;if(d<d1){d2=d1;d1=d;id=HAZE[(i+7&255)<<8|j+53&255];ox=-u;oy=-v}else if(d<d2)d2=d}
    const e=Math.sqrt(d2)-Math.sqrt(d1), f=ox*LITX+oy*LITY; D[y*W+x]=wallLut[m][e<1.2?0:e<2.3&&f>0?(id>.3?3:2):e<4.4&&f<0?1:id>.62?2:1+(f>s*.12?1:0)];
  }}
  wallX.putImageData(img,Math.round(x0*WR),0);
}
let wallDone=0; const wallTo=x=>{x=Math.min(x,PW*U+WM*2);while(wallDone<x){const a=wallDone;wallDone=Math.min(PW*U+WM*2,a+16);wallStrip(a,wallDone)}}, wallLeft=()=>wallDone<PW*U+WM*2;          // painted this far, in art units from the left of the window
function newWindow(){                          // a new mine: paint what's on the screen now, and the rest in spare moments
  BASE=0; now.sig=[]; dirty.clear(); touchAll(); view.left=leftGoal(); view.eye=view.left+VW/2; wallDone=0;
}
function moveWindow(){                         // far enough along: keep what's still in the picture, and paint the next stretch
  while(Math.floor(view.left/U)-4-BASE>=STEP9&&BASE+PW<COLS){
    BASE+=STEP9; const by=STEP9*PB; for(const k of ['land','rim','far','dusk','glow']){const[c,g]=now[k];g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='copy';g.drawImage(c,-by/R,0,c.width,c.height);g.globalCompositeOperation='source-over';level(g)}
    for(let r=0;r<ROWS;r++)for(let c=BASE+PW-STEP9-1;c<Math.min(COLS,BASE+PW);c++)dirty.add(r*COLS+c);
    wallX.setTransform(1,0,0,1,0,0); wallX.globalCompositeOperation='copy'; wallX.drawImage(wallC,-STEP9*U*WR/wallC.R,0,wallC.width,wallC.height); wallX.globalCompositeOperation='source-over'; level(wallX);
    wallDone=Math.max(0,Math.min(wallDone,PW*U)-STEP9*U);
  }
}
const leftGoal=()=>clamp(G.you.x*U-VW*(G.st==='ready'&&G.rival?.14:.36),0,AW-VW);            // before you start, both of you fit in the picture
function followLeft(){view.left+=(leftGoal()-view.left)*(view.quick>0?.45:.13);moveWindow()}

/* ---------- rocks ---------- */
const ROCKS9=[0,1,2,3].map(n=>clay(20,18,10,9,k=>lump(k,0,0,[7.6,6.6,5.6,4.6][n],stuff(RAMP.s,{grain:.34,spec:.15}),n*5+2))), PEBBLES9=[0,1,2].map(n=>clay(8,8,4,4,k=>lump(k,0,0,2.6-n*.5,stuff(RAMP.s,{grain:.3}),n*3+1)));
let heapC=null; const HEAPW=192, heap=()=>{    // rubble that has come to rest: one picture, used again and again
  if(heapC)return heapC; const [c,g]=mk(HEAPW,24*U); px(g,0,0,HEAPW,24*U,'#1a1626');
  for(let r=-.5;r<24;r+=.46)for(let q=0;q<HEAPW/U*2;q++){const j=Math.round(r*3),h=a=>hash(q+a*57,j*7+a,91),x=q/2+(h(1)-.5)*.34+(j%2)*.24,s=ROCKS9[h(3)*3.4|0];for(const o of [-HEAPW,0,HEAPW]){const X=x*U+o;if(X<-14||X>HEAPW+14)continue;g.save();g.translate(fine(X),fine(r*U));g.rotate(Math.round(h(4)*24)/4);g.drawImage(s,-10,-9);g.restore()}}
  return heapC=c;
};
/* everything left of xf has come down. Right at the edge, rocks are still falling. top and bottom are rows */
function cascade(g,xf,T,top,bottom,left,busy=1){
  const flat=(xf-1.5)*U, x0=Math.max(left*U-8,0); if(flat>x0){const h=(bottom-top)*U;for(let x=Math.floor(x0/HEAPW)*HEAPW;x<flat;x+=HEAPW){const a=Math.max(x,x0),b=Math.min(x+HEAPW,flat);if(b>a)g.drawImage(heap(),a-x,0,b-a,h,a,top*U,b-a,h)}}
  for(let r=top-.9;r<bottom+.1;r+=.46)for(let c=Math.floor(xf*2)/2-2.5;c<=xf+1.2;c+=.5){
    const q=Math.round(c*2), j=Math.round((r-top)*3), h=a=>hash(q+a*57,j*7+a,91), x=c+(h(1)-.5)*.34+(j%2)*.24, late=(xf-x)*1.35-h(2)*.8-(bottom-r)*.1; if(late<0||r<top-.3&&h(5)<.45||x*U<left*U-12)continue;
    const u=Math.min(1,late/.7), y=u<1?lerp(top-1.4,r,u*u):r; g.save();g.translate(fine(x*U),fine(y*U));g.rotate(Math.round((h(4)*6+(u<1?u*3:0))*4)/4);g.drawImage(ROCKS9[h(3)*3.4|0],-10,-9);g.restore();
  }
  const n9=fancy>1?16:8; for(let n=0;n<n9*busy;n++){const k=(T>>2)+n*3,h=a=>hash(n,a,k%97),x=xf+.5+(h(1)-.5)*1.7,y=lerp(top-.4,bottom+.1,h(2)),w=3+h(4)*6,q=smoke(['rgba(75,69,96,.85)','rgba(95,88,119,.85)','rgba(120,111,144,.8)'][n%3]);g.globalAlpha=q.a;g.drawImage(q,x*U-w,y*U-w,w*2,w*2);g.globalAlpha=1}
  for(let n=0;n<9*busy;n++){const u=(T*.04+hash(n,5,3))%1,x=xf+1.2+hash(n,2,4)*3;g.drawImage(PEBBLES9[n%3],fine(x*U)-4,fine(lerp(top,bottom-.2,u*u)*U)-4)}
}
/* signs every 50 blocks, and a flag where you got to last time */
const PLANK9=clay(46,22,23,2,k=>{const w=stuff(RAMP.w.slice(1),{grain:.5,gx:3,gy:.5,spec:.1});for(const x of [-15,15])k.pill(x,-2,x,6,.5,.5,stuff('#8f8a9c'),{z:0});k.slab(-21,5,42,13,w,{z:1.4,round:.8,bevel:1.1});for(const x of [-18.6,18.6])k.ball(x,11.5,.8,.8,IRONY,{z:2.8})});
const SIGN9=new Map(), signOf=s=>{let c=SIGN9.get(s);if(!c){const[q,g]=mk(46,22);g.drawImage(PLANK9,0,0);g.font=`12px ${FACE}`;g.textAlign='center';g.fillStyle='#2b1720';g.fillText(lingo(s,'c'),23,17.4);SIGN9.set(s,c=q)}return c};
function marks9(g){
  const a=view.left/U-CAVEIN.x0-3, b=a+VW/U+6; for(let m=Math.max(50,Math.ceil(a/50)*50);m<b;m+=50)g.drawImage(signOf(`${m} m`),fine((CAVEIN.x0+m)*U)-23,CAVEIN.top*U-9);
  const d=S.reached; if(d>0&&d>a&&d<b){const X=fine((CAVEIN.x0+d+1)*U),T=view.clock;for(let y=CAVEIN.top*U;y<(CAVEIN.low+1)*U;y+=8)fx(g,X,y+(T>>3)%8-4,1.3,4,'#ffd84d');for(let j=0;j<9;j++){const w=Math.round(13+Math.sin(T*.12+j*.5)*1.2-Math.abs(j-4)*.3);fx(g,X+1,CAVEIN.top*U+2+j,w,1,j>7||!j?'#c9861f':'#ffd84d')}}
}
const gap9=()=>G.you.x-G.front;
FX.cavein={day:.3,
  back(g,top){g.save();g.translate(0,-top);marks9(g);g.restore()},
  front(g){if(G.front>view.left/U-2)cascade(g,G.front,view.clock,CAVEIN.top,CAVEIN.low+1,view.left/U-1)},
  lamps(o){if(G.front>view.left/U-3)for(const y of [6,11,16])o.push([(G.front+1.2)*U,y*U,[.78,.7,.95],.5])}};
/* what happens, as you see it */
function seeCave(name,a,b){
  if(name==='oldig'){const[x,y]=mid(a);if(Math.abs(a%COLS-G.you.x)<13)for(let n=0;n<5;n++)bit(x+rnd1(5),y+rnd1(5),rnd1(1.3),-Math.random()*1.6,24,b,Math.random()*4|0,'chip')}
  else if(name==='falling'){view.shake=7;announce('Run!','The mine is coming down','#ffb768',100)}
  else if(name==='mile'){pop([G.you.x*U,G.you.y*U-22],`${a} m`,'#ffe9a0',58,60);stars(G.you.x*U,G.you.y*U-8,14,'#ffe07a',1.9)}
  else if(name==='further'){announce('New best!',`Further than ever: ${a} m`,GOLD,110);stars(G.you.x*U,G.you.y*U,30,'#ffe07a',2.6);wave(G.you.x*U,G.you.y*U,'#ffe07a',40,30);if(!CALM)party(50)}
  else if(name==='asfar'){if(a*U>view.left-20&&a*U<view.left+VW+20){say(any(SAY.stuck),90,true)}}
  else if(name==='buried'){view.shake=12;view.edge=0;letGo();for(let n=0;n<26;n++)bit(a*U+rnd1(18),b*U-10-Math.random()*30,rnd1(1),Math.random()*1.5,40+Math.random()*20|0,'s',Math.random()*4|0,'chip');for(let n=0;n<10;n++)puff(a*U+rnd1(16),b*U+rnd1(12),2,'rgba(120,111,144,.8)',1.4)}
  else if(name==='outside'){letGo();view.shake=0;stars(a*U,b*U,50,'#ffe07a',3.2);wave(a*U,b*U,'#ffffff',80,40);if(!CALM)party(140)}
}

/* ---------- the bar at the top: how far you are, how close the rocks are, and what ore is for ---------- */
const near9=()=>G.st==='run'?clamp((3.4-gap9())/2.6,0,1):0;
function caveHud(){
  const best=Math.max(tops.cave.score,G.far), x0=132, x1=600, y=166, gap=clamp(gap9(),0,CAVEIN.lead), X=x1-(x1-x0)*gap/CAVEIN.lead, hot=near9();
  text(`Try ${S.loop}`,22,48,44,CREAM,'left'); const up=[[3,'i',6],[4,'c',4]].find(u=>S.lvl===u[0]-1); icon(ICON['pick'+S.lvl],44,88,3.2); if(up){icon(ICON[up[1]],92,88,3);text(`${Math.min(up[2],S.have[up[1]])}/${up[2]}`,114,104,40,'#dccbd5','left')}
  text('Best',698,42,36,'#dccbd5','right'); text(`${best} m`,698,92,50,G.far>tops.cave.score&&tops.cave.score?GOLD:CREAM,'right');
  text(`${G.far} m`,360,100,112,GOLD);
  box(x0-8,y-5,x1-x0+16,12,INK); box(x0-4,y-1,x1-x0+8,5,'#6b5162'); for(let x=x0;x<x1;x+=38)box(x,y-1,16,5,'#8a6d7e'); box(x0-4,y-3,Math.max(0,X-x0),9,hot>.3&&(view.clock>>2)%2?'#ff7159':'#8f86ad');
  for(const[q,dx,dy]of[[1,-34,4],[0,-16,-6],[2,4,6],[1,6,-16],[0,-2,-4]]){const r=ROCKS9[q],k=2.1,j=CALM?0:Math.sin(view.clock*.7+dx)*2*(1+hot);ctx.drawImage(r,onGrid(X+dx-r.w*k/2+j),onGrid(y+dy-r.h*k/2),r.w*k,r.h*k)} face2('you',x1,y+13-Math.abs(Math.sin(view.bump/8*Math.PI))*14);
}
function caveFreeze(){                         // buried, or out
  const r=G.res, out=!r.hurt, u=clamp(((out?110:84)-G.hold-14)/9,0,1), c=view.H*.42; if(u<=0)return; if(out)sunburst(360,c-30,GOLD,.5*u);else{ctx.globalAlpha=.55*u;box(0,200,720,view.H,'#1b1526');ctx.globalAlpha=1}
  for(const q of confetti)box(q.x,q.y,q.s,q.s*Math.abs(Math.cos(q.t*.16))+2,q.c);
  ctx.save();ctx.translate(360,c);const k=2.2-1.2*ease(u);ctx.scale(k,k);ctx.rotate(-.03);const s=lingo(out?'You got out!':HURT[r.hurt][0],'c');ctx.font=fontOf(104);text(s,0,0,Math.min(104,Math.floor(104*640/ctx.measureText(s).width)),out?GOLD:ROSE);ctx.restore(); text(`${r.score} m`,360,c+104,84,CREAM);
}
