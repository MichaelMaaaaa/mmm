/* Me, Myself & Mine: the story.
   Three short films, played by the game's own miners in the game's own mine. One runs before your first game of every mode, and
   you can watch it again from the instructions. Every sentence is a scene of its own, and it waits for you to tap. */
const CAVE=37;                                 // the top row of the cave where the clock stands
let reel=null;                                 // the film that's running: which one, how far it is, and what to put back afterwards
const standOn=r=>(r-HH)*U, aimAt=y=>y-(view.H-166)/10;                 // where a body is when its feet are on row r; the camera that puts y in the middle of the picture
/* the camera: how close, and which spot is in the middle of the picture (across in art units, down in rows). keys: [moment, close, across, down], with a smooth move from each to the next */
const keys2=(K,t)=>{let n=0;while(n<K.length-2&&t>=K[n+1][0])n++;const a=K[n],b=K[n+1],u=ease(clamp((t-a[0])/Math.max(1,b[0]-a[0]),0,1));return[a[1]===b[1]?crispZoom(a[1]):lerp(crispZoom(a[1]),crispZoom(b[1]),u),lerp(a[2],b[2],u),lerp(a[3],b[3],u)]};
const crispZoom=z=>{const s=scale*LP/R;return Math.max(1,Math.round(z*s)/s)}, lens=()=>{const [z,x]=reel.lens;return[z,clamp(x,AW/2/z,AW-AW/2/z),(view.H-166)/2]};          // while it holds still, pixels stay whole
const wideReel=()=>mineShape==='strip';         // the film about Cave-in plays in the long mine, and the camera is the game's own
const onScreen=(x,y)=>{if(wideReel())return[(x-view.left)*WP,(y-view.cam)*WP];const [z,cx,m]=lens();return[360+(x-cx)*LP*z,m+((y-view.cam)*LP-m)*z]};
function filmStrip(shake){                     // the world, as close as the camera is
  if(wideReel()){const j=()=>shake?(Math.random()-.5)*shake*2:0;ctx.drawImage(loC,0,0,loC.w,LOH,j()-onGrid((view.left-leftOf())*WP),j()-onGrid((view.cam-topOf())*WP),loC.w*WP,LOH*WP);return}
  const [z,cx,m]=lens(), k=shake?(Math.random()-.5)*shake*2:0; ctx.drawImage(loC,0,0,AW,LOH,onGrid(360-cx*LP*z+k),onGrid(m+((topOf()-view.cam)*LP-m)*z+k),720*z,LOH*LP*z);
}
const gait=x=>'run'+(((Math.floor(Math.abs(x)/U*9.7)%8)+8)%8);         // legs that move with the ground
const seenReels=new Set(); try{for(const m of JSON.parse(localStorage.getItem('ten-second-mine-seen'))||[])seenReels.add(m)}catch{}

/* ---------- the stage ---------- */
function bareMine(f){                          // an untouched mine with only what the film needs in it
  const g=Array.from({length:COLS*ROWS},(_,i)=>{const r=i/COLS|0,c=i%COLS;return r<TOP?r>1&&(c===1||c===7)?'w':'.':r<14?'d':r<26?'s':r<ROWS-1?'h':'b'});
  const put=(k,...L)=>{for(const [r,c] of L)g[r*COLS+c]=k}, open=(r0,r1,c0,c1)=>{for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)g[r*COLS+c]='.'}; f(put,open); return g;
}
const unblock=(r,c,k,n=9)=>{const i=r*COLS+c;G.grid[i]='.';G.dmg[i]=0;touch(i);crumbs(i,k,n)};
/* the crystal clock: a gold ring and a face, grown over with crystals */
const CLOCK3=later({whole:()=>clay(48,50,24,48,k=>{
  const m=oreStuff('c'); for(const [x,a,l,w,z] of [[-12,-.62,17,3.4,-3],[12,.62,17,3.4,-3],[-7.5,-.3,31,4.6,-2.6],[8,.3,30,4.6,-2.6],[0,.02,45,5.6,-3.4]])shardOn(k,x,0,a,l,w,m,z);
  k.ring(0,-19,10,1.7,GOLDEN2,{z:4}); k.ball(0,-19,9.4,9.4,stuff('#dff8ff',{spec:.2}),{z:3,d:1.2}); for(let n=0;n<12;n++){const a=n/12*TAU;k.spot(Math.sin(a)*7.4,-19-Math.cos(a)*7.4,n%3?.5:.85,n%3?.5:.85,INKS)}
  for(const [x,a,l,w] of [[-10,-.75,10,2.7],[10.5,.8,10,2.7],[-4.5,-.28,9,2.5],[5,.3,8,2.4],[.6,.04,6.5,2.2]])shardOn(k,x,.6,a,l,w,m,7);
},{line:.5,ink:[8,34,56]})});
const RUBBLE=later(Object.fromEntries([0,1,2,3].map(n=>[n,()=>clay(16,16,8,8,k=>n<3?shardOn(k,0,5,0,[13,10,8][n],[3.4,2.8,2.2][n],oreStuff('c')):k.ring(0,8,9,1.7,GOLDEN2,{clip:(u,v)=>v<5}),{line:.5,ink:[8,34,56]})])));
function clockAt(g,x,y,t,cracks){
  g.drawImage(CLOCK3.whole,fine(x)-24,fine(y)-48); const cy=y-19, a=Math.floor(t/15)/12*TAU, b=t*.012-1.2;
  line(g,x-.5,cy-.5,x-.5+Math.sin(b)*4.6,cy-.5-Math.cos(b)*4.6,'#22121f',1.5); line(g,x-.5,cy-.5,x-.5+Math.sin(a)*7,cy-.5-Math.cos(a)*7,'#d8403c',1);
  for(let n=0;n<cracks;n++){let u=x-9+hash(n,1,71)*18,v=cy-9+hash(n,2,71)*22,d=hash(n,3,71)*TAU;for(let q=0;q<16;q++){fx(g,u,v,1,1,q%5?'#0d2c3c':'#ffffff');u+=Math.cos(d);v+=Math.sin(d);d+=(hash(n,q,72)-.5)*1.3}}
}

