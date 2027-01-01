/* Me, Myself & Mine: the rules.
   Nothing in this file draws or makes a sound, so the whole game can be tested without a screen.
   The drawing, sound and interface files listen through hook(name, ...details). */

/* ---------- the mine: same layout every loop ----------
   . open   w tree   t timber post   d dirt   s stone   h hard stone   b bedrock
   i iron   c crystal   k coal   q chest (placed fresh every loop)   l lava (sealed in the rock until someone digs into it) */
const MAP=[
'.........','.........','.w.....w.','.w.....w.','.w.....w.','.w.....w.',
'ddddddddd','ddddddddd','dddsddddd','ddkdddsdd','dsddddddd','dddddddid',
'dd.t.t.dd','sd.t.t.ds','ssd.ddsks','ssddsssis','issdsksss','sssdss..s',
'ksisss..s','ssssss..i','sisskss.s','skssissss','.t..t.sis','.t..t.sss',
'i..sshsss','ss.shhiss','shsshhsks','sshhihhsh','hshhhhhsh','hhi.t..t.',
'hhh.t..ti','hchhhh..h','hkhhihh.h','ihhhhhhhh','hhhchhhih','h.t..t.hh',
'i.t..t.ch','hhh.hhhhh','hhhhhihhc','chhhhhhhh','hhhhchhhh','hhi....hh',
'hhc....ch','hhhccc.hh','bbbbbbbbb'];
let ALL=MAP.join('');                                       // the mine being played; Endless and Chase shuffle their own
let COLS=9, ROWS=MAP.length, TOP=6;                         // TOP is the first row of ground. Cave-in changes all three, see reshape()
const HALLS=[[12,2,6],[22,0,5],[29,3,7],[35,1,6]];          // mineshaft tunnels: top row, first and last column
const ORE='witck';                                        // what both runs compete for

/* ---------- numbers to tune ---------- */
const RUN=600, DT=1/60;                       // 10 seconds at 60 steps a second
const K={                                     // hp = seconds to dig at speed 1, v = points in the race
  d:{hp:.14,v:0}, w:{hp:.8,v:2,bag:'w'}, t:{hp:.3,v:2,bag:'w'}, s:{hp:.36,v:1,bag:'s'}, h:{hp:.62,v:1,bag:'s'},
  i:{hp:.55,v:4,bag:'i'}, c:{hp:.8,v:20,bag:'c'}, k:{hp:.36,v:2,bag:'k'}, q:{hp:1,v:0}, b:{hp:1e9,v:0}};
const NAME={w:'wood',s:'stone',i:'iron',c:'crystal',k:'coal'}, KINDS=['w','s','i','c','k'];
const TOOL=['Bare hands','Wooden pickaxe','Stone pickaxe','Iron pickaxe','Crystal pickaxe'];
const POWER=[.2,.7,1,1.5,2.2];                // digging speed with each tool
const NEEDS={s:1,h:1,k:1,i:2,c:3};    // the first tool that gets anything out of a block
const PICK=[{w:6},{w:3,s:10},{w:3,i:5},{w:3,c:2}];
const MAGNET={w:6,i:4}, WARP={s:15,i:5}, TNT={k:3}, BOT=[{w:4,s:6},{i:4,k:2}];
const PORTAL=[{w:6},{s:12},{w:6,s:10},{i:4},{s:20},{w:8,i:5},{s:25,i:6},{c:1},{c:2},{c:3}];
const TWIST={}, NONE={};                      // the surprises live in surprises.js
/* what players can change in the settings, for each mode: how much of everything is in the mine (0 none, 1 few, 2 normal, 3 lots),
   the chance of a surprise from each group per loop, and which surprises are switched off */
const MINE={lava:2,drips:2,caves:2,bats:2,chest:2};
const DEFAULTS=()=>({escape:{big:1/3,small:1/6,off:new Set(),mine:{...MINE}},endless:{big:0,small:0,off:new Set(),mine:{...MINE}},chase:{big:0,small:0,off:new Set(),mine:{...MINE,lava:0,drips:0,chest:0}},cave:{big:0,small:0,off:new Set(),mine:{...MINE,lava:0,drips:1,bats:0,chest:0}}});
const WISH=DEFAULTS(), wish=()=>WISH[S.mode]||WISH.escape;
const HURT={lava:['Burned!','The lava got you'],spike:['Squashed!','Squashed!'],slide:['Buried!','The roof got you'],worm:['Eaten!','The worm got you'],grudge:['Caught!','Past you got you'],cave:['Buried!','The mine got you'],meteor:['Flattened!','A meteor got you']};
const SPEED=6.6, JUMP=14.2, GRAV=45, FALL=21, REACH=2.6, HW=.31, HH=.43;
const BLAST=2.35, FUSE=16, HOLD=7;            // dynamite: how far it reaches, the longest it burns, and the shortest (it goes off when it lands)
const SHAKE=30, SWARM=5;                      // dripstone: how long it shakes before it drops. Chest: how many bats can burst out
const BAT=10, EARS=3.2;                       // points for a bat, and how far away it hears digging
const BOTPOW=[0,.55,.95], BOTDEEP=21;         // the robot's digging speed at each level, and the deepest row it works in
const EEK=60;                                 // thin lava scares you at most once in this many steps
const HUNTERS=8, GAP=100, CLOSER=6, GAPMIN=14;     // Chase: most past selves at once, your head start, how much it shrinks every loop, and the shortest it gets
const HEARTS=3, AIM=14, CLIMB=1.1;            // Endless: hearts (a missed target or a death costs one), the first target, and how much each hit raises it
const ESCAPE=330;                             // how long the ending plays

/* ---------- state ---------- */
const NEW=()=>({v:4,mode:'escape',mine:{...WISH.escape.mine},have:{w:0,s:0,i:0,c:0,k:0},lvl:0,portal:0,magnet:0,warp:0,bot:0,tnt:0,hearts:0,aim:0,loop:1,best:null,seen:[],pace:[],stolen:0,wins:0,bats:0});
const S=NEW();                                // what lasts between loops
const G={st:'title',twist:'',force:null,res:null,total:0,runs:[],old:[],moved:null};          // the loop being played
const inp={mx:0,my:0,jump:false,dig:false,px:null,py:0,soft:false};
let hook=()=>{};
const luck=()=>(G.rng||Math.random)();        // tests can swap in their own dice

const chase=()=>S.mode==='chase', caved=()=>S.mode==='cave', arcade=()=>chase()||S.mode==='endless'||S.mode==='cave';
const odd=()=>TWIST[G.twist]||NONE;                          // the surprise in this loop, if there is one
const times=k=>odd().times?odd().times(k):1;                  // how much one block counts this loop
const worth=(k,i)=>K[k].v*times(k)+(odd().extra?odd().extra(k,i):0);
const lavaAt=n=>G.twist==='lava'?44-15*(n/RUN)**1.3:99;     // the row the lava has reached
const locked=k=>(NEEDS[k]||0)>S.lvl;
const speed=k=>k==='q'?1:(locked(k)?POWER[S.lvl]*.3:!S.lvl&&(k==='w'||k==='t')?.5:POWER[S.lvl])*G.phys.dig;
const reach=()=>(S.lvl?REACH:1.7)*(odd().reach||1);                            // arms are shorter than pickaxes
const solid=(c,r)=>c<0||c>=COLS||r>=ROWS||(r>=0&&'dshicbwk'.includes(G.grid[r*COLS+c]));
const clump=(i,k)=>{const o=[i];if(k==='w'||k==='t')for(const d of [-COLS,COLS])for(let j=i+d;j>=0&&G.grid[j]===k;j+=d)o.push(j);return o};   // a whole tree or post

