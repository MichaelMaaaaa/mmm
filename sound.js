/* Me, Myself & Mine: sound effects, and playing the music from song.js.
   The effects are made of noise, wood, metal, glass and voices. None of them borrows an instrument or a melody from the song,
   and no two of them are the same; tests/alike.html listens for both.
   When time snaps back, the song plays backwards at high speed. */
const CFG={snd:true,music:70,sfx:70}; try{CFG.snd=localStorage.getItem('ten-second-mine-sound')!=='off';const v=JSON.parse(localStorage.getItem('ten-second-mine-mix'));for(const k of ['music','sfx'])if(v&&v[k]>=0&&v[k]<=100)CFG[k]=v[k]}catch{}
let ac=null, master=null, music=null, sfx=null, combo=0;

/* ---------- live noise and tones ---------- */
let hissTape=null, mudTape=null;
const tape=()=>{if(!hissTape){hissTape=ac.createBuffer(1,SR,SR);const d=hissTape.getChannelData(0);let s=9;for(let i=0;i<SR;i++){s=(s*16807)%2147483647;d[i]=s/1073741823.5-1}}return hissTape};
const mud=()=>{if(!mudTape){mudTape=ac.createBuffer(1,SR,SR);const d=mudTape.getChannelData(0),w=tape().getChannelData(0);let y=0,top=0;for(let i=0;i<SR;i++){y=y*.985+w[i]*.2;d[i]=y;top=Math.max(top,Math.abs(y))}for(let i=0;i<SR;i++)d[i]/=top}return mudTape};      // deep noise, for thuds and rumbles
function route(c,n,to,cut,pan){
  if(cut){const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=cut;n=n.connect(f)}
  if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;n=n.connect(p)}
  n.connect(to);
}
function liveNote(c,to,t,f,d,{type='square',v=.1,a=.004,hold=0,slide=0,cut=0,pan=0,vib=0}={}){
  const o=c.createOscillator(), g=c.createGain(); o.type=type; o.frequency.setValueAtTime(f,t); if(slide)o.frequency.exponentialRampToValueAtTime(slide,t+d);
  if(vib){const l=c.createOscillator(),m=c.createGain();l.frequency.value=6.2;m.gain.setValueAtTime(0,t);m.gain.linearRampToValueAtTime(f*.009,t+d*.7);l.connect(m).connect(o.frequency);l.start(t);l.stop(t+d+.02)}
  g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(v,t+a); if(hold)g.gain.setValueAtTime(v,t+hold); g.gain.exponentialRampToValueAtTime(.0001,t+d);
  route(c,o.connect(g),to,cut,pan); o.start(t); o.stop(t+d+.02);
}
function liveHiss(c,to,t,d,{v=.1,type='highpass',f=6000,q=.7,slide=0,a=.002,pan=0}={}){
  const s=c.createBufferSource(), b=c.createBiquadFilter(), g=c.createGain(); s.buffer=tape(); s.loop=true; b.type=type; b.Q.value=q; b.frequency.setValueAtTime(f,t); if(slide)b.frequency.exponentialRampToValueAtTime(slide,t+d);
  g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(v,t+a); g.gain.exponentialRampToValueAtTime(.0001,t+d); route(c,s.connect(b).connect(g),to,0,pan); s.start(t,(t*7.13)%0.9); s.stop(t+d+.02);
}

/* ---------- the music: one tape deck, so two songs can never play at once ---------- */
let deck=null, cues=0, onBreak=false;          // onBreak: the game is paused, so the calm song may play
const loud=v=>(v/70)**1.5;                     // the sliders go from 0 to 100, and 70 is how it was meant to sound
function setMix(){if(ac){music.gain.setTargetAtTime(.55*loud(CFG.music),ac.currentTime,.02);sfx.gain.setTargetAtTime(1.2*loud(CFG.sfx),ac.currentTime,.02)}try{localStorage.setItem('ten-second-mine-mix',JSON.stringify({music:CFG.music,sfx:CFG.sfx}))}catch{}}
function wake(){                              // browsers only allow sound after a tap or key
  if(!ac)try{ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();const q=ac.createDynamicsCompressor();q.threshold.value=-10;q.ratio.value=6;master.connect(q).connect(ac.destination);music=ac.createGain();sfx=ac.createGain();music.gain.value=.55*loud(CFG.music);sfx.gain.value=1.2*loud(CFG.sfx);music.connect(master);sfx.connect(master)}catch{ac=null;return}
  ac.resume?.(); master.gain.setTargetAtTime(CFG.snd?1:0,ac.currentTime,.02); try{localStorage.setItem('ten-second-mine-sound',CFG.snd?'on':'off')}catch{}
}
function stop(p,fade){if(!p)return null;const t=ac.currentTime;p.g.gain.cancelScheduledValues(t);p.g.gain.setTargetAtTime(0,t,fade/3);p.s.stop(t+fade*2);return null}
function spin(buf,{rate=1,v=1,loop=false,off=0}={}){const s=ac.createBufferSource(),g=ac.createGain();s.buffer=buf;s.playbackRate.value=rate;s.loop=loop;if(loop){s.loopStart=0;s.loopEnd=SONG}g.gain.value=v;s.connect(g).connect(music);s.start(0,off);return{s,g}}
const cut=(pcm,back)=>{const b=ac.createBuffer(2,SR*SONG,SR);for(let k=0;k<2;k++)b.getChannelData(k).set(back?pcm[k].slice().reverse():pcm[k]);return b};
const forwards=o=>o.buf||(o.buf=cut(o.pcm)), backwards=o=>o.rev||(o.rev=cut(o.pcm,true));
const eject=(fade=.06)=>{cues++;deck=stop(deck,fade)};
function cue(id,how,wanted){                   // swap the tape: what's playing stops first, and only the newest request gets to start
  eject(); const n=cues; record(id).then(o=>{if(!ac||n!==cues||!wanted())return;const[buf,opt]=how(o);deck={id,...spin(buf,opt)}});
}
function rest(){if(ac&&!(deck&&deck.id==='calm'))cue('calm',o=>[forwards(o),{loop:true,v:.75}],()=>onBreak||['panel','title','ready','end','over','tried','taught','story'].includes(G.st)||!!lesson&&G.t===0)}
function tapeStop(d){if(ac&&deck){deck.s.playbackRate.setTargetAtTime(.02,ac.currentTime,d/3);eject(d)}}             // the music winds down like a tape machine that lost its power
function conduct(name){                       // what each moment does to the music
  if(name==='panel')record(S.lvl).then(()=>record(Math.min(4,S.lvl+1))); if(name==='buy'||name==='level')record(S.lvl); if(name==='ready'&&arcade())record(2).then(()=>record(3)).then(()=>record(4));
  if(!ac)return;
  if(name==='start'||name==='oncemore')cue(S.lvl,o=>[forwards(o),{off:G.t%RUN/60}],()=>G.st==='run');             // Cave-in goes on for longer than the song, so it starts over
  else if(['finish','lap','caught','out','buried','outside'].includes(name))eject(.05);
  else if(name==='rewind'){const len=G.run.x.length/60;if(len>2.5)cue(G.run.lvl,o=>[backwards(o),{rate:len/(arcade()?.52:.78),v:.8,off:Math.max(0,SONG-len)}],()=>G.st==='rewind')}
  else if(name==='escape')eject(.5); else if(name==='end')setTimeout(rest,2600); else if(name==='ready'||name==='panel'||name==='over'||name==='tried'||name==='taught')rest();
}
record(0); record('calm');
document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume()});

