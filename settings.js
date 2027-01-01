/* Me, Myself & Mine: the settings, one page for each mode, and trying out the surprises one by one. */
const WISHES='ten-second-mine-surprises', judged=new Set(); let trip=null, keepAt=0;
const CHANCES=[['Never',0],['Rarely',1/6],['Sometimes',1/3],['Often',.5]].map(([n,v])=>[n,+v.toFixed(3)]);         // the chance per loop; both on Often means there's one in every loop
const MOODS={good:'Helps you',bad:'Against you'}, moodOf=k=>TWIST[k].mood?MOODS[TWIST[k].mood]:'disco film candy heads party rainbow'.includes(k)?'Just looks':'Either way';
const PAGES=[['escape','Escape','#ffcf3f'],['endless','Endless','#a8f5c0'],['chase','Chase','#ffab9c'],['cave','Cave-in','#c9b8ff']]; let page='escape'; const mine=()=>WISH[page];
const AMOUNTS=['None','Few','Normal','Lots'], KNOBS=[['lava','Lava pockets','They glow in the rock. Dig in and lava pours out.'],['drips','Dripstone','Falls when you are under it. Dig in to smash it.'],['caves','Caves','Open spaces you can drop through.'],['bats','Bats','They sleep in the caves. Catch one for 10 points.'],['chest','Chests','A second to open, and the loot is yours.']];
const ROUND=m=>{for(const g of ['big','small'])m[g]=+m[g].toFixed(3)}; for(const m in WISH)ROUND(WISH[m]);
const load1=(m,d)=>{const W=WISH[m];for(const g of ['big','small'])if(CHANCES.some(c=>c[1]===d[g]))W[g]=d[g];if(d.often===0)W.big=W.small=0;if(d.often===1)W.big=W.small=.5;for(const k of d.off||[])if(TWIST[k])W.off.add(k);for(const k in MINE)if([0,1,2,3].includes(d.mine?.[k]))W.mine[k]=d.mine[k]};      // older saves only knew about Escape
try{const d=JSON.parse(localStorage.getItem(WISHES))||{};if(d.modes){for(const[m]of PAGES)if(d.modes[m])load1(m,d.modes[m])}else load1('escape',d);for(const k of d.judged||[])if(TWIST[k])judged.add(k)}catch{}
const plainOf=m=>({big:WISH[m].big,small:WISH[m].small,off:[...WISH[m].off],mine:{...WISH[m].mine}});
const saveWishes=()=>{try{localStorage.setItem(WISHES,JSON.stringify({modes:Object.fromEntries(PAGES.map(([m])=>[m,plainOf(m)])),judged:[...judged]}))}catch{}};
const GROUPS=[['big','Game changing','They change how you have to play.',k=>TWIST[k].big],['small','Nice to have','A bonus, or just for fun.',k=>!TWIST[k].big]], inGroup=f=>Object.keys(TWIST).filter(k=>f(k)&&fits(k,page)), ALLOF=Object.keys(TWIST);
const EMPIC=new Proxy({},{get:(o,k)=>o[k]||(o[k]=borrow(()=>emblem(k).toDataURL()))});               // drawn the first time anyone looks
const hangEmblems=()=>{for(const i of $('picks').querySelectorAll('img[data-e]'))todo.push(()=>{if(i.isConnected&&!i.src)i.src=EMPIC[i.dataset.e]})};       // one by one, so the page opens at once

