/* Me, Myself & Mine: the first day. A short practice before your very first game: walk, jump, chop a tree, choose how you like to steer, make a pickaxe,
   and play one whole round. Nothing in it counts, it can be skipped, and the instructions can start it again. */
const newcomer=(()=>{try{return !['lesson','seen','escape','save'].some(k=>localStorage.getItem('ten-second-mine-'+k))}catch{return true}})();       // somebody who has never played on this phone
const FLAG=clay(14,22,2,22,k=>{k.pill(0,0,0,-20,.8,.7,WOOD,{z:0});k.poly([[.6,-20.5],[11,-16.6],[.6,-12.4]],stuff('#ff5a4a',{spec:.4,gloss:8}),{z:.6,bevel:.7});k.ball(0,-20.6,1.3,1.3,GOLDEN2,{z:.8})});
const yard=()=>{const g=shownMine().map((k,i)=>k==='w'?'.':k);for(let c=0;c<COLS;c++)for(const r of [TOP,TOP+1])g[r*COLS+c]='d';return g.join('')};             // the meadow from the film, without trees
/* what to do, and how: with two thumbs, with one, or with keys and a mouse */
const DAY1=[
  {id:'walk',say:'Walk to the flag',how:['Left thumb: push to the right','Push to the right','Press D. A goes back'],flag:7.2,there:x=>x>6.6,coach:[0,1,0]},
  {id:'jump',say:'Jump over the rock',how:['Push up and to the left','Push up and to the left','W jumps, A goes left'],flag:3.4,there:x=>x<4,coach:[0,-.75,-.75]},
  {id:'chop',say:'Chop both trees',how:()=>treeBy()?['Right thumb: push toward it and hold','Stay there. It gets chopped by itself','Hold the mouse on it, or an arrow key']:['Left thumb: walk right up to one','Walk right up to one','Walk right up to one'],coach:()=>[treeBy()?1:0,Math.sign(treeNext()+.5-G.you.x),0]},
  {id:'hands',say:'How do you like to steer?'},
  {id:'make',say:'6 wood makes a pickaxe'},
  {id:'round',say:'A round takes 10 seconds. Dig!',how:['Right thumb: push down and hold','Push down and hold','Hold the mouse below you, or the down arrow key'],coach:[1,0,1]},
  {id:'back',say:'Time jumps back'},
  {id:'keep',say:'The mine is full again',how:'But what you dug is still yours!',tap:1},
  {id:'past',say:'That one is you, one round ago',how:'It digs the same way again. Get more than it does!',tap:1},
  {id:'goal',say:'That is the whole game',how:'Better pickaxes first, then ten portal pieces!',tap:1}
];
/* the nearest tree that's still standing, and whether your arms are long enough for it */
const treeNext=()=>[1,7].filter(c=>G.grid[(TOP-1)*COLS+c]==='w').sort((a,b)=>Math.abs(a+.5-G.you.x)-Math.abs(b+.5-G.you.x))[0]??7, treeBy=()=>Math.abs(treeNext()+.5-G.you.x)<reach()-.08;
const inStep=id=>!!lesson&&DAY1[lesson.k].id===id;
/* before the first game ever. go is what comes after it */
const firstDay=go=>newcomer&&!learned?startLesson(go):go(); let learned=false;
function startLesson(go){
  for(const n of ['title','panel','over','manual','paused'])$(n).hidden=true; lesson={k:0,t:0,go,was:{S:{...S},G:{...G},ALL,paused,shape:mineShape,left:view.left,cam:view.cam}}; paused=null; reshape('plain'); for(const k in S)delete S[k]; Object.assign(S,NEW(),{mode:'lesson',mine:{...MINE,lava:0,drips:0,bats:0,chest:0}}); ALL=yard(); G.twist=''; G.res=null; fresh(); G.st='run'; G.you.x=1.5; letGo(); sweep(); falls=[]; bubble=null; confetti=[]; wipe=14; touchAll(); view.cam=camGoal(); rest(); toStep(0);
}
function endLesson(){
  const {go,was}=lesson; lesson=null; learned=true; try{localStorage.setItem('ten-second-mine-lesson','1')}catch{} $('lesson').hidden=true; for(const k in S)delete S[k]; Object.assign(S,was.S); for(const k in G)delete G[k]; Object.assign(G,was.G); ALL=was.ALL; paused=was.paused; reshape(was.shape); view.left=was.left; letGo(); sweep(); falls=[]; bubble=null; touchAll(); view.cam=was.cam; rest(); go();
}
function toStep(k){
  lesson.k=k; lesson.t=0; lesson.ok=0; const id=DAY1[k].id, set=(r,c,q)=>{const i=r*COLS+c;G.grid[i]=G.base[i]=q;G.dmg[i]=0;touch(i)}; $('lesson').hidden=true;
  if(id==='jump'){if(Math.abs(G.you.x-5.5)<.95)G.you.x=6.6;set(TOP-1,5,'s');puff(5.5*U,TOP*U-3,9);hook('land',9)}
  if(id==='chop'){set(TOP-1,5,'.');puff(5.5*U,TOP*U-3,9);G.you.x=clamp(G.you.x,2.5,6.5);for(const c of [1,7]){for(let r=TOP-4;r<TOP;r++)set(r,c,'w');puff((c+.5)*U,TOP*U-3,12);stars((c+.5)*U,(TOP-3)*U,14,'#98e05e',1.6)}}
  if(id==='hands'){if(!touchy)return toStep(k+1);fillHands();$('lesson').hidden=false} if(id==='make'){S.have.w=8;fillMake();$('lesson').hidden=false}
  if(id==='round'){ALL=yard();fresh();G.st='ready';readyFor=30;touchAll();letGo();view.cam=camGoal()} if(id==='past'){G.you.x=5.9;G.you.f=-1;say('Hey, me!',90,true);wave(4.5*U,(TOP-HH)*U,'#6fe6ff',24,24);puff(5.9*U,TOP*U,5)} if(id==='keep')G.you.x=5.9;
}
const nextStep=()=>lesson.k+1<DAY1.length?toStep(lesson.k+1):endLesson();
function lessonTick(){                         // once per step of the game, after the rules have moved on
  const id=DAY1[lesson.k].id, p=G.you; lesson.t++; if(!['round','back'].includes(id)&&G.st==='run')G.t=0; if(id==='jump')G.dmg[(TOP-1)*COLS+5]=0;
  if(['walk','jump','chop','hands','make'].includes(id)&&G.st==='run'&&p.y>TOP+4){            // nobody gets lost down there: back to the top, and the hole closes, or you'd fall right in again
    for(let i=TOP*COLS;i<G.grid.length;i++){G.grid[i]=G.base[i];G.dmg[i]=0} p.y=TOP-HH;p.vy=0;p.ground=true;p.tgt=-1;touchAll();puff(p.x*U,TOP*U,8);wave(p.x*U,(TOP-HH)*U,'#6fe6ff',22,22)
  }
  if(lesson.ok){if(++lesson.ok>34)nextStep();return}
  const at=DAY1[lesson.k].flag; if(at&&lesson.t>20&&DAY1[lesson.k].there(p.x)||id==='chop'&&G.got.w>=6){lesson.ok=1;const[x,y]=at?[at*U,(TOP-1)*U]:[p.x*U,(TOP-2)*U];stars(x,y,22,'#ffe07a',2.2);wave(x,y,'#ffe07a',26,24);hook('bravo')}
  if(id==='round'&&(G.st==='freeze'||G.st==='rewind'))toStep(lesson.k+1); if(id==='back'&&G.st==='taught'){nextStep();puff(p.x*U,TOP*U,6)}
}
const lessonTap=(x,y)=>{if(x>500&&y<74){endLesson();return true}const q=DAY1[lesson.k];if(q.tap&&lesson.t>24){hook('tap2');nextStep();return true}return false};