/* ---------- what the effects are made of ---------- */
const rand=(a,b)=>a+Math.random()*(b-a);
const puffOf=(t,d,o)=>hiss(ac,sfx,t,d,o), snap=(t,v,f=3500,d=.008)=>puffOf(t,d,{v,f});
const grit=(t,n,span,lo,hi,{d=.02,v=.3,q=1.6}={})=>{for(let i=0;i<n;i++)puffOf(t+(i+Math.random()*.6)*span/n,d*rand(.7,1.3),{type:'bandpass',f:rand(lo,hi),q,v:v*rand(.6,1)})};        // loose grains: crunch, crackle, dust
const swish=(t,f,to,d,v=.2,q=1.4,a=.01)=>puffOf(t,d,{type:'bandpass',f,slide:to,q,v,a});
const zip=(t,f,to,d,v=.1,type='sine')=>note(ac,sfx,t,f,d,{type,v,a:.002,slide:to});                                // a quick slide, never a held note
const plop=(t,f,v=.16)=>zip(t,f,f*2.7,.04,v);                                                                       // something small drops into your bag
const knock=(t,f,v=.4,d=.05)=>{for(const [r,a,l] of [[1,1,1],[2.32,.5,.6],[3.87,.28,.35]])note(ac,sfx,t,f*r*rand(.985,1.015),d*l,{type:'sine',v:v*a,a:.001,slide:f*r*.8});snap(t,v*.5,3000,.005)};       // hollow wood
const clank=(t,f,v=.15,d=.14)=>{for(const r of [1,1.342,1.985,2.741,3.863])note(ac,sfx,t,f*r*rand(.98,1.02),d*rand(.7,1)/Math.sqrt(r),{type:'triangle',v:v/Math.sqrt(r),a:.001});snap(t,v*.8,4000,.006)};      // metal: many tones that don't belong together
const clack=(t,f,v,d=.014)=>{for(const r of [1,1.53,2.17])note(ac,sfx,t,f*r*rand(.94,1.06),d*rand(.8,1.2),{type:'sine',v:v/r,a:.0008})};                              // two stones knocking together
const glass=(t,n,span,lo,hi,v=.05,d=.1)=>{for(let i=0;i<n;i++)note(ac,sfx,t+Math.random()*span,rand(lo,hi),d*rand(.5,1.2),{type:'sine',v:v*rand(.5,1),a:.001,pan:rand(-.6,.6)})};
function gate(t,d,v,a=.003,hold=0){const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);if(hold)g.gain.setValueAtTime(v,t+hold);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(sfx);return g}
function thud(t,v=1,f=160,d=.09,to=0){        // something heavy, with no pitch
  const s=ac.createBufferSource(), b=ac.createBiquadFilter(); s.buffer=mud(); s.loop=true; b.type='lowpass'; b.frequency.setValueAtTime(f,t); if(to)b.frequency.exponentialRampToValueAtTime(to,t+d); s.connect(b).connect(gate(t,d,v)); s.start(t,(t*3.7)%.8); s.stop(t+d+.02);
}
function suck(t,d,f,to,v=.3,q=1.5,low=false){           // a sound played backwards: the mark of everything past you does
  const s=ac.createBufferSource(), b=ac.createBiquadFilter(), g=ac.createGain(); s.buffer=low?mud():tape(); s.loop=true; b.type=low?'lowpass':'bandpass'; b.Q.value=q; b.frequency.setValueAtTime(f,t); b.frequency.exponentialRampToValueAtTime(to,t+d);
  g.gain.setValueAtTime(.0004,t); g.gain.exponentialRampToValueAtTime(v,t+d); g.gain.linearRampToValueAtTime(.0001,t+d+.008); s.connect(b).connect(g).connect(sfx); s.start(t,(t*5.1)%.8); s.stop(t+d+.02);
}
function creak(t,d,r,to,f,v=.4){              // wood or a hinge, giving way tick by tick
  const o=ac.createOscillator(), b=ac.createBiquadFilter(); o.type='sawtooth'; o.frequency.setValueAtTime(r,t); o.frequency.exponentialRampToValueAtTime(to,t+d); b.type='bandpass'; b.frequency.value=f; b.Q.value=3; o.connect(b).connect(gate(t,d,v,.01,d*.7)); o.start(t); o.stop(t+d+.02);
}
function flutter(t,d,f,to,rate,v,q=2){        // noise switched on and off very fast: a saw, a hum, stone on stone
  const s=ac.createBufferSource(), b=ac.createBiquadFilter(), x=ac.createGain(), o=ac.createOscillator(), m=ac.createGain(); s.buffer=tape(); s.loop=true; b.type='bandpass'; b.Q.value=q; b.frequency.setValueAtTime(f,t); b.frequency.exponentialRampToValueAtTime(to,t+d);
  x.gain.value=.5; o.type='square'; o.frequency.value=rate; m.gain.value=.5; o.connect(m).connect(x.gain); s.connect(b).connect(x).connect(gate(t,d,v,.004,d*.7)); for(const n of [s,o]){n.start(t);n.stop(t+d+.02)}
}
function whirl(t,f,to,d,rate,v){              // a tone that shakes too much to be a note
  const o=ac.createOscillator(), l=ac.createOscillator(), m=ac.createGain(); o.frequency.setValueAtTime(f,t); o.frequency.exponentialRampToValueAtTime(to,t+d); l.frequency.value=rate; m.gain.setValueAtTime(f*.45,t); m.gain.exponentialRampToValueAtTime(to*.45,t+d); l.connect(m).connect(o.frequency); o.connect(gate(t,d,v,.03,d*.6)); for(const n of [o,l]){n.start(t);n.stop(t+d+.02)}
}
const AH=[950,1500,2900], EH=[650,2100,3000], EE=[360,2700,3400], OH=[560,950,2600], OO=[390,850,2500];
function voice(t,d,f,to,from,into=from,v=.5,a=.014){                  // a small throat: a buzz through the shape of a mouth
  const o=ac.createOscillator(), g=gate(t,d,v,a,Math.max(a,d*.6)); o.type='sawtooth'; o.frequency.setValueAtTime(f,t); o.frequency.linearRampToValueAtTime(to,t+d);
  from.forEach((h,i)=>{const b=ac.createBiquadFilter(),k=ac.createGain();b.type='bandpass';b.Q.value=6+i*2;b.frequency.setValueAtTime(h,t);b.frequency.linearRampToValueAtTime(into[i],t+d);k.gain.value=[1,.7,.35][i];o.connect(b).connect(k).connect(g)}); o.start(t); o.stop(t+d+.02);
}
function horn(t,m,d,v=.12,wah=0){             // brass: it opens up as it's blown
  const b=ac.createBiquadFilter(), g=gate(t,d,v,.025,d*.65); b.type='lowpass'; b.Q.value=2; b.frequency.setValueAtTime(320,t); b.frequency.linearRampToValueAtTime(2300,t+Math.min(.07,d*.5)); b.frequency.exponentialRampToValueAtTime(650,t+d); b.connect(g);
  for(const k of [.996,1.004]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(hz(m)*k*(wah?1:.97),t);o.frequency.linearRampToValueAtTime(hz(m)*k,t+.04);if(wah){const l=ac.createOscillator(),x=ac.createGain();l.frequency.value=5.4;x.gain.value=hz(m)*.022;l.connect(x).connect(o.frequency);l.start(t+.15);l.stop(t+d+.02)}o.connect(b);o.start(t);o.stop(t+d+.02)}
}
const cheer=(t,d,v)=>{for(const [f,q] of [[850,1.4],[1500,1.8],[2600,2.2]])puffOf(t+Math.random()*.04,d,{type:'bandpass',f:f*rand(.9,1.1),slide:f*1.2,q,v,a:d*.35})};

