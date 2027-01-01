/* Me, Myself & Mine: the words, in English or in Chinese.
   The game is written in English. When it plays in Chinese, everything that's about to be shown goes through lingo(), which looks it up in
   chinese.js. The Chinese side is no translation: it's written for itself, in notes/chinese.txt, and notes/chinese.py turns that into chinese.js. */
const SPOKEN='ten-second-mine-language', LANG=(()=>{           // the language you picked in the settings, or else the one your phone speaks
  const known=l=>l==='en'||l==='zh';
  try{const l=new URLSearchParams(location.search).get('lang');if(known(l))return l}catch{}
  try{const l=localStorage.getItem(SPOKEN);if(known(l))return l}catch{}
  try{return /^zh/i.test(navigator.language)?'zh':'en'}catch{return 'en'}
})(), ZH=LANG==='zh', FACE=ZH?'"Mine 12","Jersey 10",sans-serif':'"Jersey 10","Mine 12",sans-serif';       // Mine 12 only holds Chinese characters, so numbers stay in Jersey 10

/* ---------- looking words up ---------- */
const WORDS=new Map(), FORMS=[], heard=new Map();              // whole texts, texts with a gap in them ("Loop {5}"), and everything that was looked up before
if(ZH)for(const k in CHINESE){
  const [,at='',en]=k.match(/^(?:\[(\w+)\] )?([^]*)$/); if(!en.includes('{')){WORDS.set(at+'|'+en,CHINESE[k]);continue}
  const gaps=[]; FORMS.push([at,new RegExp('^'+en.split(/(\{[^}]*\})/).map(p=>p[0]==='{'?(gaps.push(p),/^\{\d+\}$/.test(p)?'(\\d+)':'(.+?)'):p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/\b(loop|piece|map|bat|steal|time)s\b/g,'$1s?')).join('')+'$'),gaps,CHINESE[k]]);
}
function lookUp(s,at){                         // at: where it's shown, for the few words that differ from place to place
  for(const a of at?[at,'']:['']){
    const w=WORDS.get(a+'|'+s); if(w!=null)return w;
    for(const [b,re,gaps,zh] of FORMS){const m=b===a&&s.match(re);if(m)return zh.replace(/\{[^{}]*\}/g,q=>lingo(m[gaps.indexOf(q)+1]))}
  }
  const m=s.match(/^(.+)([.!])$/), w=m&&lookUp(m[1],at); return w&&w!==m[1]?/[。！？…]$/.test(w)?w:w+(m[2]==='!'?'！':'。'):s;
}
const lingo=!ZH?s=>s:(s,at='')=>{
  s=String(s); if(!/[A-Za-z]{2}|\d m$/.test(s))return s; const id=at+'|'+s; let w=heard.get(id); if(w==null){w=lookUp(s,at);if(heard.size>4000)heard.clear();heard.set(id,w)} return w;
};

/* ---------- the page: whatever is put on it is turned into Chinese before anyone sees it ---------- */
if(ZH){
  document.documentElement.lang='zh-CN'; document.title='矿里全是我';
  const home=e=>e.closest('[id]')?.id||'', put=n=>{const v=n.nodeValue,t=v.trim();if(!t||!n.parentElement)return;const z=lingo(t,home(n.parentElement));if(z!==t)n.nodeValue=v.replace(t,()=>z)};
  const label=e=>{const a=e.getAttribute('aria-label'),z=a&&lingo(a,'aria');if(a&&z!==a)e.setAttribute('aria-label',z)};
  const turn=e=>{if(e.nodeType===3){put(e);return}if(e.nodeType!==1)return;label(e);if(/^(SCRIPT|STYLE|TEXTAREA)$/.test(e.tagName))return;for(const q of e.childNodes)turn(q)};
  new MutationObserver(L=>{for(const m of L)if(m.type==='childList')m.addedNodes.forEach(turn);else if(m.type==='characterData')put(m.target);else label(m.target)}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label']});
  turn(document.body); document.fonts?.load('24px "Mine 12"','我');
}
function learnChinese(){                       // the tables that are measured before they're drawn. Past you, the films and the miners say other things in Chinese
  if(!ZH)return; for(const o of [...Object.values(TWIST),...Object.values(SKINS)]){o.name=lingo(o.name);o.line=lingo(o.line)} Object.assign(SAY,CHINESE_SAY);
  for(const id in FILMS){
    const F=FILMS[id], C=CHINESE_FILM[id], old=F.mutter; F.lines.forEach((l,i)=>l[1]=C.lines[i]); F.says.forEach((l,i)=>l[3]=C.says[i]);
    if(old)F.mutter=(k,n)=>{const r=old.call(F,k,n);return r&&[r[0],C.mutter[r[0].replace(/\d/,'')+'|'+r[1]]??r[1],r[2]]};
  }
}
