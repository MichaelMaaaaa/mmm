/* Me, Myself & Mine: the race display, screens, thumbs and the main loop. */
const $=i=>document.getElementById(i), cv=$('view'), ctx=cv.getContext('2d');
let lesson=null;                               // the practice for somebody new, while it's running (lesson.js): k is the step, t how long it has been going on
let scale=1, sharp=2, finest=4, zoom=1, touchy=matchMedia('(pointer:coarse)').matches, wipe=0, readyFor=0;
const INK='#1c1018', CREAM='#fff6e6', GOLD='#ffd84d', ICE='#8df0ff', ROSE='#ffab9c', MINT='#a8f5c0';

/* ---------- text and the race display, at full resolution ---------- */
/* the letters are drawn on a grid of their own, 18.66 squares to the em. Sizes are nudged so that every square covers whole pixels of the screen */
const EM=18.66, sizeOf=s=>{const n=Math.round(s*scale/EM),q=n*EM/scale;return n>0&&Math.abs(q/s-1)<.15?q:s}, fontOf=s=>`${sizeOf(s)}px ${FACE}`, onGrid=v=>Math.round(v*scale)/scale;
function text(s,x,y,size,col=CREAM,al='center',edge=INK,w=Math.max(6,size*.17)){
  s=lingo(s,'c'); ctx.font=fontOf(size); ctx.textAlign='left'; const u=sizeOf(size)/EM, wide=al==='left'?0:ctx.measureText(s).width; x=onGrid(x-(al==='center'?wide/2:al==='right'?wide:0)); y=onGrid(y);
  if(w){ctx.lineJoin='miter';ctx.miterLimit=3;ctx.strokeStyle=edge;ctx.lineWidth=Math.max(1,Math.round(w/2/u))*2*u;ctx.strokeText(s,x,y)} ctx.fillStyle=col; ctx.fillText(s,x,y);
}
const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
function plate(x,y,w,h,c='rgba(38,24,38,.94)'){box(x,y-6,w,h+12,INK);box(x-6,y,w+12,h,INK);box(x,y,w,h,c);box(x,y,w,5,'rgba(255,255,255,.14)')}
const bigOf=k=>Math.max(1,Math.round(k*scale/R))*R/scale, icon=(c,x,y,k)=>{k=bigOf(k);ctx.drawImage(c,onGrid(x-c.w*k/2),onGrid(y-c.h*k/2),c.w*k,c.h*k)}, face2=(set,x,y,k=3,skin)=>{k=bigOf(k);ctx.drawImage(mug(set,skin),onGrid(x-9.5*k),onGrid(y-15.4*k),18*k,16*k)};         // x: the middle of the head, y: its chin
const badgeOf=(x,y)=>{const q=24*bigOf(1.75);box(x,y,q+8,q+8,INK);ctx.drawImage(emblem(G.twist),onGrid(x+4),onGrid(y+4),q,q)};       // the surprise of this loop, small
let stripKey=-1; const SW=AW, [stripC,strip]=mk(SW,26);            // SW: art units across the screen, for everything that isn't part of the world
const tops={endless:{score:0,loop:0},chase:{score:0,loop:0},cave:{score:0,loop:0}}; for(const m in tops)try{Object.assign(tops[m],JSON.parse(localStorage.getItem('ten-second-mine-'+m))||{})}catch{}
/* Escape is about getting out in the fewest loops, so the quickest game is kept, with how far its portal was at every loop */
let quickest=null; try{const d=JSON.parse(localStorage.getItem('ten-second-mine-escape')),n=+localStorage.getItem('ten-second-mine-best');quickest=d&&d.loops?d:n?{loops:n,pace:[]}:null}catch{}
const pieces=n=>`${n} ${n===1?'piece':'pieces'}`, loopsOf=n=>`${n} ${n===1?'loop':'loops'}`;
function paceLine(){                           // how this game compares with your quickest escape
  if(!quickest)return'Get out in as few loops as you can'; const had=quickest.pace[S.loop], d=S.portal-had;
  if(S.loop>quickest.loops||had==null)return`Your best is ${loopsOf(quickest.loops)}`;
  return`${d>0?`${pieces(d)} ahead of`:d<0?`${pieces(-d)} behind`:'Level with'} your best (${loopsOf(quickest.loops)})`;
}
function hungry(x,y,fed,cross){                // the portal at the end of the bar, waiting for its ore. It hops when it's had enough
  const k=bigOf(4.1), e=bigOf(2.1), p=ICON.portal, q=KIT.peek, up=(fed&&!CALM?Math.abs(Math.sin(view.clock*.16))*9:0)+(cross&&!CALM?(view.clock>>1&1)*4:0); y-=up; ctx.drawImage(p,onGrid(x-p.w*k/2),onGrid(y-p.h*k/2+4),p.w*k,p.h*k); ctx.drawImage(q,onGrid(x-q.w*e/2),onGrid(y-q.h*e-14),q.w*e,q.h*e);
}
function arcadeHud(){                         // Endless: this map's target. Chase: your best score
  const hunted=chase(), back=G.st==='rewind', total=G.total+(G.st==='run'?G.score:0), best=tops[S.mode].score, now=hunted?total:G.score, goal=hunted?best:G.quota, met=goal&&now>=goal;
  text(`${hunted?'Loop':'Map'} ${back?S.loop-1:S.loop}`,22,48,44,CREAM,'left');
  if(hunted){const n=G.hunt.length;if(n){face2('mad',46,102,2.9);text(`x${n}`,78,94,42,ROSE,'left')}}else for(let i=0;i<HEARTS;i++)icon(i<S.hearts?ICON.heart:ICON.heart0,42+i*44,78,4.2);
  if(G.twist&&G.st!=='rewind'){badgeOf(196,16)}
  text('Best',698,42,36,'#dccbd5','right'); text(`${Math.max(best,total)}`,698,92,50,best&&total>best?GOLD:CREAM,'right');
  const x0=132, x1=588, X=v=>x0+(x1-x0)*.94*Math.min(1.05,v/Math.max(goal,1)), y=166; if(goal){box(x0-8,y-5,x1-x0+16,12,INK); box(x0-4,y-1,x1-x0+8,5,'#6b5162'); for(let x=x0;x<x1;x+=38)box(x,y-1,16,5,'#8a6d7e');
  const u=X(goal);if(hunted)for(let j=0;j<10;j++)for(let i=0;i<3;i++)box(u-9+i*6,y-32+j*6,6,6,(i+j)%2?met?MINT:'#fff':INK);else hungry(u+8,y,met,back&&view.miss);face2('you',X(now),y+13-Math.abs(Math.sin(view.bump/8*Math.PI))*14)}
  text(`${now}`,60,182,54,GOLD); if(goal)text(`${goal}`,660,182,54,met?MINT:CREAM);
  if(!goal)text('Set a score to beat',360,180,42,'#dccbd5');
  if(!hunted)text(met&&G.st==='run'?`Score ${total}. Portal fed!`:`Score ${total}`,360,248,46,met?MINT:CREAM);
}
function hud(){
  const day=dayTime(), left=Math.max(0,(RUN-G.t)/60), live=G.st==='run', hot=live&&left<=3, after=G.st==='freeze'||G.st==='rewind';
  const key=Math.round(day*80); if(stripKey!==key){stripKey=key;sky(strip,SW,26,day,18,23,2.7);const s2=skyAt(day),sun2=sunAt(day).map(v=>40+v*.6);strip.imageSmoothingEnabled=true;strip.drawImage(tinted(HILLS3[0],s2[3],.42,sun2),0,8,SW,78,0,11,SW,19);strip.drawImage(tinted(HILLS3[2],s2[3],.05,sun2),0,40,SW,46,0,16,SW,15)} ctx.drawImage(stripC,0,0,720,130);
  box(0,128,720,72,INK); box(0,134,720,58,'#33222f'); box(0,134,720,4,'#4d3646');
  if(hot&&!CALM&&!caved()){const u=1-left%1;ctx.strokeStyle=`rgba(255,113,89,${.85*(1-u)})`;ctx.lineWidth=2+9*(1-u);ctx.beginPath();ctx.arc(360,62,56+u*100,0,TAU);ctx.stroke()}
  if(caved()){caveHud();return}
  const size=hot&&!CALM?112+34*Math.max(0,left%1*2-1):112; text(left.toFixed(1),360,96,Math.round(size),hot?'#ff7159':CREAM);
  if(arcade()){arcadeHud();return}
  text(S.mode==='try'?'Practice':`Loop ${after?S.loop-1:S.loop}`,22,48,44,CREAM,'left');
  if(G.twist){const T=TWIST[G.twist],k=live&&G.t<40?1+.18*(1-G.t/40):1;ctx.font=fontOf(38);const w=ctx.measureText(T.name).width;badgeOf(20,61);text(T.name,78,97,Math.round(Math.min(38,38*178/w)*k),T.big?'#ffb768':'#8ff7e6','left')}
  icon(ICON.portal,680,36,3.4); text(`${S.portal}/10`,650,50,44,'#8ff7e6','right'); if(quickest&&S.mode==='escape')text(`Best ${quickest.loops}`,698,96,38,'#dccbd5','right');
  const x0=132, x1=588, max=Math.max(G.goal,G.score,G.rivalScore,10)*1.04, X=v=>x0+(x1-x0)*v/max, y=166;
  box(x0-8,y-5,x1-x0+16,12,INK); box(x0-4,y-1,x1-x0+8,5,'#6b5162'); for(let x=x0;x<x1;x+=38)box(x,y-1,16,5,'#8a6d7e');
  if(G.rival){const u=X(G.goal);for(let j=0;j<10;j++)for(let i=0;i<3;i++)box(u-9+i*6,y-32+j*6,6,6,(i+j)%2?'#fff':INK)}
  if(view.flip>0){const u=1-view.flip/26;box(x0-4+(x1-x0-20)*u,y-26,30,48,`rgba(255,255,255,${.6*(1-u)})`)}
  const face=(set,v,b,skin)=>face2(set,X(v),y+13-Math.abs(Math.sin(b/8*Math.PI))*14,3,skin);
  if(G.rival)face(view.mood>0?'mad':'ghost',G.rivalScore,view.gbump,G.rival.skin); face('you',G.score,view.bump);
  text(`${G.score}`,60,182,54,GOLD); if(G.rival)text(`${G.rivalScore}`,660,182,54,ICE);
  if(G.rival&&(live||after)){
    const d=G.score-G.rivalScore, k=1+view.flip/26*.5; ctx.save(); ctx.translate(360,238); ctx.scale(k,k);
    text(d>0?`${d} ahead`:d<0?`${-d} behind`:'Neck and neck',0,10,46,d>0?MINT:d<0?ROSE:CREAM); ctx.restore();
  }
}
const vig=(r,g,b,top=.85)=>{const W=SW,H=256,[c,x]=mk(W,H,1),img=x.createImageData(W,H),D=img.data;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const u=Math.abs((i+.5)/W-.5)*2,v=Math.abs((j+.5)/H-.5)*2,l=Math.max(0,Math.hypot(u**5,v**7)-.3)/.7,q=clamp(Math.floor(l*4+dither(i,j)+.5),0,4),o=(j*W+i)*4;D[o]=r;D[o+1]=g;D[o+2]=b;D[o+3]=q/4*top*255}x.putImageData(img,0,0);return c}, vigC=vig(255,40,30,.75), EDGE={gold:vig(255,200,50),ice:vig(70,215,255),fire:vig(255,110,20)};
const edge=(c,a)=>{ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a;ctx.drawImage(c,0,200,720,view.H-200);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'};      // it adds light, so it never muddies what's under it
let confetti=[]; const party=n=>{for(let i=0;i<n;i++)confetti.push({x:Math.random()*720,y:180-Math.random()*520,vx:(Math.random()-.5)*3,vy:4+Math.random()*6,t:Math.random()*60,s:10+Math.random()*8,c:[GOLD,ICE,ROSE,MINT,'#fff'][i%5]})};
const grown2=(c,x,y)=>{const k=bigOf(12);ctx.drawImage(c,onGrid(x-FIG.x*k),onGrid(y-FIG.y*k),FIG.w*k,FIG.h*k)};                    // somebody, very big
const [smallC,smallX]=mk(SW,330), small=(a,y0,h,f)=>{const g=smallX;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,smallC.width,smallC.height);const k=SW*R/720;g.setTransform(k,0,0,k,0,-y0*k);f(g);ctx.globalAlpha=a;ctx.drawImage(smallC,0,0,SW,h/LP,0,y0,720,h);ctx.globalAlpha=1};       // whatever f draws comes out in pixels the size of the world's
function sunburst(x,y,c,a){small(a,200,view.H-200,g=>{g.translate(x,y);g.rotate(CALM?0:view.clock*.012);g.fillStyle=c;for(let n=0;n<14;n++){g.rotate(TAU/14);g.beginPath();g.moveTo(0,0);g.lineTo(1500,-165);g.lineTo(1500,165);g.fill()}})}
function overlay(){                           // everything that floats above the world
  const at=(x,y)=>{const X=(x-view.left)*WP,Y=(y-view.cam)*WP;return[view.fx<0?720-X:X,view.fy<0?200+view.H-Y:Y]}, going=G.st==='run'||G.st==='freeze'; if(caved()&&near9()>0)edge(EDGE.fire,near9()*(.4+.2*Math.sin(view.clock*.5)));
  if(G.rival&&G.st==='run'){
    let n=0; for(let j=G.ri;j<G.rival.ev.length&&n<4;j++){const [a,i]=G.rival.ev[j],k=G.base[i],w=a-G.gt;if(w>150)break;if(!ORE.includes(k)||G.grid[i]!==k||(i/COLS|0)>=lavaAt(G.t)||((k==='w'||k==='t')&&G.grid[i-COLS]===k))continue;const[x,y]=at((i%COLS+.5)*U,((i/COLS|0)+.5)*U);if(y<250)continue;n++;text((w/60).toFixed(1),x,y+15,44,'#fff')}
  }
  const q=ghostPos();
  if(q){
    const[x,y]=at(q.x,q.y), d=Math.round(Math.abs(q.y-G.you.y*U)/U);
    if(going&&(y<262||y>view.H-30)){const up=y<262,yy=up?282:view.H-70,b=Math.abs(Math.sin(view.clock*.1))*8*(up?-1:1);ctx.fillStyle=INK;tri(x,yy+b,up,22);ctx.fillStyle=ICE;tri(x,yy+b,up,15);text(`${d}`,x,up?yy+52:yy-22,42,ICE)}
    if(bubble){
      const s=bubble.s, k=Math.min(1,(bubble.L-bubble.l)/5+.3)*Math.min(1,bubble.l/6+.2); ctx.font=fontOf(42); const w=ctx.measureText(s).width+36, ox=G.st==='ready'?-13*WP:0, bx=clamp(x+ox,w/2+14,706-w/2), by=y<262?390:y>view.H-30?view.H-190:Math.max(300,y-78);
      ctx.save(); ctx.translate(bx,by); ctx.scale(k,k); box(-w/2,-34,w,58,INK); box(-w/2+6,-40,w-12,70,INK); box(-w/2+6,-34,w-12,58,view.mood>0?'#ffe1db':'#e9fcff'); if(!(y<262||y>view.H-30)){box(clamp(x+ox-bx,-w/2+20,w/2-20)-10,28,20,10,INK);box(clamp(x+ox-bx,-w/2+20,w/2-20)-5,22,10,12,view.mood>0?'#ffe1db':'#e9fcff')} text(s,0,10,42,view.mood>0?'#a3203a':'#14566e','center','',0); ctx.restore();
    }
  }
  for(const p of pops){const[x,y]=at(p.x,p.y); if(y<225||y>view.H)continue; const k=p.L-p.l<6?1.35-(p.L-p.l)*.06:1; ctx.globalAlpha=Math.min(1,p.l/12); ctx.font=fontOf(Math.round(p.size*k)); const w=ctx.measureText(p.s).width/2+12; text(p.s,clamp(x,w,720-w),Math.max(y,318),Math.round(p.size*k),p.c); ctx.globalAlpha=1}
  if(view.edge>0&&G.st==='run')edge(EDGE[view.edgeC],.5*Math.sin(Math.PI*Math.min(1,view.edge/36)));
  if(G.st==='run'&&G.t>RUN-180&&!caved()){ctx.globalAlpha=CALM?.2:.14+.24*((RUN-G.t)%60)/60;ctx.drawImage(vigC,0,200,720,view.H-200);ctx.globalAlpha=1}
  if(view.flash>.02&&!CALM){ctx.globalAlpha=Math.min(.8,view.flash);box(0,200,720,view.H,'#fff');ctx.globalAlpha=1}
}
const tri=(x,y,up,r)=>{const n=Math.round(r*1.7/(LP/R));for(let i=0;i<n;i++){const q=LP/R,w=Math.ceil(r*(i+1)/n/q)*q,Y=y+(up?-r+i*q:r-(i+1)*q);ctx.fillRect(onGrid(x-w),onGrid(Y),w*2,q)}};

