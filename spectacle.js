/* Me, Myself & Mine: how each surprise looks.
   sky    behind everything, above ground          back   on the rock, before anyone is drawn
   front  over the people, before the light        lamps  extra light
   glow   things that shine by themselves          last   over the finished picture                see  what happens at an event */
const HUES=['#ff5a6e','#ffa04d','#ffe066','#7ef29a','#6fc8ff','#c79bff'], ink2='#1c1018';
const VICTIM=ramp('#5a2342 #8e3a5c #c4607a #e9a08f #ffd9c0'), EARTH=ramp('#0b2a5a #1c5fa8 #3f93d6 #8fd0f2 #ffffff'), GOLDEN=ramp('#8a5a12 #c98f1d #f2bf38 #ffe07a #fff6c9');
const wash=(g,mode,c,y,h)=>{g.globalCompositeOperation=mode;g.fillStyle=c;g.fillRect(0,y,AW,h);g.globalCompositeOperation='source-over'};
const each2=(top,AH,f)=>{for(let r=Math.max(TOP,Math.floor(top/U));r<=Math.min(ROWS-1,Math.ceil((top+AH)/U));r++)for(let c=0;c<COLS;c++)f(c,r,G.grid[r*COLS+c],r*COLS+c)};
const CELL=Math.ceil(R)/R, glyph=(g,x,y,rows,c)=>rows.forEach((row,j)=>[...row].forEach((k,i)=>{if(k!=='.')fx(g,fine(x)+i*CELL,fine(y)+j*CELL,CELL,CELL,c)}));             // signs drawn square by square, each square some whole pixels wide
const X3=['....xxx','x.x...x','.x...xx','x.x...x','....xxx'], HEARTLET=['.x.x.','xxxxx','xxxxx','.xxx.','..x..'];
function look(){                               // how you are drawn right now
  const p=G.you, on=G.st==='run', x=p.x*U, y=p.y*U; return{set:G.twist==='thief'?'thief':'you',f:p.f,lvl:S.lvl,pose:pose(on?p.vx:0,p.vy,p.walk,on?p.ground:true),dig:on&&inp.dig&&p.tgt>=0,ang:p.tgt>=0?Math.atan2(mid(p.tgt)[1]-y,mid(p.tgt)[0]-x):Math.atan2(p.aim[1],p.aim[0]),swing:p.swing};
}
const known2=new Set();                        // hidden ore you've already found
const hiddenAt=(i,k)=>G.twist==='camo'&&'ick'.includes(k)&&!known2.has(i)&&(G.st==='run'||G.st==='ready'||G.st==='freeze');
const live2=()=>G.st==='run'||G.st==='freeze'||G.st==='ready';