/* ---------- the page ---------- */
function fillSettings(){
  $('tabs').innerHTML=PAGES.map(([m,n,c])=>`<button type="button" role="tab" data-m="${m}" style="--c:${c}">${n}</button>`).join('');
  $('knobs').innerHTML=KNOBS.map(([k,n,line])=>`<div class="knob"><b>${n}</b><small>${line}</small><div class="seg" role="group" aria-label="${n}" data-mine="${k}">${AMOUNTS.map((a,v)=>`<button type="button" data-v="${v}">${a}</button>`).join('')}</div></div>`).join('');
  fillPicks();
}
function fillPicks(){                          // the surprises that work in this mode
  const deep=page==='cave'; for(const q of $('knobs').querySelectorAll('.seg'))q.parentNode.hidden=deep&&!['drips','caves'].includes(q.dataset.mine); $('picks').hidden=deep;
  $('supNote').textContent=deep?'There are none here. A falling mine is surprise enough.':page==='escape'?'From loop 3, a loop can bring one of these. Good and bad ones come up equally often.':`Off unless you turn them on here. Then they can turn up from ${page==='endless'?'map':'loop'} 3. The ones about racing past you are only in Escape.`;
  $('mineNote').textContent=deep?'from your next new mine':'from your next new game'; $('mineNote').style.display=page==='escape'||paused||HELD[page]?'inline':'none';
  $('defaults').textContent=`Reset ${PAGES.find(p=>p[0]===page)[1]}`;
  $('picks').innerHTML=GROUPS.map(([id,name,line,f])=>`<h2>${name}<small data-count="${id}"></small></h2><p>${line}</p><p class="ask">How often?</p><div class="seg" data-group="${id}">${CHANCES.map(([n,v])=>`<button type="button" data-v="${v}">${n}</button>`).join('')}</div><div class="bulk"><button type="button" data-tour="${id}">Try these</button><button type="button" data-all="${id}" data-on="1">All on</button><button type="button" data-all="${id}" data-on="">All off</button></div>`+
    inGroup(f).map(k=>`<div class="pick" data-k="${k}"><img alt="" data-e="${k}"><div><b>${TWIST[k].name}</b><small>${TWIST[k].line}</small><i class="${TWIST[k].mood||''}">${moodOf(k)}</i></div><button type="button" class="go" aria-label="Try ${TWIST[k].name}">Try</button><button type="button" class="sw" role="switch" aria-label="${TWIST[k].name}"></button></div>`).join('')).join('');
  markSettings();
  hangEmblems();
}
function markSettings(){ const W=mine(), film=!skipReels.has(page); $('introSw').textContent=film?'On':'Off'; $('introSw').setAttribute('aria-checked',film);
  for(const b of $('tabs').children)b.setAttribute('aria-selected',b.dataset.m===page); for(const b of $('knobs').querySelectorAll('.seg button'))b.setAttribute('aria-pressed',+b.dataset.v===W.mine[b.parentNode.dataset.mine]);
                        // show what's on and off
  for(const row of $('picks').querySelectorAll('.pick')){const on=!W.off.has(row.dataset.k),b=row.querySelector('.sw');row.classList.toggle('off',!on);b.textContent=on?'On':'Off';b.setAttribute('aria-checked',on)}
  for(const [id,,,f] of GROUPS){const all=inGroup(f);$('picks').querySelector(`[data-count=${id}]`).textContent=`${all.filter(k=>!W.off.has(k)).length} of ${all.length} on`}
  for(const b of $('picks').querySelectorAll('.seg button'))b.setAttribute('aria-pressed',+b.dataset.v===W[b.parentNode.dataset.group]);
  const left=ALLOF.filter(k=>!judged.has(k)).length; $('tour').hidden=page!=='escape'; $('tour').textContent=left===ALLOF.length?`Try all ${ALLOF.length}, one by one`:left?`Go on trying (${left} left)`:'Try them all again'; saveWishes();
}
/* how big the pixels are. Everything is drawn by code, so the game starts over and makes it all again */
const PIXELS=[['coarse','Chunky'],['middle','Medium'],['fine','Fine']];
const fillPixels=()=>{$('pixels').innerHTML=PIXELS.map(([k,n])=>`<button type="button" data-p="${k}" aria-pressed="${k===look2}"><img alt="" src="${modelAt(LOOKS[k],wear,'idle').toDataURL()}">${n}</button>`).join('')};
$('pixels').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.p===look2||paused&&!safeNow)return;try{localStorage.setItem('ten-second-mine-pixels',b.dataset.p);location.reload()}catch{const u=new URL(location.href);u.searchParams.set('pixels',b.dataset.p);location.replace(u)}};
/* rings that follow, rings that stay, or one thumb */
const fillSteering=()=>{$('hands').innerHTML=HANDS.map(([k,n])=>`<button type="button" data-h="${k}" aria-pressed="${k===hands}"><img alt="" src="${HANDPIC[k]||(HANDPIC[k]=handPic(k).toDataURL())}">${n}</button>`).join('');$('handsLine').textContent=HANDS.find(h=>h[0]===hands)[2]};
$('hands').onclick=e=>{const b=e.target.closest('button');if(b){setHands(b.dataset.h);fillSteering()}};
$('introSw').onclick=()=>{skipFilm(page,!skipReels.has(page));markSettings()};
function openSettings(at){wake();fillSteering();fillPixels();showMix();if(!$('picks').children.length)fillSettings();markSettings();$('picksText').hidden=true;$('copyPicks').textContent='Copy my choices';$('forget').textContent='Erase my progress';$('forget').dataset.sure='';$('title').hidden=true;$('settings').hidden=false;$('sBody').scrollTop=at??0;$('settings').focus({preventScroll:true})}
function closeSettings(){$('settings').hidden=true;if(!paused)showTitle()}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.m===page)return;page=b.dataset.m;$('picksText').hidden=true;fillPicks();$('sBody').scrollTop=0};
$('knobs').onclick=e=>{const b=e.target.closest('button');if(b){mine().mine[b.parentNode.dataset.mine]=+b.dataset.v;markSettings()}};
$('defaults').onclick=()=>{Object.assign(WISH[page],DEFAULTS()[page]);ROUND(WISH[page]);markSettings();$('sBody').scrollTop=0};
$('gear').innerHTML=pic(clay(13,13,6.5,6.5,k=>{const m=metal('#7d859a');for(let n=0;n<8;n++){const a=n/8*TAU+.39;k.slab(Math.cos(a)*4.9-1.2,Math.sin(a)*4.9-1.2,2.4,2.4,m,{a,round:.5,bevel:.6,z:-.2})}k.ring(0,0,3.35,1.75,m)}),2.35); $('sClose').innerHTML=$('mClose').innerHTML; $('sClose').onclick=closeSettings;
$('picks').onclick=e=>{
  const b=e.target.closest('button'), row=e.target.closest('.pick'); if(!b)return;
  if(b.dataset.v!=null){mine()[b.parentNode.dataset.group]=+b.dataset.v;markSettings()}
  else if(b.dataset.tour)startTour(inGroup(GROUPS.find(g=>g[0]===b.dataset.tour)[3]));
  else if(b.dataset.all){for(const k of inGroup(GROUPS.find(g=>g[0]===b.dataset.all)[3]))b.dataset.on?mine().off.delete(k):mine().off.add(k);markSettings()}
  else if(b.classList.contains('go'))tryOut([row.dataset.k],false);
  else{const k=row.dataset.k;mine().off.has(k)?mine().off.delete(k):mine().off.add(k);markSettings()}
};
$('forget').onclick=()=>{const b=$('forget');if(!b.dataset.sure){b.dataset.sure=1;b.textContent='This erases your records and saved games. Tap again to do it';return}forgetAll()};
$('tour').onclick=()=>startTour(ALLOF);
const choicesZh=()=>{const M=mine(),often=v=>lingo(CHANCES.find(c=>c[1]===v)?.[0]),list=(t,f)=>{const o=ALLOF.filter(k=>fits(k,page)&&f(k));return o.length?`${t}（${o.length}）：${o.map(k=>TWIST[k].name).join('、')}`:''};return[`${lingo(PAGES.find(p=>p[0]===page)[1])}。矿里：${KNOBS.map(([k,n])=>lingo(n)+lingo(AMOUNTS[M.mine[k]])).join('、')}`,`多久一次：大问题${often(M.big)}，小问题${often(M.small)}`,list('留着',k=>!M.off.has(k)&&judged.has(k)),list('不要',k=>M.off.has(k)),list('还没定',k=>!M.off.has(k)&&!judged.has(k))].filter(Boolean).join('\n')};
const choices=()=>{const n=k=>TWIST[k].name,part2=(t,f)=>{const o=ALLOF.filter(k=>fits(k,page)&&f(k)).map(n);return o.length?`${t} (${o.length}): ${o.join(', ')}`:''};const say2=v=>CHANCES.find(c=>c[1]===v)?.[0].toLowerCase();const M=mine().mine;return[`${PAGES.find(p=>p[0]===page)[1]}. In the mine: ${KNOBS.map(([k,n])=>`${n.toLowerCase()} ${AMOUNTS[M[k]].toLowerCase()}`).join(', ')}`,`How often: game changing ${say2(mine().big)}, nice to have ${say2(mine().small)}`,part2('Keep',k=>!mine().off.has(k)&&judged.has(k)),part2('Drop',k=>mine().off.has(k)),part2('Not decided yet',k=>!mine().off.has(k)&&!judged.has(k))].filter(Boolean).join('\n')};
$('copyPicks').onclick=async()=>{const t=$('picksText');t.value=ZH?choicesZh():choices();t.hidden=false;t.select();let ok=false;try{await navigator.clipboard.writeText(t.value);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}$('copyPicks').textContent=ok?'Copied!':'Select and copy the text below';$('sBody').scrollTop=1e6};

