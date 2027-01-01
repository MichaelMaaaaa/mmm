/* Me, Myself & Mine: the instruction manual.
   Every picture is a small scene that keeps moving, painted with the game's own blocks and characters,
   so it always looks like the real thing. A picture is 9 blocks wide and 3 blocks high. */
const PAGEW=AW, FH=48, [plotC,plot]=mk(PAGEW,FH), [dimC,dim]=mk(PAGEW,FH), [airC,airX]=mk(PAGEW,FH), beds=new Map(); let tank=null;
const WARM='#ffe2b0', AQUA='#4fc9bd', COLD='#6fc6de', RED='#f0705f', FLAME='#ffb768';
const puddle={q:null,t:0}, spill={q:null,t:0};
const part=(t,a,b)=>clamp((t-a)/(b-a),0,1), stride=t=>'run'+(t>>1&7);

/* ---------- the stage ---------- */
function bed(r0,...rows){                      // a few rows of mine, painted once and kept
  const key=r0+rows.join(); if(beds.has(key))return beds.get(key);
  const grid=Array.from({length:COLS*ROWS},(_,i)=>{const r=i/COLS|0;return r<TOP?'.':r<14?'d':r<26?'s':'h'}), lvl=S.lvl, gems=[];
  rows.forEach((row,n)=>[...row].forEach((k,c)=>{grid[(r0+n)*COLS+c]=k;if(k==='c')gems.push([c*U+8,n*U+8,28,AQUA])}));
  tank=tank||sheets(); try{S.lvl=4;for(let r=Math.max(0,r0-1);r<Math.min(ROWS,r0+4);r++)for(let c=0;c<COLS;c++)paint(c,r,grid,tank)}finally{S.lvl=lvl}        // in the manual, every ore shines
  const [land,g]=mk(PAGEW,FH), [glow,s]=mk(PAGEW,FH), day=r0<TOP, top=r0*U, was=[view.eye,midY]; view.eye=PAGEW/2; midY=top+FH/2; g.translate(0,-top);
  if(!day)slice(g,wallC,1,WM,top,FH,true); slice(g,tank.dusk[0],1,0,top,FH,true); for(let n=6;n>0;n--)slice(g,n>3?tank.far[0]:tank.rim[0],n/6.6,EDGE2,top,FH); g.drawImage(tank.land[0],0,top,PAGEW,FH,0,top,PAGEW,FH); s.drawImage(tank.glow[0],0,top,PAGEW,FH,0,0,PAGEW,FH); [view.eye,midY]=was;
  if(day)g.drawImage(tuftC,0,0,PAGEW,14,0,TOP*U-14.4,PAGEW,12);
  const out={land,glow,gems,day}; beds.set(key,out); return out;
}
let aired=false;
function lay(b,behind){
  level(plot); plot.globalAlpha=1; plot.globalCompositeOperation='source-over';
  if(b.day){
    if(!aired){aired=true;sky(airX,PAGEW,FH,.3,30,40,4);airX.imageSmoothingEnabled=true;const c=skyAt(.3);[[0,.5,.4],[1,.24,.52],[2,.05,.62]].forEach(([n,a,k])=>airX.drawImage(tinted(HILLS3[n],c[3],a),0,0,PAGEW,86,0,35-86*k,PAGEW,86*k))}
    plot.drawImage(airC,0,0);
  }
  if(behind)behind(); plot.drawImage(b.land,0,0); return b;
}
function shade(b,lamps,amb='#5d5880'){          // darkness, and the light of every lamp in three steps
  dim.globalCompositeOperation='source-over'; dim.fillStyle=amb; dim.fillRect(0,0,PAGEW,FH); dim.globalCompositeOperation='lighter';
  for(const [x,y,r,c] of [...lamps,...b.gems])if(r>1)for(const [q,a] of [[.86,.22],[.6,.3],[.36,.42]]){dim.globalAlpha=a;disc(dim,x,y,r*q,c)} dim.globalAlpha=1;
  plot.globalCompositeOperation='multiply'; plot.drawImage(dimC,0,0); plot.globalCompositeOperation='source-over'; plot.globalAlpha=.8; plot.drawImage(b.glow,0,0); plot.globalAlpha=1;
}
const lift=(q,square)=>{q.setTransform(1.2,0,0,1.2,0,0);q.globalAlpha=1;q.imageSmoothingEnabled=false;if(square)q.drawImage(plotC,48,0,48,48,0,0,240,240);else q.drawImage(plotC,0,0,PAGEW,FH,0,0,720,240)};
const veil=(q,t,len)=>{const a=Math.max(1-t/9,1-(len-t)/9);if(a>0){q.globalAlpha=a;q.fillStyle='#1f131e';q.fillRect(0,0,720,240);q.globalAlpha=1}};       // hides the jump back to the start

/* ---------- the actors ---------- */
const man=(x,feet,o={})=>{if(!o.pose||!'jumpfalleek'.includes(o.pose)){plot.globalAlpha=.8*(o.size??1);plot.drawImage(ovalC,x-6.6,feet-STANDS-1.6,13.2,3.4);plot.globalAlpha=1}miner(plot,x,feet-HH*U,{set:'you',f:1,lvl:3,pose:'idle',swing:0,ang:0,...o})};
const crack=(c,r,u)=>plot.drawImage(CRACKS[clamp(u*4|0,0,3)],c*U,r*U);
const chips=(k,x,y,t,t0,n=9)=>{const d=t-t0;if(d<0||d>30)return;for(let j=0;j<n;j++)plot.drawImage(chipOf(k,j&3),x-3+(hash(j,t0,3)-.5)*11+(hash(j,t0,1)-.5)*2.6*d,y-3-(hash(j,t0,2)*1.9+.3)*d+.075*d*d)};
const loot=(k,x,y,tx,ty,t,t0,n=0)=>{const d=t-t0;if(d<0||d>27)return;const u=ease(part(d,8,26)),e=Math.min(d,8);plot.drawImage(ICON[k],Math.round(lerp(x+(hash(n,5)-.5)*e*1.8,tx,u))-5,Math.round(lerp(y-e*1.2,ty,u))-4)};
const burst=(x,y,t,t0,c,r=26,len=24)=>{
  const d=t-t0; if(d<0||d>len)return; const u=ease(d/len), q=2+r*u; plot.globalAlpha=d<len*.5?1:d<len*.8?.6:.3; hoop(plot,x,y,q,lerp(2.2,.5,u),c);
  for(let j=0;j<14;j++){const a=hash(j,3)*TAU,v=(.4+hash(j,4))*d*1.1;fx(plot,x+Math.cos(a)*v,y+Math.sin(a)*v,j%3?.67:1,j%3?.67:1,c)} plot.globalAlpha=1;
};
const blaze=(x,y,t,t0)=>{const d=t-t0;if(d<0||d>40)return;for(let j=0;j<26;j++){const len=20+hash(j,6)*20,u=1-d/len;if(u<=0)continue;const a=hash(j,7)*TAU,v=(.4+hash(j,8)*2.4)*(1-.92**d)/.08,s=(4+hash(j,9)*5.5)*(1.15-u*.4),n=u>.82?0:u>.6?1:u>.4?2:u>.2?3:4;plot.globalAlpha=n>3?u*3.4:1;plot.save();plot.translate(x+Math.cos(a)*v,y+Math.sin(a)*v);plot.rotate(j+d*.05);plot.drawImage(FIREBALL[n],-s,-s,s*2,s*2);plot.restore()}plot.globalAlpha=1};
const outline=(c,r,t)=>{plot.strokeStyle='#6fe6ff';plot.lineWidth=1;plot.setLineDash([3.4,2.6]);plot.lineDashOffset=-(t>>3)%6;plot.strokeRect(c*U+.5,r*U+.5,15,15);plot.setLineDash([])};
const saw=(x,y,t,len)=>{const Y=y+Math.sin(t*.12)*1.2;if(len){fx(plot,x,Y-1,10,2,'#23273a');fx(plot,x,Y-.5,10,1,'#8f97a8');plot.save();plot.translate(x+10,Y);plot.rotate(t*.7);plot.drawImage(BLADE,-4,-4);plot.restore()}plot.drawImage(BOTS.you,x-6.5,Y-6)};