function fresh(){
  const T=odd(), g=[...ALL]; if(T.mine)T.mine(g);
  const chests=[0,luck()<.5?1:0,1,3][S.mine.chest];
  if(S.loop>1&&!T.nochest)for(let n=0,from=luck()*4|0;n<chests;n++){   // chests, each standing in a tunnel of its own
    const[r,a,b]=HALLS[(from+n)%4], o=[]; for(let c=a;c<=b;c++)if(g[(r+1)*COLS+c]==='.'&&'dshick'.includes(g[(r+2)*COLS+c]))o.push((r+1)*COLS+c); if(o.length)g[o[luck()*o.length|0]]='q';
  }
  Object.assign(G,{grid:g,base:g.slice(),dmg:new Float32Array(g.length),t:0,rt:0,gt:0,ri:0,fi:0,ei:0,held:[],his:new Set(),gl:[],took:[],lead:[],sign:0,
    score:0,rivalScore:0,stole:0,goal:0,bag:0,hurt:'',loot:{},opens:[],phys:{run:1,jump:1,grav:1,fall:1,grip:1,dig:1,...T.phys},ask:false,lob:false,bombs:[],marks:new Map(),rival:arcade()&&!caved()?null:S.best,front:-4,far:0,lost:false,got:{w:0,s:0,i:0,c:0,k:0},
    run:{x:[],y:[],f:[],g:[],ev:[],fx:[],eeks:[],bx:[],by:[],lvl:S.lvl},
    you:{x:caved()?CAVEIN.x0:4.5,y:caved()?CAVEIN.y0+1-HH:TOP-HH,vx:0,vy:0,f:1,ground:true,coyote:0,walk:0,aim:[0,1],tgt:-1,swing:0,nag:-99,eek:-99},
    bot:S.bot?{x:5.5,y:TOP-1.2,f:-1,job:-1,cut:-1}:null});
  if(G.rival)for(const [a,i] of G.rival.ev){const k=g[i];if(!K[k])continue;G.goal+=worth(k,i);if(ORE.includes(k))G.marks.set(i,a)}
  if(G.rival&&G.rival.eeks)for(const [,i] of G.rival.eeks)if(K[g[i]])G.goal-=worth(g[i],i);
  fillPockets(); G.warps=S.warp&&G.rival?1:0; G.drips=caved()?stripDrips():drips(); G.bats=roost();
  G.hunt=chase()?hunters():[]; G.quota=S.mode==='endless'?Math.round(S.aim):0; G.ahead=S.mode==='endless'?makeMine(S.loop+1).join(''):'';      // the next map is ready early, so it can be painted in time
  if(T.begin)T.begin(G.you);
}

/* ---------- moving ---------- */
function moveX(p,dx){
  p.x+=dx;
  const a=Math.floor(p.y-HH+1e-4), b=Math.floor(p.y+HH-1e-4), c=Math.floor(dx>0?p.x+HW:p.x-HW);
  if(dx)for(let r=a;r<=b;r++)if(solid(c,r)){p.x=dx>0?c-HW-1e-4:c+1+HW+1e-4;p.vx=0;return dx>0?1:-1}
  return 0;
}
function moveY(p,dy){
  const was=p.ground, v=p.vy; p.y+=dy; p.ground=false;
  const a=Math.floor(p.x-HW+1e-4), b=Math.floor(p.x+HW-1e-4), r=Math.floor(dy>=0?p.y+HH:p.y-HH);
  for(let c=a;c<=b;c++)if(solid(c,r)){
    if(dy>=0&&odd().landed){                   // some surprises change what happens when you hit the ground
      const cells=[];for(let q=a;q<=b;q++)if(solid(q,r)&&q>=0&&q<COLS)cells.push(r*COLS+q);
      const how=odd().landed(p,v,cells);if(how==='through')return;if(how==='bounce'){p.y=r-HH;return}
    }
    if(dy>=0){p.y=r-HH;p.ground=true;if(!was&&v>5){hook('land',v);if(v>13)racket(p.x,p.y,EARS)}}else p.y=r+1+HH;
    p.vy=0; return;
  }
}

/* ---------- digging ---------- */
/* one thumb: you only say where to go (px and py, or 0 and 0), and the pickaxe does the rest. Ore in reach comes first, then whatever is in the way.
   It leaves ore alone that sits next to lava, unless you push toward it */