/* ---------- thumbs, hints and banners ---------- */
const COINS=new Map(), coin=(r,cols,t=1.2)=>{const key=r+cols.join()+t;let c=COINS.get(key);if(!c){const q=r/LP,s=Math.ceil(q)*2+2,m=mk(s,s),o=s/2,[rim,body,lit,low]=cols;if(lit){disc(m[1],o,o,q,rim);disc(m[1],o,o,q-t,low);disc(m[1],o,o-.75,q-t-.25,body);disc(m[1],o-q*.36,o-q*.46,q*.24,lit,q*.14)}else{disc(m[1],o,o,q-.5,body);hoop(m[1],o,o,q,t,rim)}COINS.set(key,c=m[0])}return c}, badge=(x,y,c)=>ctx.drawImage(c,onGrid(x-c.w*LP/2),onGrid(y-c.h*LP/2),c.w*LP,c.h*LP);
const ring=(x,y,r,a=1)=>{ctx.globalAlpha=a;badge(x,y,coin(r,['rgba(255,246,230,.85)','rgba(28,16,24,.45)']));ctx.globalAlpha=1};
const knob=(x,y,c,k=5,a=1)=>{ctx.globalAlpha=a;badge(x,y,coin(46,[INK,CREAM,'#ffffff','#cdb9b4']));icon(c,x,y-2,k);ctx.globalAlpha=1};
/* three ways to play by touch: rings that go where your thumbs land, rings that stay put, and one ring only, where the digging happens by itself */
const HANDS=[['float','Follow','The rings go where your thumbs land.'],['fixed','Fixed','The rings stay where they are.'],['one','One thumb','Just steer. The digging happens by itself.']]; let hands='float';
try{const h=localStorage.getItem('ten-second-mine-hands');if(HANDS.some(q=>q[0]===h))hands=h}catch{}
const setHands=h=>{hands=h;sticks.move=sticks.dig=null;try{localStorage.setItem('ten-second-mine-hands',h)}catch{}};
const thumbs=()=>hands==='one'?[[360,view.H-196]]:[[176,view.H-190],[544,view.H-190]], sideAt=()=>hands==='one'?630:360, warpAt=()=>[sideAt(),view.H-150], tntAt=()=>[sideAt(),view.H-(G.warps?282:150)];
function controls(){
  const [l,r]=thumbs(), hand=ICON['pick'+S.lvl], hk=5;
  if(G.st==='ready'&&touchy){
    const u=Math.sin(view.clock*.06), first=!S.lvl; ring(...l,104); knob(l[0]+u*52,l[1]+(r||first?0:Math.abs(u)*30),BOOT,5); text(r?'Run':'Steer',l[0],l[1]+152,46);
    if(r){ring(...r,104);knob(r[0]+(first?u*52:u*20),r[1]+(first?0:46),hand,hk);text('Dig',r[0],r[1]+152,46)}
  }
  if(G.warps&&(G.st==='ready'||G.st==='run')){const[x,y]=warpAt();badge(x,y,coin(62,[INK,ICE,'#e4fdff','#3fa9c4']));icon(ICON.warp,x,y-4,5);if(!touchy)text('E',x+44,y+54,44)}
  if(S.tnt&&(G.st==='ready'||G.st==='run')){const[x,y]=tntAt();badge(x,y,coin(62,[INK,'#ffb03a','#ffe2a0','#c9701c']));icon(ICON.tnt,x,y-4,5);text(G.twist==='fuses'?'9+':`${S.tnt}`,x+48,y-26,46,GOLD);if(!touchy)text('Q',x+44,y+54,44)}
  if(G.st!=='run')return;
  if(hands!=='float'&&touchy)[[sticks.move,l,BOOT],[sticks.dig,r,hand]].forEach(([s,at,c])=>{if(at&&!s){ring(...at,104,.55);knob(...at,c,5,.55)}});             // rings that stay put are always there
  for(const [s,c,k] of [[sticks.move,BOOT,5],[sticks.dig,hand,hk]])if(s){const z=1/zoom,x=s.ox*z,y=s.oy*z,d=Math.hypot(s.dx,s.dy)||1,m=Math.min(d,46)*z;ring(x,y,104,.8);knob(x+s.dx/d*m,y+s.dy/d*m,c,k,.92)}
}
function surpriseCard(){                       // a surprise introduces itself
  const T=TWIST[G.twist], u=ease(clamp(readyFor/13,0,1)), y=Math.round(view.H*.668), h=226, a=T.big?'#e8552f':'#2aa79b', b=T.big?'#b8322c':'#17766f', x=(1-u)*-780;
  edge(EDGE[T.big?'fire':'ice'],(.5+.25*Math.sin(view.clock*.1))*u); box(x-10,y-h/2-12,740,h+24,INK); box(x,y-h/2,720,h,b);
  const slide=CALM?0:view.clock*.8%96, dot=LP/R; ctx.save(); ctx.beginPath(); ctx.rect(x,y-h/2,720,h); ctx.clip(); ctx.fillStyle=a; for(let r=0;r<h;r+=dot*2){const lean=Math.floor((h-r)*.6/dot)*dot;for(let n=-3;n<9;n++)ctx.fillRect(onGrid(x+n*96+Math.floor(slide/dot)*dot+lean),y-h/2+r,48,dot*2)} box(x,y-h/2,720,5,'rgba(255,255,255,.35)'); ctx.restore();
  const k=readyFor<13?0:1+Math.max(0,1-(readyFor-13)/12)*.5, w=0; if(!k)return;
  ctx.save(); ctx.translate(122,y+6); ctx.rotate(w); ctx.scale(k,k); {const q=24*bigOf(6.25);box(-q/2-10,-q/2-10,q+20,q+20,INK);ctx.drawImage(emblem(G.twist),-q/2,-q/2,q,q)} ctx.restore();
  const fit=(s,size,room)=>{ctx.font=fontOf(size);return Math.min(size,Math.floor(size*room/ctx.measureText(s).width))}; text(T.name,462,y-22,fit(T.name,92,470),'#fff6e6');
  let z=42; ctx.font=fontOf(z); if(ctx.measureText(T.line).width>490){ctx.font=fontOf(35);if(ctx.measureText(T.line).width<=490)z=35;else ctx.font=fontOf(z)} const words=T.line.split(' '), rows=['']; if(z===35)rows[0]=T.line;else for(const q of words){const r=rows[rows.length-1];if(r&&ctx.measureText(r+' '+q).width>462)rows.push(q);else rows[rows.length-1]=r?r+' '+q:q} rows.forEach((r,n)=>text(r,462,y+(rows.length>1?26:42)+n*42,z,'#fff0dc','center',INK,8));
  const tag=lingo(T.big?'Game changer!':'Little extra!','card'); ctx.save(); ctx.font=fontOf(44); const tw=ctx.measureText(tag).width/2+16; ctx.translate(Math.max(122,tw+12),y-h/2-8); ctx.rotate(-.04); box(-tw-5,-37,tw*2+10,56,INK); box(-tw,-32,tw*2,46,GOLD); ctx.textAlign='center'; ctx.fillStyle=INK; ctx.fillText(tag,0,4); ctx.restore();
  if(T.mood){const good=T.mood==='good',s=lingo(good?'Lucky you!':'Watch out!','card');ctx.save();ctx.translate(602,y+h/2+4);ctx.rotate(.04);ctx.font=fontOf(38);const m=ctx.measureText(s).width/2+13;box(-m-5,-32,m*2+10,50,INK);box(-m,-27,m*2,40,good?MINT:ROSE);ctx.textAlign='center';ctx.fillStyle=INK;ctx.fillText(s,0,4);ctx.restore()}
  if(!touchy)text('Move to start the clock',360,view.H-26,36);
}
function banners(){
  const N=view.note; if(N&&N.l>0&&G.st==='run'){const u=Math.min(1,N.l/14,(N.L-N.l)/6+.2);ctx.globalAlpha=Math.min(1,u);ctx.font=fontOf(84);const wide=Math.min(1,670/ctx.measureText(N.s).width);text(N.s,360,view.H*.3,Math.round(84*wide*(.7+.3*Math.min(1,u))),N.c||CREAM);if(N.sub)text(N.sub,360,view.H*.3+58,46,CREAM);ctx.globalAlpha=1}
  if(G.st==='ready'&&G.twist)surpriseCard();
  else if(G.st==='ready'){
    const [a,b]=caved()?G.rival?['Past you is ahead','It digs the way, but it takes the ore']:['Run to the right!','When you move, the mine comes down']:arcade()?chase()?['Score all you can','before past you catches you']:[`The portal wants ${G.quota}`,'Feed it less or die, and it eats a heart']:!S.lvl?['Chop the trees!',S.loop===1?'You only have your hands':'6 wood makes a wooden pickaxe']:view.gift===S.lvl&&S.loop!==2?[TOOL[S.lvl]+'!',['','Now you can get stone','Now you can get iron','Now you can get crystals','Nothing digs faster'][S.lvl]]:S.loop===2?['Past you is back','It takes the outlined ore. Beat it there!']:[`Beat ${G.goal}`,'Move to start the clock'];
    const y=Math.round(view.H*.585)-Math.round(Math.max(0,readyFor<8?(8-readyFor)*30:0)); plate(50,y,620,122); text(a,360,y+56,68,CREAM); text(b,360,y+102,40,'#ecdbe2','center',INK,6);
    if(!touchy){text(S.loop<4?'A and D run, W jumps. Dig with the mouse or arrow keys':'',360,view.H-26,36)}
  }
  if(!S.lvl&&(G.st==='ready'||G.st==='run'))for(const c of [1,7])if(G.grid[45+c]==='w'){const x=(c+.5)*80+(c<4?84:-84),y=(4.1*U-view.cam)*LP+Math.sin(view.clock*.14)*10;ctx.fillStyle=INK;arrow(x,y,c<4?-1:1,38);ctx.fillStyle=GOLD;arrow(x,y,c<4?-1:1,28)}
  if(caved()){if(G.st==='freeze')caveFreeze()}
  else if(arcade()&&G.st==='rewind'){
    const s=view.squash2?HURT[view.squash2][0]:view.miss?'Not enough!':chase()?`Survived! +${view.bonus}`:'Yum!', c=view.H*.42; if(view.miss){ctx.globalAlpha=.3;box(0,200,720,view.H,'#5a0f1c');ctx.globalAlpha=1;icon(ICON.heart0,360,c+80,11)} text(s,360,c,92,view.miss?ROSE:chase()?ICE:MINT);
    for(const x of [330,390]){ctx.fillStyle=INK;arrow(x,c+190,-1,34);ctx.fillStyle=CREAM;arrow(x,c+190,-1,24)}
  }else if(arcade()&&G.st==='freeze'){
    const u=clamp((66-G.hold)/9,0,1), c=view.H*.42, hop=CALM?0:Math.abs(Math.sin(view.clock*.21))*50; ctx.globalAlpha=.5*u;box(0,200,720,view.H,chase()?'#5a0f1c':'#0d2f52');ctx.globalAlpha=1;
    if(chase()){ctx.globalAlpha=u;grown2(fig('mad',hop>16?'jump':'idle'),360+(CALM?0:Math.sin(view.clock*.105)*30),c+270-hop);ctx.globalAlpha=1}else for(let i=0;i<HEARTS;i++)icon(ICON.heart0,360+(i-1)*110,c+110,10);
    ctx.save();ctx.translate(360,c);const k=2.2-1.2*ease(u);ctx.scale(k,k);ctx.rotate(-.03);text(chase()?G.res.hurt?HURT[G.res.hurt][0]:'Caught!':'Out of hearts!',0,0,104,ROSE);ctx.restore();
  }else if(G.st==='freeze'||G.st==='rewind'){
    const r=G.res, s=lingo(r.hurt?HURT[r.hurt][0]:r.twist==='stakes'?r.win?'Double!':'Nothing!':r.first?`You got ${r.score}`:r.win?(r.buzzer?'Last second!':r.comeback?'What a comeback!':'You beat yourself!'):r.score===r.rival?'A tie!':'Past you wins!','c'), u=clamp((40-G.hold)/7,0,1), k=G.st==='freeze'?2.2-1.2*ease(u):1;
    const c=view.H*.44, fade=G.st==='rewind'?clamp(G.rt/260,0,1):clamp((40-G.hold)/8,0,1), sure=r.buzzer||r.comeback, who=r.first||r.hurt?null:r.win?'you':'ghost', hop=CALM?0:Math.abs(Math.sin(view.clock*.21))*50;
    if(r.hurt==='lava')edge(EDGE.fire,.95*fade);else if(!r.win){ctx.globalAlpha=.42*fade;box(0,200,720,view.H,'#0d2f52');ctx.globalAlpha=1}else if(!r.first)sunburst(360,c-30,sure?'#ff9d3a':GOLD,(sure?.46:.32)*fade);
    if(who){ctx.globalAlpha=fade;grown2(fig(who,hop>16?'jump':'idle'),360+(CALM?0:Math.sin(view.clock*.105)*30),c+276-hop);ctx.globalAlpha=1}
    for(const q of confetti)box(q.x,q.y,q.s,q.s*Math.abs(Math.cos(q.t*.16))+2,q.c);
    ctx.save(); ctx.translate(360,view.H*.44); ctx.scale(k,k); ctx.rotate(-.03); ctx.font=fontOf(104); text(s,0,0,Math.min(104,Math.floor(104*640/ctx.measureText(s).width)),r.hurt?'#ff9a5e':r.win?GOLD:ICE); ctx.restore();
    if(G.st==='rewind')for(const x of [330,390]){ctx.fillStyle=INK;arrow(x,view.H*.44+330,-1,34);ctx.fillStyle=CREAM;arrow(x,view.H*.44+330,-1,24)}
  }
}
const DOT=LP/R, arrow=(x,y,d,r)=>{const n=Math.round(r*1.8/DOT);for(let i=0;i<n;i++){const h=Math.ceil(r*(i+1)/n/DOT)*DOT,X=x+d*(r-i*DOT);ctx.fillRect(onGrid(d>0?X-DOT:X),onGrid(y-h),DOT,h*2)}};       // pointing left or right, in pixels the size of the world's
/* the name of the game: you in gold, past you in ice blue, and what the two of you fight over */
const titleRow=(cx,parts,yy,size,cut=6)=>{    // one row of it: every part has two tones, and the darker one starts at cut
  ctx.font=fontOf(size); const z=sizeOf(size), u=z/EM, s=parts.map(p=>p[0]).join(''), x0=onGrid(cx-ctx.measureText(s).width/2); for(const d of [2,1,0])text(s,x0,yy+d*u,size,INK,'left',INK,z*.1);
  let x=x0; for(const [q,hi,lo] of parts){text(q,x,yy,size,hi,'left','',0);ctx.save();ctx.beginPath();ctx.rect(0,onGrid(yy-cut*u),1400,z);ctx.clip();text(q,x,yy,size,lo,'left','',0);ctx.restore();ctx.font=fontOf(size);x+=ctx.measureText(q).width}
};
function nameplate(cx,y,a,b,gap){              // y: the foot of the first row. a and b: how big the two rows are
  titleRow(cx,[['Me, ','#fff3c4','#ffd84d'],['Myself','#e4fbff','#5cc8ee']],y,a); titleRow(cx,[['& Mine','#ffc27a','#ee6f45']],y+gap,b);
}
function nameplate2(cx,y,sway=()=>0){          // the Chinese name says "the mine is full of me": you in gold, and more and more of you behind
  titleRow(cx,[['矿里','#ffc27a','#ee6f45'],['全是','#ffffff','#f3dcc4']],y,196,4);
  for(const [x,size,n] of [[-272,131,3],[272,131,4],[-158,187,1],[158,187,2],[0,262,0]])titleRow(cx+x,[['我',...n?['#e4fbff','#5cc8ee']:['#fff3c4','#ffd84d']]],y+190+sway(n),size,4);
}
function logo(){
  const y=view.H*.105+(ZH?14:0), bob=onGrid(Math.sin(view.clock*.03)*5); ZH?nameplate2(360,y+bob,n=>onGrid(-Math.abs(Math.sin(view.clock*.045+n*1.1))*(CALM?0:9))):nameplate(360,y+bob,140,210,160); text('Race yourself. Rob yourself. Get out.',360,y+(ZH?262:230)+bob,ZH?50:44,CREAM);
  const t=view.clock%560; if(!met2&&t>130&&t<360){      // until you've picked somebody, your miner asks for attention
    const k=Math.min(1,(t-130)/7)*Math.min(1,(360-t)/7), [mx,my]=meAt(); ctx.save(); ctx.translate(mx,my-96); ctx.scale(k,k); box(-78,-34,156,56,INK); box(-72,-40,144,68,INK); box(-72,-34,144,56,CREAM); box(-10,28,20,10,INK); box(-5,22,10,12,CREAM); text('Tap me!',0,9,42,'#a3203a','center','',0); ctx.restore();
  }
}
let met2=false; try{met2=!!localStorage.getItem('ten-second-mine-skin')}catch{}
const meAt=()=>[2.85*U*LP,((TOP-HH)*U-view.cam)*LP];                            // where you stand on the title screen

