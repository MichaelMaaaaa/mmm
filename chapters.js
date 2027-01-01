/* Me, Myself & Mine: the order of the story.
   Escape comes first: that's where you learn the game, and where you build the portal. The portal then takes you to Endless, and when
   that's over, your past selves are waiting for you at home: Chase. The later modes wear a padlock until the story gets there, but it's
   only advice. Whoever wants to can play them right away. */
const OPENS='ten-second-mine-open', opened=new Set(), justOpened=new Set(), LATER={endless:'escape',chase:'endless',cave:'chase'}, MODENAME={escape:'Escape',endless:'Endless',chase:'Chase',cave:'Cave-in'};
try{for(const m of JSON.parse(localStorage.getItem(OPENS))||[])if(LATER[m])opened.add(m)}catch{}
const shut=m=>m in LATER&&!opened.has(m), keepOpen=()=>{try{localStorage.setItem(OPENS,JSON.stringify([...opened]))}catch{}};
function openUp(m){if(!shut(m))return false;opened.add(m);justOpened.add(m);keepOpen();return true}          // the story got here
function oldPlayers(){if(quickest)opened.add('endless');for(const m in tops)if(tops[m].score||HELD[m])opened.add(m);if(tops.endless.score)opened.add('chase');if(tops.chase.score)opened.add('cave')}          // whoever played a mode before there were padlocks keeps it
const unplayed=m=>!shut(m)&&!tops[m].score&&!HELD[m]&&!seenReels.has(m);

/* ---------- the buttons on the title ---------- */
function paintModes(){
  for(const m in LATER){
    const b=$(m), off=shut(m), fall=justOpened.has(m)&&!CALM; b.classList.toggle('shut',off); b.classList.toggle('opening',fall);
    b.innerHTML=`${MODENAME[m]}<small>${off?`After ${MODENAME[LATER[m]]}`:HELD[m]?`Continue ${m==='chase'?'loop':m==='cave'?'try':'map'} ${HELD[m]}`:tops[m].score?m==='cave'?`Best ${tops[m].score} m`:`Best ${tops[m].score}`:m==='chase'?'Outrun yourself':m==='cave'?'Outrun the mine':'Feed the portal'}</small>${off||fall?`<i class="padlock">${pic(ICON.lock,2.6)}</i>`:''}${unplayed(m)?'<i class="new">New!</i>':''}`;
    if(justOpened.has(m)){justOpened.delete(m);hear('unlock')}
  }
}

/* ---------- the advice ---------- */
let askedFor=null;
function askFirst(m){                          // tapped a mode with a padlock
  const first=shut('endless')||m==='endless'?'escape':m==='chase'||shut('chase')?'endless':'chase', going=first==='escape'?HELD.escape||saved():HELD[first]; askedFor=[m,first]; wake(); hear('padlock');
  $('aTitle').textContent=first==='escape'?'Escape comes first':first==='chase'?'Chase comes next':'Endless comes next';
  $('aWhy').textContent=first==='escape'?'It\u2019s the main story, and it teaches you the game: the same mine every loop, and one clear goal.':first==='chase'?'Your past selves want their ore back. Let them chase you first.':'You built a portal, so jump in! Your past selves can wait.';
  $('aBut').textContent=m==='cave'?'In Cave-in, the whole mine comes down behind you.':m==='endless'?'In Endless, you get a new mine every 10 seconds.':first==='escape'?'In Chase, one touch ends the game.':'Chase is what happens after that.';
  $('aYes').textContent=`${going?'Continue':'Play'} ${MODENAME[first]}`; $('aNo').textContent=`${MODENAME[m]} anyway`; $('aLock').innerHTML=pic(ICON.lock,5); $('ask').dataset.m=m; $('title').hidden=true; $('ask').hidden=false; $('ask').focus({preventScroll:true});
}
const closeAsk=()=>{$('ask').hidden=true;$('title').hidden=false;askedFor=null};
function setUpChapters(){
  oldPlayers();
  for(const m in LATER)$(m).onclick=()=>{if(HELD[m]){wake();takeUp(m)}else if(shut(m))askFirst(m);else meet(m,()=>begin(m))};
  $('aYes').onclick=()=>{const [,first]=askedFor;closeAsk();$(first==='escape'?'play':first).click()};
  $('aNo').onclick=()=>{const [m]=askedFor;opened.add(m);keepOpen();closeAsk();paintModes();$(m).click()};          // no padlock on this one from now on
  $('aBack').onclick=closeAsk;
  $('onward').onclick=()=>{$('end').hidden=true;justOpened.delete('endless');restart();touchAll();showTitle();$('endless').click()};
  $('homeward').onclick=()=>{const to=$('homeward').dataset.to;justOpened.delete(to);goHome();$(to).click()};
}
/* everything you did, forgotten: for a friend who wants to play it from the start */
function forgetAll(){
  try{for(const k of Object.keys(localStorage))if(/^ten-second-mine-(save|escape|best|endless|chase|cave|open|seen|hold-)/.test(k))localStorage.removeItem(k)}catch{} location.reload();
}