function selfDig(px,py){
  const p=G.you, far=reach(), n=Math.hypot(px,py)||1, hot=i=>[i-COLS,i+COLS,i-1,i+1].some(j=>G.grid[j]==='l'||wet(j%COLS,j/COLS|0)>0); let best=null, near=far; px/=n; py/=n;
  for(let r=Math.max(0,Math.floor(p.y-far));r<=p.y+far&&r<ROWS;r++)for(let c=Math.max(0,Math.floor(p.x-far));c<=p.x+far&&c<COLS;c++){
    const i=r*COLS+c, k=G.grid[i]; if(!ORE.includes(k)&&!(k==='q'&&!px&&!py)||locked(k))continue; const dx=c+.5-p.x, dy=r+.5-p.y, d=Math.hypot(dx,dy)||1;
    if(d<near&&(dx*px+dy*py>d*.7||!hot(i))&&sight(dx/d,dy/d,far)===i){best=[dx/d,dy/d];near=d}
  }
  if(!best){
    const c=Math.floor(p.x), r=Math.floor(p.y), s=Math.sign(px); if(py>.6)best=[0,1]; else if(py<-.6&&solid(c,r-1))best=[0,-1]; else if(Math.abs(px)>.5&&solid(Math.floor(p.x+s*.8),r))best=[s,0];
  }
  if(best){p.aim=best;inp.dig=true} return !!best;
}
function sight(dx,dy,far){                    // the first block in a direction
  const p=G.you;
  for(let k=.2;k<=far;k+=.08){
    const c=Math.floor(p.x+dx*k), r=Math.floor(p.y+dy*k);
    if(c>=0&&c<COLS&&r>=0&&r<ROWS&&K[G.grid[r*COLS+c]])return r*COLS+c;
  }
  return -1;
}
function aimTile(){
  const p=G.you, far=reach();
  if(inp.px!=null){                           // mouse: the block under it, if it's close enough
    const c=Math.floor(inp.px), r=Math.floor(inp.py), cx=c+.5-p.x, cy=r+.5-p.y, near=Math.hypot(cx,cy);
    if(c>=0&&c<COLS&&r>=0&&r<ROWS&&K[G.grid[r*COLS+c]]&&near<=far+.4){p.aim=[cx/(near||1),cy/(near||1)];return r*COLS+c}
    const dx=inp.px-p.x, dy=inp.py-p.y, d=Math.hypot(dx,dy)||1; p.aim=[dx/d,dy/d];
  }else if(inp.soft){                         // thumbs aren't precise, so ore close to the line wins
    let best=-1, near=9;
    for(let r=Math.floor(p.y)-2;r<=p.y+3;r++)for(let c=Math.floor(p.x)-2;c<=p.x+3;c++){
      if(c<0||c>=COLS||r<0||r>=ROWS)continue;
      const i=r*COLS+c, k=G.grid[i]; if(!ORE.includes(k)||locked(k))continue;
      const dx=c+.5-p.x, dy=r+.5-p.y, d=Math.hypot(dx,dy);
      if(d>far+.3||d>=near||(dx*p.aim[0]+dy*p.aim[1])/d<.9)continue;
      if(sight(dx/d,dy/d,far+.3)===i){best=i;near=d}
    }
    if(best>=0)return best;
  }
  return sight(p.aim[0],p.aim[1],far);
}
function take(tiles,k,who='you'){             // one block, or a whole tree or post
  const none=locked(k), T=odd(); let v=0, steal=false;
  for(const i of tiles){
    G.grid[i]='.'; if(none){if(caved())G.run.ev.push([G.t,i]);continue}          // too hard for this tool: it breaks, but you get nothing
    v+=K[k].v*times(k); if(K[k].bag)G.got[K[k].bag]+=times(k);
    if(ORE.includes(k)&&G.marks.get(i)>=G.gt)steal=true;
    G.run.ev.push([G.t,i]); if(K[k].bag)G.held.push({i,k,n:times(k),v:K[k].v*times(k)});
  }
  if(steal){G.stole++;if(T.steal){v*=T.steal;G.got[K[k].bag]+=(T.steal-1)*tiles.length}}
  G.score+=v; hook(none?'broke':'take',tiles,k,v,steal,who); if(T.took)T.took(tiles,k,who,none?0:v);
}
function hit(i,power,who='you'){
  const k=G.grid[i]; if(k==='b'||(i/COLS|0)>=lavaAt(G.t))return;
  G.dmg[i]+=power*DT; if(G.dmg[i]<K[k].hp)return; if(k==='q'){unlock(i);return}
  take(clump(i,k),k,who);
  if(k==='w'){hook('fell',i%COLS);if(G.twist==='gold'){G.got.c++;G.score+=K.c.v;hook('gold',i)}}
}
function dig(){
  const p=G.you; p.tgt=-1;
  if(!inp.dig){p.swing=0;return}
  p.swing++;
  const i=aimTile(); if(i<0)return;
  p.tgt=i; if(Math.abs(p.aim[0])>.25)p.f=p.aim[0]>0?1:-1;
  const k=G.grid[i]; if(p.swing%10===4){hook(k==='q'?'pry':'chip',i,k);racket(p.x,p.y,EARS)}
  if(locked(k)&&G.t-p.nag>50){p.nag=G.t;hook('locked',i,k)}
  hit(i,speed(k));
}
function magnet(far=1.75){                            // ore right next to you works itself loose
  const p=G.you, a=Math.floor(p.x), b=Math.floor(p.y);
  const w=Math.ceil(far); for(let r=b-w;r<=b+w;r++)for(let c=a-w;c<=a+w;c++){
    const i=r*COLS+c, k=G.grid[i];
    if(c<0||c>=COLS||r<0||r>=ROWS||i===p.tgt||!'ick'.includes(k)||locked(k)||Math.hypot(c+.5-p.x,r+.5-p.y)>far)continue;
    if(G.t%5===0)hook('pull',i,k); hit(i,POWER[S.lvl]*.6);
  }
}
function warp(){                              // jump to wherever past you is right now
  if(!G.warps||!G.rival)return;
  const p=G.you, x=G.rival.x[G.gt], y=G.rival.y[G.gt], x0=p.x, y0=p.y;
  if(y+HH>lavaAt(G.t)-.6){hook('nowarp');return}
  G.warps--; p.x=x;p.y=y;p.vx=p.vy=0; hook('warp',x0,y0,x,y);
  for(let r=Math.floor(y-HH);r<=Math.floor(y+HH-1e-3);r++)for(let c=Math.floor(x-HW);c<=Math.floor(x+HW);c++)
    if(c>=0&&c<COLS&&r<ROWS-1&&solid(c,r))take([r*COLS+c],G.grid[r*COLS+c]);
}

/* ---------- dynamite ---------- */
function lob(){
  const p=G.you; if(S.tnt<1)return;
  S.tnt--; G.bombs.push({x:p.x,y:p.y,vx:p.aim[0]*9+p.vx*.4,vy:p.aim[1]*9-1,l:FUSE,down:false}); hook('lob',p.x,p.y);
}
function burn(){
  for(const b of G.bombs){
    b.l--; b.vy=Math.min(16,b.vy+34*DT);
    const x=b.x+b.vx*DT; if(solid(Math.floor(x+Math.sign(b.vx)*.15),Math.floor(b.y))){b.vx=0;b.down=true}else b.x=x;
    const y=b.y+b.vy*DT; if(solid(Math.floor(b.x),Math.floor(y+(b.vy>0?.2:-.2)))){b.vx*=.6;b.vy=0;b.down=true}else b.y=y;
    if(b.down&&FUSE-b.l>=HOLD)b.l=0; if(b.l<=0)blast(b.x,b.y);
  }
  G.bombs=G.bombs.filter(b=>b.l>0);
}
function blast(x,y,R=BLAST){                          // everything close by is yours, even if your pickaxe couldn't get it
  const tiles=[], seen=new Set(); let v=0, steals=0;
  for(let r=Math.floor(y-R);r<=y+R;r++)for(let c=Math.floor(x-R);c<=x+R;c++){
    const i=r*COLS+c; if(c<0||c>=COLS||r<0||r>=ROWS-1||r>=lavaAt(G.t)||Math.hypot(c+.5-x,r+.5-y)>R)continue;
    const k=G.grid[i]; if(!K[k]||k==='b')continue; if(k==='q'){unlock(i);continue} for(const j of clump(i,k))if(!seen.has(j)){seen.add(j);tiles.push([j,k])}
  }
  for(const [i,k] of tiles){
    G.grid[i]='.'; v+=worth(k,i); if(K[k].bag)G.got[K[k].bag]+=times(k); if(worth(k,i)>K[k].v*times(k))G.got.c++;
    if(ORE.includes(k)&&G.marks.get(i)>=G.gt)steals++; G.run.ev.push([G.t,i]); if(K[k].bag)G.held.push({i,k,n:times(k),v:K[k].v*times(k)});
  }
  G.score+=v; G.stole+=steals; G.run.fx.push([G.t,+x.toFixed(2),+y.toFixed(2)]); racket(x,y,12);
  hook('boom',x,y,tiles,v,steals,R); return tiles;
}