/* ---------- running a film ---------- */
const SCREENS=['title','panel','over','manual','paused'];
function playReel(id,then){
  if(id==='escape')takeRuns(); const film=FILMS[id], open=SCREENS.filter(n=>!$(n).hidden); for(const n of open)$(n).hidden=true;
  const shape=mineShape, left=view.left; reshape(film.strip?'strip':'plain');
  reel={id,film,then,open,t:0,k:0,said:0,idle:0,clock:0,quick:false,was:{G:{...G},S:{...S},ALL,shape,left,cam:view.cam},gate:0,swirl:1,day:.3,cam:0,lens:[1,AW/2],cut:-99,full:false,big:[],food:[],fx:film.fx?film.fx():{get day(){return reel.day},lamps:o=>film.lamps?.(o,reel.t),glow:g=>film.glow?.(g,reel.t)}};
  Object.assign(G,{st:'story',grid:film.mine(),dmg:new Float32Array(COLS*ROWS),rival:null,hunt:[],bats:[],drips:[],bombs:[],bot:null,army:null,opens:[],lava:null,moved:null,twist:'',t:0,
    you:{x:4.5,y:TOP-HH,vx:0,vy:0,f:1,ground:true,coyote:0,walk:0,aim:[1,0],tgt:-1,swing:0,nag:-99,eek:-99}});
  falls=[]; bubble=null; confetti=[]; wipe=0; view.streak=view.edge=0; sweep(); letGo(); touchAll(); film.play(0); focus(0); view.cam=reel.cam; id==='chase'||film.strip?ac&&eject(.6):rest();
}
const sweep=()=>{bits=[];pops=[];waves=[];flares=[];rifts=[];view.shake=0}, sceneEnd=()=>{const L=reel.film.lines;return reel.k+1<L.length?L[reel.k+1][0]:reel.film.end};
const chime=(k,n)=>{if(!reel.quick)hear('tale',k,n)};       // a sound, unless we're only catching up
function endReel(){
  const {was,then,open}=reel; reel=null; for(const k in G)if(!(k in was.G))delete G[k]; Object.assign(G,was.G); for(const k in S)delete S[k]; Object.assign(S,was.S); ALL=was.ALL; reshape(was.shape); view.left=was.left; sweep(); view.cam=was.cam; touchAll(); for(const n of open)$(n).hidden=false; rest(); then();
}
function step3(){const t=++reel.t;reel.film.play(t);for(const f of reel.food)f.t++}
function reelTick(){                           // a scene plays to its end and then waits
  reel.clock++; reel.said++; artTick(); for(const b of reel.big){b.x+=b.vx;b.y+=b.vy;b.a+=b.va;b.vx*=.94;b.vy*=.94;b.va*=.96}
  if(reel.t<sceneEnd()-1)step3();else{reel.idle++;reel.film.linger?.(reel.k,reel.idle)} focus(reel.t); view.cam=reel.cam;
}
const spelled=()=>reel.said*1.3>=reel.film.lines[reel.k][1].length;
function tapReel(x,y){                         // a tap shows the whole sentence first, and then goes on. The corner skips the rest
  if(!reel||reel.clock<24)return; if(x>470&&y<110){endReel();return} if(reel.ask&&x<470&&y>view.H-88){skipFilm(reel.id,!skipReels.has(reel.id));return} if(!spelled()){reel.said=999;return}
  const end=sceneEnd(), loud=hook; reel.quick=true; if(reel.film.strip)hook=()=>{}; while(reel.t<end-1)step3(); hook=loud; reel.quick=false; if(reel.film.strip){view.left=leftGoal();moveWindow()} sweep(); if(reel.k+1>=reel.film.lines.length){endReel();return}
  reel.k++; reel.said=reel.idle=0; step3(); focus(reel.t); view.cam=reel.cam;
}
function focus(t){if(wideReel()){const v=view.H/(U*WP),y=clamp(G.you.y-v*.4,-2.2,ROWS-v+6)*U;reel.lens=[1,VW/2];reel.cam=reel.t<2||reel.cut===reel.t?y:reel.cam+(y-reel.cam)*.14;return}const [z,x,y]=reel.film.lens(t);reel.lens=[z,x];reel.cam=aimAt(y*U)}
/* before every game of a mode comes its film, unless you ticked the box to skip it from now on. "Try again" goes straight back into the game */
const skipReels=new Set(); try{for(const m of JSON.parse(localStorage.getItem('ten-second-mine-skip'))||[])skipReels.add(m)}catch{}
const skipFilm=(m,on)=>{on?skipReels.add(m):skipReels.delete(m);try{localStorage.setItem('ten-second-mine-skip',JSON.stringify([...skipReels]))}catch{}};
const meet=(mode,go)=>{wake();if(skipReels.has(mode))return go();playReel(mode,()=>{seenReels.add(mode);try{localStorage.setItem('ten-second-mine-seen',JSON.stringify([...seenReels]))}catch{}go()});reel.ask=true};

/* ---------- two real runs for the film: the game's own rules play them once, so what you see is what the game does ---------- */
const SHOWN=['ddddddddd','dddkddddd','dddkddkdd','dddsdddkd','dssissdds','ssiissssd','ssssksssi','ssissssis','sssisssss','hssssshsk','hhihhhhih','hhhkhhhhh','hhihhhhih','hhhihhihh','hhkhhhhhh','hhhihhhch','hhihhhiih'];      // the mine in the film, from the grass down
const shownMine=()=>{const g=Array.from({length:COLS*ROWS},(_,i)=>{const r=i/COLS|0,c=i%COLS;return r<TOP?r>1&&(c===1||c===7)?'w':'.':r<14?'d':r<26?'s':r<ROWS-1?'h':'b'});SHOWN.forEach((row,n)=>[...row].forEach((k,c)=>g[(TOP+n)*COLS+c]=k));return g};
const WAYS=[[[3,7],[3,8],[3,10],[3,11],[2,11],[4,12],[2,13],[3,14],[2,16],[3,17],[2,18],[3,19],[2,20],[3,21],[2,22]],[[6,8],[7,9],[8,12],[7,13],[7,14],[8,15],[7,16],[7,18],[6,19],[7,21],[7,22],[6,22]]];
const follow=L=>{let n=0;return i=>{const p=G.you;while(n<L.length&&G.grid[L[n][1]*COLS+L[n][0]]==='.')n++;if(n>=L.length)return;const[c,r]=L[n],dx=c+.5-p.x,dy=r+.5-p.y,d=Math.hypot(dx,dy);if(d<2.5&&sight(dx/d,dy/d,2.6)===r*COLS+c){p.aim=[dx/d,dy/d];i.dig=true}else if(Math.abs(dx)>.35){i.mx=Math.sign(dx);if(solid(Math.floor(p.x+i.mx*.8),Math.floor(p.y))){p.aim=[i.mx,0];i.dig=true}}else{p.aim=[0,1];i.dig=true}}};
let takes=null;
function takeRuns(){
  if(takes)return takes; const was={S:{...S},G:{...G},ALL,hook}, mine=shownMine(); hook=()=>{};
  const out=WAYS.map(way=>{
    Object.assign(S,NEW(),{lvl:3,loop:4,mine:{...MINE,lava:0,drips:0,bats:0,chest:0}}); ALL=mine.join(''); G.twist=''; fresh(); G.drips=[]; G.st='run'; const go=follow(way), sum=[];
    while(G.t<RUN){Object.assign(inp,{mx:0,my:0,jump:false,dig:false,px:null,soft:false});go(inp);step();G.hurt='';G.t++;sum.push([G.score,G.got.k,G.got.i,G.got.s])}
    const o=G.run; return{...o,sum,cam:o.y.map((_,n)=>{const a=Math.max(0,n-45),b=Math.min(o.y.length,n+46);let v=0;for(let q=a;q<b;q++)v+=o.y[q];return v/(b-a)})};
  });
  Object.assign(inp,{mx:0,my:0,jump:false,dig:false}); for(const k in S)delete S[k]; Object.assign(S,was.S); for(const k in G)delete G[k]; Object.assign(G,was.G); ALL=was.ALL; hook=was.hook; return takes={mine,runs:out};
}
/* the mine after n steps of the first run and m steps of the second */
function dugBy(n,m){
  const gone=new Set(), {mine,runs}=takes; [n,m].forEach((q,j)=>runs[j].ev.forEach(([a,i])=>{if(a<=q)gone.add(i)}));
  for(const o of runs)for(const [,i] of o.ev){const k=gone.has(i)?'.':mine[i],old=G.grid[i];if(old===k)continue;G.grid[i]=k;touch(i);if(k==='.'&&!reel.quick){crumbs(i,old,6);if(reel.t%3===0)chime('dig',old)}}
}
const asRun=(o,n,set)=>{const m=Math.max(0,n-1),x=o.x[n]*U,y=o.y[n]*U,f=o.f[n]||1,tgt=o.g[n]??-1,[tx,ty]=tgt>=0?mid(tgt):[0,0],vy=(o.y[n]-o.y[m])*60;return{x,y,set,f,lvl:3,pose:pose((o.x[n]-o.x[m])*60,vy,strideOf(o.x[n],f),Math.abs(vy)<.7),dig:tgt>=0,ang:Math.atan2(ty-y,tx-x),swing:reel.t}};

