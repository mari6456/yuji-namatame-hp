(() => {
 const motion = document.getElementById('motion');
 const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
 const scene = document.querySelector('.flyout');
 const stage = document.querySelector('.flyout-stage');
 const poster = document.querySelector('.source-flyer');
 const title = document.querySelector('.flyout-title');
 const progressBar = document.querySelector('.scroll-progress span');
 const cards = [...document.querySelectorAll('.flying')];
 const clamp = x => Math.max(0, Math.min(1, x));
 let paused = preference.matches;
 let pending = false;
 document.documentElement.classList.add('js');
 if ('IntersectionObserver' in window && !preference.matches) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
   if (entry.isIntersecting) {entry.target.classList.add('visible');observer.unobserve(entry.target);}
  }), {threshold:.08});
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
 } else document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
 function render() {
  pending = false;
  if (paused) return;
  const w=stage.clientWidth,h=stage.clientHeight,mobile=w<650;
  const p=clamp(-scene.getBoundingClientRect().top / Math.max(1,scene.offsetHeight-h));
  const spread=clamp((p-.1)/.75);
  poster.style.transform=`translate(-50%,-50%) translateZ(${-240*spread}px) rotateX(${10*spread}deg) rotateZ(${-6*spread}deg) scale(${1-.28*spread})`;
  poster.style.opacity=String(1-.88*spread);
  title.style.opacity=String(clamp((p-.44)/.3));
  const big=document.querySelector(".big-birthday");big.style.opacity=String(spread*.7);big.style.transform=`translate(-50%,-50%) rotate(${-18+10*spread}deg) scale(${.5+spread*.7})`;
  title.style.transform=`translateY(${20*(1-spread)}px)`;
  progressBar.style.transform=`scaleX(${p})`;
  // Origin positions correspond to each portrait's location on the supplied flyer.
  const starts=[[-.30,-.17],[.23,-.1],[-.29,.20],[.31,.22],[0,.05]];
  const ends=mobile?[[-.32,-.14],[.32,-.16],[-.32,.16],[.32,.18],[0,.04]]:[[-.34,-.05],[.33,-.07],[-.29,.22],[.31,.22],[0,.08]];
  const angles=[-21,18,15,-17,-6];
  const pw=poster.clientWidth,ph=poster.clientHeight;
  cards.forEach((card,i)=>{
   const t=clamp((p-.12-i*.055)/.42);
   const e=t===1?1:1-Math.exp(-6*t)*Math.cos(9*t);
   const cw=mobile?w*(i===4?.38:.30):Math.min(w*(i===4?.25:.22),i===4?330:290);
   const ch=mobile?h*(i===4?.40:.25):h*(i===4?.61:.37);
   const x=starts[i][0]*pw*(1-e)+ends[i][0]*w*e;
   const y=starts[i][1]*ph*(1-e)+ends[i][1]*h*e;
   card.style.width=`${cw}px`;card.style.height=`${ch}px`;
   card.style.opacity=String(clamp(t*5));card.inert=t<.1;
   card.style.transform=`translate(-50%,-50%) translate3d(${x}px,${y}px,${90*Math.sin(t*Math.PI)}px) rotate(${angles[i]*e}deg) scale(${.30+.70*e})`;
  });
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(render);}}
 function setPaused(value){paused=value;document.body.classList.toggle('paused',value);motion.setAttribute('aria-pressed',String(value));motion.textContent=value?'動きを再開':'動きを止める';if(!value)schedule();}
 document.querySelectorAll('.pop-photo').forEach(button=>button.addEventListener('click',()=>{
  if(paused)return;
  const card=button.closest('.flying');
  const portrait=card.querySelector('img');
  if(portrait.animate)portrait.animate([{transform:'scale(1) rotate(0)'},{transform:'scale(1.18) rotate(-5deg)',offset:.35},{transform:'scale(.96) rotate(2deg)',offset:.72},{transform:'scale(1) rotate(0)'}],{duration:620,easing:'ease-out'});
 }));
 setPaused(paused);
 motion.addEventListener('click',()=>setPaused(!paused));
 preference.addEventListener('change',e=>setPaused(e.matches));
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
 poster.addEventListener('load',schedule);schedule();
})();