/* ---------- bats: asleep on cave ceilings until they hear something ---------- */
function roost(much=S.mine.bats){
  const spots=[], out=[];
  for(let r=12;r<43;r++)for(let c=0;c<COLS;c++)if(G.grid[r*COLS+c]==='.'&&solid(c,r-1)&&!G.drips.some(d=>d.c===c&&d.r===r))spots.push([c,r]);
  for(let n=[0,1,2+(luck()*3|0),6+(luck()*3|0)][much];n>0&&spots.length;n--){const[c,r]=spots.splice(luck()*spots.length|0,1)[0];out.push({x:c+.3+luck()*.4,y:r+.3,vx:0,vy:0,ax:0,ay:0,t:0,fly:false})}
  return out;
}
function racket(x,y,far){                     // a noise: sleeping bats take off
  for(const b of G.bats)if(!b.fly&&Math.hypot(b.x-x,b.y-y)<far){b.fly=true;b.t=0;b.vx=(b.x<x?-1:1)*4;b.vy=2.5;hook('wake',b.x,b.y)}
}
function flap(){
  const p=G.you, cap=(v,m)=>Math.max(-m,Math.min(m,v));
  for(const b of G.bats){
    if(b.fly){
      if(b.t++>=0&&b.t%9===1){const a=luck()*6.283;b.ax=Math.cos(a)*40+(b.x<p.x?-14:14);b.ay=Math.sin(a)*34-10}
      b.vx=cap(b.vx+b.ax*DT,6);b.vy=cap(b.vy+b.ay*DT,5);
      const x=b.x+b.vx*DT; if(solid(Math.floor(x+Math.sign(b.vx)*.2),Math.floor(b.y)))b.vx*=-.8;else b.x=x;
      const y=b.y+b.vy*DT; if(solid(Math.floor(b.x),Math.floor(y+Math.sign(b.vy)*.2)))b.vy*=-.8;else b.y=y;
      if(b.t>200||b.y<TOP-6)b.gone=true;
    }
    if(!b.gone&&b.t>=0&&Math.hypot(b.x-p.x,b.y-p.y)<.8){const n=b.gold?K.c.v:odd().bat||BAT;b.gone=true;if(n>0)G.bag++;G.score=Math.max(0,G.score+n);if(b.gold)G.got.c++;hook('bat',b.x,b.y,n,!!b.gold)}
  }
  G.bats=G.bats.filter(b=>!b.gone);
}

/* ---------- chests: a second to open; what's inside is yours to keep and never counts in the race ---------- */
function unlock(i){
  const q=luck(), x=i%COLS+.5, y=(i/COLS|0)+.5; let what, n; G.grid[i]='.'; G.opens.push(i);
  if(q<.14&&S.lvl>1){what='c';n=1}else if(q<.38){what='tnt';n=2;S.tnt+=n}
  else if(q<.6){what='bats';n=SWARM;for(let b=0;b<n;b++)G.bats.push({x,y:y-.2,vx:(b-(n-1)/2)*2.2,vy:-4,ax:0,ay:0,t:-22,fly:true})}
  else{what=S.lvl<2?'s':luck()<.6?'i':'k';n=what==='s'?8:4}
  if(KINDS.includes(what)){S.have[what]+=n;G.loot[what]=(G.loot[what]||0)+n}
  hook('chest',i,what,n);
}

/* ---------- dripstone: hangs over drops, always in the same places on a map. It falls when you're under it; dig into it and it just breaks ---------- */
function drips(){
  const much=S.mode==='endless'?S.mine.drips:[0,.5,1,2][S.mine.drips], out=[]; if(!much)return out;
  const tall=much>1?1:2, apart=much>2?2:much>1?3:5;
  for(let r=much>1?13:14;r<43;r++)for(let c=0;c<COLS;c++){
    if(G.grid[r*COLS+c]!=='.'||!solid(c,r-1))continue; let h=1; while(r+h<ROWS&&G.grid[(r+h)*COLS+c]==='.')h++;
    if(h>tall&&!out.some(d=>Math.abs(d.c-c)<2&&Math.abs(d.r-r)<apart))out.push({c,r,y:r,vy:0,st:'hang',t:0});
  }
  return much>1?out:out.slice(0,much<1?2:6);
}
function rattle(d){d.st='shake';d.t=SHAKE;hook('rattle',d.c+.5,d.r)}
function drop(){
  const p=G.you;
  for(const d of G.drips){
    const dx=Math.abs(d.c+.5-p.x), dy=p.y-d.r;
    if(d.st!=='fall'&&(!solid(d.c,d.r-1)||dx<.85&&dy>-.7&&dy<1.1)){d.gone=true;hook('shatter',d.c+.5,d.r+.9);continue}      // dug out, or bumped from the side
    if(d.st==='hang'){
      let under=Math.abs(d.c+.5-p.x)<.8&&p.y>d.r+.6&&p.y<d.r+7; for(let r=d.r;under&&r<Math.floor(p.y);r++)if(solid(d.c,r))under=false;
      if(under)rattle(d);
    }else if(d.st==='shake'){if(--d.t<=0){d.st='fall';d.vy=2;hook('drip',d.c+.5,d.y)}}
    else{
      d.vy=Math.min(20,d.vy+50*DT); d.y+=d.vy*DT;
      if(Math.abs(d.c+.5-p.x)<.55&&Math.abs(d.y+.4-p.y)<.75)G.hurt='spike';
      if(solid(d.c,Math.floor(d.y+.95))){d.gone=true;hook('shatter',d.c+.5,Math.floor(d.y+.95))}
    }
  }
  G.drips=G.drips.filter(d=>!d.gone);
}

/* ---------- lava: a real liquid ----------
   Every block is split into 8 by 8 drops. A drop falls if it can. If it can't, it slides toward the nearest lower spot,
   so lava runs along the ground, spills over ledges and settles into flat puddles. No drop is ever made or lost.
   In the map, l only marks where a pocket starts out; the lava itself lives in G.lava. */