/* ---------- what's drawn on top ---------- */
const coachAt=()=>{const q=DAY1[lesson.k].coach;return q&&!lesson.ok&&(q.call?q():q)};
function lessonHud(){
  const q=DAY1[lesson.k], way=hands==='one'&&touchy?1:touchy?0:2, tips=q.how?.call?q.how():q.how, how=Array.isArray(tips)?tips[way]:tips, round=q.id==='round'||q.id==='back';
  box(0,0,720,188,INK); box(0,0,720,180,'#33222f'); box(0,176,720,4,'#4d3646'); const fit2=(s,size,room)=>{ctx.font=fontOf(size);return Math.min(size,Math.floor(size*room/ctx.measureText(s).width))};
  DAY1.forEach((_,n)=>box(30+n*26,26,18,18,n<lesson.k?GOLD:n===lesson.k?CREAM:'#5a4152')); text('Skip',692,48,40,'#dccbd5','right','',0);
  text(q.say,360,how?108:128,fit2(q.say,62,672),GOLD,'center','',0); if(how)text(how,360,160,fit2(how,42,672),CREAM,'center','',0);
  if(round){const left=Math.max(0,(RUN-G.t)/60);text(left.toFixed(1),360,300,120,left<3&&G.st==='run'?'#ff7159':CREAM)}
  const X=x=>x*U*LP, Y=y=>(y*U-view.cam)*LP, bob=CALM?0:Math.abs(Math.sin(view.clock*.1))*12;
  if(q.flag&&!lesson.ok){icon(FLAG,X(q.flag)+22,Y(TOP)-56,5);ctx.fillStyle=INK;tri(X(q.flag),Y(TOP)-150-bob,false,26);ctx.fillStyle=GOLD;tri(X(q.flag),Y(TOP)-150-bob,false,18)}
  if(q.id==='chop'){if(!lesson.ok)for(const [c,d] of [[1,-1],[7,1]])if(G.grid[(TOP-1)*COLS+c]==='w'){const a=X(c+.5-d*1.35)-bob*d;ctx.fillStyle=INK;arrow(a,Y(TOP)-100,d,34);ctx.fillStyle=GOLD;arrow(a,Y(TOP)-100,d,24)}tally3([['w',G.got.w,6]])}
  if(q.id==='round'||q.id==='back'||q.id==='keep')tally3(['s','k'].map(k=>[k,q.id==='round'?G.got[k]:S.have[k]]),q.id==='keep'&&(view.clock>>4&1));
  if(q.id==='goal'){icon(ICON.portal,236,view.H*.62,11);text('0/10',330,view.H*.62+36,110,'#8ff7e6','left')}
  if(q.tap&&lesson.t>24&&(view.clock%50<32||CALM)){text('Tap',360,view.H-60,54,GOLD)}
}
function tally3(L,hot){                        // what you have in your bag
  const w=L.length*170+30, x=360-w/2, y=view.H*.5+(inStep('chop')?60:40); box(x-7,y-7,w+14,118,INK); box(x,y,w,104,hot?'#7a642a':'#3a2738'); L.forEach(([k,n,of],j)=>{icon(ICON[k],x+62+j*170,y+52,6);text(of?`${Math.min(n,of)}/${of}`:`${n}`,x+102+j*170,y+72,58,hot||of&&n>=of?GOLD:CREAM,'left')});
}
function lessonControls(){                     // the rings, and a thumb that shows what to do with them
  if(!touchy)return; const at=thumbs(), id=DAY1[lesson.k].id, hand=ICON['pick'+S.lvl], q=coachAt(), both=['hands','round'].includes(id)||lesson.k>2; if(DAY1[lesson.k].tap||id==='back'||id==='make')return;
  at.forEach((spot2,n)=>{
    if(n&&!both&&id!=='chop')return; const s=n?sticks.dig:sticks.move, face=n?hand:BOOT; if(s){const z=1/zoom,x=s.ox*z,y=s.oy*z,d=Math.hypot(s.dx,s.dy)||1,m=Math.min(d,46)*z;ring(x,y,104,.9);knob(x+s.dx/d*m,y+s.dy/d*m,face,5,.95);return}
    const mine2=q&&(at.length<2||q[0]===n), u=mine2?ease(Math.min(1,(view.clock%70)/34)):0; if(mine2){ctx.globalAlpha=.55+.45*Math.sin(view.clock*.12);badge(spot2[0],spot2[1],coin(122,['#ffd84d','rgba(255,216,77,.16)'],2));ctx.globalAlpha=1} ring(...spot2,104,mine2?1:.5); knob(spot2[0]+(mine2?q[1]*56*u:0),spot2[1]+(mine2?q[2]*56*u:0),face,5,mine2?1:.5);
  });
}