/* ---------- the actors ---------- */
const actor=(g,x,y,o)=>{under(g,x,y+HH*U-.2,6.2,o.alpha??1);miner(g,x,y,{set:'you',f:1,lvl:4,pose:'idle',swing:0,ang:0,...o})};
const lead=(x,y,f=1)=>{const p=G.you;p.x=x/U;p.y=y/U;p.f=f};              // the lamp on your helmet follows you
const breathe=(n=0)=>{const t=view.clock+n;return t%150<7?'blink':t%96<48?'idle':'idle2'}, hop=(t,a,n=1,h=9)=>{const u=(t-a)/22;return u>0&&u<n?Math.abs(Math.sin(u*Math.PI))*h:0};
const glint=(x,y,n,c)=>stars(x,y,n,c,2);

const FILMS={
  /* the whole game in six sentences: time breaks, ten seconds of digging, back again with a full bag, better pickaxes, past you, and the way out */
  escape:{
    end:1556, T:[0,352,642,792,1044,1384], SPEED:2.2,
    lines:[[0,'You broke time! It jumps back every 10 seconds.'],[352,'So a round takes 10 seconds. Dig up all you can!'],[642,'Then the mine is full again. You keep what you dug.'],[792,'Buy better pickaxes with it. They dig deeper.'],[1044,'Past you digs too. Get more, or you keep only half.'],[1384,'Build all ten portal pieces, and you\u2019re out!']],
    says:[[84,160,'you','Mine!'],[1070,1130,'ghost','Mine!'],[1478,1524,'you','Bye!']],
    mutter:(k,n)=>k===4?n%180<20?null:n%180<95?['ghost',n%360<180?'No, mine!':'Mine! Mine!',1]:n%180<105?null:['you',n%360<180?'Mine!':'MINE!',1]:null,       // they can go on like this for hours
    mine(){const g=shownMine(), open=(r0,r1,c0,c1)=>{for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)g[r*COLS+c]='.'}, put=(k,...L)=>{for(const[r,c]of L)g[r*COLS+c]=k}; open(TOP,CAVE-2,3,3);open(CAVE,CAVE+3,1,7);put('c',[CAVE+4,1],[CAVE+4,7],[CAVE+1,0],[CAVE-1,6],[CAVE+3,8]);put('i',[CAVE-1,1],[CAVE+5,4],[CAVE+2,8]);put('k',[CAVE-2,5],[CAVE,8]); return g},
    ROOMS:[['k',10,'d',2],['i',18,'s',3],['c',31,'h',4]],        // what each better pickaxe gets you: the ore, how deep, the rock, the pickaxe
    at(t){const T=this.T;let k=T.length-1;while(t<T[k])k--;return[k,t-T[k]]},
    step(d){return Math.min(RUN-1,Math.max(0,Math.round(d*this.SPEED)))},
    back(t){const[k,d]=this.at(t);return t>=264&&t<350||k===2&&d>=16&&d<86}, now(t){const[k,d]=this.at(t);return k===1?this.step(d):k===2?Math.round((RUN-1)*(1-clamp((d-16)/70,0,1))):0},
    lens(t){
      const[k,d]=this.at(t), run=takes.runs[0], high=y=>Math.max(4.3,y-.4);
      if(k===0)return keys2([[0,1.7,76,CAVE+2.2],[226,1.7,76,CAVE+2.2],[240,1,72,CAVE+2.1],[264,1,72,CAVE+2.1],[350,1,72,4]],t); if(k<3)return[crispZoom(1.3),60,high(run.cam[this.now(t)])];
      if(k===3){const r=this.ROOMS[Math.min(2,d/84|0)][1];return[crispZoom(1.5),66,r+1.1]} if(k===4){const n=this.step(d);return[1,72,high((run.cam[n]+takes.runs[1].cam[n])/2)]} return keys2([[0,1,72,3.9],[2000,1,72,3.9]],d);
    },
    where(t){                                  // where you are, how you look and which way you face
      const F=standOn(CAVE+4), X=3.5*U, [k,d]=this.at(t); if(t<14)return{x:X,y:standOn(CAVE-1),dig:true,ang:Math.PI/2,swing:t+3}; if(t<34)return{x:X,y:standOn(CAVE-1)+80*((t-14)/20)**2,pose:'fall'};
      if(t<170){const u=part(t,124,152),x=X+11*u;return{x,y:F-hop(t,84,3),pose:hop(t,84,3)>1?'jump':u>0&&u<1?gait(x):breathe()}}
      if(t<226)return{x:X+11,y:F,dig:true,ang:-.32,swing:t-172}; if(t<264){const u=part(t,226,262);return{x:X+11-13*ease(u),y:F-Math.sin(Math.min(1,u*1.2)*Math.PI*.6)*20,pose:'eek',f:1}}
      if(k===0){const u=ease(part(t,264,350));return{x:lerp(X-2,4.5*U,u),y:lerp(F-19,standOn(TOP),u),pose:'fall',f:1}}
      if(k<3){const n=this.now(t);if(this.back(t))return{...asRun(takes.runs[0],n,'you'),pose:'fall',dig:false};return n<1&&k===2?{x:4.5*U,y:standOn(TOP)-hop(d,96,2),f:1,pose:hop(d,96,2)>1?'jump':breathe()}:k===2?{...asRun(takes.runs[0],n,'you'),pose:breathe(),dig:false}:asRun(takes.runs[0],n,'you')}
      if(k===3){const q=d%84,r=this.ROOMS[Math.min(2,d/84|0)],F2=standOn(r[1]+2),x=2.3*U+U*part(q,42,50),dig=q>12&&q<38||q>50&&q<76;return{x,y:F2,f:1,lvl:r[3],dig,ang:.05,swing:q,pose:dig?'idle':q>=42&&q<50?gait(x):breathe()}}
      if(k===4){const n=this.step(d);return n<RUN-1?asRun(takes.runs[1],n,'you'):{x:takes.runs[1].x[n]*U,y:takes.runs[1].y[n]*U-hop(d,292,3),f:-1,lvl:3,pose:hop(d,292,3)>1?'jump':breathe()}}
      if(d<92)return{x:3.2*U,y:standOn(TOP)-hop(d,80,1,6),f:1,pose:hop(d,80)>1?'jump':breathe()}; const u=part(d,92,140); return{x:lerp(3.2*U,GATE[0],ease(u)),y:lerp(standOn(TOP),GATE[1],ease(u))-Math.sin(u*Math.PI)*18,pose:'jump',f:1,size:Math.max(.05,1-.92*ease(part(d,112,140)))};
    },
    ghost(t){const[k,d]=this.at(t);if(k===4){const n=this.step(d),o=asRun(takes.runs[0],n,'ghost');return n<RUN-1?o:{...o,pose:breathe(40),dig:false,f:1}}return k===5?{x:5.9*U,y:standOn(TOP),f:-1,lvl:3,set:'ghost',pose:breathe(40)}:null},
    play(t){
      const o=this.where(t), [k,d]=this.at(t); lead(o.x,o.y,o.f||1); const cx=6.1*U, cy=(CAVE+4)*U-19;
      reel.day=k===0?t<286?1.02:lerp(1.02,.06,part(t,286,350)):k<3?lerp(.06,1.02,this.now(t)/RUN):k===4?lerp(.06,1.02,this.step(d)/RUN):.2; reel.gate=k===5?Math.min(10,Math.floor(d/7)):0; reel.swirl=k===5?ease(part(d,70,92)):0;
      if(t<14)G.dmg[(CAVE-1)*COLS+3]=t/14*7; if(t===14){unblock(CAVE-1,3,'h',12);puff(56,(CAVE-1)*U+8,6);chime('drop')} if(t===34){puff(o.x,(CAVE+4)*U,9);view.shake=2;chime('land')} if(t===84)chime('mine');
      if(t<226&&t%46===30)glint(cx+rnd1(12),cy+rnd1(12),3,'#d9fffb');
      if(t>=172&&t<226&&(t-172)%10===4){const n=(t-176)/10;glint(cx-14,cy+4,7,'#a6fff0');for(let q=0;q<3;q++)bit(cx-12,cy+rnd1(5),-Math.random()*1.4,-Math.random()*1.4,30,'c',2+q%2,'chip');view.shake=2;chime('tap',n)}
      if(t===226){                             // the clock breaks, and time with it
        for(let n=0;n<13;n++){const a=n/13*TAU+.3,v=1.5+hash(n,5,73)*2.4;reel.big.push({x:cx+Math.cos(a)*8,y:cy+Math.sin(a)*10,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.5,a:a+1.57,va:rnd1(.18),n:n%4===3?3:n%3})}
        stars(cx,cy,60,'#d9fffb',3.4); wave(cx,cy,'#ffffff',74,34); wave(cx,cy,'#6fe6ff',110,48); wave(cx,cy,'#ffd84d',52,28); flare(cx,cy,[.5,1,.98],2.2,70,14); view.shake=9; reel.cut=t; chime('break');
      }
      if(t===264||k===2&&d===16)chime('back'); if(this.back(t)&&t%2)bit(o.x+rnd1(7),o.y+rnd1(8),0,1.4,18,t%4===1?'#aef3ff':'#ffffff',1,'spark');
      if(t===350){G.grid=takes.mine.slice();touchAll();puff(o.x,TOP*U,6)}
      if(k===1||k===2)dugBy(this.now(t),-1); if(k===2&&d===88){puff(4.5*U,TOP*U,7);chime('land')}
      if(k===3&&d<252){                        // three rooms, each deeper than the last
        const q=d%84, [ore,r,rock,lvl]=this.ROOMS[d/84|0], I=c=>(r+1)*COLS+c; if(d%84===0){G.grid=takes.mine.slice();for(let y=r-2;y<r+4;y++)for(let c=0;c<COLS;c++)G.grid[y*COLS+c]=rock;for(const y of [r,r+1])for(const c of [1,2,3])G.grid[y*COLS+c]='.';for(const [y,c] of [[r+1,4],[r+1,5],[r+1,6],[r,5],[r+2,7]])G.grid[y*COLS+c]=ore;G.dmg.fill(0);touchAll();reel.cut=t;flare(2.3*U,(r+1.4)*U,[1,.92,.6],1.3,30,6);chime('stone',d/84|0)}
        for(const [c,a,b] of [[4,12,38],[5,50,76]]){if(q>a&&q<b)G.dmg[I(c)]=(q-a)/(b-a)*K[ore].hp;if(q===b){unblock(r+1,c,ore,10);pop([(c+.5)*U,(r+1)*U],`+${K[ore].v}`,KCOL[ore],60,46);chime('dig',ore);if(ore==='c'){flare((c+.5)*U,(r+1.5)*U,[.5,1,.95],1.2,26,6);wave((c+.5)*U,(r+1.5)*U,'#74f7e4',22,22)}}}
      }
      if(k===4){if(d===0){G.grid=takes.mine.slice();G.dmg.fill(0);touchAll();reel.cut=t}dugBy(this.step(d),this.step(d));if(d===Math.ceil((RUN-1)/this.SPEED)){stars(o.x,o.y,34,'#ffe07a',2.8);wave(o.x,o.y,'#ffe07a',46,30);chime('open')}}
      if(k===5){if(d===0){G.grid=takes.mine.slice();touchAll();reel.cut=t}if(d>0&&d<=70&&d%7===0){const n=d/7-1,[x,y]=pieceAt(n);glint(x,y,8,'#d9fffb');wave(x,y,'#7df0dc',15,16);chime('stone',n)}if(d===70){flare(GATE[0],GATE[1],[.5,1,.95],1.8,60,10);wave(GATE[0],GATE[1],'#d9fffb',60,34)}if(d===92)chime('leap');if(d===140){flare(GATE[0],GATE[1],[.5,1,.95],2,40,10);wave(GATE[0],GATE[1],'#ffffff',56,24);glint(GATE[0],GATE[1],30,'#d9fffb')}}
    },
    act(g,t){
      const o=this.where(t), q=this.ghost(t), [k,d]=this.at(t); if(t<226)clockAt(g,6.1*U,(CAVE+4)*U,reel.clock,t<176?0:Math.min(6,1+Math.floor((t-176)/10))); else if(t<352)for(const b of reel.big){g.save();g.globalAlpha=1-part(t,300,350);g.translate(fine(b.x),fine(b.y));g.rotate(b.a);g.drawImage(RUBBLE[b.n],-8,-8);g.restore()}
      if(q)actor(g,q.x,q.y,{alpha:.92,...q}); if(this.back(t))for(const a of [9,6,3]){const e=this.where(Math.max(0,t-a));miner(g,e.x,e.y,{set:'ghost',pose:'fall',f:1,lvl:0,swing:0,alpha:.32-a*.025})}
      if(o.size<1){if(k===5&&d<140){g.save();g.translate(fine(o.x),fine(o.y));g.scale(o.size,o.size);miner(g,0,0,{set:'you',f:1,lvl:4,pose:'jump',swing:0});g.restore()}}else actor(g,o.x,o.y,o);
    },
    lamps(o,t){const q=this.ghost(t);if(t<226)o.push([6.1*U,(CAVE+4)*U-19,[.42,1,.95],1.02+Math.sin(t*.1)*.06]);if(q)o.push([q.x,q.y,[.42,.85,1],.7])},
    spot(who,t){const q=who==='ghost'?this.ghost(t):this.where(t);return q&&[q.x,q.y]},
    over(t){                                   // the clock, the bag, the pickaxes, the score and the portal pieces
      const[k,d]=this.at(t), low=view.H-378, tick2=s=>text(s.toFixed(1),360,214,120,s<3?'#ff8a7a':GOLD), bag=(L,hot)=>{const w=430,x=360-w/2;box(x-6,low-6,w+12,112,INK);box(x,low,w,100,hot?'#7a642a':'#3a2738');['k','i','s'].forEach((k2,n)=>{icon(ICON[k2],x+52+n*142,low+50,6);text(`${L[n]}`,x+88+n*142,low+68,56,hot?GOLD:CREAM,'left')})};
      if(k===1){const n=this.step(d);tick2(10-(n+1)/60);bag(takes.runs[0].sum[n].slice(1))}
      if(k===2){const n=this.now(t),done=d>=86;tick2(d<16?0:10-n/60);bag(takes.runs[0].sum[RUN-1].slice(1),!done||CALM||(d>>3&1)||reel.idle>40);if(done&&d>94)text('Still yours!',360,low-26,62,GOLD)}
      if(k===3){const at=Math.min(2,d/84|0)+1;for(let n=0;n<4;n++){const x=130+n*154,on=n<=at;box(x-62,118,124,124,INK);box(x-54,126,108,108,n===at?'#ffcf3f':on?'#7a642a':'#3a2738');ctx.globalAlpha=on?1:.32;icon(ICON['pick'+(n+1)],x,180,5.4);ctx.globalAlpha=1}}
      if(k===4){const n=this.step(d),[a,b]=takes.runs.map(o=>o.sum[n][0]),end=n>=RUN-1;tick2(10-(n+1)/60);icon(mug('you'),74,172,4.6);text(`${b}`,128,196,76,GOLD,'left');icon(mug('ghost'),646,172,4.6);text(`${a}`,592,196,76,ICE,'right');if(end&&d>284)text('You win! Keep it all',360,low+30,66,GOLD)}
      if(k===5){icon(ICON.portal,268,170,8);text(`${reel.gate}/10`,322,204,96,'#8ff7e6','left')}
    }
  },
  /* the portal works, more or less. It is also hungry, which is what the targets are for */
  endless:{
    end:990, lines:[[0,'You jump through the portal. Freedom at last!'],[118,'But it\u2019s broken. It spits you out in another mine.'],[330,'It runs on ore. You have 10 seconds to feed it.'],[610,'It wants more every time. Too little? It eats a heart.'],[880,'You only have three. How far can you get?']],
    says:[[24,60,'you','Freedom!'],[138,196,'you','Whoa!'],[240,300,'you','Huh?'],[342,398,'maw','Feed me!'],[514,556,'maw','Yum!'],[638,692,'maw','More!'],[758,800,'maw','That\u2019s all?!'],[816,858,'you','Ow!'],[886,930,'maw','Next!']],
    mutter:(k,n)=>k===1&&n%240>40&&n%240<130?['you','Hello?',1]:k===2&&n%200>60&&n%200<140?['maw','*burp*',1]:k===3&&n%240>50&&n%240<140?['maw','Still hungry.',1]:null,
    CAVES:[[200,610,8,'k'],[610,935,17,'i']],            // from, to, top row, and what there is to feed it
    mine:()=>bareMine(put=>{put('k',[8,0],[7,5],[12,2],[16,6],[19,8]);put('s',[9,8],[7,2]);put('i',[16,2],[21,1],[18,0],[21,7])}),
    cave(t){return this.CAVES.find(c=>t>=c[0]&&t<c[1])},
    lens(t){const c=this.cave(t);return c?[crispZoom(1.6),4.5*U,c[2]+2.1]:keys2([[0,1,72,4],[52,1,72,4],[102,1.8,72,3.8],[2000,1.8,72,3.8]],t)},
    maw(t){const c=this.cave(t);return c&&{x:4.5*U,y:(c[2]+(c[2]===8?1.05:1.42))*U,k:c[2]===8?.6:.7,awake:t>=336}},
    where(t){
      if(t<62){const x=lerp(10,55,t/62);return{x,y:standOn(TOP),pose:gait(x)}} if(t<104){const u=(t-62)/42;return{x:lerp(55,GATE[0],ease(u)),y:lerp(standOn(TOP),GATE[1],ease(u))-Math.sin(u*Math.PI)*16,pose:'jump',size:1-.88*ease(part(t,84,104))}}
      const c=this.cave(t); if(!c)return{x:-40,y:-200}; const m=this.maw(t), F=standOn(c[2]+4), d=t-c[0], out={x:m.x,y:F}; if(d<8)return{...out,y:m.y,size:.1+.11*d,pose:'fall'}; if(d<22)return{...out,y:lerp(m.y,F,((d-8)/14)**2),pose:'fall'};
      if(c[2]===8){                            // the first meal: one lump on the right, one on the left
        if(t<404)return{...out,pose:breathe(),f:t>250&&t<300?-1:1}; if(t<428)return{...out,dig:true,ang:.12,swing:t-404}; if(t<442)return{...out,pose:breathe()}; if(t<462){const x=lerp(m.x,3.5*U,(t-442)/20);return{x,y:F,f:-1,pose:gait(x)}} if(t<490)return{x:3.5*U,y:F,f:-1,dig:true,ang:Math.PI-.12,swing:t-462};
        if(t<566)return{x:3.5*U,y:F-hop(t,516,1),f:1,pose:hop(t,516,1)>1?'jump':breathe()}; const u=ease(part(t,566,592)); return{x:lerp(3.5*U,m.x,u),y:lerp(F,m.y,u),size:Math.max(.05,1-u),pose:'eek'};
      }
      if(t<704)return{...out,pose:breathe()}; if(t<728)return{...out,dig:true,ang:.12,swing:t-704}; if(t<786)return{...out,pose:breathe()}; if(t<812)return{...out,x:m.x+(CALM?0:(t>>1&1)-.5),pose:'eek'}; if(t<905)return{...out,pose:breathe()};
      const u=ease(part(t,905,932)); return{...out,y:lerp(F,m.y,u),size:Math.max(.05,1-u),pose:'eek'};
    },
    feed(k,from,late=20){reel.food.push({k,t:0,late,x:from[0],y:from[1]})},
    play(t){
      const o=this.where(t), c=this.cave(t), m=this.maw(t); lead(o.x,o.y,o.f||1); reel.gate=10; reel.day=.16; reel.full=t>=118&&t<200||t>=935;
      if(t===62){puff(o.x,TOP*U,5);chime('leap')} if(t===104){flare(GATE[0],GATE[1],[.5,1,.95],2,40,10);wave(GATE[0],GATE[1],'#ffffff',56,24);glint(GATE[0],GATE[1],30,'#d9fffb')} if(t===118||t===935){reel.cut=t;if(ac)eject(.2);chime('tumble')} if(!c)return;
      const [a,,r,k]=c, d=t-a; if(d===0){for(let q=r;q<r+4;q++)for(let x=1;x<8;x++)G.grid[q*COLS+x]='.';for(const x of r===8?[5,2]:[5])G.grid[(r+3)*COLS+x]=k;touchAll();reel.cut=t;reel.food=[];sweep();flare(m.x,m.y,[.5,.95,1],1.4,26);chime('spit')} if(d===22){puff(m.x,(r+4)*U,7);view.shake=1.5}
      if(t===336||t===634){flare(m.x,m.y,[.5,.95,1],1.2,26);chime('growl',t===634?1:0)}
      for(const [at,x] of r===8?[[428,5],[490,2]]:[[728,5]])if(t===at){unblock(r+3,x,k,8);this.feed(k,[(x+.5)*U,(r+3.4)*U]);chime('dig',k)}
      if(t===450||t===512||t===750){wave(m.x,m.y,'#ffd84d',22,20);glint(m.x,m.y,16,'#ffe07a');view.shake=2;chime('chomp',t===512?1:0)} if(t===512)flare(m.x,m.y,[1,.86,.4],1.5,34,8); if(t===566)chime('gulp');
      if(t===788){this.feed('heart',[39.5,(r+2.45)*U],22);chime('heart',0)} if(t===812){wave(m.x,m.y,'#ff5a6e',30,26);glint(m.x,m.y,22,'#ff8a9a');view.shake=6;chime('chomp',2)} if(t===905)chime('gulp');
    },
    act(g,t){
      const m=this.maw(t); if(reel.full)return; if(m){ const bite=reel.food.some(f=>f.late-f.t<9&&f.late-f.t>-5), big=m.k*(t>=512&&t<560||t>=812&&t<840?1.12:1), y=m.y+Math.sin(view.clock*.07)*1.2;
        swirl(g,m.x,y,view.clock*1.8,big); if(m.awake){const n=9;for(let q=0;q<n;q++){const a=q/n*TAU+.2,open=bite?.62:.9;g.save();g.translate(fine(m.x+Math.cos(a)*23.6*big*open),fine(y+Math.sin(a)*25.6*big*open));g.rotate(a+Math.PI/2);g.drawImage(KIT.tooth,-2.5,-1);g.restore()} g.drawImage(KIT.peek,fine(m.x)-12,fine(y-25.6*big)-10)} }
      const o=this.where(t); if(o.x>0)actor(g,o.x,o.y,o);
      if(m)for(const f of reel.food)if(f.t<f.late){const u=f.t/f.late, c=ICON[f.k];g.drawImage(c,fine(lerp(f.x,m.x,u)-c.w/2),fine(lerp(f.y,m.y,u)-Math.sin(u*Math.PI)*12-c.h/2))}
    },
    lamps(o,t){if(t<110)o.push([GATE[0],GATE[1],[.5,1,.95],.9]);const m=this.maw(t);if(m)o.push([m.x,m.y,[.42,.95,1],.95])},
    over(t){
      if(reel.full){                           // tumbling through the inside of the portal
        const q=view.clock, k=bigOf(11), r=view.H*1.25; swirl(null,0,0,q*1.5); box(0,0,720,view.H,'#0d3350'); ctx.drawImage(swirlC,360-r*.5,view.H*.43-r*.54,r,r*1.08);
        ctx.save(); ctx.translate(360+Math.sin(q*.05)*90,view.H*.43+Math.cos(q*.04)*60); ctx.rotate(CALM?0:Math.floor(q/6)*.35); ctx.drawImage(fig('you','eek'),-FIG.x*k,-(FIG.y-9)*k,FIG.w*k,FIG.h*k); ctx.restore(); return;
      }
      const m=this.maw(t), c=this.cave(t); if(!c||t<336)return; const first=c[2]===8, [X,Y]=onScreen(m.x,(c[2]-.35)*U), n=first?10:13, fed=first?t<450?0:t<512?5:10:t<750?0:4, w=36, x0=X-n*w/2;
      box(x0-10,Y-28,n*w+20,46,INK); for(let q=0;q<n;q++)box(x0+q*w+3,Y-20,w-6,30,q<fed?q<fed-1||t%8<5||reel.idle?GOLD:'#fff':'#4a3548');            // how much it wants, and how much it got
      const left=first?t<404?10:Math.max(3.1,10-(t-404)/108*6.9):t<650?10:Math.max(0,10*(1-(t-650)/136)); text(left.toFixed(1),360,206,104,left<3?'#ff7159':CREAM);
      if(!first)for(let q=0;q<3;q++){const gone=q===2&&t>=788, [a,b]=onScreen(39.5,(c[2]+.75+q*.85)*U); icon(gone?ICON.heart0:ICON.heart,a,b,8)}
    },
    spot(who,t){if(reel.full)return[null,360+Math.sin(view.clock*.05)*90,view.H*.43-60+Math.cos(view.clock*.04)*60];const m=this.maw(t);if(who==='maw')return m&&[m.x+30,m.y+16];const o=this.where(t);return[o.x,o.y]}
  },
  /* you robbed yourself once too often */
  /* the whole mine comes down. This one is played by the real rules, in a mine made for it */
  cave:{
    strip:true, fx:()=>FX.cavein, end:930, lines:[[0,'You yelled \u201cMine!\u201d one time too many.'],[176,'Now the whole mine comes down. Run!'],[486,'Next time, past you runs ahead and digs the way.'],[790,'But it takes the ore. Follow it, or dig your own way?']],
    says:[[46,112,'you','Mine!'],[126,172,'you','Uh-oh.'],[494,560,'ghost','This way!'],[700,752,'ghost','Mine!']],
    mutter:(k,n)=>k===0?n%170>30&&n%170<110?['you','Oops.',1]:null:k===2?n%200>40&&n%200<120?['ghost','Hurry up!',1]:null:k===3?n%200>40&&n%200<130?['you','Wait for me!',1]:null:null,
    ROWS3:['#########################################################################','#########################################################################','###########################......#########################################','##########################........############....#########ii#############','..........####............####....####........c....##.........###########','..........###i...........#####..#####........###...##..........######....','..........###...####ii#######....###i###############i..####..........#...','..........####..###############......##########c####..######.........#...','############################ii#######..........######.#########..#########','#########################################ii#########################ii####','##########################################################################','##########################################################################','##########################################################################','##########################################################################','##########################################################################','##########################################################################'],
    mine(){const m=[...stripMine(77)];for(let r=CAVEIN.top;r<=CAVEIN.low;r++)for(let c=0;c<110;c++){const k=(this.ROWS3[r-CAVEIN.top-4]||'')[c]||'#';m[r*COLS+c]=k==='#'?(r+Math.sin(c*.2)<8?'d':r+Math.sin(c*.13)<14?'s':'h'):k}return m},
    scene(best){                               // the mine as it was, with or without past you in it
      Object.assign(S,NEW(),{mode:'cave',mine:{...MINE,lava:0,drips:0,bats:0,chest:0},lvl:3,loop:best?2:1}); ALL=this.mine().join(''); S.best=best; fresh(); headStart(); if(best)trail(true); G.st='run'; G.front=-3; G.t=best?CAVEIN.wait:0; newWindow(); reel.cut=reel.t;
    },
    rehearse(){                                // the run that past you will repeat: the same player, without any rocks
      const loud=hook; hook=()=>{}; this.scene(null); for(let n=0;n<1300;n++){Object.assign(inp,{mx:1,my:0,jump:false,dig:false,px:null});selfDig(1,0);G.front=-99;caveTick()} hook=loud; return G.run;
    },
    play(t){
      Object.assign(inp,{mx:0,my:0,jump:false,dig:false,px:null}); if(t===0){this.first=this.rehearse();this.scene(null)} if(t===176){const f=G.front;this.scene(null);reel.cut=-99;G.front=f;G.t=CAVEIN.wait} if(t===486){this.scene(this.first);chime('back')}
      const p=G.you;
      if(t<176){if(t===44){inp.jump=true;chime('mine')} if(t===112){hook('falling');view.note=null} if(t>112)G.front=lerp(-3,-.9,part(t,112,176)); step(); return}
      const q=ghostPos(); if(!q||p.x<q.x/U-1.7){inp.mx=1;selfDig(1,0)} G.front=clamp(G.front,p.x-3.9,p.x-2.4); caveTick(); if(G.st!=='run')G.st='run';
    },
    act(g){const r=reel;reel=null;try{drawGhost(g);drawYou(g)}finally{reel=r}},
    over(t){if(t>=176)text(`${G.far} m`,360,200,104,GOLD)},
    where(){return{x:G.you.x*U,y:G.you.y*U}},
    spot(who){const q=ghostPos();return who==='you'?[G.you.x*U,G.you.y*U]:q&&[q.x,q.y]}
  },
  chase:{
    end:780, lines:[[0,'Back in the old mine, you steal from yourself again.'],[152,'Your past selves have had enough.'],[262,'Now they all want it back.'],[600,'One touch and it\u2019s over. So run!']],
    says:[[82,138,'you','Mine!'],[96,146,'mad0','Hey!'],[166,222,'mad0','THIEF!'],[232,256,'you','Uh-oh.'],[572,598,'you','Um... hi?'],[668,716,'mad1','Mine!'],[718,764,'mad3','Mine!']], GO:262, GAPS:[24,35,46,58,71], HIT:620,
    mutter:(k,n)=>{if(k===1)return n%150>30&&n%150<100?['mad'+(n/150|0)%3,['Get them!','That was mine!','Thief!'][(n/150|0)%3],1]:null;if(k===2)return n%200>40&&n%200<130?['you','Can we talk?',1]:null;if(k===3){const q=n/44|0;return n%44<32?['mad'+[2,0,4,1,3][q%5],'Mine!',1]:null}return null},
    mine:()=>bareMine((put,open)=>{for(let n=0;n<5;n++){const r=15+n*3;open(r,r+1,0,8);if(n<4)put('.',[r+2,n%2?8:0])}put('s',[15,5]);put('c',[16,5]);put('i',[17,3],[20,5],[23,2],[26,6]);put('k',[17,7],[23,6],[20,2]);put('c',[29,2],[29,6],[31,4],[32,7],[31,0])}),
    lens(t){const o=this.where(Math.min(t,this.HIT)),k=keys2([[0,1.6,87,16.1],[252,1.6,87,16.1],[292,1,72,16.8],[540,1,72,16.8],[584,1.6,52,27.6],[2000,1.6,52,27.6]],t);if(t<this.GO){reel.eyeY=k[2];return k}reel.eyeY=lerp(reel.eyeY??k[2],t<540?(o.y+6)/U:27.4,.13);return[k[0],k[1],reel.eyeY]},
    trail(n){                                  // down and down: along a tunnel, through the hole at its end, back along the next one, until there is no way out
      let x=4.05, row=17, f=-1; n=Math.max(0,n); for(let q=0;q<5;q++){const end=q===4?1.05:f<0?.5:8.5, run=Math.abs(end-x)/.15; if(n<run){x+=f*n*.15;return{x:x*U,y:standOn(row),f,pose:gait(x*U)}} n-=run; x=end; if(q===4)break; if(n<13)return{x:x*U,y:standOn(row)+3*U*(n/13)**1.5,f,pose:'fall'}; n-=13; row+=3; f=-f}
      return{x:x*U,y:standOn(row),f:1,pose:'eek',still:true};
    },
    where(t){
      if(t<50){const x=lerp(-8,4.05*U,t/50);return{x,y:standOn(17),pose:gait(x)}} if(t<74)return{x:4.05*U,y:standOn(17),dig:true,ang:.1,swing:t-50}; if(t<this.GO)return{x:4.05*U,y:standOn(17)-hop(t,82,2),pose:t>222?'eek':hop(t,82,2)>1?'jump':breathe(),f:1};
      const o=this.trail(t-this.GO); if(t<this.HIT)return o.still?{...o,x:o.x+(CALM?0:(view.clock>>1&1)*.7)}:o; const d=t-this.HIT; if(d<14)return{...o,pose:'eek',set:d>>1&1?'you':'mad'};      // caught: a short stop, up, and out of the picture
      return{...o,y:o.y-26*Math.sin(Math.min(1,(d-14)/26)*Math.PI/2)+(d>40?(d-40)**2*.09:0),pose:'fall',spin:CALM?0:Math.floor((d-14)/7),gone:d>130};
    },
    past(n,t){                                 // the first one was robbed; the others come out of nowhere
      const X=[6.9,7.7,8.4,6.2,7.3][n]*U, on=[0,190,206,222,238][n]; if(t<on)return null; const go=t-this.GO-this.GAPS[n], stop=[2.55,3.4,4.25,5.1,5.95][n]*U, F=standOn(29), jig=CALM?0:Math.abs(Math.sin(view.clock*.13+n*1.3));
      if(t>=this.HIT){const d=t-this.HIT;return{x:n?stop:lerp(1.5*U,stop,ease(part(d,30,60))),y:F-(d>20?jig*7:0),f:n&&d>60&&n%2?1:-1,set:'mad',pose:d>20&&jig>.25?'jump':breathe(n*31)}} if(!n&&t>=602){const u=part(t,602,this.HIT);return{x:lerp(stop,1.5*U,u),y:F-Math.sin(u*Math.PI)*15,f:-1,set:'mad',pose:'jump'}}
      if(go>0){const o=this.trail(go);if(o.y>F-1&&o.x<=stop)return{x:stop,y:F-(t>560?jig*3:0),f:-1,set:'mad',pose:breathe(n*31)};return{...o,set:'mad'}} if(t<74&&!n)return{x:X,y:standOn(17),f:-1,set:'ghost',dig:true,ang:Math.PI-.1,swing:t+5,alpha:.9};
      const u=part(t,this.GO-10,this.GO+this.GAPS[n]), x=lerp(X,4.05*U,ease(u)); return{x:x+(!n&&t>152&&t<166?rnd1(1):0),y:standOn(17)-(n?t>=on+20&&t<this.GO?jig*3:0:hop(t,166,2,6)),f:-1,set:n||t>=152?'mad':'ghost',pose:u>0?gait(x):breathe(n*31),alpha:n?part(t,on,on+10):.92};
    },
    play(t){
      const o=this.where(t); lead(o.x,t<this.HIT+14?o.y:-400,o.f||1); reel.day=.5;
      if(t>=50&&t<72&&(t-50)%10===4){const n=(t-54)/10;G.dmg[16*COLS+5]=3+n*4;crumbs(16*COLS+5,'c',3)}
      if(t===74){unblock(16,5,'c',14);const x=5.5*U,y=16.5*U;pop([x,y-14],'Stolen! +20','#ffd84d',62,70);glint(x,y,24,'#ffe07a');wave(x,y,'#ffd84d',30,26);flare(x,y,[1,.82,.35],1.2,30,8);bit(x,y,-.6,-1.6,40,'',1,'loot',{k:'c',to:'you'});chime('rob')}
      if(t===152){const x=6.9*U,y=standOn(17);wave(x,y,'#ff7a63',34,28);flare(x,y,[1,.4,.35],1.3,40,8);for(let n=0;n<9;n++)bit(x+rnd1(5),y-12,rnd1(.9),-.7-Math.random(),24,'rgba(255,190,180,.85)',2.4,'puff');view.shake=3;chime('rage')}
      for(let n=1;n<5;n++)if(t===[0,190,206,222,238][n]){const q=this.past(n,t);wave(q.x,q.y,'#ff7a63',20,20);glint(q.x,q.y,10,'#ffb0a6');chime('more',n)}
      if(t===this.GO){puff(o.x,17*U,6);chime('flee')} if(t>this.GO&&t<596&&(t-this.GO)%(t>540?17:23)===0)chime('beat',t>540?1:0); if(t>this.GO&&t<this.HIT&&t%6===0&&!o.still&&o.pose!=='fall')puff(o.x-(o.f||1)*4,o.y+HH*U,1,'rgba(230,214,204,.4)',.3);
      if(t===this.HIT){reel.cut=t;view.shake=9;wave(o.x,o.y,'#ff7a63',60,34);wave(o.x,o.y,'#ffffff',34,22);flare(o.x,o.y,[1,.4,.35],1.8,50,10);glint(o.x,o.y,34,'#ffb0a6');chime('close')}
      if(t===this.HIT+14){for(let n=0;n<11;n++)bit(o.x,o.y-4,.2+Math.random()*1.5,-1.5-Math.random()*1.7,150,'cikc'[n%4],n%3,'chip');chime('fell')} if(t===this.HIT+60)chime('gloat');
    },
    flash:t=>'#ff7a63',
    act(g,t){
      for(let n=4;n>=0;n--){const q=this.past(n,t);if(q)actor(g,q.x,q.y,{lvl:3,...q})} const o=this.where(t); if(o.gone)return; if(o.spin==null){actor(g,o.x,o.y,o);return}
      g.save(); g.translate(fine(o.x),fine(o.y)); g.rotate(o.spin*Math.PI/4); miner(g,0,0,{set:'you',f:1,lvl:0,pose:'eek',swing:0}); g.restore();
    },
    over(t){const d=t-this.HIT-18;if(d>0){const k=Math.min(ZH?1.5:2,2-ease(Math.min(1,d/9)));ctx.save();ctx.translate(360,view.H*.205);ctx.scale(k,k);ctx.rotate(-.03);text('Caught!',0,0,118,ROSE);ctx.restore()}},
    lamps(o,t){for(let n=0;n<5;n++){const q=this.past(n,t);if(q)o.push([q.x,q.y,q.set==='mad'?[1,.4,.36]:[.42,.85,1],.74])}},
    spot(who,t){const o=who==='you'?this.where(t):this.past(+who[3],t);return o&&[o.x,o.y]}
  }
};

