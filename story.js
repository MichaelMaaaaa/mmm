/* Me, Myself & Mine: the story.
   Three short films, played by the game's own miners in the game's own mine. One runs before your first game of every mode, and
   you can watch it again from the instructions. Every sentence is a scene of its own, and it waits for you to tap. */
const CAVE=37;                                 // the top row of the cave where the clock stands
let reel=null;                                 // the film that's running: which one, how far it is, and what to put back afterwards
const standOn=r=>(r-HH)*U, aimAt=y=>y-(view.H-166)/10;                 // where a body is when its feet are on row r; the camera that puts y in the middle of the picture
/* the camera: how close, and which spot is in the middle of the picture (across in art units, down in rows). keys: [moment, close, across, down], with a smooth move from each to the next */
const keys2=(K,t)=>{let n=0;while(n<K.length-2&&t>=K[n+1][0])n++;const a=K[n],b=K[n+1],u=ease(clamp((t-a[0])/Math.max(1,b[0]-a[0]),0,1));return[a[1]===b[1]?crispZoom(a[1]):lerp(crispZoom(a[1]),crispZoom(b[1]),u),lerp(a[2],b[2],u),lerp(a[3],b[3],u)]};
const crispZoom=z=>{const s=scale*LP/R;return Math.max(1,Math.round(z*s)/s)}, lens=()=>{const [z,x]=reel.lens;return[z,clamp(x,AW/2/z,AW-AW/2/z),(view.H-166)/2]};          // while it holds still, pixels stay whole
const onScreen=(x,y)=>{const [z,cx,m]=lens();return[360+(x-cx)*LP*z,m+((y-view.cam)*LP-m)*z]};
function filmStrip(shake){                     // the world, as close as the camera is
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
  const film=FILMS[id], open=SCREENS.filter(n=>!$(n).hidden); for(const n of open)$(n).hidden=true;
  reel={id,film,then,open,t:0,k:0,said:0,idle:0,clock:0,quick:false,was:{G:{...G},cam:view.cam},gate:0,swirl:1,day:.3,cam:0,lens:[1,AW/2],cut:-99,full:false,big:[],food:[],fx:{get day(){return reel.day},lamps:o=>film.lamps?.(o,reel.t),glow:g=>film.glow?.(g,reel.t)}};
  Object.assign(G,{st:'story',grid:film.mine(),dmg:new Float32Array(COLS*ROWS),rival:null,hunt:[],bats:[],drips:[],bombs:[],bot:null,army:null,opens:[],lava:null,moved:null,twist:'',t:0,
    you:{x:4.5,y:TOP-HH,vx:0,vy:0,f:1,ground:true,coyote:0,walk:0,aim:[1,0],tgt:-1,swing:0,nag:-99,eek:-99}});
  falls=[]; bubble=null; confetti=[]; wipe=0; view.streak=view.edge=0; sweep(); letGo(); touchAll(); film.play(0); focus(0); view.cam=reel.cam; id==='chase'?ac&&eject(.6):rest();
}
const sweep=()=>{bits=[];pops=[];waves=[];flares=[];rifts=[];view.shake=0}, sceneEnd=()=>{const L=reel.film.lines;return reel.k+1<L.length?L[reel.k+1][0]:reel.film.end};
const chime=(k,n)=>{if(!reel.quick)hear('tale',k,n)};       // a sound, unless we're only catching up
function endReel(){
  const {was,then,open}=reel; reel=null; for(const k in G)if(!(k in was.G))delete G[k]; Object.assign(G,was.G); sweep(); view.cam=was.cam; touchAll(); for(const n of open)$(n).hidden=false; rest(); then();
}
function step3(){const t=++reel.t;reel.film.play(t);for(const f of reel.food)f.t++}
function reelTick(){                           // a scene plays to its end and then waits
  reel.clock++; reel.said++; artTick(); for(const b of reel.big){b.x+=b.vx;b.y+=b.vy;b.a+=b.va;b.vx*=.94;b.vy*=.94;b.va*=.96}
  if(reel.t<sceneEnd()-1)step3();else{reel.idle++;reel.film.linger?.(reel.k,reel.idle)} focus(reel.t); view.cam=reel.cam;
}
const spelled=()=>reel.said*1.3>=reel.film.lines[reel.k][1].length;
function tapReel(x,y){                         // a tap shows the whole sentence first, and then goes on. The corner skips the rest
  if(!reel||reel.clock<24)return; if(x>470&&y<110){endReel();return} if(!spelled()){reel.said=999;return}
  const end=sceneEnd(); reel.quick=true; while(reel.t<end-1)step3(); reel.quick=false; sweep(); if(reel.k+1>=reel.film.lines.length){endReel();return}
  reel.k++; reel.said=reel.idle=0; step3(); focus(reel.t); view.cam=reel.cam;
}
function focus(t){const [z,x,y]=reel.film.lens(t);reel.lens=[z,x];reel.cam=aimAt(y*U)}
/* before your first game of a mode comes its film, and then the game itself */
const meet=(mode,go)=>{if(seenReels.has(mode))return go();wake();playReel(mode,()=>{seenReels.add(mode);try{localStorage.setItem('ten-second-mine-seen',JSON.stringify([...seenReels]))}catch{}go()})};