/* ---------- words, thumbs and keys, at full resolution ---------- */
const tell=(q,s,x,y,size,c='#fff6e6',al='center')=>{s=lingo(s,'c');const n=Math.max(1,Math.round(size*1.2/EM)),u=n/1.2;q.font=`${u*EM}px ${FACE}`;q.textAlign='left';const w=q.measureText(s).width,X=Math.round((x-(al==='center'?w/2:al==='right'?w:0))*1.2)/1.2,Y=Math.round(y*1.2)/1.2;q.lineJoin='miter';q.miterLimit=3;q.strokeStyle='#1c1018';q.lineWidth=Math.max(1,Math.round(size*.1/u))*2*u;q.strokeText(s,X,Y);q.fillStyle=c;q.fillText(s,X,Y)};
const drift=(q,s,x,y,t,t0,size,c,len=60)=>{const d=t-t0;if(d<0||d>len)return;q.globalAlpha=Math.min(1,(len-d)/12);tell(q,s,x,y-Math.min(d,10)*2-d*.25,size*(d<6?1.35-d*.06:1),c);q.globalAlpha=1};
const wedge=(q,x,y,dx,dy,r,c)=>{q.fillStyle=c;const d=5/R,n=Math.max(2,Math.round(r*1.8/d));for(let i=0;i<n;i++){const h=Math.ceil(r*(i+1)/n/d)*d,a=r-(i+1)*d;const f=v=>Math.round(v*1.2)/1.2,X=dx?f(dx>0?x+a:x-a-d):f(x-h),Y=dx?f(y-h):f(dy>0?y+a:y-a-d),X2=dx?f((dx>0?x+a:x-a-d)+d):f(x+h),Y2=dx?f(y+h):f((dy>0?y+a:y-a-d)+d);q.fillRect(X,Y,X2-X,Y2-Y)}};       // an arrow in pixels as big as the world's
const rewound=(q,y)=>{q.fillStyle='rgba(70,170,225,.24)';q.fillRect(0,0,720,240);for(const x of [334,386]){wedge(q,x,y,-1,0,31,'#1c1018');wedge(q,x,y,-1,0,22,'#fff6e6')}};
const bulb=(q,s,x,y)=>{s=lingo(s,'c');q.font='40px '+FACE;const w=q.measureText(s).width+30;q.fillStyle='#1c1018';q.fillRect(x-w/2-6,y-33,w+12,46);q.fillRect(x-w/2,y-39,w,58);q.fillRect(x-9,y+16,18,12);q.fillStyle='#ffe1db';q.fillRect(x-w/2,y-33,w,46);q.fillRect(x-4,y+10,8,12);q.textAlign='center';q.fillStyle='#a3203a';q.fillText(s,x,y+4)};
function cap(q,x,y,s,on){                       // one key; s is a letter or a direction
  const d=on?5:0; q.fillStyle='#1c1018'; q.fillRect(x-31,y-31+d,62,68-d); q.fillStyle=on?'#ffcf3f':'#fff6e6'; q.fillRect(x-25,y-25+d,50,56-d); q.fillStyle=on?'#d8902a':'#c9b8c2'; q.fillRect(x-25,y+24,50,7);
  if(typeof s==='string'){q.font='42px '+FACE;q.textAlign='center';q.fillStyle='#2b1720';q.fillText(s,x,y+12+d)}else wedge(q,x,y+d,s[0],s[1],12,'#2b1720');
}
function pad(q,x,y,art,k,dx,dy,keys){           // a thumb on the screen, or the keys on a computer
  if(!touchy){for(const [s,a,b,on] of keys)cap(q,x+a,y+b,s,on);return} finger(q,x,y,art,k,dx,dy);
}
function finger(q,x,y,art,k,dx,dy){
  const d=Math.hypot(dx,dy)||1, a=x+dx/d*36, b=y+dy/d*36, disc=(u,v,r,c)=>{q.fillStyle=c;q.beginPath();q.arc(u,v,r,0,TAU);q.fill()};
  disc(x,y,78,'rgba(28,16,24,.5)'); q.strokeStyle='rgba(255,246,230,.85)'; q.lineWidth=5; q.stroke(); disc(a,b,40,'#1c1018'); disc(a,b,34,dx||dy?'#fff6e6':'#d9cbd2'); q.drawImage(art,Math.round(a-art.w*k/2),Math.round(b-art.h*k/2),art.w*k,art.h*k);
}
const touchdown=(q,x,y,u)=>{if(u<=0||u>=1)return;q.globalAlpha=1-u;q.strokeStyle='#ffd84d';q.lineWidth=7;q.beginPath();q.arc(x,y,16+74*u,0,TAU);q.stroke();q.globalAlpha=1};       // here a thumb lands
const chain=(v,kinds,from,hold=.68)=>{           // digging along a row of blocks: which one, how far through it, and where to stand
  const k=Math.min(kinds.length-1,Math.floor(v)), f=v-k, n=v>=kinds.length?kinds.length:k+(f>hold?1:0);
  return{k,f,n,x:from*U-8+U*(k+ease(part(f,hold,1))),row:[...kinds].map((c,j)=>j<n?'.':c).join(''),dig:v>0&&f<hold,crack:()=>{if(v>0&&n<=k)crack(from+k,1,f/hold)}};
};

