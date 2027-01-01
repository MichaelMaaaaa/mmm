/* Me, Myself & Mine: clay.
   Everyone and everything that moves is modelled from round shapes, lit from the top left, and then turned into pixels the way a 16-bit
   console would show them: a handful of clean colours per material, hard edges between them, and a dark line around the whole thing.
   One routine draws all of it, so the miner, the tools, the bats and the ore share one light and one level of detail. */

/* ---------- helpers ---------- */
const TAU=Math.PI*2, clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, ease=t=>t*t*(3-2*t);
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const U=16, LP=5; let AW=COLS*U, VW=AW;       // art units per block, screen units per art unit, art units across the mine and across the screen
/* how big the pixels are. A block is 16 of them across in the coarsest look, as in the first 8-bit games, 24 in the middle one and 32 in the finest, about what a
   Super Nintendo showed. Everything is drawn by code, so the whole game can be made again at any of the three */
const LOOKS={coarse:1,middle:1.5,fine:2}; let look2='middle'; try{const v=new URLSearchParams(location.search).get('pixels')||localStorage.getItem('ten-second-mine-pixels');if(LOOKS[v])look2=v}catch{}
const R=LOOKS[look2], SIMPLE=R<2;                // R: real pixels per art unit. SIMPLE: fewer tones, calmer patterns
/* a canvas measured in art units. Whoever draws it can ignore how fine it really is */
const mk=(w,h,r=R)=>{const c=document.createElement('canvas');c.width=Math.round(w*r);c.height=Math.round(h*r);c.R=r;c.w=w;c.h=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.setTransform(r,0,0,r,0,0);return[c,g]};
const level=g=>{const r=g.canvas.R||1;g.setTransform(r,0,0,r,-(g.dx||0)*r,0)};                // back to plain art units, whatever was turned or moved
{ const P=CanvasRenderingContext2D.prototype, real=P.drawImage;
  P.drawImage=function(c,a,b,d,e,f,g,h,i){
    const r=c.R; if(!r)return arguments.length===3?real.call(this,c,a,b):arguments.length===5?real.call(this,c,a,b,d,e):real.call(this,c,a,b,d,e,f,g,h,i);
    if(arguments.length===3)return real.call(this,c,a,b,c.width/r,c.height/r); if(arguments.length===5)return real.call(this,c,a,b,d,e);
    return real.call(this,c,a*r,b*r,d*r,e*r,f,g,h,i);
  }; }
