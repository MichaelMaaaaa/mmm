/* Me, Myself & Mine: taking a break.
   The pause button stops everything on the spot. "Save and quit" keeps the game exactly as it is, in the middle of a loop, with every
   bat and every drop of lava in its place, so you can go on with it later from the title screen. */
let paused=null, wantsBreak=false, pauseOn=false, sureQuit=false;            // paused.n: steps left on the countdown before the game goes on

/* ---------- a game as text ----------
   Everything is listed once and pointed to by number, because some things are used in two places: the run you race is also your best one. */
const VIEWS={Float32Array,Float64Array,Uint8Array,Uint16Array,Uint32Array,Int8Array,Int16Array,Int32Array}, KEEP='ten-second-mine-hold-', KEEPV=1;
function toText(root){
  const ids=new Map(), all=[];
  const ref=v=>{
    if(v===undefined||typeof v==='function')return{u:1}; if(typeof v==='number'&&!Number.isFinite(v))return{n:''+v}; if(v===null||typeof v!=='object')return v; if(ids.has(v))return{r:ids.get(v)};
    const id=all.length; ids.set(v,id); all.push(null);
    if(ArrayBuffer.isView(v)){const d=[];for(let i=0;i<v.length;){let n=1;while(i+n<v.length&&v[i+n]===v[i])n++;d.push(v[i],n);i+=n} all[id]={k:v.constructor.name,n:v.length,d}}            // lava and cracks are mostly nothing, so runs of the same value are counted
    else if(v instanceof Set)all[id]={k:'S',d:[...v].map(ref)}; else if(v instanceof Map)all[id]={k:'M',d:[...v].map(([a,b])=>[ref(a),ref(b)])}; else if(Array.isArray(v))all[id]={k:'A',d:Array.from(v,ref)}; else all[id]={k:'O',d:Object.keys(v).map(q=>[q,ref(v[q])])};
    return{r:id};
  };
  return JSON.stringify([ref(root),all]);
}
function fromText(text){
  const [top,all]=JSON.parse(text), made=all.map(o=>o.k==='S'?new Set():o.k==='M'?new Map():o.k==='A'?[]:o.k==='O'?{}:new VIEWS[o.k](o.n)), val=v=>v&&typeof v==='object'?'r' in v?made[v.r]:'n' in v?Number(v.n):undefined:v;
  all.forEach((o,i)=>{const m=made[i];if(o.k==='S')for(const v of o.d)m.add(val(v));else if(o.k==='M')for(const [a,b] of o.d)m.set(val(a),val(b));else if(o.k==='A')for(const v of o.d)m.push(val(v));else if(o.k==='O')for(const [q,v] of o.d)m[q]=val(v);else{let at=0;for(let j=0;j<o.d.length;j+=2){m.fill(o.d[j],at,at+o.d[j+1]);at+=o.d[j+1]}}});
  return val(top);
}
const HELD={}; for(const m of ['escape','endless','chase','cave'])try{const at=+localStorage.getItem(KEEP+m+'-at');if(at&&localStorage.getItem(KEEP+m))HELD[m]=at}catch{}          // which modes have a game waiting, and how far it is
const nothingYet=()=>G.st==='ready'&&S.loop===1;                             // a game you only just opened isn't worth keeping, and must not replace one that is
function keepGame(){const m=S.mode;if(m==='try'||nothingYet())return true;try{localStorage.setItem(KEEP+m,toText({v:KEEPV,S,G,ALL}));localStorage.setItem(KEEP+m+'-at',S.loop);HELD[m]=S.loop;return true}catch{dropGame(m);return false}}
function dropGame(m){delete HELD[m];try{localStorage.removeItem(KEEP+m);localStorage.removeItem(KEEP+m+'-at')}catch{}}
function takeUp(m){                            // from the title: the game you left, still paused
  let d=null; try{d=fromText(localStorage.getItem(KEEP+m))}catch{} if(!d||d.v!==KEEPV||!d.S||!d.G||!['run','ready'].includes(d.G.st)){dropGame(m);showTitle();return}
  reshape(m==='cave'?'strip':'plain'); if(m!=='escape')aside=JSON.stringify(S); for(const k in S)delete S[k]; Object.assign(S,NEW(),d.S); const force=G.force; for(const k in G)delete G[k]; Object.assign(G,d.G,{force}); ALL=d.ALL;
  for(const n of ['title','over','panel'])$(n).hidden=true; sweep(); falls=[]; bubble=null; confetti=[]; wipe=0; readyFor=30; view.note=null; view.streak=view.edge=view.show=0; const on=G.st==='run'; view.fx=on&&G.twist==='mirror'?-1:1; view.fy=on&&G.twist==='upside'?-1:1; if(m==='cave')newWindow();else touchAll(); view.cam=camGoal(); takeBreak();
}

