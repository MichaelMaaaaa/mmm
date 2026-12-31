/* Me, Myself & Mine: the music, worked out sample by sample, so there are no recordings to load.
   The song is exactly 10 seconds long: 32 beats, one loop. Every tool adds an instrument. */
const SR=44100, BEAT=.3125, E8=BEAT/2, SONG=10, hz=n=>440*2**((n-69)/12), PI2=Math.PI*2;
const pair=n=>[new Float32Array(n),new Float32Array(n)], Tape=()=>({mix:pair(SR*SONG),echo:pair(SR*SONG)});
const blep=(p,w)=>p<w?(p/=w,p+p-p*p-1):p>1-w?(p=(p-1)/w,p*p+p+p+1):0;      // rounds off hard edges, so high notes don't buzz
function layNote([L,R],t,f,d,{type='square',v=.1,a=.004,hold=0,slide=0,cut=0,pan=0,vib=0}={}){
  const s=Math.round(t*SR), n=Math.min(Math.round(d*SR),L.length-s); if(n<=0)return;
  const gl=v*Math.min(1,1-pan), gr=v*Math.min(1,1+pan), A=Math.max(1,a*SR), H=Math.min(n-1,Math.max(A,hold*SR)), k=Math.exp(Math.log(.0008)/(n-H+1)), lp=1-Math.exp(-PI2*cut/SR), bend=slide?(slide/f)**(1/n):1;
  let p=0, e=0, y=0, z=0, x=0;
  for(let i=0;i<n;i++){
    const w=(vib?f*(1+.009*Math.min(1,i/n*1.4)*Math.sin(i/SR*PI2*6.2)):f)/SR; p+=w; if(p>=1)p-=1; f*=bend;
    if(type==='sine')x=Math.sin(p*PI2);else if(type==='triangle')x=4*Math.abs(p-.5)-1;else if(type==='square')x=(p<.5?1:-1)+blep(p,w)-blep((p+.5)%1,w);else x=2*p-1-blep(p,w);
    e=i<A?i/A:i<H?1:e*k; if(cut){y+=lp*(x-y);z+=lp*(y-z);x=z}
    L[s+i]+=x*e*gl; R[s+i]+=x*e*gr;
  }
}
let grain=9;
function layHiss([L,R],t,d,{v=.1,type='highpass',f=6000,q=.7,slide=0,a=.002,pan=0}={}){
  const s=Math.round(t*SR), n=Math.min(Math.round(d*SR),L.length-s); if(n<=0)return;
  const gl=v*Math.min(1,1-pan), gr=v*Math.min(1,1+pan), A=Math.max(1,a*SR), k=Math.exp(Math.log(.0008)/(n-A+1)), damp=Math.min(1.8,1/q), bend=slide?(slide/f)**(1/n):1; let e=0, lo=0, bd=0, hi=0;
  for(let i=0;i<n;i++){
    grain=(grain*16807)%2147483647; const x=grain/1073741823.5-1, g=2*Math.sin(Math.PI*Math.min(f,12000)/(2*SR)); f*=bend;
    for(let j=0;j<2;j++){hi=x-lo-damp*bd;bd+=g*hi;lo+=g*bd} e=i<A?i/A:e*k;
    const y=(type==='lowpass'?lo:type==='bandpass'?bd*damp:hi)*e; L[s+i]+=y*gl; R[s+i]+=y*gr;
  }
}

/* ---------- instruments; c is a tape, or the live sound output in sound.js ---------- */
const note=(c,to,...a)=>(c.mix?layNote:liveNote.bind(null,c))(to,...a), hiss=(c,to,...a)=>(c.mix?layHiss:liveHiss.bind(null,c))(to,...a);
const kick=(c,to,t,v=.5)=>{note(c,to,t,150,.16,{type:'sine',v,a:.001,slide:44});hiss(c,to,t,.012,{v:v*.3,f:2500})};
const snare=(c,to,t,v=.24)=>{hiss(c,to,t,.13,{v,type:'bandpass',f:2100,q:.6});note(c,to,t,210,.08,{type:'triangle',v:v*.8,a:.001,slide:150})};
const hat=(c,to,t,v=.05,d=.035)=>hiss(c,to,t,d,{v,f:8200,pan:.25});
const block=(c,to,t,f,v=.12)=>note(c,to,t,f,.06,{type:'sine',v,a:.001,slide:f*.86});
const mallet=(c,to,t,f,v=.2,d=.32,pan=0)=>{note(c,to,t,f,d,{type:'sine',v,a:.002,pan});note(c,to,t,f*4,d*.22,{type:'sine',v:v*.35,a:.001,pan});note(c,to,t,f*2,d*.5,{type:'triangle',v:v*.18,a:.002,pan})};
const bell=(c,to,t,f,v=.08,d=.7,pan=0)=>{note(c,to,t,f,d,{type:'sine',v,a:.002,pan});note(c,to,t,f*2.76,d*.5,{type:'sine',v:v*.35,a:.001,pan})};