const hex=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)], RAMPS=new Map(), ramp=s=>{let r=RAMPS.get(s);if(!r)RAMPS.set(s,r=s.split(' ').map(hex));return r};
const rgb=(c,a=1)=>a===1?`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`:`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`, mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const px=(g,x,y,w,h,c)=>{const r=g.canvas.R||1,f=v=>Math.round(v*r)/r;g.fillStyle=c;const a=f(Math.round(x)),b=f(Math.round(y));g.fillRect(a,b,Math.max(1/r,f(Math.round(x)+w)-a),Math.max(1/r,f(Math.round(y)+h)-b))};       // on whole art units
const fine=v=>Math.round(v*R)/R, whole=v=>Math.max(1,Math.round(v*R))/R, fx=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(fine(x),fine(y),whole(w),whole(h))};      // the same, but on the grid of real pixels, never in between
/* circles made of whole pixels: a filled one, and a ring */
const disc=(g,x,y,rx,c,ry=rx)=>{g.fillStyle=c;const X=fine(x),Y=fine(y),n=Math.max(1,Math.round(ry*R));for(let j=-n;j<n;j++){const v=(j+.5)/n,w=Math.round(rx*R*Math.sqrt(1-v*v))/R;if(w>0)g.fillRect(X-w,Y+j/R,w*2,1/R)}};
const hoop=(g,x,y,q,t,c)=>{g.fillStyle=c;const X=fine(x),Y=fine(y),n=Math.max(1,Math.round(q*R)),m=Math.max(0,n-Math.max(1,Math.round(t*R)));for(let j=-n;j<n;j++){const v=j+.5,w=Math.round(Math.sqrt(n*n-v*v)),u=Math.abs(v)<m?Math.round(Math.sqrt(m*m-v*v)):0;if(w<=u)continue;if(!u)g.fillRect(X-w/R,Y+j/R,w*2/R,1/R);else{g.fillRect(X-w/R,Y+j/R,(w-u)/R,1/R);g.fillRect(X+u/R,Y+j/R,(w-u)/R,1/R)}}};
function hash(x,y,s=0){let h=(Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1274126177))|0;h=Math.imul(h^(h>>>13),1103515245);h=Math.imul(h^(h>>>15),1274126177);return((h^(h>>>16))>>>0)/4294967296}
function noise(x,y,size,s){
  x/=size;y/=size;const a=Math.floor(x),b=Math.floor(y),u=ease(x-a),v=ease(y-b),p=hash(a,b,s),q=hash(a+1,b,s),r=hash(a,b+1,s),t=hash(a+1,b+1,s);
  return p+(q-p)*u+(r-p)*v+(p-q-r+t)*u*v;
}
const HAZE=new Float32Array(65536); for(let i=0;i<65536;i++)HAZE[i]=hash(i&255,i>>8,777);
function haze(x,y){                            // the same kind of noise from a table: much quicker, repeats every 256
  const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);const i=(b&255)<<8,j=(b+1&255)<<8,p=HAZE[i|a&255],q=HAZE[i|a+1&255],r=HAZE[j|a&255],t=HAZE[j|a+1&255];
  return p+(q-p)*u+(r-p)*v+(p-q-r+t)*u*v;
}
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16-.5), dither=(x,y)=>BAYER[(y&3)*4+(x&3)];

/* a set of pictures that are only made the first time somebody looks at them */
const later=o=>{const r={};for(const k in o)Object.defineProperty(r,k,{configurable:true,enumerable:true,get(){const v=o[k]();Object.defineProperty(r,k,{value:v,writable:true,enumerable:true,configurable:true});return v}});return r};

/* ---------- materials ---------- */
const DUSK=[1,.93,1.08], SUNNY=[255,246,216], INKY=[24,13,28];                    // shadows lean a little to violet, light leans to warm
/* five tones of one colour, dark to light; the colour itself is the middle one */
const tones=(c,warm=1)=>{c=typeof c==='string'?hex(c):c;const d=(t,k)=>c.map((v,i)=>255*(v/255)**k*t*DUSK[i]),l=t=>mix(c,warm?SUNNY:[255,255,255],t);return[d(.5,1.5),d(.8,1.25),c,l(.3),l(.66)]};
/* spec: how much it shines, gloss: how small the shine is, grain: streaks, as in wood (small values are ignored), flat: no shading at all */
const stuff=(c,o={})=>({ramp:Array.isArray(c)&&Array.isArray(c[0])?c:tones(c,o.warm??1),spec:0,gloss:20,grain:0,gx:1.1,gy:1.1,shine:[255,255,255],...o});
const flatOf=(c,o)=>stuff([hex(c)],{flat:1,...o});