/* ---------- one frame ---------- */
function draw(){
  if(reel&&reel.full){ctx.setTransform(scale,0,0,scale,0,0);ctx.imageSmoothingEnabled=false;ctx.globalAlpha=1;drawReel();return}
  if(G.st==='end'){                           // flying through the portal
    swirl(null,0,0,view.clock*.7); ctx.setTransform(scale,0,0,scale,0,0); ctx.imageSmoothingEnabled=false; ctx.globalAlpha=1; box(0,0,720,view.H,'#0d3350');
    const r=view.H*1.25; ctx.drawImage(swirlC,360-r*.5,view.H/2-r*.54,r,r*1.08); box(0,0,720,view.H,'rgba(16,22,40,.62)');
    for(let n=0;n<40;n++){const a=hash(n,1)*TAU, d=((view.clock*.006+hash(n,2))%1)**2*view.H*.7, q=2+d*.012;box(360+Math.cos(a)*d,view.H/2+Math.sin(a)*d,q,q,`rgba(244,255,251,${Math.min(1,d/200)})`)} return;
  }
  paintWorld(); ctx.setTransform(scale,0,0,scale,0,0); ctx.imageSmoothingEnabled=false; ctx.globalAlpha=1;
  const f=onGrid((view.cam-topOf())*WP)/WP, e9=onGrid((view.left-leftOf())*WP), w9=loC.w*WP, h9=LOH*WP, s=CALM||view.shake<.5?0:view.shake, turned=view.fx!==1||view.fy!==1, mid2=(200+view.H)/2;
  if(turned){box(0,0,720,view.H,'#07050b');ctx.save();ctx.translate(360,mid2);ctx.scale(view.fx||.01,view.fy||.01);ctx.translate(-360,-mid2)}
  if(reel){filmStrip(s);drawReel();drawBreak();return}
  ctx.drawImage(loC,0,0,loC.w,LOH,-e9,-f*WP,w9,h9);
  if(s)ctx.drawImage(loC,0,0,loC.w,LOH,(Math.random()-.5)*s-e9,(Math.random()-.5)*s*2.4-f*WP,w9,h9);       // a bump on big moments only, mostly up and down
  if(turned)ctx.restore();
  if(G.st==='title'){drawBreak();logo();return}
  if(G.st==='escape'){overlay();const h=G.hold;if(h>285){ctx.globalAlpha=clamp((h-285)/30,0,1);box(0,0,720,view.H,'#f4fffb');ctx.globalAlpha=1}return}
  if(G.st==='panel'||G.st==='over'||G.st==='tried'){drawBreak();return}
  if(lesson){overlay();lessonControls();lessonHud();drawBreak();if(wipe>0)wipeOut();return}
  overlay(); hud(); controls(); banners(); drawBreak();
  if(wipe>0)wipeOut();
}
const wipeOut=()=>{for(let r=0;r<view.H/60;r++)for(let c=0;c<12;c++)if(hash(c,r,9)<wipe/14)box(c*60,r*60,61,61,INK)};

