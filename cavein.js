/* Me, Myself & Mine: the rules of Cave-in.
   A long mine that scrolls sideways. Everything behind you comes down, faster and faster, and how far you get is your score.
   Your best run in this mine is a little ahead of you: it does exactly what you did, so it digs the way for you, but the ore it took is gone.
   You keep your pickaxe from one try to the next. Simulated players then get further almost every time (tests/cavein.js, again). */
MINESIZE.strip=[516,22,-99];                   // 500 blocks to run, 22 rows, and no sky
const CAVEIN={x0:5,y0:12,top:3,low:18,lead:9.5,wait:80,ahead:220};           // where you start, the rows you can dig in, the most the rocks can be behind you, how long they wait, and how much earlier past you set off
const rockSpeed=n=>{const s=Math.max(0,n)/60;return Math.min(6.4,1.2+.022*s+.00016*s*s)};        // blocks a second, n steps after they start to fall
const diceOf=seed=>{let s=seed%2147483646+1;return()=>(s=s*16807%2147483647)/2147483647};

/* the same seed always makes the same mine. Dirt at the top is quick to dig and poor, hard rock at the bottom is slow and rich */
function stripMine(seed){
  const rnd=diceOf(seed), [W,H]=MINESIZE.strip, pick=(a,b)=>a+(rnd()*(b-a+1)|0), fit2=(v,a,b)=>Math.max(a,Math.min(b,v)), g=Array.from({length:H},()=>Array(W).fill('b')), pa=rnd()*9, pb=rnd()*9, many=S.mine.caves;
  const rockOf=(r,c)=>{const d=r+Math.sin(c*.11+pa)*1.1+Math.sin(c*.043+pb)*1.7;return d<8?'d':d<13.6?'s':'h'}, inside2=(r,c)=>r>=CAVEIN.top&&r<=CAVEIN.low&&c>=0&&c<W;
  for(let r=CAVEIN.top;r<=CAVEIN.low;r++)for(let c=0;c<W;c++){const k=rockOf(r,c);g[r][c]=rnd()<.05?k==='s'?'d':'s':k}
  const open=(r,c)=>{if(inside2(r,c))g[r][c]='.'};
  /* two roads, one above the other, with walls across them */
  const roads=[[7,5,9],[15,12,17]].map(([y0,lo,hi],n)=>{
    const at=[]; let y=y0, c=8+n*3, gap=false; while(c<W-10){
      const far=c/W; if(gap){const len=pick(2,3)+(rnd()<.35+far*.5?1:0)+[2,1,0,-1][many];for(let q=0;q<len;q++)at[c++]=0;y=fit2(y+pick(-1,1),lo,hi)}
      else{const len=pick(5,11)+[-2,-1,0,3][many], tall=rnd()<.3?4:rnd()<.5?3:2;for(let q=0;q<len&&c<W-10;q++,c++){if(rnd()<.2)y=fit2(y+(rnd()<.5?-1:1),lo,hi);for(let r=y-tall+1;r<=y;r++)open(r,c);at[c]=y}}
      gap=!gap;
    } return at;
  });
  for(let c=20;c<W-16;c+=pick(13,25)){const w=pick(1,2),a=roads[0][c]||7,b=roads[1][c]||15;for(let q=0;q<w;q++)for(let r=a;r<=b;r++)open(r,c+q)}           // shafts from one road to the other
  for(let c=34;c<W-30;c+=pick(38,70)){const r0=pick(9,11),w=pick(5,8);for(let r=r0-2;r<=r0+2;r++)for(let q=0;q<w;q++)if(((r-r0)/2.6)**2+((q-w/2+.5)/(w/2+.3))**2<1+rnd()*.25)open(r,c+q)}        // a big cave now and then
  for(let c=0;c<9;c++)for(let r=CAVEIN.y0-3;r<=CAVEIN.y0;r++)open(r,c); for(let c=W-11;c<W;c++)for(let r=6;r<=CAVEIN.y0;r++)open(r,c);                            // the first room and the last one
  /* ore sits close to the roads */
  const put=(k,from,every,size,lane)=>{for(let c=from;c<W-14;c+=Math.max(3,every*(.6+rnd()*.8))){
    const x=c|0, n=rnd()<lane?1:0, y=roads[n][x]||roads[n][x+1]||roads[n][x-1]||(n?15:7); let r=y+(rnd()<.55?1:-pick(2,3)), q=x; for(let m=pick(1,size),go=0;m>0&&go<12;go++){if(inside2(r,q)&&'dsh'.includes(g[r][q])){g[r][q]=k;m--}if(rnd()<.6)q++;else r=fit2(r+(rnd()<.5?-1:1),CAVEIN.top,CAVEIN.low)}
  }};
  put('i',14,11,3,.6); put('k',18,17,3,.5); put('c',60,15,2,.85);
  return g.map(r=>r.join('')).join('');
}