/* ---------- digging: every material has its own hit, and its own way of breaking ---------- */
const DIG={                                    // p: how hard
  d:(t,p)=>{puffOf(t,.05,{type:'bandpass',f:rand(620,760),q:1,v:.3*p,a:.009});puffOf(t+.034,.07,{type:'bandpass',f:rand(300,380),q:1,v:.45*p,a:.01})},
  s:(t,p)=>{zip(t,rand(2500,2800),1700,.014,.3*p);zip(t+.026,rand(3200,3500),2300,.01,.16*p)},
  h:(t,p)=>{clack(t,rand(980,1250),.34*p,.02);clack(t+.022,rand(640,820),.24*p,.024)},
  k:(t,p)=>grit(t,8,.07,3600,8500,{d:.004,v:.8*p,q:2.5}),
  i:(t,p)=>{clank(t,rand(900,980),.11*p,.07);snap(t,.1*p,5000)},
  c:(t,p)=>{glass(t,4,.03,3600,8200,.1*p,.06);snap(t,.08*p,8000)},
  w:(t,p)=>knock(t,rand(205,235),.4*p,.055),
  t:(t,p)=>{knock(t,rand(400,450),.3*p,.03);grit(t+.012,2,.02,1500,2600,{d:.01,v:.3*p})},
  b:(t,p)=>{clank(t,3300,.07*p,.08);clank(t+.03,2500,.03*p,.05)}};
const GET={                                    // u: a little higher the longer your streak
  d:t=>{[720,420,560,280].forEach((f,i)=>puffOf(t+i*.03,.07,{type:'bandpass',f:f*rand(.9,1.1),q:1.1,v:.4,a:.01}))},
  s:t=>{for(let i=0;i<5;i++)clack(t+i*.017,rand(1500,3300),.26);grit(t+.02,4,.07,3200,5200,{d:.02,v:.16,q:1.2})},
  h:t=>{for(let i=0;i<5;i++)clack(t+i*.024,rand(560,1400),.3,.024);thud(t,.5,300,.07);grit(t+.03,4,.08,900,1700,{d:.03,v:.2})},
  k:(t,u)=>{grit(t,20,.16,3000,8500,{d:.004,v:.95,q:2.4});thud(t,.5,280,.05);plop(t+.06,240*u,.2)},
  i:(t,u)=>{clank(t,rand(560,610),.16,.2);grit(t,4,.05,2000,3800,{d:.01,v:.3});plop(t+.07,520*u,.13)},
  c:(t,u)=>{glass(t,20,.26,2600,9500,.085,.18);swish(t,2200,9000,.28,.2,1.2,.05);thud(t,1,190,.1);plop(t+.09,900*u,.12)},
  w:t=>{knock(t,190,.5,.07);knock(t+.04,270,.34,.05);knock(t+.075,150,.5,.09);grit(t+.01,6,.1,900,2600,{d:.02,v:.35})},
  t:t=>{snap(t,.5,2500,.012);knock(t+.005,540,.34,.04);grit(t+.012,5,.06,1300,3400,{d:.012,v:.45})}};