/* ---------- choosing how to steer, and the first pickaxe ---------- */
/* little pictures of a phone: the ring for walking has a boot in it, the one for digging a pickaxe */
const handPic=k=>{
  const[c,g]=mk(46,27), ringAt=(x,q,pale)=>{hoop(g,x,15,8.2,1.3,pale?'#6b5566':'#fff6e6');if(q)g.drawImage(q,x-q.w*.36,15-q.h*.36,q.w*.72,q.h*.72)}, dot=(x,y,w,h,c2)=>fx(g,x,y,w,h,c2); dot(1,1,44,25,'#0e070d'); dot(2,2,42,23,'#33222f');
  if(k==='one'){ringAt(14,BOOT);const q=ICON.pick2;g.drawImage(q,25,5,16,16);for(const[x,y]of[[25,7],[40,18],[38,4],[28,21]])dot(x,y,1.6,1.6,'#ffe07a')}
  else{if(k==='float'){ringAt(9.6,null,1);ringAt(36.4,null,1)} const d=k==='float'?3:0; ringAt(11+d,BOOT);ringAt(35-d,ICON.pick2);if(k==='fixed')for(const x of [11,35])for(const s of [-1,1])dot(x+s*9.4-.7,14.3,1.6,1.6,'#8df0ff')}
  return c;
};
const HANDPIC={}, handCards=()=>HANDS.map(([k,n,line])=>`<button type="button" class="way" data-h="${k}" aria-pressed="${k===hands}"><img alt="" src="${HANDPIC[k]||(HANDPIC[k]=handPic(k).toDataURL())}"><span><b>${n}</b><small>${line}</small></span></button>`).join('');
function fillHands(){$('lTitle').textContent='How do you like to steer?';$('lBody').innerHTML=handCards();$('lNote').textContent='Try it out down there. You can always change it in the settings.';$('lGo').hidden=false;$('lGo').textContent='This one feels right'}
function fillMake(){$('lTitle').textContent='6 wood makes a pickaxe';$('lBody').innerHTML=`<button type="button" class="card goal" data-make="1"><i class="tag">Buy it!</i><span class="ic">${img('pick1',40)}</span><span class="tx"><b>Wooden pickaxe</b><small>Gets stone</small></span><span class="cost"><em>${img('w',20)}6</em></span></button>`;$('lNote').textContent='Better tools get you better ore. Buy them as soon as you can!';$('lGo').hidden=true}
$('lBody').onclick=e=>{const b=e.target.closest('button');if(!b||!lesson)return;if(b.dataset.h){setHands(b.dataset.h);fillHands()}else if(b.dataset.make){S.have.w-=6;S.lvl=1;hook('buy','pick');flare(G.you.x*U,G.you.y*U,[1,.95,.7],1.5,40,8);stars(G.you.x*U,G.you.y*U,26,'#ffe07a',2.4);toStep(lesson.k+1)}};
$('lGo').onclick=()=>{if(inStep('hands'))nextStep()};