/* ---------- the actors ---------- */
const actor=(g,x,y,o)=>{under(g,x,y+HH*U-.2,6.2,o.alpha??1);miner(g,x,y,{set:'you',f:1,lvl:4,pose:'idle',swing:0,ang:0,...o})};
const lead=(x,y,f=1)=>{const p=G.you;p.x=x/U;p.y=y/U;p.f=f};              // the lamp on your helmet follows you
const breathe=(n=0)=>{const t=view.clock+n;return t%150<7?'blink':t%96<48?'idle':'idle2'}, hop=(t,a,n=1,h=9)=>{const u=(t-a)/22;return u>0&&u<n?Math.abs(Math.sin(u*Math.PI))*h:0};
const glint=(x,y,n,c)=>stars(x,y,n,c,2);

const FILMS={
  /* you find a clock, you break time, and now there are two of you */
  escape:{
    end:620, lines:[[0,'Deep down, you find a strange crystal clock.'],[170,'You hit it. Time breaks.'],[264,'Now it snaps back every 10 seconds.'],[376,'And a past you stays behind. It wants the ore too.'],[488,'Only the portal can get you out. Build it!']],
    says:[[84,160,'you','Mine!'],[396,440,'ghost','Mine!'],[444,484,'you','No, mine!']],
    mutter:(k,n)=>k===3?n%180<20?null:n%180<95?['ghost',n%360<180?'No, mine!':'Mine! Mine!',1]:n%180<105?null:['you',n%360<180?'Mine!':'MINE!',1]:null,       // they can go on like this for hours
    mine:()=>bareMine((put,open)=>{open(TOP,CAVE-2,3,3);open(CAVE,CAVE+3,1,7);put('c',[CAVE+4,1],[CAVE+4,7],[CAVE+1,0],[CAVE-1,6],[CAVE+3,8]);put('i',[CAVE-1,1],[CAVE+5,4],[CAVE+2,8]);put('k',[CAVE-2,5],[CAVE,8]);put('s',[8,1]);put('k',[9,6]);put('i',[11,8])}),
    lens:t=>keys2([[0,1.7,76,CAVE+2.2],[226,1.7,76,CAVE+2.2],[240,1,72,CAVE+2.1],[264,1,72,CAVE+2.1],[350,1,72,4],[374,1.7,73,4.6],[486,1.7,73,4.6],[512,1.2,72,3.9],[600,1.2,72,3.9]],t),
    where(t){                                  // where you are, how you look and which way you face
      const F=standOn(CAVE+4), X=3.5*U; if(t<14)return{x:X,y:standOn(CAVE-1),dig:true,ang:Math.PI/2,swing:t+3}; if(t<34)return{x:X,y:standOn(CAVE-1)+80*((t-14)/20)**2,pose:'fall'};
      if(t<170){const u=part(t,124,152),x=X+11*u;return{x,y:F-hop(t,84,3),pose:hop(t,84,3)>1?'jump':u>0&&u<1?gait(x):breathe()}}
      if(t<226)return{x:X+11,y:F,dig:true,ang:-.32,swing:t-172}; if(t<264){const u=part(t,226,262);return{x:X+11-13*ease(u),y:F-Math.sin(Math.min(1,u*1.2)*Math.PI*.6)*20,pose:'eek',f:1}}
      if(t<352){const u=ease(part(t,264,350));return{x:lerp(X-2,X,Math.min(1,u*3)),y:lerp(F-19,standOn(TOP),u),pose:'fall',f:1}}
      return{x:X,y:standOn(TOP)-hop(t,446,2)-hop(t,570,1,6),pose:hop(t,446,2)>1||hop(t,570)>1?'jump':breathe()};
    },
    play(t){
      const o=this.where(t); lead(o.x,o.y); reel.day=t<350?lerp(1.02,.06,part(t,286,350)):lerp(.06,.3,part(t,350,600));
      reel.gate=t<492?0:Math.min(10,1+Math.floor((t-492)/7)); reel.swirl=ease(part(t,562,592)); const cx=6.1*U, cy=(CAVE+4)*U-19;
      if(t<14)G.dmg[(CAVE-1)*COLS+3]=t/14*7; if(t===14){unblock(CAVE-1,3,'h',12);puff(56,(CAVE-1)*U+8,6);chime('drop')} if(t===34){puff(o.x,(CAVE+4)*U,9);view.shake=2;chime('land')} if(t===84)chime('mine');
      if(t<226&&t%46===30)glint(cx+rnd1(12),cy+rnd1(12),3,'#d9fffb');
      if(t>=172&&t<226&&(t-172)%10===4){const n=(t-176)/10;glint(cx-14,cy+4,7,'#a6fff0');for(let q=0;q<3;q++)bit(cx-12,cy+rnd1(5),-Math.random()*1.4,-Math.random()*1.4,30,'c',2+q%2,'chip');view.shake=2;chime('tap',n)}
      if(t===226){                             // the clock breaks, and time with it
        for(let n=0;n<13;n++){const a=n/13*TAU+.3,v=1.5+hash(n,5,73)*2.4;reel.big.push({x:cx+Math.cos(a)*8,y:cy+Math.sin(a)*10,vx:Math.cos(a)*v,vy:Math.sin(a)*v-.5,a:a+1.57,va:rnd1(.18),n:n%4===3?3:n%3})}
        stars(cx,cy,60,'#d9fffb',3.4); wave(cx,cy,'#ffffff',74,34); wave(cx,cy,'#6fe6ff',110,48); wave(cx,cy,'#ffd84d',52,28); flare(cx,cy,[.5,1,.98],2.2,70,14); view.shake=9; reel.cut=t; chime('break');
      }
      if(t===264)chime('back'); if(t>=264&&t<350){if(t%2)bit(o.x+rnd1(7),o.y+rnd1(8),0,1.4,18,t%4===1?'#aef3ff':'#ffffff',1,'spark')}
      if(t===351){for(let r=TOP;r<CAVE+4;r++)for(let c=0;c<COLS;c++)if(G.grid[r*COLS+c]==='.')G.grid[r*COLS+c]=r<14?'d':r<26?'s':'h';touchAll();puff(o.x,TOP*U,6)}
      if(t===380){wave(5.7*U,GATE[1]+27,'#6fe6ff',26,26);wave(5.7*U,GATE[1]+27,'#ffffff',15,18);flare(5.7*U,GATE[1]+27,[.42,.85,1],1.2,34);glint(5.7*U,GATE[1]+27,20,'#aef3ff');chime('echo')} if(t===396)chime('his'); if(t===444)chime('no');
      if(t>=492&&t<562&&(t-492)%7===0){const n=(t-492)/7,[x,y]=pieceAt(n);glint(x,y,8,'#d9fffb');wave(x,y,'#7df0dc',15,16);chime('stone',n)} if(t===562){flare(GATE[0],GATE[1],[.5,1,.95],1.8,60,10);wave(GATE[0],GATE[1],'#d9fffb',60,34);chime('open')}
    },
    act(g,t){
      const o=this.where(t); if(t<226)clockAt(g,6.1*U,(CAVE+4)*U,reel.clock,t<176?0:Math.min(6,1+Math.floor((t-176)/10))); else if(t<352)for(const b of reel.big){g.save();g.globalAlpha=1-part(t,300,350);g.translate(fine(b.x),fine(b.y));g.rotate(b.a);g.drawImage(RUBBLE[b.n],-8,-8);g.restore()}
      if(t>378){const u=part(t,380,396);actor(g,5.7*U,standOn(TOP)-hop(t,398,2)-hop(t,574,1,6),{set:'ghost',f:-1,alpha:.9*u,lvl:3,pose:hop(t,398,2)>1||hop(t,574)>1?'jump':breathe(40)})}
      if(t>=264&&t<350)for(const q of [9,6,3]){const e=this.where(t-q);miner(g,e.x,e.y,{set:'ghost',pose:'fall',f:1,lvl:0,swing:0,alpha:.32-q*.025})} actor(g,o.x,o.y,o);
    },
    lamps(o,t){if(t<226)o.push([6.1*U,(CAVE+4)*U-19,[.42,1,.95],1.02+Math.sin(t*.1)*.06]);if(t>380)o.push([5.7*U,standOn(TOP),[.42,.85,1],.7])},
    spot(who,t){return who==='ghost'?[5.7*U,standOn(TOP)-hop(t,398,2)]:[this.where(t).x,this.where(t).y]}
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
  const t=reel.t, film=reel.film, y=view.H-236; if(reel.id==='escape'&&t>=264&&t<350){box(0,84,720,y-84,'rgba(70,170,225,.26)');for(const x of [318,402]){ctx.fillStyle=INK;arrow(x,view.H*.2,-1,46);ctx.fillStyle=CREAM;arrow(x,view.H*.2,-1,34)}}
  film.over?.(t); const c=t-reel.cut; if(!CALM&&c>=0&&c<9&&!reel.idle){ctx.globalAlpha=[.9,.9,.6,.6,.4,.4,.2,.2,.1][c];box(0,0,720,view.H,film.flash?.(t)||'#e9fcff');ctx.globalAlpha=1}
  const talk=(who,s,k)=>{const q=film.spot(who,t);if(!q)return;const [X,Y]=q[0]===null?q.slice(1):onScreen(...q);balloon(s,X,Y,who,k)};
  for(const [a,b,who,s] of film.says)if(t>=a&&t<b)talk(who,s,Math.min(1,(t-a)/5+.3)*Math.min(1,(b-t)/5+.2)); if(reel.idle){const m=film.mutter?.(reel.k,reel.idle);if(m)talk(...m)}
  for(const p of pops){const [X,Y]=onScreen(p.x,p.y);ctx.globalAlpha=Math.min(1,p.l/12);text(p.s,X,Y,p.size,p.c);ctx.globalAlpha=1}
  box(0,0,720,84,INK); box(0,y-14,720,view.H,INK); plate(26,y+4,668,176,'#2b1b33'); ctx.font=fontOf(58); let left=Math.floor(reel.said*1.3); const rows=wrapped(film.lines[reel.k][1],612);
  rows.forEach((r,n)=>{text(r.slice(0,Math.max(0,left)),56,y+(rows.length>1?78:108)+n*66,58,CREAM,'left','',0);left-=r.length+1});
  if(spelled()&&(view.clock%50<32||CALM)){text('Tap',622,view.H-18,40,GOLD,'right','',0);ctx.fillStyle=GOLD;const d=LP/R;for(let i=0;i<5;i++)ctx.fillRect(onGrid(650-(5-i)*d),onGrid(view.H-40+i*d),(5-i)*2*d,d)}
  if(reel.clock>24)text('Skip intro',692,56,38,'#dccbd5','right','',0);
}