/* ---------- the scenes: how long each one lasts, then what happens at step t ---------- */
const MEADOW=['.........','.........','ddddddddd'];
const SHOW={
  run:[260,(q,t)=>{
    const a=part(t,20,70), hop=part(t,70,104), b=part(t,130,200), left=t>=125, aloft=hop>0&&hop<1, going=(a>0&&a<1)||(b>0&&b<1);
    lay(bed(4,...MEADOW)); man(left?lerp(126,60,b):lerp(60,104,a)+22*hop,32-Math.sin(hop*Math.PI)*15,{f:left?-1:1,pose:aloft?hop<.5?'jump':'fall':going?stride(t):'idle'}); lift(q);
    const dx=aloft?.6:going?left?-1:1:0, dy=aloft?-1:0; pad(q,118,122,BOOT,5,dx,dy,[['W',0,-36,dy<0],['A',-68,38,dx<0],['D',68,38,dx>0]]);
  }],
  dig:[300,(q,t)=>{
    const walk=part(t,60,78), fall=part(t,200,213)**2, x=lerp(40,56,walk), feet=32+16*fall, low=t>=150, side=(t>14&&t<60)||(t>78&&t<135), under=low&&t<200;
    const b=lay(bed(16,'sssssssss',t<60?'...sissss':t<135?'....issss':'.....ssss',t<200?'sssssssss':'sss.sssss'));
    if(side)crack(t<60?3:4,1,t<60?part(t,14,60):part(t,78,135)); if(under)crack(3,2,part(t,150,200));
    man(x,feet,{pose:walk>0&&walk<1?stride(t):fall>0&&fall<1?'fall':'idle',dig:side||under,ang:low?Math.PI/2:0,swing:t});
    chips('s',56,24,t,60); chips('i',72,24,t,135); chips('s',56,40,t,200); loot('i',72,24,x,feet-9,t,137); shade(b,[[x+3,feet-10,56,WARM]]); lift(q); drift(q,'+4',360,112,t,137,54,KCOL.i);
    pad(q,602,122,ICON.pick3,3.6,side||(t>=60&&t<=78)?1:0,under?1:0,[[[0,-1],0,-36,false],[[-1,0],-68,38,false],[[0,1],0,38,under],[[1,0],68,38,side]]);
  },1],
  boom:[240,(q,t)=>{
    const done=t>=62, u=part(t,36,60), bx=lerp(66,96,u), by=lerp(20,27,u)-Math.sin(u*Math.PI)*9, b=lay(done?bed(17,'ssss....s','s.......s','ssss....s'):bed(17,'ssssssiss','s.....kcs','ssssisiss'));
    man(58,32,{dig:t>30&&t<46,swing:t-30}); if(t>=36&&!done){plot.save();plot.translate(Math.round(bx),Math.round(by));plot.rotate(t*.4);plot.drawImage(STICK,-2.5,-4.5);plot.restore()}
    [['i',104,8],['k',104,24],['c',120,24],['i',72,40],['i',104,40]].forEach(([k,x,y],n)=>loot(k,x,y,58,22,t,66+n*3,n));
    shade(b,[[61,22,48,WARM],[bx,by,t>=36&&!done?32:0,FLAME],[96,27,done?112*(1-part(t,62,116)):0,'#ffd9a0']]); blaze(96,27,t,62); burst(96,27,t,62,'#fff0c0',34); lift(q);
    const on=t>=26&&t<40, r=on?46:52; q.fillStyle='#1c1018';q.beginPath();q.arc(92,122,r+8,0,TAU);q.fill();q.fillStyle=on?'#ffd45a':'#ffb03a';q.beginPath();q.arc(92,122,r,0,TAU);q.fill();q.drawImage(ICON.tnt,62,88,60,66); if(!touchy)cap(q,176,150,'Q',on);
    drift(q,'Boom! +39',480,92,t,64,62,'#ffb03a',90);
  },1],
  float:[330,(q,t)=>{                         // the three ways to steer: a ring under your thumb, wherever that is
    const first=t<165, s=first?t:t-165, u=part(s,46,112), go=u>0&&u<1, [X,Y]=first?[118,140]:[236,104], a=part(s,22,30)-part(s,134,146);
    lay(bed(4,...MEADOW)); man(first?lerp(70,106,u):lerp(106,70,u),32,{f:first?1:-1,pose:go?stride(t):'idle'}); lift(q); tell(q,'Follow',690,60,54,'#fff6e6','right');
    if(a>0){q.globalAlpha=a;finger(q,X,Y,BOOT,5,go?first?1:-1:0,0);q.globalAlpha=1} touchdown(q,X,Y,part(s,18,40));
  },1],
  fixed:[330,(q,t)=>{                         // rings that never move: press anywhere near one
    const first=t<165, s=first?t:t-165, u=part(s,34,100), go=u>0&&u<1, d=first?1:-1;
    lay(bed(4,...MEADOW)); man(first?lerp(70,106,u):lerp(106,70,u),32,{f:d,pose:go?stride(t):'idle'}); lift(q); tell(q,'Fixed',690,60,54,'#fff6e6','right');
    q.fillStyle='#8df0ff';for(const k of [-1,1]){q.fillRect(150+k*92-5,117,10,10);q.fillRect(145,122+k*92-5,10,10)} q.globalAlpha=go?1:.6;finger(q,150,122,BOOT,5,go?d:0,0);q.globalAlpha=1; touchdown(q,150+d*64,122,part(s,26,48));
  },1],
  one:[330,(q,t)=>{                           // one thumb: you walk, and whatever is in the way gets dug
    const d=chain(part(t,40,290)*4,'sisc',4), on=t>20&&t<296, b=lay(bed(20,'sssssssss','....'+d.row+'s','sssssssss')); d.crack(); man(t<40?lerp(40,56,part(t,24,40)):d.x,32,{dig:on&&d.dig,swing:t,pose:on&&!d.dig?stride(t):'idle'});
    [...'sisc'].forEach((k,n)=>{const at=Math.ceil(40+(n+.68)*62.5);chips(k,72+n*16,24,t,at,10);loot(k,72+n*16,24,d.x,23,t,at+2)}); shade(b,[[d.x+3,22,60,WARM]]); lift(q); tell(q,'One thumb',690,60,54,'#fff6e6','right'); finger(q,118,122,BOOT,5,on?1:0,0);
    [1,3].forEach(n=>drift(q,n>1?'+20':'+4',(72+n*16)*5,112,t,Math.ceil(40+(n+.68)*62.5)+2,50,n>1?KCOL.c:KCOL.i,44));
  },1],
  clock:[330,(q,t)=>{
    const u=t<228?part(t,20,200):1-ease(part(t,228,288)), back=t>=228&&t<288, live=t>20&&t<200, d=chain(u*5,'dsidk',2);
    const b=lay(bed(9,'ddddddddd','..'+d.row+'dd','ddddddddd')); d.crack(); man(d.x,32,{dig:live&&d.dig,swing:t,pose:live&&!d.dig?stride(t):'idle'}); shade(b,[[d.x+3,22,54,WARM]],'#8d8398'); lift(q);
    if(back)rewound(q,122); const s=10*(1-u); tell(q,s.toFixed(1),632,150,92,s<=3&&!back?'#ff7159':'#fff6e6');
  }],
  race:[290,(q,t)=>{
    const got=t>=104, x=lerp(6,53,part(t,0,64)), gx=lerp(142,94,part(t,10,118)), mad=got&&t<240, b=lay(bed(31,'hhhhhhhhh',got?'.........':'....c....','hhhhhhhhh'));
    if(!got){if(t>64)crack(4,1,part(t,64,104));outline(4,1,t)}
    man(gx+(mad&&t<150?(t>>1&1)-.5:0),32,{set:mad?'mad':'ghost',f:-1,pose:t>10&&t<118?stride(t):'idle',alpha:.9}); man(x,32,{pose:t<64?stride(t):'idle',dig:t>64&&!got,swing:t});
    chips('c',72,24,t,104,12); loot('c',72,22,x,22,t,106); shade(b,[[x+3,22,46,WARM],[gx,24,36,mad?RED:COLD],[72,24,got?90*(1-part(t,104,150)):0,'#9ff5e8']]); burst(72,24,t,104,'#a6fff0',34); lift(q);
    if(!got)tell(q,(1.5*(1-t/118)).toFixed(1),360,136,44); drift(q,'Stolen! +20',300,72,t,106,60,'#ffd84d',110); if(mad&&t>114)bulb(q,'Thief!',gx*5+20,46);
  },1],
  gate:[330,(q,t)=>{
    const n=Math.floor(part(t,20,170)*10+.01), o=ease(part(t,176,206)), j=part(t,232,268), X=102;
    lay(bed(4,...MEADOW),()=>{paintRing(n);if(o>0)swirl(plot,X,-2,t,o);plot.drawImage(ringC,X-RCX,-2-RCY);plot.drawImage(runeC,X-RCX,-2-RCY)});
    if(n&&t<186){const[x,y]=pieceAt(n-1);burst(x-GATE[0]+X,y-GATE[1]-2,t,20+n*15,'#7df0dc',11,13)}
    if(j<1)man(lerp(40,X,ease(j)),32-Math.sin(j*Math.PI)*14-j*10,{pose:j>0?'jump':'idle',size:1-j*.8}); lift(q); q.drawImage(ICON.portal,26,20,66,66); tell(q,`${n}/10`,106,74,66,'#8ff7e6','left');
  },1],
  maps:[330,(q,t)=>{
    const m=t/110|0, u=t%110, [b,x]=[[bed(9,'dddkddddd','....didsd','dddddddkd'),52],[bed(22,'......sis','......kss','ssisssssi'),84],[bed(37,'hhchhhhhh','hhh...chh','hhhhhchhh'),84]][m];
    const o=1-part(u,14,26); lay(b); if(o>0)swirl(plot,x,23,t*2,.36*o); if(u>24)crack((x+12)/U|0,1,(u-24)/86); man(x,lerp(25,32,part(u,2,10)),{dig:u>24,swing:t,pose:u<10?'fall':'idle'}); shade(b,[[x+3,22,56,WARM]]); lift(q); tell(q,`Map ${m+4}`,24,56,54,'#fff6e6','left');
    const w=Math.max(1-u/16,(u-104)/6); if(w>0){q.fillStyle='#1c1018';for(let r=0;r<4;r++)for(let c=0;c<12;c++)if(hash(c,r,9)<w)q.fillRect(c*60,r*60,61,61)}
  }],
  target:[310,(q,t)=>{
    const V=[0,4,6,10,14], d=chain(part(t,20,216)*4,'ikii',2,.7), hit=d.n===4, P=lerp(V[Math.min(d.k,d.n)],V[d.n],ease(part(d.f,.7,.9))), b=lay(bed(20,'sssssssss','..'+d.row+'sss','sssssssss'));
    d.crack(); man(d.x,32,{dig:d.dig,swing:t,pose:!d.dig&&t>20&&t<216?stride(t):'idle'}); [...'ikii'].forEach((k,j)=>{const at=20+Math.ceil((j+.7)*49);chips(k,40+j*U,24,t,at);loot(k,40+j*U,24,d.x,22,t,at+2,j)}); shade(b,[[d.x+3,22,56,WARM]]); lift(q);
    q.fillStyle='#1c1018';q.fillRect(0,0,720,84);q.fillStyle='#33222f';q.fillRect(0,0,720,74);q.fillStyle='#1c1018';q.fillRect(112,50,490,12);q.fillStyle='#8a6d7e';for(let x=116;x<590;x+=38)q.fillRect(x,54,19,5);
    {const up=hit&&!CALM?Math.abs(Math.sin(t*.16))*5:0;q.drawImage(ICON.portal,556,27-up,50,50);q.drawImage(KIT.peek,557,-1-up,48,32)} q.drawImage(mug('you'),lerp(100,556,P/14)-4,16,60,50);
    tell(q,`${V[d.n]}`,56,58,58,'#ffd84d'); tell(q,'14',656,58,58,hit?'#a8f5c0':'#fff6e6'); drift(q,'Yum!',360,170,t,222,80,'#a8f5c0',88);
  },1],
  hearts:[260,(q,t)=>{
    const b=lay(bed(24,'sssssssss','...ssssss','sssssssss')), hurt=[54,118,182].some(at=>t>=at&&t<at+20); man(30+(hurt?(t>>1&1)*2-1:0),32,{pose:hurt?'blink':'idle'}); shade(b,[[33,22,50,WARM]],'#4a4568'); lift(q); if(hurt){q.fillStyle='rgba(120,20,36,.3)';q.fillRect(0,0,720,240)}
    [54,118,182].forEach((at,n)=>{const why=['Too little!','Burned!','Squashed!'][n], d=t-at, lost=d>=0, s=lost&&d<16?Math.sin(d*1.6)*(16-d)*.7:0, k=lost&&d<8?12:10.5;q.drawImage(lost?ICON.heart0:ICON.heart,Math.round(610-n*125-4.5*k+s),Math.round(100-4*k),9*k,8*k);drift(q,why,485,206,t,at,58,'#ffab9c',52)});
  },1],
  pause:[330,(q,t)=>{                         // everything stops, and goes on where it was
    const off=t>=92&&t<206, at=t<92?t:off?92:t-114, u=part(at,8,214), d=chain(u*5,'dsidk',2), on=t>=82&&t<96?6:0;
    const b=lay(bed(9,'ddddddddd','..'+d.row+'dd','ddddddddd')); d.crack(); man(d.x,32,{dig:u>0&&u<1&&d.dig,swing:at,pose:u>0&&u<1&&!d.dig?stride(at):'idle'}); shade(b,[[d.x+3,22,54,WARM]],'#8d8398'); lift(q); tell(q,(9*(1-u)+.4).toFixed(1),84,66,68);
    q.fillStyle='#1c1018';q.fillRect(618,14+on,90,74-on);q.fillRect(624,8+on,78,86-on);q.fillStyle=on?'#ffcf3f':'#fff6e6';q.fillRect(624,14+on,78,74-on);q.fillStyle=on?'#d8902a':'#c9b8c2';q.fillRect(624,80,78,8);q.fillStyle='#2b1720';q.fillRect(646,28+on,12,38);q.fillRect(668,28+on,12,38);
    if(off){q.fillStyle='rgba(26,15,25,.78)';q.fillRect(0,0,720,240);t<164?tell(q,'Paused',360,146,92):tell(q,`${3-((t-164)/14|0)}`,360,158,124,'#ffd84d')}
  },1],
  next:[350,(q,t)=>{                          // the gold frame: what's missing, then what to buy, then the next goal
    const n=t<56?2:Math.min(5,2+Math.ceil((t-55)/24)), full=t>=128, mine3=t>=218, press=t>=206&&t<218?6:0, gilt=CALM||(t%22)<14?'#ffd84d':'#fff3c4'; q.setTransform(1.2,0,0,1.2,0,0);q.globalAlpha=1;q.imageSmoothingEnabled=false;q.fillStyle='#2b1b33';q.fillRect(0,0,720,240);
    const card=(x,w,c,lo,dy=0)=>{q.fillStyle='#1c1018';q.fillRect(x-6,62+dy,w+12,140-dy);q.fillRect(x,56+dy,w,152-dy);q.fillStyle=c;q.fillRect(x,62+dy,w,140-dy);q.fillStyle=lo;q.fillRect(x,193,w,9)}, big=(c,x,y,k)=>q.drawImage(c,Math.round(x-c.w*k/2),Math.round(y-c.h*k/2),c.w*k,c.h*k);
    const frame=(x,w,s)=>{q.fillStyle=gilt;q.fillRect(x-17,45,w+34,7);q.fillRect(x-17,212,w+34,7);q.fillRect(x-17,45,7,174);q.fillRect(x+w+10,45,7,174); if(!s)return;q.font='38px '+FACE;q.textAlign='left';s=lingo(s);const W2=q.measureText(s).width+22;q.fillStyle=gilt;q.fillRect(x-17,20,W2,42);q.fillStyle='#2b1720';q.fillText(s,x-6,52)};
    card(40,186,'#3a2738','#2b1b2a'); big(ICON.i,86,130,7); tell(q,`${n}/5`,130,150,60,full?'#ffd84d':'#fff6e6','left'); card(290,166,mine3?'#a8f5c0':full?'#ffcf3f':'#8f7f8c',mine3?'#55b87c':full?'#d8902a':'#6a5c68',press); big(ICON.pick3,373,128+press,mine3?5.4+Math.max(0,1-(t-218)/10)*2:5.4); card(520,160,'#8f7f8c','#6a5c68'); big(ICON.portal,600,130,6.4);
    for(let k=0;k<3;k++){const d=t-(40+k*24);if(d>0&&d<18){const u=ease(d/18),c=ICON.i;q.drawImage(c,Math.round(lerp(86,86,u)-c.w*3),Math.round(lerp(-30,118,u)-c.h*3),c.w*6,c.h*6)}}
    if(!full)frame(40,186); mine3?frame(520,160,'Next up'):frame(290,166,full?'Buy it!':'Next up'); drift(q,'Iron pickaxe!',373,110,t,220,50,'#a8f5c0',70);
  },1],
  flee:[240,(q,t)=>{                          // Cave-in: the mine comes down behind you
    const b=lay(bed(20,'sssssssss','.........','sssssssss')), x=lerp(50,132,t/240), xf=lerp(.2,5.9,t/240); cascade(plot,xf,t,0,3,0,.6); man(x,32,{pose:stride(t)}); shade(b,[[x+3,22,60,WARM],[xf*U+10,22,34,'#b9addf']]); lift(q);
  },1],
  break:[300,(q,t)=>{
    const d=chain(part(t,20,250)*4,'sish',4), on=t>20&&t<250, xf=lerp(-.4,d.x/U-1.5,part(t,0,290)), b=lay(bed(20,'sssssssss','....'+d.row+'.','sssssssss')); cascade(plot,xf,t,0,3,0,.6); d.crack(); man(d.x,32,{dig:on&&d.dig,swing:t,pose:on&&!d.dig?stride(t):'idle'});
    [...'sish'].forEach((k,n)=>{const at=Math.ceil(20+(n+.68)*57.5);chips(k,72+n*16,24,t,at,10);loot(k==='h'?'s':k,72+n*16,24,d.x,23,t,at+2)}); shade(b,[[d.x+3,22,60,WARM],[xf*U+10,22,34,'#b9addf']]); lift(q); drift(q,'Iron pickaxe!',520,64,t,122,46,'#ffd84d',80);
  },1],
  guide:[300,(q,t)=>{
    const d=chain(part(t,10,250)*3,'sis',5), on=t>10&&t<250, xf=lerp(-1,2.2,part(t,0,300)), x=Math.min(d.x-15,lerp(26,110,part(t,10,150))), b=lay(bed(20,'sssssssss','.....'+d.row+'.','sssssssss')); cascade(plot,xf,t,0,3,0,.6); d.crack();
    man(d.x,32,{set:'ghost',dig:on&&d.dig,swing:t,pose:on&&!d.dig?stride(t):'idle',alpha:.94}); man(x,32,{pose:on&&x<d.x-15.5?stride(t):'idle'}); [...'sis'].forEach((k,n)=>{const at=Math.ceil(10+(n+.68)*80);chips(k,88+n*16,24,t,at,10);if(k==='i')loot(k,88+n*16,24,d.x,22,t,at+2)});
    shade(b,[[x+3,22,54,WARM],[d.x,22,40,COLD],[xf*U+10,22,30,'#b9addf']]); lift(q); const at=Math.ceil(10+1.68*80); if(t>at+4&&t<at+70)bulb(q,'Mine!',d.x*5+10,46);
  },1],
  order:[340,(q,t)=>{                         // the padlocks fall one by one
    lay(bed(4,...MEADOW)); lift(q); q.fillStyle='rgba(26,15,25,.3)'; q.fillRect(0,0,720,240);
    [['Escape','#ffcf3f','#d8902a',-1],['Endless','#a8f5c0','#55b87c',96],['Chase','#ffab9c','#d0605a',222]].forEach(([n,c,lo,at],i)=>{
      const x=26+i*232, y=98, w=204, h=84, shut2=t<at; q.fillStyle='#1c1018';q.fillRect(x-6,y,w+12,h);q.fillRect(x,y-6,w,h+12);q.fillStyle=shut2?['','#7da08b','#b1807a'][i]:c;q.fillRect(x,y,w,h);q.fillStyle=shut2?['','#577564','#83544f'][i]:lo;q.fillRect(x,y+h-9,w,9);q.font='54px '+FACE;q.textAlign='center';q.fillStyle='#2b1720';q.fillText(lingo(n),x+w/2,y+55);
      const L=ICON.lock,k=4.4,f=t-at; if(at>0&&f<34){q.save();q.translate(x+w-22+(f>-26&&f<0?Math.sin(f*.9)*4:0),y-8+(f>0?f*f*.24:0));q.rotate(f>0?Math.floor(f/5)*.24:0);q.drawImage(L,-L.w*k/2,-L.h*k/2,L.w*k,L.h*k);q.restore()}
    }); drift(q,'You got out!',128,74,t,34,50,'#ffd84d',62); drift(q,'Out of hearts!',360,74,t,160,50,'#ffab9c',62);
  },1],
  smash:[250,(q,t)=>{
    const a=part(t,16,70), hit=t>=70, side=part(t,120,176), gone=t>=176, b=lay(bed(33,t<70?'hhhhhhhhh':'hh.hhhhhh','hh.....hh','hhhhhhhhh')); if(!hit)crack(2,0,a);
    const y=hit?lerp(16,32,part(t,86,98)**2):0, x=hit?lerp(40,86,side):40; if(!hit)plot.drawImage(SPIKES[1],34,15); if(!gone)plot.drawImage(SPIKES[1],82,15); chips('h',40,24,t,70,20); chips('h',88,26,t,176,20);
    man(x,hit?y:0,{dig:!hit,swing:t,pose:side>0&&side<1?stride(t):'idle'}); shade(b,[[x+3,y-8,60,WARM],[80,24,34,'#8f7fc0']],'#6a648c'); lift(q); drift(q,'Smash!',250,104,t,72,44,'#fff6e6',74); drift(q,'Smash!',490,104,t,178,50,'#fff6e6',74);
  },1],
  pocket:[330,(q,t)=>{                        // the same liquid as in the game, in a mine of three rows
    const open=t>=70, run=part(t,78,150), b=lay(bed(33,open?'ll......h':'llh.....h','hhhh....h','hhhhhhhhh')), x=lerp(58,116,run), y=x<68?16:Math.min(32,16+.16*((x-68)/.8)**2);
    if(!puddle.q||t<puddle.t){puddle.q=new Uint8Array(72*24);for(let r=2;r<8;r++)puddle.q.fill(1,r*72,r*72+16);puddle.t=70} const wall=Uint8Array.from(open?'110000001111100001111111111':'111000001111100001111111111',(k,n)=>open&&n<2?0:+k); while(puddle.t<t)seep(puddle.q,72,24,wall,puddle.t++);
    if(!open)crack(2,0,part(t,16,70)); drawLava(plot,puddle.q,72,24,0,2,t,open&&t<320,false,wall,'back'); man(x,y,{f:t<78?-1:1,dig:t>14&&!open,swing:t,ang:Math.PI,pose:run>0&&run<1?y>16&&y<32?'fall':stride(t):'idle'});
    shade(b,[[x+3,y-9,46,WARM],[16,10,40,'#ff8a3a'],[60,24,open?44*part(t,80,150):0,'#ff8a3a']],'#6a648c'); drawLava(plot,puddle.q,72,24,0,2,t,open&&t<320,false,wall,'front'); burst(36,8,t,70,'#ffc247',14); lift(q); drift(q,'Run!',430,80,t,78,64,'#ffb768',74);
  },1],
  toes:[250,(q,t)=>{                          // a thin film: your boots keep it out, but it gives you a fright
    const at=84, hop=part(t,at,at+26), x=t<at?lerp(20,62,part(t,14,at)):t<at+26?lerp(62,74,hop):lerp(74,122,part(t,at+34,190)), y=32-Math.sin(hop*Math.PI)*9, b=lay(bed(33,'hhhhhhhhh','h.......h','hhhhhhhhh')), film=new Uint8Array(72*24), going=t>14&&t<at||t>at+34&&t<190;
    film.fill(1,15*72+27,15*72+50); const d=t-at, ox=68+Math.min(d,26)*.6, oy=Math.min(29,14-d*1.1+.075*d*d), w=d<20?9:Math.round(9*(1-part(t,at+34,at+66)));
    const box2=Uint8Array.from('111111111100000001111111111',Number); drawLava(plot,film,72,24,0,2,t,false,false,box2,'back'); man(x,y,{pose:hop>0&&hop<1?'eek':going?stride(t):'idle'}); if(d>=0&&w>0)plot.drawImage(ICON.i,ox-w/2,oy+3-w*.9,w,w*.9);
    shade(b,[[x+3,y-9,54,WARM],[76,30,46,'#ff8a3a']],'#6a648c'); drawLava(plot,film,72,24,0,2,t,false,false,box2,'front'); if(d>26&&d<74)for(let k=0;k<4;k++){const u=(d*.03+k/4)%1;plot.globalAlpha=.6*(1-u);px(plot,ox+Math.sin(u*5+k)*3,28-u*14,2,2,'#4a3d4c')} plot.globalAlpha=1;
    burst(62,30,t,at,'#ffc247',12); lift(q); drift(q,'Yikes! -4',340,70,t,at+2,60,'#ffab9c',74);
  },1],
  deep:[300,(q,t)=>{                          // the two ways lava kills: it lands on you, or you wade in
    if(t<150){
      const open=t>=56, b=lay(bed(33,open?'hhhh.hhhh':'hhhhlhhhh','hh.....hh','hhhhhhhhh')); if(!spill.q||t<spill.t){spill.q=new Uint8Array(72*24);for(let r=0;r<8;r++)spill.q.fill(1,r*72+32,r*72+40);spill.t=56}
      const wall=Uint8Array.from('111101111110000011111111111',Number); while(spill.t<t)seep(spill.q,72,24,wall,spill.t++); const hit=t>=84;
      drawLava(plot,spill.q,72,24,0,2,t,open,false,wall,'back'); if(!hit)man(72,32,{dig:t>12&&!open,swing:t,ang:-Math.PI/2,pose:'idle'}); shade(b,[[75,22,46,WARM],[72,10,44,'#ff8a3a']],'#6a648c'); drawLava(plot,spill.q,72,24,0,2,t,open,false,wall,'front'); blaze(72,24,t,84); lift(q); drift(q,'Burned!',360,150,t,86,64,'#ffab9c',64);
    }else{
      const s=t-150, b=lay(bed(33,'.........','hhhh...hh','hhhhhhhhh')), pit=new Uint8Array(72*24); for(let r=10;r<16;r++)pit.fill(1,r*72+32,r*72+56);
      const x=Math.min(76,14+1.15*s), k=Math.max(0,x-68)/1.15, y=Math.min(30,16+.2*k*k), hit=s>=58, box2=Uint8Array.from('000000000111100011111111111',Number); drawLava(plot,pit,72,24,0,2,t,false,false,box2,'back'); if(!hit)man(x,y,{pose:y>16?'fall':stride(s)}); shade(b,[[Math.min(x,80)+3,y-9,hit?0:54,WARM],[88,22,50,'#ff8a3a']],'#6a648c'); drawLava(plot,pit,72,24,0,2,t,false,false,box2,'front'); blaze(78,20,s,58); lift(q); drift(q,'Burned!',400,96,s,60,64,'#ffab9c',64);
    }
  },1],
  knobs:[300,(q,t)=>{
    const n=Math.min(3,t/75|0), b=lay(bed(20,'ss.....ss','ss.....ss','sssssssss')); for(let k=0;k<[0,1,3,7][n];k++)plot.drawImage(BATS[(t>>2)+k&1],36+hash(k,71)*62+Math.sin(t*.05+k)*4,3+hash(k,72)*15+Math.sin(t*.1+k*2)*2);
    man(72,32,{f:t%80<40?1:-1}); shade(b,[[75,22,70,WARM],[72,10,50,'#8f7fc0']]); lift(q); ['None','Few','Normal','Lots'].forEach((s,k)=>{const x=60+k*154,on=k===n;q.fillStyle='#1c1018';q.fillRect(x-6,176,150,58);q.fillStyle=on?'#ffcf3f':'#4a3548';q.fillRect(x,182,138,46);q.font='38px '+FACE;q.textAlign='center';q.fillStyle=on?'#2b1720':'#cdbac6';q.fillText(lingo(s),x+69,216)}); tell(q,'Bats',36,56,54,'#fff6e6','left');
  },1],
  shadows:[232,(q,t)=>{
    const at=s=>{const x=-12+1.15*s, d=Math.max(0,x-83)/1.15, y=Math.min(32,16+.16*d*d);return{x,y,pose:y>16&&y<32?'fall':stride(s)}}, b=lay(bed(24,'......sss','sssss....','sssssssss')), lamps=[];
    for(const [lag,set] of [[64,'mad'],[46,'mad'],[28,'mad'],[0,'you']])if(t>=lag){const p=at(t-lag);man(p.x,p.y,{set,pose:p.pose,alpha:lag?.92:1});lamps.push([p.x+3,p.y-10,lag?36:54,lag?RED:WARM])} shade(b,lamps); lift(q);
  }],
  head:[300,(q,t)=>{
    const m=t/100|0, u=t%100, lag=[54,28,12][m], x=14+1.32*u, sx=14+1.32*(u-lag), b=lay(bed(24,'sssssssss','.........','sssssssss')), on=u>=lag;
    if(on)man(sx,32,{set:'mad',pose:stride(u-lag),alpha:.92}); man(x,32,{pose:stride(u)}); shade(b,[[x+3,22,54,WARM],[on?sx+3:14,22,on?38:0,RED]]); if(u>=lag&&u<lag+18)burst(14,24,u,lag,'#ff9a8a',16,18); lift(q);
    tell(q,`Loop ${[2,8,14][m]}`,24,56,54,'#fff6e6','left'); const a=(on?sx:14)*5, z=x*5; q.fillStyle='#ffab9c'; for(let k=a+8;k<z-8;k+=20)q.fillRect(k,186,11,6); if(z-a>40){wedge(q,a+4,189,-1,0,10,'#ffab9c');wedge(q,z-4,189,1,0,10,'#ffab9c')} const w=Math.max(1-u/12,(u-92)/8); if(w>0){q.globalAlpha=w;q.fillStyle='#1f131e';q.fillRect(0,0,720,240);q.globalAlpha=1}
  }],
  moves:[290,(q,t)=>{
    const got=t>=56, back=t>=96&&t<130, fresh=t>=130, b=lay(fresh?bed(31,'hhhhhhhhh','...hhhhhh','hhhhhhchh'):bed(31,'hhhhhhhhh',got?'....hhhhh':'...chhhhh','hhhhhhhhh'));
    if(t>10&&!got)crack(3,1,part(t,10,56)); man(40,32,{dig:t>10&&!got,swing:t}); chips('c',56,24,t,56,12); loot('c',56,22,40,22,t,58); shade(b,[[43,22,50,WARM],[104,40,fresh?70*(1-part(t,130,180)):0,'#9ff5e8']]); burst(56,24,t,56,'#a6fff0',28); burst(104,40,t,130,'#a6fff0',30); lift(q);
    drift(q,'+20',282,92,t,58,58,'#a6fff0',40); if(back)rewound(q,122);
    if(fresh){const u=ease(part(t,136,176)), at=v=>[lerp(292,508,v),lerp(112,176,v)-Math.sin(v*Math.PI)*74]; q.fillStyle='#ffd84d'; for(let v=.04;v<u-.05;v+=.075){const[x,y]=at(v);q.fillRect(x-5,y-5,10,10)} if(u>.1){const[x,y]=at(u),[a,c]=at(u-.06),l=Math.hypot(x-a,y-c);wedge(q,x,y,(x-a)/l,(y-c)/l,24,'#1c1018');wedge(q,x,y,(x-a)/l,(y-c)/l,17,'#ffd84d')}}
  },1],
  picks:[216,(q,t)=>{
    const b=lay(bed(20,'sssssssss','..k..i..c','sssssssss')), on=t/72|0, u=t%72/72; crack(2+on*3,1,u); shade(b,[0,1,2].map(j=>[24+j*48,24,on===j?46:32,on===j?WARM:'#b9a58a'])); lift(q);
    for(let j=0;j<3;j++){q.save();q.translate(74+j*240,122+Math.sin(t*.09+j)*3);if(on===j)q.rotate(Math.sin(u*TAU*4)*.38);q.drawImage(ICON['pick'+(j+1)],-48,-48,96,96);q.restore()}
  }],
  robot:[260,(q,t)=>{
    const cut=t>=126, tip=part(t,126,160); lay(bed(4,...MEADOW),()=>{if(tip>=1)return;plot.save();plot.globalAlpha=1-part(tip,.6,1);plot.translate(72,32);plot.rotate(-ease(tip)*1.3);plot.drawImage(trunk(4,false),-10,-32);plot.drawImage(trunk(5,true),-10,-17);plot.drawImage(TREES.g[0],-33,-70);plot.restore()});
    const x=cut?lerp(92,92,1):lerp(150,92,ease(part(t,0,40))), wood=t>44&&!cut; plot.save();plot.translate(2*x,0);plot.scale(-1,1);saw(x,23,t,wood);plot.restore(); if(wood)for(let k=0;k<4;k++)chips('w',80,24,t,46+Math.floor((t-46)/12-k)*12,3);
    man(30,32,{pose:t%150<7?'blink':'idle'}); for(let k=0;k<4;k++)loot('w',70+k*4,20,30,22,t,140+k*5,k); lift(q); drift(q,'+8',150,92,t,158,56,KCOL.w);
  },1],
  gear:[250,(q,t)=>{
    const got=t>=84, there=t>=104, b=lay(bed(24,'sssssssss',got?'....s....':'..i.s....','sssssssss')); if(t>14&&!got)crack(2,1,part(t,14,84)); man(20,32,{pose:t%170<7?'blink':'idle'});
    if(t>14&&!got)for(let k=0;k<5;k++){const u=(t*.035+k/5)%1;px(plot,lerp(36,26,u),20+k*2,2,1,'#ffffff')} chips('i',40,24,t,84); loot('i',40,24,20,22,t,86);
    man(130,32,{set:'ghost',dig:true,swing:t,alpha:.9}); if(there)man(104,32,{pose:'idle'}); const r=Math.sin(Math.PI*part(t,78,132)); shade(b,[[23,22,44,WARM],[130,22,34,COLD],[107,22,there?44:0,WARM]]); if(r>.05)swirl(plot,104,24,t*2.4,r*.56); lift(q);
    q.drawImage(ICON.magnet,250,94,60,50); q.drawImage(ICON.warp,412,90,60,60); drift(q,'+4',150,108,t,86,50,KCOL.i);
  },1],
  chest:[250,(q,t)=>{
    const open=t>=88, pry=t>22&&!open, b=lay(bed(22,'......sss','......sss','sssssssss')), j=pry?Math.round(Math.sin(t*1.1)*(t>60?1:.6)):0;
    plot.drawImage(LANTERN,25,0); plot.globalAlpha=.8;plot.drawImage(ovalC,66.5,29,17,3.6);plot.globalAlpha=1; plot.drawImage(CHEST[open?1:0],68+j,19.6); man(54,32,{dig:pry,swing:t,ang:.2});
    for(let k=0;k<4;k++)loot('i',75,22,54,20,t,92+k*6,k); shade(b,[[57,22,46,WARM],[28,8,40,'#ffb45e'],[75,26,open?74*(1-part(t,88,150))+20:20,'#ffd98a']]); if(pry&&t%14<4)px(plot,75,20,1,1,'#ffe07a'); burst(75,24,t,88,'#ffe07a',26); lift(q);
    if(pry){q.fillStyle='#1c1018';q.fillRect(316,74,118,20);q.fillStyle='#ffcf3f';q.fillRect(321,79,108*part(t,22,88),10)} drift(q,'+4 iron',380,96,t,92,58,'#ffe07a',90);
  },1],
  bats:[270,(q,t)=>{
    const woke=t>=62, b=lay(bed(33,'hhhhhhhhh',t<62?'...h.....':'.........','hhhhhhhhh')), c=part(t,72,112), hop=part(t,96,124), caught=t>=112; if(t>14&&!woke)crack(3,1,part(t,14,62)); chips('h',56,24,t,62);
    const bat=(x,y,w)=>plot.drawImage(BATS[w],x-(w===2?3.5:5.5),y-(w===2?0:4.4)); [84,104,122].forEach((x,n)=>{if(!woke){bat(x,16,2);return} if(n===0){if(!caught)bat(lerp(84,48,c),lerp(20,12,c)+Math.sin(t*.4)*1.5,t>>2&1);return} const u=part(t,66+n*6,150+n*10);if(u<1)bat(x+u*70,20-Math.sin(u*5+n)*4,(t>>2)+n&1)});
    man(40+8*hop,32-Math.sin(hop*Math.PI)*9,{dig:t>14&&!woke,swing:t,pose:hop>0&&hop<1?'jump':'idle'}); shade(b,[[45,22,52,WARM],[104,22,40,'#8f7fc0']]); burst(48,14,t,112,'#e7c8ff',18); lift(q);
    if(!woke)for(const at of [20,34,48]){const u=part(t,at,at+16);if(u>0&&u<1){q.strokeStyle=`rgba(255,246,230,${1-u})`;q.lineWidth=5;q.beginPath();q.arc(290,122,24+u*70,-.6,.6);q.stroke()}} if(woke&&t<90)for(const x of [420,520,612])tell(q,'!',x,66,54,'#ffab9c'); drift(q,'+10',250,64,t,113,60,'#e7c8ff',80);
  },1],
  drip:[260,(q,t)=>{
    const shake=t>=62&&t<98, d=Math.max(0,t-98), y=Math.min(26,.3*d*d), hit=t>=108, b=lay(bed(33,'hh.......','hh.......','hhhhhhhhh')), run=part(t,10,62), away=ease(part(t,72,94)), x=lerp(40,92,run)-34*away;
    if(!hit)plot.drawImage(SPIKES[1],86+(shake?(t>>1&1?1:-1):0),-1+y); if(shake)for(let k=0;k<4;k++){const u=(t*.05+k/4)%1;px(plot,88+k*3,20+u*12,1,1,DUST.h[k%3])} chips('h',92,30,t,108,16);
    man(x,32,{f:away>0&&t<120?-1:1,pose:(run>0&&run<1)||(away>0&&away<1)?stride(t):'idle'}); shade(b,[[x+3,22,60,WARM]],'#6a648c'); lift(q); if(shake)tell(q,'!',462,176,70,'#ffab9c');
  },1],
  /* the surprises are square */
  lava:[240,(q,t)=>{
    const b=lay(bed(31,'hhhhhhhhh','hhh...hhh','hhhhhhhhh')), y=lerp(47,35,ease(t<120?t/120:2-t/120)); man(72,32-Math.abs(Math.sin(t*.12))*5,{pose:'jump'}); shade(b,[[75,20,34,WARM],[72,y,46,'#ff8a3a']]);
    plot.save();plot.beginPath();plot.rect(48,0,48,FH);plot.clip();rise(plot,y,0,FH);plot.restore(); lift(q,1);
  }],
  dark:[240,(q,t)=>{const b=lay(bed(31,'hhhhhhhhh','hhh..chhh','hhhhihhhh'));shade({...b,gems:[]},[[68,24,20+Math.sin(t*.1),WARM]],'#0d0b16');man(66,32,{dig:true,swing:t,alpha:.9});outline(5,1,t);outline(4,2,t+20);lift(q,1)}],
  rush:[180,(q,t)=>{const b=lay(bed(20,'sssiisiss','sss.iisss','sssisiiss'));crack(4,1,t%45/45);man(56,32,{dig:true,swing:t});shade(b,[[60,22,44,WARM]],'#8a7f92');lift(q,1);tell(q,'x3',176,64,70+Math.sin(t*.14)*5,'#ffd84d')}],
  cave:[220,(q,t)=>{
    const n=t<70?0:t<82?1:2, b=lay(bed(20,n<2?'sss...sss':'sssssssss',n<1?'sss...sss':'sssssssss','sssssssss')); if(t>52&&t<82)for(let k=0;k<3;k++)plot.drawImage(b.land,0,0,U,U,48+k*U,Math.round(lerp(-16,t<70?16:0,(t<70?part(t,52,70):part(t,70,82))**2)),U,U);
    chips('s',72,30,t,70,14); chips('s',72,14,t,82,14); shade(b,[[72,20,44,'#d8c8b8']],'#8a7f92'); lift(q,1);
  },1],
  gold:[240,(q,t)=>{
    lay(bed(4,...MEADOW),()=>{plot.drawImage(trunk(4,false),62,0);plot.drawImage(trunk(5,true),62,15);plot.drawImage(TREES.y[0],39,-26)}); const y=9+Math.sin(t*.07)*2; plot.drawImage(ICON.c,67,Math.round(y)-4); if(t%60<14){const s=t%60<4||t%60>10?0:1;px(plot,60-s,8,1+s*2,1,'#fff');px(plot,60,8-s,1,1+s*2,'#fff')} if((t+30)%60<14)px(plot,83,13,2,1,'#fff'); lift(q,1);
  }]
};