/* ---------- what's said, at full resolution ---------- */
function balloon(s,x,y,who,k){
  y-=(lens()[0]-1)*70;
  const [back,ink]=who==='maw'?['#c9fff6','#0f4f70']:who[0]==='m'?['#ffe1db','#a3203a']:who==='ghost'?['#e9fcff','#14566e']:[CREAM,'#7a3a12']; ctx.font=fontOf(46); const w=ctx.measureText(s).width+40, X=clamp(x,w/2+14,706-w/2), q=clamp(x-X,-w/2+22,w/2-22);
  ctx.save(); ctx.translate(onGrid(X),onGrid(y-92)); ctx.scale(k,k); box(-w/2,-36,w,62,INK); box(-w/2+6,-42,w-12,74,INK); box(-w/2+6,-36,w-12,62,back); box(q-10,30,20,12,INK); box(q-5,24,10,13,back); text(s,0,11,46,ink,'center','',0); ctx.restore();
}
const wrapped=(s,room)=>{                      // one row if it fits, or else two of about the same length. Chinese has no spaces: it breaks after a comma or a full stop, or else anywhere
  const wide=q=>ctx.measureText(q).width, han=/[\u4e00-\u9fff]/.test(s), gap=han?'':' ', W=han?[...s]:s.split(' '); if(wide(s)<=room)return[s]; let best=null,far=1e9;
  for(let n=1;n<W.length;n++){const a=W.slice(0,n).join(gap),b=W.slice(n).join(gap),d=Math.max(wide(a),wide(b));if(han&&(d>room||/^[，。！？：、…]/.test(b)))continue;const e=d-(han&&/[，。！？：]$/.test(a)?300:0);if(e<far){far=e;best=[a,b]}} return best;
};
function drawReel(){                           // the bars above and below, the words, and what to tap
  const t=reel.t, film=reel.film, y=view.H-236; if(film.back?.(t)){box(0,84,720,y-84,'rgba(70,170,225,.26)');for(const x of [318,402]){ctx.fillStyle=INK;arrow(x,view.H*.2,-1,46);ctx.fillStyle=CREAM;arrow(x,view.H*.2,-1,34)}}
  film.over?.(t); const c=t-reel.cut; if(!CALM&&c>=0&&c<9&&!reel.idle){ctx.globalAlpha=[.9,.9,.6,.6,.4,.4,.2,.2,.1][c];box(0,0,720,view.H,film.flash?.(t)||'#e9fcff');ctx.globalAlpha=1}
  const talk=(who,s,k)=>{const q=film.spot(who,t);if(!q)return;const [X,Y]=q[0]===null?q.slice(1):onScreen(...q);balloon(s,X,Y,who,k)};
  for(const [a,b,who,s] of film.says)if(t>=a&&t<b)talk(who,s,Math.min(1,(t-a)/5+.3)*Math.min(1,(b-t)/5+.2)); if(reel.idle){const m=film.mutter?.(reel.k,reel.idle);if(m)talk(...m)}
  for(const p of pops){const [X,Y]=onScreen(p.x,p.y);ctx.globalAlpha=Math.min(1,p.l/12);text(p.s,X,Y,p.size,p.c);ctx.globalAlpha=1}
  box(0,0,720,84,INK); box(0,y-14,720,view.H,INK); plate(26,y+4,668,176,'#2b1b33'); ctx.font=fontOf(58); let left=Math.floor(reel.said*1.3); const rows=wrapped(film.lines[reel.k][1],612);
  rows.forEach((r,n)=>{text(r.slice(0,Math.max(0,left)),56,y+(rows.length>1?78:108)+n*66,58,CREAM,'left','',0);left-=r.length+1});
  if(spelled()&&(view.clock%50<32||CALM)){text('Tap',622,view.H-18,40,GOLD,'right','',0);ctx.fillStyle=GOLD;const d=LP/R;for(let i=0;i<5;i++)ctx.fillRect(onGrid(650-(5-i)*d),onGrid(view.H-40+i*d),(5-i)*2*d,d)}
  if(reel.clock>24)text('Skip intro',692,56,38,'#dccbd5','right','',0);
  if(reel.ask&&reel.clock>24){const on=skipReels.has(reel.id),q=view.H-62;box(30,q,40,40,'#dccbd5');box(35,q+5,30,30,on?GOLD:'#2b1b33');if(on){ctx.fillStyle=INK;for(const[x,y]of[[2,4],[3,5],[4,6],[5,5],[6,4],[7,3],[8,2]])ctx.fillRect(35+x*3-1,q+3+y*3,3,6)}text('Skip it from now on',84,view.H-30,38,'#dccbd5','left','',0)}
}