function stripDrips(){                         // dripstone over the open stretches, always in the same places of the same mine
  const rnd=diceOf(S.seed+7), out=[], every=[0,36,20,10][S.mine.drips]; if(!every)return out;
  for(let c=26+rnd()*every;c<COLS-16;c+=every*(.6+rnd()*.8)){const x=c|0, o=[];for(let r=CAVEIN.top+1;r<CAVEIN.low-1;r++)if(G.grid[r*COLS+x]==='.'&&solid(x,r-1)&&G.grid[(r+1)*COLS+x]==='.'&&G.grid[(r+2)*COLS+x]==='.')o.push(r);if(o.length){const r=o[rnd()*o.length|0];out.push({c:x,r,y:r,vy:0,st:'hang',t:0})}}
  return out;
}

/* ---------- playing ---------- */
function caveIn(seed,best=null){               // a new mine, or the same one again with your best run in it
  reshape('strip'); S.seed=seed; ALL=stripMine(seed); S.best=best; G.twist=''; fresh(); headStart(); if(best)trail(true); G.st='ready'; hook('ready');
}
/* the same mine again. The pickaxe is yours to keep, or else following past you would make every try weaker */
const againHere=()=>{const keep={seed:S.seed,best:S.best,reached:S.reached,loop:S.loop+1,lvl:S.lvl};Object.assign(S,NEW(),{mode:'cave',mine:{...WISH.cave.mine}},keep);G.res=null;caveIn(keep.seed,keep.best)};
/* past you sets off earlier, but never so much that you can't see it when you start. Whatever is missing, the rocks wait longer */
const headStart=()=>{const r=G.rival;let n=r?Math.min(CAVEIN.ahead,r.x.length-1):0;while(n>40&&r.x[n]>CAVEIN.x0+9.4)n--;G.head=n;G.wait=CAVEIN.wait+(r?CAVEIN.ahead-n:0)};
function trail(quiet){                         // past you: its tunnels open up, and the ore it took is gone
  const r=G.rival, now9=G.t+G.head; if(!r)return; let got=null, hey=null;
  while(G.ri<r.ev.length&&r.ev[G.ri][0]<=now9){const i=r.ev[G.ri++][1],k=G.grid[i],ore='ick'.includes(G.base[i]);if(!K[k]||k==='b'){if(ore&&G.marks.has(i)&&G.run.ev.some(e=>e[1]===i))hey=[i,G.base[i]];continue} G.grid[i]='.';if(ore&&'ick'.includes(k)){got=got||{tiles:[],k,v:0};got.tiles.push(i);got.v+=K[k].v}else if(!quiet)hook('oldig',i,k)}
  while(r.fx&&G.fi<r.fx.length&&r.fx[G.fi][0]<=now9){const[,x,y]=r.fx[G.fi++];hook('oldboom',x,y)}
  if(got&&!quiet)hook('taken',got.tiles,got.k,got.v); if(hey)hook('hey',...hey);
  const end=r.x.length-1; G.gt=Math.min(end,now9); if(G.gt===end&&!G.lost){G.lost=true;if(!quiet)hook('asfar',r.x[end],r.y[end])}              // this is as far as it got
}
function caveTick(){
  step(); trail(); G.t++; const p=G.you; let any=0;
  for(const k of KINDS)if(G.got[k]){S.have[k]+=G.got[k];G.got[k]=0;any=1} if(any){const[up,made]=grow();if(up)hook('level',up);if(made)hook('made',made)}             // ore turns into better tools on the spot
  if(G.t>G.wait){if(G.t===G.wait+1)hook('falling');G.front+=rockSpeed(G.t-G.wait)*DT} G.front=Math.max(G.front,p.x-CAVEIN.lead);
  if(G.t%RUN===0)hook('oncemore'); const near=p.x-G.front; if(G.t>G.wait&&near<5.5&&G.t%(near<2.5?17:27)===0)hook('grumble',Math.max(0,1-near/5.5));
  const m=Math.max(0,Math.floor(p.x-CAVEIN.x0)); if(m>G.far){G.far=m;if(m%50===0)hook('mile',m);if(S.reached&&m===S.reached+1)hook('further',m)}
  if(p.x>COLS-5){over9('');return} if(G.hurt||G.front>p.x-.35)over9(G.hurt||'cave');
}
function over9(hurt){                          // buried, or out at the far end
  const was=S.reached||0, better=G.far>was; G.hurt=hurt; G.res={mode:'cave',hurt,score:G.far,past:was,better,loop:S.loop,bats:0,run:G.run,stole:G.stole}; if(better){S.best=G.run;S.reached=G.far}
  G.st='freeze'; G.hold=hurt?84:110; hook(hurt?'buried':'outside',p9().x,p9().y,hurt);
}
const p9=()=>G.you;
