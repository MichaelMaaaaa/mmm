/* Me, Myself & Mine: the surprises. Each one changes a single loop.
   big    it changes how you have to play. The others are a bonus, or just for fun
   boost  it makes you stronger than usual, so the run you make comes back to race you only once
   mood   good if it helps you, bad if it works against you; without one it can go either way, or it only looks different
   ok     when it may turn up
   Past you is never changed by any of them: it always does exactly what you did. */

/* ---------- tools for making surprises ---------- */
const plain=k=>'dsh'.includes(k), rockAt=r=>r<14?'d':r<26?'s':'h', edgeTo=(v,m)=>Math.max(-m,Math.min(m,v)), rowOf=i=>i/COLS|0;
const patch=(i,k)=>{if(G.grid[i]===k)return;G.took.push([G.t,i]);G.grid[i]=k;G.dmg[i]=0;hook('patch',i)};             // change the mine in the middle of a loop; it goes back when time does
const inside=(i,m=0)=>{const p=G.you,c=i%COLS,r=rowOf(i);return c+1>p.x-HW-m&&c<p.x+HW+m&&r+1>p.y-HH-m&&r<p.y+HH+m};     // does this block touch you?
const pastSpot=()=>{const r=G.rival,n=r?Math.min(G.gt,r.x.length-1):0;return r?[r.x[n],r.y[n]]:null};
/* some surprises are about past you, who isn't there in Endless and Chase */
const ALONE=['mirror','dark','grudge','pals','crowd','thief','stakes'], fits=(k,mode)=>mode!=='endless'&&mode!=='chase'||!ALONE.includes(k);
const anyOf=a=>a[luck()*a.length|0], hasPast=()=>!!S.best;
const WATER=9;                                // the flooded mine is under water from this row down
const roofAt=n=>G.twist!=='slide'||n<50?-9:-1+(n-50)/550*[13,18,27,35,43][S.lvl];                                    // the row the rockslide has reached