const Q=8, RUNFAR=28; let LW2=COLS*Q, LH2=ROWS*Q;                 // drops per block, the size of the whole mine in drops, and how far a drop looks for a way down
const tally=(q,W)=>{const n=new Uint16Array(q.length/W);for(let i=0;i<q.length;i++)if(q[i])n[i/W|0]++;return n};      // drops in every row, so empty rows cost nothing
function seep(q,W,H,wall,t){                   // one step: q holds the drops, wall says which blocks are solid. Returns the first drop that moved, or -1
  const falls=t%3===0, slides=t%3===1, cols=W/Q, mark=2+t%250, solidAt=(x,y)=>y>=H||wall[(y>>3)*cols+(x>>3)], rows=q.rows||(q.rows=tally(q,W)); let moved=-1;
  for(let y=H-1;y>=0;y--){
    if(!rows[y])continue; const back=(y+(t/3|0))&1;
    for(let k=0;k<W;k++){
      const x=back?W-1-k:k, i=y*W+x; if(!q[i]||q[i]===mark)continue; if(solidAt(x,y)){q[i]=0;rows[y]--;continue}
      if(!solidAt(x,y+1)&&!q[i+W]){if(falls){q[i+W]=mark;q[i]=0;rows[y]--;rows[y+1]++;if(moved<0)moved=i}continue}
      if(!slides||(x<1||q[i-1])&&(x>W-2||q[i+1]))continue; let to=0, near=RUNFAR+1;
      for(const d of back?[1,-1]:[-1,1])for(let n=1;n<near;n++){const a=x+d*n;if(a<0||a>=W||n<2&&q[i+d]||solidAt(a,y))break;if(!solidAt(a,y+1)&&!q[(y+1)*W+a]){near=n;to=d;break}}
      if(to&&near<2)for(let n=2;n<=1+y%3;n++){const a=x+(to>0?n:-n);if(a<0||a>=W||q[y*W+a]||solidAt(a,y)||solidAt(a,y+1)||q[(y+1)*W+a])break;to+=Math.sign(to)}      // some drops leap off a ledge a little further, which makes the waterfall wide
      if(to){q[i+to]=mark;q[i]=0;if(moved<0)moved=i}
    }
  }
  return moved;
}
const walls=()=>{const w=new Uint8Array(COLS*ROWS);for(let i=0;i<w.length;i++)w[i]='dshicbwk'.includes(G.grid[i])?1:0;return w};
const wet=(c,r)=>{if(!G.lava||c<0||c>=COLS||r<0||r>=ROWS)return 0;const N=G.lava.rows||(G.lava.rows=tally(G.lava,LW2));let n=0;for(let y=r*Q;y<(r+1)*Q;y++)if(N[y])for(let x=c*Q;x<(c+1)*Q;x++)if(G.lava[y*LW2+x])n++;return n};      // how many drops are in a block
function fillPockets(){                        // at the start of a loop, every pocket is full
  G.lava=null; G.still=0; G.poured=-99; G.wall=null; G.tape=[]; if(!G.grid.includes('l'))return;
  G.lava=new Uint8Array(LW2*LH2); G.grid.forEach((k,i)=>{if(k==='l')for(let y=0;y<Q;y++)G.lava.fill(1,((i/COLS|0)*Q+y)*LW2+i%COLS*Q,((i/COLS|0)*Q+y)*LW2+(i%COLS+1)*Q)}); G.wall=walls(); G.still=0; G.tape=[[0,G.lava.slice()]];
}
function ooze(){
  const p=G.you, q=G.lava; if(!q)return;
  if(G.still>6&&G.t%3===0){const w=walls();if(w.some((v,i)=>v!==G.wall[i])){G.wall=w;G.still=0}}else if(G.still<=6)G.wall=walls();       // it rests until someone changes the mine
  if(G.still<=6){
    const at=seep(q,LW2,LH2,G.wall,G.t); if(at<0)G.still++;else{G.still=0;if(G.t-G.poured>90)hook('pour',(at%LW2+.5)/Q,((at/LW2|0)+.5)/Q);G.poured=G.t}
    if(G.t%10===0)G.tape.push([G.t,q.slice()]);
  }
  let n=0; for(let y=Math.floor((p.y-.38)*Q);y<(p.y+HH)*Q;y++)for(let x=Math.floor((p.x-.24)*Q);x<(p.x+.24)*Q;x++)if(q[y*LW2+x])n++; if(n>12)G.hurt='lava';else if(n>1&&G.t-p.eek>=EEK)startle(p);            // wading in or standing under a stream kills; your boots keep a splash or a thin film out, but not the fright
}
function startle(p){                           // a little hop, and the last ore you dug falls out and burns (or the last block, if you have no ore)
  p.eek=G.t; if(!odd().move){p.vy=-9.5;p.ground=false;p.coyote=0}
  let n=G.held.length-1; while(n>=0&&!'ick'.includes(G.held[n].k))n--; const o=G.held.splice(n<0?-1:n,1)[0];
  if(o){const b=K[o.k].bag;G.got[b]=Math.max(0,G.got[b]-o.n);G.score=Math.max(0,G.score-o.v);G.run.eeks.push([G.t,o.i])}
  hook('eek',p.x,p.y,o?o.k:'',o?o.v:0);
}
const unpour=t=>{while(G.tape.length>1&&G.tape[G.tape.length-1][0]>t)G.tape.pop();if(G.tape.length)G.lava=G.tape[G.tape.length-1][1]};      // time runs backwards, and so does lava

/* ---------- the robot: chops trees, then (once upgraded) digs the upper levels ---------- */
function botJob(b,lvl){
  let best=-1, near=99; const go=(i,d)=>{if(d<near&&!(G.army&&G.army.some(o=>o!==b&&o.job===i))){near=d;best=i}};
  for(const c of [1,7]){const i=(TOP-1)*COLS+c;if(G.grid[i]==='w')go(i,Math.abs(c+.5-b.x)+(G.you.tgt>=0&&G.you.tgt%COLS===c&&G.you.tgt<TOP*COLS?20:0))}
  if(best<0&&lvl>1)for(let r=TOP;r<=BOTDEEP;r++)for(let c=0;c<COLS;c++){
    const i=r*COLS+c, k=G.grid[i]; if(!'sik'.includes(k)||locked(k)||r>=lavaAt(G.t)-2)continue;
    go(i,Math.abs(c+.5-b.x)+Math.abs(r+.5-b.y)+(k==='s'?9:0));
  }
  return best;
}
function botStep(b=G.bot,lvl=S.bot){
  if(!b)return; b.cut=-1;
  if(b.job<0||!K[G.grid[b.job]])b.job=botJob(b,lvl);
  if(b.job>=0){
    const c=b.job%COLS, r=b.job/COLS|0, tree=G.grid[b.job]==='w', to=(x,y,v)=>{const dx=x-b.x,dy=y-b.y,d=Math.hypot(dx,dy),m=v*DT;if(Math.abs(dx)>.05)b.f=dx>0?1:-1;if(d<=m){b.x=x;b.y=y;return true}b.x+=dx/d*m;b.y+=dy/d*m;return false};
    if(tree){b.cell=null;if(to(c+.5+(b.x<c+.5?-.95:.95),TOP-1.1,5.5)){b.f=c+.5>b.x?1:-1;b.cut=b.job}}
    else{
      if(!b.cell)b.cell=[Math.floor(b.x),Math.max(TOP-1,Math.floor(b.y))]; const[bc,br]=b.cell;                 // down to the right level, then across
      if(to(bc+.5,br+.5,6)){const nr=br<r?br+1:br>r&&bc===c?br-1:br, nc=nr!==br?bc:bc+Math.sign(c-bc);if(solid(nc,nr))b.cut=nr*COLS+nc;else b.cell=[nc,nr]}
    }
    if(b.cut>=0){if(G.t%12===0){hook('saw',b.cut,G.grid[b.cut]);racket(b.x,b.y,2)}hit(b.cut,locked(G.grid[b.cut])?.1:BOTPOW[lvl]*(b.pow||1),'bot')}
  }else{b.cell=null;const p=G.you,x=p.x-p.f*1.1,y=p.y-.9;b.x+=(x-b.x)*.06;b.y+=(y-b.y)*.06;b.f=p.f}                   // nothing to do: keep you company
  if(b===G.bot){G.run.bx.push(+b.x.toFixed(2));G.run.by.push(+b.y.toFixed(2))}
}