/* ---------- the pages ---------- */
const MANUAL=[
  {id:'basics',name:'How to play',c:'#fff6e6',show:[['run','Left thumb: drag to run, push up to jump.','A and D run, W jumps.'],['dig','Right thumb: point at a block to dig it.','Dig with the mouse or the arrow keys.'],['boom','Tap to throw dynamite. Three coal make a stick.','Q throws dynamite. Three coal make a stick.']]},
  {id:'steer',name:'Ways to steer',c:'#8df0ff',get show(){return HANDS.map(([k,,line])=>[k,line])},get note(){return touchy?'Choose yours in the settings.':'These are for phones. With keys, there\u2019s nothing to choose.'}},
  {id:'escape',name:'Escape',c:'#ffd84d',show:[['clock','Dig for 10 seconds. Then time snaps back and the mine refills.'],['race','Past you digs the same way. Win and keep it all, lose and keep half.'],['gate','Build all ten portal pieces in as few loops as you can.']]},
  {id:'endless',name:'Endless',c:'#a8f5c0',show:[['maps','Every 10 seconds, the portal drops you in a brand-new mine.'],['target','It\u2019s hungry. Feed it enough ore, and next time it wants more.'],['hearts','Feed it too little or die, and it eats a heart. You have three.']]},
  {id:'chase',name:'Chase',c:'#ffab9c',show:[['shadows','Every run you finish comes after you and does just what you did.'],['head','Your head start shrinks every loop. One touch ends the game.'],['moves','Ore you dig turns up somewhere else, so keep finding new paths.']]},
  {id:'cave',name:'Cave-in',c:'#c9b8ff',show:[['flee','Run to the right! Everything behind you comes down.'],['break','Dig through what is in the way. Ore makes your pickaxe better.'],['guide','Try the same mine again. You keep your pickaxe, and past you digs the way.']]},
  {id:'more',name:'Good to know',c:'#ffe9a0',show:[['next','After every loop, a gold frame shows what to get next.'],['pause','Pause whenever you like. It saves your game, even in the middle of a loop.'],['order','Each mode opens the next one. You can also skip ahead.']]},
  {id:'tools',name:'Tools',c:'#8df0ff',show:[['picks','Better pickaxes reach better ore: coal, then iron, then crystal.'],['robot','The robot chops trees for you. Its drill arm digs up coal and iron.'],['gear','The magnet pulls in ore. The warp jumps you to past you.']],note:'Only Escape has a shop. In the other modes, tools upgrade as you dig.'},
  {id:'mine',name:'In the mine',c:'#f0b878',show:[['chest','Chests take a second to open. The loot is yours, win or lose.'],['bats','Digging wakes the bats. Catch one for 10 points.'],['knobs','The settings change what is in the mine, for each mode.']]},
  {id:'lava',name:'Lava',c:'#ff8a6a',show:[['pocket','Lava glows in the rock. Dig into it and it pours out, so run!'],['toes','Your boots can take a thin layer. But it scares you, and you drop some ore.'],['deep','Deep lava kills you. So does lava pouring down on you.']]},
  {id:'danger',name:'Watch out!',c:'#e7c8ff',show:[['drip','Dripstone shakes before it falls. Get out from under it!'],['smash','Dig into dripstone from above or from the side to smash it.']]},
  {id:'surprises',name:'Surprises',c:'#ff9a5e',note:`From loop 3, Escape can surprise you in ${Object.keys(TWIST).length} ways. Here are five. You can switch them on for the other modes too.`,list:()=>['lava','dark','rush','cave','gold'].map(k=>[k,TWIST[k].name,TWIST[k].line])}
];