Object.assign(TWIST,{
/* ---------- game changing ---------- */
  lava:{mood:'bad',big:1,name:'Rising lava',line:'Touch it and you lose the loop',ok:()=>S.lvl>1},
  mirror:{mood:'bad',big:1,name:'Mirror mine',line:'Left is right and right is left',ok:hasPast},
  upside:{mood:'bad',big:1,name:'Upside down',line:'The whole mine is on its head'},
  dark:{mood:'bad',big:1,name:'Lights out',line:'Only the ore past you wants still glows',ok:hasPast},
  moon:{big:1,name:'Moon gravity',line:'Jump high, fall slowly',phys:{grav:.28,fall:.45,jump:.8}},
  flood:{big:1,name:'Flooded mine',line:'Swim! You can hold your breath for 10 seconds',
    move(p){
      if(p.y<WATER)return false;
      const a=44*DT, up=inp.jump||inp.my<-.3?-6.8:inp.my>.3?8.5:5; p.vx+=edgeTo(inp.mx*SPEED*.85-p.vx,a); lineUp(p,inp.mx); p.vy+=edgeTo(up-p.vy,a);      // you sink, unless you push up
      if(inp.mx&&!inp.dig)p.f=inp.mx>0?1:-1; moveX(p,p.vx*DT); moveY(p,p.vy*DT); return true;
    }},
  ghost:{mood:'good',big:1,boost:1,nodig:1,name:'Ghost shift',line:'Float through rock and touch ore to take it',
    move(p){
      let x=inp.mx, y=inp.my||(inp.jump?-1:0); if(inp.px!=null){x=inp.px-p.x;y=inp.py-p.y;if(Math.hypot(x,y)<.4)x=y=0}else if(inp.dig)[x,y]=p.aim;
      const d=Math.max(1,Math.hypot(x,y)), a=60*DT; p.vx+=edgeTo(x/d*7.4-p.vx,a); p.vy+=edgeTo(y/d*7.4-p.vy,a); if(Math.abs(p.vx)>.5)p.f=p.vx>0?1:-1;
      p.x=Math.max(.4,Math.min(COLS-.4,p.x+p.vx*DT)); p.y=Math.max(TOP-3,Math.min(ROWS-1-HH,p.y+p.vy*DT)); p.ground=false; return true;
    },
    each(p){for(let r=Math.floor(p.y)-1;r<=p.y+1;r++)for(let c=Math.floor(p.x)-1;c<=p.x+1;c++){const i=r*COLS+c,k=G.grid[i];if(c>=0&&c<COLS&&r>=0&&'wtickq'.includes(k)&&!(NEEDS[k]>S.lvl)&&Math.hypot(c+.5-p.x,r+.5-p.y)<.95)hit(i,speed(k)*1.3)}}},
  slide:{mood:'bad',big:1,name:'Rockslide',line:'The roof is coming down. Keep going!',each(p){if(p.y-HH<roofAt(G.t))G.hurt='slide'}},
  squeeze:{mood:'bad',big:1,name:'The squeeze',line:'The walls are closing in',
    each(p){
      const n=[0,150,300,450].indexOf(G.t); if(n<1)return;
      for(let r=TOP;r<ROWS-1;r++)for(const c of [n-1,COLS-n])patch(r*COLS+c,'b');
      const a=n+HW+.01, b=COLS-n-HW-.01; if(p.y>TOP&&(p.x<a||p.x>b)){p.x=p.x<a?a:b;p.vx=0;for(let r=Math.floor(p.y-HH);r<=Math.floor(p.y+HH-1e-3);r++){const i=r*COLS+Math.floor(p.x);if(r>=TOP&&r<ROWS-1&&solid(Math.floor(p.x),r))patch(i,'.')}}
      hook('squeeze',n);
    }},
  meteor:{mood:'bad',big:1,name:'Meteor shower',line:'A red light means run',begin(){G.rocks=[]},
    each(p){
      if([40,150,260,370,480].includes(G.t)){const c=luck()<.45?Math.max(0,Math.min(COLS-1,Math.floor(p.x)+(luck()*3|0)-1)):luck()*COLS|0;G.rocks.push({c,t:62,y:-7,n:0});hook('aim',c)}
      for(const m of G.rocks){
        if(m.t>0){if(--m.t===0)hook('meteor',m.c);continue}
        for(let q=0;q<3&&!m.gone;q++){
          m.y+=.3; const r=Math.floor(m.y+.5), i=r*COLS+m.c; if(Math.abs(m.c+.5-p.x)<.8&&Math.abs(m.y-p.y)<.9)G.hurt='meteor';
          if(r>=TOP&&solid(m.c,r)){
            if(m.n++<9&&G.grid[i]!=='b'){patch(i,'.');continue}
            m.gone=true; for(const d of [-1,1]){const j=i-COLS+d;if(m.c+d>=0&&m.c+d<COLS&&plain(G.grid[j]))patch(j,S.lvl>2&&luck()<.4?'c':S.lvl>1?'i':'k')} hook('crash',m.c+.5,r);          // it leaves a little treasure behind
          }
        }
      }
      G.rocks=G.rocks.filter(m=>!m.gone);
    }},
  worm:{mood:'bad',big:1,name:'Giant worm',line:'It digs tunnels. Do not touch it',begin(){G.worm=null},
    each(p){
      if([90,330].includes(G.t)){G.worm={r:Math.max(TOP+2,Math.min(ROWS-4,Math.floor(p.y)+2+(luck()*4|0))),dir:luck()<.5?1:-1,t:-60};hook('rumble',G.worm.r)}
      const w=G.worm; if(!w)return; if(++w.t<0)return; if(!w.t)hook('worm',w.r);
      const x=w.dir>0?-1+w.t*.24:COLS+1-w.t*.24, c=Math.floor(x); w.x=x; if(c>=0&&c<COLS)for(const r of [w.r,w.r+1])if(solid(c,r))patch(r*COLS+c,'.');
      for(let k=0;k<6;k++)if(Math.abs(x-w.dir*k*.9-p.x)<.85&&p.y>w.r-.25&&p.y<w.r+2.25)G.hurt='worm';
      if(w.t>66)G.worm=null;
    }},
  grudge:{mood:'bad',big:1,name:'Past you is angry',line:'One touch and the loop is over',ok:hasPast,delay:60,each(p){const q=pastSpot();if(q&&G.t>66&&Math.abs(q[0]-p.x)<.5&&Math.abs(q[1]-p.y)<.7)G.hurt='grudge'}},
  pals:{mood:'good',big:1,name:'Best friends',line:'Stay close to past you for points',ok:hasPast,begin(){G.near=0},each(p){const q=pastSpot();if(q&&G.t>30&&Math.hypot(q[0]-p.x,q[1]-p.y)<1.9&&++G.near%12===0){G.score++;hook('pal',(q[0]+p.x)/2,(q[1]+p.y)/2)}}},
  crowd:{mood:'bad',big:1,name:'Crowded mine',line:'Your last three runs all turned up',ok:()=>hasPast()&&G.old.filter(o=>o!==S.best).length>1,
    begin(){G.crowd=G.old.filter(o=>o!==S.best).slice(-2).map(run=>({run,at:0}))},
    each(){for(const o of G.crowd)while(o.at<o.run.ev.length&&o.run.ev[o.at][0]<=G.t){const i=o.run.ev[o.at++][1],k=G.base[i];if(ORE.includes(k)&&G.grid[i]===k){patch(i,'.');hook('grab',i,k)}}}},
  shuffle:{big:1,name:'Mixed-up mine',line:'Every ore has swapped places',mine(g){const at=[];g.forEach((k,i)=>{if('ick'.includes(k))at.push(i)});for(let n=at.length-1;n>0;n--){const m=luck()*(n+1)|0;[g[at[n]],g[at[m]]]=[g[at[m]],g[at[n]]]}}},
  camo:{mood:'bad',big:1,name:'Hidden ore',line:'Ore looks like plain rock until you get close'},
  slip:{mood:'bad',big:1,name:'Time slip',line:'At 5 seconds you are back at the top',each(p){if(G.t===300){hook('slip',p.x,p.y);Object.assign(p,{x:4.5,y:TOP-HH,vx:0,vy:0,ground:true})}}},
  lift:{mood:'good',big:1,boost:1,name:'Express elevator',line:'You start halfway down',
    begin(p){const[r,a,b]=HALLS[[0,0,1,2,2][S.lvl]],o=[];for(let c=a;c<=b;c++)if(G.grid[(r+1)*COLS+c]==='.'&&solid(c,r+2)&&!G.drips.some(d=>Math.abs(d.c-c)<2))o.push(c);const c=o.length?anyOf(o):a+1;Object.assign(p,{x:c+.5,y:r+2-HH});G.lift=[c+.5,r]}},
  hole:{mood:'good',big:1,boost:1,name:'Wormhole',line:'Jump in up here, come out down there',
    mine(g){G.mouth=luck()<.5?2:6;g[7*COLS+G.mouth]=g[8*COLS+G.mouth]='.'},
    begin(){const[r,a,b]=HALLS[[1,1,2,3,3][S.lvl]],o=[];for(let c=a;c<=b;c++)if(G.grid[(r+1)*COLS+c]==='.'&&solid(c,r+2))o.push(c);G.holes=[[G.mouth+.5,8.4],[(o.length?anyOf(o):a+1)+.5,r+1.4]];G.cool=0},
    each(p){if(G.cool>0){G.cool--;return}for(const n of [0,1]){const a=G.holes[n],b=G.holes[1-n];if(Math.hypot(a[0]-p.x,a[1]-p.y)<.8){hook('warp',p.x,p.y,b[0],b[1]);Object.assign(p,{x:b[0],y:Math.floor(b[1])+1-HH,vx:0,vy:0});G.cool=80;return}}}},
  quake:{big:1,name:'Earthquake',line:'The ground shifts every 2 seconds',
    each(p){
      if(G.t%120!==60)return; const a=Math.max(TOP+1,Math.floor(p.y)-4), b=Math.min(ROWS-3,a+20), full=[], empty=[];
      for(let i=a*COLS;i<(b+1)*COLS;i++){const k=G.grid[i];if(plain(k))full.push(i);else if(k==='.'&&!inside(i,.6))empty.push(i)}
      for(let n=0;n<20&&full.length;n++)patch(full.splice(luck()*full.length|0,1)[0],'.'); for(let n=0;n<11&&empty.length;n++){const i=empty.splice(luck()*empty.length|0,1)[0];patch(i,rockAt(rowOf(i)))} hook('quake');
    }},
  sand:{mood:'bad',big:1,name:'Loose rock',line:'Dig, and everything above comes down',begin(){G.gaps=new Set()},took(tiles){for(const i of tiles)G.gaps.add(i)},
    each(){
      if(G.t%4)return;
      for(const i of [...G.gaps].sort((a,b)=>b-a)){                       // every hole bubbles up, one block at a time
        const up=i-COLS, k=G.grid[up]; G.gaps.delete(i); if(G.grid[i]!=='.'||up<TOP*COLS||!'dshick'.includes(k))continue;
        if(inside(i)){G.gaps.add(i);continue} patch(up,'.'); patch(i,k); G.gaps.add(up); if(G.t%8===0)hook('slump',i);
      }
    }},
  angry:{mood:'good',big:1,name:'Angry coal',line:'Coal explodes when you dig it',begin(){G.fuses=[]},took(tiles,k){if(k==='k')for(const i of tiles)G.fuses.push([G.t+5,i])},
    each(){for(const f of G.fuses.splice(0)){if(G.t<f[0]){G.fuses.push(f);continue}for(const[j,k]of blast(f[1]%COLS+.5,rowOf(f[1])+.5,1.6))if(k==='k')G.fuses.push([G.t+7,j])}}},
  hiccup:{mood:'good',big:1,boost:1,name:'Hiccups',line:'You blow up every 2 seconds. It does not hurt',each(p){if(G.t%120===119)blast(p.x,p.y,1.75)}},
  twin:{mood:'good',big:1,boost:1,name:'Your twin',line:'It digs the other side for you',took(tiles,k,who){if(who!=='you')return;for(const i of tiles){const c=i%COLS,j=i-c+COLS-1-c,q=G.grid[j];if(j!==i&&K[q]&&q!=='b'&&q!=='q')take(clump(j,q),q,'twin')}}},
  jet:{mood:'good',big:1,jet:1,name:'Jetpack',line:'Push up to fly'},
  ice:{mood:'bad',big:1,name:'Frozen mine',line:'Everything is slippery',phys:{grip:.13}},
  coffee:{mood:'good',big:1,boost:1,name:'Double espresso',line:'You are twice as fast. So is your next rival',phys:{run:1.5,dig:2,grav:1.6,fall:1.3,jump:1.25}},
  boots:{mood:'good',big:1,boost:1,name:'Heavy boots',line:'Fall far enough and you smash the floor',begin(){G.drips=[]},
    landed(p,v,cells){if(v<10.5||cells.some(i=>G.grid[i]==='b'))return'';for(const i of cells){const k=G.grid[i];if(K[k])take(clump(i,k),k,'boots')}p.vy=v*.74;hook('smash',p.x,p.y+HH,v);return'through'}},
  rubber:{mood:'bad',big:1,name:'Rubber rock',line:'Everything bounces',landed(p,v){if(v<6)return'';p.vy=-v*.68;p.ground=false;hook('boing',p.x,p.y+HH,v);return'bounce'}},

  shaft:{mood:'good',big:1,boost:1,name:'Old mine shaft',line:'Someone already dug your way down',
    mine(g){const c=2+(luck()*5|0),deep=[10,15,21,27,33][S.lvl];G.shaft=[c,deep];for(let r=TOP;r<=deep+1;r++)for(const d of [-1,0,1])if(g[r*COLS+c+d]==='l')g[r*COLS+c+d]=rockAt(r);for(let r=TOP;r<=deep;r++)g[r*COLS+c]='.'},begin(){G.drips=G.drips.filter(d=>Math.abs(d.c-G.shaft[0])>1)}},
  fuses:{mood:'good',big:1,boost:1,name:'Endless dynamite',line:'Throw as much as you like',begin(){G.sticks=S.tnt;S.tnt=9},each(){S.tnt=9},over(){S.tnt=G.sticks}},
  arm:{mood:'good',big:1,boost:1,reach:2,name:'Long arms',line:'Dig from twice as far away'},
  dozer:{mood:'good',big:1,boost:1,name:'Bulldozer',line:'Walk into rock and it breaks',
    each(p){if(Math.abs(inp.mx)<.3)return;const c=Math.floor(p.x+Math.sign(inp.mx)*.62),r=Math.floor(p.y),i=r*COLS+c;if(c>=0&&c<COLS&&r>=0&&solid(c,r)&&G.grid[i]!=='b'){hit(i,speed(G.grid[i])*1.8);if(G.t%9===0)hook('plow',i)}}},
  army:{mood:'good',big:1,boost:1,name:'Robot army',line:'Three robots dig for you',begin(){G.army=[2.5,4.5,6.5].map(x=>({x,y:TOP-1.4,f:1,job:-1,cut:-1,pow:.5}))},each(){for(const b of G.army)botStep(b,2)}},

/* ---------- nice to have ---------- */
  rush:{mood:'good',name:'Iron rush',line:'Iron counts triple',ok:()=>S.lvl>1,times:k=>k==='i'?3:1},
  gold:{mood:'good',name:'Golden trees',line:'Each one drops a crystal',extra:(k,i)=>k==='w'&&rowOf(i)===TOP-1?K.c.v:0},
  thief:{mood:'good',name:'Thieves’ day',line:'Stolen ore counts triple',ok:hasPast,steal:3},
  stakes:{name:'Double or nothing',line:'Win and keep double. Lose and keep nothing',ok:hasPast,stakes:1},
  luck:{mood:'good',name:'Lucky day',line:'Some ore drops double',took(tiles,k,who,v){if(!v||!'witck'.includes(k)||luck()>.4)return;G.score+=v;G.got[K[k].bag]+=tiles.length*times(k);hook('lucky',tiles[0],k,v)}},
  chests:{mood:'good',name:'Chest day',line:'There is a chest in every tunnel',nochest:1,mine(g){for(const[r,a,b]of HALLS){const o=[];for(let c=a;c<=b;c++)if(g[(r+1)*COLS+c]==='.'&&'dshick'.includes(g[(r+2)*COLS+c]))o.push((r+1)*COLS+c);if(o.length)g[anyOf(o)]='q'}}},
  xmark:{mood:'good',name:'Treasure map',line:'Dig where the X is for a crystal',
    begin(){const deep=[11,17,24,31,38][S.lvl],o=[];for(let r=deep-5;r<=deep;r++)for(let c=0;c<COLS;c++)if(plain(G.grid[r*COLS+c]))o.push(r*COLS+c);G.x=anyOf(o)},
    took(tiles){if(tiles.includes(G.x)){S.have.c++;G.loot.c=(G.loot.c||0)+1;hook('found',G.x);G.x=-1}}},
  crate:{mood:'good',name:'Supply drop',line:'Three free sticks of dynamite',ok:()=>S.lvl>0,begin(){S.tnt+=3}},
  goldbat:{mood:'good',name:'Golden bat',line:'Catch it for a crystal',begin(){const[r,a,b]=HALLS[[0,0,1,1,2][S.lvl]],o=[];for(let c=a;c<=b;c++)if(G.grid[r*COLS+c]==='.')o.push(c);G.bats.push({x:anyOf(o)+.5,y:r+.3,vx:0,vy:0,ax:0,ay:0,t:0,fly:false,gold:true})}},
  bats:{mood:'good',name:'Bat party',line:'Ten bats, 3 points each',bat:3,begin(){for(let n=0;n<5&&G.bats.length<10;n++)G.bats.push(...roost(2));G.bats=G.bats.slice(0,10)}},
  giant:{mood:'good',boost:1,name:'Giant pickaxe',line:'Every hit breaks three blocks',
    took(tiles,k,who){if(who!=='you')return;const[x,y]=G.you.aim,d=Math.abs(x)>Math.abs(y)?COLS:1;for(const i of tiles)for(const j of [i-d,i+d]){if(j<0||j>=G.grid.length||d===1&&rowOf(j)!==rowOf(i))continue;const q=G.grid[j];if(K[q]&&q!=='b'&&q!=='q')take(clump(j,q),q,'side')}}},
  loan:{mood:'good',boost:1,name:'Borrowed pickaxe',line:'One level better, just for this loop',ok:()=>S.lvl>0&&S.lvl<4,begin(){S.lvl++;G.run.lvl=S.lvl},over(){S.lvl--}},
  magnets:{mood:'good',boost:1,name:'Magnet day',line:'Ore flies to you from afar',each(){magnet(3.1)}},
  cheese:{mood:'good',name:'Swiss cheese',line:'A third of the rock is missing',mine(g){for(let i=8*COLS;i<(ROWS-2)*COLS;i++)if(plain(g[i])&&luck()<.33&&![1,-1,COLS,-COLS].some(d=>g[i+d]==='l'))g[i]='.'}},
  bag:{mood:'bad',name:'Hole in your bag',line:'Some of your ore falls out',took(tiles,k,who,v){if(v<2||luck()>.2)return;G.score-=v;G.got[K[k].bag]-=tiles.length*times(k);G.held.splice(-tiles.length);hook('lost',tiles[0],k,v)}},
  fools:{mood:'bad',name:'Fool’s gold',line:'Some of the iron is fake',ok:()=>S.lvl>1,took(tiles,k,who,v){if(k!=='i'||!v||luck()>.4)return;G.score-=v;G.got.i--;G.held.pop();hook('fake',tiles[0])}},
  tax:{mood:'bad',name:'Tax day',line:'Every 2 seconds, some points are gone',each(){if(G.t%120!==119||G.score<5)return;const n=Math.ceil(G.score*.05);G.score-=n;hook('tax',n)}},
  rust:{mood:'bad',name:'Rusty pickaxe',line:'It digs a little slower',phys:{dig:.89}},
  load:{mood:'bad',name:'Heavy backpack',line:'You run slower and jump lower',phys:{run:.62,jump:.78}},
  arms:{mood:'bad',reach:.68,name:'Short arms',line:'You have to get close to dig'},
  gum:{mood:'bad',name:'Chewing gum',line:'You stick to the floor when you land',begin(){G.stuck=0},landed(p,v){if(v>6)G.stuck=G.t+20;return''},each(p){if(G.t<G.stuck&&p.ground){p.vx=0;p.coyote=0}}},
  squeak:{mood:'bad',name:'Squeaky boots',line:'Every step wakes something up',each(p){if(G.t%24===0&&(Math.abs(p.vx)>1||inp.dig)){racket(p.x,p.y,7);hook('squeak',p.x,p.y+HH)}}},
  rude:{mood:'bad',name:'Rude bats',line:'Each one you touch costs 3 points',bat:-3,begin(){G.bats.push(...roost(2),...roost(2));for(const b of G.bats)b.rude=true}},
  season:{mood:'bad',name:'Dripstone season',line:'There is much more of it today',
    begin(){for(let r=13;r<43;r++)for(let c=0;c<COLS;c++)if(G.grid[r*COLS+c]==='.'&&solid(c,r-1)&&G.grid[(r+1)*COLS+c]==='.'&&!G.drips.some(d=>Math.abs(d.c-c)<2&&Math.abs(d.r-r)<2)&&luck()<.7)G.drips.push({c,r,y:r,vy:0,st:'hang',t:0})}},
  fog:{mood:'bad',name:'Morning fog',line:'You cannot see very far'},
  cave:{mood:'bad',name:'No more caves',line:'Every cave is filled with stone',nochest:1,mine(g){for(let i=TOP*COLS;i<g.length;i++)if(g[i]==='.')g[i]=i<26*COLS?'s':'h'}},
  disco:{name:'Disco',line:'The mine has a dance floor now'},
  film:{name:'Silent movie',line:'Nobody has invented color yet'},
  candy:{name:'Candy mine',line:'Please do not lick the walls'},
  heads:{name:'Big heads',line:'That is it. Just big heads'},
  party:{name:'Confetti',line:'Everything you dig is a party'},
  rainbow:{name:'Rainbow trail',line:'You leave one wherever you go'}
});