/* ---------- one step of your run ---------- */
function lineUp(p,m){                         // slide over the shaft you're digging, so you drop straight in
  if(p.tgt>=0&&Math.abs(m)<.2&&(p.tgt/COLS|0)>p.y+.3)p.vx=Math.max(-3.5,Math.min(3.5,(p.tgt%COLS+.5-p.x)*14));
}
function step(){
  if(G.ask){G.ask=false;warp()} if(G.lob){G.lob=false;lob()}
  const p=G.you, m=inp.mx, T=odd(), P=G.phys;
  if(!(T.move&&T.move(p))){
    const acc=(p.ground?80:55)*P.grip*DT, was=p.ground;
    p.vx+=Math.max(-acc,Math.min(acc,m*SPEED*P.run-p.vx)); if(P.grip===1)lineUp(p,m);
    if(m&&!inp.dig)p.f=m>0?1:-1;
    p.coyote=p.ground?6:p.coyote-1;
    if(T.jet&&inp.jump){p.vy=Math.max(-10,p.vy-2.1);p.coyote=0;if(G.t%7===0)hook('jet')}
    else if(inp.jump&&p.coyote>0&&p.vy>=0){p.vy=-JUMP*P.jump;p.coyote=0;hook('jump')}
    const wall=moveX(p,p.vx*DT);
    if(wall&&was&&!inp.dig&&Math.abs(m)>.4){                               // hop up single blocks
      const c=Math.floor(p.x)+wall, r=Math.floor(p.y); if(!solid(c,r-1)&&!solid(Math.floor(p.x),r-1))p.vy=-11*Math.sqrt(P.grav);
    }
    p.vy=Math.min(FALL*P.fall,p.vy+(p.vy<0&&!inp.jump&&!wall?95:GRAV)*P.grav*DT);
    moveY(p,p.vy*DT); if(p.y<-3){p.y=-3;p.vy=Math.max(0,p.vy)}               // the sky has a lid
  }
  if(p.ground&&Math.abs(p.vx)>.5){const a=p.walk;p.walk+=Math.abs(p.vx)*.045;if(Math.floor(a*2)!==Math.floor(p.walk*2))hook('foot')}
  if(T.nodig){p.tgt=-1;p.swing=0}else dig(); if(S.magnet)magnet(); burn(); botStep(); flap(); drop(); ooze(); if(T.each)T.each(p);
  const o=G.run; o.x.push(+p.x.toFixed(3)); o.y.push(+p.y.toFixed(3)); o.f.push(p.f); o.g.push(p.tgt);
}

/* ---------- past you: does what it did last time, if the ore is still there ---------- */
function rivalStep(){
  const r=G.rival, B=G.base; if(!r)return; if(G.t<(odd().delay||0)){G.gl.push(0);return}
  const end=r.x.length-1, gone=n=>{const i=r.g[n];return i>=0&&ORE.includes(B[i])&&G.grid[i]!==B[i]&&G.marks.get(i)>=n};
  while(G.gt<end&&gone(G.gt))G.gt++;          // it doesn't stop to dig ore that you already stole
  while(r.fx&&G.fi<r.fx.length&&r.fx[G.fi][0]<=G.gt){const[,x,y]=r.fx[G.fi++];hook('oldboom',x,y)}
  let hey=null, got=null;
  while(G.ri<r.ev.length&&r.ev[G.ri][0]<=G.gt){
    const i=r.ev[G.ri++][1], k=B[i]; if(!K[k]||(i/COLS|0)>=lavaAt(G.t))continue;
    if(ORE.includes(k)){
      if(G.grid[i]!==k){hey=[i,k];continue}
      G.grid[i]='.'; G.took.push([G.t,i]); got=got||{tiles:[],k,v:0}; got.tiles.push(i); got.v+=worth(k,i);
    }
    G.rivalScore+=worth(k,i); G.his.add(i);
  }
  while(r.eeks&&G.ei<r.eeks.length&&r.eeks[G.ei][0]<=G.gt){const i=r.eeks[G.ei++][1];if(G.his.delete(i)){const v=worth(B[i],i);G.rivalScore=Math.max(0,G.rivalScore-v);hook('oops',B[i],v)}}      // it drops what you dropped, if it got that far
  if(got)hook('taken',got.tiles,got.k,got.v); if(hey)hook('hey',...hey);
  G.gl.push(G.gt); if(G.gt<end)G.gt++;
}
const ghostAt=()=>G.st==='rewind'?G.gl[Math.min(G.t,G.gl.length-1)]||0:G.gt||0;    // which moment of its run past you is at

function finish(hurt=''){                     // hurt: '' or what got you
  const win=!hurt&&(!G.rival||G.score>G.rivalScore), keep={}, L=G.lead, T=odd();
  for(const k of KINDS){keep[k]=T.stakes?win?G.got[k]*2:0:win?G.got[k]:Math.ceil(G.got[k]/2);S.have[k]+=keep[k]} if(T.over)T.over(win);
  G.res={win,hurt,loot:{...G.loot},first:!G.rival,score:G.score,rival:G.rivalScore,got:{...G.got},keep,stole:G.stole,bats:G.bag,run:G.run,twist:G.twist,loop:S.loop,
    buzzer:win&&!!G.rival&&L[RUN-61]<=0, comeback:win&&!!G.rival&&L[419]<0};
  S.loop++; S.stolen+=G.stole; S.bats+=G.bag; G.old.push(G.run); if(G.old.length>4)G.old.shift();
  const was=S.best; G.res.back=!win&&!!(was&&was.once);
  if(win){S.best=G.run;if(T.boost&&was)S.best.once=was.once||was;if(G.rival)S.wins++}else if(was&&was.once)S.best=was.once;       // a run with superpowers only comes back to race you once
  G.st='freeze'; G.hold=40; hook('finish',G.res);
}