/* ---------- opening it and turning the pages ---------- */
let reading=null;                              // the page that's open
function turnTo(n){
  const p=MANUAL[(n+MANUAL.length)%MANUAL.length]; reading.n=MANUAL.indexOf(p); reading.t=0; const all=p.list?p.list():p.show;
  $('mReel').hidden=!FILMS[p.id]&&p.id!=='basics'; $('mReel').textContent=p.id==='basics'?'Play the tutorial':'Watch intro'; $('mTitle').textContent=p.name; $('mTitle').style.color=p.c; $('leaf').className=p.list?'list':''; $('leaf').scrollTop=0;
  $('leaf').innerHTML=(p.list?`<p>${p.note}</p>`:'')+all.map(([k,a,b])=>p.list?`<figure><canvas width="288" height="288" aria-hidden="true"></canvas><figcaption><b>${a}</b>${b}${ZH?'。':'.'}</figcaption></figure>`:`<figure><canvas width="864" height="288" aria-hidden="true"></canvas><figcaption>${b&&!touchy?b:a}</figcaption></figure>`).join('')+(p.note&&!p.list?`<p>${p.note}</p>`:'');
  reading.pics=[...$('leaf').querySelectorAll('canvas')].map((c,i)=>[c.getContext('2d'),SHOW[all[i][0]]]);
  $('dots').innerHTML=MANUAL.map((_,i)=>`<i${i===reading.n?` style="background:${p.c}"`:''}></i>`).join(''); $('dots').setAttribute('aria-label',`Page ${reading.n+1} of ${MANUAL.length}`); drawLeaf();
}
function drawLeaf(){borrow(paintLeaf)}
function paintLeaf(){
  for(const [q,s] of reading.pics){if(!s){q.fillStyle='#3a2738';q.fillRect(0,0,720,240);continue}const[len,play,cut]=s,t=CALM?Math.round(len*.45):reading.t%len;play(q,t);if(cut&&!CALM)veil(q,t,len)}
}
function openManual(id){
  borrow(()=>{while(wallAt<ROWS*U)paintWall(wallAt+8)}); reading={n:0,t:0,pics:[]}; $('manual').hidden=false; turnTo(MANUAL.findIndex(p=>p.id===id)); $('manual').focus({preventScroll:true});
}
function closeManual(){reading=null;$('manual').hidden=true}