const several=(n,f)=>{for(let i=0;i<n;i++)f(i)};
const CALLS={                                  // every surprise announces itself in its own way
  lava:t=>several(10,i=>zip(t+i*.07+rand(0,.03),rand(140,240),rand(430,820),.055,.3)),
  mirror:t=>several(18,i=>note(ac,sfx,t+i*.03,2200+Math.abs(i-8.5)*330,.07,{type:'sine',v:.06,a:.001,pan:i/9-1})),
  upside:t=>{zip(t,1700,260,.32,.14);zip(t+.36,260,1700,.32,.14)},
  dark:t=>{zip(t,900,50,.5,.13,'sawtooth');snap(t+.5,.4,2500);thud(t+.5,1.2,260,.06)},
  moon:t=>{whirl(t,520,980,.95,4.6,.14);puffOf(t,.95,{type:'lowpass',f:900,v:.12,a:.4})},
  flood:t=>{puffOf(t,.42,{v:.4,f:1300,a:.03});thud(t,.8,420,.18,120);several(7,i=>zip(t+.22+i*.07,rand(600,900),rand(1500,2400),.03,.16))},
  ghost:t=>{voice(t,1,250,190,OO,OH,.34,.3);whirl(t+.1,700,480,.8,6,.05)},
  slide:t=>{several(16,i=>clack(t+(1-(1-i/16)**2)*.9,rand(500,1500),.12+i*.02,.024));puffOf(t+.3,.7,{type:'lowpass',f:500,slide:160,v:.5,a:.4})},
  squeeze:t=>{flutter(t,.75,520,300,14,1,1.4);clank(t+.76,310,.24,.3)},
  meteor:t=>{swish(t,6400,480,.62,.6,8,.12);thud(t+.62,2.6,420,.3,70);several(5,i=>clack(t+.64+i*.04,rand(700,2000),.2))},
  worm:t=>{creak(t,.9,34,16,240,1.6);several(5,i=>zip(t+.08+i*.17,190,95,.1,.34))},
  grudge:t=>{creak(t,.42,26,44,760,.7);voice(t+.42,.3,300,470,EH,AH,.6)},
  pals:t=>{voice(t,.12,430,560,AH,EE,.45);voice(t+.22,.14,540,700,AH,EE,.45)},
  crowd:t=>{several(9,i=>voice(t+i*.05,.34,rand(150,340),rand(140,320),[AH,EH,OH][i%3],[OH,AH,EH][i%3],.16,.08));puffOf(t,.7,{type:'bandpass',f:1300,q:.7,v:.1,a:.3})},
  shuffle:t=>{several(30,i=>puffOf(t+(i/30)**.7*.55,.006,{type:'bandpass',f:rand(2600,5200),q:3,v:.5}));snap(t+.6,.4,1800,.02)},
  camo:t=>puffOf(t,1,{f:5600,v:.2,a:.55}),
  slip:t=>{several(4,i=>clack(t+i*.13,i%2?1700:2300,.24,.012));suck(t+.5,.3,500,3800,.5,1.2)},
  lift:t=>{clank(t,2100,.14,.5);flutter(t+.18,.62,420,760,38,.6,2.4);thud(t+.82,1.4,300,.08)},
  hole:t=>{whirl(t,170,1500,.66,15,.2);suck(t,.66,260,5200,.3,2.2)},
  quake:t=>{several(6,i=>thud(t+i*.12+rand(0,.05),rand(2,3.4),rand(110,210),.16));several(8,i=>clack(t+rand(0,.75),rand(400,1100),.18,.03))},
  sand:t=>{puffOf(t,.85,{type:'bandpass',f:1500,slide:620,q:.8,v:.4,a:.3});several(12,i=>clack(t+.1+i*.06,rand(500,900),.07,.02))},
  angry:t=>{voice(t,.34,190,105,AH,OH,.8);grit(t+.3,20,.45,5200,9500,{d:.01,v:.3,q:1})},
  hiccup:t=>{voice(t,.06,480,980,EE,EE,.6);voice(t+.42,.06,520,1080,EE,EE,.6);puffOf(t+.5,.1,{type:'lowpass',f:700,v:.3})},
  twin:t=>{for(const q of[0,.24]){knock(t+q,q?520:390,.3,.05);knock(t+q+.05,q?520:390,.3,.05)}zip(t+.46,600,900,.05,.1)},
  jet:t=>{several(4,i=>snap(t+i*.07,.3,2200,.012));flutter(t+.26,.62,300,2300,57,.9,1)},
  ice:t=>{creak(t,.5,18,70,4200,.6);glass(t+.2,9,.35,4200,9500,.09,.14)},
  coffee:t=>{swish(t,420,2700,.4,.5,6,.34);voice(t+.46,.42,230,170,AH,AH,.34,.05)},
  boots:t=>{for(const q of[0,.34]){thud(t+q,3,q?230:300,.13);clank(t+q+.01,q?520:600,.07,.06)}},
  rubber:t=>{whirl(t,330,200,.75,11,.3);plop(t,220,.2)},
  rush:t=>several(13,i=>clank(t+i*.045,rand(480,1300),.09,.09)),
  gold:t=>several(28,i=>note(ac,sfx,t+i*.024,2100+250*i+rand(-60,60),.09,{type:'sine',v:.055,a:.001,pan:rand(-.5,.5)})),
  thief:t=>{[430,360,470,340].forEach((f,i)=>knock(t+i*.15,f,.2,.03));voice(t+.66,.07,250,220,EH,EH,.4);voice(t+.76,.09,240,190,EH,EH,.4)},
  stakes:t=>{several(12,i=>clank(t+i*.045,3300+i%2*500,.05,.035));knock(t+.6,310,.4,.07)},
  luck:t=>{[[1000,2100],[1400,2900],[1900,4000]].forEach(([f,g],i)=>zip(t+i*.085,f,g,.06,.13));glass(t+.26,6,.12,5000,9500,.07,.12)},
  chests:t=>several(4,i=>{creak(t+i*.17,.1,22,56,1300+i*260,.6);knock(t+i*.17+.1,170+i*25,.3,.05)}),
  xmark:t=>{for(const q of[0,.14,.28])swish(t+q,1700,4400,.09,.4,1.8,.05);knock(t+.46,620,.3,.04)},
  crate:t=>{flutter(t,.55,820,520,10,.7,1);thud(t+.58,2.2,260,.13);knock(t+.6,180,.5,.09)},
  goldbat:t=>{for(const q of[0,.12])zip(t+q,3100,5400,.05,.12,'triangle');glass(t+.2,12,.3,3400,9800,.07,.2)},
  bats:t=>several(14,i=>zip(t+rand(0,.6),rand(2500,3600),rand(3600,5000),.04,.08,'triangle')),
  giant:t=>{swish(t,240,2300,.34,.6,1.6,.26);clank(t+.35,265,.3,.6)},
  loan:t=>{clank(t,1250,.13,.09);clank(t+.11,1750,.13,.09);zip(t+.24,620,2300,.12,.14)},
  magnets:t=>{flutter(t,.6,1400,1400,118,.5,4);several(4,i=>clank(t+.3+i*.09,rand(700,1100),.1,.04))},
  cheese:t=>{zip(t,620,190,.09,.3);zip(t+.13,520,170,.09,.3);voice(t+.28,.45,210,250,OO,OO,.5,.08)},
  cave:t=>{several(4,i=>thud(t+i*.14+rand(0,.05),2.2,180,.13));grit(t,22,.65,300,1500,{d:.045,v:.5})},
  disco:t=>several(4,i=>zip(t+[0,.16,.24,.4][i],1900-i*300,170,.13,.24)),
  film:t=>flutter(t,.95,2500,2300,23,.5,1.1),
  candy:t=>{plop(t,260,.3);grit(t+.08,18,.34,4200,8800,{d:.007,v:.35,q:1.4});plop(t+.46,520,.3)},
  heads:t=>{zip(t,120,860,.55,.24,'triangle');snap(t+.57,.5,1500,.02)},
  party:t=>{creak(t,.36,95,170,1500,.5);puffOf(t+.38,.03,{v:.5,f:900});grit(t+.4,20,.5,3500,8000,{d:.012,v:.2,q:1})},
  shaft:t=>{whirl(t,900,130,.7,3,.16);several(6,i=>knock(t+i*.1,520-i*50,.12,.03));thud(t+.72,1.6,280,.1)},
  fuses:t=>{several(3,i=>{grit(t+i*.2,7,.13,5000,9000,{d:.01,v:.4,q:1});knock(t+i*.2,250+i*30,.26,.04)});puffOf(t+.62,.2,{type:'bandpass',f:2600,q:.7,v:.4,a:.01})},
  arm:t=>{zip(t,260,1500,.5,.16,'triangle');clank(t+.52,1050,.16,.12)},
  dozer:t=>{flutter(t,.85,240,330,17,1.3,1);several(3,i=>zip(t+.12+i*.24,2150,2020,.1,.07,'square'))},
  army:t=>several(3,i=>{zip(t+i*.2,600+i*180,1500+i*260,.06,.09,'square');zip(t+i*.2+.08,1700+i*200,900,.05,.08,'square')}),
  bag:t=>{creak(t,.2,130,60,2400,.5);several(6,i=>knock(t+.26+i*.06*(1+i*.12),620-i*30,.2,.025))},
  fools:t=>{glass(t,8,.1,3000,6500,.09,.12);zip(t+.2,1300,240,.4,.16,'triangle')},
  tax:t=>{several(3,i=>clank(t+i*.09,2600-i*350,.09,.06));creak(t+.3,.26,70,40,1000,.6);knock(t+.58,200,.36,.07)},
  rust:t=>{creak(t,.34,30,95,2600,.6);creak(t+.4,.34,95,26,2300,.6)},
  load:t=>{thud(t,2.6,240,.18);voice(t+.16,.5,170,105,OH,OO,.5,.05)},
  arms:t=>{zip(t,1500,300,.28,.16,'triangle');plop(t+.3,200,.22)},
  gum:t=>several(3,i=>{plop(t+i*.17,330-i*50,.24);creak(t+i*.17+.05,.09,60,120,900,.4)}),
  squeak:t=>{for(const q of[0,.2,.4])voice(t+q,.09,900,1350,EE,EE,.4)},
  rude:t=>{several(4,i=>zip(t+i*.07,rand(2300,2700),rand(1500,1800),.05,.1,'square'));voice(t+.34,.4,190,150,OO,AH,.5,.04)},
  season:t=>several(7,i=>zip(t+i*.1+rand(0,.03),1900-i*90,620,.07,.14)),
  fog:t=>{puffOf(t,1.05,{type:'bandpass',f:820,slide:330,q:4,v:.7,a:.5});clank(t+.22,640,.1,.5);clank(t+.7,600,.1,.5)},
  rainbow:t=>several(24,i=>note(ac,sfx,t+i*.028,700*1.085**(i<16?i:32-i),.1,{type:'triangle',v:.05,a:.001,pan:i/12-1}))
};
const omen=(k,t)=>{if(CALLS[k])CALLS[k](t)};