/* ---------- trying one out: a practice loop that never touches your real game ---------- */
function rehearse(col,lvl){                    // a pretend run down one column, so there's a past you to race
  const loud=hook; hook=()=>{}; S.best=null; S.lvl=lvl; G.twist=''; fresh(); G.st='run'; const p=G.you;
  while(G.t<RUN){
    Object.assign(inp,{mx:0,my:0,jump:false,dig:true,px:null,soft:false}); let near=2.4; p.aim=[0,1];
    if(p.y<TOP&&Math.abs(p.x-col-.5)>.15){inp.mx=Math.sign(col+.5-p.x);inp.dig=false}
    else for(let r=Math.max(TOP,Math.floor(p.y)-2);r<=p.y+2.4&&r<ROWS-1;r++)for(let c=0;c<COLS;c++){const k=G.grid[r*COLS+c];if(!'ickt'.includes(k)||locked(k))continue;const x=c+.5-p.x,y=r+.5-p.y,d=Math.hypot(x,y);if(d<near&&sight(x/d,y/d,2.6)===r*COLS+c){near=d;p.aim=[x/d,y/d]}}
    step(); G.hurt=''; G.t++;
  }
  Object.assign(inp,{mx:0,my:0,jump:false,dig:false}); hook=loud; return G.run;
}
function practice(k,lvl=3){reshape('plain');
  if(S.mode!=='try'){if(arcade())leave();aside=JSON.stringify(S)}
  Object.assign(S,NEW(),{mode:'try',portal:4,loop:7,mine:{...MINE,lava:0}}); ALL=home(); G.res=null; G.old=[]; const cols=[4,2,6].sort(()=>Math.random()-.5), runs=cols.map(c=>rehearse(c,lvl));
  G.old=runs.slice(); Object.assign(S,{lvl,best:runs[0],tnt:1,have:{w:0,s:0,i:0,c:0,k:0}}); G.twist=k; fresh(); G.st='ready'; hook('ready');
}
function endPractice(){Object.assign(S,NEW(),aside?JSON.parse(aside):{});aside=null;ALL=home();G.old=[];G.twist='';G.res=null;fresh();G.st='title'}