/* ---------- screens ---------- */
const pic=(c,k=3)=>`<img alt="" src="${c.toDataURL()}" style="width:${c.w*k}px;height:${c.h*k}px">`, PIC={};
const img=(n,size)=>`<img alt="" src="${PIC[n]||(PIC[n]=ICON[n].toDataURL())}" style="width:${size}px">`;
const GOODS={
  pick:{icon:()=>'pick'+(S.lvl+1),name:()=>TOOL[S.lvl+1],what:()=>['Gets stone','Gets iron','Gets crystals','Fastest there is'][S.lvl],show:()=>true},
  portal:{icon:()=>'portal',name:()=>`Portal piece ${S.portal+1}`,what:()=>`${10-S.portal} to go`,show:()=>S.lvl>0},
  bot:{half:1,icon:()=>'bot',name:()=>S.bot?'Drill arm':'Robot',what:()=>S.bot?'Digs up coal':'Chops trees',show:()=>S.lvl>(S.bot?1:0)},
  tnt:{half:1,icon:()=>'tnt',name:()=>'Dynamite',what:()=>S.tnt?`You have ${S.tnt}`:'Blasts rock',show:()=>S.lvl>1||S.have.k>0||S.tnt>0},
  magnet:{half:1,icon:()=>'magnet',name:()=>'Magnet',what:()=>'Pulls ore in',show:()=>S.lvl>1},
  warp:{half:1,icon:()=>'warp',name:()=>'Warp',what:()=>'To past you',show:()=>S.lvl>1}};