/* ---------- trying them out: play one loop, then decide ---------- */
function startTour(keys){let left=keys.filter(k=>!judged.has(k));if(!left.length){for(const k of keys)judged.delete(k);left=keys.slice()}tryOut(left,true,keys.length)}
function tryOut(keys,touring,of=1){if(paused){if(!safeNow)return;leaveBreak()}keepAt=$('sBody').scrollTop;trip={keys,touring,of,k:keys[0]};playTrip()}
function playTrip(){wake();for(const n of ['settings','verdict','title'])$(n).hidden=true;wipe=14;readyFor=0;confetti=[];view.note=null;practice(trip.k)}
function showVerdict(){
  const T=TWIST[trip.k], r=G.res; $('vPic').src=EMPIC[trip.k]; $('vName').textContent=T.name; $('vName').style.color=T.big?'#ffb768':'#8ff7e6'; $('vLine').textContent=T.line;
  $('vScore').textContent=r.hurt?`${HURT[r.hurt][0]} You had ${r.score} points.`:`You ${r.score}, past you ${r.rival}`; $('vCount').textContent=trip.touring?`${trip.of-trip.keys.length+1} of ${trip.of}, ${T.big?'game changing':'nice to have'}, ${moodOf(trip.k).toLowerCase()}`:`${T.big?'Game changing':'Nice to have'}, ${moodOf(trip.k).toLowerCase()}`; $('verdict').hidden=false;
}
function stopTrying(){$('verdict').hidden=true;endPractice();view.note=null;confetti=[];wipe=0;letGo();touchAll();view.fx=view.fy=1;view.cam=camGoal();const k=trip&&trip.k;trip=null;openSettings(keepAt);const row=k&&$('picks').querySelector(`[data-k=${k}]`);if(row)row.scrollIntoView({block:'center'})}
function decide(keep){
  const k=trip.k; judged.add(k); keep?mine().off.delete(k):mine().off.add(k); saveWishes(); trip.keys=trip.keys.filter(q=>q!==k);
  if(!trip.touring||!trip.keys.length){stopTrying();return} trip.k=trip.keys[0]; playTrip();
}
$('vKeep').onclick=()=>decide(true); $('vDrop').onclick=()=>decide(false); $('vAgain').onclick=playTrip; $('vStop').onclick=stopTrying;

/* ---------- the language ---------- everything is worded while the game starts, so it starts over, just as it does for the pixels */
for(const b of $('tongue').children)b.setAttribute('aria-pressed',b.dataset.l===LANG);
$('tongue').onclick=e=>{
  const l=e.target.closest('button')?.dataset.l; if(!l||l===LANG||paused&&!safeNow)return; const u=new URL(location.href), asked=u.searchParams.has('lang'); let kept=true; try{localStorage.setItem(SPOKEN,l)}catch{kept=false}
  if(asked||!kept){u.searchParams.set('lang',l);location.replace(u)}else location.reload();
};
learnChinese();