/* ---------- Endless and Chase: no shop, no stopping ---------- */
function hunters(){                           // your latest runs, newest first
  const n=Math.min(HUNTERS,1+(S.loop>>1)), gap=Math.max(GAPMIN,GAP-(S.loop-2)*CLOSER);
  return G.runs.slice(-n).reverse().map((run,j)=>({run,gap:gap+j*13}));
}
const hunterAt=h=>{const n=G.t-h.gap;return n<0||n>=h.run.x.length?null:{x:h.run.x[n],y:h.run.y[n],n}};
function huntStep(){
  const p=G.you;
  for(const h of G.hunt){const q=hunterAt(h);if(q&&Math.abs(q.x-p.x)<.5&&Math.abs(q.y-p.y)<.7){
    G.total+=G.score; S.bats+=G.bag; done(); hook('caught',q.x,q.y); return;
  }}
}
const done=(hurt='')=>{G.res={mode:S.mode,hurt,score:G.total,loop:S.loop,bats:S.bats,run:G.run};G.st='freeze';G.hold=66};
function lap(){                               // 10 seconds are up
  if(odd().over)odd().over(true); const bonus=chase()&&!G.hurt?5*Math.min(10,S.loop):0, made=!G.hurt&&(chase()||G.score>=G.quota); G.total+=G.score+bonus; for(const k of KINDS)S.have[k]+=G.got[k]; S.bats+=G.bag;
  if(chase()&&G.hurt){done(G.hurt);hook('caught',G.you.x,G.you.y,G.hurt);return}                // one death ends a chase
  if(!made&&--S.hearts<1){done(G.hurt);hook('out',G.hurt);return}                             // a missed target or a death: one heart, never two
  if(made&&!chase())S.aim*=CLIMB;
  hook('lap',bonus,made,G.hurt); S.loop++; if(chase()){G.runs.push(G.run);if(G.runs.length>HUNTERS)G.runs.shift();scatter()}
  G.st='rewind'; G.rt=G.run.x.length-1; hook('rewind');
}
function scatter(){                           // Chase: ore you dug turns up somewhere fresh next loop, at about the same depth
  const m=[...ALL], dug=new Set(G.runs.flatMap(o=>o.ev.map(e=>e[1]))); G.moved=new Set();
  for(const [,i] of G.run.ev){
    const k=m[i], r=i/COLS|0, spots=[]; if(!'ick'.includes(k))continue;
    for(let q=Math.max(TOP+1,r-4);q<=Math.min(ROWS-2,r+4);q++)for(let c=0;c<COLS;c++){const j=q*COLS+c;if('dsh'.includes(m[j])&&!dug.has(j))spots.push(j)}
    if(spots.length){const j=spots[luck()*spots.length|0];m[i]=m[j];m[j]=k;G.moved.add(j)}
  }
  ALL=m.join('');
}
function grow(){                              // no shop: better tools and dynamite make themselves
  const H=S.have; let up=0; for(const [lvl,k,n] of [[3,'i',6],[4,'c',4]])if(S.lvl===lvl-1&&H[k]>=n){H[k]-=n;S.lvl=lvl;up=lvl}
  let made=0; while(S.tnt<5&&can(TNT)){for(const k in TNT)H[k]-=TNT[k];S.tnt++;made++}
  return[up,made];
}
const hall=(r,c)=>HALLS.some(([t,a,b])=>(r===t||r===t+1)&&c>=a&&c<=b), rock=r=>r<14?'d':r<26?'s':'h';
function pockets(g,n,roll){                   // n sealed pools of lava, spread from top to bottom
  for(let q=0;q<n;q++)for(let go=0;go<60;go++){
    const w=1+(roll()*3|0), h=1+(roll()*2|0), r=Math.floor(16+(q+roll())*25/n), c=roll()*(COLS-w+1)|0, spot=[]; let ok=r+h<43;
    for(let y=r-1;y<=r+h&&ok;y++)for(let x=c-1;x<=c+w;x++){if(x<0||x>=COLS)continue;const k=g[y*COLS+x],in2=y>=r&&y<r+h&&x>=c&&x<c+w;if(!(in2?'dsh':'dshick').includes(k))ok=false;if(in2)spot.push(y*COLS+x)}
    if(ok){for(const i of spot)g[i]='l';break}
  }
}
const SEED=166299;                           // picked so the first pocket isn't right under where you start
let homeFor='', homeMap='';
function home(){                              // the Escape mine: always the same, for the same settings
  const M=S.mine, key=[M.lava,M.caves].join(); if(homeFor===key)return homeMap;
  const g=[...MAP.join('')]; let z=SEED; const roll=()=>(z=z*16807%2147483647)/2147483647;
  if(M.caves<2){                              // fill in all of the caves, or every other one
    const seen=new Set(); let n=0;
    for(let i=TOP*COLS;i<g.length;i++){if(g[i]!=='.'||hall(i/COLS|0,i%COLS)||seen.has(i))continue;const cave=[i];seen.add(i);for(const j of cave)for(const d of [-1,1,-COLS,COLS]){const k=j+d;if(Math.abs(k%COLS-j%COLS)>1||g[k]!=='.'||hall(k/COLS|0,k%COLS)||seen.has(k))continue;seen.add(k);cave.push(k)}if(!M.caves||n++%2)for(const j of cave)g[j]=rock(j/COLS|0)}
  }
  if(M.caves>2)for(const r0 of [9,15,20,25,32,37]){const w=2+(roll()*2|0),h=2+(roll()*2|0),c0=roll()*(COLS-w+1)|0;for(let r=r0;r<r0+h;r++)for(let c=c0;c<c0+w;c++)if('dsh'.includes(g[r*COLS+c]))g[r*COLS+c]='.'}
  pockets(g,[0,1,3,6][M.lava],roll); homeFor=key; return homeMap=g.join('');
}
function makeMine(n=1){                       // map n of Endless, or the mine of a chase: same tunnels, everything else shuffled
  const g=MAP.map(r=>[...r]), M=S.mine;
  for(let r=TOP;r<ROWS-1;r++)for(let c=0;c<COLS;c++){const d=r+luck()*5-2.5;g[r][c]=hall(r,c)?'.':d<14?(luck()<.09?'s':'d'):d<26?(luck()<.1?'d':'s'):luck()<.12?'s':'h'}
  for(const [t,a,b] of HALLS)for(const c of [a+1+(luck()*1.9|0),b-1-(luck()*1.9|0)])g[t][c]=g[t+1][c]='t';
  for(const r0 of [[],[18,32],[15,18,25,32,40],[9,15,18,21,25,28,32,37,40]][M.caves]){const w=2+(luck()*2|0),h=2+(luck()*3|0),c0=luck()*(COLS-w+1)|0,top=r0+(luck()*2|0);for(let r=top;r<Math.min(top+h,ROWS-1);r++)for(let c=c0;c<c0+w;c++)if(!hall(r,c)&&(r===top||luck()>.12))g[r][c]='.'}
  const put=(k,n,a,b)=>{for(let q=0;n>0&&q<600;q++){const r=a+(luck()*(b-a+1)|0),c=luck()*COLS|0;if('dsh'.includes(g[r][c])){g[r][c]=k;n--}}};
  put('i',9,11,28);put('i',6,29,42);put('k',9,8,34);put('c',5,30,37);put('c',8,38,43);
  const flat=g.flat(); pockets(flat,chase()?[0,2,4,7][M.lava]:[0,n<3?0:n<9?1:2,n<2?0:Math.min(5,1+(n/3|0)),Math.min(8,2+(n/2|0))][M.lava],luck);
  return g.map((_,r)=>flat.slice(r*COLS,(r+1)*COLS).join(''));
}
let aside=null;                                // your Escape game, put safely aside
function enter(mode){
  if(!arcade())aside=JSON.stringify(S); if(mode!=='cave')reshape('plain');
  Object.assign(S,NEW(),{mode,mine:{...WISH[mode].mine},lvl:2,hearts:HEARTS,aim:AIM}); Object.assign(G,{total:0,runs:[],moved:null,twist:'',res:null}); if(mode==='cave'){caveIn(1+(luck()*2e9|0));return} ALL=makeMine().join('');
  fresh(); G.st='ready'; hook('ready');
}
function leave(){reshape('plain');Object.assign(S,NEW(),aside?JSON.parse(aside):{});aside=null;ALL=home();G.runs=[];G.moved=null;G.res=null;G.twist='';fresh();G.st='title'}

