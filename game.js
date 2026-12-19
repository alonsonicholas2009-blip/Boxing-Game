(function fit(){const R=document.documentElement,coarse=matchMedia('(pointer:coarse)').matches;
 const typing=()=>{const a=document.activeElement;return !!a&&(a.tagName==='TEXTAREA'||a.tagName==='INPUT'&&!/^(range|checkbox|radio|button|submit|color|file)$/.test(a.type))};
 let lw=0,lh=0,lock=false;
 const set=()=>{if(lock)return;const v=window.visualViewport,z=v&&Math.abs(v.scale-1)>.01;
  let w=v&&!z?v.width:R.clientWidth||innerWidth,h=v&&!z?v.height:R.clientHeight||innerHeight;
  /* the keyboard is open: keep the game its full size instead of squeezing it above the keys */
  if(coarse&&typing()&&lw)return;lw=w;lh=h;R.style.setProperty('--vw',w+'px');R.style.setProperty('--vh',h+'px')};
 set();addEventListener('resize',set);addEventListener('orientationchange',()=>{lock=false;setTimeout(set,250);setTimeout(set,700)});if(window.visualViewport)visualViewport.addEventListener('resize',set);
 /* after typing: put the page back exactly where it was */
 const unshift=()=>{scrollTo(0,0);document.body.scrollTop=0;R.scrollTop=0;for(const e of document.querySelectorAll('#screen,#screen .scr,#screen .scr *')){if(e.scrollTop)e.scrollTop=0;if(e.scrollLeft)e.scrollLeft=0}};
 addEventListener('focusout',()=>setTimeout(()=>{if(!typing()){unshift();set();setTimeout(()=>{unshift();set()},350)}},60));
 /* typing bar: on phones the keyboard covers the game, so show what you're typing just above it */
 if(coarse){let bar=null,cur=null;
  const pos=()=>{if(!bar)return;const v=window.visualViewport;bar.style.top=(v?v.offsetTop:0)+'px';bar.style.left=(v?v.offsetLeft:0)+'px';bar.style.width=(v?v.width:innerWidth)+'px'};
  const label=el=>{const l=el.closest('label');const t=l&&(l.querySelector('span')||l).textContent.trim();return (t||el.getAttribute('aria-label')||el.placeholder||'Type').replace(/\s+/g,' ').slice(0,40)};
  const show=()=>{if(!cur)return;const v=cur.value;bar.querySelector('.kbv').textContent=v;bar.querySelector('.kbv').classList.toggle('ph',!v);bar.querySelector('.kbv').dataset.ph=cur.placeholder||'';bar.querySelector('.kbn').textContent=cur.maxLength>0?v.length+'/'+cur.maxLength:''};
  addEventListener('focusin',e=>{if(!typing())return;cur=e.target;
   if(!bar){bar=document.createElement('div');bar.id='kbBar';bar.innerHTML='<div class="kbl"></div><div class="kbt"><span class="kbv"></span><i class="kbc"></i><span class="kbn"></span></div><button type="button" class="kbd">Done</button>';document.body.appendChild(bar);
    bar.querySelector('.kbd').addEventListener('pointerdown',ev=>{ev.preventDefault();if(cur)cur.blur()});
    if(window.visualViewport){visualViewport.addEventListener('resize',pos);visualViewport.addEventListener('scroll',pos)}}
   bar.querySelector('.kbl').textContent=label(cur);show();pos();bar.classList.add('on')});
  addEventListener('input',e=>{if(e.target===cur)show()},true);
  addEventListener('keydown',e=>{if(cur&&e.target===cur&&e.key==='Enter'&&cur.tagName==='INPUT'){e.preventDefault();cur.blur()}},true);
  addEventListener('focusout',()=>setTimeout(()=>{if(!typing()&&bar){bar.classList.remove('on');cur=null}},30))}
 /* no pinch, no double-tap zoom, no page bounce: it should feel like an app */
 const no=e=>e.preventDefault();
 ['gesturestart','gesturechange','gestureend'].forEach(t=>document.addEventListener(t,no,{passive:false}));
 document.addEventListener('touchmove',e=>{if(e.touches.length>1||e.scale&&e.scale!==1)e.preventDefault()},{passive:false});
 let lastEnd=0;document.addEventListener('touchend',e=>{const t=Date.now();if(t-lastEnd<300&&!typing()&&!(e.target.closest&&e.target.closest('input,textarea,select')))e.preventDefault();lastEnd=t},{passive:false});
 document.addEventListener('dblclick',no,{passive:false});
 addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false});
 /* website on a phone: invite the player to add it to the home screen */
 (function install(){const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
  const standalone=matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches||navigator.standalone===true;
  if(!coarse||standalone||window.top!==window||!/^https?:$/.test(location.protocol))return;
  const K='jb_install';let st={};try{st=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
  if(st.never||st.until&&Date.now()<st.until)return;
  let dp=null,card=null,shown=false;
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();dp=e;if(card)fill()});
  addEventListener('appinstalled',()=>{save({never:1});close()});
  const save=o=>{try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}};
  const close=()=>{if(card){card.classList.remove('on');setTimeout(()=>card&&card.remove(),300)}};
  const share='<svg viewBox="0 0 20 24" width="16" height="19" aria-label="Share"><path d="M10 1v14M5.5 5.5 10 1l4.5 4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 9H3v13h14V9h-3" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>';
  const fill=()=>{const b=card.querySelector('.ib');let steps,btn;
   if(dp){steps='<p>One tap installs it. It opens full screen, works offline, and gets its own icon.</p>';btn='<button type="button" class="ip" data-i="go">Add to Home Screen</button>'}
   else if(ios){steps='<ol><li>Tap the Share button '+share+' in Safari'+(/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent)?' (or your browser’s share menu)':'')+'.</li><li>Scroll down and tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>, then open Jawbreaker from your home screen.</li></ol>';btn='<button type="button" class="ip" data-i="ok">Got it</button>'}
   else{steps='<ol><li>Open your browser’s menu <b>⋮</b>.</li><li>Tap <b>Add to Home screen</b> or <b>Install app</b>.</li><li>Open Jawbreaker from your home screen.</li></ol>';btn='<button type="button" class="ip" data-i="ok">Got it</button>'}
   b.innerHTML=steps+'<div class="ir">'+btn+'<button type="button" class="is" data-i="later">Not now</button><button type="button" class="is" data-i="never">Don’t ask again</button></div>'};
  const show=()=>{shown=true;card=document.createElement('div');card.id='instCard';
   card.innerHTML='<div class="ic"><img src="apple-touch-icon.png" alt="" onerror="this.remove()"><div><h2>Play it like an app</h2><p class="isub">Add Jawbreaker Boxing to your home screen for full screen play, no browser bars.</p></div></div><div class="ib"></div>';
   document.body.appendChild(card);fill();requestAnimationFrame(()=>card.classList.add('on'));
   card.addEventListener('click',async e=>{const a=e.target.closest('[data-i]');if(!a)return;const i=a.dataset.i;
    if(i==='go'&&dp){dp.prompt();try{const r=await dp.userChoice;if(r&&r.outcome==='accepted')save({never:1});else save({until:Date.now()+3*864e5})}catch(err){}dp=null;close()}
    else if(i==='never'){save({never:1});close()}
    else{save({until:Date.now()+(i==='ok'?7:3)*864e5});close()}})};
  /* wait for a calm moment: past the title, on the main menu or in the gym, no popup open, not in a fight */
  let calm=0;const t=setInterval(()=>{if(shown){clearInterval(t);return}const boot=document.getElementById('boot');
   const ok=(!boot||boot.classList.contains('out')||getComputedStyle(boot).display==='none')&&/^(home|hub)$/.test(document.body.dataset.scr||'')&&!document.querySelector('#ov.on')&&!document.body.classList.contains('infight')&&!document.querySelector('.tour,.tourbox')&&!typing();
   calm=ok?calm+1:0;if(calm>=3)show()},1000)})();
 /* phones: go full screen and stay there (Android and other browsers that allow it; on iPhone use Add to Home Screen) */
 const standalone=matchMedia('(display-mode: fullscreen),(display-mode: standalone)').matches||navigator.standalone;
 if(coarse&&!standalone&&window.top===window&&R.requestFullscreen){const go=e=>{if(document.fullscreenElement||typing()||e&&e.target&&e.target.closest&&e.target.closest('#instCard'))return;try{const p=R.requestFullscreen({navigationUI:'hide'});if(p&&p.then)p.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{})}catch(e){}};
  addEventListener('pointerup',go,true)}
})();
{
'use strict';
/* ================= utilities ================= */
const $=(s,r=document)=>r.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
let RNG=Math.random;
const rnd=(a,b)=>a+RNG()*(b-a),ri=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[Math.floor(RNG()*a.length)];
const mr=(a,b)=>a+Math.random()*(b-a),mri=(a,b)=>Math.floor(mr(a,b+1));
function seeded(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>(n<0?'−$':'$')+Math.abs(Math.round(n)).toLocaleString('en-US');
const ftin=i=>Math.floor(i/12)+'′'+Math.round(i%12)+'″';
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const unstore=k=>{try{localStorage.removeItem(k)}catch(e){}};
function shade(h,f=.78){const n=parseInt(h.slice(1),16);return'#'+[(n>>16)&255,(n>>8)&255,n&255].map(v=>Math.min(255,Math.round(v*f)).toString(16).padStart(2,'0')).join('')}
function tint(h,f=.2){const n=parseInt(h.slice(1),16);return'#'+[(n>>16)&255,(n>>8)&255,n&255].map(v=>Math.round(v+(255-v)*f).toString(16).padStart(2,'0')).join('')}

/* ================= data ================= */
const DIVS=[['Minimumweight',105],['Light Flyweight',108],['Flyweight',112],['Super Flyweight',115],['Bantamweight',118],['Super Bantamweight',122],['Featherweight',126],['Super Featherweight',130],['Lightweight',135],['Super Lightweight',140],['Welterweight',147],['Super Welterweight',154],['Middleweight',160],['Super Middleweight',168],['Light Heavyweight',175],['Cruiserweight',200],['Heavyweight',0]].map(([n,lb],i)=>({i,n,lb,h:Math.round(62+i*.85)}));
const limitOf=di=>DIVS[di].lb||Infinity,lbTxt=di=>DIVS[di].lb?DIVS[di].lb+' lb':'No limit',walkW=di=>DIVS[di].lb?DIVS[di].lb-1:225;
const FIRST=['Marcus','Diego','Andre','Tommy','Luis','Kenji','Viktor','Samuel','Omar','Jamal','Carlos','Mikey','Dmitri','Rafael','Isaiah','Tyrone','Jake','Mateo','Hector','Ivan','Kwame','Liam','Andres','Darius','Sergio','Eddie','Bruno','Felix','Malik','Javier','Nico','Arturo','Terrence','Yusuf','Kofi','Rico','Danny','Lorenzo','Aaron','Emeka','Sven','Paolo','Kazuki','Joel','Ramon','Gavin','Tariq','Manny','Oscar','Ricky','Andrei','Moses','Elijah','Hugo','Sione','Dante','Abel','Cyrus','Roberto','Wes','Jalen','Thiago','Ali','Connor','Luka','Femi','Rashad','Pedro','Taro','Grant','Tobias','Ezra','Rocco','Santiago','Kai','Nikolai','Bilal','Desmond','Hiro','Mateus','Zion','Callum','Ignacio','Rory','Anton','Keanu','Bogdan','Seamus','Amari','Ruben','Elias','Darnell','Paulo','Joaquin','Kwabena','Marlon','Dashawn','Yuki','Cormac','Silas','Andrés','Rashid','Jonah','Tevita','Levi','Nnamdi'];
const LAST=['Reyes','Okafor','Kowalski','Santos','Mendez','Brooks','Tanaka','Petrov','Hayes','Delgado','Moreno','Walker','Ito','Volkov','Castillo','Jackson','Silva','Murphy','Navarro','Boateng','Quinn','Ortega','Lindqvist','Romero','Mensah','Fischer','Coleman','Vargas','Duarte','Kim','Achebe','Torres','Ruiz','Bennett','Kane','Salazar','Novak','Obi','Herrera','Marsh','Cruz','Sato','Ivanov','Pryce','Figueroa','Adeyemi','Larkin','Sandoval','Grant','Aguilar','Haddad','Morrow','Espinoza','Varga','Teixeira','Dunn','Mwangi','Cabrera','Holt','Rossi','Owusu','Brandt','Calloway','Medina','Sokolov','Bishop','Nakamura','Diallo','Fuentes','Keane','Okonkwo','Castellanos','Abara','Fitzgerald','Moana','Szabo','Quintero','Oyelaran','Rourke','Valdés','Kaminski','Batista','Akande','Ferreira','Tuilagi','Gallagher','Ochoa','Sorensen','Bianchi','Mbeki','Whitlock','Azevedo','Petrakis','Holloway','Iwu','Odum','Lacroix','Bekele','Kerrigan','Amadi','Toussaint','Byrne','Hakimi','Danso','Albright'];
const NICK=['The Hammer','Lightning','El Toro','Ironclad','The Surgeon','Smokin’','Bad News','The Viper','Thunder','The Professor','Cyclone','Mad Dog','The Machine','Showtime','Sugarfoot','Pitbull','The Ghost','Bulldozer','Quicksilver','The Wolf','Dynamite','Grizzly','The Jackal','Razor','Hurricane','Tank','The Sniper','Slick','Big Time','Frost','Stingray','Rocket','Torch','Iceman','The Butcher','Gentleman','Bolt','Pharaoh','Cobra','Diesel','The Mailman','Iron Mike','Sugar','Hands of Stone','Lefty','Hitman','Sweet Science','Kid Dynamite','The Anvil','Mr. Smooth','Big Country','Thunderfist','Night Train','The Saint','El Martillo','Golden Boy','The Wall','Red Line','Rawhide','The Mechanic','The Shadow','Lionheart','Boom Boom','The Professor Jr.','Sniper','Pretty Boy','Jackhammer','Tornado','The Natural','Bad Intentions','Hollywood','Rattlesnake','Vulcan','Ironside'];
const TOWNS=['Bayside','Ironton','Lower Flats','Cedar Falls','Port Grit','Neon Heights','Dustbowl','Mill Creek','Salt Harbor','Kings Row','Brass City','Northgate','Riverbend','Copper Hill','Eastport','Sunvale','Granite Bay','Old Market'];
const SKINS=['#f6d3b3','#eec19a','#e0a47a','#c98b5e','#b0714a','#8d5a3b','#6e4429','#4f2f1d'];
const HAIRS=['bald','receding','buzz','fade','caesar','waves','short','sidepart','slick','spiky','undercut','flattop','hightop','curly','twists','afro','frohawk','braids','cornrows','dreads','locs','mohawk','manbun','pony','mullet','long'],HAIRN={bald:'Bald',receding:'Receding',buzz:'Buzz cut',fade:'Fade',caesar:'Caesar',waves:'Waves',short:'Short',sidepart:'Side part',slick:'Slicked back',spiky:'Spiky',undercut:'Undercut',flattop:'Flat top',hightop:'High top',curly:'Curly',twists:'Twists',afro:'Afro',frohawk:'Frohawk',braids:'Braids',cornrows:'Cornrows',dreads:'Short dreads',locs:'Long locs',mohawk:'Mohawk',manbun:'Man bun',pony:'Ponytail',mullet:'Mullet',long:'Long'};
const HAIRC=['#16110f','#3a2417','#6b3d1f','#a0612b','#d1a35a','#c9c9c9','#8a1f1f','#2c3f8f'];
const FACIAL=['none','stubble','mustache','goatee','beard'],FACN={none:'Clean',stubble:'Stubble',mustache:'Mustache',goatee:'Goatee',beard:'Beard'};
const COLORS=['#d7263d','#f2f2f2','#1b1b1f','#2f6fdf','#f1b72c','#1f9d55','#7b2cbf','#ff7a1a','#0fb5ae','#e05fa0','#8b5a2b','#9aa3ad'];
const GLOVEC=['#d7263d','#1b1b1f','#f2f2f2','#2f6fdf','#f1b72c','#1f9d55','#7b2cbf','#ff7a1a'];
const SK=['pow','spd','sta','chn'],SN={pow:'Power',spd:'Speed',sta:'Stamina',chn:'Chin'},SDESC={pow:'Harder punches',spd:'Faster hands and feet',sta:'Bigger gas tank, faster recovery',chn:'Take less damage, get up faster'};
const STY=[
 {id:'out',n:'Out-Boxer',d:'Fast feet and a sharp jab. Hard to pin down.',b:{pow:-4,spd:8,sta:3,chn:-2},perk:'Quicker footwork',ai:'speed'},
 {id:'swarm',n:'Swarmer',d:'Non-stop pressure and a huge gas tank.',b:{pow:2,spd:0,sta:8,chn:2},perk:'Faster stamina recovery',ai:'swarm'},
 {id:'slug',n:'Slugger',d:'Slow, but one punch can end the night.',b:{pow:9,spd:-4,sta:-2,chn:4},perk:'Hooks and uppercuts hit harder',ai:'slugger'},
 {id:'bp',n:'Boxer-Puncher',d:'Well rounded. No glaring weakness.',b:{pow:3,spd:3,sta:3,chn:3},perk:'Balanced attributes',ai:'brawler'},
 {id:'counter',n:'Counter-Puncher',d:'Patient. Makes you pay for mistakes.',b:{pow:2,spd:4,sta:0,chn:2},perk:'Bigger counter-punch bonus',ai:'trick'}];
const styleOf=id=>STY.find(s=>s.id===id)||STY[3];
const ARCH={
 brawler:{tells:{hookL:48,hookR:48,jab:34,upper:58},dmg:{hookL:10,hookR:10,jab:6,upper:18},moves:[['hookL',3],['hookR',3],['jab',2],['upper',1]],idle:[60,110],rec:64,win:5,gs:[80,150],taunt:'wipe',tip:'Mixes hooks and jabs. Dodge hooks the opposite way, then unload.'},
 speed:{tells:{hookL:36,hookR:36,jab:26,upper:46,flurry:30},dmg:{hookL:9,hookR:9,jab:7,upper:20},moves:[['hookL',3],['hookR',3],['jab',3],['upper',1],['flurry',1.4]],idle:[40,85],rec:50,win:4,gs:[60,120],taunt:'spin',tip:'The flurry is three jabs in a row. Keep dodging until the last one.'},
 swarm:{tells:{hookL:40,hookR:40,jab:28,upper:52,flurry:28},dmg:{hookL:9,hookR:9,jab:6,upper:18},moves:[['hookL',2],['hookR',2],['jab',3],['upper',.6],['flurry',2.4]],idle:[30,60],rec:50,win:4,gs:[60,110],taunt:'spin',tip:'He never stops coming. Guard the jabs, save dodges for hooks.'},
 trick:{tells:{hookL:42,hookR:42,jab:28,upper:46},dmg:{hookL:12,hookR:12,jab:8,upper:24},moves:[['hookL',3],['hookR',3],['jab',2],['upper',1],['feint',2.2]],idle:[40,80],rec:46,win:4,gs:[50,100],taunt:'flex',tip:'The first hook might be a fake. Wait for the second glint.'},
 slugger:{tells:{hookL:46,hookR:46,jab:34,upper:52},dmg:{hookL:11,hookR:11,jab:7,upper:26},moves:[['hookL',2],['hookR',2],['jab',1],['upper',3]],idle:[55,100],rec:60,win:5,gs:[80,140],taunt:'flex',tip:'Uppercuts go straight through your guard. Always dodge them.'}};
const GYMS=[
 {id:'rec',n:'Eastside Rec Center',coach:'Coach Benny',fee:40,mult:.85,focus:null,d:'Cheap and friendly. Slow progress.'},
 {id:'iron',n:'Iron Anvil Boxing',coach:'Coach Vera',fee:120,mult:1,focus:'pow',d:'Heavy bags and heavier hands.'},
 {id:'swift',n:'Swift Feet Academy',coach:'Coach Luis',fee:120,mult:1,focus:'spd',d:'Footwork, angles and hand speed.'},
 {id:'summit',n:'Summit Conditioning',coach:'Coach Dana',fee:120,mult:1,focus:'sta',d:'Hill sprints until you love them.'},
 {id:'granite',n:'Granite Jaw Gym',coach:'Coach Moe',fee:120,mult:1,focus:'chn',d:'Hard sparring builds a hard chin.'},
 {id:'elite',n:'Crown Elite Fight Lab',coach:'Coach Ade',fee:350,mult:1.3,focus:null,d:'World-class staff, world-class prices.'}];
const gymOf=id=>GYMS.find(g=>g.id===id)||GYMS[0];
const gymPerk=g=>`${g.coach} · ${money(g.fee)}/session${g.focus?' · '+SN[g.focus]+' +30%':''}${g.mult>1?' · All +30%':g.mult<1?' · Gains −15%':''}`;
const PROMOS=[
 {id:'thunder',n:'Thunder Road Boxing',purse:1.1,bonus:1500,min:0,d:'Small halls and steady work.'},
 {id:'apex',n:'Apex Fight Group',purse:1.25,bonus:4000,min:1230,d:'Regional TV dates and a real marketing push.'},
 {id:'golden',n:'Golden Fist Promotions',purse:1.45,bonus:9000,min:1420,d:'Big arenas, big purses, big expectations.'},
 {id:'diamond',n:'Diamond Ring Entertainment',purse:1.8,bonus:25000,min:1700,d:'Pay-per-view money for proven stars.'}];
const TOURN=[{n:'City Open',rounds:3,base:26},{n:'State Championships',rounds:3,base:35},{n:'National Championships',rounds:4,base:44}];
const MEDAL={gold:[40,70,120],silver:[20,35,60],bronze:[10,18,30]};
const COACH={skin:'#8d5a3b',hair:'short',hc:'#c9c9c9',facial:'mustache',trunks:'#3a3a44',trim:'#f1b72c',gloves:'#d7263d'};
const HERO={skin:'#b0714a',hair:'braids',hc:'#16110f',facial:'goatee',trunks:'#f1b72c',trim:'#1b1b1f',gloves:'#d7263d'};

/* ================= settings ================= */
const SET=Object.assign({fmus:true,radio:'auto',cuts:true,music:true,mvol:.5,diff:'normal',roundSec:60,exRounds:3,sound:true,vol:.7,hints:true,warn:true,seenHelp:false,cvoice:'sal',aim:'touch',btn:1,haptic:true},load('jb2_settings')||{});
const saveSet=()=>store('jb2_settings',SET);if(!SET.cv2){SET.cv2=1;SET.cvoice='sal';saveSet()}

/* ================= world ================= */
/* OVR scale: everything stored and shown on 0-99. The fight engine was tuned on an older scale; EU() converts back. */
const NS=x=>40+.6*x,EU=x=>(x-40)/.6;
const ovrOf=r=>clamp(Math.round(NS(32+(r-1100)/17)),54,97);
const START_OVR={bp:62,out:61,counter:60,swarm:58,slug:56};
const sizeK=h=>clamp(1+(h-69)*.011,.9,1.12);
const BUILDS={lean:{sh:.93,ws:.9,belly:0,def:1,lm:.9},athletic:{sh:1,ws:1,belly:0,def:1,lm:1},stocky:{sh:1.07,ws:1.18,belly:.4,def:.35,lm:1.13},heavy:{sh:1.1,ws:1.38,belly:1,def:0,lm:1.24}},BUILDL=['lean','athletic','stocky','heavy'],BUILDN={lean:'Lean',athletic:'Athletic',stocky:'Stocky',heavy:'Heavy'};
const bk=L=>BUILDS[L&&L.build]||BUILDS.athletic;
function buildFor(di){const r=RNG();return di>=15?(r<.3?'heavy':r<.62?'stocky':r<.92?'athletic':'lean'):di>=12?(r<.08?'heavy':r<.3?'stocky':r<.85?'athletic':'lean'):(r<.04?'stocky':r<.62?'athletic':'lean')}
function randLook(){return{skin:pick(SKINS),hair:pick(HAIRS),hc:pick(HAIRC.slice(0,6)),facial:pick(FACIAL),trunks:pick(COLORS),trim:pick(COLORS),gloves:pick(GLOVEC)}}
function uniqNick(di,used){for(let i=0;i<30;i++){const k=pick(NICK);if(!used||!used.has(di+'#'+k)){used&&used.add(di+'#'+k);return k}}return''}
function genFighter(di,rating,id,used){let name,fn,ln,n=0;
 // no repeated first name or surname inside a division, and each surname at most five times in the whole world (425 fighters, 105 surnames)
 const lnN=k=>used&&used._ln?used._ln[k]||0:0;
 // pick the surname from those that still have room (random retries could run out late in the world)
 const LS=used?LAST.filter(l=>!used.has(di+'~'+l)&&lnN(l)<5):LAST;
 do{fn=pick(FIRST);ln=pick(LS.length?LS:LAST);name=fn+' '+ln}while(used&&(used.has(name)||used.has(di+':'+fn))&&n++<120);
 if(used){used.add(name);used.add(di+':'+fn);used.add(di+'~'+ln);used._ln=used._ln||{};used._ln[ln]=lnN(ln)+1}
 const h=Math.round(DIVS[di].h+rnd(-3,3)),w=Math.max(0,Math.round(3+(rating-1150)/22+rnd(0,6)));
 return{id,div:di,name,nick:RNG()<.55?uniqNick(di,used):'',rating:Math.round(rating),age:ri(21,35),height:h,reach:h+ri(-2,5),style:pick(STY).id,look:{...randLook(),build:buildFor(di)},w,l:ri(0,Math.max(1,Math.round((2150-rating)/170))),d:RNG()<.3?1:0,ko:Math.round(w*rnd(.35,.8)),home:pick(TOWNS)}}
function genWorld(seed){RNG=seeded(seed);const W={f:{},divs:{}},used=new Set();
 DIVS.forEach((d,di)=>{const ids=[];for(let i=0;i<25;i++){const id='d'+di+'f'+i;W.f[id]=genFighter(di,i?2010-i*38+rnd(-25,25):rnd(2060,2160),id,used);ids.push(id)}W.divs[di]={ids,champ:ids[0]}});
 RNG=Math.random;try{rosterApply(W)}catch(e){}for(const D of Object.values(W.divs))if(D&&!D.belts){D.belts=mkBelts(D,W);D.champ=topHolder(D,W)}return W}
let C=null,EXW=null;
const WORLD=()=>C?C.world:(EXW||(EXW=genWorld(1987)));
const getF=id=>WORLD().f[id];
function meEntry(di){if(!C||C.phase!=='pro'||C.div!==di)return null;return{id:'YOU',name:C.name,nick:C.nick,rating:Math.round(C.pro.rating),w:C.pro.w,l:C.pro.l,d:C.pro.d,ko:C.pro.ko,style:C.style,me:true}}
/* ---- four sanctioning bodies: every division has four world titles. One fighter can hold several (unified), all four is undisputed. ---- */
const BODIES=[{k:'GBC',n:'Global Boxing Council',c:'#2e9d57'},{k:'UPF',n:'United Prizefighting Federation',c:'#c4323d'},{k:'ICB',n:'International Championship Board',c:'#2f6fd0'},{k:'WPO',n:'World Pugilist Organization',c:'#3a3a46'}];
function mkBelts(D,W,ch){const top=D.ids.map(id=>W.f[id]).filter(Boolean).sort((a,b)=>b.rating-a.rating);ch=ch||D.champ||(top[0]&&top[0].id);if(ch==='YOU')return['YOU','YOU','YOU','YOU'];
 const b=[ch],pool=top.filter(f=>f.id!==ch).slice(0,5);for(let k=1;k<4;k++){if(Math.random()<.22||!pool.length)b.push(ch);else b.push(pool.splice(mri(0,Math.min(2,pool.length-1)),1)[0].id)}return b}
function dBelts(D,W){if(!D.belts||D.belts.length!==4){D.belts=mkBelts(D,W||WORLD());D.champ=topHolder(D,W)}return D.belts}
const beltsOf=(D,id)=>dBelts(D).map((h,i)=>h===id?i:-1).filter(i=>i>=0);
const isChamp=(D,id)=>!!id&&dBelts(D).includes(id);
function topHolder(D,W){W=W||WORLD();const B=D.belts||[],rt=id=>id==='YOU'?(C?C.pro.rating:0):(W.f[id]||{rating:0}).rating,u=[...new Set(B.filter(Boolean))];u.sort((a,b)=>B.filter(x=>x===b).length-B.filter(x=>x===a).length||rt(b)-rt(a));
 // every belt vacant: the top-rated fighter stands in as the division's lead name (they hold nothing, so isChamp stays false)
 if(!u.length){const t=(D.ids||[]).map(id=>W.f[id]).filter(Boolean).sort((a,b)=>b.rating-a.rating)[0];return t?t.id:null}return u[0]}
/* a vacant belt is null in D.belts; in a career the top two contenders fight for it a few weeks later */
const vacOf=D=>dBelts(D).map((h,i)=>h?-1:i).filter(i=>i>=0);
function giveBelts(D,from,to){dBelts(D).forEach((h,i)=>{if(h===from)D.belts[i]=to});D.champ=topHolder(D)}
const beltKeys=ix=>ix.map(i=>BODIES[i].k).join(' & ');
const titleTxt=(ix,di)=>ix.length===4?`undisputed ${DIVS[di].n} title`:`${beltKeys(ix)} ${DIVS[di].n} title${ix.length>1?'s':''}`;
const beltTags=ix=>ix.map(i=>`<span class="btag" style="--bc:${BODIES[i].c}">${BODIES[i].k}</span>`).join('');
const champCount=di=>{const D=WORLD().divs[di];return new Set(dBelts(D).filter(Boolean)).size};
function divList(di){const W=WORLD(),D=W.divs[di],me=meEntry(di),arr=D.ids.map(id=>W.f[id]).filter(Boolean);if(me)arr.push(me);
 const B=dBelts(D,W),n=id=>B.reduce((k,h)=>k+(h===id),0);return arr.sort((a,b)=>n(b.id)-n(a.id)||b.rating-a.rating)}
/* contender rank: 0 for a belt holder, else 1.. after the champions */
function crank(di,id){const D=WORLD().divs[di];if(isChamp(D,id))return 0;const L=divList(di),i=L.findIndex(f=>f.id===id);return i<0?null:i-L.filter(f=>isChamp(D,f.id)).length+1}
const rankLbl=(di,f)=>{const D=WORLD().divs[di],b=beltsOf(D,f.id);return b.length?(b.length===4?'Undisputed champion':beltKeys(b)+' champion'):'#'+crank(di,f.id)};
/* pound for pound: everyone across every division, scored on quality, record and belts */
function p4pScore(f,ch){const n=(f.w||0)+(f.l||0)+(f.d||0);return f.rating+(ch?50+ch*20:0)+((f.w||0)/Math.max(1,n))*110+Math.min(f.w||0,40)*2.2-(f.l||0)*7+((f.ko||0)/Math.max(1,f.w||0))*25}
function p4pList(){const W=WORLD(),out=[];for(const d of DIVS){const D=W.divs[d.i];if(!D)continue;for(const id of D.ids){const f=W.f[id];if(!f||((f.w||0)+(f.l||0)+(f.d||0))<5)continue;const ch=beltsOf(D,id).length;out.push({f,di:d.i,ch,sc:p4pScore(f,ch)})}}
 if(C&&C.phase==='pro'){const me=meEntry(C.div);if(me&&me.w+me.l+me.d>=5){const ch=beltsOf(W.divs[C.div],'YOU').length;out.push({f:me,di:C.div,ch,sc:p4pScore(me,ch)})}}
 return out.sort((a,b)=>b.sc-a.sc).slice(0,25)}
function myP4P(){if(!C||C.phase!=='pro')return -1;return p4pList().findIndex(e=>e.f.id==='YOU')}
function myRank(){if(!C||C.phase!=='pro')return null;return crank(C.div,'YOU')}
function oppStats(f){const ovr=f.ovr??ovrOf(f.rating),b=styleOf(f.style).b,o={};for(const k of SK)o[k]=clamp(Math.round(ovr+b[k]*.5),50,99);return o}
const ovrStats=s=>Math.round((s.pow+s.spd+s.sta+s.chn)/4);
/* overall ceiling: how good you can be at your age, and with your ring experience. Gains past it are trimmed. */
const AGECAP={16:70,17:72,18:74,19:75,20:77,21:80,22:83,23:86,24:89,25:92,26:95,27:97};
const ageCap=a=>a>=28?99:AGECAP[Math.max(16,a)]||66;
const expPts=()=>((C.am&&C.am.w+C.am.l)||0)+((C.pro&&C.pro.w+C.pro.l+(C.pro.d||0))||0)*2.5;
const expCap=()=>Math.min(99,Math.round(72+expPts()*.9));
const ovrCap=()=>Math.min(ageCap(age()),expCap());
const capWhy=()=>ageCap(age())<=expCap()?`age ${age()}`:`ring experience`;
function capFix(prev){const lim=Math.max(ovrCap(),ovrStats(prev));if(ovrStats(C.stats)<=lim)return false;const nw={...C.stats};let lo=0,hi=1;
 for(let i=0;i<22;i++){const m=(lo+hi)/2,t={};for(const k of SK)t[k]=prev[k]+(nw[k]-prev[k])*m;if(ovrStats(t)<=lim)lo=m;else hi=m}
 for(const k of SK)C.stats[k]=Math.floor((prev[k]+(nw[k]-prev[k])*lo)*10)/10;return true}
const capLine=()=>`OVR cap ${ovrCap()} (${capWhy()})`;

/* ================= career ================= */
const saveC=()=>{if(C)store('jb2_career',C)};
const age=()=>C.age0+Math.floor(C.week/52);
const dateStr=w=>new Date(2027,0,4+(w??C.week)*7).toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'});
function news(t){C.news.unshift({w:C.week,t});C.news=C.news.slice(0,40)}
function dedupeWorld(W){const used=new Set();for(const[di,D]of Object.entries(W.divs)){for(const id of D.ids){const f=W.f[id];if(!f)continue;let fn=f.name.split(' ')[0];if(used.has(di+':'+fn)){let n=0;do fn=pick(FIRST);while(used.has(di+':'+fn)&&n++<60);f.name=fn+' '+f.name.split(' ').slice(1).join(' ')}used.add(di+':'+fn);used.add(f.name);if(f.nick){if(used.has(di+'#'+f.nick))f.nick=uniqNick(di,used);else used.add(di+'#'+f.nick)}}}}
function migrateC(c){if((c.v||2)<3){for(const k of SK)c.stats[k]=Math.round(NS(c.stats[k])*10)/10;for(const o of c.offers||[])if(o.f&&o.f.ovr)o.f.ovr=Math.round(NS(o.f.ovr));c.v=3}if(c.v<4&&c.world){dedupeWorld(c.world);c.v=4}return c}
function createCareer(cr){
 const st=styleOf(cr.style),base=START_OVR[cr.style]??60,stats={};for(const k of SK)stats[k]=clamp(base+Math.round(st.b[k]*.6)+mri(-1,1),48,72);{const off=base-ovrStats(stats);for(const k of SK)stats[k]+=off}
 C={v:4,name:cr.name,nick:cr.nick,age0:+cr.age,home:cr.home,look:{...cr.look},div:+cr.div,height:+cr.height,reach:+cr.reach,weight:walkW(+cr.div),style:cr.style,gym:cr.gym,stats,week:0,money:cr.path==='am'?1500:600,fat:0,phase:cr.path==='am'?'am':'pro',
  am:{w:0,l:0,ko:0,t:0,r:0,active:false,medals:[]},pro:{w:0,l:0,d:0,ko:0,rating:1100,fights:0,promo:null,left:0,belts:[],defenses:0,earn:0},
  world:genWorld(Math.floor(Math.random()*1e9)),offers:[],news:[],hist:[],jn:0,calls:0,done:null};
 {const w0=C.week;for(let w=-6;w<0;w++){C.week=w;try{weekWorld()}catch(e){}}C.week=w0;C.news=[];C.world.p4pPrev=null;G.rankDiv=null}
 news(C.phase==='am'?`${C.name} joins ${gymOf(C.gym).n} and enters the amateur circuit.`:`${C.name} turns pro with no promoter and no amateur record.`);
 if(C.phase==='pro')genOffers();saveC()}
const basePurse=r=>300*Math.pow(1.0036,r-1100);
function journeyman(R){const id='j'+(C.jn++);const f=genFighter(C.div,R,id);f.journey=true;f.w=mri(2,12);f.l=mri(3,15);f.ko=Math.round(f.w*.4);f.nick='';C.world.f[id]=f;return f}
function birthday(){const a=age();C.bdayCS=a;news(`Happy birthday. You turn ${a}.${a<=28?` Your overall cap is now ${ovrCap()}.`:''}`);
 if(a>=32){const lost=[];const n=Math.max(1,(a>=36?3:a>=34?2:1)-(empHas('sci')?1:0));for(let i=0;i<n;i++){const k=pick(['spd','spd','sta','pow','chn']);const d=empHas('sci')?mri(1,2):mri(1,3);C.stats[k]=Math.max(50,C.stats[k]-d);lost.push(`−${d} ${SN[k]}`)}news('Age catches up: '+lost.join(', ')+'.')}
 if(a>=42)C.done='age'}
/* ----- fight cards, billing, venues ----- */
/* A pro fight sits on a card. Small cards pay a bigger share but few people see them; big cards are
   seen by everyone but the main event takes most of the money. Your fans decide your billing. */
const CARDS={club:{n:'Club show',pay:1,fans:.5,need:4000,venue:'club'},tv:{n:'TV card',pay:1.25,fans:1.3,need:40000,venue:'arena'},big:{n:'Big card',pay:1.6,fans:3,need:250000,venue:'big'}};
const BILL=[['Undercard',.5,.6],['Main card',.75,.85],['Co-main event',1.05,1.2],['Main event',1.5,1.8]];
const PROMO_CARDS={thunder:['club'],apex:['club','tv'],golden:['tv','big'],diamond:['big']};
const billFor=(card,fans)=>{const r=(fans||0)/CARDS[card].need;return r>=1?3:r>=.45?2:r>=.15?1:0};
const VNAME={club:['Civic Hall','Armory','Union Hall','Sports Club','Legion Hall'],arena:['Arena','Events Center','Coliseum','Expo Arena'],big:['Garden','Dome','Grand Arena','Pavilion']};
function homeVen(v){if(C&&C.home&&Math.random()<.22){const w=v.n.split(' ');w[0]=C.home.trim().split(/\s+/).map(x=>x[0].toUpperCase()+x.slice(1)).join(' ');v.n=w.join(' ');v.home=true}return v}
function venueFor(card){const v=CARDS[card].venue;return{type:v,n:pick(TOWNS)+' '+pick(VNAME[v])}}
const AMVEN=[t=>({type:'gym',lvl:1,n:pick(TOWNS)+' '+pick(['Rec Center Gym','Police Athletic League Gym','Boys & Girls Club','Community Center Gym'])}),
 t=>Math.random()<.5?{type:'gym',lvl:2,n:pick(TOWNS)+' High School Gym'}:{type:'conv',lvl:2,n:pick(TOWNS)+' Expo Hall'},
 t=>({type:'conv',lvl:3,n:'National Convention Center'})];
const fightNight=()=>!!(C&&C.booked&&C.week>=C.booked.week);
const wksTxt=n=>n<=0?'tonight':n===1?'next week':`in ${n} weeks`;
const busyIds=()=>{const s=new Set();for(const e of(C.world.sched||[])){s.add(e.a);s.add(e.b)}const b=C.booked&&C.booked.o;if(b){if(b.id)s.add(b.id);if(b.head){s.add(b.head.a);s.add(b.head.b)}}return s};
function headliner(){const W=C.world,busy=busyIds();for(let n=0;n<8;n++){const di=mri(0,DIVS.length-1);if(di===C.div)continue;const L=divList(di).filter(f=>!f.me&&!busy.has(f.id)).slice(0,8);if(L.length<3)continue;
  const a=L[mri(0,2)],b=pick(L.filter(f=>f!==a));return{a:a.id,b:b.id,di,title:isChamp(W.divs[di],a.id)||isChamp(W.divs[di],b.id)}}return null}
const headTxt=h=>{if(!h)return'';const W=C.world,a=W.f[h.a],b=W.f[h.b];return a&&b?`${a.name} vs ${b.name}${h.title?` for the ${titleTxt([...new Set([...beltsOf(W.divs[h.di],a.id),...beltsOf(W.divs[h.di],b.id)])].sort(),h.di)}`:` (${DIVS[h.di].n})`}`:''};
function mkOffer(f,kind,o2={}){const R=C.pro.rating,avg=(R+f.rating)/2,title=kind==='title'||kind==='defense',pr=C.pro.promo;
 const D0=C.world.divs[C.div],stake=kind==='title'?[...beltsOf(D0,f.id),...(o2.unify?beltsOf(D0,'YOU'):[])].sort():kind==='defense'?beltsOf(D0,'YOU'):[];
 const rounds=title?12:C.pro.fights===0?4:avg<1300?4:avg<1450?6:avg<1650?8:10;
 const card=o2.card||(title?'big':pick(pr?(PROMO_CARDS[pr.id]||['club']):['club'])),bill=title?3:billFor(card,C.fans);
 const b=basePurse(avg)*(title?(o2.unify?2.2:1.5)+.15*Math.max(0,stake.length-1):kind==='tune'?.7:1)*CARDS[card].pay*BILL[bill][1]*(o2.grudge?1.25:1)*mr(.92,1.08);
 const own=empHas('promo'),purse=Math.round((own?b*1.3:pr?b*pr.purse:b)*purseFans()*purseMgr()/10)*10,exp=pr||own?0:Math.round(purse*.3/10)*10,e=1/(1+10**((f.rating-R)/400));
 const wk=title?mri(8,11):rounds<=4?mri(3,5):rounds<=8?mri(4,7):mri(6,9);
 return{id:f.id,kind,rounds,purse,exp,win:Math.round(44*(1-e)),loss:Math.round(44*e),card,bill,wk,venue:homeVen(venueFor(card)),head:bill<3?headliner():null,grudge:!!o2.grudge,belts:stake,unify:!!o2.unify}}
function genOffers(){const R=C.pro.rating,D=C.world.divs[C.div],list=divList(C.div),pos=myRank(),o=[],busy=busyIds(),hold=[...new Set(dBelts(D))].filter(id=>id!=='YOU'&&!busy.has(id)).map(id=>C.world.f[id]).filter(Boolean);
 if(isChamp(D,'YOU')){list.filter(f=>!f.me&&!isChamp(D,f.id)&&!busy.has(f.id)).slice(0,3).forEach(f=>o.push(mkOffer(f,'defense')));
  // unification: another belt holder in your division
  if(hold.length){const h=hold.sort((a,b)=>b.rating-a.rating)[mri(0,hold.length-1)];o.unshift(mkOffer(h,'title',{unify:1}))}}
 else{if(pos!=null&&pos>=1&&pos<=5&&hold.length){const hs=hold.sort(()=>Math.random()-.5).slice(0,pos<=2?2:1);hs.forEach(h=>o.push(mkOffer(h,'title')))}
  const pool=list.filter(f=>f.id!=='YOU'&&!isChamp(D,f.id)&&!busy.has(f.id)),used=new Set();
  pool.filter(f=>f.rating>R+15&&f.rating<R+230).sort((a,b)=>a.rating-b.rating).slice(0,2).forEach(f=>{used.add(f);o.push(mkOffer(f,'step'))});
  pool.filter(f=>!used.has(f)&&Math.abs(f.rating-R)<=60).slice(0,1).forEach(f=>{used.add(f);o.push(mkOffer(f,'even'))});
  pool.filter(f=>!used.has(f)&&f.rating<R-40&&f.rating>R-260).sort((a,b)=>b.rating-a.rating).slice(0,1).forEach(f=>o.push(mkOffer(f,'tune')));
  let n=0;while(o.length<3&&n++<5){const j=journeyman(R+mr(-140,100));o.push(mkOffer(j,j.rating>R+15?'step':j.rating<R-40?'tune':'even'))}}
 {const u=o.find(x=>x.unify),top=Math.max(0,...o.filter(x=>!x.unify).map(x=>x.purse));if(u&&u.purse<top*1.3){const k=Math.round(top*1.3*mr(1,1.08)/10)*10/u.purse;u.purse=Math.round(u.purse*k/10)*10;if(u.exp)u.exp=Math.round(u.purse*.3/10)*10}}
 // title shots first, then soonest fight first
 const pri=x=>x.unify?0:x.kind==='title'?1:x.kind==='defense'?2:3;C.offers=o.slice(0,isChamp(D,'YOU')?4:5).sort((a,b)=>pri(a)-pri(b)||a.wk-b.wk)}

/* ----- the calendar ----- */
/* One step is one week. Your fatigue drops, sponsors pay, the boxing world fights, and messages arrive.
   Time stops on fight night: you can't skip past a fight you signed for. */
function advance(n,opt={}){let stop=null;C.inbox=C.inbox||[];C.spons=C.spons||[];
 for(let i=0;i<n;i++){if(fightNight()){stop='fight';break}
  C.week++;C.ts=0;C.fh=(C.fh||[]).concat(C.fans||0).slice(-52);C.mh=(C.mh||[]).concat(Math.round(C.money)).slice(-52);C.fat=Math.max(0,C.fat-10-staffV('nutri')-(empHas('recov')?6:0));payStaff();empWeek();healWeek();
  if(C.week%4===0)C.weight=Math.round((C.weight+mr(.4,1.6)*(C.staff&&C.staff.nutri?.5:1))*10)/10;
  weekWorld();let mail=weekLife();if(rematchCheck())mail=true;
  if(C.week%52===0){birthday();yearWorld()}
  if(opt.stopOnMail&&mail){stop='mail';break}}
 if(C.phase==='pro'&&!C.booked)genOffers();saveC();return stop}
function weekWorld(){const W=C.world;if(!W.p4pPrev||C.week%4===0)W.p4pPrev=p4pList().map(e=>e.f.id);{const m=myP4P();if(m>=0&&(C.p4pBest==null||m<C.p4pBest)){const fst=C.p4pBest==null;C.p4pBest=m;news(m===0?'You are the #1 pound-for-pound fighter in the world.':fst?`You crack the pound-for-pound top 25 at #${m+1}.`:`You climb to #${m+1} pound for pound.`);if(m===0||fst||m<10)G.msg={t:m===0?'You are #1 pound for pound!':`P4P ranking: #${m+1}`}}}W.sched=W.sched||[];W.res=W.res||[];
 for(const ev of W.sched.filter(e=>e.w<=C.week)){const a=W.f[ev.a],b=W.f[ev.b];if(a&&b)bout(a,b,ev.title,ev.di,ev.vac)}
 W.sched=W.sched.filter(e=>e.w>C.week);const busy=busyIds();
 DIVS.forEach((d,di)=>{const D=W.divs[di],L=D.ids.map(id=>W.f[id]).filter(f=>f&&!busy.has(f.id)).sort((a,b)=>b.rating-a.rating);if(L.length<4)return;const w=C.week+mri(3,6);
  // multi-belt champions get stripped now and then (mandatory challengers), so the belts don't all end up in one pair of hands
  for(const h of [...new Set(dBelts(D,W))]){if(h==='YOU'||!W.f[h]||busy.has(h))continue;const ix=beltsOf(D,h);if(ix.length>=2&&Math.random()<.014*(ix.length-1)){const i=pick(ix),c=L.filter(f=>!isChamp(D,f.id))[mri(0,1)];if(c){D.belts[i]=c.id;D.champ=topHolder(D,W);if(di===C.div)news(`${W.f[h].name} is stripped of the ${BODIES[i].k} belt. ${c.name} wins the vacant title.`)}}}
  if(di===C.div&&isChamp(D,'YOU')&&!C.booked&&C.week-((C.hist&&C.hist[0]&&C.hist[0].w)||C.week)>30){const ix=beltsOf(D,'YOU'),i=pick(ix),c=L.filter(f=>!isChamp(D,f.id))[0];if(c){D.belts[i]=c.id;D.champ=topHolder(D,W);C.hist[0].w=C.week;news(`The ${BODIES[i].k} strips you for not defending. ${c.name} gets the belt.`);G.msg={t:`Stripped of the ${BODIES[i].k} belt for inactivity. Defend your titles!`,bad:1}}}
  // vacant belts: the top two free contenders are matched for them, once (a pending bout carries vac)
  {const v=vacOf(D);if(v.length&&!W.sched.some(e=>e.di===di&&e.vac)){const P=L.filter(f=>!isChamp(D,f.id));if(P.length>=2){W.sched.push({w,di,a:P[0].id,b:P[1].id,title:true,vac:v});busy.add(P[0].id);busy.add(P[1].id);if(di===C.div)news(`${P[0].name} and ${P[1].name} will fight for the vacant ${titleTxt(v,di)}.`)}}}
  const hs=[...new Set(dBelts(D,W))].filter(id=>id!=='YOU'&&W.f[id]&&!busy.has(id));
  for(const h of hs){if(Math.random()<.05){const other=hs.filter(x=>x!==h&&!busy.has(x)),c=other.length&&Math.random()<.12?W.f[other[0]]:L.filter(f=>!isChamp(D,f.id))[mri(0,2)];if(c&&!busy.has(c.id)){W.sched.push({w,di,a:h,b:c.id,title:true});busy.add(h);busy.add(c.id)}}}
  if(Math.random()<.45){const P=L.filter(f=>!isChamp(D,f.id)),i=mri(0,P.length-2),j=Math.min(P.length-1,i+mri(1,3));if(P[i]&&P[j]&&P[i]!==P[j]){W.sched.push({w,di,a:P[i].id,b:P[j].id,title:false});busy.add(P[i].id);busy.add(P[j].id)}}})}
function bout(a,b,title,di,vac){const e=1/(1+10**((b.rating-a.rating)/400)),aw=Math.random()<e,dl=32*((aw?1:0)-e);a.rating=Math.round(a.rating+dl);b.rating=Math.round(b.rating-dl);
 const wn=aw?a:b,ls=aw?b:a;wn.w++;ls.l++;const ko=Math.random()<.45;if(ko)wn.ko++;const W=C.world,BD=W.divs[di],lb=title?beltsOf(BD,ls.id):[],kb=title?beltsOf(BD,wn.id):[];
 if(lb.length)giveBelts(BD,ls.id,wn.id);
 // a vacant-title bout: the winner takes whichever of those belts are still empty (counted like belts won from the loser)
 if(vac&&vac.length){const vb=vac.filter(i=>dBelts(BD)[i]==null);vb.forEach(i=>{BD.belts[i]=wn.id});if(vb.length){BD.champ=topHolder(BD);lb.push(...vb)}}const all=[...kb,...lb].sort();const m=ko?pick(['KO','TKO']):pick(['UD','UD','SD','MD']);
 W.res=W.res||[];W.res.unshift({w:C.week,di,wn:wn.name,ls:ls.name,m,title:!!title,chg:lb.length>0});W.res=W.res.slice(0,60);
 if(di===C.div)news(`${wn.name} beat ${ls.name}${ko?' by KO':' on points'}${title?(lb.length?(kb.length?' to unify. They now hold the '+titleTxt(all,di):' and won the '+titleTxt(lb,di)):' to keep the '+titleTxt(kb,di)):''}.`);if(title&&C&&(di===C.div||lb.length))sPost('Ringside Daily','@ringsidedaily',`${wn.name} ${lb.length?(kb.length?'unifies':'wins'):'defends'} the ${titleTxt(lb.length?all:kb,di)} against ${ls.name} by ${m}.`,{kind:'media'})}
function yearWorld(){const W=C.world;
 DIVS.forEach((d,di)=>{const D=W.divs[di];D.ids=D.ids.map(id=>{const f=W.f[id];if(!f)return id;f.age=(f.age||28)+1;
  const go=(f.age>=37&&Math.random()<.5)||(f.age>=34&&f.rating<1550&&Math.random()<.3);if(!go)return id;
  const nid='p'+(C.jn++),nf=genFighter(di,mr(1250,1450),nid);nf.age=mri(20,23);nf.w=mri(4,10);nf.l=mri(0,1);nf.d=0;nf.ko=Math.round(nf.w*mr(.4,.8));W.f[nid]=nf;
  if(di===C.div)news(`${f.name} retires at ${f.age} (${recStr(f)}). Prospect ${nf.name} joins the rankings.`);
  const vb=beltsOf(D,id);try{hofAI(f,di,vb)}catch(e){}if(vb.length){const top=D.ids.map(x=>W.f[x]).filter(x=>x&&x.id!==id&&!isChamp(D,x.id)).sort((a,b)=>b.rating-a.rating)[0],to=top?top.id:nid;giveBelts(D,id,to);if(di===C.div)news(`The vacant ${titleTxt(vb,di)} goes to ${W.f[to]?W.f[to].name:'a new fighter'}.`)}
  W.sched=(W.sched||[]).filter(e=>e.a!==id&&e.b!==id);return nid})})}

/* ----- your phone: sponsors, call-outs, promoter news ----- */
const SPONS=[['Mama Rosa’s Tacos',0],['Corner Garage',0],['Lucky Lanes Bowling',0],['Slugger Burgers',0],['Bayside Credit Union',1],['Ridge Mouthguards',1],['Grit Glove Co.',1],['Peak Nutrition',1],['Iron Lung Apparel',1],['Volt Sports Drink',2],['Kingpin Energy',2],['Northline Auto',2],['Halo Headphones',3],['Crown Watches',3],['Titan Insurance',3]];
const SPTIER=[100,5000,40000,250000];
function mail(m){C.inbox=C.inbox||[];C.inbox.unshift({u:(C.mu=(C.mu||0)+1),w:C.week,new:true,...m});C.inbox=C.inbox.slice(0,12);return true}
function sponsorDeal(){const fans=C.fans||0,have=new Set((C.spons||[]).map(s=>s.n).concat(C.inbox.filter(m=>m.sp).map(m=>m.sp.n)));
 const el=SPONS.filter(s=>fans>=SPTIER[s[1]]&&!have.has(s[0])&&(C.phase==='pro'||s[1]===0));if(!el.length)return null;
 const top=Math.max(...el.map(s=>s[1])),s=pick(el.filter(x=>x[1]>=top-1)),drop=Math.random()<.5;
 const wk=Math.max(10,Math.round((20+fans*.006)*[.6,1,1.4,2][s[1]]*(drop?1.3:1)/5)*5);
 return{n:s[0],tier:s[1],wk,win:wk*6,left:mri(12,40),drop}}
function weekLife(){C.inbox=C.inbox||[];C.spons=C.spons||[];let got=false;
 C.inbox=C.inbox.filter(m=>C.week-m.w<(m.type==='info'?8:4));
 if(C.phase==='am'){C.money+=120;C.jobPay=(C.jobPay||0)+120}
 for(const s of C.spons){C.money+=s.wk;s.left--;if(s.left<=0){news(`Your deal with ${s.n} ends.`);got=mail({type:'info',t:`${s.n} deal finished`,d:`Your sponsorship with ${s.n} has run its course.`})||got}}
 C.spons=C.spons.filter(s=>s.left>0);
 const fans=C.fans||0;
 if(C.spons.length<3&&!C.inbox.some(m=>m.sp)&&fans>=SPTIER[0]&&Math.random()<.05+Math.min(.12,fans/150000)){const sp=sponsorDeal();if(sp)got=mail({type:'sponsor',sp,t:`${sp.n} wants to sponsor you`,d:`${money(sp.wk)} a week for ${sp.left} weeks, plus ${money(sp.win)} for every win.${sp.drop?' They drop you if you lose.':' They stick with you win or lose.'}`})||got}
 if(C.phase==='pro'&&!C.booked&&fans>=1500&&!C.inbox.some(m=>m.o)&&Math.random()<.05){const L=divList(C.div),pos=L.findIndex(f=>f.id==='YOU'),busy=busyIds();
  const c=L.filter((f,i)=>!f.me&&!busy.has(f.id)&&Math.abs(i-pos)<=4&&i>0);if(c.length){const f=pick(c),o=mkOffer(f,f.rating>C.pro.rating+15?'step':'even',{grudge:true});C.rival=f.id;
   got=mail({type:'fight',o,t:`${f.name} is calling you out`,d:`“${pick(['You’ve been ducking me long enough.','Your fans are about to watch you fall.','Name the date. I’ll be there.','Everybody knows I’m the better fighter.','I’ve seen your fights. You’re soft.'])}” A grudge match draws more fans and pays a bit more.`})||got;news(`${f.name} calls you out.`);sPost(f.name,handleOf(f.name),pick([`${C.name}, stop hiding. Check your phone.`,`Everybody keeps asking about ${C.name}. Let's settle it.`,`${C.name} is overrated and I'll prove it.`]))}}
 if(C.phase==='pro'&&C.pro.promo){const card=(PROMO_CARDS[C.pro.promo.id]||['club']).slice(-1)[0],b=billFor(card,fans);if(b>(C.pro.bill??b)){got=mail({type:'info',t:`${C.pro.promo.n} moves you up`,d:`Your fans are selling tickets. On ${CARDS[card].n.toLowerCase()}s you're now ${BILL[b][0].toLowerCase()} material.`})||got;news(`${C.pro.promo.n} moves you up to ${BILL[b][0].toLowerCase()}.`)}C.pro.bill=b}
 if((C.fans||0)>150&&Math.random()<.22){const nm=C.name,rk=C.phase==='pro'?myRank():0,bk=C.booked&&C.booked.o,opp=bk?(bk.f||getF(bk.id)):null,dv=DIVS[C.div].n.toLowerCase();
  fanPost(freshPick([`Can't wait to see ${nm} fight again.`,`${nm} has the best jab in the ${dv} division. Fight me.`,`Saw ${nm} running at 5am. That's dedication.`,`Who should ${nm} fight next?`,`Just bought a ${nm} shirt. No regrets.`,`${nm}'s footwork is underrated.`,`My kid shadowboxes like ${nm} now.`,`${nm} at the gym again. Does he ever rest?`,`Ranking the ${dv}s: ${nm} is top 5 for me.`,`${nm} ${C.phase==='am'?C.am.w+'-'+C.am.l+' as an amateur':recStr(C.pro)}. Just getting started.`,
   ...(rk&&rk<=10?[`#${rk} in the world and climbing. ${nm} is coming.`,`${nm} at #${rk}? Should be higher.`]:[]),...(opp?[`${nm} vs ${opp.name}, ${dateStr(C.booked.week).replace(/, \d+$/,'')}. Calling it now: ${nm} wins.`,`${opp.name} has no idea what's coming.`,`Not sure about ${nm} vs ${opp.name}. Tough one.`]:[])]))}
 if(C.booked&&C.booked.o.kind!=='am'&&Math.random()<.12){const bo=C.booked.o,of=getF(bo.id);if(of)sPost(of.name,handleOf(of.name),pick([`${C.name}, I hope you're training hard. You'll need it.`,`${dateStr(C.booked.week).replace(/, \d+$/,'')}. Mark it. ${C.name} goes down.`,`Camp is going great. Can't say the same for ${C.name}.`,`Respect to ${C.name}, but this is my time.`]))}
 return got}
function fanGain(o,win,ko){const f=o.f||getF(o.id);if(o.kind==='am')return win?Math.round((70+(ko?50:0))*[1,1.6,2.5][o.t??0]||70):Math.round(25*[1,1.6,2.5][o.t??0]);
 const q=Math.max(1,(f.ovr??ovrOf(f.rating))-50),cf=CARDS[o.card||'club'].fans*BILL[o.bill||0][2]*(o.grudge?1.6:1),base=120+q*q*4;
 return win?Math.round(base*(ko?1.5:1)*(o.kind==='title'?6:o.kind==='defense'?3:1)*cf*fanMult()):Math.round(base*.15*cf-(C.fans||0)*.04)}

function bookAm(wk){const a=C.am;a.ven=a.ven||AMVEN[a.t]();C.booked={week:C.week+wk,o:{kind:'am',t:a.t,f:amOpp(),rounds:3,label:`${TOURN[a.t].n} · ${roundName(a.t,a.r)}`,venue:a.ven,booked:true}}}
function amOpp(){const T=TOURN[C.am.t],ovr=T.base+C.am.r*4+mri(-3,3),f=genFighter(C.div,1100+(ovr-32)*17,'am'+C.week);f.ovr=Math.round(NS(ovr));f.nick='';f.w=mri(2,8)+C.am.t*5;f.l=mri(0,4);f.ko=Math.round(f.w*.3);f.d=0;return f}
const roundName=(t,r)=>(TOURN[t].rounds===4?['Round of 16','Quarterfinal','Semifinal','Final']:['Quarterfinal','Semifinal','Final'])[r];
function amHead(){let b=C.am.w*15;for(const m of C.am.medals)b+=MEDAL[m.type][m.t];return Math.min(1480,1100+b)}
function promoOffers(){const R=C.pro.rating,el=PROMOS.filter(p=>p.min<=R+60||(C.fans||0)>=CARDS[PROMO_CARDS[p.id][0]].need*.3);const L=el.slice(-3);if(L.length<2)L.unshift(PROMOS[0]);
 return[...new Set(L)].map(p=>({id:p.id,n:p.n,d:p.d,purse:+(p.purse*mr(.95,1.08)).toFixed(2),bonus:Math.round(p.bonus*mr(.8,1.2)*(1+Math.max(0,R-1100)/900)/100)*100,fights:6}))}
function fightXP(n){const g={},P={...C.stats};for(let i=0;i<n;i++){const k=pick(SK);if(C.stats[k]<85){C.stats[k]=Math.min(99,C.stats[k]+1);g[k]=(g[k]||0)+1}}if(capFix(P))for(const k of SK)g[k]=Math.round(C.stats[k]-P[k]);return SK.filter(k=>g[k]>0).map(k=>`+${g[k]} ${SN[k]}`)}
function legacy(){const p=C.pro;return Math.round(p.w*10+p.ko*5+p.belts.length*70+p.defenses*60+Math.max(0,p.rating-1500)/2+C.am.medals.length*15+(C.legacyB||0))}
const legacyTitle=s=>s>=1400?'Hall of Famer':C.pro.belts.length?'World champion':s>=500?'Top contender':s>=200?'Solid pro':s>=80?'Journeyman':'Prospect';

/* ================= sound ================= */
let AC=null;
/* iPhone: play as a media app (sound even with the silent switch on) and keep the audio engine awake */
const SILENT='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';let UNLK=null;
function audioSession(){if(navigator.audioSession){try{if(navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch(e){}return}
 if(!/iPhone|iPad|iPod/.test(navigator.userAgent)&&!(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1))return;
 try{if(!UNLK){UNLK=new Audio(SILENT);UNLK.loop=true;UNLK.setAttribute('playsinline','');UNLK.volume=0.01}const p=UNLK.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function audio(){audioSession();if(AC){if(AC.state!=='running')try{AC.resume()}catch(e){}return}try{AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume()}catch(e){}}
['pointerdown','touchend','keydown','click'].forEach(t=>addEventListener(t,()=>{audioSession();if(AC&&AC.state!=='running')try{AC.resume()}catch(e){}},{capture:true,passive:true}));
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&AC&&AC.state!=='running')try{AC.resume()}catch(e){}});
function snd(f,d,type='square',v=.06,sl=0,dl=0){if(!AC||!SET.sound)return;v*=SET.vol;const t=AC.currentTime+dl,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(sl,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.02)}
function thump(v,fq=900){if(!AC||!SET.sound)return;const n=Math.floor(AC.sampleRate*.12),b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=fq;const g=AC.createGain();g.gain.value=v*SET.vol;s.connect(f).connect(g).connect(AC.destination);s.start()}
function noise(dur,fq,type,v,dl=0,q=1){if(!AC||!SET.sound)return;const n=Math.floor(AC.sampleRate*dur),b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2);const s=AC.createBufferSource();s.buffer=b;const f=AC.createBiquadFilter();f.type=type;f.frequency.value=fq;f.Q.value=q;const g=AC.createGain();g.gain.value=v*SET.vol;s.connect(f).connect(g).connect(AC.destination);s.start(AC.currentTime+dl)}
function punchSfx(k){if(k==='block'){noise(.06,700,'bandpass',.45,0,2);snd(150,.05,'square',.025)}else if(k==='jab'){noise(.07,1700,'lowpass',.55);snd(190,.06,'sine',.14,80)}else if(k==='body'){noise(.11,520,'lowpass',.8);snd(105,.12,'sine',.22,50)}else if(k==='big'){noise(.13,950,'lowpass',.9);snd(130,.15,'sine',.28,45);noise(.05,3200,'highpass',.22)}else{noise(.2,700,'lowpass',1.1);snd(85,.3,'sine',.34,32);noise(.09,4200,'highpass',.32)}}
function whoosh(v=.3){noise(.13,1900,'bandpass',v,0,.9)}
let crowdG=null;function crowdOn(){if(!AC||crowdG)return;try{const n=AC.sampleRate*2,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<n;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*6+(Math.random()*2-1)*.15}const s=AC.createBufferSource();s.buffer=b;s.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=650;f.Q.value=.6;crowdG=AC.createGain();crowdG.gain.value=0;s.connect(f).connect(crowdG).connect(AC.destination);s.start()}catch(e){}}
function crowd(v,back){if(v>.3)VEN.hype=Math.max(VEN.hype,Math.min(1,v));v*=VEN.vol;if(back!=null)back*=VEN.vol;if(!AC)return;crowdOn();if(!crowdG)return;const t=AC.currentTime,m=SET.sound?SET.vol:0;crowdG.gain.cancelScheduledValues(t);crowdG.gain.setTargetAtTime(v*m,t,.08);if(back!=null)crowdG.gain.setTargetAtTime(back*m,t+.5,.7)}
function booSfx(){if(!AC||!SET.sound)return;const t=AC.currentTime,v=.05*SET.vol*VEN.vol,lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=520;lp.Q.value=2;const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.35);g.gain.setValueAtTime(v,t+1.4);g.gain.linearRampToValueAtTime(0,t+2.4);lp.connect(g).connect(AC.destination);
 for(let i=0;i<9;i++){const o=AC.createOscillator(),lf=AC.createOscillator(),lg=AC.createGain();o.type='sawtooth';const f0=105+Math.random()*70;o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*.86,t+2.3);lf.frequency.value=4+Math.random()*3;lg.gain.value=3;lf.connect(lg).connect(o.frequency);o.connect(lp);o.start(t+Math.random()*.15);lf.start(t);o.stop(t+2.5);lf.stop(t+2.5)}
 noise(2.2,380,'lowpass',.05*VEN.vol)}
function chantSfx(){if(!AC||!SET.sound)return;for(let i=0;i<3;i++){noise(.07,1800,'bandpass',.09*VEN.vol,i*.22,.8);noise(.07,1500,'bandpass',.07*VEN.vol,i*.22+.02,.8)}}
const bell=()=>{snd(1320,.9,'triangle',.1);snd(1980,.6,'sine',.05,0,.02);snd(1320,.9,'triangle',.08,0,.35)};
const fanfare=()=>[523,659,784,1047].forEach((f,i)=>snd(f,.18,'square',.06,0,i*.13));
const sad=()=>[392,330,262,196].forEach((f,i)=>snd(f,.25,'triangle',.08,0,i*.2));

/* ================= pixel renderer =================
   Sprites are written in a 256x240 design space and snapped to whole
   pixels of the target canvas through VS (scale) and VOX/VOY (offset). */
const cv=$('#cv'),ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
let x=ctx,VS=.9,VOX=77,VOY=0;const OUT='#160a0e';let TINT=null;const fc=c=>TINT&&c!==OUT&&c[0]==='#'?TINT:c;
const setView=(c,s,ox,oy)=>{x=c;VS=s;VOX=ox;VOY=oy;x.imageSmoothingEnabled=false};
const NX=v=>Math.round(VOX+v*VS),NY=v=>Math.round(VOY+v*VS);
function R(a,b,w,h,c){if(w<=0||h<=0)return;const X=NX(a),Y=NY(b);let X2=NX(a+w),Y2=NY(b+h);if(X2<=X)X2=X+1;if(Y2<=Y)Y2=Y+1;x.fillStyle=fc(c);x.fillRect(X,Y,X2-X,Y2-Y)}
function ell(cx,cy,rx,ry,c){const CX=VOX+cx*VS,CY=VOY+cy*VS,RX=Math.max(.6,rx*VS),RY=Math.max(.6,ry*VS);x.fillStyle=fc(c);
 for(let j=Math.floor(CY-RY);j<=Math.ceil(CY+RY);j++){const d=(j+.5-CY)/RY;if(d<-1||d>1)continue;const hw=RX*Math.sqrt(1-d*d),X0=Math.round(CX-hw),X1=Math.round(CX+hw);if(X1>X0)x.fillRect(X0,j,X1-X0,1)}}
function rr(a,b,w,h,r,c){const X=NX(a),Y=NY(b),W=Math.max(1,NX(a+w)-X),H=Math.max(1,NY(b+h)-Y);let rt,rb;if(Array.isArray(r)){rt=Math.max(r[0],r[1]);rb=Math.max(r[2],r[3])}else rt=rb=r;
 rt=Math.min(rt*VS,W/2,H/2);rb=Math.min(rb*VS,W/2,H/2);x.fillStyle=fc(c);
 for(let j=0;j<H;j++){let ins=0;if(j<rt){const d=rt-j-.5;ins=rt-Math.sqrt(Math.max(0,rt*rt-d*d))}else if(j>=H-rb){const d=j-(H-rb)+.5;ins=rb-Math.sqrt(Math.max(0,rb*rb-d*d))}ins=Math.round(ins);if(W-2*ins>0)x.fillRect(X+ins,Y+j,W-2*ins,1)}}
function ln(a,b,c,d,w,col){const A=VOX+a*VS,B=VOY+b*VS,C2=VOX+c*VS,D2=VOY+d*VS,Wd=Math.max(1,Math.round(w*VS)),n=Math.max(1,Math.ceil(Math.hypot(C2-A,D2-B)));x.fillStyle=fc(col);
 for(let i=0;i<=n;i++){const t=i/n;x.fillRect(Math.round(A+(C2-A)*t-Wd/2),Math.round(B+(D2-B)*t-Wd/2),Wd,Wd)}}
function trap(cx,y0,y1,hw0,hw1,base,sh,hi){const CX=VOX+cx*VS,Y0=NY(y0),H=Math.max(1,NY(y1)-Y0);
 for(let j=-1;j<=H;j++){const t=clamp(j/H,0,1),hw=(hw0+(hw1-hw0)*t)*VS,X0=Math.round(CX-hw),X1=Math.round(CX+hw),w=X1-X0;
  if(j<0||j===H){x.fillStyle=OUT;x.fillRect(X0,Y0+j,w,1);continue}
  x.fillStyle=OUT;x.fillRect(X0-1,Y0+j,w+2,1);x.fillStyle=fc(base);x.fillRect(X0,Y0+j,w,1);
  const e=Math.max(1,Math.round(w*.12));x.fillStyle=fc(sh);x.fillRect(X0,Y0+j,e,1);x.fillRect(X1-e,Y0+j,e,1);x.fillStyle=fc(hi);x.fillRect(Math.round(CX+w*.1),Y0+j,Math.max(1,Math.round(w*.07)),1)}}
function pstar(cx,cy,c){R(cx-1,cy-3,2,6,c);R(cx-3,cy-1,6,2,c);R(cx-2,cy-2,4,4,c)}
function sparkle(cx,cy){const r=7;R(cx-r,cy-.5,2*r,1.2,'#fffbe0');R(cx-.5,cy-r,1.2,2*r,'#fffbe0');R(cx-1.6,cy-1.6,3.2,3.2,'#ffffff')}

const GLYPH={J:['111','001','001','101','010'],A:['010','101','111','101','101'],W:['10001','10001','10101','10101','01010'],B:['110','101','110','101','110'],R:['110','101','110','101','101'],E:['111','100','110','100','111'],K:['1001','1010','1100','1010','1001'],O:['111','101','101','101','111'],X:['101','101','010','101','101'],I:['111','010','010','010','111'],N:['1001','1101','1011','1001','1001'],G:['111','100','101','101','111'],' ':['0','0','0','0','0']};
function ptext(t,x0,y0,c,sc=1){let cx=x0;x.fillStyle=c;for(const ch of t){const g=GLYPH[ch]||GLYPH[' '];g.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]==='1')x.fillRect(cx+i*sc,y0+j*sc,sc,sc)});cx+=(g[0].length+1)*sc}return cx-x0}
const ptw=(t,sc=1)=>[...t].reduce((w,ch)=>w+((GLYPH[ch]||GLYPH[' '])[0].length+1)*sc,0)-sc;
const RX=100,ZMIN=6,ZMAX=56;
const bgc=document.createElement('canvas');bgc.width=480;bgc.height=270;
/* ================= perspective ring (behind-the-back camera) =================
   Engine x = depth (you are always nearer the camera), engine z = lateral.
   proj() maps world depth/lateral/height to the 480x270 scene. */
const NW=480,NH=270,SPK=.62;
const CAM={x:-360,l:0,FOC:450,HOR:-236,H:375,back:320};
const lat=e=>(e.z-31)*4;
/* The fight happens along an axis that can point any way inside the square ring.
   WR is that axis (its midpoint and angle). Fighters keep simple coordinates along it
   (x = along the axis, lateral = across it). The camera sits behind the player on that
   axis, so when you circle, the whole ring turns and your back stays to the camera. */
const LW=1.32,WR={mx:0,my:0,th:0,c:1,s:0};
function wrReset(){WR.mx=0;WR.my=0;WR.th=0;WR.c=1;WR.s=0}
function axisToWorld(a,b){return{x:WR.mx+a*WR.c-b*WR.s,y:WR.my+a*WR.s+b*WR.c}}
function projW(X,Y,h){const dx=X-CAM.wx,dy=Y-CAM.wy,rel=dx*CAM.c+dy*CAM.s,lt=-dx*CAM.s+dy*CAM.c,sc=CAM.FOC/Math.max(6,rel);return{x:NW/2+(CAM.sx||0)+lt*sc*LW,y:CAM.HOR+(CAM.H-h)*sc,s:sc,rel}}
function proj(d,l,h){const w=axisToWorld(d,l);return projW(w.x,w.y,h)}
function camFollow(A,snap,ex=0){if(FT.rp&&FT.rp.th!=null)return camReplay();{const dn=FT.mode==='fight'&&F1&&F2&&!FT.walk?[F1,F2].find(e=>e.state==='down'):null;if(dn){FT.kdc=FT.kdc||{side:dn===F2?-1:1};return camSide(FT.kdc,WR.th+FT.kdc.side*(dn===F2?1.2:.32),dn===F2?.72:.25,CAM.back+(dn===F2?90:110))}/* a wide angle when he's down, so you see him on the canvas past your own back */FT.kdc=null}const P=axisToWorld(A.x,lat(A)*.85),off=0;
 if(snap||CAM.th===undefined)CAM.th=WR.th+off;else{let da=WR.th-CAM.th;da=Math.atan2(Math.sin(da),Math.cos(da));CAM.th+=da*.16}
 CAM.c=Math.cos(CAM.th);CAM.s=Math.sin(CAM.th);const bk=CAM.back+ex*1.1,lo=(camSideSet(),CSD>0?(FT.mode==='fight'?27:14)+ex*.3:-((FT.mode==='fight'?22:4)+ex*.3)),tx=P.x-CAM.c*bk-CAM.s*lo,ty=P.y-CAM.s*bk+CAM.c*lo;
 if(snap||CAM.wx===undefined){CAM.wx=tx;CAM.wy=ty}else{CAM.wx+=(tx-CAM.wx)*.35;CAM.wy+=(ty-CAM.wy)*.35}}
/* After each tick: apply circling as a rotation around the other fighter, keep both inside the ropes,
   then rebuild the fight axis from their positions. */
/* replay camera: TV angle off to the side, framing both fighters, slow drift */
function camReplay(){const R=FT.rp,k=R.i/Math.max(1,R.end);camSide(R,R.th+R.side*(.34+.2*k),.5,CAM.back+70-k*40)}
/* side camera: looks across the fight from off the axis, framing both fighters. R keeps its smoothed state. */
function camSide(R,th,bias,bk){const a=axisToWorld(lerp(F1.x,F2.x,bias),lerp(lat(F1),lat(F2),bias)*.85);
 if(R.cth==null){R.cth=CAM.th??th;R.cx=a.x;R.cy=a.y}let da=th-R.cth;da=Math.atan2(Math.sin(da),Math.cos(da));R.cth+=da*.06;R.cx+=(a.x-R.cx)*.1;R.cy+=(a.y-R.cy)*.1;
 CAM.th=R.cth;CAM.c=Math.cos(CAM.th);CAM.s=Math.sin(CAM.th);const tx=R.cx-CAM.c*bk-CAM.s*10,ty=R.cy-CAM.s*bk+CAM.c*10;
 if(R.wx==null){R.wx=CAM.wx??tx;R.wy=CAM.wy??ty}R.wx+=(tx-R.wx)*.12;R.wy+=(ty-R.wy)*.12;CAM.wx=R.wx;CAM.wy=R.wy}
function syncWorld(){if(!F1||!F2)return;let W1=axisToWorld(F1.x,lat(F1)),W2=axisToWorld(F2.x,lat(F2));
 const rot=(P,C,a)=>{const c=Math.cos(a),s=Math.sin(a),dx=P.x-C.x,dy=P.y-C.y;return{x:C.x+dx*c-dy*s,y:C.y+dx*s+dy*c}};
 let d=Math.hypot(W2.x-W1.x,W2.y-W1.y)||1;
 if(F1.orb){W1=rot(W1,W2,-F1.orb/Math.max(22,d));F1.orb=0}
 if(F2.orb){W2=rot(W2,W1,F2.orb/Math.max(22,d));F2.orb=0}
 const L=RING-14,cl=W=>({x:clamp(W.x,-L,L),y:clamp(W.y,-L,L)});W1=cl(W1);W2=cl(W2);
 d=Math.hypot(W2.x-W1.x,W2.y-W1.y);if(d<1){W2={x:W1.x+WR.c,y:W1.y+WR.s};d=1}
 WR.th=Math.atan2(W2.y-W1.y,W2.x-W1.x);WR.c=Math.cos(WR.th);WR.s=Math.sin(WR.th);WR.mx=(W1.x+W2.x)/2;WR.my=(W1.y+W2.y)/2;
 F1.x=-d/2;F2.x=d/2;F1.z=F2.z=31}

/* colour ramps: shadows lean red/purple, highlights lean yellow */
const RAMPC={};
function ramp(hex){if(RAMPC[hex])return RAMPC[hex];const n=parseInt(hex.slice(1),16);let r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255;
 const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0,l=(mx+mn)/2;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6}
 const f=(h2,s2,l2)=>{const q=l2<.5?l2*(1+s2):l2+s2-l2*s2,p=2*l2-q,t=v=>{v=(v+1)%1;return v<1/6?p+(q-p)*6*v:v<.5?q:v<2/3?p+(q-p)*(2/3-v)*6:p};return'#'+[t(h2+1/3),t(h2),t(h2-1/3)].map(v=>Math.round(clamp(v,0,1)*255).toString(16).padStart(2,'0')).join('')};
 const sat=s<.08;const out=[[-.05,.08,-.30],[-.025,.05,-.15],[0,0,0],[.02,-.03,.11],[.035,-.06,.21]].map(([dh,ds,dl])=>{const l2=clamp(l+dl,.04,.96),C=s*(1-Math.abs(2*l-1)),s2=sat?s:clamp(Math.min(C/Math.max(.05,1-Math.abs(2*l2-1)),s)+ds,0,1);return f(((h+(sat?0:dh))%1+1)%1,s2,l2)});
 RAMPC[hex]=out;return out}

/* pixel-snapped polygon, limbs, clipped ellipses (local coords, mapped by VS/VOX/VOY) */
function poly(pts,c){const P=pts.map(p=>[VOX+p[0]*VS,VOY+p[1]*VS]);let y0=1e9,y1=-1e9;for(const p of P){if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1]}
 x.fillStyle=fc(c);for(let y=Math.floor(y0);y<=Math.ceil(y1);y++){const yc=y+.5,xs=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if((a[1]<=yc&&b[1]>yc)||(b[1]<=yc&&a[1]>yc))xs.push(a[0]+(yc-a[1])/(b[1]-a[1])*(b[0]-a[0]))}
  xs.sort((p,q)=>p-q);for(let i=0;i+1<xs.length;i+=2){const X0=Math.round(xs[i]),X1=Math.round(xs[i+1]);if(X1>X0)x.fillRect(X0,y,X1-X0,1)}}}
function limb(a,b,wa,wb,c){const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;poly([[a.x+nx*wa/2,a.y+ny*wa/2],[b.x+nx*wb/2,b.y+ny*wb/2],[b.x-nx*wb/2,b.y-ny*wb/2],[a.x-nx*wa/2,a.y-ny*wa/2]],c);ell(a.x,a.y,wa/2,wa/2,c);ell(b.x,b.y,wb/2,wb/2,c)}
function shLimb(a,b,wa,wb,R){const dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1;let nx=-dy/L,ny=dx/L;if(nx+ny>0){nx=-nx;ny=-ny}
 limb(a,b,wa,wb,R[1]);const o=(w)=>w*.14;limb({x:a.x+nx*o(wa),y:a.y+ny*o(wa)},{x:b.x+nx*o(wb),y:b.y+ny*o(wb)},wa*.7,wb*.7,R[2]);limb({x:a.x+nx*wa*.3,y:a.y+ny*wa*.3},{x:b.x+nx*wb*.3,y:b.y+ny*wb*.3},Math.max(1.2,wa*.16),Math.max(1.2,wb*.16),R[3])}
function ellC(cx,cy,rx,ry,c,ymax,ymin=-1e9){const CX=VOX+cx*VS,CY=VOY+cy*VS,RX=Math.max(.6,rx*VS),RY=Math.max(.6,ry*VS),YM=VOY+ymax*VS,Ym=VOY+ymin*VS;x.fillStyle=fc(c);
 for(let j=Math.floor(CY-RY);j<=Math.ceil(CY+RY);j++){if(j+.5>YM||j+.5<Ym)continue;const d=(j+.5-CY)/RY;if(d<-1||d>1)continue;const hw=RX*Math.sqrt(1-d*d),X0=Math.round(CX-hw),X1=Math.round(CX+hw);if(X1>X0)x.fillRect(X0,j,X1-X0,1)}}

/* sprite buffers with an outline pass, like hand-drawn pixel art */
const SPR={f:document.createElement('canvas'),b:document.createElement('canvas'),m:document.createElement('canvas')};
SPR.f.width=260;SPR.f.height=300;SPR.b.width=380;SPR.b.height=330;
const sprCtx=c=>c._g||(c._g=c.getContext('2d',{willReadFrequently:true}));
function finishSprite(c,flash){const g=sprCtx(c),W=c.width,H=c.height,img=g.getImageData(0,0,W,H),d=new Uint32Array(img.data.buffer),OC=0xff140a12,mark=new Uint8Array(d.length);
 for(let y=1;y<H-1;y++){const r=y*W;for(let i=1;i<W-1;i++){const k=r+i;if(d[k]>>>24)continue;if((d[k-1]>>>24)>100||(d[k+1]>>>24)>100||(d[k-W]>>>24)>100||(d[k+W]>>>24)>100)mark[k]=1}}
 for(let k=0;k<d.length;k++){if(mark[k])d[k]=OC;else if(flash&&(d[k]>>>24)>100){const v=d[k],r=v&255,gg=(v>>8)&255,b=(v>>16)&255;d[k]=(0xff000000|((b+(255-b)*.55)<<16)|((gg+(255-gg)*.5)<<8)|(r+(255-r)*.45))>>>0}}
 g.putImageData(img,0,0)}

/* ---------- floor texture (top-down ring canvas) ---------- */
const TXS=260,TXH=130,texC=document.createElement('canvas');texC.width=texC.height=TXS;let TEX=null;
const crowdC=document.createElement('canvas'),CRW=NW+220,CRH=150;crowdC.width=CRW;crowdC.height=CRH;let CROWD=null;
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function buildTex(am){const pv=[x,VS,VOX,VOY];setView(texC.getContext('2d'),1,0,0);const g=x;
 g.fillStyle='#120d16';g.fillRect(0,0,TXS,TXS);
 const M=am?['#2a559c','#2f5ca5','#3463ad','#3a6bb6','#4073be','#467bc6','#4c83cd']:['#8aa3bd','#97afc8','#a4bbd2','#b1c6dc','#bdd0e4','#c9daeb','#d4e3f1'],E=TXH;
 for(let j=0;j<TXS;j++)for(let i=0;i<TXS;i++){const l=i-E,d=j-E;if(Math.abs(l)>112||Math.abs(d)>112)continue;
  if(Math.abs(l)>104||Math.abs(d)>104){g.fillStyle=(Math.abs(l)>108||Math.abs(d)>108)?'#1e2a44':'#2c3d63';g.fillRect(i,j,1,1);continue}
  const r=Math.sqrt(l*l+d*d)/120,lv=(1-clamp(r,0,1))*6+BAYER[(i%4)+(j%4)*4]/16-.5;g.fillStyle=M[clamp(Math.round(lv),0,6)];g.fillRect(i,j,1,1)}
 for(const s of[-1,1]){g.fillStyle='#3a7bd5';g.fillRect(E-104,E+s*101,208,2);g.fillRect(E+s*101,E-104,2,208)}
 for(let j=0;j<80;j++){const a=j/80*Math.PI*2;g.fillStyle='rgba(58,123,213,.55)';g.fillRect(Math.round(E+Math.cos(a)*34),Math.round(E+Math.sin(a)*34),2,2)}
 const t=document.createElement('canvas'),w=ptw('JAWBREAKER',3);t.width=w+2;t.height=17;setView(t.getContext('2d'),1,0,0);ptext('JAWBREAKER',1,1,'#24324f',3);
 setView(texC.getContext('2d'),1,0,0);g.save();g.translate(E-w/2,E+8);g.scale(1,-1);g.globalAlpha=.75;g.drawImage(t,0,0);g.restore();
 const aw=ptw('JAWBREAKER');g.save();for(const[dd,ll]of[[109,-60],[109,60],[-109,-60],[-109,60]]){const t2=document.createElement('canvas');t2.width=aw+2;t2.height=7;const tg=t2.getContext('2d');setView(tg,1,0,0);ptext('JAWBREAKER',1,1,'#f6c23e');setView(texC.getContext('2d'),1,0,0);if(dd>0)g.setTransform(1,0,0,-1,E+ll-aw/2,E+dd+3);else g.setTransform(-1,0,0,1,E+ll+aw/2,E+dd-4);g.drawImage(t2,0,0)}g.restore();
 TEX=new Uint32Array(g.getImageData(0,0,TXS,TXS).data.buffer);[x,VS,VOX,VOY]=pv}
function buildCrowd(){const pv=[x,VS,VOX,VOY];setView(crowdC.getContext('2d'),1,0,0);RNG=seeded(7);const g=x;
 const bands=['#07050b','#09070e','#0c0912','#0f0b16','#120d1a','#150f1d','#18111f'];for(let i=0;i<7;i++){g.fillStyle=bands[i];g.fillRect(0,i*22,CRW,22)}
 g.fillStyle='#1d1626';g.fillRect(0,4,CRW,3);for(let i=0;i<CRW;i+=7){g.fillStyle='#2a2133';g.fillRect(i,4,1,3)}
 for(let i=40;i<CRW;i+=90){g.fillStyle='#2a2133';g.fillRect(i-5,7,10,4);g.fillStyle='#fff0c8';g.fillRect(i-3,11,6,1);g.fillStyle='rgba(255,236,200,.035)';for(let j=12;j<CRH;j++){const hw=2+j*.35;g.fillRect(Math.round(i-hw),j,Math.round(hw*2),1)}}
 const skn=['#3e2c31','#4a3537','#33252b','#5a3f3c','#2b2027','#4d3a3f'],hair=['#140e12','#1d1418','#2a1d17','#4a4450'],shirt=['#2b2240','#22284a','#3a2238','#1f3340','#3a3048','#2a1f2c','#433a52','#2d3a4f'];
 for(let row=0;row<12;row++){const y=18+row*9.5,lit=row/11,sc=row<4?.8:row<8?1:1.15;g.fillStyle=row%2?'#120c18':'#150f1c';g.fillRect(0,Math.round(y+6),CRW,4);
  for(let i=-1;i<CRW/7+2;i++){if(RNG()<.08)continue;const cx=i*7.2+(row%2?3.6:0)+ri(-1,1),sh=pick(shirt),sk=pick(skn);
   g.globalAlpha=.55+lit*.45;g.fillStyle=sh;g.fillRect(Math.round(cx-3*sc),Math.round(y+3),Math.round(7*sc),5);g.fillStyle=sk;g.fillRect(Math.round(cx-2*sc),Math.round(y-1),Math.round(4*sc),4);g.fillStyle=pick(hair);g.fillRect(Math.round(cx-2*sc),Math.round(y-2),Math.round(4*sc),2);
   if(RNG()<.06){g.fillStyle=sk;g.fillRect(Math.round(cx+3),Math.round(y-5),2,5)}}}
 g.globalAlpha=1;for(const ex of[70,CRW-70]){g.fillStyle='#0e1a12';g.fillRect(ex-14,52,28,10);g.fillStyle='#46d17a';ptext('EXIT',ex-11,54,'#46d17a')}
 g.fillStyle='#232036';g.fillRect(0,128,CRW,3);g.fillStyle='#3a3654';g.fillRect(0,128,CRW,1);for(let i=0;i<CRW;i+=16){g.fillStyle='#232036';g.fillRect(i,131,2,19)}
 CROWD=new Uint32Array(g.getImageData(0,0,CRW,CRH).data.buffer);RNG=Math.random;[x,VS,VOX,VOY]=pv}
/* ================= venues ================= */
/* Everything around the ring. The camera only shows about 280 units of floor past the ropes, so a venue
   lives ringside: the floor itself, chairs and spectators, officials, bags, cameras and, in convention
   centres, other rings. Floor is a texture sampled in drawFloor; the rest are small pixel sprites placed
   in world space and drawn far to near before the fighters. */
const VFS=1024,VFC=512;let VFT=null,VFAR=0xff0d0a10;
const VEN={key:'',type:'big',lvl:1,items:[],vol:1,hype:0,flash:[]};
const PKC=new Map(),pk=(hex,k)=>{const key=hex+(k===1?'':Math.round(k*50));let v=PKC.get(key);if(v===undefined){v=c32(k===1?hex:shade(hex,Math.round(k*50)/50));PKC.set(key,v)}return v};
const c32=hex=>{const n=parseInt(hex.slice(1),16);return(0xff000000|((n&255)<<16)|(n&0xff00)|((n>>16)&255))>>>0};
const hashS=s=>{let h=2166136261;for(const ch of String(s))h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0};
function outline(c){const g=c.getContext('2d'),W=c.width,H=c.height,im=g.getImageData(0,0,W,H),d=new Uint32Array(im.data.buffer),o=new Uint32Array(d),OC=c32('#140c12');
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(d[i]>>>24)continue;if((x>0&&d[i-1]>>>24)||(x<W-1&&d[i+1]>>>24)||(y>0&&d[i-W]>>>24)||(y<H-1&&d[i+W]>>>24))o[i]=OC}
 d.set(o);g.putImageData(im,0,0)}
function pcv(w,h,fn,sc=2){const c=document.createElement('canvas');c.width=w*sc;c.height=h*sc;const g=c.getContext('2d');fn((x,y,ww,hh,col)=>{g.fillStyle=col;g.fillRect(Math.round(x*sc),Math.round(y*sc),Math.round(ww*sc),Math.round(hh*sc))});if(sc>1)shade2(c);outline(c);return c}
/* soft lower-right shading so 2x sprites read as rounded */
function shade2(c){const g=c.getContext('2d'),W=c.width,H=c.height,im=g.getImageData(0,0,W,H),d=im.data;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(!d[i+3])continue;const r=x+1<W?d[i+7]:0,b=y+1<H?d[i+W*4+3]:0;if(!r||!b){d[i]*=.82;d[i+1]*=.82;d[i+2]*=.82}}g.putImageData(im,0,0)}
/* people: seated on a folding chair, or standing. Front view, facing the ring. */
function sprSeated(o,cheer){return pcv(18,32,P=>{const sd=shade(o.sh,.78);
 P(4,23,1,8,'#5b5f6e');P(13,23,1,8,'#5b5f6e');P(4,22,10,1,'#7c8191');
 P(5,19,8,4,o.pn);P(5,23,3,5,o.pn);P(10,23,3,5,o.pn);P(5,28,3,2,o.shoe);P(10,28,3,2,o.shoe);
 P(4,10,10,10,o.sh);P(12,10,2,10,sd);P(8,9,2,1,shade(o.sk,.85));
 if(cheer){P(2,3,2,8,o.sh);P(14,3,2,8,sd);P(2,1,2,2,o.sk);P(14,1,2,2,o.sk)}else{P(3,11,1,8,o.sh);P(14,11,1,8,sd);P(3,19,1,1,o.sk);P(14,19,1,1,o.sk)}
 P(6,2,6,7,o.sk);P(11,2,1,7,shade(o.sk,.86));P(7,5,1,1,'#1a1214');P(10,5,1,1,'#1a1214');
 if(o.hat){P(5,1,8,3,o.hat);P(5,3,10,1,shade(o.hat,.7))}else if(o.hr){P(6,1,6,2,o.hr);P(6,3,1,2,o.hr);P(11,3,1,2,o.hr);if(o.long){P(5,3,1,6,o.hr);P(12,3,1,6,o.hr)}}})}
function sprStand(o,cheer){return pcv(18,44,P=>{const sd=shade(o.sh,.78);
 P(5,24,3,15,o.pn);P(10,24,3,15,o.pn);P(4,39,4,2,o.shoe);P(10,39,4,2,o.shoe);
 P(4,10,10,14,o.sh);P(12,10,2,14,sd);P(8,9,2,1,shade(o.sk,.85));
 if(cheer){P(2,2,2,9,o.sh);P(14,2,2,9,sd);P(2,0,2,2,o.sk);P(14,0,2,2,o.sk)}else{P(3,11,1,11,o.sh);P(14,11,1,11,sd);P(3,22,1,2,o.sk);P(14,22,1,2,o.sk)}
 P(6,2,6,7,o.sk);P(11,2,1,7,shade(o.sk,.86));P(7,5,1,1,'#1a1214');P(10,5,1,1,'#1a1214');
 if(o.hat){P(5,1,8,3,o.hat);P(5,3,10,1,shade(o.hat,.7))}else if(o.hr){P(6,1,6,2,o.hr);P(6,3,1,2,o.hr);P(11,3,1,2,o.hr);if(o.long){P(5,3,1,7,o.hr);P(12,3,1,7,o.hr)}}})}
const sprChair=()=>pcv(14,22,P=>{P(2,2,10,8,'#6c7182');P(3,3,8,1,'#8a90a3');P(2,12,10,2,'#7c8191');P(2,14,1,7,'#5b5f6e');P(11,14,1,7,'#5b5f6e');P(3,10,1,2,'#5b5f6e');P(10,10,1,2,'#5b5f6e')});
function sprTable(cloth,shirts){return pcv(48,28,P=>{for(const[k,x]of[[0,9],[1,29]]){const s=shirts[k];P(x,6,10,9,s);P(x+8,6,2,9,shade(s,.8));P(x+2,0,6,6,pick(SKINS));P(x+2,0,6,2,pick(HAIRC.slice(0,5)))}
 P(1,14,46,2,'#8a6a4a');P(2,16,44,10,cloth);P(2,16,44,1,shade(cloth,1.25));P(8,13,6,1,'#f2f2f2');P(30,13,5,1,'#f2f2f2');P(22,12,4,2,'#d9d9d9')})}
const sprBag=c=>pcv(24,52,P=>{P(2,4,2,46,'#4b5060');P(20,4,2,46,'#4b5060');P(2,3,20,2,'#5d6375');P(0,49,6,2,'#3a3e4a');P(18,49,6,2,'#3a3e4a');P(11,5,2,4,'#8a8f9e');
 P(7,9,10,30,c);P(15,9,2,30,shade(c,.7));P(7,9,2,30,shade(c,1.2));P(7,15,10,2,'#e8e2d4');P(7,31,10,2,'#e8e2d4');P(8,39,8,2,shade(c,.6))});
const sprTV=()=>pcv(30,46,P=>{P(4,28,2,16,'#3a3e4a');P(12,28,2,16,'#3a3e4a');P(8,28,2,17,'#3a3e4a');P(2,16,16,10,'#22252e');P(16,18,5,6,'#3b3f4c');P(21,19,3,4,'#6aa0e8');P(4,14,8,2,'#3b3f4c');P(12,13,2,2,'#e2343f');
 const s=pick(['#20222b','#2c3e50']);P(20,8,8,18,s);P(21,2,6,6,pick(SKINS));P(21,2,6,2,'#1b1b1f');P(21,26,3,16,'#2b2b35');P(25,26,3,16,'#2b2b35')});
const sprPhoto=()=>pcv(18,24,P=>{const s=pick(['#20222b','#3a3048','#2c3e50','#4a3b2a']);P(4,8,10,9,s);P(4,17,4,5,'#2b2b35');P(10,17,4,5,'#2b2b35');P(5,2,6,6,pick(SKINS));P(5,2,6,2,'#1b1b1f');P(10,6,6,5,'#1c1d22');P(15,7,2,3,'#5c6270')});
function sprMini(trunks,glove,skin,f){return pcv(16,36,P=>{const S=skin,sd=shade(S,.8);P(5,24,2,8,S);P(9,24,2,8,sd);P(4,32,3,2,'#22222a');P(9,32,3,2,'#22222a');P(4,19,8,5,trunks);P(4,19,8,1,'#f2f2f2');
 P(4,9,8,10,S);P(10,9,2,10,sd);P(5,2,6,7,S);P(6,1,4,2,pick(HAIRC.slice(0,4)));
 if(f){P(1,10,3,4,S);P(12,4,3,3,glove);P(2,7,3,3,glove);P(11,7,2,3,S)}else{P(1,10,2,5,S);P(13,10,2,5,sd);P(1,7,4,4,glove);P(11,7,4,4,glove)}})}
const sprRef=()=>pcv(16,36,P=>{P(5,24,2,9,'#1b1b22');P(9,24,2,9,'#1b1b22');P(4,33,3,2,'#0f0f14');P(9,33,3,2,'#0f0f14');P(4,9,8,15,'#f2f2f4');P(10,9,2,15,'#c9ccd6');P(7,10,2,1,'#14141a');P(3,10,1,9,'#f2f2f4');P(12,10,1,9,'#c9ccd6');P(5,2,6,7,pick(SKINS));P(5,1,6,2,'#2a2a30')});
const FAMSH=['#e74c3c','#3498db','#f1c40f','#2ecc71','#9b59b6','#e67e22','#ecf0f1','#1abc9c','#ff6fa8','#34495e','#c0392b','#16a085'],FAMPN=['#2c3e50','#3b5b8c','#5d4037','#7f8c8d','#1f2a44','#2e4053'];
const PROSH=['#1f1f2b','#2b2240','#3a3048','#4a2232','#22384a','#ecf0f1','#5a4a7a','#7a2a35','#2a4a3a','#0f1a2a','#c9a227'],PROPN=['#16161e','#1f2430','#2a2a35','#3a3a44'];
function person(fam,dim,kid){const sh=pick(fam?FAMSH:PROSH),f=v=>dim<1?shade(v,dim):v;return{sk:f(pick(SKINS)),hr:RNG()<.12?null:f(pick(HAIRC.slice(0,6))),long:RNG()<.35,hat:RNG()<(fam?.18:.08)?f(pick(['#c0392b','#2c3e50','#f1c40f','#1b1b1f','#3498db'])):null,sh:f(sh),pn:f(pick(fam?FAMPN:PROPN)),shoe:f(pick(['#1b1b1f','#f2f2f2','#7a4a2a'])),kid}}
/* layout per venue type */
const VDEF={
 road:{floor:'road',vig:.16,vol:0,lit:0},gym:{floor:'wood',vig:.22,vol:.45,lit:0},conv:{floor:'carpet',vig:.28,vol:.6,lit:0},club:{floor:'club',vig:.48,vol:.75,lit:1},arena:{floor:'arena',vig:.5,vol:.9,lit:1},big:{floor:'big',vig:.55,vol:1.1,lit:1}};
function venueLayout(v){const T=v.type,L=v.lvl??1,it=[],fam=T==='gym'||T==='conv',D=VDEF[T];
 const add=(x,y,c,h,o={})=>it.push({x,y,c,h,...o});
 const spot=(x,y,occ,dim,kidP=0,stand=0)=>{if(RNG()>occ){if(fam&&RNG()<.6)add(x,y,sprChair(),48);return}const kid=RNG()<kidP,p=person(fam,dim,kid),st=stand&&!kid?1:RNG()<stand*.5;
  add(x,y,st?sprStand(p,false):sprSeated(p,false),(st?100:66)*(kid?.74:1),{c2:st?sprStand(p,true):sprSeated(p,true),ph:RNG()*1e3})};
 const row=(d,occ,o={})=>{const sp=o.sp||40,dim=o.dim??1;for(let s=0;s<4;s++)for(let u=-d+34;u<=d-34;u+=sp){if(Math.abs(u)<(o.aisle||0))continue;const j=(RNG()-.5)*(o.jit||4);
  const[x,y]=s===0?[d,u]:s===1?[-d,u]:s===2?[u,d]:[u,-d];if(o.skip&&o.skip(x,y))continue;spot(x+(s<2?j:0),y+(s>=2?j:0),occ,dim,o.kid||0,o.stand||0)}};
 const table=(x,y,cloth)=>add(x,y,sprTable(cloth,[pick(['#f2f2f4','#dfe6ee']),pick(['#2c3e50','#f2f2f4'])]),70);
 const rings=[];
 if(T==='road'){for(let x=-1000;x<=1000;x+=84){for(const sd of[-1,1]){const j=(RNG()-.5)*30;if(RNG()<.8)add(x+j,sd*(126+RNG()*24),sprTree(),210+RNG()*40);if(Math.abs(x)%252<84)add(x+40,sd*215,sprHouse(pick(['#d9c7a0','#9fb7c9','#c98f7a','#e0ddd0','#a3b88f'])),190);
   if(Math.abs(x)%168<84)add(x+12,sd*74,sprLamp(),180);if(RNG()<.18)add(x+30,sd*50,sprCar(pick(['#c8202e','#2a62d4','#e8e8ee','#2a2a30','#e8c547'])),62);if(RNG()<.12)add(x-20,sd*86,sprHyd(),26);
   if(RNG()<.12){const pp=person(true,1,RNG()<.3);add(x+5,sd*90,sprStand(pp,false),pp.kid?74:100,{c2:sprStand(pp,true),ph:RNG()*1e3})}}}
  return{items:it,rings}}
 if(T==='gym'){
  if(L===0){for(const[x,y]of[[190,-120],[190,0],[190,120],[-190,-120],[-190,120],[0,-200],[0,200]])add(x,y,sprBag(pick(['#b3202c','#1d1d24','#2a5bb5','#7a4a2a'])),150);row(230,.12,{sp:80})}
  else{const kid=.35;row(168,L>=2?.72:.58,{aisle:36,kid});row(206,L>=2?.62:.42,{aisle:36,kid});if(L>=2)row(244,.5,{aisle:36,kid,stand:.4});
   row(L>=2?284:250,.3,{sp:46,stand:1,kid:.25,aisle:36});table(0,-140,'#1d3f8a');
   for(const[x,y]of[[300,-200],[300,200],[-300,-200],[-300,200],[200,300],[-200,300],[200,-300],[-200,-300]])add(x,y,sprBag(pick(['#b3202c','#1d1d24','#2a5bb5'])),150)}}
 else if(T==='conv'){const n=L>=3?4:2,pos=[[300,0],[-300,0],[0,300],[0,-300]].slice(0,n);
  for(const[rx,ry]of pos){rings.push({x:rx,y:ry,hs:78});const tr=pick([['#c8202e','#2a62d4'],['#2a62d4','#c8202e']]);
   const a={x:rx-22,y:ry,c:sprMini(tr[0],'#c8202e',pick(SKINS),0),c2:sprMini(tr[0],'#c8202e',pick(SKINS),1),h:100,ph:RNG()*1e3,mv:1},b={x:rx+22,y:ry,c:sprMini(tr[1],'#2a62d4',pick(SKINS),0),c2:sprMini(tr[1],'#2a62d4',pick(SKINS),1),h:100,ph:RNG()*1e3,mv:-1};
   it.push(a,b);add(rx,ry+(ry?0:34),sprRef(),104,{mv:.5,ph:RNG()*1e3})}
  const near=(x,y)=>pos.some(([rx,ry])=>Math.abs(x-rx)<100&&Math.abs(y-ry)<100);
  row(166,L>=3?.85:.62,{aisle:30,kid:.3,skip:near});row(198,L>=3?.8:.5,{aisle:30,kid:.3,skip:near});
  for(const[rx,ry]of pos){const s=Math.sign(rx||ry),ax=!!rx;for(let u=-90;u<=90;u+=24){if(RNG()<(L>=3?.8:.55)){const d=(ax?rx:ry)+s*104,p=person(true,1,RNG()<.25);add(ax?d:u,ax?u:d,sprStand(p,false),p.kid?74:100,{c2:sprStand(p,true),ph:RNG()*1e3})}}}
  table(0,-142,'#3b4a63');if(L>=3)table(0,142,'#3b4a63')}
 else{const dk=T==='club'?[1,.86,.74,.64]:T==='arena'?[1,.9,.8,.7,.62]:[1,.92,.84,.76,.68];
  dk.forEach((dm,i)=>row(160+i*31,T==='club'?.85-i*.04:T==='arena'?.9:.97,{aisle:34,dim:dm,sp:T==='big'?36:40}));
  table(0,-140,T==='big'?'#7a1020':'#20263a');if(T!=='club')table(0,140,'#20263a');
  if(T!=='club')for(const[x,y]of[[150,150],[-150,-150],[150,-150]])add(x,y,sprTV(),118);
  if(T==='big'){for(let u=-90;u<=90;u+=30)for(const s of[1,-1]){if(s<0&&Math.abs(u)<35)continue;add(130*s,u,sprPhoto(),60,{photo:1});}}}
 if(T!=='road'&&L>0||T!=='gym'&&T!=='road'){for(let x=-470;x<=-300;x+=26)for(const sd of[-1,1])for(let k=0;k<2;k++){if(RNG()<(T==='gym'?.45:.8)){const p=person(fam,T==='gym'||T==='conv'?1:.85,fam&&RNG()<.25);add(x+(RNG()-.5)*8,sd*(46+k*28),sprStand(p,false),p.kid?74:100,{c2:sprStand(p,true),ph:RNG()*1e3})}}}
 return{items:it,rings}}
function buildVenueFloor(v){if(v.type==='road'){buildRoad();VFT=null;VFAR=pk('#4f8a3c',1);return}const T=v.type,L=v.lvl??1,D=VDEF[T],F=new Uint32Array(VFS*VFS),rings=VEN.rings,R2=RNG;
 const pal={wood:['#c38f55','#b98650','#cc9a5f','#b07c46','#c79458'],carpet:['#4b5569','#47516a','#4f596e','#4a546a'],club:['#3a2a24','#35261f','#40302a','#2f221c'],arena:['#24202c','#211d29','#27232f'],big:['#1d1924','#1a1621','#201c27']}[D.floor];
 const P=pal.map(c32),dith=(i,j)=>BAYER[(i&3)+((j&3)<<2)]/16;
 for(let r=0;r<VFS;r++){const wx=r-VFC;for(let c=0;c<VFS;c++){const wy=c-VFC,ad=Math.max(Math.abs(wx),Math.abs(wy));let col;
  if(D.floor==='wood'){const pl=Math.floor((wy+VFC)/9),off=(pl*137)%97,seg=Math.floor((wx+VFC+off)/70);col=pal[(pl*7+seg*3)%pal.length];if(((wy+VFC)%9)===0)col=shade(col,.82);else if(((wx+VFC+off)%70)===0)col=shade(col,.86);
   if(L===0)col=(Math.floor((wx+VFC)/48)+Math.floor((wy+VFC)/48))&1?'#2e323b':'#343842';
   if(L>=2){const rr=Math.hypot(wx,wy);if(Math.abs(rr-262)<2||(Math.abs(wx)<1.5&&ad>262))col='#b3202c';if(Math.abs(ad-330)<1.5)col='#f2f2f2'}}
  else{col=pal[(hashS((r>>1)*977+(c>>1))&3)%pal.length];if(D.floor==='carpet'&&Math.abs(ad-140)<1.2&&L>=2)col='#e8c547'}
  let k=1;if(D.lit){k=clamp(1.18-(ad-112)/(T==='club'?260:330),.42,1.1)}if(ad<128)k*=.72;
  if(T==='gym'&&L>0&&ad>=150&&ad<=264&&(Math.abs(wx)>=150||Math.abs(wy)>=150))k*=.97;
  for(const g of rings){const dx=Math.abs(wx-g.x),dy=Math.abs(wy-g.y);if(dx<=g.hs+8&&dy<=g.hs+8){if(dx<=g.hs&&dy<=g.hs){const e=g.hs-Math.max(dx,dy);col=e<4?'#f2f2f2':((Math.floor(dx/3)+Math.floor(dy/3))&1)?'#3f6fb8':'#4677c2'}else col='#1e2a44';k=1}}
  F[r*VFS+c]=pk(col,k)}}
 VFT=F;VFAR=c32(shade(pal[0],D.lit?.4:.8))}

/* roadwork: a neighbourhood street, drawn as a repeating strip so it never ends */
const RP=96;let ROADT=null;
const sprTree=()=>pcv(30,50,P=>{P(13,30,4,19,'#6b4a2a');P(15,30,2,19,'#553a20');for(const[x,y,w,h,c]of[[4,14,22,16,'#2f6b33'],[7,6,16,14,'#3a7d3c'],[2,20,26,12,'#2a5e2d'],[9,2,10,8,'#468a47'],[8,10,6,5,'#5aa35a']])P(x,y,w,h,c)});
const sprHouse=c=>pcv(60,48,P=>{P(4,20,52,26,c);P(4,20,52,2,shade(c,1.15));for(let i=0;i<10;i++)P(2+i*2.6,18-i*1.6,56-i*5.2,2,'#7a2a2a');P(25,30,9,16,'#5a3a24');P(32,38,1,2,'#e8c547');for(const x of[9,41])P(x,27,9,8,'#bfe0f0'),P(x+4,27,1,8,'#fff'),P(x,31,9,1,'#fff');P(0,44,60,3,'#4a4a50')});
const sprLamp=()=>pcv(12,58,P=>{P(5,6,2,51,'#5a5f6c');P(1,2,10,4,'#3a3e4a');P(2,5,8,2,'#fff6c8');P(3,55,6,2,'#3a3e4a')});
const sprCar=c=>pcv(46,24,P=>{P(4,9,38,10,c);P(10,3,22,7,c);P(12,4,8,5,'#bfe0f0');P(22,4,8,5,'#bfe0f0');P(4,14,38,1,shade(c,.7));P(7,17,8,6,'#1b1b1f');P(31,17,8,6,'#1b1b1f');P(9,19,4,2,'#8a8f9e');P(33,19,4,2,'#8a8f9e');P(40,11,3,2,'#fff6c8')});
const sprHyd=()=>pcv(10,15,P=>{P(3,3,4,10,'#c8202e');P(2,6,6,2,'#c8202e');P(3,2,4,1,'#e0505a');P(2,13,6,1,'#7a121c')});
function buildRoad(){ROADT=new Uint32Array(RP*VFS);for(let r=0;r<RP;r++)for(let c=0;c<VFS;c++){const wy=c-VFC,a=Math.abs(wy),h=hashS(r*7919+c)&7;let col;
 if(a<64){col=h<2?'#3e414a':h<5?'#3a3d45':'#363940';if(a<1.6&&r<48)col='#e8c547';if(a>=61.5&&a<63.5)col='#e8e8ee'}
 else if(a<68)col='#a9a7a2';
 else if(a<100){col=((Math.floor((wy+400)/16)+Math.floor(r/24))&1)?'#c2beb6':'#bab6ae';if(r%24===0||((wy+400)%16===0))col='#8f8b84'}
 else col=h<2?'#477e36':h<6?'#4f8a3c':'#5a9645';
 ROADT[r*VFS+c]=pk(col,1)}}
function setVenue(v){v=v||{type:'big',lvl:1,n:'Arena'};if(!VDEF[v.type])v={type:'big',lvl:1,n:v.n};const key=v.type+'|'+(v.lvl??1)+'|'+(v.n||'');if(VEN.key===key)return;
 VEN.key=key;VEN.type=v.type;VEN.road=v.type==='road';VEN.lvl=v.lvl??1;VEN.vol=VDEF[v.type].vol;RNG=seeded(hashS(key));const L=venueLayout(v);VEN.items=L.items;VEN.rings=L.rings;RNG=Math.random;
 buildVenueFloor(v);if(!VEN.road)buildTex(v.type==='gym'||v.type==='conv');buildVig(VDEF[v.type].vig)}
function drawMiniRing(g,R,which,cr){const h=[22,36,50],q=[[R.x-R.hs,R.y-R.hs],[R.x+R.hs,R.y-R.hs],[R.x+R.hs,R.y+R.hs],[R.x-R.hs,R.y+R.hs]];
 for(let i=0;i<4;i++){const A=q[i],B=q[(i+1)%4],m=projW((A[0]+B[0])/2,(A[1]+B[1])/2,0);if(m.rel<60||(m.rel>cr)!==(which==='far'))continue;
  for(const hh of h){const a=projW(A[0],A[1],hh),b=projW(B[0],B[1],hh);if(a.rel<40||b.rel<40)continue;pline(g,a,b,1,hh===h[2]?'#d93a45':'#e8e8f0')}}
 for(let i=0;i<4;i++){const a=projW(q[i][0],q[i][1],0);if(a.rel<60||(a.rel>cr)!==(which==='far'))continue;const b=projW(q[i][0],q[i][1],58),w=Math.max(1,Math.round(4*a.s));g.fillStyle=i===0?'#c8202e':i===2?'#2a62d4':'#d8d6e0';g.fillRect(Math.round(a.x-w/2),Math.round(b.y),w,Math.round(a.y-b.y))}}
function drawVenue(g){const L=[],t=FT.t;VEN.hype=Math.max(0,VEN.hype-.004);
 for(const it of VEN.items){let x=it.x,y=it.y;if(it.mv){const k=Math.sin((t+it.ph)/40)*10*it.mv;x+=k*.4;y+=Math.cos((t+it.ph)/55)*6}const p=projW(x,y,0);if(p.rel<345||p.y<-4||p.y>NH+200)continue;const hh=it.h*p.s;if(p.y-hh>NH)continue;
  const w=it.c.width*hh/it.c.height;if(p.x+w/2<0||p.x-w/2>NW)continue;L.push({r:p.rel,it,p,hh,w})}
 for(const R of VEN.rings){const c=projW(R.x,R.y,0);if(c.rel<60)continue;L.push({r:c.rel+R.hs*.7,ring:R,w:'far',cr:c.rel},{r:c.rel-R.hs*.7,ring:R,w:'near',cr:c.rel})}
 L.sort((a,b)=>b.r-a.r);const cheer=.03+VEN.hype*.55;
 for(const e of L){if(e.ring){drawMiniRing(g,e.ring,e.w,e.cr);continue}const it=e.it;let c=it.c;
  if(it.c2){const k=Math.floor((t+it.ph)/(it.mv?14:22));c=((k*2654435761+it.ph*7)>>>0)%1000<(it.mv?380:cheer*1000)?it.c2:it.c}
  g.drawImage(c,Math.round(e.p.x-e.w/2),Math.round(e.p.y-e.hh),Math.max(1,Math.round(e.w)),Math.max(1,Math.round(e.hh)));
  if(it.photo&&Math.random()<.004+VEN.hype*.03)VEN.flash.push({x:e.p.x+e.w*.25,y:e.p.y-e.hh*.6,t:5,s:Math.max(2,e.w*.5)})}
 VEN.flash=VEN.flash.filter(f=>f.t-->0);for(const f of VEN.flash){g.fillStyle='rgba(255,255,255,.9)';g.fillRect(Math.round(f.x-f.s),Math.round(f.y),Math.round(f.s*2),1);g.fillRect(Math.round(f.x),Math.round(f.y-f.s),1,Math.round(f.s*2));g.fillRect(Math.round(f.x-1),Math.round(f.y-1),3,3)}}

const BASE={img:null,d:null};
function drawFloor(g){if(!BASE.img){BASE.img=g.createImageData(NW,NH);BASE.d=new Uint32Array(BASE.img.data.buffer)}const d=BASE.d,off=(((Math.round(110-CAM.th*230))%CRW)+CRW)%CRW,BG=0xff150f12;
 for(let y=0;y<NH;y++){const r=y*NW;if(y<CRH){const o=y*CRW,n1=Math.min(NW,CRW-off);d.set(CROWD.subarray(o+off,o+off+n1),r);if(n1<NW)d.set(CROWD.subarray(o,o+NW-n1),r+n1)}else d.fill(BG,r,r+NW)}
 for(let y=Math.max(0,Math.ceil(CAM.HOR+1));y<NH;y++){const s=(y+.5-CAM.HOR)/CAM.H,rel=CAM.FOC/s;if(rel>900)continue;const r=y*NW,k=1/(s*LW),X0=CAM.wx+CAM.c*rel,Y0=CAM.wy+CAM.s*rel;
  const SX=CAM.sx||0;for(let i=0;i<NW;i++){const lt=(i+.5-NW/2-SX)*k,row=Math.floor(X0-CAM.s*lt+TXH),col=Math.floor(Y0+CAM.c*lt+TXH);const R0=row-TXH,C0=col-TXH;d[r+i]=VEN.road?ROADT[(((R0%RP)+RP)%RP)*VFS+Math.min(VFS-1,Math.max(0,C0+VFC))]:(R0>=-112&&R0<=112&&C0>=-112&&C0<=112)?TEX[row*TXS+col]:VFT?(((R0+VFC)>>>0)<VFS&&((C0+VFC)>>>0)<VFS?VFT[(R0+VFC)*VFS+C0+VFC]:VFAR):(((row^col)&8)?0xff1c1517:0xff191316)}}
 g.putImageData(BASE.img,0,0)}
function pline(g,a,b,w,c){const n=Math.max(1,Math.ceil(Math.max(Math.abs(b.x-a.x),Math.abs(b.y-a.y))));g.fillStyle=c;for(let i=0;i<=n;i++){const t=i/n;g.fillRect(Math.round(a.x+(b.x-a.x)*t-w/2),Math.round(a.y+(b.y-a.y)*t-w/2),w,w)}}
const RING=112,ROPEH=[24,40,56];
function drawRopes(g,which){if(VEN.road)return;const R=RING,pr=NEARE?projW(axisToWorld(NEARE.x,lat(NEARE)).x,axisToWorld(NEARE.x,lat(NEARE)).y,0).rel:CAM.back,NEAR=12;
 const far=rel=>rel>pr+4;
 const side=(x0,y0,x1,y1)=>{let A={x:x0,y:y0},B={x:x1,y:y1};const ra=projW(A.x,A.y,0).rel,rb=projW(B.x,B.y,0).rel;if(ra<NEAR&&rb<NEAR)return;
  if(ra<NEAR||rb<NEAR){const t=(NEAR-ra)/(rb-ra);const P={x:A.x+(B.x-A.x)*t,y:A.y+(B.y-A.y)*t};if(ra<NEAR)A=P;else B=P}
  if(far((ra+rb)/2)!==(which==='far'))return;
  for(const h of ROPEH){const a=projW(A.x,A.y,h),b=projW(B.x,B.y,h);const w=Math.max(1,Math.round(2.4*Math.min(a.s,b.s)));pline(g,a,b,w,'#1b1d2e');pline(g,{x:a.x,y:a.y-w/2},{x:b.x,y:b.y-w/2},1,h===ROPEH[0]?'#3a7bd5':'#4a4f6e')}};
 const post=(X,Y,pad)=>{const a=projW(X,Y,0);if(a.rel<NEAR+8||far(a.rel)!==(which==='far'))return;const b=projW(X,Y,ROPEH[2]+8),w=Math.max(2,Math.round(5*a.s));g.fillStyle='#2b2d40';g.fillRect(Math.round(a.x-w/2),Math.round(b.y),w,Math.round(a.y-b.y));g.fillStyle='#6a6e8e';g.fillRect(Math.round(a.x-w/2),Math.round(b.y),Math.max(1,Math.round(w/3)),Math.round(a.y-b.y));
  const p1=projW(X,Y,ROPEH[2]+6),p0=projW(X,Y,ROPEH[0]-4),pw=Math.max(3,Math.round(7*a.s));g.fillStyle=pad;g.fillRect(Math.round(p1.x-pw/2),Math.round(p1.y),pw,Math.round(p0.y-p1.y));g.fillStyle='rgba(255,255,255,.25)';g.fillRect(Math.round(p1.x-pw/2),Math.round(p1.y),Math.max(1,Math.round(pw/3)),Math.round(p0.y-p1.y))};
 side(R,-R,R,R);side(-R,-R,R,-R);side(-R,R,R,R);side(-R,-R,-R,R);
 post(R,-R,'#c8202e');post(R,R,'#2a62d4');post(-R,-R,'#d8d6e0');post(-R,R,'#d8d6e0')}

/* ---------- front-facing fighter (opponent, coach, menus) ---------- */
function fpose(e,opt={}){const t=FT.t;let bx=0,by=0,hx=1,hy=0,face='n';let gL={x:-9,y:-134,s:.96},gR={x:13,y:-126,s:1.1};
 if(e.st<25&&e.state!=='punch'&&FT.mode==='fight'){gL={x:-15,y:-108,s:1};gR={x:15,y:-110,s:1}}
 if(e.guard){gL={x:-7,y:-141,s:1.05};gR={x:7,y:-141,s:1.05};by=2}
 if(e.state==='idle'&&!e.guard)by+=Math.round((Math.sin(t*.17+e.seed)+1)*.9);
 if(e.state==='punch'&&e.pn){const n=e.pn,ext=n.ph==='w'?-.3*(n.t/n.w):n.ph==='a'?1:Math.max(0,1-n.t/n.r),ex=Math.max(0,ext),w=-Math.min(0,ext)/.3,ty=n.body?-100:-124;
  if(n.type==='jab'){gR={x:lerp(11,2,ex)+w*3,y:lerp(-132,ty,ex)+w*3,s:1+.9*ex};bx=-2*ex}
  else if(n.type==='cross'){gL={x:lerp(-11,-1,ex)-w*4,y:lerp(-129,ty,ex)+w*4,s:1+1*ex};bx=3*ex-w*2}
  else if(n.type==='hook'){gR=ext<0?{x:11+w*24,y:-130,s:1}:{x:lerp(35,-1,ex),y:ty-7*Math.sin(Math.PI*ex),s:1+.7*ex};bx=-4*ex+w*2}
  else if(n.type==='upper'){gL=ext<0?{x:-11-w*4,y:-129+w*30,s:1}:{x:lerp(-15,-1,ex),y:lerp(-99,ty-10,ex),s:1+.8*ex};by+=ext<0?w*7:7*(1-ex)}
  else{gL=ext<0?{x:-11-w*20,y:-129-w*24,s:1+w*.15}:{x:lerp(-31,0,ex),y:lerp(-153,ty,ex),s:1.15+1.1*ex};bx=ext<0?-w*3:5*ex;hx=ext<0?-w*2:0}}
 if(e.state==='slip'){const s=Math.sin(Math.PI*Math.min(1,e.slipT/18)),dr=(e.seed>4.5?1:-1);bx+=dr*12*s;by+=7*s;hx+=dr*4*s}
 if(e.state==='hurt'){hy=-3;hx=(e.hurtSide||1)*5;face='hurt';gL={x:-17,y:-110,s:1};gR={x:17,y:-112,s:1};bx+=(e.hurtSide||1)*2}
 if(e.flinch>0){hx+=2;face='hurt'}
 if(e.state==='getup'){by+=Math.round(24*(1-e.t/40));face='daze'}
 if(opt.cheer){gL=armIK(-1,-46,-174);gR=armIK(1,46,-174);face='grin'}
 if(opt.wait){gL={x:-26,y:-96,s:1};gR={x:26,y:-97,s:1};face='n';by+=1+Math.round(Math.sin((FT.t||0)/14))}
 if(opt.sad){gL={x:-14,y:-102,s:1};gR={x:14,y:-104,s:1};by+=3;hy+=3}
 if(opt.mitt){if(opt.mitt.L)gL=opt.mitt.L;if(opt.mitt.R)gR=opt.mitt.R}
 if(opt.arms){gL=opt.arms.L;gR=opt.arms.R}if(opt.face)face=opt.face;
 let tw=opt.cheer?0:opt.tw!=null?opt.tw:e.state==='down'||e.state==='getup'?0:.62;
 if(e.d&&e.d.look&&e.d.look.stance==='south'){const mir=q=>q.el?{...q,x:-q.x,el:{x:-q.el.x,y:q.el.y}}:{...q,x:-q.x},t2=gL;gL=mir(gR);gR=mir(t2);bx=-bx;hx=-hx;tw=-tw}
 const mvA=clamp(Math.hypot(e.vmx||0,e.vmz||0),0,1);if(e.state==='idle'||e.state==='punch')by+=Math.abs(Math.sin(e.walk||0))*2*mvA;
 return{bx,by,hx,hy,gL,gR,face,walk:e.walk||0,mv:mvA,guard:e.guard,tw}}
/* boxing gloves: padded fist, separate thumb, long cuff with a strap */
function gloveFront(x,y,s,c,side,ext,tgt){if(NOGLV){c=NOGLV;s*=.62}const Rg=ramp(c),rx=11*s,ry=12*s,cl=Math.max(0,1-ext)*9*s;
 if(cl>1){const cy2=y+ry*.5;poly([[x-rx*.8,cy2],[x+rx*.8,cy2],[x+rx*.74,cy2+cl+ry*.25],[x-rx*.74,cy2+cl+ry*.25]],Rg[1]);
  poly([[x-rx*.8,cy2],[x+rx*.1,cy2],[x+rx*.05,cy2+cl+ry*.25],[x-rx*.74,cy2+cl+ry*.25]],Rg[2]);R(x-rx*.62,cy2+2*s,rx*.3,cl,Rg[3]);
  R(x-rx*.8,cy2+cl*.45,rx*1.6,Math.max(1,2.6*s),'#ecebe6');R(x-rx*.8,cy2+cl*.45+Math.max(1,2.6*s)-Math.max(.8,.8*s),rx*1.6,Math.max(.8,.8*s),'#b9b5ab')}
 ell(x,y,rx,ry,Rg[1]);ell(x-rx*.08,y-ry*.08,rx*.9,ry*.86,Rg[2]);
 ell(x-rx*.05,y-ry*.36,rx*.8,ry*.46,Rg[2]);ellC(x-rx*.05,y-ry*.36,rx*.8,ry*.46,Rg[1],y+ry*.1,y-ry*.02);
 ell(x-rx*.34,y-ry*.5,rx*.38,ry*.22,Rg[3]);ell(x-rx*.42,y-ry*.56,rx*.14,ry*.08,Rg[4]);
 ellC(x+side*rx*.1,y+ry*.2,rx*.62,ry*.5,Rg[1],y+ry*.9,y+ry*.55);
 const tx=x-side*rx*.62,ty=y+ry*.2;ell(tx,ty,rx*.42,ry*.52,Rg[0]);ell(tx-side*rx*.04,ty-ry*.02,rx*.34,ry*.45,Rg[1]);ell(tx-side*rx*.06,ty-ry*.08,rx*.25,ry*.34,Rg[2]);ell(tx-rx*.08,ty-ry*.22,rx*.1,ry*.08,Rg[3]);
 if(tgt){ell(x,y-ry*.1,rx*.5,ry*.5,'#ffffff');ell(x,y-ry*.1,rx*.26,ry*.26,'#d7263d')}}
function gloveBack(x,y,s,c,side,dx,dy,far){if(NOGLV){c=NOGLV;s*=.62}const Rg=ramp(c),rx=11.5*s,ry=12.5*s,px=-dy,py=dx;
 const cuff=()=>{const a={x:x+dx*ry*.3,y:y+dy*ry*.3},b={x:x+dx*ry*1.3,y:y+dy*ry*1.3};limb(a,b,rx*1.5,rx*1.4,Rg[1]);limb({x:a.x-px*rx*.18,y:a.y-py*rx*.18},{x:b.x-px*rx*.18,y:b.y-py*rx*.18},rx*.9,rx*.85,Rg[2]);
  const m={x:x+dx*ry*.95,y:y+dy*ry*.95};limb({x:m.x-px*rx*.72,y:m.y-py*rx*.72},{x:m.x+px*rx*.72,y:m.y+py*rx*.72},Math.max(1.2,3*s),Math.max(1.2,3*s),'#ecebe6');
  limb({x:b.x-px*rx*.5,y:b.y-py*rx*.5},{x:b.x+px*rx*.5,y:b.y+py*rx*.5},Math.max(1,1.6*s),Math.max(1,1.6*s),Rg[0])};
 if(!far)cuff();
 ell(x-side*rx*.82,y+ry*.2,rx*.3,ry*.42,Rg[0]);ell(x,y,rx,ry*1.04,Rg[1]);ell(x+side*rx*.06,y-ry*.06,rx*.86,ry*.88,Rg[2]);
 ellC(x,y-ry*.2,rx*.86,ry*.62,Rg[1],y+ry*.12,y-ry*.02);ell(x-rx*.28,y-ry*.42,rx*.4,ry*.24,Rg[3]);ell(x-rx*.36,y-ry*.5,rx*.13,ry*.08,Rg[4]);ell(x+rx*.3,y+ry*.45,rx*.4,ry*.22,Rg[1]);
 ell(x-side*rx*.8,y+ry*.2,rx*.22,ry*.34,Rg[2]);
 if(far)cuff()}
function fGlove(G,c,tgt,side=1,ext=0){gloveFront(G.x,G.y,G.s,c,side,ext,tgt)}
/* amateur headgear: drawn over the head in red or blue */
function hgFront(L,hx,hy){const H=ramp(L.hg);
 ellC(hx,hy-4,15.6,16.2,H[1],hy-5);ellC(hx-2,hy-6,12.6,13,H[2],hy-7);ell(hx-5,hy-15,5,2.4,H[3]);
 R(hx-13.5,hy-8,27,4.5,H[1]);R(hx-12,hy-8,19,1.5,H[3]);R(hx-3,hy-7,6,2.2,'#f2f2f2');
 for(const s of[-1,1]){ell(hx+s*13.4,hy+1,4.8,9.5,s<0?H[2]:H[1]);ell(hx+s*10.6,hy+9.5,3.8,6.2,s<0?H[2]:H[1]);R(hx+s*13.4-1,hy-3,2,6,H[3])}
 R(hx-7,hy+15,14,2,'#2a2a30');R(hx-1,hy+11,2,4,'#2a2a30')}
function hgBack(L,hx,hy){const H=ramp(L.hg);ellC(hx,hy-1.5,15.6,16.2,H[1],hy+8);ellC(hx-3,hy-4,12,12,H[2],hy+6);ell(hx-5,hy-9,4,2.4,H[3]);
 for(const s of[-1,1])ell(hx+s*13.6,hy+3,4.8,9,s<0?H[2]:H[1]);R(hx-10,hy+5,20,3.4,H[0]);for(let i=-6;i<=6;i+=3)R(hx+i,hy+5.4,1,2.6,'#f2f2f2')}
function fHead(L,hx,hy,face,coach){fHead0(L,hx,hy,face,coach);if(L.hg)hgFront(L,hx,hy)}
function fHead0(L,hx,hy,face,coach){const S=ramp(L.skin),Hh=ramp(L.hc),hs=L.hair;
 if(hs==='afro'){ell(hx,hy-7,23,20,Hh[1]);ell(hx-4,hy-10,17,14,Hh[2]);for(let i=0;i<24;i++){const a=i/24*Math.PI*2;R(hx+Math.cos(a)*21.5-1,hy-7+Math.sin(a)*18.5-1,2.4,2.4,Hh[1])}for(const[a2,b2]of[[-11,-18],[-16,-8],[-5,-22],[4,-21],[12,-15]])R(hx+a2,hy+b2,2,1.4,Hh[3])}
 if(hs==='pony'){ell(hx+12,hy+6,4,9,Hh[1])}
 // hair that hangs behind the head is drawn before the face
 if(hs==='long'){poly([[hx-14,hy-10],[hx+14,hy-10],[hx+16,hy+14],[hx+13,hy+24],[hx-13,hy+24],[hx-16,hy+14]],Hh[1]);for(const i of[-12,-7,7,12])R(hx+i,hy+4,1.2,18,Hh[0])}
 if(hs==='locs'){for(let i=-15;i<=15;i+=3.4)if(Math.abs(i)>8){R(hx+i-1.3,hy-8,2.8,30-Math.abs(i)*.4,Hh[1]);for(let y=-6;y<20;y+=3.5)R(hx+i-.8,hy+y,1.6,1.2,Hh[2])}}
 if(hs==='mullet'){poly([[hx-11,hy+2],[hx+11,hy+2],[hx+12,hy+20],[hx+6,hy+23],[hx-6,hy+23],[hx-12,hy+20]],Hh[1]);for(const i of[-8,-3,3,8])R(hx+i,hy+12,1,10,Hh[0])}
 if(hs==='manbun'){ell(hx,hy-19,6,5,Hh[1]);ell(hx-1.5,hy-20.5,3.4,2.6,Hh[2]);R(hx-4,hy-15.5,8,1.6,Hh[0])}
 R(hx-8,hy+8,16,22,S[1]);R(hx-5,hy+8,8,22,S[2]);R(hx-8,hy+9,16,3,S[0]);
 ell(hx-13,hy,3,5,S[1]);ell(hx+13,hy,3,5,S[0]);ell(hx-13,hy,1.5,3,S[0]);
 ell(hx,hy-2,12.5,14.5,S[2]);poly([[hx-11.5,hy],[hx+11.5,hy],[hx+9,hy+10],[hx+4,hy+15],[hx-4,hy+15],[hx-9,hy+10]],S[2]);
 poly([[hx+5,hy-14],[hx+12.5,hy-4],[hx+11.5,hy+1],[hx+9,hy+10],[hx+4,hy+15],[hx+3,hy+8],[hx+6,hy-4]],S[1]);
 ell(hx-5,hy-10,5,2.6,S[3]);R(hx-10,hy+4,3,4,S[3]);
 const hl=-6.5;
 if(hs==='buzz'){ellC(hx,hy-2,13,15,Hh[1],hy+hl);ellC(hx-2,hy-4,10,12,Hh[2],hy+hl-1);for(let i=-10;i<10;i+=3)R(hx+i,hy-13,1,1,Hh[3])}
 if(hs==='short'||hs==='pony'||hs==='braids'){ellC(hx,hy-3,13.5,15.5,Hh[1],hy+hl);ellC(hx-2,hy-5,11,13,Hh[2],hy+hl-1);ell(hx-6,hy-14,5,2,Hh[3]);R(hx-12.5,hy-6,2.5,7,Hh[1]);R(hx+10,hy-6,2.5,7,Hh[0]);if(hs==='short'){poly([[hx-9,hy-8],[hx+4,hy-10],[hx-2,hy-5]],Hh[1])}
  if(hs==='braids')for(let i=-9;i<=9;i+=4.5)R(hx+i,hy-16,1.2,10,Hh[3])}
 if(hs==='curly'){for(const[a,b]of[[-10,-8],[-6,-14],[0,-16],[6,-14],[10,-8],[-12,-2],[12,-2],[-3,-11],[4,-11]]){ell(hx+a,hy+b,4.2,4.2,Hh[1]);ell(hx+a-1,hy+b-1,2.6,2.6,Hh[2]);R(hx+a-2,hy+b-2,1.2,1.2,Hh[3])}}
 if(hs==='afro'){ellC(hx,hy-4,14.5,14.5,Hh[1],hy+hl);ellC(hx-2,hy-6,11,12,Hh[2],hy+hl-2)}
 if(hs==='mohawk'){poly([[hx-4,hy-14],[hx-3,hy-24],[hx+3,hy-24],[hx+4,hy-14]],Hh[1]);poly([[hx-3,hy-15],[hx-2,hy-23],[hx+1,hy-23],[hx+1,hy-15]],Hh[2]);ellC(hx,hy-2,12.8,14.8,S[1],hy-9,hy-17)}
 if(hs==='bald'){ell(hx-4,hy-11,4,2,S[4]);R(hx-6,hy-12,2,1,'#ffffff')}
 // the newer styles: cap helper, then detail
 const capF=(bot,c1=Hh[1],c2=Hh[2],rx=13.5,ry=15.5)=>{ellC(hx,hy-3,rx,ry,c1,hy+bot);ellC(hx-2,hy-5,rx-2.5,ry-2.5,c2,hy+bot-1)},sideF=(c,y0,y1)=>{R(hx-12.5,hy+y0,2.4,y1-y0,c);R(hx+10.1,hy+y0,2.4,y1-y0,c)};
 if(hs==='fade'){capF(-8);R(hx-9.5,hy-9.6,19,1.2,Hh[0]);for(let y=-8;y<1;y+=1.5)for(const s of[-1,1])for(let k=0;k<3;k++)if((y+k*7)%3<1.6+y*.12)R(hx+s*(10.6+k*.6)-(s>0?1:0),hy+y,1,1,Hh[0]);ell(hx-6,hy-14,5,2,Hh[3])}
 if(hs==='caesar'){capF(-7);R(hx-10,hy-10.4,20,2.6,Hh[1]);R(hx-10,hy-8.2,20,.8,Hh[0]);sideF(Hh[1],-8,-2);ell(hx-6,hy-14,5,2,Hh[3])}
 if(hs==='waves'){capF(-7,Hh[1],Hh[1]);R(hx-10,hy-9.4,20,1.4,Hh[0]);sideF(Hh[1],-8,-2);for(let r=0;r<4;r++)for(let i=-9+r%2*2;i<9;i+=4)R(hx+i,hy-16+r*2.2+Math.abs(i)*.12,2.4,.9,Hh[3])}
 if(hs==='flattop'||hs==='hightop'){const H=hs==='flattop'?9:16;capF(-7);sideF(Hh[1],-8,-2);poly([[hx-11.5,hy-13],[hx-11,hy-13-H],[hx+11,hy-13-H],[hx+11.5,hy-13]],Hh[1]);R(hx-10,hy-13-H,8,H-1,Hh[2]);R(hx-11,hy-13-H,22,1.5,Hh[3]);R(hx+8,hy-12-H,2,H,Hh[0])}
 if(hs==='cornrows'){capF(-6.5,Hh[1],Hh[1]);for(let i=-9;i<=9;i+=3.6)R(hx+i,hy-17+Math.abs(i)*.35,.9,10.5-Math.abs(i)*.2,S[3]);for(let i=-7.2;i<=9;i+=3.6)for(let y=-15;y<-7;y+=2.4)R(hx+i-1.8,hy+y+Math.abs(i)*.3,1.2,.9,Hh[3])}
 if(hs==='dreads'||hs==='locs'){capF(-7,Hh[1],Hh[1]);for(let i=-12;i<=12;i+=3.2){const side=Math.abs(i)>8,len=side?(hs==='locs'?0:14):1;R(hx+i-1.2,hy-16+Math.abs(i)*.4,2.4,6+len,Hh[1]);for(let y=-14;y<-10+len;y+=3)R(hx+i-.6,hy+y+Math.abs(i)*.4,1.2,1,Hh[2]);R(hx+i-1.2,hy-10+len+Math.abs(i)*.4,2.4,1,Hh[0])}}
 if(hs==='twists'){capF(-7,Hh[0],Hh[0]);for(let r=0;r<3;r++)for(let i=-10+r*1.5;i<=10;i+=4){ell(hx+i,hy-17+r*3.4+Math.abs(i)*.25,1.9,2.8,Hh[1]);R(hx+i-1,hy-19+r*3.4+Math.abs(i)*.25,1,1,Hh[3])}sideF(Hh[1],-8,-3)}
 if(hs==='spiky'){capF(-7);sideF(Hh[1],-8,-3);for(let i=-10;i<=10;i+=4)poly([[hx+i-3,hy-13+Math.abs(i)*.3],[hx+i+(i<0?-2:i>0?2:0),hy-24+Math.abs(i)*.45],[hx+i+3,hy-13+Math.abs(i)*.3]],Hh[1]);for(let i=-10;i<=10;i+=4)R(hx+i-.5,hy-20+Math.abs(i)*.4,1,4,Hh[3])}
 if(hs==='slick'){capF(-8);R(hx-10,hy-10,20,1.4,Hh[0]);for(const i of[-6,-2,2,6])R(hx+i,hy-17,.9,8,Hh[3]);sideF(Hh[1],-9,-3)}
 if(hs==='sidepart'){capF(-6.5);sideF(Hh[1],-8,-2);R(hx-5,hy-15.5,1,6,S[1]);poly([[hx-4,hy-16],[hx+12,hy-13],[hx+12,hy-8],[hx+2,hy-9],[hx-4,hy-9]],Hh[1]);poly([[hx-4,hy-15],[hx+8,hy-13],[hx-2,hy-11]],Hh[3])}
 if(hs==='undercut'||hs==='manbun'){ellC(hx,hy-3,13,15.5,Hh[1],hy-11);for(let y=-10;y<-2;y+=1.6)for(const s of[-1,1])R(hx+s*11.4-(s>0?1:0),hy+y,1,1,Hh[0]);if(hs==='undercut'){poly([[hx-11,hy-12],[hx+6,hy-18],[hx+13,hy-12],[hx+11,hy-7],[hx-2,hy-10]],Hh[1]);poly([[hx-6,hy-13],[hx+6,hy-16],[hx+9,hy-12]],Hh[3])}else{R(hx-11,hy-12,22,1.2,Hh[0]);for(const i of[-6,-1,4])R(hx+i,hy-17,.9,5,Hh[3])}}
 if(hs==='mullet'){capF(-7);R(hx-9,hy-10,18,2.4,Hh[1]);sideF(Hh[1],-8,4);ell(hx-6,hy-14,5,2,Hh[3])}
 if(hs==='long'){capF(-5);R(hx-.5,hy-15.5,1,6,S[1]);poly([[hx-1,hy-16],[hx-13,hy-8],[hx-13,hy+6],[hx-10.5,hy+6],[hx-10,hy-6]],Hh[1]);poly([[hx+1,hy-16],[hx+13,hy-8],[hx+13,hy+6],[hx+10.5,hy+6],[hx+10,hy-6]],Hh[1]);ell(hx-6,hy-13,4,1.6,Hh[3])}
 if(hs==='frohawk'){ellC(hx,hy-2,12.8,14.8,S[1],hy-6,hy-17);for(const[a,b]of[[0,-24],[-4,-21],[4,-21],[-5,-16],[5,-16],[0,-18],[-3,-12],[3,-12],[0,-14]]){ell(hx+a,hy+b,3.6,3.6,Hh[1]);ell(hx+a-1,hy+b-1,2,2,Hh[2]);R(hx+a-1.5,hy+b-1.5,1,1,Hh[3])}}
 if(hs==='receding'){capF(-9);ellC(hx-7,hy-10,4,4.5,S[2],hy-6);ellC(hx+7,hy-10,4,4.5,S[1],hy-6);sideF(Hh[1],-8,-2)}

 const browC=Hh[0],ey=hy-2;
 R(hx-9.5,ey-2,7,1.6,S[1]);R(hx+2.5,ey-2,7,1.6,S[1]);
 if(face==='hurt'){for(const s of[-1,1]){R(hx+s*6-3,ey,6,1.4,'#2a1414');R(hx+s*6-2,ey-1.6,1.4,1.4,'#2a1414')}}
 else if(face==='daze'){for(const s of[-1,1]){R(hx+s*6-2.5,ey-1,5,3,'#f4efe6');R(hx+s*6-.5+Math.round(Math.sin(FT.t/5)),ey,1.6,1.6,'#1a1010')}}
 else{for(const s of[-1,1]){R(hx+s*6-2.6,ey-1,5.2,3,'#f4efe6');R(hx+s*6-(s<0?.2:1.6),ey-1,1.8,3,'#1a1010');R(hx+s*6-2.6,ey+1.8,5.2,.8,S[0])}}
 poly([[hx-10,ey-4.4],[hx-2.5,ey-3.2],[hx-2.5,ey-1.6],[hx-10,ey-2.4]],browC);poly([[hx+10,ey-4.4],[hx+2.5,ey-3.2],[hx+2.5,ey-1.6],[hx+10,ey-2.4]],browC);
 R(hx-.8,ey-1,1.6,6,S[3]);poly([[hx-3,hy+6],[hx+3,hy+6],[hx+2,hy+7.5],[hx-2,hy+7.5]],S[0]);R(hx-2.6,hy+5,1.2,1,S[0]);R(hx+1.4,hy+5,1.2,1,S[0]);R(hx+1,hy+2,2,3,S[1]);
 const f=L.facial;
 if(f==='beard'){poly([[hx-12,hy+1],[hx-8,hy+12],[hx-3,hy+17],[hx+3,hy+17],[hx+8,hy+12],[hx+12,hy+1],[hx+9,hy+8],[hx+3,hy+10],[hx-3,hy+10],[hx-9,hy+8]],Hh[1]);ellC(hx-2,hy+13,5,3,Hh[2],hy+15)}
 if(f==='goatee'){R(hx-3.5,hy+11,7,5.5,Hh[1]);R(hx-2.5,hy+11,4,3,Hh[2])}
 if(f==='stubble')for(let i=0;i<22;i++){const a=i/21*Math.PI,px=hx+Math.cos(a)*9.5,py=hy+6+Math.sin(a)*8;R(px,py,1,1,S[0])}
 if(f==='mustache'||f==='beard'||f==='goatee'){poly([[hx-5.5,hy+9.2],[hx+5.5,hy+9.2],[hx+6,hy+10.6],[hx-6,hy+10.6]],Hh[1])}
 const my=hy+11.4;
 if(face==='hurt'){R(hx-3,my-.4,6,3.4,'#3a0f12');R(hx-3,my-.4,6,1,'#e8eef8')}
 else if(face==='grin'){R(hx-4.4,my-.6,8.8,2.6,'#3a0f12');R(hx-4,my-.6,8,1.4,'#e8eef8')}
 else{R(hx-4,my,8,1.4,'#5e2a26');R(hx-3,my+1.4,6,1,S[3])}
 const D=FACEDMG;if(D){for(const[sw,sx]of[[D.swA||0,-1],[D.swB||0,1]]){if(sw<14)continue;const k=Math.min(1,sw/100),ex=hx+sx*6,col=sw>60?'#6a3c78':sw>35?'#8a5a8a':S[0];
   ell(ex,ey-.6,2.8+k*2.6,2+k*2.4,col);ell(ex-sx*.6,ey-1.4,1.6+k*1.6,1+k*1.2,sw>35?'#a27aa8':S[1]);if(sw>60)R(ex-3,ey+.2,6,1,'#1a1010');else if(sw>35)R(ex-2,ey,4,1.2,'#1a1010')}
  const c=D.cut||0;if(c>6){const cx=hx+D.cutS*7,cy=ey-4.6;R(cx-2.4,cy,4.8,1.3,'#5a0812');R(cx-1.8,cy-.4,3.6,.8,'#c8243a');
   if(c>25){const L1=3+c/7;R(cx+D.cutS*.6-.6,cy+1,1.3,L1,'#a8142a');R(cx+D.cutS*.6-.3,cy+L1,1,1.4,'#7a0c1c')}
   if(c>55){R(cx-D.cutS*1.8-.5,cy+1,1.1,4+c/12,'#b01a30');R(hx+D.cutS*3,hy+8,1.2,3+c/20,'#9a1428')}
   if(c>80){R(cx-3,cy-1.2,6,1,'#e0405a')}}}
 else{if(L.fd>16)R(hx-10,hy+2,3,2,'#c24a5c');if(L.fd>34){ell(hx-6,ey,3.6,3,'#7a4a8a');R(hx-8.5,ey,5,1,'#1a1010')}}}
let FACEDMG=null;
function drawFrontFig(L,P,coach,fd){const S=ramp(L.skin),T=ramp(L.trunks),Tr=ramp(L.trim),Sh=ramp(L.shoes||'#2b2b35'),bx=P.bx,by=P.by,tb=coach==='ref'?ramp('#eeeef2'):coach&&coach.c?ramp(coach.c):coach?ramp('#3c3c4a'):S,LG=coach==='ref'?ramp('#22222a'):coach&&coach.kind==='suit'?ramp(coach.c):coach?ramp('#2c2c38'):S;
 const wy=-84+by,cy=-128+by,tw=coach?0:clamp(P.tw||0,-1,1),kL=1-.14*Math.max(0,tw)+.04*Math.max(0,-tw),kR=1-.14*Math.max(0,-tw)+.04*Math.max(0,tw),sh=-2.5*tw,X=d=>bx+sh+d*(d<0?kL:kR),XH=d=>bx*.5+sh*.6+d*(d<0?1-(1-kL)*.7:1-(1-kR)*.7),RR=(d0,y,d1,h,c)=>R(X(d0),y,X(d1)-X(d0),h,c);
 const B=coach&&coach.kind!=='track'?BUILDS.athletic:bk(L),TW=Math.max(1,B.ws*.93),lm=B.lm,lq=Math.sqrt(B.lm),SW=B.sh,WS=B.ws;
 // legs: athletic stance, feet wide, knees softly bent
 const legs=[];for(const s of[-1,1]){const lift=Math.max(0,Math.sin(P.walk+(s>0?Math.PI:0)))*4.5*(P.mv??0),rear=tw===0?(L.stance==='south'?s>0:s<0):(tw>0?s<0:s>0),bl=Math.abs(tw)>.2;
  legs.push({s,hip:{x:XH(s*11*Math.sqrt(WS)),y:wy+14},knee:{x:bx*.25+sh*.5+s*(bl?(rear?20:17):19),y:-44+by*.4-lift+(bl?(rear?-2:1):0)},ank:{x:sh*.3+s*(bl?(rear?20:15):(rear?19:17)),y:-9-lift+(bl?(rear?-4:2):-(rear?3:0))},rear})}
 legs.sort((p,q)=>p.rear?-1:1);for(const l of legs)ell(l.ank.x,l.ank.y+9,12,2.6,'rgba(0,0,0,.28)');
 for(const l of legs){const{s,hip,knee,ank}=l;
  shLimb(hip,knee,21*lm,15*lm,LG);ell(hip.x+s*2,hip.y+10,7*lm,9,s<0?LG[2]:LG[1]);
  shLimb(knee,ank,15*lq,9*lq,LG);ell(knee.x+s*1.2,knee.y+11,6.5*lq,8,s<0?LG[2]:LG[1]);if(!coach){ell(knee.x-1,knee.y,4,3,S[3]);ell(knee.x-2,knee.y+10,2,4,S[3])}
  R(ank.x-6,ank.y-8,12,6,'#efe9e0');R(ank.x+2,ank.y-8,4,6,'#cfc6b8');
  poly([[ank.x-7,ank.y-3],[ank.x+7,ank.y-3],[ank.x+9,ank.y+8],[ank.x-9,ank.y+8]],Sh[2]);R(ank.x-9,ank.y+6,18,2.4,Sh[0]);R(ank.x-6,ank.y-2,4,8,Sh[3]);for(let k=0;k<3;k++)R(ank.x-2,ank.y-1+k*3,4,1,'#ffffff')}
 // trunks: wide waistband, loose legs
 const a=21*TW,b2=28*TW;poly([[X(-a),wy-2],[X(a),wy-2],[X(b2),wy+22],[X(3),wy+25],[bx,wy+17],[X(-3),wy+25],[X(-b2),wy+22]],T[2]);
 poly([[X(8),wy-2],[X(a),wy-2],[X(b2),wy+22],[X(3),wy+25],[X(6),wy+8]],T[1]);poly([[X(-a+2),wy+1],[X(-a+8),wy+1],[X(-b2+10),wy+20],[X(-b2+4),wy+19]],T[3]);
 RR(-a,wy-5,a,7,Tr[2]);RR(-a,wy-5,a,1.5,Tr[3]);RR(8,wy-5,a,7,Tr[1]);RR(-b2,wy+6,-b2+3,15,Tr[2]);RR(b2-3,wy+6,b2,15,Tr[1]);RR(-.6,wy+7,0.6,9,T[0]);
 // torso: V taper, broad chest, lats
 const s0=30*SW,s1=27*Math.max(SW,(SW+WS)/2),s2=21*Math.max(1,WS*1.05),s3=19*WS;
 poly([[X(-s0),cy+2],[X(s0),cy+2],[X(s1),cy+18],[X(s2),cy+32],[X(s3),wy-3],[X(-s3),wy-3],[X(-s2),cy+32],[X(-s1),cy+18]],tb[2]);
 poly([[X(12),cy+2],[X(s0),cy+2],[X(s1),cy+18],[X(s2),cy+32],[X(s3),wy-3],[X(10),wy-3],[X(14),cy+20]],tb[1]);
 if(B.def>.5)poly([[X(-s0+2),cy+4],[X(-s0+7),cy+4],[X(-s2+2),cy+26],[X(-s2),cy+30]],tb[3]);
 if(!coach&&B.def<.5){for(const s of[-1,1]){const pc=s<0?S[2]:S[1];ell(X(s*11*SW),cy+20,10*SW,1.6,S[0]);ell(X(s*11*SW),cy+13,12.5*SW,8,pc)}ell(X(-15),cy+9,4,2,S[3]);
  const bw2=17*WS,bh=7+8*B.belly,by2=wy-12+(1-B.belly)*3;ell(X(0),wy-2,bw2*.92,1.6+2.2*B.belly,S[0]);ell(X(0)+.5,by2,bw2,bh,S[2]);ell(X(bw2*.5),by2+1,bw2*.55,bh*.92,S[1]);ell(X(-bw2*.42),by2-bh*.45,bw2*.28,bh*.22,S[3]);R(X(0)-.6,by2+bh*.1,1.4,2.2,S[0]);if(B.belly>.5)for(const s of[-1,1])ell(X(s*bw2*1.02),wy-6,2.6,5.5,s<0?S[2]:S[1])}
 else if(!coach){for(const s of[-1,1]){const pc=s<0?S[2]:S[1];ell(X(s*11*SW),cy+15,12.5*SW,3,S[0]);ell(X(s*11*SW),cy+10,12.5*SW,7.5,pc);if(s<0)ell(X(-14),cy+6,5,2.4,S[3])}
  RR(-.6,cy+3,0.6,16,S[0]);RR(-8,cy+21,8,19,S[1]);for(const r2 of[0,6,12])for(const s of[-1,1]){R(X(s<0?-7.5:1),cy+21.5+r2,6.5,5,s<0?S[2]:S[1]);if(s<0)RR(-7,cy+21.5+r2,-5,1,S[3])}
  RR(-.5,cy+21,0.5,19,S[0]);for(const s of[-1,1])poly([[X(s*14),cy+21],[X(s*17),cy+21],[X(s*13),wy-3],[X(s*11),wy-3]],S[0])}
 else if(coach&&coach.kind==='suit'){poly([[X(-8),cy-5],[X(8),cy-5],[X(0),cy+24]],'#f2f2f2');poly([[X(-2.2),cy-1],[X(2.2),cy-1],[X(3.4),cy+17],[X(0),cy+22],[X(-3.4),cy+17]],coach.tie||'#b3262e');ell(X(0),cy-1,2.6,1.8,coach.tie||'#b3262e');for(const s of[-1,1])poly([[X(s*8),cy-5],[X(s*14),cy+1],[X(s*4),cy+26],[X(s*2),cy+24]],s<0?tb[3]:tb[1]);ell(X(-13),cy+12,2.6,1.6,'#f2f2f2')}
 else if(coach&&coach.kind==='track'){RR(-.7,cy-2,.7,48,'#f2f2f2');ell(X(0),cy-5,10,3.2,tb[3]);for(const s of[-1,1])poly([[X(s*22),cy+2],[X(s*25),cy+2],[X(s*24),cy+46],[X(s*21),cy+46]],'#f2f2f2');ell(X(-12),cy+12,3,3,'#f2f2f2')}
 else if(coach==='ref'){RR(-.5,cy+4,.5,40,'#c9c9d2');for(const k of[10,20,30])ell(X(0),cy+k,1.2,1.2,'#9a9aa6');poly([[X(-7),cy-4],[X(0),cy],[X(-7),cy+4]],'#15151c');poly([[X(7),cy-4],[X(0),cy],[X(7),cy+4]],'#15151c');ell(X(-14),cy+12,4,3,'#15151c')}
 else{RR(-2,cy+4,2,30,'#f1b72c');ell(X(12),cy+9,2,2,'#d0d0dc');RR(-6,cy+2,6,2,'#2a2a36')}
 // traps + delts
 for(const s of[-1,1]){poly([[X(s*6),cy-10],[X(s*24*SW),cy-1],[X(s*24*SW),cy+4],[X(s*6),cy+3]],s<0?tb[2]:tb[1]);ell(X(s*28*SW),cy+7,10.5*lm,10*lm,s<0?tb[2]:tb[1]);if(B.def>.3)ell(X(s*28*SW)-3,cy+3,4.5,3.5,tb[3])}
 fHead({...L,fd},bx+sh*1.2+P.hx,-153+by+P.hy,P.face,coach);
 const arms=[['L',-1,P.gL],['R',1,P.gR]].sort((a,b)=>a[2].s-b[2].s);
 for(const[k,s,G]of arms){const far=s<0?Math.max(0,tw):Math.max(0,-tw),Sh2={x:X(s*28*SW),y:cy+8-2*far},gx=G.x*1.15+bx*.6,gy=G.y-3+by,ext=clamp((G.s-1)/.9,0,1),hook=Math.abs(gx-bx)>34&&gy<cy;let El={x:bx+s*(P.guard?20:25)+(gx-bx)*.15,y:Math.max(gy+16,cy+32)-(G.s-1)*16};
  if(G.el)El={x:G.el.x+bx*.6,y:G.el.y+by};else if(hook)El={x:Sh2.x+s*6,y:Sh2.y+2};else if(ext>.05)El={x:lerp(El.x,lerp(Sh2.x,gx,.5)+s*7,ext),y:lerp(El.y,lerp(Sh2.y,gy,.5)+8,ext)};
  shLimb(Sh2,El,15*lm,12*lm,tb);if(!coach&&B.def>.3)ell(Sh2.x+(El.x-Sh2.x)*.45,Sh2.y+(El.y-Sh2.y)*.45,6*lm,6,s<0?S[3]:S[2]);
  shLimb(El,{x:gx,y:gy+9*G.s},12.5*lq,10*G.s*lq,coach&&coach.kind?tb:S);fGlove({x:gx,y:gy,s:G.s*1.12},L.gloves,P.target===k,s,ext)}}
function drawDownFront(L,s){const S=ramp(L.skin),T=ramp(L.trunks);ell(0,0,40,5,'rgba(0,0,0,.3)');
 shLimb({x:6,y:-7},{x:34,y:-6},11,8,S);shLimb({x:6,y:-3},{x:32,y:-1},11,8,S);R(31,-12,8,13,'#2b2b35');
 poly([[-16,-14],[8,-15],[10,-1],[-16,0]],T[2]);R(-16,-14,5,14,ramp(L.trim)[2]);
 poly([[-40,-12],[-15,-15],[-15,0],[-40,-1]],S[2]);R(-40,-4,25,3,S[1]);R(-30,-12,10,2,S[3]);
 ell(-48,-8,9,8,S[2]);if(L.hair!=='bald')ellC(-50,-8,9.5,8.5,ramp(L.hc)[1],0,-20);for(const[a,b]of[[-46,-10],[-45,-9],[-44,-10],[-46,-8],[-44,-8]])R(a,b,1,1,'#2a1414');
 fGlove({x:-30,y:-20,s:.8},L.gloves,false,-1);fGlove({x:-18,y:-2,s:.8},L.gloves,false,1)}

/* ---------- back view (your boxer) ---------- */
function backHead(L,hx,hy,nx=hx,ny=hy+27){backHead0(L,hx,hy,nx,ny);if(L.hg)hgBack(L,hx,hy)}
function backHead0(L,hx,hy,nx,ny){const S=ramp(L.skin),Hh=ramp(L.hc),hs=L.hair;
 // thick neck that flares into the traps
 const mx=(hx+nx)/2,my=(hy+ny)/2+6;poly([[hx-10,hy+4],[hx+10,hy+4],[mx+12,my],[nx+21,ny+2],[nx-21,ny+2],[mx-12,my]],S[2]);poly([[hx+4,hy+4],[hx+10,hy+4],[mx+12,my],[nx+21,ny+2],[nx+8,ny+2]],S[1]);
R(mx-.6,my-6,1.2,12,S[1]);R(hx-8,hy+9,3,12,S[3]);
 const ears=()=>{for(const s of[-1,1]){ell(hx+s*12.8,hy+3,2,4.2,s<0?S[2]:S[1]);R(hx+s*13.4-.5,hy+1,1,4,s<0?S[1]:S[0])}};
 if(hs==='afro'){ears();ell(hx,hy-6,22,19,Hh[1]);ell(hx-4,hy-9,15,12,Hh[2]);for(let i=0;i<22;i++){const a=i/22*Math.PI*2;R(hx+Math.cos(a)*20.5-1,hy-6+Math.sin(a)*17.5-1,2.4,2.4,Hh[1])}for(const[a2,b2]of[[-10,-16],[-15,-7],[-6,-20],[3,-19],[-9,-2],[6,-12]])R(hx+a2,hy+b2,2,1.4,Hh[3]);ellC(hx,hy+4,10,12,S[2],hy+16,hy+11);return}
 ell(hx,hy-1,13.5,14,S[2]);ellC(hx+4,hy-1,9.5,13,S[1],hy+14,hy-14);
 const cap=(bot,c1,c2)=>{ellC(hx,hy-1.5,14.2,14.6,c1,hy+bot);ellC(hx-2,hy-3,11,12,c2,hy+bot-2);ellC(hx+5,hy-2,8.6,12.5,c1,hy+bot-1,hy-11)};
 if(hs==='bald'){ell(hx-4,hy-8,5,3.4,S[3]);R(hx-6,hy-10,3,1.4,S[4]);R(hx-9,hy+8,18,1,S[1])}
 else if(hs==='buzz'){cap(8,Hh[1],Hh[1]);ellC(hx-2,hy-3,10,11,Hh[2],hy+5);const D=[[-8,-9],[-3,-11],[3,-10],[7,-6],[-6,-3],[0,-5],[5,0],[-9,2],[-2,1],[8,4],[-5,6],[2,6]];for(const[a2,b2]of D)R(hx+a2,hy+b2,1,1,Hh[3]);for(let x=-11;x<=11;x+=2)R(hx+x,hy+8,1,1,Hh[1])}
 else if(hs==='short'){cap(9,Hh[1],Hh[2]);ell(hx-5,hy-9,4.5,2,Hh[3]);for(const x of[-10,-6,-2,2,6])R(hx+x,hy+8,2.4,1.6,Hh[1]);R(hx+3,hy-7,1,10,Hh[0]);R(hx-4,hy-2,1,8,Hh[1])}
 else if(hs==='curly'){cap(8,Hh[0],Hh[1]);for(const[a2,b2]of[[-10,-8],[-5,-12],[1,-13],[7,-11],[11,-5],[-12,-1],[12,2],[-7,-3],[0,-6],[6,-3],[-9,5],[-3,4],[4,5],[10,6],[-5,-8],[4,-8]]){ell(hx+a2,hy+b2,3.6,3.6,Hh[1]);ell(hx+a2-1,hy+b2-1,1.8,1.8,Hh[2]);R(hx+a2-2,hy+b2-2,1,1,Hh[3])}}
 else if(hs==='braids'){cap(8,Hh[0],Hh[0]);for(let i=-9;i<=9;i+=4.5){R(hx+i-1.2,hy-13,2.4,22,Hh[1]);for(let y=-12;y<8;y+=3)R(hx+i-.6,hy+y,1.4,1.4,Hh[2])}for(let i=-8;i<=8;i+=4)R(hx+i-1,hy+8,2,7,Hh[1])}
 else if(hs==='mohawk'){for(let y=-10;y<8;y+=3){R(hx-9,hy+y,1,1,S[1]);R(hx+8,hy+y,1,1,S[0])}poly([[hx-5,hy-13],[hx-4,hy-19],[hx+4,hy-19],[hx+5,hy-13],[hx+4.5,hy+9],[hx-4.5,hy+9]],Hh[1]);R(hx-2,hy-17,2.4,25,Hh[2]);for(let y=-18;y<6;y+=4)R(hx+2.5,hy+y,1.4,2,Hh[0])}
 else if(hs==='pony'){cap(8,Hh[1],Hh[2]);ell(hx-5,hy-9,4,2,Hh[3]);ell(hx,hy-1,3.6,2.6,Hh[0]);poly([[hx-4,hy+1],[hx+4,hy+1],[hx+3.5,hy+22],[hx,hy+26],[hx-3.5,hy+22]],Hh[1]);R(hx-1.2,hy+2,1.6,20,Hh[2])}
 else if(hs==='fade'){cap(3,Hh[1],Hh[2]);for(let y=3;y<9;y+=1.5)for(let x=-11;x<=11;x+=2)if((x+y*2)%3<1.4)R(hx+x,hy+y,1,1,Hh[0]);ell(hx-5,hy-9,4.5,2,Hh[3])}
 else if(hs==='caesar'||hs==='sidepart'||hs==='receding'){cap(8,Hh[1],Hh[2]);ell(hx-5,hy-9,4.5,2,Hh[3]);for(let x=-10;x<=10;x+=2)R(hx+x,hy+7,1.4,1.4,Hh[1])}
 else if(hs==='waves'){cap(8,Hh[1],Hh[1]);for(let r=0;r<7;r++)for(let i=-10+r%2*2;i<10;i+=4)R(hx+i,hy-13+r*3+Math.abs(i)*.08,2.6,.9,Hh[3])}
 else if(hs==='flattop'||hs==='hightop'){const H=hs==='flattop'?9:16;cap(5,Hh[1],Hh[2]);poly([[hx-12,hy-10],[hx-11,hy-10-H],[hx+11,hy-10-H],[hx+12,hy-10]],Hh[1]);R(hx-10,hy-10-H,8,H-1,Hh[2]);R(hx-11,hy-10-H,22,1.5,Hh[3]);R(hx+8,hy-9-H,2,H,Hh[0])}
 else if(hs==='cornrows'){cap(9,Hh[1],Hh[1]);for(let i=-9;i<=9;i+=3.6)R(hx+i,hy-14,.9,22,S[3]);for(let i=-7.2;i<=9;i+=3.6)for(let y=-13;y<8;y+=2.4)R(hx+i-1.8,hy+y,1.2,.9,Hh[3]);for(let i=-7.2;i<=7.2;i+=3.6)R(hx+i-1,hy+8,2,5,Hh[1])}
 else if(hs==='dreads'||hs==='locs'){cap(8,Hh[1],Hh[1]);const L2=hs==='locs'?30:16;for(let i=-12;i<=12;i+=3.2){R(hx+i-1.3,hy-12,2.6,L2-Math.abs(i)*.3,Hh[1]);for(let y=-10;y<L2-14;y+=3.5)R(hx+i-.7,hy+y,1.4,1.1,Hh[2]);R(hx+i-1.3,hy-12+L2-Math.abs(i)*.3,2.6,1,Hh[0])}}
 else if(hs==='twists'){cap(8,Hh[0],Hh[0]);for(let r=0;r<6;r++)for(let i=-10+r%2*2;i<=10;i+=4){ell(hx+i,hy-12+r*3.6,1.9,2.6,Hh[1]);R(hx+i-1,hy-14+r*3.6,1,1,Hh[3])}}
 else if(hs==='spiky'){cap(7,Hh[1],Hh[2]);for(let i=-10;i<=10;i+=4)poly([[hx+i-3,hy-11],[hx+i+(i<0?-2:i>0?2:0),hy-21+Math.abs(i)*.3],[hx+i+3,hy-11]],Hh[1])}
 else if(hs==='slick'){cap(9,Hh[1],Hh[2]);for(const i of[-7,-3,1,5,9])poly([[hx+i,hy-13],[hx+i+1,hy-13],[hx+i*.6+1,hy+8],[hx+i*.6,hy+8]],Hh[3])}
 else if(hs==='undercut'||hs==='manbun'){cap(-2,Hh[1],Hh[2]);for(let y=-1;y<9;y+=1.6)for(let x=-11;x<=11;x+=2)if((x+y)%3<1.2)R(hx+x,hy+y,1,1,Hh[0]);if(hs==='manbun'){ell(hx,hy-9,6,5.5,Hh[1]);ell(hx-1.5,hy-10.5,3.4,2.6,Hh[2]);R(hx-4.5,hy-4.5,9,1.6,Hh[0])}}
 else if(hs==='mullet'){cap(9,Hh[1],Hh[2]);ell(hx-5,hy-9,4.5,2,Hh[3]);poly([[hx-11,hy+4],[hx+11,hy+4],[hx+12,hy+20],[hx+6,hy+24],[hx-6,hy+24],[hx-12,hy+20]],Hh[1]);for(const i of[-8,-3,3,8])R(hx+i,hy+10,1,12,Hh[0])}
 else if(hs==='long'){cap(9,Hh[1],Hh[2]);poly([[hx-14,hy-4],[hx+14,hy-4],[hx+16,hy+16],[hx+12,hy+26],[hx-12,hy+26],[hx-16,hy+16]],Hh[1]);R(hx-.5,hy-14,1,10,Hh[0]);for(const i of[-10,-5,0,5,10])R(hx+i,hy+6,1.2,18,Hh[0]);ell(hx-5,hy-9,4.5,2,Hh[3])}
 else if(hs==='frohawk'){for(let y=-10;y<8;y+=3){R(hx-9,hy+y,1,1,S[1]);R(hx+8,hy+y,1,1,S[0])}for(let y=-17;y<8;y+=3.6)for(const a of[-3,0,3]){ell(hx+a,hy+y,3,3,Hh[1]);R(hx+a-1,hy+y-1,1,1,Hh[3])}}
 else cap(9,Hh[1],Hh[2]);
 ears()}
function drawBackFig(L,P){const S=ramp(L.skin),T=ramp(L.trunks),Tr=ramp(L.trim),Sh=ramp(L.shoes||'#2b2b35'),bx=P.bx,by=P.by,cy=-128+by,wy=-84+by;
 const tw=clamp(-(P.rot||0),-1,1),kL=1-.16*Math.max(0,tw)+.04*Math.max(0,-tw),kR=1-.16*Math.max(0,-tw)+.04*Math.max(0,tw),sh=-3*tw,X=d=>bx+sh+d*(d<0?kL:kR),XH=d=>bx*.5+sh*.6+d*(d<0?1-(1-kL)*.7:1-(1-kR)*.7),RR=(d0,y,d1,h,c)=>R(X(d0),y,X(d1)-X(d0),h,c);
 const B=bk(L),TW=Math.max(1,B.ws*.93),lm=B.lm,lq=Math.sqrt(B.lm),SW=B.sh,WS=B.ws;
 // legs from behind: calves, backs of knees, shoe heels
 const legs=[-1,1].map(s=>{const lead=tw>=0?s<0:s>0;return{s,lead}}).sort((p,q)=>p.lead?-1:1);
 for(const{s,lead}of legs){const lift=Math.max(0,Math.sin((P.walk||0)+(s>0?Math.PI:0)))*5*(P.mv||0),hip={x:XH(s*11*Math.sqrt(WS)),y:wy+14},knee={x:bx*.25+sh*.5+s*(lead?17:21),y:-44+by*.4-(lead?3:0)-lift*.6},ank={x:sh*.3+s*(lead?15:21),y:-9-(lead?5:0)-lift};
  ell(ank.x,ank.y+9,12,2.6,'rgba(0,0,0,.28)');shLimb(hip,knee,22*lm,16*lm,S);shLimb(knee,ank,16*lq,10*lq,S);
  ell(knee.x+s*1,knee.y+13,8*lq,10,s<0?S[2]:S[1]);ell(knee.x+s*3,knee.y+11,3,7,S[3]);R(knee.x-5,knee.y-1,10,1.4,S[0]);R(knee.x-1,knee.y-5,2,4,S[1]);
  R(ank.x-6,ank.y-8,12,6,'#efe9e0');poly([[ank.x-8,ank.y-3],[ank.x+8,ank.y-3],[ank.x+9,ank.y+8],[ank.x-9,ank.y+8]],Sh[2]);R(ank.x-9,ank.y+5,18,3,Sh[0]);R(ank.x-4,ank.y-3,8,5,Sh[1]);R(ank.x-2,ank.y-3,4,5,Sh[3])}
 const a=22*TW,b2=29*TW;poly([[X(-a),wy-2],[X(a),wy-2],[X(b2),wy+22],[X(2),wy+25],[X(0),wy+18],[X(-2),wy+25],[X(-b2),wy+22]],T[2]);poly([[X(8),wy-2],[X(a),wy-2],[X(b2),wy+22],[X(2),wy+25],[X(5),wy+8]],T[1]);
 RR(-a,wy-5,a,7,Tr[2]);RR(-a,wy-5,a,1.5,Tr[3]);RR(9,wy-5,a,7,Tr[1]);R(X(0)-.6,wy+3,1.2,15,T[0]);RR(-b2,wy+6,-b2+3,15,Tr[2]);RR(b2-3,wy+6,b2,15,Tr[1]);
 // arm geometry. Shoulders turn with the punch; a guard forearm is hidden in front of the body.
 const SP=s2=>{const fw=s2<0?tw:-tw;return{x:X(s2*29*SW),y:cy+7-3*Math.max(0,fw)+1*Math.max(0,-fw)}};
 const arms=[['L',-1,P.gL],['R',1,P.gR]].map(([k,s,G])=>{const gk=clamp((G.s-.62)/.38,0,1),gx=G.x+bx*.4+s*9*gk,gy=G.y-2*gk+by,Sh2=SP(s),pun=!!(P.act&&P.act.side===s&&(P.act.ex>0||P.act.w>0));
  let El={x:X(s*30)+(gx-bx)*.1,y:cy+36-(G.y<-150?5:0)};if(G.el)El={x:G.el.x+bx*.4,y:G.el.y+by};
  if(pun){const t=P.act.type,ex=P.act.ex;
   if(t==='hook')El={x:Sh2.x+s*(10-4*ex)+(gx-Sh2.x)*.25,y:Sh2.y-2-6*ex};
   else if(t==='upper')El={x:gx+s*7,y:Math.max(gy+24,Sh2.y+14)};
   else El={x:lerp(Sh2.x,gx,.5)+s*7*(1-ex*.5),y:lerp(Sh2.y,gy,.5)+5};}
  const d=Math.hypot(gx-El.x,gy-El.y)||1;return{s,G,gx,gy,Sh2,El,pun,far:G.s<.85,dx:(El.x-gx)/d,dy:(El.y-gy)/d}});
 const glove=a=>L.run?(ell(a.gx,a.gy+2,6.5,6.5,S[0]),ell(a.gx,a.gy+1,5.5,5.5,S[1]),ell(a.gx-1.5,a.gy-1,2.2,2,S[3])):gloveBack(a.gx,a.gy,a.G.s*1.05,L.gloves,a.s,a.pun?a.dx:0,a.pun?a.dy:1,a.far);
 for(const a of arms)if(!a.pun){shLimb(a.El,{x:a.gx,y:a.gy+8*a.G.s},13*lq,10*a.G.s*lq,S);glove(a)}
 for(const a of arms)if(a.pun){const wr={x:a.gx+a.dx*a.G.s*14,y:a.gy+a.dy*a.G.s*14};if(!a.far)glove(a);shLimb(a.Sh2,a.El,19*lm,15*lm,S);shLimb(a.El,wr,14*lq,11*Math.max(.8,a.G.s)*lq,S);ell(lerp(a.El.x,wr.x,.3),lerp(a.El.y,wr.y,.3)-2,4,3,S[3]);if(a.far)glove(a)}
 // back: V taper, lats, shoulder blades, spine groove in the lower back
 const s0=32*SW,s1=31*Math.max(SW,(SW+WS)/2),s2=26*Math.max(1,WS*1.08),s3=23*WS;
 poly([[X(-s0),cy+1],[X(s0),cy+1],[X(s1),cy+16],[X(s2),cy+32],[X(s3),wy-3],[X(-s3),wy-3],[X(-s2),cy+32],[X(-s1),cy+16]],S[2]);
 poly([[X(s0-10),cy+1],[X(s0),cy+1],[X(s1),cy+16],[X(s2),cy+32],[X(s3),wy-3],[X(s3-6),wy-3],[X(s2-5),cy+22]],S[1]);
 if(B.def>.5){poly([[X(-30),cy+5],[X(-26),cy+5],[X(-23),cy+28],[X(-25),cy+31]],S[3]);
 for(const s of[-1,1]){const lit=s<0;
  if(lit)poly([[X(s*8),cy+7],[X(s*21),cy+4],[X(s*19),cy+15],[X(s*12),cy+25]],S[3]);
  poly([[X(s*22),cy+22],[X(s*25),cy+20],[X(s*20),wy-4],[X(s*17),wy-4]],lit?S[1]:S[0])}
 R(X(0)-.8,cy+20,1.6,wy-cy-22,S[1]);for(const s of[-1,1])ell(X(s*5),wy-12,3.6*(s<0?kL:kR),10,s<0?S[3]:S[2])}
 else{ell(X(-10),cy+10,9,6,S[3]);R(X(0)-.6,cy+14,1.2,wy-cy-30,S[1]);for(const s of[-1,1])ell(X(s*(s3-2)),wy-8,3+4*B.belly,7,s<0?S[1]:S[0]);if(B.belly>.5)R(X(-s3+6),wy-15,(s3-6)*2*(X(1)-X(0)),1.4,S[1])}
 // running singlet over the back, with a race bib
 if(L.run){const H=ramp(L.shirt||'#f2f2f2');poly([[X(-s0+9),cy+1],[X(-9),cy-4],[X(9),cy-4],[X(s0-9),cy+1],[X(s1-4),cy+16],[X(s2),cy+32],[X(s3+1),wy+1],[X(-s3-1),wy+1],[X(-s2),cy+32],[X(-s1+4),cy+16]],H[2]);poly([[X(s0-16),cy+1],[X(s0-9),cy+1],[X(s1-4),cy+16],[X(s2),cy+32],[X(s3+1),wy+1],[X(s3-5),wy+1],[X(s2-6),cy+22]],H[1]);
  for(const s of[-1,1])poly([[X(s*9),cy-4],[X(s*16),cy-6],[X(s*(s0-9)),cy+1],[X(s*(s0-14)),cy+4]],H[3]);R(X(-s3-1),wy-3,X(s3+1)-X(-s3-1),2,H[0]);
  const bw=Math.round(16*TW);R(X(0)-bw/2-1,cy+13,bw+2,14,'#000');R(X(0)-bw/2,cy+14,bw,12,'#fbfbf4');R(X(0)-bw/2,cy+14,bw,2,L.trim||'#c4323d');R(X(0)-4,cy+18,8,6,'#1a1a22');R(X(0)-3,cy+19,2,4,'#fbfbf4');R(X(0)+1,cy+19,2,4,'#fbfbf4')}
 // traps rising into the neck, then the shoulders
 for(const s of[-1,1]){poly([[X(s*1),cy-11],[X(s*8),cy-13],[X(s*26*SW),cy-2],[X(s*25*SW),cy+6],[X(s*1),cy+10]],s<0?S[3]:S[2]);if(s>0)poly([[X(16),cy-3],[X(25),cy-1],[X(24),cy+6],[X(17),cy+6]],S[1]);{const q=SP(s);ell(q.x,q.y,12.5*lm,12*lm,s<0?S[2]:S[1]);if(B.def>.3)ell(q.x-3,q.y-5,5.5,4,S[3])}}
 R(X(0)-.6,cy-4,1.2,12,S[1]);
 // triceps: upper arms hang from the shoulders down to the elbows at the sides
 for(const a of arms)if(!a.pun){shLimb(a.Sh2,a.El,20*lm,15*lm,S);ell(a.Sh2.x+(a.El.x-a.Sh2.x)*.5+a.s*2,a.Sh2.y+(a.El.y-a.Sh2.y)*.5,6*lm,9,a.s<0?S[3]:S[1]);R(a.El.x-4,a.El.y-1,8,2,S[0])}

 backHead(L,bx+sh+P.hx,-150+by+P.hy,X(0),cy-4)}

function bpose(e,o){let bx=0,by=0,hx=-2,hy=0,rot=e.state==='down'||e.state==='getup'?0:-.5,act=null;const M=e.d&&e.d.look&&e.d.look.stance==='south'?-1:1;let gL={x:-9,y:-153,s:.9},gR={x:15,y:-141,s:1.04};
 if(e.d&&e.d.look&&e.d.look.run){const w=e.walk||0,k=Math.min(1,(e.vmx||0)*1.2),sw=Math.sin(w);return{bx:0,by:Math.round(Math.abs(Math.cos(w))*3*k),hx:-2,hy:0,rot:0,act:null,gL:{x:-31,y:-90-sw*13*k,s:.72,el:{x:-40,y:-108+sw*5*k}},gR:{x:31,y:-90+sw*13*k,s:.72,el:{x:40,y:-108-sw*5*k}},walk:w,mv:k}}
 if(e.st<25&&e.state!=='punch'&&FT.mode==='fight'){gL={x:-16,y:-126,s:1};gR={x:16,y:-126,s:1}}
 if(e.guard){gL={x:-8,y:-156,s:1.06};gR={x:8,y:-156,s:1.06};by=3}
 if(e.state==='idle'&&!e.guard)by+=Math.round((Math.sin(FT.t*.17+e.seed)+1)*.9);
 if(e.state==='punch'&&e.pn&&o){const n=e.pn,ext=n.ph==='w'?-.3*(n.t/n.w):n.ph==='a'?1:Math.max(0,1-n.t/n.r),ex=Math.max(0,ext),w=-Math.min(0,ext)/.3;
  const me=proj(e.x,lat(e),0);me.x+=NEARDX;me.y+=NDY;const sc=me.s*e.d.k*SPK*NK,tp=proj(dX(o),lat(o),(n.body?100:146)*SPK*o.d.k),reach=PT[n.type].reach+e.d.rb+2,f=clamp(reach/Math.max(1,o.x-e.x),.7,1);
  const tx=M*lerp(0,(tp.x-me.x)/sc,f),ty=lerp(-140,(tp.y-me.y)/sc,f),ts=.62;
  if(n.type==='jab'){gL={x:lerp(-9,tx-4,ex)-w*3,y:lerp(-153,ty,ex)+w*4,s:lerp(.9,ts,ex)}}
  else if(n.type==='cross'){gR={x:lerp(15,tx+4,ex)+w*5,y:lerp(-141,ty,ex)+w*6,s:lerp(1.04,ts,ex)};bx=-4*ex+w*3}
  else if(n.type==='hook'){gL=ext<0?{x:-13-w*26,y:-146+w*4,s:1}:{x:lerp(-40,tx-3,ex),y:lerp(-142,ty,ex)-8*Math.sin(Math.PI*ex),s:lerp(1,ts,ex)};bx=4*ex-w*3}
  else if(n.type==='upper'){gR=ext<0?{x:13+w*4,y:-146+w*30,s:1}:{x:lerp(17,tx+2,ex),y:lerp(-116,ty,ex),s:lerp(1,ts,ex)};by+=ext<0?w*6:6*(1-ex)}
  else{gR=ext<0?{x:13+w*18,y:-146-w*22,s:1.1}:{x:lerp(31,tx+2,ex),y:lerp(-168,ty,ex),s:lerp(1.1,ts,ex)};bx=ext<0?w*4:-6*ex}
  if(n.body)by+=4*ex;const side=(n.type==='jab'||n.type==='hook')?-1:1;act={side,type:n.type,ex,w};rot+=side*(n.type==='jab'?.45:1)*(ex-w*.5);hx-=side*(ex-w*.5)*3}
 if(e.state==='slip'){const s=Math.sin(Math.PI*Math.min(1,e.slipT/18));bx+=-12*s;by+=9*s;hx-=3*s}
 if(e.state==='hurt'){const s=Math.sin(e.hurtT*1.3)*4;bx+=s;hy-=3;gL={x:-17,y:-126,s:1};gR={x:17,y:-126,s:1}}
 if(e.flinch>0){hx+=Math.sin(e.flinch*2)*2}
 if(e.state==='down')by+=Math.min(170,e.t*5);
 if(e.state==='getup')by+=Math.round(30*(1-e.t/40));
 if(M<0){const t2=gL;gL={...gR,x:-gR.x};gR={...t2,x:-t2.x};bx=-bx;hx=-hx;rot=-rot;if(act)act={...act,side:-act.side}}
 const mvA=clamp(Math.hypot(e.vmx||0,e.vmz||0),0,1),wk=e.walk||0;if(e.state==='idle'||e.state==='punch')by+=Math.abs(Math.sin(wk))*2.2*mvA;
 return{bx,by,hx,hy,gL,gR,rot,act,walk:wk,mv:mvA}}

/* ---------- scene ---------- */
function blit(g,c,ox,oy,dx,dy){g.drawImage(c,Math.round(dx-ox),Math.round(dy-oy))}
function drawFar(g,e,o,opt={}){const p=proj(dX(e),lat(e),0),s=p.s*e.d.k*SPK,c=SPR.f,cg=sprCtx(c);cg.clearRect(0,0,c.width,c.height);

 if(e.state==='down'){setView(cg,s,130,200);drawDownFront(e.d.look,s);finishSprite(c,false);setView(g,1,0,0);blit(g,c,130,200,p.x,p.y);return}
 const P=fpose(e,opt);if(opt.target)P.target=opt.target;
 if(opt.touch!=null&&opt.tm){const k=opt.touch,tx=(opt.tm.x-p.x)/s/1.15,ty=(opt.tm.y-p.y)/s+2;P.gL={x:lerp(-11,tx,k),y:lerp(-129,ty,k),s:lerp(1,1.2,Math.min(1,k))}}
 if(e.state==='punch'&&e.pn&&o){const hp=hitPt(o,e.pn.body),tx=(hp.x-p.x)/s/1.15,ty=(hp.y-p.y)/s+4;for(const k of['gL','gR']){const G=P[k],q=clamp((G.s-1)/.9,0,1)*.8;if(q>0)P[k]={x:lerp(G.x,tx,q),y:lerp(G.y,Math.max(-150,ty),q),s:G.s}}}
 setView(g,1,0,0);const sh=Math.max(1,Math.round(26*s));g.fillStyle='rgba(10,14,30,.28)';g.fillRect(Math.round(p.x-sh),Math.round(p.y-2*s),sh*2,Math.max(2,Math.round(5*s)));
 setView(cg,s,130,236);FACEDMG=e;drawFrontFig(e.d.look,P,!!e.d.coach,e.fd||0);FACEDMG=null;finishSprite(c,e.hitF>4);setView(g,1,0,0);blit(g,c,130,236,p.x,p.y);FT.fb={x:p.x,y:p.y}}
function drawNear(g,e,o,opt={}){const p=proj(e.x,lat(e),0),s=p.s*e.d.k*SPK*NK,c=SPR.b,cg=sprCtx(c);cg.clearRect(0,0,c.width,c.height);
 const P=bpose(e,o);if(opt.touch!=null&&opt.tm){const k=opt.touch,mx=p.x+NEARDX,tx=(opt.tm.x-mx)/s,ty=(opt.tm.y-p.y-NDY)/s;P.gR={x:lerp(13,tx,k),y:lerp(-146,ty,k),s:lerp(1,.8,Math.min(1,k))};P.act={side:1,type:'cross',ex:Math.min(1,k),w:0};P.rot=.35*k}
 const sink=e.state==='down'?48:e.state==='getup'?24:0;if(e.state==='down'){P.hy+=8;P.hx=-6;P.gL={x:-34,y:-112,s:1};P.gR={x:34,y:-112,s:1}}else if(e.state==='getup'){P.gL={x:-22,y:-128,s:1};P.gR={x:22,y:-128,s:1}}if(opt.cheer){P.gL={x:-36,y:-176,s:1,el:{x:-45,y:-148}};P.gR={x:36,y:-176,s:1,el:{x:45,y:-148}}}if(opt.wait){P.gL={x:-28,y:-102,s:1};P.gR={x:28,y:-103,s:1};P.by+=1+Math.round(Math.sin((FT.t||0)/14))}if(opt.sad){P.gL={x:-16,y:-118,s:1};P.gR={x:16,y:-118,s:1};P.by+=6}
 setView(cg,s,190,320);drawBackFig(e.d.look,P);finishSprite(c,e.hitF>4);setView(g,1,0,0);
 if(e.state==='down'||(opt.sad&&FT.ending)){g.globalAlpha=.85}blit(g,c,190,320,p.x+NEARDX,p.y+NDY+Math.round(sink*s));g.globalAlpha=1}
function drawScene(g,A,B,opt={}){NEARE=A;if(A&&B&&opt.a&&opt.a.touch!=null){const pa=hitPt(A,false),pb=hitPt(B,false),tm={x:lerp(pa.x,pb.x,.6)+4,y:lerp(pa.y,pb.y,.6)+14};opt.a.tm=opt.b.tm=tm}setView(g,1,0,0);drawFloor(g);drawVenue(g);drawRopes(g,'far');
 FT.fb=null;if(B&&!(opt.b&&opt.b.hide))drawFar(g,B,A,opt.b||{});if(opt.pre)opt.pre(g);if(A)drawNear(g,A,B,opt.a||{});if(A&&B&&FT.fb&&FT.on){g.globalAlpha=FT.mode==='fight'&&!FT.walk?.56:.34;blit(g,SPR.f,130,236,FT.fb.x,FT.fb.y);g.globalAlpha=1}
 setView(g,1,0,0);drawRopes(g,'near')}
let NEARDX=-46,CSD=1,NDY=-26;const NK=1;
/* camera shoulder: orthodox fighters are seen over the right shoulder (fighter on the right, the jab comes from the near side); southpaws over the left */
function camSideSet(){const e=NEARE||F1,south=!!(e&&e.d&&e.d.look&&e.d.look.stance==='south');CSD=south?1:-1;NEARDX=south?-46:36;NDY=FT.mode==='fight'&&!FT.walk?-12:-26;CAM.sx=south||FT.mode!=='fight'?0:-58}const ndx=b=>b&&b===NEARE?NEARDX:0;let NEARE=null;
const DK=.6,dX=e=>NEARE&&e!==NEARE?NEARE.x+(e.x-NEARE.x)*DK:e.x;
function hitPt(b,body){if(b&&b===NEARE){const q=proj(b.x,lat(b),0),sc=q.s*b.d.k*SPK*NK;return{x:q.x+NEARDX,y:q.y+NDY-(body?96:146)*sc}}const p=proj(dX(b),lat(b),(body?100:146)*SPK*b.d.k);return{x:p.x+ndx(b),y:p.y}}
function floorPt(b){const p=proj(dX(b),lat(b),0);return{x:p.x+ndx(b),y:p.y}}

/* ================= portrait sprites (menus) ================= */
const O={state:'idle'};
function drawGlove(gx,gy,s,c,gl){const rx=9.5*s,ry=10.5*s;ell(gx,gy,rx+1.3,ry+1.3,OUT);ell(gx,gy,rx,ry,shade(c,.62));ell(gx-rx*.12,gy-ry*.12,rx*.86,ry*.84,c);
 ell(gx-rx*.4,gy-ry*.42,rx*.28,ry*.22,tint(c,.5));ell(gx+rx*.58,gy+ry*.05,rx*.28,ry*.42,shade(c,.8));R(gx-rx*.8,gy+ry*.5,rx*1.6,ry*.42,'#e6e0d4');R(gx-rx*.8,gy+ry*.5,rx*1.6,Math.max(1,ry*.12),'#ffffff')}
function arm(a,b,c,w){ln(a.x,a.y,b.x,b.y,w+2.2,OUT);ln(a.x,a.y,b.x,b.y,w,c);ln(a.x-w*.15,a.y-w*.15,b.x-w*.15,b.y-w*.15,Math.max(1.2,w*.28),tint(c,.18))}
function headF(L,hx,hy,k,m){const w=26*k,h=30*k,sk=L.skin,sd=shade(sk,.8),hc=L.hc,cap=t=>rr(hx-w/2,hy-1,w,t,[11*k,11*k,2,2],hc);
 if(L.hair==='afro'){ell(hx,hy+7*k,22*k,20*k,OUT);ell(hx,hy+7*k,21*k,19*k,hc)}
 if(L.hair==='pony'){R(hx+10*k,hy+6*k,7*k,22*k,OUT);R(hx+11*k,hy+6*k,5*k,21*k,hc)}
 ell(hx-13*k,hy+15*k,3.5*k,5*k,sd);ell(hx+13*k,hy+15*k,3.5*k,5*k,sd);
 rr(hx-w/2-1.2,hy-1.2,w+2.4,h+2.4,12*k,OUT);rr(hx-w/2,hy,w,h,11*k,sk);R(hx+w/2-4*k,hy+6*k,3*k,h-14*k,sd);R(hx-w/2+3*k,hy+5*k,3*k,6*k,tint(sk,.2));
 const hs=L.hair;
 if(hs==='bald')R(hx-8*k,hy+3*k,6*k,2*k,tint(sk,.4));
 if(hs==='buzz')cap(7*k);
 if(hs==='short'||hs==='pony'){cap(10*k);R(hx-w/2,hy+6*k,3*k,8*k,hc);R(hx+w/2-3*k,hy+6*k,3*k,8*k,hc);if(hs==='short')R(hx-9*k,hy+8*k,12*k,3*k,hc)}
 if(hs==='mohawk'){R(hx-4.5*k,hy-10*k,9*k,17*k,OUT);R(hx-3.5*k,hy-9*k,7*k,16*k,hc)}
 if(hs==='afro')ell(hx,hy+2*k,18*k,9*k,hc);
 if(hs==='braids'){cap(10*k);for(let i=-2;i<=2;i++)R(hx+i*4.4*k-.6,hy,1.3,8*k,tint(hc,.3))}
 if(hs==='curly')for(let i=-3;i<=3;i++)ell(hx+i*3.6*k,hy+2*k+(i%2?1.5*k:0),3.8*k,3.8*k,hc);
 if(hs!=='bald'&&hs!=='afro')R(hx-w/2+4*k,hy+1,6*k,1.5,tint(hc,.25));
 const ey=hy+14*k,bc=hc==='#c9c9c9'?'#6a6a6a':shade(hc,.9);
 R(hx-9*k,ey-4.8*k,6*k,1.8*k,bc);R(hx+3*k,ey-4.8*k,6*k,1.8*k,bc);
 for(const s of[-1,1]){R(hx+s*5.5*k-3*k,ey-2*k,6*k,4*k,'#ffffff');R(hx+s*5.5*k-(s<0?.5:1.5)*k,ey-1.5*k,2*k,3*k,'#141414')}
 R(hx-1.5*k,hy+17.5*k,3*k,4*k,sd);R(hx-2.5*k,hy+20.5*k,5*k,1.2*k,shade(sk,.65));
 const f=L.facial;
 if(f==='stubble')for(let i=0;i<14;i++){const sx=hx-10*k+(i%7)*3.3*k+(i>6?1.6*k:0),sy=hy+(i>6?25:21)*k;R(sx,sy,1.2,1.2,shade(sk,.62))}
 if(f==='beard')rr(hx-w/2,hy+19*k,w,12*k,[2,2,11*k,11*k],hc);
 if(f==='goatee')R(hx-3.5*k,hy+25.5*k,7*k,5*k,hc);
 if(f==='mustache'||f==='beard'||f==='goatee')R(hx-6*k,hy+21.6*k,12*k,2.4*k,hc);
 R(hx-4*k,hy+24.8*k,8*k,1.4*k,shade(sk,.5))}
function drawFront(L,k,p){
 const cx=128+p.bx,by=p.by,sk=L.skin,sd=shade(sk,.78),hi=tint(sk,.2);
 ell(cx,189,50*k,5,'rgba(0,0,0,.35)');
 for(const s of[-1,1]){const lx=cx+s*13*k,top=142+by;R(lx-9*k-1,top,18*k+2,38-by,OUT);R(lx-9*k,top,18*k,37-by,sk);R(lx+4*k,top,5*k,37-by,sd);
  R(lx-9*k,174,18*k,5,'#eeeeee');R(lx-11*k-1,178,22*k+2,11,OUT);R(lx-11*k,179,22*k,9,'#26262e');R(lx-11*k,179,22*k,2,'#40404c')}
 const sh=82+by,wa=124+by;
 trap(cx,sh,wa,31*k,23*k,sk,sd,hi);
 R(cx-18*k,98+by,15*k,1.4,sd);R(cx+3*k,98+by,15*k,1.4,sd);R(cx-.7,103+by,1.4,19,sd);for(let i=0;i<3;i++){R(cx-7*k,108+by+i*5,5*k,1.3,sd);R(cx+2*k,108+by+i*5,5*k,1.3,sd)}
 for(const s of[-1,1]){ell(cx+s*29*k,sh+5,9.5*k,8.5,OUT);ell(cx+s*29*k,sh+5,8.5*k,7.5,sk);ell(cx+s*29*k-2*k,sh+3,3*k,2.5,hi)}
 R(cx-31*k-1,wa-4,62*k+2,29,OUT);R(cx-31*k,wa-3,62*k,27,L.trunks);R(cx-31*k,wa-3,62*k,6,L.trim);R(cx-31*k,wa+3,4*k,21,L.trim);R(cx+27*k,wa+3,4*k,21,L.trim);
 R(cx-31*k,wa+20,62*k,4,shade(L.trunks,.72));R(cx-22*k,wa+6,5*k,12,tint(L.trunks,.25));R(cx-.7,wa+12,1.4,12,shade(L.trunks,.55));
 R(cx-7*k,66+by,14*k,18,sd);
 headF(L,cx,44+by,k,'n');
 arm({x:cx-28*k,y:87+by},p.L,sk,11*k);arm({x:cx+28*k,y:87+by},p.R,sk,11*k);
 drawGlove(p.L.x,p.L.y,p.L.s*k,L.gloves,false);drawGlove(p.R.x,p.R.y,p.R.s*k,L.gloves,false)}
const idlePose=(k,t)=>({bx:0,by:Math.round(Math.sin(t/14)*2),L:{x:128-14*k,y:84,s:1},R:{x:128+14*k,y:84,s:1}});

/* ================= fight engine ================= */
const PT={jab:{w:5,a:4,r:9,st:2.5,dmg:1.3,reach:39},cross:{w:9,a:4,r:13,st:5,dmg:3.4,reach:41},hook:{w:11,a:5,r:15,st:6,dmg:4.4,reach:31},upper:{w:13,a:5,r:17,st:7,dmg:5.2,reach:27},power:{w:15,a:5,r:20,st:10,dmg:8,reach:38}};
const PN={jab:'Jab',cross:'Cross',hook:'Hook',upper:'Uppercut',power:'Power punch'};
const DIFF={easy:{def:.35,aggr:.6,dmg:.6,react:-3,pdmg:1.25,sim:7},normal:{def:.8,aggr:.9,dmg:.88,react:-1,pdmg:1.05,sim:3},hard:{def:1,aggr:1,dmg:1,react:0,pdmg:1,sim:0},pro:{def:1.25,aggr:1.15,dmg:1.12,react:1,pdmg:1,sim:-4}};
const STYTIP={out:'He wants distance. Cut off the ring and go to the body when he covers up.',swarm:'He will crowd you. Jab and step to the side, or block and counter.',slug:'His hooks and uppercuts are slow. Block them, then counter right away.',bp:'A solid all-rounder. Win the jab battle and pick your moments.',counter:"He waits for you to miss. Don't over-commit; double up the jab."};
const STYTIPS={out:[STYTIP.out,'He scores and moves. Walk him down behind a high guard and make him fight.','Long jabs from him. Slip the jab and land the right hand over it.','He hates the ropes. Cut him off with side steps, not straight lines.'],
 swarm:[STYTIP.swarm,'He comes forward no matter what. Make him pay with uppercuts on the way in.','He tires out if you make him miss. Slip, step out, reset.','Do not stand still. Circle away from his power hand.'],
 slug:[STYTIP.slug,'One big shot can end it. Keep your guard up and win the rounds.','He loads up. When you see the wind-up, slip and counter.','Body work slows him down. Dig to the ribs early.'],
 bp:[STYTIP.bp,'He has no big weakness. Outwork him; volume wins close rounds.','He matches what you do. Change rhythm and feint before you commit.','Test him early with the jab and see how he answers.'],
 counter:[STYTIP.counter,'He wants you to lead. Feint, then make him commit first.','Body shots are safer than head shots against him.','Stay patient. He gets frustrated if you do not take the bait.']};
const tipFor=f=>{const L=STYTIPS[f.style]||STYTIPS.bp;return L[hashS(f.name+(C?C.week:0))%L.length]};
const AISTY={out:{pref:36,aggr:.62,backs:true,circle:1,shell:.1,combos:[['jab'],['jab','jab'],['jab','cross'],['jab','jab','cross'],['cross'],['jab*','cross']]},
 swarm:{pref:27,aggr:.55,backs:false,circle:.35,shell:.15,combos:[['jab','hook'],['hook','upper'],['jab','cross','hook'],['hook*','hook'],['upper','hook'],['jab','jab','cross'],['cross*','hook*']]},
 slug:{pref:28,aggr:.66,backs:false,circle:.25,shell:.25,combos:[['cross'],['hook'],['upper'],['jab','cross'],['hook*'],['jab','upper'],['hook','cross']]},
 bp:{pref:30,aggr:.82,backs:true,circle:.6,shell:.08,combos:[['jab','cross'],['jab','cross','hook'],['hook'],['cross*'],['jab'],['jab','upper'],['jab*','hook']]},
 counter:{pref:31,aggr:.74,backs:true,circle:.6,shell:.25,slip:true,dp:.15,combos:[['jab'],['cross'],['jab','cross'],['hook'],['jab*']]}};
function fdef(o){const s={pow:EU(o.stats.pow),spd:EU(o.stats.spd),sta:EU(o.stats.sta),chn:EU(o.stats.chn)},st=o.style;return{name:o.name,look:o.look,k:sizeK(o.height),height:o.height,reach:o.reach,style:st,
 tm:1.12-s.spd/100*.24,pow:.84+s.pow/100*.4,chin:1.16-s.chn/100*.32,regen:(.065+s.sta/100*.04)*(st==='swarm'?1.05:1),move:(.88+s.spd/100*.26)*(st==='out'?1.05:1),
 rb:(o.reach-70)*.5,cb:st==='counter'?1.7:1.3,heavy:st==='slug'?1.3:1,chn:s.chn,fat:o.fat||0,tip:STYTIP[st]||STYTIP.bp}}
const playerDef=o=>fdef(o);
const STN={orth:'Orthodox',south:'Southpaw'};function stanceOf(f){if(f.look&&f.look.stance)return f.look.stance;let h=7;for(const ch of String(f.name||''))h=(h*31+ch.charCodeAt(0))>>>0;return h%5===0?'south':'orth'}
/* the opponent fights at his real overall (the gap used to count for 70%); oppAI makes each point of gap felt */
function oppDef(f){const raw=f.ovr??ovrOf(f.rating),eff=raw;const d=fdef({name:f.name,look:{...agedLook(f.look,f.age),stance:stanceOf(f)},height:f.height,reach:f.reach,stats:oppStats({...f,ovr:eff}),style:f.style});d.ovr=eff;d.rec=recStr(f);return d}
/* your opponent's AI, scaled by the overall gap between you: each point he is above you adds 2% damage, a little defence,
   aggression and reaction speed (and each point below takes the same away). Capped at 15 points either way. */
function oppAI(d,oppOvr,myOvr){const a=aiParams(d,oppOvr);if(myOvr==null||!isFinite(myOvr))return a;const g=clamp(oppOvr-myOvr,-15,15);
 a.dmg*=1+.02*g;a.defP=clamp(a.defP+.01*g,.05,.9);a.aggr*=1+.01*g;a.react=Math.max(1,a.react-Math.round(g/5));a.gap=g;return a}
const myOvrNow=()=>G&&G.me&&G.me.stats?ovrStats(G.me.stats):null;
function aiParams(d,ovr){const s=clamp((EU(ovr)-25)/70,0,1),df=DIFF[SET.diff]||DIFF.normal,b=AISTY[d.style]||AISTY.bp;
 return{...b,skill:s,think:[Math.round(14-4*s),Math.round(32-8*s)],defP:clamp((.28+.28*s+(b.dp||0))*df.def,0,.85),react:Math.max(2,Math.round(8-3*s)-df.react),aggr:b.aggr*(.72+.28*s)*df.aggr,dmg:df.dmg}}
function mkEnt(d,x0,z){return{d,x:x0,z,dir:x0<0?1:-1,hp:100,st:100,stMax:100,body:0,state:'idle',t:0,pn:null,guard:false,slipT:0,slipCd:0,hurtT:0,imm:0,flinch:0,kdR:0,kdT:0,cw:0,walk:0,mv:{mx:0,mz:0},ai:null,q:[],aiT:30,guardT:0,backT:0,seed:Math.random()*9,count:0,mash:0,need:20,getUp:5,kv:0,hitF:0,pw:0,combo:0,lastLand:-99,fd:0,dash:null,buf:null,gh:100,cut:0,cutS:1,swA:0,swB:0}}
let F1=null,F2=null;
const FT={parts:[],stop:0,slow:0,flash:0,keysT:0,cam:{hold:0,focus:null,fx:192,fy:120},on:false,mode:'fight',t:0,round:1,rounds:3,clock:180,intro:0,ending:null,paused:false,between:false,rd:[],st:null,shake:0,sparks:[],flashes:[],res:null,drill:null,done:null};
const acts=[],hold={u:0,d:0,l:0,r:0,guard:0,body:0},keys={};
const fx=$('#fx'),cntEl=$('#cnt'),promptEl=$('#prompt'),ov=$('#ov');
function callout(t,c='#fff'){fx.innerHTML='';const d=document.createElement('div');d.className='call';d.textContent=t;d.style.color=c;fx.appendChild(d)}
function showOv(h){ov.innerHTML=h;ov.classList.add('on');requestAnimationFrame(()=>{for(const c of ov.children)fitBox(c,.7)});document.body.classList.add('ovon');releaseTouch()}
function hideOv(){ov.classList.remove('on');document.body.classList.remove('ovon');releaseTouch();ov.innerHTML='';ov.style.background=''}
const rdCur=()=>FT.rd[FT.round-1];
const spark=(a,b,c)=>FT.sparks.push({x:a,y:b,c,t:0});
const kd=(...ks)=>ks.some(k=>keys[k]);

function startFight(pd,od,rounds,done,opt={}){if(G.fctx!=='career')FT.camp=null;if(G.fctx==='career'&&C)pd={...pd,ovr:pd.ovr||ovrStats(C.stats),rec:C.phase==='am'?C.am.w+'-'+C.am.l:recStr(C.pro)};if(opt.hg){pd={...pd,look:{...pd.look,hg:'#c8202e'}};od={...od,look:{...od.look,hg:'#2a62d4'}}}setVenue(FT.venue);FT.venue=null;FT.mode='fight';FT.spar=!!opt.spar;FT.hg=!!opt.hg;FT.rounds=rounds;FT.round=1;FT.rd=[];FT.jn=G.offer&&G.offer.jn&&G.offer.jn.length===3&&!opt.spar?G.offer.jn:pickJudges();FT.stakes=G.fctx==='career'&&!opt.spar&&G.offer?stakesFor(G.offer):null;FT.st={pt:0,pl:0,ot:0,ol:0};FT.ending=null;FT.res=null;FT.done=done;FT.sparks=[];FT.drill=null;FT.walk=null;NOGLV=null;
 wrReset();F1=mkEnt(pd,-40,31);F2=mkEnt(od,40,31);if(G.fctx==='career'&&G.talk){F2.d.pow*=G.talk==='trash'?1.06:G.talk==='respect'?.97:1}camFollow(F1,true);F2.ai=oppAI(od,od.ovr,myOvrNow());F1.hp=Math.max(45,100-Math.max(0,pd.fat-30)*.8);F1.gh=F1.hp;F1.hpCap=F1.hp;F2.hpCap=F2.hp;hold.body=0;{const bt=$('#bodyT');if(bt){bt.classList.remove('latched');bt.innerHTML='<span>Body</span>'}}FT.parts=[];FT.stop=FT.slow=FT.flash=0;FT.cam.hold=0;crowd(.05);
 $('#hPn').textContent=pd.name;$('#hOn').textContent=od.name;$('#plA').style.visibility=$('#plB').style.visibility='';
 enterFightView();const go=()=>{if(!SET.seenHelp&&!opt.tut)showHelp(true);else beginRound()};if(G.walkNext&&SET.cuts&&!FT.spar)startWalk(G.walkNext,go);else go();G.walkNext=null}
function beginRound(){wrReset();FT.lastAct=FT.t;FT.booT=FT.t;for(const[e,x0]of[[F1,-40],[F2,40]])Object.assign(e,{x:x0,z:31,dir:x0<0?1:-1,st:e.stMax,state:'idle',t:0,pn:null,guard:false,kdR:0,q:[],hurtT:0,imm:0,flinch:0,cw:0,guardT:0,backT:0,slipCd:0,kv:0,dash:null,buf:null,combo:0});
 camFollow(F1,true);FT.cam.hold=0;FT.slow=0;FT.keysT=330;$('#keys').classList.remove('fade');FT.clock=FT.spar?90:180;FT.clap=0;FT.intro=100;FT.paused=false;FT.between=false;FT.rd[FT.round-1]={p:0,o:0,pk:0,ok:0,pt:0,ot:0,pl:0,ol:0,pj:0,oj:0,pw:0,ow:0,pb:0,ob:0};hideOv();callout('Round '+FT.round);bell()}
function startPunch(e,type,body){if(e===F1&&F2&&FT.t!=null){const dz=Math.abs(lat(F1)-lat(F2));if(F2.x-F1.x>PT[type].reach+F1.d.rb+2||dz>4)FT.whiff=FT.t}const p=PT[type],f=e.d.tm*(e.st<25?1.3:1);e.state='punch';e.t=0;e.pn={type,body:!!body,ph:'w',t:0,w:Math.max(3,Math.round(p.w*f)),a:p.a,r:Math.max(5,Math.round(p.r*f))};
 FT.lastAct=FT.t;(FT.acts||(FT.acts=[])).push(FT.t);if(FT.acts.length>12)FT.acts.shift();e.st=Math.max(0,e.st-p.st*(e===F1&&FT.camp&&FT.camp.k==='cardio'?.8:1));e.guard=false;if(type==='power'){e.pw=0;if(e===F2)crowd(.12,.05)}if(FT.st){const rr=rdCur();if(e===F1){FT.st.pt++;if(rr)rr.pt++}else{FT.st.ot++;if(rr)rr.ot++}}if(type==='power'||type==='hook'||type==='cross')whoosh(type==='power'?.35:.18)}
function stepPunch(e,o){const n=e.pn;n.t++;
 if(n.ph==='w'&&n.t>=n.w){n.ph='a';n.t=0;tryHit(e,o)}
 else if(n.ph==='a'&&n.t>=n.a){n.ph='r';n.t=0}
 else if(n.ph==='r'&&n.t>=n.r){e.state='idle';e.pn=null}}
function doSlip(e){e.state='slip';e.slipT=0;e.slipCd=34;e.st=Math.max(0,e.st-6);e.guard=false;e.pn=null;e.buf=null;whoosh(.2)}
function doDash(e,d){const v={l:[-1,0],r:[1,0],u:[0,-1],d:[0,1]}[d];if(!v)return;e.dash={vx:v[1]*-2.7,vz:v[0]*.7,t:10};e.st=Math.max(0,e.st-5);whoosh(.25)}
function sweat(b,dir,body,big){buzz(b===F1?(big?45:22):(big?24:10));const hp=hitPt(b,body),hx=hp.x,hy=hp.y,_r=big&&(FT.rings||(FT.rings=[])).push({x:hp.x,y:hp.y,t:0}),n=big?14:6,sd=Math.random()<.5?1:-1;for(let i=0;i<n;i++)FT.parts.push({x:hx,y:hy,vx:sd*mr(.4,2)+mr(-.4,.4),vy:mr(-1.7,-.2),g:.09,t:0,life:mri(16,32),c:pick(['#e8f4ff','#bcd8ff','#ffffff']),s:Math.random()<.3?2:1})}
function dust(b){const fp=floorPt(b),fx2=fp.x,fy2=fp.y;for(let i=0;i<20;i++)FT.parts.push({x:fx2+mr(-26,26),y:fy2+mr(-2,2),vx:mr(-.6,.6),vy:mr(-.8,-.2),g:.015,t:0,life:mri(20,42),c:pick(['#8aa6e6','#a8bdf0','#6f8fd8']),s:2})}
function gainPw(e,v){if(e.pw>=100)return;e.pw=Math.min(100,e.pw+v);if(e.pw>=100&&e===F1&&FT.mode==='fight'){callout('Power ready! Press O','#f6c23e');snd(660,.08,'square',.05);snd(990,.12,'square',.05,0,.08)}}
function whiff(a){if(FT.tut&&a===F1)FT.tut.miss++;a.st=Math.max(0,a.st-PT[a.pn.type].st*.5);whoosh(.12)}
/* fight balance knobs (tuned with botFight): share of damage that comes off health, extra chance to stay up at 0,
   and how fast cuts and swelling build */
const BAL={hpk:.74,stay:0,sw:.82};
function tryHit(a,b){if(FT.mode==='drill'){drillContact(a,b);return}
 const n=a.pn,p=PT[n.type],dx=Math.abs(b.x-a.x),dz=Math.abs(b.z-a.z),facing=Math.sign(b.x-a.x)===a.dir||dx<3;
 const pl=a===F1;if(b.state==='down'||b.state==='getup'||!facing||dz>(pl?6.5:4)||dx>p.reach+a.d.rb+(pl?5:2)){whiff(a);return}
 const cx=FT.camp,film=cx&&cx.k==='film'&&b===F1&&cx.fav.includes(n.type),cdr=cx&&cx.k==='counter'&&b===F1;
 if(!n.body&&b.state==='slip'&&b.slipT<=(film?21:15)){whiff(a);b.cw=cdr?36:26;if(film&&FT.campSaw!==FT.round){FT.campSaw=FT.round;callout('Saw it coming!','#7fd0ff')}gainPw(b,12);if(b===F1)callout('Slipped!','#7fd0ff');if(FT.tut&&b===F1)tutEv('slip');return}
 {const sw=Math.max(a.swA||0,a.swB||0),blind=Math.max(0,sw-50)/160+Math.max(0,(a.cut||0)-55)/220;if(blind>0&&Math.random()<blind){whiff(a);if(a===F1&&FT.t-(FT.blindT||-99)>200){FT.blindT=FT.t;callout(sw>(a.cut||0)?"Can't see it!":'Blood in the eye!','#ff8a8a')}return}}
 let dmg=p.dmg*a.d.pow*((n.type==='hook'||n.type==='upper'||n.type==='power')?a.d.heavy:1)*(a.st<25?.72:1)*mr(.9,1.1)*(pl?((DIFF[SET.diff]||DIFF.normal).pdmg||1):(a.ai?a.ai.dmg:1))*(FT.spar?.5:1);
 const counter=a.cw>0||(b.state==='punch'&&(b.pn.ph==='w'||(b.pn.ph==='r'&&b.pn.t<5)));if(counter){dmg*=a.d.cb*(a===F1&&cx&&cx.k==='counter'?1.3:1);a.cw=0}if(film)dmg*=.7;
 const blocked=b.guard&&b.state==='idle';if(FT.tut){if(a===F2&&blocked)tutEv('block');if(a===F1&&!blocked)tutEv('land',n,counter)}
 if(blocked){dmg*=n.type==='power'?.35:n.body?.55:.12;b.st=Math.max(0,b.st-3);b.cw=cdr?22:14;gainPw(b,5)}
 dmg*=b.d.chin;b.lastHit=0;
 if(!n.body&&!blocked){b.fd+=dmg;const bigS=n.type!=='jab',sd=Math.random()<.5?'swA':'swB';b[sd]=Math.min(100,b[sd]+dmg*(bigS?.42:.18)*(FT.spar?.4:1)*BAL.sw);
  if(!FT.spar&&FT.mode==='fight'){if(!b.cut){if(bigS&&Math.random()<(n.type==='power'?.05:.008)*(1.25-b.d.chin*.25)){b.cut=8+dmg*1.2;b.cutS=Math.random()<.5?-1:1;FT.cutT={e:b,t:0};callout(b===F1?"You're cut!":'Cut opened!','#ff5a5a')}}else b.cut=Math.min(100,b.cut+dmg*(bigS?.33:.1)*BAL.sw)}}const HPK=FT.mode==='fight'&&!FT.tut?BAL.hpk:1;if(n.body){b.hp-=dmg*.45*HPK;b.st=Math.max(0,b.st-dmg*1.6);if(!blocked){b.body+=dmg*.6;b.stMax=Math.max(55,100-b.body*.5)}}else b.hp-=dmg*HPK;
 const rd=rdCur(),k=a===F1?'p':'o';if(a===F1){rd.p+=dmg;if(!blocked)FT.st.pl++}else{rd.o+=dmg;if(!blocked)FT.st.ol++}
 if(!blocked&&rd.pt!==undefined){rd[k+'l']++;if(n.type==='jab')rd[k+'j']++;else rd[k+'w']++;if(n.body)rd[k+'b']++}
 const hp=hitPt(b,n.body),hx=hp.x,hy=hp.y;
 if(blocked){spark(hx,hy,'#a0a0b4');punchSfx('block');b.kv=a.dir*.9;FT.stop=Math.max(FT.stop,2)}
 else{if(b.state==='punch'){b.state='idle';b.pn=null;b.q=[]}
  const pw=n.type==='power',big=pw||(n.type!=='jab'&&(dmg>=3.6||(counter&&dmg>=2.8)));n.landed=true;
  a.combo=FT.t-a.lastLand<55?a.combo+1:1;a.lastLand=FT.t;if(!pw)gainPw(a,(counter?14:7)+(big?4:0));
  if(big&&(b.imm<=0||pw)){if(!FT.spar&&b.hp<42&&b.state!=='hurt'){crowd(.55,.16);VEN.hype=1;if(FT.t-(FT.wobT||-99)>240){FT.wobT=FT.t;setTimeout(()=>callout(b===F2?'He\'s wobbled!':'You\'re hurt!',b===F2?'#f6c23e':'#ff8080'),120)}}b.state='hurt';b.hurtT=(pw?34:20)+Math.round(dmg);b.imm=b.hurtT+24;b.guard=false;b.q=[];b.kv=a.dir*(pw?4.2:2.8)}else{b.flinch=8;b.kv=a.dir*1.1}
  b.hitF=big?6:4;FT.stop=Math.max(FT.stop,pw?16:big?7:3);FT.shake=pw?12:big?7:2;sweat(b,a.dir,n.body,big);
  spark(hx,hy,big?'#fff2a0':'#ffffff');punchSfx(pw?'power':big?'big':n.body?'body':'jab');
  if(pw){FT.flash=.75;callout('POWER!','#f6c23e');crowd(.3,.06)}else if(big)crowd(a===F1&&FT.home?.24:.16,.05);if(a===F1&&a.combo===4&&!FT.spar){chantSfx();crowd(.3,.08)}
  if(counter&&a===F1&&dmg>=1.8&&!pw){callout(cx&&cx.k==='counter'?'Drilled it!':'Counter!','#f6c23e');FT.flash=Math.max(FT.flash,.25)}}
 if(b.hp<=0){
  /* a jab, a blocked shot or a body shot in the tutorial can't put him down; a clean big shot might, and a good chin can keep him up, rocked */
  const big=n.type!=='jab'&&!blocked;if(!big&&!FT.tut){b.hp=1}
  else if(!FT.tut&&FT.mode==='fight'){if(b.svRd!==FT.round){b.svRd=FT.round;b.svN=0}
   const chn=b.d.chn||60,stay=clamp(.5+BAL.stay+(chn-60)/120-(n.type==='power'?.22:0)-(counter?.14:0)-b.kdR*.1-b.svN*.18,.05,.8);
   if(Math.random()<stay){b.svN++;b.hp=4+chn*.06;b.state='hurt';b.hurtT=Math.max(b.hurtT||0,44);b.imm=b.hurtT+18;b.st=Math.max(0,b.st-10);callout(b===F1?"You're rocked!":'Rocked!',b===F1?'#ff8a8a':'#f6c23e');crowd(.26,.06)}
   else knockdown(b,a)}
  else knockdown(b,a)}}
function knockdown(b,a){if(!FT.spar&&FT.mode==='fight'){FT.rpN=34;FT.rpKd=0;FT.rpAt=0}b.hp=0;b.state='down';b.t=0;b.count=0;b.mash=0;b.kdR++;b.kdT++;b.pn=null;b.guard=false;b.q=[];a.state='idle';a.pn=null;a.q=[];a.guard=false;
 const rd=rdCur();if(b===F2)rd.pk++;else rd.ok++;FT.shake=12;callout('Down!',b===F2?'#f6c23e':'#ff6b6b');punchSfx('power');dust(b);FT.stop=Math.max(FT.stop,14);FT.slow=48;FT.flash=.55;FT.cam.hold=105;FT.cam.focus=b;crowd(.34,.07);
 if(b===F1&&!b.ai)b.need=Math.max(8,14+b.kdT*8-Math.round(b.d.chn/12));
 else{const t=(b.d.chn-40)/50;b.getUp=b.kdR>=3||b.kdT>=4?99:b.kdT===1?mri(3,6):b.kdT===2?mri(5,8):Math.random()<.3+t*.35?mri(7,9):99}}
function downTick(b,a){b.t++;
 if(b.state==='getup'){if(b.t>=40){b.state='idle';b.t=0}return}
 if(b===F1&&!b.ai){for(const q of a)if(PT[q]||q==='slip'){b.mash++;snd(500+b.mash*10,.03,'square',.02)}b.mash=Math.max(0,b.mash-.03)}
 if(b.kdR>=3){if(b.t===70)endFight(b!==F1,'TKO');return}
 if(b.t>=40&&(b.t-40)%45===0){b.count++;snd(440,.1,'square',.05);if(b.count>=10){endFight(b!==F1,'KO');return}}
 if(b===F1&&!b.ai?(b.count>=2&&b.mash>=b.need):b.count>=b.getUp){b.state='getup';b.t=0;b.hp=clamp(30-5*b.kdT+b.d.chn*.12,12,40);b.gh=b.hp;b.st=clamp(Math.min(b.st*.55,34-b.kdT*5-b.count*1.5+(b.d.chn||60)*.08),6,40);if(b===F1)callout('Back up!','#7fd0ff')}}
function toNeutral(a,b){a.st=Math.min(a.stMax||100,a.st+(a.d.regen||.08)*1.8);if(Math.abs(a.x-b.x)<86){const s=Math.sign(a.x-b.x)||1;a.x=clamp(a.x+s*1.3,-RX,RX);{const w=axisToWorld(a.x,0);if(Math.max(Math.abs(w.x),Math.abs(w.y))>RING-20)a.orb=(a.orb||0)+1.4}a.walk+=.25}a.mv={mx:0,mz:0}}
function move(e,mv,f){let mx=mv.mx,mz=mv.mz;const m=Math.hypot(mx,mz);if(m>1){mx/=m;mz/=m}
 e.vmx=(e.vmx||0)+(mx-(e.vmx||0))*(m?.2:.28);e.vmz=(e.vmz||0)+(mz-(e.vmz||0))*(m?.2:.28);const vm=Math.hypot(e.vmx,e.vmz);if(vm<.02){e.vmx=e.vmz=0;return}
 const sp=1.05*e.d.move*f*(e.st<25?.8:1)*(e.flinch>0?.5:1)*(e.vmx*e.dir<-.1?.8:1);e.x=clamp(e.x+e.vmx*sp,-RX,RX);e.orb=(e.orb||0)+e.vmz*sp*.95;e.walk+=vm*sp*.2}
function upEnt(e,o){e.t++;if(e.state!=='idle'){e.vmx=(e.vmx||0)*.75;e.vmz=(e.vmz||0)*.75}e.lastHit=(e.lastHit||0)+1;if(e.hitF>0)e.hitF--;if(e.kv){e.x=clamp(e.x+e.kv,-RX,RX);e.kv*=.78;if(Math.abs(e.kv)<.05)e.kv=0}if(e.dash){e.x=clamp(e.x+e.dash.vx,-RX,RX);e.orb=(e.orb||0)+e.dash.vz*3.6;e.dash.vx*=.86;e.dash.vz*=.86;e.walk+=.5;if(--e.dash.t<=0)e.dash=null}if(e.lastHit>120&&e.hp<100&&!e.kdR)e.hp=Math.min(100,e.hp+.006);if(e.slipCd>0)e.slipCd--;if(e.cw>0)e.cw--;if(e.flinch>0)e.flinch--;if(e.imm>0)e.imm--;
 const dx=o.x-e.x;if(Math.abs(dx)>2&&e.state!=='punch')e.dir=Math.sign(dx);
 if(e.state!=='punch')e.st=Math.min(e.stMax,e.st+e.d.regen*(e.guard?.55:1)*(e.mv.mx||e.mv.mz?.8:1)*(e===F1&&FT.home?1.12:1));
 if(e.state==='hurt'){if(--e.hurtT<=0)e.state='idle';return}
 if(e.state==='slip'){if(++e.slipT>=18)e.state='idle';return}
 if(e.state==='punch'){const n=e.pn;if(n&&n.ph!=='r'&&n.type==='jab'&&Math.abs(o.x-e.x)>29)move(e,{mx:e.dir,mz:e.mv.mz*.3},.35);else move(e,e.mv,.2);stepPunch(e,o);return}
 if(!e.dash)move(e,e.mv,e.guard?.55:1)}
function separate(a,b){const M=24,gap=b.x-a.x;if(gap<M){const push=(M-gap)/2;a.x=clamp(a.x-push,-RX,RX);b.x=clamp(b.x+push,-RX,RX);if(b.x-a.x<M){if(a.x<=-RX)b.x=a.x+M;else a.x=b.x-M}}}
function playerTick(e,a){const body=kd('shift')||hold.body;
 e.mv={mx:(kd('arrowup','w')||hold.u?1:0)-(kd('arrowdown','s')||hold.d?1:0),mz:(kd('arrowright','d')||hold.r?1:0)-(kd('arrowleft','a')||hold.l?1:0)};
 if((SET.aim==='all'||(SET.aim==='touch'&&TOUCH))&&e.mv.mz===0&&F2&&e.state!=='down'){const dz=F2.z-e.z;if(Math.abs(dz)>.8)e.mv.mz=clamp(dz/5,-1,1)*.85}
 e.guard=(kd(' ')||hold.guard)&&e.state==='idle'&&!e.dash;
 for(let q of a){if(q.startsWith('dash:')){if(e.state==='idle'&&!e.dash&&e.st>=5)doDash(e,q.slice(5))}else{const bq=q.endsWith(':b');if(bq)q=q.slice(0,-2);if(PT[q]||q==='slip')e.buf={q,t:FT.t,body:body||bq}}}
 if(e.buf&&FT.t-e.buf.t>(TOUCH?20:12))e.buf=null;if(!e.buf)return;
 const n=e.pn,can=e.state==='idle'||(e.state==='punch'&&n.ph==='r'&&(n.t>=n.r-5||(n.landed&&n.t>=Math.round(n.r*.3))));
 if(!can||(e.dash&&e.dash.t>4))return;const q=e.buf.q;
 if(q==='slip'){if(e.state==='idle'&&e.slipCd<=0&&e.st>=6)doSlip(e);return}
 if(q==='power'){e.buf=null;if(e.pw>=100)startPunch(e,'power',body);else{snd(80,.1,'square',.04);callout('Power not ready','#9a8a90')}return}
 if(e.st<PT[q].st*.5){snd(80,.1,'square',.04);e.buf=null;return}startPunch(e,q,e.buf.body||body);e.buf=null}
function aiTick(a,p){const A=a.ai;if(!A)return;const dx=p.x-a.x,adx=Math.abs(dx),dz=p.z-a.z;
 /* badly hurt: heavy legs, slow reactions, grabs and stumbles instead of running out the clock */
 const legs=FT.mode==='fight'&&!FT.spar&&a.hp<22&&a.state!=='down'&&a.state!=='getup';
 if(a.holdT>0){a.holdT--;a.mv={mx:0,mz:0};a.guard=true;a.guardT=Math.max(a.guardT,2);if(a.holdT===0){a.x-=Math.sign(dx)*14;p.x+=Math.sign(dx)*6;a.holdCd=300;callout('Break!','#ffffff')}return}
 if(a.holdCd>0)a.holdCd--;
 if(p.state==='punch'&&p.pn.ph==='w'&&p.pn.t===Math.min(A.react,p.pn.w-1)&&a.state==='idle'){const pr=PT[p.pn.type];
  if(adx<=pr.reach+p.d.rb+6&&Math.abs(dz)<6&&Math.random()<A.defP*(p.pn.type==='jab'?.55:1)*(legs?.35:1)){const r=Math.random();
   if(!legs&&!p.pn.body&&(A.slip?r<.6:r<.25)&&a.slipCd<=0&&a.st>8)doSlip(a);else if(r<.88)a.guardT=Math.max(a.guardT,p.pn.w+10);else a.backT=16}}
 if(a.guardT>0)a.guardT--;a.guard=a.guardT>0&&a.state==='idle';
 const low=a.hp<28||a.st<22,pref=A.pref*(low&&!legs?1.35:1);let mx=0,mz=0;
 if(a.backT>0){a.backT--;mx=-Math.sign(dx)}else if(adx>pref+5)mx=Math.sign(dx);else if(adx<pref-7&&(A.backs||low)&&!(legs&&Math.random()<.6))mx=-Math.sign(dx);
 const tz=clamp(p.z+A.circle*Math.sin(FT.t/55+a.seed)*5,ZMIN,ZMAX);if(Math.abs(tz-a.z)>1)mz=Math.sign(tz-a.z);
 if(!legs&&Math.abs(a.x)>86&&Math.sign(a.x)===-Math.sign(dx)&&adx<45){mz=a.z<31?1:-1;if(mx===-Math.sign(dx))mx=0}
 a.mv={mx:mx*(.75+.25*A.skill)*(legs?.5:1),mz:mz*(legs?.5:1)};
 if(legs&&a.state==='idle'&&!a.q.length){
  if(adx<34&&Math.abs(dz)<6&&!(a.holdCd>0)&&Math.random()<.008){a.holdT=50;a.q=[];callout(a===F2?'He\'s holding on!':'Hold on!','#9fd0ff');return}
  if(Math.random()<.006){a.state='hurt';a.hurtT=28;a.hurtSide=Math.random()<.5?-1:1;a.guard=false;a.guardT=0;a.q=[];if(a===F2&&FT.t-(FT.stumT||-999)>300){FT.stumT=FT.t;callout('His legs are gone!','#f6c23e')}return}}
 if(a.state!=='idle'||a.guardT>0)return;
 if(a.cw>0&&adx<PT.cross.reach+a.d.rb&&Math.abs(dz)<5&&Math.random()<.35+.5*A.skill){a.cw=a.cw;startPunch(a,Math.random()<.5?'cross':'hook',false);return}
 if(a.q.length){const n=a.q[0];if(Math.abs(dz)<5&&adx<=PT[n[0]].reach+a.d.rb+4){a.q.shift();startPunch(a,n[0],n[1])}else a.q=[];return}
 if(a.pw>=100&&adx<=PT.power.reach+a.d.rb&&Math.abs(dz)<4&&Math.random()<.05){startPunch(a,'power',false);return}
 if(--a.aiT>0)return;a.aiT=Math.round(mri(A.think[0],A.think[1])*(low?1.5:1));
 if(adx<pref+12&&Math.random()<A.shell*1.6*(low?2:1)){a.guardT=mri(20,40);return}
 if(Math.abs(dz)>4||a.st<15||Math.random()>A.aggr*(low?.5:1))return;
 const pg=p.guard||p.gHold>40,opts=A.combos.filter(c=>adx<=PT[c[0].replace('*','')].reach+a.d.rb+2&&(!pg||c.some(t=>t.endsWith('*'))||Math.random()<.35));
 if(!opts.length)return;const c=pick(opts).map(t=>[t.replace('*',''),t.endsWith('*')]);a.q=c.slice(1);startPunch(a,c[0][0],c[0][1])}
const clockStr=()=>{const c=Math.max(0,Math.ceil(FT.clock));return Math.floor(c/60)+':'+String(c%60).padStart(2,'0')};
/* how long the round had run when a fight was stopped: boxing records the time elapsed (KO 2, 0:30), not the time left */
const elapsedStr=()=>{const c=Math.max(0,Math.round((FT.spar?90:180)-Math.ceil(FT.clock)));return Math.floor(c/60)+':'+String(c%60).padStart(2,'0')};
function endFight(win,method){FT.ending={t:0,win};if(!FT.spar&&FT.mode==='fight')setTimeout(()=>SFX.endBells(),350);if((method==='KO'||method==='TKO')&&!FT.spar){if(method==='KO'&&FT.kdBuf){FT.rpAt=FT.t+45;FT.rpKd=1}else{FT.rpN=34;FT.rpKd=0}}if(method==='KO'||method==='TKO'){FT.cam.hold=150;FT.cam.focus=win?F2:F1;FT.slow=30;crowd(.36,.12)}FT.res={win,draw:false,method,round:FT.round,time:elapsedStr(),cards:null,st:{...FT.st},kd:{p:F1.kdT,o:F2.kdT}};if(win)fanfare();else sad();callout(method==='KO'?'Knockout!':method==='TKO'?'TKO!':method,win?'#f6c23e':'#ff6b6b')}
const JUDGES=['Rosa Delgado','Marcus Webb','Ken Ishida','Paula Grant','Tom Becker','Ade Okafor','Lena Novak','Sam Ortiz'];
/* every judge watches for something different */
const JSTY={'Rosa Delgado':'clean','Marcus Webb':'power','Ken Ishida':'def','Paula Grant':'aggr','Tom Becker':'power','Ade Okafor':'clean','Lena Novak':'def','Sam Ortiz':'aggr'};
const JSN={clean:'Counts clean punches',power:'Loves power and body shots',aggr:'Rewards pressure',def:'Rewards defense'},JSS={clean:'clean shots',power:'power',aggr:'pressure',def:'defense'};
const jStyle=n=>JSTY[n]||'clean';
function jDelta(st,r){const d=(r.p||0)-(r.o||0),L=(r.pl||0)-(r.ol||0);switch(st){
 case'clean':return d*.45+L*2.2;
 case'power':return d*.8+((r.pw||0)-(r.ow||0))*1.6+((r.pb||0)-(r.ob||0))*.9;
 case'aggr':return d*.7+((r.pt||0)-(r.ot||0))*.3;
 case'def':return d*.7+(((r.ot||0)-(r.ol||0))-((r.pt||0)-(r.pl||0)))*.3;
 default:return d}}
const pickJudges=()=>{const o=[];for(const n of [...JUDGES].sort(()=>Math.random()-.5))if(o.length<3&&!o.some(m=>jStyle(m)===jStyle(n)))o.push(n);return o};// three judges who each watch for something different
function scoreRound(r){if(r.cards)return r.cards;const idle=(r.pl||0)+(r.ol||0)<2&&Math.abs((r.p||0)-(r.o||0))<1;r.cards=[0,1,2].map((_z,j)=>{if(idle){const ok=r.ok||0,pk=r.pk||0;return[Math.max(6,10-ok-(ok>pk?1:0)),Math.max(6,10-pk-(pk>ok?1:0))]}const d=jDelta(jStyle((FT.jn||[])[j]),r)+mr(-3,3);let pa=10,pb=10;const kp=r.pk||0,ko=r.ok||0;if(kp>ko)pb--;else if(ko>kp)pa--;else if(d>1.5)pb--;else if(d<-1.5)pa--;else if(Math.random()<.5)pb--;else pa--;pa-=r.ok;pb-=r.pk;return[Math.max(6,pa),Math.max(6,pb)]});return r.cards}
/* fight-night side goals: optional, two per career fight, paid on top of the purse */
const STK={
 ko:{n:'Win by KO or TKO',m:1.2,ok:r=>r.win&&/KO/.test(r.method)},
 early:{n:o=>`Win inside ${Math.ceil(o/2)} rounds`,min:4,m:1.7,ok:(r,o)=>r.win&&/KO/.test(r.method)&&r.round<=Math.ceil(o/2)},
 body:{n:o=>`Land ${o*5} body shots`,m:1,ok:(r,o)=>stkBody()>=o*5,live:o=>`${stkBody()}/${o*5}`},
 clean:{n:'Win without going down',m:.8,ok:r=>r.win&&!(r.kd&&r.kd.p)},
 acc:{n:'Land 40% of your punches',m:1,ok:(r,o)=>r.st&&r.st.pt>=o*8&&r.st.pl/r.st.pt>=.4,live:()=>{const t=FT.st||{};return`${t.pt?Math.round(t.pl/t.pt*100):0}% so far`}},
 drop:{n:'Score a knockdown',m:.9,ok:r=>r.kd&&r.kd.o>=1,live:()=>`${F2?F2.kdT:0}/1`},
 sweep:{n:'Win every round on all cards',m:1.5,ok:r=>r.win&&FT.rd.filter(Boolean).every(x=>scoreRound(x).every(c=>c[0]>c[1]))}};
const stkBody=()=>(FT.rd||[]).reduce((t,x)=>t+(x&&x.pb||0),0);
const stkName=(k,o)=>{const d=STK[k];return typeof d.n==='function'?d.n(o):d.n};
function stakesFor(o){if(o.stakes)return o.stakes;const pool=Object.keys(STK).filter(k=>!(STK[k].min&&o.rounds<STK[k].min));pool.sort(()=>Math.random()-.5);o.stakes=pool.slice(0,2);return o.stakes}
function stakeReward(k,o){const m=STK[k].m;if(o.kind==='am'){const t=[1,1.6,2.5][o.t??0]||1;return{$:Math.round(60*t*m/10)*10,f:Math.round(30*t*m)}}
 return{$:Math.max(200,Math.round((o.purse||0)*.12*m/50)*50),f:Math.max(20,Math.round(fanGain(o,true,false)*.22*m))}}
const stakeTxt=(k,o)=>{const w=stakeReward(k,o);return`${esc(stkName(k,o.rounds))} <span class="pos">+${money(w.$)}, +${fansTxt(w.f)} fans</span>`};
function stakeLive(k){const d=STK[k];return esc(stkName(k,FT.rounds))+(d.live?` <span class="muted">(${d.live(FT.rounds)})</span>`:'')}
function stakesRes(r){return`<div class="stk"><b class="gold">Side goals</b>${FT.stakes.map(k=>{const ok=!!STK[k].ok(r,FT.rounds);return`<span class="${ok?'pos':'muted'}">${ok?'✓':'✗'} ${esc(stkName(k,FT.rounds))}</span>`}).join('')}</div>`}
function stakesAfter(o,r,cells){if(!o||!o.stakes||r.sim||!FT.stakes)return;let $=0,f=0,n=0;for(const k of o.stakes){if(STK[k].ok(r,o.rounds)){const w=stakeReward(k,o);$+=w.$;f+=w.f;n++}}
 if(n){C.money+=$;C.fans=(C.fans||0)+f;cells.push(['Side goals',`${n}/${o.stakes.length} · +${money($)}`,'pos'],['Goal fans','+'+fansTxt(f),'pos'])}else cells.push(['Side goals','0/'+o.stakes.length,'neg'])}
function judges(){return[0,1,2].map(j=>{let a=0,b=0;FT.rd.forEach(r=>{if(!r)return;const c=scoreRound(r)[j];a+=c[0];b+=c[1]});return[a,b]})}
function decision(){const cards=judges(),pw=cards.filter(c=>c[0]>c[1]).length,ow=cards.filter(c=>c[1]>c[0]).length,win=pw>ow,draw=pw===ow;
 const method=draw?'Draw':(Math.max(pw,ow)===3?'UD':Math.min(pw,ow)===1?'SD':'MD');
 FT.res={win,draw,method,round:FT.rounds,time:FT.spar?'1:30':'3:00',cards,st:{...FT.st},kd:{p:F1.kdT,o:F2.kdT}};
 if(FT.spar||!SET.cuts){FT.ending={t:60,win};callout(draw?'Draw':'Decision','#ffffff')}else{FT.ending={t:0,win,hold:true};decisionShow()}}
/* Between rounds each boxer gets back part of the health he lost, more with better stamina.
   Knockdowns lower the ceiling he can recover to. */
function roundRecovery(){FT.rec={};for(const[e,k]of[[F1,'p'],[F2,'o']]){const cap=Math.max(30,(e.hpCap||100)-e.kdT*6),miss=Math.max(0,cap-e.hp),frac=(.24+clamp((e.d.regen-.065)/.045,0,1)*.16)*(e===F1&&G.fctx==='career'&&C?1+staffV('cutman'):1),g=Math.round(Math.min(miss,miss*frac*(e===F1&&FT.camp&&FT.camp.k==='cardio'?1.25:1)+3));e.hp=Math.min(cap,e.hp+g);e.gh=Math.max(e.gh||0,e.hp);FT.rec[k]=g}}
function docCheck(){if(FT.spar||FT.mode!=='fight'||FT.round<2)return false;
 /* the doctor only looks at the worst damage, and often lets it go on */
 const risk=e=>Math.max((e.cut||0)>=95?clamp(((e.cut||0)-92)/10,.25,.8):0,Math.max(e.swA||0,e.swB||0)>=100?.3:0);
 const bad=[F1,F2].filter(e=>risk(e)>0).sort((a,b)=>risk(b)-risk(a))[0];if(!bad)return false;
 if(Math.random()>risk(bad)){setTimeout(()=>callout(bad===F1?'The doctor lets you go on':'The doctor lets him go on','#ffd27a'),500);return false}
 FT.docStop=bad===F1?'you':'him';endFight(bad===F2,'TKO');FT.res.doc=FT.docStop;callout('Doctor stops it!','#ff6a6a');return true}
function endRound(){bell();if(docCheck())return;if(FT.round<FT.rounds){FT.between=true;roundRecovery();for(const e of[F1,F2]){e.swA=Math.max(0,(e.swA||0)-4);e.swB=Math.max(0,(e.swB||0)-4)}
  {const w=(F2.cut||0)>Math.max(F2.swA,F2.swB)?'cut':'eye';if(w==='cut')F2.cut=Math.max(0,F2.cut-22);else if(F2.swA>F2.swB)F2.swA=Math.max(0,F2.swA-26);else F2.swB=Math.max(0,F2.swB-26)}FT.corner=null;showBetween();setTimeout(()=>SFX.corner(),900);return}decision()}
function upFight(a){
 if(FT.paused||FT.between)return;if(FT.tut)tutTick();
 if(FT.ending){if(FT.ending.hold)return;FT.ending.t++;for(const e of[F1,F2])if(e.state==='down')e.t++;if(FT.ending.t===160){if(FT.spar||!SET.cuts||G.fctx==='drill')showResult();else playCS('win',winData(),showResult)}return}
 if(FT.intro>0){if(--FT.intro===34){callout('Fight!','#f6c23e');if(FT.home&&FT.round===1)setTimeout(()=>{callout('Home crowd!','#5fd068');crowd(.42,.12);chantSfx()},900)}return}
  if(!FT.spar&&FT.mode==='fight'&&!FT.rp&&F1.state!=='down'&&F2.state!=='down'&&FT.t-(FT.booT??0)>620&&(FT.t-(FT.lastAct??FT.t)>320||(FT.acts||[]).filter(x=>FT.t-x<480).length<3)){FT.booT=FT.t;booSfx();callout('Boooo!','#b8b8c8');VEN.hype=0}
 const dn=[F1,F2].find(e=>e.state==='down'||e.state==='getup');
 if(dn){FT.lastAct=FT.t;FT.booT=FT.t;const other=dn===F1?F2:F1;downTick(dn,a);if(!FT.ending&&dn.state==='down')toNeutral(other,dn);syncWorld();return}
 if(F1.ai)aiTick(F1,F2);else playerTick(F1,a);aiTick(F2,F1);if(Math.random()<.5){upEnt(F1,F2);upEnt(F2,F1)}else{upEnt(F2,F1);upEnt(F1,F2)}separate(F1,F2);syncWorld();F1.gHold=F1.guard?F1.gHold+1:0;
 FT.clock-=180/(SET.roundSec*60);if(!FT.clap&&FT.clock<=10&&FT.clock>0&&!FT.spar){FT.clap=1;SFX.clapper()}if(FT.clock<=0){FT.clock=0;endRound()}}
function showBetween(){const r=FT.rd[FT.round-1],s=FT.st,pct=(l,t)=>t>=5?Math.round(l/t*100)+'%':'—';scoreRound(r);
 const tot=judges(),rc=r.cards,mine=rc.filter(c=>c[0]>c[1]).length,his=rc.filter(c=>c[1]>c[0]).length;
 const adv=mine===3?'You won the round':his===3?'He won the round':mine>his?'You edged the round':his>mine?'He edged the round':'Even round',advS=mine===3||his===3?'on all three cards':mine||his?`${Math.max(mine,his)} of 3 cards`:'';
 const tip=F1.st<35?"You're punching yourself out. Pick your shots and let your stamina come back.":r.ol>r.pl+4?"He's out-landing you. Use your guard, then counter when he misses.":F2.d.tip;
 const jn=FT.jn||JUDGES.slice(0,3),cls=(a,b)=>a>b?'pos':a<b?'neg':'';
 const row=(lab,a,b,hi)=>`<tr><td class="${hi?cls(hi[0],hi[1]):''}">${a}</td><th>${lab}</th><td class="${hi?cls(hi[1],hi[0]):''}">${b}</td></tr>`;
 showOv(`<div class="ovp btwp">
 <div class="btwh"><span class="btwr">Round ${FT.round} of ${FT.rounds}</span><h2>${adv}</h2>${advS?`<span class="btwr">${advS}</span>`:''}</div>
 <div class="btw3">
  <section><h3>Judges <small>You–Him</small></h3><table class="b3t"><tr><th></th><th>Rd ${FT.round}</th><th>Total</th></tr>
   ${jn.map((n,j)=>`<tr><th><span>${esc(n.split(' ').slice(-1)[0])}</span><small>${JSN[jStyle(n)]}</small></th><td class="${cls(rc[j][0],rc[j][1])}">${rc[j][0]}–${rc[j][1]}</td><td class="${cls(tot[j][0],tot[j][1])}"><b>${tot[j][0]}–${tot[j][1]}</b></td></tr>`).join('')}</table>
   ${r.pk||r.ok?'<p class="b3n">Each knockdown costs a point.</p>':''}</section>
  <section><h3>Punches <small>this round</small></h3><table class="b3t ps3"><tr><td><b>You</b></td><th></th><td><b>Him</b></td></tr>
   ${row('Landed',`${r.pl}/${r.pt}`,`${r.ol}/${r.ot}`,[r.pl,r.ol])}${row('Accuracy',pct(r.pl,r.pt),pct(r.ol,r.ot))}${row('Power',r.pw,r.ow,[r.pw,r.ow])}${row('Body',r.pb,r.ob,[r.pb,r.ob])}${r.pk||r.ok?row('Knockdowns',r.pk,r.ok,[r.pk,r.ok]):''}</table>
   <p class="b3n">Fight: you ${s.pl}/${s.pt} · him ${s.ol}/${s.ot}</p></section>
  ${cornerUI()}
 </div>
 <p class="b3tip"><b>Coach:</b> ${esc(tip)}</p>
 ${FT.stakes?`<p class="b3n b3goal"><b class="gold">Side goals:</b> ${FT.stakes.map(k=>stakeLive(k)).join(' · ')}</p>`:''}
 <div class="b3gw"><button class="btn pri b3go" data-o="next">Start round ${FT.round+1}</button></div></div>`)}
function dmgTxt(e){const sw=Math.max(e.swA||0,e.swB||0),c=e.cut||0,o=[];if(c>=6)o.push(`cut ${c>=70?'<b class="neg">bad</b>':c>=40?'bleeding':'small'}`);if(sw>=12)o.push(`eye ${sw>=70?'<b class="neg">nearly shut</b>':sw>=40?'swelling':'puffy'}`);return o.join(', ')||'clean'}
function cornerUI(){const hb=(e,lab,g)=>`<div class="b3hp"><span>${lab}</span><i><b style="width:${Math.round(clamp(e.hp,0,100))}%"></b></i><em>${Math.round(e.hp)}${g>0?` <small class="pos">+${g}</small>`:''}</em></div>`,rec=FT.rec||{};
 const hp=`${hb(F1,'You',rec.p)}${hb(F2,'Him',rec.o)}`;
 if(FT.spar)return`<section class="cornerc"><h3>Health</h3>${hp}</section>`;
 const c=F1.cut||0,sw=Math.max(F1.swA||0,F1.swB||0),ch=FT.corner,b=(k,l,d)=>`<button class="btn sm ${ch===k?'pri':''}" data-o="corner" data-v="${k}" ${ch&&ch!==k?'disabled':''}>${l} <small>${d}</small></button>`;
 const opts=[c>=6||ch==='cut'?b('cut',ch==='cut'?'Cut closed ✓':'Close the cut',''):'',sw>=12||ch==='eye'?b('eye',ch==='eye'?'Eye iced ✓':'Ice the eye',''):'',F1.hp<99||ch==='rest'?b('rest',ch==='rest'?'Rested ✓':'Catch breath','+6'):''].filter(Boolean);
 return`<section class="cornerc"><h3>Your corner <small>pick one</small></h3>${hp}
 <p class="b3n">You: ${dmgTxt(F1)} · Him: ${dmgTxt(F2)}</p>${c>=88?'<p class="b3n neg">The doctor is watching your cut.</p>':(F2.cut||0)>=85?'<p class="b3n gold">The doctor is watching his cut.</p>':''}
 <div class="b3opts">${opts.length?opts.join(''):'<span class="b3n">Nothing to treat. You\'re fresh.</span>'}</div></section>`}
function showResult(){const r=FT.res,ttl=r.draw?'Draw':r.win?'You win!':'You lose',how=r.method==='KO'||r.method==='TKO'?`by ${r.method}, round ${r.round} (${r.time})${r.doc?' · doctor stoppage':''}`:r.method==='RTD'?'by retirement':r.draw?'Scorecards split':`by ${({UD:'unanimous',SD:'split',MD:'majority'})[r.method]} decision`;
 showOv(`<div class="ovp"><h2 style="color:${r.win?'var(--gold)':r.draw?'var(--ink)':'#ff8080'}">${ttl}</h2><p style="font-size:1.2em;color:var(--ink)">${how}</p>
 ${r.cards?`<div class="cards">${r.cards.map((c,j)=>{const n=(FT.jn||JUDGES)[j]||'';return`<span><small>${esc(n)}${n?' · '+JSS[jStyle(n)]:''}</small> ${c[0]}–${c[1]}</span>`}).join('')}</div>`:''}${FT.stakes&&!r.sim?stakesRes(r):''}
 <div class="cbox"><b>${r.st.pl} of ${r.st.pt}${r.st.pt>=10?` <small>${Math.round(r.st.pl/r.st.pt*100)}%</small>`:''}</b><span>Landed</span><b>${r.st.ol} of ${r.st.ot}${r.st.ot>=10?` <small>${Math.round(r.st.ol/r.st.ot*100)}%</small>`:''}</b><b>${r.kd.o}</b><span>Knockdowns</span><b>${r.kd.p}</b></div>
 <div class="row"><button class="btn pri" data-o="done">Continue</button></div></div>`)}
const HELP=`<div class="help"><b>Move</b><span>W/Up steps in, S/Down steps back, A/D or Left/Right circle him. Double-tap a direction to dash.</span>
<b>Punch</b><span>Press J (jab) or K (cross) to punch to the head. L throws a hook, I an uppercut.</span>
<b>Body</b><span>Hold Shift while you punch to dig to the ribs. Gets past a high guard and drains his stamina.</span>
<b>Guard</b><span>Hold Space to block head shots. You can't punch while guarding.</span>
<b>Slip</b><span>Press U to dodge a head shot, then punch back right away for a counter.</span>
<b>Power</b><span>Lights up when your meter is full. Press O for a huge shot.</span></div>
 <p class="note">Punches only land when you're in range and lined up with him. Punching drains stamina, and missing drains more. Clean shots, counters and slips fill your Power meter.</p>`;
const HELP_T=`<div class="help"><b>Move</b><span>Touch and drag anywhere on the left side. Up steps in, down steps back, left and right circle him. Flick the same way twice to dash.</span>
<b>Punch</b><span>Tap Jab (blue) or Cross (red) to punch to the head. Hold either one for a hook.</span>
<b>Body</b><span>Tap L body or R body to dig to the ribs. Hold either one for an uppercut.</span>
<b>Guard</b><span>Hold the yellow button to block head shots. You can't punch while guarding.</span>
<b>Slip</b><span>Tap to dodge a head shot, then punch back right away for a counter.</span>
<b>Power</b><span>Lights up when your meter is full. Tap for a huge shot.</span>
<b>Aim assist</b><span>Keeps you lined up with him. Change it in Settings → Touch controls.</span></div>
 <p class="note">Punches only land when you're in range and lined up with him. Punching drains stamina, and missing drains more. Clean shots, counters and slips fill your Power meter.</p>`;
function showHelp(start){FT.paused=true;showOv(`<div class="ovp" style="width:min(44em,100%);text-align:left"><h2 style="text-align:center">How to fight</h2>${TOUCH?HELP_T:HELP}<div class="row"><button class="btn pri" data-o="${start?'helpStart':'resume'}">${start?'Got it, let’s fight':'Back to the fight'}</button></div></div>`)}
function showPause(){FT.paused=true;
 if(FT.tut){coachStop();showOv(`<div class="ovp"><h2>Paused</h2><p>Coach Sal will wait.</p><div class="row"><button class="btn pri" data-o="resume">Resume</button><button class="btn" data-o="tutQuit">Leave the tutorial</button></div></div>`);return}
 if(FT.mode==='drill'){showOv(`<div class="ovp"><h2>Paused</h2><p>Quitting the drill costs nothing.</p><div class="row"><button class="btn pri" data-o="resume">Resume</button><button class="btn" data-o="quit">Quit drill</button></div></div>`);return}
 showOv(`<div class="ovp"><h2>Paused</h2><p>Round ${FT.round} of ${FT.rounds}, ${clockStr()} left.</p><div class="row"><button class="btn pri" data-o="resume">Resume</button><button class="btn" data-o="help">Controls</button><button class="btn${G.fctx==='career'?' towel':''}" data-o="${G.fctx==='career'?'towel':'quit'}">${G.fctx==='career'?'Throw in the towel':'Quit fight'}</button></div>${G.fctx==='career'?'<p class="note">Quitting counts as a loss.</p>':''}</div>`)}
ov.addEventListener('click',e=>{const b=e.target.closest('[data-o]');if(!b)return;const o=b.dataset.o;
   if(o==='corner'){if(FT.corner)return;const v=b.dataset.v,cm=1+((G.fctx==='career'&&C)?staffV('cutman'):0);FT.corner=v;
   if(v==='cut')F1.cut=Math.max(0,(F1.cut||0)-30*cm);else if(v==='eye'){if(F1.swA>=F1.swB)F1.swA=Math.max(0,F1.swA-34*cm);else F1.swB=Math.max(0,F1.swB-34*cm)}else F1.hp=Math.min(100,F1.hp+6);
   SFX.coin&&SFX.coin();const el=document.querySelector('.cornerc');if(el)el.outerHTML=cornerUI();return}
if(o==='next'){for(const f of[F1,F2]){f.hp=Math.min(100,f.hp+8+f.d.chn*.06);f.body*=.7;f.stMax=Math.max(55,100-f.body*.5)}FT.round++;beginRound()}
 else if(o==='resume'){FT.paused=false;hideOv()}  else if(o==='tutQuit'){FT.paused=false;tutEnd(false)}
 else if(o==='towel'){SFX.error&&SFX.error();showOv(`<div class="ovp towelc"><div class="towelic">🏳️</div><h2>Throw in the towel?</h2><p>Your corner stops the fight. This goes on your record as a <b>loss by retirement (RTD)</b>.</p><p class="warnl">This can't be undone. A loss stays on your record for good.</p><div class="row"><button class="btn pri" data-o="unpause">Keep fighting</button><button class="btn danger" data-o="quit">Yes, stop the fight</button></div></div>`)}
 else if(o==='unpause')showPause();
 else if(o==='help')showHelp(false);
 else if(o==='helpStart'){SET.seenHelp=true;saveSet();FT.paused=false;beginRound()}
 else if(o==='quit'){if(FT.mode==='drill'){exitFightView();FT.drill=null;go('train');return}FT.paused=false;FT.res={win:false,draw:false,method:'RTD',round:FT.round,time:elapsedStr(),cards:null,st:{...FT.st},kd:{p:F1.kdT,o:F2.kdT}};finishFight()}
 else if(o==='done')finishFight();
 else if(o==='decSkip')decSkip();
 else if(o==='drillDone'){drillHint('');const d=FT.drill;exitFightView();applyTraining(d.s,d.kind?d.acc:d.hits/d.n,d.kind==='bag'?'speed bag':d.kind==='run'?'sprints':'drill')}});
function finishFight(){const r=FT.res;exitFightView();FT.done&&FT.done(r)}
function enterFightView(){setTimeout(musSync,0);for(const k in hudC)delete hudC[k];FT.on=true;document.body.classList.add('infight');hideOv();fx.innerHTML='';cntEl.textContent='';promptEl.textContent='';$('#keys').style.display=SET.hints?'':'none'}
function exitFightView(){drillHint('');document.body.classList.remove('runmode');FT.on=false;setTimeout(musSync,0);crowd(0);FT.cam.hold=0;FT.slow=FT.stop=0;FT.flash=0;document.body.classList.remove('infight');hideOv();for(const k in hold)hold[k]=0;for(const k in keys)keys[k]=false;acts.length=0}

function simOdds(ps,f){const pO=EU(ovrStats(ps.stats))-Math.max(0,(ps.fat||0)-30)*.15,oO=EU(f.ovr??ovrOf(f.rating)),dmd=(DIFF[SET.diff]||DIFF.normal).sim;return 1/(1+Math.exp(-(pO+dmd-oO)/5.5))}
function simulate(ps,f,rounds){
 const p=simOdds(ps,f),win=Math.random()<p,wp=EU(win?ps.stats.pow:oppStats(f).pow),ko=Math.random()<clamp(.2+(wp-50)/110,.1,.7);
 const rd=ko?mri(1,rounds):rounds,kdW=ko?mri(1,3):mri(0,1),kdL=Math.random()<.2?1:0;
 let cards=null,method=ko?(Math.random()<.6?'KO':'TKO'):'UD',draw=false;
 if(!ko){const m=Math.round(mr(1,Math.max(2,rounds*.6)));cards=[0,1,2].map(()=>{const mm=Math.max(0,m+mri(-2,2));return[rounds*10-(win?0:mm)-kdL,rounds*10-(win?mm:0)-kdW]});
  const pw=cards.filter(c=>c[0]>c[1]).length,ow=cards.filter(c=>c[1]>c[0]).length;draw=pw===ow;method=draw?'Draw':Math.max(pw,ow)===3?'UD':Math.min(pw,ow)===1?'SD':'MD'}
 const thrown=rounds*mri(30,50),landed=Math.round(thrown*mr(.25,.45));
 return{win:draw?false:win,draw,method,round:rd,time:ko?`${mri(0,2)}:${String(mri(0,59)).padStart(2,'0')}`:'3:00',cards,sim:true,st:{pt:thrown,pl:landed,ot:mri(300,500),ol:mri(80,180)},kd:{p:win?kdL:kdW,o:win?kdW:kdL}}}

function botFight(pd,od,rounds,pOvr,gapAI){FT.mode='fight';FT.rounds=rounds;FT.round=1;FT.rd=[];FT.jn=[...JUDGES].sort(()=>Math.random()-.5).slice(0,3);FT.st={pt:0,pl:0,ot:0,ol:0};FT.ending=null;FT.res=null;FT.done=null;
 F1=mkEnt(pd,-45,31);F2=mkEnt(od,45,31);{const sd=SET.diff;SET.diff='hard';F1.ai=aiParams(pd,pOvr);SET.diff=sd}F1.ai.dmg=1;F2.ai=gapAI?oppAI(od,od.ovr,pOvr):aiParams(od,od.ovr);beginRound();
 for(let i=0;i<400000;i++){FT.t++;if(FT.between){for(const f of[F1,F2]){f.hp=Math.min(100,f.hp+8+f.d.chn*.06);f.body*=.7;f.stMax=Math.max(55,100-f.body*.5)}FT.round++;beginRound()}upFight([]);if(FT.ending&&FT.ending.t>=159)break}
 hideOv();return FT.res}
/* ================= training drill (mitts) ================= */
const DPOOL=['jab','cross','hook','upper','body','guard','slip'],DLBL={jab:'Jab!',cross:'Cross!',hook:matchMedia('(hover:none)').matches?'Hook! (hold Jab or Cross)':'Hook! (L)',upper:matchMedia('(hover:none)').matches?'Uppercut! (hold a Body button)':'Uppercut! (I)',body:matchMedia('(hover:none)').matches?'Body shot! (L or R body)':'Body shot! (Shift + punch)',guard:'Defend! (Guard or Slip)',slip:'Defend! (Guard or Slip)'};
function startDrill(s){drillHint('');setVenue({type:'gym',lvl:0,n:'home'});wrReset();const pd=fdef({name:C.name,look:C.look,height:C.height,reach:C.reach,stats:C.stats,style:C.style}),cd=fdef({name:'Coach',look:COACH,height:70,reach:72,stats:{pow:50,spd:50,sta:50,chn:50},style:'bp'});cd.coach=true;
 F1=mkEnt(pd,-18,31);F2=mkEnt(cd,18,31);FT.mode='drill';FT.st=null;FT.rd=[{p:0,o:0,pk:0,ok:0}];FT.round=1;FT.drill={s,n:12,i:0,t:0,len:60,cur:null,hits:0,phase:'ready',fb:''};
 $('#hPn').textContent=C.name;$('#plA').style.visibility=$('#plB').style.visibility='hidden';$('#rng').innerHTML='';G.fctx='drill';enterFightView();$('#hRd').textContent='Mitt drill: '+SN[s];bell()}
const DEASY=['jab','jab','cross','cross','hook','upper','guard','slip','body'];
function drillHint(k){document.querySelectorAll('.tb.hint').forEach(b=>b.classList.remove('hint'));if(!k)return;const sel=k==='guard'?'[data-h=guard]':k==='slip'?'[data-k=slip]':k==='body'?'[data-p=bjab],[data-p=bcross]':k==='hook'?'[data-p=jab],[data-p=cross]':k==='upper'?'[data-p=bjab],[data-p=bcross]':`.tb[data-p=${k}]`;document.querySelectorAll(sel).forEach(b=>b.classList.add('hint'))}
function drillNext(){const d=FT.drill;let q;do q=d.i<3?pick(['jab','cross']):pick(DEASY);while(q===d.cur&&Math.random()<.7);d.cur=q;d.phase='show';d.t=0;d.def=false;d.len=Math.round(Math.max(55,100-d.i*3.5)*(1.1-C.stats.spd/100*.2));drillHint(q);
 if(q==='guard'||q==='slip'){F2.state='punch';F2.pn={type:'cross',body:false,ph:'w',t:0,w:Math.round(d.len*.85),a:4,r:12}}}
function drillContact(a,b){const d=FT.drill;if(!d)return;
 if(a===F2){if(d.phase!=='show'||(d.cur!=='guard'&&d.cur!=='slip'))return;const ok=b.guard||b.state==='slip'||d.def;drillHint('');
  if(ok){d.hits++;d.fb='Nice!';snd(880,.06,'square',.05);snd(1320,.06,'square',.04,0,.05)}else{d.fb='Tagged! Guard or slip sooner';FT.shake=6;thump(.4,500);snd(90,.15,'square',.05)}d.phase='gap';d.t=0}
 else{const hp=hitPt(F2,a.pn.body);spark(hp.x,hp.y,'#ffffff');thump(.4,1400);F2.flinch=6}}
/* ----- speed bag and ring sprints, played in the real ring view like mitts ----- */
FT.runQ=[];
const runTap=sd=>{if(!document.body.classList.contains('runmode')||FT.paused)return;FT.runQ.push(sd);const b=document.querySelector(`#runPad [data-run="${sd}"]`);if(b){b.classList.add('hit');setTimeout(()=>b.classList.remove('hit'),80)}if(SET.haptic&&navigator.vibrate)try{navigator.vibrate(8)}catch(e){}};
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-run]');if(!b)return;e.preventDefault();e.stopPropagation();runTap(b.dataset.run)},true);
document.addEventListener('keydown',e=>{if(!document.body.classList.contains('runmode')||e.repeat)return;const k=e.key.toLowerCase();const sd=['arrowleft','a','j'].includes(k)?'L':['arrowright','d','k'].includes(k)?'R':null;if(!sd)return;e.preventDefault();e.stopPropagation();runTap(sd)},true);
function startDrill2(kind,s){drillHint('');setVenue(kind==='run'?{type:'road',lvl:0,n:'roadwork'}:{type:'gym',lvl:0,n:'home'});wrReset();
 const lk=kind==='run'?{...myLook(),run:1,shirt:pick(['#f2f2f2','#2b2b35','#ffd23a','#3aa0ff']),trim:C.look.trunks,shoes:pick(['#ff5a2a','#35e08b','#ffffff','#ff3d8a'])}:C.look,pd=fdef({name:C.name,look:lk,height:C.height,reach:C.reach,stats:C.stats,style:C.style}),cd=fdef({name:'-',look:COACH,height:70,reach:72,stats:{pow:50,spd:50,sta:50,chn:50},style:'bp'});cd.coach=true;
 F1=mkEnt(pd,kind==='run'?-300:-18,31);F2=mkEnt(cd,40,31);FT.mode='drill';FT.st=null;FT.rd=[{p:0,o:0,pk:0,ok:0}];FT.round=1;
 FT.drill=kind==='bag'?{kind,s,n:30,i:0,t:0,phase:'ready',next:0,iv:720,score:0,side:'L',fb:'',fbT:-9999,sw:0,hits:0,hitT:-9999}
  :{kind,s,t:0,phase:'ready',rep:0,reps:3,rt:0,dur:480,goal:600,dist:0,v:0,last:null,scores:[],hits:0,fb:''};
 $('#hPn').textContent=C.name;$('#plA').style.visibility=$('#plB').style.visibility='hidden';$('#rng').innerHTML='';G.fctx='drill';enterFightView();$('#hRd').textContent=kind==='bag'?'Speed bag':'Roadwork';FT.runQ=[];document.body.classList.toggle('runmode',kind==='run');bell()}
function runUI(next,v){if(runUI.n!==next){runUI.n=next;for(const b of document.querySelectorAll('#runPad .rf'))b.classList.toggle('next',b.dataset.run===next)}const bar=document.getElementById('runBar');if(bar){const w=Math.round(clamp(v,0,1)*100);if(runUI.w!==w){runUI.w=w;bar.style.width=w+'%'}}}
function drill2End(acc,msg){const d=FT.drill;d.phase='end';d.acc=clamp(acc,0,1);drillHint('');promptEl.textContent='';
 showOv(`<div class="ovp"><h2>${d.kind==='bag'?'Speed bag':'Roadwork'} done</h2><p style="font-size:1.2em;color:var(--ink)">${Math.round(d.acc*100)}%</p><p>${msg}</p><div class="row"><button class="btn pri" data-o="drillDone">See results</button></div></div>`)}
function upDrill2(a){const d=FT.drill;if(FT.paused||d.phase==='end')return;d.t++;const ms=d.t*16.67,ins=a.filter(v=>PT[v.replace(':b','')]).map(v=>/^jab/.test(v)||v==='hook'?'L':'R');
 if(d.kind==='bag'){playerTick(F1,a);F1.mv={mx:0,mz:0};upEnt(F1,F2);F1.x=-18;F1.z=31;F1.dir=1;F2.x=40;F2.z=31;F2.state='idle';F2.pn=null;
  if(d.phase==='ready'){promptEl.style.color='#fff';promptEl.textContent=d.t<70?'Speed bag':`${Math.max(1,Math.ceil((170-d.t)/34))}`;if(d.t>=170){d.phase='go';d.next=ms+d.iv}return}
  while(d.i<d.n&&ms-d.next>Math.min(260,d.iv*.5)){d.fb='Missed it';d.fbT=ms;d.i++;d.side=d.side==='L'?'R':'L';d.next+=d.iv;d.iv=Math.max(380,d.iv-10)}
  for(const sd of ins){if(d.i>=d.n)break;const dt=ms-d.next;if(dt<-Math.min(260,d.iv*.5)){d.fb='Too early';d.fbT=ms;snd(160,.05,'square',.03);continue}
   const q=sd!==d.side?0:Math.abs(dt)<95?1:Math.abs(dt)<190?.6:.3;d.score+=q;d.fb=q===1?'Perfect':q>=.6?'Good':q>0?(dt<0?'Early':'Late'):'Wrong hand';d.fbT=ms;d.hitT=ms;d.sw=sd==='L'?1:-1;
   d.i++;d.side=d.side==='L'?'R':'L';d.next+=d.iv;d.iv=Math.max(380,d.iv-10);if(q>0){snd(q===1?420:360,.05,'square',.05);noise(.04,1800,'bandpass',.35)}else snd(140,.08,'square',.04)}
  drillHint(d.i<d.n&&ms>d.next-d.iv*1.2?(d.side==='L'?'jab':'cross'):'');
  const showFb=ms-d.fbT<420;promptEl.textContent=showFb?d.fb:d.i<d.n?(d.side==='L'?'Left (Jab)':'Right (Cross)'):'';promptEl.style.color=showFb?(d.fb==='Perfect'?'#ffd95a':d.fb==='Good'?'#8ae6b2':d.fb==='Early'||d.fb==='Late'?'#fff':'#ff9a9a'):d.side==='L'?'#ffd95a':'#7fd0ff';
  if(d.i>=d.n&&ms>d.next-d.iv+500){const acc=d.score/d.n;drill2End(acc,acc>.85?'Fast hands. Coach nods.':acc>.6?'Good rhythm. Keep at it.':'Watch the ring and wait for it to touch the circle.')}}
 else{F1.z=31;F1.dir=1;F2.x=F1.x+70;F2.z=31;F2.state='idle';F1.state='idle';F1.pn=null;
  const tick=()=>{F1.x+=d.v;d.dist+=d.v;const w0=F1.walk||0;F1.walk=w0+d.v*.22;F1.vmx=Math.min(1,d.v*1.6);if(d.v>.4&&Math.floor(F1.walk/Math.PI)!==Math.floor(w0/Math.PI))for(let k=0;k<4;k++)FT.parts.push({x:NW/2+NEARDX+mr(-16,16),y:NH-6,vx:mr(-.6,.6),vy:mr(-.9,-.3),g:.03,t:0,life:22,c:'rgba(200,200,210,.55)',s:2});if(F1.x>=300){WR.th+=Math.PI;WR.c=Math.cos(WR.th);WR.s=Math.sin(WR.th);F1.x=-F1.x;thump(.3,500);snd(520,.05,'square',.04)}};
  if(d.phase==='ready'){F1.vmx=0;FT.runQ.length=0;runUI(null,0);promptEl.style.color='#fff';promptEl.textContent=d.t<70?`Sprint ${d.rep+1} of ${d.reps}`:`${Math.max(1,Math.ceil((170-d.t)/34))}`;if(d.t>=170){d.phase='run';d.rt=0;d.dist=0;bell()}return}
  if(d.phase==='run'){d.rt++;for(const sd of FT.runQ.splice(0)){d.v=Math.min(1.7,d.v+(sd!==d.last?.17:.05));d.last=sd;noise(.03,500,'lowpass',.2)}d.v=Math.max(0,d.v-.0075);tick();
   runUI(d.last==='L'?'R':'L',d.v/1.7);const left=Math.max(0,(d.dur-d.rt)/60);
   promptEl.style.color=d.dist>=d.goal?'#8ae6b2':'#fff';promptEl.textContent=d.v<.3&&d.rt>40?'Left, right, left, right…':`${Math.round(d.dist/8)} / 75 m · ${left.toFixed(1)}s`;
   if(d.rt>=d.dur){const sc=Math.min(1,d.dist/d.goal);d.scores.push(sc);d.rep++;d.phase='rest';d.rt=0;d.fb=sc>=1?'Made it!':`${Math.round(d.dist/8)} m`;runUI(null,0);FT.runQ.length=0;snd(sc>=1?880:300,.25,'square',.05)}}
  else if(d.phase==='rest'){d.rt++;d.v=Math.max(0,d.v-.03);FT.runQ.length=0;runUI(null,d.v/1.7);tick();promptEl.style.color=d.fb==='Made it!'?'#8ae6b2':'#fff';promptEl.textContent=d.rep>=d.reps?d.fb:`${d.fb} · breathe…`;
   if(d.rep>=d.reps&&d.rt>90){const acc=d.scores.reduce((x,y)=>x+y,0)/d.reps;drill2End(acc,acc>=1?'Every sprint on target. Lungs of steel.':acc>.75?'Strong legs today.':'Keep alternating left and right without stopping.')}
   else if(d.rep<d.reps&&d.rt>150){d.phase='run';d.rt=0;d.dist=0;d.last=null;bell()}}}}
function drawDrillProps(g){const d=FT.drill;if(!d)return;
 if(d.kind==='bag'){const bd=4,PL=108,ms=d.t*16.67,P=(dd,l,h)=>proj(dd,l-11,h);
  for(const l of[-16,16])pline(g,P(bd+14,l,PL),P(bd+14,l,PL+70),2,'#3a3e4a');
  const c=[P(bd-12,-20,PL),P(bd+16,-20,PL),P(bd+16,20,PL),P(bd-12,20,PL)],c2=[P(bd-12,-20,PL-5),P(bd-12,20,PL-5)];
  poly([[c[0].x,c[0].y],[c[3].x,c[3].y],[c2[1].x,c2[1].y],[c2[0].x,c2[0].y]],'#3a2a20');poly(c.map(p=>[p.x,p.y]),'#6a4a32');pline(g,c[0],c[3],1,'#8a6a4a');
  const ph=d.phase==='go'&&d.i<d.n?clamp(1-(d.next-ms)/d.iv,0,1):0,imp=d.sw*Math.max(0,1-(ms-d.hitT)/200),ang=Math.sin(ph*Math.PI)*.45*(d.side==='L'?1:-1)*.6+imp*.7,
   sw=P(bd,0,PL-2),bdx=bd-Math.sin(ang)*20,bh=PL-4-Math.cos(ang)*20,b=P(bdx,Math.sin(ang)*8,bh),s=b.s;
  pline(g,sw,b,1,'#8a8f9e');R(sw.x-2,sw.y-1,4,3,'#6a6f7c');ell(b.x,b.y,9.5*s,13*s,'#140c12');ell(b.x,b.y,8.5*s,12*s,'#b3202c');ell(b.x-3*s,b.y-4.5*s,3*s,5*s,'#e0505a');R(b.x-7.5*s,b.y+6*s,15*s,2*s,'#7a121c');
  if(d.phase==='go'&&d.i<d.n){const r=(13+Math.max(0,d.next-ms)*.05)*s;g.strokeStyle=d.side==='L'?'#ffd95a':'#7fd0ff';g.lineWidth=2;g.beginPath();g.arc(b.x,b.y,r,0,Math.PI*2);g.stroke();
   g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1;g.beginPath();g.arc(b.x,b.y,13*s,0,Math.PI*2);g.stroke()}}
 else{for(const x of[-300,300]){for(const l of[-40,40]){const w=axisToWorld(x,l),p=projW(w.x,w.y,0);if(p.rel<40)continue;const k=p.s;poly([[p.x-4*k,p.y],[p.x+4*k,p.y],[p.x,p.y-10*k]],'#ff7a1f');R(p.x-5*k,p.y-1,10*k,2,'#c85a10')}}}}

function upDrill(a){const d=FT.drill;if(d&&d.kind)return upDrill2(a);if(FT.paused||!d||d.phase==='end')return;d.t++;
 playerTick(F1,a);F1.mv={mx:0,mz:0};upEnt(F1,F2);if(F2.state==='punch')stepPunch(F2,F1);F1.x=-18;F2.x=18;F1.z=F2.z=31;F1.dir=1;F2.dir=-1;
 if(d.phase==='ready'){promptEl.textContent=d.t<45?'Get ready…':'Go!';promptEl.style.color='#fff';if(d.t>=70)drillNext();return}
 if(d.phase==='show'){promptEl.textContent=DLBL[d.cur];promptEl.style.color=d.cur==='guard'||d.cur==='slip'?'#ff9a9a':'#fff';
  if(d.cur==='guard'||d.cur==='slip'){if(F1.guard||F1.state==='slip')d.def=true}
  if(d.cur!=='guard'&&d.cur!=='slip'){const raw=a.find(v=>PT[v.replace(':b','')]),q=raw&&raw.replace(':b',''),body=kd('shift')||hold.body||!!(raw&&raw.endsWith(':b'));
   if(q&&F1.state==='punch'){const ok=d.cur==='body'?body:q===d.cur;if(ok){d.hits++;d.fb='Nice!';snd(880,.06,'square',.05);snd(1320,.06,'square',.04,0,.05)}else{d.hits+=.5;d.fb=d.cur==='body'?'Half point: use a Body button':`Half point: that was a ${q}`;snd(300,.1,'square',.04)}drillHint('');d.phase='gap';d.t=0}
   else if(d.t>=d.len){d.fb='Too slow';drillHint('');snd(90,.15,'square',.05);d.phase='gap';d.t=0}}}
 else if(d.phase==='gap'){promptEl.textContent=d.fb;promptEl.style.color=d.fb==='Nice!'?'#8ae6b2':d.fb.startsWith('Half')?'#ffd95a':'#ff9a9a';if(d.t>=32&&F2.state!=='punch'){if(++d.i>=d.n){d.phase='end';promptEl.textContent='';
  showOv(`<div class="ovp"><h2>Drill done</h2><p style="font-size:1.2em;color:var(--ink)">${d.hits%1?d.hits.toFixed(1):d.hits} of ${d.n} points</p><p>${d.hits>=10?'Coach is impressed.':d.hits>=7?'Solid session.':'Coach wants more focus next time.'}</p><div class="row"><button class="btn pri" data-o="drillDone">See results</button></div></div>`)}else drillNext()}}}
function coachMitts(){const d=FT.drill;if(!d||d.phase!=='show')return null;const c=d.cur;
 if(c==='jab')return{L:{x:-12,y:-134,s:1.1},t:'L'};if(c==='cross')return{R:{x:12,y:-134,s:1.1},t:'R'};if(c==='hook')return{L:{x:-22,y:-128,s:1.1},t:'L'};if(c==='upper')return{R:{x:9,y:-112,s:1.1},t:'R'};if(c==='body')return{L:{x:-10,y:-98,s:1.1},t:'L'};return null}

/* ================= stage render =================
   The ring is drawn into a 480x270 scene buffer, then copied 2x to the 960x540
   screen canvas. Knockdowns cut to an exact 1.5x zoom so pixels stay square. */
const scn=document.createElement('canvas');scn.width=NW;scn.height=NH;const sctx=scn.getContext('2d');
const vig=document.createElement('canvas');vig.width=NW;vig.height=NH;
function buildVig(a=.55){const g=vig.getContext('2d');g.clearRect(0,0,NW,NH);g.fillStyle=`rgba(4,2,6,${a})`;
 for(let y=0;y<NH;y++)for(let i=0;i<NW;i++){const dx=(i-NW/2)/(NW*.53),dy=(y-NH/2)/(NH*.6),v=clamp((Math.sqrt(dx*dx+dy*dy)-.74)/.36,0,1);if(v>BAYER[(i%4)+(y%4)*4]/16)g.fillRect(i,y,1,1)}}
function makeBg(){wrReset();camFollow({x:-40,z:31},true);drawScene(bgc.getContext('2d'),null,null)}
function camUpdate(){const c=FT.cam;if(c.hold>0)c.hold--}
function drawStage(){const kdv=F1&&F2&&(FT.cam.hold>0||['down','getup'].includes(F1.state)||['down','getup'].includes(F2.state));if(F1)camFollow(F1,!!FT.rp,kdv&&!['down','getup'].includes(F1.state)?70:0);const sx=FT.shake?mri(-2,2):0,sy=FT.shake?mri(-1,1):0;
 const opt={a:{},b:{}};if(FT.ending&&FT.mode==='fight'){if(FT.res&&/^(UD|SD|MD|Draw)$/.test(FT.res.method)){opt.a.wait=1;opt.b.wait=1}else if(!FT.res.draw){if(FT.ending.win){opt.a.cheer=1;opt.b.sad=1}else{opt.b.cheer=1;opt.a.sad=1}}}
 if(FT.mode==='drill'){if(FT.drill&&FT.drill.kind){opt.b.hide=1;opt.pre=drawDrillProps}else{const m=coachMitts();if(m){opt.b.mitt=m;opt.b.target=m.t}}}
 NOGLV=FT.mode==='drill'&&FT.drill&&FT.drill.kind==='run'&&F1?F1.d.look.skin:null;drawScene(sctx,F1,F2,opt);NOGLV=null;setView(sctx,1,0,0);if(FT.walk)drawWalkFx(sctx);
 for(const f of FT.flashes){sctx.fillStyle=f.t<2?'#ffffff':'#9a9aa8';sctx.fillRect(f.x,f.y,2,2)}
 if(F2&&SET.warn&&FT.mode==='fight'&&F2.state==='punch'&&F2.pn.ph==='w'&&F2.pn.type!=='jab'){const w=proj(dX(F2),lat(F2),178*SPK*F2.d.k),c2=F2.pn.type==='power'?'#f6c23e':'#ff4848',wx=Math.round(w.x),wy=Math.round(w.y);R(wx-3,wy-12,7,13,'#000');R(wx-2,wy-11,5,7,c2);R(wx-2,wy-3,5,2,c2)}
 for(const q of FT.parts){sctx.fillStyle=q.c;sctx.fillRect(Math.round(q.x),Math.round(q.y),q.s,q.s)}
 for(const k of FT.sparks){const r=3+k.t*1.8,c=k.t<5?k.c:'#8a8a99';sctx.fillStyle=c;for(let i=0;i<8;i++){const a=i*Math.PI/4+.2;for(let q=.45;q<=1;q+=.2)sctx.fillRect(Math.round(k.x+Math.cos(a)*r*q),Math.round(k.y+Math.sin(a)*r*q),2,2)}if(k.t<2){sctx.fillStyle='#ffffff';sctx.fillRect(Math.round(k.x)-3,Math.round(k.y)-3,6,6)}}
 for(const k of(FT.rings||[])){k.t++;const r=5+k.t*3.2,n=18;sctx.fillStyle=k.t<4?'#ffffff':k.t<7?'#ffe7a0':'rgba(255,220,140,.5)';for(let i=0;i<n;i++){const a=i/n*Math.PI*2;sctx.fillRect(Math.round(k.x+Math.cos(a)*r)-1,Math.round(k.y+Math.sin(a)*r*.8)-1,k.t<5?3:2,k.t<5?3:2)}}FT.rings=(FT.rings||[]).filter(k=>k.t<10);
 if(window.PFX)PFX.draw(sctx,{F1,F2,FT,hitPt});
 sctx.drawImage(vig,0,0);
 const c=FT.cam,zt=FT.rp?1.12:kdv&&FT.mode==='fight'?1.2:1;c.z=c.z||1;c.z+=(zt-c.z)*(FT.rp?.2:.08);if(Math.abs(c.z-zt)<.004)c.z=zt;
 if(c.z>1.001&&F1&&F2){const a=floorPt(F1),b=floorPt(F2),dn=[F1,F2].find(e=>['down','getup'].includes(e.state)),tx=dn?lerp((a.x+b.x)/2,floorPt(dn).x,.35):(a.x+b.x)/2,ty=Math.min(a.y,b.y)-38;c.fx=c.fx==null?tx:c.fx+(tx-c.fx)*.12;c.fy=c.fy==null?ty:c.fy+(ty-c.fy)*.12}
 const Z=c.z,sw=NW/Z,sh=NH/Z,ox=Z>1.001?Math.round(clamp(c.fx-sw/2,0,NW-sw)):0,oy=Z>1.001?Math.round(clamp(c.fy-sh/2,0,NH-sh)):0;
 ctx.imageSmoothingEnabled=false;ctx.fillStyle='#000';ctx.fillRect(0,0,960,540);ctx.drawImage(scn,ox,oy,sw,sh,sx*2,sy*2,960,540);
 if(Z>1.01){const bh=Math.round(36*clamp((Z-1)/.12,0,1));ctx.fillStyle='#000';ctx.fillRect(0,0,960,bh);ctx.fillRect(0,540-bh,960,bh)}
 if(FT.flash>0){ctx.fillStyle=`rgba(255,248,232,${(FT.flash*.55).toFixed(3)})`;ctx.fillRect(0,0,960,540)}}
const hudC={};
function setW(id,v){v=Math.round(clamp(v,0,100));if(hudC[id]!==v){hudC[id]=v;$('#'+id).style.width=v+'%'}}
function setT(id,v){if(hudC[id]!==v){hudC[id]=v;$('#'+id).textContent=v}}
function updHud(){if(FT.mode==='drill'){const d=FT.drill;setT('hClk',!d?'':d.kind==='bag'?Math.min(d.i,d.n)+'/'+d.n:d.kind==='run'?`Sprint ${Math.min(d.rep+1,d.reps)}/${d.reps}`:(d.hits%1?d.hits.toFixed(1):d.hits)+'/'+d.n);return}
 for(const[e,p]of[[F1,'P'],[F2,'O']]){e.gh=e.hp>e.gh?e.hp:Math.max(e.hp,e.gh-(FT.t-e.lastHit>20?.6:0));setW('h'+p+'hp',e.hp);setW('h'+p+'g',e.gh);setW('h'+p+'st',e.st/e.stMax*e.stMax);
  {const sw=Math.max(e.swA||0,e.swB||0),lv=v=>v>=70?3:v>=40?2:v>=12?1:0,cl=lv(e.cut||0),el=lv(sw),dk=cl+'_'+el;if(hudC['dm'+p]!==dk){hudC['dm'+p]=dk;$('#h'+p+'dm').innerHTML=(cl?`<em class="dmc${cl}">CUT${'!'.repeat(cl-1)}</em>`:'')+(el?`<em class="dme${el}">${el===3?'EYE SHUT':'SWOLLEN'}</em>`:'')}}
  const on=Math.floor(e.pw/25),full=e.pw>=100,key=on+(full?'f':'');if(hudC['pw'+p]!==key){hudC['pw'+p]=key;const el=$('#h'+p+'pw');el.classList.toggle('full',full);[...el.querySelectorAll('i')].forEach((q,i)=>q.classList.toggle('on',i<on))}}
 const pb=$('#padPw');if(pb&&hudC.pb!==(F1.pw>=100)){hudC.pb=F1.pw>=100;pb.classList.toggle('ready',hudC.pb)}
 setT('hPinfo',F1.st<25?'Gassed':F1.kdT?'Down ×'+F1.kdT:(F1.d.rec?F1.d.rec+' · ':'')+(F1.d.ovr?'OVR '+F1.d.ovr:''));setT('hOinfo',F2.st<25?'Gassed':F2.kdT?'Down ×'+F2.kdT:(F2.d.rec?F2.d.rec+' · ':'')+'OVR '+F2.d.ovr);{const a=$('#hPinfo'),b=$('#hOinfo');if(a)a.classList.toggle('dn',!!F1.kdT&&F1.st>=25);if(b)b.classList.toggle('dn',!!F2.kdT&&F2.st>=25)}  {const fe=$('#fight'),pa=$('#plA');if(fe&&pa&&pa.style.visibility!=='hidden'){const hb=Math.round(pa.getBoundingClientRect().bottom-fe.getBoundingClientRect().top);if(hudC.hb!==hb){hudC.hb=hb;fe.style.setProperty('--hb',hb+'px')}}}
 setT('hRd','Round '+FT.round+'/'+FT.rounds);setT('hClk',clockStr());
 setT('combo',F1.combo>=2&&FT.t-F1.lastLand<55?F1.combo+' hit combo':'');
 {const dist=F2.x-F1.x,dz=Math.abs(F2.z-F1.z),dnS=[F1,F2].some(e=>e.state==='down'||e.state==='getup'),key=dnS?'d':dz>4?'x':['jab','cross','hook','upper'].map(k=>dist<=PT[k].reach+F1.d.rb+2?1:0).join('');if(hudC.rng!==key){hudC.rng=key;$('#rng').innerHTML=key==='d'?'':key==='x'?'<b>Line up with him</b>':['Jab','Cross','Hook','Upper'].map((n,i)=>`<i class="${key[i]==='1'?'on':''}">${n}</i>`).join('')+(key==='0000'?' <b>Out of range</b>':'')}
  {const on=(key==='0000'||key==='x')&&FT.whiff!=null&&FT.t-FT.whiff<80&&!FT.rp&&!FT.ending&&!FT.between;if(hudC.si!==on){hudC.si=on;const el=$('#stepIn');if(el){el.textContent=key==='x'?'◀ Line up ▶':'▲ Step in ▲';el.classList.toggle('on',on)}}}}
 if(FT.keysT>0&&--FT.keysT===0)$('#keys').classList.add('fade');
 const dn=[F1,F2].find(e=>e.state==='down');const c=dn&&dn.count>0&&!FT.ending?String(dn.count):'';if(hudC.cnt!==c){hudC.cnt=c;cntEl.textContent=c;cntEl.style.color=dn===F1?'#ff6b6b':'#fff'}
 if(F1.state==='down'&&!FT.ending&&!FT.paused){if(!hudC.mash){hudC.mash=1;showOv(`<div class="ovp" style="margin-top:12em"><h2 style="font-size:1.6em">You're down!</h2><p>Hammer the punch keys to get up before ten.</p><div class="mash"><i id="mashBar"></i></div></div>`);ov.style.background='transparent'}const mb=$('#mashBar');if(mb)mb.style.width=clamp(F1.mash/F1.need*100,0,100)+'%'}
 else if(hudC.mash){hudC.mash=0;if(!FT.between&&!FT.paused&&!(FT.ending&&FT.ending.t>=160))hideOv();else ov.style.background=''}}

/* menu sprites: full-body portraits and a sparring scene on the home screen */
let DEMO=null;
function demoStep(e){if(e.state==='punch'){const n=e.pn;n.t++;if(n.ph==='w'&&n.t>=n.w){n.ph='a';n.t=0}else if(n.ph==='a'&&n.t>=n.a){n.ph='r';n.t=0}else if(n.ph==='r'&&n.t>=n.r){e.state='idle';e.pn=null}}}
function portrait(c,L,k){const g=c.getContext('2d'),W=c.width,H=c.height,m=SPR.m;if(m.width!==W){m.width=W;m.height=H}const mg=sprCtx(m);mg.clearRect(0,0,W,H);
 const e={state:'idle',guard:false,st:100,seed:1,walk:0,pn:null};setView(mg,.92*k,W/2,H-8);drawFrontFig(L,fpose(e),false,0);finishSprite(m,false);
 setView(g,1,0,0);g.fillStyle='#120a10';g.fillRect(0,0,W,H);for(let j=0;j<H*.55;j++){const hw=8+j*.6;g.fillStyle='rgba(255,236,200,.05)';for(let i=Math.round(W/2-hw)+(j%2);i<W/2+hw;i+=2)g.fillRect(i,j,1,1)}
 g.fillStyle='#22131c';g.fillRect(0,H-22,W,22);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(W/2-28,H-11,56,4);g.drawImage(m,0,0)}
function drawSprites(){if(FT.on)return;const cs=view.querySelectorAll('canvas.spr');if(!cs.length)return;
 for(const c of cs){const w=c.dataset.who;let L,k;if(w==='trophy'){if(C)drawTrophy(c);continue}
  if(w==='gymbg'){if(C)drawGymBg(c);continue}if(w==='gym'){if(C)drawGym(c);else{const sv=HOMESV.get();if(sv){C=sv;try{drawGym(c)}finally{C=null}}}continue}
 if(w==='hero'){if(!DEMO){const mk=(L,x0)=>mkEnt(fdef({name:'',look:L,height:70,reach:72,stats:{pow:50,spd:50,sta:50,chn:50},style:'bp'}),x0,31);DEMO=[mk(HERO,-20),mk({skin:'#e0a47a',hair:'short',hc:'#6b3d1f',facial:'beard',trunks:'#2f6fdf',trim:'#f2f2f2',gloves:'#1b1b1f'},20)];DEMO[1].dir=-1}
   const[a,b]=DEMO;if(FT.t%64===0){const e=FT.t%128===0?a:b;if(e.state==='idle'){e.state='punch';e.pn={type:pick(['jab','jab','cross','hook','upper']),body:Math.random()<.2,ph:'w',t:0,w:8,a:4,r:14}}}
   if(FT.t%150===40&&b.state==='idle')b.guard=!b.guard;demoStep(a);demoStep(b);
   const pv=[CAM.wx,CAM.wy,CAM.th],pw={...WR};wrReset();camFollow(a,true);const g=c.getContext('2d');drawScene(g,a,b);setView(g,1,0,0);g.drawImage(vig,0,0);CAM.wx=pv[0];CAM.wy=pv[1];CAM.th=pv[2];CAM.c=Math.cos(CAM.th);CAM.s=Math.sin(CAM.th);Object.assign(WR,pw);continue}
  if(c.dataset.drawn===String(FT.t>>4))continue;c.dataset.drawn=String(FT.t>>4);
  if(w==='draft'){L=G.cr.look;k=sizeK(G.cr.height)}else if(w==='me'){L=G.me.look;k=sizeK(G.me.height);if(G.offer&&G.offer.kind==='am')L={...L,hg:'#c8202e'}}else if(w==='roster'){const f=rSel();if(!f)continue;L={...f.look,stance:stanceOf(f)};k=sizeK(f.height)}else if(w==='exMe'||w==='exOpp'){const e=G.ex,id=w==='exMe'?e.me:e.opp,f=id==='CAREER'?G.exCB:divList(e.div).find(x=>x.id===id);if(!f||!f.look)continue;L={...f.look,stance:f.look.stance||stanceOf(f)};k=sizeK(f.height||70)}else if(w==='opp'){const f=G.offer.f||getF(G.offer.id);L=f.look;k=sizeK(f.height);if(G.offer.kind==='am')L={...L,hg:'#2a62d4'}}else continue;
  portrait(c,L,k)}}

/* ================= loading screen ================= */
const bootEl=$('#boot'),bctx=$('#bootCv').getContext('2d'),logoG=document.createElement('canvas'),logoW=document.createElement('canvas');
const BOOT={on:true,t:0,p:0,i:0,ready:false};
const TITLE_SRC='data:image/png;base64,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';
/* ---- title art: the two gloves clash, then keep pushing; every few seconds they pull back and slam again ---- */
const TART={img:new Image(),ok:false,t:0,last:-999,parts:[],flash:0,shake:0,ring:0,tw:[],lines:[]};
TART.img.onload=()=>{TART.ok=true};TART.img.src=TITLE_SRC;document.documentElement.style.setProperty('--title',`url("${TITLE_SRC}")`);
const artCv=$('#bootArt'),actx=artCv.getContext('2d');
const SEAM=[[776,0],[776,228],[752,300],[742,400],[738,520],[742,610],[770,705],[770,864]],HIT={x:768,y:364};
for(let i=0;i<22;i++)TART.tw.push({x:Math.round(Math.random()*1500/6)*6,y:Math.round((Math.random()<.5?60+Math.random()*200:600+Math.random()*240)/6)*6,ph:Math.random()*6.3,s:Math.random()<.3?2:1});
function tartImpact(big){TART.flash=big?1:.7;TART.shake=big?18:12;TART.ring=1;for(let i=0;i<(big?70:46);i++){const a=Math.random()*Math.PI*2,v=6+Math.random()*(big?20:15);TART.parts.push({x:HIT.x,y:HIT.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-3,l:30+Math.random()*30,c:['#fff3a6','#ffb43a','#ff5a2a','#9fe6ff','#ffffff'][i%5],s:Math.random()<.3?12:6})}
 if(!BOOT.on)return;try{if(AC&&SET.sound){thump(.9,140);noise(.25,900,'lowpass',.6)}}catch(e){}}
// the whole picture moves: it punches in, then every few seconds it winds back and snaps forward again
function tartZoom(t){const IN=30;if(t<IN){const p=t/IN;return{z:1.5-.5*p*p*p,a:Math.min(1,p*1.6),hit:false}}
 const c=(t-IN)%300,wind=16;if(c===0)return{z:1.06,a:1,hit:true};if(c<14)return{z:1+.06*Math.pow(1-c/14,2),a:1,hit:false};
 if(c>=300-wind){const p=(c-(300-wind))/wind;return{z:1-.035*Math.sin(p*Math.PI/2),a:1,hit:false}}return{z:1,a:1,hit:false}}
function drawBootArt(){if(!TART.ok)return;const t=TART.t++,g=actx,W=1536,H=864;g.setTransform(.5,0,0,.5,0,0);g.imageSmoothingEnabled=false;
 const Z=tartZoom(t);if(Z.hit)tartImpact(t<60);
 const sk=TART.shake>0?(TART.shake--,(Math.random()-.5)*TART.shake*1.6):0,bob=Math.round(Math.sin(t*.045)*1.6)*3,push=1+Math.max(0,Math.sin(t*.11))*.006;
 g.fillStyle='#140c2a';g.fillRect(0,0,W,H);
 g.save();g.globalAlpha=Z.a;g.translate(HIT.x+sk,HIT.y+bob+sk*.5);g.scale(Z.z*push*1.045,Z.z*push*1.045);g.translate(-HIT.x,-HIT.y);g.drawImage(TART.img,0,0);g.restore();
 // speed lines streaking outward
 if(TART.lines.length<12&&Math.random()<.25){const sd=Math.random()<.5?-1:1;TART.lines.push({x:HIT.x+sd*(120+Math.random()*200),y:Math.round((150+Math.random()*560)/6)*6,v:sd*(18+Math.random()*16),l:60+Math.random()*140,a:0})}
 g.save();g.globalCompositeOperation='lighter';for(const L of TART.lines){L.x+=L.v;L.a=Math.min(.45,L.a+.06);g.fillStyle=`rgba(183,156,255,${L.a})`;g.fillRect(Math.round(L.x/6)*6,L.y,L.l,6)}TART.lines=TART.lines.filter(L=>L.x>-200&&L.x<W+200);
 // glow at the point of impact
 const pulse=.55+.25*Math.sin(t*.12)+(Z.z<1?-.3:0)+TART.flash*.6,R1=180+30*Math.sin(t*.09);const gr=g.createRadialGradient(HIT.x,HIT.y,0,HIT.x,HIT.y,R1);gr.addColorStop(0,`rgba(255,240,180,${Math.max(0,pulse)*.55})`);gr.addColorStop(.4,`rgba(255,150,60,${Math.max(0,pulse)*.18})`);gr.addColorStop(1,'rgba(255,120,60,0)');g.fillStyle=gr;g.fillRect(HIT.x-R1,HIT.y-R1,R1*2,R1*2);
 // twinkling sparkles
 for(const s of TART.tw){const v=Math.sin(t*.07+s.ph);if(v<.2)continue;const k=s.s*6,a=(v-.2)/.8;g.fillStyle=`rgba(170,235,255,${a})`;g.fillRect(s.x,s.y-k,6,k*2+6);g.fillRect(s.x-k,s.y,k*2+6,6);g.fillStyle=`rgba(255,255,255,${a})`;g.fillRect(s.x,s.y,6,6)}
 // sparks and shockwave
 for(const p of TART.parts){p.x+=p.vx;p.y+=p.vy;p.vy+=.45;p.vx*=.97;p.l--;g.fillStyle=p.c;g.globalAlpha=Math.min(1,p.l/14);g.fillRect(Math.round(p.x/6)*6,Math.round(p.y/6)*6,p.s,p.s)}g.globalAlpha=1;TART.parts=TART.parts.filter(p=>p.l>0);
 if(TART.ring>0){const r=(1-TART.ring)*520+40;g.strokeStyle=`rgba(255,255,255,${TART.ring*.7})`;g.lineWidth=12*TART.ring+2;g.beginPath();g.ellipse(HIT.x,HIT.y,r,r*.62,0,0,7);g.stroke();TART.ring=Math.max(0,TART.ring-.045)}
 g.restore();
 if(TART.flash>0){g.fillStyle=`rgba(255,250,235,${TART.flash})`;g.fillRect(0,0,W,H);TART.flash=Math.max(0,TART.flash-.08)}}

const BOOTTIPS=['Body shots get past a high guard.','Slip a head shot, then fire back for a counter.','Double-tap a direction to dash in or out.','Land clean shots to fill your Power meter, then press O.','Punching nonstop drains stamina. Pick your shots.','Line up in depth before you throw.'];
const BTASK=[['Taping the gloves…',()=>{}],['Filling the seats…',()=>{WORLD()}],['Lighting the ring…',()=>{}],['Checking the scorecards…',()=>{}],['Ringing the bell…',()=>{}]];
function buildLogo(){const w=ptw('JAWBREAKER',5)+3,h=28;logoG.width=logoW.width=w;logoG.height=logoW.height=h;
 setView(logoG.getContext('2d'),1,0,0);ptext('JAWBREAKER',3,3,'#000000',5);ptext('JAWBREAKER',2,2,'#9a3214',5);ptext('JAWBREAKER',0,0,'#f6c23e',5);x.globalCompositeOperation='source-atop';x.fillStyle='#ffe08a';x.fillRect(0,0,w,5);x.fillStyle='#d9921c';x.fillRect(0,18,w,7);x.globalCompositeOperation='source-over';
 setView(logoW.getContext('2d'),1,0,0);ptext('JAWBREAKER',0,0,'#ffffff',5)}
const eob=t=>{const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(t-1,3)+c1*Math.pow(t-1,2)};
/* loading screen: two gloves touch, drawn side-on with real glove construction */
function sideGlove(gc,skin){const Rg=ramp(gc),S=ramp(skin);
 {const A={x:-300,y:34},B={x:-62,y:7},dx=B.x-A.x,dy=B.y-A.y,Ln=Math.hypot(dx,dy),nx=-dy/Ln,ny=dx/Ln,o=(p,k)=>({x:p.x+nx*k,y:p.y+ny*k}),P=(t)=>({x:A.x+dx*t,y:A.y+dy*t});limb(A,B,46,31,S[1]);limb(P(.35),P(.75),50,38,S[1]);limb(o(A,-3),o(B,-2),37,25,S[2]);limb(o(P(.35),-3),o(P(.73),-3),41,31,S[2]);limb(o(A,-12),o(B,-9),12,7,S[3]);limb(o(P(.42),-13),o(P(.68),-11),10,6,S[3]);limb(o(P(.46),-15),o(P(.62),-13),3,2,S[4]);limb(o(A,18),o(B,12),7,4,S[0]);limb(o(P(.55),5),o(P(.9),3),1.6,1.2,S[1])}poly([[-66,-11],[-56,-12],[-55,22],[-66,21]],'#e9e3d6');for(let i=0;i<4;i++)poly([[-66,-8+i*8],[-56,-12+i*8],[-56,-10+i*8],[-66,-6+i*8]],'#c9c1b2');
 poly([[-58,-15],[-16,-21],[-13,23],[-57,21]],Rg[2]);poly([[-58,-15],[-16,-21],[-15,-10],[-58,-6]],Rg[3]);poly([[-57,12],[-14,14],[-13,23],[-57,21]],Rg[1]);
 R(-52,-12,30,1.4,Rg[4]);
 poly([[-49,-17],[-31,-19],[-29,22],[-47,21]],Rg[1]);poly([[-49,-17],[-31,-19],[-31,-12],[-49,-10]],Rg[2]);poly([[-41,-18],[-38,-18.4],[-36,21.6],[-39,21.3]],'#f2efe8');
 R(-46,2,12,6,'#f2efe8');R(-45,3,10,4,Rg[0]);
 ell(9,0,35,27,Rg[0]);ell(8,-1,33.5,25.8,Rg[1]);ell(6,-3,31,23,Rg[2]);ell(25,-1,16,22,Rg[2]);
 ellC(8,0,33,25,Rg[1],27,13);ellC(25,0,15.5,21.5,Rg[1],27,12);
 ell(0,-14,25,9,Rg[3]);ell(-5,-18,12,3.4,Rg[4]);ell(28,-11,6,8,Rg[3]);ell(29,-14,2.5,3,Rg[4]);
 ell(-1,12,19,10,Rg[0]);ell(-1,11,17.5,8.6,Rg[1]);ell(-3,9,15,6.4,Rg[2]);ell(-7,7,8,2.4,Rg[3]);ell(15,13,5,5,Rg[1]);
 for(const[a,b]of[[22,14],[27,9],[18,18]])R(a,b,4,1.3,Rg[0]);
 poly([[-17,-21],[-14,-21],[-11,23],[-14,23]],Rg[0]);R(-13,-19,1.2,40,Rg[3])}
function bigGlove(gc,skin){const Rg=ramp(gc),S=ramp(skin),th=-.2,C=Math.cos(th),Sn=Math.sin(th),P=(u,v)=>({x:u*C-v*Sn,y:u*Sn+v*C}),
 E=(u,v,rx,ry,c)=>{const p=P(u,v);ell(p.x,p.y,rx,ry,c)},Q=(pts,c)=>poly(pts.map(([u,v])=>{const p=P(u,v);return[p.x,p.y]}),c),Lb=(u1,v1,u2,v2,w1,w2,c)=>limb(P(u1,v1),P(u2,v2),w1,w2,c);
 // forearm, lit from above
 Lb(-320,12,-116,6,60,50,S[1]);Lb(-320,7,-116,3,49,41,S[2]);Lb(-320,-7,-116,-8,17,13,S[3]);Lb(-300,-11,-150,-11,5,4,S[4]);Lb(-320,28,-116,22,9,6,S[0]);Lb(-250,14,-170,10,2,1.5,S[1]);
 // padded cuff opening
 E(-120,2,9,41,'#cfc7b8');E(-119,2,6,36,'#efe9de');
 // cuff
 Q([[-118,-40],[-26,-47],[-26,49],[-118,42]],Rg[2]);
 Q([[-118,-40],[-26,-47],[-26,-31],[-118,-25]],Rg[3]);Q([[-116,-37],[-28,-44],[-28,-40],[-116,-33]],Rg[4]);
 Q([[-118,22],[-26,27],[-26,49],[-118,42]],Rg[1]);Q([[-118,35],[-26,40],[-26,49],[-118,42]],Rg[0]);
 // band near the opening
 Q([[-110,-41],[-94,-42],[-94,45],[-110,43]],Rg[1]);Q([[-110,-41],[-94,-42],[-94,-29],[-110,-27]],Rg[2]);Q([[-97,-42],[-94,-42],[-94,45],[-97,45]],Rg[0]);
 // strap label
 Q([[-80,-12],[-46,-14],[-46,-6],[-80,-4]],'#f2efe8');Q([[-80,-6],[-46,-8],[-46,-6],[-80,-4]],'#b9b2a4');
 // fist
 E(14,-1,67,57,Rg[0]);E(12,-3,64,54,Rg[1]);E(7,-8,59,47,Rg[2]);E(36,3,35,45,Rg[2]);
 E(-4,-35,42,14,Rg[3]);E(-12,-41,18,5,Rg[4]);E(42,-24,14,12,Rg[3]);E(46,-30,5,4,Rg[4]);
 // seam between cuff and fist
 Lb(-28,-46,-24,49,3,3,Rg[0]);Lb(-25,-44,-21,46,1.5,1.5,Rg[3]);
 // curled fingers: broad rolls on the front face, separated by soft grooves
 for(const[u,v,rx,ry]of[[42,-26,22,14],[46,-9,23,14],[46,8,22,13.5],[40,24,19,11]]){E(u+1.5,v+2,rx,ry,Rg[1]);E(u-.5,v,rx,ry,Rg[2]);E(u-3,v-4,rx*.55,ry*.35,Rg[3])}
 E(30,-12,10,30,Rg[2]);
 // thumb tucked along the bottom
 Lb(-18,40,34,36,25,21,Rg[0]);Lb(-18,38,34,34,22,18,Rg[1]);Lb(-18,35,32,31,13,10,Rg[2]);Lb(-12,31,18,29,4,3,Rg[3]);E(35,35,12,10.5,Rg[1]);E(33,32,7,5,Rg[2]);
 for(let i=0;i<7;i++){const p=P(-14+i*7,26);R(p.x,p.y,2,1,Rg[1])}}
/* loading-screen glove: drawn as smooth shapes, then snapped to the pixel palette and outlined */
function vecGlove(gc,skin){const W=390,H=270,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true});
 const Rg=ramp(gc),S=ramp(skin),SC=.8,ANG=-.12,m=new DOMMatrix().translate(286,120).rotate(ANG*180/Math.PI).scale(SC).translate(-290,-104);
 g.setTransform(m);const lg=(x0,y0,x1,y1,st)=>{const q=g.createLinearGradient(x0,y0,x1,y1);for(const[o,col]of st)q.addColorStop(o,col);return q},D='#0c0608';
 const path=f=>{g.beginPath();f();g.closePath()};
 // forearm
 path(()=>{g.moveTo(-340,92);g.bezierCurveTo(-220,80,-60,72,50,74);g.lineTo(50,146);g.bezierCurveTo(-60,150,-220,166,-340,182)});
 g.fillStyle=lg(0,72,0,182,[[0,S[3]],[.2,S[3]],[.34,S[2]],[.72,S[1]],[1,S[0]]]);g.fill();
 g.fillStyle=S[4];g.globalAlpha=.55;g.beginPath();g.ellipse(-140,84,100,3.5,-.03,0,7);g.fill();g.globalAlpha=1;
 // cuff: tapered tube, wider toward the fist
 const cuff=()=>path(()=>{g.moveTo(44,66);g.bezierCurveTo(80,58,118,52,140,50);g.lineTo(144,160);g.bezierCurveTo(118,160,80,156,44,152);g.bezierCurveTo(50,124,50,94,44,66)});
 cuff();g.fillStyle=lg(0,50,0,160,[[0,Rg[1]],[.08,Rg[3]],[.2,Rg[3]],[.36,Rg[2]],[.68,Rg[1]],[.9,Rg[0]],[1,D]]);g.fill();
 g.fillStyle=Rg[4];g.globalAlpha=.7;g.beginPath();g.moveTo(52,68);g.bezierCurveTo(84,61,116,56,138,55);g.lineTo(138,58);g.bezierCurveTo(116,59,84,64,52,71);g.fill();g.globalAlpha=1;
 // cuff opening rim
 g.fillStyle=lg(0,62,0,154,[[0,Rg[2]],[.5,Rg[1]],[1,D]]);g.beginPath();g.ellipse(46,109,8,44,0,0,7);g.fill();g.fillStyle=Rg[3];g.globalAlpha=.6;g.beginPath();g.ellipse(44,96,3,22,0,0,7);g.fill();g.globalAlpha=1;
 // strap seams around the cuff
 g.save();cuff();g.clip();g.lineWidth=3;for(const x of[68,98]){g.strokeStyle=D;g.beginPath();g.moveTo(x,40);g.bezierCurveTo(x+6,80,x+6,130,x,170);g.stroke();g.strokeStyle=Rg[3];g.lineWidth=1.6;g.globalAlpha=.8;g.beginPath();g.moveTo(x+3.5,44);g.bezierCurveTo(x+9.5,80,x+9.5,130,x+3.5,166);g.stroke();g.globalAlpha=1;g.lineWidth=3}g.restore();
 // fist
 const fist=()=>path(()=>{g.moveTo(132,50);g.bezierCurveTo(146,22,184,10,222,12);g.bezierCurveTo(266,14,292,44,294,88);g.bezierCurveTo(296,134,276,170,238,182);g.bezierCurveTo(196,194,152,186,134,160)});
 fist();g.fillStyle=lg(0,10,0,192,[[0,Rg[3]],[.18,Rg[3]],[.38,Rg[2]],[.66,Rg[1]],[.88,Rg[0]],[1,D]]);g.fill();
 g.save();fist();g.clip();
 // front shading: knuckle face turns away from the light
 g.fillStyle=lg(240,0,296,0,[[0,'rgba(0,0,0,0)'],[1,'rgba(0,0,0,.28)']]);g.fillRect(230,0,80,200);
 // curled fingers: a separate mass under a deep crease, with finger divisions
 const fing=()=>path(()=>{g.moveTo(170,150);g.bezierCurveTo(196,120,248,106,296,112);g.lineTo(300,200);g.lineTo(150,200)});
 g.fillStyle=D;g.save();g.translate(0,-3);fing();g.fill();g.restore();
 fing();g.fillStyle=lg(0,108,0,190,[[0,Rg[3]],[.25,Rg[2]],[.6,Rg[1]],[1,Rg[0]]]);g.fill();
 g.strokeStyle=Rg[4];g.lineWidth=2.4;g.globalAlpha=.75;g.beginPath();g.moveTo(186,142);g.bezierCurveTo(206,124,246,114,290,116);g.stroke();g.globalAlpha=1;
 g.strokeStyle=D;g.lineWidth=2.6;for(const x of[212,240,266]){g.beginPath();g.moveTo(x,124-(x-212)*.12);g.quadraticCurveTo(x+4,160,x-4,196);g.stroke()}
 g.fillStyle=Rg[3];g.globalAlpha=.5;for(const x of[198,226,253,280]){g.beginPath();g.ellipse(x,134-(x-198)*.1,9,4,-.2,0,7);g.fill()}g.globalAlpha=1;
 // thumb: short lobe angled down and forward across the fingers
 const th=()=>path(()=>{g.moveTo(140,118);g.bezierCurveTo(158,106,186,108,204,124);g.bezierCurveTo(222,140,224,162,210,168);g.bezierCurveTo(194,176,164,160,146,146)});
 g.fillStyle=D;g.save();g.translate(1,3);th();g.fill();g.restore();
 th();g.fillStyle=lg(150,108,190,172,[[0,Rg[3]],[.35,Rg[2]],[.75,Rg[1]],[1,Rg[0]]]);g.fill();
 g.strokeStyle=Rg[4];g.lineWidth=2.4;g.globalAlpha=.7;g.beginPath();g.moveTo(150,116);g.bezierCurveTo(168,108,188,112,200,122);g.stroke();g.globalAlpha=1;
 // glossy highlight band across the top of the fist
 g.fillStyle=Rg[4];g.globalAlpha=.8;g.beginPath();g.moveTo(152,40);g.bezierCurveTo(176,20,222,16,256,30);g.bezierCurveTo(226,24,186,28,158,46);g.fill();
 g.fillStyle='#ffffff';g.globalAlpha=.6;g.beginPath();g.ellipse(200,24,16,3.2,-.1,0,7);g.fill();g.globalAlpha=1;
 g.restore();
 // seam where the cuff meets the fist
 g.strokeStyle=D;g.lineWidth=3.5;g.beginPath();g.moveTo(134,50);g.bezierCurveTo(126,90,126,130,136,162);g.stroke();
 g.strokeStyle=Rg[3];g.lineWidth=1.6;g.globalAlpha=.8;g.beginPath();g.moveTo(139,52);g.bezierCurveTo(131,90,131,130,141,160);g.stroke();g.globalAlpha=1;
 g.setTransform(1,0,0,1,0,0);
 const toRGB=a=>a.map(h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]}),PG=toRGB([...Rg,D]),PS=toRGB([...S,D]),cx0=m.transformPoint({x:50,y:110}).x;
 const img=g.getImageData(0,0,W,H),d=img.data;for(let i=0;i<d.length;i+=4){if(d[i+3]<110){d[i+3]=0;continue}const pal=((i>>2)%W)<cx0?PS:PG;let b=0,bd=1e9;for(let k=0;k<pal.length;k++){const p=pal[k],dr=d[i]-p[0],dg=d[i+1]-p[1],db=d[i+2]-p[2],dd=dr*dr*.3+dg*dg*.59+db*db*.11;if(dd<bd){bd=dd;b=k}}d[i]=pal[b][0];d[i+1]=pal[b][1];d[i+2]=pal[b][2];d[i+3]=255}
 g.putImageData(img,0,0);finishSprite(c,false);const cp=m.transformPoint({x:294,y:92});c.cx=cp.x;c.cy=cp.y;return c}
const GLV={};
function gloveSprites(){GLV.L0=vecGlove('#d7263d','#c98b5e');GLV.R0=vecGlove('#2f6fdf','#8d5a3b')}
const BP=[];
function bootGloves(g,t){if(!GLV.L0)gloveSprites();const T=t%180,CX=NW/2,GY=142,W=GLV.L0.width,H=GLV.L0.height,OX=GLV.L0.cx,OY=GLV.L0.cy,sm=x=>x*x*(3-2*x);
 let d,lift=0,k=0,rest=80;
 if(T<14)d=rest+8*sm(T/14);
 else if(T<40){const p=(T-14)/26;d=lerp(rest+8,0,p*p*(2-p));lift=-4*Math.sin(Math.PI*p)}
 else if(T<46){k=Math.sin(Math.PI*(T-40)/6);d=-6*k}
 else if(T<66){const p=(T-46)/20;d=8*(1-Math.pow(1-p,2.4))}
 else if(T<118)d=8+Math.sin((T-66)/8)*1;
 else{const p=(T-118)/62;d=lerp(8,rest,sm(p))}
 const RC=['#ff2a2a','#ff5a4a','#ff9a8a','#ffd0c8','#b80c18'],BC=['#2a7aff','#5aa0ff','#9ccaff','#d8ecff','#0c46c0'];
 const spray=(n,pw)=>{for(let i=0;i<n;i++){const red=Math.random()<.5,sd=red?-1:1,a=mr(-1.5,1.5),v=mr(.6,pw)*(Math.random()<.2?1.6:1);
  BP.push({x:CX+sd*mr(0,10),y:GY+mr(-40,40),vx:sd*Math.cos(a)*v,vy:Math.sin(a)*v,t:0,l:mri(30,110),c:pick(red?RC:BC),s:Math.random()<.12?3:Math.random()<.4?2:1})}};
 if(T===40)spray(520,7.5);if(T>40&&T<70)spray(6,2.2);
 const sh=T>=40&&T<46?(T%2?1:-1)*2:0,sx=1-.05*k,sy=1+.03*k,bob=Math.sin(t/23)*1,y=GY+lift+bob;
 setView(g,1,0,0);
 const hit=T>=40?Math.max(0,1-(T-40)/70):0,gl=.22+.75*hit+.2*Math.max(0,1-Math.abs(d)/60);
 g.globalCompositeOperation='lighter';
 for(const[c0,sd]of[['255,40,50',-1],['40,120,255',1]]){const gx=CX+sd*(30+d/2),gr=g.createRadialGradient(gx,GY,4,gx,GY,170);gr.addColorStop(0,`rgba(${c0},${(gl*.6).toFixed(3)})`);gr.addColorStop(.4,`rgba(${c0},${(gl*.22).toFixed(3)})`);gr.addColorStop(1,`rgba(${c0},0)`);g.fillStyle=gr;g.fillRect(0,0,NW,NH)}
 g.globalCompositeOperation='source-over';
 g.globalCompositeOperation='lighter';
 for(let i=BP.length-1;i>=0;i--){const q=BP[i];q.t++;q.vx*=.955;q.vy=q.vy*.955+.012;q.x+=q.vx;q.y+=q.vy;if(q.t>q.l||q.x<-4||q.x>NW+4){BP.splice(i,1);continue}g.globalAlpha=Math.min(1,(q.l-q.t)/30);g.fillStyle=q.c;g.fillRect(Math.round(q.x),Math.round(q.y),q.s,q.s);const sp=Math.abs(q.vx)+Math.abs(q.vy);if(sp>2){g.globalAlpha*=.5;g.fillRect(Math.round(q.x-q.vx),Math.round(q.y-q.vy),1,1)}}
 g.globalAlpha=1;g.globalCompositeOperation='source-over';
 const XL=CX-d/2+sh,XR=CX+d/2+sh;
 g.drawImage(GLV.L0,Math.round(XL-OX*sx),Math.round(y-OY*sy),Math.round(W*sx),Math.round(H*sy));
 g.save();g.translate(Math.round(XR),0);g.scale(-1,1);g.drawImage(GLV.R0,Math.round(-OX*sx),Math.round(y-OY*sy),Math.round(W*sx),Math.round(H*sy));g.restore();}


function drawBoot(){const t=BOOT.t,g=bctx,sm=x=>x*x*(3-2*x);setView(g,1,0,0);g.clearRect(0,0,NW,NH);drawBootArt();
 {const band=g.createLinearGradient(0,150,0,NH);band.addColorStop(0,'rgba(4,3,10,0)');band.addColorStop(.5,'rgba(4,3,10,.72)');band.addColorStop(1,'rgba(4,3,10,.94)');g.fillStyle=band;g.fillRect(0,150,NW,NH-150)}
 const fa=Math.min(1,Math.max(0,(t-30)/40)),lw=logoG.width,lx=Math.round(NW/2-lw/2),ly=Math.round(190+(1-sm(fa))*14);g.globalAlpha=fa;g.drawImage(logoG,lx,ly);
 const sub='BOXING',sw=ptw(sub,1)+(sub.length-1)*4;let sx=Math.round(NW/2-sw/2);for(const ch of sub){ptext(ch,sx+1,ly+33,'#000000',1);ptext(ch,sx,ly+32,'#d8d2c8',1);sx+=ptw(ch,1)+4}g.globalAlpha=1;

 if(!BOOT.ready){R(NW/2-60,261,120,2,'rgba(255,255,255,.14)');R(NW/2-60,261,Math.round(120*BOOT.p),2,'#f6c23e')}
 g.drawImage(vig,0,0)}
function bootTick(){BOOT.t++;if(BOOT.ready)return;const want=Math.min(1,BOOT.t/150);
 if(BOOT.p<want)BOOT.p=Math.min(want,BOOT.p+.012);const idx=Math.min(BTASK.length-1,Math.floor(BOOT.p*BTASK.length));
 if(idx>=BOOT.i){const tk=BTASK[BOOT.i];if(tk){$('#bootMsg').textContent=tk[0];try{tk[1]()}catch(e){}}BOOT.i++}
 if(BOOT.p>=1&&BOOT.fonts){BOOT.ready=true;bootEl.classList.add('ready')}}
function startGame(){if(!BOOT.ready||!BOOT.on)return;BOOT.on=false;audio();setTimeout(musSync,700);bell();bootEl.classList.add('out');setTimeout(()=>{bootEl.style.display='none'},600)}
bootEl.addEventListener('pointerdown',e=>{e.preventDefault();startGame()});
$('#bootTip').textContent='Tip: '+pick(BOOTTIPS);
try{(document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(()=>{BOOT.fonts=true},()=>{BOOT.fonts=true});setTimeout(()=>{BOOT.fonts=true},3000)}catch(e){BOOT.fonts=true}

/* ================= main loop ================= */
let last=performance.now(),acc=0;
/* ================= cutscenes & replays ================= */
/* Weigh-in and ring walk play before a fight, the winner scene after it. Each is drawn on its own
   480x270 canvas over the screen; tap to skip. Replays re-run recorded fight frames in slow motion. */
let NOGLV=null;
const CS={on:null,t:0,dur:0,d:null,done:null};
const csc=document.createElement('canvas');csc.width=480;csc.height=270;csc.id='cs';
const csCap=document.createElement('div');csCap.id='csCap';
const CSF=[0,1,2].map(()=>{const c=document.createElement('canvas');c.width=260;c.height=300;return c}),CSB=document.createElement('canvas');CSB.width=380;CSB.height=330;
function playCS(kind,d,done){if(!SET.cuts){done&&done();return}CS.on=kind;CS.t=0;CS.d=d;CS.done=done;CS.dur={weigh:600,walk:330,win:420,press:520,retire:640,medal:470,locker:520,loss:420,montage:480,bday:420}[kind];CS.hold=false;CS.a=0;CS.talkT=0;CS.cf=[];CS.fl=[];CS.flash=0;CS.shake=0;CS.raised=0;CS.rel=0;
 if(kind==='walk')crowd(.3,.14);if(kind==='weigh'){for(let i=0;i<3;i++)noise(.06,5000,'highpass',.2,i*.12)}
 csc.style.display='block';csCap.style.display='block';csCap.innerHTML='';document.body.classList.add('cson');releaseTouch()}
function endCS(){if(!CS.on)return;const f=CS.done;CS.on=null;CS.done=null;csc.style.display='none';csCap.style.display='none';document.body.classList.remove('cson');f&&f()}
const fakeE=(look,x={})=>({seed:1.3,state:'idle',t:0,pn:null,guard:false,st:100,stMax:100,walk:0,vmx:0,vmz:0,hitF:0,flinch:0,dir:1,x:0,z:31,hp:100,body:0,q:[],d:{look,k:1,name:''},...x});
function figF(i,look,opt,s,hands){const c=CSF[i],cg=sprCtx(c);cg.clearRect(0,0,260,300);let P;try{P=fpose(fakeE(look),opt||{})}catch(e){P=fpose(fakeE(look),{})}
 if(hands){P.gL={x:-31,y:-78,s:.9};P.gR={x:31,y:-78,s:.9}}NOGLV=hands?look.skin:null;setView(cg,s,130,236);drawFrontFig(look,P,false,0);NOGLV=null;finishSprite(c,false);return c}
function figB(look,walk,s){const c=CSB,cg=sprCtx(c);cg.clearRect(0,0,380,330);const e=fakeE(look,{walk,vmx:1.4});let P;try{P=bpose(e,e)}catch(er){P=bpose(fakeE(look),fakeE(look))}setView(cg,s,190,320);drawBackFig(look,P);finishSprite(c,false);return c}
function csPeople(){const L=VEN.items.filter(it=>it.c2);if(L.length>8)return L;const out=[];for(let i=0;i<24;i++){const p=person(true,1,false);out.push({c:sprSeated(p,false),c2:sprSeated(p,true),ph:i*97})}return out}
function cap(h){if(csCap._h!==h){csCap._h=h;csCap.innerHTML=h}}
function drawCS(){const g=csc.getContext('2d'),t=CS.t,d=CS.d;g.imageSmoothingEnabled=false;g.setTransform(1,0,0,1,0,0);
 const gym=VEN.type==='gym'||VEN.type==='conv';
 if(CS.on==='weigh'){drawWeighCS(g,t,d,gym)}
 else if(CS.on==='walk'){
  const lit=gym?.75:.35,bg=g.createLinearGradient(0,0,0,270);bg.addColorStop(0,gym?'#4a3a40':'#07060f');bg.addColorStop(.36,gym?'#2c2634':'#120f22');bg.addColorStop(1,gym?'#3b2c26':'#0a0812');g.fillStyle=bg;g.fillRect(0,0,480,270);
  const Y0=96,F=175,sp=Math.min(1,t/30)*.045*(d.old?.78:1);CS.z=(CS.z||0)+sp;
  const rw=30,ry=Y0-8;g.fillStyle='#3a3e4a';g.fillRect(240-rw-3,ry+8,rw*2+6,6);g.fillStyle=VEN.type==='gym'||VEN.type==='conv'?'#3f6fb8':'#c9d6e6';g.fillRect(240-rw,ry,rw*2,8);g.strokeStyle='#e8e8f0';g.lineWidth=1;for(const k of[0,4,8]){g.beginPath();g.moveTo(240-rw,ry-4-k);g.lineTo(240+rw,ry-4-k);g.stroke()}
  const gl=g.createRadialGradient(240,ry,4,240,ry,90);gl.addColorStop(0,'rgba(255,240,200,.55)');gl.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=gl;g.fillRect(140,0,200,200);
  g.fillStyle=gym?'#b07a4a':'#2a1a20';g.beginPath();g.moveTo(240-14,Y0);g.lineTo(240+14,Y0);g.lineTo(380,270);g.lineTo(100,270);g.fill();g.fillStyle=gym?'rgba(0,0,0,.12)':'rgba(200,30,50,.35)';g.beginPath();g.moveTo(240-10,Y0);g.lineTo(240+10,Y0);g.lineTo(350,270);g.lineTo(130,270);g.fill();
  const P=csPeople(),ROWS=[];for(let s of[-1,1])for(let r=0;r<3;r++)for(let k=0;k<14;k++){const it=P[(k*7+r*3+(s>0?5:0))%P.length];let z=((k*0.9+r*.3-CS.z)%12.6+12.6)%12.6+.9;ROWS.push({it,s,r,z})}
  ROWS.sort((a,b)=>b.z-a.z);for(const q of ROWS){const k=F/q.z,x=240+q.s*(0.62+q.r*.42)*k,y=Y0+k*1.0,h=.62*k;if(y>300)continue;const c=((Math.floor((t+q.it.ph)/18))%5===0)?q.it.c2:q.it.c,w=c.width*h/c.height;g.globalAlpha=clamp(1.2-q.z/12,.25,1)*(gym?1:.9);g.drawImage(c,Math.round(x-w/2),Math.round(y-h),Math.round(w),Math.round(h));g.globalAlpha=1;
   if(!gym&&Math.random()<.0025){g.fillStyle='#fff';g.fillRect(Math.round(x)-3,Math.round(y-h*.7),7,1);g.fillRect(Math.round(x),Math.round(y-h*.7)-3,1,7)}}
  const sl=g.createRadialGradient(240,215,6,240,215,95);sl.addColorStop(0,`rgba(255,244,214,${lit*.55})`);sl.addColorStop(1,'rgba(255,244,214,0)');g.fillStyle=sl;g.fillRect(120,90,240,180);
  g.fillStyle='rgba(255,244,214,.07)';g.beginPath();g.moveTo(225,0);g.lineTo(255,0);g.lineTo(320,270);g.lineTo(160,270);g.fill();
  const wb=Math.round(Math.abs(Math.sin(t*.16))*1.5),c=figB(d.look,t*.16,.7);g.drawImage(c,240-190*1,286-320+wb);
  if(d.belts&&d.belts.length){g.save();g.translate(241,212+wb);g.rotate(-.95);drawBelt(g,-30,34,0,d.belts[0],.8,0,0);g.restore();g.fillStyle='#120a10';g.fillRect(258,180+wb,12,7);g.fillStyle='#e8b52e';g.fillRect(259,181+wb,10,5);g.fillStyle='#fff3b0';g.fillRect(259,181+wb,10,1)}
  if(t<14){g.fillStyle=`rgba(0,0,0,${1-t/14})`;g.fillRect(0,0,480,270)}
  cap(`<b>${esc(d.n)}</b><span>${d.nick?`“${esc(d.nick)}” · `:''}${esc(d.rec)}${d.home?` · fighting out of ${esc(d.home)}`:''}</span><span class="dim">${esc(d.ven||'')}</span>`)}
 else if(CS.on==='win')drawWinCS(g,t,d,gym);else if(CS.on==='press')drawPressCS(g,t,d);else if(CS.on==='retire')drawRetireCS(g,t,d);else if(CS.on==='medal')drawMedalCS(g,t,d);else if(CS.on==='locker')drawLockerCS(g,t,d);else if(CS.on==='loss')drawLossCS(g,t,d);else if(CS.on==='montage')drawMontageCS(g,t,d);else if(CS.on==='bday')drawBdayCS(g,t,d)}
/* ---- winner scene: the ref holds both wrists, raises the winner's arm, then the winner celebrates ---- */
const WREF={skin:'#c98b5e',hair:'short',hc:'#3a3a40',facial:'mustache',trunks:'#1c1c24',trim:'#1c1c24',gloves:'#c98b5e',stance:'orth'};
const ease=x=>x<=0?0:x>=1?1:1-Math.pow(1-x,3),easeB=x=>{if(x<=0)return 0;if(x>=1)return 1;const c=1.9;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)};
/* 2-bone arm: hand target (hx,hy) in figure units, elbow bends outward */
function armIK(s,hx,hy,l=30){const sh={x:s*28,y:-120},wy=hy+9,dx=hx-sh.x,dy=wy-sh.y,D=Math.min(Math.hypot(dx,dy),l*2-.5),a=Math.acos(clamp(D/(2*l),-1,1)),base=Math.atan2(dy,dx),bend=s*(dy<0?1:-1),an=base+bend*a*(dy<0?1:.4);
 return{x:hx/1.15,y:hy,s:1,el:{x:sh.x+Math.cos(an)*l,y:sh.y+Math.sin(an)*l}}}
function figW(i,look,arms,s,o={}){const c=CSF[i],cg=sprCtx(c);cg.clearRect(0,0,260,300);const lk={...look,stance:'orth'},P=fpose(fakeE(lk),{arms,tw:o.tw??0,face:o.face});P.by+=o.by||0;P.hy+=o.hy||0;
 NOGLV=o.hands?look.skin:null;setView(cg,s,130,236);drawFrontFig(lk,P,o.coach||false,0);NOGLV=null;finishSprite(c,false);return c}
/* screen point of a figure-unit point */
const wsp=(fx,fy,F)=>({x:F.x+fx*F.s,y:F.y+fy*F.s}),wfp=(sx,sy,F)=>({x:(sx-F.x)/F.s,y:(sy-F.y)/F.s});

/* ================= more cutscenes: medals, locker room, losses, training montage, birthdays ================= */
const csF=(i,look,L,R,s,o={})=>figW(i,look,{L:armIK(-1,L.x,L.y),R:armIK(1,R.x,R.y)},s,o);
const csPut=(g,c,X,Y)=>g.drawImage(c,Math.round(X)-130,Math.round(Y)-236);
const ordN=n=>n+(n%100>=11&&n%100<=13?'th':['th','st','nd','rd'][n%10]||'th');
const csOthers=n=>{const L=Object.values((C&&C.world&&C.world.f)||{}).filter(f=>f&&f.look);const out=[];for(let i=0;i<n;i++)out.push(L.length?{...L[(i*7+C.week)%L.length].look,stance:'orth'}:{...SAL_LOOK,hc:'#2a2220',facial:'none'});return out};
const csR=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
function csConfetti(n,x0,x1,y){for(let k=0;k<n;k++)CS.cf.push({x:mr(x0,x1),y:y+mr(-10,10),vx:mr(-2.2,2.2),vy:mr(-6,-2),g:.08,c:pick(['#ffc83d','#ff3d5a','#3d8bff','#ffffff','#35e08b','#ff9bd2']),w:mri(2,3)})}
function csConfettiDraw(g){for(const p of CS.cf){p.x+=p.vx;p.y+=p.vy;p.vy+=p.g;p.vx*=.99;g.fillStyle=p.c;g.fillRect(Math.round(p.x),Math.round(p.y),p.w,p.w>2?1:2)}CS.cf=CS.cf.filter(p=>p.y<300)}
function csFlashes(g,t,n,y0=20,y1=120){for(let k=0;k<n;k++){if(Math.random()<.04){const x=mri(0,480),y=mri(y0,y1);g.fillStyle='rgba(255,255,255,.95)';g.fillRect(x-4,y,9,1);g.fillRect(x,y-4,1,9);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x-2,y-2,5,5)}}}
/* a locker room: steel lockers, a bench, a buzzing light */
function csLocker(g,t,dim){const bg=g.createLinearGradient(0,0,0,210);bg.addColorStop(0,'#1f2833');bg.addColorStop(1,'#2e3946');g.fillStyle=bg;g.fillRect(-40,-40,560,260);
 for(let i=0;i<13;i++){const x=-24+i*40;csR(g,x,34,38,160,'#4d6274');csR(g,x,34,38,2,'#6d8597');csR(g,x+36,34,2,160,'#33434f');for(let v=0;v<4;v++)csR(g,x+8,44+v*4,22,1,'#2c3944');csR(g,x+30,110,3,12,'#c9d3dc');csR(g,x+15,60,8,5,'#d9d4b8');ptext(String(i+1),x+16,61,'#4d4a3a',1)}
 csR(g,-40,194,560,80,'#383b44');for(let k=0;k<12;k++)csR(g,-40+k*48,194,1,80,'#30323a');csR(g,-40,194,560,2,'#262830');
 csR(g,30,214,420,9,'#8a5a35');csR(g,30,214,420,2,'#a8734a');for(const lx of[60,240,420])csR(g,lx,223,6,26,'#5a3a22');
 const on=dim||(Math.floor(t/7)%23!==0);csR(g,150,6,180,6,on?'#eaf6ff':'#9aa6b0');if(on){const gl=g.createRadialGradient(240,10,4,240,10,200);gl.addColorStop(0,'rgba(220,240,255,.28)');gl.addColorStop(1,'rgba(220,240,255,0)');g.fillStyle=gl;g.fillRect(-40,-40,560,320)}
 if(dim){g.fillStyle='rgba(4,6,18,.42)';g.fillRect(-40,-40,560,340)}}
/* hand wraps over bare fists */
function csWrap(g,X,Y,s,hx,hy,k){if(k<=0)return;const px=X+hx/1.15*s,py=Y+hy*s,w=Math.round(9*s+2),h=Math.round(lerp(2,9,k)*s+1);csR(g,px-w/2,py-h/2,w,h,'#f1f1f4');csR(g,px-w/2,py-h/2+h-1,w,1,'#c9cad2')}

/* 1. amateur medal ceremony */
function drawMedalCS(g,t,d){const z=1+.06*ease(Math.min(1,t/470));g.setTransform(z,0,0,z,240-240*z,150-150*z);setView(g,1,0,0);
 const bg=g.createLinearGradient(0,0,0,200);bg.addColorStop(0,'#1d2c55');bg.addColorStop(1,'#2a3f6a');g.fillStyle=bg;g.fillRect(-40,-40,560,260);
 const P=csPeople();for(let r=0;r<3;r++){csR(g,-40,52+r*24,560,24,r%2?'#2b3560':'#25305a');for(let k=0;k<18;k++){const it=P[(k*5+r*7)%P.length],c=(t>200&&(k+r)%3===0&&Math.floor((t+it.ph)/10)%2===0)?it.c2:it.c,h=22+r*4,w=c.width*h/c.height;g.globalAlpha=.55+r*.12;g.drawImage(c,k*30+(r%2)*15-12,40+r*24,w,h);g.globalAlpha=1}}
 const bn=(d.tour||'TOURNAMENT').toUpperCase(),bw=ptw(bn,2)+28;csR(g,240-bw/2,8,bw,22,'#c8202e');csR(g,240-bw/2,28,bw,2,'#7a1018');ptext(bn,240-ptw(bn,2)/2,13,'#ffffff',2);
 csR(g,-40,176,560,104,'#c89b62');for(let k=0;k<14;k++)csR(g,-40+k*42,176,1,104,'#b5874f');csR(g,-40,176,560,2,'#a8794a');// floor and podium sit high enough that the caption doesn't hide them
 const blocks=[[192,288,150,'1','#f6c23e'],[108,192,163,'2','#cfd6e0'],[288,372,175,'3','#c47b3a']];
 for(const[x0,x1,top,n,c]of blocks){csR(g,x0,top,x1-x0,240-top,'#f4f1ea');csR(g,x0,top,x1-x0,3,c);csR(g,x0+(x1-x0)-4,top,4,240-top,'#d6d1c6');ptext(n,(x0+x1)/2-ptw(n,3)/2,top+12,c,3)}
 const spot={gold:0,silver:1,bronze:2}[d.type]??0,others=csOthers(2),s=.58,got=[110,150,190];
 const who=[0,1,2].map(i=>i===spot?{look:d.look,me:1}:{look:others[i<spot?i:i-1]});
 const order=[2,1,0];// bronze, silver, gold medals go on in that order
 const mcol=['#f6c23e','#cfd6e0','#c47b3a'];
 if(t===got[2]+30&&spot===0){csConfetti(90,180,300,60);fanfare&&fanfare()}
 for(let i=0;i<3;i++){const[x0,x1,top]=blocks[i],X=(x0+x1)/2,Y=top+1,me=who[i].me,mt=got[order.indexOf(i)];
  const cheer=me&&t>mt+40,wave=Math.sin(t*.18);let L={x:-30,y:-72},R={x:30,y:-72};if(cheer){if(spot===0){L={x:-38,y:-182+wave*4};R={x:38,y:-182-wave*4}}else{R={x:34,y:-176+wave*6}}}else if(!me&&t>mt+30){R={x:30,y:-96}}
  csPut(g,csF(0,who[i].look,L,R,s,{hands:1,face:me&&t>mt?'grin':undefined}),X,Y);
  if(t>=mt){const k=ease(Math.min(1,(t-mt)/14)),nx=X,ny=Y-150*s,my=lerp(ny-20,Y-118*s,k);g.strokeStyle=i===0?'#c8202e':i===1?'#2a62d4':'#2a8a4a';g.lineWidth=1.5;g.beginPath();g.moveTo(nx-5,ny);g.lineTo(nx,my);g.lineTo(nx+5,ny);g.stroke();
   g.lineWidth=2.5;g.beginPath();g.moveTo(nx-6,ny);g.lineTo(nx,my);g.lineTo(nx+6,ny);g.stroke();g.fillStyle='#000';g.beginPath();g.arc(nx,my+5,7,0,Math.PI*2);g.fill();g.fillStyle=mcol[i];g.beginPath();g.arc(nx,my+5,6,0,Math.PI*2);g.fill();csR(g,nx-3,my+1,3,3,'rgba(255,255,255,.85)');if(t%40<6&&t>mt){csR(g,nx+4,my-2,1,5,'#fff');csR(g,nx+2,my,5,1,'#fff')}if(t===mt){snd(1046,.12,'triangle',.06);snd(1568,.16,'triangle',.04,0,.06);CS.flash=.35}}}
 csFlashes(g,t,t>110?3:1,30,120);csConfettiDraw(g);
 if(CS.flash>0){g.fillStyle=`rgba(255,255,255,${CS.flash})`;g.fillRect(-40,-40,560,340);CS.flash=Math.max(0,CS.flash-.04)}
 cap(`<b>${d.type==='gold'?'Champion!':d.type==='silver'?'Silver medal':'Bronze medal'}</b><span class="gold">${d.type==='gold'?'GOLD MEDAL':'ON THE PODIUM'}</span><span class="dim">${t>240?esc(d.line||''):''}</span>`)}

/* 2. locker room before a big fight: Sal wraps your hands, holds the mitts, says his piece */
function drawLockerCS(g,t,d){const A=170,B=330,ph=t<A?0:t<B?1:2,z=1+.05*ease(Math.min(1,t/520));g.setTransform(z,0,0,z,240-240*z,150-150*z);setView(g,1,0,0);
 csLocker(g,t,false);const s=.66,SX=212,PX=278,Y=250;
 // Sal
 let sL={x:-28,y:-74},sR={x:28,y:-74};if(ph===0){const w=Math.sin(t*.35);sR={x:50+w*5,y:-104+Math.cos(t*.35)*4};sL={x:30+w*3,y:-96}}else if(ph===1){const pop=(t-A)%26<5;sR={x:46,y:-150+(pop?3:0)};sL={x:30,y:-140}}else{sR={x:62,y:-122};sL={x:-26,y:-80}}
 salDraw(g,SX,Y,192*s,Math.floor(t/45)%2);
 // you
 let L={x:-20,y:-100},R={x:20,y:-100},hands=1;if(ph>=1)hands=0;
 if(ph===1){const k=(t-A)%22,left=Math.floor((t-A)/22)%2===0,ext=k<5?k/5:k<8?1:Math.max(0,1-(k-8)/7);if(left){L={x:lerp(-24,-16,ext),y:lerp(-96,-146,ext)};R={x:26,y:-98}}else{R={x:lerp(24,14,ext),y:lerp(-96,-146,ext)};L={x:-26,y:-98}}if(k===5)noise(.05,1800,'highpass',.05)}
 else if(ph===2){L={x:-26,y:-96};R={x:26,y:-96}}
 csPut(g,csF(0,d.look,L,R,s,{hands}),PX,Y);
 if(ph===0){const k=Math.min(1,t/A*1.3);csWrap(g,PX,Y,s,L.x,L.y,k);csWrap(g,PX,Y,s,R.x,R.y,Math.max(0,k*1.2-.2))}
 const line=ph===0?'Easy now. Wraps gotta be tight but not too tight. Breathe.':ph===1?'Shadowbox. Snap, snap! Like we drilled it. Feet under ya.':(d.line||'');
 cap(`<b>Coach Sal</b><span>“${esc(line)}”</span><span class="dim">${esc(d.sub||'')}</span>`)}

/* 3. after a loss: a towel, a quiet room, Sal */
function drawLossCS(g,t,d){const z=1+.04*ease(Math.min(1,t/420));g.setTransform(z,0,0,z,240-240*z,150-150*z);setView(g,1,0,0);
 csLocker(g,t,true);const s=.66,Y=250,PX=282,SX=lerp(80,214,ease(Math.min(1,t/110))),bob=t<110?Math.abs(Math.sin(t*.22))*2:0;
 salDraw(g,SX,Y,192*s,-bob);
 const br=Math.sin(t*.06)*1;csPut(g,csF(0,d.look,{x:-30,y:-72+br},{x:30,y:-72+br},s,{hands:1,hy:4}),PX,Y);
 csWrap(g,PX,Y,s,-30,-72,1);csWrap(g,PX,Y,s,30,-72,1);
 // towel over the head and shoulders
 const hx=PX,hy=Y-184*s+6;g.fillStyle='#ecebf1';g.beginPath();g.ellipse(hx,hy+2,12,9,0,Math.PI,0);g.fill();csR(g,hx-12,hy+1,24,3,'#ecebf1');for(const sd of[-1,1]){g.beginPath();g.moveTo(hx+sd*12,hy);g.lineTo(hx+sd*7,hy+4);g.lineTo(hx+sd*12,hy+30);g.lineTo(hx+sd*19,hy+28);g.closePath();g.fill()}csR(g,hx-12,hy-4,24,2,'#f9f9fc');csR(g,hx-17,hy+18,5,2,'#3d6fd0');csR(g,hx+12,hy+18,5,2,'#3d6fd0');csR(g,hx-10,hy+3,20,1,'#c9c8d2');
 const l1=d.ko?'How\'s the head? Look at me. Follow my finger. Good.':'Hey. Hey. Look at me, kid.',l2=d.line||'Every great fighter\'s been right where you are. We go back to work Monday.';
 cap(`<b>Coach Sal</b><span>“${esc(t<170?l1:l2)}”</span><span class="dim">${esc(d.sub||'')}</span>`)}

/* 4. training montage when your overall hits a new milestone */
function drawMontageCS(g,t,d){const V=t<160?0:t<320?1:2,k=V===0?t:V===1?t-160:t-320;g.setTransform(1,0,0,1,0,0);setView(g,1,0,0);
 if(V===0){// dawn run through the city
  const sky=g.createLinearGradient(0,0,0,200);sky.addColorStop(0,'#3b2a6a');sky.addColorStop(.6,'#ff8a5a');sky.addColorStop(1,'#ffc27a');g.fillStyle=sky;g.fillRect(0,0,480,200);
  g.fillStyle='#ffe2a0';g.beginPath();g.arc(240,176,34,0,Math.PI*2);g.fill();
  for(const[sp,col,hh]of[[.25,'#5a3a6a',90],[.6,'#3a2440',120]])for(let i=0;i<14;i++){const w=36+(i*17)%30,x=((i*58-t*sp)%(14*58)+14*58)%(14*58)-60,h=hh-((i*29)%50);csR(g,x,200-h,w,h,col);if(sp>.5)for(let wy=200-h+8;wy<196;wy+=10)for(let wx=x+5;wx<x+w-6;wx+=9)if((wx*7+wy*3)%5===0)csR(g,wx,wy,3,4,'#ffcf7a')}
  csR(g,0,200,480,70,'#2a2230');for(let i=0;i<8;i++){const x=((i*80-t*3)%640+640)%640-80;csR(g,x,232,36,3,'#c9b68a')}
  const c=figB({...d.look,run:1},t*.42,.62);g.drawImage(c,240-190,262-320+Math.round(Math.abs(Math.sin(t*.42))*3))}
 else if(V===1){// heavy bag in a dark gym
  g.fillStyle='#14121c';g.fillRect(0,0,480,270);const sl=g.createRadialGradient(240,140,10,240,140,190);sl.addColorStop(0,'rgba(255,230,190,.32)');sl.addColorStop(1,'rgba(255,230,190,0)');g.fillStyle=sl;g.fillRect(0,0,480,270);
  csR(g,0,236,480,34,'#2a2430');const hit=Math.floor(k/14)%2,ph=k%14,sw=Math.sin(k*.2)*.06+(ph<4?-.08:0);
  g.save();g.translate(196,30);g.rotate(sw);csR(g,-1,0,2,46,'#888');csR(g,-17,46,34,110,'#7a2a24');csR(g,-17,46,6,110,'#94362e');csR(g,-17,64,34,3,'#3a1410');csR(g,-17,136,34,3,'#3a1410');g.restore();
  const ext=ph<5?ph/5:Math.max(0,1-(ph-5)/7);let L={x:-26,y:-98},R={x:26,y:-98};if(hit)L={x:lerp(-26,-64,ext),y:lerp(-98,-128,ext)};else R={x:lerp(26,-40,ext),y:lerp(-98,-126,ext)};
  if(ph===5){snd(110,.07,'square',.08);noise(.04,700,'lowpass',.12)}
  csPut(g,csF(0,d.look,L,R,.7,{}),262,252);for(let i=0;i<3;i++){const sy=(k*2+i*40)%60;csR(g,250+i*14,96+sy,1,2,'rgba(170,210,255,.7)')}}
 else{// sunrise on a rooftop, arms up
  const sky=g.createLinearGradient(0,0,0,220);sky.addColorStop(0,'#ff9a5a');sky.addColorStop(.7,'#ffd08a');sky.addColorStop(1,'#fff0c0');g.fillStyle=sky;g.fillRect(0,0,480,270);
  g.fillStyle='rgba(255,255,230,.9)';g.beginPath();g.arc(240,150,46,0,Math.PI*2);g.fill();
  for(let i=0;i<16;i++){const w=30+(i*13)%26,h=40+(i*31)%60;csR(g,i*32-10,214-h,w,h,'rgba(120,70,90,.6)')}
  csR(g,0,214,480,56,'#3a2a3a');csR(g,0,214,480,3,'#5a4050');
  const u=ease(Math.min(1,k/30)),wv=Math.sin(t*.16)*3;csPut(g,csF(0,d.look,{x:lerp(-26,-40,u),y:lerp(-98,-184,u)+wv},{x:lerp(26,40,u),y:lerp(-98,-184,u)-wv},.74,{face:'grin'}),240,248);
  if(k>40){setView(g,1,0,0);const a=Math.min(1,(k-40)/20),txt='OVR '+d.ovr,w=ptw(txt,6);g.globalAlpha=a;ptext(txt,240-w/2+2,26+2,'#3a1a10',6);ptext(txt,240-w/2,26,'#ffd23d',6);g.globalAlpha=1;if(k===41){SFX.levelUp&&SFX.levelUp();CS.flash=.5}}}
 const fade=Math.min(1,Math.min(k,(V===2?160:160)-k)/12);if(fade<1){g.fillStyle=`rgba(0,0,0,${1-Math.max(0,fade)})`;g.fillRect(0,0,480,270)}
 if(CS.flash>0){g.fillStyle=`rgba(255,255,255,${CS.flash})`;g.fillRect(0,0,480,270);CS.flash=Math.max(0,CS.flash-.04)}
 cap(`<b>${['Five a.m.','Every day','The work pays off'][V]}</b><span>${V<2?esc(['Roadwork before the sun is up.','Round after round on the heavy bag.'][V]):`Overall ${d.ovr}${d.cap&&d.ovr>=d.cap?' · that\'s your ceiling for now':''}`}</span>`)}

/* 5. birthday at the gym */
function drawBdayCS(g,t,d){const BLOW=200,z=1+.05*ease(Math.min(1,t/420));g.setTransform(z,0,0,z,240-240*z,150-150*z);setView(g,1,0,0);
 csR(g,-40,-40,560,250,'#7a3b2e');for(let r=0;r<16;r++)for(let c=0;c<20;c++)csR(g,c*28+(r%2)*14-40,r*14-40,27,1,'#5e2b21'),csR(g,c*28+(r%2)*14-40,r*14-40,1,14,'#5e2b21');
 const bn='HAPPY BIRTHDAY',bw=ptw(bn,2)+30;csR(g,240-bw/2,14,bw,20,'#2a62d4');for(let i=0;i<9;i++){g.fillStyle=['#ffc83d','#ff3d5a','#35e08b'][i%3];g.beginPath();g.moveTo(240-bw/2+i*bw/9,34);g.lineTo(240-bw/2+i*bw/9+bw/18,44);g.lineTo(240-bw/2+(i+1)*bw/9,34);g.fill()}ptext(bn,240-ptw(bn,2)/2,19,'#ffffff',2);
 csR(g,-40,206,560,70,'#6b4a2e');for(let k=0;k<14;k++)csR(g,-40+k*42,206,1,70,'#5a3c24');
 const s=.6,Y=244,ppl=[[150,SAL_LOOK,1],[240,d.look,0],...csOthers(2).map((l,i)=>[[330,72][i],l,0])],hats=['#ff3d5a','#ffc83d','#35e08b','#3d8bff'];
 ppl.forEach(([X,look,coach],i)=>{const cheer=t>BLOW+10,w=Math.sin(t*.2+i);let L={x:-30,y:-72},R={x:30,y:-72};if(cheer&&i!==0){L={x:-36,y:-176+w*5};R={x:36,y:-176-w*5}}else if(cheer&&i===0){R={x:32,y:-140+w*4}}
  if(coach)salDraw(g,X,Y,192*s,cheer?-Math.round(Math.abs(w)*2):0);else csPut(g,csF(0,look,L,R,s,{hands:1,face:cheer?'grin':undefined}),X,Y);const hx=coach?X+1:X,hy=coach?Y-192*s+2:Y-196*s;g.fillStyle=hats[i%4];g.beginPath();g.moveTo(hx-7,hy+4);g.lineTo(hx,hy-14);g.lineTo(hx+7,hy+4);g.fill();csR(g,hx-1,hy-16,3,3,'#fff')});
 setView(g,1,0,0);csR(g,176,212,128,7,'#efeae0');csR(g,182,219,116,34,'#d9d4c8');csR(g,182,219,116,3,'#c8c2b4');
 csR(g,212,192,56,20,'#f5c6d6');csR(g,212,192,56,3,'#fff3f8');csR(g,220,180,40,13,'#ffffff');csR(g,220,180,40,2,'#ffd6e4');for(let i=0;i<5;i++)csR(g,214+i*11,197,5,2,'#ff8ab0');
 const num=String(d.age);ptext(num,240-ptw(num,1)/2,202,'#c8202e',1);
 for(let i=0;i<4;i++){const cx=225+i*9;csR(g,cx,171,2,9,['#3d8bff','#ffc83d','#35e08b','#ff3d5a'][i]);if(t<BLOW){const f=Math.sin(t*.5+i)>0;csR(g,cx,f?166:167,2,f?5:4,'#ffb23d');csR(g,cx,f?168:169,1,2,'#fff6c0')}else if(t<BLOW+90){const k=t-BLOW;g.fillStyle=`rgba(200,200,210,${.6*(1-k/90)})`;g.fillRect(cx+Math.round(Math.sin(k*.15+i)*3),168-k*.4,2,2)}}
 if(t===BLOW){csConfetti(110,120,360,110);noise(.25,2600,'highpass',.12);snd(523,.12,'square',.05);snd(659,.12,'square',.05,0,.1);snd(784,.2,'square',.05,0,.2)}
 csConfettiDraw(g);
 cap(`<b>Happy ${ordN(d.age)} birthday, kid!</b><span>${t<BLOW?'Make a wish.':d.cap?`Your overall cap rises to ${d.cap}.`:'Another year older. Another year wiser.'}</span>`)}

/* which scene, if any, plays before the post-fight screen */
function postCS(o,r,f,headline,go){try{if(!SET.cuts||!C)return go();const look=myLook();
 if(o.kind==='am'&&headline&&/champion|medal/i.test(headline)){const type=/champion!$/i.test(headline)?'gold':/silver/i.test(headline)?'silver':'bronze';
  return playCS('medal',{look,type,tour:headline.replace(/ champion!$/,'').replace(/^(Gold|Silver|Bronze) medal at the /,''),line:type==='gold'?'Sal: "That\'s my fighter!"':'Sal: "A medal is a medal, kid. Next time it\'s gold."'},go)}
 if(!r.win&&!r.draw){const ko=/KO/.test(r.method||'');const lines=['Every great fighter\'s been right where you are. We go back to work Monday.','You got caught. It happens. What matters is what you do next.','We learn from this one. Then we never lose like that again.','Nobody remembers who won the first fight. They remember the rematch.'];
  return playCS('loss',{look,ko,line:pick(lines),sub:`Lost to ${f.name}${r.method?` · ${r.method}${r.round&&ko?' R'+r.round:''}`:''}`},go)}}catch(e){}go()}
function lockerData(o,f){const first=C.pro&&C.pro.w+C.pro.l+(C.pro.d||0)===0,title=!!(o.title||o.kind==='title'||o.kind==='defense'),main=(o.bill||0)>=3,re=!!o.rematch;
 if(!(first||title||main||re))return null;
 const line=title?pick(['This is what we worked for. Every four a.m. run. Every round. Go take it.','Belts don\'t get handed out, kid. Ya go in there and ya take it.']):re?`${f.name} beat ya once. He ain't beatin' ya twice. Not tonight.`:first?'First one as a pro. Don\'t think. Just do what we drilled. I\'m right there in your corner.':pick(['Main event, kid. Your name on top of the poster. Go earn it.','Big crowd out there. Forget \'em. It\'s just you and him.']);
 return{look:myLook(),line,sub:title?'Title fight':re?'Rematch':first?'Pro debut':'Main event'}}

/* ---- press conference: you sign with a promoter out of the amateurs ---- */
const PCOL={thunder:['#1f2a5c','#f6c23e'],apex:['#5c1f2a','#ffffff'],golden:['#3a2a08','#f6c23e'],diamond:['#101820','#7fe0ff']};
function pressData(p){const ab=p.n.split(/\s+/).filter(w=>/^[A-Z]/.test(w)).map(w=>w[0]).join('').slice(0,3);
 return{p,ab,col:(PCOL[p.id]||PCOL.thunder)[0],acc:(PCOL[p.id]||PCOL.thunder)[1],
  boss:{skin:pick(['#e0b08a','#c98b5e','#8d5a3b','#f2c9a0']),hair:pick(['slick','receding','sidepart','bald']),hc:pick(['#9a9aa6','#2a2220','#d9d4c8']),facial:pick(['none','none','goatee','stubble']),trunks:'#222',trim:'#222',gloves:'#222',stance:'orth'},
  pq:pick([`We think ${C.name} can be a world champion. Today is day one.`,`The amateur scene has been talking about ${C.name} for years. Now the world gets to see.`,`We don't sign prospects. We sign future champions.`,`Mark the date. This is the start of something special.`]),
  mq:pick([`I've been dreaming about this since I was a kid. Now it's real.`,`The amateurs were practice. Tell the division I'm coming.`,`I'm not here to be a prospect. I'm here to take belts.`,`Thank you to my team and my family. Now the real work starts.`])}}
/* ---- weigh-in and face-off ---- */
const TALK={trash:{me:["You're getting knocked out.","Enjoy the payday. It's your last one.","I've watched your tape. Nothing scares me.","Tell your corner to bring a stretcher."],op:["Talk is cheap.","Keep running your mouth.","You won't be smiling tomorrow night.","I'm going to shut you up."]},
 respect:{me:["Good luck. Let's give them a show.","Respect. May the best man win."],op:["Respect. See you in there.","Same to you. Let's go to war."]},stare:{me:[''],op:['']}};
function bubble(g,x,y,txt,right){if(!txt)return;g.font='bold 10px Rubik,system-ui,sans-serif';const w=Math.min(170,g.measureText(txt).width+14),words=txt.split(' '),lines=[];let cur='';for(const wd of words){const tt=cur?cur+' '+wd:wd;if(g.measureText(tt).width>w-12&&cur){lines.push(cur);cur=wd}else cur=tt}lines.push(cur);
 const h=lines.length*12+8,bx=Math.round(right?x-w+10:x-10),by=Math.round(y-h);g.fillStyle='#000';g.fillRect(bx-1,by-1,w+2,h+2);g.fillStyle='#fffdf4';g.fillRect(bx,by,w,h);g.beginPath();g.moveTo(x-4,by+h);g.lineTo(x+4,by+h);g.lineTo(x+(right?6:-6),by+h+7);g.fill();
 g.fillStyle='#16141e';lines.forEach((l,i)=>g.fillText(l,bx+7,by+14+i*12))}
function weighBackdrop(g,t,d,gym){const bg=g.createLinearGradient(0,0,0,210);bg.addColorStop(0,gym?'#24304f':'#141028');bg.addColorStop(1,gym?'#18203a':'#0a0816');g.fillStyle=bg;g.fillRect(-60,-60,600,280);
 const am=d&&d.am;for(let r=0;r<7;r++)for(let c=-1;c<9;c++){const x=c*62+(r%2)*31,y=30+r*25;if(am){if((r+c)%2===0){g.fillStyle='rgba(120,170,255,.12)';g.font='bold 8px Bungee,sans-serif';g.fillText('AMATEUR',x+2,y+12)}else{g.fillStyle='rgba(246,194,62,.1)';g.font='bold 8px Bungee,sans-serif';g.fillText('BOXING',x+8,y+12)}}else if((r+c)%3===0){const B=BODIES[(r+c+9)%4];g.fillStyle=B.c;g.fillRect(x+12,y+3,30,13);g.fillStyle='#f6c23e';g.fillRect(x+12,y+3,30,1);g.fillStyle='#fff';g.font='bold 8px Bungee,sans-serif';g.textAlign='center';g.fillText(B.k,x+27,y+13);g.textAlign='left'}
  else{g.fillStyle='rgba(246,194,62,.16)';g.font='bold 9px Bungee,sans-serif';const tw=g.measureText('JAWBREAKER').width,k=Math.min(1,52/tw);g.save();g.translate(x+5,y+13);g.scale(k,1);g.fillText('JAWBREAKER',0,0);g.restore()}}// squeezed to its 62 px cell, with a gap, so the words don't run together
 g.fillStyle='#0b0a12';g.fillRect(-60,0,600,26);g.fillStyle='#f6c23e';g.fillRect(-60,25,600,2);g.font='bold 13px Bungee,sans-serif';g.textAlign='center';g.fillText(am?'AMATEUR WEIGH-IN':'OFFICIAL WEIGH-IN',240,18);g.textAlign='left';
 const st=g.createLinearGradient(0,206,0,270);st.addColorStop(0,'#2a2632');st.addColorStop(1,'#121018');g.fillStyle=st;g.fillRect(-60,206,600,90);g.fillStyle='#4a4458';g.fillRect(-60,204,600,3);g.fillStyle='rgba(255,255,255,.05)';for(let x=-60;x<540;x+=40)g.fillRect(x,207,1,70)}
function photogs(g,t,rate){for(let k=0;k<10;k++){const x=8+k*52+(k%2)*12,y=262+(k%3)*5,up=Math.sin(t*.04+k*1.7)>-.2;g.fillStyle='#06050a';g.beginPath();g.ellipse(x,y+8,17,13,0,0,7);g.fill();g.beginPath();g.ellipse(x,y-9,8,9,0,0,7);g.fill();if(up){g.fillRect(x-10,y-27,20,12);g.fillRect(x-3,y-31,6,4)}}
 if(Math.random()<rate){CS.fl.push({x:8+Math.floor(Math.random()*10)*52,y:232,t:0});if(SET.sound&&Math.random()<.5)noise(.03,4200,'highpass',.1)}
 CS.fl=CS.fl.filter(f=>f.t++<6);for(const f of CS.fl){const a=1-f.t/6,gl=g.createRadialGradient(f.x,f.y,0,f.x,f.y,55);gl.addColorStop(0,`rgba(255,255,255,${.9*a})`);gl.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gl;g.fillRect(f.x-55,f.y-55,110,110);g.fillStyle=`rgba(255,255,255,${.06*a})`;g.fillRect(-60,-60,600,400)}}
function drawWeighCS(g,t,d,gym){const A=170,B=340,ph=t<A?0:t<B?1:2,an=CS.a||0;
 const z=ph===2?1+.1*ease(Math.min(1,(t-B)/240)):1;g.setTransform(z,0,0,z,240-240*z,170-170*z);
 weighBackdrop(g,t,d,gym);
 const sp=g.createLinearGradient(0,0,0,240);sp.addColorStop(0,'rgba(255,240,200,.2)');sp.addColorStop(1,'rgba(255,240,200,.04)');
 if(ph<2){const who=ph?d.b:d.a,lt=ph?t-A:t,en=ease(Math.min(1,lt/42)),x=Math.round(lerp(ph?420:60,226,en)),walkB=lt<42?Math.round(Math.abs(Math.sin(lt*.35))*2):0,on=lt>=44,rv=lt>=100,fl=rv&&!who.over?ease(Math.min(1,(lt-100)/12)):0;
  g.fillStyle=sp;g.beginPath();g.moveTo(196,26);g.lineTo(256,26);g.lineTo(300,236);g.lineTo(152,236);g.fill();
  // scale
  g.fillStyle='#1a1a22';g.fillRect(186,226,84,12);g.fillStyle='#5a5e70';g.fillRect(190,222,76,6);g.fillStyle='#8a8ea0';g.fillRect(190,222,76,1);g.fillStyle='#3a3e4e';g.fillRect(262,120,6,104);
  // official with a clipboard
  {const o=figW(2,WREF,{L:armIK(-1,-30,-74),R:armIK(1,24,-112)},.7,{coach:{kind:'suit',c:'#2b2d3a',tie:'#c4323d'},hands:1,face:'n'});g.drawImage(o,352-130,232-236);g.fillStyle='#d8cfb4';g.fillRect(352+12,232-90,12,16);g.fillStyle='#8a7a5a';g.fillRect(352+12,232-90,12,2)}
  // fighter: bare fists, flexes when the number is good
  const rel=[-30,-70],fx=[-50,-166],arm=k=>({x:lerp(rel[0],fx[0],fl)*k,y:lerp(rel[1],fx[1],fl)}),c=figW(ph,who.look,{L:armIK(-1,arm(1).x,arm(1).y),R:armIK(1,-arm(1).x,arm(1).y)},.8,{hands:1,face:rv?(who.over?'hurt':fl>.5?'grin':'n'):'n'});
  g.drawImage(c,x-130,(on?224:236)-236-walkB);
  // big readout
  g.fillStyle='#000';g.fillRect(300,40,150,64);g.fillStyle='#2a2a34';g.fillRect(302,42,146,60);g.fillStyle='#08080c';g.fillRect(306,46,138,40);
  const w=!on?0:rv?who.w:who.w*Math.min(1,(lt-44)/56)+Math.random()*4;g.font='bold 24px Bungee,monospace';g.textAlign='center';g.fillStyle=!on?'#3a3a44':rv?(who.over?'#ff5a5a':'#35e08b'):'#ffd95a';g.fillText(on?w.toFixed(1):'---.-',375,76);
  g.font='bold 8px Bungee,sans-serif';g.fillStyle='#9a9aac';g.fillText(rv?(who.over?`${(who.w-d.lim).toFixed(1)} LB OVER`:'ON WEIGHT'):'LBS',375,98);g.textAlign='left';
  if(lt===100){SFX[who.over?'error':'coin']();if(!who.over)crowd(.32,.1)}
  photogs(g,an,rv&&lt<150?.35:.05);
  cap(`<b>${esc(who.n)}</b><span>${rv?`${who.w.toFixed(1)} lb · ${who.over?`<em class="neg">${(who.w-d.lim).toFixed(1)} lb over the limit</em>`:'<em class="pos">On weight</em>'}`:on?'On the scale…':'Steps up…'}</span>`)}
 else{const lt=t-B,en=ease(Math.min(1,lt/34)),tk=d.talk,tt=tk?t-(CS.talkT||t):0,shove=tk==='trash'&&tt>80,sep=tk==='trash'?ease(clamp((tt-100)/30,0,1)):0;
  let xa=lerp(110,206,en),xb=lerp(370,274,en);if(tk&&tt<60){xa+=Math.min(4,tt*.2);xb-=Math.min(4,tt*.2)}if(shove){const k=Math.min(1,(tt-80)/8);xa+=4+k*4;xb-=4+k*4}if(sep){xa-=sep*22;xb+=sep*22}
  g.fillStyle=sp;g.beginPath();g.moveTo(160,26);g.lineTo(320,26);g.lineTo(380,250);g.lineTo(100,250);g.fill();
  if(sep>0){const o=figW(2,WREF,{L:armIK(-1,-40-sep*26,-118),R:armIK(1,40+sep*26,-118)},.78,{coach:{kind:'suit',c:'#2b2d3a',tie:'#c4323d'},hands:1,face:'hurt'});g.drawImage(o,240-130,226-236)}
  const bob=k=>Math.round(Math.sin((an+k)*.09)*1.2),gd={L:armIK(-1,-21,-116),R:armIK(1,23,-119)};
  const ca=figW(0,d.a.look,gd,.98,{hands:1,tw:.5,face:tk==='respect'?'n':'grin'}),cb=figW(1,d.b.look,gd,.98,{hands:1,tw:-.5,face:tk==='trash'?'hurt':'n'});
  g.drawImage(cb,Math.round(xb)-130,250-236+bob(40));g.drawImage(ca,Math.round(xa)-130,250-236+bob(0));
  if(lt<6){g.fillStyle=`rgba(255,255,255,${.6-lt*.1})`;g.fillRect(-60,-60,600,400)}
  if(lt===40&&d.canTalk&&!tk){CS.hold=true;CS.holdT=0}
  if(tk&&tk!=='stare'){const L=TALK[tk];d.lineA=d.lineA||pick(L.me);d.lineB=d.lineB||pick(L.op);if(tt>4&&tt<120)bubble(g,xa+6,86,d.lineA,true);if(tt>58&&tt<170)bubble(g,xb-6,100,d.lineB,false);if(tt===58&&tk==='trash'){crowd(.5,.14)}if(tt===82&&tk==='trash'){CS.shake=8;SFX.coin&&noise(.12,300,'lowpass',.3)}}
  if(tk==='stare'&&tt===20)crowd(.35,.1);
  photogs(g,an,lt<30||shove?.4:.14);
  if(CS.hold)cap(`<b>Face-off</b><span>Nose to nose with ${esc(d.b.n)}. What do you do?</span><div class="talkc"><button class="btn sm" data-talk="stare">Stare him down</button><button class="btn sm red" data-talk="trash">Talk trash<small>More fans if you win, he hits a bit harder</small></button><button class="btn sm" data-talk="respect">Show respect<small>He's less fired up</small></button></div>`);
  else cap(`<b>Face-off</b><span>${esc(d.a.n)} vs ${esc(d.b.n)}${d.ven?` · ${esc(d.ven)}`:''}${tk==='trash'?' · <em class="neg">It gets heated</em>':tk==='respect'?' · <em class="pos">A handshake</em>':''}</span>`)}
 g.setTransform(1,0,0,1,0,0);if(CS.shake>0){CS.shake--}
 if(t<10){g.fillStyle=`rgba(0,0,0,${1-t/10})`;g.fillRect(0,0,480,270)}
 const vg=g.createRadialGradient(240,140,150,240,140,300);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=vg;g.fillRect(0,0,480,270)}

/* ---- Hall of Fame: kept across careers in this browser ---- */
const hofGet=()=>{try{const h=JSON.parse(localStorage.getItem('jb2_hof')||'{}');return{you:h.you||[],ai:h.ai||[]}}catch(e){return{you:[],ai:[]}}};
const hofSet=h=>{try{localStorage.setItem('jb2_hof',JSON.stringify({you:h.you.slice(0,60),ai:h.ai.slice(0,60)}))}catch(e){}};
const yearOf=w=>2027+Math.floor((w||0)/52);
function hofWorthy(){const s=legacy();return s>=700||C.pro.belts.length>0||(C.pro.w>=30&&C.pro.l<=4)}
function hofMine(){if(C.hofDone)return;C.hofDone=1;const h=hofGet(),p=C.pro,keys=[...new Set((p.belts||[]).map(b=>(/^(GBC|UPF|ICB|WPO) /.exec(b)||[])[1]).filter(Boolean))];
 const id='r'+Date.now().toString(36);let snap=false;if(C.done!=='age'||age()<42){try{localStorage.setItem('jb2_ret_'+id,JSON.stringify(C));snap=true}catch(e){}}
 h.you.unshift({id,snap,n:C.name,nick:C.nick||'',look:myLook(),div:C.div,rec:recStr(p),ko:p.ko,belts:keys,titles:p.belts.length,def:p.defenses,legacy:legacy(),title:legacyTitle(legacy()),year:yearOf(C.week),age:age(),hof:hofWorthy(),am:`${C.am.w}-${C.am.l}`});let k=0;for(const e of h.you){if(!e.snap)continue;if(++k>3){try{localStorage.removeItem('jb2_ret_'+e.id)}catch(x){}e.snap=false}}hofSet(h)}
function hofAI(f,di,vb){const n=(f.w||0)+(f.l||0)+(f.d||0);if(!(vb.length||((f.w||0)>=32&&(f.w||0)/Math.max(1,n)>=.86)))return;const h=hofGet();if(h.ai.some(x=>x.n===f.name&&x.rec===recStr(f)))return;
 h.ai.unshift({n:f.name,nick:f.nick||'',look:f.look,div:di,rec:recStr(f),ko:f.ko||0,belts:vb.map(i=>BODIES[i].k),year:yearOf(C.week),age:f.age,hof:true,era:C.name});hofSet(h)}
const hofScr=()=>{const h=hofGet(),card=(e,mine)=>`<div class="pnl hofc ${e.hof?'gold':''}"><div class="row" style="gap:.6em;align-items:center">${av(e.look,e.n)}<div style="flex:1;min-width:0"><b class="hofn">${esc(e.n)}</b>${e.nick?` <span class="muted">“${esc(e.nick)}”</span>`:''}<div class="note" style="margin:0">${esc(DIVS[e.div]?DIVS[e.div].n:'')} · retired ${e.year}${e.age?` at ${e.age}`:''}${!mine&&e.era?` · ${esc(e.era)}'s era`:''}</div></div>${e.hof?'<span class="tag gold">Hall of Famer</span>':'<span class="tag">Retired</span>'}</div>
 <div class="row" style="gap:.4em;margin-top:.4em;flex-wrap:wrap"><span class="tag">${esc(e.rec)} · ${e.ko} KO</span>${(e.belts||[]).length?beltTags(e.belts.map(k=>BODIES.findIndex(b=>b.k===k)).filter(i=>i>=0)):''}${mine?`<span class="tag">${esc(e.title)} · legacy ${e.legacy}</span>`:''}${mine&&e.def?`<span class="tag">${e.def} defenses</span>`:''}</div>${mine&&e.snap?(e.age>=42?'<p class="note" style="margin:.4em 0 0">Too old to lace them up again.</p>':`<div class="row" style="margin-top:.45em"><button class="btn sm pri" data-a="comeback" data-v="${e.id}">🥊 Come out of retirement</button><span class="note" style="margin:0">Back at ${e.age}, a little rusty</span></div>`):''}</div>`;
 const cb=G.cbAsk&&h.you.find(e=>e.id===G.cbAsk),cur=load('jb2_career');
 if(cb)return`<div class="pnl pst" style="margin-top:3em"><h1 class="h1">Come out of retirement?</h1><p class="muted">${esc(cb.n)} laces the gloves back up at ${cb.age}.${cur&&!cur.done?` This replaces your current career (<b>${esc(cur.name)}</b>).`:''}</p>
 <p class="note">Expect some ring rust: a few points off each attribute and a lower ranking. Any belts you still held were vacated while you were away.</p>
 <div class="row" style="justify-content:center;margin-top:.8em"><button class="btn" data-a="cbNo">Stay retired</button><button class="btn pri" data-a="cbGo" data-v="${cb.id}">Make the comeback</button></div></div>`;
 return`<div class="head"><div class="row"><h1 class="h1">Hall of Fame</h1></div><button class="btn" data-a="go" data-v="home">Back</button></div>
 <p class="muted" style="margin:-.3em 0 .7em">Every career you finish ends up here. The greats from your worlds get inducted when they retire.</p>${hofProgress()}
 <div class="hofg"><div><h3 class="h3">Your careers</h3>${h.you.map(e=>card(e,1)).join('')||'<div class="pnl"><p class="muted" style="margin:0 0 .4em">Finish a career to see it here.</p><p class="note" style="margin:0"><b class="gold">How to get in:</b> win a world title, or reach 30 wins with 4 losses or fewer, or build a big legacy (700+). Retire and you’re inducted.</p></div>'}</div>
 <div><h3 class="h3">Legends of the ring</h3>${h.ai.map(e=>card(e,0)).join('')||'<div class="pnl"><p class="muted" style="margin:0">Great fighters are inducted when they retire during your careers.</p></div>'}</div></div>`};
/* how close the career in progress is to the Hall of Fame (any one of the three gets you in) */
function hofProgress(){try{if(!C||C.done||C.phase!=='pro')return'';const p=C.pro,lg=legacy();return`<div class="pnl hofprog"><b class="gold">${esc(C.name)}'s path to the Hall</b><span>World title: ${p.belts.length?'✓ done':'not yet'}</span><span>Wins: ${p.w}/30 with ${p.l}/4 losses</span><span>Legacy: ${lg}/700</span>${hofWorthy()?'<span class="tag gold">On course: retire now and you’re in</span>':''}</div>`}catch(e){return''}}
/* ---- retirement ceremony ---- */
function retireData(){const p=C.pro,keys=[...new Set((p.belts||[]).map(b=>(/^(GBC|UPF|ICB|WPO) /.exec(b)||[])[1]).filter(Boolean))].map(k=>BODIES.findIndex(b=>b.k===k));
 return{look:myLook(),n:C.name,rec:C.phase==='pro'?recStr(p):`${C.am.w}-${C.am.l} am`,title:legacyTitle(legacy()),hof:hofWorthy(),bl:keys}}
function drawRetireCS(g,t,d){const A=210,B=400,ph=t<A?0:t<B?1:2;
 const z=1+.08*ease(Math.min(1,t/600));g.setTransform(z,0,0,z,240-240*z,150-150*z);
 const bg=g.createLinearGradient(0,0,0,270);bg.addColorStop(0,'#05040a');bg.addColorStop(1,'#120c1e');g.fillStyle=bg;g.fillRect(-40,-40,560,350);
 // crowd standing, phone lights and flashes
 const P=csPeople();for(let r=0;r<4;r++)for(let k=0;k<16;k++){const it=P[(k*5+r*7)%P.length],c=(Math.floor((t+it.ph)/14)%3===0)?it.c2:it.c,h=24+r*6,w=c.width*h/c.height,x=k*32+(r%2)*16-10,y=30+r*20+Math.round(Math.abs(Math.sin((t+k*13+r*7)*.12))*(ph?1:2));g.globalAlpha=.45+r*.12;g.drawImage(c,x,y,w,h);g.globalAlpha=1}
 g.fillStyle='rgba(5,4,10,.35)';g.fillRect(-40,-40,560,180);
 for(let k=0;k<26;k++){const x=(k*67+t*.0)%480,y=40+(k*29)%80;if((t+k*11)%50<25){g.fillStyle='rgba(255,250,220,.9)';g.fillRect(x,y,1,2)}}
 if(Math.random()<.12){const x=mri(0,480),y=mri(30,120);g.fillStyle='rgba(255,255,255,.9)';g.fillRect(x-3,y,7,1);g.fillRect(x,y-3,1,7)}
 // ring
 g.fillStyle='#d9dde6';g.beginPath();g.moveTo(60,170);g.lineTo(420,170);g.lineTo(470,250);g.lineTo(10,250);g.fill();g.fillStyle='#b4bccb';g.fillRect(10,250,460,12);g.fillStyle='#2a2e3a';g.fillRect(10,262,460,20);
 g.fillStyle='#c4323d';g.fillRect(58,120,5,52);g.fillStyle='#2f6fd0';g.fillRect(417,120,5,52);for(const y of[128,142,156]){g.fillStyle='#e8e8f0';g.fillRect(60,y,360,2)}
 // spotlight
 const sl=g.createRadialGradient(240,215,8,240,215,120);sl.addColorStop(0,'rgba(255,246,220,.55)');sl.addColorStop(1,'rgba(255,246,220,0)');g.fillStyle=sl;g.fillRect(100,120,280,140);
 g.fillStyle='rgba(255,246,220,.08)';g.beginPath();g.moveTo(228,-40);g.lineTo(252,-40);g.lineTo(330,250);g.lineTo(150,250);g.fill();
 // the fighter: waves to the crowd, takes the gloves off, steps back, hand on heart
 const wave=Math.sin(t*.16),fx=ph>=1&&t>A+80?240-ease(Math.min(1,(t-A-80)/60))*52:240;let L={x:-26,y:-96},R={x:26,y:-96},hands=0;
 if(ph===0){R={x:36+wave*8,y:-178};L={x:-30,y:-86}}
 else if(ph===1){const k=t-A;if(k<50){L={x:-14,y:-110};R={x:14,y:-112}}else{hands=1;const u=ease(Math.min(1,(k-50)/30));L={x:lerp(-14,-30,u),y:lerp(-110,-70,u)};R={x:lerp(14,30,u),y:lerp(-112,-70,u)}}}
 else{hands=1;R={x:4,y:-136};L={x:-30,y:-70+Math.round(Math.sin(t*.05))}}
 const c=figW(0,d.look,{L:armIK(-1,L.x,L.y),R:armIK(1,R.x,R.y)},.82,{hands,face:'grin'});g.drawImage(c,Math.round(fx)-130,236-236);
 // the gloves left in the middle of the ring
 const gl=d.look.gloves||'#c8202e';if(ph>=1){const k=ease(clamp((t-A-50)/40,0,1));for(const sx of[-1,1]){const gx=240+sx*11,gy=lerp(150,232,k);g.fillStyle='#000';g.beginPath();g.ellipse(gx,gy,9,7,sx*.3,0,7);g.fill();g.fillStyle=gl;g.beginPath();g.ellipse(gx,gy,8,6,sx*.3,0,7);g.fill();g.fillStyle='#f2efe6';g.fillRect(gx-sx*7-3,gy-2,6,5);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(gx-3,gy-4,4,2)}}
 // belts laid out on the canvas
 (d.bl||[]).forEach((bi,i)=>{const x=[330,390,110,60][i];drawBelt(g,x-24,x+24,230,bi,.65)});
 // banner drops from the rafters
 if(ph===2){const k=easeB?easeB(Math.min(1,(t-B)/40)):ease(Math.min(1,(t-B)/40)),y=lerp(-90,14,k),bc=d.look.trunks||'#c4323d';g.fillStyle='#000';g.fillRect(150,y-2,180,74);g.fillStyle=bc;g.fillRect(152,y,176,70);g.fillStyle='#ffc83d';g.fillRect(152,y,176,3);g.fillRect(152,y+67,176,3);
  g.beginPath();g.moveTo(152,y+70);g.lineTo(240,y+86);g.lineTo(328,y+70);g.fillStyle=bc;g.fill();g.fillStyle='#fff';g.textAlign='center';g.font='bold 13px Bungee,sans-serif';g.fillText(d.n.toUpperCase().slice(0,18),240,y+26);g.font='bold 9px Bungee,sans-serif';g.fillStyle='#ffe9a8';g.fillText(d.rec,240,y+42);g.fillStyle='#fff';g.font='bold 7px Bungee,sans-serif';g.fillText(d.title.toUpperCase(),240,y+58);
  if(d.hof&&t>B+70){const s=ease(Math.min(1,(t-B-70)/20));g.save();g.translate(370,40);g.rotate(-.18);g.scale(1.6-s*.6,1.6-s*.6);g.globalAlpha=s;g.fillStyle='#000';g.fillRect(-48,-14,96,28);g.fillStyle='#ffc83d';g.fillRect(-46,-12,92,24);g.fillStyle='#2a1a06';g.font='bold 9px Bungee,sans-serif';g.fillText('HALL OF FAME',0,3);g.restore();g.globalAlpha=1;if(t===B+71)fanfare()}
  g.textAlign='left'}
 // streamers
 if(ph===2){CS.cf=CS.cf||[];if(CS.cf.length<160&&t%2===0)for(let i=0;i<2;i++)CS.cf.push({x:mr(0,480),y:-6,vx:mr(-.3,.3),vy:mr(.6,1.3),c:pick(['#ffc83d','#ffffff',d.look.trunks||'#c4323d'])});for(const p of CS.cf){p.x+=p.vx+Math.sin((t+p.y)*.05)*.3;p.y+=p.vy;g.fillStyle=p.c;g.fillRect(Math.round(p.x),Math.round(p.y),2,3)}}
 g.setTransform(1,0,0,1,0,0);if(t<20){g.fillStyle=`rgba(0,0,0,${1-t/20})`;g.fillRect(0,0,480,270)}
 const vg=g.createRadialGradient(240,150,140,240,150,300);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=vg;g.fillRect(0,0,480,270);
 if(t===1)crowd(.7,.3);if(t===A+60)crowd(.5,.25);
 cap(ph===0?`<b class="gold">One last time</b><b>${esc(d.n)}</b><span>The crowd is on its feet</span>`:ph===1?`<b>Hanging up the gloves</b><span>${esc(d.rec)}</span>`:`<b class="gold">${esc(d.title)}</b><b>${esc(d.n)}</b><span>${d.hof?'Inducted into the Hall of Fame':'Thank you for everything'}</span>`)}

function drawPressCS(g,t,d){const W=480,H=270,A=150,B=310,ph=t<A?0:t<B?1:2,s=.8;
 const zz=1+.05*ease(t/520),fx=240,fy=130;g.setTransform(zz,0,0,zz,fx-fx*zz,fy-fy*zz);
 // step-and-repeat backdrop
 g.fillStyle=d.col;g.fillRect(-30,-30,W+60,200);setView(g,1,0,0);
 for(let r=0;r<6;r++)for(let c=-1;c<9;c++){const x0=c*62+(r%2)*31,y0=6+r*28;if((r+c)%2){g.fillStyle=d.acc;g.fillRect(x0+14,y0+6,26,14);ptext(d.ab,x0+27-ptw(d.ab,2)/2,y0+8,d.col,2)}else{ptext('JB',x0+20,y0+9,'rgba(255,255,255,.55)',2)}}
 const lit=g.createRadialGradient(240,70,10,240,70,260);lit.addColorStop(0,'rgba(255,240,210,.18)');lit.addColorStop(1,'rgba(0,0,0,.35)');g.fillStyle=lit;g.fillRect(-30,-30,W+60,200);
 // banner
 const bn='NEW SIGNING',bw=ptw(bn,2)+24;g.fillStyle='#14121c';g.fillRect(240-bw/2,10,bw,20);g.fillStyle=d.acc;g.fillRect(240-bw/2,28,bw,2);ptext(bn,240-ptw(bn,2)/2,14,'#ffffff',2);
 g.fillStyle='#17141f';g.fillRect(-30,170,W+60,140);
 // the three at the table: promoter, you, your coach
 const sp=ph===0?Math.sin(t*.2):0,me=ph===1?Math.sin(t*.22):0;
 const deskL={x:-26,y:-82},deskR={x:26,y:-82};
 let bL=deskL,bR=ph===0?{x:46+sp*4,y:-120+sp*6}:deskR,mL=deskL,mR=ph===1?{x:40+me*5,y:-126+me*5}:deskR;
 if(ph===2){const u=ease((t-B)/20);mL={x:lerp(-26,-22,u),y:lerp(-82,-182,u)};mR={x:lerp(26,22,u),y:lerp(-82,-182,u)};bR={x:lerp(26,44,u),y:lerp(-82,-170,u)}}
 const boss=figW(0,d.boss,{L:armIK(-1,bL.x,bL.y),R:armIK(1,bR.x,bR.y)},s,{coach:{kind:'suit',c:'#23253a',tie:d.acc==='#ffffff'?'#b3262e':d.acc},hands:1,face:ph===0?(Math.floor(t/7)%2?'grin':'n'):'grin'});
 const you=figW(1,{...C.look},{L:armIK(-1,mL.x,mL.y),R:armIK(1,mR.x,mR.y)},s,{coach:{kind:'track',c:C.look.trunks},hands:1,face:ph===1?(Math.floor(t/6)%2?'grin':'n'):ph===2?'grin':'n'});
 const coach=figW(2,COACH,{L:armIK(-1,-26,-82),R:armIK(1,ph===2?40:26,ph===2?-150:-82)},s,{coach:true,hands:1,face:ph===2?'grin':'n'});
 const base=218;g.drawImage(boss,Math.round(130-130),Math.round(base-236));g.drawImage(coach,Math.round(350-130),Math.round(base-236));g.drawImage(you,Math.round(240-130),Math.round(base-236-(ph===2?2:0)));
 // the contract held up for the cameras
 if(ph===2){const u=ease((t-B)/20),y=Math.round(base+lerp(-82,-182,u)*s+8),xa=Math.round(240-26*s),xb=Math.round(240+26*s);g.fillStyle='#14121c';g.fillRect(xa-4,y-15,xb-xa+8,21);g.fillStyle='#f6f2e8';g.fillRect(xa-3,y-14,xb-xa+6,19);g.fillStyle='#9a9488';for(let k=0;k<4;k++)g.fillRect(xa+1,y-11+k*4,xb-xa-2-(k===3?10:0),1);g.fillStyle=d.acc==='#ffffff'?'#b3262e':d.acc;g.fillRect(xb-8,y+1,6,2)}
 // the table, cloth, cards, mics, water
 g.fillStyle='#f2f0ea';g.fillRect(40,158,400,8);g.fillStyle='#d8d4ca';g.fillRect(40,165,400,2);g.fillStyle=d.col;g.fillRect(44,167,392,52);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(44,167,392,4);
 setView(g,1,0,0);ptext(d.p.n.toUpperCase().slice(0,28),240-ptw(d.p.n.toUpperCase().slice(0,28),1)/2,190,d.acc,1);
 for(const[x,nm]of[[130,d.p.n.split(' ')[0]],[240,C.name.split(' ').pop()],[350,'COACH']]){const tx=nm.toUpperCase().slice(0,10),w=Math.max(28,ptw(tx,1)+8);g.fillStyle='#ffffff';g.fillRect(x-w/2,150,w,9);g.fillStyle='#c9c4b8';g.fillRect(x-w/2,158,w,1);ptext(tx,x-ptw(tx,1)/2,152,'#1a1a20',1);
  g.fillStyle='#1a1a20';g.fillRect(x+16,128,2,30);g.fillStyle='#2a2a30';g.fillRect(x+12,156,10,3);g.fillStyle='#3a3a44';g.fillRect(x+13,124,6,6);g.fillStyle='#5a5a66';g.fillRect(x+14,125,2,2);
  g.fillStyle='rgba(160,210,255,.85)';g.fillRect(x-22,142,5,16);g.fillStyle='#2f7cf6';g.fillRect(x-22,148,5,4);g.fillStyle='#ffffff';g.fillRect(x-21,140,3,2)}
 // photographers along the front
 for(let k=0;k<9;k++){const x=20+k*55+(k%2)*10,y=246+(k%3)*6,up=ph===2||Math.sin(t*.05+k)>.4;g.fillStyle='#07060c';g.beginPath();g.ellipse(x,y+8,16,14,0,0,7);g.fill();g.beginPath();g.ellipse(x,y-10,8,9,0,0,7);g.fill();if(up){g.fillRect(x-10,y-28,20,12);g.fillRect(x-3,y-32,6,4)}}
 // flashes
 const rate=ph===2?.35:.07;if(Math.random()<rate){CS.fl=CS.fl||[];CS.fl.push({x:20+Math.floor(Math.random()*9)*55,y:220,t:0});if(SET.sound&&Math.random()<.6)noise(.03,4000,'highpass',.12)}
 CS.fl=(CS.fl||[]).filter(f=>f.t++<6);for(const f of CS.fl){const a=1-f.t/6,gl=g.createRadialGradient(f.x,f.y,0,f.x,f.y,60);gl.addColorStop(0,`rgba(255,255,255,${.95*a})`);gl.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gl;g.fillRect(f.x-60,f.y-60,120,120);g.fillStyle=`rgba(255,255,255,${.08*a})`;g.fillRect(0,0,W,H)}
 g.setTransform(1,0,0,1,0,0);
 if(t<12){g.fillStyle=`rgba(0,0,0,${1-t/12})`;g.fillRect(0,0,W,H)}
 const vg=g.createRadialGradient(240,135,140,240,135,300);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=vg;g.fillRect(0,0,W,H);
 if(t===B&&SET.sound){crowd(.55,.25)}
 cap(ph===0?`<b class="gold">Press conference</b><span>${esc(d.p.n)} introduces its newest signing</span><span>“${esc(d.pq)}”</span>`
  :ph===1?`<b>${esc(C.name)}</b><span>“${esc(d.mq)}”</span>`
  :`<b class="gold">It's official</b><b>${esc(C.name)} is a pro</b><span>${esc(DIVS[C.div].n)} · ${esc(d.p.n)}</span>`)}

/* a world title belt: strap in the sanctioning body's color, gold side plates, big gold center plate with a stone in that color */
function drawBelt(g,x0,x1,y,bi,k=1,shine=0,plate=1){const B=BODIES[bi]||BODIES[0],st=B.c,R=(x,yy,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(yy),Math.max(1,Math.round(w)),Math.max(1,Math.round(h)))},sh=Math.round(4*k),mx=(x0+x1)/2,pw=Math.round(15*k),ph=Math.round(13*k);
 R(x0-1,y-sh-1,x1-x0+2,sh*2+2,'#120a10');R(x0,y-sh,x1-x0,sh*2,st);R(x0,y-sh,x1-x0,Math.max(1,k),tint(st,.3));R(x0,y+sh-Math.max(1,k),x1-x0,Math.max(1,k),shade(st,.55));
 for(const sx of[x0+(x1-x0)*.16,x1-(x1-x0)*.16]){R(sx-5*k,y-sh,10*k,sh*2,'#a8781a');R(sx-4*k,y-sh+k,8*k,sh*2-2*k,'#e8b52e');R(sx-1.5*k,y-1.5*k,3*k,3*k,st)}
 if(!plate)return;R(mx-pw-1,y-ph-1,pw*2+2,ph*2+2,'#120a10');R(mx-pw,y-ph,pw*2,ph*2,'#b8861a');R(mx-pw+k,y-ph+k,pw*2-2*k,ph*2-2*k,'#ffc83d');R(mx-pw+k,y-ph+k,pw*2-2*k,Math.max(1,k*1.2),'#fff3b0');R(mx-pw+k,y+ph-2*k,pw*2-2*k,Math.max(1,k),'#c8901e');
 R(mx-pw*.66,y-ph*.6,pw*1.32,ph*1.2,'#e8b52e');R(mx-pw*.45,y-ph*.42,pw*.9,ph*.84,'#8a6a16');R(mx-pw*.32,y-ph*.3,pw*.64,ph*.6,st);R(mx-pw*.24,y-ph*.24,pw*.22,ph*.18,tint(st,.6));
 if(k>=1.3){g.fillStyle='#5a3c0a';g.font=`bold ${Math.round(6*k)}px Bungee,sans-serif`;g.textAlign='center';g.fillText(B.k,mx,y+ph-3*k);g.textAlign='left'}
 if(shine){const sx=mx+pw*.5,sy=y-ph+2*k;R(sx,sy-2*k,Math.max(1,k*.6),5*k,'#fff');R(sx-2*k,sy,5*k,Math.max(1,k*.6),'#fff')}}
function drawWinCS(g,t,d,gym){
 const RT=78,REL=200,raise=ease((t-RT)/12),bounce=easeB((t-RT)/16),after=ease((t-REL)/24),cel=t>=REL;
 if(t>=RT&&!CS.raised){CS.raised=1;CS.cf=[];CS.flash=1;CS.shake=12;crowd(1,.4);noise(.5,2600,'highpass',.22);noise(.35,900,'bandpass',.2,.02);if(d.me)fanfare();else if(!d.draw&&G.fctx==='career')sad();
  if(!d.draw)for(const sd of[-1,1])for(let k=0;k<70;k++)CS.cf.push({x:sd<0?-4:484,y:mr(150,210),vx:-sd*mr(2,6.5),vy:mr(-7,-3),g:.09,c:pick(['#ffc83d','#ff3d5a','#3d8bff','#ffffff','#35e08b','#ff9bd2']),w:mri(2,3)})}
 if(t>=REL&&!CS.rel&&!d.draw){CS.rel=1;crowd(.85,.3);if(d.belt)snd(784,.3,'triangle',.07)}
 // camera: slow push in, punch-in on the raise, settle on the winner
 const zx=1+.06*ease(t/RT)+.08*bounce*(1-after*.4),fx=lerp(240,200,raise*.8),fy=lerp(160,150,raise),shk=CS.shake>0?(CS.shake--,(Math.random()-.5)*CS.shake*.6):0;
 g.setTransform(zx,0,0,zx,240-fx*zx+shk,150-fy*zx+shk*.5);
 // arena: dark bowl, crowd rows, beams
 const bg=g.createLinearGradient(0,-40,0,300);bg.addColorStop(0,gym?'#2f2a40':'#06050d');bg.addColorStop(.45,gym?'#262234':'#0d0a1c');bg.addColorStop(1,'#05040a');g.fillStyle=bg;g.fillRect(-60,-60,600,400);
 const P=csPeople(),hype=t<RT?.15:1;
 for(let r=0;r<4;r++){const h=24+r*6,y0=34+r*19;g.fillStyle=`rgba(0,0,0,${.35-r*.07})`;g.fillRect(-60,y0-h*.35,600,h);
  for(let k=0;k<24;k++){const it=P[(k*5+r*11)%P.length],up=Math.random()<hype*.5?((Math.floor((t+it.ph)/(t<RT?40:8))%2)===0):(t>=RT&&(k+r)%3!==0),c=up?it.c2:it.c,w=c.width*h/c.height,jy=t>=RT&&up?-Math.abs(Math.sin((t+it.ph)*.25))*2:0;
   g.globalAlpha=(.35+r*.17)*(gym?1:.95);g.drawImage(c,Math.round(-30+k*23+(r%2)*11),Math.round(y0-h+jy),Math.round(w),h)}}g.globalAlpha=1;
 // camera flashes in the crowd
 const fr=t<RT?.03:t<RT+60?.5:.18;if(Math.random()<fr){CS.fl=CS.fl||[];CS.fl.push({x:mr(-20,500),y:mr(10,100),t:0})}
 CS.fl=(CS.fl||[]).filter(f=>f.t++<7);for(const f of CS.fl){const a=1-f.t/7,gl=g.createRadialGradient(f.x,f.y,0,f.x,f.y,14);gl.addColorStop(0,`rgba(255,255,255,${.9*a})`);gl.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gl;g.fillRect(f.x-14,f.y-14,28,28);g.fillStyle=`rgba(255,255,255,${a})`;g.fillRect(Math.round(f.x)-5,Math.round(f.y),11,1);g.fillRect(Math.round(f.x),Math.round(f.y)-5,1,11)}
 // ring: posts, ropes, apron, canvas
 const am=d.am,cv=am?'#3463ad':'#c3d0de',cv2=am?'#2a5294':'#aab9ca';
 g.fillStyle=cv;g.beginPath();g.moveTo(40,150);g.lineTo(440,150);g.lineTo(520,300);g.lineTo(-40,300);g.fill();
 g.fillStyle=cv2;for(let k=0;k<9;k++){g.globalAlpha=.25;g.beginPath();const a=40+k*50,b=-40+k*70;g.moveTo(a,150);g.lineTo(a+2,150);g.lineTo(b+3,300);g.lineTo(b,300);g.fill()}g.globalAlpha=1;
 g.fillStyle='rgba(0,0,0,.25)';g.fillRect(40,150,400,3);
 g.globalAlpha=.22;g.fillStyle=am?'#ffffff':'#c8202e';g.beginPath();g.ellipse(240,205,92,22,0,0,7);g.fill();g.globalAlpha=1;
 for(const[x,c]of[[34,'#c8202e'],[446,'#2a62d4']]){g.fillStyle='#2a2a33';g.fillRect(x-3,86,8,66);g.fillStyle=c;g.fillRect(x-4,98,10,12);g.fillRect(x-4,114,10,12);g.fillRect(x-4,130,10,12);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x-4,98,3,44)}
 for(const[y,cl]of[[102,'#eeeef4'],[118,'#eeeef4'],[134,am?'#eeeef4':'#d93a45']]){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(38,y+2,404,1);g.fillStyle=cl;g.fillRect(38,y,404,2)}
 // spotlight on the center, sweeping to the winner after the raise
 const sx=lerp(240,200,raise*.85);g.save();g.globalCompositeOperation='lighter';
 const cone=g.createLinearGradient(0,-40,0,250);cone.addColorStop(0,'rgba(255,240,200,.0)');cone.addColorStop(1,`rgba(255,236,190,${.10+.08*raise})`);g.fillStyle=cone;g.beginPath();g.moveTo(sx-14,-40);g.lineTo(sx+14,-40);g.lineTo(sx+96,250);g.lineTo(sx-96,250);g.fill();
 if(t>=RT)for(const sd of[-1,1]){const a=Math.sin(t*.025+sd)*.5,ox=240+sd*260;g.fillStyle=`rgba(${sd<0?'255,90,120':'90,160,255'},.07)`;g.beginPath();g.moveTo(ox,-50);g.lineTo(ox+8,-50);g.lineTo(240+Math.sin(a)*240+60,270);g.lineTo(240+Math.sin(a)*240-60,270);g.fill()}
 g.restore();const pool=g.createRadialGradient(sx,222,6,sx,222,120);pool.addColorStop(0,'rgba(255,244,214,.42)');pool.addColorStop(1,'rgba(255,244,214,0)');g.fillStyle=pool;g.fillRect(sx-130,150,260,120);
 // figures: winner (W), referee (F), loser (L). Units: figure space, 1 = one figure unit before scale
 const W={x:lerp(188,190,after),y:250,s:.66},REF={x:lerp(252,280,after),y:246,s:.64},LS={x:lerp(300,330,after),y:246,s:.62};
 const jump=cel&&!d.draw?Math.abs(Math.sin((t-REL)*.13))*7*Math.min(1,(t-REL)/20):0;W.y-=jump;
 const hold={W:{x:40,y:-88},L:{x:-40,y:-88}},up={x:34,y:-176},DN=36,DY=-74;
 // winner arms
 let wR=t<RT?hold.W:{x:lerp(hold.W.x,up.x,raise),y:lerp(hold.W.y,up.y,raise)},wL={x:-DN,y:DY};
 if(cel&&!d.draw){const a=after;if(d.belt){wR={x:lerp(up.x,30,a),y:lerp(up.y,-188,a)};wL={x:lerp(-DN,-30,a),y:lerp(DY,-188,a)}}else{const wv=Math.sin((t-REL)*.13)*3;wR={x:lerp(up.x,46,a),y:lerp(up.y,-176+wv,a)};wL={x:lerp(-DN,-46,a),y:lerp(DY,-176-wv,a)}}}
 // loser arms: held, then dropped; in a draw both are raised
 let lL=t<RT?hold.L:d.draw?{x:lerp(hold.L.x,-up.x,raise),y:lerp(hold.L.y,up.y,raise)}:{x:lerp(hold.L.x,-DN+4,raise),y:lerp(hold.L.y,DY+4,raise)},lR={x:DN-4,y:DY+4};
 // referee hands grip the wrists, then let go and step back
 const wrW=wsp(wR.x,wR.y+21,W),wrL=wsp(lL.x,lL.y+21,LS),toRef=p=>wfp(p.x,p.y,REF);
 let rL=toRef(wrW),rR=d.draw||t<RT?toRef(wrL):{x:lerp(toRef(wrL).x,DN,raise),y:lerp(toRef(wrL).y,DY,raise)};
 if(cel&&!d.draw){rL={x:lerp(rL.x,-DN,after),y:lerp(rL.y,DY,after)};rR={x:DN,y:DY}}
 // loser first (behind), then ref, then winner
 const sad=t>=RT&&!d.draw;
 const cl=figW(2,d.lose,{L:armIK(-1,lL.x,lL.y),R:armIK(1,lR.x,lR.y)},LS.s,{face:sad?'hurt':'n',hy:sad?4*raise:0,by:sad?2*raise:0});g.drawImage(cl,Math.round(LS.x-130),Math.round(LS.y-236));
 const cw=figW(0,d.win,{L:armIK(-1,wL.x,wL.y),R:armIK(1,wR.x,wR.y)},W.s,{face:t>=RT?'grin':'n'});g.drawImage(cw,Math.round(W.x-130),Math.round(W.y-236));
 const cr=figW(1,WREF,{L:armIK(-1,rL.x,rL.y,34),R:armIK(1,rR.x,rR.y,34)},REF.s,{coach:'ref',hands:1});g.drawImage(cr,Math.round(REF.x-130),Math.round(REF.y-236));
 // the belt: lifted overhead between the gloves
 if(d.belt&&cel){const a=after,gl=wsp(wL.x,wL.y,W),gr=wsp(wR.x,wR.y,W),by=Math.round(lerp(gl.y+40,(gl.y+gr.y)/2+4,a)),bx0=Math.round(gl.x-16),bx1=Math.round(gr.x+16),mx=Math.round((bx0+bx1)/2);
  const bl=d.bl&&d.bl.length?d.bl:[0];drawBelt(g,bx0,bx1,by,bl[0],1,t%14<7);
  if(bl[1]!=null){const wl=wsp(-34,-84,W),wr=wsp(34,-84,W);drawBelt(g,wl.x,wr.x,wl.y,bl[1],.8)}
  for(let q=2;q<bl.length;q++){const sp=wsp(q===2?-30:30,-150,W);drawBelt(g,sp.x-9,sp.x+9,sp.y+6,bl[q],.55)}}
 // confetti cannons and falling confetti
 CS.cf=CS.cf||[];if(t>=RT&&d.confetti&&CS.cf.length<220&&t%2===0)for(let i=0;i<3;i++)CS.cf.push({x:mr(-20,500),y:-8,vx:mr(-.4,.4),vy:mr(.7,1.6),g:0,c:pick(['#ffc83d','#ff3d5a','#3d8bff','#ffffff','#35e08b']),w:2});
 for(const p of CS.cf){p.vy+=p.g;if(p.g&&p.vy>1.4){p.g=0;p.vy=1.2;p.vx*=.3}p.x+=p.vx+Math.sin((t+p.y)*.05)*.3;p.y+=p.vy;g.fillStyle=p.c;g.fillRect(Math.round(p.x),Math.round(p.y),p.w,(t+p.x|0)%8<4?3:1)}CS.cf=CS.cf.filter(p=>p.y<300);
 g.setTransform(1,0,0,1,0,0);
 // letterbox bars, fades, flash
 const lb=Math.round(22*(1-ease((t-RT-20)/30)));if(lb>0){g.fillStyle='#000';g.fillRect(0,0,480,lb);g.fillRect(0,270-lb,480,lb)}
 if(t<14){g.fillStyle=`rgba(0,0,0,${1-t/14})`;g.fillRect(0,0,480,270)}
 if(CS.flash>0){g.fillStyle=`rgba(255,255,255,${CS.flash})`;g.fillRect(0,0,480,270);CS.flash=Math.max(0,CS.flash-.08)}
 const vg=g.createRadialGradient(240,150,120,240,150,300);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=vg;g.fillRect(0,0,480,270);
 cap(t<RT?(d.dec?'':`<b class="gold">${d.draw?'The judges have spoken…':'And the winner…'}</b>`):d.draw?`<b>It's a draw</b><span>${esc(d.how)}</span>`:`<b class="gold">Winner${d.belt?' and '+(d.keep?'still':'new')+' champion':''}</b><b>${esc(d.n)}</b><span>${esc(d.how)}</span>`)}
function winData(){const r=FT.res,me=r.win,w=r.draw?F1:me?F1:F2,l=w===F1?F2:F1,o=G.offer||{},title=G.fctx==='career'&&(o.kind==='title'||o.kind==='defense');
 const how=r.method==='KO'||r.method==='TKO'?`by ${r.method} in round ${r.round}`:r.draw?'The judges could not separate them':`by ${({UD:'unanimous',SD:'split',MD:'majority'})[r.method]||''} decision`;
 return{bl:title?(o.belts||[]).slice():[],win:w.d.look,lose:l.d.look,n:w.d.name,how,draw:r.draw,belt:title&&!r.draw,keep:o.kind==='defense'?me:!me,confetti:!r.draw&&(title||/KO/.test(r.method)||me),am:o.kind==='am',me}}
function preFight(o,f,go2){const mine=C&&G.fctx==='career',me=G.me||{},look=(mine?myLook():me.look)||C.look,lim=mine?limitOf(C.div):limitOf(f.div??0),ven=(o.venue&&o.venue.n)||'',hg=o.kind==='am';
 const L1=hg?{...look,hg:'#c8202e'}:look,L2=hg?{...f.look,stance:stanceOf(f),hg:'#2a62d4'}:{...f.look,stance:stanceOf(f)};
 const walk0=()=>{G.walkNext={old:mine&&age()>=35,belts:mine&&C.phase==='pro'?beltsOf(C.world.divs[C.div],'YOU'):[],n:me.name||C.name,nick:mine?C.nick:'',rec:mine?(C.phase==='am'?`${C.am.w}-${C.am.l} amateur`:recStr(C.pro)):me.rec||'',home:mine?C.home:'',ven};go2()};
 const walk=()=>{const ld=mine&&C.phase==='pro'&&o.kind!=='am'?lockerData(o,f):null;if(ld)playCS('locker',ld,walk0);else walk0()};
 if(mine){const wa=C.weight,wb=lim===Infinity?Math.round(mr(205,245)*10)/10:Math.round((lim-mr(.2,1.4))*10)/10;
  G.talk=null;playCS('weigh',{a:{look:{...look},n:C.name,w:wa,over:wa>lim},b:{look:{...f.look,stance:stanceOf(f)},n:f.name,w:wb,over:false},lim,ven,canTalk:o.kind!=='am',am:o.kind==='am'},walk)}else walk()}
/* decision: read the cards one by one */
function decisionShow(){const r=FT.res,cards=r.cards,pn=F1.d.name,on=F2.d.name,close=r.draw||r.method!=='UD'||cards.some(c=>Math.abs(c[0]-c[1])<=2);
 FT.dq=[];let at=0;const q=(ms,f)=>{at+=ms;FT.dq.push(setTimeout(()=>{if(FT.on)f()},at))};
 const rows=k=>cards.slice(0,k).map((c,i)=>`<div class="jrow"><span>${esc(FT.jn[i])}</span><b>${Math.max(c[0],c[1])}–${Math.min(c[0],c[1])}</b><em class="fav ${k>3?'on':''}">${c[0]===c[1]?'Even':c[0]>c[1]?esc(pn):esc(on)}</em></div>`).join('');
 const card=(k,foot)=>`<div class="ovp dec"><h2>${k?'Official scorecards':'The final bell'}</h2>${k?`<div class="jcards">${rows(k)}</div>`:'<p>We go to the scorecards…</p>'}${foot||''}<button class="btn sm" data-o="decSkip" style="margin-top:.6em">Skip</button></div>`;
 callout('Final bell!','#fff');crowd(.32,.14);
 q(1500,()=>showOv(card(0)));
 cards.forEach((c,i)=>q(close?1800:1200,()=>{showOv(card(i+1));snd(close?220:330,.12,'square',.05);if(close)for(let k=0;k<8;k++)noise(.05,1800,'bandpass',.18,k*.06)}));
 q(close?1900:1100,()=>{showOv(card(3,`<p class="dhint">${r.draw?'And this fight is…':`And the winner, by ${({UD:'unanimous',SD:'split',MD:'majority'})[r.method]} decision…`}</p>`));for(let k=0;k<(close?24:12);k++)noise(.05,1600,'bandpass',.22,k*.07)});
 // with cutscenes on, the hand raise is the reveal: no name card before it
 if(SET.cuts){q(close?1700:1200,()=>{hideOv();playCS('win',{...winData(),dec:true},showResult)});return}
 q(close?2400:1500,()=>{showOv(card(4,`<p class="dwin ${r.draw?'':r.win?'pos':'neg'}">${r.draw?'A draw!':esc(r.win?pn:on)}</p>`));if(r.draw)crowd(.5,.2);else{crowd(.95,.3);if(r.win)fanfare();else sad()}});
 q(2600,()=>{hideOv();showResult()})}
function decSkip(){(FT.dq||[]).forEach(clearTimeout);FT.dq=[];hideOv();if(FT.res&&FT.res.win)fanfare();showResult()}
/* replays */
const rClone=e=>({...e,pn:e.pn?{...e.pn}:null,q:[]});
function rsnap(){return{a:rClone(F1),b:rClone(F2),wr:{...WR},cam:{...CAM},fc:{...FT.cam},sp:FT.sparks.map(s=>({...s}))}}
function rrest(s){Object.assign(F1,s.a);Object.assign(F2,s.b);F1.q=[];F2.q=[];Object.assign(WR,s.wr);Object.assign(CAM,s.cam);Object.assign(FT.cam,s.fc);FT.sparks=s.sp.map(x=>({...x}))}
function startReplay(buf){if(!SET.cuts||FT.spar||!buf||buf.length<30)return;
 const dn=x=>x.a.state==='down'||x.b.state==='down';let k=buf.findIndex((x,i)=>dn(x)&&(i===0||!dn(buf[i-1])));if(k<0)k=buf.length-30;
 const s0=Math.max(0,k-70);buf=buf.slice(s0,Math.min(buf.length,k+34));k-=s0;
 const v=buf[k],w=v.wr,side=v.b.state==='down'?-1:1;
 FT.rp={buf,i:0,sub:0,live:rsnap(),kd:k,end:buf.length,th:w.th,side,cth:null};FT.cam.z=1;FT.cam.fx=FT.cam.fy=null;$('#rpL').classList.add('on');whoosh(.25)}
function stopReplay(){if(!FT.rp)return;rrest(FT.rp.live);FT.rp=null;FT.cam.fx=FT.cam.fy=null;camFollow(F1,true);$('#rpL').classList.remove('on')}
function replayTick(){const R=FT.rp;R.sub++;const d=R.i-R.kd,slow=d>=-22&&d<16?3:d>=-34&&d<26?2:1;if(R.sub%slow===0){R.i++;if(R.i===R.kd){FT.flash=.5;FT.shake=8;punchSfx&&punchSfx('power')}}if(R.i>=R.buf.length){stopReplay();return}
 const fc={...FT.cam},sh=FT.shake,fl=FT.flash;rrest(R.buf[R.i]);FT.cam.z=fc.z;FT.cam.fx=fc.fx;FT.cam.fy=fc.fy;FT.cam.hold=0;FT.shake=sh;FT.flash=fl}

/* ring walk: lights down, spotlight on you, walking the aisle to the ring */
function startWalk(cap,go){document.body.classList.add('walking');FT.walk={t:0,go,beams:[0,1.3,2.6].map(a=>({a,v:mr(.008,.016)*(Math.random()<.5?-1:1)}))};F1.x=-430;F1.z=31;F2.x=22;F2.z=31;F1.state=F2.state='idle';F1.guard=F2.guard=false;camFollow(F1,true);
 $('#plA').style.visibility=$('#plB').style.visibility='hidden';document.body.classList.add('cson');releaseTouch();VEN.hype=1;crowd(.75,.35);
 csCap.style.display='block';csCap.innerHTML=`<b>${esc(cap.n)}</b><span>${cap.nick?`“${esc(cap.nick)}” · `:''}${esc(cap.rec||'')}${cap.home?` · fighting out of ${esc(cap.home)}`:''}</span><span class="dim">${esc(cap.ven||'')}</span>`;setTimeout(musSync,0)}
function walkTick(){const W=FT.walk;W.t++;const v=W.t<30?W.t/30*1.05:1.05;F1.x+=v;F1.walk=(F1.walk||0)+v*.2;F1.vmx=.9;F1.state='idle';F1.guard=false;VEN.hype=Math.max(VEN.hype,.7);
 if(W.t%45===0)crowd(.45,.25);if(F1.x>=-128||W.t>700)endWalk()}
function endWalk(){const W=FT.walk;if(!W)return;FT.walk=null;document.body.classList.remove('walking');csCap.style.display='none';document.body.classList.remove('cson');$('#plA').style.visibility=$('#plB').style.visibility='';F1.vmx=0;F1.x=-40;F2.x=40;camFollow(F1,true);crowd(.9,.3);setTimeout(musSync,0);W.go()}
function drawWalkFx(g){const W=FT.walk,gym=VEN.type==='gym'||VEN.type==='conv'||VEN.type==='road',dark=gym?.3:.62,px=NW/2+NEARDX,py=NH*.62;
 const sp=g.createRadialGradient(px,py,8,px,py,gym?190:130);sp.addColorStop(0,'rgba(0,0,0,0)');sp.addColorStop(.55,`rgba(4,3,12,${dark*.55})`);sp.addColorStop(1,`rgba(4,3,12,${dark})`);g.fillStyle=sp;g.fillRect(0,0,NW,NH);
 g.save();g.globalCompositeOperation='lighter';const cone=g.createLinearGradient(0,0,0,NH);cone.addColorStop(0,'rgba(255,240,200,.28)');cone.addColorStop(1,'rgba(255,240,200,.04)');g.fillStyle=cone;g.beginPath();g.moveTo(px-14,0);g.lineTo(px+14,0);g.lineTo(px+70,NH);g.lineTo(px-70,NH);g.fill();
 if(!gym)for(const b of W.beams){b.a+=b.v;const x0=NW/2+Math.sin(b.a)*NW*.45,x1=x0+Math.sin(b.a*1.7)*120;const bg=g.createLinearGradient(0,0,0,NH*.7);bg.addColorStop(0,'rgba(120,170,255,.22)');bg.addColorStop(1,'rgba(120,170,255,0)');g.fillStyle=bg;g.beginPath();g.moveTo(x0-6,0);g.lineTo(x0+6,0);g.lineTo(x1+40,NH*.7);g.lineTo(x1-40,NH*.7);g.fill()}
 g.restore();if(!gym&&Math.random()<.35){g.fillStyle='#fff';const x=mri(4,NW-4),y=mri(4,Math.round(NH*.45)),s=mri(2,4);g.fillRect(x-s,y,s*2+1,1);g.fillRect(x,y-s,1,s*2+1);g.fillRect(x-1,y-1,3,3)}
 if(W.t<20){g.fillStyle=`rgba(0,0,0,${1-W.t/20})`;g.fillRect(0,0,NW,NH)}}
function tick(){if(CS.on){CS.a=(CS.a||0)+1;if(CS.hold){if(++CS.holdT>480){CS.hold=false;CS.d.talk='stare';CS.talkT=CS.t;G.talk='stare'}}else CS.t++;if(CS.t>=CS.dur)endCS()}FT.t++;if(FT.shake>0)FT.shake--;if(FT.flash>0)FT.flash=Math.max(0,FT.flash-.07);
 for(const s of FT.sparks)s.t++;FT.sparks=FT.sparks.filter(s=>s.t<11);
 for(const q of FT.parts){q.x+=q.vx;q.y+=q.vy;q.vy+=q.g;q.t++}FT.parts=FT.parts.filter(q=>q.t<q.life);
 if(Math.random()<.05)FT.flashes.push({x:mri(4,380),y:mri(20,100),t:0});for(const f of FT.flashes)f.t++;FT.flashes=FT.flashes.filter(f=>f.t<4);
 if(!FT.on){acts.length=0;return}if(FT.rp){acts.length=0;replayTick();return}if(FT.walk){acts.length=0;walkTick();return}camUpdate();
 if(FT.mode==='fight'&&!FT.paused){if(FT.stop>0){FT.stop--;return}if(FT.slow>0){FT.slow--;if(FT.t%3)return}}
 const a=acts.splice(0);if(FT.mode==='fight'){upFight(a);if(!FT.paused&&!FT.between){(FT.hist||(FT.hist=[])).push(rsnap());if(FT.hist.length>170)FT.hist.shift();if(FT.rpN>0&&--FT.rpN===0){const b=FT.hist.slice(-150);FT.kdBuf=b;startReplay(b)}}
  if(FT.rpAt&&FT.t>=FT.rpAt){FT.rpAt=0;const b=FT.rpKd&&FT.kdBuf?FT.kdBuf:FT.hist.slice(-120);if(!FT.rpKd)FT.kdBuf=b;FT.rpKd=0;startReplay(b)}}else upDrill(a)}
function frame(now){acc+=Math.min(200,now-last);last=now;let n=0;while(acc>=1000/60){tick();if(BOOT.on)bootTick();acc-=1000/60;n++}
 if(n&&BOOT.on)drawBoot();
 if(n){if(FT.on){drawStage();updHud()}else drawSprites();if(CS.on)drawCS()}requestAnimationFrame(frame)}

/* ================= input ================= */
const PUNCHKEY={j:'jab',z:'jab',k:'cross',x:'cross',l:'hook',c:'hook',i:'upper',v:'upper',u:'slip',b:'slip',o:'power',n:'power'};
const DIRKEY={arrowleft:'l',a:'l',arrowright:'r',d:'r',arrowup:'u',w:'u',arrowdown:'d',s:'d'},lastTap={};
function tapDir(d){if(!d)return;if(FT.t-(lastTap[d]??-99)<14){acts.push('dash:'+d);lastTap[d]=-99}else lastTap[d]=FT.t}
addEventListener('keydown',e=>{if(BOOT.on){if(BOOT.ready&&!e.repeat){e.preventDefault();startGame()}return}audio();if(!FT.on)return;
 if(e.key==='Enter'&&ov.classList.contains('on')){const b=ov.querySelector('.pri');if(b){e.preventDefault();b.click();return}}
 if(e.key==='Escape'||e.key==='p'||e.key==='P'){e.preventDefault();if(FT.ending||FT.between)return;if(FT.paused){if(!ov.querySelector('[data-o=helpStart]')){FT.paused=false;hideOv()}}else showPause();return}
 const k=e.key.length===1?e.key.toLowerCase():e.key.toLowerCase();
 if(['arrowleft','arrowright','arrowup','arrowdown',' ','shift'].includes(k)||'wasdjklizxcvubon'.includes(k))e.preventDefault();
 keys[k]=true;if(e.repeat)return;tapDir(DIRKEY[k]);const m=PUNCHKEY[k];if(m)acts.push(m)});
addEventListener('keyup',e=>{keys[e.key.length===1?e.key.toLowerCase():e.key.toLowerCase()]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;for(const k in hold)hold[k]=0});
const TOUCH=matchMedia('(hover:none)').matches;
function applyBtnSize(){document.documentElement.style.setProperty('--bs',String(SET.btn||1))}applyBtnSize();
/* floating joystick: touch anywhere on the left side, drag to move. Up steps in, down steps back, left/right circle. */
(function(){const z=$('#stick');if(!z)return;const base=z.querySelector('.sb'),knob=base.querySelector('i');let id=null,ox=0,oy=0,cur='';
 const set=(dx,dy)=>{const R=base.offsetWidth/2||40,m=Math.hypot(dx,dy),k=m>R?R/m:1;knob.style.transform=`translate(${dx*k}px,${dy*k}px)`;const dead=R*.28;
  const nu=dy<-dead&&Math.abs(dy)>Math.abs(dx)*.45,nd=dy>dead&&Math.abs(dy)>Math.abs(dx)*.45,nl=dx<-dead&&Math.abs(dx)>Math.abs(dy)*.45,nr=dx>dead&&Math.abs(dx)>Math.abs(dy)*.45;
  for(const[d,v]of[['u',nu],['d',nd],['l',nl],['r',nr]]){if(v&&!hold[d])tapDir(d);hold[d]=v?1:0}};
 const rel=()=>{if(id!==null){try{z.releasePointerCapture(id)}catch(e){}}id=null;z.classList.remove('live');knob.style.transform='';base.style.left='';base.style.bottom='';base.style.top='';base.style.margin='';for(const d of'udlr')hold[d]=0};
 z.addEventListener('pointerdown',e=>{e.preventDefault();audio();if(id!==null)return;id=e.pointerId;z.setPointerCapture(id);const r=z.getBoundingClientRect();ox=e.clientX;oy=e.clientY;
  const bw=base.offsetWidth,bh=base.offsetHeight;base.style.left=clamp(e.clientX-r.left-bw/2,4,r.width-bw-4)+'px';base.style.top=clamp(e.clientY-r.top-bh/2,4,r.height-bh-4)+'px';base.style.bottom='auto';base.style.margin='0';z.classList.add('live');ox=r.left+parseFloat(base.style.left)+bw/2;oy=r.top+parseFloat(base.style.top)+bh/2;set(0,0)});
 z.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;set(e.clientX-ox,e.clientY-oy)});
 for(const ev of['pointerup','pointercancel','lostpointercapture'])z.addEventListener(ev,e=>{if(e.pointerId===id)rel()});
 for(const ev of['pointerup','pointercancel'])addEventListener(ev,e=>{if(e.pointerId===id)rel()});
 addEventListener('blur',rel);document.addEventListener('visibilitychange',()=>{if(document.hidden)rel()});window.__stickRel=rel})();
function releaseTouch(){if(window.__stickRel)window.__stickRel();for(const k of['u','d','l','r','guard'])hold[k]=0;document.querySelectorAll('.tb.on').forEach(b=>b.classList.remove('on'))}
document.querySelectorAll('.tb[data-t=body]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();hold.body=hold.body?0:1;b.classList.toggle('latched',!!hold.body);b.innerHTML=hold.body?'<span>Body ✓</span>':'<span>Body</span>'}));
const buzz=ms=>{try{if(SET.haptic&&TOUCH&&navigator.vibrate)navigator.vibrate(ms)}catch(e){}};
const PADT={jab:['jab','hook'],cross:['cross','hook'],bjab:['jab:b','upper'],bcross:['cross:b','upper']};
document.querySelectorAll('.tb[data-p]').forEach(b=>{const P=PADT[b.dataset.p];let tm=null,fired=false,lab=b.innerHTML;
 const rel=()=>{if(tm){clearTimeout(tm);tm=null;if(!fired&&b.classList.contains('on'))acts.push(P[0])}b.classList.remove('on','held');b.innerHTML=lab};
 b.addEventListener('pointerdown',e=>{e.preventDefault();audio();b.classList.add('on');fired=false;clearTimeout(tm);tm=setTimeout(()=>{tm=null;fired=true;b.classList.add('held');b.innerHTML=`<span>${P[1]==='hook'?'Hook':'Upper'}</span>`;acts.push(P[1])},170)});
 b.addEventListener('pointerup',rel);b.addEventListener('pointercancel',rel);b.addEventListener('pointerleave',rel)});
document.querySelectorAll('.tb[data-k],.tb[data-h]').forEach(b=>{const k=b.dataset.k,h=b.dataset.h;
 b.addEventListener('pointerdown',e=>{e.preventDefault();audio();b.classList.add('on');if(h)hold[h]=1;if(k)acts.push(k)});
 const up=()=>{b.classList.remove('on');if(h)hold[h]=0};b.addEventListener('pointerup',up);b.addEventListener('pointerleave',up);b.addEventListener('pointercancel',up)});
$('#pauseBtn').addEventListener('click',()=>{if(FT.ending||FT.between)return;if(FT.paused){FT.paused=false;hideOv()}else showPause()});
$('#rotOk').addEventListener('click',()=>document.body.classList.add('rotok'));

/* ================= UI screens ================= */
const G={scr:'home',cr:null,ex:null,offer:null,post:null,promo:null,promoKind:'',confirm:null,rankDiv:null,msg:null,fctx:null,me:null,exCB:null};
const view=$('#view');
function go(s){G.scr=s;render()}
function render(){G.rn=(G.rn||0)+1;if(G.msg&&G.msg.bad&&G.msg!==render.lm){render.lm=G.msg;SFX.error()}const nw=render.ls!==G.scr;render.ls=G.scr;document.body.dataset.scr=G.scr;document.body.dataset.mm=1;view.innerHTML=(SCR[G.scr]||SCR.home)();if(nw){view.classList.remove('enter');void view.offsetWidth;view.classList.add('enter');clearTimeout(render.t);render.t=setTimeout(()=>view.classList.remove('enter'),700)}wAskPaint();view.scrollTop=0;$('#sndBtn').textContent=SET.sound?'Sound on':'Sound off';fitView();if(G.scr==='rank')scrollMe();if(G.scr==='home')mmPaint();musSync();if(G.tour!=null)requestAnimationFrame(tourPos)}
/* No screen ever scrolls as a whole. If a screen is too tall, shrink its text a little;
   if it is still too tall, give its tallest panel or list a scroll bar of its own. */
function scrollMe(){const go=()=>{const r=view.querySelector('tr.me');if(!r)return;{const el=[...view.querySelectorAll('*')].find(e=>e._pg&&e._pg.items.includes(r));if(el){if(!el._pgMe){el._pgMe=1;const k=el._pg.items.indexOf(r),p=el._pg.pages.findIndex(([a,b])=>k>=a&&k<b);if(p>=0&&G.pg[el._pg.key]==null)pgShow(el,p)}return}}let p=r.parentElement;while(p&&p!==view&&!(p.scrollHeight>p.clientHeight+2&&/auto|scroll/.test(getComputedStyle(p).overflowY)))p=p.parentElement;if(p&&p!==view){p.scrollTop+=r.getBoundingClientRect().top-p.getBoundingClientRect().top-p.clientHeight/2;moreFades()}};go();requestAnimationFrame(go)}
function moreFades(){document.querySelectorAll('[data-fit],.gdrawer,.cr aside,#cbody').forEach(e=>{const u=()=>e.classList.toggle('more',e.clientHeight>=150&&e.scrollHeight-e.scrollTop-e.clientHeight>6);u();if(!e._mf){e._mf=1;e.addEventListener('scroll',u,{passive:true})}})}
/* ---- pages instead of scrolling: a list that doesn't fit shows what fits, with ◀ 1/3 ▶ ---- */
G.pg=G.pg||{};
function pgItems(el,d=0){const tb=el.matches('table')?el:el.querySelector(':scope>table,:scope>div>table');if(tb&&tb.tBodies[0]&&tb.tBodies[0].rows.length>=4)return[...tb.tBodies[0].rows];
 const kids=[...el.children].filter(c=>!c.classList.contains('pager')&&getComputedStyle(c).position!=='absolute');if(kids.length>=2){const sig=c=>c.tagName+'.'+(c.classList[0]||'');const cnt={};kids.forEach(c=>cnt[sig(c)]=(cnt[sig(c)]||0)+1);const top=Math.max(...Object.values(cnt)),k=Object.keys(cnt).find(x=>cnt[x]===top);if(top>=2&&top>=kids.length*.6)return kids.filter(c=>sig(c)===k)}
 if(d<3&&kids.length){const big=kids.reduce((a,b)=>b.offsetHeight>a.offsetHeight?b:a);if(big.offsetHeight>el.offsetHeight*.5)return pgItems(big,d+1)}return null}
function paginate(el,maxH,key){const items=pgItems(el);if(!items||items.length<2)return false;
 el.querySelectorAll(':scope>.pager').forEach(x=>x.remove());items.forEach(it=>it.style.display='');el.style.maxHeight='';el.style.overflowY='';
 const pg=document.createElement('div');pg.className='pager';pg.innerHTML='<button type="button" data-pgd="-1" aria-label="Previous page">◀</button><span></span><button type="button" data-pgd="1" aria-label="Next page">▶</button>';el.append(pg);
 const cs=getComputedStyle(el),pb=parseFloat(cs.paddingBottom)||0,fits=()=>{const t=el.getBoundingClientRect().top;let bot=pg.getBoundingClientRect().bottom;for(const it of items)if(it.style.display!=='none'){const r=it.getBoundingClientRect();if(r.bottom>bot)bot=r.bottom}return bot-t+pb<=maxH+1},pages=[];let i=0;items.forEach(it=>it.style.display='none');
 while(i<items.length){let j=i;items[j].style.display='';j++;while(j<items.length){items[j].style.display='';if(!fits()){items[j].style.display='none';break}j++}for(let q=i;q<j;q++)items[q].style.display='none';pages.push([i,j]);i=j}
 if(pages.length<2){items.forEach(it=>it.style.display='');pg.remove();return fits()}
 el._pg={items,pages,key,pg};pgShow(el,clamp(G.pg[key]||0,0,pages.length-1));if(!fits()){el.style.maxHeight=maxH+'px';el.style.overflowY='auto'}return true}
function pgShow(el,p){const P=el._pg;G.pg[P.key]=p;P.items.forEach((it,k)=>{const[a,b]=P.pages[p];it.style.display=k>=a&&k<b?'':'none'});P.pg.querySelector('span').textContent=`${p+1} / ${P.pages.length}`;P.pg.querySelector('[data-pgd="-1"]').disabled=p===0;P.pg.querySelector('[data-pgd="1"]').disabled=p===P.pages.length-1}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pgd]');if(!b)return;e.stopPropagation();const el=b.closest('.pager').parentElement;if(!el._pg)return;const P=el._pg;pgShow(el,clamp((G.pg[P.key]||0)+(+b.dataset.pgd),0,P.pages.length-1));SFX.click&&SFX.click()},true);
/* everything on one screen: no pages, no scroll boxes. Shrink a little; in a fixed box, hide the oldest items of a feed. */
function fitBox(el,min=.8){el.style.fontSize='';let k=1;while(el.scrollHeight>el.clientHeight+1&&k>min){k-=.04;el.style.fontSize=k+'em'}}
function trimFeed(el,fromTop){const kids=[...el.children];kids.forEach(c=>c.style.display='');let n=0;while(el.scrollHeight>el.clientHeight+1&&n<kids.length-1){const c=fromTop?kids[n]:kids[kids.length-1-n];c.style.display='none';n++}}
function fitView(){const v=view;if(!v||!v.isConnected)return;v.style.setProperty('--fs','1');
 const over=()=>v.scrollHeight-v.clientHeight;let fs=1;while(over()>1&&fs>.7){fs-=.02;v.style.setProperty('--fs',fs.toFixed(2))}
 for(const e of document.querySelectorAll('.gdrawer,.rlist,.redit,.hofg>div,.cr aside,.ovp,.mom,.momc,.scen'))fitBox(e,.72);
 for(const e of v.querySelectorAll('.gdrawer'))if(e.scrollHeight>e.clientHeight+1)trimFeed(e.querySelector('.feedmini')||e,false);
 for(const e of document.querySelectorAll('.pwall,.pscroll,.pwall2,.sp-scroll'))trimFeed(e,false);for(const e of document.querySelectorAll('.ms-thread'))trimFeed(e,true);
 v.scrollTop=0;if(over()>1&&window.__fitlog)console.warn('NOFIT',G.scr,over(),fs)}
addEventListener('resize',()=>{clearTimeout(fitView.t);fitView.t=setTimeout(fitView,120)});
const av=(L,n)=>`<div class="av" style="background:${L.trunks}">${esc((n||'?').trim()[0]||'?')}</div>`;
const statBars=s=>SK.map(k=>`<div class="st"><span>${SN[k]}</span><div class="bar"><i style="width:${Math.round(s[k])}%"></i></div><b>${Math.round(s[k])}</b></div>`).join('');
const recStr=p=>`${p.w}-${p.l}${p.d?'-'+p.d:''}`;
function msgHtml(){if(!G.msg)return'';const m=G.msg;G.msg=null;return`<div class="toast${m.bad?' bad':''}">${esc(m.t)}</div>`}
const spr=(who)=>`<div class="frame"><canvas class="spr" width="150" height="190" data-who="${who}"></canvas></div>`;
/* ===== main menu styles: 0 classic + five themed menus, switchable from the menu itself ===== */
function mmItems(s,ok){const it=[];
 if(ok){it.push({a:'continue',t:'Continue career',sub:`${s.name} · ${s.phase==='am'?s.am.w+'-'+s.am.l+' am':recStr(s.pro)}`,pri:1});it.push({a:'newCareer',t:'New career',sub:'Replaces your current save'})}
 else it.push({a:'newCareer',t:'Career mode',sub:'Create a boxer and go pro',pri:1});
 it.push({a:'go',v:'ex',t:'Exhibition',sub:'One fight, any two boxers'},{a:'roster',t:'Roster editor',sub:'Edit any fighter'},{a:'go',v:'hof',t:'Hall of Fame',sub:'Legends and past careers'},{a:'go',v:'settings',t:'Settings',sub:'Difficulty, sound, controls'});return it}
const mmAttr=i=>`data-a="${i.a}"${i.v?` data-v="${i.v}"`:''}`;
const MM_RIVAL={skin:'#e7b68b',hair:'short',hc:'#3b2416',facial:'',trunks:'#1f5fd6',trim:'#f4f2ea',gloves:'#1f5fd6'};
function mmLook(){const s=load('jb2_career');return s&&!s.done&&s.look?s.look:HERO}
/* menu name strip: who the player is chasing (next opponent, rival, or the division champion).
   With no career, a real champion from the default world, a different division each day. Old saves: every field is optional. */
function mmFeature(s){try{const ok=s&&!s.done&&s.world&&s.world.f&&s.world.divs,W=ok?s.world:(EXW||(EXW=genWorld(1987))),
  rec=f=>`${f.w||0}-${f.l||0}${f.d?'-'+f.d:''}`,
  belts=(D,id)=>((D&&D.belts)||[]).map((h,i)=>h===id?BODIES[i].k:'').filter(Boolean),
  champ=di=>{const D=W.divs[di];return D?(D.champ||(D.belts&&D.belts[0])||null):null},
  out=(lbl,f,di,extra,norec)=>f&&f.name?{lbl,n:f.name,d:[extra||belts(W.divs[di],f.id).join(' · '),norec?'':rec(f)].filter(Boolean).join(' · ')}:null;
 if(ok){const di=s.div,bk=s.booked&&s.booked.o;
  if(bk){const f=bk.f||W.f[bk.id],wk=Math.max(0,(s.booked.week||0)-(s.week||0)),r=bk.kind==='am'?out('Next fight',f,di,bk.label,1):out('Next fight',f,di,wk?`in ${wk} week${wk>1?'s':''}`:'this week');if(r)return r}
  if(s.rival&&W.f[s.rival]){const r=out('Your rival',W.f[s.rival],W.f[s.rival].div??di);if(r)return r}
  const ch=champ(di);if(!DIVS[di])return null;
  if(ch&&ch!=='YOU')return out(DIVS[di].n+' champion',W.f[ch],di);
  if(ch==='YOU'){const D=W.divs[di],B=D.belts||[],c=(D.ids||[]).map(id=>W.f[id]).filter(f=>f&&!B.includes(f.id)).sort((a,b)=>b.rating-a.rating)[0];return out('Top contender',c,di)}
  return null}
 const di=new Date().getDate()%DIVS.length,ch=champ(di);return ch&&ch!=='YOU'?out(DIVS[di].n+' champion',W.f[ch],di):null}catch(e){return null}}
function mmScreen(){const s=load('jb2_career'),ok=s&&!s.done,it0=mmItems(s,ok),nc=ok?it0.find(i=>i.a==='newCareer'):null,it=it0.filter(i=>i!==nc),ft=mmFeature(s);
 return`<section class="mm mm3"><canvas class="mm3scene" width="${MVW}" height="${MVH}"></canvas><div class="mm3vig"></div>
  <div class="mm3live"><i></i>LIVE</div><div class="mm3net">JBN · PAY-PER-VIEW</div>
  ${ft?`<div class="mm3chy"><small>${esc(ft.lbl)}</small><b>${esc(ft.n)}</b>${ft.d?`<span>${esc(ft.d)}</span>`:''}</div>`:''}
  <div class="mm3title"><small>Tonight's main event</small><h1>JAWBREAKER</h1><span>Boxing career</span></div>
  <div class="mm3bar">${nc?`<button class="mm3nc" data-a="newCareer">+ New career</button>`:''}${it.map(i=>`<button class="mm3b ${i.pri?'pri':''}" ${mmAttr(i)}><b>${esc(i.t)}</b><span>${esc(i.sub)}</span></button>`).join('')}</div></section>`}
function mmPaint(){if(G.scr!=='home')return;const c=view.querySelector('canvas.mm3scene');if(c)mevStart(c)}

/* ===== main menu: a live fight seen from ringside (smooth illustrated scene) ===== */
const RS={on:false,c:null,g:null,t:0,acc:0,last:0,F:null,ref:null,fx:[],bg:null,fg:null,cx:null,sec:null,rd:1};
const RSW=200,RSH=200,RSFEET=150,RSV=136,RSS=4,RSOY=50,RSPX=170;
const rsHex=h=>{const n=parseInt((h||'#888888').slice(1),16);return[n>>16&255,n>>8&255,n&255]};
const rsSh=(h,k)=>{const[r,g,b]=rsHex(h);return k<=1?`rgb(${r*k|0},${g*k|0},${b*k|0})`:`rgb(${Math.min(255,r+(255-r)*(k-1))|0},${Math.min(255,g+(255-g)*(k-1))|0},${Math.min(255,b+(255-b)*(k-1))|0})`};
const rsE=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,rsOut=u=>1-Math.pow(1-u,3);
function rsStart(c){RS.c=c;RS.g=c.getContext('2d');if(!RS.F){RS.F=[rsMk(mmLook(),80,1),rsMk(MM_RIVAL,120,-1)];RS.ref={x:150,tx:150,walk:0,arm:0}}
 if(!RS.on){RS.on=true;RS.last=performance.now();RS.acc=0;requestAnimationFrame(rsLoop)}rsDraw()}
function rsClock(){RS.sec=(RS.sec==null?180:RS.sec)-1;if(RS.sec<0){RS.sec=180;RS.rd=(RS.rd||1)%12+1}const el=view.querySelector('.mm1clock');if(el)el.textContent=`RD ${RS.rd||1} · ${Math.floor(RS.sec/60)}:${String(RS.sec%60).padStart(2,'0')}`}
function rsLoop(now){if(!RS.c||!RS.c.isConnected){RS.on=false;return}RS.acc+=Math.min(100,now-RS.last);RS.last=now;let n=0;while(RS.acc>=1000/60){rsTick();RS.acc-=1000/60;n++}if(n)rsDraw();requestAnimationFrame(rsLoop)}
function rsMk(look,x,dir){return{look,x,tx:x,dir,st:'idle',cool:40+Math.random()*40,ph:Math.random()*6,act:null,q:[],hx:0,hv:0,lx:0,lv:0,guard:0,gT:0,dip:0,dipT:0,dmg:0,fall:0,dnT:0,hurt:0,fl:x+dir*10,fr:x-dir*10,sl:null,sr:null,ctr:0}}
/* ---------- the fight ---------- */
const RSP={jab:{h:'lead',dur:17,y:0,pow:1},cross:{h:'rear',dur:22,y:0,pow:2},hook:{h:'lead',dur:25,y:-.5,pow:2.4,hook:1},upper:{h:'rear',dur:25,y:1,pow:2.6,up:1},body:{h:'rear',dur:22,y:15,pow:1.4,body:1},feint:{h:'lead',dur:13,y:0,pow:0,feint:1}};
const RSCOMBO=[['jab'],['jab','jab'],['jab','cross'],['jab','jab','cross'],['jab','cross','hook'],['body','hook'],['jab','upper'],['cross','hook'],['jab','body','cross'],['feint','cross'],['feint','jab','cross']];
function rsTick(){RS.t++;if(RS.t%60===0)rsClock();const[A,B]=RS.F;for(const[f,o]of[[A,B],[B,A]])rsFighter(f,o);
 const d=B.x-A.x,live=A.fall<.05&&B.fall<.05;if(live&&d<37){const p=(37-d)/2;A.x-=p;B.x+=p}A.x=clamp(A.x,44,148);B.x=clamp(B.x,52,156);for(const f of RS.F)rsFeet(f);
 const R=RS.ref,dn=RS.F.find(f=>f.st!=='idle'&&f.st!=='punch');R.tx=dn?dn.x-dn.dir*12:clamp((A.x+B.x)/2+((RS.t/700|0)%2?42:-42),36,164);
 const rv=R.tx-R.x;if(Math.abs(rv)>.6){R.x+=Math.sign(rv)*Math.min(.55,Math.abs(rv));R.walk+=.16}R.arm=dn&&dn.st==='down'?Math.abs(Math.sin(dn.dnT*Math.PI/32)):0;
 RS.fx=RS.fx.filter(e=>{e.t++;if(e.vx!=null){e.x+=e.vx;e.y+=e.vy;e.vy+=.09}return e.t<e.life})}
function rsFighter(f,o){f.ph+=f.st==='idle'?.085:.05;f.hv+=-.16*f.hx-.2*f.hv;f.hx+=f.hv;f.lv+=-.14*f.lx-.2*f.lv;f.lx+=f.lv;
 if(f.gT>0)f.gT--;f.guard+=((f.gT>0?1:0)-f.guard)*.25;if(f.dipT>0)f.dipT--;f.dip+=((f.dipT>0?1:0)-f.dip)*.22;if(f.hurt>0)f.hurt--;
 if(f.st==='fall'){f.fall=Math.min(1,f.fall+.028);if(f.fall>=1){f.st='down';f.dnT=0}return}
 if(f.st==='down'){f.dnT++;if(f.dnT>=170)f.st='getup';return}
 if(f.st==='getup'){f.fall=Math.max(0,f.fall-.018);if(f.fall<=0){f.st='idle';f.dmg=0;f.cool=50;o.cool=40;f.tx=100-f.dir*19;o.tx=100+f.dir*19}return}
 if(o.st==='fall'||o.st==='down'||o.st==='getup'){f.act=null;f.q=[];f.tx=clamp(o.x+o.dir*58,48,152);rsMove(f);return}
 if(f.act){const a=f.act,P=RSP[a.k];a.t++;if(a.t===Math.round(P.dur*.42))rsLand(f,o,a);if(a.t>=P.dur){f.act=null;if(f.q.length&&!f.hurt)rsThrow(f,f.q.shift());else{f.q=[];f.st='idle';f.cool=18+Math.random()*40}}rsMove(f);return}
 if(o.act&&o.act.t===1&&!f.hurt){const r=Math.random();if(r<.34)f.gT=22;else if(r<.56)f.dipT=14;else if(r<.68)f.tx=f.x-f.dir*7}
 if(f.ctr>0){f.ctr=0;if(Math.random()<.55){rsThrow(f,Math.random()<.5?'cross':'hook');return}}
 if(f.hurt>0||--f.cool>0){rsMove(f);return}
 const d=Math.abs(o.x-f.x),r=Math.random();
 if(d>46){f.tx=o.x-f.dir*(40+Math.random()*3);f.cool=14+Math.random()*14}
 else if(d<38.5){f.tx=f.x-f.dir*(5+Math.random()*6);f.cool=12}
 else if(r<.58){const c=RSCOMBO[Math.random()*RSCOMBO.length|0];f.q=c.slice(1);rsThrow(f,c[0])}
 else if(r<.78){f.tx=clamp(f.x+f.dir*(Math.random()<.5?-1:1)*(4+Math.random()*7),44,156);f.cool=16+Math.random()*20}
 else{f.gT=26;f.cool=26}
 rsMove(f)}
function rsMove(f){const v=f.tx-f.x,lag=Math.max(Math.abs(f.fl-f.dir*10-f.x),Math.abs(f.fr+f.dir*10-f.x));if(Math.abs(v)>.3)f.x+=Math.sign(v)*Math.min(lag>9?.15:.5,Math.abs(v))}
function rsFeet(f){if(f.fall>.02)return;const want={l:f.x+f.dir*10,r:f.x-f.dir*10};
 for(const k of['l','r']){const s=f['s'+k];if(s){s.t++;const u=Math.min(1,s.t/s.d);f['f'+k]=s.a+(s.b-s.a)*rsE(u);if(u>=1)f['s'+k]=null}}
 if(f.sl||f.sr)return;const fw=Math.sign(f.tx-f.x)*f.dir,first=fw>=0?'l':'r',second=first==='l'?'r':'l';
 for(const k of[first,second]){const dd=want[k]-f['f'+k];if(Math.abs(dd)>3){const far=Math.abs(dd)>7;f['s'+k]={a:f['f'+k],b:want[k]+Math.sign(dd)*(far?3:1.2),t:0,d:far?7:9};break}}}
function rsThrow(f,k){f.act={k,t:0};f.st='punch';f.gT=0}
function rsLand(f,o,a){const P=RSP[a.k],d=Math.abs(o.x-f.x);if(P.feint||d>44.5||o.fall>.05)return;
 const blocked=o.guard>.55&&!P.body&&Math.random()<.88,slipped=o.dip>.5&&!P.body;
 const hx=f.x+f.dir*(d-13),hy=RSFEET+(P.body?-41:-56);
 if(slipped){o.ctr=1;return}
 if(blocked){o.lv-=.25*f.dir*o.dir;o.x+=f.dir*.8;rsSpark(hx-f.dir*2,hy+2,.4);o.ctr=1;return}
 o.hv-=(.9+P.pow*.55);o.lv-=(.35+P.pow*.25);o.tx=o.x+f.dir*(2+P.pow*1.5);o.hurt=12+P.pow*5;o.dmg+=P.pow*(.6+Math.random()*.7);
 if(o.act&&Math.random()<.6){o.act=null;o.q=[];o.st='idle'}
 rsSpark(hx,hy,P.pow);
 if(P.pow>=2&&o.dmg>15&&Math.random()<.4){o.st='fall';o.fall=0;o.act=null;o.q=[];o.dmg=0;f.act=null;f.q=[];f.st='idle'}}
function rsSpark(x,y,p){RS.fx.push({k:'hit',x,y,t:0,life:p>1.5?14:9,p});const n=p>1.5?7:p>.6?3:0;for(let i=0;i<n;i++)RS.fx.push({k:'drop',x,y,vx:(Math.random()-.5)*1.6,vy:-.4-Math.random()*1.3,t:0,life:22+Math.random()*10})}
/* ---------- pose: everything in local units, x forward, y up negative, feet at 0 ---------- */
function rsIK(a,b,l1,l2,up){let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>l1+l2-.01){const k=(l1+l2-.01)/d;dx*=k;dy*=k;d=l1+l2-.01;b={x:a.x+dx,y:a.y+dy}}
 const th=Math.atan2(dy,dx),A=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1)),e1={x:a.x+l1*Math.cos(th+A),y:a.y+l1*Math.sin(th+A)},e2={x:a.x+l1*Math.cos(th-A),y:a.y+l1*Math.sin(th-A)};
 return{j:typeof up==='function'?(up(e1,e2)?e1:e2):((up?e1.y<e2.y:e1.y>e2.y)?e1:e2),b}}
function rsPose(f,ref){const o=ref?null:(RS.F[0]===f?RS.F[1]:RS.F[0]),bob=ref?0:Math.abs(Math.sin(f.ph))*1.2,a=f.act,P=a?RSP[a.k]:null;
 let ext=0;if(a){const u=a.t/P.dur;ext=u<.14?-.12*(u/.14):u<.42?rsOut((u-.14)/.28):u<.55?1:1-rsE((u-.55)/.45);if(P.feint)ext*=.45}
 const e=Math.max(0,ext),rear=P&&P.h==='rear',crouch=(P&&P.body?3*e:0)+f.dip*3.2+(f.hurt>0?.6:0);
 const lean=1.6+(a?(rear?3.4:1.8)*e:0)+f.lx+f.dip*1.2;
 const fl={x:(f.fl-f.x)*f.dir,y:f.sl?-Math.sin(Math.min(1,f.sl.t/f.sl.d)*Math.PI)*2.2:0},fr={x:(f.fr-f.x)*f.dir,y:f.sr?-Math.sin(Math.min(1,f.sr.t/f.sr.d)*Math.PI)*2.2:0};
 if(ref){fl.x=4;fr.x=-4}
 const hip={x:lean*.22+(rear?e*1.2:0),y:-31-bob+crouch},sh={x:hip.x+2.4+lean,y:hip.y-18.6},hd={x:sh.x+3+f.hx+f.dip*1.5,y:sh.y-8.2+f.dip*2.2};
 const sL={x:sh.x+1.3+(a&&!rear?e*1.6:0),y:sh.y+.6},sR={x:sh.x-2.4+(rear?e*5.2:0),y:sh.y+1.1};
 let gL={x:hd.x+7.6,y:hd.y+2.2},gR={x:hd.x+3.6,y:hd.y+5};
 if(f.guard>.05){gL={x:lerp(gL.x,hd.x+6,f.guard),y:lerp(gL.y,hd.y-.8,f.guard)};gR={x:lerp(gR.x,hd.x+4.6,f.guard),y:lerp(gR.y,hd.y+2,f.guard)}}
 if(ref){gL={x:5,y:hip.y+5};gR={x:-1.5,y:hip.y+5};if(RS.ref.arm)gL={x:12,y:sh.y-2-RS.ref.arm*8}}
 let hook=0;
 if(a){const d=Math.abs(o.x-f.x),ohd=d-7.6,tgt={x:Math.min(ohd-5.4,32),y:P.body?-41:hd.y-P.y+(f.hurt?0:0)};
  const from=rear?gR:gL,sx=rear?sR:sL;let p={x:lerp(from.x,tgt.x,e),y:lerp(from.y,tgt.y,e)};
  if(ext<0)p.x+=ext*8;
  if(P.hook){p.y-=Math.sin(e*Math.PI)*2.5;hook=e}
  if(P.up){p.y+=Math.sin(e*Math.PI)*7*(1-e)+(1-e)*3;p.x-=(1-e)*2}
  if(rear)gR=p;else gL=p;a.hook=hook}
 return{fl,fr,hip,sh,hd,sL,sR,gL,gR,hook,heel:rear?e:0}}
/* ---------- drawing ---------- */
const RSOL='#1a100c',RSLW=.5;
function rsCap(g,a,b,ra,rb){const an=Math.atan2(b.y-a.y,b.x-a.x);g.beginPath();g.arc(a.x,a.y,ra,an+Math.PI/2,an+Math.PI*1.5);g.arc(b.x,b.y,rb,an-Math.PI/2,an+Math.PI/2);g.closePath()}
function rsFill(g,c,w=RSLW){g.fillStyle=c;g.fill();g.lineWidth=w;g.strokeStyle=RSOL;g.lineJoin='round';g.stroke()}
function rsFig(g,f,X,Y,k,ref){const L=f.look||{},dir=f.dir,fe=f.fall>0?rsE(Math.min(1,f.fall)):0,ang=-fe*Math.PI/2*.97;
 const ca=Math.cos(ang),sa=Math.sin(ang),buck=Math.min(1,fe*2.2),O=.92*k;
 const W=p=>{const x=p.x*ca-p.y*sa,y=p.x*sa+p.y*ca;return{x:X+dir*x*k,y:Y+y*k}};
 const p=rsPose(f,ref);if(buck>0){p.hip.y+=buck*5;p.sh.y+=buck*5;p.hd.y+=buck*5;p.hip.x-=buck*2}
 const sk=L.skin||'#b0714a',skD=rsSh(sk,.74),skL=rsSh(sk,1.14),tr=ref?'#161616':(L.trunks||'#c21f2b'),trD=ref?'#0c0c0c':rsSh(tr,.72),tm=ref?'#161616':(L.trim||'#f4f2ea'),gl=L.gloves||'#c21f2b',hc=L.hc||'#1a1210';
 const nearLead=dir>0,u=v=>v*k;
 // a layer: every part's outline first, then every fill, so joints melt together
 const layer=items=>{for(const it of items)it(true);for(const it of items)it(false)};
 const cap=(a,b,r1,r2,c)=>o=>{rsCap(g,a,b,r1+(o?O:0),r2+(o?O:0));g.fillStyle=o?RSOL:c;g.fill()};
 const ell=(c0,rx,ry,rot,c)=>o=>{g.beginPath();g.ellipse(c0.x,c0.y,rx+(o?O:0),ry+(o?O:0),rot,0,7);g.fillStyle=o?RSOL:c;g.fill()};
 const poly=(path,c)=>o=>{path();if(o){g.lineWidth=O*2;g.lineJoin='round';g.strokeStyle=RSOL;g.stroke();g.fillStyle=RSOL;g.fill()}else{g.fillStyle=c;g.fill()}};
 // soft floor shadow
 const sx=X-dir*fe*24*k,sg=g.createRadialGradient(sx,Y+.6,1,sx,Y+.6,u(17+fe*14));sg.addColorStop(0,'rgba(20,10,5,.45)');sg.addColorStop(1,'rgba(20,10,5,0)');g.fillStyle=sg;g.beginPath();g.ellipse(sx,Y+.6,u(17+fe*14),u(3.3),0,0,7);g.fill();
 const TH=[];const legParts=(foot,far,heel)=>{
  // boot in local units around the ankle; a raised heel tilts it over the ball of the foot
  const tilt=-heel*.5,bx=4.6,rot=q=>{const dx=q.x-bx,dy=q.y,c=Math.cos(tilt),s2=Math.sin(tilt);return W({x:foot.x+bx+dx*c-dy*s2,y:foot.y+dx*s2+dy*c})};
  const hp=W({x:p.hip.x+(far?-1.6:1.4),y:p.hip.y+1.2}),ank=rot({x:-.2,y:-4.2}),r=rsIK(hp,ank,u(15.4),u(14.4),(a,b)=>(a.x-b.x)*dir*ca+(a.y-b.y)*sa>0);
  const c=far?skD:sk,kn=r.j,sc=ref?'#161616':(far?'#3b3b3b':'#f3f1ea'),solC=ref?'#000':(far?'#222':'#8f897d'),lace=ref?'#333':(far?'#555':'#b9b3a6');
  const boot=[{x:-2.4,y:-7},{x:1.7,y:-7},{x:2.4,y:-3.6},{x:5.8,y:-2.2},{x:7.3,y:-.9},{x:7.1,y:0},{x:-2.7,y:0},{x:-3,y:-1.6}].map(rot);
  const sole=[{x:-2.7,y:-1.1},{x:7.2,y:-1.1},{x:7.1,y:0},{x:-2.7,y:0}].map(rot);
  TH.push({hp,kn});const parts=[cap(hp,kn,u(4.6),u(3.5),c),cap(kn,ank,u(3.5),u(2.3),c),poly(()=>{g.beginPath();g.moveTo(boot[0].x,boot[0].y);for(const q of boot.slice(1))g.lineTo(q.x,q.y);g.closePath()},sc)];
  parts.post=()=>{g.fillStyle=solC;g.beginPath();g.moveTo(sole[0].x,sole[0].y);for(const q of sole.slice(1))g.lineTo(q.x,q.y);g.closePath();g.fill();
   g.strokeStyle=lace;g.lineWidth=u(.9);g.lineCap='butt';for(const yy of[-5.6,-3.9]){const a1=rot({x:.4,y:yy}),a2=rot({x:2,y:yy+.5});g.beginPath();g.moveTo(a1.x,a1.y);g.lineTo(a2.x,a2.y);g.stroke()}};
  return parts};
 const armParts=(s0,gp,far,hook)=>{const s=W(s0),gg=W(gp),r=rsIK(s,gg,u(10.6),u(13.8),hook>.15);const el=r.j,gc=r.b,wr={x:el.x+(gc.x-el.x)*(10.3/13.8),y:el.y+(gc.y-el.y)*(10.3/13.8)};
  const c=far?skD:sk,an=Math.atan2(gc.y-wr.y,gc.x-wr.x),glc=far?rsSh(gl,.7):gl,cuff={x:gc.x-Math.cos(an)*u(4.6),y:gc.y-Math.sin(an)*u(4.6)};
  const parts=[ell(s,u(4.2),u(3.8),0,c),cap(s,el,u(3.7),u(3),c),cap(el,wr,u(3),u(2.6),c)];
  if(ref)parts.push(ell(gc,u(2.1),u(2.1),0,c));else parts.push(ell(cuff,u(2.9),u(3),an,far?rsSh(tm,.75):tm),ell(gc,u(5.1),u(4.4),an,glc));
  return{parts,gc,an,far}};
 const gloveShine=a=>{if(ref||a.far)return;g.save();g.translate(a.gc.x,a.gc.y);g.rotate(a.an);g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.ellipse(u(1),u(-1.8),u(2.4),u(1.1),-.25,0,7);g.fill();g.restore()};
 const back=nearLead?[p.sR,p.gR]:[p.sL,p.gL],front=nearLead?[p.sL,p.gL]:[p.sR,p.gR];
 const hk=f.act&&RSP[f.act.k].hook?p.hook:0;
 const farA=armParts(back[0],back[1],true,nearLead?0:hk);layer(farA.parts);
 {const lp=legParts(nearLead?p.fr:p.fl,true,nearLead?Math.max(.35,p.heel):0);layer(lp);lp.post()}
 // torso, waist, neck, head
 const h=p.hip,s=p.sh,T=pts=>pts.map(W);
 const tp=T([{x:h.x-5,y:h.y+1},{x:s.x-6.8,y:(h.y+s.y)/2},{x:s.x-5,y:s.y+1.2},{x:s.x-1,y:s.y-2},{x:s.x+5.8,y:s.y-1.2},{x:s.x+7.4,y:s.y+3.8},{x:s.x+7.2,y:s.y+9.5},{x:h.x+5.6,y:h.y-5},{x:h.x+5.4,y:h.y+1}]);
 const torso=()=>{g.beginPath();g.moveTo(tp[0].x,tp[0].y);g.quadraticCurveTo(tp[1].x,tp[1].y,tp[2].x,tp[2].y);g.quadraticCurveTo(tp[3].x,tp[3].y,tp[4].x,tp[4].y);g.quadraticCurveTo(tp[5].x,tp[5].y,tp[5].x,tp[5].y);g.quadraticCurveTo(tp[6].x,tp[6].y,tp[7].x,tp[7].y);g.lineTo(tp[8].x,tp[8].y);g.closePath()};
 let tfill=sk;if(ref)tfill='#f6f5f0';else{const a0=W({x:s.x+7,y:s.y+6}),b0=W({x:s.x-6,y:s.y+6}),tg=g.createLinearGradient(a0.x,a0.y,b0.x,b0.y);tg.addColorStop(0,skL);tg.addColorStop(.5,sk);tg.addColorStop(1,skD);tfill=tg}
 const hc0=W(p.hd),HR=5.9;
 const trunksShape=()=>{if(TH.length<2)return;const pts=[W({x:h.x-5.3,y:h.y-5.2}),W({x:h.x+5.6,y:h.y-5.6}),W({x:h.x+6,y:h.y-1}),W({x:h.x-5.8,y:h.y-.5})];
  for(const t of TH){const q={x:t.hp.x+(t.kn.x-t.hp.x)*.56,y:t.hp.y+(t.kn.y-t.hp.y)*.56},dx=t.kn.x-t.hp.x,dy=t.kn.y-t.hp.y,l=Math.hypot(dx,dy)||1,nx=-dy/l*u(5.3),ny=dx/l*u(5.3);pts.push({x:q.x+nx,y:q.y+ny},{x:q.x-nx,y:q.y-ny})}
  const c0=pts.reduce((a,q)=>({x:a.x+q.x/pts.length,y:a.y+q.y/pts.length}),{x:0,y:0});pts.sort((a,b)=>Math.atan2(a.y-c0.y,a.x-c0.x)-Math.atan2(b.y-c0.y,b.x-c0.x));
  const hull=[];for(const q of pts){while(hull.length>=2){const a=hull[hull.length-2],b=hull[hull.length-1];if((b.x-a.x)*(q.y-a.y)-(b.y-a.y)*(q.x-a.x)<=0)hull.pop();else break}hull.push(q)}
  layer([poly(()=>{g.beginPath();g.moveTo(hull[0].x,hull[0].y);for(const q of hull.slice(1))g.lineTo(q.x,q.y);g.closePath()},tr)]);
  if(!ref){const top=W({x:h.x+.6,y:h.y-1.5}),cr=TH.map(t=>({x:t.hp.x+(t.kn.x-t.hp.x)*.5,y:t.hp.y+(t.kn.y-t.hp.y)*.5})),mid={x:(cr[0].x+cr[1].x)/2,y:(cr[0].y+cr[1].y)/2};
   g.strokeStyle=trD;g.lineWidth=u(1);g.lineCap='round';g.beginPath();g.moveTo(top.x,top.y);g.lineTo(mid.x,mid.y);g.stroke()}};
 layer([poly(torso,tfill),cap(W({x:s.x+.4,y:s.y}),W({x:p.hd.x-1.2,y:p.hd.y+4.2}),u(2.9),u(2.7),sk),ell(hc0,u(HR),u(HR*1.1),0,sk)]);
 if(ref){g.strokeStyle='#222';g.lineWidth=u(.8);for(const dx of[-3,0,3]){const a1=W({x:s.x+dx,y:s.y}),a2=W({x:h.x+dx*.7,y:h.y-3});g.beginPath();g.moveTo(a1.x,a1.y);g.lineTo(a2.x,a2.y);g.stroke()}
  const bt=W({x:s.x+4.8,y:s.y+.6});g.fillStyle='#111';g.beginPath();g.ellipse(bt.x,bt.y,u(1.7),u(.9),0,0,7);g.fill()}
 else{g.strokeStyle=rsSh(sk,.62);g.lineWidth=u(.9);g.globalAlpha=1;const c1=W({x:s.x+1.2,y:s.y+6.6}),c2=W({x:s.x+6,y:s.y+6.8}),c3=W({x:s.x+3.8,y:s.y+5.2});g.beginPath();g.moveTo(c1.x,c1.y);g.quadraticCurveTo(c3.x,c3.y+u(2),c2.x,c2.y);g.stroke();
  const a1=W({x:h.x+4,y:h.y-11.5}),a2=W({x:h.x+4.3,y:h.y-6});g.beginPath();g.moveTo(a1.x,a1.y);g.lineTo(a2.x,a2.y);g.stroke();g.globalAlpha=1}
 {const lp=legParts(nearLead?p.fl:p.fr,false,nearLead?0:Math.max(.35,p.heel));layer(lp);lp.post()}
 trunksShape();
 if(!ref){g.strokeStyle=tm;g.lineCap='round';g.lineWidth=u(1.6);g.beginPath();const w1=W({x:h.x-5.6,y:h.y-4.4}),w2=W({x:h.x+5.8,y:h.y-4.8});g.moveTo(w1.x,w1.y);g.lineTo(w2.x,w2.y);g.stroke();
  }
 // face details
 g.save();g.translate(hc0.x,hc0.y);g.scale(dir,1);g.rotate(-.08+ang);
 g.fillStyle=sk;g.beginPath();g.ellipse(u(2.8),u(3.3),u(3.4),u(2.8),.2,0,7);g.fill();g.lineWidth=O;g.strokeStyle=RSOL;g.beginPath();g.ellipse(u(2.8),u(3.3),u(3.4),u(2.8),.2,-.5,2.4);g.stroke();
 g.beginPath();g.moveTo(u(5.6),u(-1.3));g.quadraticCurveTo(u(7.5),u(1),u(5.8),u(2));g.fillStyle=sk;g.fill();g.stroke();
 g.fillStyle=skD;g.beginPath();g.ellipse(u(-1.1),u(.8),u(1.3),u(1.9),0,0,7);g.fill();g.lineWidth=O*.7;g.stroke();
 if(L.hair!=='bald'){g.save();g.beginPath();g.ellipse(0,0,u(HR)+.01,u(HR*1.1),0,0,7);g.clip();g.beginPath();g.moveTo(u(7),u(-3.6));g.quadraticCurveTo(u(2.4),u(-3),u(-1.2),u(-2.4));g.quadraticCurveTo(u(-3.4),u(.2),u(-4.2),u(3.6));g.lineTo(u(-8),u(4.6));g.lineTo(u(-8),u(-9));g.lineTo(u(8),u(-9));g.closePath();g.fillStyle=hc;g.fill();g.restore();
  g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.ellipse(u(-.5),u(-4.6),u(2.6),u(.9),-.2,0,7);g.fill()}
 if(L.facial&&L.facial!=='none'){g.fillStyle=hc;g.beginPath();g.ellipse(u(3.2),u(4.8),u(2.8),u(1.5),.15,0,Math.PI);g.fill()}
 g.fillStyle='#111';g.beginPath();g.ellipse(u(3.7),u(-.3),u(.85),u(.95),0,0,7);g.fill();
 g.strokeStyle=rsSh(hc,.7);g.lineWidth=u(.95);g.lineCap='round';g.beginPath();g.moveTo(u(2.3),u(-1.9));g.lineTo(u(4.9),u(-1.7));g.stroke();
 
 if(f.hurt>10&&!ref){g.fillStyle='rgba(150,20,20,.55)';g.beginPath();g.ellipse(u(5.3),u(2.4),u(.7),u(.45),0,0,7);g.fill()}
 g.restore();
 const nearA=armParts(front[0],front[1],false,nearLead?hk:0);layer(nearA.parts);gloveShine(nearA)}
function rsBg(){const S=RSS,c=document.createElement('canvas');c.width=RSW*S;c.height=RSH*S;const g=c.getContext('2d');g.scale(S,S);
 let gr=g.createLinearGradient(0,0,0,110);gr.addColorStop(0,'#080506');gr.addColorStop(1,'#24130f');g.fillStyle=gr;g.fillRect(0,0,RSW,RSH);
 // the crowd, drawn small and scaled up so it sits soft and out of focus behind the ring
 const lc=document.createElement('canvas');lc.width=100;lc.height=60;const q=lc.getContext('2d');
 const SK=['#f1c7a1','#d9a47c','#b0714a','#8d5a3b','#5b3a26','#e8b48c'],SH=['#7a1a1a','#20304f','#3d3d3d','#5a4a22','#24503a','#6b2f5a','#c9c2b0','#1d1d1d','#8a5a2a'];
 for(let row=7;row>=0;row--){const y=55-row*6.4,lum=.18+.42*(1-row/7);for(let x=-3;x<104;x+=3.3+Math.random()*1.2){const xx=x+(row%2)*1.6,yy=y+Math.random()*1.2;
  q.fillStyle=rsSh(SH[Math.random()*SH.length|0],lum);q.beginPath();q.ellipse(xx,yy+3.4,2.1,2.4,0,0,7);q.fill();q.fillStyle=rsSh(SK[Math.random()*SK.length|0],lum*1.05);q.beginPath();q.arc(xx,yy,1.25,0,7);q.fill()}}
 g.imageSmoothingEnabled=true;g.drawImage(lc,0,0,100,60,0,14,RSW,120);
 gr=g.createLinearGradient(0,10,0,110);gr.addColorStop(0,'rgba(6,3,4,.92)');gr.addColorStop(.55,'rgba(6,3,4,.35)');gr.addColorStop(1,'rgba(6,3,4,.2)');g.fillStyle=gr;g.fillRect(0,10,RSW,100);
 // lighting rig and beams
 g.fillStyle='#030202';g.fillRect(0,6,RSW,2.6);
 for(let i=0;i<5;i++){const x=24+i*38;g.save();g.globalCompositeOperation='lighter';const bg=g.createLinearGradient(x,9,x,150);bg.addColorStop(0,'rgba(255,236,190,.16)');bg.addColorStop(1,'rgba(255,236,190,0)');g.fillStyle=bg;g.beginPath();g.moveTo(x-2,9);g.lineTo(x+2,9);g.lineTo(x+(100-x)*.55+22,150);g.lineTo(x+(100-x)*.55-22,150);g.closePath();g.fill();g.restore();
  g.fillStyle='#222';g.fillRect(x-3.5,7,7,4);g.fillStyle='#fff6d6';g.beginPath();g.ellipse(x,11.2,2.8,1.1,0,0,7);g.fill()}
 // ring floor
 g.beginPath();g.moveTo(34,108);g.lineTo(166,108);g.lineTo(206,186);g.lineTo(-6,186);g.closePath();gr=g.createLinearGradient(0,108,0,186);gr.addColorStop(0,'#bdb09a');gr.addColorStop(.35,'#ddd2bb');gr.addColorStop(1,'#efe6d3');g.fillStyle=gr;g.fill();
 g.save();g.globalCompositeOperation='lighter';gr=g.createRadialGradient(100,146,4,100,146,70);gr.addColorStop(0,'rgba(255,240,205,.32)');gr.addColorStop(1,'rgba(255,240,205,0)');g.fillStyle=gr;g.beginPath();g.ellipse(100,146,80,24,0,0,7);g.fill();g.restore();
 g.strokeStyle='rgba(179,23,29,.85)';g.lineWidth=1.6;g.beginPath();g.ellipse(100,147,44,10.5,0,0,7);g.stroke();g.strokeStyle='rgba(179,23,29,.45)';g.lineWidth=.8;g.beginPath();g.ellipse(100,147,37,8.3,0,0,7);g.stroke();
 g.fillStyle='rgba(179,23,29,.5)';g.font='700 9px "Anton",sans-serif';g.textAlign='center';g.save();g.translate(100,149.5);g.scale(1,.42);g.fillText('JAWBREAKER',0,0);g.restore();
 // apron
 g.fillStyle='#8d1218';g.fillRect(0,186,RSW,14);g.fillStyle='#efe2c4';g.fillRect(0,186.6,RSW,.8);g.fillRect(0,198,RSW,.8);
 // back posts and ropes (behind the fighters)
 for(const x of[34,166]){g.fillStyle='#1c1410';g.fillRect(x-1.6,60,3.2,49)}
 for(const[c,[yb,yf]]of RSROPES){for(const[x0,x1]of[[34,4],[166,196]])rsRope(g,x0,yb,x1,yf,c,1.2);rsRope(g,34,yb,166,yb,c,1.1)}
 for(const x of[34,166])for(const[c,[yb]]of RSROPES){g.fillStyle=c==='#efe2c4'?'#efe2c4':'#b3171d';g.beginPath();g.roundRect(x-2.2,yb-1.6,4.4,3.2,.8);g.fill()}
 const f2=document.createElement('canvas');f2.width=RSW*S;f2.height=RSH*S;const h2=f2.getContext('2d');h2.scale(S,S);
 for(const x of[3,197]){h2.fillStyle='#1c1410';h2.fillRect(x-2.6,126,5.2,62)}
 for(const[c,[,yf]]of RSROPES)rsRope(h2,-4,yf,204,yf,c,2.1);
 for(const x of[3,197])for(const[c,[,yf]]of RSROPES){h2.fillStyle=c;h2.beginPath();h2.roundRect(x-3.2,yf-2.6,6.4,5.2,1.2);h2.fill();h2.strokeStyle='rgba(0,0,0,.4)';h2.lineWidth=.5;h2.stroke()}
 RS.fg=f2;return c}
const RSROPES=[['#b3171d',[91,166]],['#efe2c4',[80,153]],['#b3171d',[69,140]]];
function rsRope(g,x0,y0,x1,y1,c,w){g.lineCap='round';g.strokeStyle='rgba(0,0,0,.45)';g.lineWidth=w;g.beginPath();g.moveTo(x0,y0+w*.7);g.lineTo(x1,y1+w*.7);g.stroke();g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke();g.strokeStyle='rgba(255,255,255,.4)';g.lineWidth=w*.3;g.beginPath();g.moveTo(x0,y0-w*.22);g.lineTo(x1,y1-w*.22);g.stroke()}
function rsDraw(){if(!RS.g)return;if(!RS.hi){RS.hi=document.createElement('canvas');RS.hi.width=RS.hi.height=RSV*RSS;RS.hg=RS.hi.getContext('2d')}const g=RS.hg;if(!RS.bg)RS.bg=rsBg();const S=RSS,dnF=RS.F.find(f=>f.st!=='idle'&&f.st!=='punch'),mid=dnF?dnF.x-dnF.dir*20:(RS.F[0].x+RS.F[1].x)/2;
 RS.cx=RS.cx==null?mid:RS.cx+(mid-RS.cx)*.035;const ox=clamp(RS.cx-RSV/2,0,RSW-RSV);
 g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=true;g.drawImage(RS.bg,ox*S,RSOY*S,RSV*S,RSV*S,0,0,RSV*S,RSV*S);g.setTransform(S,0,0,S,-ox*S,-RSOY*S);
 if(Math.random()<.06){const x=ox+Math.random()*RSV,y=58+Math.random()*44;g.save();g.globalCompositeOperation='lighter';const fg=g.createRadialGradient(x,y,0,x,y,4);fg.addColorStop(0,'rgba(255,255,255,.95)');fg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=fg;g.fillRect(x-4,y-4,8,8);g.restore()}
 const R=RS.ref;rsFig(g,{look:{skin:'#c8916a',hair:'short',hc:'#cfcfcf'},dir:R.x>(RS.F[0].x+RS.F[1].x)/2?-1:1,ph:0,fl:R.x+4,fr:R.x-4,x:R.x,fall:0,hx:0,lx:0,dip:0,guard:0,hurt:0},R.x,127,.84,true);
 const order=[...RS.F].sort((a,b)=>(a.act?1:0)-(b.act?1:0));for(const f of order)rsFig(g,f,f.x,RSFEET,1,false);
 for(const e of RS.fx){if(e.k==='hit'){const u=e.t/e.life,r=(e.p>1.5?7:4.5)*rsOut(u);g.save();g.globalAlpha=1-u;g.strokeStyle='#fff3c4';g.lineWidth=.7;g.beginPath();for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.3;g.moveTo(e.x+Math.cos(a)*r*.45,e.y+Math.sin(a)*r*.45);g.lineTo(e.x+Math.cos(a)*r,e.y+Math.sin(a)*r)}g.stroke();
   if(u<.35){g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(e.x,e.y,r*.35*(1-u*2),0,7);g.fill()}g.restore()}
  else{g.fillStyle=`rgba(210,238,255,${1-e.t/e.life})`;g.beginPath();g.arc(e.x,e.y,.55,0,7);g.fill()}}
 g.drawImage(RS.fg,0,0,RSW*S,RSH*S,0,0,RSW,RSH);
 const dn=RS.F.find(f=>f.st==='down');if(dn&&dn.dnT>24){const n=Math.min(8,Math.floor((dn.dnT-24)/18)+1);g.font='400 13px "Anton",sans-serif';g.textAlign='center';g.lineWidth=2.4;g.strokeStyle='#1c1410';g.strokeText(String(n),R.x+(R.x<RS.cx?-9:9),66);g.fillStyle='#ffc83d';g.fillText(String(n),R.x+(R.x<RS.cx?-9:9),66)}
 g.setTransform(1,0,0,1,0,0);const o=RS.g;o.imageSmoothingEnabled=false;o.drawImage(RS.hi,0,0,RSV*RSS,RSV*RSS,0,0,RSPX,RSPX)}

/* ===== main menu: Main Event broadcast, a pixel-art ring under the spotlight ===== */
const MEV={on:false,c:null,g:null,t:0,acc:0,last:0,bg:null,dust:[],act:null,cool:120,flash:0,crowd:null};
const MVW=480,MVH=270,MVFEET=194,MVS=.56;
function mevStart(c){MEV.c=c;MEV.g=c.getContext('2d');if(!MEV.on){MEV.on=true;MEV.last=performance.now();MEV.acc=0;requestAnimationFrame(mevLoop)}mevDraw()}
function mevLoop(now){if(!MEV.c||!MEV.c.isConnected){MEV.on=false;return}MEV.acc+=Math.min(100,now-MEV.last);MEV.last=now;let n=0;while(MEV.acc>=1000/60){mevTick();MEV.acc-=1000/60;n++}if(n)mevDraw();requestAnimationFrame(mevLoop)}
function mevTick(){MEV.t++;if(MEV.flash>0)MEV.flash-=.08;
 if(MEV.dust.length<26&&Math.random()<.3)MEV.dust.push({x:200+Math.random()*80,y:40+Math.random()*120,v:.05+Math.random()*.12,a:Math.random()*6,l:200+Math.random()*200});
 for(const d of MEV.dust){d.y+=d.v;d.a+=.03;d.l--}MEV.dust=MEV.dust.filter(d=>d.l>0&&d.y<185);
 // every few seconds a one-two toward the camera
 if(MEV.act){MEV.act.t++;if(MEV.act.t>=MEV.act.d){MEV.act=MEV.act.q.length?{k:MEV.act.q[0],q:MEV.act.q.slice(1),t:0,d:16}:null;if(!MEV.act)MEV.cool=150+Math.random()*120}}
 else if(--MEV.cool<=0)MEV.act={k:'jab',q:Math.random()<.6?['cross']:['cross','jab'],t:0,d:14}}
/* the ring, crowd and lights never change: draw them once */
function mevBg(){const c=document.createElement('canvas');c.width=MVW;c.height=MVH;const g=c.getContext('2d');
 let gr=g.createLinearGradient(0,0,0,MVH);gr.addColorStop(0,'#050308');gr.addColorStop(.6,'#120a10');gr.addColorStop(1,'#07050a');g.fillStyle=gr;g.fillRect(0,0,MVW,MVH);
 // crowd: rows of heads and shoulders, darker toward the back
 const SK=['#f1c7a1','#d9a47c','#b0714a','#8d5a3b','#5b3a26','#e8b48c'],SH=['#7a1a1a','#20304f','#3d3d3d','#5a4a22','#24503a','#6b2f5a','#c9c2b0','#1d1d1d','#8a5a2a'];
 const sh=(h,k)=>{const n=parseInt(h.slice(1),16);return`rgb(${(n>>16&255)*k|0},${(n>>8&255)*k|0},${(n&255)*k|0})`};
 for(let row=9;row>=0;row--){const y=168-row*11,k=.12+.4*(1-row/9);for(let x=-6;x<MVW+8;x+=8+Math.random()*3){const xx=Math.round(x+(row%2)*4),yy=Math.round(y+Math.random()*2);
  g.fillStyle=sh(SH[Math.random()*SH.length|0],k);g.fillRect(xx-4,yy+3,9,8);g.fillStyle=sh(SK[Math.random()*SK.length|0],k*1.1);g.fillRect(xx-2,yy-2,5,5);g.fillRect(xx-1,yy-3,3,1)}}
 gr=g.createLinearGradient(0,0,0,170);gr.addColorStop(0,'rgba(5,3,8,.96)');gr.addColorStop(.55,'rgba(5,3,8,.55)');gr.addColorStop(1,'rgba(5,3,8,.25)');g.fillStyle=gr;g.fillRect(0,0,MVW,175);
 // lighting truss
 g.fillStyle='#16141a';g.fillRect(0,8,MVW,3);for(let x=0;x<MVW;x+=8){g.fillStyle='#0c0b0e';g.fillRect(x,11,1,3)}
 for(const x of[150,240,330]){g.fillStyle='#2a2830';g.fillRect(x-7,10,14,6);g.fillStyle='#fff6d6';g.fillRect(x-5,15,10,2)}
 // ring floor (canvas) seen from just above ringside
 const BK=176,FR=206,BL=128,BR=352,FL=70,FRR=410;
 g.fillStyle='#cfc4ae';g.beginPath();g.moveTo(BL,BK);g.lineTo(BR,BK);g.lineTo(FRR,FR);g.lineTo(FL,FR);g.closePath();g.fill();
 g.fillStyle='#bdb29c';for(let y=BK;y<FR;y+=2){const t=(y-BK)/(FR-BK),l=BL+(FL-BL)*t,r=BR+(FRR-BR)*t;if((y/2|0)%3===0)g.fillRect(Math.round(l),y,Math.round(r-l),1)}
 g.strokeStyle='#b3171d';g.lineWidth=2;g.beginPath();g.ellipse(240,193,58,8,0,0,7);g.stroke();g.strokeStyle='rgba(179,23,29,.45)';g.lineWidth=1;g.beginPath();g.ellipse(240,193,46,6,0,0,7);g.stroke();
 // apron
 g.fillStyle='#0f1a3a';g.fillRect(FL-6,FR,FRR-FL+12,22);g.fillStyle='#1d2f63';g.fillRect(FL-6,FR,FRR-FL+12,2);g.fillStyle='#ffc83d';g.fillRect(FL-6,FR+3,FRR-FL+12,1);
 setView(g,1,0,0);const lbl='JAWBREAKER',lw=ptw(lbl,1);ptext(lbl,Math.round(240-lw/2),FR+8,'#c9d4f2',1);
 // back posts and ropes
 const RC=['#d0202a','#f1ede4','#2050c8'];
 for(const px of[BL,BR]){g.fillStyle='#1b1b22';g.fillRect(px-2,BK-46,4,46);g.fillStyle='#3a3a46';g.fillRect(px-2,BK-46,1,46)}
 RC.forEach((c,i)=>{const yb=BK-12-i*11,yf=FR-10-i*12;
  for(const[a,b]of[[BL,FL],[BR,FRR]]){g.strokeStyle='rgba(0,0,0,.5)';g.lineWidth=2;g.beginPath();g.moveTo(a,yb+1);g.lineTo(b,yf+1);g.stroke();g.strokeStyle=c;g.lineWidth=1.6;g.beginPath();g.moveTo(a,yb);g.lineTo(b,yf);g.stroke()}
  g.fillStyle='rgba(0,0,0,.5)';g.fillRect(BL,yb+1,BR-BL,1);g.fillStyle=c;g.fillRect(BL,yb-1,BR-BL,2);
  for(const px of[BL,BR]){g.fillStyle=c;g.fillRect(px-3,yb-2,6,4);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(px-3,yb-2,6,1)}});
 return c}
function mevFront(){const c=document.createElement('canvas');c.width=MVW;c.height=MVH;const g=c.getContext('2d');const FR=206,FL=70,FRR=410,RC=['#d0202a','#f1ede4','#2050c8'];
 RC.forEach((col,i)=>{const yf=FR-10-i*12;g.fillStyle='rgba(0,0,0,.45)';g.fillRect(FL,yf+2,FRR-FL,2);g.fillStyle=col;g.fillRect(FL,yf,FRR-FL,3);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(FL,yf,FRR-FL,1)});
 for(const px of[FL,FRR]){g.fillStyle='#16161c';g.fillRect(px-4,FR-48,8,56);g.fillStyle='#34343f';g.fillRect(px-4,FR-48,2,56);
  RC.forEach((col,i)=>{const yf=FR-10-i*12;g.fillStyle='#0a0a0e';g.fillRect(px-6,yf-4,12,10);g.fillStyle=col;g.fillRect(px-5,yf-3,10,8);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(px-5,yf-3,10,2);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(px-5,yf+3,10,2)})}
 return c}
const mevDisk=(g,cx,cy,rx,ry,col)=>{g.fillStyle=col;for(let y=-Math.ceil(ry);y<=Math.ceil(ry);y++){const w=1-(y*y)/(ry*ry);if(w<0)continue;const h=rx*Math.sqrt(w);g.fillRect(Math.round(cx-h),Math.round(cy+y),Math.max(1,Math.round(2*h)),1)}};
const mevSh=(h,k)=>{const n=parseInt((h||'#c21f2b').slice(1),16),r=n>>16&255,gg=n>>8&255,b=n&255;return k<=1?`rgb(${r*k|0},${gg*k|0},${b*k|0})`:`rgb(${r+(255-r)*(k-1)|0},${gg+(255-gg)*(k-1)|0},${b+(255-b)*(k-1)|0})`};
/* a proper front-view boxing glove in pixels: body, shading, knuckle crease, thumb, highlight and a laced cuff */
function mevGlove(g,cx,cy,sc,col,trim,side){cx=Math.round(cx);cy=Math.round(cy);const rx=7*sc,ry=7.6*sc,o='#140b0b';
 mevDisk(g,cx,cy+ry*.95,rx*.78+1,3.4*sc+1,o);g.fillStyle=o;g.fillRect(Math.round(cx-rx*.78-1),Math.round(cy+ry*.55),Math.round(rx*1.56+2),Math.round(5*sc+2));
 g.fillStyle=trim||'#f2efe6';g.fillRect(Math.round(cx-rx*.78),Math.round(cy+ry*.6),Math.round(rx*1.56),Math.round(5*sc));
 g.fillStyle='rgba(0,0,0,.25)';g.fillRect(Math.round(cx-rx*.78),Math.round(cy+ry*.6+4*sc),Math.round(rx*1.56),Math.max(1,Math.round(sc)));
 g.fillStyle=mevSh(trim||'#f2efe6',.6);for(let i=-1;i<=1;i++)g.fillRect(Math.round(cx+i*2.4*sc),Math.round(cy+ry*.62),1,Math.round(4*sc));
 mevDisk(g,cx,cy,rx+1,ry+1,o);mevDisk(g,cx,cy,rx,ry,col);
 mevDisk(g,cx+rx*.22,cy+ry*.28,rx*.82,ry*.72,mevSh(col,.72));mevDisk(g,cx-rx*.08,cy-ry*.1,rx*.82,ry*.78,col);
 g.fillStyle=mevSh(col,.55);for(let i=-Math.round(rx*.6);i<=Math.round(rx*.6);i++){const yy=Math.round(cy-ry*.08+Math.abs(i)*.18*sc);g.fillRect(cx+i,yy,1,1)}
 const tx=cx+side*rx*.62,ty=cy+ry*.35;mevDisk(g,tx,ty,2.6*sc+1,3.2*sc+1,o);mevDisk(g,tx,ty,2.6*sc,3.2*sc,mevSh(col,.85));g.fillStyle=mevSh(col,1.25);g.fillRect(Math.round(tx-sc),Math.round(ty-2*sc),Math.max(1,Math.round(sc)),Math.max(1,Math.round(1.5*sc)));
 mevDisk(g,cx-rx*.38,cy-ry*.45,rx*.3,ry*.22,mevSh(col,1.45));g.fillStyle='#fff';g.fillRect(Math.round(cx-rx*.48),Math.round(cy-ry*.55),Math.max(1,Math.round(sc*1.2)),Math.max(1,Math.round(sc)))}
function mevDraw(){const g=MEV.g;if(!g)return;g.imageSmoothingEnabled=false;if(!MEV.bg){MEV.bg=mevBg();MEV.fr=mevFront()}g.drawImage(MEV.bg,0,0);const t=MEV.t;
 // spotlight cone and pool, gently breathing
 g.save();g.globalCompositeOperation='lighter';const pulse=.9+.1*Math.sin(t*.03);
 let gr=g.createLinearGradient(0,14,0,200);gr.addColorStop(0,`rgba(255,236,190,${.22*pulse})`);gr.addColorStop(1,'rgba(255,236,190,.03)');g.fillStyle=gr;g.beginPath();g.moveTo(232,15);g.lineTo(248,15);g.lineTo(312,196);g.lineTo(168,196);g.closePath();g.fill();
 gr=g.createRadialGradient(240,193,4,240,193,90);gr.addColorStop(0,`rgba(255,240,205,${.42*pulse})`);gr.addColorStop(1,'rgba(255,240,205,0)');g.fillStyle=gr;g.beginPath();g.ellipse(240,193,96,16,0,0,7);g.fill();
 for(const d of MEV.dust){const a=Math.max(0,Math.min(1,d.l/60))*(.35+.25*Math.sin(d.a));g.fillStyle=`rgba(255,240,210,${a})`;g.fillRect(Math.round(d.x+Math.sin(d.a)*3),Math.round(d.y),1,1)}g.restore();
 // crowd camera flashes
 if(Math.random()<.07){const x=Math.random()*MVW|0,y=50+Math.random()*110|0;g.fillStyle='#fff';g.fillRect(x-3,y,7,1);g.fillRect(x,y-3,1,7);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(x-1,y-1,3,3)}
 // the fighter: bouncing on his toes, guard up, firing one-twos at the camera
 const bob=Math.round(Math.abs(Math.sin(t*.09))*2),a=MEV.act;let L={x:-18,y:-122},R={x:20,y:-118},gl=1,gr2=1;
 if(a){const u=a.t/a.d,e=u<.4?u/.4:u<.55?1:1-(u-.55)/.45,ee=e*e*(3-2*e);if(a.k==='jab'){L={x:-18+11*ee,y:-122};gl=1+.85*ee}else{R={x:20-15*ee,y:-118-2*ee};gr2=1+.95*ee}
  if(a.t===Math.round(a.d*.4))MEV.flash=.6}
 g.fillStyle='rgba(10,5,5,.45)';mevDisk(g,240,MVFEET+1,30,4,'rgba(10,5,5,.45)');
 const look=mmLook(),f=csF(0,look,L,R,MVS,{hands:1});g.drawImage(f,240-130,MVFEET-236+bob-0);
 const col=look.gloves||'#c21f2b',trim=look.trim||'#f2efe6';const gp=(P,k,side)=>mevGlove(g,240+P.x*MVS,MVFEET+bob+P.y*MVS,MVS*1.25*k,col,trim,side);
 if(gr2>gl){gp(L,gl,1);gp(R,gr2,-1)}else{gp(R,gr2,-1);gp(L,gl,1)}
 if(MEV.flash>0){g.save();g.globalCompositeOperation='lighter';g.fillStyle=`rgba(255,245,220,${MEV.flash*.25})`;g.fillRect(0,0,MVW,MVH);g.restore()}
 g.drawImage(MEV.fr,0,0)}

const SCR={};
SCR.hof=()=>hofScr();SCR.empire=()=>empScr();SCR.trophy=()=>trophyScr();
SCR.home=()=>{const mmh=mmScreen();if(mmh)return mmh;const s=load('jb2_career'),ok=s&&!s.done;
 return`<section class="home"><div><h1 class="logo">JAWBREAKER<span>Boxing career</span></h1><p class="lede">Build a fighter, pick your division, and go from your first amateur bout to a world title.</p>
 <div class="menu">${ok?`<button class="mbtn pri" data-a="continue"><b>Continue career</b><span>${esc(s.name)} · ${esc(DIVS[s.div].n)} · ${s.phase==='am'?'Amateur '+s.am.w+'-'+s.am.l:'Pro '+recStr(s.pro)}</span></button>
 <button class="mbtn" data-a="newCareer"><b>New career</b><span>Replaces your current save</span></button>`:`<button class="mbtn pri" data-a="newCareer"><b>Career mode</b><span>Create your boxer and start your story</span></button>`}
 <button class="mbtn" data-a="go" data-v="ex"><b>Exhibition</b><span>One fight. Any two boxers, any division.</span></button>
 <button class="mbtn" data-a="roster"><b>Roster editor</b><span>Rename and restyle any fighter</span></button>
 <button class="mbtn" data-a="go" data-v="hof"><b>Hall of Fame</b><span>Your finished careers and the legends of the ring</span></button>
 <button class="mbtn" data-a="go" data-v="settings"><b>Settings</b><span>Difficulty, round length, sound, controls</span></button></div></div>
 ${ok?`<div class="frame homegym"><canvas class="spr" width="${GW}" height="${GH}" data-who="gym"></canvas><div class="rhint">${esc(s.name)}'s gym</div></div>`:`<div class="homeart"></div>`}</section>`};
const seg=(key,opts)=>`<div class="seg" role="group">${opts.map(([v,l])=>`<button data-a="set" data-v="${key}:${v}" class="${String(SET[key])===String(v)?'on':''}" aria-pressed="${String(SET[key])===String(v)}">${l}</button>`).join('')}</div>`;
SCR.settings=()=>`<div class="head"><h1 class="h1">Settings</h1><button class="btn" data-a="home">Back</button></div>
 <div class="set"><div class="pnl"><h3 class="h3">Gameplay</h3>${srow('Difficulty',seg('diff',[['easy','Easy'],['normal','Normal'],['hard','Hard'],['pro','Pro']]),'How fast opponents wind up and how hard they hit')}${srow('Round length',seg('roundSec',[[30,'30s'],[60,'1m'],[90,'1.5m'],[120,'2m']]),'Real time per round. The clock still shows 3:00')}${srow('Exhibition rounds',seg('exRounds',[[3,'3'],[6,'6'],[10,'10'],[12,'12']]))}</div>
 <div class="pnl"><h3 class="h3">Fight screen</h3>${srow('Control guide',seg('hints',[[true,'Show'],[false,'Hide']]),'Key reminders along the bottom of the ring')}${srow('Punch warnings',seg('warn',[[true,'On'],[false,'Off']]),'A red ! when a power punch is coming')}${srow('Cutscenes & replays',seg('cuts',[[true,'On'],[false,'Off']]))}</div>
 <div class="pnl"><h3 class="h3">Touch controls</h3>${srow('Aim assist',seg('aim',[['touch','Touch'],['all','Always'],['off','Off']]),'Keeps you lined up so punches don\'t miss sideways')}${srow('Button size',seg('btn',[[1,'Normal'],[1.2,'Large'],[1.4,'Huge']]))}${srow('Vibration',seg('haptic',[[true,'On'],[false,'Off']]))}</div>
 <div class="pnl"><h3 class="h3">Sound</h3>${srow('Sound',seg('sound',[[true,'On'],[false,'Off']]))}${srow('Effects',`<input type="range" min="0" max="1" step=".05" value="${SET.vol}" data-s="vol" aria-label="Effects volume">`)}${srow('Coach Sal',seg('cvoice',[['sal','Sal'],['voice','Phone voice'],['off','Off']]),'How the coach talks in the tutorial and tour')}${srow('Music',seg('music',[[true,'On'],[false,'Off']]))}${srow('In fights',seg('fmus',[[true,'On'],[false,'Off']]))}${srow('Music volume',`<input type="range" min="0" max="1" step=".05" value="${SET.mvol}" data-s="mvol" aria-label="Music volume">`)}</div>
 <div class="pnl"><h3 class="h3">Gym radio</h3>${seg('radio',RADIO)}<h3 class="h3" style="margin-top:.7em">Career save</h3>${load('jb2_career')?(G.confirm==='reset'?`<div class="row"><button class="btn sm red" data-a="resetCareer">Delete it</button><button class="btn sm" data-a="confirm" data-v="">Cancel</button></div>`:`<button class="btn sm" data-a="confirm" data-v="reset">Delete career save</button>`):'<p class="dim" style="margin:0">No career saved.</p>'}</div>
 <div class="pnl kbonly"><h3 class="h3">Keyboard</h3><div class="kbh">${HELP}</div></div></div>`;
const srow=(l,c,t)=>`<div class="srow"${t?` title="${t}"`:''}><span>${l}</span>${c}</div>`;

/* ----- creator ----- */
const CSTEPS=['Boxer','Look','Body','Stance & style','Path'];
function crCheck(cr){if(cr.step===0){const n=cr.name.trim();if(n.length<2)return'Give your boxer a ring name (at least 2 letters) before moving on.'}return null}
function newDraft(){const di=10;return{step:0,name:'',nick:'',age:20,home:'',look:{stance:'orth',skin:SKINS[2],hair:'short',hc:HAIRC[0],facial:'none',trunks:'#d7263d',trim:'#f2f2f2',gloves:'#d7263d'},div:di,height:DIVS[di].h,reach:DIVS[di].h+2,style:'bp',gym:'rec',path:'am'}}
const swatches=(f,list,cur)=>`<div class="sw">${list.map(c=>`<button style="background:${c}" data-a="look" data-v="${f}|${c}" class="${c===cur?'on':''}" aria-label="${f} ${c}"></button>`).join('')}</div>`;
const chips=(f,list,names,cur)=>`<div class="chips">${list.map(v=>`<button data-a="look" data-v="${f}|${v}" class="${v===cur?'on':''}">${names[v]}</button>`).join('')}</div>`;
function crStats(cr){const st=styleOf(cr.style),b=cr.path==='am'?34:38,o={};for(const k of SK)o[k]=clamp(b+st.b[k],20,70);return o}
function crSide(cr){const d=DIVS[cr.div];return`${spr('draft')}<div class="pnl" style="margin-top:.6em"><h3 class="h3" id="cName" style="margin:0">${esc(cr.name||'Your boxer')}</h3>${cr.nick?`<p class="gold" style="margin:.1em 0 0">“${esc(cr.nick)}”</p>`:''}
 <dl class="facts"><dt>Division</dt><dd>${esc(d.n)}</dd><dt>Height</dt><dd id="fH">${ftin(cr.height)}</dd><dt>Reach</dt><dd id="fR">${cr.reach}″</dd><dt>Age</dt><dd id="fA">${cr.age}</dd><dt>Stance</dt><dd>${STN[cr.look.stance||'orth']}</dd><dt>Style</dt><dd>${styleOf(cr.style).n}</dd></dl>
 <div style="margin-top:.4em">${statBars(crStats(cr))}</div></div>`}
function crStep(cr){const L=cr.look,d=DIVS[cr.div];
 if(cr.step===0)return`<div class="g2"><div><label class="fld"><span>Ring name</span><input data-f="name" maxlength="22" value="${esc(cr.name)}" placeholder="For example, Danny Ruiz" autocomplete="off"></label>
  <label class="fld"><span>Nickname (optional)</span><input data-f="nick" maxlength="18" value="${esc(cr.nick)}" placeholder="For example, The Hammer" autocomplete="off"></label></div>
  <div><label class="fld"><span>Age: <b id="ageV">${cr.age}</b></span><input type="range" min="16" max="30" value="${cr.age}" data-f="age"></label><p class="note" style="margin:-.3em 0 .7em">Young fighters improve faster. Decline starts at 32; you retire at 42.</p>
  <label class="fld"><span>Hometown (optional)</span><input data-f="home" maxlength="20" value="${esc(cr.home)}" placeholder="For example, Bayside" autocomplete="off"></label></div></div>`;
 if(cr.step===1)return`<div class="lk"><div><h4>Skin tone</h4>${swatches('skin',SKINS,L.skin)}</div><div><h4>Hair color</h4>${swatches('hc',HAIRC,L.hc)}</div>
  <div><h4>Hair</h4>${chips('hair',HAIRS,HAIRN,L.hair)}</div><div><h4>Facial hair</h4>${chips('facial',FACIAL,FACN,L.facial)}</div><div><h4>Build</h4>${chips('build',BUILDL,BUILDN,L.build||'athletic')}</div>
  <div><h4>Trunks</h4>${swatches('trunks',COLORS,L.trunks)}</div><div><h4>Trunks trim</h4>${swatches('trim',COLORS,L.trim)}</div><div><h4>Gloves</h4>${swatches('gloves',GLOVEC,L.gloves)}</div></div>`;
 if(cr.step===2)return`<div class="g2"><div><label class="fld"><span>Weight division</span><select data-f="div">${DIVS.map(v=>`<option value="${v.i}" ${v.i===cr.div?'selected':''}>${esc(v.n)} · ${lbTxt(v.i)}</option>`).join('')}</select></label>
  <label class="fld"><span>Height: <b id="hV">${ftin(cr.height)}</b> <span class="dim">(avg ${ftin(d.h)})</span></span><input type="range" min="${d.h-5}" max="${d.h+5}" value="${cr.height}" data-f="height"></label>
  <label class="fld"><span>Reach: <b id="rV">${cr.reach}″</b> <span class="dim">(usually height + 0–5″)</span></span><input type="range" min="${cr.height-3}" max="${cr.height+8}" value="${cr.reach}" data-f="reach" id="reachIn"></label></div>
  <div class="pnl" style="background:var(--p2)"><p style="margin:0"><b class="gold">Height and reach are permanent.</b> Longer reach makes head shots land harder. Taller fighters look bigger in the ring.</p>
  <p class="note">You start on weight at <b style="color:var(--ink)">${walkW(cr.div)} lb</b>. ${d.lb?`The limit is ${d.lb} lb. Your weight creeps up between fights, so keep an eye on it.`:'Heavyweight has no upper limit.'} You can gain or cut weight later and change division.</p></div></div>`;
 if(cr.step===3)return`<div class="cpart"><h3 class="h3">Stance</h3><div class="picks" style="grid-template-columns:1fr 1fr">${[['orth','Orthodox','Left foot and left hand forward. You jab with your left and throw power with your right.'],['south','Southpaw','Right foot and right hand forward. You jab with your right and throw power with your left. Awkward for orthodox fighters.']].map(([v,n,dsc])=>`<button class="pick ${(L.stance||'orth')===v?'on':''}" data-a="look" data-v="stance|${v}"><b>${n}</b><small>${dsc}</small></button>`).join('')}</div>
  </div><div class="cpart"><h3 class="h3" style="margin-top:.8em">Fighting style</h3><div class="picks">${STY.map(s=>`<button class="pick ${s.id===cr.style?'on':''}" data-a="cpick" data-v="style|${s.id}"><b>${s.n}</b><small>${s.d}</small><small class="gold">${s.perk} · Starts at ${START_OVR[s.id]} OVR</small></button>`).join('')}</div>
</div>`;
 return`<div class="g2"><button class="pick ${cr.path==='am'?'on':''}" data-a="cpick" data-v="path|am"><b>Amateurs first</b><small>Fight through City, State and National tournaments. Fights don't pay, but training, wins and medals raise your overall. Most amateurs turn pro at 65–70 OVR.</small><small class="gold">A promoter offers you a contract the moment you turn pro.</small></button>
  <button class="pick ${cr.path==='pro'?'on':''}" data-a="cpick" data-v="path|pro"><b>Straight to pro</b><small>Start at your style's base overall with no amateur record. Fights pay, but with no promoter you cover your own fight costs, so you'll go into the red at first.</small><small class="gold">A promoter usually calls after your first couple of fights.</small></button></div>
  <h3 class="h3" style="margin-top:.6em">Home gym</h3><div class="picks gym6">${GYMS.map(g=>`<button class="pick ${g.id===cr.gym?'on':''}" data-a="cpick" data-v="gym|${g.id}" title="${esc(g.d)}"><b>${g.n}</b><small class="gold">${gymPerk(g)}</small></button>`).join('')}</div>
  <div class="pnl" style="margin-top:.7em;background:var(--p2)"><b>Ready to go:</b> <span class="muted">${esc(cr.name||'Your boxer')}, ${cr.age}, ${esc(DIVS[cr.div].n)}. ${STN[cr.look.stance||'orth']} ${styleOf(cr.style).n.toLowerCase()} at ${gymOf(cr.gym).n}. Starting money ${money(cr.path==='am'?1500:600)}.</span></div>`}
SCR.create=()=>{const cr=G.cr;return`<div class="head"><h1 class="h1">Create your boxer</h1><button class="btn" data-a="home">Cancel</button></div>
 <div class="cr"><aside>${crSide(cr)}</aside><div class="pnl"><div class="row sp" style="margin-bottom:.5em"><span class="muted">Step ${cr.step+1} of ${CSTEPS.length}</span></div><div class="steps">${CSTEPS.map((s,i)=>i<cr.step?`<button data-a="cstep" data-v="${i}" class="done" title="Go back to ${s}">✓ ${s}</button>`:`<span class="${i===cr.step?'on':''}" aria-current="${i===cr.step?'step':'false'}">${i+1}. ${s}</span>`).join('')}</div>
 <div class="cfade" id="cbody">${crStep(cr)}</div>${G.crErr?`<div class="cerr">${esc(G.crErr)}</div>`:''}
 <div class="navr"><button class="btn" data-a="cstep" data-v="${cr.step-1}" ${cr.step===0?'disabled':''}>Back</button>${cr.step<4?`<button class="btn pri" data-a="cstep" data-v="${cr.step+1}">Next: ${CSTEPS[cr.step+1]}</button>`:`<button class="btn pri" data-a="startCareer">Start career</button>`}</div></div></div>`};

/* ----- over the weight limit: a prompt that sends you to cut weight in Training ----- */
const overLb=()=>{if(!C)return 0;const l=limitOf(C.div);return l===Infinity?0:Math.max(0,Math.round((C.weight-l)*10)/10)};
function wAskHtml(){const w=G.wask;if(!w||!C)return'';const o=overLb();if(o<=0){G.wask=null;return''}
 const lb=o.toFixed(1),cuts=Math.ceil(o/3),lim=lbTxt(C.div),
  T={am:[`Amateurs have to make weight to box. You're <b class="neg">${lb} lb over</b> the ${lim} limit.`,'Not now'],
   book:[`You're <b class="neg">${lb} lb over</b> the ${lim} limit. If you're still over on fight night you miss weight: you lose 25% of your purse and half the ranking boost for a win.`,'Sign anyway'],
   night:[`Weigh-in day, and you're <b class="neg">${lb} lb over</b> the ${lim} limit. Fight like this and you lose 25% of your purse and half the ranking boost for a win.`,'Fight anyway']}[w.k]||[];
 return`<div class="wask" role="dialog" aria-label="Over the weight limit"><div class="pnl"><h3 class="h3">Over the weight limit</h3><p style="margin:.2em 0 .4em">${T[0]}</p>
 <p class="note" style="margin:0 0 .6em">Cut it in Training: ${cuts} cut${cuts>1?'s':''} of 3 lb, each adding 8 fatigue.</p>
 <div class="row" style="justify-content:center"><button class="btn pri" data-a="wGo">Cut weight in Training</button><button class="btn" data-a="wSkip">${T[1]}</button></div></div></div>`}
function wAskPaint(){let el=document.getElementById('wask');const h=wAskHtml();if(!h){if(el)el.remove();return}
 if(!el){el=document.createElement('div');el.id='wask';document.body.appendChild(el)}el.style.fontSize=getComputedStyle(view).fontSize;el.innerHTML=h}

/* ----- hub ----- */
function nextCard(){
 if(C.phase==='am'){const a=C.am,T=TOURN[a.t],over=C.weight>limitOf(C.div);
  const list=TOURN.map((t,i)=>{const m=a.medals.find(m=>m.t===i&&(m.s||1)===(a.season||1));return`<div class="${i===a.t?'now':''}"><span>${t.n}</span><span>${m?`<span class="tag ${m.type==='gold'?'gold':m.type==='silver'?'blue':'red'}">${m.type[0].toUpperCase()+m.type.slice(1)}</span>`:i<a.t?'<span class="dim">Out early</span>':i===a.t?(a.active?roundName(i,a.r)+' next':'Up next'):'<span class="dim">Later</span>'}</span></div>`}).join('');
  return`<div class="pnl"><div class="row sp"><h3 class="h3" style="margin:0">Amateur run</h3><span class="tag">${a.w}-${a.l} · ${a.ko} KO</span></div><div class="tour">${list}</div>
  ${a.t<3?`<div class="row"><button class="btn pri" data-a="amFight">${a.active?'Fight the '+roundName(a.t,a.r).toLowerCase():'Enter the '+T.n}</button>${a.t>=1&&!a.active&&age()>=18?`<button class="btn" data-a="turnPro">Turn pro (${ovrStats(C.stats)} OVR)</button>`:''}</div>
  <p class="note">${over?`<span class="neg">${(C.weight-limitOf(C.div)).toFixed(1)} lb over the limit. Cut weight to enter.</span>`:`The draw is 2 to 3 weeks after you enter, then a bout every week. ${age()<18?`You can turn pro at 18 (you're ${age()}).`:a.t>=1?'You can turn pro whenever you like.':'You can turn pro after your first tournament.'}`}</p>`
  :age()<18?`<p>Season ${a.season||1} is done. You can turn pro at 18 (you're ${age()}).</p><button class="btn pri" data-a="amFight">Start season ${(a.season||1)+1}: City Open</button>`:`<p>Season ${a.season||1} is done. Time to get paid, or run it back.</p><div class="row"><button class="btn pri" data-a="turnPro">Turn pro (${ovrStats(C.stats)} OVR)</button><button class="btn" data-a="amFight">New amateur season</button></div>`}</div>`}
 const D=C.world.divs[C.div],champ=isChamp(D,'YOU'),best=C.offers.reduce((m,o)=>Math.max(m,o.purse-o.exp),-1e9),title=C.offers.find(o=>o.kind==='title');
 return`<div class="pnl"><div class="row sp"><h3 class="h3" style="margin:0">${champ?'Defend your title':'Next fight'}</h3>${champ?'<span class="tag gold">Champion</span>':''}</div>
 <p class="muted" style="margin:.4em 0">${C.offers.length} offer${C.offers.length===1?'':'s'}${C.offers.length?`, best net ${money(best)}`:''}.${title?' <b class="gold">Title shot available!</b>':''}</p>
 ${!C.pro.promo?`<p class="note neg" style="margin:0 0 .5em">No promoter: you pay your own fight costs.</p>`:''}
 <button class="btn pri" data-a="go" data-v="offers">See fight offers</button> <span class="note">Sign one and it's booked a few weeks out.</span></div>`}
/* ================= home gym: free placement ================= */
/* The gym is a 10x10 floor with two walls. Floor items have a footprint in tiles and can go anywhere
   they fit; wall items slide along either wall. Gear only helps while it is set out in the gym. */
let GN=10,ROY=108;const RT=16,GW=576,GH=324,ROX=288,RWH=62;
const GCATS=[['ring','Rings'],['bags','Bags'],['cardio','Cardio'],['strength','Strength'],['recovery','Recovery'],['media','Media'],['decor','Decor'],['wall','Wall']];
const GITEMS=[
 {id:'ring1',cat:'ring',n:'Gym ring',p:0,w:4,d:4,all:.05,up:'ring2'},{id:'ring2',cat:'ring',n:'Pro ring',p:9000,w:4,d:4,all:.1,up:'ring3'},{id:'ring3',cat:'ring',n:'Championship ring',p:45000,w:4,d:4,all:.18},
 {id:'bag1',cat:'bags',n:'Canvas heavy bag',p:300,w:1,d:1,stat:'pow',b:.1,up:'bag2',c:'#7a5a3a'},{id:'bag2',cat:'bags',n:'Leather heavy bag',p:2500,w:1,d:1,stat:'pow',b:.2,up:'bag3',c:'#b3262e'},{id:'bag3',cat:'bags',n:'Pro water bag',p:12000,w:1,d:1,stat:'pow',b:.3,c:'#1d4fb8'},
 {id:'sb1',cat:'bags',n:'Speed bag',p:400,w:1,d:1,stat:'spd',b:.1,up:'sb2',c:'#b3262e'},{id:'sb2',cat:'bags',n:'Double-end bag',p:3000,w:1,d:1,stat:'spd',b:.2,up:'sb3',c:'#e8b830'},{id:'sb3',cat:'bags',n:'Reflex bag rig',p:10000,w:1,d:1,stat:'spd',b:.3,c:'#2f6fdf'},
 {id:'jr',cat:'cardio',n:'Jump rope',p:50,w:1,d:1,stat:'sta',b:.05,up:'tm'},{id:'tm',cat:'cardio',n:'Treadmill',p:1500,w:2,d:1,stat:'sta',b:.15,up:'bike'},{id:'bike',cat:'cardio',n:'Air bike',p:6000,w:1,d:1,stat:'sta',b:.25},
 {id:'mb',cat:'strength',n:'Medicine balls',p:200,w:1,d:1,stat:'chn',b:.1,up:'neck'},{id:'neck',cat:'strength',n:'Neck and core station',p:2000,w:1,d:1,stat:'chn',b:.2,up:'rack'},{id:'rack',cat:'strength',n:'Power rack',p:9000,w:2,d:2,stat:'chn',b:.3},
 {id:'mat',cat:'recovery',n:'Sleeping mat',p:0,w:2,d:1,rest:0,up:'couch'},{id:'couch',cat:'recovery',n:'Couch',p:800,w:1,d:2,rest:6,up:'bed'},{id:'bed',cat:'recovery',n:'Recovery bed',p:5000,w:1,d:2,rest:14},
 {id:'cooler',cat:'recovery',n:'Cooler',p:60,w:1,d:1,fat:1,up:'fridge'},{id:'fridge',cat:'recovery',n:'Mini fridge',p:600,w:1,d:1,fat:2,up:'ice'},{id:'ice',cat:'recovery',n:'Ice bath',p:4000,w:1,d:2,fat:4},
 {id:'crt',cat:'media',n:'Old TV',p:150,w:1,d:1,fans:.1,up:'flat'},{id:'flat',cat:'media',n:'Big screen',p:3500,w:2,d:1,fans:.25,up:'studio'},{id:'studio',cat:'media',n:'Streaming setup',p:15000,w:2,d:1,fans:.5},
 {id:'plant',cat:'decor',n:'Plant',p:40,w:1,d:1},{id:'lamp',cat:'decor',n:'Floor lamp',p:90,w:1,d:1},{id:'speaker',cat:'decor',n:'Speaker',p:350,w:1,d:1},{id:'bench',cat:'decor',n:'Locker bench',p:250,w:2,d:1},
 {id:'r_red',cat:'decor',n:'Red mat',p:80,w:2,d:2,rug:1,c:'#b3262e'},{id:'r_blue',cat:'decor',n:'Blue mat',p:80,w:2,d:2,rug:1,c:'#2f6fdf'},{id:'r_logo',cat:'decor',n:'Logo mat',p:400,w:3,d:3,rug:1,c:'#1c1c24'},
 {id:'p_gloves',cat:'wall',n:'Gloves poster',p:30,wall:1,ww:1.4,h:36,c:'#d7263d'},{id:'p_night',cat:'wall',n:'Fight night poster',p:30,wall:1,ww:1.4,h:36,c:'#2f6fdf'},{id:'p_belt',cat:'wall',n:'Title belt poster',p:60,wall:1,ww:1.4,h:36,c:'#e8b830'},
 {id:'banner',cat:'wall',n:'Gym banner',p:120,wall:1,ww:2.4,h:44,c:'#1f8a4c'},{id:'mirror',cat:'wall',n:'Wall mirror',p:300,wall:1,ww:1.6,h:30},{id:'clock',cat:'wall',n:'Round clock',p:150,wall:1,ww:.9,h:44},
 {id:'shelf',cat:'wall',n:'Trophy shelf',p:250,wall:1,ww:2,h:28,up:'case'},{id:'case',cat:'wall',n:'Glass trophy case',p:5000,wall:1,ww:2,h:22}];
const GWALLS=[['#b85a44','Red brick'],['#8a8f9e','Grey brick'],['#e9dcc6','Cream'],['#5a6178','Slate'],['#2c3f6e','Navy'],['#1f6a4a','Green'],['#2c2c38','Night']];
const GFLOORS=[['rubber','Rubber'],['wood','Wood'],['concrete','Concrete'],['mat','Blue mats'],['check','Checker']];
const gItem=id=>GITEMS.find(i=>i.id===id);
/* ================= gym v2: more items, lighting, room styles ================= */
Object.assign(GLYPH,{C:['111','100','100','100','111'],D:['110','101','101','101','110'],F:['111','100','110','100','100'],H:['101','101','111','101','101'],L:['100','100','100','100','111'],
 M:['10001','11011','10101','10001','10001'],P:['110','101','110','100','100'],Q:['111','101','101','111','001'],S:['111','100','111','001','111'],T:['111','010','010','010','010'],U:['101','101','101','101','111'],
 V:['101','101','101','101','010'],Y:['101','101','010','010','010'],Z:['111','001','010','100','111'],'0':['111','101','101','101','111'],'1':['010','110','010','010','111'],'2':['111','001','111','100','111'],
 '3':['111','001','111','001','111'],'4':['101','101','111','001','001'],'5':['111','100','111','001','111'],'6':['111','100','111','101','111'],'7':['111','001','001','010','010'],'8':['111','101','111','101','111'],'9':['111','101','111','001','111'],
 '/':['001','001','010','100','100'],'!':['1','1','1','0','1'],':':['0','1','0','1','0'],'.':['0','0','0','0','1'],'-':['000','000','111','000','000'],"'":['1','1','0','0','0'],'&':['010','101','010','101','011']});
GCATS.splice(6,0,['lights','Lights']);
GITEMS.push(
 // lights
 {id:'spot',cat:'lights',n:'Spotlight stand',p:450,w:1,d:1,glow:{c:'255,236,190',r:70,h:40,cone:1}},
 {id:'pend',cat:'lights',n:'Industrial pendant',p:300,w:1,d:1,glow:{c:'255,210,140',r:55,h:62}},
 {id:'post',cat:'lights',n:'Street lamp',p:900,w:1,d:1,glow:{c:'255,200,120',r:60,h:56}},
 {id:'neon_jab',cat:'lights',n:'Neon “JAB” sign',p:700,wall:1,ww:2,h:46,emit:1,glow:{c:'255,60,170',r:44}},
 {id:'neon_ko',cat:'lights',n:'Neon “KO” sign',p:700,wall:1,ww:1.6,h:46,emit:1,glow:{c:'255,200,60',r:40}},
 {id:'neon_open',cat:'lights',n:'Neon “OPEN 24/7”',p:900,wall:1,ww:2.8,h:48,emit:1,glow:{c:'70,255,160',r:46}},
 {id:'neon_glove',cat:'lights',n:'Neon glove sign',p:1200,wall:1,ww:1.6,h:44,emit:1,glow:{c:'60,170,255',r:44}},
 {id:'neon_name',cat:'lights',n:'Neon name sign',p:2500,wall:1,ww:3.4,h:46,emit:1,glow:{c:'255,90,60',r:52}},
 {id:'string',cat:'lights',n:'String lights',p:250,wall:1,ww:3.2,h:54,emit:1,glow:{c:'255,220,150',r:34}},
 {id:'sconce',cat:'lights',n:'Wall sconce',p:200,wall:1,ww:.7,h:46,emit:1,glow:{c:'255,214,150',r:40}},
 // decor: furniture, plants, fun stuff
 {id:'locker',cat:'decor',n:'Steel lockers',p:600,w:2,d:1},{id:'locker_r',cat:'decor',n:'Red lockers',p:750,w:2,d:1,c:'#b3262e'},
 {id:'trophy',cat:'decor',n:'Trophy stand',p:1500,w:1,d:1},{id:'beltcase',cat:'decor',n:'Belt display case',p:4000,w:1,d:1,emit:1,glow:{c:'255,220,120',r:30,h:20}},
 {id:'statue',cat:'decor',n:'Golden boxer statue',p:12000,w:1,d:1},
 {id:'palm',cat:'decor',n:'Palm tree',p:220,w:1,d:1},{id:'cactus',cat:'decor',n:'Cactus',p:60,w:1,d:1},{id:'monstera',cat:'decor',n:'Big leafy plant',p:140,w:1,d:1},
 {id:'vending',cat:'decor',n:'Vending machine',p:1100,w:1,d:1,emit:1,glow:{c:'120,200,255',r:40,h:22}},{id:'cooler2',cat:'decor',n:'Water cooler',p:180,w:1,d:1},
 {id:'arcade',cat:'decor',n:'Arcade cabinet',p:1800,w:1,d:1,emit:1,glow:{c:'170,90,255',r:40,h:28}},{id:'jukebox',cat:'decor',n:'Jukebox',p:2200,w:1,d:1,emit:1,glow:{c:'255,120,200',r:38,h:22}},
 {id:'boombox',cat:'decor',n:'Boombox',p:120,w:1,d:1},{id:'tires',cat:'decor',n:'Tire stack',p:40,w:1,d:1},{id:'dbrack',cat:'decor',n:'Dumbbell rack',p:900,w:2,d:1},
 {id:'barrel',cat:'decor',n:'Oil drum',p:50,w:1,d:1},{id:'crates',cat:'decor',n:'Wooden crates',p:70,w:1,d:1},
 {id:'r_check',cat:'decor',n:'Checker mat',p:150,w:2,d:2,rug:1,c:'#e9e2d0'},{id:'r_gold',cat:'decor',n:'Gold carpet',p:600,w:2,d:2,rug:1,c:'#c9a227'},{id:'r_round',cat:'decor',n:'Round rug',p:250,w:2,d:2,rug:1,c:'#7a3fd0'},
 {id:'r_long',cat:'decor',n:'Walkout runner',p:350,w:1,d:3,rug:1,c:'#b3262e'},
 // wall art
 {id:'mural',cat:'wall',n:'Painted mural',p:2500,wall:1,ww:4,h:34},{id:'graffiti',cat:'wall',n:'Graffiti piece',p:800,wall:1,ww:3.2,h:30},
 {id:'pennants',cat:'wall',n:'Pennant string',p:90,wall:1,ww:3,h:52},{id:'flag_check',cat:'wall',n:'Checkered banner',p:110,wall:1,ww:1.4,h:44},
 {id:'gloves_hang',cat:'wall',n:'Hanging gloves',p:120,wall:1,ww:.9,h:40},{id:'robe',cat:'wall',n:'Framed fight robe',p:1500,wall:1,ww:1.3,h:40},
 {id:'belt_frame',cat:'wall',n:'Framed title belt',p:3000,wall:1,ww:1.7,h:42},{id:'whiteboard',cat:'wall',n:'Training whiteboard',p:160,wall:1,ww:1.9,h:36},
 {id:'tv_wall',cat:'wall',n:'Wall TV',p:900,wall:1,ww:1.8,h:40,emit:1,glow:{c:'90,160,255',r:30}},{id:'scoreboard',cat:'wall',n:'Round timer board',p:650,wall:1,ww:1.6,h:48,emit:1,glow:{c:'255,60,60',r:30}},
 {id:'window2',cat:'wall',n:'Extra window',p:1200,wall:1,ww:2.2,h:38,win:1},{id:'shelf_plants',cat:'wall',n:'Plant shelf',p:140,wall:1,ww:1.6,h:38});
const GWALLS2=[['#b85a44','Red brick'],['#8a8f9e','Grey brick'],['#e9dcc6','Cream'],['#5a6178','Slate'],['#2c3f6e','Navy'],['#1f6a4a','Green'],['#2c2c38','Night'],['#7a2f8a','Purple'],['#c9a227','Gold'],['#e07a2f','Orange'],['#2a8a9a','Teal'],['#f2f2f2','White'],['#141418','Black'],['#a33a4a','Wine']];
GWALLS.length=0;GWALLS.push(...GWALLS2);
const GPATS=[['brick','Brick'],['plain','Painted'],['panel','Wood panels'],['tile','Tiles'],['stripe','Racing stripe'],['planks','Planks'],['concrete','Concrete'],['diamond','Diamond plate']];
GFLOORS.push(['marble','Marble'],['dark','Dark wood'],['red','Red rubber'],['grid','Neon grid'],['canvas','Canvas'],['herring','Herringbone']);
const GSIZES=[[10,'Starter room',0],[12,'Expanded room',8000],[14,'Warehouse',30000]];
const GTIMES=[['day','Daytime','☀️'],['eve','Evening','🌇'],['night','Night','🌙']];
/* text painted along a wall */
function wallText(wl,a,h,txt,col,sc=1,back){const w=ptw(txt,sc),t=document.createElement('canvas');t.width=w+4;t.height=5*sc+4;const pv=[x,VS,VOX,VOY];setView(t.getContext('2d'),1,0,0);if(back)ptext(txt,3,3,back,sc);ptext(txt,2,2,col,sc);[x,VS,VOX,VOY]=pv;
 const g=g0(),al=wl==='L'?a+w/32:a-w/32,o=wl==='L'?IP(0,al,h+(5*sc)/2):IP(al,0,h+(5*sc)/2);g.save();g.setTransform(1,wl==='L'?-.5:.5,0,1,Math.round(o.x),Math.round(o.y));g.drawImage(t,-2,-2);g.restore()}
/* draws a small canvas skewed onto a wall, centered at a,h */
function wallPic(wl,a,h,pic){const g=g0(),w=pic.width,al=wl==='L'?a+w/32:a-w/32,o=wl==='L'?IP(0,al,h+pic.height/2):IP(al,0,h+pic.height/2);g.save();g.setTransform(1,wl==='L'?-.5:.5,0,1,Math.round(o.x),Math.round(o.y));g.drawImage(pic,0,0);g.restore()}
const MURAL={};function muralPic(id){if(MURAL[id])return MURAL[id];const c=document.createElement('canvas'),q=c.getContext('2d');
 if(id==='mural'){c.width=62;c.height=34;const gr=q.createLinearGradient(0,0,0,34);gr.addColorStop(0,'#ff6a3d');gr.addColorStop(.55,'#ffb03d');gr.addColorStop(1,'#7a2fd0');q.fillStyle=gr;q.fillRect(0,0,62,34);q.fillStyle='#ffe39a';q.beginPath();q.arc(42,20,10,0,7);q.fill();
  q.fillStyle='#1a1030';q.fillRect(0,28,62,6);// skyline + fighter silhouette, arms raised
  for(const[x0,w,h]of[[0,6,8],[7,4,12],[12,7,6],[50,5,10],[56,6,7]])q.fillRect(x0,34-6-h,w,h);
  q.beginPath();q.arc(22,9,3,0,7);q.fill();q.fillRect(19,12,6,9);q.fillRect(17,21,4,8);q.fillRect(23,21,4,8);q.fillRect(14,4,3,9);q.fillRect(27,4,3,9);q.beginPath();q.arc(15.5,4,2.6,0,7);q.arc(28.5,4,2.6,0,7);q.fill()}
 else{c.width=52;c.height=26;q.lineJoin='round';const L=[['J','#ff3d7f'],['B','#3dd6ff'],['!','#ffd23d']];q.font='bold 22px Impact, Arial Black, sans-serif';q.textBaseline='middle';
  let xx=4;for(const[t,col]of L){q.lineWidth=5;q.strokeStyle='#120f2e';q.strokeText(t,xx,14);q.fillStyle=col;q.fillText(t,xx,14);q.fillStyle='rgba(255,255,255,.6)';q.fillRect(xx+2,6,3,2);xx+=q.measureText(t).width+2}
  q.fillStyle='#ffffff';for(let k=0;k<6;k++)q.fillRect(4+k*8,22+k%2,1,3)}
 return MURAL[id]=c}
const DECX={
 locker(it,i,j){const col=it.c||'#5a6b8a',c=ramp(col);ibox(i+.08,j+.3,1.84,.62,0,34,col);for(let k=1;k<4;k++){const a=i+.08+k*.46;ipoly([IP(a,j+.92,1),IP(a+.03,j+.92,1),IP(a+.03,j+.92,33),IP(a,j+.92,33)],c[0])}
  for(let k=0;k<4;k++){const a=i+.2+k*.46;for(const z of[26,23])ipoly([IP(a,j+.92,z),IP(a+.22,j+.92,z),IP(a+.22,j+.92,z+1),IP(a,j+.92,z+1)],c[0]);ipoly([IP(a+.3,j+.92,14),IP(a+.36,j+.92,14),IP(a+.36,j+.92,18),IP(a+.3,j+.92,18)],'#d9d9e0')}},
 locker_r(it,i,j){DECX.locker(it,i,j)},
 trophy(it,i,j){ibox(i+.25,j+.25,.5,.5,0,14,'#2a2a30');ibox(i+.22,j+.22,.56,.56,14,2,'#5a3a2a');const p=IP(i+.5,j+.5,16);R(p.x-1,p.y-6,3,6,'#c9a227');ell(p.x,p.y-12,6,6,'#e8b830');R(p.x-6,p.y-17,13,5,'#e8b830');ell(p.x,p.y-17,6.5,2,'#fff3b0');R(p.x-9,p.y-14,3,5,'#c9a227');R(p.x+7,p.y-14,3,5,'#c9a227');R(p.x-3,p.y-10,2,4,'#fff3b0')},
 beltcase(it,i,j){ibox(i+.15,j+.15,.7,.7,0,10,'#5a3a2a');ibox(i+.18,j+.18,.64,.64,10,18,'#bfe3f2');const p=IP(i+.5,j+.5,16);R(p.x-9,p.y-3,18,5,'#1a1a20');ell(p.x,p.y-1,5,5,'#e8b830');ell(p.x,p.y-1,3,3,'#fff3b0');R(p.x-1,p.y-2,2,2,'#c8202e');ibox(i+.18,j+.18,.64,.64,28,1,'#e8f7ff')},
 statue(it,i,j){ibox(i+.15,j+.15,.7,.7,0,10,'#3a3a44');ibox(i+.12,j+.12,.76,.76,10,2,'#55555f');const p=IP(i+.5,j+.5,12),G2='#e8b830',G1='#b88a1a',G3='#fff0a8';
  R(p.x-4,p.y-14,3,14,G1);R(p.x+1,p.y-14,3,14,G1);R(p.x-5,p.y-26,10,13,G2);R(p.x-5,p.y-26,3,13,G3);ell(p.x,p.y-30,4,4.5,G2);ell(p.x-1.5,p.y-31.5,1.5,1.5,G3);R(p.x-9,p.y-36,3,12,G2);R(p.x+6,p.y-36,3,12,G1);ell(p.x-7.5,p.y-38,3,3,'#c8202e');ell(p.x+7.5,p.y-38,3,3,'#c8202e');R(p.x-5,p.y-17,10,4,'#c8202e')},
 palm(it,i,j){ibox(i+.3,j+.3,.4,.4,0,8,'#c07a3a');const p=IP(i+.5,j+.5,8);for(let k=0;k<6;k++)R(p.x-1.5+(k%2),p.y-6-k*5,3,5,k%2?'#8a5a2a':'#a87038');const t={x:p.x+1,y:p.y-34};
  for(const[dx,dy]of[[-13,4],[13,4],[-9,-5],[9,-5],[0,-8],[-15,10],[15,10]])poly([[t.x,t.y],[t.x+dx,t.y+dy],[t.x+dx*.6,t.y+dy+3]],'#2f9e5a');ell(t.x,t.y,2.5,2,'#6a4a1a')},
 cactus(it,i,j){ibox(i+.32,j+.32,.36,.36,0,7,'#c07a3a');const p=IP(i+.5,j+.5,7);R(p.x-3,p.y-20,6,20,'#3f9e5a');R(p.x-3,p.y-20,2,20,'#5fc07a');R(p.x-8,p.y-14,3,6,'#3f9e5a');R(p.x-8,p.y-17,3,4,'#3f9e5a');R(p.x+4,p.y-12,3,5,'#3f9e5a');R(p.x+5,p.y-16,3,5,'#3f9e5a');R(p.x-1,p.y-23,2,3,'#ff6ab0')},
 monstera(it,i,j){ibox(i+.28,j+.28,.44,.44,0,10,'#e9e2d0');const p=IP(i+.5,j+.5,10);for(const[a,b,r,c]of[[-7,-10,7,'#1f7a3f'],[7,-11,7,'#2a8a4a'],[0,-18,8,'#2f9e5a'],[-5,-24,6,'#3fae6a'],[6,-22,6,'#2a8a4a']]){ell(p.x+a,p.y+b,r,r*.75,c);R(p.x+a,p.y+b-r*.6,1,r*1.2,'#145a2a')}},
 vending(it,i,j){ibox(i+.1,j+.12,.8,.76,0,42,'#c8202e');ipoly([IP(i+.16,j+.88,8),IP(i+.62,j+.88,8),IP(i+.62,j+.88,38),IP(i+.16,j+.88,38)],'#9fe3ff');
  for(let r=0;r<4;r++)for(let k=0;k<3;k++){const a=i+.2+k*.13,z=12+r*7;ipoly([IP(a,j+.88,z),IP(a+.08,j+.88,z),IP(a+.08,j+.88,z+4),IP(a,j+.88,z+4)],['#ffd23d','#3dd6ff','#ff6ab0','#6fe07a'][(r+k)%4])}
  ipoly([IP(i+.68,j+.88,20),IP(i+.84,j+.88,20),IP(i+.84,j+.88,30),IP(i+.68,j+.88,30)],'#2a2a30');ipoly([IP(i+.16,j+.88,39),IP(i+.84,j+.88,39),IP(i+.84,j+.88,41),IP(i+.16,j+.88,41)],'#ffffff')},
 cooler2(it,i,j){ibox(i+.3,j+.3,.4,.4,0,18,'#e9e9f0');const p=IP(i+.5,j+.5,18);ell(p.x,p.y-6,5,7,'#6fc2f0');ell(p.x-2,p.y-8,1.5,3,'#c9ecff');ipoly([IP(i+.4,j+.7,10),IP(i+.5,j+.7,10),IP(i+.5,j+.7,12),IP(i+.4,j+.7,12)],'#2f6fdf')},
 arcade(it,i,j){ibox(i+.15,j+.15,.7,.7,0,40,'#3a1f6a');ipoly([IP(i+.22,j+.85,20),IP(i+.78,j+.85,20),IP(i+.78,j+.85,34),IP(i+.22,j+.85,34)],'#14142a');ipoly([IP(i+.26,j+.85,22),IP(i+.74,j+.85,22),IP(i+.74,j+.85,32),IP(i+.26,j+.85,32)],'#3dd6ff');
  ipoly([IP(i+.3,j+.85,26),IP(i+.45,j+.85,26),IP(i+.45,j+.85,29),IP(i+.3,j+.85,29)],'#ff3d7f');ipoly([IP(i+.15,j+.85,36),IP(i+.85,j+.85,36),IP(i+.85,j+.85,40),IP(i+.15,j+.85,40)],'#ffd23d');ibox(i+.2,j+.7,.6,.25,16,3,'#2a1550');const b=IP(i+.4,j+.85,18);ell(b.x,b.y,1.6,1.2,'#ff3d5a');ell(b.x+5,b.y+2,1.6,1.2,'#3dd6ff')},
 jukebox(it,i,j){ibox(i+.18,j+.2,.64,.6,0,26,'#7a2f1a');const p=IP(i+.5,j+.8,26);ell(p.x,p.y,10,7,'#ff7ab0');ell(p.x,p.y,7,5,'#ffd23d');ell(p.x,p.y+1,4,3,'#7a2f1a');ipoly([IP(i+.25,j+.8,4),IP(i+.75,j+.8,4),IP(i+.75,j+.8,20),IP(i+.25,j+.8,20)],'#ffcf7a');for(let k=0;k<4;k++)ipoly([IP(i+.28+k*.12,j+.8,6),IP(i+.33+k*.12,j+.8,6),IP(i+.33+k*.12,j+.8,18),IP(i+.28+k*.12,j+.8,18)],['#ff3d7f','#3dd6ff','#6fe07a','#ffd23d'][k])},
 boombox(it,i,j){ibox(i+.2,j+.38,.6,.24,0,8,'#2a2a30');const p=IP(i+.5,j+.62,4);ell(p.x-4,p.y,2.6,2.6,'#55555f');ell(p.x+4,p.y-2,2.6,2.6,'#55555f');R(p.x-1,p.y-3,2,2,'#3dd6ff');R(p.x-6,p.y-12,12,2,'#9a9aa6')},
 tires(it,i,j){for(let k=0;k<4;k++){const p=IP(i+.5,j+.5,k*5);ell(p.x,p.y,9,4.6,'#1c1c22');ell(p.x,p.y-1,9,4,'#2a2a30');ell(p.x,p.y-1,4,2,'#0c0c10')}},
 dbrack(it,i,j){ibox(i+.1,j+.35,1.8,.3,0,4,'#3a3a44');for(const a of[.15,1.75])ibox(i+a,j+.38,.1,.24,0,16,'#5a5a66');ibox(i+.1,j+.35,1.8,.3,15,2,'#5a5a66');ibox(i+.1,j+.35,1.8,.3,8,2,'#5a5a66');
  for(let k=0;k<5;k++)for(const z of[10,17]){const p=IP(i+.3+k*.35,j+.5,z+2);ell(p.x-3,p.y,2,2.6,'#2a2a30');ell(p.x+3,p.y+1,2,2.6,'#2a2a30');R(p.x-2,p.y,5,1,'#c9c9d2')}},
 barrel(it,i,j){ibox(i+.25,j+.25,.5,.5,0,18,'#2f6fdf');for(const z of[5,12])ipoly([IP(i+.25,j+.75,z),IP(i+.75,j+.75,z),IP(i+.75,j+.75,z+1),IP(i+.25,j+.75,z+1)],'#1d4fb8')},
 crates(it,i,j){ibox(i+.1,j+.15,.6,.6,0,11,'#a8783e');ibox(i+.35,j+.3,.5,.5,11,9,'#c08a4a');for(const[a,b,z,w]of[[.1,.75,5,.6],[.35,.8,15,.5]])ipoly([IP(i+a,j+b,z),IP(i+a+w,j+b,z),IP(i+a+w,j+b,z+1),IP(i+a,j+b,z+1)],'#6a4a24')}};
const RUGX={r_check(it,i,j,w,d){for(let a=0;a<4;a++)for(let b=0;b<4;b++)ipoly([IP(i+.1+a*(w-.2)/4,j+.1+b*(d-.2)/4),IP(i+.1+(a+1)*(w-.2)/4,j+.1+b*(d-.2)/4),IP(i+.1+(a+1)*(w-.2)/4,j+.1+(b+1)*(d-.2)/4),IP(i+.1+a*(w-.2)/4,j+.1+(b+1)*(d-.2)/4)],(a+b)%2?'#e9e2d0':'#1c1c24');return 1},
 r_round(it,i,j,w,d){const c=ramp(it.c),p=IP(i+w/2,j+d/2);ell(p.x,p.y,w*15,d*7.5,c[1]);ell(p.x,p.y,w*12,d*6,c[3]);ell(p.x,p.y,w*7,d*3.5,c[2]);return 1},
 r_gold(it,i,j,w,d){const c=ramp(it.c);ipoly([IP(i+.05,j+.05),IP(i+w-.05,j+.05),IP(i+w-.05,j+d-.05),IP(i+.05,j+d-.05)],c[1]);ipoly([IP(i+.15,j+.15),IP(i+w-.15,j+.15),IP(i+w-.15,j+d-.15),IP(i+.15,j+d-.15)],'#8a1020');ipoly([IP(i+.3,j+.3),IP(i+w-.3,j+.3),IP(i+w-.3,j+d-.3),IP(i+.3,j+d-.3)],c[3]);return 1},
 r_long(it,i,j,w,d){const c=ramp(it.c);ipoly([IP(i+.08,j+.02),IP(i+w-.08,j+.02),IP(i+w-.08,j+d-.02),IP(i+.08,j+d-.02)],c[2]);for(const a of[.18,w-.22])ipoly([IP(i+a,j+.02),IP(i+a+.04,j+.02),IP(i+a+.04,j+d-.02),IP(i+a,j+d-.02)],'#e8b830');return 1}};
const LIGHTX={
 spot(it,i,j){const p=IP(i+.5,j+.5,0);for(const[dx,dy]of[[-6,2],[6,2],[0,-2]])pline(g0(),{x:p.x,y:p.y-22},{x:p.x+dx,y:p.y+dy},1,'#3a3a44');R(p.x-1,p.y-40,2,20,'#3a3a44');R(p.x-6,p.y-46,10,8,'#2a2a30');R(p.x-5,p.y-45,4,6,'#4a4a55');ell(p.x+4,p.y-42,2.5,3.5,'#fff6d0')},
 pend(it,i,j){const p=IP(i+.5,j+.5,62);R(p.x,p.y-60,1,60,'#2a2a30');poly([[p.x-7,p.y+6],[p.x+8,p.y+6],[p.x+3,p.y-1],[p.x-2,p.y-1]],'#2f6a4a');R(p.x-7,p.y+5,15,2,'#1f4a34');ell(p.x+.5,p.y+8,3,2,'#fff2c0')},
 post(it,i,j){ibox(i+.4,j+.4,.2,.2,0,3,'#2a2a30');const p=IP(i+.5,j+.5,3);R(p.x-1,p.y-52,2,52,'#2a2a30');R(p.x-2,p.y-20,4,2,'#3a3a44');poly([[p.x-6,p.y-52],[p.x+6,p.y-52],[p.x+4,p.y-60],[p.x-4,p.y-60]],'#1c1c22');R(p.x-4,p.y-56,8,4,'#ffe0a0');R(p.x-1,p.y-63,2,3,'#1c1c22')}};
const WALLX={
 neon_jab(it,wl,a,h,Q,P){Q(a-it.ww/2,a+it.ww/2,h-8,h+10,'#1a1028');wallText(wl,a,h-2,'JAB',  '#ff5ac8',3,'#7a1060')},
 neon_ko(it,wl,a,h,Q,P){Q(a-it.ww/2,a+it.ww/2,h-8,h+10,'#1a1028');wallText(wl,a,h-2,'KO!','#ffd23d',3,'#c8202e')},
 neon_open(it,wl,a,h,Q,P){Q(a-it.ww/2,a+it.ww/2,h-7,h+9,'#101a1a');wallText(wl,a,h-1,'OPEN 24/7','#6affb8',1,'#0f6a40')},
 neon_name(it,wl,a,h,Q,P){Q(a-it.ww/2,a+it.ww/2,h-8,h+10,'#1a1010');const nm=(C&&C.name?C.name.split(' ').pop():'CHAMP').toUpperCase().replace(/[^A-Z0-9 ]/g,'').slice(0,9)||'CHAMP';wallText(wl,a,h-2,nm,'#ff8a5a',2,'#8a2010')},
 neon_glove(it,wl,a,h,Q,P){Q(a-it.ww/2,a+it.ww/2,h-10,h+12,'#0f1428');const p=P(a,h);const c='#5ab4ff';ell(p.x,p.y-1,7,6,c);ell(p.x,p.y-1,5,4,'#0f1428');R(p.x-4,p.y+4,9,4,c);R(p.x-3,p.y+5,7,2,'#0f1428');ell(p.x+6,p.y+1,2.5,2.5,c)},
 string(it,wl,a,h,Q,P){const n=11;for(let k=0;k<n;k++){const aa=a-it.ww/2+k*it.ww/(n-1),hh=h-Math.abs(Math.sin(k/(n-1)*Math.PI*2))*6,p=P(aa,hh);if(k){const q=P(a-it.ww/2+(k-1)*it.ww/(n-1),h-Math.abs(Math.sin((k-1)/(n-1)*Math.PI*2))*6);pline(g0(),q,p,1,'#2a2a30')}ell(p.x,p.y+2,1.6,2,['#ffd23d','#ff5a8a','#5adcff','#6fe07a'][k%4])}},
 sconce(it,wl,a,h,Q,P){Q(a-.15,a+.15,h-8,h+2,'#3a3a44');const p=P(a,h);poly([[p.x-5,p.y-2],[p.x+5,p.y-2],[p.x+3,p.y-8],[p.x-3,p.y-8]],'#f6d36a');R(p.x-1,p.y-1,2,2,'#fff6d0')},
 mural(it,wl,a,h,Q,P){wallPic(wl,a,h,muralPic('mural'))},
 graffiti(it,wl,a,h,Q,P){wallPic(wl,a,h,muralPic('graffiti'))},
 pennants(it,wl,a,h,Q,P){const n=8;for(let k=0;k<n;k++){const a0=a-it.ww/2+k*it.ww/n,a1=a0+it.ww/n,p0=P(a0,h),p1=P(a1,h),m=P((a0+a1)/2,h-9);poly([[p0.x,p0.y],[p1.x,p1.y],[m.x,m.y]],['#c8202e','#ffffff','#2a62d4','#ffd23d'][k%4]);pline(g0(),p0,p1,1,'#2a2a30')}},
 flag_check(it,wl,a,h,Q,P){Q(a-it.ww/2,a+it.ww/2,h-14,h+14,'#2a2a30');for(let r=0;r<4;r++)for(let k=0;k<4;k++)Q(a-it.ww/2+.05+k*(it.ww-.1)/4,a-it.ww/2+.05+(k+1)*(it.ww-.1)/4,h-13+r*6.5,h-13+(r+1)*6.5,(r+k)%2?'#f2f2f2':'#1a1a20')},
 gloves_hang(it,wl,a,h,Q,P){const p=P(a,h);R(p.x,p.y-12,1,3,'#5a5a66');pline(g0(),{x:p.x,y:p.y-10},{x:p.x-4,y:p.y},1,'#f2f2f2');pline(g0(),{x:p.x,y:p.y-10},{x:p.x+4,y:p.y+1},1,'#f2f2f2');for(const[dx,dy]of[[-4,4],[4,6]]){ell(p.x+dx,p.y+dy,4,5,'#c8202e');ell(p.x+dx-1,p.y+dy-2,1.5,2,'#ff6a6a');R(p.x+dx-3,p.y+dy+4,6,3,'#f2f2f2')}},
 robe(it,wl,a,h,Q,P){Q(a-it.ww/2,a+it.ww/2,h-16,h+16,'#5a3a2a');Q(a-it.ww/2+.08,a+it.ww/2-.08,h-14,h+14,'#14142a');const p=P(a,h);poly([[p.x-6,p.y-10],[p.x+6,p.y-10],[p.x+8,p.y+10],[p.x-8,p.y+10]],'#c8202e');R(p.x-1,p.y-10,2,20,'#e8b830');R(p.x-8,p.y+8,16,2,'#e8b830')},
 belt_frame(it,wl,a,h,Q,P){Q(a-it.ww/2,a+it.ww/2,h-12,h+12,'#c9a227');Q(a-it.ww/2+.08,a+it.ww/2-.08,h-10,h+10,'#14142a');const p=P(a,h);R(p.x-11,p.y-2,22,5,'#1a1a20');ell(p.x,p.y,6,6,'#e8b830');ell(p.x,p.y,4,4,'#fff3b0');R(p.x-1,p.y-1,2,2,'#c8202e')},
 whiteboard(it,wl,a,h,Q,P){Q(a-it.ww/2,a+it.ww/2,h-12,h+12,'#9a9aa6');Q(a-it.ww/2+.06,a+it.ww/2-.06,h-10,h+10,'#f6f6fa');const p=P(a,h);R(p.x-9,p.y-6,10,1,'#2f6fdf');R(p.x-9,p.y-2,14,1,'#c8202e');R(p.x-9,p.y+2,8,1,'#2a2a30');R(p.x-9,p.y+6,12,1,'#2f6fdf')},
 tv_wall(it,wl,a,h,Q,P){Q(a-it.ww/2,a+it.ww/2,h-12,h+12,'#1a1a20');Q(a-it.ww/2+.08,a+it.ww/2-.08,h-10,h+10,'#3d7be8');Q(a-it.ww/2+.08,a,h,h+10,'#6aa0ff');const p=P(a,h);ell(p.x,p.y+3,3,3,'#ffffff')},
 scoreboard(it,wl,a,h,Q,P){Q(a-it.ww/2,a+it.ww/2,h-10,h+10,'#14141a');wallText(wl,a,h-1,'3:00','#ff4a4a',1,'#5a1010');const p=P(a,h);R(p.x-1,p.y+6,2,2,'#6fe07a')},
 window2(it,wl,a,h,Q,P){const tm=(gymR().time)||'day',gl=tm==='night'?'#1c2458':tm==='eve'?'#f0a070':'#8fcbf0',hl=tm==='night'?'#2a3470':tm==='eve'?'#ffc890':'#c9ecff';Q(a-it.ww/2,a+it.ww/2,h-16,h+16,'#2a2a30');Q(a-it.ww/2+.1,a+it.ww/2-.1,h-14,h+14,gl);Q(a-it.ww/2+.1,a,h,h+14,hl);Q(a-.05,a+.05,h-14,h+14,'#2a2a30');Q(a-it.ww/2+.1,a+it.ww/2-.1,h-.5,h+.5,'#2a2a30');if(tm==='night'){const p=P(a+.4,h+8);R(p.x,p.y,1,1,'#ffffff');const q=P(a-.5,h+4);R(q.x,q.y,1,1,'#ffffff')}},
 shelf_plants(it,wl,a,h,Q,P){Q(a-it.ww/2,a+it.ww/2,h-2,h+1,'#7a5236');for(let k=0;k<3;k++){const p=P(a-it.ww/2+.3+k*.5,h+1);R(p.x-2,p.y-4,5,4,'#c07a3a');ell(p.x,p.y-7,4,3.5,['#3fae6a','#2f9e5a','#6fd08a'][k])}}};
/* ---- room: size, time, wall pattern ---- */
function setRoom(gm){const sz=gm.size||10;if(GN!==sz){GN=sz;ROY=108-(sz-10)*7;GSPR.clear();GSPR._sk=null;for(const k in THUMB)delete THUMB[k]}}
function wallPattern(g,gm,W){const pat=gm.pat||(gm.wall<2?'brick':'plain');
 const both=(fn)=>{for(const[side,col,col2]of[['L',W[2],W[3]],['R',W[1],W[2]]]){const P=side==='L'?(a,hh)=>IP(0,a,hh):(a,hh)=>IP(a,0,hh);fn(side,P,col,col2)}};
 if(pat==='brick')both((sd,P,col)=>{for(let h=4;h<RWH;h+=5){const off=(h/5)%2?.5:0;pline(g,P(0,h),P(GN,h),1,col);for(let a=off;a<GN;a+=1)pline(g,P(a,h),P(a,h+5),1,col)}});
 if(pat==='panel')both((sd,P,col)=>{wallQuad(sd,0,GN,0,26,col);for(let a=.5;a<GN;a+=1)pline(g,P(a,4),P(a,24),1,'rgba(0,0,0,.18)');pline(g,P(0,26),P(GN,26),1,'rgba(255,255,255,.25)')});
 if(pat==='tile')both((sd,P)=>{for(let h=5;h<RWH;h+=5)pline(g,P(0,h),P(GN,h),1,'rgba(255,255,255,.28)');for(let a=0;a<GN;a+=.5)pline(g,P(a,0),P(a,RWH),1,'rgba(255,255,255,.28)')});
 if(pat==='stripe')both((sd)=>{wallQuad(sd,0,GN,28,36,'#e8b830');wallQuad(sd,0,GN,37,40,'#1a1a20');wallQuad(sd,0,GN,41,43,'#e8b830')});
 if(pat==='planks')both((sd,P)=>{for(let a=0;a<GN;a+=.5){pline(g,P(a,0),P(a,RWH),1,'rgba(0,0,0,.22)');if((a*2)%3===0)wallQuad(sd,a,a+.5,0,RWH,'rgba(0,0,0,.08)')}});
 if(pat==='concrete')both((sd,P)=>{g.fillStyle='rgba(0,0,0,.12)';for(let k=0;k<260;k++){const p=P((k*37%(GN*10))/10,(k*53%RWH));g.fillRect(Math.round(p.x),Math.round(p.y),1,1)}for(let h=20;h<RWH;h+=20)pline(g,P(0,h),P(GN,h),1,'rgba(0,0,0,.12)')});
 if(pat==='diamond')both((sd,P)=>{wallQuad(sd,0,GN,0,20,'#9aa0ad');for(let a=.25;a<GN;a+=.5)for(let hh=3;hh<20;hh+=4){const p=P(a+((hh/4)%2?.25:0),hh);R(p.x-1,p.y,3,1,'#c9cfd9')}pline(g,P(0,20),P(GN,20),1,'#5a6070')})}
function floorPaint(g,gm,fl){
 if(fl==='marble'){for(let i=0;i<GN;i++)for(let j=0;j<GN;j++)ipoly([IP(i,j),IP(i+1,j),IP(i+1,j+1),IP(i,j+1)],(i+j)%2?'#eeeef2':'#e2e2ea');g.fillStyle='rgba(120,120,140,.35)';for(let k=0;k<60;k++){const a=(k*37%(GN*10))/10,b=(k*71%(GN*10))/10;pline(g,IP(a,b),IP(a+.4,b+.2),1,'rgba(150,150,170,.45)')}return 1}
 if(fl==='dark'){for(let i=0;i<GN;i++)for(let j=0;j<GN;j++)ipoly([IP(i,j),IP(i+1,j),IP(i+1,j+1),IP(i,j+1)],j%2?'#5a3a24':'#4a2f1c');for(let j=0;j<=GN;j++)pline(g,IP(0,j),IP(GN,j),1,'#2a1a10');return 1}
 if(fl==='red'){for(let i=0;i<GN;i++)for(let j=0;j<GN;j++)ipoly([IP(i,j),IP(i+1,j),IP(i+1,j+1),IP(i,j+1)],(i*7+j*3)%5?'#8a1a24':'#7a1520');return 1}
 if(fl==='grid'){for(let i=0;i<GN;i++)for(let j=0;j<GN;j++)ipoly([IP(i,j),IP(i+1,j),IP(i+1,j+1),IP(i,j+1)],'#120f2e');for(let a=0;a<=GN;a++){pline(g,IP(a,0),IP(a,GN),1,'rgba(255,60,200,.55)');pline(g,IP(0,a),IP(GN,a),1,'rgba(60,200,255,.55)')}return 1}
 if(fl==='canvas'){for(let i=0;i<GN;i++)for(let j=0;j<GN;j++)ipoly([IP(i,j),IP(i+1,j),IP(i+1,j+1),IP(i,j+1)],(i*5+j*3)%7?'#ddd6c4':'#d4ccb8');return 1}
 if(fl==='herring'){for(let i=0;i<GN;i++)for(let j=0;j<GN;j++){const c=(i+j)%2?'#c08a54':'#a87442';ipoly([IP(i,j),IP(i+1,j),IP(i+1,j+1),IP(i,j+1)],c);pline(g,(i+j)%2?IP(i,j):IP(i+1,j),(i+j)%2?IP(i+1,j+1):IP(i,j+1),1,'rgba(0,0,0,.15)')}return 1}
 return 0}
/* ---- lighting: evening and night darken the room, lights glow ---- */
const TINTC={night:'rgba(8,10,38,.58)',eve:'rgba(70,24,50,.26)'},GTINT={};let GTM='day';
function tinted(c){const tm=GTM;if(tm==='day'||!c)return c;const m=GTINT[tm]||(GTINT[tm]=new WeakMap());let o=m.get(c);if(o)return o;o=document.createElement('canvas');o.width=c.width;o.height=c.height;const q=o.getContext('2d');q.drawImage(c,0,0);q.globalCompositeOperation='source-atop';q.fillStyle=TINTC[tm];q.fillRect(0,0,o.width,o.height);m.set(c,o);return o}
function glowAt(g,px,py,r,c,a){const gr=g.createRadialGradient(px,py,0,px,py,r);gr.addColorStop(0,`rgba(${c},${a})`);gr.addColorStop(1,`rgba(${c},0)`);g.fillStyle=gr;g.fillRect(px-r,py-r,r*2,r*2)}
function gymLight(g,gm,L,t){const tm=gm.time||'day',dark=tm==='night'?1:tm==='eve'?.5:0,items=gPlaced();
 g.save();g.globalCompositeOperation='lighter';const fl=1+Math.sin(t/9)*.04,amb=.18+dark*.5;
 // the built-in wall lamps
 for(const[sd,a]of[['L',2],['L',5.2],['R',5.6]]){const p=sd==='L'?IP(0,a,50):IP(a,0,50);glowAt(g,p.x,p.y+4,36+dark*10,'255,230,180',.06+dark*.14)}
 for(const x of items){const it=gItem(x.id);if(!it.glow)continue;const G2=it.glow;let p;
  if(it.wall)p=x.wl==='L'?IP(0,x.a,it.h):IP(x.a,0,it.h);else{const f=fp(x);p=IP(x.i+f.w/2,x.j+f.d/2,G2.h||20)}
  if(G2.cone){const b=IP(x.i+.5+1.2,x.j+.5+1.2,0),gr=g.createLinearGradient(p.x,p.y-40,b.x,b.y);gr.addColorStop(0,`rgba(${G2.c},${.08+dark*.14})`);gr.addColorStop(1,`rgba(${G2.c},0)`);g.fillStyle=gr;g.beginPath();g.moveTo(p.x+2,p.y-44);g.lineTo(b.x+26,b.y+6);g.lineTo(b.x-20,b.y-8);g.closePath();g.fill();glowAt(g,b.x,b.y,30,G2.c,.05+dark*.1)}
  glowAt(g,p.x,p.y,(G2.r||40)*fl,G2.c,(it.emit?.08:.05)+dark*(it.emit?.2:.16))}
 if(dark&&gm.time==='night'){const w=IP(GN-2.1,0,40);glowAt(g,w.x,w.y,40,'90,120,255',.12)}
 g.restore()}

Object.assign(gItem('lamp'),{glow:{c:'255,214,140',r:46,h:36}});Object.assign(gItem('flat'),{emit:1,glow:{c:'90,160,255',r:34,h:20}});Object.assign(gItem('studio'),{emit:1,glow:{c:'170,110,255',r:40,h:20}});Object.assign(gItem('crt'),{glow:{c:'90,220,140',r:24,h:16}});
function gymNew(){return{wall:0,floor:'rubber',next:6,items:[{u:1,id:'ring1',i:5,j:1},{u:2,id:'bag1',i:2,j:6},{u:3,id:'mat',i:0,j:1},{u:4,id:'jr',i:3,j:2},{u:5,id:'p_gloves',wl:'L',a:3}]}}
function gymR(){if(!C.gym2){const g=gymNew();if(C.room&&C.room.owned){for(const id of C.room.owned){const it=gItem(id);if(it&&!g.items.some(x=>x.id===id))g.items.push({u:g.next++,id})}}C.gym2=g}if(C.fans==null)C.fans=0;setRoom(C.gym2);return C.gym2}
const gPlaced=()=>gymR().items.filter(x=>x.i!=null||x.wl);
function gBest(f){let b=0;for(const x of gPlaced()){const it=gItem(x.id);if(it)b=Math.max(b,f(it)||0)}return b}
function trainBoost(stat){return gBest(it=>it.stat===stat?it.b:0)+gBest(it=>it.all)}
const restBonus=()=>gBest(it=>it.rest);
const fatSave=()=>gBest(it=>it.fat);
const fanMult=()=>1+gBest(it=>it.fans);
const purseFans=()=>1+Math.min(.6,(C&&C.fans||0)/250000);
const fansTxt=n=>n>=1e6?(n/1e6).toFixed(n>=1e7?0:1)+'M':n>=1e3?(n/1e3).toFixed(n>=1e4?0:1)+'K':String(Math.round(n));
function perkTxt(it){if(it.all)return`+${Math.round(it.all*100)}% to all training`;if(it.b)return`+${Math.round(it.b*100)}% ${SN[it.stat]} training`;if(it.rest!=null&&it.cat==='recovery'&&!it.fat)return`Rest removes ${30+it.rest} fatigue`;if(it.fat)return`Training tires you ${it.fat} less`;if(it.fans)return`+${Math.round(it.fans*100)}% fan growth`;if(it.id==='shelf'||it.id==='case')return'Shows off your medals';if(it.glow||it.emit)return'Glows in the evening and at night';if(it.win)return'Shows the time of day';return'Looks good'}
function fansAfter(o,r,cells){gymR();try{stakesAfter(o,r,cells)}catch(e){}let g=fanGain(o,r.win&&!r.draw,/KO/.test(r.method));if(G.talk==='trash'&&!r.draw){g=r.win?Math.round(g*1.3+20):Math.round(g-Math.abs(g)*.3-(C.fans||0)*.01)}G.talk=null;C.fans=Math.max(0,C.fans+g);cells.push(['Fans',(g>=0?'+':'−')+fansTxt(Math.abs(g)),g>=0?'pos':'neg'])}
/* placement rules */
function fp(x){const it=gItem(x.id),w=it.w||1,d=it.d||1;return x.r?{w:d,d:w}:{w,d}}
function fits(x,i,j,ignore){const it=gItem(x.id);if(it.wall)return true;const{w,d}=fp(x);if(i<0||j<0||i+w>GN||j+d>GN)return false;
 for(const y of gymR().items){if(y.u===ignore||y.i==null)continue;const o=gItem(y.id);if(!!o.rug!==!!it.rug)continue;const f=fp(y);if(i<y.i+f.w&&y.i<i+w&&j<y.j+f.d&&y.j<j+d)return false}return true}
function wallFits(x,wl,a,ignore){const it=gItem(x.id),h=it.ww/2;if(a-h<.3||a+h>GN-.3)return false;if(wl==='R'&&a+h>GN-3.4&&a-h<GN-.8&&it.h>20)return false;
 for(const y of gymR().items){if(y.u===ignore||!y.wl||y.wl!==wl)continue;const o=gItem(y.id);if(Math.abs(y.a-a)<(o.ww+it.ww)/2+.1)return false}return true}
function autoPlace(x){const it=gItem(x.id);if(it.wall){for(const wl of['L','R'])for(let a=1;a<GN-.5;a+=.5)if(wallFits(x,wl,a,x.u)){x.wl=wl;x.a=a;delete x.i;delete x.j;return true}return false}
 for(let s=0;s<2*GN;s++)for(let i=0;i<=s;i++){const j=s-i;if(i<GN&&j<GN&&fits(x,i,j,x.u)){x.i=i;x.j=j;return true}}return false}

/* ================= renderer ================= */
const IP=(i,j,h=0)=>({x:ROX+(i-j)*RT,y:ROY+(i+j)*RT/2-h});
const ipoly=(pts,c)=>poly(pts.map(p=>[p.x,p.y]),c);
function ibox(i,j,w,d,z,h,c){const R2=ramp(c);
 ipoly([IP(i,j+d,z),IP(i+w,j+d,z),IP(i+w,j+d,z+h),IP(i,j+d,z+h)],R2[2]);
 ipoly([IP(i+w,j,z),IP(i+w,j+d,z),IP(i+w,j+d,z+h),IP(i+w,j,z+h)],R2[1]);
 ipoly([IP(i,j,z+h),IP(i+w,j,z+h),IP(i+w,j+d,z+h),IP(i,j+d,z+h)],R2[3])}
function wallQuad(side,a0,a1,h0,h1,c){const P=side==='L'?(a,h)=>IP(0,a,h):(a,h)=>IP(a,0,h);ipoly([P(a0,h0),P(a1,h0),P(a1,h1),P(a0,h1)],c)}
let RG=null;const g0=()=>RG;
/* ===== gym backgrounds: what you see behind the room. Each one paints a W x H canvas in chunky pixels ===== */
const BGF={};const bgR=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
const bgN=s=>{let a=s*9301+49297;return()=>{a=(a*16807+7)%2147483647;return a/2147483647}};
const bgSky=(g,W,H,cs)=>{const n=cs.length,h=H/n;for(let i=0;i<n;i++){bgR(g,cs[i],0,i*h,W,h+1);if(i)for(let x=0;x<W;x+=8)bgR(g,cs[i-1],x+(i%2)*4,i*h,4,4)}};
const bgMap=(g,rows,pal,x,y,s)=>rows.forEach((r,j)=>[...r].forEach((c,i)=>{if(pal[c])bgR(g,pal[c],x+i*s,y+j*s,s,s)}));
const bgDisc=(g,c,x,y,r,s=2)=>{for(let j=-r;j<=r;j+=s){const w=Math.floor(Math.sqrt(Math.max(0,r*r-j*j))/s)*s;bgR(g,c,x-w,y+j,w*2,s)}};
const bgChk=(g,W,H,a,b,s)=>{for(let y=0;y<H;y+=s)for(let x=0;x<W;x+=s)bgR(g,((x+y)/s)%2?a:b,x,y,s,s)};
const bgDiag=(g,W,H,cs,w)=>{for(let y=0;y<H;y+=2)for(let k=-1;k<(W+H)/w+1;k++)bgR(g,cs[((k%cs.length)+cs.length)%cs.length],k*w-(y%(w*cs.length)),y,w,2)};
BGF.check=(g,W,H)=>{bgChk(g,W,H,'#3f86e8','#5aa0f6',36)};
BGF.corners=(g,W,H)=>{for(let y=0;y<H;y+=36)for(let x=0;x<W;x+=36){const L=x<W/2;bgR(g,((x+y)/36)%2?(L?'#b81f2c':'#1f4fb8'):(L?'#d42c3a':'#2c64d8'),x,y,36,36)}bgR(g,'#f4f2ea',W/2-3,0,6,H)};
BGF.candy=(g,W,H)=>bgDiag(g,W,H,['#ff6fae','#ffa3cb'],30);
BGF.grid=(g,W,H)=>{bgR(g,'#0b0820',0,0,W,H);for(let x=0;x<W;x+=32){bgR(g,'#2a1470',x-2,0,6,H);bgR(g,'#a04dff',x,0,2,H)}for(let y=2;y<H;y+=32){bgR(g,'rgba(60,20,140,.7)',0,y-2,W,6);bgR(g,'#25d8ff',0,y,W,2)}for(let y=2;y<H;y+=32)for(let x=0;x<W;x+=32)bgR(g,'#ffffff',x,y,2,2)};
BGF.camo=(g,W,H)=>{bgR(g,'#6b7a48',0,0,W,H);const r=bgN(5);for(const c of['#4a5a32','#8c9a64','#2f3a24'])for(let i=0;i<46;i++){let x=r()*W,y=r()*H;for(let k=0;k<7;k++){bgR(g,c,Math.floor(x/4)*4,Math.floor(y/4)*4,16+Math.floor(r()*6)*4,8+Math.floor(r()*3)*4);x+=(r()-.4)*26;y+=(r()-.5)*18}}};
BGF.waves=(g,W,H)=>{const C=['#ff5a4e','#ff8a3c','#ffc13d','#2bb7a8','#1f6f9a','#233a6e'];for(let x=0;x<W;x+=4)for(let y=-60,k=0;y<H+40;y+=18,k++)bgR(g,C[k%6],x,y+Math.round(Math.sin(x*.035+k*.12)*5)*3,4,40)};
BGF.stars=(g,W,H)=>{bgR(g,'#1b2552',0,0,W,H);const S=['....a....','....a....','...aab...','aaaaabbbb','.aaaabbb.','..aaabb..','..aaabb..','.aaa.bbb.','.a.....b.'];let k=0;for(let y=8;y<H;y+=34,k++)for(let x=(k%2)*28+6;x<W;x+=56){bgMap(g,S,{a:'#ffd23a',b:'#d99a1c'},x,y,2);bgR(g,'#33417e',x+34,y+8,4,4)}};
BGF.gloves=(g,W,H)=>{bgR(g,'#5e1420',0,0,W,H);for(let y=0;y<H;y+=8)for(let x=(y/8%2)*8;x<W;x+=16)bgR(g,'#66182a',x,y,8,8);const S=['......aaaaaa....','....aahhaaaaaa..','...ahhhaaaaaaab.','...ahhaaaaaaaab.','..aahaaaaaaaaabb','.aaakaaaaaaaaabb','aaaakaaaaaaaaabb','ahaaakaaaaaaaabb','aaaaakaaaaaaabb.','.aaaakaaaaaaabb.','..aaakaaaaaabb..','....kaaaaaabbb..','....wwwwwwwwwv..','....wwwwwwwwwv..','....kkkkkkkkkk..','....wwwwwwwwwv..'];let k=0;for(let y=-10;y<H;y+=46,k++)for(let x=(k%2)*34-16;x<W;x+=68)bgMap(g,S,(k+Math.round(x/68))%2?{a:'#2f6fe8',b:'#1b459e',h:'#8ab4ff',k:'#122f70',w:'#f4f2ea',v:'#b9bdcc'}:{a:'#e83040',b:'#a51a2a',h:'#ff9098',k:'#6e0f1c',w:'#f4f2ea',v:'#b9bdcc'},x,y,2)};
BGF.confetti=(g,W,H)=>{bgR(g,'#fbf4e4',0,0,W,H);const r=bgN(9),C=['#ff4f7a','#ffb52e','#30c88a','#3a9bff','#9a5cff'];for(let i=0;i<330;i++){const x=Math.floor(r()*W/2)*2,y=Math.floor(r()*H/2)*2,c=C[Math.floor(r()*5)],k=Math.floor(r()*4);k===0?bgR(g,c,x,y,6,6):k===1?bgR(g,c,x,y,10,4):k===2?bgR(g,c,x,y,4,10):(bgR(g,c,x,y,4,4),bgR(g,c,x+4,y+4,4,4),bgR(g,c,x+8,y,4,4))}};
BGF.clouds=(g,W,H)=>{bgSky(g,W,H,['#4fa4ee','#66b4f4','#84c6f8','#a4d8fb','#c4e8fd']);const r=bgN(21);for(let i=0;i<17;i++){const x=r()*W,y=(i/17)*H,s=12+r()*16;for(const[dx,dy,q]of[[-1.3,.35,.7],[0,0,1.1],[1.3,.3,.8],[2.2,.55,.5]]){bgDisc(g,'#c2def4',x+dx*s,y+dy*s+6,Math.round(s*q),4)}for(const[dx,dy,q]of[[-1.3,.35,.7],[0,0,1.1],[1.3,.3,.8],[2.2,.55,.5]])bgDisc(g,'#ffffff',x+dx*s,y+dy*s,Math.round(s*q),4)}};
BGF.city=(g,W,H)=>{bgSky(g,W,H,['#0d1038','#1a1650','#2e1f6a','#4f2c7e','#7e3a86']);const r=bgN(4);for(let i=0;i<90;i++)bgR(g,'#cfd6ff',r()*W,r()*H*.5,2,2);bgDisc(g,'#fff3c8',W*.1,46,22);bgDisc(g,'#e8d6a0',W*.1+8,52,5);for(const[c,wn,hm,hx,y0]of[['#241a58','#4a3a8c',90,90,0],['#15103a','#ffd66a',40,120,30]]){let x=-6;while(x<W){const w=26+Math.floor(r()*5)*8,e=Math.abs(x+w/2-W/2)/(W/2),h=hm+r()*hx*(.35+e);bgR(g,c,x,H-h,w,h);if(r()<.4)bgR(g,c,x+w/2-1,H-h-16,3,16);for(let a=x+5;a<x+w-5;a+=8)for(let b=H-h+8;b<H;b+=11)if(r()<.45)bgR(g,r()<.2?'#6fe3ff':wn,a,b,4,5);x+=w+2}}};
BGF.beach=(g,W,H)=>{bgSky(g,W,H*.56,['#ff6a5e','#ff8c58','#ffb05c','#ffd272']);bgDisc(g,'#fff0b0',W*.86,H*.4,34);bgR(g,'#1f8fb0',0,H*.56,W,H*.2);const r=bgN(8);for(let i=0;i<120;i++)bgR(g,r()<.5?'#49b6cc':'#ffd9a0',r()*W,H*.56+r()*H*.19,10+r()*18,2);for(let x=0;x<W;x+=6)bgR(g,'#f4f8f6',x,H*.75+Math.round(Math.sin(x*.05)*2)*2,6,6);bgR(g,'#f0cc88',0,H*.775,W,H);for(let i=0;i<260;i++)bgR(g,r()<.5?'#dcb26c':'#fbe2ae',r()*W,H*.79+r()*H*.22,4,2);
 for(const[px,ph,d]of[[44,150,1],[98,112,1],[W-46,128,-1]]){const by=H*.9;for(let k=0;k<ph;k+=6)bgR(g,k%12?'#7a4a2a':'#9a6238',px+Math.round(Math.sin(k/ph*1.5)*14*d/2)*2,by-k,8,6);const tx=px+14*d+3,ty=by-ph;for(const[ax,ay]of[[-1,.1],[-.8,-.45],[.8,-.45],[1,.1],[-.5,.55],[.5,.55]])for(let k=0;k<40;k+=4)bgR(g,k%8?'#1f7a4a':'#2f9a5c',tx+ax*k,ty+ay*k+k*k*.012,10,6)}};
BGF.snow=(g,W,H)=>{bgSky(g,W,H,['#7db8ea','#97c8f0','#b3d8f5','#cfe6f9','#e6f2fc']);const pk=(x,h,w,a,b,s)=>{for(let y=0;y<h;y+=4){const q=y/h*w,j=((y/4)%3)*3;bgR(g,a,x-q-j,H-h+y,q+j,4);bgR(g,b,x,H-h+y,q+j,4);if(y<h*s){bgR(g,'#ffffff',x-q-j,H-h+y,q+j,4);bgR(g,'#d4e2f2',x,H-h+y,q+j,4)}}};pk(W*.3,230,190,'#8aa0c0','#7288ac',.35);pk(W*.72,250,200,'#8aa0c0','#7288ac',.35);pk(30,270,170,'#5c7298','#465a80',.4);pk(W-40,280,180,'#5c7298','#465a80',.4);bgR(g,'#f2f7fc',0,H-44,W,44);const r=bgN(3);for(let i=0;i<26;i++){const x=r()*W,y=H-34+r()*26,s=9+r()*8;for(let k=0;k<3;k++)for(let q=0;q<s;q+=2)bgR(g,q<3?'#ffffff':'#1f5a48',x-q*(.5+k*.18),y-s*2.4+k*s*.75+q,q*(1+k*.36)+2,2)}for(let i=0;i<150;i++)bgR(g,'#ffffff',r()*W,r()*H,r()<.3?4:2,2)};
BGF.space=(g,W,H)=>{bgSky(g,W,H,['#0a0622','#0e0a30','#150d40','#1a1048','#120a38']);const r=bgN(14);for(let i=0;i<30;i++)bgDisc(g,'rgba(150,70,220,.10)',W*.1+r()*W*.35,H*.55+r()*H*.45,14+r()*30,4);for(let i=0;i<30;i++)bgDisc(g,'rgba(50,130,255,.09)',W*.6+r()*W*.4,r()*H*.6,14+r()*30,4);for(let i=0;i<260;i++){const s=r()<.12?4:2;bgR(g,['#ffffff','#bcd2ff','#ffe6b0'][Math.floor(r()*3)],r()*W,r()*H,s,s)}
 bgDisc(g,'#e8823c',70,78,34);bgDisc(g,'#ffb066',62,70,20);for(const y of[66,80,94])bgR(g,'#c4602a',70-28,y,56,4);for(let q=0;q<360;q+=2){const A=q*Math.PI/180,X=Math.cos(A)*58,Y=Math.sin(A)*11;if(Y<0&&Math.abs(X)<34)continue;bgR(g,Y<0?'#c9a470':'#ffe0a8',Math.round((70+X)/2)*2,Math.round((78+Y+X*.26)/2)*2,4,4)}bgDisc(g,'#5a7fe0',W-62,H-74,24);bgDisc(g,'#8aaaf6',W-68,H-80,13);bgDisc(g,'#b8bccc',W-110,60,12);bgDisc(g,'#989cb0',W-106,63,4);for(let k=0;k<44;k+=2)bgR(g,`rgba(255,255,255,${1-k/44})`,W-190+k,34-k*.5,4,2)};
BGF.lava=(g,W,H)=>{bgR(g,'#24100e',0,0,W,H);const r=bgN(31);const P=[];for(let i=0;i<62;i++)P.push([r()*W,r()*H]);for(let y=0;y<H;y+=4)for(let x=0;x<W;x+=4){let a=1e9,b=1e9;for(const p of P){const d=Math.hypot(p[0]-x,p[1]-y);if(d<a){b=a;a=d}else if(d<b)b=d}const e=b-a;bgR(g,e<3?'#ffe26a':e<6?'#ff9a2e':e<10?'#e2401c':e<14?'#7a1c14':((x*7+y*13)%11===0?'#3a1c18':'#2a1412'),x,y,4,4)}};
BGF.arena=(g,W,H)=>{bgSky(g,W,H,['#07060f','#0d0a1c','#130e28','#191232']);const r=bgN(17),SK=['#e8b48a','#c98b5e','#8d5a3b','#f2c9a0','#6e4429'],SH=['#c8323e','#2f6fdf','#f1c232','#5a5f78','#1f8a5a','#8a4fd0'];for(let y=76,k=0;y<H;y+=17,k++)for(let x=(k%2)*8-4;x<W;x+=16){const d=.36+.5*(y/H),u=r()<.14?-4:0;g.globalAlpha=d;bgR(g,SH[Math.floor(r()*6)],x,y+8+u,13,12);bgR(g,SK[Math.floor(r()*5)],x+3,y+u,7,8);bgR(g,'#1b1418',x+3,y+u-2,7,3);if(u){bgR(g,SK[0],x-1,y-4,3,9);bgR(g,SK[0],x+11,y-4,3,9)}if(r()<.05){g.globalAlpha=1;bgR(g,'#ffffff',x+5,y+6,4,4)}}g.globalAlpha=1;bgR(g,'#2a2a38',0,14,W,6);for(const[x,c]of[[50,'255,240,190'],[150,'120,180,255'],[W-150,'255,120,140'],[W-50,'255,240,190']]){bgR(g,'#4a4c60',x-8,18,16,10);bgR(g,'#ffffff',x-6,28,12,4);for(let k=0;k<H;k+=4)bgR(g,`rgba(${c},${.22*(1-k/H)})`,x-6-k*.28,32+k,12+k*.56,4)}};
BGF.alley=(g,W,H)=>{bgR(g,'#1a1430',0,0,W,H);for(let y=0,k=0;y<H;y+=10,k++)for(let x=-(k%2)*12;x<W;x+=24)bgR(g,(x*3+y*7)%5<1?'#33264e':'#281e42',x,y,22,8);const sign=(x,y,w,h,c,rows)=>{g.globalAlpha=.16;bgDisc(g,c,x+w/2,y+h/2,Math.round(w*.95),4);g.globalAlpha=1;bgR(g,'#0e0a1c',x,y,w,h);for(const[a,b,e,f]of[[x+2,y+2,w-4,2],[x+2,y+h-4,w-4,2],[x+2,y+2,2,h-4],[x+w-4,y+2,2,h-4]])bgR(g,c,a,b,e,f);const s=2;rows.forEach((q,j)=>[...q].forEach((ch,i)=>{if(ch==='#')bgR(g,c,x+(w-q.length*s)/2+i*s,y+(h-rows.length*s)/2+j*s,s,s)}))};
 const GL=['..######..','.########.','.#########','##########','##########','.########.','..######..','..........','..######..','..######..'],ST=['....#....','....#....','...###...','#########','.#######.','..#####..','..##.##..','.##...##.'],BT=['.....##...','....##....','...##.....','..#######.','.....##...','....##....','...##.....','..##......'];
 sign(26,40,56,42,'#ff4f9a',GL);sign(60,128,48,36,'#25d8ff',ST);sign(W-96,50,60,42,'#ffd23a',BT);sign(W-66,140,46,36,'#7dff6a',GL);sign(W-128,14,40,28,'#ff7a2f',ST);bgR(g,'#120c22',0,H-46,W,46);const r=bgN(6);for(let i=0;i<60;i++)bgR(g,['rgba(255,79,154,.45)','rgba(37,216,255,.4)','rgba(255,210,58,.4)'][Math.floor(r()*3)],r()*W,H-42+r()*40,16+r()*26,2);for(let i=0;i<130;i++)bgR(g,'rgba(180,200,255,.25)',r()*W,r()*H,2,10)};
BGF.cash=(g,W,H)=>{bgR(g,'#1d6b3c',0,0,W,H);const r=bgN(12);for(let i=0;i<150;i++){const x=Math.floor(r()*W/2)*2-20,y=Math.floor(r()*H/2)*2-10;bgR(g,'#0f4526',x+2,y+2,46,24);bgR(g,'#7cc98a',x,y,46,24);bgR(g,'#b8ecbe',x+2,y+2,42,20);bgR(g,'#7cc98a',x+4,y+4,38,16);bgDisc(g,'#b8ecbe',x+23,y+12,7);bgR(g,'#2a7d48',x+22,y+6,2,12);bgR(g,'#2a7d48',x+20,y+8,6,2);bgR(g,'#2a7d48',x+20,y+12,6,2);bgR(g,'#2a7d48',x+20,y+15,6,2)}};
BGF.belts=(g,W,H)=>{bgR(g,'#1a1430',0,0,W,H);bgChk(g,W,H,'#1a1430','#1e1838',12);const S=['..............gggggggggg..............','............ggyyyyyyyyyygg............','...........gyyyyyyyyyyyyyyo...........','rrrrrrrr..gyyyyooooooooyyyyo..rrrrrrrr','rggggggrrrgyyyorrrrrrrroyyyorrrggggggr','rgyyyyorrrgyyorrrwwwwrrroyyorrrgyyyyor','rgyooyorrrgyyorrrwwwwwrroyyorrrgyooyor','rgyooyorrrgyyorrrrwwwwrroyyorrrgyooyor','rgyyyyorrrgyyorrrwwwwrrroyyorrrgyyyyor','dooooooddrgyyyorrrrrrrroyyyordddoooood','dddddddd..gyyyyooooooooyyyyo..dddddddd','...........gyyyyyyyyyyyyyyo...........','............ooyyyyyyyyyyoo............','..............oooooooooo..............'];let k=0;for(let y=8;y<H;y+=46,k++)for(let x=(k%2)*50-40;x<W;x+=100)bgMap(g,S,{g:'#fff0a0',y:'#ffc83d',o:'#b87a18',r:'#c8283a',d:'#861826',w:'#ffffff'},x,y,2)};
const BGS=[['classic','Classic',0],['check','Blue Check',500],['candy','Candy Stripe',500],['confetti','Confetti',750],['camo','Camo',750],['waves','Retro Waves',1000],['stars','Gold Stars',1000],['gloves','Glove Print',1500],['corners','Red vs Blue',1500],['grid','Neon Grid',2000],['clouds','Blue Sky',2500],['snow','Snowy Peaks',4000],['beach','Sunset Beach',4000],['city','Night City',5000],['alley','Neon Alley',6000],['lava','Lava',7500],['space','Outer Space',10000],['arena','Sold-Out Arena',15000],['cash','Cash Pile',25000],['belts','Champion Belts',50000]];
/* ----- using, previewing and buying backgrounds. gm.bg = in use, gm.bgs = owned, G.bgp = being previewed ----- */
const GZMIN=.5,BGC={},bgOwn=(gm,id)=>id==='classic'||(gm.bgs||[]).includes(id),bgNow=gm=>G.bgp||gm.bg||'classic';
function bgPaint(g,gm,id){if(BGF[id]){g.save();setView(g,1,0,0);BGF[id](g,GW,GH);g.restore()}else bgClassic(g,gm)}
function drawGymBg(c){const gm=gymR(),id=bgNow(gm),tm=gm.time||'day',k=id+'|'+tm;if(c.dataset.drawn===k)return;c.dataset.drawn=k;let o=BGC[k];
 if(!o){o=BGC[k]=document.createElement('canvas');o.width=GW;o.height=GH;bgPaint(o.getContext('2d'),gm,id)}GTM=tm;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(tinted(o),0,0)}
function bgThumb(id){const k='t|'+id;if(BGC[k])return BGC[k];const o=document.createElement('canvas');o.width=GW;o.height=GH;bgPaint(o.getContext('2d'),{time:'day'},id);const c=document.createElement('canvas');c.width=288;c.height=162;const q=c.getContext('2d');q.imageSmoothingEnabled=false;q.drawImage(o,0,0,288,162);return BGC[k]=c.toDataURL()}
const bgCanvas=(f='')=>`<canvas class="spr gymbg" width="${GW}" height="${GH}" data-who="gymbg" style="filter:${f||'none'}"></canvas>`;
function bgTab(gm){const cur=gm.bg||'classic';return`<p class="note" style="margin:0 0 .5em">Change what's behind your gym. Tap Preview to see one before you buy it. Once you own it, you can switch any time for free.</p><div class="shopgrid">${BGS.map(([id,n,p])=>{const own=bgOwn(gm,id),on=cur===id;
 return`<div class="scard ${on?'on':''} ${own?'own':''}"><div class="spic bgpic">${own&&p?'<span class="owned">Owned</span>':''}<img src="${bgThumb(id)}" alt=""></div><b>${n}</b><span>${p?money(p):'Free'}</span>${on?'<button class="btn sm" disabled>In use</button>':own?`<button class="btn sm pri" data-a="bguse" data-v="${id}">Use</button>`:`<button class="btn sm pri" data-a="bgprev" data-v="${id}">Preview</button>`}</div>`}).join('')}</div>`}
function bgAsk(){const[,n,p]=BGS.find(b=>b[0]===G.bgp),can=C.money>=p;return`<div class="bgask"><b>${n}</b><p>${can?`Are you sure you want to spend <i>${money(p)}</i> on this background?`:`This costs <i>${money(p)}</i>. You need ${money(p-C.money)} more.`}</p><div class="row"><button class="btn pri" data-a="bgbuy" ${can?'':'disabled'}>Buy</button><button class="btn" data-a="bgcancel">Cancel</button></div></div>`}
const BGACT={
 bgprev(v){G.bgp=v;G.gz={z:1,x:0,y:0};SFX.pick();go('hub')},
 bgcancel(){G.bgp=null;SFX.pick();G.gcat='bg';go('shop')},
 bguse(v){const gm=gymR();if(!bgOwn(gm,v))return;gm.bg=v;SFX.paint();saveC();render()},
 bgbuy(){const gm=gymR(),b=BGS.find(q=>q[0]===G.bgp);if(!b||bgOwn(gm,b[0])||C.money<b[2])return;C.money-=b[2];gm.bgs=(gm.bgs||[]).concat(b[0]);gm.bg=b[0];G.bgp=null;SFX.coin();saveC();G.msg={t:`${b[1]} is now your gym background.`};render()}};
function bgClassic(g,gm){const tm=gm.time||'day',BG={day:['#2b2f6e','#1a1c4a','#120f2e'],eve:['#5a2a5e','#2a1a4a','#140f2e'],night:['#0c0e2a','#080a1e','#04040e']}[tm],bg=g.createLinearGradient(0,0,0,GH);bg.addColorStop(0,BG[0]);bg.addColorStop(.6,BG[1]);bg.addColorStop(1,BG[2]);g.fillStyle=bg;g.fillRect(0,0,GW,GH);
 {const rg=g.createRadialGradient(GW/2,GH*.52,10,GW/2,GH*.52,GW*.55);rg.addColorStop(0,'rgba(255,200,120,.28)');rg.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=rg;g.fillRect(0,0,GW,GH);
  for(const[cx,col]of[[GW*.15,'rgba(255,80,110,.12)'],[GW*.85,'rgba(80,150,255,.12)']]){const r2=g.createRadialGradient(cx,0,5,cx,0,GH*.9);r2.addColorStop(0,col);r2.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r2;g.fillRect(0,0,GW,GH)}
  g.fillStyle='rgba(255,255,255,.045)';for(let y=6;y<GH;y+=12)for(let x=((y/12)%2)*12+6;x<GW;x+=24)g.fillRect(x,y,2,2)}}
function gymShell(g,gm,nobg){const tm=gm.time||'day';if(!nobg)bgPaint(g,gm,gm.bg||'classic');setView(g,1,0,0);const wc=(GWALLS[gm.wall]||GWALLS[0])[0],W=ramp(wc),brick=gm.wall<2;
 // walls
 ipoly([IP(0,0,0),IP(0,GN,0),IP(0,GN,RWH),IP(0,0,RWH)],W[3]);ipoly([IP(0,0,0),IP(GN,0,0),IP(GN,0,RWH),IP(0,0,RWH)],W[2]);
 wallPattern(g,gm,W);
 ipoly([IP(0,0,0),IP(0,GN,0),IP(0,GN,5),IP(0,0,5)],W[0]);ipoly([IP(0,0,0),IP(GN,0,0),IP(GN,0,5),IP(0,0,5)],W[0]);
 // boxing-gym details: red stripe, mirror wall, painted logo, pipes, lamps, clock, extinguisher
 for(const sd of['L','R']){wallQuad(sd,0,GN,12,15,'#b3202c');wallQuad(sd,0,GN,15,15.8,'#e9e2d0');wallQuad(sd,0,GN,57,59,'#6a6f7c');wallQuad(sd,0,GN,57,57.6,'#9aa0ad')}
 wallQuad('L',.6,6.6,18,50,'#8a93a3');wallQuad('L',.75,6.45,19,49,'#9cc3da');for(let k=0;k<5;k++){const a=1.2+k*1.2;wallQuad('L',a,a+.35,30,46,'rgba(255,255,255,.35)');wallQuad('L',a+.5,a+.62,22,38,'rgba(255,255,255,.22)')}
 for(let k=1;k<6;k++)wallQuad('L',.6+k,.64+k,19,49,'#8a93a3');
 {const w=ptw('JAWBREAKER',2),t=document.createElement('canvas');t.width=w+4;t.height=13;const tg=t.getContext('2d');const pv=[x,VS,VOX,VOY];setView(tg,1,0,0);ptext('JAWBREAKER',2,2,'#5a1016',2);ptext('JAWBREAKER',1,1,'#f6c23e',2);
  const t2=document.createElement('canvas'),w2=ptw('BOXING',2);t2.width=w2+4;t2.height=13;setView(t2.getContext('2d'),1,0,0);ptext('BOXING',2,2,'#5a1016',2);ptext('BOXING',1,1,'#f2f2f2',2);[x,VS,VOX,VOY]=pv;
  const o=IP(.8,0,50);g.save();g.setTransform(1,.5,0,1,Math.round(o.x),Math.round(o.y));g.drawImage(t,0,0);const o2=IP(1.6,0,36);g.setTransform(1,.5,0,1,Math.round(o2.x),Math.round(o2.y));g.drawImage(t2,0,0);g.restore();setView(g,1,0,0)}
 for(const[sd,a]of[['L',2],['L',5.2],['R',5.6]]){wallQuad(sd,a-.35,a+.35,53,56,'#2a2a30');const p=sd==='L'?IP(0,a,53):IP(a,0,53),gr=g.createLinearGradient(0,p.y,0,p.y+46);gr.addColorStop(0,'rgba(255,240,200,.22)');gr.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=gr;
  const q0=sd==='L'?IP(0,a-.9,8):IP(a-.9,0,8),q1=sd==='L'?IP(0,a+.9,8):IP(a+.9,0,8);poly([[p.x-4,p.y],[p.x+4,p.y+(sd==='L'?-2:2)],[q1.x,q1.y],[q0.x,q0.y]].map(v=>[v[0],v[1]]),'rgba(255,240,200,.10)')}
 {const c=IP(0,GN-2.4,49);ell(c.x,c.y,5,5.5,'#2a2a30');ell(c.x,c.y,4,4.5,'#f2f2f2');R(c.x,c.y-3,1,3,'#2a2a30');R(c.x,c.y,2,1,'#b3202c')}
 {const o=GN-10;wallQuad('L',7.55+o,7.8+o,3,13,'#c8202e');wallQuad('L',7.6+o,7.68+o,4,12,'#ff6a6a');wallQuad('L',7.55+o,7.8+o,13,14,'#2a2a30')}
 // windows on the right wall, a door on the left
 for(const a of[GN-2.1]){const WG={day:['#8fcbf0','#c9ecff'],eve:['#f0a070','#ffc890'],night:['#1c2458','#2a3470']}[tm];wallQuad('R',a-1.3,a+1.3,24,56,'#2a2a30');wallQuad('R',a-1.2,a+1.2,26,54,WG[0]);wallQuad('R',a-1.2,a,40,54,WG[1]);wallQuad('R',a-.05,a+.05,26,54,'#2a2a30');wallQuad('R',a-1.2,a+1.2,39.5,40.5,'#2a2a30')}
 {const o=GN-10;wallQuad('L',8.2+o,9.6+o,0,42,'#3a2a22');wallQuad('L',8.3+o,9.5+o,0,40,'#7a5236');R(Math.round(IP(0,8.5+o,20).x),Math.round(IP(0,8.5+o,20).y),2,2,'#e8b830')}
 // floor
 const fl=gm.floor,F={rubber:['#3a3d48','#363944'],wood:['#b07a4a','#9a6a3e'],concrete:['#8a8a90','#808087'],mat:['#2f5fb8','#2a54a2'],check:['#e9e2d0','#2c2c38']}[fl]||['#3a3d48','#363944'];
 if(!floorPaint(g,gm,fl))for(let i=0;i<GN;i++)for(let j=0;j<GN;j++){const c=fl==='wood'?((j%2)?F[0]:F[1]):fl==='rubber'||fl==='concrete'?F[(i*7+j*3)%5===0?1:0]:(((i+j)%2)?F[0]:F[1]);ipoly([IP(i,j),IP(i+1,j),IP(i+1,j+1),IP(i,j+1)],c)}
 if(fl==='wood')for(let j=0;j<=GN;j++)pline(g,IP(0,j),IP(GN,j),1,'#7c5230');
 if(fl==='rubber'){g.fillStyle='rgba(255,255,255,.07)';for(let k=0;k<420;k++){const p=IP((k*37%100)/10,(k*53%100)/10);g.fillRect(Math.round(p.x),Math.round(p.y),1,1)}}
 if(fl==='concrete'){g.fillStyle='rgba(0,0,0,.14)';for(let k=0;k<300;k++){const p=IP((k*29%100)/10,(k*71%100)/10);g.fillRect(Math.round(p.x),Math.round(p.y),1,1)}}
 {g.fillStyle='rgba(255,255,255,.06)';for(let a=0;a<=GN;a+=2){pline(g,IP(a,0),IP(a,GN),1,'rgba(0,0,0,.12)');pline(g,IP(0,a),IP(GN,a),1,'rgba(0,0,0,.12)')}
  for(const[a,b,c2,d]of[[6.2,1.2,9.4,1.2],[9.4,1.2,9.4,3.6],[9.4,3.6,6.2,3.6],[6.2,3.6,6.2,1.2]])pline(g,IP(a,b),IP(c2,d),1,'#e8c547');for(let k=0;k<4;k++)pline(g,IP(6.6+k*.8,1.2),IP(6.6+k*.8,3.6),1,'rgba(232,197,71,.7)');
  ipoly([IP(6.6,0,26),IP(9.2,0,26),IP(9.6,4.2,0),IP(6.9,4.6,0)],'rgba(255,244,210,.10)')}
 ipoly([IP(0,GN),IP(GN,GN),IP(GN,GN,-7),IP(0,GN,-7)],'#2a2230');ipoly([IP(GN,0),IP(GN,GN),IP(GN,GN,-7),IP(GN,0,-7)],'#1f1a26');
 const t0=IP(0,0,RWH),tl=IP(0,GN,RWH),tr=IP(GN,0,RWH);pline(g,t0,tl,2,'#ffffff');pline(g,t0,tr,2,'#ffffff');
 const b1=IP(0,GN,0),b2=IP(GN,0,0);g.fillStyle='#ffffff';g.fillRect(Math.round(tl.x)-2,Math.round(tl.y),3,Math.round(b1.y-tl.y));g.fillRect(Math.round(tr.x),Math.round(tr.y),3,Math.round(b2.y-tr.y))}
/* item art: each draws around its footprint (i,j)..(i+w,j+d) */
const GDRAW={
 ring(it,i,j){const lv=+it.id.slice(-1),sk=['#3a3a44','#7a1a22','#1a2a6a'][lv-1],cv=['#d9d4c4','#e9e6dc','#f2efe6'][lv-1],pad=[['#c8202e','#2a62d4','#d8d6e0'],['#d7263d','#2f6fdf','#ffffff'],['#e8b830','#e8b830','#e8b830']][lv-1];
  ibox(i,j,4,4,0,9,sk);ipoly([IP(i+.15,j+.15,9),IP(i+3.85,j+.15,9),IP(i+3.85,j+3.85,9),IP(i+.15,j+3.85,9)],cv);
  if(lv>1){const c=IP(i+2,j+2,9);ell(c.x,c.y,18,9,lv===3?'#e8b830':'#d7263d');ell(c.x,c.y,13,6.5,cv);R(c.x-6,c.y-1,12,2,lv===3?'#1a2a6a':'#2a2a30')}
  if(lv===3){ipoly([IP(i,j+4,0),IP(i+4,j+4,0),IP(i+4,j+4,3),IP(i,j+4,3)],'#e8b830')}
  const P=[[i+.2,j+.2,pad[0]],[i+3.8,j+.2,pad[1]],[i+3.8,j+3.8,pad[2]],[i+.2,j+3.8,pad[2]]];
  const post=([a,b,c])=>{const p=IP(a,b,9);R(p.x-1.5,p.y-30,3,30,'#5a5a66');R(p.x-2.5,p.y-28,5,22,c);R(p.x-2.5,p.y-28,2,22,'rgba(255,255,255,.3)')};
  const rope=(p0,p1)=>{for(const h of[16,23,30]){const a=IP(p0[0],p0[1],h),b=IP(p1[0],p1[1],h);pline(g0(),a,b,1,lv===3?'#f2efe6':'#d7263d')}};
  post(P[0]);rope(P[0],P[1]);rope(P[0],P[3]);post(P[1]);post(P[3]);rope(P[1],P[2]);rope(P[3],P[2]);post(P[2])},
 bags(it,i,j,sw=0){if(it.id.startsWith('sb')){const c=ramp(it.c);ibox(i+.35,j+.35,.3,.3,0,4,'#3a3a44');const p=IP(i+.5,j+.5,4);R(p.x-1,p.y-40,2,40,'#5a5a66');ibox(i+.15,j+.15,.7,.7,40,4,'#5a3a2a');const q=IP(i+.5,j+.5,40);
   if(it.id==='sb3'){for(const dx of[-5,5]){R(q.x+dx,q.y,1,6,'#2a2a30');ell(q.x+dx,q.y+10,3.5,4,c[2])}}else{R(q.x,q.y,1,4,'#2a2a30');ell(q.x,q.y+9+sw*.5,4.5,5.5,c[2]);ell(q.x-1.5,q.y+7,1.6,2,c[3])}return}
  const c=ramp(it.c||'#7a5a3a');ibox(i+.05,j+.05,.12,.12,0,64,'#3a3a44');ibox(i+.05,j+.05,.12,.9,62,3,'#3a3a44');const top=IP(i+.55,j+.55,62),bx=top.x+sw,by=top.y+8;
  R(top.x,top.y,1,8,'#2a2a30');R(bx-7,by,14,34,c[1]);R(bx-7,by,9,34,c[2]);R(bx-5,by+2,3,30,c[3]);ell(bx,by,7,2.5,c[3]);ell(bx,by+34,7,2.5,c[0]);R(bx-7,by+6,14,2,c[0]);R(bx-7,by+26,14,2,c[0])},
 cardio(it,i,j){if(it.id==='jr'){for(let k=0;k<3;k++){const p=IP(i+.5,j+.5);ell(p.x,p.y-k*1.5,7-k,3.4-k*.5,k%2?'#d7263d':'#ff5a5a')}return}
  if(it.id==='tm'){ibox(i+.1,j+.15,1.8,.7,0,5,'#3a3a44');ibox(i+.15,j+.2,1.6,.55,5,1,'#222228');ibox(i+1.75,j+.15,.1,.1,0,30,'#5a5a66');ibox(i+1.75,j+.75,.1,.1,0,30,'#5a5a66');ibox(i+1.65,j+.1,.3,.8,28,6,'#2f6fdf');return}
  ibox(i+.1,j+.3,.8,.4,0,4,'#3a3a44');ibox(i+.4,j+.42,.15,.15,4,18,'#5a5a66');ibox(i+.25,j+.35,.4,.3,22,3,'#2a2a30');const w=IP(i+.85,j+.5,12);ell(w.x,w.y,8,8,'#d7263d');ell(w.x,w.y,5,5,'#2a2a30');ibox(i+.8,j+.3,.1,.4,18,14,'#5a5a66')},
 strength(it,i,j){if(it.id==='mb'){for(const[a,b,c]of[[.3,.3,'#2f6fdf'],[.7,.5,'#d7263d'],[.35,.75,'#3a3a44']]){const p=IP(i+a,j+b,5);ell(p.x,p.y,5,5,c);ell(p.x-1.5,p.y-1.5,1.6,1.6,'rgba(255,255,255,.5)')}return}
  if(it.id==='neck'){ibox(i+.1,j+.2,.8,.6,0,8,'#3a3a44');ibox(i+.15,j+.25,.7,.5,8,3,'#b3262e');ibox(i+.8,j+.2,.12,.12,0,34,'#5a5a66');ibox(i+.5,j+.15,.45,.08,32,3,'#5a5a66');return}
  for(const[a,b]of[[.2,.2],[1.7,.2],[.2,1.7],[1.7,1.7]])ibox(i+a,j+b,.1,.1,0,46,'#5a5a66');ibox(i+.2,j+.2,1.6,1.6,44,2,'#4a4a55');
  const a=IP(i+.1,j+1,26),b=IP(i+1.9,j+1,26);pline(g0(),a,b,2,'#c9c9d2');for(const p of[a,b]){ell(p.x,p.y,3,7,'#2a2a30');ell(p.x,p.y,1.5,4,'#55555f')}ibox(i+.5,j+.8,1,.4,0,8,'#b3262e')},
 recovery(it,i,j){const id=it.id;if(id==='mat'){ibox(i+.1,j+.1,1.8,.8,0,2,'#5a7a5a');ibox(i+.15,j+.15,.4,.7,2,3,'#e9e2d0');return}
  if(id==='couch'){ibox(i+.1,j+.1,.8,1.8,0,10,'#7a3fd0');ibox(i+.1,j+.1,.25,1.8,10,12,'#6a35b8');ibox(i+.1,j+.1,.8,.22,10,6,'#6a35b8');ibox(i+.1,j+1.68,.8,.22,10,6,'#6a35b8');return}
  if(id==='bed'){ibox(i+.05,j+.05,.9,1.9,0,9,'#e9e2d0');ibox(i+.05,j+.05,.9,1.9,9,3,'#2f6fdf');ibox(i+.1,j+.1,.35,1.8,12,3,'#ffffff');return}
  if(id==='cooler'){ibox(i+.2,j+.25,.6,.5,0,10,'#2f6fdf');ibox(i+.2,j+.25,.6,.5,10,3,'#ffffff');return}
  if(id==='ice'){ibox(i+.1,j+.1,.8,1.8,0,12,'#c9c9d2');ibox(i+.16,j+.16,.68,1.68,10,2.5,'#8fd4f5');return}
  ibox(i+.15,j+.15,.7,.7,0,30,'#e9e2d0');const p=IP(i+.15,j+.85,0);R(p.x+3,p.y-24,1,8,'#5a5a66')},
 media(it,i,j){const w=it.w;ibox(i+.1,j+.25,w-.2,.5,0,8,'#5a3a2a');
  if(it.id==='crt'){ibox(i+.2,j+.3,.6,.45,8,16,'#3a3a44');ipoly([IP(i+.27,j+.75,10),IP(i+.73,j+.75,10),IP(i+.73,j+.75,22),IP(i+.27,j+.75,22)],'#3fae6a');return}
  ibox(i+.1,j+.4,w-.2,.12,10,22,'#1a1a20');const st=it.id==='studio';ipoly([IP(i+.15,j+.52,12),IP(i+w-.15,j+.52,12),IP(i+w-.15,j+.52,30),IP(i+.15,j+.52,30)],st?'#7a3fd0':'#2f6fdf');ipoly([IP(i+.15,j+.52,22),IP(i+w/2,j+.52,22),IP(i+w/2,j+.52,30),IP(i+.15,j+.52,30)],st?'#a876f0':'#5aa0ff');
  if(st){const p=IP(i+w-.1,j+.85,0);R(p.x,p.y-26,1,26,'#2a2a30');ell(p.x,p.y-28,3,4,'#3a3a44')}},
 lights(it,i,j){LIGHTX[it.id]&&LIGHTX[it.id](it,i,j)},
 decor(it,i,j){const id=it.id;if(DECX[id])return DECX[id](it,i,j);if(it.rug&&RUGX[id]){RUGX[id](it,i,j,it.w,it.d);return}if(it.rug){const c=ramp(it.c),w=it.w;ipoly([IP(i+.05,j+.05),IP(i+w-.05,j+.05),IP(i+w-.05,j+w-.05),IP(i+.05,j+w-.05)],c[2]);ipoly([IP(i+.2,j+.2),IP(i+w-.2,j+.2),IP(i+w-.2,j+w-.2),IP(i+.2,j+w-.2)],c[3]);
   if(id==='r_logo'){const p=IP(i+w/2,j+w/2);ell(p.x,p.y,14,7,'#e8b830');ell(p.x,p.y,10,5,c[3]);R(p.x-5,p.y-1,10,2,'#e8b830')}return}
  if(id==='plant'){ibox(i+.3,j+.3,.4,.4,0,8,'#c07a3a');const p=IP(i+.5,j+.5,8);for(const[a,b,r]of[[0,-10,6],[-5,-6,5],[5,-6,5],[0,-16,4]])ell(p.x+a,p.y+b,r,r*.8,'#3fae6a');ell(p.x-2,p.y-13,2,1.6,'#6fd08a');return}
  if(id==='lamp'){ibox(i+.38,j+.38,.24,.24,0,2,'#3a3a44');const p=IP(i+.5,j+.5,2);R(p.x,p.y-34,1,34,'#3a3a44');ell(p.x,p.y-36,6,3,'#f6d36a');R(p.x-6,p.y-36,12,5,'#f6c23e');return}
  if(id==='bench'){ibox(i+.1,j+.3,1.8,.4,0,9,'#7a5236');ibox(i+.1,j+.3,1.8,.4,9,2,'#9a6a46');return}
  ibox(i+.25,j+.3,.5,.4,0,26,'#2a2a30');const p=IP(i+.25,j+.7,0);ell(p.x+4,p.y-18,3,3,'#55555f');ell(p.x+4,p.y-8,4,4,'#55555f')},
 wall(it,wl,a){const h=it.h,ww=it.ww,id=it.id,Q=(a0,a1,h0,h1,c)=>wallQuad(wl,a0,a1,h0,h1,c),P=(aa,hh)=>wl==='L'?IP(0,aa,hh):IP(aa,0,hh);if(WALLX[id])return WALLX[id](it,wl,a,h,Q,P);
  if(id==='mirror'){Q(a-ww/2,a+ww/2,h-16,h+16,'#5a5a66');Q(a-ww/2+.08,a+ww/2-.08,h-14,h+14,'#bfe3f2');Q(a-.4,a-.15,h-10,h+8,'#e8f7ff');return}
  if(id==='clock'){const p=P(a,h);ell(p.x,p.y,6,6,'#2a2a30');ell(p.x,p.y,4.5,4.5,'#ffffff');R(p.x,p.y-3,1,3,'#d7263d');R(p.x,p.y,3,1,'#2a2a30');return}
  if(id==='shelf'||id==='case'){if(id==='case'){Q(a-ww/2,a+ww/2,h-4,h+24,'#5a3a2a');Q(a-ww/2+.1,a+ww/2-.1,h-2,h+22,'#cfe8f5')}else Q(a-ww/2,a+ww/2,h-2,h+1,'#5a3a2a');
   const md=C&&C.am?C.am.medals:[],n=Math.min(6,md.length+(C&&C.pro&&C.pro.w>=10?1:0));for(let k=0;k<Math.max(1,n);k++){const p=P(a-ww/2+.35+k*.3,h+1);if(!n){R(p.x-1,p.y-4,2,4,'#9a9aa2');continue}
    const m=md[k],col=m?({gold:'#e8b830',silver:'#c9c9d2',bronze:'#c07a3a'})[m.type]:'#e8b830';ell(p.x,p.y-5,2.5,3,col);R(p.x-1,p.y-3,2,3,'#5a3a2a')}return}
  const c=it.c;Q(a-ww/2,a+ww/2,h-14,h+14,'#f2efe8');Q(a-ww/2+.1,a+ww/2-.1,h-12,h+12,c);const p=P(a,h+2);
  if(id==='p_gloves'){ell(p.x-3,p.y,4,4,'#ffffff');ell(p.x+3,p.y+2,4,4,'#ffffff')}else if(id==='p_night'){R(p.x-6,p.y-6,12,3,'#ffffff');R(p.x-4,p.y,8,2,'#e8b830');R(p.x-5,p.y+4,10,2,'#ffffff')}
  else if(id==='p_belt'){R(p.x-7,p.y-1,14,4,'#2a2a30');ell(p.x,p.y+1,3.5,3.5,'#fff3b0')}else{R(p.x-10,p.y-4,20,2,'#ffffff');R(p.x-8,p.y+1,16,2,'#ffffff')}}};
const GSPR=new Map();
function gSprite(x,ghost){const it=gItem(x.id),fr=it.cat==='bags'?(Math.round(Math.sin((FT.t||0)/14)*1.4)+1):0,key=x.id+'|'+(x.wl?x.wl+x.a:x.i+','+x.j)+'|'+fr+'|'+GN+(x.r?'r':'')+(it.win?gymR().time:'');
 let c=GSPR.get(key);if(c)return c;if(GSPR.size>140)GSPR.clear();c=document.createElement('canvas');c.width=GW;c.height=GH;const g=sprCtx(c);setView(g,1,0,0);RG=g;
 if(it.wall)GDRAW.wall(it,x.wl,x.a);else if(x.r){const t=document.createElement('canvas');t.width=GW;t.height=GH;const tg=sprCtx(t);setView(tg,1,0,0);RG=tg;GDRAW[it.cat](it,x.j,x.i,fr);setView(g,1,0,0);RG=g;g.save();g.setTransform(-1,0,0,1,2*ROX,0);g.drawImage(t,0,0);g.restore()}else GDRAW[it.cat](it,x.i,x.j,fr);finishSprite(c,false);c._d=null;GSPR.set(key,c);return c}
function gHit(c,x,y){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=GW||y>=GH)return false;if(!c._d)c._d=c.getContext('2d').getImageData(0,0,GW,GH).data;return c._d[(y*GW+x)*4+3]>100}
const GBOX={};
function gymBoxer(L,f){const k=JSON.stringify(L)+f;if(GBOX[k])return GBOX[k];const c=document.createElement('canvas');c.width=70;c.height=76;const g=sprCtx(c);
 const e={state:f===2?'punch':'idle',guard:false,st:100,seed:1,walk:0,pn:f===2?{type:'jab',ph:'a',t:3,w:4,a:6,r:8}:null,x:0,z:31,d:{k:1,look:L}};setView(g,.36,35,70+(f===1?1:0));drawFrontFig(L,fpose(e),false,0);finishSprite(c,false);GBOX[k]=c;return c}
function gymBoxerB(L,f){const k='B'+JSON.stringify(L)+f;if(GBOX[k])return GBOX[k];const c=document.createElement('canvas');c.width=70;c.height=76;const g=sprCtx(c);
 const e={state:f===2?'punch':'idle',guard:false,st:100,seed:1,walk:0,pn:f===2?{type:'jab',ph:'a',t:3,w:4,a:6,r:8,side:0}:null,x:0,z:31,dir:1,d:{k:1,look:L}};let P;try{P=bpose(e,e)}catch(err){P=bpose({...e,state:'idle',pn:null},e)}
 setView(g,.36,35,72);drawBackFig(L,P);finishSprite(c,false);GBOX[k]=c;return c}
function gymMembers(){const its=gPlaced().filter(x=>x.i!=null),out=[],R2=RNG;RNG=seeded(hashS(C.name+'gym'));const looks=[0,1,2,3,4].map(()=>({...randLook(),stance:'orth'}));RNG=R2;
 const ring=its.find(x=>x.id.startsWith('ring'));
 if(ring){const d=ring.i+ring.j+4.01;looks[0].hg='#2a62d4';looks[1].hg='#c8202e';out.push({k:'f',L:looks[0],a:ring.i+1.65,b:ring.j+1.8,h:9,d,sp:1},{k:'b',L:looks[1],a:ring.i+2.45,b:ring.j+2.2,h:9,d:d+.001,sp:1});
  const ca=ring.i-.45,cb=ring.j+3.4;if(ca>.3)out.push({k:'c',L:COACH,a:ca,b:cb,h:0,d:ca+cb})}
 const sp=boxerSpot();let n=2;
 for(const x of its){if(n>4)break;const id=x.id;if(id==='jr'){out.push({k:'j',L:looks[n++],a:x.i+.5,b:x.j+.9,h:0,d:x.i+x.j+1});continue}
  if(id.startsWith('sb')||(id.startsWith('bag')&&!(Math.abs(x.i+1.4-sp.a)<.01&&Math.abs(x.j+1.6-sp.b)<.01))){const a=x.i+1.35,b=x.j+1.5;if(a<GN&&b<GN)out.push({k:'p',L:looks[n++],a,b,h:0,d:a+b-.2})}}
 return out}
function drawMember(g,m,t){let a=m.a,b=m.b,y=0,f=Math.floor((t+m.a*37)/22)%2;
 if(m.sp){const w=Math.sin(t/34+(m.k==='b'?1:0))*.18;a+=w;b-=w;f=(t+(m.k==='b'?17:0))%46>38?2:f}
 if(m.k==='j'){y=-Math.abs(Math.sin(t/7))*4;f=0}if(m.k==='p')f=(t+Math.round(m.a*13))%40>32?2:f;if(m.k==='c')f=0;
 const p=IP(a,b,m.h),c=tinted(m.k==='b'?gymBoxerB(m.L,f):gymBoxer(m.L,f));g.fillStyle='rgba(0,0,0,.25)';g.fillRect(Math.round(p.x)-7,Math.round(p.y)-1,14,3);
 if(m.k==='j'){const q=Math.sin(t/7);g.fillStyle='#d7263d';for(let k=0;k<14;k++){const an=k/14*Math.PI;g.fillRect(Math.round(p.x-11+k*1.6),Math.round(p.y-36+y+(q>0?-1:1)*Math.sin(an)*30*Math.abs(q)+30*(q>0?1:0)*0),1,1)}}
 g.drawImage(c,Math.round(p.x-35),Math.round(p.y-70+y))}
function boxerSpot(){const its=gPlaced().filter(x=>x.i!=null);const bag=its.find(x=>x.id.startsWith('bag'));const cands=bag?[[bag.i+1.4,bag.j+1.6],[bag.i+1.5,bag.j+.5],[bag.i-.4,bag.j+1.5]]:[[4.2,6.8],[2,8],[8,7]];
 for(const[a,b]of cands){const ti=Math.floor(a),tj=Math.floor(b);if(ti<0||tj<0||ti>=GN||tj>=GN)continue;if(!its.some(y=>{const it=gItem(y.id);if(it.rug)return false;const f=fp(y);return ti>=y.i&&ti<y.i+f.w&&tj>=y.j&&tj<y.j+f.d}))return{a,b,bag:!!bag}}return{a:cands[0][0],b:cands[0][1],bag:!!bag}}
const HOMESV={v:null,t:-1,get(){if(G.scr!=='home')return null;if(this.t!==G.rn){this.t=G.rn;this.v=load('jb2_career')}return this.v}};
function drawGym(cv){const gm=gymR(),g=cv.getContext('2d');g.imageSmoothingEnabled=false;const nobg=!!cv.closest('.gzoom');if(nobg)g.clearRect(0,0,GW,GH);
 const sk=(nobg?'n|':'b|'+(gm.bg||'')+'|')+'gs|'+gm.wall+'|'+gm.floor+'|'+GN+'|'+(gm.pat||'')+'|'+(gm.time||'');if(GSPR._sk!==sk){const c=document.createElement('canvas');c.width=GW;c.height=GH;gymShell(c.getContext('2d'),gm,nobg);GSPR._shell=c;GSPR._sk=sk}
 GTM=gm.time||'day';g.drawImage(tinted(GSPR._shell),0,0);const t=FT.t||0,dr=G.gdrag,sel=G.gsel;
 // footprint highlight while building
 if(G.build){g.fillStyle='rgba(255,255,255,.05)';setView(g,1,0,0);for(let i=0;i<GN;i++)for(let j=0;j<GN;j++){if((i+j)%2)continue;ipoly([IP(i,j),IP(i+1,j),IP(i+1,j+1),IP(i,j+1)],'rgba(255,255,255,.05)')}}
 const L=[];for(const x of gPlaced()){if(dr&&dr.u===x.u)continue;const it=gItem(x.id);L.push({x,d:it.wall?-100:it.rug?-50+(x.i+x.j)*.01:x.i+x.j+(fp(x).w+fp(x).d)*.5})}
 const sp=boxerSpot();L.push({box:1,d:sp.a+sp.b-.2});for(const m of gymMembers())L.push({npc:m,d:m.d});L.sort((p,q)=>p.d-q.d);G.glayers=L;
 for(const l of L){if(l.npc){drawMember(g,l.npc,t);continue}if(l.box){const f=sp.bag&&(t%70)>58?2:(Math.floor(t/22)%2),c=tinted(gymBoxer(myLook(),f)),p=IP(sp.a,sp.b);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(Math.round(p.x)-8,Math.round(p.y)-1,16,3);g.drawImage(c,Math.round(p.x-35),Math.round(p.y-70));continue}
  const c=gSprite(l.x);g.drawImage(gItem(l.x.id).emit?c:tinted(c),0,0);if(G.build&&sel===l.x.u){setView(g,1,0,0);outlineSel(g,l.x,'#f6c23e')}}
 gymLight(g,gm,L,t);
 if(dr){const x={...gymR().items.find(y=>y.u===dr.u),...dr.pos},ok=dr.ok;setView(g,1,0,0);if(x.i!=null){const f=fp(x);ipoly([IP(x.i,x.j),IP(x.i+f.w,x.j),IP(x.i+f.w,x.j+f.d),IP(x.i,x.j+f.d)],ok?'rgba(80,220,120,.45)':'rgba(255,70,70,.5)')}
  g.globalAlpha=.85;g.drawImage(gSprite(x),0,0);g.globalAlpha=1}}
function outlineSel(g,x,c){const it=gItem(x.id);if(it.wall){const P=(a,h)=>x.wl==='L'?IP(0,a,h):IP(a,0,h),ww=it.ww/2,a=P(x.a-ww,it.h-18),b=P(x.a+ww,it.h-18);pline(g,a,b,1,c);return}const f=fp(x);
 for(const[p,q]of[[IP(x.i,x.j),IP(x.i+f.w,x.j)],[IP(x.i+f.w,x.j),IP(x.i+f.w,x.j+f.d)],[IP(x.i+f.w,x.j+f.d),IP(x.i,x.j+f.d)],[IP(x.i,x.j+f.d),IP(x.i,x.j)]])pline(g,p,q,1,c)}
/* pointer: tap to select, drag to move */
function gymPt(cv,ev){const r=cv.getBoundingClientRect(),s=Math.min(r.width/GW,r.height/GH),ox=r.left+(r.width-GW*s)/2,oy=r.top+(r.height-GH*s)/2;return{x:(ev.clientX-ox)/s,y:(ev.clientY-oy)/s}}
const toTile=(x,y)=>{const u=(x-ROX)/RT,v=(y-ROY)/(RT/2);return{i:(u+v)/2,j:(v-u)/2}};
function gymPick(x,y){const L=(G.glayers||[]).slice().reverse();for(const l of L){if(l.box||l.npc)continue;if(gHit(gSprite(l.x),x,y))return l.x}return null}
function gymDown(cv,ev){if(!G.build)return false;const p=gymPt(cv,ev),hit=gymPick(p.x,p.y);if(!hit){if(G.gsel){G.gsel=null;render()}return true}
 G.gsel=hit.u;SFX.lift();const t=toTile(p.x,p.y);G.gdrag={u:hit.u,sx:p.x,sy:p.y,oi:hit.i!=null?t.i-hit.i:0,oj:hit.j!=null?t.j-hit.j:0,pos:hit.wl?{wl:hit.wl,a:hit.a}:{i:hit.i,j:hit.j},ok:true,moved:false,cv};
 try{cv.setPointerCapture(ev.pointerId)}catch(e){}return true}
function gymMove(ev){const d=G.gdrag;if(!d)return;const p=gymPt(d.cv,ev);if(!d.moved&&Math.hypot(p.x-d.sx,p.y-d.sy)<3)return;d.moved=true;const x=gymR().items.find(y=>y.u===d.u),it=gItem(x.id);
 if(it.wall){const wl=p.x<ROX?'L':'R',a=Math.round((wl==='L'?(ROX-p.x):(p.x-ROX))/RT*2)/2;d.pos={wl,a};d.ok=wallFits(x,wl,a,x.u)}
 else{const t=toTile(p.x,p.y),f=fp(x),st=f.w===1&&f.d===1&&!it.rug?2:1,i=Math.round((t.i-d.oi)*st)/st,j=Math.round((t.j-d.oj)*st)/st;d.pos={i,j};d.ok=fits(x,i,j,x.u)}}
function gymUp(){const d=G.gdrag;if(!d)return;G.gdrag=null;if(d.moved&&d.ok){gSnap();SFX.place();const x=gymR().items.find(y=>y.u===d.u);if(d.pos.wl){x.wl=d.pos.wl;x.a=d.pos.a}else{x.i=d.pos.i;x.j=d.pos.j}saveC()}render()}
addEventListener('pointermove',e=>{if(G.gdrag)gymMove(e)});addEventListener('pointerup',()=>{if(G.gdrag)gymUp()});addEventListener('pointercancel',()=>{if(G.gdrag){G.gdrag=null;render()}});

/* ----- career hub: your gym, full screen ----- */
SCR.hub=()=>{if(C.done)return SCR.legacy();gymR();if(G.bgp){G.gz=G.gz||{z:1,x:0,y:0};return`<div class="gscr photo">${bgCanvas()}<div class="gzoom" style="transform:translate(${G.gz.x}px,${G.gz.y}px) scale(${G.gz.z})"><canvas class="spr gymcv" width="${GW}" height="${GH}" data-who="gym"></canvas></div><div class="gzbtns"><button class="gzb" data-a="gzoom" data-v="in" aria-label="Zoom in">+</button><button class="gzb" data-a="gzoom" data-v="out" aria-label="Zoom out" ${G.gz.z<=GZMIN+.001?'disabled':''}>−</button></div>${bgAsk()}</div>`}if(G.photo){G.gz=G.gz||{z:1,x:0,y:0};const fl=(FILTERS.find(z=>z[0]===G.photo.f)||FILTERS[0])[2];return`${G.msg?msgHtml():''}<div class="gscr photo">${bgCanvas(fl)}<div class="gzoom" style="transform:translate(${G.gz.x}px,${G.gz.y}px) scale(${G.gz.z});filter:${fl||'none'}"><canvas class="spr gymcv" width="${GW}" height="${GH}" data-who="gym"></canvas></div><div class="gzbtns"><button class="gzb" data-a="gzoom" data-v="in">+</button><button class="gzb" data-a="gzoom" data-v="out" ${G.gz.z<=GZMIN+.001?'disabled':''}>−</button></div>${photoBar()}</div>`}if(!C.toured&&G.tour==null&&!G.build&&!G.phone)G.tour=0;const gm0=G.msg;G.msg=null;const r=myRank(),champ=C.phase==='pro'&&isChamp(C.world.divs[C.div],'YOU'),rec=C.phase==='am'?`${C.am.w}-${C.am.l}`:recStr(C.pro);
 const sel=G.build&&G.gsel?gymR().items.find(x=>x.u===G.gsel):null;
 G.gz=G.gz||{z:1,x:0,y:0};return`<div class="gscr${G.build?' build':''}">${bgCanvas()}<div class="gzoom" style="transform:translate(${G.gz.x}px,${G.gz.y}px) scale(${G.gz.z})"><canvas class="spr gymcv" width="${GW}" height="${GH}" data-who="gym"></canvas></div>
 <div class="gzbtns"><button class="gzb" data-a="gzoom" data-v="in" aria-label="Zoom in">+</button><button class="gzb" data-a="gzoom" data-v="out" aria-label="Zoom out" ${G.gz.z<=GZMIN+.001?'disabled':''}>−</button>${G.gz.z!==1?'<button class="gzb sm" data-a="gzoom" data-v="fit" aria-label="Fit">Fit</button>':''}<button class="gzb" data-a="photo" aria-label="Photo mode" title="Photo mode">📷</button><button class="gzb" data-a="radio" aria-label="Change the gym radio station" title="Gym radio: ${(RADIO.find(r=>r[0]===(SET.radio||'auto'))||RADIO[0])[1]}">📻</button></div>
 <div class="ghud"><div class="hleft"><button class="hmenu" data-a="home" aria-label="Save and go to the main menu" title="Save and go to the main menu"><span class="hmi"><i></i><i></i><i></i></span><b>Menu</b></button><div class="hcash ${C.money<0?'neg':''}"><span>Money</span><b>${money(C.money)}</b></div></div>
  <div class="hstat"><div><span>Fans</span><b>${fansTxt(C.fans)}</b></div><div><span>${C.phase==='am'?'Amateur':'Record'}</span><b>${rec}</b></div><div><span>${C.phase==='pro'?'Rank':'Medals'}</span><b class="${champ?'gold':''}">${C.phase==='pro'?(champ?'Champion':r>RMAX?'Unranked':'#'+r):C.am.medals.length}</b></div></div>
  <button class="hme" data-a="go" data-v="profile" aria-label="Open your profile">${av(myLook(),C.name)}<div><b>${esc(C.name)}</b><span>${esc(DIVS[C.div].n)} · Profile ›</span></div><div class="hovr"><b>${ovrStats(C.stats)}</b><span>OVR</span></div></button></div>
 ${gm0?`<div class="gmsg ${gm0.bad?'bad':''}">${gm0.t}</div>`:''}
 ${G.build?'':`<div class="gleft">${calWidget()}${G.gpanel?'':goalsCard()}</div>`}
 <div class="gsidebtn">${G.build?`<button class="gsb s1 ${G.gpanel==='shop'?'on':''}" data-a="gpanel" data-v="shop"><b>Shop</b></button>${(G.gundo||[]).length?'<button class="gsb s4" data-a="gundo"><b>↶ Undo</b></button>':''}<button class="gsb s3" data-a="gbuild"><b>Done</b></button>`
  :`<button class="gsb s2" data-a="gbuild"><b>Build</b><span>Move items</span></button><button class="gsb s5" data-a="go" data-v="trophy"><b>Trophies</b><span>Your room</span></button><button class="gsb s6" data-a="go" data-v="empire"><b>Empire</b><span>${C.emp&&Object.keys(C.emp).length?Object.keys(C.emp).length+' owned':'Spend big'}</span></button><button class="gsb s3" data-a="gpanel" data-v="shop"><b>Shop</b><span>${affordN()?`${affordN()} upgrade${affordN()>1?'s':''} you can afford`:'Buy gear'}</span>${affordN()?`<i class="gbadge">${affordN()}</i>`:''}</button>`}</div>
 ${G.build&&!G.gpanel?`<div class="ghint">${sel?'Drag to move it.':'Drag anything to move it. Tap an item for options.'}</div>`:''}
 ${sel?itemCard(sel):''}
 ${G.gpanel?`<div class="gdrawer">${G.gpanel==='shop'?shopPanel():G.gpanel==='phone'?phonePanel():fightPanel()}</div>`:''}
 <div class="gnav">
  <button class="nb n6 ${G.gpanel==='fight'?'on':''} ${fightNight()?'hot':''}" data-a="gpanel" data-v="fight"><img class="nbi" src="${pxIcon('nfight')}" alt=""><b>Fight</b><span>${fightNight()?'Fight night!':C.booked?wksTxt(C.booked.week-C.week):C.phase==='am'?'Tournaments':C.offers.length+' offers'}</span></button>
  <button class="nb n1" data-a="go" data-v="train"><img class="nbi" src="${pxIcon('ntrain')}" alt=""><b>Train</b><span>${C.inj?'Injured':`${C.ts||0}/${MAXS} this week`}</span></button>
  <button class="nb n2 ${C.fat<=0&&!C.inj?'off':''}" data-a="rest"><img class="nbi" src="${pxIcon('nrest')}" alt=""><b>Rest</b><span>${C.fat<=0&&!C.inj?'Fresh · no need':`Rest day · −${15+Math.round(restBonus()/2)} fatigue`}</span></button>
  <button class="nb n4" data-a="go" data-v="rank"><img class="nbi" src="${pxIcon('nrank')}" alt=""><b>Rankings</b><span>17 divisions · P4P</span></button></div>
 ${G.build||(G.gpanel&&!G.phone)?'':phoneUI()}${G.tour!=null?tourUI():''}${C.scen&&G.tour==null?scenUI():''}${!C.scen&&G.tour==null&&!G.build&&C.momQ&&C.momQ.length?momentUI():''}</div>`};
function fightPanel(){const W=C.world,res=(W.res||[]).slice(0,3);
 return`<div class="row sp"><h3 class="h3" style="margin:0">Your next fight</h3><button class="btn sm" data-a="gpanel" data-v="">Close</button></div>${C.booked?bookedCard():nextCard()}
 <div class="pnl"><div class="row sp"><h3 class="h3" style="margin:0">Around boxing</h3><button class="btn sm" data-a="go" data-v="world">See all</button></div><ul class="news" style="margin-top:.3em">${res.map(r=>`<li><span>${r.title?'<b class="gold">Title</b> · ':''}${esc(r.wn)} beat ${esc(r.ls)} (${r.m}) <span class="dim">· ${esc(DIVS[r.di].n)}</span></span></li>`).join('')||'<li><span class="dim">No results yet. Fights are being made.</span></li>'}</ul></div>
 <div class="pnl"><h3 class="h3">News</h3><ul class="news">${C.news.slice(0,4).map(n=>`<li><span>${esc(n.t)}</span></li>`).join('')}</ul></div>`}
const unread=()=>(C.inbox||[]).filter(m=>m.new).length,phoneBadge=()=>unread()+((C.social&&C.social.posts.filter(p=>!p.me&&p.u>(C.social.seen||0)).length)||0);
/* first visit: a short tour of the gym screen */
const TOUR=[['.hme',"This here's you. Tap your name anytime for your profile, your stats and your team."],['.hcash',"Your money. Gym fees cost ya. Fights, sponsors and that part-time job pay ya."],
 ['.gcal',"The date. Ya get four days a week to train or rest, then hit Next week."],['.n6',"Fight. Enter tournaments as an amateur, sign fights when ya turn pro."],['.nb[data-v=train]',"Train your power, speed, stamina and chin. Every session takes a day."],
 ['.nb[data-a=rest]',"Rest days bring your fatigue down. Tired fighters get hurt, kid."],['.phone',"Your phone. Messages, sponsors, social media, news, the calendar. All of it."],['.gsidebtn',"Build and Shop. Buy gear for your gym and set it up anywhere. Good gear means better trainin'."]];
function tourUI(){const k=G.tour,T=TOUR[k];if(k===0&&!SET.tutAsked)return`<div class="tourbg"></div><div class="tourhl" id="tourhl"></div><div class="tourtip coachtip" id="tourtip">${salLean()}<div class="ctop"><div><b class="gold">Coach Sal</b><p style="margin:.2em 0 .5em" data-say="${esc(TUT_OFFER)}">${esc(TUT_OFFER)}</p></div></div><div class="row"><button class="btn sm pri" data-a="tutStart" data-v="hub">Let’s go</button><button class="btn sm" data-a="tutSkip">Just the tour</button></div></div>`;return`<div class="tourbg"></div><div class="tourhl" id="tourhl"></div><div class="tourtip coachtip" id="tourtip">${salLean()}<div class="ctop"><div><p class="note" style="margin:0">${k+1} of ${TOUR.length} · <b class="gold">Coach Sal</b></p><p style="margin:.25em 0 .6em" data-say="${esc(T[1])}">${T[1]}</p></div></div><div class="row"><button class="btn sm pri" data-a="tourNext">${k+1<TOUR.length?'Next':'Let’s go'}</button>${k+1<TOUR.length?'<button class="btn sm" data-a="tourEnd">Skip tour</button>':''}</div></div>`}
function tourPos(){if(G.tour==null||G.scr!=='hub')return;coachPorts();{const sp=document.querySelector('#tourtip [data-say]'),key=G.tour+'|'+(sp&&sp.dataset.say);if(sp&&tourPos.said!==key){tourPos.said=key;coachSpeak(sp.dataset.say,true)}}const T=TOUR[G.tour],el=document.querySelector(T[0]),box=document.querySelector('.gscr'),hl=document.getElementById('tourhl'),tp=document.getElementById('tourtip');if(!el||!box||!hl||!tp)return;
 const r=el.getBoundingClientRect(),b=box.getBoundingClientRect(),x=r.left-b.left,y=r.top-b.top;Object.assign(hl.style,{left:x-5+'px',top:y-5+'px',width:r.width+10+'px',height:r.height+10+'px'});
 const sl=tp.querySelector('.salLean'),sw=sl?Math.max(0,sl.getBoundingClientRect().width-6):0,tw=tp.offsetWidth+sw,th=tp.offsetHeight,W=b.width,H=b.height,cx=(a,lo,hi)=>clamp(a,lo,Math.max(lo,hi));
 /* place the tip where it covers neither the thing it points at nor the other buttons */
 const obs=[...box.querySelectorAll('.gsidebtn,.gnav>*,.ghud>*,.gside>*,button')].filter(e=>e!==el&&!el.contains(e)&&!e.contains(el)&&!tp.contains(e)&&e.offsetParent).map(e=>{const q=e.getBoundingClientRect();return[q.left-b.left,q.top-b.top,q.right-b.left,q.bottom-b.top]}).filter(q=>q[2]-q[0]>2&&q[3]-q[1]>2);
 const tgt=[x-6,y-6,x+r.width+6,y+r.height+6],ov=(A,B)=>Math.max(0,Math.min(A[2],B[2])-Math.max(A[0],B[0]))*Math.max(0,Math.min(A[3],B[3])-Math.max(A[1],B[1]));
 const mx=x+r.width/2,my=y+r.height/2,c=[[mx-tw/2,y+r.height+14],[mx-tw/2,y-th-14],[x-tw-14,my-th/2],[x+r.width+14,my-th/2],[W/2-tw/2,y+r.height+14],[W/2-tw/2,y-th-14],[W/2-tw/2,H/2-th/2],[W*.3-tw/2,H/2-th/2],[W*.3-tw/2,H*.25-th/2],[W*.3-tw/2,H*.7-th/2]]
  .map(([a,d])=>[cx(a,8,W-tw-8),cx(d,8,H-th-8)]).map(([a,d],i)=>{const R=[a,d,a+tw,d+th];return{a,d,sc:ov(R,tgt)*50+obs.reduce((t,o)=>t+ov(R,o),0)+i}});
 c.sort((p,q)=>p.sc-q.sc);Object.assign(tp.style,{left:c[0].a+sw+'px',top:c[0].d+'px'})}
/* ================= weekly scenarios ================= */
/* After every sim, one situation pops up. Each choice has costs and payoffs: fans (f flat, fp share of current fans),
   money (m), fatigue (t), training days used this week (d, 4 = the whole week), stats (s), injury risk (i).
   g = a gamble: {p: chance it goes well, w: effects if it does, l: effects if not}. Text: {N} you, {R} a rival,
   {T} a town, {O} your next opponent, {B} a brand. */
const PRO=c=>c.phase==='pro',AM=c=>c.phase==='am',FANS=n=>c=>(c.fans||0)>=n,BOOK=c=>!!c.booked&&c.booked.o.kind!=='am',CHAMP=c=>c.phase==='pro'&&isChamp(c.world.divs[c.div],'YOU');
const SCEN=[
// media & content
['stream','A streamer wants you','{B}Live, a big gaming streamer, wants you on stream for a full day of games and sparring talk.',FANS(300),[{l:'Do the stream',f:150,fp:.05,d:4,o:'Chat loved you. New followers poured in, but you lost the week of training.'},{l:'Do one hour',f:50,fp:.015,d:1,o:'A quick appearance. Some new fans.'},{l:'Decline',o:'You stay locked in on training.'}]],
['podcast','Podcast invite','The "Ringside Rant" podcast wants a two-hour sit-down about your journey.',FANS(500),[{l:'Go on the show',f:80,fp:.03,d:1,o:'Great conversation. Clips are going around.'},{l:'Pass',o:'Maybe next time.'}]],
['tiktok','Viral challenge','A trend is going around: boxers doing the "one-inch punch" challenge. Your fans want to see you try it.',c=>true,[{l:'Film it',g:{p:.6,w:{f:120,fp:.04,o:'It went viral!'},l:{f:10,o:'It flopped. A few laughs, not many views.'}},d:1},{l:'Skip it',o:'Not your thing.'}]],
['docu','Documentary crew','A film crew wants to follow your fight camp for a short documentary.',FANS(5000),[{l:'Let them in',f:300,fp:.06,t:8,o:'Cameras everywhere. Exhausting, but fans love the inside look.'},{l:'Keep camp private',o:'You keep the circus out of the gym.'}]],
['radio','Morning radio','The {T} morning radio show wants you on live at 6 a.m.',c=>true,[{l:'Wake up early',f:40,fp:.01,t:4,o:'Bleary-eyed, but the hosts were fun.'},{l:'Sleep in',t:-5,o:'You stay rested.'}]],
['mag','Magazine shoot','"Fight Monthly" wants you for a photo shoot and cover story.',FANS(15000),[{l:'Do the shoot',f:400,fp:.05,m:300,d:1,o:'You look sharp on the cover.'},{l:'Decline',o:'You stay in the gym.'}]],
['gamecover','Video game cameo','A boxing video game wants to scan you as a playable fighter.',FANS(40000),[{l:'Sign the deal',m:4000,f:800,fp:.04,d:2,o:'You\'re in the game. Kids are playing as you.'},{l:'Not interested',o:'You pass.'}]],
['ad','TV commercial','{B} wants you for a 30-second TV commercial.',FANS(20000),[{l:'Film it',m:2500,f:300,d:2,o:'Easy money, and you look good on TV.'},{l:'Decline',o:'You keep your focus.'}]],
['talkshow','Late-night talk show','A late-night show wants you as a guest this week.',FANS(80000),[{l:'Go on',f:1500,fp:.05,d:1,t:5,o:'The host loved you. Huge exposure.'},{l:'Pass',o:'You stay home.'}]],
['vlog','Start a vlog?','Your cousin offers to film a weekly vlog of your training.',c=>!c.vlog,[{l:'Start the vlog',f:60,fp:.02,set:'vlog',o:'Episode one is up. It might grow over time.'},{l:'No thanks',o:'You keep things private.'}]],
['reaction','Reaction video','A big YouTuber made a video breaking down your last fight. Mostly positive.',c=>c.hist.length>0,[{l:'Comment and thank him',f:70,fp:.02,o:'He shouted you out back. More fans.'},{l:'Ignore it',o:'You let it be.'}]],
['ama','Fan Q&A','Fans keep asking questions. You could host an online Q&A tonight.',c=>true,[{l:'Host it',f:50,fp:.015,t:3,o:'Fans appreciated the honesty.'},{l:'Go to bed',t:-4,o:'Sleep wins.'}]],
['meme','You became a meme','A clip of you making a funny face mid-fight became a meme.',c=>c.hist.length>0,[{l:'Lean into it',f:100,fp:.03,o:'You posted it yourself. Fans love a good sport.'},{l:'Ask people to stop',fp:-.01,o:'Nobody stopped. A few people thought you were sensitive.'}]],
['fakeclip','Fake clip going around','A clip is going around that claims to show you getting dropped in sparring. It\'s not you.',FANS(1000),[{l:'Post the real sparring',f:80,d:1,o:'You set the record straight.'},{l:'Ignore it',fp:-.02,o:'Some people believed it.'}]],
// events & invites
['party','Party invite','A teammate is throwing a big party Saturday night.',c=>true,[{l:'Go all night',t:15,f:30,g:{p:.85,w:{o:'Fun night. You\'re wrecked the next day.'},l:{fp:-.02,o:'Someone posted a sloppy video of you.'}}},{l:'Stop by early',t:4,o:'You say hi and leave by ten.'},{l:'Stay home',o:'You rest up.'}]],
['gala','Charity gala','You\'re invited to a charity gala in {T}. Formal wear, rich donors.',FANS(3000),[{l:'Attend',m:-150,f:150,fp:.02,d:1,o:'You met some useful people and fans.'},{l:'Send a signed glove',m:-40,f:40,o:'A nice gesture.'},{l:'Skip it',o:'You stay home.'}]],
['ballgame','First pitch','The {T} baseball team wants you to throw the first pitch.',FANS(2000),[{l:'Throw it',f:120,fp:.02,d:1,g:{p:.7,w:{o:'Strike! The crowd went wild.'},l:{f:-40,o:'It bounced. The clip is embarrassing.'}}},{l:'Decline',o:'You pass.'}]],
['wedding','Wedding invite','Your childhood friend is getting married out of town.',c=>true,[{l:'Go to the wedding',d:3,t:-10,m:-200,o:'Beautiful day. You feel recharged.'},{l:'Send a gift',m:-120,o:'They understood.'}]],
['bday','Birthday dinner','Your family is planning a big birthday dinner for your mom.',c=>true,[{l:'Go',d:1,t:-6,o:'Good food, good people. You feel great.'},{l:'Skip for training',d:-1,o:'Mom is not happy with you.'}]],
['concert','Concert tickets','A friend has two free tickets to a sold-out concert tonight.',c=>true,[{l:'Go',t:6,o:'Great show. Late night.'},{l:'Pass',o:'Early to bed.'}]],
['ringside','Ringside seat','A promoter invites you ringside for a big title fight.',PRO,[{l:'Go and get seen',f:100,fp:.02,d:1,o:'Cameras caught you ringside. People are talking.'},{l:'Watch at home',o:'You study the fight on TV instead.',s:{chn:.5}}]],
['presser','Crash a press conference','{R} has a press conference in town. You could show up and stir things up.',PRO,[{l:'Crash it',g:{p:.65,w:{f:250,fp:.04,call:1,o:'Chaos! {R} wants to fight you now.'},l:{fp:-.02,m:-300,o:'Security walked you out and you were fined.'}}},{l:'Stay away',o:'You stay classy.'}]],
['fanmeet','Fan meet-up','Fans organized a meet-up at a {T} sports bar and asked you to come.',FANS(800),[{l:'Show up',f:90,fp:.02,t:4,o:'Photos, autographs, good vibes.'},{l:'Send a video message',f:25,o:'They cheered for the video.'}]],
['awards','Award nomination','You\'ve been nominated for "Prospect of the Year." The ceremony is this week.',FANS(10000),[{l:'Attend',d:1,g:{p:.4,w:{f:900,fp:.04,o:'You won!'},l:{f:150,o:'You didn\'t win, but you made the rounds.'}}},{l:'Skip it',o:'You stay home.'}]],
['parade','Hometown parade','{T} wants you to ride in its holiday parade.',FANS(2500),[{l:'Ride in it',f:150,fp:.02,d:1,o:'The whole town cheered for you.'},{l:'Decline',o:'Maybe next year.'}]],
// training opportunities
['elitecamp','Elite camp invite','A famous gym invites you to a three-day training camp with top pros.',c=>true,[{l:'Go to camp',m:-300,d:4,t:15,s:{pow:1,spd:1,sta:1},o:'Brutal, but you learned a lot.'},{l:'Stay home',o:'You keep your routine.'}]],
['sparchamp','Spar with a champion','A world champion needs sparring partners and calls your coach.',c=>true,[{l:'Spar him',d:2,t:12,i:.08,g:{p:.5,w:{s:{chn:1.5,spd:1},f:60,o:'You held your own. Word got around.'},l:{s:{chn:.5},t:8,o:'He beat you up, but you learned.'}}},{l:'Decline',o:'Not this time.'}]],
['altitude','Altitude camp','A mountain training camp has an opening for a week.',c=>c.money>=600,[{l:'Book it',m:-600,d:4,t:10,s:{sta:2.5},o:'Your lungs feel brand new.'},{l:'Too expensive',o:'You run hills at home.'}]],
['film','Film study session','A retired trainer offers to break down film with you.',c=>true,[{l:'Study film',d:1,s:{chn:.7,spd:.4},o:'You spotted habits you didn\'t know you had.'},{l:'No thanks',o:'You trust your eye.'}]],
['yoga','Yoga class','Your physio suggests a yoga class for flexibility.',c=>true,[{l:'Try it',d:1,t:-8,s:{spd:.4},o:'Stiff at first, but you feel loose.'},{l:'Skip it',o:'Not for you.'}]],
['swim','Swimming sessions','A local pool offers free lap swimming for athletes this week.',c=>true,[{l:'Swim laps',d:1,t:-4,s:{sta:.8},o:'Low impact cardio. Your body thanks you.'},{l:'Pass',o:'You stick to roadwork.'}]],
['oldtrainer','Old trainer calls','Your first trainer wants to work with you for a day like old times.',c=>true,[{l:'Train with him',d:1,s:{pow:.6,chn:.4},t:-3,o:'Back to basics. It felt good.'},{l:'Politely decline',o:'You thank him anyway.'}]],
['rivalgym','Visit a rival gym','A rival gym invites you to open sparring.',c=>true,[{l:'Go spar',d:1,t:10,i:.05,g:{p:.55,w:{s:{chn:.8},f:50,o:'You won the respect of their whole gym.'},l:{t:6,fp:-.01,o:'They put on a show at your expense.'}}},{l:'Stay home',o:'Not worth it.'}]],
['legend','Legend\'s advice','A retired legend saw you train and offers a private session.',FANS(1500),[{l:'Learn from him',d:1,s:{pow:.6,spd:.6,chn:.6},o:'He shared tricks you\'ll use forever.'},{l:'Too busy',o:'You missed out.'}]],
['sprintcoach','Track coach','A college sprint coach offers a speed clinic.',c=>true,[{l:'Join the clinic',d:2,t:8,s:{spd:1.5},o:'Your feet feel faster.'},{l:'Skip',o:'You pass.'}]],
['strength','Strength coach trial','A strength coach offers a free week.',c=>true,[{l:'Lift heavy',d:2,t:12,s:{pow:1.5},i:.04,o:'You feel stronger already.'},{l:'Pass',o:'You stick to boxing work.'}]],
['southpaws','Southpaw sparring','A slick southpaw is in town and needs rounds.',c=>true,[{l:'Get the rounds',d:1,t:7,s:{chn:.6,spd:.5},o:'Awkward angles, good learning.'},{l:'Skip',o:'You pass.'}]],
['heavybag','New heavy bag drill','Your coach found an old-school bag routine. It\'s brutal.',c=>true,[{l:'Grind it out',t:10,s:{pow:.8,sta:.5},o:'Your arms are jelly. Worth it.'},{l:'Normal day',o:'Same routine.'}]],
['meditate','Sports psychologist','A sports psychologist offers sessions on fight nerves.',c=>c.money>=200,[{l:'Book sessions',m:-200,d:1,t:-8,s:{chn:.6},o:'You feel calmer under pressure.'},{l:'No thanks',o:'You trust your nerves.'}]],
// temptations
['fastfood','Late-night craving','It\'s midnight and a burger place is still open.',c=>true,[{l:'Burger time',t:3,w:1,o:'Worth it. Your scale disagrees.'},{l:'Water and bed',o:'Discipline.'}]],
['gaming','Gaming marathon','Your friends want an all-night gaming session.',c=>true,[{l:'Play all night',t:12,o:'You won a lot. You\'re exhausted.'},{l:'One game, then bed',t:2,o:'Balance.'},{l:'Decline',o:'Sleep is training too.'}]],
['vacation','Beach trip','Friends are going to the beach for a week. They want you to come.',c=>!c.booked,[{l:'Go',d:4,t:-30,m:-400,w:2,o:'Sun, sand, rest. You\'re fresh but a little heavy.'},{l:'Stay and train',o:'Maybe after your next fight.'}]],
['casino','Casino night','A buddy wants you to come to the casino with him.',c=>c.money>=200,[{l:'Bet $200',m:-200,t:5,g:{p:.4,w:{m:600,o:'You hit big!'},l:{o:'House wins.'}}},{l:'Just watch',t:5,o:'Fun night.'},{l:'Pass',o:'You keep your money.'}]],
['sneakers','Limited sneakers drop','A rare sneaker drop is today. They cost $350.',c=>c.money>=350,[{l:'Buy them',m:-350,o:'Fresh kicks. Fans loved the fit pic.',f:70,t:-4},{l:'Pass',o:'Your wallet thanks you.'}]],
['car','Flashy car','A dealer offers you a sports car "deal": $2,000 down.',c=>c.money>=2000&&c.phase==='pro',[{l:'Buy it',m:-2000,f:150,o:'You look like a star. Fans love it.'},{l:'Not now',o:'You keep driving your old ride.'}]],
['club','VIP club night','A nightclub offers you a free VIP table to be seen there.',FANS(4000),[{l:'Go',t:15,f:120,g:{p:.8,w:{o:'Fun night, good photos.'},l:{fp:-.03,o:'A video of you arguing went viral. Not great.'}}},{l:'Decline',o:'You stay focused.'}]],
['cheat','Shady supplement','A guy at the gym offers a "miracle" supplement. Probably banned.',c=>true,[{l:'Report him',f:30,o:'The gym owner thanks you.'},{l:'Ignore it',o:'You stay clean.'}]],
['latenight','Can\'t sleep','You can\'t sleep before a big week. Phone is right there.',c=>true,[{l:'Scroll all night',t:8,o:'You\'re wired and tired.'},{l:'Read a book',t:-3,o:'You fall asleep eventually.'}]],
['cheatday','Cheat day','Your nutritionist says one cheat meal is fine.',c=>true,[{l:'Pizza night',t:-4,w:.8,o:'Mental reset.'},{l:'Stay strict',o:'Discipline pays.'}]],
// business
['merch','Merch line','A printer offers to make your first line of t-shirts.',FANS(500),[{l:'Make 200 shirts',m:-300,g:{p:.7,w:{m:900,f:80,o:'Sold out!'},l:{m:150,o:'Slow sales. You still have boxes of shirts.'}}},{l:'Not yet',o:'Maybe once you\'re bigger.'}]],
['signing','Autograph signing','A card shop will pay you to sign autographs for two hours.',FANS(1500),[{l:'Do it',m:400,f:60,d:1,o:'Long line. Your hand hurts.'},{l:'Pass',o:'You rest.'}]],
['dealer','Car dealership ad','A local car dealer wants you in a cheesy radio ad.',c=>true,[{l:'Record it',m:250,f:-10,o:'Your friends won\'t stop quoting it.'},{l:'Decline',o:'You have standards.'}]],
['shadysp','Shady sponsor','A betting app with a bad reputation offers $3,000 to wear their logo.',FANS(3000),[{l:'Take the money',m:3000,fp:-.06,o:'Easy money, but some fans are disappointed.'},{l:'Turn it down',f:60,o:'Fans respect that.'}]],
['clinicpay','Teach a class','A fitness studio wants you to teach a boxing class.',c=>true,[{l:'Teach it',m:200,d:1,f:30,o:'Fun class. Good pay.'},{l:'Pass',o:'You focus on yourself.'}]],
['nft','Digital collectible pitch','A startup pitches "digital trading cards" of your knockouts.',FANS(5000),[{l:'Sign up',g:{p:.35,w:{m:2500,o:'They actually sold!'},l:{fp:-.02,o:'Fans called it a cash grab.'}}},{l:'Hard pass',o:'You stay away.'}]],
['gymfranchise','Open a youth program','Your gym wants to start a youth boxing program with your name on it.',FANS(8000),[{l:'Put your name on it',m:-500,f:400,fp:.03,o:'The kids look up to you.'},{l:'Not now',o:'Maybe later.'}]],
['bookdeal','Book deal','A publisher wants your life story.',FANS(60000),[{l:'Sign',m:6000,d:2,o:'Big advance. Writing is harder than boxing.'},{l:'Later',o:'Your story isn\'t finished.'}]],
['restaurant','Restaurant investment','A friend wants you to invest $1,500 in his new restaurant.',c=>c.money>=1500,[{l:'Invest',m:-1500,g:{p:.5,w:{m:3500,o:'The place is packed. You doubled your money.'},l:{o:'It closed after three months.'}}},{l:'Decline',o:'You keep your money.'}]],
['local','Local business appearance','{B} wants you at their grand opening.',c=>true,[{l:'Show up',m:150,f:40,d:1,o:'Handshakes and photos.'},{l:'Decline',o:'You stay in the gym.'}]],
// drama & rivals
['trash','{R} talks trash','{R} called you "a hype job" on a podcast.',PRO,[{l:'Fire back online',f:150,fp:.03,call:1,o:'The internet loved the back and forth. {R} might want to fight.'},{l:'Stay quiet',s:{chn:.3},o:'You let your fists talk.'}]],
['beef','Online beef','Another fighter\'s fans are flooding your comments.',FANS(1000),[{l:'Clap back',g:{p:.6,w:{f:100,fp:.02,o:'You won the internet today.'},l:{fp:-.02,o:'It got ugly. You lost some fans.'}}},{l:'Mute and move on',o:'Peace.'}]],
['brawl','Gym challenge','A big guy at the gym challenges you to "real" sparring, no headgear.',c=>true,[{l:'Accept',t:10,i:.12,g:{p:.7,w:{f:80,s:{chn:.5},o:'You dropped him. Someone filmed it.'},l:{t:8,o:'Messy session. Not your finest.'}}},{l:'Walk away',o:'Smart.'}]],
['paparazzi','Photographer outside','A photographer follows you around town.',FANS(20000),[{l:'Pose for photos',f:150,o:'Good photos. Fans liked them.'},{l:'Avoid him',t:3,o:'Annoying day.'}]],
['rumor','Retirement rumor','A blog claims you\'re thinking about quitting.',FANS(2000),[{l:'Post a training video',f:80,d:1,o:'Rumor killed.'},{l:'Ignore it',fp:-.02,o:'Some fans got worried.'}]],
['excoach','Old coach criticism','A coach you left says you "won\'t go far" in an interview.',c=>true,[{l:'Respond politely',f:60,o:'Fans liked your class.'},{l:'Use it as fuel',s:{pow:.6},t:5,o:'Extra hard sessions this week.'}]],
['faceoff','Street face-off','You run into {R} at a mall. Cameras are rolling.',PRO,[{l:'Get in his face',f:200,fp:.03,call:1,o:'Epic face-off. Everyone wants the fight.'},{l:'Nod and walk away',f:30,o:'Respectful.'}]],
['oppvideo','{O} posts a video','{O} posted a video mocking your style.',BOOK,[{l:'Mock him back',f:120,fp:.02,o:'Fans are hyped for the fight.'},{l:'Study his video',s:{chn:.5,spd:.3},o:'You noticed something in his footwork.'}]],
['spy','Spy at camp','Someone from {O}\'s team was spotted filming your sparring.',BOOK,[{l:'Change your game plan',d:1,s:{chn:.5},o:'Let them study the old plan.'},{l:'Confront them',f:60,t:4,o:'Drama, but fans loved it.'}]],
['hater','Persistent hater','One account posts about you losing every single day.',FANS(1000),[{l:'Block',o:'Gone.'},{l:'Invite him to your next fight',f:120,fp:.02,o:'He showed up and became a fan. People loved the story.'}]],
// life & family
['emergency','Family emergency','Your brother\'s car broke down and he needs $500 to get to work.',c=>c.money>=500,[{l:'Help him',m:-500,t:-4,o:'Family first. You feel good about it.'},{l:'Lend half',m:-250,o:'He appreciated it.'},{l:'Say no',t:4,o:'It weighs on you.'}]],
['sick','Feeling sick','You woke up with a fever.',c=>true,[{l:'Rest it off',d:3,t:-10,o:'You stayed in bed. Fever\'s gone.'},{l:'Train through it',t:15,i:.1,o:'Not smart, but you got through.'}]],
['carbreak','Car trouble','Your car broke down on the way to the gym.',c=>true,[{l:'Fix it now',m:-350,o:'Back on the road.'},{l:'Run to the gym',s:{sta:.5},t:6,o:'Free roadwork.'}]],
['move','Moving apartments','Your landlord raised the rent. You could move somewhere cheaper.',c=>true,[{l:'Move',d:2,t:8,set:'cheap',o:'New place is smaller but saves money.',m:300},{l:'Pay the increase',m:-300,o:'You stay put.'}]],
['rent','Rent is due','Rent is due and money is tight.',c=>c.money<800,[{l:'Pick up extra shifts',m:300,d:2,t:6,o:'Rent paid.'},{l:'Ask family for help',m:200,o:'They helped out. You owe them dinner.'}]],
['puppy','Puppy for sale','A neighbor is giving away a puppy.',c=>!c.dog,[{l:'Adopt it',set:'dog',t:-5,m:-100,f:40,o:'Fans love your new training partner.'},{l:'Pass',o:'Not the right time.'}]],
['jury','Jury duty','You got a jury duty summons.',c=>true,[{l:'Serve',d:2,o:'Civic duty done.'},{l:'Request delay',m:-50,o:'Pushed back a few months.'}]],
['newborn','Friend had a baby','Your best friend had a baby and wants you to visit.',c=>true,[{l:'Visit',d:1,t:-5,o:'You held the baby like a glove. Cute.'},{l:'Send a gift',m:-60,o:'They loved it.'}]],
['school','Old school visit','Your old high school asks you to speak at an assembly.',c=>true,[{l:'Give a speech',f:80,d:1,o:'The kids lost their minds.'},{l:'Decline',o:'Maybe next semester.'}]],
['lost','Lost wallet','You lost your wallet at the gym.',c=>c.money>=100,[{l:'Search everywhere',d:1,g:{p:.6,w:{o:'Found it in the locker room.'},l:{m:-100,o:'Gone. You replace your cards.'}}},{l:'Cancel cards and move on',m:-60,o:'Annoying, but done.'}]],
['stolen','Gear stolen','Someone stole your bag with your gloves and wraps.',c=>true,[{l:'Buy new gear',m:-180,o:'Fresh gear.'},{l:'Borrow old gear',t:4,o:'Smelly, but it works.'}]],
['date','First date','You met someone at the coffee shop. They asked you out.',c=>true,[{l:'Go on the date',t:-6,d:1,o:'Great night. You\'re smiling all week.'},{l:'Too busy',o:'Boxing is your partner.'}]],
['homecook','Mom\'s cooking','Your mom offers to cook healthy meals for the whole week.',c=>true,[{l:'Accept',t:-8,w:-.6,o:'Best meal prep ever.'},{l:'Decline',o:'You cook for yourself.'}]],
['snow','Snowstorm','A snowstorm shut the roads. The gym is closed.',c=>true,[{l:'Train at home',d:1,s:{sta:.4},o:'Burpees in the living room.'},{l:'Rest',d:2,t:-10,o:'Forced rest. Your body needed it.'}]],
['power','Gym power outage','The gym lost power for the week.',c=>true,[{l:'Train in the park',s:{sta:.5},t:4,o:'Old-school outdoor training.'},{l:'Take days off',d:2,t:-10,o:'Rest week.'}]],
['heat','Heat wave','It\'s 105 degrees out. Training is brutal.',c=>true,[{l:'Train anyway',t:12,s:{sta:.8},o:'You sweated buckets.'},{l:'Train at night',t:4,o:'Smart.'}]],
// health
['tweak','Tweaked shoulder','Your shoulder feels off after a session.',c=>true,[{l:'See the physio',m:-120,t:-4,o:'Caught it early. You\'re fine.'},{l:'Push through',i:.25,o:'You hope it\'s nothing.'}]],
['dentist','Dentist appointment','Your mouthguard has been rubbing. The dentist can see you.',c=>true,[{l:'Go',m:-100,d:1,o:'New custom mouthguard.'},{l:'Skip it',t:3,o:'It\'s still rubbing.'}]],
['massage','Massage therapist','A sports massage therapist offers a discount.',c=>c.money>=150,[{l:'Book it',m:-150,t:-15,o:'You feel brand new.'},{l:'Skip',o:'Foam roller it is.'}]],
['icebath','Ice bath trend','Everyone is doing ice baths. Want to try?',c=>true,[{l:'Try it',t:-8,o:'Freezing, but your legs recovered.'},{l:'No way',o:'You value your warmth.'}]],
['sleep','Sleep study','A sports lab offers a free sleep study.',c=>true,[{l:'Do it',d:1,t:-10,o:'You learned to sleep better.'},{l:'Skip',o:'You sleep fine.'}]],
['eyes','Eye exam','The commission requires an eye exam before your license renews.',c=>true,[{l:'Go now',d:1,o:'20/20. Cleared.'},{l:'Put it off',m:-75,o:'Late fee.'}]],
['weightgain','Scale surprise','You\'re heavier than expected this week.',c=>true,[{l:'Extra cardio',t:8,w:-1.2,o:'Back on track.'},{l:'Deal with it later',o:'It can wait.'}]],
// boxing world
['promoterdinner','Promoter dinner','A big promoter wants to take you to dinner.',PRO,[{l:'Go',d:1,f:60,g:{p:.5,w:{m:800,o:'He fronted you a signing bonus as a show of good faith.'},l:{o:'Nice steak. Nothing more.'}}},{l:'Decline',o:'You stay independent.'}]],
['drugtest','Random drug test','The commission shows up at your door for a random test.',PRO,[{l:'Take the test',d:1,f:20,o:'Clean, as always.'}]],
['clinicref','Referee clinic','A referee clinic invites fighters to learn the rules.',c=>true,[{l:'Attend',d:1,s:{chn:.4},o:'You learned what refs look for.'},{l:'Skip',o:'You know the rules.'}]],
['ammentor','Mentor an amateur','A young amateur asks you to mentor him.',PRO,[{l:'Mentor him',d:1,f:80,o:'He\'s talented. Fans love the story.'},{l:'Too busy',o:'You focus on yourself.'}]],
['oldopp','Old opponent','A fighter you beat wants to train together.',c=>c.hist.some(h=>h.r==='W'),[{l:'Train together',d:1,s:{chn:.4,pow:.4},f:40,o:'Mutual respect. Good work.'},{l:'Decline',o:'You keep your distance.'}]],
['sparpaid','Paid sparring','A contender preparing for a title fight pays $400 for sparring rounds.',c=>true,[{l:'Take the work',m:400,d:2,t:12,i:.05,s:{chn:.5},o:'Tough rounds, good money.'},{l:'Pass',o:'You rest.'}]],
['ranking','Ranking committee','A ranking committee member is visiting gyms this week.',PRO,[{l:'Put on a show',t:8,f:80,o:'He left impressed.'},{l:'Train normally',o:'You do your thing.'}]],
['olympics','National team tryout','The national team is holding tryouts.',AM,[{l:'Try out',d:3,t:12,g:{p:.5,w:{f:250,s:{spd:1,chn:1},o:'You made the team for a training camp!'},l:{s:{spd:.4},o:'You didn\'t make it, but you learned a lot.'}}},{l:'Skip it',o:'You focus on tournaments.'}]],
['amclub','Club show','A local club show needs a last-minute exhibition bout.',AM,[{l:'Box the exhibition',t:10,f:50,s:{chn:.4},o:'Good rounds in front of a crowd.'},{l:'Pass',o:'You rest.'}]],
['champvisit','Kids want the champ','A hospital asks the champion to visit sick kids.',CHAMP,[{l:'Visit with the belt',f:500,fp:.03,d:1,t:-5,o:'The kids got to hold the belt. Unforgettable.'},{l:'Send signed photos',f:80,o:'They loved them.'}]],
['mandatory','Sanctioning fee','The sanctioning body sent the belt fee bill.',CHAMP,[{l:'Pay it',m:-1500,o:'Belt in good standing.'},{l:'Appeal the amount',g:{p:.5,w:{m:-500,o:'Fee reduced.'},l:{m:-1800,o:'Appeal failed, plus fees.'}}}]],
['interview','Post-fight interview','A news site wants your thoughts on the division.',FANS(1000),[{l:'Call out the champ',f:150,fp:.02,o:'Bold. Fans love it.'},{l:'Stay humble',f:50,o:'Respectful answers.'}]],
['scout','Promoter\'s scout','A scout from a big promotion is watching amateur tournaments.',AM,[{l:'Train extra hard',t:10,s:{pow:.5,spd:.5},o:'You\'re ready to impress.'},{l:'Stay relaxed',t:-4,o:'You stay calm.'}]],
['amstipend','Program stipend','Your amateur program offers a small stipend if you coach kids.',AM,[{l:'Coach the kids',m:250,d:1,f:30,o:'Rewarding work.'},{l:'Pass',o:'You focus on yourself.'}]],
['fightweek','Fight-week media day','It\'s media day before your fight.',BOOK,[{l:'Go all in',f:200,fp:.03,t:6,o:'Fans are hyped.'},{l:'Keep it short',t:-2,o:'You conserve energy.'}]],
['weighcut','Weight trouble','You\'re struggling to make weight this week.',BOOK,[{l:'Sauna sessions',t:10,w:-1.5,o:'Weight down, energy down.'},{l:'Strict diet',w:-.8,t:3,o:'Slow and steady.'}]],
['ticket','Sell tickets','Your promoter asks you to help sell tickets.',BOOK,[{l:'Hustle tickets',m:300,f:80,d:1,o:'Your section is packed.'},{l:'Leave it to them',o:'Not your job.'}]],
// luck
['found','Lucky find','You found a $50 bill on your morning run.',c=>true,[{l:'Keep it',m:50,o:'Lucky day.'},{l:'Turn it in',f:20,o:'Good karma.'}]],
['lottery','Scratch ticket','Your uncle gave you a scratch ticket.',c=>true,[{l:'Scratch it',g:{p:.15,w:{m:500,o:'$500 winner!'},l:{o:'Nothing. Classic.'}}},{l:'Give it back',o:'He scratched it himself and won $5.'}]],
['fanmail','Letter from a kid','A kid wrote you a letter saying you\'re his hero.',c=>true,[{l:'Write back',f:40,t:-3,o:'He posted your letter. Heartwarming.'},{l:'Pin it on the wall',t:-3,o:'You look at it every morning.'}]],
['upgrade','Gym equipment gift','A fan donated equipment to your gym.',FANS(1000),[{l:'Thank him publicly',f:60,o:'Great gesture all around.'},{l:'Sell it',m:300,fp:-.01,o:'Some fans noticed.'}]],
['rain','Rainy week','It rained all week. Roadwork was miserable.',c=>true,[{l:'Run in the rain',s:{sta:.5},t:5,o:'Rocky vibes.'},{l:'Treadmill',o:'Dry and boring.'}]],
['viral','Kindness caught on camera','Someone filmed you helping an old lady carry groceries.',c=>true,[{l:'Share it',f:100,fp:.03,o:'Wholesome content. Fans love you.'},{l:'Keep it quiet',f:40,o:'It went around anyway.'}]],
['hero','Stopped a robbery','You stopped a guy snatching a purse on the street.',c=>true,[{l:'Talk to the news',f:200,fp:.04,d:1,o:'Local hero!'},{l:'Avoid cameras',f:50,o:'People found out anyway.'}]],
['doglost','Lost dog','A lost dog follows you home after roadwork.',c=>true,[{l:'Find its owner',d:1,f:30,o:'Happy reunion.'},{l:'Drop it at a shelter',o:'It\'s in good hands.'}]],
['tattoo','Tattoo idea','You\'ve been thinking about getting a tattoo of your nickname.',c=>c.money>=200,[{l:'Get it',m:-200,f:40,o:'Looks fire.'},{l:'Not now',o:'Maybe after a title.'}]],
['haircut','New haircut','Your barber wants to try a new style for your next fight.',c=>true,[{l:'Go bold',g:{p:.6,w:{f:60,o:'Fans love the new look.'},l:{fp:-.01,o:'Mixed reviews.'}}},{l:'Keep it classic',o:'Same as always.'}]],
['lucky','Lucky gloves','A fan sends you vintage gloves "for luck."',c=>true,[{l:'Hang them in the gym',t:-3,o:'You feel lucky.'},{l:'Auction them for charity',f:60,o:'Fans appreciate it.'}]],
['bus','Missed the bus','You missed the bus to the gym.',c=>true,[{l:'Run there',s:{sta:.4},t:5,o:'Extra roadwork.'},{l:'Take a cab',m:-30,o:'Easy.'}]]
];
const SCAT={stream:'Media',podcast:'Media',tiktok:'Social',docu:'Media',party:'Invite',gala:'Event',elitecamp:'Training',emergency:'Family',trash:'Drama'};
const scenTxt=(s,R,O)=>String(s).replace(/\{N\}/g,C.name).replace(/\{R\}/g,R).replace(/\{O\}/g,O).replace(/\{T\}/g,C.home||'your town').replace(/\{B\}/g,R);
const CAMPSC=new Set(['elitecamp','sparchamp','altitude','film','yoga','swim','oldtrainer','rivalgym','legend','sprintcoach','strength','southpaws','heavybag','meditate','oppvideo','spy','fightweek','weighcut','ticket','tweak','massage','icebath','sleep','weightgain','sick','latenight','fastfood','cheatday','homecook','trash','faceoff','interview','party','gaming','club','podcast','radio','docu','presser','beef']);
/* Pass-type choices with no effect still do something small: you put the time back into rest. */
SCEN.forEach(sc=>sc[4].forEach(c=>{if(!['f','fp','m','t','d','s','i','w','g','set','call'].some(k=>c[k]!=null))c.t=-4}));
function pickScen(){C.seenSc=C.seenSc||[];
 // now and then a week passes quietly (never twice in a row)
 if(!C.quietW&&C.week>2&&Math.random()<.2){C.quietW=1;return}C.quietW=0;
 const camp=C.booked&&C.booked.week-C.week<=6,can=x=>{try{return x[3](C)&&(!camp||CAMPSC.has(x[0]))}catch(e){return false}};
 const ok=SCEN.filter(x=>!C.seenSc.includes(x[0])&&can(x));const pool=ok.length?ok:SCEN.filter(can);if(!pool.length)return;
 const sc=pick(pool);C.seenSc.unshift(sc[0]);C.seenSc=C.seenSc.slice(0,40);
 const L=divList(C.div).filter(f=>!f.me),rv=(C.rival&&getF(C.rival))||pick(L.slice(0,12)),bk=C.booked&&C.booked.o,of=bk?(bk.f||getF(bk.id)):null;
 const br=pick(['Volt','Kingpin','Peak','Northline','Halo','Grit Co.','Mama Rosa\'s','Slugger Burgers','Ironside']);
 C.scen={id:sc[0],w:C.week,R:sc[0].match(/^(stream|ad|local)$/)?br:(rv?rv.name:'a rival'),rid:rv?rv.id:null,O:of?of.name:'your opponent',res:null}}
const fMul=()=>1.6+Math.min(10,(C.fans||0)/4000),mMul=()=>C.phase==='am'?1:1+Math.min(15,(C.fans||0)/8000);
function fxTxt(e){const o=[];if(e.g)o.push('Gamble');const fa=Math.round((e.f||0)*fMul()+(C.fans||0)*(e.fp||0));if(fa)o.push(`${fa>0?'+':'−'}${fansTxt(Math.abs(fa))} fans`);if(e.m){const m=Math.round(e.m*(e.m>0?mMul():1));o.push(`${m>0?'+':'−'}${money(Math.abs(m))}`)}
 if(e.t)o.push(`${e.t>0?'+':'−'}${Math.abs(e.t)} fatigue`);if(e.d>0)o.push(e.d>=4?'uses the week':`uses ${e.d} day${e.d>1?'s':''}`);if(e.d<0)o.push('+1 training day');if(e.s)o.push(Object.entries(e.s).map(([k,v])=>`+${v} ${SN[k]}`).join(', '));if(e.i)o.push('injury risk');if(e.w)o.push(`${e.w>0?'+':'−'}${Math.abs(e.w)} lb`);if(e.call)o.push('may start a rivalry');return o.join(' · ')||'No effect'}
function fxApply(e,lines){const fa=Math.round((e.f||0)*fMul()+(C.fans||0)*(e.fp||0));if(fa)C.fans=Math.max(0,(C.fans||0)+fa);if(e.m)C.money+=Math.round(e.m*(e.m>0?mMul():1));if(e.t)C.fat=clamp(C.fat+e.t,0,100);
 if(e.d)C.ts=clamp((C.ts||0)+e.d,0,MAXS);if(e.s){const P={...C.stats};for(const[k,v]of Object.entries(e.s))C.stats[k]=Math.min(99,Math.round((C.stats[k]+v)*10)/10);capFix(P)}if(e.w)C.weight=Math.round((C.weight+e.w)*10)/10;if(e.set)C[e.set]=1;
 if(e.i&&Math.random()<e.i*(1-staffV('physio'))){const j=injure();if(j)lines.push(`Ouch: ${j.n.toLowerCase()}, out ${j.wk} weeks.`)}
 if(e.call&&C.phase==='pro'&&!C.booked&&C.scen.rid&&!C.inbox.some(m=>m.o)){const f=getF(C.scen.rid);if(f){const o=mkOffer(f,f.rating>C.pro.rating+15?'step':'even',{grudge:true});C.rival=f.id;mail({type:'fight',o,t:`${f.name} wants the fight`,d:'After all the back and forth, he wants to settle it in the ring. A grudge match draws more fans.'})}}
 if(e.o)lines.unshift(e.o)}
function scenUI(){const S=C.scen,sc=SCEN.find(x=>x[0]===S.id);if(!sc){C.scen=null;return''}if(!S.snd){S.snd=1;setTimeout(()=>SFX.notify(),250)}const t=x=>esc(scenTxt(x,S.R,S.O));
 return`<div class="tutwrap"><div class="ovp scen"><p class="note" style="margin:0">${dateStr(S.w)} · ${C.booked&&C.booked.week-C.week<=6?'Fight camp':'This week'}</p><h2>${t(sc[1])}</h2><p class="stxt">${t(sc[2])}</p>
 ${S.res?`<p class="sres">${S.res.map(esc).join('<br>')}</p><button class="btn pri" data-a="scenOk">Continue</button>`:`<div class="schoices">${sc[4].map((c,i)=>`<button class="schoice" data-a="scenPick" data-v="${i}"><b>${t(c.l)}</b><small>${esc(fxTxt(c.g?{...c,g:1}:c))}</small></button>`).join('')}</div>`}</div></div>`}
function scenPick(i){const S=C.scen,sc=SCEN.find(x=>x[0]===S.id);const c=sc[4][+i];if(!c)return;const lines=[];fxApply(c,lines);if(c.g){const ok=Math.random()<c.g.p;fxApply(ok?c.g.w:c.g.l,lines);(ok?SFX.coin:SFX.error)()}else SFX.pick();
 S.res=lines.map(x=>scenTxt(x,S.R,S.O));if(!S.res.length)S.res=['Done.'];news(`${scenTxt(sc[1],S.R,S.O)}: ${S.res[0]}`);saveC()}

function calWidget(){const b=C.booked,left=b?b.week-C.week:0,fn=fightNight();
 return`<div class="gcal mini"><div><b>${dateStr().replace(/, \d+$/,'')}</b><span class="${fn?'gold':''}">${fn?'Fight night!':b?'Fight '+wksTxt(left):'Day '+Math.min((C.ts||0)+1,MAXS)+' of '+MAXS}</span></div>${fn?'':`<span class="row" style="gap:.3em">${(C.ts||0)<3&&!C.inj&&!fn?'<button class="btn sm pri" data-a="trainWeek" title="Train the rest of this week on your weakest stats">Auto-train</button>':''}<button class="btn sm" data-a="skip" data-v="1">Next week ›</button></span>`}</div>`}
function calApp(head){const b=C.booked,fn=fightNight();return head('Calendar')+`<div class="pscroll"><div class="pbal" style="background:linear-gradient(135deg,#3d7be8,#2a4aa8)"><small>Week ${C.week+1}</small><b>${dateStr()}</b></div>
 <div class="prow"><span>Days used this week</span><b>${C.ts||0} / ${MAXS}</b></div>
 <div class="prow"><span>Next fight</span><b>${b?(fn?'Tonight':dateStr(b.week).replace(/, \d+$/,'')+' ('+wksTxt(b.week-C.week)+')'):'None booked'}</b></div>
 ${C.inj?`<div class="prow"><span>Injury</span><b class="neg">${esc(injTxt())}</b></div>`:''}
 <div class="row" style="flex-wrap:wrap">${fn?'<p class="pempty">It is fight night. Go to the Fight menu.</p>':`<button class="btn sm" data-a="skip" data-v="1">+1 week</button><button class="btn sm" data-a="skip" data-v="4">+1 month</button>${b?'<button class="btn sm pri" data-a="skip" data-v="fight">Skip to fight</button>':''}`}</div>
 <p class="pnote" style="margin-top:.4em">Coming up</p>${((C.world.sched||[]).filter(e=>e.di===C.div).sort((x,y)=>x.w-y.w).slice(0,4)).map(e=>`<div class="pnews"><small>${dateStr(e.w).replace(/, \d+$/,'')}${e.title?' · Title':''}</small><p>${esc(C.world.f[e.a].name)} vs ${esc(C.world.f[e.b].name)}</p></div>`).join('')||'<p class="pempty">No fights scheduled in your division.</p>'}</div>`}
function offerTags(o){const c=CARDS[o.card||'club'];return(o.venue&&o.venue.home?'<span class="tag green">Home crowd</span> ':'')+(o.belts&&o.belts.length?beltTags(o.belts)+' ':'')+(o.kind==='am'?`<span class="tag">${esc(o.venue?o.venue.n:'')}</span>`:`<span class="tag blue">${c.n}</span> <span class="tag ${o.bill>=2?'gold':''}">${BILL[o.bill||0][0]}</span>${o.rematch?' <span class="tag red">Rematch</span>':o.grudge?' <span class="tag red">Grudge match</span>':''}`)}
/* fight camp: choose how to prepare for a booked fight */
/* camp plans. Three of them are about this opponent and change how the fight plays. */
const FAVP={out:['jab'],swarm:['hook','upper'],slug:['hook','power'],bp:['cross'],counter:['cross','jab']},FAVN={jab:'jab',cross:'right hand',hook:'hook',upper:'uppercut',power:'power shot'};
const favOf=f=>FAVP[(f&&f.style)||'bp']||['cross'],favTxt=f=>favOf(f).map(k=>FAVN[k]).join(' and ');
const CAMPREC={out:'counter',swarm:'cardio',slug:'film',counter:'film',bp:'counter'};
const CAMPS=[['bal','Balanced',()=>'No changes.',{}],
 ['film','Study his tape',f=>`You learn his ${favTxt(f)}. It does 30% less to you and is easier to slip.`,{}],
 ['cardio','Peak cardio',()=>'+2 Stamina. Punches cost 20% less stamina and you recover more between rounds.',{sta:2}],
 ['counter','Drill the counter',()=>'Counters hit 30% harder, and you get longer to fire back after a block or slip.',{}],
 ['pow','Power camp',()=>'+3 Power, −2 Stamina.',{pow:3,sta:-2}],['def','Defense camp',()=>'+3 Chin, −1 Speed.',{chn:3,spd:-1}],['spar','Style sparring',()=>'+2 to everything.',{pow:2,spd:2,sta:2,chn:2}]];
const campOpp=()=>{const b=C&&C.booked;if(!b)return null;const o=b.o;return o.f||getF(o.id)};
function campFx(){const b=C&&C.booked;if(!b||!b.camp||!['film','cardio','counter'].includes(b.camp))return null;return{k:b.camp,fav:favOf(campOpp())}}
const sparCost=()=>C.phase==='am'?60:Math.max(150,Math.round(basePurse(C.pro.rating)*.25/10)*10);
function campUI(){const b=C.booked;if(!b)return'';const cur=CAMPS.some(c=>c[0]===b.camp)?b.camp:'bal',f=campOpp(),rec=CAMPREC[(f&&f.style)||'bp'];
 return`<div class="camp"><p class="note" style="margin:.1em 0 .3em"><b>Camp plan</b> · how you prepare for ${f?esc(f.name.split(' ')[0]):'this fight'}${f?` <span class="dim">(${esc(styleOf(f.style).n)})</span>`:''}</p><div class="chips">${CAMPS.map(([k,n,d])=>`<button class="${cur===k?'on':''}" data-a="camp" data-v="${k}" title="${esc(d(f))}">${k===rec?'★ ':''}${n}${k==='spar'?` · ${money(sparCost())}`:''}</button>`).join('')}</div>
 <p class="note" style="margin:.25em 0 .2em">${esc(CAMPS.find(c=>c[0]===cur)[2](f))}${cur!==rec?` <span class="dim">★ Coach's pick vs a ${esc(styleOf((f&&f.style)||'bp').n.toLowerCase())}: ${CAMPS.find(c=>c[0]===rec)[1]}.</span>`:` <span class="gold">★ Coach's pick.</span>`}</p><label class="cut"><input type="checkbox" data-a="wcut" ${b.cut?'checked':''}> Hard weight cut: rehydrate bigger (+2 Power, +2 Chin) but start 15 fatigue down</label></div>`}
function campStats(st){const b=C.booked;if(!b)return 0;const c=CAMPS.find(x=>x[0]===b.camp)||CAMPS[0];for(const[k,v]of Object.entries(c[3]))st[k]=clamp(st[k]+v,20,99);if(b.cut){st.pow=Math.min(99,st.pow+2);st.chn=Math.min(99,st.chn+2);return 15}return 0}
function bookedCard(){const b=C.booked,o=b.o,f=o.f||getF(o.id),fn=fightNight(),left=b.week-C.week;
 return`<div class="pnl"><div class="row sp"><h3 class="h3" style="margin:0">${fn?'Fight night':'Fight camp'}</h3><span class="tag ${fn?'gold':''}">${fn?'Tonight':dateStr(b.week)}</span></div>
 <p style="margin:.35em 0 .1em;font-size:1.15em"><b>vs ${esc(f.name)}</b> <span class="muted">· ${f.ovr??ovrOf(f.rating)} OVR · ${o.rounds} rounds</span></p>
 <p class="note" style="margin:0 0 .35em">${o.kind==='am'?esc(o.label)+' · ':''}${offerTags(o)} ${o.venue&&o.kind!=='am'?`<span class="tag">${esc(o.venue.n)}</span>`:''}</p>
 ${o.head?`<p class="note" style="margin:0 0 .35em">Main event: ${esc(headTxt(o.head))}</p>`:''}
 ${o.kind!=='am'?`<p class="note" style="margin:0 0 .4em">Purse ${money(o.purse)}${o.exp?` · costs ${money(o.exp)}`:''} · win for about +${fansTxt(fanGain(o,true,false))} fans</p>`:''}
 ${C.inj?`<p class="note neg" style="margin:0 0 .4em">You're carrying an injury (${esc(injTxt())}). Your ${SN[C.inj.s].toLowerCase()} is down 12 if you fight.</p>`:''}${campUI()}${fn?`<button class="btn pri" data-a="walkout">Walk out</button>`:`<p class="note" style="margin:0 0 .4em">Fight ${wksTxt(left)}. Train and rest until then, or skip ahead.</p><div class="row"><button class="btn pri sm" data-a="skip" data-v="fight">Skip to fight night</button><button class="btn sm" data-a="pullOut">Pull out</button></div>`}</div>`}
/* ----- the phone: a smartphone with apps ----- */
/* social media: fans, media and rivals talk about you; you can post once a week */
const FANH=['@uppercut_ursula','@pound4pound_pete','@mitt_master_mo','@ringrat_ray','@hookshot_hana','@clinchking','@roundcard_rita','@gym_rat_gio','@tape_and_wraps','@counterpunch_cal','@jabjunkie','@cornerman_carl','@ringside_gina','@ko_kev99','@sweetsciencesam','@left_hook_lou','@canvas_queen','@roadwork_rick','@punchers_chance','@bell_to_bell','@southpaw_sue','@glovesup_gabe','@bodyshot_bea','@fightnight_fern'];
function sPost(who,h,t,o={}){C.social=C.social||{posts:[],seen:0,lp:-1};const fans=C.fans||0;C.social.posts.unshift({u:(C.su=(C.su||0)+1),w:C.week,who,h,t,likes:o.likes??Math.round(fans*mr(.002,.02)+mr(1,25)),me:!!o.me,kind:o.kind||''});C.social.posts=C.social.posts.slice(0,40)}
const fanPost=t=>{C.socH=C.socH||[];const hs=FANH.filter(x=>!C.socH.includes(x)),h=pick(hs.length?hs:FANH);C.socH.unshift(h);C.socH=C.socH.slice(0,6);sPost(h.slice(1).replace(/_/g,' '),h,t)};
function socialAfterFight(o,r,f){const win=r.win&&!r.draw,ko=/KO/.test(r.method),me=C.name;
 sPost(o.kind==='am'?'Amateur Boxing Today':'Ringside Daily',o.kind==='am'?'@amboxingtoday':'@ringsidedaily',`${win?`${me} beats ${f.name}`:r.draw?`${me} and ${f.name} fight to a draw`:`${f.name} beats ${me}`}${ko?` by ${r.method} in round ${r.round}`:r.draw?'':' on the cards'}${o.venue?` at ${o.venue.n}`:''}.`,{kind:'media'});
 const streak=(()=>{let k=0;const r0=(C.hist[0]||{}).r;for(const h of C.hist){if(h.r===r0)k++;else break}return{r:r0,k}})(),fo=f.ovr??ovrOf(f.rating||1200),mo=ovrStats(C.stats),upset=win&&fo>=mo+4,r1=ko&&r.round===1,title=o.kind==='title'||o.kind==='defense';
 const W=[];
 if(win){W.push(`${me} is the real deal. ${ko?'That knockout!':'Boxing clinic.'}`,`Told y'all about ${me}. Book him again!`,`${ko?'Lights out':'Clean win'} for ${me}. Future champ.`,`That jab from ${me} was working all night.`,`${me} made ${f.name} look ordinary.`,`Put some respect on ${me}'s name.`);
  if(r1)W.push(`ROUND ONE?! ${me} didn't even break a sweat.`,`Blink and you missed it. ${me} in round 1.`);
  if(upset)W.push(`UPSET! Nobody gave ${me} a chance against ${f.name}.`,`The odds said ${f.name}. ${me} said no.`);
  if(streak.r==='W'&&streak.k>=3)W.push(`That's ${streak.k} straight for ${me}. Who's stopping him?`,`${me} is on a ${streak.k}-fight heater.`);
  if(title)W.push(`AND ${o.kind==='defense'?'STILL':'NEW'}! ${me} is the ${DIVS[C.div].n} champion!`,`Belt looks good on ${me}.`)}
 else if(r.draw)W.push(`Robbery? I had ${me} winning.`,`Run it back. ${me} vs ${f.name} 2.`,`Draws are the worst. Rematch now.`);
 else{W.push(`Tough night for ${me}. He'll bounce back.`,`${f.name} was just better tonight. Respect.`,`${me} needs a new game plan.`,`Not a fan of that corner work. Back to the gym, ${me}.`,`Still riding with ${me}. One loss doesn't define you.`);
  if(r.method==='SD')W.push(`Split decision?! ${me} got robbed.`,`Judges need glasses. ${me} won that.`);
  if(streak.r==='L'&&streak.k>=2)W.push(`${streak.k} losses in a row for ${me}. Time to change something.`,`Is ${me} done? Hope not.`);
  if(ko)W.push(`${f.name} put ${me} to sleep. Ouch.`)}
 const n=win?mri(2,3):mri(1,2),used=new Set();for(let i=0;i<n;i++){const t=freshPick(W.filter(x=>!used.has(x)).length?W.filter(x=>!used.has(x)):W);used.add(t);fanPost(t)}
 if(!win&&!r.draw&&Math.random()<.6)sPost(f.name,handleOf(f.name),pick([`Thanks for the work, ${me}. Too much for you tonight.`,`Another one. Who's next?`,`Respect to ${me}, but it was never close.`]))}
const MYPOSTS=[
 {id:'train',n:'Training clip',d:'A few fans, safe and steady.',ok:()=>true,go(){const g=Math.round(15+C.fans*.012);C.fans+=g;return[pick([`Early roadwork done. ${dateStr()}. Let's work.`,`Bag work today. Hands feel fast.`,'Mitt day with Coach. Sharpening the tools.']),`+${fansTxt(g)} fans`]}},
 {id:'thanks',n:'Thank the fans',d:'Small boost, keeps people loyal.',ok:()=>true,go(){const g=Math.round(10+C.fans*.008);C.fans+=g;return[pick(['Love to everyone who supports me. We keep climbing.','Thank you for every message. This is for you.','Couldn’t do it without you all. Next fight soon.']),`+${fansTxt(g)} fans`]}},
 {id:'call',n:'Call someone out',d:'Pro only. A ranked fighter may answer with a grudge match.',ok:()=>C.phase==='pro'&&!C.booked&&!C.inbox.some(m=>m.o),go(){const L=divList(C.div),pos=L.findIndex(f=>f.id==='YOU'),busy=busyIds(),c=L.filter((f,i)=>!f.me&&!busy.has(f.id)&&i>0&&i<pos+1&&i>=Math.max(1,pos-5));const g=Math.round(30+C.fans*.02);C.fans+=g;
  if(c.length&&Math.random()<.7){const f=pick(c),o=mkOffer(f,f.rating>C.pro.rating+15?'step':'even',{grudge:true});C.rival=f.id;mail({type:'fight',o,t:`${f.name} answers your call-out`,d:`“You want me? You got me.” A grudge match draws more fans and pays a bit more.`});sPost(f.name,handleOf(f.name),`${C.name} wants smoke? Check your messages.`);return[`${f.name}, you've been hiding at #${L.indexOf(f)}. Let's see what you've got.`,`+${fansTxt(g)} fans · ${f.name} answered`]}
  return['Anyone in the top 10 want to get in the ring? I’m waiting.',`+${fansTxt(g)} fans · no one answered yet`]}},
 {id:'trash',n:'Trash talk your next opponent',d:'Booked pro fight only. Turns it into a grudge match: more fans if you win, fewer if you lose.',ok:()=>C.booked&&C.booked.o.kind!=='am'&&!C.booked.o.grudge,go(){const o=C.booked.o,f=getF(o.id);o.grudge=true;const g=Math.round(25+C.fans*.015);C.fans+=g;sPost(f.name,handleOf(f.name),pick([`Keep talking, ${C.name}. ${dateStr(C.booked.week)} you’re mine.`,`Big words. See you on fight night.`]));return[`${f.name} is a stepping stone. ${dateStr(C.booked.week)}, I’m taking his spot.`,`+${fansTxt(g)} fans · it's a grudge match now`]}},
 {id:'spons',n:'Shout out a sponsor',d:'Earns a bonus from one of your sponsors.',ok:()=>(C.spons||[]).length>0,go(){const s=pick(C.spons),b=s.wk*2;C.money+=b;return[`Fueled by ${s.n}. Grateful for the support.`,`+${money(b)} from ${s.n}`]}}];
/* ----- your team: staff hired from the profile, paid weekly ----- */
const STAFF={
 trainer:{n:'Trainer',d:'Bigger gains from every session',t:[60,250,900],v:[.08,.15,.25],fx:v=>`+${Math.round(v*100)}% training gains`},
 cutman:{n:'Cutman',d:'Patches you up between rounds',t:[40,160,500],v:[.15,.3,.5],fx:v=>`+${Math.round(v*100)}% health back between rounds`},
 nutri:{n:'Nutritionist',d:'Easier weight, quicker recovery',t:[50,200,600],v:[3,6,10],fx:v=>`−${v} fatigue a week, slower weight gain`},
 physio:{n:'Physio',d:'Fewer injuries, faster healing',t:[50,200,700],v:[.3,.5,.7],fx:v=>`−${Math.round(v*100)}% injury risk, heals faster`},
 manager:{n:'Manager',d:'Negotiates purses and sponsors, takes a cut',t:[0,0,0],v:[[.15,.08],[.25,.1],[.4,.12]],fx:v=>`purses +${Math.round(v[0]*100)}%, takes ${Math.round(v[1]*100)}%`}};
const STIER=['Local','Experienced','Elite'],SUNLOCK=[0,3000,30000];
const staffV=r=>{const s=C&&C.staff&&C.staff[r];return s?STAFF[r].v[s.k]:r==='manager'?[0,0]:0};
const staffPay=()=>Object.entries(C.staff||{}).reduce((a,[r,s])=>a+STAFF[r].t[s.k],0);
const purseMgr=()=>{const v=staffV('manager');return(1+v[0])*(1-v[1])};
const signFee=(r,k)=>r==='manager'?[500,2500,10000][k]:STAFF[r].t[k]*2;
SCR.team=()=>{C.staff=C.staff||{};const fans=C.fans||0;
 return`${msgHtml()}<div class="head"><div><h1 class="h1">Your team</h1><p class="muted">Staff are paid every week (${money(staffPay())}/week now). Better staff unlock as your fan base grows. You have ${money(C.money)}.</p></div><button class="btn" data-a="go" data-v="profile">Back</button></div>
 <div class="pnl"><div class="teamgrid t5">${Object.entries(STAFF).map(([r,S])=>{const cur=C.staff[r];
  return`<div class="trole"><div class="row sp"><h3 class="h3" style="margin:0">${S.n}</h3>${cur?`<span class="tag green">${esc(cur.n)}</span>`:'<span class="tag">Open</span>'}</div><p class="note" style="margin:.15em 0 .35em">${S.d}</p>
  ${[0,1,2].map(k=>{const on=cur&&cur.k===k,lock=fans<SUNLOCK[k],fee=signFee(r,k);return`<div class="tier ${on?'on':''}"><div><b>${STIER[k]}</b> <span class="note">${S.fx(S.v[k])}</span><small>${r==='manager'?'No weekly pay':money(S.t[k])+'/wk'}</small></div>
   ${on?`<button class="btn sm" data-a="fire" data-v="${r}">Let go</button>`:`<button class="btn sm ${lock||C.money<fee?'':'pri'}" data-a="hire" data-v="${r}:${k}" ${lock||C.money<fee?'disabled':''} title="${money(fee)} to sign">${lock?fansTxt(SUNLOCK[k])+' fans':(cur?'Switch ':'Hire ')+money(fee)}</button>`}</div>`}).join('')}</div>`}).join('')}</div></div>`};
function payStaff(){const pay=staffPay();if(!pay)return;C.money-=pay;if(C.money<0){const L=Object.entries(C.staff).filter(([r])=>STAFF[r].t[C.staff[r].k]>0).sort((a,b)=>STAFF[b[0]].t[b[1].k]-STAFF[a[0]].t[a[1].k]);if(L.length){const[r,s]=L[0];delete C.staff[r];news(`${s.n} quit. You couldn't pay them.`);mail({type:'info',t:`${s.n} quit`,d:`Your ${STAFF[r].n.toLowerCase()} walked out over missed pay.`})}}}

/* ----- injuries: too many sessions in a week, or a rough fight ----- */
const INJ=[['Sprained wrist','pow',1,2],['Bruised ribs','chn',1,3],['Pulled hamstring','sta',2,3],['Strained shoulder','spd',1,3],['Rolled ankle','spd',1,2],['Broken hand','pow',4,6],['Cut over the eye','chn',2,3]];
const MAXS=4;
const injRisk=()=>(.004+Math.max(0,(C.ts||0)-2)*.05+Math.max(0,C.fat-55)*.003)*(1-staffV('physio'))*(C.week<8?.3:1);
function injure(pool){if(C.inj)return null;const I=pick(pool||INJ.slice(0,5));C.inj={n:I[0],s:I[1],wk:mri(I[2],I[3])};news(`Injury: ${I[0].toLowerCase()}. Out ${C.inj.wk} weeks.`);SFX.injury();return C.inj}
function healWeek(){if(!C.inj)return;C.inj.wk-=1+(Math.random()<staffV('physio')?1:0);if(C.inj.wk<=0){news(`Your ${C.inj.n.toLowerCase()} has healed.`);mail({type:'info',t:'Cleared to train',d:`The doctor cleared you. Your ${C.inj.n.toLowerCase()} has healed.`});C.inj=null}}
const injTxt=()=>C.inj?`${C.inj.n}, ${C.inj.wk} week${C.inj.wk===1?'':'s'} left`:'';

/* ----- the phone: a real handset on the side of the screen, like a game phone ----- */
const PXI={
 cal:['............','.##########.','.#o##oo##o#.','.##########.','.#.#.#.#.##.','.##########.','.#.#.#.#.##.','.##########.','.#.#.#oo.##.','.######oo##.','............','............'],
 nfight:['............','...#####....','..#######...','.#########..','.##o######..','.##o#######.','.##########.','..########..','...######...','...oooooo...','...######...','............'],
 ntrain:['............','............','.##......##.','.##......##.','###......###','############','############','###......###','.##......##.','.##......##.','............','............'],
 nrest:['.......####.','..........#.','.........#..','........####','#...........','#...........','#.##.#######','############','############','#..........#','#..........#','............'],
 nrank:['............','.##########.','#.########.#','#.########.#','.#.######.#.','...######...','....####....','.....##.....','.....##.....','...######...','..########..','............'],
 msg:['............','.##########.','.##########.','.#oo#oo#oo#.','.##########.','.##########.','.#########..','..###.......','..##........','..#.........','............','............'],
 social:['............','..##....##..','.####..####.','.##########.','.##########.','.##########.','..########..','...######...','....####....','.....##.....','............','............'],
 news:['............','.#########..','.#ooooooo#..','.#########.#','.#ooo#ooo##.','.#########.#','.#ooo#ooo##.','.#########.#','.#ooooooo##.','.##########.','............','............'],
 spons:['............','.....##.....','....####....','...######...','..##.##.##..','...######...','....#.##....','..##.##.##..','...######...','....####....','.....##.....','............'],
 boxing:['............','...######...','..########..','.##########.','.####o#####.','.####o#####.','.##########.','..########..','..oooooooo..','..########..','..########..','............'],
 bank:['............','.....##.....','...######...','.##########.','............','.##.##.##.#.','.##.##.##.#.','.##.##.##.#.','.##.##.##.#.','.##########.','............','............']};
const PXC={};function pxIcon(k){if(PXC[k])return PXC[k];const g=PXI[k],c=document.createElement('canvas');c.width=12;c.height=12;const x2=c.getContext('2d');
 g.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch==='.')return;x2.fillStyle=ch==='#'?'#ffffff':'rgba(0,0,0,.35)';x2.fillRect(x,y,1,1)}));return PXC[k]=c.toDataURL()}
const APPS=[['cal','Calendar','#3d7be8'],['msg','Messages','#2fa84f'],['social','Ringside','#d6336c'],['news','News','#d9442e'],['spons','Sponsors','#d99a1e'],['boxing','Boxing','#2f6fd6'],['bank','Bank','#12917f']];
const handleOf=n=>'@'+String(n).replace(/[^A-Za-z]/g,'').toLowerCase();
function phoneUI(){const a=G.phone,unr=unread(),sn=(C.social&&C.social.posts.filter(p=>!p.me&&p.u>(C.social.seen||0)).length)||0,tot=unr+sn,
 day=new Date(2027,0,4+C.week*7),dl=day.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
 const head=t=>`<div class="phead"><button class="pback" data-a="phone" data-v="home">‹ Back</button><b>${t}</b><span></span></div>`;let body;
 if(!a)body=`<div class="plock"><b>${dl}</b><span>${tot?`${tot} new notification${tot===1?'':'s'}`:'No new notifications'}</span></div>`;
 else if(a==='home')body=homeApp();else if(false)body=`<div class="pwall"><div class="pclock"><b>${dl}</b><span>Week ${C.week+1} · ${fansTxt(C.fans)} fans</span></div><div class="pgrid">${APPS.map(([k,n,c])=>{const b=k==='msg'?unr:k==='social'?sn:k==='spons'?(C.inbox||[]).filter(m=>m.sp).length:0;
  return`<button class="papp" data-a="phone" data-v="${k}"><span class="pico" style="--c:${c}"><img src="${pxIcon(k)}" alt="">${b?`<i class="badge">${b}</i>`:''}</span><span>${n}</span></button>`}).join('')}</div></div>`;
 else body=phoneApp(a,head);
 return`${a?'<div class="phonebg" data-a="phoneClose"></div>':''}<div class="phone ${a?'open':'shut'} ${G.phAnim||''} ${!a&&G.tour===6?'tourup':''}" ${a?'':'data-a="phone" data-v="home" role="button" tabindex="0" aria-label="Open phone"'}>
 <i class="pbtn b1"></i><i class="pbtn b2"></i><i class="pbtn b3"></i><div class="pstat"><span>${7+(C.week*5+(C.ts||0)*3)%5}:${String((C.week*23+(C.ts||0)*11)%60).padStart(2,'0')}</span><span class="pnotch"></span><span>5G <i class="batt"></i></span></div>
 <div class="pscreen">${body}</div>${a?`<button class="phome" data-a="${a==='home'?'phoneClose':'phone'}" data-v="home" aria-label="${a==='home'?'Put phone away':'Home'}"></button>`:''}${!a&&tot?`<i class="badge pb">${tot}</i>`:''}</div>`}

/* ---- phone apps v2 ---- */
const ago=w=>{const d=C.week-w;return d<=0?'now':d<4?d+'w':Math.round(d/4.3)+'mo'};
const sparkL=(arr,col,h=26)=>{const a=(arr||[]).slice(-26);if(a.length<2)return'';const mn=Math.min(...a),mx=Math.max(...a),r=mx-mn||1,W=100;const pts=a.map((v,i)=>`${(i/(a.length-1)*W).toFixed(1)},${(h-2-(v-mn)/r*(h-4)).toFixed(1)}`).join(' ');
 return`<svg class="spark" viewBox="0 0 ${W} ${h}" preserveAspectRatio="none"><polyline points="0,${h} ${pts} ${W},${h}" fill="${col}" fill-opacity=".18" stroke="none"/><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`};
const hiTxt=t=>esc(t).replace(/(^|[\s(])(#[A-Za-z][A-Za-z0-9]*)/g,'$1<span class="tag2">$2</span>').replace(new RegExp(esc(C.name).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'),`<b class="mtn">${esc(C.name)}</b>`);
const acctCol=p=>p.me?'#e0245e':p.kind==='media'?'#14a39a':/boxing|daily|today/i.test(p.h)?'#14a39a':['#7b5cff','#ff8a00','#2f9bff','#2fbf71','#e05fa0','#c9a227'][(p.h||'').length%6];
const verified=p=>p.kind==='media'||/daily|today/i.test(p.h)||(p.me&&(C.fans||0)>=10000)||(!!getFByName(p.who));
function getFByName(n){try{return Object.values(C.world.f).find(f=>f.name===n)}catch(e){return null}}
function trending(){const t=[];const b=C.booked;if(b&&b.o.kind!=='am'){const f=b.o.f||getF(b.o.id);if(f)t.push(['#'+C.name.split(' ').pop()+'vs'+f.name.split(' ').pop(),'Your next fight']);}
 const ch=C.world.divs[C.div].champ;const cf=ch==='YOU'?null:getF(ch),nb=beltsOf(C.world.divs[C.div],ch).length;if(nb)t.push(['#'+DIVS[C.div].n.replace(/\s/g,''),cf?`${cf.name} holds ${nb===4?'all four belts':nb>1?nb+' belts':'a belt'}`:`You hold ${nb===4?'all four belts':nb>1?nb+' belts':'a belt'}`]);
 const r=(C.world.res||[])[0];if(r)t.push(['#'+r.wn.split(' ').pop(),`beat ${r.ls} (${r.m})`]);t.push(['#FightNight','Weekend cards']);return t.slice(0,3)}
function socialApp(head){C.social=C.social||{posts:[],seen:0,lp:-1};const P=C.social.posts,tab=G.ptab||'feed';C.social.seen=P.reduce((m,p)=>Math.max(m,p.u),C.social.seen||0);const done=C.social.lp===C.week,mine=P.filter(p=>p.me);
 const posts=tab==='you'?mine:tab==='men'?P.filter(p=>!p.me&&p.t.includes(C.name)):P;
 const post=p=>{const col=acctCol(p),rp=Math.round(p.likes*.11+(p.u%4)),rc=Math.round(p.likes*.04+(p.u%3));const media=p.kind==='media'&&/beats|draw/.test(p.t);const won=media&&p.t.startsWith(C.name);
  return`<div class="sp-post ${p.me?'mine':''}"><span class="sp-av" style="--c:${col}">${esc((p.who||'?')[0].toUpperCase())}</span><div class="sp-body"><div class="sp-hd"><b>${esc(p.who)}</b>${verified(p)?'<i class="sp-ver" title="Verified">✓</i>':''}<small>${esc(p.h)} · ${ago(p.w)}</small></div>
  <p>${hiTxt(p.t)}</p>${media?`<div class="sp-card ${won?'w':p.t.includes(C.name)?'l':'n'}"><small>${p.h==='@amboxingtoday'?'AMATEUR BOXING TODAY':'RINGSIDE DAILY'} · RESULT</small><b>${esc(p.t.split(/ by | on the | at /)[0])}</b></div>`:''}
  <div class="sp-act"><span>💬 ${rc}</span><span>🔁 ${fansTxt(rp)}</span><button class="${p.liked?'on':''}" data-a="plike" data-v="${p.u}">${p.liked?'♥':'♡'} ${fansTxt(p.likes)}</button></div></div></div>`};
 return`<div class="spx"><div class="sp-top"><b class="sp-logo">ringside</b><button class="sp-x" data-a="phone" data-v="home" aria-label="Back">✕</button></div>
 <div class="sp-scroll">${tab==='feed'||tab==='you'?`<div class="sp-prof"><div class="sp-cover" style="--c:${C.look.trunks}"></div><div class="sp-pi">${av(myLook(),C.name)}<div><b>${esc(C.name)}${(C.fans||0)>=10000?'<i class="sp-ver">✓</i>':''}</b><small>${handleOf(C.name)}${C.nick?` · “${esc(C.nick)}”`:''}</small></div></div>
  <div class="sp-stats"><span><b>${fansTxt(C.fans)}</b>followers</span><span><b>${mine.length}</b>posts</span><span><b>${C.phase==='am'?C.am.w+'-'+C.am.l:recStr(C.pro)}</b>${C.phase==='am'?'amateur':'record'}</span></div>${sparkL(C.fh,'#e0245e')}</div>`:''}
 <div class="sp-tabs">${[['feed','For you'],['men','Mentions'],['you','Your posts']].map(([k,n])=>`<button class="${tab===k?'on':''}" data-a="ptab" data-v="${k}">${n}</button>`).join('')}</div>
 ${tab!=='men'?`<div class="sp-comp">${done?`<p class="sp-done">✓ You posted this week. Your next post unlocks ${dateStr(C.week+1).replace(/, \d+$/,'')}.</p>`:`<button class="sp-new" data-a="pcomp" data-v="1">${av(myLook(),C.name)}<span>What's on your mind, champ?</span><i>Post</i></button>`}</div>`:''}
 ${tab==='feed'?`<div class="sp-trend"><small>Trending in boxing</small>${trending().map(([h,d])=>`<div><b>${esc(h)}</b><span>${esc(d)}</span></div>`).join('')}</div>`:''}
 ${posts.map(post).join('')||`<p class="sp-empty">${tab==='men'?'No one has mentioned you yet. Win some fights.':tab==='you'?'You have not posted yet.':'Nobody is talking yet. Win some fights.'}</p>`}</div>${G.pcomp&&!done?`<div class="sp-dim" data-a="pcomp" data-v="0"></div><div class="sp-sheet"><b>Create a post</b>${MYPOSTS.map(q=>`<button class="sp-opt" data-a="post" data-v="${q.id}" ${q.ok()?'':'disabled'}><b>${q.n}</b><small>${q.d}</small></button>`).join('')}<button class="sp-cancel" data-a="pcomp" data-v="0">Cancel</button></div>`:''}</div>`}
function msgApp(head){const L=C.inbox||[];const th=G.pthread!=null?L.find(m=>m.u===G.pthread):null;
 const who=m=>m.sp?m.sp.n:m.o?(m.o.f||getF(m.o.id)||{name:'Promoter'}).name:m.type==='info'?'Team':'Message',col=m=>m.type==='fight'?'#c8202e':m.type==='sponsor'?'#e8a21f':'#3d7be8';
 if(th){th.new=false;const o=th.o,f=o&&(o.f||getF(o.id));
  return`<div class="ms"><div class="ms-top"><button class="pback" data-a="pthread" data-v="">‹</button><span class="ms-av" style="--c:${col(th)}">${esc(who(th)[0])}</span><div><b>${esc(who(th))}</b><small>${th.type==='fight'?'Fighter':th.type==='sponsor'?'Brand':'Your team'}</small></div></div>
  <div class="ms-thread"><small class="ms-day">${dateStr(th.w)}</small><p class="ms-b">${esc(th.d)}</p>
  ${o&&f?`<div class="ms-card"><small>FIGHT OFFER</small><b>vs ${esc(f.name)}</b><div class="ms-grid"><span>OVR<b>${f.ovr??ovrOf(f.rating)}</b></span><span>Rounds<b>${o.rounds}</b></span><span>Purse<b>${money(o.purse)}</b></span><span>Date<b>${dateStr(C.week+o.wk).replace(/, \d+$/,'')}</b></span></div>${o.rematch?'<i class="tagr">Rematch</i>':o.grudge?'<i class="tagr">Grudge match</i>':''}</div>`:''}
  ${th.sp?`<div class="ms-card sp2"><small>SPONSOR DEAL</small><b>${esc(th.sp.n)}</b><div class="ms-grid"><span>Weekly<b>${money(th.sp.wk)}</b></span><span>Per win<b>${money(th.sp.win)}</b></span><span>Length<b>${th.sp.left}w</b></span><span>On a loss<b>${th.sp.drop?'Drops you':'Stays'}</b></span></div></div>`:''}</div>
  <div class="ms-reply">${th.type==='info'?`<button class="btn sm" data-a="mailNo" data-v="${th.u}">Delete</button>`:`<button class="btn sm pri" data-a="mailYes" data-v="${th.u}">${th.type==='fight'?'Accept fight':'Sign the deal'}</button><button class="btn sm" data-a="mailNo" data-v="${th.u}">Decline</button>`}</div></div>`}
 return head('Messages')+`<div class="pscroll ms-list">${L.map(m=>`<button class="ms-row ${m.new?'new':''}" data-a="pthread" data-v="${m.u}"><span class="ms-av" style="--c:${col(m)}">${esc(who(m)[0])}</span><div><b>${esc(who(m))}</b><small>${esc(m.t)}</small></div><em>${ago(m.w)}${m.new?'<i></i>':''}</em></button>`).join('')||'<p class="pempty">No messages. Sponsors text when you have fans, and rivals text when you start winning.</p>'}</div>`}
function calApp2(head){const b=C.booked,fn=fightNight(),d0=new Date(2027,0,4+C.week*7),y=d0.getFullYear(),mo=d0.getMonth(),first=new Date(y,mo,1),days=new Date(y,mo+1,0).getDate(),off=(first.getDay()+6)%7;
 const fd=b?new Date(2027,0,4+b.week*7):null,ev=new Set((C.world.sched||[]).filter(e=>e.di===C.div).map(e=>{const d=new Date(2027,0,4+e.w*7);return d.getMonth()===mo?d.getDate():0}));
 let cells='';for(let i=0;i<off;i++)cells+='<i></i>';for(let dd=1;dd<=days;dd++){const isT=dd>=d0.getDate()&&dd<d0.getDate()+7&&true,isF=fd&&fd.getMonth()===mo&&fd.getDate()===dd;cells+=`<span class="${dd===d0.getDate()?'today':''} ${isT&&dd!==d0.getDate()?'wk':''} ${isF?'fight':''} ${ev.has(dd)?'ev':''}">${isF?'🥊':dd}</span>`}
 return head('Calendar')+`<div class="pscroll"><div class="cal-card"><div class="cal-hd"><b>${d0.toLocaleDateString('en-US',{month:'long'})}</b><span>${y}</span></div><div class="cal-dow">${['M','T','W','T','F','S','S'].map(x=>`<i>${x}</i>`).join('')}</div><div class="cal-grid">${cells}</div>
 <div class="cal-key"><span><i class="k1"></i>This week</span>${b?'<span>🥊 Fight</span>':''}<span><i class="k2"></i>Division fights</span></div></div>
 <div class="cal-days"><b>${C.ts||0}/${MAXS}</b> days used this week<div class="cal-bar">${Array.from({length:MAXS},(_,i)=>`<i class="${i<(C.ts||0)?'on':''}"></i>`).join('')}</div></div>
 ${b?`<div class="cal-next"><small>NEXT FIGHT</small><b>${fn?'Tonight!':dateStr(b.week).replace(/, \d+$/,'')}</b><span>${fn?'Go to the Fight menu':wksTxt(b.week-C.week)+' away'}</span></div>`:''}
 ${C.inj?`<div class="prow"><span>Injury</span><b class="neg">${esc(injTxt())}</b></div>`:''}
 <div class="row" style="flex-wrap:wrap">${fn?'':`<button class="btn sm" data-a="skip" data-v="1">+1 week</button><button class="btn sm" data-a="skip" data-v="4">+1 month</button>${b?'<button class="btn sm pri" data-a="skip" data-v="fight">Skip to fight</button>':''}`}</div>
 <p class="pnote">Coming up in ${esc(DIVS[C.div].n)}</p>${((C.world.sched||[]).filter(e=>e.di===C.div).sort((x,y)=>x.w-y.w).slice(0,4)).map(e=>`<div class="bx-row"><em>${dateStr(e.w).replace(/, \d+$/,'')}</em><span>${esc(C.world.f[e.a].name)} <i>vs</i> ${esc(C.world.f[e.b].name)}</span>${e.title?'<b class="bx-t">★</b>':''}</div>`).join('')||'<p class="pempty">Nothing scheduled.</p>'}</div>`}
const NEWSCAT=t=>/injur|healed/i.test(t)?['Injury','#e5484d']:/sign|deal/i.test(t)?['Business','#e8a21f']:/title|champion/i.test(t)?['Title','#c9a227']:/beat|lost to|drew|ko\b|KO\)|turns pro/i.test(t)?['Fight','#3d7be8']:['Camp','#2fbf71'];
function newsApp(head){const N=C.news||[];const top=N[0];
 return`<div class="nw"><div class="nw-mast"><button class="pback" data-a="phone" data-v="home">‹</button><b>The Daily Jab</b><small>${dateStr()}</small></div><div class="pscroll nw-body">
 ${top?`<div class="nw-top" style="--c:${NEWSCAT(top.t)[1]}"><i>${NEWSCAT(top.t)[0]} · ${ago(top.w)}</i><b>${esc(top.t)}</b></div>`:'<p class="pempty">No news yet.</p>'}
 ${N.slice(1,30).map(n=>{const[c,col]=NEWSCAT(n.t);return`<div class="nw-row" style="--c:${col}"><i>${c} · ${dateStr(n.w).replace(/, \d+$/,'')}</i><p>${esc(n.t)}</p></div>`}).join('')}</div></div>`}
function sponsApp(head){const S=C.spons||[],O=(C.inbox||[]).filter(m=>m.sp),fans=C.fans||0,nx=SPTIER.find(t=>t>fans),pv=SPTIER.filter(t=>t<=fans).pop()||0,pct=nx?Math.round((fans-pv)/(nx-pv)*100):100,TN=['Local','Regional','National','Global'];
 const logo=(n,t)=>`<span class="sn-logo t${t||0}">${esc(n.split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase())}</span>`;
 return head('Sponsors')+`<div class="pscroll"><div class="sn-sum"><div><small>Weekly income</small><b>${money(S.reduce((a,s)=>a+s.wk,0))}</b></div><div><small>Deals</small><b>${S.length}/3</b></div></div>
 ${S.map(s=>`<div class="sn-card">${logo(s.n,s.tier)}<div><b>${esc(s.n)}</b><small>${money(s.wk)}/wk · ${money(s.win)} per win${s.drop?' · leaves on a loss':''}</small><div class="sn-bar"><i style="width:${Math.min(100,s.left/Math.max(s.left,s.len||s.left)*100)}%"></i></div><small>${s.left} weeks left</small></div></div>`).join('')||'<p class="pempty">No sponsors yet. More fans bring bigger brands.</p>'}
 ${O.length?`<p class="pnote">Offers</p>${O.map(m=>`<div class="sn-card offer">${logo(m.sp.n,m.sp.tier)}<div><b>${esc(m.sp.n)}</b><small>${esc(m.d)}</small><div class="row" style="margin-top:.35em"><button class="btn sm pri" data-a="mailYes" data-v="${m.u}">Sign</button><button class="btn sm" data-a="mailNo" data-v="${m.u}">Decline</button></div></div></div>`).join('')}`:''}
 <div class="sn-tier"><div class="row sp"><b>${TN[SPTIER.filter(t=>t<=fans).length-1]||'Unsigned'}</b><small>${nx?`next tier at ${fansTxt(nx)} fans`:'Top tier'}</small></div><div class="sn-bar big"><i style="width:${pct}%"></i></div></div></div>`}
function boxingApp(head){const W=C.world,tab=G.pbx||'res',up=(W.sched||[]).slice().sort((x,y)=>x.w-y.w||(y.title-x.title)).slice(0,14),res=(W.res||[]).slice(0,14);
 return head('Boxing')+`<div class="bx-tabs">${[['res','Results'],['up','Upcoming']].map(([k,n])=>`<button class="${tab===k?'on':''}" data-a="pbx" data-v="${k}">${n}</button>`).join('')}</div><div class="pscroll">
 ${tab==='res'?(res.map(r=>`<div class="bx-res ${r.di===C.div?'mine':''} ${r.title?'bxt':''}"><small>${esc(DIVS[r.di].n)}${r.chg?' · NEW CHAMP':r.title?' · TITLE':''}</small><div><b>${esc(r.wn)}</b><i class="bx-m ${/KO/.test(r.m)?'ko':''}">${r.m}</i></div><span>def. ${esc(r.ls)}</span></div>`).join('')||'<p class="pempty">No results yet.</p>')
 :up.map(e=>`<div class="bx-row ${e.di===C.div?'mine':''}"><em>${dateStr(e.w).replace(/, \d+$/,'')}</em><span>${esc(W.f[e.a].name)} <i>vs</i> ${esc(W.f[e.b].name)}<small>${esc(DIVS[e.di].n)}</small></span>${e.title?'<b class="bx-t">★</b>':''}</div>`).join('')}
 <button class="btn sm" data-a="go" data-v="world" style="margin:.2em 0">Open full schedule</button></div>`}
function bankApp(head){const S=C.spons||[],last=C.hist.filter(h=>h.p!=null).slice(0,6),mh=C.mh||[],dd=mh.length>1?mh[mh.length-1]-mh[mh.length-2]:0;
 return head('Bank')+`<div class="pscroll"><div class="bk-card"><div class="row sp"><small>JAB BANK · DEBIT</small><i class="bk-chip"></i></div><b class="${C.money<0?'neg':''}">${money(C.money)}</b><span>${dd?`${dd>0?'▲':'▼'} ${money(Math.abs(dd))} last week`:'Available balance'}</span>${sparkL(mh,'#ffffff',22)}<small class="bk-nm">${esc(C.name.toUpperCase())}</small></div>
 <p class="pnote">Every week</p>
 <div class="bk-row"><i class="in">↓</i><span>Sponsors</span><b class="pos">+${money(S.reduce((a,s)=>a+s.wk,0))}</b></div>${C.phase==='am'?'<div class="bk-row"><i class="in">↓</i><span>Part-time job</span><b class="pos">+$120</b></div>':''}${staffPay()?`<div class="bk-row"><i class="out">↑</i><span>Team wages</span><b class="neg">−${money(staffPay())}</b></div>`:''}<div class="bk-row"><i class="out">↑</i><span>Gym fee per session</span><b class="neg">−${money(gymOf(C.gym).fee)}</b></div>
 <p class="pnote">Purses</p>${last.map(h=>`<div class="bk-row"><i class="in">🥊</i><span>${esc(h.n)}<small>${dateStr(h.w).replace(/, \d+$/,'')} · ${h.r}</small></span><b class="pos">+${money(h.p)}</b></div>`).join('')||'<p class="pempty">No purses yet.</p>'}
 <div class="bk-row tot"><span>Career purses</span><b>${money(C.pro.earn)}</b></div></div>`}
function homeApp(){const unr=unread(),sn=(C.social&&C.social.posts.filter(p=>!p.me&&p.u>(C.social.seen||0)).length)||0,b=C.booked,f=b?(b.o.f||getF(b.o.id)):null,day=new Date(2027,0,4+C.week*7);
 const ic=(k,n,c,bd)=>`<button class="papp" data-a="phone" data-v="${k}"><span class="pico" style="--c:${c}"><img src="${pxIcon(k)}" alt="">${bd?`<i class="badge">${bd}</i>`:''}</span><span>${n}</span></button>`;
 return`<div class="pwall2"><div class="hw-clock"><b>${7+(C.week*5+(C.ts||0)*3)%5}:${String((C.week*23+(C.ts||0)*11)%60).padStart(2,'0')}</b><span>${day.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</span></div>
 <div class="hw-wid"><div class="hw-w hwf" data-a="phone" data-v="cal"><small>🥊 NEXT FIGHT</small>${f?`<b>${esc(f.name.split(' ').pop())}</b><span>${fightNight()?'Tonight':wksTxt(b.week-C.week)}</span>`:'<b>None yet</b><span>Check the Fight menu</span>'}</div><div class="hw-w hwc" data-a="phone" data-v="bank"><small>💵 BANK</small><b>${money(C.money)}</b><span>${fansTxt(C.fans)} fans</span></div></div>
 <div class="pgrid">${ic('news','News','#d9442e')}${ic('spons','Sponsors','#d99a1e',(C.inbox||[]).filter(m=>m.sp).length)}${ic('boxing','Boxing','#2f6fd6')}${ic('cal','Calendar','#3d7be8')}</div>
 <div class="hw-dock">${ic('msg','Messages','#2fa84f',unr)}${ic('social','Ringside','#e0245e',sn)}${ic('bank','Bank','#12917f')}</div></div>`}

function phoneApp(a,head){let body='';
 if(a==='cal')return calApp2(head);if(a==='social')return socialApp(head);if(a==='msg')return msgApp(head);if(a==='news')return newsApp(head);if(a==='spons')return sponsApp(head);if(a==='boxing')return boxingApp(head);if(a==='bank')return bankApp(head);
 if(a==='cal')return calApp(head); else if(a==='msg'){const L=C.inbox||[];L.forEach(m=>m.new=false);body=head('Messages')+`<div class="pscroll">${L.map(m=>`<div class="pmsg"><div class="pfrom"><span class="pav" style="background:${m.type==='fight'?'#c8202e':m.type==='sponsor'?'#e8a21f':'#3d7be8'}">${esc((m.sp?m.sp.n:m.o?(getF(m.o.id)||{name:'?'}).name:m.t)[0])}</span><b>${esc(m.t)}</b><small>${dateStr(m.w).replace(/, \d+$/,'')}</small></div><p class="bub">${esc(m.d)}</p>
  ${m.type==='info'?`<button class="btn sm" data-a="mailNo" data-v="${m.u}">Delete</button>`:`<div class="row"><button class="btn sm pri" data-a="mailYes" data-v="${m.u}">${m.type==='fight'?`Accept · ${dateStr(C.week+m.o.wk).replace(/, \d+$/,'')}`:'Sign the deal'}</button><button class="btn sm" data-a="mailNo" data-v="${m.u}">Decline</button></div>`}</div>`).join('')||'<p class="pempty">No messages. Sponsors text when you have fans, and rivals text when you start winning.</p>'}</div>`}
 else if(a==='social'){C.social=C.social||{posts:[],seen:0,lp:-1};const P=C.social.posts;C.social.seen=P.reduce((m,p)=>Math.max(m,p.u),C.social.seen||0);const done=C.social.lp===C.week;
  body=head('Ringside')+`<div class="pscroll"><div class="pme">${av(myLook(),C.name)}<div><b>${esc(C.name)}</b><small>${handleOf(C.name)} · ${fansTxt(C.fans)} followers</small></div></div>
  <div class="ppost"><b>New post</b>${done?'<p class="pempty" style="margin:.3em 0 0">You already posted this week. Come back next week.</p>':MYPOSTS.map(q=>`<button class="pchoice" data-a="post" data-v="${q.id}" ${q.ok()?'':'disabled'}><b>${q.n}</b><small>${q.d}</small></button>`).join('')}</div>
  ${P.map(p=>`<div class="pfeed ${p.me?'mine':''}"><div class="pfrom"><span class="pav" style="background:${p.me?'#c8202e':p.kind==='media'?'#14a39a':'#5a4a9a'}">${esc((p.who||'?')[0].toUpperCase())}</span><b>${esc(p.who)}</b><small>${esc(p.h)} · ${dateStr(p.w).replace(/, \d+$/,'')}</small></div><p>${esc(p.t)}</p><small class="plike">♥ ${fansTxt(p.likes)}</small></div>`).join('')||'<p class="pempty">Nobody is talking about you yet. Win some fights.</p>'}</div>`}
 else if(a==='news'){body=head('News')+`<div class="pscroll">${C.news.map(n=>`<div class="pnews"><small>${dateStr(n.w).replace(/, \d+$/,'')}</small><p>${esc(n.t)}</p></div>`).join('')}</div>`}
 else if(a==='spons'){const S=C.spons||[],O=(C.inbox||[]).filter(m=>m.sp);body=head('Sponsors')+`<div class="pscroll"><p class="pnote">${S.length}/3 deals · ${money(S.reduce((a,s)=>a+s.wk,0))} a week</p>
  ${S.map(s=>`<div class="pspon"><span class="pav" style="background:${['#7a5a3a','#3d7be8','#c8202e','#e8a21f'][s.tier||0]}">${esc(s.n[0])}</span><div><b>${esc(s.n)}</b><small>${money(s.wk)}/week · ${money(s.win)} per win · ${s.left} weeks left${s.drop?' · drops you on a loss':''}</small></div></div>`).join('')||'<p class="pempty">No sponsors yet. More fans bring bigger brands.</p>'}
  ${O.length?`<p class="pnote" style="margin-top:.6em">Offers</p>${O.map(m=>`<div class="pspon offer"><span class="pav" style="background:#e8a21f">${esc(m.sp.n[0])}</span><div><b>${esc(m.sp.n)}</b><small>${esc(m.d)}</small><div class="row" style="margin-top:.3em"><button class="btn sm pri" data-a="mailYes" data-v="${m.u}">Sign</button><button class="btn sm" data-a="mailNo" data-v="${m.u}">Decline</button></div></div></div>`).join('')}`:''}
  <p class="pnote" style="margin-top:.6em">Next tier at ${fansTxt(SPTIER.find(t=>t>(C.fans||0))||SPTIER[3])} fans</p></div>`}
 else if(a==='boxing'){const W=C.world,up=(W.sched||[]).slice().sort((x,y)=>x.w-y.w).slice(0,8),res=(W.res||[]).slice(0,10);body=head('Boxing')+`<div class="pscroll"><p class="pnote">Results</p>${res.map(r=>`<div class="pnews"><small>${esc(DIVS[r.di].n)}${r.chg?' · New champion':r.title?' · Title':''}</small><p><b>${esc(r.wn)}</b> beat ${esc(r.ls)} (${r.m})</p></div>`).join('')||'<p class="pempty">No results yet.</p>'}
  <p class="pnote">Coming up</p>${up.map(e=>`<div class="pnews"><small>${dateStr(e.w).replace(/, \d+$/,'')} · ${esc(DIVS[e.di].n)}${e.title?' · Title':''}</small><p>${esc(W.f[e.a].name)} vs ${esc(W.f[e.b].name)}</p></div>`).join('')}<button class="btn sm" data-a="go" data-v="world" style="margin:.4em 0">Open full schedule</button></div>`}
 else if(a==='bank'){const S=C.spons||[],last=C.hist.filter(h=>h.p!=null).slice(0,6);body=head('Bank')+`<div class="pscroll"><div class="pbal"><small>Balance</small><b class="${C.money<0?'neg':''}">${money(C.money)}</b></div>
  <div class="prow"><span>Sponsors</span><b class="pos">+${money(S.reduce((a,s)=>a+s.wk,0))}/wk</b></div>${C.phase==='am'?'<div class="prow"><span>Part-time job</span><b class="pos">+$120/wk</b></div>':''}<div class="prow"><span>Gym fee</span><b class="neg">−${money(gymOf(C.gym).fee)}/session</b></div><div class="prow"><span>Career purses</span><b>${money(C.pro.earn)}</b></div>
  <p class="pnote" style="margin-top:.6em">Recent purses</p>${last.map(h=>`<div class="prow"><span>${dateStr(h.w).replace(/, \d+$/,'')} · ${esc(h.n)}</span><b class="pos">+${money(h.p)}</b></div>`).join('')||'<p class="pempty">No purses yet.</p>'}</div>`}
 return body}

function phonePanel(){const L=C.inbox||[];L.forEach(m=>m.new=false);
 return`<div class="row sp"><h3 class="h3" style="margin:0">Phone</h3><button class="btn sm" data-a="gpanel" data-v="">Close</button></div>
 ${L.map(m=>`<div class="pnl"><div class="row sp"><b>${esc(m.t)}</b><span class="note">${dateStr(m.w)}</span></div><p class="note" style="margin:.25em 0 .45em">${esc(m.d)}</p>
  ${m.type==='info'?`<button class="btn sm" data-a="mailNo" data-v="${m.u}">Dismiss</button>`:`<div class="row"><button class="btn sm pri" data-a="mailYes" data-v="${m.u}">${m.type==='fight'?`Accept · ${dateStr(C.week+m.o.wk)}`:'Sign the deal'}</button><button class="btn sm" data-a="mailNo" data-v="${m.u}">Decline</button></div>`}</div>`).join('')||'<p class="note">No new messages. Sponsors call when you have fans, and rivals call when you start winning.</p>'}
 <div class="pnl"><h3 class="h3">Sponsors <span class="tag">${(C.spons||[]).length}/3</span></h3>${(C.spons||[]).map(s=>`<div class="row sp" style="margin:.15em 0"><span><b>${esc(s.n)}</b> <span class="note">${s.left} weeks left${s.drop?' · drops you on a loss':''}</span></span><b class="pos">${money(s.wk)}/wk</b></div>`).join('')||'<p class="note" style="margin:0">None yet. More fans bring bigger sponsors.</p>'}</div>`}
function shopPanel(){const gm=gymR(),cat=G.gcat||'ring',stored=gm.items.filter(x=>x.i==null&&!x.wl);
 const tabs=[...GCATS,['style','Walls & floor'],['store',`Storage${stored.length?' ('+stored.length+')':''}`]];
 let body;
 if(cat==='style')body=`<p class="note" style="margin:0 0 .2em">Walls</p><div class="sw">${GWALLS.map(([c,n],i)=>`<button class="swc ${gm.wall===i?'on':''}" style="background:${c}" data-a="gwall" data-v="${i}" title="${n}"></button>`).join('')}</div>
  <p class="note" style="margin:.5em 0 .2em">Floor</p><div class="sw">${GFLOORS.map(([f,n])=>`<button class="btn sm fb ${gm.floor===f?'pri':''}" data-a="gfloor" data-v="${f}">${n}</button>`).join('')}</div>`;
 else if(cat==='store')body=stored.length?stored.map(x=>{const it=gItem(x.id);return`<div class="irow"><div><b>${esc(it.n)}</b><span>${perkTxt(it)}</span></div><button class="btn sm pri" data-a="gplace" data-v="${x.u}">Place</button></div>`}).join(''):'<p class="note">Nothing in storage. Select an item in your gym and tap Store to keep it here.</p>';
 else body=GITEMS.filter(i=>i.cat===cat).map(it=>{const n=gm.items.filter(x=>x.id===it.id).length;
  return`<div class="irow"><div><b>${esc(it.n)}</b><span>${perkTxt(it)}${n?` · own ${n}`:''}${it.w?` · ${it.w}×${it.d}`:''}</span></div><button class="btn sm pri" data-a="gbuy" data-v="${it.id}" ${C.money<it.p?'disabled':''}>${it.p?money(it.p):'Free'}</button></div>`}).join('');
 return`<div class="row sp"><h3 class="h3" style="margin:0">Shop</h3><span class="tag">${money(C.money)}</span><button class="btn sm" data-a="gpanel" data-v="">Close</button></div>
 <div class="gtabs">${tabs.map(([k,n])=>`<button class="${cat===k?'on':''}" data-a="gcat" data-v="${k}">${n}</button>`).join('')}</div>
 <p class="note" style="margin:.2em 0 .4em">Gear only helps while it's set out in your gym. The best piece in each category counts.</p><div class="ilist">${body}</div>`}
/* ----- shop: its own screen, with a picture of every item ----- */
/* ---- build helpers: undo, rotate, room settings, photo mode ---- */
function gSnap(){const gm=gymR();G.gundo=(G.gundo||[]).concat(JSON.stringify({items:gm.items,wall:gm.wall,floor:gm.floor,pat:gm.pat,time:gm.time,next:gm.next})).slice(-40)}
const FILTERS=[['none','Normal',''],['warm','Warm','sepia(.35) saturate(1.35) brightness(1.05)'],['noir','Noir','grayscale(1) contrast(1.25)'],['vapor','Vapor','hue-rotate(-28deg) saturate(1.7) contrast(1.05)'],['retro','Retro','sepia(.55) hue-rotate(-12deg) saturate(1.2) contrast(.95)'],['cool','Cool','hue-rotate(18deg) saturate(1.2) brightness(.98)']];
function roomTab(gm){const cur=gm.size||10,pat=gm.pat||(gm.wall<2?'brick':'plain'),tm=gm.time||'day';
 const fcol={rubber:'#3a3d48',wood:'#b07a4a',concrete:'#8a8a90',mat:'#2f5fb8',check:'#e9e2d0',marble:'#ececf2',dark:'#4a2f1c',red:'#8a1a24',grid:'#120f2e',canvas:'#ddd6c4',herring:'#b07e4a'};
 return`<h3 class="rmh">Gym size</h3><div class="shopgrid">${GSIZES.map(([n,nm,p])=>{const own=cur>=n,next=!own&&GSIZES.find(z=>z[0]>cur)[0]===n;return`<div class="scard ${cur===n?'on':''}"><div class="spic sizepic"><i style="--n:${n}"></i><span>${n}×${n}</span></div><b>${nm}</b><span>${n*n} tiles of floor${n>10?` · +${n*n-100} vs starter`:''}</span>
  <button class="btn sm ${next&&C.money>=p?'pri':''}" data-a="gsize" data-v="${n}" ${own||!next||C.money<p?'disabled':''}>${own?cur===n?'Your gym':'Owned':next?'Expand · '+money(p):'Expand the room first'}</button></div>`}).join('')}</div>
 <h3 class="rmh">Time of day</h3><div class="chips big">${GTIMES.map(([k,n,e])=>`<button class="${tm===k?'on':''}" data-a="gtime" data-v="${k}">${e} ${n}</button>`).join('')}</div><p class="note" style="margin:.2em 0 0">Lights, neon and screens glow in the evening and at night.</p>
 <h3 class="rmh">Wall color</h3><div class="sw wsw">${GWALLS.map(([c,n],i)=>`<button class="${gm.wall===i?'on':''}" style="background:${c}" data-a="gwall" data-v="${i}" title="${n}" aria-label="${n} walls"></button>`).join('')}</div>
 <h3 class="rmh">Wall finish</h3><div class="shopgrid">${GPATS.map(([k,n])=>`<button class="scard ${pat===k?'on':''}" data-a="gpat" data-v="${k}"><div class="spic patpic p-${k}" style="--wc:${(GWALLS[gm.wall]||GWALLS[0])[0]}"></div><b>${n}</b><span>${pat===k?'In use':'Free'}</span></button>`).join('')}</div>
 <h3 class="rmh">Floor</h3><div class="shopgrid">${GFLOORS.map(([f,n])=>`<button class="scard ${gm.floor===f?'on':''}" data-a="gfloor" data-v="${f}"><div class="spic floorpic f-${f}" style="--fc:${fcol[f]||'#555'}"></div><b>${n}</b><span>${gm.floor===f?'In use':'Free'}</span></button>`).join('')}</div>`}
function photoBar(){const f=G.photo.f||'none',tm=gymR().time||'day';
 return`<div class="phbar"><b>📷 Photo mode</b><div class="chips">${FILTERS.map(([k,n])=>`<button class="${f===k?'on':''}" data-a="phF" data-v="${k}">${n}</button>`).join('')}</div><div class="chips">${GTIMES.map(([k,n,e])=>`<button class="${tm===k?'on':''}" data-a="gtime" data-v="${k}" title="${n}">${e}</button>`).join('')}</div>
 <button class="btn sm pri" data-a="phSave">Save photo</button><button class="btn sm" data-a="phExit">Done</button></div>`}
async function savePhoto(){const src=document.querySelector('.gymcv');if(!src)return;const S=3,c=document.createElement('canvas');c.width=GW*S;c.height=GH*S+60;const q=c.getContext('2d');q.imageSmoothingEnabled=false;
 const fl=(FILTERS.find(z=>z[0]===G.photo.f)||FILTERS[0])[2];q.fillStyle='#0b0a1a';q.fillRect(0,0,c.width,c.height);q.filter=fl||'none';const bgc=document.querySelector('.gymbg');if(bgc)q.drawImage(bgc,0,0,GW*S,GH*S);q.drawImage(src,0,0,GW*S,GH*S);q.filter='none';
 q.fillStyle='#0b0a1a';q.fillRect(0,GH*S,c.width,60);q.fillStyle='#ffc83d';q.font='28px Bungee, Impact, sans-serif';q.textBaseline='middle';q.fillText(`${C.name.toUpperCase()}'S GYM`,24,GH*S+31);
 q.fillStyle='rgba(255,255,255,.6)';q.font='18px Rubik, Arial, sans-serif';q.textAlign='right';q.fillText(`Jawbreaker Boxing · ${dateStr()}`,c.width-24,GH*S+31);
 SFX.shutter();const blob=await new Promise(r=>c.toBlob(r,'image/png'));const fn=`${C.name.replace(/[^A-Za-z0-9 ]/g,'').trim().replace(/\s+/g,'-').toLowerCase()||'my'}-gym.png`;
 const dl=await getDL();if(dl){try{await dl.save({filename:fn,data:blob});SFX.coin();G.msg={t:'Photo saved.'}}catch(e){G.msg={t:e&&e.code==='declined'?'Photo not saved.':"Couldn't save the photo here.",bad:1}}return render()}
 try{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=fn;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);SFX.coin();G.msg={t:'Photo saved.'}}catch(e){G.msg={t:"Couldn't save the photo here.",bad:1}}render()}
/* ================= trophy room =================
   A separate room off the gym. Belts in a glass case, amateur medals and milestone cups on the left wall,
   posters of your biggest nights on the right. Everything can be hovered and tapped. */
const TRG=[['pro_win','First pro win'],['first_ko','First pro KO'],['streak5','5-fight win streak'],['top10','Top 10'],['top5','Top 5'],['champ','World champion'],['defend','First title defense'],['twobelts','Two-division champion']];
const TR={hits:[],hov:null,sel:null,cam:{z:1,x:240,y:135},tour:null,lights:1,sp:[],t:0,fx:{}};
const TRN=['City Open','State Championships','National Championships'],MEDC={gold:['#ffd23a','#b8860b'],silver:['#dfe5ee','#8a94a6'],bronze:['#d8894e','#8a4a22']};
function trophyData(){const p=C.pro,T=C.trophies||[],won=[0,0,0,0],first=[null,null,null,null],last=[null,null,null,null];
 for(const b of p.belts||[]){const m=/^(GBC|UPF|ICB|WPO) /.exec(b);won[m?BODIES.findIndex(x=>x.k===m[1]):0]++}
 for(const t of T){if(!first[t.bi])first[t.bi]=t;last[t.bi]=t}
 const held=C.phase==='pro'?beltsOf(C.world.divs[C.div],'YOU'):[];
 const posters=(C.hist||[]).filter(h=>h.p!=null&&h.r==='W'&&(/title|unif|defen/i.test(h.k||'')||/KO/.test(h.m||''))).slice(0,6);
 const medals=[0,1,2].map(t=>{const ms=(C.am.medals||[]).filter(m=>m.t===t);return ms.length?ms.sort((a,b)=>['gold','silver','bronze'].indexOf(a.type)-['gold','silver','bronze'].indexOf(b.type))[0]:null});
 const cups=TRG.map(([id,n])=>({id,n,got:(C.goals||[]).includes(id)}));
 return{won,first,last,held,posters,medals,cups,und:!!C.undisp}}
function trCup(g,x,y,got,k=1){const R=(a,b,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x+a*k),Math.round(y+b*k),Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k)))};
 const c=got?['#7a5410','#c8901e','#ffd23a','#fff3b0']:['#140d0a','#221812','#2c2018','#3a2a20'];
 R(-6,-15,12,9,c[1]);R(-5,-15,10,8,c[2]);R(-4,-15,3,6,c[3]);R(-9,-14,3,6,c[1]);R(8-2,-14,3,6,c[1]);R(-2,-6,4,3,c[1]);R(-5,-3,10,3,c[0]);R(-6,0,12,2,c[1])}
function trPoster(g,x,y,h,i){const w=38,ht=50;g.fillStyle='#0a0608';g.fillRect(x-1,y-1,w+2,ht+2);if(!h){g.fillStyle='#1a1214';g.fillRect(x,y,w,ht);g.strokeStyle='rgba(255,255,255,.08)';g.strokeRect(x+3.5,y+3.5,w-7,ht-7);g.fillStyle='rgba(255,255,255,.12)';g.font='bold 12px Bungee,sans-serif';g.textAlign='center';g.fillText('?',x+w/2,y+30);g.textAlign='left';return}
 const title=/title|unif|defen/i.test(h.k||''),bg=title?'#2a1d06':'#2a0a10',ac=title?'#ffc83d':'#ff4a5a';g.fillStyle=bg;g.fillRect(x,y,w,ht);
 for(let k=0;k<6;k++){g.fillStyle=`rgba(255,255,255,${.03+k*.008})`;g.beginPath();g.moveTo(x+w/2,y+18);g.lineTo(x+k*8-4,y+ht);g.lineTo(x+k*8+1,y+ht);g.fill()}
 g.fillStyle=ac;g.fillRect(x,y,w,7);g.fillStyle='#000';g.font='bold 6px Bungee,sans-serif';g.textAlign='center';g.fillText(title?'TITLE':'KNOCKOUT',x+w/2,y+5.5);
 g.fillStyle='#fff';g.font='bold 6.5px Bungee,sans-serif';const me=C.name.split(' ').pop().toUpperCase().slice(0,8),op=String(h.n||'').split(' ').pop().toUpperCase().slice(0,8);g.fillText(me,x+w/2,y+17);g.fillStyle=ac;g.font='bold 9px Bungee,sans-serif';g.fillText('VS',x+w/2,y+28);g.fillStyle='#fff';g.font='bold 6px Bungee,sans-serif';g.fillText(op,x+w/2,y+37);
 g.fillStyle='rgba(0,0,0,.5)';g.fillRect(x+4,y+41,w-8,7);g.fillStyle=ac;g.font='bold 6px Bungee,sans-serif';g.fillText(String(h.m||'W').slice(0,7),x+w/2,y+46.5);g.textAlign='left'}
function drawTrophy(c){const g=c.getContext('2d'),D=trophyData(),t=++TR.t,S=c.width/480;g.imageSmoothingEnabled=false;g.setTransform(S,0,0,S,0,0);
 // camera (tour)
 if(TR.tour){const S=TRSTOPS,T=TR.tour;T.t++;const i=Math.min(S.length-1,Math.floor(T.t/170)),k=ease(Math.min(1,(T.t%170)/60)),a=S[Math.max(0,i-1)],b=S[i],from=T.t<170?{x:240,y:135,z:1}:a;
  TR.cam={x:lerp(from.x,b.x,k),y:lerp(from.y,b.y,k),z:lerp(from.z,b.z,k)};if(T.t%170===1){TR.sel=null;trInfo(b.txt)}if(T.t>=S.length*170){TR.tour=null;TR.cam={x:240,y:135,z:1};trInfo()}}
 const Z=TR.cam;g.setTransform(Z.z*S,0,0,Z.z*S,(240-Z.x*Z.z)*S,(135-Z.y*Z.z)*S);TR.hits=[];
 const L=TR.lights;
 // walls
 const wg=g.createLinearGradient(0,0,0,200);wg.addColorStop(0,L?'#3a1e14':'#1c0e0a');wg.addColorStop(1,L?'#24120c':'#110806');g.fillStyle=wg;g.fillRect(-40,-40,560,242);
 for(let x=0;x<480;x+=32){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,10,1,140);g.fillStyle='rgba(255,200,150,.05)';g.fillRect(x+1,10,1,140)}
 g.fillStyle=L?'#1a0c08':'#0e0604';g.fillRect(-40,150,560,52);g.fillStyle='#c8901e';g.fillRect(-40,149,560,2);g.fillStyle='#6a4a12';g.fillRect(-40,151,560,1);
 for(let x=8;x<480;x+=48){g.strokeStyle='rgba(255,200,120,.08)';g.strokeRect(x+.5,157.5,38,36)}
 g.fillStyle='#120806';g.fillRect(-40,-40,560,50);g.fillStyle='#e8b52e';g.fillRect(-40,9,560,2);g.fillStyle='#8a6a16';g.fillRect(-40,11,560,1);
 // floor: dark marble checker with a sheen
 for(let r=0;r<6;r++){const y0=202+r*r*1.6+r*9,y1=202+(r+1)*(r+1)*1.6+(r+1)*9,n=10+r*2;for(let q=-2;q<n+2;q++){const x0=240+(q-n/2)*(480/n)*(1+r*.18),x1=x0+(480/n)*(1+r*.18);g.fillStyle=(q+r)%2?'#1b141c':'#241b26';g.fillRect(Math.floor(x0),Math.floor(y0),Math.ceil(x1-x0),Math.ceil(y1-y0))}}
 const fs=g.createLinearGradient(0,202,0,270);fs.addColorStop(0,'rgba(255,220,160,.1)');fs.addColorStop(1,'rgba(0,0,0,.3)');g.fillStyle=fs;g.fillRect(-40,202,560,90);
 // spotlights
 const cones=[[75,110,62],[240,0,96],[405,110,62]];for(const[x,ph,w]of cones){const sw=Math.sin(t*.012+ph)*5,cg=g.createLinearGradient(0,10,0,210);cg.addColorStop(0,`rgba(255,236,190,${L?.16:.26})`);cg.addColorStop(1,'rgba(255,236,190,0)');g.fillStyle=cg;g.beginPath();g.moveTo(x-6,10);g.lineTo(x+6,10);g.lineTo(x+w+sw,210);g.lineTo(x-w+sw,210);g.fill();g.fillStyle='#2a2a30';g.fillRect(x-5,10,10,5);g.fillStyle='#fff6d8';g.fillRect(x-3,14,6,1)}
 if(!L){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(-40,-40,560,350)}
 const hit=(x,y,w,h,o)=>TR.hits.push({x,y,w,h,...o});
 // ---- left wall: amateur medals + milestone cups
 g.fillStyle='#e8b52e';g.font='bold 8px Bungee,sans-serif';g.textAlign='center';g.fillText('AMATEUR',75,28);
 D.medals.forEach((m,i)=>{const x=38+i*37,sw=TR.fx['m'+i]?Math.sin((t-TR.fx['m'+i])*.25)*Math.max(0,1-(t-TR.fx['m'+i])/60)*.5:0,cy=74;g.fillStyle='#3a2a20';g.fillRect(x-1,36,3,3);
  g.save();g.translate(x,38);g.rotate(sw);if(m){const[c1,c2]=MEDC[m.type];g.fillStyle=['#c4323d','#2f6fd0','#2e9d57'][i];g.beginPath();g.moveTo(-6,0);g.lineTo(0,0);g.lineTo(-1,24);g.lineTo(-7,22);g.fill();g.fillStyle='#f2f2f2';g.beginPath();g.moveTo(0,0);g.lineTo(6,0);g.lineTo(7,22);g.lineTo(1,24);g.fill();
   g.fillStyle=c2;g.beginPath();g.arc(0,cy-38,10,0,7);g.fill();g.fillStyle=c1;g.beginPath();g.arc(0,cy-38,8.5,0,7);g.fill();g.fillStyle='rgba(255,255,255,.55)';g.fillRect(-4,cy-44,3,2);g.fillStyle=c2;g.font='bold 7px Bungee,sans-serif';g.fillText(String(i+1),0,cy-35)}
  else{g.strokeStyle='rgba(255,220,170,.18)';g.setLineDash([2,2]);g.beginPath();g.arc(0,cy-38,9,0,7);g.stroke();g.setLineDash([])}g.restore();
  g.fillStyle=m?'#d9c3a0':'#5a4a3e';g.font='bold 6px Bungee,sans-serif';g.fillText(['CITY','STATE','NATIONAL'][i],x,92);hit(x-11,36,22,52,{k:'medal',i,m})});
 for(const[y,from]of[[128,0],[184,4]]){g.fillStyle='#5a3418';g.fillRect(14,y,122,4);g.fillStyle='#8a5a2a';g.fillRect(14,y,122,1);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(16,y+4,118,3);
  for(let k=0;k<4;k++){const cp=D.cups[from+k],x=29+k*30,b=TR.fx['c'+(from+k)]?Math.abs(Math.sin((t-TR.fx['c'+(from+k)])*.3))*Math.max(0,1-(t-TR.fx['c'+(from+k)])/40)*5:0;trCup(g,x,y-b,cp.got,1.15);if(cp.got&&(t+k*37)%160<6){g.fillStyle='#fff';g.fillRect(x+3,y-16-b,1,3);g.fillRect(x+2,y-15-b,3,1)}hit(x-11,y-20,22,22,{k:'cup',i:from+k,cp})}}
 g.fillStyle='#e8b52e';g.font='bold 6px Bungee,sans-serif';g.fillText('MILESTONES',75,108);
 // ---- center: the belt case
 g.fillStyle='#e8b52e';g.fillRect(186,24,108,15);g.fillStyle='#7a5410';g.fillRect(186,37,108,2);g.fillStyle='#2a1a06';g.font='bold 9px Bungee,sans-serif';g.fillText('WORLD TITLES',240,35);
 g.fillStyle='#2a160c';g.fillRect(150,186,180,18);g.fillStyle='#4a2a14';g.fillRect(150,186,180,2);g.fillStyle='#120806';g.fillRect(146,48,188,6);g.fillStyle='#c8901e';g.fillRect(146,47,188,1);
 g.fillStyle='rgba(120,170,220,.07)';g.fillRect(152,54,176,132);g.fillStyle='#3a1418';g.fillRect(152,170,176,16);g.fillStyle='#5a1e24';g.fillRect(152,170,176,1);
 const pos=[[196,92],[284,92],[196,142],[284,142]];
 for(let i=0;i<4;i++){const[x,y]=pos[i],won=D.won[i],held=D.held.includes(i);
  g.fillStyle='#4a1a20';g.fillRect(x-30,y+12,60,5);g.fillStyle='#6a242c';g.fillRect(x-30,y+12,60,1);
  if(held){const pg=g.createRadialGradient(x,y,2,x,y,42);pg.addColorStop(0,BODIES[i].c+'88');pg.addColorStop(1,BODIES[i].c+'00');g.globalAlpha=.6+.4*Math.sin(t*.06+i);g.fillStyle=pg;g.fillRect(x-44,y-40,88,80);g.globalAlpha=1}
  if(won){drawBelt(g,x-36,x+36,y,i,1,(t+i*40)%120<8||TR.fx['b'+i]&&t-TR.fx['b'+i]<30)}else{g.globalAlpha=.16;drawBelt(g,x-36,x+36,y,i,1);g.globalAlpha=1;g.fillStyle='rgba(255,255,255,.4)';g.font='bold 6px Bungee,sans-serif';g.fillText(BODIES[i].k,x,y+28)}
  if(won>1){g.fillStyle='#000';g.fillRect(x+24,y-24,15,10);g.fillStyle='#ffc83d';g.fillRect(x+25,y-23,13,8);g.fillStyle='#2a1a06';g.font='bold 6px Bungee,sans-serif';g.fillText('×'+won,x+31.5,y-16.5)}
  if(held){g.fillStyle='#35e08b';g.font='bold 6px Bungee,sans-serif';g.fillText('HELD',x,y+25)}
  hit(x-38,y-18,76,40,{k:'belt',i})}
 for(let k=0;k<3;k++){g.fillStyle='rgba(255,255,255,.07)';g.beginPath();const sx=160+k*58+((t*.25)%40);g.moveTo(sx,56);g.lineTo(sx+8,56);g.lineTo(sx-14,184);g.lineTo(sx-22,184);g.fill()}
 g.strokeStyle='rgba(200,230,255,.22)';g.strokeRect(152.5,54.5,175,131);
 if(D.und){const sh=(t*2)%260-40;g.fillStyle='#000';g.fillRect(176,58,128,13);g.fillStyle='#ffc83d';g.fillRect(177,59,126,11);g.fillStyle='#2a1a06';g.font='bold 8px Bungee,sans-serif';g.fillText('UNDISPUTED',240,68);g.fillStyle='rgba(255,255,255,.6)';g.fillRect(176+Math.max(0,Math.min(124,sh)),59,4,11)}
 // ---- right wall: posters
 g.fillStyle='#e8b52e';g.font='bold 8px Bungee,sans-serif';g.fillText('BIG NIGHTS',405,28);g.textAlign='left';
 for(let i=0;i<6;i++){const x=346+(i%3)*41,y=40+Math.floor(i/3)*60,h=D.posters[i];trPoster(g,x,y,h,i);if(h)hit(x-1,y-1,40,52,{k:'poster',h})}
 // ---- name plate on the case base
 g.fillStyle='#120806';g.fillRect(190,189,100,13);g.fillStyle='#c8901e';g.fillRect(191,190,98,11);g.fillStyle='#ffd23a';g.fillRect(192,190,96,1);g.fillStyle='#2a1a06';g.textAlign='center';g.font='bold 6px Bungee,sans-serif';g.fillText((C.name.toUpperCase().slice(0,16))+(C.phase==='pro'?' · '+recStr(C.pro):''),240,198);g.textAlign='left';hit(190,189,100,13,{k:'plaque'});
 // dust motes in the light
 if(TR.dust==null)TR.dust=Array.from({length:40},()=>({x:Math.random()*480,y:Math.random()*200,v:Math.random()*.15+.03}));for(const q of TR.dust){q.y+=q.v;q.x+=Math.sin((t+q.y)*.02)*.1;if(q.y>205)q.y=12;const inC=cones.some(([cx])=>Math.abs(q.x-cx)<(q.y/210)*70);if(inC){g.fillStyle='rgba(255,240,200,.45)';g.fillRect(Math.round(q.x),Math.round(q.y),1,1)}}
 // sparkles from polishing
 TR.sp=TR.sp.filter(p=>p.t++<p.l);for(const p of TR.sp){p.x+=p.vx;p.y+=p.vy;p.vy+=.03;g.fillStyle=p.c;g.fillRect(Math.round(p.x),Math.round(p.y),p.t<4?2:1,p.t<4?2:1)}
 // hover outline
 const hv=TR.hov&&TR.hits.find(h=>h.k===TR.hov.k&&h.i===TR.hov.i&&h.h===TR.hov.h);if(hv){g.strokeStyle=`rgba(255,210,80,${.55+.4*Math.sin(t*.2)})`;g.lineWidth=1;g.strokeRect(Math.round(hv.x)+.5,Math.round(hv.y)+.5,Math.round(hv.w),Math.round(hv.h))}
 g.setTransform(S,0,0,S,0,0);const vg=g.createRadialGradient(240,135,170,240,135,320);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.5)');g.fillStyle=vg;g.fillRect(0,0,480,270);
 if(t<16){g.fillStyle=`rgba(0,0,0,${1-t/16})`;g.fillRect(0,0,480,270)}}
const TRSTOPS=[{x:75,y:110,z:2.1,txt:'<b>Amateur medals and milestones</b><span>Where it started. Tap a medal to give it a swing.</span>'},{x:240,y:118,z:1.75,txt:'<b>World titles</b><span>One stand for each sanctioning body: GBC, UPF, ICB and WPO. Win all four at once to go undisputed.</span>'},{x:405,y:100,z:2.1,txt:'<b>Big nights</b><span>Posters from your biggest wins: title fights and knockouts.</span>'},{x:240,y:135,z:1,txt:''}];
function trPt(c,e){const r=c.getBoundingClientRect(),sc=Math.max(r.width/480,r.height/270),ox=(r.width-480*sc)/2,oy=(r.height-270*sc)/2,sx=(e.clientX-r.left-ox)/sc,sy=(e.clientY-r.top-oy)/sc,Z=TR.cam;return{x:(sx-240)/Z.z+Z.x,y:(sy-135)/Z.z+Z.y}}
function trHit(p){for(let i=TR.hits.length-1;i>=0;i--){const h=TR.hits[i];if(p.x>=h.x&&p.x<=h.x+h.w&&p.y>=h.y&&p.y<=h.y+h.h)return h}return null}
function trInfo(html){const el=document.getElementById('trInfo');if(el)el.innerHTML=html||trInfoHtml()}
function trInfoHtml(){const D=trophyData(),nb=D.won.filter(Boolean).length,nm=D.medals.filter(Boolean).length,nc=D.cups.filter(c=>c.got).length;return`<b>${esc(C.name)}'s trophy room</b><span>${nb}/4 world titles · ${nm}/3 amateur medals · ${nc}/${D.cups.length} milestones · ${D.posters.length} posters. Tap anything to take a closer look.</span>`}
function trClick(h){const D=trophyData(),t=TR.t;if(!h){trInfo();return}
 if(h.k==='belt'){const i=h.i,B=BODIES[i],w=D.won[i],f=D.first[i],l=D.last[i],held=D.held.includes(i);
  if(w){TR.fx['b'+i]=t;const[x,y]=[[196,92],[284,92],[196,142],[284,142]][i];for(let k=0;k<26;k++)TR.sp.push({x:x+mr(-30,30),y:y+mr(-12,10),vx:mr(-.5,.5),vy:mr(-1.2,-.2),t:0,l:mri(18,34),c:pick(['#fff','#fff3b0','#ffc83d',B.c])});snd(1568,.08,'sine',.05);snd(2093,.14,'sine',.045,0,.06);snd(2637,.2,'sine',.03,0,.12)}else SFX.error&&SFX.error();
  trInfo(`<b style="color:${B.c==='#3a3a46'?'#d8d8e8':B.c}">${B.n} (${B.k})</b><span>${w?`Won ${w} time${w>1?'s':''}.${f?` First: ${esc(DIVS[f.div].n)}, ${dateStr(f.w)} vs ${esc(f.vs)} (${esc(f.m)}).`:''}${l&&l!==f?` Latest: ${dateStr(l.w)} vs ${esc(l.vs)}.`:''}${held?' <em class="pos">You hold it right now.</em>':''} Tap again to polish it.`:`Not won yet. Beat the ${B.k} champion in your division to put this belt in the case.`}</span>`)}
 else if(h.k==='medal'){TR.fx['m'+h.i]=t;if(h.m){snd(1318,.12,'triangle',.05);snd(1760,.18,'triangle',.04,0,.08)}trInfo(h.m?`<b>${h.m.type[0].toUpperCase()+h.m.type.slice(1)} medal</b><span>${TRN[h.i]}. ${h.m.type==='gold'?'Tournament champion.':h.m.type==='silver'?'Lost in the final.':'Made the semifinals.'}</span>`:`<b>${TRN[h.i]}</b><span>No medal here${C.phase==='pro'?'. You turned pro before winning one.':' yet. Reach the semifinals to earn one.'}</span>`)}
 else if(h.k==='cup'){TR.fx['c'+h.i]=t;if(h.cp.got)snd(988,.1,'square',.03);trInfo(`<b>${esc(h.cp.n)}</b><span>${h.cp.got?'Achieved. It earned its spot on the shelf.':'Locked. Complete this goal to earn the trophy.'}</span>`)}
 else if(h.k==='poster'){const p=h.h;SFX.shutter&&SFX.shutter();trInfo(`<b>${esc(p.k||'Fight')} · ${dateStr(p.w)}</b><span>${esc(C.name)} beat ${esc(p.n)} (${esc(p.m)})${p.p?` · purse ${money(p.p)}`:''}.</span>`)}
 else if(h.k==='plaque'){const p=C.pro;trInfo(`<b>Career</b><span>${C.phase==='pro'?`Pro ${recStr(p)}, ${p.ko} KOs, ${p.defenses} title defenses, ${p.belts.length} title wins. Best pound-for-pound: ${C.p4pBest!=null?'#'+(C.p4pBest+1):'unranked'}.`:`Amateur ${C.am.w}-${C.am.l}.`}${C.phase==='pro'?` Amateur ${C.am.w}-${C.am.l}.`:''}</span>`)}}
document.addEventListener('pointermove',e=>{const c=e.target&&e.target.closest&&e.target.closest('canvas[data-who=trophy]');if(!c){TR.hov=null;return}const h=trHit(trPt(c,e));TR.hov=h;c.style.cursor=h?'pointer':'default'});
document.addEventListener('click',e=>{const c=e.target&&e.target.closest&&e.target.closest('canvas[data-who=trophy]');if(!c||TR.tour)return;const h=trHit(trPt(c,e));TR.sel=h;trClick(h)});
const TRACT={
 trTour(){TR.tour={t:0};SFX.coin&&SFX.coin()},
 trLights(){TR.lights=TR.lights?0:1;snd(220,.06,'square',.04);snd(330,.06,'square',.04,0,.05)},
 async trPhoto(){const src=document.querySelector('canvas[data-who=trophy]');if(!src)return;const S=3,c=document.createElement('canvas');c.width=480*S;c.height=270*S+60;const q=c.getContext('2d');q.imageSmoothingEnabled=true;q.drawImage(src,0,0,480*S,270*S);q.fillStyle='#0b0a1a';q.fillRect(0,270*S,c.width,60);q.fillStyle='#ffc83d';q.font='28px Bungee, Impact, sans-serif';q.textBaseline='middle';q.fillText(`${C.name.toUpperCase()}'S TROPHY ROOM`,24,270*S+31);q.fillStyle='#9a96b8';q.font='18px Rubik, sans-serif';q.textAlign='right';q.fillText(`Jawbreaker Boxing · ${dateStr()}`,c.width-24,270*S+31);
  SFX.shutter();const blob=await new Promise(r=>c.toBlob(r,'image/png'));const fn=`${C.name.replace(/[^A-Za-z0-9 ]/g,'').trim().replace(/\s+/g,'-').toLowerCase()||'my'}-trophies.png`;const dl=await getDL();
  if(dl){try{await dl.save({filename:fn,data:blob});trInfo('<b>Photo saved</b><span>Your trophy room photo is downloading.</span>')}catch(e){trInfo('<b>Photo not saved</b><span></span>')}return}
  try{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=fn;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);trInfo('<b>Photo saved</b><span></span>')}catch(e){}}};
const trophyScr=()=>{TR.t=0;TR.tour=null;TR.cam={x:240,y:135,z:1};TR.sel=null;return`<div class="trs"><canvas class="spr trcv" data-who="trophy" width="1440" height="810" aria-label="Trophy room. Tap items for details."></canvas>
 <div class="trtop"><button class="btn" data-a="go" data-v="hub">‹ Back to gym</button><h1 class="h1">Trophy Room</h1><div class="row"><button class="btn sm" data-a="trTour">▶ Tour</button><button class="btn sm" data-a="trLights">💡 Lights</button><button class="btn sm" data-a="trPhoto">📷 Photo</button></div></div>
 <div id="trInfo" class="trinfo" aria-live="polite">${trInfoHtml()}</div></div>`};

/* ================= Empire: what to do with the money =================
   Big purchases. Performance items change your career, business items pay off, legacy items raise
   your legacy score, lifestyle items bring fans. Some have weekly upkeep. Anything can be sold for half. */
const EMP=[
 ['sci','Sports science team','Performance','🧪',250000,5000,'Halves the attribute loss from aging. Every birthday after 32 hurts less.'],
 ['recov','Recovery suite','Performance','🧊',400000,0,'Cryo, a hyperbaric chamber and a physio room. Fatigue drops 6 more every week.'],
 ['compound','Private training compound','Performance','🏟️',1500000,9000,'Your own world-class facility. All training gains +12%.'],
 ['promo','Your own promotion','Business','📣',3000000,0,'Promote your own fights. Purses +30% and you never pay fight costs again.'],
 ['academy','Youth academy','Legacy','🏫',1000000,4000,'A free gym for kids back home. +150 legacy and new fans every week.'],
 ['found','Charity foundation','Legacy','💝',500000,0,'Give back. +80 legacy and +5% fans right away.'],
 ['watch','Diamond watch','Lifestyle','⌚',80000,0,'Flashy. +3% fans.'],
 ['car','Supercar','Lifestyle','🚘',350000,0,'Gets you on every highlight reel. +6% fans.'],
 ['mansion','Mansion','Lifestyle','🏰',4000000,15000,'A house fit for a champion. +10% fans now and steady growth every week.'],
 ['jet','Private jet','Lifestyle','✈️',25000000,60000,'The ultimate flex. +20% fans now and big growth every week.']];
const empHas=k=>!!(C&&C.emp&&C.emp[k]);
const empUpkeep=()=>EMP.reduce((a,e)=>a+(empHas(e[0])?e[5]:0),0);
const EMPFX={found:()=>{C.legacyB=(C.legacyB||0)+80;C.fans=Math.round((C.fans||0)*1.05)},academy:()=>{C.legacyB=(C.legacyB||0)+150},watch:()=>{C.fans=Math.round((C.fans||0)*1.03+30)},car:()=>{C.fans=Math.round((C.fans||0)*1.06+80)},mansion:()=>{C.fans=Math.round((C.fans||0)*1.1+200)},jet:()=>{C.fans=Math.round((C.fans||0)*1.2+500)}};
function empWeek(){if(!C.emp)return;const up=empUpkeep();if(up){C.money-=up;if(C.money<0){const it=EMP.filter(e=>empHas(e[0])&&e[5]).sort((a,b)=>b[5]-a[5])[0];if(it){delete C.emp[it[0]];const back=Math.round(it[4]*.4);C.money+=back;news(`You couldn't keep up the payments. Your ${it[1].toLowerCase()} was sold for ${money(back)}.`);mail({type:'info',t:`${it[1]} sold`,d:`You fell behind on upkeep, so the ${it[1].toLowerCase()} went for ${money(back)}.`})}}}
 const g=(empHas('academy')?.002:0)+(empHas('mansion')?.002:0)+(empHas('jet')?.004:0);if(g)C.fans=Math.round((C.fans||0)*(1+g)+(empHas('academy')?15:0))}
const EMPS={sci:'Aging hurts half as much',recov:'Fatigue −6 more a week',compound:'+12% to all training',promo:'Purses +30%, no fight costs',academy:'+150 legacy, fans weekly',found:'+80 legacy, +5% fans',watch:'+3% fans',car:'+6% fans',mansion:'+10% fans, more weekly',jet:'+20% fans, more weekly'},EMPC={Performance:'#35e08b',Business:'#5aa9ff',Legacy:'#ffc83d',Lifestyle:'#ff6ad5'};
const empWorth=()=>EMP.reduce((a,e)=>a+(empHas(e[0])?e[4]:0),0);
const empScr=()=>{C.emp=C.emp||{};
 return`${msgHtml()}<div class="head"><div><h1 class="h1">Your empire</h1><p class="muted" style="margin:0">${money(C.money)} in the bank · ${money(empWorth())} in assets · upkeep ${money(empUpkeep())}/week · legacy bonus +${C.legacyB||0}</p></div><button class="btn" data-a="go" data-v="hub">Back to gym</button></div>
 <div class="empt5">${EMP.map(([k,n,cat,ic,cost,up,d])=>{const own=empHas(k),can=C.money>=cost,lock=k==='promo'&&C.phase!=='pro';
  return`<div class="pnl empx ${own?'own':''}" title="${esc(d)}"><span class="empcat" style="color:${EMPC[cat]}">${cat}</span><div class="empi">${ic}</div><b>${n}</b><span class="empfx">${EMPS[k]}</span><small>${money(cost)}${up?` · ${money(up)}/wk`:''}</small>
  ${own?`<button class="btn sm" data-a="empSell" data-v="${k}">✓ Owned · Sell</button>`:lock?'<span class="note" style="margin:0">Turn pro first</span>':`<button class="btn sm ${can?'pri':''}" data-a="empBuy" data-v="${k}" ${can?'':'disabled'}>${can?'Buy':'Need '+money(cost-C.money)}</button>`}</div>`}).join('')}</div>`};
const EMPACT={
 empBuy(v){const e=EMP.find(x=>x[0]===v);if(!e||empHas(v)||C.money<e[4])return;C.emp=C.emp||{};C.money-=e[4];C.emp[v]={w:C.week};EMPFX[v]&&EMPFX[v]();SFX.buy&&SFX.buy();news(`You buy a ${e[1].toLowerCase()}.`);
  try{if(e[2]==='Lifestyle')sPost(C.name,handleOf(C.name),pick([`New ${e[1].toLowerCase()}. Hard work pays.`,`Treated myself. ${e[1]}. Back to the gym tomorrow.`,`From the bottom to this. ${e[1]} 🙏`]),{me:true});else if(e[2]==='Legacy')sPost('Ringside Daily','@ringsidedaily',`${C.name} opens a ${e[1].toLowerCase()}${C.home?' in '+C.home:''}. Class act.`,{kind:'media'})}catch(x){}
  saveC();G.msg={t:`${e[1]} bought.${e[5]?` Upkeep ${money(e[5])}/week.`:''}`};render()},
 empSell(v){const e=EMP.find(x=>x[0]===v);if(!e||!empHas(v))return;delete C.emp[v];const back=Math.round(e[4]/2);C.money+=back;if(v==='academy')C.legacyB=Math.max(0,(C.legacyB||0)-150);news(`You sell your ${e[1].toLowerCase()} for ${money(back)}.`);saveC();G.msg={t:`Sold for ${money(back)}.`};render()}};

const GYMACT={
 gsize(v){const n=+v,z=GSIZES.find(q=>q[0]===n),gm=gymR();if(!z||n<=(gm.size||10)||C.money<z[2])return;C.money-=z[2];gm.size=n;setRoom(gm);G.gundo=[];SFX.build();G.msg={t:`Your gym is now ${n}×${n}. More room to build.`};saveC();render()},
 gtime(v){gymR().time=v;GSPR._sk=null;(SFX[v]||SFX.pick)();saveC();render()},
 gpat(v){gSnap();gymR().pat=v;SFX.paint();saveC();render()},
 grot(u){const x=gymR().items.find(y=>y.u===+u);if(!x||x.i==null)return;const was=!!x.r;x.r=!was;if(!fits(x,x.i,x.j,x.u)){x.r=was;G.msg={t:"No room to turn it here. Move it somewhere with more space.",bad:1};return render()}x.r=was;gSnap();x.r=!was;SFX.rotate();saveC();render()},
 gflip(u){const x=gymR().items.find(y=>y.u===+u);if(!x||!x.wl)return;const to=x.wl==='L'?'R':'L';for(const a of[x.a,...Array.from({length:GN*2},(_,k)=>.5+k/2)])if(wallFits(x,to,a,x.u)){gSnap();x.wl=to;x.a=a;SFX.place();saveC();return render()}G.msg={t:'No space on the other wall.',bad:1};render()},
 gundo(){const st=G.gundo||[];if(!st.length)return;const p=JSON.parse(st.pop()),gm=gymR();Object.assign(gm,p);G.gsel=null;GSPR._sk=null;SFX.undo();saveC();render()},
 radio(){const i=RADIO.findIndex(r=>r[0]===(SET.radio||'auto')),n=RADIO[(i+1)%RADIO.length];SET.radio=n[0];saveSet();SFX.radio();G.msg={t:`📻 Gym radio: ${n[1]}${n[0]==='auto'?' (changes with fight week and time of day)':''}`};render()},
 photo(){G.photo={f:'none'};G.build=false;G.gsel=null;G.gpanel=null;G.phone=null;SFX.pick();render()},
 phF(v){G.photo.f=v;render()},phExit(){G.photo=null;render()},phSave(){savePhoto()}};

const THUMB={};
function itemThumb(id){if(THUMB[id])return THUMB[id];const it=gItem(id),c=document.createElement('canvas');c.width=GW;c.height=GH;const g=sprCtx(c);setView(g,1,0,0);RG=g;
 if(it.wall)GDRAW.wall(it,'R',4);else GDRAW[it.cat](it,3,3,1);finishSprite(c,false);
 const d=g.getImageData(0,0,GW,GH).data;let x0=GW,y0=GH,x1=0,y1=0;for(let y=0;y<GH;y++)for(let x=0;x<GW;x++)if(d[(y*GW+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 if(x1<x0){THUMB[id]='';return''}const w=x1-x0+1,h=y1-y0+1,o=document.createElement('canvas');
 /* fixed 3:2 picture, art scaled up 4x with the shadow baked in, so every browser shows it whole */
 let bw=Math.max(w+6,30),bh=Math.max(h+6,20);if(bw<bh*1.5)bw=Math.ceil(bh*1.5);else bh=Math.ceil(bw/1.5);const K=4;o.width=bw*K;o.height=bh*K;
 const og=o.getContext('2d');og.imageSmoothingEnabled=false;const dx=((bw-w)>>1)*K,dy=(bh-3-h)*K;
 const sh=document.createElement('canvas');sh.width=w;sh.height=h;const sg=sh.getContext('2d');sg.drawImage(c,x0,y0,w,h,0,0,w,h);sg.globalCompositeOperation='source-in';sg.fillStyle='rgba(0,0,0,.4)';sg.fillRect(0,0,w,h);
 og.drawImage(sh,0,0,w,h,dx+K,dy+K*1.5,w*K,h*K);og.drawImage(c,x0,y0,w,h,dx,dy,w*K,h*K);THUMB[id]=o.toDataURL();return THUMB[id]}
const tierOf=it=>{let n=1,p=GITEMS.find(x=>x.up===it.id);while(p){n++;p=GITEMS.find(x=>x.up===p.id)}let m=n,q=it;while(q.up){m++;q=gItem(q.up)}return[n,m]};
SCR.shop=()=>{const gm=gymR(),cat=G.gcat||'ring',stored=gm.items.filter(x=>x.i==null&&!x.wl);
 const tabs=[['style','Room'],['bg','Backgrounds'],...GCATS,['store',`Storage${stored.length?' ('+stored.length+')':''}`]];let body;
 if(cat==='style')body=roomTab(gm);else if(cat==='bg')body=bgTab(gm);else if(cat==='style_old')body=`<div class="shopgrid">${GWALLS.map(([c,n],i)=>`<button class="scard ${gm.wall===i?'on':''}" data-a="gwall" data-v="${i}"><div class="spic" style="background:linear-gradient(135deg,${c},${shade(c,.7)})"><i class="brick"></i></div><b>${n} walls</b><span>${gm.wall===i?'In use':'Free'}</span></button>`).join('')}
  ${GFLOORS.map(([f,n])=>{const col={rubber:'#3a3d48',wood:'#b07a4a',concrete:'#8a8a90',mat:'#2f5fb8',check:'#e9e2d0'}[f];return`<button class="scard ${gm.floor===f?'on':''}" data-a="gfloor" data-v="${f}"><div class="spic floorpic f-${f}" style="--fc:${col}"></div><b>${n} floor</b><span>${gm.floor===f?'In use':'Free'}</span></button>`}).join('')}</div>`;
 else if(cat==='store')body=stored.length?`<div class="shopgrid">${stored.map(x=>{const it=gItem(x.id);return`<div class="scard"><div class="spic"><i class="sthumb" style="background-image:url(${itemThumb(it.id)})"></i></div><b>${esc(it.n)}</b><span>${perkTxt(it)}</span><button class="btn sm pri" data-a="gplace" data-v="${x.u}">Place in gym</button></div>`}).join('')}</div>`:'<p class="note">Nothing in storage. In Build mode, select an item and tap Store to keep it here.</p>';
 else{const list=GITEMS.filter(i=>i.cat===cat),dense=list.length>12;body=`<div class="shopgrid ${dense?'dense':''}">${list.map(it=>{const info=(it.wall?'Hangs on a wall':it.rug?`Floor mat · ${it.w}×${it.d}`:`Takes ${it.w}×${it.d} tiles`)+(it.up?` · upgrades to ${gItem(it.up).n}`:'');const n=gm.items.filter(x=>x.id===it.id).length,[t,tm]=tierOf(it),can=C.money>=it.p;
  return`<div class="scard ${n?'own':''}"><div class="spic">${tm>1?`<span class="tier">Tier ${t}/${tm}</span>`:''}${n?`<span class="owned">Owned ×${n}</span>`:''}<i class="sthumb" style="background-image:url(${itemThumb(it.id)})"></i>${dense?`<span class="tsz">${it.wall?'Wall':it.w+'×'+it.d}</span>`:''}</div>
  <b title="${esc(it.n)}">${esc(it.n)}</b><span title="${esc(perkTxt(it))}">${perkTxt(it)}</span>${dense?'':`<small>${esc(info)}</small>`}
  <button class="btn sm ${can&&!(!it.p&&n)?'pri':''}" data-a="sbuy" data-v="${it.id}" ${can&&!(!it.p&&n)?'':'disabled'}>${!it.p&&n?'Owned':it.p?'Buy '+money(it.p):'Free'}</button></div>`}).join('')}</div>`}
 return`${msgHtml()}<div class="head"><div><h1 class="h1">Gym shop</h1><p class="muted">Gear only helps while it's set out in your gym. The best piece in each category counts.</p></div><div class="row"><span class="cash">${money(C.money)}</span><button class="btn" data-a="shopBack">Back to gym</button></div></div>
 <div class="gtabs stabs">${tabs.map(([k,n])=>`<button class="${cat===k?'on':''}" data-a="scat" data-v="${k}">${n}</button>`).join('')}</div>
 <div class="pnl shopwrap" data-fit>${body}</div>`};

/* ----- music: small original chiptune loops, made with WebAudio ----- */
const MUS={cur:null,want:null,g:null,timer:null,step:0,next:0,nb:null};
/* ---- music v2: per-track instruments, bass lines, swing; more tracks ---- */
const NOTE=n=>440*Math.pow(2,(n-69)/12);
const S16=(...a)=>a; // readability helper for step lists
const TRACKS={
 menu:{bpm:126,len:64,chords:[[48,51,55],[44,48,51],[51,55,58],[46,50,53]],
  lead:[67,0,70,0,72,0,70,67,0,0,63,0,65,0,67,0, 68,0,67,0,65,0,63,0,65,0,0,0,60,0,0,0, 70,0,72,0,75,0,72,70,0,0,67,0,70,0,72,0, 74,0,72,0,70,0,67,0,70,0,0,0,0,0,0,0],
  leadB:[72,0,70,0,67,0,63,0,65,0,67,0,0,0,70,0, 68,0,0,0,67,0,65,0,63,0,0,0,58,0,0,0, 63,0,65,0,67,0,70,0,72,0,75,0,0,0,72,0, 74,0,0,0,72,0,70,0,67,0,0,0,0,0,0,0],
  kick:[0,4,8,12],snare:[4,12],hat:[2,6,10,14],hatV:.1,arp:1,lw:'square',lv:.035,ll:1.7,cw:'square',cv:.022,cl:3,ch:[0],bw:'triangle',bv:.22,bp:[0,2,4,6,8,10,12,14],bl:1.8},
 gym:{bpm:88,len:64,chords:[[53,56,60,63],[46,49,53,56],[51,55,58,62],[44,48,51,55]],
  lead:[0,0,72,0,0,75,0,72,0,0,0,0,70,0,68,0, 0,0,0,0,0,0,0,0,0,0,65,0,68,0,70,0, 0,0,72,0,0,75,0,77,0,0,75,0,72,0,0,0, 0,0,0,0,70,0,72,0,0,0,0,0,0,0,0,0],
  leadB:[0,0,65,0,68,0,70,0,0,0,72,0,0,0,70,0, 68,0,0,0,65,0,0,0,63,0,0,0,0,0,0,0, 0,0,70,0,0,72,0,75,0,0,77,0,75,0,72,0, 70,0,0,0,68,0,0,0,0,0,65,0,0,0,0,0],
  kick:[0,7,10],snare:[4,12],hat:[0,2,4,6,8,10,12,14],hatV:.07,lw:'triangle',lv:.07,ll:3,cw:'sine',cv:.045,cl:7,ch:[0,8],bw:'triangle',bv:.22,bp:[0,4,8,12],bl:3.6},
 walk:{bpm:100,len:32,chords:[[45,48,52],[45,48,52],[41,45,48],[43,47,50]],lead:[0,0,0,0,0,0,0,0,57,0,0,0,0,0,0,0, 0,0,0,0,0,0,0,0,55,0,0,0,59,0,0,0],
  kick:[0,3,8,11],snare:[4,12],hat:[2,6,10,14],hatV:.1,lw:'square',lv:.035,ll:1.7,cw:'square',cv:.022,cl:3,ch:[0],bw:'triangle',bv:.22,bp:[0,4,8,12],bl:3.6},
 // funky shop groove: walking bass, electric-piano chords
 shop:{bpm:108,len:64,swing:.12,chords:[[50,53,57,60],[43,47,50,53],[48,52,55,59],[45,49,52,55]],
  lead:[0,0,74,0,72,0,69,0,0,0,72,0,74,0,0,0, 0,0,71,0,74,0,77,0,76,0,74,0,0,0,0,0, 0,0,76,0,74,0,72,0,71,0,72,0,0,0,67,0, 0,0,69,0,73,0,76,0,0,0,73,0,0,0,0,0],
  kick:[0,10],snare:[4,12],hat:[0,2,4,6,8,10,12,14],hatV:.06,clap:[12],lw:'triangle',lv:.06,ll:1.6,cw:'sine',cv:.05,cl:1.4,ch:[0,3,6,11],bw:'triangle',bv:.24,bwalk:[0,4,7,9,12,9,7,4],bp:[0,2,4,6,8,10,12,14],bl:1.6},
 // fight: low pulse under the crowd
 fight:{bpm:120,len:32,quiet:.55,chords:[[40,43,47],[40,43,47],[36,40,43],[38,42,45]],lead:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0, 64,0,0,0,0,0,67,0,0,0,0,0,66,0,0,0],
  kick:[0,4,8,12],snare:[12],hat:[2,6,10,14],hatV:.05,lw:'sawtooth',lv:.02,ll:3,cw:'sine',cv:.03,cl:7,ch:[0],bw:'sawtooth',bv:.09,bp:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],bl:.8,bf:600},
 // training: upbeat workout
 train:{bpm:136,len:64,chords:[[45,49,52],[50,54,57],[47,50,54],[52,56,59]],
  lead:[69,0,0,71,0,73,0,76,0,0,73,0,71,0,69,0, 74,0,0,73,0,71,0,69,0,0,66,0,0,0,0,0, 69,0,0,71,0,73,0,76,0,0,78,0,76,0,73,0, 71,0,73,0,71,0,68,0,0,0,0,0,64,0,0,0],
  kick:[0,4,8,12],snare:[4,12],hat:[2,6,10,14],hatV:.09,clap:[4,12],arp:1,lw:'square',lv:.03,ll:1.6,cw:'square',cv:.018,cl:3,ch:[0],bw:'triangle',bv:.24,bp:[0,2,3,4,6,8,10,11,12,14],bl:1.2},
 // fight week: tense, heavy
 camp:{bpm:96,len:64,chords:[[41,44,48],[39,43,46],[37,41,44],[36,40,43]],
  lead:[0,0,0,0,65,0,0,0,68,0,0,0,67,0,65,0, 0,0,0,0,63,0,0,0,65,0,0,0,0,0,0,0, 0,0,0,0,65,0,0,0,68,0,0,70,0,0,72,0, 0,0,0,0,71,0,0,0,67,0,0,0,0,0,0,0],
  kick:[0,3,8,10],snare:[4,12],hat:[0,2,4,6,8,10,12,14],hatV:.06,lw:'square',lv:.03,ll:2.4,cw:'sawtooth',cv:.014,cl:7,ch:[0,8],bw:'sawtooth',bv:.1,bp:[0,3,6,8,11,14],bl:1.4,bf:700},
 // late-night lo-fi
 night:{bpm:74,len:64,swing:.18,crackle:1,chords:[[52,55,59,62],[57,60,64,67],[50,53,57,60],[55,59,62,65]],
  lead:[0,0,71,0,0,0,69,0,0,67,0,0,64,0,0,0, 0,0,0,0,0,0,0,0,62,0,64,0,0,0,0,0, 0,0,72,0,0,0,71,0,69,0,0,0,67,0,0,0, 0,0,64,0,0,0,62,0,0,0,0,0,0,0,0,0],
  kick:[0,7,10],snare:[4,12],snV:.18,hat:[2,6,10,14],hatV:.05,lw:'triangle',lv:.06,ll:2.6,cw:'sine',cv:.05,cl:7.5,ch:[0,8],bw:'sine',bv:.26,bp:[0,6,10],bl:2.4},
 // after a win: heroic anthem
 champ:{bpm:116,len:64,chords:[[48,52,55],[53,57,60],[55,59,62],[48,52,55]],
  lead:[72,0,0,0,76,0,79,0,0,0,76,0,79,0,84,0, 0,0,81,0,79,0,77,0,76,0,0,0,74,0,0,0, 72,0,0,0,76,0,79,0,0,0,84,0,83,0,81,0, 79,0,0,0,77,0,74,0,72,0,0,0,0,0,0,0],
  kick:[0,4,8,12],snare:[4,12],hat:[2,6,10,14],hatV:.09,crash:[0],lw:'square',lv:.04,ll:2,cw:'square',cv:.022,cl:3,ch:[0,8],bw:'triangle',bv:.24,bp:[0,4,8,12],bl:3},
 // after a loss: quiet and slow
 gloom:{bpm:70,len:32,chords:[[45,48,52],[41,45,48],[43,47,50],[40,43,47]],lead:[0,0,64,0,0,0,62,0,60,0,0,0,0,0,0,0, 0,0,60,0,0,0,59,0,57,0,0,0,0,0,0,0],
  kick:[0],snare:[],hat:[4,12],hatV:.04,lw:'triangle',lv:.06,ll:4,cw:'sine',cv:.045,cl:14,ch:[0],bw:'sine',bv:.2,bp:[0,8],bl:6}};
const RADIO=[['auto','Auto'],['gym','Chill'],['train','Hype'],['night','Lo-fi'],['shop','Funk'],['camp','Intense'],['off','Off']];
function mStep(T,i,t){const sx=60/T.bpm/4,bar=Math.floor(i/16)%T.chords.length,ch=T.chords[bar],s=i%16,q=T.quiet||1;if(T.swing&&s%2)t+=sx*T.swing;
 if(T.kick.includes(s))mTone(150,t,.18,'sine',.5*q,40);if(T.snare.includes(s)){mNoise(t,.14,1800,'bandpass',(T.snV||.32)*q);mTone(190,t,.08,'triangle',.12*q)}
 if(T.clap&&T.clap.includes(s)){mNoise(t,.1,1400,'bandpass',.2*q);mNoise(t+.012,.08,1400,'bandpass',.16*q)}if(T.hat.includes(s))mNoise(t,.04,7000,'highpass',(T.hatV||.08)*q);
 if(T.crash&&T.crash.includes(s)&&bar===0)mNoise(t,.9,5000,'highpass',.12*q);if(T.crackle&&Math.random()<.35)mNoise(t+Math.random()*sx,.012,3000,'highpass',.05);
 if(T.bp.includes(s)){let bn=ch[0]-12;if(T.bwalk)bn+=T.bwalk[(s>>1)%T.bwalk.length];if(T.bf)mToneF(NOTE(bn),t,sx*T.bl,T.bw,T.bv*q,T.bf);else mTone(NOTE(bn),t,sx*T.bl,T.bw,T.bv*q)}
 if(T.ch.includes(s))for(const n of ch)mTone(NOTE(n),t,sx*T.cl,T.cw,T.cv*q);
 if(T.arp&&s%2===1)mTone(NOTE(ch[(s>>1)%ch.length]+12),t,sx*.9,'square',.018*q);
 const L=((T.leadB&&MUS.loop%2)?T.leadB:T.lead)[i%T.lead.length];if(L)mTone(NOTE(L),t,sx*T.ll,T.lw,T.lv*q)}
function mToneF(f,t,d,type,v,fq){const o=AC.createOscillator(),fl=AC.createBiquadFilter(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);fl.type='lowpass';fl.frequency.value=fq;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(fl).connect(g).connect(MUS.g);o.start(t);o.stop(t+d+.03)}
function gymTrack(){const r=SET.radio||'auto';if(r==='off')return null;if(r!=='auto')return r;if(C&&C.booked&&C.booked.week-C.week<=1)return'camp';if(C&&C.gym2&&C.gym2.time==='night')return'night';return'gym'}
function musBus(){if(!AC)return null;if(!AMB)AMB=setInterval(ambTick,1100);if(!MUS.g){MUS.g=AC.createGain();MUS.g.gain.value=0;MUS.g.connect(AC.destination);const n=AC.sampleRate*.5;MUS.nb=AC.createBuffer(1,n,AC.sampleRate);const d=MUS.nb.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}return MUS.g}
function mTone(f,t,d,type,v,sl){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(sl)o.frequency.exponentialRampToValueAtTime(sl,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(MUS.g);o.start(t);o.stop(t+d+.03)}
function mNoise(t,d,fq,type,v){const s=AC.createBufferSource();s.buffer=MUS.nb;const f=AC.createBiquadFilter();f.type=type;f.frequency.value=fq;const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);s.connect(f).connect(g).connect(MUS.g);s.start(t);s.stop(t+d+.02)}
function musTick(){if(!AC)return;if(!BOOT.on&&(MUS.chk=(MUS.chk||0)+1)%5===0){const w=musWant();if(w!==MUS.cur&&w!==MUS.pend)musPlay(w)}if(!MUS.cur)return;const T=TRACKS[MUS.cur],sx=60/T.bpm/4;while(MUS.next<AC.currentTime+.25){mStep(T,MUS.step,MUS.next);MUS.step=(MUS.step+1)%T.len;if(MUS.step===0)MUS.loop=(MUS.loop||0)+1;MUS.next+=sx}}
function musLevel(){return SET.music&&SET.sound?SET.mvol*.55:0}
function musPlay(name){if(!AC||!musBus())return;if(MUS.cur===name&&MUS.pend==null){MUS.g.gain.setTargetAtTime(musLevel(),AC.currentTime,.3);return}
 if(MUS.pend===name)return;const t=AC.currentTime;MUS.g.gain.cancelScheduledValues(t);MUS.g.gain.setTargetAtTime(0,t,.12);
 MUS.pend=name;setTimeout(()=>{MUS.pend=null;MUS.cur=name;MUS.step=0;MUS.loop=0;MUS.next=AC.currentTime+.05;if(name)MUS.g.gain.setTargetAtTime(musLevel(),AC.currentTime,.4)},name&&MUS.cur?450:30);
 if(!MUS.timer)MUS.timer=setInterval(musTick,90)}
function musWant(){const s=G.scr;return FT.on?(FT.walk?'walk':FT.mode==='fight'&&!FT.spar?(SET.fmus===false?null:'fight'):'train'):['home','settings','create','ex','roster'].includes(s)?'menu':s==='prefight'?'walk':s==='shop'?'shop':s==='train'?'train':s==='post'?(G.post&&G.post.res&&G.post.res.win&&!G.post.res.draw?'champ':'gloom'):s==='legacy'||s==='trophy'||s==='hof'?'champ':gymTrack()}
function musSync(){if(!AC||BOOT.on)return;const w=musWant();MUS.want=w;musPlay(w)}

/* ----- sound effects for menus, the gym and the career ----- */
const SFX={
 buy(){snd(1046,.07,'square',.05);snd(1568,.25,'square',.05,0,.07);noise(.08,6000,'highpass',.25,.05)},
 sell(){[1318,1046,784].forEach((f,i)=>snd(f,.09,'square',.04,0,i*.06))},
 upgrade(){[523,659,784,1046,1318].forEach((f,i)=>snd(f,.12,'square',.045,0,i*.055))},
 place(){thump(.5,380);snd(120,.08,'sine',.12,60)},
 pick(){snd(700,.05,'triangle',.06,900)},
 week(){noise(.09,2600,'bandpass',.35,0,1.2);snd(880,.04,'square',.03,0,.05)},
 ring(){for(let k=0;k<2;k++)for(let i=0;i<6;i++)snd(i%2?1180:1480,.05,'square',.035,0,k*.42+i*.05)},
 coin(){snd(988,.06,'square',.05);snd(1318,.3,'square',.05,0,.06)},
 error(){snd(140,.16,'square',.05,110)},
 booked(){snd(1320,.6,'triangle',.08);snd(1980,.4,'sine',.04,0,.02)},
 train(){[392,494,587,784].forEach((f,i)=>snd(f,.1,'triangle',.08,0,i*.05))},
 rest(){[784,659,523].forEach((f,i)=>snd(f,.2,'sine',.07,0,i*.12))},
 zoom(v){snd(v==='in'?660:440,.05,'sine',.05,v==='in'?880:330)}};
/* ---- more sound effects ---- */
Object.assign(SFX,{
 levelUp(){[523,659,784,1047,1319].forEach((f,i)=>snd(f,.14,'square',.045,0,i*.05));snd(2093,.5,'sine',.04,0,.27);noise(.3,8000,'highpass',.12,.25)},
 goal(){[659,784,988].forEach((f,i)=>snd(f,.12,'square',.05,0,i*.09));snd(1319,.55,'triangle',.07,0,.27);snd(1976,.4,'sine',.03,0,.3)},
 debut(){[392,523,659,784].forEach((f,i)=>snd(f,.22,'square',.05,0,i*.16));snd(1047,.9,'square',.05,0,.64);snd(523,.9,'triangle',.08,0,.64);noise(1,5000,'highpass',.15,.64);crowd(.8,.2)},
 ko(){snd(70,.6,'sine',.35,30);noise(.5,500,'lowpass',.9);noise(.9,5200,'highpass',.2,.05)},
 streak(){for(let i=0;i<10;i++)snd(300+i*90,.06,'sawtooth',.03,0,i*.035);noise(.4,3000,'bandpass',.2,.32,.7);snd(1175,.4,'square',.04,0,.36)},
 rankUp(){[784,988,1175,1568].forEach((f,i)=>snd(f,.1,'triangle',.07,0,i*.07));snd(1568,.4,'sine',.04,0,.3)},
 belt(){[523,523,523,659,784,659,784,1047].forEach((f,i)=>snd(f,i===7?.9:.16,'square',.05,0,[0,.14,.28,.42,.62,.82,.96,1.16][i]));noise(1.2,5000,'highpass',.18,1.16);crowd(1,.3)},
 notify(){snd(880,.08,'sine',.07);snd(1320,.18,'sine',.06,0,.1)},
 injury(){noise(.12,900,'lowpass',.9);snd(220,.1,'square',.05,90);snd(160,.3,'triangle',.07,0,.12);snd(120,.4,'triangle',.06,0,.3)},
 lift(){snd(330,.05,'triangle',.06,520)},
 rotate(){for(let i=0;i<3;i++)noise(.025,3000,'bandpass',.25,i*.045,4)},
 store(){thump(.4,300);snd(180,.06,'square',.03,0,.05)},
 undo(){snd(900,.12,'triangle',.05,420)},
 paint(){noise(.18,1200,'bandpass',.5,0,.8);snd(500,.05,'sine',.05,300,.05)},
 build(){for(let i=0;i<4;i++){thump(.6,500);noise(.05,2400,'bandpass',.4,i*.18,3)}[523,659,784,1047].forEach((f,i)=>snd(f,.1,'square',.04,0,.75+i*.07))},
 shutter(){noise(.03,4000,'highpass',.6);noise(.05,1500,'bandpass',.5,.06,2);snd(2400,.04,'sine',.03,0,.02)},
 cash(){noise(.05,5000,'highpass',.3);snd(2637,.08,'square',.035,0,.03);snd(3136,.2,'square',.035,0,.1)},
 post(){snd(500,.12,'sine',.06,1400);noise(.12,3000,'bandpass',.2,0,1.2)},
 app(){snd(1200,.04,'sine',.04,1600)},
 day(){for(let k=0;k<3;k++)for(let i=0;i<3;i++)snd(2600+k*300+i*200,.04,'sine',.025,3400,k*.22+i*.05)},
 eve(){[392,494,587].forEach((f,i)=>snd(f,.5,'sine',.05,0,i*.08))},
 night(){for(let k=0;k<6;k++)snd(4200,.025,'square',.012,0,k*.07+(k>2?.3:0))},
 start(){snd(110,.4,'sawtooth',.05,220);[262,330,392,523].forEach((f,i)=>snd(f,.18,'square',.05,0,.2+i*.07));noise(.5,6000,'highpass',.15,.48)},
 clapper(){for(let i=0;i<3;i++){noise(.03,2200,'bandpass',.9,i*.14,6);snd(1100,.02,'square',.04,0,i*.14)}},
 corner(){noise(.25,2500,'bandpass',.25,0,.7);thump(.5,260)},
 endBells(){for(let i=0;i<4;i++)snd(1320,.4,'triangle',.09,0,i*.22)},
 radio(){noise(.2,2200,'bandpass',.3,0,.6);snd(800,.05,'square',.03,1200,.16)}});
/* gym ambience: the gym sounds busy while you're in it */
let AMB=null;
function ambTick(){if(!AC||!SET.sound||!C||G.scr!=='hub'||FT.on||G.phone||G.gpanel||BOOT.on)return;const its=gPlaced(),has=p=>its.some(x=>x.id.startsWith(p)),v=.35,tm=(C.gym2&&C.gym2.time)||'day',r=Math.random();
 if(r<.28&&has('bag'))thump(.18*v*3,420);
 else if(r<.38&&has('sb')){for(let i=0;i<4;i++)noise(.02,2600,'bandpass',.12*v*2,i*.07,3)}
 else if(r<.46&&has('jr')){for(let i=0;i<3;i++)noise(.015,5000,'highpass',.08*v*2,i*.2)}
 else if(r<.52&&has('ring')){noise(.05,1500,'lowpass',.22*v*2);if(Math.random()<.4)noise(.05,1600,'lowpass',.2*v*2,.18)}
 else if(r<.55&&(has('rack')||has('dbrack'))){snd(1800,.12,'triangle',.02,0);snd(2400,.1,'sine',.012,0,.01)}
 else if(r<.58&&has('arcade')){[880,1175,1568].forEach((f,i)=>snd(f,.05,'square',.012,0,i*.06))}
 else if(r<.6)snd(2400,.18,'sine',.012,0)// coach whistle, very soft
 if(tm==='night'&&Math.random()<.35)snd(4300,.02,'square',.006,0,.1)}

function itemCard(x){const it=gItem(x.id),nx=it.up?gItem(it.up):null,cost=nx?Math.max(0,nx.p-Math.round(it.p*.5)):0;
 return`<div class="gitem"><div><b>${esc(it.n)}</b><span>${perkTxt(it)}</span></div><div class="row">
 ${nx?`<button class="btn sm pri" data-a="gup" data-v="${x.u}" ${C.money<cost?'disabled':''}>Upgrade to ${esc(nx.n)} · ${money(cost)}</button>`:''}
 ${x.i!=null?`<button class="btn sm" data-a="grot" data-v="${x.u}" title="Turn it 90°">⟳ Rotate</button>`:''}${x.wl?`<button class="btn sm" data-a="gflip" data-v="${x.u}">⇄ Other wall</button>`:''}<button class="btn sm" data-a="gstore" data-v="${x.u}">Store</button><button class="btn sm" data-a="gsell" data-v="${x.u}">Sell ${money(Math.round(it.p*.5))}</button></div></div>`}

/* ----- profile: stats, condition, team ----- */
SCR.profile=()=>{const g=gymOf(C.gym),lim=limitOf(C.div),over=C.weight-lim,pr=C.pro.promo,r=myRank(),champ=C.phase==='pro'&&isChamp(C.world.divs[C.div],'YOU');
 return`${msgHtml()}<div class="head"><div class="who">${av(myLook(),C.name)}<div><h1 class="h1" style="margin:0">${esc(C.name)}${C.nick?` <span class="gold" style="font-size:.6em">“${esc(C.nick)}”</span>`:''}</h1><p class="muted" style="margin:0">${esc(DIVS[C.div].n)} · ${STN[C.look.stance||'orth']} ${styleOf(C.style).n.toLowerCase()} · Age ${age()}${C.home?' · '+esc(C.home):''}</p></div></div><button class="btn" data-a="go" data-v="hub">Back</button></div>
 <div class="hub"><div class="col"><div class="pnl"><div class="row sp"><h3 class="h3" style="margin:0">Attributes</h3><span class="tag">OVR ${ovrStats(C.stats)} · cap ${ovrCap()}</span></div>${statBars(C.stats)}<p class="note">${ftin(C.height)} tall · ${C.reach}″ reach · Your cap is set by ${capWhy()}. It rises with age (up to 28) and with fights.</p></div></div>
 <div class="col"><div class="pnl"><h3 class="h3">Condition</h3><div class="st"><span>Fatigue</span><div class="bar"><i style="width:${C.fat}%;background:${C.fat>60?'#ff6b6b':C.fat>30?'#ffb03f':'#53d18a'}"></i></div><b>${Math.round(C.fat)}</b></div>
  ${C.inj?`<p class="neg" style="margin:.4em 0 0"><b>Injured:</b> ${esc(injTxt())}</p>`:''}<p class="note" style="margin:.3em 0 0">Training this week: ${C.ts||0}/${MAXS} sessions · injury risk ${Math.round(injRisk()*100)}% next session</p><p style="margin:.4em 0 .1em"><b>${C.weight.toFixed(1)} lb</b> <span class="muted">· limit ${lbTxt(C.div)}</span></p><p class="note" style="margin:0 0 .4em">${lim===Infinity?'No limit at heavyweight.':over>0?`<span class="neg">${over.toFixed(1)} lb over. Cut before your next fight.</span>`:`On weight, ${(-over).toFixed(1)} lb to spare.`}</p>
  <div class="row"><button class="btn sm" data-a="wGo">Cut or gain weight in Training</button></div></div>
  <div class="pnl"><h3 class="h3">Team</h3><p style="margin:0"><b>${g.n}</b> <span class="note">${gymPerk(g)}</span></p>
  <p style="margin:.4em 0 0">${C.phase==='am'?'<span class="muted">Amateurs have no promoter.</span>':pr?`<b>${esc(pr.n)}</b> <span class="note">${pr.left} fight${pr.left===1?'':'s'} left · purses ×${pr.purse} · costs covered</span>`:'<b>No promoter</b> <span class="note">You cover your own fight costs.</span>'}</p>
  <p style="margin:.4em 0 0"><b>Sponsors</b> <span class="note">${(C.spons||[]).map(x=>esc(x.n)+' '+money(x.wk)+'/wk').join(' · ')||'None yet'}</span></p>
  <p style="margin:.4em 0 0"><b>Staff</b> <span class="note">${Object.entries(C.staff||{}).map(([r,x])=>`${STAFF[r].n}: ${esc(x.n)}`).join(' · ')||'Nobody hired yet'}${staffPay()?` · ${money(staffPay())}/week`:''}</span></p>
  <div class="row" style="margin-top:.5em"><button class="btn sm pri" data-a="go" data-v="team">Hire staff</button><button class="btn sm" data-a="go" data-v="gym">Change gym</button></div></div></div>
 <div class="col"><div class="pnl"><h3 class="h3">Career</h3><p style="margin:0 0 .5em"><b>${C.phase==='am'?C.am.w+'-'+C.am.l+' amateur':recStr(C.pro)+' pro'}</b> · ${fansTxt(C.fans)} fans${C.phase==='pro'?` · ${champ?'Champion':r>RMAX?'Unranked':'Ranked #'+r}`:''}</p>
  <div class="acts"><button class="act" data-a="go" data-v="history"><b>Record</b><span>Fight history</span></button><button class="act" data-a="home"><b>Save &amp; exit</b><span>Main menu</span></button><button class="act" data-a="go" data-v="retire"><b>Retire</b><span>End career</span></button></div></div></div></div>`};

/* ----- offers & tale of the tape ----- */
const kindOf=o=>o.unify?['Unification','gold']:KIND[o.kind];
const KIND={title:['Title fight','gold'],defense:['Title defense','gold'],step:['Step up','red'],even:['Even match','blue'],tune:['Tune-up','green'],am:['Amateur bout','blue'],ex:['Exhibition','blue']};
SCR.offers=()=>{const L=divList(C.div),over=C.weight-limitOf(C.div);
 return`<div class="head"><div><h1 class="h1">Fight offers</h1><p class="muted">${esc(DIVS[C.div].n)} · ${ovrStats(C.stats)} OVR · ${fansTxt(C.fans)} fans · ${C.pro.promo?esc(C.pro.promo.n):'No promoter, club shows only'}</p></div><button class="btn" data-a="go" data-v="hub">Back</button></div>
 ${over>0?`<div class="toast bad">You're ${over.toFixed(1)} lb over. Fight now and you miss weight and lose 25% of your purse.</div>`:''}
 <div class="offl">${C.offers.slice(0,4).map((o,i)=>{const f=getF(o.id),pos=L.findIndex(v=>v.id===o.id),net=o.purse-o.exp,k=kindOf(o);
  return`<div class="pnl offer"><div><span class="tag ${k[1]}">${k[0]}</span> <span class="tag">${o.rounds} rounds</span> ${offerTags(o)}<h3>${esc(f.name)}</h3>
  <p class="meta" style="margin:0">${f.nick?`“${esc(f.nick)}” · `:''}${styleOf(f.style).n} · ${recStr(f)} (${f.ko} KO) · ${f.journey?'Unranked':rankLbl(C.div,f)} · <b>${f.ovr??ovrOf(f.rating)} OVR</b></p>
  <p class="meta" style="margin:.15em 0 0">${esc(o.venue.n)} · ${dateStr(C.week+o.wk)} (${o.wk} weeks)</p></div>
  <div class="money"><span>Purse</span><b>${money(o.purse)}</b><span>Fight costs</span><b class="${o.exp?'neg':''}">${o.exp?'−'+money(o.exp):'Covered'}</b><span>Net</span><b class="${net<0?'neg':'pos'}">${money(net)}</b><span>Fans if you win</span><b class="pos">+${fansTxt(fanGain(o,true,false))}</b></div>
  <button class="btn pri" data-a="offer" data-v="${i}">Tale of the tape</button></div>`}).join('')||'<div class="pnl">No offers right now. Train or rest and check back.</div>'}</div>`};
function tapeRow(a,label,b,adv){return`<div class="l ${adv===1?'adv':''}">${a}</div><div class="c">${label}</div><div class="r ${adv===-1?'adv':''}">${b}</div>`}
const cmp=(a,b)=>a>b?1:b>a?-1:0;
SCR.prefight=()=>{const o=G.offer,f=o.f||getF(o.id),me=G.me,os=oppStats(f),ms=me.stats,k=kindOf(o);
 const myRating=C&&G.fctx==='career'&&C.phase==='pro'?Math.round(C.pro.rating):null;
 return`<div class="head"><div><span class="tag ${k[1]}">${k[0]}</span> <span class="tag">${o.rounds} rounds</span>${G.fctx==='career'?' '+offerTags(o):''}${o.label?` <span class="muted">${esc(o.label)}</span>`:''}<h1 class="h1" style="margin-top:.2em">Tale of the tape</h1></div><button class="btn" data-a="back">Back</button></div>
 <div class="tt"><div>${spr('me')}<div class="nm" style="color:#ff9a9a">${esc(me.name)}</div></div>
 <div class="pnl"><div class="tape">
  ${tapeRow(me.rec,'Record',recStr(f)+` (${f.ko} KO)`,0)}
  ${tapeRow(ovrStats(ms),'Overall',f.ovr??ovrOf(f.rating),cmp(ovrStats(ms),f.ovr??ovrOf(f.rating)))}
  ${tapeRow(me.age,'Age',f.age,0)}${tapeRow(ftin(me.height),'Height',ftin(f.height),cmp(me.height,f.height))}${tapeRow(me.reach+'″','Reach',f.reach+'″',cmp(me.reach,f.reach))}
  ${tapeRow(STN[(me.look&&me.look.stance)||'orth'],'Stance',STN[stanceOf(f)],0)}${tapeRow(styleOf(me.style).n,'Style',styleOf(f.style).n,0)}
  ${SK.map(s=>tapeRow(Math.round(ms[s]),SN[s],os[s],cmp(ms[s],os[s]))).join('')}
 </div>${o.head?`<p class="note">Main event: ${esc(headTxt(o.head))}</p>`:''}${G.fctx==='career'&&o.kind!=='am'?`<p class="note">${CARDS[o.card||'club'].n}, ${BILL[o.bill||0][0].toLowerCase()} at ${esc(o.venue?o.venue.n:'')}. Purse ${money(o.purse)}${o.exp?`, costs ${money(o.exp)}`:''}. ${C.weight>limitOf(C.div)?'<span class="neg">You will miss weight.</span>':'On weight.'} ${C.fat>30?`Fatigue ${Math.round(C.fat)}: you start at ${Math.round(Math.max(45,100-(C.fat-30)*.8))}% health.`:''}</p>`:''}
 <p class="note"><b class="gold">Corner:</b> ${esc(tipFor(f))}</p>
 ${(()=>{if(!o.jn)o.jn=pickJudges();return`<p class="note"><b class="gold">Judges:</b> ${o.jn.map(n=>`${esc(n)} <span class="muted">(${JSS[jStyle(n)]})</span>`).join(' · ')}</p>`})()}
 ${G.fctx==='career'?`<p class="note"><b class="gold">Side goals</b> <span class="muted">(optional bonus)</span>: ${stakesFor(o).map(k=>stakeTxt(k,o)).join(' · ')}</p>`:''}
 <div class="row" style="margin-top:.6em;justify-content:center">${G.fctx==='career'&&o.kind!=='am'&&!o.booked?`<button class="btn pri" data-a="book">Sign the fight · ${dateStr(C.week+o.wk)}</button>`:`<button class="btn pri" data-a="fightNow">Fight!</button>${G.fctx==='career'?`<button class="btn" data-a="simNow">Simulate · ${Math.round(simOdds(G.me,f)*100)}% to win</button>`:''}`}</div></div>
 <div>${spr('opp')}<div class="nm" style="color:#9cc0ff">${esc(f.name)}</div></div></div>`};

/* ----- training, gym, division ----- */
/* weight lives in Training: cut, gain or change division. wfocus flashes it when a weight prompt sent you here. */
function weightPanel(){const lim=limitOf(C.div),over=lim===Infinity?-1:C.weight-lim,f=G.wfocus;G.wfocus=0;
 return`<div class="pnl wpnl${f?' wfocus':''}"><div class="row sp"><h3 class="h3" style="margin:0">Weight</h3><span class="tag${over>0?' red':''}">${C.weight.toFixed(1)} lb</span></div>
 <p class="note" style="margin:.2em 0 .45em">${lim===Infinity?'Heavyweight: no upper limit.':over>0?`<span class="neg">${over.toFixed(1)} lb over the ${lbTxt(C.div)} limit.</span> ${C.booked?'Make weight before fight night.':'Make weight before your next fight.'}`:`On weight for ${lbTxt(C.div)}, ${(-over).toFixed(1)} lb to spare.`}</p>
 <div class="row"><button class="btn sm${over>0?' pri':''}" data-a="weight" data-v="-3" ${C.weight-3<95||C.fat>90?'disabled':''}>Cut 3 lb</button><button class="btn sm" data-a="weight" data-v="3" ${C.weight+3>320?'disabled':''}>Gain 3 lb</button><button class="btn sm" data-a="go" data-v="division">Change division</button></div>
 <p class="note" style="margin:.35em 0 0">A cut adds 8 fatigue, a gain 2. Weight creeps up between fights.</p></div>`}
SCR.train=()=>{const g=gymOf(C.gym),afford=C.money>=g.fee;
 return`${msgHtml()}<div class="head"><div><h1 class="h1">Train</h1><p class="muted">Session ${C.ts||0}/${MAXS} this week · injury risk ${Math.round(injRisk()*100)}% · <b class="${ovrStats(C.stats)>=ovrCap()?'gold':''}">${capLine()}</b> · ${g.n} · ${money(g.fee)}/session · money <span class="${C.money<0?'neg':''}">${money(C.money)}</span> · fatigue ${Math.round(C.fat)}</p></div><div class="row" style="gap:.4em;flex-wrap:nowrap"><button class="btn sm" data-a="tutStart" data-v="train" style="white-space:nowrap">Sal's lesson</button><button class="btn" data-a="go" data-v="hub">Back</button></div></div>
 ${C.inj?`<div class="toast bad">Injured: ${esc(injTxt())}. No training until it heals. Rest or skip ahead.</div>`:''}${!afford?`<div class="toast bad">You can't cover the gym fee, so you'll train on your own for free at about half the gains.</div>`:C.fat>50?`<div class="toast bad">You're tired (fatigue ${Math.round(C.fat)}). Gains are smaller. Consider resting.</div>`:''}
 <div class="g4">${SK.map(k=>`<div class="pnl"><div class="row sp"><h3 class="h3" style="margin:0">${SN[k]}</h3><span>${g.focus===k?'<span class="tag gold">Coach +30%</span> ':''}${trainBoost(k)>0?`<span class="tag green">Gym +${Math.round(trainBoost(k)*100)}%</span>`:''}</span></div>
  <div class="big" style="margin:.2em 0">${Math.round(C.stats[k])}</div><div class="bar"><i style="width:${C.stats[k]}%"></i></div><p class="note" style="min-height:2.6em">${SDESC[k]}</p>
  <div class="row"><button class="btn pri" ${({pow:'data-a="drill" data-v="pow"',spd:'data-a="mini" data-v="bag:spd"',sta:'data-a="mini" data-v="run:sta"',chn:'data-a="spar"'})[k]} ${C.stats[k]>=99?'disabled':''}>${({pow:'Mitts',spd:'Speed bag',sta:'Sprints',chn:'Sparring'})[k]}</button><button class="btn sm" data-a="quickTrain" data-v="${k}" ${C.stats[k]>=99?'disabled':''}>Quick</button><button class="btn sm ghost" data-a="tut" data-v="${TUTK[k]}">How to</button></div></div>`).join('')}</div>
 <div class="g3 tbot" style="margin-top:.7em"><div class="pnl"><h3 class="h3">Your gym</h3><p class="note" style="margin:0">${gPlaced().map(x=>gItem(x.id)).filter(it=>it&&(it.b||it.all||it.fat)).map(it=>`<b>${esc(it.n)}</b>: ${perkTxt(it).toLowerCase()}`).join(' · ')||'No training gear set out yet. Buy bags and gear in Build.'}</p><p class="note" style="margin:.35em 0 0">Each session adds ${Math.max(4,10-fatSave())} fatigue. Rest removes ${30+restBonus()}.</p></div>${weightPanel()}
 <div class="pnl"><h3 class="h3">${C.booked?'Fight camp':'Schedule'}</h3><p class="note" style="margin:0">${C.booked?`${fightNight()?'Fight night is here.':'Fight '+wksTxt(C.booked.week-C.week)+'.'} vs <b>${esc((C.booked.o.f||getF(C.booked.o.id)).name)}</b>, ${dateStr(C.booked.week)}. Come in fresh: fatigue over 30 costs you health at the bell.`:'No fight booked. Sign one from the Fight menu, then build up over the weeks before it.'}</p><p class="note" style="margin:.35em 0 0">4 days a week for training or rest. Quick skips for an average result. The 3rd and 4th sessions raise injury risk; a physio lowers it.</p></div></div>${G.tut?tutCard():''}`};
SCR.gym=()=>`<div class="head"><h1 class="h1">Change gym</h1><button class="btn" data-a="go" data-v="hub">Back</button></div>
 <div class="picks gpicks" style="grid-template-columns:repeat(3,minmax(0,1fr))">${GYMS.map(g=>`<button class="pick gpick ${g.id===C.gym?'on':''}" data-a="setGym" data-v="${g.id}"><b>${g.n}</b><small>${g.d}</small><small class="gold">${gymPerk(g)}</small><small class="dim">Best for: ${g.focus?SN[g.focus]:g.mult>1?'everything':'a tight budget'} · four sessions cost ${money(g.fee*4)} a week</small>${g.id===C.gym?'<span class="tag gold">Your gym</span>':''}</button>`).join('')}</div>`;
SCR.division=()=>`<div class="head"><div><h1 class="h1">Change division</h1><p class="muted">You weigh ${C.weight.toFixed(1)} lb. Move to any division you're under the limit for. Costs some ranking position${C.phase==='pro'&&isChamp(C.world.divs[C.div],'YOU')?' and your belts':''}.</p></div><button class="btn" data-a="go" data-v="train">Back</button></div>
 <div class="picks" style="grid-template-columns:repeat(4,minmax(0,1fr))">${DIVS.map(d=>{const ok=C.weight<=limitOf(d.i)&&d.i!==C.div;return`<button class="pick ${d.i===C.div?'on':''}" data-a="setDiv" data-v="${d.i}" ${ok?'':'disabled'}><b>${esc(d.n)}</b><small>${lbTxt(d.i)}${d.i===C.div?' · current':!ok?` · cut ${(C.weight-limitOf(d.i)).toFixed(1)} lb first`:''}</small></button>`}).join('')}</div>`;

/* ----- rankings, history, promo, post, retire, legacy ----- */
SCR.p4p=()=>{const L=p4pList(),prev=WORLD().p4pPrev||[],sel=`<select data-f="rankDiv" aria-label="Division"><option value="-1" selected>Pound for pound</option>${DIVS.map(d=>`<option value="${d.i}">${esc(d.n)} · ${lbTxt(d.i)}</option>`).join('')}</select>`;
 const mv=f=>{const was=prev.indexOf(f.id),now=L.findIndex(e=>e.f===f);if(!prev.length)return'';if(was<0)return'<span class="tag green">New</span>';const d=was-now;return d>0?`<span class="p4up">▲${d}</span>`:d<0?`<span class="p4dn">▼${-d}</span>`:'<span class="dim">–</span>'};
 const mine=myP4P();
 return`<div class="head"><div class="row"><h1 class="h1">Rankings</h1>${sel}</div><div class="row"><button class="btn" data-a="go" data-v="hub">Back</button></div></div>
 <p class="muted" style="margin:-.3em 0 .6em">The best fighters in the world, regardless of weight. Ranked on skill, record, finishing power and belts. Needs 5+ pro fights to qualify.${C&&C.phase==='pro'?` ${mine>=0?`<b class="gold">You're #${mine+1}.</b>`:'You are not on the list yet.'}`:''}</p>
 <div class="pnl"><table class="tbl"><thead><tr><th>#</th><th>Boxer</th><th>Division</th><th class="n">Record</th><th class="n">KO</th><th class="n">OVR</th><th class="n">Move</th></tr></thead><tbody>
 ${L.map((e,i)=>{const f=e.f;if(i>=15&&!f.me)return i===15?'<tr class="gap"><td colspan="7">· · ·</td></tr>':'';return`<tr class="${f.me?'me':''}"><td>${i===0?'<span class="tag gold">#1</span>':i+1}</td><td><b>${esc(f.name)}</b>${f.nick?` <span class="muted">“${esc(f.nick)}”</span>`:''}${f.me?' <span class="tag gold">You</span>':''}</td><td>${esc(DIVS[e.di].n)}${e.ch?' '+beltTags(beltsOf(WORLD().divs[e.di],f.id)):''}</td><td class="n">${recStr(f)}</td><td class="n">${f.ko}</td><td class="n">${f.me?ovrStats(C.stats):f.ovr??ovrOf(f.rating)}</td><td class="n">${mv(f)}</td></tr>`}).join('')||'<tr><td colspan="7" class="muted">Nobody has enough pro fights yet.</td></tr>'}</tbody></table></div>`};
SCR.rank=()=>{if(G.rankDiv===-1)return SCR.p4p();const di=G.rankDiv??(C?C.div:10),L=divList(di),D=WORLD().divs[di],nC=L.filter(f=>isChamp(D,f.id)).length;
 return`<div class="head"><div class="row"><h1 class="h1">Rankings</h1><select data-f="rankDiv" aria-label="Division"><option value="-1">Pound for pound</option>${DIVS.map(d=>`<option value="${d.i}" ${d.i===di?'selected':''}>${esc(d.n)} · ${lbTxt(d.i)}</option>`).join('')}</select>${vacOf(D).length?`<span class="note" style="margin:0">Vacant ${beltTags(vacOf(D))}</span>`:''}</div><div class="row"><button class="btn" data-a="roster" data-v="${di}">Edit roster</button><button class="btn" data-a="go" data-v="hub">Back</button></div></div>
 ${rankTables(L,D,nC)}`};
/* every fighter in the division, in two tables side by side so the whole list fits without scrolling */
function rankTables(L,D,nC){
 const row=(f,i)=>{const bl=beltsOf(D,f.id);return`<tr class="${f.me?'me':''}${bl.length&&i===nC-1?' chl':''}"><td>${bl.length?`<span class="tag gold">${bl.length===4?'Undisp.':'Champ'}</span>`:i-nC+1}</td><td class="rkn">${bl.length?beltTags(bl)+' ':''}<b>${esc(f.name)}</b>${f.me?' <span class="tag gold">You</span>':''}</td><td class="n">${recStr(f)}</td><td class="n">${f.ko}</td><td class="n">${f.me?ovrStats(C.stats):f.ovr??ovrOf(f.rating)}</td></tr>`};
 const rows=L.map(row),h=Math.ceil(rows.length/2),tb=r=>`<table class="tbl"><thead><tr><th>Rank</th><th>Boxer</th><th class="n">Record</th><th class="n">KO</th><th class="n">OVR</th></tr></thead><tbody>${r.join('')}</tbody></table>`;
 return`<div class="pnl rk2">${tb(rows.slice(0,h))}${tb(rows.slice(h))}</div>`}
SCR.world=()=>{const W=C.world,up=(W.sched||[]).slice().sort((a,b)=>a.w-b.w||(b.title-a.title)).slice(0,10),res=(W.res||[]).slice(0,10),b=C.booked;
 const ds=w=>new Date(2027,0,4+w*7).toLocaleDateString('en-US',{month:'short',day:'numeric'}),row=(w,di,t,tag)=>`<tr class="${di===C.div?'me':''}"><td style="white-space:nowrap">${ds(w)}</td><td>${tag||''}${t}</td><td class="dim">${esc(DIVS[di].n)}</td></tr>`;
 return`<div class="head"><div><h1 class="h1">Around boxing</h1><p class="muted">Fights are made a few weeks out. Your division is highlighted.</p></div><button class="btn" data-a="go" data-v="hub">Back</button></div>
 <div class="g2"><div class="pnl" data-fit><h3 class="h3">Coming up</h3><table class="tbl"><tbody>
  ${b?`<tr class="me"><td style="white-space:nowrap">${ds(b.week)}</td><td><span class="tag gold">You</span> vs ${esc((b.o.f||getF(b.o.id)).name)}</td><td class="dim">${esc(DIVS[C.div].n)}</td></tr>`:''}
  ${up.map(e=>row(e.w,e.di,`${esc(W.f[e.a].name)} vs ${esc(W.f[e.b].name)}`,e.title?(()=>{const D=W.divs[e.di],ix=[...beltsOf(D,e.a),...beltsOf(D,e.b)].sort();return ix.length?beltTags(ix)+' ':'<span class="tag gold">Title</span> '})():'')).join('')||'<tr><td class="muted">Nothing scheduled yet.</td></tr>'}</tbody></table></div>
 <div class="pnl" data-fit><h3 class="h3">${res.length?'Results':'Current champions'}</h3>${res.length?'':'<p class="note" style="margin:-.2em 0 .4em">Results show up here once the first fights happen.</p>'}<table class="tbl"><tbody>${res.length?'':DIVS.map(d=>{const D=W.divs[d.i];return`<tr class="${d.i===C.div?'me':''}"><td>${esc(d.n)}</td><td>${[...new Set(dBelts(D))].map(id=>{const f=id==='YOU'?null:getF(id);return`${beltTags(beltsOf(D,id))} ${id==='YOU'?'<b>You</b>':f?`<b>${esc(f.name)}</b>`:'Vacant'}`}).join('<br>')}</td></tr>`}).join('')}${res.map(r=>row(r.w,r.di,`<b>${esc(r.wn)}</b> beat ${esc(r.ls)} <span class="muted">${r.m}</span>`,r.chg?'<span class="tag gold">New champ</span> ':r.title?'<span class="tag gold">Title</span> ':'')).join('')}</tbody></table></div></div>`};
SCR.history=()=>`<div class="head"><h1 class="h1">Record</h1><button class="btn" data-a="go" data-v="hub">Back</button></div>
 <div class="g3" style="margin-bottom:.7em"><div class="pnl"><h3 class="h3">Pro</h3><p class="big" style="margin:0">${recStr(C.pro)}</p><p class="note">${C.pro.ko} KO · ${ovrStats(C.stats)} OVR · earned ${money(C.pro.earn)}</p></div>
 <div class="pnl"><h3 class="h3">Amateur</h3><p class="big" style="margin:0">${C.am.w}-${C.am.l}</p><p class="note">${C.am.medals.map(m=>m.type+' at '+TOURN[m.t].n).join(', ')||'No medals'}</p></div>
 <div class="pnl"><h3 class="h3">Belts</h3><p class="big gold" style="margin:0">${C.pro.belts.length}</p><p class="note">${C.pro.belts.map(esc).join(', ')||'None yet'}${C.pro.defenses?' · '+C.pro.defenses+' defenses':''}</p></div></div>
 <div class="histg"><div class="pnl"><table class="tbl"><thead><tr><th>Date</th><th>Opponent</th><th>Type</th><th>Result</th><th class="n">Purse</th></tr></thead><tbody>
 ${C.hist.map(h=>`<tr><td>${dateStr(h.w)}</td><td>${esc(h.n)}</td><td>${esc(h.k)}</td><td><b class="${h.r==='W'?'pos':h.r==='L'?'neg':''}">${h.r}</b> ${esc(h.m)}</td><td class="n">${h.p!=null?money(h.p):'—'}</td></tr>`).join('')||'<tr><td colspan="5" class="muted">No fights yet. Your first bout shows up here.</td></tr>'}</tbody></table></div>${histMilestones()}</div>`;
/* career milestones beside the fight list: what you have done and what is next */
function histMilestones(){const p=C.pro,am=C.am,M=[['Amateur medal',(am.medals||[]).length>0],['First pro win',p.w>=1],['First knockout',p.ko>=1],['10 pro wins',p.w>=10],['Unbeaten at 10-0',p.w>=10&&!p.l],['World title',(p.belts||[]).length>0],['5 title defenses',(p.defenses||0)>=5],['25 pro wins',p.w>=25]];
 return`<div class="pnl mstones"><h3 class="h3">Milestones</h3>${M.map(([n,ok])=>`<div class="${ok?'ok':''}"><i>${ok?'✓':''}</i>${n}</div>`).join('')}</div>`}
SCR.promo=()=>{const renew=G.promoKind==='renew',first=G.promoKind==='first';
 return`<span class="tag gold">${renew?'Contract up':'Your phone is ringing'}</span><h1 class="h1" style="margin:.2em 0 .2em">${renew?'Time for a new deal':'Promoters want to sign you'}</h1>
 <p class="note" style="margin:0 0 .4em">Bigger promoters put you on bigger cards. More people see you, but you start lower on the card and the headliners take most of the money. Your fans move you up.</p><p class="muted" style="margin:0 0 .8em">${first?'Two fights in and people are noticing. A promoter pays your fight costs and gets you bigger purses.':renew?'Your contract has run out. Here is who wants you now.':'Your amateur run made you a name. Promoters are lining up before your pro debut.'}</p>
 ${G.promo.map((p,i)=>`<div class="pnl offer"><div><h3>${esc(p.n)}</h3><p class="meta" style="margin:0">${esc(p.d)}</p><p class="meta" style="margin:.25em 0 0">${(PROMO_CARDS[p.id]||['club']).map(c=>`<span class="tag blue">${CARDS[c].n}s</span> <span class="tag ${billFor(c,C.fans)>=2?'gold':''}">You'd be ${BILL[billFor(c,C.fans)][0].toLowerCase()}</span>`).join(' ')}</p></div><div class="money"><span>Signing bonus</span><b class="pos">${money(p.bonus)}</b><span>Purses</span><b>×${p.purse}</b><span>Fight costs</span><b>Covered</b><span>Length</span><b>${p.fights} fights</b></div><button class="btn pri" data-a="sign" data-v="${i}">Sign</button></div>`).join('')}
 ${first?'<button class="btn" data-a="sign" data-v="-1">Stay independent for now</button>':''}`};
SCR.post=()=>{const p=G.post,r=p.res,ttl=r.draw?'Draw':r.win?'Victory':'Defeat',how=r.method==='KO'||r.method==='TKO'?`${r.method} in round ${r.round}${r.doc?' (doctor stoppage)':''}`:r.method==='RTD'?'Retired on the stool':r.draw?'Scorecards split':({UD:'Unanimous',SD:'Split',MD:'Majority'})[r.method]+' decision';
 return`<div class="pnl pst"><p class="muted" style="margin:0">${esc(p.label)}${r.sim?' · simulated':''}</p><div class="res" style="color:${r.win?'var(--gold)':r.draw?'var(--ink)':'#ff8080'}">${ttl}</div>
 <p style="font-size:1.2em;margin:.3em 0 0">${how} vs ${esc(p.opp)}</p>${r.cards?`<div class="cards">${r.cards.map((c,j)=>{const n=(FT.jn||JUDGES)[j]||'';return`<span><small>${esc(n)}${n?' · '+JSS[jStyle(n)]:''}</small> ${c[0]}–${c[1]}</span>`}).join('')}</div>`:''}
 ${p.headline?`<h2 class="gold" style="font-size:1.6em;margin-top:.3em">${esc(p.headline)}</h2>`:''}
 <div class="ledger" style="grid-template-columns:repeat(${({1:1,2:2,3:3,4:4,5:3,6:3,7:4,8:4})[p.cells.length]||3},minmax(0,1fr))">${p.cells.map(c=>`<div><span>${c[0]}</span><b class="${c[2]||''}">${c[1]}</b></div>`).join('')}</div>
 ${p.lines.map(l=>`<p class="muted" style="margin:.15em 0">${esc(l)}</p>`).join('')}
 <div class="row" style="justify-content:center;margin-top:.8em"><button class="btn pri" data-a="postNext">Continue</button></div></div>`};
SCR.retire=()=>`<div class="pnl pst" style="margin-top:4em"><h1 class="h1">Hang up the gloves?</h1><p class="muted">This ends ${esc(C.name)}'s career for good and deletes the save.</p><div class="row" style="justify-content:center;margin-top:.8em"><button class="btn" data-a="go" data-v="hub">Keep fighting</button><button class="btn red" data-a="retireNow">Retire</button></div></div>`;
SCR.legacy=()=>{const s=legacy();if(!C.cere){C.cere=1;const d=retireData();setTimeout(()=>playCS('retire',d,()=>{}),60)}hofMine();unstore('jb2_career');
 return`<div class="pnl pst"><p class="muted" style="margin:0">${C.done==='age'?`At ${age()}, your body made the call.`:'You walked away on your own terms.'}</p><div class="res gold">${esc(legacyTitle(s))}</div><p style="font-size:1.2em">${esc(C.name)} retires at ${age()}.</p>
 <div class="ledger"><div><span>Pro record</span><b>${recStr(C.pro)}</b></div><div><span>Knockouts</span><b>${C.pro.ko}</b></div><div><span>Belts</span><b>${C.pro.belts.length}</b></div><div><span>Title defenses</span><b>${C.pro.defenses}</b></div><div><span>Amateur</span><b>${C.am.w}-${C.am.l}</b></div><div><span>Earnings</span><b>${money(C.pro.earn)}</b></div></div>
 <p style="font-size:1.3em">Legacy score <b class="gold">${s}</b></p><p class="note">${hofWorthy()?'<b class="gold">Inducted into the Hall of Fame.</b> ':'Your career is saved in the Hall of Fame. '}${C.done==='age'&&age()>=42?'':'Change your mind? You can come out of retirement from there.'}</p><div class="row" style="justify-content:center"><button class="btn" data-a="go" data-v="hof">Hall of Fame</button><button class="btn pri" data-a="endCareer">Main menu</button></div></div>`};

/* ----- exhibition ----- */
function exDraft(){const di=10,L=divList(di);return{div:di,me:G.exCB?'CAREER':L[1].id,opp:L[0].id}}
/* ================= roster editor ================= */
/* Edit any world fighter. Edits go to the loaded world (career or exhibition) and are kept as a template
   in localStorage, so new careers and exhibitions start with your roster. */
const RMAX=25,RFIELDS=['name','nick','home','age','height','reach','style','look','w','l','d','ko','rating'];
const rosterT=()=>{try{return JSON.parse(localStorage.getItem('jb2_roster')||'{}')}catch(e){return{}}};
function rosterSave(di){const T=rosterT(),L=divList(di).filter(f=>!f.me),BD=WORLD().divs[di];T[di]=L.map(f=>{const o={bl:beltsOf(BD,f.id)};for(const k of RFIELDS)o[k]=k==='look'?{...f.look,stance:stanceOf(f)}:f[k];return o});{const v=vacOf(BD);if(v.length&&T[di][0])T[di][0].vac=v}try{localStorage.setItem('jb2_roster',JSON.stringify(T))}catch(e){}if(C)saveC()}
function rosterApply(W,T=rosterT()){for(const di in T){const D=W.divs[di];if(!D||!Array.isArray(T[di]))continue;
 while(D.ids.length<Math.min(RMAX,T[di].length)){const id='d'+di+'x'+D.ids.length+'_'+Math.floor(Math.random()*1e5);W.f[id]=genFighter(+di,1100,id,null);D.ids.push(id)}
 const ord=[D.champ,...D.ids.filter(id=>id!==D.champ).sort((a,b)=>W.f[b].rating-W.f[a].rating)];
 const n=Math.min(T[di].length,ord.length);T[di].slice(0,n).forEach((e,k)=>{const f=W.f[ord[k]];for(const q of RFIELDS)if(e[q]!=null)f[q]=q==='look'?{...e.look}:e[q];delete f.ovr});D.champ=ord[0];
 {const old=D.belts,nb=[null,null,null,null];T[di].slice(0,n).forEach((e,k)=>(e.bl||[]).forEach(i=>{if(i>=0&&i<4)nb[i]=ord[k]}));
  D.belts=nb.some(Boolean)?nb.map(x=>x||ord[0]):mkBelts(D,W,ord[0]);
  {const v=T[di][0]&&T[di][0].vac;if(Array.isArray(v))v.forEach(i=>{if(i>=0&&i<4)D.belts[i]=null})}
  if(old)old.forEach((h,i)=>{if(h==='YOU')D.belts[i]='YOU'});D.champ=topHolder(D,W)}
 let low=W.f[ord[n-1]].rating;ord.slice(n).forEach(id=>{const f=W.f[id];if(f.rating>=low){f.rating=low-8;delete f.ovr}low=f.rating})}}
/* ---- roster import / export: a readable JSON file keyed by division name ---- */
const HEX=/^#[0-9a-f]{6}$/i;
function rosterExport(only){const out={game:'Jawbreaker Boxing roster',version:1,exported:new Date().toISOString().slice(0,10),divisions:{}};
 for(const d of DIVS){if(only!=null&&d.i!==only)continue;out.divisions[d.n]=divList(d.i).filter(f=>!f.me).map(f=>({name:f.name,nick:f.nick||'',home:f.home||'',age:f.age,height:f.height,reach:f.reach,style:f.style,stance:stanceOf(f),ovr:f.ovr??ovrOf(f.rating),
  record:{w:f.w,l:f.l,d:f.d||0,ko:f.ko},belts:beltsOf(WORLD().divs[d.i],f.id).map(i=>BODIES[i].k),look:{build:f.look.build||'athletic',skin:f.look.skin,hair:f.look.hair,hc:f.look.hc,facial:f.look.facial,trunks:f.look.trunks,trim:f.look.trim,gloves:f.look.gloves}}))}
 return JSON.stringify(out,null,1)}
function rosterParse(txt){let J;try{J=JSON.parse(txt)}catch(e){throw new Error("That isn't a roster file. It should be the JSON text you exported.")}
 const src=J&&(J.divisions||J);if(!src||typeof src!=='object')throw new Error('No divisions found in that file.');
 const num=(v,a,b,dflt)=>{v=Math.round(+v);return Number.isFinite(v)?clamp(v,a,b):dflt},str=(v,n)=>String(v??'').replace(/[<>]/g,'').trim().slice(0,n),T={};let fighters=0;
 for(const[k,list]of Object.entries(src)){const d=DIVS.find(x=>x.n.toLowerCase()===String(k).toLowerCase().trim())||DIVS[+k];if(!d||!Array.isArray(list))continue;
  let prev=Infinity;const rows=[];
  for(const e of list.slice(0,RMAX)){if(!e||!str(e.name,26))continue;const rec=e.record||e,lk=e.look||{},h=num(e.height,58,84,DIVS[d.i].h),st=STY.some(s=>s.id===e.style)?e.style:'bp';
   let r=ratingFor(num(e.ovr,54,97,70));if(r>=prev)r=prev-1;prev=r;const w=num(rec.w,0,150,0);
   rows.push({bl:(Array.isArray(e.belts)?e.belts:[]).map(k=>BODIES.findIndex(b=>b.k===String(k).toUpperCase().trim())).filter(i=>i>=0),name:str(e.name,26),nick:str(e.nick,22),home:str(e.home,22),age:num(e.age,17,50,27),height:h,reach:num(e.reach,58,90,h+2),style:st,rating:r,w,l:num(rec.l,0,80,0),d:num(rec.d,0,30,0),ko:Math.min(w,num(rec.ko,0,150,0)),
    look:{build:BUILDL.includes(lk.build)?lk.build:'athletic',skin:HEX.test(lk.skin)?lk.skin:SKINS[3],hair:HAIRS.includes(lk.hair)?lk.hair:'short',hc:HEX.test(lk.hc)?lk.hc:HAIRC[0],facial:FACIAL.includes(lk.facial)?lk.facial:'none',trunks:HEX.test(lk.trunks)?lk.trunks:COLORS[0],trim:HEX.test(lk.trim)?lk.trim:COLORS[1],gloves:HEX.test(lk.gloves)?lk.gloves:GLOVEC[0],stance:e.stance==='south'?'south':'orth'}})}
  if(rows.length){T[d.i]=rows;fighters+=rows.length}}
 if(!fighters)throw new Error('No fighters found in that file.');return{T,fighters,divs:Object.keys(T).length}}
function rosterImport(txt){const{T,fighters,divs}=rosterParse(txt),W=WORLD();rosterApply(W,T);const all=rosterT();Object.assign(all,T);try{localStorage.setItem('jb2_roster',JSON.stringify(all))}catch(e){}if(C)saveC();return{fighters,divs}}
function rioUI(){const m=G.rio,di=G.rdiv??(C?C.div:10);
 if(m==='export'){const txt=G.rioTxt;return`<div class="tutwrap"><div class="ovp rio"><h2>Export roster</h2>
  <div class="chips" style="margin-bottom:.5em"><button data-a="rioScope" data-v="all" class="${G.rioAll?'on':''}">All 17 divisions</button><button data-a="rioScope" data-v="one" class="${G.rioAll?'':'on'}">${esc(DIVS[di].n)} only</button></div>
  <p class="note" style="margin:0 0 .4em">Save the file, or copy the text and paste it into a note or message. Import it on any device to get this roster back.</p>
  <textarea readonly id="rioOut" rows="6">${esc(txt)}</textarea>
  <div class="row" style="margin-top:.5em"><button class="btn pri" data-a="rioDl">Download file</button><button class="btn" data-a="rioCopy">Copy text</button><button class="btn" data-a="rioX">Close</button></div></div></div>`}
 return`<div class="tutwrap"><div class="ovp rio"><h2>Import roster</h2>
  <p class="note" style="margin:0 0 .5em">Choose a roster file, or paste its text below. Divisions in the file replace those divisions${C?' in this career':''}, best fighter first, with the first one as champion. Divisions not in the file stay as they are.</p>
  <label class="btn rfile">Choose file<input type="file" accept=".json,application/json,text/plain" data-r="file"></label>
  <textarea data-r="iotxt" rows="6" placeholder='Or paste roster text here. It starts with {"game": "Jawbreaker Boxing roster"...'>${esc(G.rioIn||'')}</textarea>
  ${G.rioErr?`<p class="sres bad">${esc(G.rioErr)}</p>`:''}
  <div class="row" style="margin-top:.5em"><button class="btn pri" data-a="rioGo">Import</button><button class="btn" data-a="rioX">Cancel</button></div></div></div>`}
let DLP=null;const getDL=()=>DLP||(DLP=(async()=>{try{return window.claude&&window.claude.use?await window.claude.use('downloads'):null}catch(e){return null}})());
const RIOACT={
 rioOpen(v){G.rio=v;G.rioErr=null;G.rioIn='';G.rioAll=true;if(v==='export')G.rioTxt=rosterExport(null);render()},
 rioScope(v){G.rioAll=v==='all';G.rioTxt=rosterExport(G.rioAll?null:(G.rdiv??(C?C.div:10)));render()},
 rioX(){G.rio=null;G.rioTxt=G.rioIn=G.rioErr=null;render()},
 async rioDl(){const fn=G.rioAll?'jawbreaker-roster.json':`jawbreaker-${DIVS[G.rdiv??(C?C.div:10)].n.toLowerCase().replace(/\s+/g,'-')}.json`;
  const dl=await getDL();if(dl){try{await dl.save({filename:fn,data:G.rioTxt});SFX.coin();G.msg={t:'Roster file saved.'};G.rio=null}catch(e){G.msg={t:"The file wasn't saved. You can use Copy text instead.",bad:1}}return render()}
  try{const b=new Blob([G.rioTxt],{type:'application/json'}),a=document.createElement('a'),u=URL.createObjectURL(b);a.href=u;a.download=fn;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);SFX.coin();G.msg={t:'Roster file downloaded.'}}catch(e){G.msg={t:"Couldn't download here. Use Copy text instead.",bad:1}}G.rio=null;render()},
 async rioCopy(){const t=G.rioTxt;let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch(e){const ta=$('#rioOut');if(ta){ta.select();try{ok=document.execCommand('copy')}catch(e2){}}}
  if(ok){SFX.coin();G.msg={t:'Roster copied. Paste it anywhere to keep it.'};G.rio=null;render()}else{const ta=$('#rioOut');if(ta){ta.focus();ta.select()}G.msg={t:'Select the text and copy it by hand.',bad:1}}},
 rioGo(){const t=(G.rioIn||'').trim();if(!t){G.rioErr='Choose a file or paste roster text first.';return render()}
  try{const r=rosterImport(t);G.rio=null;G.rioIn=null;G.rioErr=null;G.rsel=null;SFX.coin();G.msg={t:`Imported ${r.fighters} fighter${r.fighters>1?'s':''} in ${r.divs} division${r.divs>1?'s':''}.`}}catch(e){G.rioErr=e.message;SFX.error()}render()}};
function rioFile(inp){const f=inp.files&&inp.files[0];if(!f)return;if(f.size>2e6){G.rioErr='That file is too big to be a roster.';return render()}const rd=new FileReader();rd.onload=()=>{G.rioIn=String(rd.result);G.rioErr=null;render()};rd.readAsText(f)}

const ratingFor=o=>{for(let r=900;r<2600;r+=2)if(ovrOf(r)>=o)return r;return 2600};
function rWorld(){const W=WORLD(),di=G.rdiv??(C?C.div:10);return{W,di,D:W.divs[di],L:divList(di)}}
function rSel(){const{W,L}=rWorld();let f=G.rsel&&W.f[G.rsel];if(!f||f.div!==(G.rdiv??(C?C.div:10)))f=L.find(x=>!x.me);if(f)G.rsel=f.id;return f}
const rSw=(f,list,cur)=>`<div class="sw">${list.map(c=>`<button style="background:${c}" data-a="rlook" data-v="${f}|${c}" class="${c===cur?'on':''}" aria-label="${f} ${c}"></button>`).join('')}<label class="swc" title="Any color"><input type="color" data-r="lk_${f}" value="${cur&&cur.length===7?cur:'#888888'}"><span>+</span></label></div>`;
const rChips=(f,list,names,cur)=>`<div class="chips">${list.map(v=>`<button data-a="rlook" data-v="${f}|${v}" class="${v===cur?'on':''}">${names[v]}</button>`).join('')}</div>`;
SCR.roster=()=>{const{W,di,D,L}=rWorld(),f=rSel(),n=D.ids.length,L2=L.filter(x=>!x.me),idx=f?L2.indexOf(f):-1,lk=f?{...f.look,stance:stanceOf(f)}:null;
 const nC=L.filter(x=>isChamp(D,x.id)).length,rk=(x,i)=>{const b=beltsOf(D,x.id);return b.length?`<span class="tag gold" title="${beltKeys(b)}">C${b.length>1?b.length:''}</span>`:i-nC+1};
 const list=L.map((x,i)=>x.me?`<div class="rrow me"><span class="rk">${rk(x,i)}</span><b>${esc(x.name)} <span class="tag gold">You</span></b><span class="dim">${recStr(x)}</span></div>`
  :`<button class="rrow ${f&&x.id===f.id?'on':''}" data-a="rpick" data-v="${x.id}"><span class="rk">${rk(x,i)}</span><b>${esc(x.name)}</b><span class="dim">${recStr(x)} · ${x.ovr??ovrOf(x.rating)}</span></button>`).join('');
 return`${msgHtml()}<div class="head"><div class="row"><h1 class="h1">Roster</h1><select data-r="div" aria-label="Division">${DIVS.map(d=>`<option value="${d.i}" ${d.i===di?'selected':''}>${esc(d.n)}</option>`).join('')}</select></div><button class="btn" data-a="rback">Done</button></div>
 <div class="rgrid${f?'':' solo'}"><div class="pnl rlist"><div class="row sp" style="margin-bottom:.35em"><span class="note" style="margin:0">${n}/${RMAX} fighters · ${C?'this career':'new careers &amp; exhibitions'}${vacOf(D).length?` · Vacant ${beltTags(vacOf(D))}`:''}</span><span class="row"><button class="btn sm" data-a="rioOpen" data-v="import">Import</button><button class="btn sm" data-a="rioOpen" data-v="export">Export</button><button class="btn sm" data-a="rpaste">Paste names</button>${n<RMAX?'<button class="btn sm" data-a="radd">+ Add</button>':''}</span></div>${G.rpaste!=null?`<div class="rpaste"><textarea data-r="paste" rows="6" placeholder="One per line, best first. The first name becomes the champion.&#10;Optional: nickname in quotes, record and KOs.&#10;Example: Marco Reyes &quot;The Hammer&quot; 31-2-1 (24 KO)">${esc(G.rpaste)}</textarea><div class="row"><button class="btn sm pri" data-a="rfill">Fill ${esc(DIVS[di].n)}</button><button class="btn sm" data-a="rpasteX">Cancel</button></div></div>`:''}<div class="rrows" style="--rr:${Math.ceil(L.length/(f?2:3))}">${list}</div></div>
 ${f?`<div class="pnl redit"><div class="rtop"><div class="rpic">${spr('roster')}</div><div class="rhd"><div class="row" style="gap:.3em"><button class="btn sm" data-a="rmove" data-v="up" ${idx<=0?'disabled':''} aria-label="Move up">▲ Up</button><button class="btn sm" data-a="rmove" data-v="down" ${idx>=L2.length-1?'disabled':''} aria-label="Move down">▼ Down</button><span class="chips rtabs"><button data-a="rtab" data-v="rec" class="${G.rtab!=='look'?'on':''}">Fighter</button><button data-a="rtab" data-v="look" class="${G.rtab==='look'?'on':''}">Look</button></span></div><div class="row rbelts" style="gap:.3em;margin-top:.3em"><span class="note" style="margin:0">Belts</span>${BODIES.map((b,i)=>{const h=dBelts(D)[i],on=h===f.id,vac=h==null;return`<button class="btn sm ${on?'pri':vac?'vac':''}" data-a="rbelt" data-v="${i}" ${on?'aria-pressed="true"':''} ${h==='YOU'?'disabled':''} title="${b.n}: ${on?'tap to vacate':vac?'vacant, tap to award':'tap to award'}">${on?'✓ ':''}${b.k}</button>`}).join('')}</div>
  <label class="fld"><span>Name</span><input data-r="name" maxlength="26" value="${esc(f.name)}"></label><div class="g2c"><label class="fld"><span>Nickname</span><input data-r="nick" maxlength="22" value="${esc(f.nick||'')}"></label><label class="fld"><span>Hometown</span><input data-r="home" maxlength="22" value="${esc(f.home||'')}"></label></div></div></div>
  ${G.rtab!=='look'?`<div class="rsec"><label class="fld rovr"><span>Overall: <b id="rOvr">${f.ovr??ovrOf(f.rating)}</b></span><input type="range" min="54" max="97" value="${f.ovr??ovrOf(f.rating)}" data-r="ovr"></label>
  <div class="g4c"><label class="fld"><span>Wins</span><input type="number" min="0" max="150" data-r="w" value="${f.w}"></label><label class="fld"><span>Losses</span><input type="number" min="0" max="80" data-r="l" value="${f.l}"></label><label class="fld"><span>Draws</span><input type="number" min="0" max="30" data-r="d" value="${f.d||0}"></label><label class="fld"><span>KOs</span><input type="number" min="0" max="150" data-r="ko" value="${f.ko}"></label></div>
  <div class="g4c"><label class="fld"><span>Age</span><input type="number" min="17" max="50" data-r="age" value="${f.age}"></label><label class="fld"><span>Height (in)</span><input type="number" min="58" max="84" data-r="height" value="${f.height}"></label><label class="fld"><span>Reach (in)</span><input type="number" min="58" max="90" data-r="reach" value="${f.reach}"></label><label class="fld"><span>&nbsp;</span><span class="dim" style="font-size:.8em">${ftin(f.height)}</span></label></div>
  <div class="rpairs" style="margin-top:.45em"><p class="rlab">Style</p><div class="chips">${STY.map(s2=>`<button data-a="rstyle" data-v="${s2.id}" class="${f.style===s2.id?'on':''}">${s2.n}</button>`).join('')}</div>
  <p class="rlab">Stance</p>${rChips('stance',['orth','south'],STN,lk.stance)}</div></div>`:`<div class="rsec rpairs">
  <p class="rlab">Skin</p>${rSw('skin',SKINS,lk.skin)}<p class="rlab">Hair</p>${rChips('hair',HAIRS,HAIRN,lk.hair)}<p class="rlab">Hair color</p>${rSw('hc',HAIRC,lk.hc)}
  <p class="rlab">Facial hair</p>${rChips('facial',FACIAL,FACN,lk.facial)}<p class="rlab">Build</p>${rChips('build',BUILDL,BUILDN,lk.build||'athletic')}<p class="rlab">Trunks</p>${rSw('trunks',COLORS,lk.trunks)}<p class="rlab">Trim</p>${rSw('trim',COLORS,lk.trim)}<p class="rlab">Gloves</p>${rSw('gloves',GLOVEC,lk.gloves)}
  <div class="row" style="margin-top:.7em"><button class="btn sm" data-a="rrand">Randomize look</button></div></div>`}</div>`:''}</div>${G.rio?rioUI():''}`};
function rTouch(f){delete f.ovr;rosterSave(f.div)}
function rInput(t,ev){const k=t.dataset.r,{W,di}=rWorld(),f=rSel();
 if(k==='div'){if(ev==='change'||t.tagName==='SELECT'){G.rdiv=+t.value;G.rsel=null;render()}return}
 if(k==='paste'){G.rpaste=t.value;return}
 if(k==='iotxt'){G.rioIn=t.value;return}
 if(k==='file'){if(ev==='change')rioFile(t);return}
 if(!f)return;
 if(k==='name'||k==='nick'||k==='home'){if(k==='name'&&!t.value.trim())return;f[k]=t.value;if(ev==='change'){rTouch(f);render()}else{const b=view.querySelector(`.rrow.on b`);if(b&&k==='name')b.textContent=t.value}return}
 if(k==='ovr'){$('#rOvr').textContent=t.value;if(ev==='change'){f.rating=ratingFor(+t.value);rTouch(f);render()}return}
 if(['w','l','d','ko','age','height','reach'].includes(k)){if(t.value==='')return;const v=Math.max(0,Math.round(+t.value));f[k]=v;if(k==='ko')f.ko=Math.min(v,f.w);if(k==='w')f.ko=Math.min(f.ko,v);if(ev==='change'){rTouch(f);render()}return}
 if(k.startsWith('lk_')){f.look={...f.look,stance:stanceOf(f),[k.slice(3)]:t.value};if(ev==='change'){rTouch(f);render()}else drawSprites()}}
function rParse(line){let m,o={};line=line.replace(/^\s*(?:\d+[.)]|[-*•]|C[.):]?)\s+/,'').trim();if(!line)return null;
 if((m=line.match(/\((\d+)\s*KOs?\)/i))){o.ko=+m[1];line=line.replace(m[0],'')}
 if((m=line.match(/\b(\d{1,3})-(\d{1,3})(?:-(\d{1,3}))?\b/))){o.w=+m[1];o.l=+m[2];o.d=+(m[3]||0);line=line.replace(m[0],'')}
 if((m=line.match(/["“”']([^"“”']{1,22})["“”']/))){o.nick=m[1].trim();line=line.replace(m[0],'')}
 o.name=line.replace(/[|,;–—-]+\s*$/,'').replace(/\s{2,}/g,' ').trim();return o.name.length>=2?o:null}
const RACT={
 rpick(v){G.rsel=v;render()},
 rtab(v){G.rtab=v;render()},
 roster(v){G.rfrom=G.scr;G.rdiv=v!=null&&v!==''?+v:(C?C.div:10);G.rsel=null;G.rpaste=null;go('roster')},
 rback(){G.rpaste=null;go(G.rfrom||'home')},
 rpaste(){G.rpaste=G.rpaste==null?'':null;render()},rpasteX(){G.rpaste=null;render()},
 rfill(){const{W,di,D}=rWorld(),rows=(G.rpaste||'').split(/\n/).map(rParse).filter(Boolean).slice(0,RMAX);if(!rows.length){G.msg={t:'Paste at least one name, one per line.',bad:1};return render()}
  while(D.ids.length<rows.length){const id='d'+di+'x'+D.ids.length+'_'+Math.floor(Math.random()*1e5);W.f[id]=genFighter(di,1100,id,null);D.ids.push(id)}
  let L=divList(di).filter(x=>!x.me);const top=Math.max(...L.map(x=>x.rating));
  rows.forEach((r,k)=>{const f=L[k];f.name=r.name;f.nick=r.nick||'';if(r.w!=null){f.w=r.w;f.l=r.l;f.d=r.d}if(r.ko!=null)f.ko=Math.min(r.ko,f.w);else f.ko=Math.min(f.ko,f.w);delete f.ovr});
  // keep the pasted order as the ranking order
  const rs=L.map(x=>x.rating).sort((a,b)=>b-a);rows.forEach((r,k)=>{L[k].rating=Math.max(rs[k],0)});if(rows.length){const q=[0,1,2,3].map(k=>(L[Math.min(k,L.length-1)]||L[0]).id),old=D.belts||[];D.belts=q.map((id,i)=>old[i]==='YOU'?'YOU':id);D.champ=topHolder(D)}
  L=divList(di).filter(x=>!x.me);for(let k=1;k<rows.length;k++){const a=L[k-1],b=L[k];if(b.rating>=a.rating&&k>1)b.rating=a.rating-1}
  rosterSave(di);G.rpaste=null;G.rsel=L[0].id;SFX.coin();G.msg={t:`${rows.length} fighter${rows.length>1?'s':''} filled in ${DIVS[di].n}.`};render()},
 radd(){const{W,di,D,L}=rWorld();if(D.ids.length>=RMAX)return;const last=L.filter(x=>!x.me).pop(),id='d'+di+'x'+D.ids.length+'_'+Math.floor(Math.random()*1e5);W.f[id]=genFighter(di,(last?last.rating:1200)-20,id,null);D.ids.push(id);G.rsel=id;rosterSave(di);render()},
 rmove(v){const{W,di,D}=rWorld(),f=rSel(),L=divList(di).filter(x=>!x.me),i=L.indexOf(f);if(!f||i<0)return;
  if(v==='up'&&i>0){const o=L[i-1];[o.rating,f.rating]=[f.rating,o.rating];if(o.rating===f.rating)f.rating++}
  else if(v==='down'&&i<L.length-1){const o=L[i+1];[o.rating,f.rating]=[f.rating,o.rating];if(o.rating===f.rating)o.rating++}
  rTouch(f);render()},
 // tap a belt to give it to this fighter; tap one they already hold to vacate it
 rbelt(v){const{D,di}=rWorld(),f=rSel();if(!f)return;const B=dBelts(D),i=+v;if(B[i]==='YOU')return;const off=B[i]===f.id;B[i]=off?null:f.id;D.champ=topHolder(D);G.rsel=f.id;rosterSave(di);off?SFX.pick():SFX.coin();G.msg={t:off?`The ${BODIES[i].k} ${DIVS[di].n} title is vacant.${C?' The top two contenders will fight for it.':''}`:`${f.name} now holds the ${BODIES[i].k} belt.`};render()},
 rstyle(v){const f=rSel();if(!f)return;f.style=v;rTouch(f);render()},
 rlook(v){const f=rSel();if(!f)return;const[k,val]=v.split('|');f.look={...f.look,stance:stanceOf(f),[k]:val};rTouch(f);render()},
 rrand(){const f=rSel();if(!f)return;f.look={...randLook(),stance:stanceOf(f)};rTouch(f);render()}};

SCR.ex=()=>{const e=G.ex,L=divList(e.div).filter(f=>!f.me),CB=G.exCB;
 const meOpts=(CB?[`<option value="CAREER" ${e.me==='CAREER'?'selected':''}>Your career boxer: ${esc(CB.name)}</option>`]:[]).concat(L.map(f=>`<option value="${f.id}" ${f.id===e.me?'selected':''}>${esc(f.name)} · ${styleOf(f.style).n} · OVR ${ovrOf(f.rating)}</option>`));
 return`${msgHtml()}<div class="head"><div><h1 class="h1">Exhibition</h1><p class="muted">One fight, nothing on the line. ${SET.exRounds} rounds on ${SET.diff}. Change both in Settings.</p></div><button class="btn" data-a="home">Back</button></div>
 <div class="exgrid"><div class="pnl"><label class="fld"><span>Division</span><select data-f="exDiv">${DIVS.map(d=>`<option value="${d.i}" ${d.i===e.div?'selected':''}>${esc(d.n)} · ${lbTxt(d.i)}</option>`).join('')}</select></label>
 <label class="fld"><span>You fight as <span class="tag red">Red corner</span></span><select data-f="exMe">${meOpts.join('')}</select></label>
 <label class="fld"><span>Opponent <span class="tag blue">Blue corner</span></span><select data-f="exOpp">${L.filter(f=>f.id!==e.me).map((f,i)=>`<option value="${f.id}" ${f.id===e.opp?'selected':''}>${isChamp(WORLD().divs[e.div],f.id)?beltKeys(beltsOf(WORLD().divs[e.div],f.id))+' champ · ':''}${esc(f.name)} · ${styleOf(f.style).n} · OVR ${ovrOf(f.rating)}</option>`).join('')}</select></label>
 <button class="btn pri" data-a="exGo">Tale of the tape</button></div>${exVs(e,L,CB)}</div>`};
/* the two fighters face to face beside the exhibition picks */
function exVs(e,L,CB){const W=WORLD().divs[e.div],a=e.me==='CAREER'?CB:L.find(f=>f.id===e.me),b=L.find(f=>f.id===e.opp);if(!a||!b)return'';
 const side=(f,who,c)=>`<div class="exside"><div class="${c}">${spr(who)}</div><b>${esc(f.name)}</b><span class="note" style="margin:0">${f.w!=null?recStr(f)+' · ':''}${f.rating?'OVR '+ovrOf(f.rating):''}${f.style?' · '+styleOf(f.style).n:''}</span>${f.id&&W&&isChamp(W,f.id)?`<span class="tag gold">${beltKeys(beltsOf(W,f.id))} champ</span>`:''}</div>`;
 return`<div class="pnl exvs">${side(a,'exMe','exr')}<b class="vs">VS</b>${side(b,'exOpp','exb')}</div>`}

/* ================= actions ================= */
function agedLook(L,a){if(!L||!a||a<33)return L;const k=clamp((a-33)/9,0,1);const mix=(h,t,f)=>{const A=parseInt(h.slice(1),16),B=parseInt(t.slice(1),16),c=s=>Math.round(((A>>s)&255)*(1-f)+((B>>s)&255)*f);return'#'+((c(16)<<16)|(c(8)<<8)|c(0)).toString(16).padStart(6,'0')};
 const hc=/^#[0-9a-f]{6}$/i.test(L.hc||'')?mix(L.hc,'#c9c9cf',k*.85):L.hc;return{...L,hc,hair:k>.6&&L.hair==='short'&&a>=38?'receding':L.hair}}
const myLook=()=>C?agedLook(C.look,age()):null;
function meFromCareer(){const st={...C.stats};if(C.inj)st[C.inj.s]=Math.max(20,st[C.inj.s]-12);const cf=campStats(st);return{name:C.name,look:myLook(),height:C.height,reach:C.reach,stats:st,style:C.style,fat:Math.min(100,C.fat+cf),age:age(),rec:C.phase==='am'?C.am.w+'-'+C.am.l+' (am)':recStr(C.pro)}}
function meFromFighter(f){return{name:f.name,look:f.look,height:f.height,reach:f.reach,stats:oppStats(f),style:f.style,fat:0,age:f.age,rec:recStr(f)}}
const A={ tutStart(v){startTutorial(v||'home')}, tutSkip(){SET.tutAsked=1;saveSet();render()},
 gzoom(v){SFX.zoom(v);G.gz=G.gz||{z:1,x:0,y:0};const r=gzBox();if(!r)return;if(v==='fit'){G.gz={z:1,x:0,y:0};return render()}gzAt(G.gz.z*(v==='in'?1.4:1/1.4),r.width/2,r.height/2);render()},
 gbuild(){G.build=!G.build;G.gsel=null;G.gdrag=null;if(!G.build&&G.gpanel==='shop')G.gpanel=null;render()},
 gpanel(v){if(v==='phone')return A.phone('home');if(v==='shop'){G.build=false;G.shopBought=0;G.gpanel=null;G.gsel=null;return go('shop')}G.gpanel=G.gpanel===v||!v?null:v;if(v==='phone')SFX.pick();render()},
 scat(v){G.gcat=v;render()},
 camp(v){const b=C.booked;if(!b)return;if(v==='spar'&&b.camp!=='spar'){const c=sparCost();if(C.money<c){G.msg={t:`Style sparring costs ${money(c)}.`,bad:1};return render()}C.money-=c;SFX.buy()}b.camp=v;saveC();render()},
 wGo(){G.wask=null;G.wOK=null;G.wfocus=1;go('train')},
 wSkip(){const k=G.wask&&G.wask.k;G.wask=null;if(k==='book'){G.wOK='book';A.book()}else if(k==='night'){G.wOK='night';A.walkout()}else render()},
 wcut(){const b=C.booked;if(!b)return;b.cut=!b.cut;saveC();render()},
 scenPick(v){if(C.scen&&!C.scen.res){scenPick(v);render()}},
 scenOk(){C.scen=null;saveC();render()},
 tourNext(){coachStop();G.tour++;if(G.tour>=TOUR.length){G.tour=null;C.toured=1;saveC()}render()},
 tourEnd(){coachStop();G.tour=null;C.toured=1;saveC();render()},
 hire(v){const[r,k]=v.split(':'),K=+k,fee=signFee(r,K);if(C.money<fee||(C.fans||0)<SUNLOCK[K])return;C.staff=C.staff||{};C.money-=fee;const nm=pick(FIRST)+' '+pick(LAST);C.staff[r]={k:K,n:nm};news(`You hire ${nm} as your ${STAFF[r].n.toLowerCase()}.`);SFX.coin();saveC();G.msg={t:`${nm} joins your team as ${STAFF[r].n.toLowerCase()}.`};render()},
 fire(r){const x=C.staff&&C.staff[r];if(!x)return;delete C.staff[r];news(`You part ways with ${x.n}.`);saveC();G.msg={t:`${x.n} is no longer on your team.`};render()},
 phone(v){if(!G.phone){G.phAnim='opening';noise(.18,1400,'bandpass',.25,0,.8)}else if(v&&v!=='home')SFX.app();else SFX.pick();G.phone=v||'home';G.gpanel=null;G.build=false;G.gsel=null;render();G.phAnim=''},
 phoneClose(){G.phone=null;G.pthread=null;G.pcomp=false;G.phAnim='closing';noise(.15,900,'bandpass',.2,0,.8);render();G.phAnim=''},
 post(id){G.pcomp=false;SFX.post();const q=MYPOSTS.find(x=>x.id===id);C.social=C.social||{posts:[],seen:0,lp:-1};if(!q||!q.ok()||C.social.lp===C.week)return;const[t,eff]=q.go();C.social.lp=C.week;sPost(C.name,handleOf(C.name),t,{me:1});SFX.coin();news(`You post: “${t}”`);saveC();G.msg={t:'Posted. '+eff};render()},
 shopBack(){G.build=!!G.shopBought;if(!G.build)G.gsel=null;G.shopBought=0;G.gpanel=null;go('hub')},
 sbuy(id){const it=gItem(id),gm=gymR();if(!it||C.money<it.p)return;G.gundo=[];C.money-=it.p;G.shopBought=1;const x={u:gm.next++,id};gm.items.push(x);const ok=autoPlace(x);G.gsel=ok?x.u:null;saveC();SFX.buy();
  G.msg={t:ok?`Bought the ${it.n.toLowerCase()}. It's set out in your gym. Go back to move it.`:`Bought the ${it.n.toLowerCase()}. No room in the gym, so it's in storage.`};render()},
 gcat(v){G.gcat=v;render()},
 gbuy(id){const it=gItem(id),gm=gymR();if(!it||C.money<it.p)return;C.money-=it.p;const x={u:gm.next++,id};gm.items.push(x);const ok=autoPlace(x);G.build=true;G.gsel=ok?x.u:null;saveC();SFX.buy();
  G.msg={t:ok?`Bought the ${it.n.toLowerCase()}. Drag it wherever you want it.`:`Bought the ${it.n.toLowerCase()}. No room to set it out, so it's in storage.`};render()},
 gup(u){const gm=gymR(),x=gm.items.find(y=>y.u===+u);if(!x)return;const it=gItem(x.id),nx=gItem(it.up),cost=Math.max(0,nx.p-Math.round(it.p*.5));if(C.money<cost)return;
  const keep={...x};x.id=nx.id;if(!x.wl&&!fits(x,x.i,x.j,x.u)){if(!autoPlace(x)){Object.assign(x,keep);G.msg={t:'Not enough space to set out the upgrade. Make room first.',bad:1};return render()}}C.money-=cost;saveC();SFX.upgrade();G.msg={t:`Upgraded to the ${nx.n.toLowerCase()}. ${perkTxt(nx)}.`};render()},
 gstore(u){const x=gymR().items.find(y=>y.u===+u);if(!x)return;gSnap();SFX.store();delete x.i;delete x.j;delete x.wl;delete x.a;G.gsel=null;saveC();render()},
 gsell(u){const gm=gymR(),k=gm.items.findIndex(y=>y.u===+u);if(k<0)return;G.gundo=[];const it=gItem(gm.items[k].id);C.money+=Math.round(it.p*.5);SFX.sell();gm.items.splice(k,1);G.gsel=null;saveC();render()},
 gplace(u){const x=gymR().items.find(y=>y.u===+u);if(!x)return;gSnap();if(autoPlace(x)){G.gsel=x.u;G.gpanel=null;G.build=true;G.scr='hub';SFX.place()}else G.msg={t:'No free space. Move or store something first.',bad:1};saveC();render()},
 gwall(v){gSnap();gymR().wall=+v;SFX.paint();saveC();render()},
 gfloor(v){gSnap();gymR().floor=v;SFX.paint();saveC();render()},
 home(){if(FT.on)return;G.confirm=null;G.build=false;G.gpanel=null;if(C)saveC();C=null;go('home')},
 go(v){G.phone=null;G.tut=null;if(v==='train'&&fightNight()){G.msg={t:"It's fight night. No more training.",bad:1};return render()}if(v!=='hub'){G.build=false;G.gsel=null;G.gpanel=null}if(v==='hub'&&!C)return go('home');if(v==='ex'){const s=load('jb2_career');G.exCB=s&&!s.done?s:null;if(!G.ex||(G.ex.me==='CAREER'&&!G.exCB))G.ex=exDraft()}if(v==='rank'&&G.rankDiv==null)G.rankDiv=C?C.div:10;go(v)},
 back(){go(G.fctx==='career'?(G.offer.kind==='am'||G.offer.booked?'hub':'offers'):'ex')},
 book(){const o=G.offer;if(!o||C.booked)return;if(overLb()>0&&G.wOK!=='book'){G.wask={k:'book'};return render()}G.wOK=null;C.booked={week:C.week+o.wk,o:{...o,booked:true}};C.offers=[];SFX.booked();const f=getF(o.id);news(`Signed: ${f.name}, ${dateStr(C.booked.week)} at ${o.venue.n}.`);saveC();G.msg={t:`Fight booked for ${dateStr(C.booked.week)}. Train hard.`};G.gpanel='fight';go('hub');G.gpanel='fight';render()},
 walkout(){if(!fightNight())return;const o=C.booked.o;if(o.kind==='am')return A.amFight();if(overLb()>0&&G.wOK!=='night'){G.wask={k:'night'};return render()}G.wOK=null;G.offer=o;G.fctx='career';G.me=meFromCareer();go('prefight')},
 pullOut(){if(!C.booked||fightNight())return;const o=C.booked.o,f=o.f||getF(o.id),lost=Math.round((C.fans||0)*.08);C.fans=Math.max(0,(C.fans||0)-lost);
  if(o.kind==='am'){C.am.active=false;C.am.t++}C.booked=null;news(`You pull out of the fight with ${f.name}.`);if(C.phase==='pro')genOffers();saveC();G.msg={t:`You pulled out. ${lost?'−'+fansTxt(lost)+' fans.':''}`,bad:1};render()},
 skip(v){if(C.scen){render();return}if(fightNight()){G.msg={t:"It's fight night. Go fight.",bad:1};return render()}const n=v==='fight'?C.booked.week-C.week:+v,m0=C.money,w0=C.week,stop=advance(n,{stopOnMail:true}),d=C.money-m0,w=C.week-w0;stop==='mail'?SFX.ring():fightNight()?SFX.booked():SFX.week();if(d>0)setTimeout(()=>SFX.cash(),260);
  G.msg={t:`${w} week${w===1?'':'s'} pass${w===1?'es':''}.${d>0?` +${money(d)} from sponsors.`:''}${stop==='mail'?' Your phone is ringing.':''}${fightNight()?' Fight night!':''}`};if(fightNight())G.gpanel='fight';else if(!SET.noScen)pickScen();goalsCheck();render();if(C.bdayCS){const a=C.bdayCS;C.bdayCS=0;saveC();playCS('bday',{look:myLook(),age:a,cap:a<=28?ovrCap():0})}},
 mailYes(u){G.pthread=null;const m=(C.inbox||[]).find(x=>x.u===+u);if(!m)return;
  if(m.type==='sponsor'){if((C.spons||[]).length>=3){G.msg={t:'You already have 3 sponsors.',bad:1};return render()}C.spons.push({...m.sp});SFX.coin();news(`You sign with ${m.sp.n}.`);sPost(m.sp.n,handleOf(m.sp.n),`Welcome to the team, ${C.name}! Proud to back one of the most exciting fighters around.`,{kind:'media'});G.msg={t:`Signed with ${m.sp.n}: ${money(m.sp.wk)} a week.`}}
  if(m.type==='fight'){if(C.booked){G.msg={t:'You already have a fight booked.',bad:1};return render()}C.booked={week:C.week+m.o.wk,o:{...m.o,booked:true}};C.offers=[];news(`You accept the challenge. ${dateStr(C.booked.week)}.`);G.msg={t:`Grudge match booked for ${dateStr(C.booked.week)}.`}}
  C.inbox=C.inbox.filter(x=>x!==m);saveC();render()},
 mailNo(u){G.pthread=null;C.inbox=(C.inbox||[]).filter(x=>x.u!==+u);saveC();render()},
 toggleSound(){SET.sound=!SET.sound;saveSet();musSync();$('#sndBtn').textContent=SET.sound?'Sound on':'Sound off';if(G.scr==='settings')render()},
 full(){try{const el=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else{const p=el.requestFullscreen&&el.requestFullscreen();if(p&&p.then)p.then(()=>{try{screen.orientation.lock('landscape').catch(()=>{})}catch(e){}}).catch(()=>{})}}catch(e){}},
 set(v){const[k,val]=v.split(':');SET[k]=val==='true'?true:val==='false'?false:isNaN(+val)?val:+val;saveSet();applyBtnSize();render()},
 confirm(v){G.confirm=v||null;render()},
 resetCareer(){unstore('jb2_career');C=null;G.confirm=null;render()},
 comeback(v){G.cbAsk=v;render()},
 cbNo(){G.cbAsk=null;render()},
 cbGo(v){G.cbAsk=null;const s=load('jb2_ret_'+v);if(!s){G.msg={t:"That career's save is gone.",bad:1};return render()}
  C=migrateC(s);C.done=null;C.cere=0;C.hofDone=0;C.comebacks=(C.comebacks||0)+1;C.booked=null;C.offers=[];C.fat=0;C.inj=null;
  const lost=[];for(const k of SK){const d=mri(2,4);C.stats[k]=Math.max(40,C.stats[k]-d);lost.push(`−${d} ${SN[k]}`)}
  if(C.phase==='pro'){C.pro.rating=Math.max(1100,C.pro.rating-70);const D=C.world.divs[C.div],mine=beltsOf(D,'YOU');if(mine.length){const L=divList(C.div).filter(f=>!f.me&&!isChamp(D,f.id));giveBelts(D,'YOU',L[0].id);news(`The ${titleTxt(mine,C.div)} went to ${L[0].name} while you were retired.`)}}
  news(`${C.name} comes out of retirement at ${age()}!`);try{sPost('Ringside Daily','@ringsidedaily',`BREAKING: ${C.name} is coming out of retirement. ${C.phase==='pro'?recStr(C.pro):''} and hungry for more.`,{kind:'media'})}catch(e){}
  const h=hofGet();h.you=h.you.filter(e=>e.id!==v);hofSet(h);try{localStorage.removeItem('jb2_ret_'+v)}catch(e){}
  if(C.phase==='pro')genOffers();saveC();SFX.start&&SFX.start();G.msg={t:`The comeback is on. Ring rust: ${lost.join(', ')}.`};go('hub')},
 continue(){const s=load('jb2_career');if(!s)return;SFX.start();C=migrateC(s);if(C.phase==='pro'&&!C.booked)genOffers();go('hub')},
 newCareer(){C=null;G.cr=newDraft();G.crErr=null;go('create')},
 cstep(v){const cr=G.cr;v=clamp(+v,0,4);G.crErr=null;if(v>cr.step+1)return;
  if(v===cr.step+1){const err=crCheck(cr);if(err){G.crErr=err;render();const i=$('[data-f=name]');if(i)i.focus();return}}cr.step=v;render()},
 look(v){const[f,val]=v.split('|');G.cr.look[f]=val;render()},
 cpick(v){const[f,val]=v.split('|');G.cr[f]=val;render()},
 startCareer(){const cr=G.cr;if(cr.step<4)return;if(cr.path==='pro'&&+cr.age<18){G.crErr='You have to be 18 to box as a pro. Start as an amateur, or set your age to 18 or older.';return render()}if(!cr.name.trim()){cr.step=0;render();const i=$('[data-f=name]');if(i){i.focus();i.placeholder='Pick a ring name first'}return}createCareer({...cr,name:cr.name.trim(),nick:cr.nick.trim(),home:cr.home.trim()});fanfare();G.msg={t:C.phase==='am'?'Welcome to the amateurs. Enter the City Open when you feel ready.':'Welcome to the pros. Your first offers are waiting, but you pay your own way for now.'};go('hub');if(!SET.tutDone)startTutorial('hub')},
 rest(){if(C.fat<=0&&!C.inj){G.msg={t:"You're already fresh. Rest days only help when you're tired.",bad:1};SFX.error();return render()}if(fightNight()){G.msg={t:"It's fight night. Go fight.",bad:1};return render()}if((C.ts||0)>=MAXS){G.msg={t:'No days left this week. Skip to next week with the calendar.',bad:1};return render()}C.ts=(C.ts||0)+1;C.fat=Math.max(0,C.fat-15-Math.round(restBonus()/2));let t='Rest day. Fatigue down.';
  if(Math.random()<.35){const e=pick([['A local diner sponsors you: +$150.',()=>C.money+=150],['You catch a cold: +15 fatigue.',()=>C.fat=Math.min(100,C.fat+15)],['You spar with a visiting pro: +1 Speed.',()=>C.stats.spd=Math.min(99,C.stats.spd+1)],['You run the pier at dawn: +1 Stamina.',()=>C.stats.sta=Math.min(99,C.stats.sta+1)],['Fan mail arrives. It feels nice.',()=>0],['You chop wood all week: +1 Power.',()=>C.stats.pow=Math.min(99,C.stats.pow+1)]]);e[1]();t=e[0];news(t)}
  SFX.rest();saveC();G.msg={t:t+` Day ${C.ts}/${MAXS} this week.`};render()},
 weight(v){v=+v;C.weight=Math.round((C.weight+v)*10)/10;C.fat=Math.min(100,C.fat+(v<0?8:2));saveC();render()},
 setGym(v){if(v!==C.gym){C.gym=v;news(`You move to ${gymOf(v).n}.`);saveC();G.msg={t:'Welcome to '+gymOf(v).n+'.'}}go('hub')},
 setDiv(v){v=+v;if(C.weight>limitOf(v))return;const D=C.world.divs[C.div];{const mine=beltsOf(D,'YOU');if(mine.length){const L=divList(C.div).filter(f=>!f.me&&!isChamp(D,f.id));giveBelts(D,'YOU',L[0].id);news(`You vacate the ${titleTxt(mine,C.div)}.`)}}
  C.div=v;C.pro.rating=Math.max(1000,C.pro.rating-60);news(`You move to ${DIVS[v].n}.`);if(C.phase==='pro')genOffers();saveC();G.msg={t:'Welcome to '+DIVS[v].n+'.'};go('hub')},
 offer(v){G.offer=C.offers[+v];G.fctx='career';G.me=meFromCareer();go('prefight')},
 amFight(){if(C.am.t>=3&&!C.booked){C.am.t=0;C.am.season=(C.am.season||1)+1;news(`Amateur season ${C.am.season} begins with the City Open.`)}if(C.am.t>=3)return;if(overLb()>0){G.wask={k:'am'};return render()}const a=C.am;
  if(!C.booked){if(!a.active){a.active=true;a.r=0;a.ven=AMVEN[a.t]();bookAm(mri(2,3));news(`You enter the ${TOURN[a.t].n} at ${a.ven.n}.`);saveC();G.msg={t:`Entered the ${TOURN[a.t].n}. The draw is ${dateStr(C.booked.week)}.`};return render()}bookAm(0)}
  if(!fightNight())return;G.offer=C.booked.o;G.fctx='career';G.me=meFromCareer();go('prefight')},
 fightNow(){const o=G.offer,f=o.f||getF(o.id);audio();FT.venue=o.venue||{type:'big',n:''};
  FT.camp=G.fctx==='career'?campFx():null;FT.campSaw=0;FT.home=G.fctx==='career'&&!!(o.venue&&o.venue.home);
  if(G.fctx==='career')preFight(o,f,()=>startFight(playerDef(G.me),oppDef(f),o.rounds,r=>careerAfter(r),{hg:o.kind==='am'}));
  else preFight(o,f,()=>startFight(playerDef(G.me),oppDef(f),o.rounds,r=>{G.msg={t:r.draw?'Draw.':r.win?`You beat ${f.name} (${r.method}).`:`${f.name} beat you (${r.method}).`,bad:!r.win};go('ex')}))},
 simNow(){const o=G.offer,f=o.f||getF(o.id);careerAfter(simulate(G.me,f,o.rounds))},
 drill(v){if(C.stats[v]>=99)return;const b=trainBlock();if(b){G.msg={t:b,bad:1};return render()}if(tutFirst('drill'))return;audio();startDrill(v)},
 tut(v){G.tut={k:v,go:0};render()},
 tutBack(){G.tut=null;render()},
 tutGo(){const k=G.tut&&G.tut.k;G.tut=null;SET.tut=SET.tut||{};SET.tut[k]=1;saveSet();if(k==='drill'){audio();startDrill('pow')}else if(k==='bag'){audio();startDrill2('bag','spd')}else if(k==='run'){audio();startDrill2('run','sta')}else if(k==='spar')startSpar()},
 mini(v){const[k,st]=v.split(':');const b=trainBlock();if(b){G.msg={t:b,bad:1};return render()}if(tutFirst(k))return;audio();startDrill2(k,st)},
 spar(){const b=trainBlock();if(b){G.msg={t:b,bad:1};return render()}if(tutFirst('spar'))return;startSpar()},
 mgQuit(){MG.s=null;MG.k=null;go('train')},
 trainWeek(){const out={},o0=ovrStats(C.stats);let n=0;while((C.ts||0)<3&&n++<4){const b=trainBlock();if(b){if(!n||!Object.keys(out).length){G.msg={t:b,bad:1};return render()}break}const k=[...SK].sort((a,c)=>C.stats[a]-C.stats[c])[0],v0=C.stats[k];applyTraining(k,mr(.5,.68),'quick');out[k]=(out[k]||0)+(C.stats[k]-v0);if(C.inj)break}
  const o1=ovrStats(C.stats);const am={t:`Auto-train: ${Object.entries(out).map(([k,v])=>SN[k]+' +'+v.toFixed(1)).join(', ')||'nothing'}.${o1>o0?` OVR up! ${o0} → ${o1}.`:` OVR ${o1}.`}${C.inj?' Injured: '+C.inj.n.toLowerCase()+'.':''}`,bad:!!C.inj};goalsCheck();saveC();G.msg=am;go('hub')},
 ptab(v){G.ptab=v;SFX.pick();render()},pcomp(v){G.pcomp=v==='1';render()},pbx(v){G.pbx=v;render()},pthread(v){G.pthread=v===''?null:+v;SFX.pick();render()},
 plike(v){const p=(C.social&&C.social.posts||[]).find(x=>x.u===+v);if(!p)return;p.liked=!p.liked;p.likes+=p.liked?1:-1;if(p.liked)snd(880,.06,'sine',.05,1320);saveC();render()},
 momOk(){C.momQ&&C.momQ.shift();SFX.pick();saveC();render()},
 quickTrain(v){const b=trainBlock();if(b){G.msg={t:b,bad:1};return render()}applyTraining(v,mr(.5,.68),'quick')},
 turnPro(){if(C.am.t<1||C.am.active)return;if(age()<18){G.msg={t:`You have to be 18 to box as a pro. ${18-age()} more year${18-age()>1?'s':''} in the amateurs.`,bad:1};return render()}const h=amHead();C.phase='pro';C.pro.rating=h;news(`${C.name} turns pro as a ${ovrStats(C.stats)} OVR after a ${C.am.w}-${C.am.l} amateur run.`);genOffers();G.promo=promoOffers();G.promoKind='am';saveC();go('promo')},
 sign(v){v=+v;C.pro.bill=null;if(v<0){C.calls++;news('You turn down the promoters and stay independent.');if(G.promoKind==='am')moment({k:'pro',pre:'Introducing the newest pro',mid:`${DIVS[C.div].n} · independent`,t:'The pro debut starts now',sub:`Amateur record ${C.am.w}-${C.am.l}. No promoter: you keep control and cover your own costs.`,q:'Nobody owns me. Bet on yourself.'});saveC();go('hub');return}const p=G.promo[v];C.pro.promo={id:p.id,n:p.n,purse:p.purse,left:p.fights};C.money+=p.bonus;news(`You sign with ${p.n} for ${p.fights} fights and a ${money(p.bonus)} bonus.`);if(G.promoKind==='am')moment({k:'pro',pre:'Introducing the newest pro',mid:`${DIVS[C.div].n} · signed with ${p.n}`,t:'The pro debut starts now',sub:`Amateur record ${C.am.w}-${C.am.l}, ${C.am.medals.length} medal${C.am.medals.length===1?'':'s'}. Signing bonus ${money(p.bonus)}.`,q:pick(['Paid to fight now. Time to earn it.','The amateurs taught me. The pros will remember me.','I came here to win belts, not to make friends.'])});genOffers();saveC();G.msg={t:`Signed with ${p.n}. Bonus of ${money(p.bonus)} paid.`};go('hub');if(G.promoKind==='am')playCS('press',pressData(p),()=>render())},
 postNext(){if(C.done)return go('hub');if(G.pendingPromo){G.promo=G.pendingPromo;G.promoKind=G.pendingKind;G.pendingPromo=null;go('promo')}else go('hub')},
 retireNow(){C.done='retired';saveC();go('hub')},
 endCareer(){unstore('jb2_career');C=null;go('home')},
 exGo(){const e=G.ex,f=getF(e.opp),CB=G.exCB;G.fctx='ex';G.me=e.me==='CAREER'&&CB?{name:CB.name,look:CB.look,height:CB.height,reach:CB.reach,stats:CB.stats,style:CB.style,fat:0,age:CB.age0+Math.floor(CB.week/52),rec:recStr(CB.pro)}:meFromFighter(getF(e.me));G.offer={kind:'ex',f,rounds:SET.exRounds,label:DIVS[e.div].n};go('prefight')}};
/* ----- training mini-games: speed bag (speed) and sprints (stamina) ----- */
const MG={k:null,t0:0,raf:0,s:null};
SCR.mini=()=>{const k=MG.k;return`<div class="mg"><div class="mghud"><b>${k==='bag'?'Speed bag':'Sprints'}</b><span id="mgS"></span><button class="btn sm" data-a="mgQuit">Quit</button></div>
 <div class="mgstage"><canvas class="mgc spr" width="480" height="270" data-who="mg"></canvas><div class="mgmsg" id="mgM"></div></div>
 <div class="mgpad"><button class="mgb" data-mg="L"><b>Left</b><span>A / ←</span></button><p class="note mghelp">${k==='bag'?'Tap the glowing side when the ring touches the circle. You can also tap the left or right half of the picture.':'Tap left and right in turn, fast. The glowing button is next. You can also tap the left and right halves of the picture.'}</p><button class="mgb" data-mg="R"><b>Right</b><span>D / →</span></button></div></div>`};
function startMini(k,stat){const b=trainBlock();if(b){G.msg={t:b,bad:1};return render()}audio();MG.k=k;MG.stat=stat;MG.t0=performance.now();
 MG.s=k==='bag'?{n:30,i:0,next:3200,iv:720,score:0,side:'L',fb:'',fbT:0,hit:{L:0,R:0},sw:0}:{rep:0,reps:3,ph:'ready',pt:0,v:0,d:0,last:null,scores:[],legs:0,fb:'',lastT:0};
 go('mini');cancelAnimationFrame(MG.raf);MG.raf=requestAnimationFrame(mgLoop)}
function mgGlow(sd){if(MG.gl===sd)return;MG.gl=sd;document.querySelectorAll('.mgb').forEach(b=>b.classList.toggle('next',b.dataset.mg===sd))}
function mgNow(){return performance.now()-MG.t0}
function mgIn(side){if(G.scr!=='mini'||!MG.s)return;const S=MG.s,t=mgNow();
 if(MG.k==='bag'){if(S.i>=S.n)return;const dt=t-S.next;S.hit[side]=t;let q;
  if(t<S.next-S.iv*.5||dt<-Math.min(260,S.iv*.5)){S.fb='Too early';S.fbT=t;snd(160,.05,'square',.03);return}q=side!==S.side?0:Math.abs(dt)<95?1:Math.abs(dt)<190?.6:.3;
  S.score+=q;S.fb=q===1?'Perfect':q>=.6?'Good':q>0?(dt<0?'Early':'Late'):'Wrong hand';S.fbT=t;S.sw=side==='L'?-1:1;S.i++;S.side=S.side==='L'?'R':'L';S.next+=S.iv;S.iv=Math.max(380,S.iv-10);
  if(q>0){snd(q===1?420:360,.05,'square',.05);noise(.04,1800,'bandpass',.35)}else snd(140,.08,'square',.04)}
 else{if(S.ph!=='run')return;S.lastT=t;if(S.last!==side){S.v=Math.min(11,S.v+1.05);S.legs++}else{S.v=Math.min(11,S.v+.75);S.legs++}S.last=side;if(S.legs%2===0)noise(.03,500,'lowpass',.25)}}
function mgLoop(){if(G.scr!=='mini'||!MG.s){return}const S=MG.s,t=mgNow(),c=document.querySelector('canvas.mgc');if(!c){MG.raf=requestAnimationFrame(mgLoop);return}const g=c.getContext('2d');g.imageSmoothingEnabled=false;
 if(MG.k==='bag'){// a missed beat counts as a miss
  while(S.i<S.n&&t-S.next>Math.min(260,S.iv*.5)){S.fb='Missed it';S.fbT=t;S.i++;S.side=S.side==='L'?'R':'L';S.next+=S.iv;S.iv=Math.max(380,S.iv-10)}mgGlow(S.i<S.n&&t>S.next-S.iv*1.2?S.side:'');
  drawBag(g,S,t);const m=document.getElementById('mgS');if(m)m.textContent=`${Math.min(S.i,S.n)}/${S.n} · score ${S.score.toFixed(1)}`;
  if(S.i>=S.n&&t-S.next>-S.iv+500){mgEnd(S.score/S.n);return}}
 else{const dtS=1/60;if(S.ph==='ready'&&t>2400){S.ph='run';S.pt=t;S.d=0;S.v=0;bell()}
  mgGlow(S.ph==='run'?(S.last==='L'?'R':'L'):'');if(S.ph==='run'){S.v=Math.max(0,S.v-dtS*3);S.d+=S.v*dtS;if(t-S.pt>5500){const sc=Math.min(1,S.d/34);S.scores.push(sc);S.fb=sc>=1?'Made it!':`${Math.round(S.d)} m`;S.ph='rest';S.pt=t;S.rep++;snd(sc>=1?880:300,.25,'square',.05)}}
  else if(S.ph==='rest'){S.v=Math.max(0,S.v-dtS*8);S.d+=S.v*dtS;if(S.rep>=S.reps&&t-S.pt>1300){mgEnd(S.scores.reduce((a,b)=>a+b,0)/S.reps);return}if(t-S.pt>2600){S.ph='run';S.pt=t;S.d=0;S.fb='';bell()}}
  drawSprint(g,S,t);const m=document.getElementById('mgS');if(m)m.textContent=`Sprint ${Math.min(S.rep+1,S.reps)}/${S.reps}`}
 MG.raf=requestAnimationFrame(mgLoop)}
function mgEnd(acc){const k=MG.k,st=MG.stat;MG.s=null;MG.k=null;applyTraining(st,clamp(acc,0,1),k==='bag'?'speed bag':'sprints')}
function drawBag(g,S,t){const W=480,H=270;g.fillStyle='#8f4a3a';g.fillRect(0,0,W,H);for(let y=0;y<H;y+=10)for(let x=(y/10%2)*14;x<W;x+=28){g.fillStyle=((x+y)/2)%3?'#9c5443':'#87443a';g.fillRect(x,y,26,8)}
 g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,0,W,H);const rg=g.createRadialGradient(240,90,10,240,90,220);rg.addColorStop(0,'rgba(255,230,180,.35)');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,W,H);
 g.fillStyle='#3a2a20';g.fillRect(120,28,240,16);g.fillStyle='#5a4230';g.fillRect(120,28,240,4);g.fillStyle='#2a2a30';g.fillRect(150,44,8,30);g.fillRect(322,44,8,30);g.fillStyle='#6a6f7c';g.fillRect(236,44,8,8);
 const ph=S.i<S.n?clamp(1-(S.next-t)/S.iv,0,1):0,ang=Math.sin(ph*Math.PI)*(S.side==='L'?-1:1)*.35+(S.sw*Math.max(0,1-(t-S.fbT)/180))*.5;
 g.save();g.translate(240,52);g.rotate(ang);g.fillStyle='#8a8f9e';g.fillRect(-2,0,4,10);g.fillStyle='#b3202c';g.beginPath();g.ellipse(0,40,20,30,0,0,Math.PI*2);g.fill();g.fillStyle='#d9404a';g.beginPath();g.ellipse(-7,30,6,14,0,0,Math.PI*2);g.fill();g.fillStyle='#7a121c';g.fillRect(-20,52,40,3);g.restore();
 if(S.i<S.n){const r=Math.max(34,34+(S.next-t)*.18);g.strokeStyle=S.side==='L'?'#ffd95a':'#7fd0ff';g.lineWidth=3;g.beginPath();g.arc(240,92,r,0,Math.PI*2);g.stroke();g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1;g.beginPath();g.arc(240,92,34,0,Math.PI*2);g.stroke();
  g.fillStyle=S.side==='L'?'#ffd95a':'#7fd0ff';g.font='bold 12px Rubik,sans-serif';g.textAlign='center';g.fillText(S.side==='L'?'LEFT':'RIGHT',240,160)}
 for(const sd of['L','R']){const up=Math.max(0,1-(t-S.hit[sd])/160),x=sd==='L'?190:290,y=238-up*80;g.fillStyle='#b3202c';g.beginPath();g.ellipse(x,y,26,22,0,0,Math.PI*2);g.fill();g.fillStyle='#d9404a';g.beginPath();g.ellipse(x-6,y-6,12,8,0,0,Math.PI*2);g.fill();g.fillStyle='#f2f2f2';g.fillRect(x-18,y+16,36,10)}
 if(t<S.next-S.iv&&S.i===0){const c=Math.ceil((S.next-S.iv-t)/800);g.fillStyle='rgba(12,10,30,.94)';g.fillRect(140,120,200,60);g.fillStyle='#fff';g.font='bold 13px Rubik,sans-serif';g.textAlign='center';g.fillText('Hit the bag when the ring',240,140);g.fillText('touches the circle',240,156);g.font='bold 14px Bungee,sans-serif';g.fillStyle='#ffd95a';g.fillText(c>0?String(c):'GO',240,172)}
 if(t-S.fbT<500&&S.fb){g.fillStyle=S.fb==='Perfect'?'#ffd95a':S.fb==='Good'?'#86f0b9':'#ff8296';g.font='bold 20px Bungee,Rubik,sans-serif';g.textAlign='center';g.fillText(S.fb.toUpperCase(),240,196)}}
function drawSprint(g,S,t){const W=480,H=270;const sky=g.createLinearGradient(0,0,0,150);sky.addColorStop(0,'#ffb36b');sky.addColorStop(1,'#ffe1a8');g.fillStyle=sky;g.fillRect(0,0,W,150);
 S.sc=(S.sc||0)+S.v*.9;const o=S.sc;g.fillStyle='#d98a5a';g.beginPath();g.arc(380,120,40,0,Math.PI*2);g.fill();
 g.fillStyle='#6a5a8a';for(let i=-1;i<6;i++){const x=((i*110-o*.15)%660+660)%660-110;g.fillRect(x,92,70,58);g.fillRect(x+20,78,30,14)}
 g.fillStyle='#3d7a4a';g.fillRect(0,140,W,14);g.fillStyle='#b5483a';g.fillRect(0,154,W,116);g.fillStyle='rgba(255,255,255,.75)';for(const y of[175,205,240])g.fillRect(0,y,W,2);
 for(let i=-1;i<10;i++){const x=((i*60-o*2)%600+600)%600-60;g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x,185,24,2)}
 S.rp=(S.rp||0)+S.v*.028;const a=S.rp,x=170,y=212,L=myLook(),b=Math.abs(Math.sin(a*2))*3*Math.min(1,S.v/4);
 const lim=(x0,y0,ang,len,ang2,len2,w,col)=>{const x1=x0+Math.sin(ang)*len,y1=y0+Math.cos(ang)*len,x2=x1+Math.sin(ang+ang2)*len2,y2=y1+Math.cos(ang+ang2)*len2;
  for(const[ww,cc]of[[w+3,'#140c12'],[w,col]]){g.strokeStyle=cc;g.lineWidth=ww;g.lineCap='round';g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.lineTo(x2,y2);g.stroke()}};
 g.fillStyle='rgba(0,0,0,.25)';g.beginPath();g.ellipse(x,y+40,22,4,0,0,Math.PI*2);g.fill();const sw=Math.sin(a*2)*.75*Math.min(1,.3+S.v/6),hy=y-b;
 lim(x+1,hy,-sw,20,Math.max(0,sw)*1.2+.3,20,7,shade(L.skin,.8));lim(x-3,hy-30,sw,14,-1.4,12,6,shade(L.skin,.8));
 g.fillStyle='#20233a';g.strokeStyle='#140c12';g.lineWidth=2;g.beginPath();g.roundRect(x-8,hy-36,17,38,5);g.fill();g.stroke();g.fillStyle='#2f6fd6';g.fillRect(x-7,hy-35,15,22);g.fillStyle='#f2f2f2';g.fillRect(x-7,hy-15,15,3);
 lim(x+1,hy,sw,20,Math.max(0,-sw)*1.2+.3,20,7,L.skin);lim(x-1,hy-30,-sw,14,-1.4,12,6,L.skin);
 g.fillStyle=L.skin;g.strokeStyle='#140c12';g.lineWidth=2;g.beginPath();g.ellipse(x+2,hy-46,8,9,0,0,Math.PI*2);g.fill();g.stroke();g.fillStyle=L.hc;g.beginPath();g.ellipse(x,hy-51,8,5,0,Math.PI,Math.PI*2);g.fill();g.fillStyle='#1a1214';g.fillRect(x+6,hy-48,2,2);
 const goal=34,p=Math.min(1,S.d/goal);g.fillStyle='rgba(0,0,0,.45)';g.fillRect(60,20,360,14);g.fillStyle=p>=1?'#35e08b':'#ffd95a';g.fillRect(62,22,356*p,10);g.fillStyle='#fff';g.font='bold 11px Rubik,sans-serif';g.textAlign='center';
 g.fillText(S.ph==='ready'?'Get ready':S.ph==='rest'?(S.rep>=S.reps?'Done':'Catch your breath'):`${S.d.toFixed(0)} / ${goal} m · ${Math.max(0,(5.5-(t-S.pt)/1000)).toFixed(1)}s`,240,52);
 if(S.fb){g.font='bold 20px Bungee,Rubik,sans-serif';g.fillStyle=S.fb==='Made it!'?'#35e08b':'#fff';g.fillText(S.fb.toUpperCase(),240,90)}
 if(S.ph==='ready'){g.font='bold 14px Bungee,sans-serif';g.fillStyle='#fff';g.fillText(String(Math.max(1,Math.ceil((2400-t)/800))),240,90)}
 if(S.ph==='run'&&S.v<2.5){g.font='bold 13px Rubik,sans-serif';g.fillStyle='#fff';g.fillText('Tap LEFT, RIGHT, LEFT, RIGHT… fast!',240,120)}}

/* ----- sparring: a short real session with headgear and lighter shots ----- */

/* ================= Coach Sal: voice, portrait and the hands-on tutorial ================= */
const SAL_LOOK={...COACH,skin:'#e3a46e',hair:'short',hc:'#a8a8a8',facial:'beard',trunks:'#d42a35',trim:'#f4f2ea',gloves:'#d42a35'};
/* Coach Sal's own sprite: red tracksuit, cap on backwards, arms crossed */
const SALIMG=new Image();SALIMG.src='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABwAAABCCAYAAABEibYTAAAFI0lEQVR42tWZX2hbVRzHv4kJXEKadNrW9O8soR2zXUPHxZfEKO0eRg1DhshAKQOhb0M3dFXo9iB5sDrqpPgHsShlzulkjC7O4szqSrKHeWlNm1LaEReyObJ2rllWw5UI8SG7p/fPuTc3N+3E38vNPefe87m/3/n966mpqcEPI8Jn4gW1Oaa606Q2ZzEKe/blEdxMzlDnk9dOFdTAZqMwLXnqmVfBNOymWsFiFHYzOYPQwX/IXOAr5VJMw27wt2cKYk0NmVSAcZE5MhY62EWFVryHv0ZOAQDYIAAwGxO/LAMAXE1Pby6QG2rHth0d5H5taUEyH6vrAcfN4tPxTQIeeX8CwAQA4Muxd0RjRek4UKu5j2V76cjRffji2m+4slr81m07Osj9yNF9AIDXWlbx2fM89X2zEad5bP5b/D7xFi6NfYO1pQVyL8DGUkUtaVBDXnri0krxR0svYikAqZWHMBAYAJy+mgR/O4eKwwIADh85pBj7cGQULNsNjpvF6atJ/JTMKbKNqVQuFWcLprrTxGfihcNvHwLLdku9l5stQt8b1cypllKg1MoyGWupay8Eq1z4UwQAAE8qjCcu3MPQg7TieTnYogabqm9WjE/VNyO6nocnFQbr6ypqFpnDrQv34LVbkUpswOYX0+T5oUxcPSzUYACQO/M1vHYrek6eJ2mt5+R5eO1W1S3x2q0IVrmIxSxyWGplGQlPr+a+trWyuH6DI78nHU7N5/sT04Dbj6FMvKAZh9H1PHV80uFEWyur61nVwNernSDXb3CYX0yX1E53pomu5xHhc5pmle/VQCOrrzxpaTe/mFY1Kw68ohi//MaLYH1dWI3MYbveaiFo9/kfnARsowAEGb57Hyc+6iMJnQWwOhVVmrTU3ok1rD3mRe0xLxUmfBwXmcPa0gIJG3csjHG3H0MP0mCqO01mtdjxMTYMNLIY3RNA9vvj2L7wCSm8NI+cX0zD8dK7kmRQVgH22q3w2p0YvnufmEmo7hE+B699wzsHa5wY3hOQvD9YQ/deU43t8UKwyoX+xLSqWcX7w0XmcObsLdUFBXHHwgAgMadEw3G3v5gRKDLo6cWbr18kUPGCapLw9FJNb2pq8IPPxAvBKlfJGBLHpY+x6Qp0sXaSeijvkvdaHYqXfYxNkqgFD5R/DInVfFZREy20Ysln4gX54lrOVbw6FR48mc/qT21eu1Vzn9yxsMTJout5yfNyU+rKpeWKluPpahP1Vg6xaeVhoDvwi05gQ4TPwccor+6H8Umb0xJq1ybk13G3n+o4Aog2546F0VLXrqqhoc67EvnvgXrMWYmU1epH1/MkmCfzWQTh0pUcyjap40mX7mORsoClzPlInEau3SP1UnnbvmVOk72TlkD38g7orSaaGjLVnaaWunb0J6ZJ8hbDxP1KhM8ZSvBm2sGcHEptOwxCzWqngVsFNWsdQW4FVNNLtwJaMizUoPL4FKCbEoda3isGl2qOywp8NU2zd9ISaMLTq5kcyso0WlCxtl67FVP1zVRo2QVYy5Hk2m5qxRdaQi0oTcuKWoyBRlYVKj5MEkMrAg7WOFWhQgcn794rbqJoUAHkDxT/Ik6tLBMtN61ra2tl0R36jmgkwITr/6cv1VPtxVpNh45X9p+ZH65MY9dOFzm52LXThalWFucuhsi4HCZu/Q0fQQtayDXQghky6c8/nqXC9vcFyCGSME47NjOk4ccfDCgW/PuvLPb3BXDuYoiMvfCcv/xDdr1OIxzAl+rQ/wUJc+Uzz237ogAAAABJRU5ErkJggg==';
const salLean=()=>`<img class="salLean" alt="" draggable="false" src="${SALIMG.src}">`;
const salReady=()=>SALIMG.complete&&SALIMG.naturalWidth>0;
SALIMG.addEventListener('load',()=>{document.querySelectorAll('canvas.cport').forEach(c=>{c._d=0});try{coachPorts()}catch(e){}});
function salDraw(g,X,Y,h,bob){if(!salReady())return;const k=h/SALIMG.height,w=Math.round(SALIMG.width*k);const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;g.drawImage(SALIMG,Math.round(X-w/2),Math.round(Y-h+(bob||0)),w,Math.round(h));g.imageSmoothingEnabled=sm}
const TUT_OFFER="Hey, kid! Welcome to the gym. Name's Sal, I'll be workin' your corner. Want a quick lesson in the ring before I show ya around? Two minutes, hands on.";
const CV={v:null};
function pickVoice(){try{if(!('speechSynthesis' in window))return null;const vs=speechSynthesis.getVoices()||[],en=vs.filter(v=>/^en/i.test(v.lang));if(!en.length)return vs[0]||null;
 for(const p of['Daniel','Fred','Rocko','Reed','Aaron','Arthur','Rishi','Google UK English Male','Microsoft Guy','Microsoft David','Microsoft Mark','Male','Alex'])
  {const v=en.find(v=>v.name.includes(p));if(v)return v}return en.find(v=>/en[-_]US/i.test(v.lang))||en[0]}catch(e){return null}}
try{if('speechSynthesis' in window){speechSynthesis.getVoices();speechSynthesis.addEventListener&&speechSynthesis.addEventListener('voiceschanged',()=>{CV.v=pickVoice()})}}catch(e){}
const cvMode=()=>SET.sound?(SET.cvoice==='blip'?'sal':SET.cvoice||'sal'):'off';
const salHash=t=>{let x=5381;for(const ch of t)x=((x<<5)+x+ch.codePointAt(0))>>>0;return x.toString(16)};let SALA=null;
function salRec(t){const v=window.SAL_VO&&window.SAL_VO[salHash(t)];if(!v)return 0;try{if(!SALA){SALA=new Audio();SALA.setAttribute('playsinline','');SALA.preload='auto'}SALA.pause();SALA.src='data:audio/mpeg;base64,'+v[1];SALA.volume=Math.min(1,.45+(SET.vol??.7)*.7);const p=SALA.play();if(p&&p.catch)p.catch(()=>{});return v[0]}catch(e){return 0}}
function coachStop(){try{if(SALA)SALA.pause()}catch(e){}try{if('speechSynthesis' in window)speechSynthesis.cancel()}catch(e){}clearInterval(coachStop.bt);for(const n of CV.nodes||[])try{n.stop()}catch(e){}CV.nodes=[]}
/* Sal's own voice: a gruff, low mumble, one vowel sound per syllable, in the rhythm of the line (like old console games) */
const FORM={a:[730,1090],e:[530,1840],i:[310,2200],y:[310,2200],o:[570,840],u:[440,1020]};
function salBabble(t){audio();if(!AC)return 0;CV.nodes=[];
 const words=String(t).replace(/<[^>]+>/g,'').split(/\s+/).filter(Boolean),syl=[];
 for(const w of words){const vs=w.toLowerCase().match(/[aeiouy]+/g)||['u'];vs.slice(0,3).forEach((v,k)=>syl.push({v:v[0],end:k===Math.min(vs.length,3)-1?(w.match(/[.!?,]$/)||[''])[0]:'',stress:k===0&&w.length>3}))}
 if(!CV.nz){const b=AC.createBuffer(1,AC.sampleRate*.05,AC.sampleRate),d=b.getChannelData(0);for(let k=0;k<d.length;k++)d[k]=Math.random()*2-1;CV.nz=b}
 const vol=.55*(SET.vol??.7),out=AC.createGain();out.gain.value=vol;out.connect(AC.destination);
 let t0=AC.currentTime+.04;const N=Math.min(syl.length,46);let q=0;
 for(let i=0;i<N;i++){const sy=syl[i],last=i===N-1||sy.end,dur=(sy.stress?.12:.09)+Math.random()*.03;
  const qn=sy.end==='?'||(last&&/\?\s*$/.test(t)),ex=/!/.test(sy.end);
  let f=98+(sy.stress?14:0)+Math.sin(i*1.9)*9+Math.random()*6;if(qn)f*=1.28;else if(sy.end==='.'||(last&&!ex))f*=.86;if(ex)f*=1.12;
  const F=FORM[sy.v]||FORM.u,env=AC.createGain();env.gain.setValueAtTime(0,t0);env.gain.linearRampToValueAtTime(ex?1.25:1,t0+.015);env.gain.setValueAtTime(ex?1.1:.9,t0+dur*.7);env.gain.linearRampToValueAtTime(0,t0+dur);
  for(const [fq,gn] of [[F[0],2.6],[F[1],1.4]]){const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=fq;bp.Q.value=7;const g=AC.createGain();g.gain.value=gn;env.connect(bp);bp.connect(g);g.connect(out)}
  for(const det of[1,1.012]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f*det,t0);o.frequency.linearRampToValueAtTime(f*det*(qn?1.12:last?.9:.97),t0+dur);o.connect(env);o.start(t0);o.stop(t0+dur+.02);CV.nodes.push(o)}
  if(Math.random()<.45){const n=AC.createBufferSource();n.buffer=CV.nz;const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=2400;const ng=AC.createGain();ng.gain.setValueAtTime(.18,t0);ng.gain.linearRampToValueAtTime(0,t0+.025);n.connect(hp);hp.connect(ng);ng.connect(out);n.start(t0);n.stop(t0+.03);CV.nodes.push(n)}
  t0+=dur+.022+(sy.end===','?.13:sy.end?.24:0)}
 return t0-AC.currentTime}
/* say a line and return roughly how long it takes */
function coachSpeak(t,blips){coachStop();let m=cvMode();if(m==='off'||!t)return 0;
 if(m==='sal'){const d=salRec(String(t));if(d)return d;audio();if(!AC||AC.state==='closed')m='voice'}
 if(m==='voice'&&'speechSynthesis' in window){try{const u=new SpeechSynthesisUtterance(String(t).replace(/<[^>]+>/g,''));CV.v=CV.v||pickVoice();if(CV.v){u.voice=CV.v;u.lang=CV.v.lang}else u.lang='en-US';u.pitch=.7;u.rate=1.05;u.volume=1;speechSynthesis.speak(u);return 0}catch(e){}}
 return salBabble(t)}
function coachPort(c){if(!c||c._d||!salReady())return;c._d=1;const W=c.width,H=c.height,g=c.getContext('2d');g.imageSmoothingEnabled=false;
 g.fillStyle='#2a2770';g.fillRect(0,0,W,H);g.fillStyle='rgba(255,236,200,.08)';g.fillRect(0,0,W,H*.5);
 g.drawImage(SALIMG,3,0,22,22,0,Math.round(H*.06),W,Math.round(H*.94))}
const coachPorts=()=>document.querySelectorAll('canvas.cport').forEach(coachPort);
const tTxt=S=>typeof S.say==='function'?S.say():(!TOUCH&&S.keys)||S.say;
const TS=[
 {say:"Awright, kid. Name's Sal. Forty years I been workin' corners in this gym. Let's see whatcha got.",tap:1},
 {say:()=>TOUCH?"Drag your thumb up on the left side there. Step in toward me. Go on.":"Hit W or the Up arrow. Step in toward me. Go on.",goal:T=>(F1.x-T.x0)*F1.dir>10,ok:"Good feet. Light, light!"},
 {say:()=>TOUCH?"Now drag down. Step back outta range.":"Now hit S or Down. Step back outta range.",goal:T=>(F1.x-T.x0)*F1.dir<-10,ok:"Atta boy."},
 {say:()=>TOUCH?"Drag left or right. Circle, kid, circle! Ya never stand still in front of a puncher.":"Hit A or D. Circle, kid, circle! Ya never stand still in front of a puncher.",goal:T=>Math.abs(F1.z-T.z0)>4.5||T.circ>40,circ:1,ok:"That's it. Dance a little."},
 {say:"The jab. Your best friend in this whole business. Tap that blue JAB button. Land three.",keys:"The jab. Your best friend in this whole business. Hit J. Land three.",hint:'jab',near:1,n:3,hit:n=>n.type==='jab'&&!n.body,ok:"Snap it back, snap it back! Like that, every time."},
 {say:"Now the cross. That's your power hand. Red CROSS button. Land two.",keys:"Now the cross. That's your power hand. Hit K. Land two.",hint:'cross',near:1,n:2,hit:n=>n.type==='cross'&&!n.body,ok:"Oof. Now that one stings."},
 {say:"Hook time. Hold down JAB or CROSS, then let 'er go. Land one.",keys:"Hook time. Hit L. Land one.",hint:'hook',near:1,n:1,hit:n=>n.type==='hook',ok:"Beautiful. Just beautiful."},
 {say:"The uppercut. Hold a BODY button. Ya gotta be in close for this one, kid.",keys:"The uppercut. Hit I. Ya gotta be in close for this one, kid.",hint:'upper',near:1,n:1,hit:n=>n.type==='upper',ok:"Right up the middle! Atta boy!"},
 {say:"Now go downstairs. Tap L BODY or R BODY. Body shots take the wind outta him and sneak under the guard. Land two.",keys:"Now go downstairs. Hold Shift when ya punch. Body shots take the wind outta him and sneak under the guard. Land two.",hint:'body',near:1,n:2,hit:n=>n.body&&n.type!=='upper',ok:"He'll feel those in the late rounds. Trust me."},
 {say:"My turn now. Hold that yellow GUARD button and block two of my jabs. Watch my shoulder.",keys:"My turn now. Hold Space and block two of my jabs. Watch my shoulder.",hint:'guard',near:1,foe:1,n:2,ev:'block',ok:"Good. Hands up, chin down. Always."},
 {say:"Blockin's fine. Slippin's better. Tap SLIP right as my punch comes in.",keys:"Blockin's fine. Slippin's better. Hit U right as my punch comes in.",hint:'slip',near:1,foe:1,n:1,ev:'slip',ok:"Ooh, slick! Ya made me miss!"},
 {say:"Now slip it and fire right back. Ya hit a guy right after he misses, that's a counter. Counters hurt.",keys:"Now slip it with U and fire right back. Ya hit a guy right after he misses, that's a counter. Counters hurt.",hint:'slip',near:1,foe:1,n:1,ev:'counter',ok:"That's a counter! Remember that feelin', kid."},
 {say:"Clean shots, slips and counters fill up your Power meter. I filled it for ya. Now let it go! Hit POWER!",keys:"Clean shots, slips and counters fill up your Power meter. I filled it for ya. Now let it go! Hit O!",hint:'power',near:1,n:1,pw:1,hit:n=>n.type==='power',ok:"Whoa, whoa! Easy, kid. I'm an old man."},
 {say:"One more thing. That green bar under your health? That's your gas. Ya throw too much, ya run outta gas, and tired punches don't hurt nobody. Pick your shots.",tap:1},
 {say:"That's the basics, kid. Train hard, rest when ya tired, and never, ever drop your hands. Now go make me proud.",tap:1,end:1}];
function coachBox(S,T){const el=$('#coachBox');if(!el)return;const txt=S?tTxt(S):'';
 el.innerHTML=`${salLean()}<div class="cb"><div class="cbh"><b>Coach Sal</b><span>${T.i+1}/${TS.length}</span></div><p class="cbt"></p>
  <div class="cbr">${S&&S.tap?`<button class="btn sm pri" data-tut="next">${S.end?'Finish':'Next'}</button>`:`<span class="cbg" id="cbGoal"></span>`}<button class="btn sm" data-tut="skip">Skip tutorial</button></div></div>`;
 coachPorts();const d=coachSpeak(txt);coachType(el.querySelector('.cbt'),txt,d);tutGoal()}
function coachType(p,txt,dur){clearInterval(coachType.t);let i=0;p.textContent='';const b=$('#coachBox');b&&b.classList.add('talk');const st=dur>0?Math.max(1,txt.length/(dur/.028)):2;
 coachType.t=setInterval(()=>{i+=st;p.textContent=txt.slice(0,Math.round(i));if(i>=txt.length){clearInterval(coachType.t);const b=$('#coachBox');b&&b.classList.remove('talk')}},28);p.onclick=()=>{i=txt.length}}
function coachLine(t){const d=coachSpeak(t),p=$('#coachBox .cbt');if(p)coachType(p,t,d);return d||0}
function tutGoal(){const T=FT.tut,el=$('#cbGoal');if(!T||!el)return;const S=TS[T.i];el.textContent=S.n?`${Math.min(T.cnt,S.n)} / ${S.n}`:'Your move'}
function startTutorial(from){audio();coachStop();if(FT.on)return;
 const career=(from==='hub'||from==='train')&&C;const me=career?meFromCareer():{name:'You',look:{...HERO,stance:'orth'},height:70,reach:72,stats:{pow:62,spd:62,sta:62,chn:62},style:'bp'};
 const cd=fdef({name:'Coach Sal',look:SAL_LOOK,height:69,reach:71,stats:{pow:40,spd:45,sta:60,chn:60},style:'bp'});
 FT.venue={type:'gym',lvl:0,n:'home'};G.fctx='tut';SET.tutAsked=1;saveSet();
 startFight(playerDef(me),cd,1,()=>{},{spar:1,tut:1});
 F2.ai=null;F1.hp=F2.hp=100;FT.tut={i:-1,from,t:0,cnt:0,x0:0,z0:0,wait:0,miss:0,circ:0,foeT:0};
 document.body.classList.add('tutmode');$('#plA').style.visibility=$('#plB').style.visibility='hidden';tutGo(0)}
function tutGo(i){const T=FT.tut;if(!T)return;if(i>=TS.length)return tutEnd(true);T.i=i;T.cnt=0;T.wait=0;T.miss=0;T.circ=0;T.foeT=40;T.x0=F1.x;T.z0=F1.z;const S=TS[i];
 drillHint(S.hint==='power'?'':S.hint||'');{const pw=$('#padPw');if(pw)pw.classList.toggle('hint',S.hint==='power')}if(S.pw){F1.pw=100}coachBox(S,T)}
function tutEv(k,n,counter){const T=FT.tut;if(!T||T.wait)return;const S=TS[T.i];if(!S)return;
 if(k==='land'&&counter&&S.ev==='counter')T.cnt++;else if(k==='land'&&S.hit&&S.hit(n))T.cnt++;else if(S.ev===k)T.cnt++;else return;
 tutGoal();snd(880,.05,'square',.04);if(T.cnt>=(S.n||1))tutOk()}
function tutOk(){const T=FT.tut,S=TS[T.i];T.wait=S.ok?Math.round(Math.max(80,S.ok.length*3.2)):40;drillHint('');{const pw=$('#padPw');if(pw)pw.classList.remove('hint')}
 if(S.ok){const d=coachLine(S.ok);if(d)T.wait=Math.max(T.wait,Math.round(d*60)+24);callout('✓','#5fd068')}snd(880,.06,'square',.05);snd(1320,.08,'square',.04,0,.07)}
function tutTick(){const T=FT.tut;if(!T)return;T.t++;F1.hp=F2.hp=100;F1.st=Math.max(F1.st,55);F2.st=100;F2.cut=F1.cut=0;FT.clock=90;
 const S=TS[T.i];if(!S)return;if(T.wait>0){F2.mv={mx:0,mz:0};if(--T.wait<=0){T.wait=0;tutGo(T.i+1)}return}
 const dx=F1.x-F2.x,dz=F1.z-F2.z;let mx=0,mz=0;
 if(S.near){if(Math.abs(dx)>(S.foe?30:36))mx=Math.sign(dx)*.7;if(Math.abs(dz)>3)mz=Math.sign(dz)*.5}
 F2.mv={mx,mz};F2.guard=false;
 if(S.foe&&F2.state==='idle'&&Math.abs(dx)<40&&--T.foeT<=0){T.foeT=95;startPunch(F2,'jab',false);if(F2.pn){F2.pn.w=Math.max(F2.pn.w,34)}}
 if(S.circ&&(hold.l||hold.r||keys.a||keys.d||keys.arrowleft||keys.arrowright))T.circ++;
 if(S.goal&&S.goal(T)){T.cnt=1;tutOk();return}
 if(S.hit&&T.miss>=3&&T.t-(T.missT||0)>360){T.missT=T.t;T.miss=0;coachLine(Math.abs(dx)>34?"Too far, kid! Step in closer first.":"Line up with me. Get right in front of me.")}}
function tutEnd(done){const T=FT.tut;coachStop();clearInterval(coachType.t);FT.tut=null;drillHint('');{const pw=$('#padPw');if(pw)pw.classList.remove('hint')}
 document.body.classList.remove('tutmode');const cb=$('#coachBox');if(cb)cb.innerHTML='';$('#plA').style.visibility=$('#plB').style.visibility='';
 SET.tutAsked=1;if(done){SET.tutDone=1;SET.seenHelp=true}saveSet();exitFightView();G.fctx=null;
 if(T&&T.from==='train'&&C){go('train')}else if(T&&T.from==='hub'&&C){G.tour=C.toured?null:0;G.msg=done?{t:"Coach Sal: \"Now let's get you a fight.\""}:null;go('hub')}else go('home')}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tut]');if(!b||!FT.tut)return;e.stopPropagation();const v=b.dataset.tut;
 if(v==='skip'){tutEnd(false);return}if(v==='next'){const S=TS[FT.tut.i];if(S&&S.end)tutEnd(true);else tutGo(FT.tut.i+1)}},true);
function startSpar(){const b=trainBlock();if(b){G.msg={t:b,bad:1};return render()}audio();const R2=RNG;RNG=seeded(hashS(C.name+'spar'+C.week));const look={...randLook(),stance:Math.random()<.25?'south':'orth'},nm=pick(FIRST)+' '+pick(LAST);RNG=R2;
 const st={};for(const k of SK)st[k]=clamp(C.stats[k]+mr(-6,4),30,95);const od=fdef({name:nm,look,height:C.height+mri(-2,2),reach:C.reach+mri(-2,2),stats:st,style:pick(['bp','out','swarm','counter'])});od.ovr=ovrStats(st);
 FT.venue={type:'gym',lvl:0,n:'home'};G.fctx='spar';const pd=playerDef(meFromCareer());
 startFight(pd,od,2,r=>{if(Math.random()<.05*(1-staffV('physio')))injure([INJ[1],INJ[6],INJ[0]]);const s2=FT.st||{pl:0,ol:0},acc=clamp(.42+((s2.pl||0)-(s2.ol||0))/28+(r.win?.12:0),.1,1);G.fctx='drill';applyTraining('chn',acc,'sparring')},{spar:1,hg:1})}

/* quick how-to cards for each training exercise, shown the first time */
const TUT={
 drill:{t:'Mitts',stat:'Power',steps:['Coach holds up his mitts and calls a punch. The button to press glows. Hooks are a held Jab or Cross, uppercuts a held Body button.','Throw the punch he calls. The wrong punch still gets half a point.','When he says Defend, he swings at you: guard or slip before it lands.','12 calls, starting slow. More points, bigger gains.'],touch:'Use the punch buttons on the right, Guard and Slip next to them.',keys:'J jab · K cross · L hook · I uppercut · Space guard · U slip'},
 bag:{t:'Speed bag',stat:'Speed',steps:['You stand at the speed bag in your gym. A ring shrinks around the bag. Punch when it touches the small circle.','Left hand is Jab, right hand is Cross. The one to throw glows, and it switches every hit.','Spot on is Perfect, a bit off is Good. Punching way too early does nothing, so wait for the ring.','30 hits. It starts slow and gets faster.'],touch:'Tap the glowing Jab or Cross button.',keys:'J for left (jab) · K for right (cross)'},
 run:{t:'Sprints',stat:'Stamina',steps:['Roadwork: sprints down your street. After the countdown, tap Left, Right, Left, Right as fast as you can. Alternating feet is what builds speed; hitting the same foot twice barely helps.','Cover 75 m before the 8 second clock runs out. At the cones you turn around.','Three sprints with a short breather between each.'],touch:'Tap the green Left and blue Right foot buttons in turn. The next one glows.',keys:'← and → (or A and D) in turn'},
 spar:{t:'Sparring',stat:'Chin',steps:['Two 90-second rounds against a gym member. Both of you wear headgear and punches hit at half power.','Your score is how much you land compared with how much you take. Winning the session adds a bonus.','It builds Chin the most, plus a little Power and Speed.','Sparring carries a small injury risk.'],touch:'Same controls as a fight: joystick to move, punch buttons on the right.',keys:'Same controls as a fight: WASD to move, J K L I to punch, Space guard, U slip'}};
const TUTK={pow:'drill',spd:'bag',sta:'run',chn:'spar'};
function tutCard(){const k=G.tut.k,T=TUT[k],touch=matchMedia('(pointer:coarse)').matches;
 return`<div class="tutwrap"><div class="ovp tut"><p class="note" style="margin:0">How to train ${T.stat}</p><h2>${T.t}</h2><ol>${T.steps.map(x=>`<li>${x}</li>`).join('')}</ol><p class="tkeys"><b>Controls:</b> ${touch?T.touch:T.keys}</p>
 <div class="row" style="justify-content:center">${G.tut.go?`<button class="btn pri" data-a="tutGo">Start</button><button class="btn" data-a="tutBack">Not now</button>`:`<button class="btn pri" data-a="tutBack">Got it</button>`}</div></div></div>`}
function tutFirst(k){SET.tut=SET.tut||{};if(SET.tut[k])return false;G.tut={k,go:1};render();return true}
function trainBlock(){if(C.inj)return`You're injured (${injTxt()}). Rest until it heals.`;if(fightNight())return"It's fight night. No more training.";if((C.ts||0)>=MAXS)return`That's ${MAXS} sessions this week. Rest or skip to next week.`;return''}
function applyTraining(s,acc,how){const ovr0=ovrStats(C.stats),prev={...C.stats};const g=gymOf(C.gym),own=C.money<g.fee,a=age(),am=a<24?1.15:a<30?1:a<34?.8:.55,ts=C.ts||0;
 const gain=Math.max(.2,(1.2+2.8*acc)*g.mult*(g.focus===s?1.3:1)*am*(1-C.fat/160)*Math.max(.18,1.24-EU(C.stats[s])/100)*(own?.55:1))*.72*(1+trainBoost(s))*(1+staffV('trainer'))*(empHas('compound')?1.12:1)*[1,1,.85,.7][Math.min(3,ts)];
 if(!own)C.money-=g.fee;C.stats[s]=Math.min(99,Math.round((C.stats[s]+gain)*10)/10);if(how==='sparring')for(const k of['pow','spd'])C.stats[k]=Math.min(99,Math.round((C.stats[k]+gain*.25)*10)/10);const capped=capFix(prev),got=C.stats[s]-prev[s];const risk=injRisk();C.ts=ts+1;C.fat=Math.min(100,C.fat+Math.max(4,10-fatSave()));const hurt=Math.random()<risk?injure():null;hurt||SFX.train();saveC();
 const ovr1=ovrStats(C.stats);if(ovr1>ovr0){C.ovrUp=ovr1;SFX.levelUp()}G.msg={t:(ovr1>ovr0?`OVR up! ${ovr0} → ${ovr1}. `:'')+`${capped&&got<.05?`You've hit your ceiling: ${capLine()}. ${ageCap(age())<=expCap()?'It rises every birthday.':'Fight more to raise it.'}`:`${SN[s]} +${got.toFixed(1)} (now ${Math.round(C.stats[s])}).${capped?` Capped at ${capLine()}.`:''}`}${how==='drill'?` Drill: ${Math.round(acc*12)}/12.`:how!=='quick'?` ${how[0].toUpperCase()+how.slice(1)}: ${Math.round(acc*100)}%.${how==='sparring'?' Power and speed went up a little too.':''}`:''}${own?' Trained on your own.':''} Session ${C.ts}/${MAXS} this week.${hurt?` Ouch: ${hurt.n.toLowerCase()}, out ${hurt.wk} weeks.`:''}`,bad:hurt?1:0};go('train');if(ovr1>ovr0&&ovr1>=65&&Math.floor(ovr1/5)>Math.floor(ovr0/5))playCS('montage',{look:myLook(),ovr:ovr1,cap:ovrCap()})}
function injAfter(r,lines){const ko=/KO/.test(r.method),p=(r.win?.05:ko?.28:.12)*(1-staffV('physio'));if(Math.random()<p){const i=injure(INJ.slice(5).concat(INJ.slice(0,2)));if(i)lines.push(`Injury: ${i.n.toLowerCase()}. Out ${i.wk} weeks.`)}}
function spAfter(r,lines,cells){let b=0;const win=r.win&&!r.draw;for(const s of(C.spons||[])){if(win){b+=s.win}else if(!r.draw&&s.drop){s.left=0;lines.push(`${s.n} dropped you after the loss.`);news(`${s.n} drops you.`)}}C.spons=(C.spons||[]).filter(s=>s.left>0);if(b){C.money+=b;cells.push(['Sponsor bonus','+'+money(b),'pos'])}}
/* ================= goals, big moments, rematches ================= */
const proStreak=()=>{let n=0;for(const h of C.hist||[]){if(h.p==null)continue;if(h.r==='W')n++;else break}return n};
const GOALS=[
 ['am_first','Win your first amateur bout',c=>c.phase==='am',c=>c.am.w>=1,{m:150,f:40}],
 ['am_medal','Win a medal at a tournament',c=>c.phase==='am',c=>c.am.medals.length>=1,{m:300,f:60}],
 ['ovr66','Reach 66 OVR',c=>true,c=>ovrStats(c.stats)>=66,{m:200}],
 ['am_gold','Win an amateur tournament',c=>c.phase==='am',c=>c.am.medals.some(m=>m.type==='gold'),{m:500,s:1}],
 ['turnpro','Turn pro',c=>c.phase==='am'&&c.am.t>=1,c=>c.phase==='pro',{m:500,f:100}],
 ['pro_win','Win your first pro fight',c=>c.phase==='pro',c=>c.pro.w>=1,{m:300,f:120}],
 ['first_ko','Score a knockout as a pro',c=>c.phase==='pro',c=>c.pro.ko>=1,{f:200}],
 ['ovr70','Reach 70 OVR',c=>true,c=>ovrStats(c.stats)>=70,{m:400}],
 ['streak3','Win 3 pro fights in a row',c=>c.phase==='pro',c=>proStreak()>=3,{m:750,f:150}],
 ['fans1k','Reach 1,000 fans',c=>true,c=>(c.fans||0)>=1000,{m:400}],
 ['sponsor','Sign your first sponsor',c=>(c.fans||0)>=100,c=>(c.spons||[]).length>=1,{f:200}],
 ['top15','Break into the top 15',c=>c.phase==='pro',c=>{const r=myRank();return r!=null&&r<=15},{m:1000,f:250}],
 ['ovr75','Reach 75 OVR',c=>true,c=>ovrStats(c.stats)>=75,{m:800}],
 ['top10','Crack the top 10',c=>c.phase==='pro',c=>{const r=myRank();return r!=null&&r<=10},{m:1500,f:400}],
 ['fans10k','Reach 10,000 fans',c=>true,c=>(c.fans||0)>=10000,{m:1500}],
 ['top5','Reach the top 5',c=>c.phase==='pro',c=>{const r=myRank();return r!=null&&r<=5},{m:3000,f:800}],
 ['streak5','Win 5 pro fights in a row',c=>c.phase==='pro',c=>proStreak()>=5,{m:2000,f:500}],
 ['champ','Become world champion',c=>c.phase==='pro',c=>c.pro.belts.length>=1,{m:10000,f:3000}],
 ['ovr85','Reach 85 OVR',c=>true,c=>ovrStats(c.stats)>=85,{m:3000}],
 ['defend','Defend your title',c=>c.phase==='pro'&&c.pro.belts.length>=1,c=>c.pro.defenses>=1,{m:5000,f:2000}],
 ['twobelts','Win a title in a second division',c=>c.phase==='pro'&&c.pro.belts.length>=1,c=>new Set(c.pro.belts.map(b=>b.replace(/^(GBC|UPF|ICB|WPO) /,''))).size>=2,{m:15000,f:5000}]];
const goalRw=r=>[r.m?'+'+money(r.m):'',r.f?'+'+fansTxt(r.f)+' fans':'',r.s?`+${r.s} all stats`:''].filter(Boolean).join(' · ');
function activeGoals(){C.goals=C.goals||[];return GOALS.filter(g=>!C.goals.includes(g[0])&&g[2](C)).slice(0,3)}
function goalsCheck(){if(!C||C.done)return;C.goals=C.goals||[];const got=[];for(const g of GOALS){if(C.goals.includes(g[0]))continue;let ok=false;try{ok=g[3](C)}catch(e){}if(ok){C.goals.push(g[0]);const r=g[4];if(r.m)C.money+=r.m;if(r.f)C.fans=(C.fans||0)+r.f;if(r.s){const P={...C.stats};for(const k of SK)C.stats[k]=Math.min(99,C.stats[k]+r.s);capFix(P)}got.push(g)}}
 if(got.length)moment({k:'goal',t:got.length>1?`${got.length} goals complete`:'Goal complete',sub:got.map(g=>`✓ ${g[1]} (${goalRw(g[4])})`).join('\n')})}
function moment(m){C.momQ=C.momQ||[];if(m.k==='goal'){const g=C.momQ.find(x=>x.k==='goal');if(g){g.sub+='\n'+m.sub;g.t='Goals complete';return}}C.momQ.push(m);C.momQ=C.momQ.slice(-4)}
function affordN(){try{const own=new Set(gymR().items.map(x=>x.id));return GITEMS.filter(it=>it.p>=300&&it.p<=C.money&&!own.has(it.id)&&/%|\+/.test(perkTxt(it))).length}catch(e){return 0}}
function goalsCard(){const L=activeGoals();if(!L.length)return'';return`<div class="ggoals"><b>Goals</b>${L.map(g=>`<div><i></i><span>${esc(g[1])}<small>${goalRw(g[4])}</small></span></div>`).join('')}</div>`}
function momentUI(){const m=C.momQ[0],big=m.k!=='goal';if(!m.snd){m.snd=1;setTimeout(()=>{const f={goal:'goal',pro:'debut',ko:'ko',streak:'streak',rank:'rankUp',belt:'belt',win:'goal'}[m.k];f&&SFX[f]&&SFX[f]()},120)}
 return`<div class="tutwrap"><div class="ovp mom ${m.k}">${m.k==='pro'?`<div class="poster"><small>${esc(m.pre||'')}</small><b>${esc(C.name)}</b>${C.nick?`<em>“${esc(C.nick)}”</em>`:''}<span>${esc(m.mid||'')}</span></div>`:`<div class="momic">${m.k==='goal'?'🎯':m.k==='ko'?'💥':m.k==='streak'?'🔥':m.k==='rank'?'📈':m.k==='belt'?'🏆':'⭐'}</div>`}
 <h2>${esc(m.t)}</h2>${m.sub?`<p class="msub">${esc(m.sub).replace(/\n/g,'<br>')}</p>`:''}${m.q?`<p class="mq">“${esc(m.q)}”</p>`:''}<button class="btn pri" data-a="momOk">${big?"Let's go":'Nice'}</button></div></div>`}
function milestones(r,o,f,rank0,rank1){const p=C.pro,win=r.win&&!r.draw,ko=/KO/.test(r.method);
 if(win&&p.w===1)moment({k:'win',t:'First pro win!',sub:`${C.name} beats ${f.name} and is off the mark as a pro.`,q:pick(['That one is for everybody who drove out to see me.','One down. A lot more to go.','I told you. This is just the start.'])});
 if(win&&ko&&p.ko===1)moment({k:'ko',t:'First pro knockout',sub:`${f.name} couldn't beat the count. The highlight is everywhere.`});
 const st=proStreak();if(win&&[3,5,10,15,20].includes(st))moment({k:'streak',t:`${st} wins in a row`,sub:st>=10?'People are calling it a run for the ages.':'The streak is getting noticed. Promoters are calling.'});
 for(const n of[15,10,5,1])if(rank1!=null&&rank1>0&&rank1<=n&&(rank0==null||rank0>n||rank0===0)){moment({k:'rank',t:n===1?'Number one contender':`Top ${n}`,sub:`You're now ranked #${rank1} in the ${DIVS[C.div].n} division.`});break}
 if(o.kind==='title'&&win){const mine=beltsOf(C.world.divs[C.div],'YOU');moment({k:'belt',t:mine.length===4?'Undisputed!':o.unify?'Unified champion!':'World champion!',sub:mine.length===4?`${C.name} holds all four ${DIVS[C.div].n} belts: GBC, UPF, ICB and WPO.`:`${C.name} holds the ${titleTxt(mine,C.div)}.`})}}
function rematchCheck(){const R=C.rematch;if(!R||C.phase!=='pro'||C.week<R.w)return false;if(C.booked||(C.inbox||[]).some(m=>m.type==='fight'))return false;C.rematch=null;const f=getF(R.id);if(!f)return false;
 const o=mkOffer(f,f.rating>C.pro.rating+15?'step':'even',{grudge:true});o.rematch=true;return mail({type:'fight',o,t:`${f.name} offers a rematch`,d:`${f.name} says the first fight proved everything, but his team wants the money fight. Run it back? A rematch draws extra fans.`})}
const freshPick=list=>{C.socR=C.socR||[];const L=list.filter(x=>!C.socR.includes(x));const t=pick(L.length?L:list);C.socR.unshift(t);C.socR=C.socR.slice(0,40);return t};

function careerAfter(r){const o=G.offer,f=o.f||getF(o.id),lines=[],cells=[],ovr0=ovrStats(C.stats),ovrC=()=>{const v=ovrStats(C.stats),d=v-ovr0;return v+' OVR'+(d?` <small class="${d>0?'pos':'neg'}">${d>0?'+':''}${d}</small>`:'')};let headline=null;C.booked=null;
 const res=r.draw?'D':r.win?'W':'L',mtxt=r.method==='KO'||r.method==='TKO'?`${r.method} R${r.round}`:r.method;
 if(o.kind==='am'){const a=C.am,T=TOURN[a.t];if(r.win){a.w++;if(r.method==='KO'||r.method==='TKO')a.ko++}else a.l++;
  if(r.win&&!r.draw){a.r++;if(a.r>=T.rounds){a.medals.push({t:a.t,type:'gold',s:a.season||1});headline=`${T.n} champion!`;a.active=false;a.t++}else lines.push(`On to the ${roundName(a.t,a.r).toLowerCase()}.`)}
  else{const left=T.rounds-a.r;const type=left===1?'silver':left===2?'bronze':null;if(type){a.medals.push({t:a.t,type,s:a.season||1});headline=`${type[0].toUpperCase()+type.slice(1)} medal at the ${T.n}`}else lines.push('Out of the tournament.');a.active=false;a.t++}
  if(a.t>=3)lines.push(age()<18?`Season over. A new amateur season starts with the City Open. You can turn pro at 18.`:'Season over. Turn pro from your hub, or start a new amateur season.');else if(!a.active&&a.t>=1)lines.push(`You're a ${ovrStats(C.stats)} OVR. Most boxers turn pro around 65–70.`);
  C.hist.unshift({w:C.week,n:f.name,k:o.label,r:res,m:mtxt,p:null});C.fat=Math.min(100,C.fat+18);const xp=fightXP(r.win?3:1);
  {const md=headline&&/champion|medal/i.test(headline)?a.medals[a.medals.length-1]:null;if(md){const prize=Math.round({gold:450,silver:220,bronze:110}[md.type]*[1,1.6,2.5][md.t]);C.money+=prize;lines.push(`Prize money: ${money(prize)}.`);cells.push(['Prize',money(prize),'pos']);const n={gold:4,silver:2,bronze:1}[md.type];{const P={...C.stats};for(let i=0;i<n;i++){const k=SK[i%4];C.stats[k]=Math.min(99,C.stats[k]+1)}capFix(P)}xp.push(`medal bonus +${n} to your attributes`)}}
  cells.push(['Amateur record',a.w+'-'+a.l],['Overall',ovrC(),'gold'],['Fatigue',Math.round(C.fat)]);if(xp.length)lines.push('Fight experience: '+xp.join(', ')+'.');
  news(`${r.win?'Beat':r.draw?'Drew with':'Lost to'} ${f.name} at the ${T.n} (${mtxt}).`);spAfter(r,lines,cells);injAfter(r,lines);advance(1);if(a.active){bookAm(1);lines.push(`Next bout: ${dateStr(C.booked.week)}.`)}else{a.ven=null;advance(4);lines.push('Tournament over. 4 weeks of rest pass.')}
  fansAfter(o,r,cells);socialAfterFight(o,r,f);goalsCheck();G.post={res:r,opp:f.name,label:o.label+(o.venue?' · '+o.venue.n:''),headline,lines,cells};saveC();postCS(o,r,f,headline,()=>{G.scr='post';render()});return}
 const p=C.pro,R0=Math.round(p.rating),rank0=myRank(),D=C.world.divs[C.div],missed=C.weight>limitOf(C.div);
 let purse=o.purse;if(missed){purse=Math.round(purse*.75);lines.push('You missed weight and lost 25% of your purse.')}
 const net=purse-o.exp;C.money+=net;p.earn+=purse;
 if(r.draw){p.d++;f.d=(f.d||0)+1}else if(r.win){p.w++;if(r.method==='KO'||r.method==='TKO')p.ko++;f.l++}else{p.l++;f.w++;if(r.method==='KO'||r.method==='TKO')f.ko++}
 const e=1/(1+10**((f.rating-p.rating)/400));let dl=44*((r.draw?.5:r.win?1:0)-e);if(r.win&&(r.method==='KO'||r.method==='TKO'))dl+=6;if(missed&&dl>0)dl*=.5;p.rating=Math.max(900,p.rating+dl);f.rating=Math.round(f.rating-dl*.8);
 let wonB=[];if(o.kind==='title'&&r.win){wonB=beltsOf(D,f.id);if(wonB.length){giveBelts(D,f.id,'YOU');for(const i of wonB){p.belts.push(BODIES[i].k+' '+DIVS[C.div].n);(C.trophies||(C.trophies=[])).push({bi:i,div:C.div,w:C.week,vs:f.name,m:mtxt})}const mine=beltsOf(D,'YOU');if(mine.length===4)C.undisp=true;
   headline=mine.length===4?`Undisputed ${DIVS[C.div].n} champion!`:o.unify?`Unified ${DIVS[C.div].n} champion!`:`New ${beltKeys(wonB)} ${DIVS[C.div].n} champion!`;news(`${C.name} beats ${f.name} for the ${titleTxt(wonB,C.div)}!${mine.length===4?' Undisputed!':''}`)}}
 else if(o.kind==='title'&&o.unify&&!r.win&&!r.draw){const lost=beltsOf(D,'YOU');if(lost.length){giveBelts(D,'YOU',f.id);headline='You lost your belts';news(`${f.name} takes the ${titleTxt(lost,C.div)} from ${C.name}.`)}}
 else if(o.kind==='defense'){const mine=beltsOf(D,'YOU');if(r.win){headline=mine.length?`${titleTxt(mine,C.div).replace(/^./,c=>c.toUpperCase())} defended`:'Title defended';p.defenses++}else if(!r.draw&&mine.length){giveBelts(D,'YOU',f.id);headline=mine.length>1?'You lost your belts':'You lost your title';news(`${f.name} takes the ${titleTxt(mine,C.div)} from ${C.name}.`)}}
 if(!headline)news(`${r.win?'Beat':r.draw?'Drew with':'Lost to'} ${f.name} (${mtxt}).`);
 C.hist.unshift({w:C.week,n:f.name,k:kindOf(o)[0],r:res,m:mtxt,p:purse});C.hist=C.hist.slice(0,80);
 C.fat=Math.min(100,C.fat+25+o.rounds*1.2+(r.kd?r.kd.p*6:0));const xp=fightXP(r.win?2:1);if(xp.length)lines.push('Fight experience: '+xp.join(', ')+'.');
 p.fights++;G.pendingPromo=null;
 if(!p.promo){if(p.fights>=2&&(C.calls===0||p.fights%3===0)){G.pendingPromo=promoOffers();G.pendingKind='first'}}
 else if(--p.promo.left<=0){lines.push(`Your contract with ${p.promo.n} is up.`);p.promo=null;G.pendingPromo=promoOffers();G.pendingKind='renew'}
 if(o.rematch){lines.push(r.win?`Revenge. You beat ${f.name} in the rematch.`:`${f.name} beats you twice. The rivalry is his, for now.`)}else if(o.grudge){lines.push(r.win?`Grudge settled. ${f.name} has nothing left to say.`:`${f.name} gets the last word, for now.`);C.rival=r.win?null:C.rival}
 if(o.head){const W=C.world,ha=W.f[o.head.a],hb=W.f[o.head.b];if(ha&&hb){const HD=W.divs[o.head.di],hbc=isChamp(HD,hb.id),tl=o.head.title&&(isChamp(HD,ha.id)||hbc);bout(hbc?hb:ha,hbc?ha:hb,tl,o.head.di);const x=W.res[0];lines.push(`Main event: ${x.wn} beat ${x.ls} (${x.m}).`)}}
 spAfter(r,lines,cells);injAfter(r,lines);{const ko=/KO/.test(r.method)&&!r.win,fought=r.round||o.rounds,quick=r.win&&/KO/.test(r.method)&&fought<=3&&!(r.kd&&r.kd.p),wk=Math.min(14,3+Math.round(fought/3)+(ko?5:0)+(r.kd&&r.kd.p?2*r.kd.p:0));advance(wk);lines.push(quick?`Quick night's work. Only ${wk} weeks to recover.`:`Recovery${ko?' and a medical suspension':''}: ${wk} weeks pass.`)}const rank1=myRank();
 cells.push(['Purse',money(purse)],['Fight costs',o.exp?'−'+money(o.exp):'Covered',o.exp?'neg':''],['Net',money(net),net<0?'neg':'pos'],['Overall',ovrC(),'gold'],['Rank',rank1===0?'Champion':rank1>RMAX?'Unranked':'#'+rank1,rank1===0?'gold':''],['Money',money(C.money),C.money<0?'neg':'']);
 if(rank0!==null&&rank1!==null&&rank1<rank0&&rank1>0)lines.push(`You climb from #${rank0} to #${rank1}.`);
 fansAfter(o,r,cells);socialAfterFight(o,r,f);milestones(r,o,f,rank0,rank1);if(!r.win&&!r.draw&&o.kind!=='defense'&&!o.rematch)C.rematch={id:f.id,w:C.week+mri(4,7)};goalsCheck();G.post={res:r,opp:f.name,label:`${kindOf(o)[0]} · ${CARDS[o.card||'club'].n} · ${BILL[o.bill||0][0]} · ${o.venue?o.venue.n:''}`,headline,lines,cells};saveC();postCS(o,r,f,headline,()=>{G.scr='post';render()})}

/* ================= events ================= */
/* zoom & pan the gym: pinch or wheel to zoom, drag empty floor to pan */
const GZP=new Map(),GZ={pan:null,pinch:null};
function gzBox(){const el=document.querySelector('.gscr');return el?el.getBoundingClientRect():null}
function gzApply(){const el=document.querySelector('.gzoom');if(el)el.style.transform=`translate(${G.gz.x}px,${G.gz.y}px) scale(${G.gz.z})`;const o=document.querySelector('.gzb[data-v=out]');if(o)o.disabled=G.gz.z<=GZMIN+.001}
function gzClamp(){const r=gzBox();if(!r)return;const z=G.gz.z;const fx=r.width-r.width*z,fy=r.height-r.height*z;G.gz.x=clamp(G.gz.x,Math.min(0,fx),Math.max(0,fx));G.gz.y=clamp(G.gz.y,Math.min(0,fy),Math.max(0,fy))}
function gzAt(nz,cx,cy){const z=G.gz.z;nz=clamp(nz,GZMIN,3);if(Math.abs(nz-1)<.05){G.gz={z:1,x:0,y:0};gzApply();return}G.gz.x=cx-(cx-G.gz.x)*nz/z;G.gz.y=cy-(cy-G.gz.y)*nz/z;G.gz.z=nz;gzClamp();gzApply()}
function gzPinch(){const[a,b]=[...GZP.values()],r=gzBox();return{d:Math.hypot(a.x-b.x,a.y-b.y)||1,mx:(a.x+b.x)/2-r.left,my:(a.y+b.y)/2-r.top,z:G.gz.z,x:G.gz.x,y:G.gz.y}}
document.addEventListener('pointerdown',e=>{const st=e.target.closest&&e.target.closest('.mgstage');if(st&&G.scr==='mini'){e.preventDefault();const r=st.getBoundingClientRect();mgIn(e.clientX<r.left+r.width/2?'L':'R');return}const b=e.target.closest&&e.target.closest('.mgb');if(b){e.preventDefault();b.classList.add('dn');setTimeout(()=>b.classList.remove('dn'),90);mgIn(b.dataset.mg)}});
addEventListener('keydown',e=>{if(G.scr!=='mini'||e.repeat)return;const k=e.key.toLowerCase();if(k==='a'||k==='arrowleft'){mgIn('L');e.preventDefault()}else if(k==='d'||k==='arrowright'){mgIn('R');e.preventDefault()}});
document.addEventListener('pointerdown',e=>{const c0=e.target.closest&&e.target.closest('canvas.gymcv,canvas.gymbg');if(!(c0&&C&&G.scr==='hub'))return;const c=document.querySelector('canvas.gymcv');G.gz=G.gz||{z:1,x:0,y:0};
 GZP.set(e.pointerId,{x:e.clientX,y:e.clientY});e.preventDefault();
 if(GZP.size>=2){G.gdrag=null;GZ.pan=null;GZ.pinch=gzPinch();return}
 if(gymDown(c,e)&&G.gdrag){SFX.pick();return}GZ.pan={x:e.clientX,y:e.clientY,gx:G.gz.x,gy:G.gz.y}});
addEventListener('pointermove',e=>{if(!GZP.has(e.pointerId))return;GZP.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(GZ.pinch&&GZP.size>=2){const P0=GZ.pinch,P=gzPinch(),nz=clamp(P0.z*P.d/P0.d,GZMIN,3);G.gz.z=nz;G.gz.x=P.mx-(P0.mx-P0.x)*nz/P0.z;G.gz.y=P.my-(P0.my-P0.y)*nz/P0.z;gzClamp();gzApply();return}
 if(GZ.pan&&!G.gdrag){G.gz.x=GZ.pan.gx+e.clientX-GZ.pan.x;G.gz.y=GZ.pan.gy+e.clientY-GZ.pan.y;gzClamp();gzApply()}});
const gzEnd=e=>{if(!GZP.has(e.pointerId))return;GZP.delete(e.pointerId);if(GZP.size<2){const was=GZ.pinch;GZ.pinch=null;if(was&&GZP.size===1){const[v]=GZP.values();GZ.pan={x:v.x,y:v.y,gx:G.gz.x,gy:G.gz.y}}else if(was)render()}if(!GZP.size)GZ.pan=null};
addEventListener('pointerup',gzEnd);addEventListener('pointercancel',gzEnd);
addEventListener('wheel',e=>{const s2=e.target.closest&&e.target.closest('.gscr');if(!s2||e.target.closest('.gdrawer,.gitem'))return;e.preventDefault();G.gz=G.gz||{z:1,x:0,y:0};const r=gzBox();gzAt(G.gz.z*(e.deltaY<0?1.15:1/1.15),e.clientX-r.left,e.clientY-r.top);render()},{passive:false});
addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;audio();if(!FT.on)snd(b.classList.contains('pri')||b.classList.contains('nb')?660:520,.035,'square',.035);const f=A[b.dataset.a];if(f){e.preventDefault();f(b.dataset.v,b)}});
Object.assign(A,BGACT,RACT,RIOACT,GYMACT,TRACT,EMPACT);
view.addEventListener('input',e=>{const t=e.target,f=t.dataset.f;if(t.dataset.r){rInput(t,'input');return}
 if(t.dataset.s==='vol'){SET.vol=+t.value;saveSet();return}
 if(t.dataset.s==='mvol'){SET.mvol=+t.value;saveSet();if(MUS.g&&AC)MUS.g.gain.setTargetAtTime(musLevel(),AC.currentTime,.1);return}
 if(!f)return;const cr=G.cr;
 if(f==='name'||f==='nick'||f==='home'){cr[f]=t.value;if(f==='name'){const h=$('#cName');if(h)h.textContent=t.value||'Your boxer'}return}
 if(f==='age'){cr.age=+t.value;$('#ageV').textContent=cr.age;$('#fA').textContent=cr.age;return}
 if(f==='height'){cr.height=+t.value;cr.reach=clamp(cr.reach,cr.height-3,cr.height+8);$('#hV').textContent=ftin(cr.height);$('#fH').textContent=ftin(cr.height);const r2=$('#reachIn');r2.min=cr.height-3;r2.max=cr.height+8;r2.value=cr.reach;$('#rV').textContent=cr.reach+'″';$('#fR').textContent=cr.reach+'″';return}
 if(f==='reach'){cr.reach=+t.value;$('#rV').textContent=cr.reach+'″';$('#fR').textContent=cr.reach+'″';return}});
view.addEventListener('change',e=>{const t=e.target,f=t.dataset.f;if(t.dataset.r){rInput(t,'change');return}if(!f)return;
 if(f==='div'){const cr=G.cr;cr.div=+t.value;cr.height=DIVS[cr.div].h;cr.reach=cr.height+2;render()}
 if(f==='rankDiv'){G.rankDiv=+t.value;render()}
 if(f==='exDiv'){const di=+t.value,L=divList(di).filter(f=>!f.me);G.ex={div:di,me:G.ex.me==='CAREER'?'CAREER':L[1].id,opp:L[0].id};render()}
 if(f==='exMe'){G.ex.me=t.value;if(G.ex.opp===t.value){const L=divList(G.ex.div).filter(f=>!f.me&&f.id!==t.value);G.ex.opp=L[0].id}render()}
 if(f==='exOpp'){G.ex.opp=t.value}});

document.getElementById('screen').append(csc,csCap);csCap.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-talk]');if(!b||!CS.on)return;e.preventDefault();e.stopPropagation();const v=b.dataset.talk;CS.d.talk=v;G.talk=v;CS.hold=false;CS.talkT=CS.t;SFX.coin&&SFX.coin()});csc.addEventListener('pointerdown',e=>{e.preventDefault();endCS()});document.getElementById('fight').addEventListener('pointerdown',()=>{if(FT.rp)stopReplay();else if(FT.walk)endWalk()});
setVenue({type:'big',lvl:1,n:'Arena'});buildCrowd();buildLogo();makeBg();try{document.documentElement.style.setProperty('--arena','url('+bgc.toDataURL()+')')}catch(e){}render();requestAnimationFrame(frame);
window.__jb={BAL,RS,MEV,csF:(...a)=>csF(...a),mmLook:()=>mmLook(),mevGlove:(...a)=>mevGlove(...a),postCS:(...a)=>postCS(...a),lockerData:(...a)=>lockerData(...a),kd:w=>knockdown(w?F1:F2,w?F2:F1),MUS,SFX,itemThumb,GITEMS,gymR,CS,drawCS,endCS,figF,fpose,fakeE,SCEN,pickScen,scenPick,fxApply,fxTxt,scenUI,playCS,get DR(){return FT.drill},pushAct:k=>acts.push(k),MUS,SFX,MG,mgIn,CS,fpose,bpose,fakeE,endRound,get FTr(){return FT.rp},BT:()=>({bootGloves,BOOT,BP}),R2:()=>({SPR,sprCtx,setView,drawFrontFig,fpose,drawBackFig,bpose,finishSprite}),kdTest:()=>knockdown(F2,F1),kdMe:()=>knockdown(F1,F2),botFight,fdef,oppDef,oppStats,ovrOf,G,FT,get F1(){return F1},get F2(){return F2},A,SET,get C(){return C},set C(v){C=v},advance,simulate,careerAfter,divList,genOffers,acts};
}