/* what to work toward next, in words: what's still missing for it */
const oreWord=(k,n)=>NAME[k]+(k==='c'&&n>1?'s':''), lacking=(u,one,two)=>{const L=KINDS.filter(k=>u.lack[k]).map(k=>[u.lack[k],oreWord(k,u.lack[k])]);return!L.length?'':L.length<2?one(...L[0]):two(...L[0],...L[1])};
function drawMap(){
  const m=$('map'), g=m.getContext('2d'), h=clamp($('frame').clientHeight-($('frame').clientHeight<640?300:372),225,450), k=h/(ROWS*U), w=AW*k; flush(true);
  m.width=w*2; m.height=h*2; m.style.width=w+'px'; m.style.height=h+'px'; g.scale(2*k,2*k); g.fillStyle='#8fd3e8'; g.fillRect(0,0,AW,TOP*U); g.imageSmoothingEnabled=true; g.drawImage(wallC,-WM,0); g.globalAlpha=.92; g.drawImage(now.land[0],0,0); g.globalAlpha=1;
  const far=k<.5; g.fillStyle='#4f9a44'; g.fillRect(0,TOP*U-5,AW,6); for(const c of [1,7])if(ALL[2*COLS+c]==='w'){g.fillStyle='#7a4e2c';g.fillRect(c*U+4.5,2*U,7,4*U);g.fillStyle='#2f8449';g.beginPath();g.arc(c*U+8,2*U+2,17,0,TAU);g.fill();g.fillStyle='#4fae55';g.beginPath();g.arc(c*U+5,2*U-1,12,0,TAU);g.fill()}
  for(let i=0;i<ALL.length;i++){const t=ALL[i],x=i%COLS*U,y=(i/COLS|0)*U; if(t==='l'){g.fillStyle='#ff7a24';g.fillRect(x,y,U,U);g.fillStyle='#ffd45a';g.fillRect(x,y,U,3.4)}else if(t==='t'){g.fillStyle='#c9925a';g.fillRect(x+5.5,y,5,U)}
    const c={i:locked('i')?'#a5806e':'#ff9d45',c:locked('c')?'#6a9aa8':'#74f7e4',k:'#17141f'}[t]; if(c&&far){g.beginPath();g.arc(x+8,y+8,5.4,0,TAU);g.fillStyle=t==='k'?'#8a86a0':'#1a1018';g.fill();g.beginPath();g.arc(x+8,y+8,4,0,TAU);g.fillStyle=c;g.fill()}}
  {                                            // the ore you're short of glows, so you can see where to go
    const q=$('mapGlow'), e=q.getContext('2d'), lack=nextUp().lack, B=[]; q.width=m.width; q.height=m.height; q.style.width=m.style.width; q.style.height=m.style.height; e.scale(2*k,2*k);
    if(lack.w){for(let c=0;c<COLS;c++)if(ALL[2*COLS+c]==='w')B.push([c,2,1,4]);for(let i=0;i<ALL.length-COLS;i++)if(ALL[i]==='t'&&ALL[i-COLS]!=='t')B.push([i%COLS,i/COLS|0,1,2])}
    if(lack.s){const R=Array.from({length:ROWS},(_,r)=>r).filter(r=>[...ALL.slice(r*COLS,(r+1)*COLS)].filter(k=>k==='s').length>3);if(R.length)B.push([0,R[0],COLS,R[R.length-1]-R[0]+1])}
    for(const o of ['i','c'])if(lack[o])for(let i=0;i<ALL.length;i++)if(ALL[i]===o)B.push([i%COLS,i/COLS|0,1,1]);
    for(const [w,c] of [[10,'#1c1018'],[5,'#ffd84d']]){e.lineWidth=w;e.strokeStyle=c;for(const[x,y,a,b]of B)e.strokeRect(Math.max(3,x*U-1),y*U-1,Math.min(AW-3,(x+a)*U+1)-Math.max(3,x*U-1),b*U+2)}
  }
  const path=(o,c)=>{g.lineJoin='round';for(const [s,q] of [['#14232e',7],[c,3.4]]){g.strokeStyle=s;g.lineWidth=q;g.beginPath();o.x.forEach((x,n)=>{if(n%4===0)g.lineTo(x*U,o.y[n]*U)});g.stroke()}};
  if(G.res&&!G.res.win)path(G.res.run,GOLD); if(!S.best)return; path(S.best,ICE);
  g.strokeStyle='#fff'; g.lineWidth=3; const seen=new Set(); for(const[,i]of S.best.ev){const t=ALL[i];if(!ORE.includes(t)||(t==='w'&&seen.has(i%COLS)))continue;if(t==='w')seen.add(i%COLS);g.strokeRect(i%COLS*U+1.5,t==='w'?2*U:(i/COLS|0)*U+1.5,U-3,t==='w'?4*U:U-3)}
}
function showPanel(){
  const r=G.res, gap=Math.abs(r.score-r.rival), first=r.first, up=nextUp(), short=lacking(up,(n,w)=>`Need ${n} more ${w}`,(n,w,m,v)=>`Need ${n} ${w} and ${m} ${v}`), bring=lacking(up,(n,w)=>`Bring back ${n} ${w}`,(n,w,m,v)=>`Bring back ${n} ${w} and ${m} ${v}`)||'Buy the glowing one first!';
  $('res').textContent=r.hurt?HURT[r.hurt][1]:first?`You got ${r.score}`:r.win?`You won by ${gap}`:gap?`Past you won by ${gap}`:'A tie';
  $('sub').textContent=r.twist==='stakes'?r.win?'Double it is! You keep twice as much.':'You keep nothing this time.':r.back?'You keep half. Your older run is back.':r.hurt?'You keep half of what you dug.':first?'Next loop, this run races you.':r.win?(r.stole?`${r.stole} ${r.stole>1?'steals':'steal'}! You keep everything.`:'You keep everything.'):'You keep half. The same run is waiting.';
  $('res').className=r.win?'win':'lose';
  $('have').innerHTML=KINDS.map(k=>`<li${up.lack[k]?' class="need"':''}>${img(k,25)}<b${S.have[k]>99?' class="many"':''}>${S.have[k]}</b><span>${(r.keep[k]||0)+(r.loot?.[k]||0)?`+${(r.keep[k]||0)+(r.loot?.[k]||0)}`:''}</span></li>`).join('');
  $('shop').innerHTML=Object.keys(GOODS).map(id=>{const q=GOODS[id], c=SHOP[id].cost(), next=id===up.id; if(!c||!q.show())return'';const ok=can(c);
    return`<button type="button" class="card${q.half?' half':''}${next?' goal':''}" data-id="${id}"${ok?'':' disabled'}>${next?`<i class="tag">${ok?'Buy it!':'Next up'}</i>`:''}<span class="ic">${img(q.icon(),id==='pick'?40:q.half?28:34)}</span><span class="tx"><b>${q.name()}</b><small>${next&&short||q.what()}</small></span><span class="cost">${KINDS.filter(k=>c[k]).map(k=>`<em class="${S.have[k]<c[k]?'lack':''}">${img(k,q.half?15:20)}${c[k]}</em>`).join('')}</span></button>`}).join('');
  $('next').innerHTML=`Start loop ${S.loop}<small>${!quickest&&bring||paceLine()}</small>`; $('panel').classList.toggle('nudge',S.loop<4&&can(PICK[S.lvl]||{x:1}));
  $('panel').hidden=false; drawMap(); store();
}
function showOver(r){                         // the end of a game of Endless, Chase or Cave-in
  dropGame(r.mode); const m=r.mode, old=tops[m].score, best=r.score>old; if(best)try{tops[m]={score:r.score,loop:r.loop};localStorage.setItem('ten-second-mine-'+m,JSON.stringify(tops[m]))}catch{}
  $('fate').textContent=m==='chase'?r.hurt?HURT[r.hurt][1]+(r.hurt==='spike'?'':'!'):'Caught yourself!':'Out of hearts!'; $('points').textContent=r.score; $('record').textContent=best?old?`New best! It was ${old}.`:'Your first score to beat.':`Your best is ${old}.`; $('record').className=best?'win':'';
  const n=m==='chase'?r.loop-1:r.loop; $('tale').textContent=`${n} ${m==='chase'?n===1?'loop survived':'loops survived':n===1?'map':'maps'}, ${r.bats} ${r.bats===1?'bat':'bats'} caught`; const deep=m==='cave', to={endless:'chase',chase:'cave'}[m], news=!!to&&openUp(to); $('homeward').hidden=!news; $('homeward').dataset.to=to||''; $('homeward').innerHTML=to==='cave'?'Cave-in is open!<small>The mine has had enough of you</small>':'Chase is open!<small>Somebody wants their ore back</small>';
  $('newmine').hidden=!deep; $('retry').innerHTML=deep&&r.hurt?'Again<small>Past you digs ahead, and you keep your pickaxe</small>':'Go again'; if(deep){$('fate').textContent=!r.hurt?'You got out!':HURT[r.hurt][1]+(r.hurt==='spike'?'':'!');$('points').textContent=`${r.score} m`;$('record').textContent=best?old?`New best! It was ${old} m.`:'Your first score to beat.':`Your best is ${old} m.`;$('tale').textContent=`Try ${r.loop} in this mine`+(r.past?`, best ${Math.max(r.past,r.score)} m`:'')} $('over').classList.toggle('news2',!!news); $('over').hidden=false; if((best||news)&&!CALM)party(90);
}
const SAVE='ten-second-mine-save', store=()=>{if(!arcade())dropGame('escape');if(!arcade())try{G.st==='panel'?localStorage.setItem(SAVE,JSON.stringify(S)):localStorage.removeItem(SAVE)}catch{}};
const good=d=>d&&(d.v===3||d.v===4)&&(d.mode||'escape')==='escape'&&d.loop>1&&d.have?{...NEW(),...d,mine:d.mine||{...MINE,lava:0},v:4,mode:'escape',have:{...NEW().have,...d.have}}:null, saved=()=>{try{return good(JSON.parse(localStorage.getItem(SAVE)))}catch{return null}};
function showTitle(){const d=HELD.escape?{loop:HELD.escape}:saved();$('play').innerHTML=`${d?`Continue loop ${d.loop}`:'Play'}<small>${quickest?`Best ${loopsOf(quickest.loops)}`:'Escape in the fewest loops'}</small>`;$('play').classList.toggle('long',!!d);$('anew').hidden=!d;paintModes();$('title').hidden=false}
function resume(d){Object.assign(S,NEW(),d);ALL=home();G.res={win:true,first:false,score:0,rival:0,stole:0,keep:{},run:S.best};G.twist='';fresh();G.st='panel';hook('panel');$('title').hidden=true;$('res').textContent='Welcome back';$('sub').textContent='Everything you saved is still here.'}
function showEnd(){
  const n=S.loop-1, old=quickest, better=!old||n<old.loops; if(better){quickest={loops:n,pace:S.pace.slice()};try{localStorage.setItem('ten-second-mine-escape',JSON.stringify(quickest));localStorage.setItem('ten-second-mine-best',n)}catch{}}
  $('fewest').textContent=!old?'Now try to beat that!':better?`New best! It was ${old.loops}.`:n===old.loops?'You matched your best!':`Your best is ${old.loops}.`; $('fewest').className=better||n===old.loops?'win':'';
  const ranks=[[10,'Crystal','c'],[13,'Iron','i'],[17,'Stone','s'],[Infinity,'Wood','w']], at=ranks.findIndex(r=>n<=r[0]), up=ranks[at-1];
  $('loops').textContent=n; $('rank').innerHTML=img(ranks[at][2],54)+`<b>${ranks[at][1]} rank</b>${up?`<small>Escape in ${up[0]} or fewer for ${up[1]} rank</small>`:''}`; $('facts').textContent=`You stole from yourself ${S.stolen} ${S.stolen===1?'time':'times'}.`; const news=openUp('endless'); $('onward').hidden=!news; $('again').textContent=news?'Menu':'Play again'; $('end').classList.toggle('news2',news); $('end').hidden=false; store();
}
function start(){                             // from a button: hide the screens and get ready
  wake(); for(const n of ['title','panel','end'])$(n).hidden=true; wipe=14; readyFor=0; next();
}
function begin(mode){wake();dropGame(mode);for(const n of ['title','over'])$(n).hidden=true;wipe=14;readyFor=0;confetti=[];view.note=null;enter(mode)}
function goHome(){                            // back to the title. Escape is saved after every loop, so nothing is lost
  if(S.mode==='try'){stopTrying();return}
  if(arcade())leave();else{if(G.st==='panel')store();restart()}
  for(const n of ['panel','over'])$(n).hidden=true; view.fx=view.fy=1; view.note=null; confetti=[]; wipe=0; letGo(); touchAll(); view.cam=camGoal(); showTitle();
}
const announce=(s,sub='',c=CREAM,l=80)=>{view.note={s:lingo(s,'c'),sub:lingo(sub,'c'),c,l,L:l}}, letGo=()=>{keys.clear();sticks.move=sticks.dig=null;mouse.down=false};
function seeUI(name,a,b,c){
  if(name==='start'&&arcade()&&G.twist){announce(TWIST[G.twist].name+(ZH?'！':'!'),TWIST[G.twist].line,TWIST[G.twist].big?'#ffb768':MINT,150);wipe=S.mode==='endless'?7:0;return}
  if(name==='lap'){view.miss=!b;view.bonus=a;view.squash2=c}
  else if(name==='start'&&arcade()&&!caved()&&S.loop>1){if(chase())S.loop===2?announce('Here you come!','Ore you dug has moved',CREAM,120):announce(`Loop ${S.loop}`,`${G.hunt.length} of you are coming`);else{announce(`Map ${S.loop}`,`Feed it ${G.quota}`);wipe=7}}
  else if(name==='level')G.twist?pop([G.you.x*U,G.you.y*U-30],`${TOOL[a]}!`,GOLD,54,90):announce(`${TOOL[a]}!`,'Made from what you dug up',GOLD,95); else if(name==='made')pop([G.you.x*U,G.you.y*U-18],`+${a} dynamite`,'#ffb03a',48,70);
  else if(name==='caught'||name==='out')letGo(); else if(name==='over')showOver(a);
  if(name==='finish'&&a.win&&!a.first&&!CALM)party(a.buzzer||a.comeback?130:55); if(name==='panel'||name==='ready')confetti=[];
  if(name==='tried')showVerdict();
  if(name==='panel'){showPanel()}else if(name==='escape')$('panel').hidden=true;else if(name==='end')showEnd();
  else if(name==='finish')letGo();
}
/* the manual opens from the question marks. The page of each mode can also play its film */
{const o={o:'#2b1720'}, back=['....oo','...ooo','..oooo','.ooooo','..oooo','...ooo','....oo']; $('mPrev').innerHTML=pic(sprite(back,o),4); $('mNext').innerHTML=pic(sprite(back.map(r=>[...r].reverse().join('')),o),4); $('mClose').innerHTML=pic(sprite(['oo...oo','ooo.ooo','.ooooo.','..ooo..','.ooooo.','ooo.ooo','oo...oo'],o),3)}
$('mPrev').onclick=()=>turnTo(reading.n-1); $('mNext').onclick=()=>turnTo(reading.n+1); $('mClose').onclick=closeManual; $('mReel').onclick=()=>{const id=MANUAL[reading.n].id;closeManual();wake();if(id==='basics')startLesson(()=>{paused?$('paused').hidden=false:showTitle();openManual(id)});else playReel(id,()=>openManual(id))};
document.querySelectorAll('.home').forEach(b=>b.onclick=goHome);
document.querySelectorAll('.help').forEach(b=>b.onclick=()=>b.id==='gear'?openSettings():b.id==='dress'?openCloset():openManual('basics')); setUpBreak();
let swipe=null; $('leaf').addEventListener('pointerdown',e=>{swipe=[e.clientX,e.clientY]});
$('leaf').addEventListener('pointerup',e=>{if(!swipe||!reading)return;const x=e.clientX-swipe[0],y=e.clientY-swipe[1];swipe=null;if(Math.abs(x)>45&&Math.abs(x)>Math.abs(y)*1.5)turnTo(reading.n+(x<0?1:-1))});