const FX={
  moon:{sky(g,h){for(let n=0;n<90;n++)fx(g,hash(n,301)*AW,hash(n,302)*h,hash(n,303)<.3?1:.67,hash(n,303)<.3?1:.67,hash(n,303)<.3?'#fff':'#9fb0d8');g.drawImage(KIT.planet,86,h-86)},day:1.05,
    back(g,top,AH){wash(g,'saturation','rgba(128,128,128,.8)',Math.max(0,TOP*U-12-top),AH);wash(g,'multiply','#c3cbe6',Math.max(0,TOP*U-top),AH)}},
  flood:{front(g,top,AH){const y=WATER*U,T=view.clock;g.fillStyle='rgba(24,98,190,.4)';for(let x=0;x<AW;x++)g.fillRect(x,y+Math.round(Math.sin(x*.12+T*.06)*1.2),1,AH*2);if(G.st==='run'&&T%11===0&&G.you.y>WATER)bit(G.you.x*U+G.you.f*4,G.you.y*U-6,rnd1(.2),-.5,60,'#d9f7ff',Math.random()<.4?2:1,'ember')},
    glow(g,top,AH){const y=WATER*U,T=view.clock;for(let x=0;x<AW;x++)if(isOpen(x/U|0,WATER)||isOpen(x/U|0,WATER-1))px(g,x,y+Math.round(Math.sin(x*.12+T*.06)*1.2),1,1,'#e9fbff');g.globalCompositeOperation='lighter';for(let n=0;n<9;n++){const yy=Math.max(y+6,top)+((n*37+T*.15)%AH),a=.05+.04*Math.sin(T*.05+n);g.globalAlpha=a;for(let x=0;x<AW;x+=2)px(g,x,yy+Math.sin(x*.09+n*2+T*.04)*4,2,1,'#9fe4ff')}g.globalAlpha=1;g.globalCompositeOperation='source-over'}},
  ghost:{lamps(o){o.push([G.you.x*U,G.you.y*U,[.8,.95,1],.9])},glow(g){const p=G.you;g.globalCompositeOperation='lighter';g.globalAlpha=.5;g.drawImage(HALO.ice,p.x*U-20,p.y*U-22,40,40);g.globalAlpha=1;g.globalCompositeOperation='source-over'}},
  slide:{front(g,top,AH){const y=roofAt(G.t)*U,T=view.clock;if(y<top-20)return;px(g,0,top-4,AW,Math.max(0,y-top),'#2a2136');for(let n=0;n<70;n++){const yy=top+hash(n,311)*Math.max(0,y-top);blob(g,hash(n,312)*AW,yy,4+hash(n,313)*5,RAMP[yy<14*U?'d':yy<26*U?'s':'h'],'#140e1c')}for(let n=0;n<13;n++)blob(g,n*12+hash(n,314)*6,y-3+Math.sin(T*.7+n*2)*2,7+hash(n,315)*4,RAMP[y<14*U?'d':y<26*U?'s':'h'],'#140e1c');if(G.st==='run'&&T%2===0)bit(Math.random()*AW,y+4,rnd1(.4),1,40,'s',Math.random()*4|0,'chip')}},
  squeeze:{front(g,top,AH){const n=G.t>=450?3:G.t>=300?2:G.t>=150?1:0,k=ease(clamp((G.t%150)/12,0,1)),w=(n-1+k)*U;if(n)for(const s of [0,1]){for(let y=Math.max(TOP*U,Math.floor(top/9)*9);y<top+AH;y+=9){const x=s?AW-w:w;g.save();g.translate(x,y+4.5);g.scale(s?-1:1,1);g.drawImage(KIT.spike,-1,-5);g.restore()}}}},
  meteor:{lamps(o){for(const m of G.rocks||[])if(!m.t)o.push([(m.c+.5)*U,m.y*U,[1,.7,.35],1.5])},
    glow(g,top,AH){for(const m of G.rocks||[]){const X=m.c*U;if(m.t){const a=.42+.2*Math.sin(m.t*.55);g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,40,24,${a})`;g.fillRect(X+1,top,14,AH);g.fillStyle='rgba(255,140,110,.85)';g.fillRect(X,top,1,AH);g.fillRect(X+15,top,1,AH);for(let n=0;n<8;n++){const y=top+((n*34+(62-m.t)*3)%AH);g.fillStyle='rgba(255,120,80,.7)';for(let q=0;q<5;q++){g.fillRect(X+3+q,y+q,1,2);g.fillRect(X+12-q,y+q,1,2)}}g.globalCompositeOperation='source-over'}else{const y=m.y*U;for(let q=1;q<9;q++){g.globalAlpha=1-q/9;blob(g,X+8+rnd1(1.5),y-q*6,8-q*.7,RAMP.fire)}g.globalAlpha=1;blob(g,X+8,y,8.5,ramp('#3a1a14 #6b2f18 #b3581f #ff8a2a #ffe07a'),'#2a0f0a');g.save();g.translate(X+8,y);g.rotate(view.clock*.12);for(const[a,q]of[[.4,1.9],[2.3,1.4],[4.1,1.7]])g.drawImage(softOf('#5a1f10',.8),Math.cos(a)*4-q,Math.sin(a)*4-q,q*2,q*2);g.restore()}}}},
  worm:{front(g,top,AH){const w=G.worm;if(!w)return;const T=view.clock,y=(w.r+1)*U;if(w.t<0){if(T%2)for(let n=0;n<3;n++)bit(Math.random()*AW,w.r*U+Math.random()*32,rnd1(.4),-.4,18,'d',Math.random()*4|0,'chip');return}
      for(let k=6;k>=0;k--){const x=(w.x-w.dir*k*.9)*U,yy=y+Math.sin(T*.3+k*.9)*2.5;blob(g,x,yy,k?14-k*1.1:15,VICTIM,'#2b1026');if(k)for(let q=-9;q<10;q+=3)px(g,x-w.dir*3,yy+q,1,2,'rgba(43,16,38,.45)')}
      const hx=w.x*U+w.dir*7,hy=y+Math.sin(T*.3)*2.5,open=5+Math.abs(Math.sin(T*.25))*3;blob(g,hx,hy,open,ramp('#12040e #1c0816 #2b0c20 #2b0c20 #3a1230'));for(let n=0;n<8;n++){const a=n/8*TAU+T*.03;g.save();g.translate(hx+Math.cos(a)*open,hy+Math.sin(a)*open);g.rotate(a+Math.PI/2);g.drawImage(KIT.tooth,-2.5,-1);g.restore()}},
    glow(g,top){const w=G.worm;if(!w||w.t>=0)return;const on=(view.clock>>2)&1,X=w.dir>0?3:AW-14,y=(w.r+1)*U;g.fillStyle=on?'rgba(255,90,60,.30)':'rgba(255,90,60,.14)';g.fillRect(0,w.r*U,AW,32);for(let n=0;n<3;n++){g.fillStyle=on?'#ff7a63':'#fff';g.beginPath();const x=X+w.dir*n*9;g.moveTo(x+(w.dir>0?8:0),y);g.lineTo(x+(w.dir>0?0:8),y-7);g.lineTo(x+(w.dir>0?0:8),y+7);g.fill()}}},
  grudge:{front(){view.mood=Math.max(view.mood,40)},lamps(o){const q=pastSpot();if(q)o.push([q[0]*U,q[1]*U,[1,.35,.3],1])}},
  pals:{glow(g){const q=pastSpot(),p=G.you;if(!q||!live2())return;const d=Math.hypot(q[0]-p.x,q[1]-p.y);if(d>5)return;const n=Math.ceil(d*2),on=d<1.9;for(let k=1;k<n;k++){const u=(k+(view.clock*.03)%1)/n,x=lerp(p.x,q[0],u)*U,y=lerp(p.y,q[1],u)*U;glyph(g,Math.round(x)-2,Math.round(y)-2,HEARTLET,on?'#ff8fb8':'rgba(255,190,214,.35)')}}},
  crowd:{front(g){for(const o of G.crowd||[]){const r=o.run,n=Math.min(G.st==='rewind'?G.t:G.t,r.x.length-1),m=Math.max(0,n-1),vx=(r.x[n]-r.x[m])*60,vy=(r.y[n]-r.y[m])*60,t=r.g[n]??-1,[tx,ty]=t>=0?mid(t):[0,0];miner(g,r.x[n]*U,r.y[n]*U,{set:'ghost',f:r.f[n]||1,lvl:r.lvl||0,pose:G.st==='ready'?'idle':pose(vx,vy,n*.09,Math.abs(vy)<.7),dig:t>=0&&G.st==='run',ang:Math.atan2(ty-r.y[n]*U,tx-r.x[n]*U),swing:n,alpha:.55})}},lamps(o){for(const c of G.crowd||[]){const n=Math.min(G.t,c.run.x.length-1);o.push([c.run.x[n]*U,c.run.y[n]*U,[.42,.85,1],.5])}}},
  lift:{front(g){if(!G.lift)return;const x=fine(G.lift[0]*U),y=fine((G.lift[1]+2)*U);fx(g,x-.9,0,1.8,y-33,'#2a2436');fx(g,x-.45,0,.9,y-33,'#a9b2c6');g.drawImage(KIT.cage,x-14,y-32);for(let n=0;n<3;n++)fx(g,x-6+n*6,y-28,.67,26,'rgba(255,214,120,.4)')}},
  hole:{lamps(o){for(const[x,y]of G.holes||[])o.push([x*U,y*U,[.5,1,.95],.95])},glow(g){for(const[x,y]of G.holes||[]){const k=G.cool>0?.2:.34+Math.sin(view.clock*.1)*.03;swirl(g,x*U,y*U,view.clock*2,k);g.fillStyle='#bffaf0';for(let n=0;n<26;n++){const a=n/26*TAU+view.clock*.04;g.fillRect(Math.round(x*U+Math.cos(a)*25*k),Math.round(y*U+Math.sin(a)*27*k),1,1)}}}},
  angry:{front(g,top,AH){const T=view.clock;each2(top,AH,(c,r,k,i)=>{if(k!=='k')return;const X=c*U+(hash(i,1,320)*60+T|0)%60<4?1:0,x=c*U+X,y=r*U;px(g,x+3,y+5,4,1,'#ff5a3c');px(g,x+9,y+5,4,1,'#ff5a3c');px(g,x+6,y+6,1,1,'#ff5a3c');px(g,x+9,y+6,1,1,'#ff5a3c');px(g,x+4,y+7,2,2,'#ffe07a');px(g,x+10,y+7,2,2,'#ffe07a');px(g,x+6,y+11,4,1,'#ff5a3c')})},lamps(o){for(const f of G.fuses||[])o.push([f[1]%COLS*U+8,(f[1]/COLS|0)*U+8,[1,.6,.3],1])}},
  hiccup:{glow(g){const left=120-(G.t+1)%120;if(G.st!=='run'||left>40)return;const p=G.you,a=(1-left/40)*(.5+.5*Math.sin(G.t*.9));g.globalCompositeOperation='lighter';g.globalAlpha=a;g.drawImage(HALO.red,p.x*U-30,p.y*U-30,60,60);g.globalAlpha=1;g.globalCompositeOperation='source-over'}},
  twin:{front(g){if(!live2()&&G.st!=='rewind')return;const o=look();miner(g,AW-G.you.x*U,G.you.y*U,{...o,set:'gold',f:-o.f,ang:Math.PI-o.ang})},lamps(o){o.push([AW-G.you.x*U,G.you.y*U-5,[1,.86,.5],.9])},glow(g){for(let y=Math.floor(view.cam/6)*6;y<view.cam+260;y+=6)px(g,AW/2,y,1,3,'rgba(255,224,122,.28)')}},
  jet:{behind(g){const p=G.you,x=p.x*U,y=p.y*U-STANDS,f=p.f<0?-1:1;g.save();g.translate(fine(x+f*(-6.6)),fine(y+-1));g.scale(f,1);if(0){g.imageSmoothingEnabled=true;g.rotate(0)}g.drawImage(KIT.jet,-5,-8);g.restore()},front(g){const p=G.you,x=p.x*U-p.f*7,y=p.y*U-STANDS;if(G.st==='run'&&inp.jump)for(let n=0;n<2;n++)bit(x+rnd1(2),y+7,rnd1(.4),1.6+Math.random(),11,'',3+Math.random()*2.5,'fire')},lamps(o){if(inp.jump&&G.st==='run')o.push([G.you.x*U,G.you.y*U+12,[1,.7,.3],1])}},
  ice:{back(g,top,AH){const solidAt=(c,r)=>!isOpen(c,r);each2(top,AH,(c,r)=>{const X=c*U,Y=r*U;if(solidAt(c,r)&&isOpen(c,r-1))for(let x=0;x<U;x++){const h=2+Math.round(noise(X+x,r,3,330)*3);px(g,X+x,Y,1,h,'#f4fcff');px(g,X+x,Y+h,1,1,'#a9dcf2')}if(isOpen(c,r)&&solidAt(c,r-1))for(let n=0;n<3;n++){const h=3+hash(c*3+n,r,331)*7|0,x=X+2+n*5;for(let q=0;q<h;q++)px(g,x+(q>h*.6?1:0),Y+q,q>h*.6?1:2,1,q<2?'#d9f4ff':'#9fd8f0')}})},
    front(g,top,AH){for(let n=0;n<46;n++){const y=(hash(n,332)*300+view.clock*(.35+hash(n,333)*.4))%300-190;if(y<TOP*U-2)px(g,(hash(n,334)*AW+Math.sin(view.clock*.02+n)*8+AW)%AW,y,hash(n,335)<.3?2:1,1,'#ffffff')}},last(g,top,AH){g.fillStyle='rgba(110,196,255,.13)';g.fillRect(0,0,AW,AH)}},
  coffee:{front(g){const p=G.you,o=G.run;if(G.st==='run')for(const[d,a]of[[9,.14],[6,.24],[3,.36]]){const n=o.x.length-1-d;if(n>=0)miner(g,o.x[n]*U,o.y[n]*U,{...look(),dig:false,f:o.f[n],alpha:a})}if(view.clock%7===0&&live2())bit(p.x*U+rnd1(3),p.y*U-14,rnd1(.12),-.35,34,'rgba(255,255,255,.45)',2,'puff')}},
  boots:{front(g){const p=G.you,P=POSES[pose(G.st==='run'?p.vx:0,p.vy,p.walk,G.st==='run'?p.ground:true)]||STAND,f=p.f<0?-1:1;for(const n of [1,0]){const[a,b]=P.feet[n];g.save();g.translate(fine(p.x*U+f*a),fine((p.y+HH)*U-STANDS+b));g.scale(f,1);g.drawImage(KIT.boot,-6,-7.5,11,8.25);g.restore()}}},
  rush:{glow(g,top,AH){each2(top,AH,(c,r,k)=>{if(k==='i'){glyph(g,c*U+6,r*U+6,X3,'#2b1720');glyph(g,c*U+5,r*U+5,X3,'#ffe066')}})}},
  stakes:{glow(g){const p=G.you,u=(view.clock%50)/50,x=fine(p.x*U),y=fine(p.y*U-27+Math.sin(view.clock*.1)*1.5),w=Math.max(.8,Math.abs(Math.cos(u*TAU))*13);if(!live2())return;g.drawImage(KIT.coin,x-w/2,y-6.5,w,13)}},
  luck:{front(g){const p=G.you;g.save();g.translate(p.x*U,p.y*U-24+Math.sin(view.clock*.1)*1.2);g.rotate(Math.sin(view.clock*.07)*.22);g.imageSmoothingEnabled=true;g.drawImage(KIT.clover,-5.5,-5);g.restore()}},
  xmark:{front(g){const i=G.x;if(!(i>=0))return;const k=1+Math.sin(view.clock*.12)*.05;g.drawImage(KIT.cross,i%COLS*U+8-8*k,(i/COLS|0)*U+8-8*k,16*k,16*k)},lamps(o){if(G.x>=0)o.push([G.x%COLS*U+8,(G.x/COLS|0)*U+8,[1,.5,.45],.6])}},
  crate:{front(g){if(G.st!=='ready'&&!(G.st==='run'&&G.t<70))return;const u=ease(clamp(readyFor/45,0,1)),x=100,y=lerp(-60,TOP*U-9.4,u),sway=u<1?Math.sin(readyFor*.16)*.09:0;g.save();g.imageSmoothingEnabled=true;g.translate(x,y);g.rotate(sway);if(u<1||G.st==='ready'){g.strokeStyle='#d9c39a';g.lineWidth=.5;for(const q of [-9.6,-4,4,9.6]){g.beginPath();g.moveTo(q,-18.5);g.lineTo(q*.6,-5);g.stroke()}g.drawImage(KIT.chute,-13,-30)}g.drawImage(KIT.crate,-9,-8);g.restore()}},
  magnets:{front(g){const p=G.you;g.drawImage(ICON.magnet,Math.round(p.x*U)-6,Math.round(p.y*U)-27+Math.round(Math.sin(view.clock*.12)*1.5))},glow(g){if(G.st!=='run')return;const p=G.you,u=(view.clock%36)/36,R=50*(1-u),n=Math.ceil(R*3);g.globalAlpha=u*.35;g.fillStyle='#fff';for(let k=0;k<n;k++){const a=k/n*TAU;g.fillRect(Math.round(p.x*U+Math.cos(a)*R),Math.round(p.y*U+Math.sin(a)*R),1,1)}g.globalAlpha=1}},
  loan:{glow(g){const p=G.you;for(let n=0;n<3;n++){const t=(view.clock+n*17)%50;if(t<14){const x=Math.round(p.x*U+Math.cos(n*2.1+view.clock*.05)*11),y=Math.round(p.y*U-8+Math.sin(n*2.1)*9),s=t<4||t>10?0:1;px(g,x-s,y,1+s*2,1,'#fff');px(g,x,y-s,1,1+s*2,'#fff')}}}},
  cheese:{back(g,top,AH){wash(g,'color','rgba(255,200,60,.62)',Math.max(0,TOP*U+4-top),AH);wash(g,'soft-light','rgba(255,232,150,.5)',Math.max(0,TOP*U+4-top),AH)}},
  candy:{back(g,top,AH){const q=g.createLinearGradient(0,0,AW,AH);['#ff8fc7','#ffe08a','#9df0d0','#a5b8ff','#ff9fe0'].forEach((c,n)=>{q.addColorStop(n/5,c);q.addColorStop((n+1)/5,c)});g.globalAlpha=.7;wash(g,'color',q,Math.max(0,TOP*U-12-top),AH);g.globalAlpha=.3;wash(g,'soft-light','#ffffff',Math.max(0,TOP*U-top),AH);g.globalAlpha=1;each2(top,AH,(c,r,k)=>{if(!'dsh'.includes(k))return;for(let n=0;n<3;n++){const h=hash(c*7+n,r,340);if(h<.75){const x=c*U+hash(c,r*5+n,341)*13,y=r*U-Math.floor(top)*0+hash(c,r*5+n,342)*14;px(g,x,y-Math.floor(top),h<.4?3:1,h<.4?1:3,HUES[h*97%6|0])}}})}},
  disco:{lamps(o){const b=G.t/18.75,T=view.clock;for(let n=0;n<5;n++){const c=hex(HUES[(n+Math.floor(b))%6]).map(v=>v/255);o.push([AW/2+Math.cos(T*.03+n*1.26)*58,view.cam+100+Math.sin(T*.023+n*2)*80,c,1.05])}},
    glow(g,top,AH){const T=view.clock,b=Math.floor(G.t/18.75);each2(top,AH,(c,r)=>{if(isOpen(c,r)&&!isOpen(c,r+1)&&r+1<ROWS){g.globalAlpha=.55;px(g,c*U+1,r*U+14,14,2,HUES[(c+r+b)%6]);g.globalAlpha=1}});const y=Math.round(view.cam+(view.H/LP>200?62:52));g.globalCompositeOperation='lighter';for(let n=0;n<6;n++){const a=T*.012+n*TAU/6;g.globalAlpha=.10;g.fillStyle=HUES[(n+b)%6];g.beginPath();g.moveTo(AW/2,y);g.lineTo(AW/2+Math.cos(a)*260,y+Math.sin(a)*260);g.lineTo(AW/2+Math.cos(a+.16)*260,y+Math.sin(a+.16)*260);g.fill()}g.globalAlpha=1;g.globalCompositeOperation='source-over';fx(g,AW/2-.4,y-32,.8,24,'#8d96a8');g.save();g.translate(AW/2,y);g.scale(T>>4&1?-1:1,1);g.drawImage(KIT.disco,-10.5,-10.5);g.restore();for(let n=0;n<5;n++){const a=hash(n,T>>3,352)*TAU,q=hash(n,T>>3,353)*7,l=1.6*Math.sin((T%8)/8*Math.PI);fx(g,AW/2+Math.cos(a)*q-l,y+Math.sin(a)*q-.17,l*2,.34,'#fff');fx(g,AW/2+Math.cos(a)*q-.17,y+Math.sin(a)*q-l,.34,l*2,'#fff')}}},
  film:{last(g,top,AH){wash(g,'saturation','#808080',0,AH);wash(g,'multiply','#f0e2c4',0,AH);const T=view.clock;if(CALM)return;for(let n=0;n<3;n++)if(hash(n,T>>2,360)<.5)px(g,hash(n,T>>3,361)*AW,0,1,AH,'rgba(255,250,235,.22)');for(let n=0;n<7;n++)px(g,hash(n,T>>1,362)*AW,hash(n,T>>1,363)*AH,hash(n,T>>1,364)*2+1,1,'rgba(20,14,10,.6)');g.fillStyle=`rgba(255,248,225,${.03+.05*hash(T>>2,365)})`;g.fillRect(0,0,AW,AH)}},
  rainbow:{front(g){const o=G.run,N=o.x.length;if(G.st!=='run'&&G.st!=='freeze')return;for(let n=Math.max(0,N-95);n<N;n++){const a=(n-N+95)/95;g.globalAlpha=a*.85;for(let k=0;k<6;k++)px(g,o.x[n]*U-1,o.y[n]*U-5+k*2+Math.sin(n*.3)*.8,2,2,HUES[k])}g.globalAlpha=1}}
};
const BANKS=later({0:()=>bank(0),1:()=>bank(1),2:()=>bank(2)}), bank=v=>{const[c,b]=mk(68,30);for(let k=0;k<5;k++)blob(b,13+k*10.5,15+Math.sin(k*2+v*1.7)*3,8+(k+v)%2*3,ramp('#dfe5ee #e8edf4 #f2f5f9 #ffffff #ffffff'));return c};      // clouds for the fog, drawn once: painting them again every frame was slow
Object.assign(FX,{
  shaft:{back(g,top,AH){if(!G.shaft)return;const[c,d]=G.shaft;for(let y=TOP*U-8;y<(d+1)*U;y+=8)if(y>top-10&&y<top+AH)g.drawImage(KIT.rung,c*U,y-top-2)}},
  fuses:{behind(g){const p=G.you,x=p.x*U,y=p.y*U-STANDS,f=p.f<0?-1:1; for(let n=0;n<3;n++){g.save();g.translate(fine(x-f*(6.4+n*1.1)),fine(y-3+n*1.6));g.rotate(-f*(.35-n*.12));g.drawImage(STICK,-2.5,-4.5);g.restore()}},glow(g){if(view.clock%4<2){const p=G.you,x=p.x*U,y=p.y*U-STANDS,f=p.f<0?-1:1; for(let n=0;n<3;n++)fx(g,x-f*(7+n*1.3)+rnd1(1),y-8+n*1.4+rnd1(1),.8,.8,n%2?'#ffb03a':'#fff6c9')}}},
  dozer:{front(g){const p=G.you,x=p.x*U,y=p.y*U-STANDS,f=p.f<0?-1:1;g.save();g.translate(fine(x+f*9.5),fine(y+.5));g.scale(f,1);g.drawImage(KIT.blade,-5,-10);g.restore()}},
  army:{lamps(o){for(const b of G.army||[])o.push([b.x*U,b.y*U,[.55,1,.95],.55])}},
  bag:{behind(g){const p=G.you,x=p.x*U,y=p.y*U-STANDS,f=p.f<0?-1:1;g.save();g.translate(fine(x+f*(-7.2)),fine(y+-1));g.scale(f,1);if(-.18){g.imageSmoothingEnabled=true;g.rotate(-.18)}g.drawImage(KIT.sack,-7,-9);g.restore();if(G.st==='run'&&view.clock%9===0)bit(x-f*7,y+5,rnd1(.3),.4,30,'s',2,'chip')}},
  tax:{front(g){const p=G.you;g.save();g.translate(fine(p.x*U-p.f*20),fine(p.y*U-16+Math.sin(view.clock*.08)*1.6));g.scale(p.f<0?-1:1,1);g.drawImage(KIT.tax,-8,-15);g.restore()}},
  load:{behind(g){const p=G.you,x=p.x*U,y=p.y*U-STANDS,f=p.f<0?-1:1;g.save();g.translate(fine(x+f*(-7.4)),fine(y+-1.5));g.scale(f,1);if(-.06){g.imageSmoothingEnabled=true;g.rotate(-.06)}g.drawImage(KIT.pack,-8,-12);g.restore()}},
  gum:{front(g){const p=G.you;if(!(G.t<G.stuck&&p.ground&&G.st==='run'))return;const x=p.x*U,y=(p.y+HH)*U-STANDS,u=(G.stuck-G.t)/20;g.lineCap='round';for(const s of[-3.6,-.6,3]){g.strokeStyle='#d94f96';g.lineWidth=2;g.beginPath();g.moveTo(x+s*1.4,y+1.2);g.quadraticCurveTo(x+s+Math.sin(view.clock*.4+s)*1.4,y-2.4,x+s*.8,y-5.4*u-1);g.stroke();g.strokeStyle='#ff9fd0';g.lineWidth=.9;g.stroke()}g.drawImage(softOf('#ff6fb8',.8),x-8,y-1.4,16,4);g.lineCap='butt'}},
  fog:{last(g,top,AH){const p=G.you;g.drawImage(mist(),fine(p.x*U)-160,fine(p.y*U-top)-300);for(let n=0;n<9;n++){const y=(n*41+hash(n,380)*30)%AH,x=(hash(n,381)*200+view.clock*(.12+hash(n,382)*.14))%220-50,d=Math.hypot(x+25-p.x*U,y-(p.y*U-top));g.globalAlpha=clamp((d-40)/90,0,.6);g.drawImage(BANKS[n%3],Math.round(x)-12,Math.round(y)-15)}g.globalAlpha=1}}
});
FX.shuffle={glow(g,top,AH){if(G.st!=='ready')return;const T=view.clock;each2(top,AH,(c,r,k)=>{if('ick'.includes(k))for(let n=0;n<4;n++){const a=T*.12+n*TAU/4;px(g,c*U+8+Math.cos(a)*9,r*U+8+Math.sin(a)*9,1,1,HUES[(n+c)%6])}})}};

/* ---------- what you see when something happens ---------- */
function seeTrick(name,a,b,c,d){
  const p=G.you;
  if(name==='ready'){known2.clear();view.fx=1;view.fy=1}
  else if(name==='start'&&arcade()&&G.twist){known2.clear();touchAll()}
  else if(name==='patch'){touch(a);if(G.st==='run'&&G.twist!=='squeeze'&&Math.random()<.5)crumbs(a,rockAt(rowOf(a)),2,.6)}
  else if(name==='squeeze'){view.shake=9;for(let y=view.cam;y<view.cam+260;y+=7)for(const x of [a*U,AW-a*U])if(y>TOP*U)puff(x,y,1,'rgba(200,190,214,.5)',1.2);if(CALM)view.shake=0}
  else if(name==='aim'||name==='rumble')view.shake=Math.max(view.shake,3);
  else if(name==='crash'){const x=a*U+8,y=b*U;view.shake=11;fire(x,y,34);puff(x,y,12);wave(x,y,'#ffb768',54,30);flare(x,y,[1,.65,.3],1.9,40,9);pop([x,y-18],'Crash!','#ffb03a',58,60)}
  else if(name==='worm')view.shake=8;
  else if(name==='pal'){const x=a*U,y=b*U;pop([x,y-10],'+1','#ff8fb8',44,36);for(let n=0;n<3;n++)bit(x+rnd1(5),y-6,rnd1(.5),-.7-Math.random()*.4,34,'#ff8fb8',2,'puff')}
  else if(name==='grab'){touch(a);crumbs(a,b,5);const[x,y]=mid(a);stars(x,y,5,'#aef3ff',1.3)}
  else if(name==='slip'){rifts.push({x:a*U,y:b*U,l:34,L:34},{x:4.5*U,y:(TOP-HH)*U,l:34,L:34});view.quick=26;wave(4.5*U,(TOP-HH)*U,'#7df0dc',50,34);flare(4.5*U,(TOP-HH)*U,[.5,1,.95],1.7,40,8);announce('Back to the top!','',ICE,70)}
  else if(name==='quake'){view.shake=14;for(let n=0;n<26;n++)bit(Math.random()*AW,view.cam+Math.random()*250,rnd1(.6),Math.random(),40,'s',Math.random()*4|0,'chip');pop([p.x*U,p.y*U-24],'Rumble!','#ffd84d',56,50)}
  else if(name==='slump'){const[x,y]=mid(a);puff(x,y+8,3,'rgba(210,196,186,.5)',.6)}
  else if(name==='smash'){view.shake=5;wave(a*U,b*U,'#ffe07a',30,20);puff(a*U,b*U,8)}
  else if(name==='boing'){view.squash=1;puff(a*U,b*U,3);if(c>13)pop([a*U,b*U-20],any(['Boing!','Boing!','Bounce!']),'#ff9fe0',46,34)}
  else if(name==='lucky'){const[x,y]=mid(a);pop([x,y-20],`Lucky! +${c}`,'#8ff29a',46,56);stars(x,y,12,'#8ff29a',1.9)}
  else if(name==='found'){const[x,y]=mid(a);pop([x,y-14],'+1 crystal','#a6fff0',62,84);stars(x,y,30,'#ffe07a',2.6);wave(x,y,'#ffe07a',46,32);flare(x,y,[1,.85,.45],1.8,50,10);bit(x,y,0,-1.6,60,'',1,'loot',{k:'c',to:'you'})}
  else if(name==='lost'){const[x,y]=mid(a);pop([p.x*U,p.y*U-20],`Dropped it! -${c}`,'#ffab9c',44,50);for(let n=0;n<3;n++)bit(p.x*U-p.f*8,p.y*U+3,rnd1(.8),-.4-Math.random(),50,'',1,'loot',{k:K[b].bag,to:'ghost'});crumbs(a,b,4)}
  else if(name==='fake'){const[x,y]=mid(a);pop([x,y-20],'Fake!','#ffe066',50,54);for(let n=0;n<10;n++)bit(x+rnd1(5),y+rnd1(5),rnd1(1.2),-Math.random()*1.4,34,any(['#ffe066','#c9a24a','#8a7a4a']),2)}
  else if(name==='tax'){pop([p.x*U-p.f*19,p.y*U-32],`Tax! -${a}`,'#ffab9c',48,56);for(let n=0;n<Math.min(5,a+1);n++)bit(p.x*U,p.y*U-6,-p.f*(.6+Math.random()*.6),-1.2-Math.random(),36,'#ffd84d',2)}
  else if(name==='plow'){const[x,y]=mid(a);crumbs(a,G.grid[a]==='.'?'s':G.grid[a],4,1.2);puff(x,y,2);view.shake=Math.max(view.shake,1.6)}
  else if(name==='squeak'){for(let n=-1;n<2;n++)bit(a*U+n*5,b*U-6,n*.25,-.5,16,'#fff6c9',1,'puff');if(Math.random()<.35)pop([a*U,b*U-22],any(['squeak','eek','squeak!']),'#fff6c9',34,26)}
  else if(name==='take'&&G.twist==='party'){const[x,y]=mid(a[0]);for(let n=0;n<16;n++)bit(x+rnd1(5),y+rnd1(5),rnd1(2.2),-1-Math.random()*2.2,60+Math.random()*30|0,any(HUES),Math.random()<.5?2:1)}
  else if(name==='boom'&&G.twist==='hiccup'){pops=pops.filter(q=>!/^(Boom|轰)/.test(q.s));pop([a*U,b*U-22],any(['Hic!','Hic!','Excuse me!'])+(d>1?` +${d}`:''),'#ffb0a6',58,60)}
}
function trickTick(){                          // hidden ore shows itself when you come close
  if(G.twist==='camo'&&G.st==='run'){const p=G.you;for(let r=Math.floor(p.y)-3;r<=p.y+3;r++)for(let c=Math.floor(p.x)-3;c<=p.x+3;c++){const i=r*COLS+c;if(c<0||c>=COLS||r<TOP||r>=ROWS||known2.has(i)||!'ick'.includes(G.grid[i])||Math.hypot(c+.5-p.x,r+.5-p.y)>2.5)continue;known2.add(i);touch(i);const[x,y]=mid(i);stars(x,y,5,KCOL[G.grid[i]],1.2)}}
}

/* ---------- emblems: one small picture for every surprise ---------- */
/* fog that gets thicker in rings around you */
let mistC=null; const mist=()=>{
  if(mistC)return mistC; const W=320*R,H=600*R,[c,g]=mk(320,600),img=g.createImageData(W,H),D=new Uint32Array(img.data.buffer),A=[0,58,112,158,196,232]; for(let y=0;y<H;y++)for(let x=0;x<W;x++){const d=Math.hypot((x+.5)/R-160,(y+.5)/R-300),q=clamp(Math.floor((d-24)/13+dither(x,y)*.9+.5),0,5);D[y*W+x]=(A[q]<<24|0xe4d8d0)>>>0} g.putImageData(img,0,0); return mistC=c;
};
const EMBLEM={}, emblem=k=>EMBLEM[k]||(EMBLEM[k]=drawEmblem(k));
let drawEmblem;
{
  const head=(g,set,x,y,f=1)=>{g.save();g.translate(x,y);g.scale(f,1);g.drawImage(mug(set),-7.6,-2.9,14.6,12.2);g.restore()}, body=(g,set,x,y,o={})=>miner(g,x,y-HH*U+STANDS,{set,f:1,lvl:0,pose:'idle',swing:0,...o}), W=24;
  /* c in the middle of x,y, k times its size, turned by a */
  const put=(g,c,x,y,k=1,a=0,f=1)=>{g.save();g.translate(x,y);if(a)g.rotate(a);g.scale(k*f,k);g.drawImage(c,-c.w/2,-c.h/2);g.restore()}, arrow2=(g,x,y,a,k=.6)=>put(g,KIT.arrow,x,y,k,a), rocks=(g,...L)=>{for(const[m,x,y,k,a]of L)put(g,m==='d'?lumpOf('d'):m==='h'?lumpOf('h'):ICON[m],x,y,k,a||0)}, lumps={}, lumpOf=m=>lumps[m]||(lumps[m]=clay(10,9,5,4.5,k=>lump(k,0,0,3.9,stuff(RAMP[m],{grain:.25}),m==='d'?3:8)));
  const land3=(g,y,h)=>{for(let x=0;x<W;x+=1/R){const d=1.6+hash(x*R|0,3,601)*1.6;fx(g,x,y,1/R,h,rgb(RAMP.d[haze(x*.5,3)>.5?3:2]));fx(g,x,y+h*.55,1/R,h*.45,rgb(RAMP.d[1]));fx(g,x,y,1/R,d,rgb(RAMP.g[3]));fx(g,x,y,1/R,.7,rgb(RAMP.g[4]));fx(g,x,y+d,1/R,.34,rgb(RAMP.d[0]))}}, sparkle=(g,x,y,q=1.6)=>{fx(g,x-q,y-.17,q*2,.34,'#fff');fx(g,x-.17,y-q,.34,q*2,'#fff');fx(g,x-.5,y-.5,1,1,'#fff')};
  const DRAW={
    lava(g){sea();g.drawImage(seaC,30,6,W,10,0,15,W,10);body(g,'you',12,18.6,{pose:'fall'});g.drawImage(crestC,30,0,W,12,0,8.5,W,12)},
    mirror(g){head(g,'you',6.4,9);head(g,'gold',17.6,9,-1);fx(g,11.2,1.4,1.6,21.2,'#bff4ff');fx(g,11.2,1.4,.5,21.2,'#ffffff');fx(g,12.5,1.4,.34,21.2,'#4fb4d0')},
    upside(g){g.save();g.scale(1,-1);g.translate(0,-W);land3(g,17.6,6);g.restore();g.save();g.translate(12,6);g.scale(1,-1);g.drawImage(fig('you','idle'),-FIG.x,-FIG.y);g.restore()},
    dark(g){px(g,1,1,W-2,W-2,'#07050b');g.drawImage(KIT.peek,0,5)},
    moon(g){blob(g,12,12,9,GOLDEN,'#5a3a08');g.globalCompositeOperation='destination-out';g.beginPath();g.arc(16.6,9,7.8,0,TAU);g.fill();g.globalCompositeOperation='source-over';sparkle(g,17,8);sparkle(g,20.5,14.5,1.1);sparkle(g,14.4,4.4,1.1)},
    flood(g){head(g,'you',12,6);const q=g.createLinearGradient(0,12,0,W);q.addColorStop(0,'rgba(90,190,255,.62)');q.addColorStop(1,'rgba(18,70,160,.92)');g.fillStyle=q;for(let x=0;x<W;x+=1/R){const y=12+Math.sin(x*.6)*1.3;g.fillRect(x,y,1/R+.02,14)}for(let x=0;x<W;x+=1/R)fx(g,x,12+Math.sin(x*.6)*1.3,1/R+.02,.8,'#eafcff');for(const[x,y,q2]of[[17.5,8,1.5],[20,4.6,1],[15.6,4,.8]]){g.strokeStyle='#e4faff';g.lineWidth=.5;g.beginPath();g.arc(x,y,q2,0,TAU);g.stroke()}},
    ghost(g){g.globalAlpha=.9;g.drawImage(fig('ghost','fall'),0,-3);g.globalAlpha=1;sparkle(g,4,16,1.2);sparkle(g,20.4,8,1.4)},
    slide(g){rocks(g,['s',7,7,1.15],['d',17,6,1.25,.5],['h',12,12.4,1.15,1]);arrow2(g,12,19.6,Math.PI,.62)},
    squeeze(g){for(const s of[0,1])for(let n=0;n<3;n++){g.save();g.translate(s?W:0,4+n*8);g.scale(s?-1:1,1);g.drawImage(KIT.spike,-1.2,-4.6,8.6,9.2);g.restore()}put(g,mug('you'),12,11.6,.62)},
    meteor(g){for(const[n,x,y,k]of[[3,20.5,3.5,.32],[2,17.6,6.2,.46],[1,14.6,9,.6]])put(g,FIREBALL[n],x,y,k);blob(g,9,15,6.4,ramp('#3a1a14 #6b2f18 #b3581f #ff8a2a #ffe07a'),'#2a0f0a')},
    worm(g){for(let k=3;k>=0;k--)blob(g,19-(3-k)*4,8+(3-k)*1.7,6+(3-k)*.6,VICTIM,'#2b1026');blob(g,6,13.4,4.4,ramp('#12040e #1c0816 #2b0c20 #2b0c20 #3a1230'));for(let n=0;n<8;n++){const a=n/8*TAU;put(g,KIT.tooth,6+Math.cos(a)*3.9,13.4+Math.sin(a)*3.9,.6,a+Math.PI/2)}},
    grudge(g){g.drawImage(softOf('#ff4a3a',.4),-1,-1,26,26);put(g,mug('mad'),12,12,1.06);for(const x of[2.4,21.6]){fx(g,x-.8,3,1.6,5,'#ffe3dc');fx(g,x-.8,9,1.6,1.6,'#ffe3dc')}},
    pals(g){put(g,ICON.heart,12.4,12.6,2.25)},
    crowd(g){head(g,'ghost',6.4,3);head(g,'ghost',17.6,3,-1);head(g,'ghost',12,11.4)},
    shuffle(g){put(g,ICON.i,7,7,1.05);put(g,ICON.c,17,16.6,1.12);arrow2(g,17.4,6.4,2.4,.6);arrow2(g,6.6,17.6,-.75,.6)},
    camo(g){put(g,ICON.s,12,12.6,2);glyph(g,9.5,8,['.xxx.','x...x','...x.','..x..','.....','..x..'],'#fff6e6')},
    slip(g){put(g,KIT.clock,12.6,13,.98);arrow2(g,5,5,-2.3,.6)},
    lift(g){g.drawImage(KIT.cage,5,1.4,14.6,19.8);arrow2(g,12.3,12.4,Math.PI,.72)},
    hole(g){swirl(g,12,12,20,.44)},
    quake(g){land3(g,8.4,16);g.lineJoin='round';for(const[c,w]of[['#1a0a12',2.2],['#4a1f1c',.8]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(9,8);for(const[x,y]of[[12.6,11.6],[9.6,14],[14,17.4],[11,20],[13.4,24]])g.lineTo(x,y);g.stroke()}for(const[x,y,a]of[[4.4,4.6,.4],[18.8,4,1.6],[12,3.6,2.5]])put(g,lumpOf('d'),x,y,.48,a)},
    sand(g){rocks(g,['d',6,5.4,.95],['s',16.4,6.6,.95,.4],['d',11.4,13.4,1.05,1.2],['s',18.4,16,.8,2],['d',5.6,18.4,.8,2.4]);for(let n=0;n<9;n++)put(g,chipOf(n%2?'d':'s',2+n%2),2+hash(n,1,602)*20,3+hash(n,2,602)*19,.8)},
    angry(g){put(g,ICON.k,12,13,2.25);g.lineCap='round';g.strokeStyle='#ff5a3c';g.lineWidth=1.5;for(const s of[-1,1]){g.beginPath();g.moveTo(12+s*7,8.4);g.lineTo(12+s*2,10.8);g.stroke();g.fillStyle='#ffe07a';g.beginPath();g.arc(12+s*4.2,13,1.6,0,TAU);g.fill();g.fillStyle='#5a1008';g.beginPath();g.arc(12+s*3.8,13.2,.7,0,TAU);g.fill()}g.lineCap='butt'},
    hiccup(g){put(g,FIREBALL[2],12,12.6,1.12);put(g,FIREBALL[1],12,12.6,.86);put(g,mug('you'),11.8,11.8,.7)},
    twin(g){body(g,'you',7.4,21.6);body(g,'gold',16.8,21.6,{f:-1})},
    jet(g){put(g,FIREBALL[1],6,20,.34);put(g,FIREBALL[2],6.4,22.6,.24);put(g,KIT.jet,6.2,10.6,.86);body(g,'you',14.4,20,{pose:'jump'})},
    ice(g){put(g,KIT.flake,12,12,.94)},
    coffee(g){put(g,KIT.mug,12,12.6,1.02)},
    boots(g){put(g,KIT.boot,12.4,13.4,1.9)},
    rubber(g){put(g,KIT.rubber,12,9.6,.92);g.strokeStyle='#fff6e6';g.lineWidth=.8;for(let n=0;n<3;n++){g.beginPath();g.ellipse(12,19+n*1.5,6.6-n*1.8,1.1-n*.2,0,0,Math.PI);g.stroke()}},
    rush(g){put(g,ICON.i,10,15,1.62);glyph(g,12.6,2.6,X3,'#ffe066')},
    gold(g){g.drawImage(trunk(5,true),2,11.4,20,13.4);g.drawImage(TREES.y[0],0,-.6,W,18.2);sparkle(g,8,7);sparkle(g,17,11,1.1)},
    thief(g){body(g,'thief',12,22.4,{size:1.18})},
    stakes(g){put(g,KIT.coin,12,12,1.55)},
    luck(g){put(g,KIT.clover,12,12.8,1.7)},
    chests(g){put(g,CHEST[1],12,14,1.36);sparkle(g,7,4.4);sparkle(g,16.6,5.6,1.2);sparkle(g,12,2.8,1)},
    xmark(g){put(g,KIT.map,12,12,.98)},
    crate(g){g.strokeStyle='#e8d6ae';g.lineWidth=.5;for(const q of[-7,-2.8,2.8,7]){g.beginPath();g.moveTo(12+q,8);g.lineTo(12+q*.55,14);g.stroke()}put(g,KIT.chute,12,7,.8);put(g,KIT.crate,12,17.8,.66)},
    goldbat(g){put(g,GOLDBATS[0],12,11.6,1.9);sparkle(g,4,18.6);sparkle(g,20,19,1.2)},
    bats(g){put(g,BATS[0],7.4,6.4,1.05);put(g,BATS[1],16.4,12,1.05);put(g,BATS[0],8.6,18.4,1.05)},
    giant(g){put(g,ICON.pick3,12,12,1.5)},
    loan(g){put(g,ICON.pick4,9.6,14,1.16);arrow2(g,18.6,7,0,.74)},
    magnets(g){put(g,ICON.magnet,12,13,1.62)},
    cheese(g){put(g,KIT.cheese,12,12.6,.98)},
    cave(g){rocks(g,['s',4,4,.9],['s',12.4,3.2,.9,.6],['s',20,4.6,.9,1.2],['s',4.6,12,.9,2],['s',19.8,12.6,.9,.2],['s',4,20,.9,1],['s',12,20.6,.9,.4],['s',20,20.4,.9,2.2],['s',12.2,11.8,.98,1.6])},
    disco(g){fx(g,11.7,0,.7,4,'#aeb6c8');put(g,KIT.disco,12,13.2,.94);sparkle(g,6.6,8);sparkle(g,17.6,17,1.2)},
    film(g){put(g,KIT.clap,12,12.4,.96)},
    candy(g){put(g,KIT.lolly,12,12,.92)},
    heads(g){put(g,mug('you'),12.2,11,1.34)},
    party(g){put(g,KIT.popper,12,12,.96)},
    shaft(g){px(g,3,1,18,W-2,'#0c0812');for(let y=-2;y<W;y+=8)g.drawImage(KIT.rung,4,y);arrow2(g,12,14,Math.PI,.8)},
    fuses(g){for(const[x,y,a]of[[6,14.6,-.22],[18,14.6,.22],[12,12.6,0]])put(g,STICK,x,y,1.85,a)},
    arm(g){g.save();g.translate(7,17);g.rotate(-.62);g.fillStyle='#4f2c1e';g.fillRect(2,-1.1,12,2.2);g.fillStyle='#c08a55';g.fillRect(2,-.75,12,.9);g.translate(9.4,0);g.drawImage(TOOLS[3],-4,-4.5);g.restore();put(g,mug('you'),6.6,16.4,.72)},
    dozer(g){rocks(g,['s',19.6,5,.8],['s',20,12.4,.9,1],['s',19.4,19.6,.8,2]);put(g,KIT.blade,13,12,1.06);put(g,mug('you'),5.8,12,.66)},
    army(g){put(g,BOTS.you,6.6,6.6,.92);put(g,BOTS.you,17.4,7.4,.92);put(g,BOTS.you,12,17.2,1.02)},
    bag(g){put(g,KIT.sack,11.6,11.4,1.22);put(g,ICON.i,18.6,20.4,.62)},
    fools(g){put(g,ICON.i,12,12.6,1.9);put(g,KIT.cross,12,12,1.2)},
    tax(g){g.drawImage(KIT.tax,1.4,-2.6,21.6,40.5)},
    rust(g){g.save();g.translate(4.6,19.6);g.rotate(-Math.PI/4);g.scale(1.42,1.42);g.drawImage(TOOLS.rusty,0,-4.5);g.restore()},
    load(g){put(g,KIT.pack,12,12.4,.94)},
    arms(g){put(g,mug('you'),8.4,11,.86);g.drawImage(armOf('you'),13,14.4,7,3.5);g.save();g.translate(18,16);g.rotate(-.5);g.scale(.62,.62);g.drawImage(TOOLS[3],-6,-4.5);g.restore()},
    gum(g){g.fillStyle='#ff6fb8';for(const x of[6,10.6,15.2,18.6]){g.beginPath();g.moveTo(x-1.4,14);g.quadraticCurveTo(x-.3,18,x-2,22);g.lineTo(x+2,22);g.quadraticCurveTo(x+.3,18,x+1.4,14);g.fill()}g.drawImage(softOf('#ff5fae',.9),-1,18.6,26,7);put(g,BOOT,12,10,1.7,-.12)},
    squeak(g){put(g,BOOT,9,13.4,1.42);g.strokeStyle='#fff6c9';g.lineCap='round';for(const[r,a]of[[4,1],[6.8,.8],[9.6,.55]]){g.globalAlpha=a;g.lineWidth=1;g.beginPath();g.arc(12,14,r,-1.25,-.35);g.stroke()}g.globalAlpha=1;g.lineCap='butt'},
    rude(g){put(g,REDBATS[0],12,11,1.95);g.strokeStyle='#ffe3dc';g.lineWidth=1;g.lineCap='round';g.beginPath();g.arc(12,22.4,3.4,Math.PI*1.2,Math.PI*1.8);g.stroke();g.lineCap='butt'},
    season(g){for(const[x,k,n]of[[4.6,.74,0],[19.4,.8,0],[12,1.02,1]])g.drawImage(SPIKES[n],x-6*k,-1,12*k,22*k)},
    fog(g){put(g,mug('you'),12,10.6,.86);g.globalAlpha=.95;g.drawImage(BANKS[0],-14,9,44,19.4);g.globalAlpha=.8;g.drawImage(BANKS[1],-6,-4,34,15);g.globalAlpha=1},
    rainbow(g){g.lineWidth=1.7;HUES.forEach((c,k)=>{g.strokeStyle=c;g.beginPath();g.arc(12,19,10.6-k*1.45,Math.PI,TAU);g.stroke()});put(g,CLOUDS[2],4.6,19,.32);put(g,CLOUDS[2],19.6,19.4,.32)}
  };
  /* drawn large, then boiled down to a few pixels in a few colours, with a dark line around it */
  const TALLY=new Uint16Array(32768), crisp=draw=>{
    const K=3, n=W*R, m=n*K, zc=document.createElement('canvas'); zc.width=zc.height=m; zc.R=R*K; zc.w=zc.h=W; const z=zc.getContext('2d',{willReadFrequently:true}); z.setTransform(R*K,0,0,R*K,0,0); z.imageSmoothingEnabled=true; draw(z);      // kept in ordinary memory: asking the graphics chip for it back is slow
    const S=z.getImageData(0,0,m,m).data, met3=[], pal=[]; for(let i=0;i<S.length;i+=4)if(S[i+3]>220){const k=S[i]>>3<<10|S[i+1]>>3<<5|S[i+2]>>3;if(!TALLY[k]++)met3.push(k)}
    const often=met3.map(k=>[TALLY[k],[(k>>10<<3)+4,(k>>5&31<<0)*8+4,(k&31)*8+4]]).sort((a,b)=>b[0]-a[0]); for(const k of met3)TALLY[k]=0;
    const off=(a,r,g,b)=>(a[0]-r)**2*.8+(a[1]-g)**2*1.4+(a[2]-b)**2*.7; for(const [,c] of often){if(pal.every(p=>off(p,...c)>900))pal.push(c);if(pal.length>17)break}
    const [c,g]=mk(W,W), img=g.createImageData(n,n), D=img.data; for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=0,r=0,q=0,b=0;for(let v=0;v<K;v++)for(let u=0;u<K;u++){const i=((y*K+v)*m+x*K+u)*4,w=S[i+3];a+=w;r+=S[i]*w;q+=S[i+1]*w;b+=S[i+2]*w}if(a<K*K*255*.46)continue;r/=a;q/=a;b/=a;let best=pal[0],far=1e9;for(const p of pal){const d=off(p,r,q,b);if(d<far){far=d;best=p}}const i=(y*n+x)*4;D[i]=best[0];D[i+1]=best[1];D[i+2]=best[2];D[i+3]=255}
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;if(D[i*4+3])continue;for(const j of [x?i-1:-1,x<n-1?i+1:-1,y?i-n:-1,y<n-1?i+n:-1])if(j>=0&&D[j*4+3]===255){D[i*4]=24;D[i*4+1]=12;D[i*4+2]=26;D[i*4+3]=254;break}} g.putImageData(img,0,0); return c;
  };
  drawEmblem=k=>{
    const [c,g]=mk(W,W), big=TWIST[k].big, a=ramp(big?'#451019 #6b1c28 #97303a #c2524a':'#0d2c3c #134656 #1b6470 #35918f'); for(let n=0;n<4;n++)fx(g,0,n*W/4,W,W/4+1,rgb(a[3-n]));
    if(DRAW[k])try{g.drawImage(crisp(DRAW[k]),0,0)}catch(e){console.error('emblem '+k,e)}
    const rim=big?'#ffb768':'#8df0ff'; fx(g,0,0,W,1,rim);fx(g,0,W-1,W,1,rim);fx(g,0,0,1,W,rim);fx(g,W-1,0,1,W,rim);fx(g,1,1,W-2,.34,'rgba(255,255,255,.3)'); for(const[x,y]of[[0,0],[W-1,0],[0,W-1],[W-1,W-1]])g.clearRect(x,y,1,1); return c;
  };
}