/* ---------- every event in the game ---------- */
const LEVEL={                                  // how loud each one plays, set by tests/levels.py
  'chip d':1.4, 'chip s':0.4, 'chip h':0.22, 'chip k':0.4, 'chip i':0.5, 'chip c':0.87, 'chip w':0.4, 'chip t':0.5, 'chip b':0.71, 'take d':1.8, 'take s':0.45, 'take h':0.45, 'take k':1,
  'take i':0.89, 'take c':1.1, 'take w':0.63, 'take t':0.79, 'steal':1.3, 'bot take':0.57, 'broke':2.8, 'fell':0.5, 'gold':2.4, 'taken':1.3, 'hey':0.89, 'jump':0.5, 'land':4, 'foot':0.054,
  'locked':1, 'pull':0.79, 'warp':0.63, 'nowarp':1.3, 'flip up':1.1, 'flip down':0.89, 'lob':2, 'boom':0.19, 'oldboom':0.36, 'pry':1.3, 'chest':0.5, 'rattle':1.2, 'drip':1.3, 'shatter':0.97,
  'wake':1.2, 'bat':1.6, 'saw':0.16, 'level':0.56, 'made':0.63, 'bravo':2.5, 'falling':0.2, 'grumble':0.35, 'buried':0.22, 'mile':0.45, 'further':2.5, 'outside':1.8, 'rewind':1.2,
  'finish win':1, 'finish comeback':1.3, 'finish first':1.1, 'finish lose':1.4, 'finish lava':1.6, 'finish spike':0.71, 'caught':0.56, 'out':1, 'lap hit':1.1, 'lap miss':1.1, 'buy pick':0.63,
  'buy portal':0.71, 'buy bot':1.8, 'buy tnt':0.71, 'buy magnet':1, 'buy warp':0.63, 'escape':1.2, 'end':1, 'padlock':0.89, 'unlock':0.56, 'tale growl':1, 'tale chomp':0.63, 'tale fell':0.5,
  'tale gloat':1.4, 'tale drop':0.56, 'tale land':0.44, 'tale mine':1.1, 'tale his':1.1, 'tale no':0.89, 'tale tap':0.63, 'tale break':0.63, 'tale back':0.79, 'tale echo':1.6,
  'tale stone':0.89, 'tale open':1.6, 'tale leap':0.89, 'tale tumble':0.45, 'tale spit':0.89, 'tale gulp':0.56, 'tale dig':0.89, 'tale heart':0.4, 'tale rob':1.3, 'tale rage':0.4,
  'tale more':1.1, 'tale flee':0.5, 'tale beat':0.71, 'tale close':0.25, 'aim':1.6, 'meteor':0.31, 'crash':0.36, 'rumble':0.35, 'worm':0.69, 'squeeze':0.56, 'pal':1.4, 'grab':2.3, 'slip':0.65,
  'quake':0.46, 'slump':0.63, 'smash':0.32, 'boing':0.28, 'jet':0.49, 'lucky':1.8, 'found':2, 'lost':1.2, 'fake':1, 'tax':2.2, 'squeak':0.89, 'pour':1.2, 'eek':0.63},
  OMEN={lava:1.4, mirror:5.6, upside:1.6, dark:1.1, moon:0.89, flood:0.63, ghost:1.2, slide:0.71, squeeze:0.71, meteor:0.22, worm:0.55, grudge:0.79, pals:1, crowd:2, shuffle:1.8, camo:1.4, slip:1.3,
  lift:0.71, hole:0.63, quake:0.21, sand:1.4, angry:1.1, hiccup:2.8, twin:1.1, jet:0.98, ice:2, coffee:2.2, boots:0.28, rubber:0.45, shaft:0.79, fuses:1.2, arm:1.4, dozer:1.1, army:4,
  rush:0.89, gold:6.4, thief:1.8, stakes:0.89, luck:3.2, chests:1.2, xmark:1.4, crate:0.32, goldbat:4.4, bats:5, giant:0.5, loan:1.8, magnets:2.5, cheese:1.3, bag:1.6, fools:1.6, tax:0.89,
  rust:2, load:0.28, arms:1.8, gum:2.2, squeak:5, rude:1.4, season:2.8, fog:1.4, cave:0.28, disco:1.3, film:1.3, candy:1.8, heads:1, party:1.4, rainbow:7.1};