/* a new game keeps the old one saved until its first loop is finished */
$('play').onclick=()=>{if(HELD.escape){wake();takeUp('escape');return}const d=saved();if(d){wake();resume(d)}else meet('escape',()=>firstDay(start))}; $('anew').onclick=()=>meet('escape',()=>firstDay(()=>{restart();start()})); $('next').onclick=start;
setUpChapters();
$('retry').onclick=()=>{if(!caved())return begin(S.mode);wake();dropGame('cave');$('over').hidden=true;wipe=14;readyFor=0;confetti=[];view.note=null;againHere()}; $('newmine').onclick=()=>begin('cave'); $('menu').onclick=goHome;
$('again').onclick=()=>{$('end').hidden=true;restart();touchAll();showTitle()};
$('shop').onclick=e=>{const b=e.target.closest('button');if(b&&buy(b.dataset.id)&&G.st==='panel')showPanel()};
/* the sound switch is a speaker, without a word: waves when it's on, a cross when it's off */
const SPEAKER=[['.....oo...','......oo..','.......oo.','..oo...oo.','...oo...oo','....oo..oo','....oo..oo','....oo..oo','...oo...oo','..oo...oo.','.......oo.','......oo..','.....oo...'],['..........','..........','..........','..xx...xx.','..xxx.xxx.','...xxxxx..','....xxx...','...xxxxx..','..xxx.xxx.','..xx...xx.','..........','..........','..........']].map((side,off)=>pic(sprite(['.......o','......oo','.....ooo','....oooo','oooooooo','oooooooo','oooooooo','oooooooo','oooooooo','....oooo','.....ooo','......oo','.......o'].map((r,y)=>r+side[y]),{o:off?'#cdbac6':'#2b1720',x:'#ff7d6e'}),2)).join('');
const sounds=()=>document.querySelectorAll('.snd').forEach(b=>{b.dataset.on=CFG.snd?'yes':'no';b.setAttribute('aria-label',CFG.snd?'Sound on':'Sound off')});
document.querySelectorAll('.snd').forEach(b=>{b.innerHTML=SPEAKER;b.onclick=()=>{CFG.snd=!CFG.snd;wake();sounds()}});

