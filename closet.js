/* Me, Myself & Mine: the closet, where you pick who you are. Past you wears whatever you wore on that run. */
let dressing=null;                             // while the page is open: how long, and who's on stage
const TROUPE=['Miners','Holidays','Animatronics','Just for fun'].map(g=>[g,Object.keys(SKINS).filter(s=>SKINS[s].group===g)]), QUEUE=TROUPE.flatMap(t=>t[1]);
const STAGE=['.........','.........','sssssssss'];

function putOn(skin){                          // everything that shows your face follows
  if(!SKINS[skin])return; wear=skin; try{localStorage.setItem('ten-second-mine-skin',skin)}catch{} if(FIGS.size>500){FIGS.clear();MUGS.clear();ARMS.clear()} ICON.pick0=GAUNT(skin); for(const k in EMBLEM)delete EMBLEM[k]; if(typeof EMPIC!=='undefined')for(const k in EMPIC)delete EMPIC[k]; delete PIC.pick0; sew(); showFace();
}
const showFace=()=>{$('dress').innerHTML=pic(mug('you'),2.7)};
function fillCloset(){
  $('rail').innerHTML=TROUPE.map(([name,who])=>`<h2>${name}</h2><div class="crew">${who.map(s=>`<button type="button" data-s="${s}"><canvas width="198" height="216" aria-hidden="true"></canvas>${SKINS[s].name}</button>`).join('')}</div>`).join('');
  for(const b of $('rail').querySelectorAll('button'))todo.push(()=>{const g=b.firstChild.getContext('2d'),c=fig('you','idle',false,false,b.dataset.s);g.imageSmoothingEnabled=false;g.globalAlpha=.55;const z=Math.round(8.25/R)*R;g.drawImage(ovalC,99-7.5*z,188,15*z,3.2*z);g.globalAlpha=1;g.drawImage(c,99-FIG.x*z,201-FIG.y*z,FIG.w*z,FIG.h*z)});       // dressed one at a time, so the page opens at once
}
function markCloset(){
  for(const b of $('rail').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.s===wear); $('cName').textContent=SKINS[wear].name; $('cLine').textContent=SKINS[wear].line;
}
function openCloset(){
  wake(); met2=true; if(!$('rail').children.length)fillCloset(); while(wallAt<ROWS*U)paintWall(wallAt+8); dressing={t:0}; markCloset(); $('title').hidden=true; $('closet').hidden=false; $('closet').focus({preventScroll:true}); const b=$('rail').querySelector(`[data-s=${wear}]`); if(b)b.scrollIntoView({block:'center'});
}
function closeCloset(){dressing=null;try{localStorage.setItem('ten-second-mine-skin',wear)}catch{}$('closet').hidden=true;showTitle()}
function step2(n){const s=QUEUE[(QUEUE.indexOf(wear)+n+QUEUE.length)%QUEUE.length];putOn(s);dressing.t=0;markCloset();$('rail').querySelector(`[data-s=${s}]`).scrollIntoView({block:'nearest'})}
function hangCloset(){                         // once, when the game starts
  $('cClose').innerHTML=$('mClose').innerHTML; showFace(); $('rail').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.s===wear)return;putOn(b.dataset.s);dressing.t=0;markCloset()};
  $('cClose').onclick=$('cDone').onclick=closeCloset;
}

/* a short act: a hop, a run, some digging, and past you looking on */
function drawCloset(){
  const t=CALM?30:dressing.t%420, q=$('stage2').getContext('2d'), b=lay(bed(22,...STAGE)), hop=part(t,6,34), out=part(t,96,138), back2=part(t,250,292), dig=t>146&&t<240, up=hop>0&&hop<1, going=(out>0&&out<1)||(back2>0&&back2<1), x=56+34*ease(out)-34*ease(back2), f=back2>0&&t<330?-1:1;
  for(const [lx,s] of [[20,0],[122,1]]){plot.save();plot.translate(lx,-1);plot.rotate(Math.sin(t*.045+s)*.08);plot.drawImage(LANTERN,-3.5,0);plot.restore()}
  if(t<240){plot.globalAlpha=.9;plot.drawImage(veinOf('c',2,false,false),102,15.5);plot.globalAlpha=1}
  man(34,32,{set:'ghost',pose:t%170<7?'blink':t%104<52?'idle':'idle2',alpha:.88}); man(x,32-Math.sin(hop*Math.PI)*8,{f,lvl:4,pose:up?hop<.5?'jump':'fall':going?stride(t):t%150<7?'blink':t%96<48?'idle':'idle2',dig,swing:t});
  chips('c',108,24,t,200,8); chips('c',108,24,t,240,14); shade({...b,gems:t<240?[[110,24,30,AQUA]]:[]},[[x+3,22,62,WARM],[34,22,30,COLD],[20,8,46,'#ffc27a'],[122,8,46,'#ffc27a']],'#6f6884'); burst(110,24,t,240,'#a6fff0',26);
  q.imageSmoothingEnabled=false; q.setTransform(1,0,0,1,0,0); q.drawImage(plotC,18,-3,108,48,0,0,864,384);
}