/* ---------- the clock ---------- */
function tick(){
  if(G.st==='ready'&&(inp.mx||inp.jump||inp.dig||inp.my&&odd().move)){G.st='run';hook('start')}
  if(G.st==='run'&&caved())caveTick();
  else if(G.st==='run'){
    step(); rivalStep(); G.t++;
    const d=G.score-G.rivalScore, s=Math.sign(d); G.lead.push(d);
    if(G.rival&&s&&s!==G.sign){if(G.sign)hook('flip',s);G.sign=s}
    const left=RUN-G.t; if(left>0&&left%60===0)hook('second',left/60);
    if(arcade()){if(G.you.y+HH>lavaAt(G.t))G.hurt='lava';huntStep();if(G.st==='run'&&(G.t>=RUN||G.hurt))lap()}
    else if(G.hurt)finish(G.hurt); else if(G.you.y+HH>lavaAt(G.t))finish('lava'); else if(G.t>=RUN)finish();
  }else if(G.st==='freeze'){
    if(caved()&&G.hurt)G.front+=.05;            // the rocks roll on over you
    if(--G.hold<=0){if(arcade()){G.st='over';hook('over',G.res)}else{G.st='rewind';G.rt=G.run.x.length-1;hook('rewind')}}
  }else if(G.st==='rewind'){
    G.rt-=arcade()?19:13; const u=Math.max(0,G.rt), o=G.run;
    for(const [a,i] of o.ev)if(a>=u&&G.grid[i]!==G.base[i]){G.grid[i]=G.base[i];hook('back',i)}
    for(const [a,i] of G.took)if(a>=u&&G.grid[i]!==G.base[i]){G.grid[i]=G.base[i];hook('back',i)}
    unpour(u); G.dmg.fill(0); G.t=u; Object.assign(G.you,{x:o.x[u],y:o.y[u],f:o.f[u],tgt:-1}); if(G.bot&&o.bx.length)Object.assign(G.bot,{x:o.bx[u],y:o.by[u],cut:-1});
    if(G.rt<=0){
      G.twist='';
      if(arcade()){const[up,made]=grow();if(G.ahead)ALL=G.ahead;twist();fresh();G.st='run';hook('start');if(up)hook('level',up);if(made)hook('made',made)}
      else{fresh();G.st=S.mode==='try'?'tried':S.mode==='lesson'?'taught':'panel';hook(G.st)}
    }
  }else if(G.st==='escape'){
    if(++G.hold>ESCAPE){G.st='end';hook('end')}
  }
}

/* ---------- between loops ---------- */
const can=c=>Object.keys(c).every(k=>S.have[k]>=c[k]);
const SHOP={
  pick:{cost:()=>PICK[S.lvl],get:()=>S.lvl++},
  portal:{cost:()=>PORTAL[S.portal],get:()=>S.portal++},
  bot:{cost:()=>BOT[S.bot],get:()=>S.bot++},
  tnt:{cost:()=>TNT,get:()=>S.tnt++},
  magnet:{cost:()=>S.magnet?null:MAGNET,get:()=>S.magnet=1},
  warp:{cost:()=>S.warp?null:WARP,get:()=>S.warp=1}};
/* what to work toward next. Anything you can pay for without touching what the next pickaxe costs comes first, then the pickaxes, because each one opens up new ore, and then the portal.
   lack is what's still missing for it. tests/advice.js checks that listening to this makes for a good game */
function nextUp(){
  const pick=PICK[S.lvl], spare=c=>c&&Object.keys(c).every(k=>S.have[k]>=c[k]+(pick?.[k]||0)), of=id=>{const cost=SHOP[id].cost()||{},lack={};for(const k in cost)if(S.have[k]<cost[k])lack[k]=cost[k]-S.have[k];return{id,cost,lack}};
  if(pick&&can(pick))return of('pick'); if(S.lvl&&spare(PORTAL[S.portal]))return of('portal'); if(S.lvl&&S.bot<BOT.length&&(!S.bot||S.lvl>1)&&S.portal<8&&spare(BOT[S.bot]))return of('bot');
  return of(S.lvl<3?'pick':'portal');
}
function buy(id){
  const c=SHOP[id].cost(); if(G.st!=='panel'||!c||!can(c))return false;
  for(const k in c)S.have[k]-=c[k];
  SHOP[id].get(); hook('buy',id);
  if(S.portal>=10){fresh();G.st='escape';G.hold=0;hook('escape')}
  return true;
}
function surprise(){                          // which one turns up this loop, if any
  if(S.loop<3)return'';
  const W=wish(), a=W.big, b=W.small, r=Math.random()*(S.loop===3?a+b:1), big=r<a; if(r>=a+b)return'';                     // loop 3 always brings the first one
  let o=Object.keys(TWIST).filter(k=>!W.off.has(k)&&fits(k,S.mode)&&!!TWIST[k].big===big&&(!TWIST[k].ok||TWIST[k].ok()));
  const q=Math.random(), mood=q<.4?'good':q<.8?'bad':undefined, same=o.filter(k=>TWIST[k].mood===mood); if(same.length)o=same;       // good and bad come up equally often, however many of each are switched on
  const unseen=o.filter(k=>!S.seen.includes(k)); if(unseen.length)o=unseen; return o.length?o[Math.random()*o.length|0]:'';
}
function twist(){G.twist=G.force!=null?G.force:surprise();if(G.twist){S.seen.push(G.twist);if(S.seen.length>14)S.seen.shift()}}
function next(){
  if(G.st!=='panel'&&G.st!=='title')return;
  S.pace[S.loop]=S.portal;                                                 // how far the portal was when each loop began: your best game's pace is what you race
  if(S.loop===1&&G.st==='title'){S.mine={...WISH.escape.mine};ALL=home()}        // a new game starts with what the settings say now
  twist(); fresh(); G.st='ready'; hook('ready');
}
function restart(){Object.assign(S,NEW());ALL=home();G.res=null;G.twist='';fresh();G.st='title'}
/* the normal mine is one screen wide and 45 rows deep. Cave-in plays in a strip that's hundreds of blocks long */
const MINESIZE={plain:[COLS,ROWS,TOP]}; let mineShape='plain';
function reshape(to){if(to===mineShape)return;const was=mineShape;mineShape=to;[COLS,ROWS,TOP]=MINESIZE[to];LW2=COLS*Q;LH2=ROWS*Q;if(typeof refit==='function')refit(was,to)}
ALL=home(); fresh();