/* ---------- input ---------- */
const keys=new Set(), sticks={move:null,dig:null}, mouse={down:false,x:0,y:0}; let bot=null;
const spot=e=>{const b=cv.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top,b.width]};
cv.addEventListener('pointerdown',e=>{
  e.preventDefault(); if(reel){const[X,Y]=spot(e);tapReel(X/zoom,Y/zoom);return} try{cv.setPointerCapture(e.pointerId)}catch{}
  const[x,y,w]=spot(e), [a,b]=warpAt(); touchy=e.pointerType!=='mouse'; if(G.st==='title'){const[mx,my]=meAt();if(Math.abs(x/zoom-mx)<62&&Math.abs(y/zoom-my+18)<84)openCloset();return}
  if(lesson&&lessonTap(x/zoom,y/zoom))return;
  if(S.tnt&&(G.st==='run'||G.st==='ready')&&Math.hypot(x/zoom-tntAt()[0],y/zoom-tntAt()[1])<70){if(G.st==='run')G.lob=true;return}
  if(G.warps&&Math.hypot(x/zoom-a,y/zoom-b)<70){if(G.st==='run')G.ask=true;return}
  if(!touchy){mouse.down=true;mouse.x=x/zoom;mouse.y=y/zoom;return}
  const side=hands==='one'||x<w/2?'move':'dig', at=hands!=='float'&&thumbs()[side==='move'?0:1]; if(!sticks[side])sticks[side]=at?{id:e.pointerId,ox:at[0]*zoom,oy:at[1]*zoom,dx:x-at[0]*zoom,dy:y-at[1]*zoom,still:true}:{id:e.pointerId,ox:x,oy:y,dx:0,dy:0};
});
cv.addEventListener('pointermove',e=>{
  const[x,y]=spot(e); if(e.pointerType==='mouse'){mouse.x=x/zoom;mouse.y=y/zoom;return}
  for(const s of [sticks.move,sticks.dig])if(s&&s.id===e.pointerId){s.dx=x-s.ox;s.dy=y-s.oy;const d=Math.hypot(s.dx,s.dy);if(d>58&&!s.still){const k=(d-58)/d;s.ox+=s.dx*k;s.oy+=s.dy*k;s.dx-=s.dx*k;s.dy-=s.dy*k}}      // the ring follows a thumb that drifts
});
const up=e=>{if(e.pointerType==='mouse')mouse.down=false;for(const n of ['move','dig'])if(sticks[n]?.id===e.pointerId)sticks[n]=null};
cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up); addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{
  if(reel){if(!e.repeat&&!e.metaKey&&!e.ctrlKey&&!e.altKey){e.preventDefault();if(e.code==='Escape'){if(reel.clock>=24)endReel()}else tapReel(0,999)}return}
  if(e.repeat||!$('settings').hidden&&e.code!=='Escape')return; if(dressing){if(e.code==='Escape')closeCloset();else if(/^Arrow/.test(e.code)){e.preventDefault();step2(e.code==='ArrowLeft'?-1:e.code==='ArrowRight'?1:e.code==='ArrowUp'?-4:4)}return} if(!$('settings').hidden){closeSettings();return} if(reading){if(e.code==='Escape')closeManual();else if(/^Arrow(Left|Right)$/.test(e.code))turnTo(reading.n+(e.code==='ArrowLeft'?-1:1));return}
  if(lesson&&(e.code==='Escape'||/^(Enter|Space)$/.test(e.code)&&DAY1[lesson.k].tap&&e.target.tagName!=='BUTTON')){e.preventDefault();e.code==='Escape'?endLesson():lessonTap(0,999);return}
  if(paused){if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();goOn()}return} if((e.code==='Escape'||e.code==='KeyP')&&canBreak()){e.preventDefault();takeBreak();return}
  if(e.code==='Enter'&&e.target.tagName!=='BUTTON'&&'panel title over'.includes(G.st))return $({title:'play',panel:'next',over:'retry'}[G.st]).click();
  if(G.st!=='ready'&&G.st!=='run')return; if(e.code==='KeyE'&&G.st==='run')G.ask=true; if(e.code==='KeyQ'&&G.st==='run')G.lob=true; keys.add(e.code); if(/^(Arrow|Space)/.test(e.code))e.preventDefault();
});
addEventListener('keyup',e=>keys.delete(e.code)); addEventListener('blur',()=>{keys.clear();mouse.down=false;sticks.move=sticks.dig=null});
function read(){
  const k=n=>keys.has(n), p=G.you; inp.mx=(k('KeyD')?1:0)-(k('KeyA')?1:0); inp.jump=k('KeyW')||k('Space'); inp.dig=false; inp.px=null; inp.soft=touchy;
  const ax=(k('ArrowRight')?1:0)-(k('ArrowLeft')?1:0), ay=(k('ArrowDown')?1:0)-(k('ArrowUp')?1:0); if(ax||ay){const d=Math.hypot(ax,ay);p.aim=[ax/d,ay/d];inp.dig=true}
  const FX1=view.fx<0?-1:1, FY1=view.fy<0?-1:1; inp.mx*=FX1; p.aim=ax||ay?[p.aim[0]*FX1,p.aim[1]*FY1]:p.aim; inp.my=(k('KeyS')?1:0)-(inp.jump?1:0);
  if(sticks.move){const dx=sticks.move.dx*FX1,dy=sticks.move.dy*FY1;if(Math.abs(dx)>9)inp.mx=clamp(dx/30,-1,1);if(dy<-22)inp.jump=true;if(Math.abs(dy)>9)inp.my=clamp(dy/30,-1,1)}
  if(sticks.dig){const dx=sticks.dig.dx*FX1,dy=sticks.dig.dy*FY1,d=Math.hypot(dx,dy);if(d>9)p.aim=[dx/d,dy/d];inp.dig=true}
  if(mouse.down){inp.dig=true;inp.px=((FX1<0?720-mouse.x:mouse.x)/WP+view.left)/U;inp.py=((FY1<0?200+view.H-mouse.y:mouse.y)/WP+view.cam)/U}
  if(hands==='one'&&!mouse.down&&!inp.dig){const s=sticks.move,on=s&&Math.hypot(s.dx,s.dy)>9;if(on&&Math.abs(s.dy)>Math.abs(s.dx)*1.6)inp.mx=0;selfDig(on?s.dx*FX1:inp.mx,on?s.dy*FY1:inp.my)}
  if(bot)bot(inp);
}