/* ---------- the modelling table ---------- */
const SUNDIR=(v=>{const l=Math.hypot(...v);return v.map(a=>a/l)})([-.44,-.68,.68]), HALF=(v=>{const l=Math.hypot(...v);return v.map(a=>a/l)})([SUNDIR[0],SUNDIR[1],SUNDIR[2]+1]), CLIMBS=SUNDIR[2]/Math.hypot(SUNDIR[0],SUNDIR[1]);
let cZ=new Float32Array(0), cX=cZ, cY=cZ, cN=cZ, cM=new Int16Array(0), cP=cM;
/* w, h: size in art units. ox, oy: where the point 0,0 is. build gets a table to put shapes on; a higher z is closer to you */
function clay(w,h,ox,oy,build,o={}){
  const r=o.r||R, W=Math.round(w*r), H=Math.round(h*r), n=W*H, F=o.flip?-1:1; let part=0;
  if(cZ.length<n){cZ=new Float32Array(n);cX=new Float32Array(n);cY=new Float32Array(n);cN=new Float32Array(n);cM=new Int16Array(n);cP=new Int16Array(n)}
  cZ.fill(-1e9,0,n); cM.fill(-1,0,n); cP.fill(0,0,n); const mats=[], at=m=>{let i=mats.indexOf(m);if(i<0)i=mats.push(m)-1;return i};
  const scan=(x0,y0,x1,y1,f)=>{
    const a=F>0?x0:-x1, b=F>0?x1:-x0, i0=Math.max(0,Math.floor((a+ox)*r)), i1=Math.min(W-1,Math.ceil((b+ox)*r)), j0=Math.max(0,Math.floor((y0+oy)*r)), j1=Math.min(H-1,Math.ceil((y1+oy)*r));
    for(let j=j0;j<=j1;j++){const y=(j+.5)/r-oy;for(let i=i0;i<=i1;i++)f(((i+.5)/r-ox)*F,y,j*W+i)}
  };
  const set=(i,z,nx,ny,nz,m)=>{if(z<cZ[i])return;cZ[i]=z;cX[i]=nx*F;cY[i]=ny;cN[i]=nz;cM[i]=m;cP[i]=part};
  const k={
    ball(x,y,rx,ry,m,{z=0,d=Math.min(rx,ry),a=0,clip}={}){       // an egg, d deep, turned by a
      part++; m=at(m); const c=Math.cos(a), s=Math.sin(a), e=Math.max(rx,ry);
      scan(x-e,y-e,x+e,y+e,(u,v,i)=>{
        if(clip&&!clip(u,v))return; const dx=u-x, dy=v-y, p=(dx*c+dy*s)/rx, t=(dy*c-dx*s)/ry, q=p*p+t*t; if(q>=1)return;
        const up=Math.sqrt(1-q); let nx=p/rx, ny=t/ry, nz=up/d; const l=1/Math.sqrt(nx*nx+ny*ny+nz*nz); nx*=l; ny*=l; nz*=l; set(i,z+up*d,nx*c-ny*s,nx*s+ny*c,nz,m);
      }); return part;
    },
    pill(x0,y0,x1,y1,r0,r1,m,{z=0,z1=z,d=1,clip}={}){            // a sausage, r0 thick at one end and r1 at the other
      part++; m=at(m); const dx=x1-x0, dy=y1-y0, L=dx*dx+dy*dy||1e-6, e=Math.max(r0,r1);
      scan(Math.min(x0,x1)-e,Math.min(y0,y1)-e,Math.max(x0,x1)+e,Math.max(y0,y1)+e,(u,v,i)=>{
        if(clip&&!clip(u,v))return; const t=clamp(((u-x0)*dx+(v-y0)*dy)/L,0,1), q=r0+(r1-r0)*t, a=(u-x0-dx*t)/q, b=(v-y0-dy*t)/q, s=a*a+b*b; if(s>=1)return; const up=Math.sqrt(1-s); set(i,z+(z1-z)*t+up*q*d,a,b,up,m);
      }); return part;
    },
    slab(x,y,w,h,m,{z=0,round=.8,bevel=.9,high=bevel,a=0,clip,bend=0}={}){              // a block with soft edges. bend curves its face like a barrel
      part++; m=at(m); const X=x+w/2, Y=y+h/2, hw=w/2, hh=h/2, c=Math.cos(a), s=Math.sin(a), e=a?Math.hypot(hw,hh):0; round=Math.min(round,hw,hh);
      scan(X-Math.max(hw,e),Y-Math.max(hh,e),X+Math.max(hw,e),Y+Math.max(hh,e),(u,v,i)=>{
        if(clip&&!clip(u,v))return; const dx=u-X, dy=v-Y, p=dx*c+dy*s, t=dy*c-dx*s, ax=Math.abs(p)-hw+round, ay=Math.abs(t)-hh+round; let gx=0, gy=0, dist;
        if(ax>0&&ay>0){const l=Math.sqrt(ax*ax+ay*ay);dist=round-l;gx=ax/l;gy=ay/l}else if(ax>ay){dist=round-ax;gx=1}else{dist=round-ay;gy=1} if(dist<=0)return;
        const q=Math.min(1,dist/bevel), k2=1-q; let nx=gx*Math.sign(p)*k2*.92, ny=gy*Math.sign(t)*k2*.92; if(bend)nx=clamp(nx+p/hw*bend*q,-.95,.95); const nz=Math.sqrt(Math.max(.05,1-nx*nx-ny*ny)); set(i,z+high*Math.sqrt(1-k2*k2)+(bend?bend*hw*.5*(1-(p/hw)**2):0),nx*c-ny*s,nx*s+ny*c,nz,m);
      }); return part;
    },
    poly(P,m,{z=0,bevel=.9,high=bevel,n,clip,tilt=[0,0]}={}){     // any outline, as [x,y] points. n makes it one flat facet, tilt leans its face
      part++; m=at(m); let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,area=0; for(let q=0;q<P.length;q++){const[a,b]=P[q],[c,d]=P[(q+1)%P.length];x0=Math.min(x0,a);y0=Math.min(y0,b);x1=Math.max(x1,a);y1=Math.max(y1,b);area+=a*d-c*b} const turn=area>0?1:-1;
      if(n){const l=Math.hypot(...n);n=n.map(v=>v/l)}
      scan(x0,y0,x1,y1,(u,v,i)=>{
        if(clip&&!clip(u,v))return; let inside=false, best=1e9, ex=0, ey=0;
        for(let q=0,p=P.length-1;q<P.length;p=q++){
          const ax=P[p][0], ay=P[p][1], bx=P[q][0], by=P[q][1]; if((ay>v)!==(by>v)&&u<(bx-ax)*(v-ay)/(by-ay)+ax)inside=!inside; if(n)continue;
          const dx=bx-ax, dy=by-ay, l=dx*dx+dy*dy||1e-9, t=clamp(((u-ax)*dx+(v-ay)*dy)/l,0,1), cx=u-ax-dx*t, cy=v-ay-dy*t, s=cx*cx+cy*cy; if(s<best){best=s;const g=1/Math.sqrt(l);ex=dy*g*turn;ey=-dx*g*turn}
        }
        if(!inside)return; if(n){set(i,z,n[0],n[1],n[2],m);return} const q=Math.min(1,Math.sqrt(best)/bevel), k2=1-q, nx=clamp(ex*k2*.92+tilt[0]*q,-.95,.95), ny=clamp(ey*k2*.92+tilt[1]*q,-.95,.95); set(i,z+high*Math.sqrt(1-k2*k2),nx,ny,Math.sqrt(Math.max(.05,1-nx*nx-ny*ny)),m);
      }); return part;
    },
    ring(x,y,q,t,m,{z=0,sx=1,clip}={}){                          // a doughnut, q wide and t thick
      part++; m=at(m); scan(x-(q+t)*sx,y-q-t,x+(q+t)*sx,y+q+t,(u,v,i)=>{if(clip&&!clip(u,v))return;const dx=(u-x)/sx, dy=v-y, l=Math.sqrt(dx*dx+dy*dy)||1e-6, e=(l-q)/t; if(e*e>=1)return; const up=Math.sqrt(1-e*e); set(i,z+up*t,dx/l*e,dy/l*e,up,m)}); return part;
    },
    /* colour on top of what's already there, without changing its shape. on: one part, a list of parts, or anything */
    dye(f,on){const ok=on==null?()=>true:Array.isArray(on)?p=>on.includes(p):p=>p===on;for(let j=0;j<H;j++)for(let i=0;i<W;i++){const q=j*W+i;if(cM[q]<0||!ok(cP[q]))continue;const m=f(((i+.5)/r-ox)*F,(j+.5)/r-oy);if(m)cM[q]=at(m)}},
    spot(x,y,rx,ry,m,{a=0,on}={}){m=at(m);const c=Math.cos(a),s=Math.sin(a),e=Math.max(rx,ry),ok=on==null?()=>true:Array.isArray(on)?p=>on.includes(p):p=>p===on;scan(x-e,y-e,x+e,y+e,(u,v,i)=>{if(cM[i]<0||!ok(cP[i]))return;const dx=u-x,dy=v-y,p=(dx*c+dy*s)/rx,t=(dy*c-dx*s)/ry;if(p*p+t*t<1)cM[i]=m})},
    mark(x0,y0,x1,y1,t,m,{on}={}){m=at(m);const dx=x1-x0,dy=y1-y0,L=dx*dx+dy*dy||1e-6,ok=on==null?()=>true:Array.isArray(on)?p=>on.includes(p):p=>p===on;scan(Math.min(x0,x1)-t,Math.min(y0,y1)-t,Math.max(x0,x1)+t,Math.max(y0,y1)+t,(u,v,i)=>{if(cM[i]<0||!ok(cP[i]))return;const q=clamp(((u-x0)*dx+(v-y0)*dy)/L,0,1);if((u-x0-dx*q)**2+(v-y0-dy*q)**2<t*t)cM[i]=m})},
    /* a small pattern set pixel by pixel. Its top left corner goes to the whole pixel nearest to x,y, and it mirrors with the figure */
    dots(x,y,rows,inks,{on}={}){const ok=on==null?()=>true:Array.isArray(on)?p=>on.includes(p):p=>p===on,a0=F>0?Math.round((x+ox)*r):Math.round((ox-x)*r)-1,b0=Math.round((y+oy)*r);rows.forEach((row,j)=>{for(let i=0;i<row.length;i++){const m=inks[row[i]],a=a0+i*F,b=b0+j;if(!m||a<0||b<0||a>=W||b>=H)continue;const q=b*W+a;if(cM[q]>=0&&ok(cP[q]))cM[q]=at(m)}})},
    cut(f){for(let j=0;j<H;j++)for(let i=0;i<W;i++){const q=j*W+i;if(cM[q]>=0&&f(((i+.5)/r-ox)*F,(j+.5)/r-oy)){cM[q]=-1;cZ[q]=-1e9}}}
  };
  build(k);

  /* light: a lamp at the top left, shadows from whatever stands in its way, and dark in the corners where shapes meet */
  const [c,g]=mk(w,h,r); c.ox=ox; c.oy=oy; const img=g.createImageData(W,H), D=img.data, [lx,ly,lz]=SUNDIR, [hx,hy,hz]=HALF, hard=o.shadow??.19, soft=o.ao??.5;
  const tone=new Int8Array(n), near=[]; for(let a=0;a<6;a++){const q=a/6*TAU+.4;near.push([Math.round(Math.cos(q)*1.05*r),Math.round(Math.sin(q)*1.05*r)])} const ray=[]; for(let s=1;s<6;s++){const t=s*.62;ray.push([Math.round(lx/Math.hypot(lx,ly)*t*r),Math.round(ly/Math.hypot(lx,ly)*t*r),t*CLIMBS+.3])}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=y*W+x; tone[i]=0; if(cM[i]<0)continue; const m=mats[cM[i]], N=m.ramp.length-1;
    if(!m.flat){
      const nx=cX[i], ny=cY[i], nz=cN[i], Zi=cZ[i]; let v=.13+.62*(nx*lx+ny*ly+nz*lz), a=0; if(nx*.75+ny*.5>.6)v+=.1;           // the last bit is light bouncing back from the ground
      for(const[dx,dy]of near){const u=x+dx,w2=y+dy;if(u<0||w2<0||u>=W||w2>=H)continue;const e=cZ[w2*W+u]-Zi;if(e>.25)a+=Math.min(1,(e-.25)/1.5)}
      let dark=0; for(const[dx,dy,up]of ray){const u=x+dx,w2=y+dy;if(u<0||w2<0||u>=W||w2>=H)break;if(cZ[w2*W+u]>Zi+up){dark=hard;break}}
      if(m.grain>.25)v+=(haze((x+31)/r*m.gx*2,(y+17)/r*m.gy*2)-.5)*m.grain*.9; v-=a/6*soft+dark;
      const s=m.spec&&!dark?m.spec*Math.max(0,nx*hx+ny*hy+nz*hz)**m.gloss:0; tone[i]=s>.5?100:r<2&&N>2?clamp(Math.round(v*N),1,N-1):clamp(Math.round(v*N),0,N);
    }
  }
  /* no lonely pixels: a spot nobody around it agrees with takes the tone of its neighbours */
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=y*W+x; if(cM[i]<0)continue; const m=mats[cM[i]], t=tone[i]; if(m.flat||t===100&&r>1.9)continue; let same=0, other=-1, votes=0;
    for(const j of [x?i-1:i,x<W-1?i+1:i,y?i-W:i,y<H-1?i+W:i]){if(j===i||cM[j]!==cM[i])continue;if(tone[j]===t)same++;else if(tone[j]===other)votes++;else if(!votes){other=tone[j];votes=1}} if(!same&&votes>1&&other!==100)tone[i]=other;
  }
  for(let i=0;i<n;i++){if(cM[i]<0)continue;const m=mats[cM[i]],col=tone[i]===100?m.shine:m.ramp[tone[i]],q=i*4;D[q]=col[0];D[q+1]=col[1];D[q+2]=col[2];D[q+3]=255}
  /* a dark line around the whole thing and, thinner, wherever one part stands in front of another */
  if(o.line!==0){
    const ink=o.ink||INKY, t=Math.max(1,Math.round((o.line??.42)*r));
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const i=y*W+x; if(cM[i]>=0){
        if(o.seams!==0)for(const j of [x?i-1:i,x<W-1?i+1:i,y?i-W:i,y<H-1?i+W:i])if(cP[j]!==cP[i]&&cM[j]>=0&&cZ[j]-cZ[i]>.85&&!mats[cM[i]].flat){const q=i*4,e=mats[cM[i]].ramp[0];D[q]=e[0];D[q+1]=e[1];D[q+2]=e[2];break}
        continue;
      }
      let hit=-1; for(let d=1;d<=t&&hit<0;d++)for(const[u,v]of [[-d,0],[d,0],[0,-d],[0,d],[1-d,d-1],[d-1,d-1],[1-d,1-d],[d-1,1-d]]){const a=x+u,b=y+v;if(a>=0&&b>=0&&a<W&&b<H&&cM[b*W+a]>=0&&mats[cM[b*W+a]].line!==0){hit=b*W+a;break}}
      if(hit>=0){const e=mix(mats[cM[hit]].ramp[0],ink,.66),q=i*4;D[q]=e[0];D[q+1]=e[1];D[q+2]=e[2];D[q+3]=255}
    }
  }
  g.putImageData(img,0,0); if(o.keep)c.px=img; return c;                   // keep: remember the pixels, because asking the graphics chip for them later is slow
}
/* the same picture in other colours: how light every pixel is picks a tone from the ramp */
function recast(c,rm,{lift=0,push=1}={}){
  const [k,g]=mk(c.w,c.h,c.R), img=c.px?new ImageData(new Uint8ClampedArray(c.px.data),c.width,c.height):c.getContext('2d').getImageData(0,0,c.width,c.height), D=img.data, N=rm.length-1; k.ox=c.ox; k.oy=c.oy;
  for(let i=0;i<D.length;i+=4){if(!D[i+3])continue;const l=clamp(((D[i]*.3+D[i+1]*.55+D[i+2]*.15)/255-.5)*push+.5+lift,0,1)*N,q=rm[Math.round(l)];D[i]=q[0];D[i+1]=q[1];D[i+2]=q[2]}
  g.putImageData(img,0,0); return k;
}
/* a plain shape in one colour, for shadows */
function shade2(c,col='#0a0412'){const[k,g]=mk(c.w,c.h,c.R);k.ox=c.ox;k.oy=c.oy;g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,c.w,c.h);return k}
/* pixel letters and arrows are still typed out by hand */
function sprite(rows,pal,r=1){const[c,g]=mk(rows[0].length,rows.length,r);rows.forEach((row,y)=>[...row].forEach((ch,x)=>{if(pal[ch])px(g,x,y,1,1,pal[ch])}));return c}