/* ---------- the pause page. Pausing already saves, so nothing is lost if the phone closes the game ---------- */
const canBreak=()=>!reel&&!lesson&&!paused&&(G.st==='run'||G.st==='ready'); let safeNow=true;
function takeBreak(){
  if(!canBreak()){if(!paused&&!reel&&G.st==='rewind'&&arcade())wantsBreak=true;return} wantsBreak=sureQuit=false; paused={n:0}; letGo(); safeNow=keepGame(); if(ac&&G.st==='run')eject(.1); onBreak=true; rest(); showBreak();
}
function showBreak(){
  const m=S.mode, score=G.total+(G.st==='run'?G.score:0); $('pWhere').textContent=m==='try'?TWIST[G.twist]?.name||'':m==='escape'?`Loop ${S.loop}, ${S.portal} of 10 portal pieces`:m==='cave'?`Try ${S.loop}, ${G.far} m`:`${m==='chase'?'Loop':'Map'} ${S.loop}, score ${score}`;
  $('pQuit').textContent=m==='try'?'Back to the settings':nothingYet()?'Back to the menu':'Save and quit'; $('pAgain').hidden=!arcade()||nothingYet(); $('pSet').hidden=m==='try'; $('pAgain').textContent=m==='cave'?'New mine':'Start over'; $('pAgain').dataset.sure=''; $('pNote').textContent=''; showMix(); $('paused').hidden=false; $('paused').scrollTop=0; $('paused').focus({preventScroll:true});
}
function goOn(){                               // three, two, one, so your thumbs are back in time
  if(!paused||paused.n)return; $('paused').hidden=true; if(!nothingYet())dropGame(S.mode); if(G.st==='run'){if(ac)eject(.1);onBreak=false;paused.n=66}else endBreak();
}
function endBreak(){paused=null;onBreak=false;if(ac&&G.st==='run')cue(S.lvl,o=>[forwards(o),{off:G.t%RUN/60}],()=>G.st==='run'&&!paused)}
function leaveBreak(){paused=null;onBreak=wantsBreak=false;$('paused').hidden=true}
function quitBreak(){if(!safeNow&&!sureQuit){sureQuit=true;$('pNote').textContent='This browser does not let the game save. Tap again to quit anyway.';return}leaveBreak();goHome()}
function breakTick(){if(paused.n&&--paused.n===0)endBreak()}
function drawBreak(){                          // the button comes and goes by itself, and the countdown sits on top of everything
  const on=!paused&&!reel&&!lesson&&(G.st==='run'||G.st==='ready'||G.st==='rewind'&&arcade()); if(on!==pauseOn){pauseOn=on;$('pause').hidden=!on}
  if(paused&&paused.n){ctx.globalAlpha=.35;box(0,200,720,view.H,INK);ctx.globalAlpha=1;const u=paused.n%22/22;text(`${Math.ceil(paused.n/22)}`,360,430,Math.round(200+(CALM?0:70*u)),GOLD)}
}
document.addEventListener('visibilitychange',()=>{                            // somebody calls you: the game stops by itself
  if(!document.hidden||reel)return; for(let n=0;!paused&&n<900&&['freeze','rewind','escape'].includes(G.st);n++)tick();          // between two loops: get to where it can be saved, right now
  if(paused&&paused.n){paused=null;takeBreak()}else if(!paused)takeBreak();
});

/* ---------- how loud ---------- */
function showMix(){for(const f of document.querySelectorAll('.fader input')){f.value=CFG[f.dataset.v];f.style.setProperty('--p',f.value+'%')}}
function setUpBreak(){                          // once the page and its little pictures are there
  const o={o:'#2b1720'}; $('pause').innerHTML=pic(sprite(['oo..oo','oo..oo','oo..oo','oo..oo','oo..oo','oo..oo','oo..oo'],o),3.4);
  for(const m of document.querySelectorAll('.mixer'))m.innerHTML='<button class="snd" type="button" aria-label="Sound on"></button>'+[['music','Music'],['sfx','Sounds']].map(([k,n])=>`<label class="fader"><span>${n}</span><input type="range" min="0" max="100" step="5" data-v="${k}"></label>`).join('');
  document.addEventListener('input',e=>{const f=e.target;if(!f.closest||!f.closest('.fader'))return;if(!CFG.snd){CFG.snd=true;sounds()}wake();CFG[f.dataset.v]=+f.value;setMix();showMix()});
  document.addEventListener('change',e=>{const f=e.target;if(f.closest&&f.closest('.fader')&&f.dataset.v==='sfx')hear('take',[60],'i',4,false,'you')});           // so you can hear how loud that is
  $('pause').onclick=takeBreak; $('pGo').onclick=goOn; $('pHow').onclick=()=>openManual(MANUAL.some(p=>p.id===S.mode)?S.mode:'basics'); $('pQuit').onclick=quitBreak;
  $('pSet').onclick=()=>{const m=S.mode;if(page!==m){page=m;if($('picks').children.length)fillPicks()}openSettings()};
  $('pAgain').onclick=()=>{const b=$('pAgain');if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Sure? Tap again';return}const m=S.mode;leaveBreak();begin(m)};
}