const labelOf=(name,a,b,d,e)=>name==='chip'?'chip '+b:name==='take'?d?'steal':e==='bot'?'bot take':'take '+b:name==='buy'?'buy '+a:name==='flip'?a>0?'flip up':'flip down':name==='lap'?b?'lap hit':'lap miss':name==='tale'?'tale '+a:name==='finish'?'finish '+(a.hurt||(a.first?'first':a.buzzer||a.comeback?'comeback':a.win?'win':'lose')):name;
function hear(name,a,b,c,d,e){
  conduct(name); if(!ac||!CFG.snd)return; const t=ac.currentTime+.005, all=sfx; sfx=ac.createGain(); sfx.gain.value=LEVEL[labelOf(name,a,b,d,e)]??1; sfx.connect(all);
  try{effect(name,t,a,b,c,d,e)}finally{sfx=all}
}
function effect(name,t,a,b,c,d,e){
  switch(name){
    case'ready':if(G.twist){sfx.gain.value=OMEN[G.twist]??1;omen(G.twist,t)}break;
    case'start':combo=0;if(arcade()&&G.twist){sfx.gain.value=OMEN[G.twist]??1;omen(G.twist,t)}break;
    case'chip':(DIG[b]||DIG.s)(t,locked(b)?.6:1);if(locked(b))thud(t,.8,360,.04);break;
    case'take':if(b!=='c'&&['twin','side','boots'].includes(e))break;if(e==='bot'){zip(t,1500,620,.055,.07,'square');break}(GET[b]||GET.s)(t,1.07**Math.min(14,combo));if('wtikc'.includes(b))combo++;if(d){swish(t,900,6800,.1,.4,2.4,.07);snap(t+.1,.5);snap(t+.14,.42)}break;      // a steal ends with a snatch
    case'broke':for(let i=0;i<9;i++)puffOf(t+i*.027,.022,{type:'bandpass',f:2700*.79**i*rand(.9,1.1),q:2.6,v:.4});break;             // crumbles away
    case'fell':creak(t,.34,16,44,620,.7);grit(t+.04,14,.34,3200,8000,{d:.025,v:.16,q:1});thud(t+.36,2.8,150,.3);grit(t+.37,6,.14,350,1300,{d:.04,v:.4});break;
    case'gold':glass(t,26,.5,3000,10500,.07,.22);flutter(t,.5,5200,9000,15,.09,1.2);zip(t,600,2600,.16,.08);break;
    case'taken':suck(t,.11,480,2000,.42,1.6);break;
    case'hey':voice(t,.1,300,380,EH,EH,.6);voice(t+.095,.2,390,230,EH,EE,.6);break;
    case'jump':zip(t,340,980,.075,.2);puffOf(t,.04,{f:5000,v:.03});break;
    case'land':{const v=Math.min(.6,a*.03);puffOf(t,.06,{type:'bandpass',f:240,q:1.2,v:v*1.4});[2100,3000,2500].forEach((f,i)=>clank(t+.012+i*.022,f,v*.035,.035))}break;             // boots, and the jingle of your tools
    case'foot':for(const q of[0,.03])zip(t+q,rand(150,175),110,.014,.3);break;
    case'locked':clank(t,330,.13,.06);clank(t+.12,250,.13,.1);break;
    case'pull':zip(t,5400,2700,.025,.05);break;
    case'warp':swish(t,260,5200,.32,.5,3,.24);whirl(t,110,1500,.32,26,.22);thud(t+.33,1.6,240,.08);glass(t+.33,6,.1,3500,8000,.06,.08);break;
    case'nowarp':for(const q of [0,.08,.16])flutter(t+q,.05,300,260,48,.7,3);break;
    case'flip':if(a>0){swish(t,6200,1100,.1,.3,1.6,.03);snap(t+.1,.2,2500,.015)}else{puffOf(t,.03,{type:'bandpass',f:1400,v:.12});voice(t+.02,.13,440,215,AH,AH,.4)}break;
    case'finish':
      if(a.hurt==='lava'){grit(t,46,.9,2600,9000,{d:.018,v:.42,q:1.2});puffOf(t,.7,{type:'lowpass',f:1100,slide:180,v:.5})}
      else if(a.hurt){thud(t,1.6,560,.13,190);grit(t,15,.15,700,2800,{d:.018,v:.7});voice(t+.07,.2,350,170,EH,OO,.5)}
      else if(a.first){knock(t,700,.3,.03);knock(t+.08,480,.36,.04);horn(t+.14,57,.55,.1);horn(t+.14,64,.55,.07)}
      else if(a.buzzer||a.comeback){zip(t,420,3400,.3,.07);puffOf(t+.3,.45,{v:.26,type:'bandpass',f:3600,slide:900,q:.8});cheer(t+.05,1.5,.22);[73,76].forEach((m,i)=>horn(t+.32+i*.12,m,.13,.13));horn(t+.56,81,.8,.12);horn(t+.56,76,.8,.09)}      // a rocket first
      else if(a.win){horn(t,64,.13,.13);horn(t+.14,64,.1,.13);horn(t+.25,69,.6,.13);horn(t+.25,73,.6,.09);cheer(t+.2,.8,.12)}
      else[0,.15,.3].forEach((q,i)=>{puffOf(t+q,.03,{type:'bandpass',f:1500,v:.14});voice(t+q+.02,i>1?.32:.11,385-i*35,335-i*45,AH,AH,.55)});break;                                     // past you laughs
    case'rewind':flutter(t,.7,3200,900,34,.24,1.2);break;
    case'lob':grit(t,11,.24,5200,9500,{d:.01,v:.2,q:1});swish(t,600,1500,.12,.26,1.2,.05);break;
    case'boom':puffOf(t,.05,{v:.42,f:1500});thud(t,4.4,460,.85,50);grit(t+.1,11,.55,400,2400,{d:.05,v:.4});break;
    case'oldboom':suck(t,.42,70,620,1.6,.7,true);snap(t+.42,.2,1600,.012);break;                                                       // the same blast, backwards
    case'pry':creak(t,.08,36,58,1150,.5);snap(t,.1,3000,.006);break;
    case'chest':creak(t,.2,15,70,1500,.6);knock(t+.2,150,.5,.1);if(b==='c')glass(t+.24,16,.3,3000,9000,.07,.16);else for(let i=0;i<7;i++)clank(t+.26+i*.045+rand(0,.02),rand(1900,3600),.05,.06);if(b==='bats')hear('wake');break;
    case'rattle':grit(t,14,.42,280,820,{d:.02,v:.6,q:1.8});puffOf(t,.4,{v:.03,f:6000,a:.1});break;
    case'pour':for(let i=0;i<7;i++)plop(t+i*.075+rand(0,.03),rand(95,210),.3);puffOf(t,.7,{type:'lowpass',f:900,slide:260,v:.5,a:.05});break;
    case'eek':voice(t,.13,390,760,OH,EE,.55,.008);voice(t+.13,.1,760,560,EE,AH,.4,.01);puffOf(t+.1,.5,{type:'highpass',f:5200,slide:2600,v:.32,a:.03});grit(t+.16,12,.42,3000,7600,{d:.012,v:.3,q:1});break;             // a yelp, and then it sizzles
    case'drip':swish(t,2700,280,.34,.5,6,.06);break;
    case'shatter':snap(t,.5,2200,.018);thud(t,.7,560,.1,240);for(let i=0;i<10;i++)clack(t+rand(0,.24),rand(700,2700),.24,.02);grit(t+.02,8,.26,1500,4200,{d:.022,v:.3});break;
    case'wake':for(const i of [0,.07,.15])zip(t+i,rand(2700,3200),4200,.045,.1,'triangle');for(let i=0;i<6;i++)puffOf(t+.05+i*.06,.03,{type:'lowpass',f:700,v:.2});break;
    case'bat':zip(t,3600,1500,.07,.13,'triangle');for(let i=0;i<3;i++)puffOf(t+.07+i*.03,.02,{type:'lowpass',f:900,v:.26});plop(t+.17,380,.24);break;
    case'saw':whirl(t,1950,2150,.055,95,.1);break;
    case'aim':for(const q of[0,.13])zip(t+q,880,1640,.07,.12,'square');break;                                              // what only happens in a surprise
    case'meteor':whirl(t,2500,430,.36,31,.3);break;
    case'crash':puffOf(t,.06,{v:.5,f:900});thud(t,2.4,700,.4,120);several(14,()=>clack(t+rand(.02,.5),rand(450,2300),.26,.026));break;
    case'rumble':flutter(t,.8,210,250,9,2,1.2);several(3,i=>thud(t+i*.24,1.2,150,.14));break;
    case'worm':creak(t,.7,27,15,340,1.4);several(8,i=>clack(t+i*.085,rand(380,900),.24,.03));break;
    case'squeeze':flutter(t,.3,760,420,17,.8,1.3);clank(t+.3,230,.22,.2);thud(t+.3,2,300,.12);break;
    case'falling':thud(t,3.2,95,1.5,36);flutter(t+.05,1.2,150,64,17,.5,.8);grit(t+.12,28,1.25,170,880,{d:.07,v:.36});creak(t,.5,9,15,240,.5);break;
    case'grumble':for(let i=0,n=3+(a*4|0),at=0;i<n;i++){clack(t+at,rand(330,620),.05+a*.07,.03);puffOf(t+at,.05,{type:'bandpass',f:rand(700,1500),q:2.4,v:.14+a*.2});at+=rand(.05,.11)}thud(t+.02,.5+a*.6,230,.2,120);break;                // the rocks, closer and closer
    case'buried':puffOf(t,.09,{v:.5,f:820});thud(t,4.4,290,.5,58);thud(t+.17,3.3,190,.5,48);thud(t+.36,2.6,140,.65,42);grit(t+.05,38,1.05,140,1450,{d:.085,v:.44});for(const d of [1.12,1.25,1.33])clack(t+d,rand(700,1000),.06,.03);break;
    case'mile':knock(t,265,.42,.07);knock(t+.1,372,.3,.05);creak(t+.14,.18,26,52,760,.34);break;                 // a wooden sign, swinging
    case'further':for(let i=0;i<6;i++)zip(t+i*.045,430*1.34**i,760*1.34**i,.05,.06,'triangle');cheer(t+.18,.85,.15);break;
    case'outside':zip(t,560,1720,.19,.15);zip(t+.23,1880,830,.33,.13);swish(t+.5,3400,1500,.5,.07,.9,.2);for(const d of [.62,.7,.78,1.02,1.1,1.34,1.4,1.46])zip(t+d,rand(3300,3900),rand(4600,5600),.035,.06);break;             // somebody whistles, and birds answer
    case'bravo':for(const[d,v]of[[0,.5],[.13,.42],[.25,.55]]){puffOf(t+d,.045,{type:'bandpass',f:1150*rand(.96,1.04),q:1.2,v});puffOf(t+d,.016,{type:'bandpass',f:2300,q:.8,v:v*.5})}flutter(t+.06,.34,800,1500,12,.07,1);break;      // three claps and a bit of cloth in the wind
    case'pal':zip(t,1900,3100,.028,.14);zip(t+.05,2300,3700,.03,.14);break;
    case'grab':zip(t,3700,1500,.05,.09,'triangle');break;
    case'slip':suck(t,.2,240,2900,.6,1);whirl(t+.2,1500,300,.34,21,.2);break;
    case'quake':thud(t,1.7,620,.42,190);several(15,()=>clack(t+rand(0,.42),rand(420,1300),.26,.034));break;
    case'slump':puffOf(t,.09,{type:'lowpass',f:620,slide:240,v:.5,a:.012});break;
    case'smash':thud(t,2.6,520,.1,160);several(6,i=>clack(t+i*.018,rand(420,1500),.3,.03));snap(t,.3,1600,.014);break;
    case'boing':whirl(t,420,240,.26,19,.24);break;
    case'jet':flutter(t,.13,2000,1300,46,.4,.8);break;
    case'lucky':zip(t+.03,1500,3300,.05,.14);zip(t+.09,2100,4600,.06,.14);clank(t+.15,2700,.07,.12);break;
    case'lost':several(3,i=>knock(t+.04+i*.07,700-i*120,.2,.022));zip(t,900,380,.05,.1);break;
    case'fake':voice(t+.03,.16,260,120,OO,AH,.5,.03);glass(t,4,.04,1800,3200,.07,.06);break;
    case'tax':several(4,i=>clank(t+i*.05,3000-i*420,.09,.05));break;
    case'squeak':voice(t,.06,1050,1500,EE,EE,.3);break;
    case'found':glass(t,18,.3,2400,8800,.08,.24);cheer(t+.05,.6,.16);knock(t,430,.2,.04);break;
    case'caught':swish(t,500,4600,.07,.5,2);swish(t+.07,4600,420,.13,.5,2);horn(t+.2,45,.85,.17);horn(t+.2,46,.85,.15);horn(t+.2,52,.85,.08);thud(t+.2,2.8,160,.3);break;
    case'out':[62,61,60].forEach((m,i)=>horn(t+i*.22,m,.2,.15));horn(t+.66,59,1,.17,1);break;                      // a sad trombone
    case'lap':if(b){knock(t,900,.2,.02);clank(t+.07,1500,.17,.2);clank(t+.095,2250,.15,.32)}else{snap(t,.4,2600,.02);glass(t,7,.08,1700,4200,.08,.1);zip(t+.04,520,80,.36,.24,'triangle')}break;
    case'level':[0,.05,.095,.135,.17].forEach(q=>puffOf(t+q,.009,{type:'bandpass',f:2700,q:3,v:.6}));clank(t+.22,740,.24,.42);swish(t+.2,3000,9000,.3,.1);break;
    case'made':swish(t,2400,6800,.3,.24,.9,.13);knock(t+.31,260,.18,.04);knock(t+.37,330,.18,.04);break;
    case'buy':
      if(a==='pick'){[0,.17].forEach(q=>{clank(t+q,820,.2,.3);grit(t+q,5,.07,5000,9000,{d:.01,v:.26})});clank(t+.36,1080,.22,.55)}
      else if(a==='portal'){thud(t,1.7,330,.16);flutter(t+.03,.4,620,420,23,.8,1.6);whirl(t+.2,60,60*(1.5+S.portal*.12),.7,7,.32)}
      else if(a==='bot')[[700,1700],[1900,900],[1100,2500],[2000,1500]].forEach(([f,g],i)=>zip(t+i*.075,f,g,.055,.08,'square'));
      else if(a==='tnt'){[230,200,215].forEach((f,i)=>knock(t+i*.065,f,.32,.05));grit(t+.2,14,.32,5500,9500,{d:.01,v:.2,q:1})}
      else if(a==='magnet'){flutter(t,.26,900,1500,100,.34,3);clank(t+.26,520,.18,.05);clank(t+.31,640,.15,.06)}
      else{whirl(t,240,1100,.36,17,.2);suck(t,.36,400,3000,.24)}break;
    case'padlock':for(let i=0;i<3;i++){clank(t+i*.085,i%2?1180:1420,.16,.05);grit(t+i*.085,3,.05,2600,5200,{d:.014,v:.22})}break;                                            // rattling a padlock
    case'unlock':grit(t,4,.42,1900,3400,{d:.02,v:.28});snap(t+.58,.7,2600,.012);clank(t+.585,2050,.34,.13);swish(t+.7,1500,260,.36,.12);clank(t+1.12,640,.42,.1);clank(t+1.24,760,.26,.05);break;          // it gives, opens, and drops to the floor
    case'escape':[57,64,69,73,76].forEach((m,i)=>voice(t+.5+i*.22,3.2-i*.22,hz(m),hz(m),AH,OH,.13,.5));glass(t+1,44,2.6,3000,10000,.045,.3);puffOf(t+3.2,1.6,{v:.24,type:'bandpass',f:400,slide:9000,a:1.3});break;
    case'end':cheer(t,2.4,.2);[74,69,66,62,50].forEach((m,i)=>horn(t+.12+i*.13,m,2.3-i*.13,.08));glass(t+.5,22,1.4,3000,9000,.06,.3);break;
    case'tale':tale(a,t,b||0);break;
  }
}
/* the three films have sounds of their own */
function tale(k,t,n){
  switch(k){
    case'drop':several(11,i=>clack(t+i*.017+rand(0,.02),rand(260,760),.3,.034));puffOf(t+.03,.3,{type:'lowpass',f:520,slide:160,v:.5,a:.02});break;                    // the ceiling of the cave gives way
    case'land':voice(t+.01,.15,285,165,OH,OO,.55,.01);several(5,i=>clank(t+.03+i*.03,1380+i*430,.07,.08));break;                                                               // "Oof!", and the rattle of your tools
    case'mine':voice(t,.07,215,235,OO,AH,.35,.02);voice(t+.06,.3,250,335,AH,EE,.62,.012);voice(t+.34,.12,300,240,EE,OO,.25,.012);break;                                     // "Mine!", more or less
    case'his':suck(t,.09,900,2600,.25,2);voice(t+.09,.08,410,440,OO,AH,.32,.02);voice(t+.16,.24,470,600,AH,EE,.55,.012);break;
    case'no':voice(t,.17,320,250,OH,OH,.6);voice(t+.25,.08,215,235,OO,AH,.35,.02);voice(t+.31,.34,270,400,AH,EE,.66,.012);break;
    case'tap':glass(t,3,.012,1500+n*230,2300+n*260,.13,.2);snap(t,.4,5200,.01);thud(t,.9,300,.05);break;                                                                  // a pickaxe on crystal, higher with every crack
    case'break':tapeStop(.7);several(3,i=>glass(t+i*.09,30,.16+i*.1,[3200,1800,900][i],[11500,6200,2600][i],.1,[.3,.5,.7][i]));clank(t+.01,523,.3,.9);clank(t+.05,311,.26,1.3);snap(t,.6,6000,.02);suck(t+.36,.6,260,5200,.4,1);break;             // glass and a bell, and then time starts to run the other way
    case'back':flutter(t,1.35,640,4400,21,.3,1.5);whirl(t,170,1500,1.35,8,.15);break;
    case'echo':suck(t,.24,1200,5600,.42,2.6);glass(t+.24,10,.2,2500,6200,.07,.34);break;
    case'stone':zip(t,1150*1.06**n,2100*1.06**n,.024,.16);snap(t+.024,.5,2600,.007);clank(t+.026,620*1.06**n,.12,.16);grit(t+.04,6,.09,2400,5200,{d:.012,v:.2});break;                                                             // the portal clicks together, a little higher with every stone
    case'open':suck(t,.42,240,4800,.5,1.1);glass(t+.42,30,.8,2200,8600,.06,.5);[0,.012].forEach((q,i)=>voice(t+.42+q,1.1,[146,220][i],[196,294][i],OO,AH,.34,.12));break;
    case'leap':swish(t,620,2500,.3,.42,1.9,.13);zip(t,230,640,.24,.2,'triangle');break;
    case'tumble':whirl(t,760,170,1.45,4.6,.24);flutter(t,1.5,380,1300,6.5,.34,.9);break;
    case'spit':zip(t,1250,190,.17,.24,'triangle');puffOf(t+.03,.14,{type:'bandpass',f:820,slide:240,v:.6,q:.8});break;
    case'gulp':zip(t,250,82,.15,.42);plop(t+.17,115,.42);suck(t,.17,240,760,.4,1.2,true);break;
    case'dig':knock(t,n==='c'?760:n==='i'?610:500,.34,.035);several(3,i=>zip(t+.05+i*.045,[620,820,1090][i],[700,930,1240][i],.05,.12,'triangle'));break;
    case'heart':thud(t,1.8,96+n*12,.17);voice(t+.01,.15,190*1.17**n,214*1.17**n,OH,AH,.42);break;
    case'rob':swish(t,1300,7600,.15,.42,2.1,.11);glass(t+.12,12,.15,2100,5000,.09,.24);knock(t+.02,310,.32,.045);break;
    case'rage':voice(t,.55,148,104,EH,AH,.9,.03);voice(t+.015,.55,157,112,OH,AH,.7,.03);thud(t,2,170,.45);break;                                                             // somebody has had enough
    case'more':suck(t,.2,320,1500,.5,2.2);voice(t+.19,.24,118+n*13,86+n*9,OO,EH,.7,.02);break;
    case'flee':several(6,i=>knock(t+i*.055,180+(i&1)*70,.27,.028));voice(t+.02,.32,500,770,EH,EE,.4);break;
    case'beat':for(const [q,v] of [[0,1],[.17,.7]]){thud(t+q,(n?3:2.3)*v,46,.09);puffOf(t+q+.012,.05,{type:'lowpass',f:240,v:.5*v,a:.012})}puffOf(t+.24,.13,{type:'bandpass',f:n?1500:1150,slide:700,v:.13,q:.9,a:.05});break;                    // your heart and your breath, faster and faster
    case'growl':flutter(t,.55,170,n?240:210,13,1.3,1.1);voice(t+.04,.5,n?84:96,n?112:124,OO,AH,.6,.06);break;                                                                 // an empty stomach
    case'chomp':snap(t,.6,1700,.02);snap(t+.075,.7,1300,.026);grit(t+.09,n===2?16:9,n===2?.32:.2,600,2400,{d:.03,v:.5});if(n===1)voice(t+.3,.34,150,190,OO,OO,.4,.05);if(n===2)thud(t+.02,2.2,130,.24);break;
    case'fell':whirl(t,1500,150,1.05,9,.2);thud(t+1.1,2.2,150,.2);break;                                                                                                      // all the way down
    case'gloat':several(5,i=>voice(t+i*.13+rand(0,.03),.1,rand(330,470),rand(300,400),AH,EE,.3));break;
    case'close':swish(t,260,6200,.15,.6,1.2,.13);thud(t+.15,3.3,110,.5,40);break;
  }
}