// Vertical cast story, with horizontal side rooms that preserve reading position.
(() => {
 const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const members=document.getElementById('members');
 const people=[
  {name:'生田目勇司',role:'DRUMS',roman:'Yuji Namatame',image:'/birthday2027-assets/yuji.jpg'},
  {name:'RiO',role:'VIOLIN',roman:'RiO',image:'/birthday2027-assets/rio.jpg'},
  {name:'平井武士',role:'GUITAR',roman:'Takeshi Hirai',image:'/birthday2027-assets/takeshi.jpg'},
  {name:'柴崎洋輔',role:'KEYBOARD',roman:'PENGUIN RESEARCH',image:'/birthday2027-assets/yosuke.jpg'},
  {name:'平本陽一郎',role:'BASS',roman:'',image:'/birthday2027-assets/yoichiro.jpg'}
 ];
 members.className='cast-story';
 members.innerHTML=people.map((p,i)=>`<article class="cast-screen" id="player-${i}" aria-labelledby="player-name-${i}" style="--cast-turn:${i%2?5:-5}deg"><div class="cast-count" aria-hidden="true">0${i+1}</div><div class="cast-portrait"><img src="${p.image}" alt="${p.name}" loading="lazy"></div><div class="cast-name"><p class="eyebrow">${p.role} / ${i+1} OF 5</p><h2 id="player-name-${i}">${p.name}</h2>${p.roman?`<p class="cast-roman">${p.roman}</p>`:''}<button class="cast-next" data-next="${i===4?'top':`player-${i+1}`}">${i===4?'フライヤーへ戻る ↑':'次の出演者へ ↓'}</button></div></article>`).join('');
 const info=document.getElementById('information'),ticket=document.getElementById('tickets');
 const makePanel=(content,type,label)=>{
  const dialog=document.createElement('dialog');dialog.className=`side-room ${type}-room`;dialog.setAttribute('aria-label',label);
  const close=document.createElement('button');close.className='room-close';close.textContent='元の画面へ戻る ×';close.autofocus=true;close.addEventListener('click',()=>dialog.close());
  dialog.append(close,content);document.body.append(dialog);
  dialog.addEventListener('close',()=>{document.body.classList.remove('room-open');});return dialog;
 };
 const infoRoom=makePanel(info,'info','公演概要');
 const ticketRoom=makePanel(ticket,'ticket','ライブのお申し込み');
 function openPanel(room){if(infoRoom.open||ticketRoom.open)return;document.body.classList.add('room-open');room.showModal();room.scrollTop=0;}
 const dock=document.createElement('nav');dock.className='explore-dock';dock.setAttribute('aria-label','ライブ内を移動');
 dock.innerHTML='<button data-room="ticket">← 申し込み</button><button data-home>フライヤー</button><button data-cast>出演者 ↓</button><button data-room="info">概要 →</button>';
 document.body.append(dock);
 const go=id=>document.getElementById(id).scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'});
 document.querySelectorAll('[data-room]').forEach(b=>b.addEventListener('click',()=>openPanel(b.dataset.room==='info'?infoRoom:ticketRoom)));
 dock.querySelector('[data-home]').addEventListener('click',()=>go('top'));
 dock.querySelector('[data-cast]').addEventListener('click',()=>go('player-0'));
 document.querySelectorAll('[data-next]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.next)));
 document.querySelectorAll('a[href="#tickets"],a[href="#information"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openPanel(a.hash==='#tickets'?ticketRoom:infoRoom);}));
 // Reverse the opening gesture to return, preserving the underlying scroll.
 [infoRoom,ticketRoom].forEach(room=>{
  let origin=null;
  room.addEventListener('touchstart',e=>{
   if(e.touches.length!==1||e.target.closest('button,a,input,textarea,select')){origin=null;return;}
   const t=e.touches[0];origin={x:t.clientX,y:t.clientY};
  },{passive:true});
  room.addEventListener('touchend',e=>{
   if(!origin)return;
   const t=e.changedTouches[0],dx=t.clientX-origin.x,dy=t.clientY-origin.y;origin=null;
   if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.6&&((room===infoRoom&&dx<0)||(room===ticketRoom&&dx>0)))room.close();
  },{passive:true});
  room.addEventListener('touchcancel',()=>{origin=null;},{passive:true});
  room.addEventListener('keydown',e=>{
   if(e.target.closest('input,textarea,select'))return;
   if((room===infoRoom&&e.key==='ArrowLeft')||(room===ticketRoom&&e.key==='ArrowRight')){e.preventDefault();e.stopPropagation();room.close();}
  });
  const hint=document.createElement('p');hint.className='room-swipe-hint';hint.textContent=room===infoRoom?'← 左スワイプで元の画面へ':'右スワイプで元の画面へ →';room.insertBefore(hint,room.children[1]);
 });
 let start=null;
 document.addEventListener('touchstart',e=>{if(e.touches.length!==1||e.target.closest('dialog,button,a,input')){start=null;return;}const t=e.touches[0];start={x:t.clientX,y:t.clientY};},{passive:true});
 document.addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;start=null;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.6)openPanel(dx>0?infoRoom:ticketRoom);},{passive:true});
 document.addEventListener('touchcancel',()=>{start=null;},{passive:true});
 document.addEventListener('keydown',e=>{if(infoRoom.open||ticketRoom.open||e.target.closest('button,a,input,textarea,select'))return;if(e.key==='ArrowRight'){e.preventDefault();openPanel(infoRoom);}if(e.key==='ArrowLeft'){e.preventDefault();openPanel(ticketRoom);}});
 const hint=document.createElement('p');hint.className='gesture-hint';hint.textContent='下へ：出演者　右スワイプ：概要　左スワイプ：申し込み';document.querySelector('.flyout-bottom').append(hint);
})();