/* ---------- size and main loop ---------- */
function fit(){
  const iw=innerWidth, ih=innerHeight; let w,h;
  if(iw<600&&ih/iw>1.5){view.H=clamp(720*ih/iw,1080,1600);w=iw;h=iw*view.H/720}else{view.H=1280;h=ih;w=ih*720/1280;if(w>iw){w=iw;h=w*1280/720}}
  $('frame').style.width=w+'px'; $('frame').style.height=h+'px'; zoom=w/720; $('frame').style.setProperty('--z',zoom); sharp=clamp(Math.round(w*(devicePixelRatio||1)/(VW*R)),2,Math.max(2,Math.floor(finest*300/(VW*R)))); cv.width=VW*R*sharp; cv.height=Math.round(cv.width*h/w); scale=cv.width/720;      // every pixel of the world becomes sharp by sharp pixels of the canvas
  view.cam=camGoal(); if(G.st==='panel'&&mineShape==='plain')drawMap();
}
{const[c,g]=mk(144,144,1);for(let y=0;y<144;y++)for(let x=0;x<144;x++){let v=9,e=0;for(const dx of [-144,0,144])for(const dy of [-144,0,144])if((dx<0?x>112:dx>0?x<32:true)&&(dy<0?y>112:dy>0?y<32:true)){const n=noise(x+dx,y+dy,18,7);v=Math.min(v,Math.abs(n-.5));e+=n}px(g,x,y,1,1,v<.012?'#0b060c':e%1>.55?'#1d121e':'#170e18')}   // rock beside the game on wide screens
  $('stage').style.background=`#120a12 url(${c.toDataURL()}) center/576px`}
function advance(){
  if(reel){reelTick();return}
  if(paused){breakTick();return}
  for(const[a,k]of[['fx','mirror'],['fy','upside']]){const to=G.twist===k&&(live2()||G.st==='rewind')?-1:1;if(view[a]!==to&&(to>0||readyFor>16||G.st!=='ready'))view[a]=clamp(view[a]+Math.sign(to-view[a])*.09,-1,1)}      // the mine turns over before your eyes
  if(view.note&&view.note.l>0)view.note.l--;if(G.st==='ready'||G.st==='run')read();if(G.st==='ready')readyFor++;if(wipe>0)wipe--;for(const q of confetti){q.x+=q.vx+Math.sin(q.t*.1)*2;q.y+=q.vy;q.t++}tick();artTick();if(lesson)lessonTick();if(wantsBreak&&canBreak())takeBreak()}
let last=0, acc=0;
let lagN=0, lagSlow=0, lagHalf=0;              // when a phone can't keep up, the picture gets simpler: first some of the depth, then the shadows, then the sharpness
function keepUp(ms){
  if(ms>250||G.st!=='run')return; lagN++; if(ms>22)lagSlow++; if(ms>31&&ms<36)lagHalf++; if(lagN<150)return;
  const slow=lagSlow>lagN*.55, saving=lagHalf>lagN*.88; lagN=lagSlow=lagHalf=0; if(!slow||saving)return;      // a stutter now and then is fine, and so is a phone that saves power by drawing exactly half as often
  if(fancy>0)fancy--;else if(finest>2){finest--;fit()}
}
function frame(now){requestAnimationFrame(frame);keepUp(now-last);acc+=Math.min(.1,(now-last)/1000||0);last=now;let n=0;while(acc>=DT&&n<6){if(reading)reading.t++;else if(dressing)dressing.t++;else advance();acc-=DT;n++}if(n===6)acc=0;if(reading)drawLeaf();else if(dressing)drawCloset();else draw();chores(G.st==='run'?1.6:4,G.st!=='run')}           // the next frame is asked for first, so one bad picture can never stop the game
function boot(d){
  const old=good(d); if(old)resume(old);else showTitle();
  touchAll(); warm(); hangCloset(); sounds(); fit(); addEventListener('resize',fit); requestAnimationFrame(frame);
}
hook=(...a)=>{seeArt(...a);seeTrick(...a);hear(...a);if(caved())seeCave(...a);seeUI(...a)};
document.fonts?.load('40px "Jersey 10"');
const hot=window.claude?.hot; hot?.snapshot?.(()=>S); hot?.ready?hot.ready(boot):boot(hot?.data??{});