/* ---------- the song: Am Am F G  Am C F E, then the finish lands on A ---------- */
const BARS=[[45,[57,60,64]],[45,[57,60,64]],[41,[53,57,60]],[43,[55,59,62]],[45,[57,60,64]],[48,[60,64,67]],[41,[53,57,60]],[40,[56,59,64]]];
const TUNE=[69,0,72,0,76,0,74,72, 76,0,0,0,69,0,71,0, 72,0,77,0,76,0,74,72, 74,0,0,71,0,67,0,0, 69,0,72,0,76,0,81,79, 76,0,0,79,0,76,74,0, 77,0,76,77,0,76,74,72, 76,0,80,0,83,0,88,0];
function songBar(c,n,bar){                    // n is the tool: more tools, more instruments
  const {mix,echo}=c, t=bar*BEAT*4, [root,chord]=BARS[bar], build=bar>=6;
  [0,null,0,12,null,0,7,12].forEach((s,i)=>{if(build)s=i%2?12:0;if(s===null)return;note(c,mix,t+i*E8,hz(root-12+s),E8*1.25,{type:'triangle',v:.2,cut:1500});note(c,mix,t+i*E8,hz(root+s),E8,{type:'square',v:n>1?.05:.035,cut:1300});if(n>1)note(c,mix,t+i*E8,hz(root-12+s),E8*.9,{type:'sawtooth',v:.08,cut:1100})});
  for(let i=0;i<8;i++){
    const u=t+i*E8, m=TUNE[bar*8+i];
    if(!n){if([0,3,6].includes(i))block(c,mix,u,i?1180:880,.28);if(i%2)hiss(c,mix,u,.05,{v:.15,type:'bandpass',f:5200,q:1.4});if(i===4)hiss(c,mix,u,.07,{v:.24,type:'bandpass',f:1500,q:1})}
    else{if([0,3,4].includes(i)||build&&i%2===0)kick(c,mix,u,.36);if(i===2||i===6)snare(c,mix,u,.3);hat(c,mix,u,i%2?.13:.07,i===7?.09:.035)}
    if(build&&n&&(bar===7||i>3))for(let j=0;j<2;j++)snare(c,mix,u+j*E8/2,.05+(bar-6)*.06+i*.012);
    if(m){
      if(n<3)mallet(c,echo,u,hz(m),.36,.34);
      else{const k=TUNE.slice(bar*8+i+1).findIndex(x=>x), d=Math.min(4,k<0?1:k+1)*E8;note(c,echo,u,hz(m),d+.05,{v:.15,hold:d*.55,cut:6500,vib:d>.3?1:0});note(c,echo,u,hz(m)*1.004,d,{type:'sawtooth',v:.055,hold:d*.5,cut:4200});if(i%2===0)mallet(c,mix,u,hz(m-12),.09,.2)}
      if(n>3)bell(c,echo,u+E8/2,hz(m+12),.08,.4,i%4<2?-.4:.4);
    }
  }
  if(n>1)for(let i=0;i<16;i++){const k=[0,1,2,3,2,1][i%6];note(c,mix,t+i*E8/2,hz((k===3?chord[0]+12:chord[k])+12),.085,{v:(i%4?.045:.07)*(build?1.25:1),pan:i%2?.45:-.45,cut:6000})}
  if(n>2)for(const k of chord)note(c,mix,t,hz(k),BEAT*3.9,{type:'sawtooth',v:.034,a:.05,hold:BEAT*3,cut:1800,pan:(k%3-1)*.4});
  if(bar===7){hiss(c,mix,7,3,{v:.1+n*.012,type:'bandpass',f:500,q:1.1,slide:7000,a:2.6});for(let i=0;i<3;i++)block(c,mix,7+i,1320+i*180,.22);for(let i=0;i<4;i++)block(c,mix,9+i*.25,1860,.14+i*.03)}
}
function calmBar(c,_,bar){                    // between loops: half the speed, same key
  const {mix,echo}=c, q=BEAT*2, [root,ch]=[[45,[57,60,64,67]],[41,[53,57,60,64]],[48,[55,60,64,67]],[43,[55,59,62,67]]][bar], t=bar*q*4;
  note(c,mix,t,hz(root-12),q*3.8,{type:'triangle',v:.12,a:.02,hold:q*3,cut:700}); for(const k of ch)note(c,mix,t,hz(k),q*3.95,{type:'triangle',v:.075,a:.4,hold:q*3.3,cut:2200,pan:(k%5-2)*.2});
  [[0,2],[1.5,3],[2,1],[3,2],[3.5,3]].forEach(([b,k],i)=>{if((bar+i)%4!==3)mallet(c,echo,t+b*q,hz(ch[k]+12),.2,.7,i%2?.3:-.3)}); for(const b of [1,3])block(c,mix,t+b*q,1100,.08); for(let b=0;b<4;b++)hiss(c,mix,t+(b+.5)*q,.05,{v:.035,f:7000});
}
function press(c){                            // add the echo, then squash the peaks
  const D=Math.round(E8*3*SR); for(let k=0;k<2;k++){const e=c.echo[k],m=c.mix[k];for(let i=D;i<e.length;i++)e[i]+=e[i-D]*.32;for(let i=0;i<m.length;i++)m[i]=Math.tanh((m[i]+e[i])*1.15)*.9}
  return c.mix;
}
const rests=typeof setTimeout==='function'?()=>new Promise(r=>setTimeout(r,0)):()=>Promise.resolve(), tapes={};
function record(id){                          // 'calm', or the number of a tool
  return tapes[id]||(tapes[id]=(async()=>{const c=Tape(), n=id==='calm'?4:8;for(let b=0;b<n;b++){(n===4?calmBar:songBar)(c,+id,b);await rests()}return{pcm:press(c)}})());
}
