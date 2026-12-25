(async()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion:reduce)');
/* stacked layout: phones and portrait tablets; keep in step with the CSS media query */
const STACK=matchMedia('(max-width:760px),(orientation:portrait) and (max-width:1100px)'),FINE=matchMedia('(pointer:fine)');
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
/* demo copy: there is no order.php here, the order is only shown */
const PREVIEW=!!$('meta[name=demo]');
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
let ru=store.get('db-ru',false);
const L=(uz,r)=>ru?r:uz,N=o=>ru?o.ru:o.uz,money=n=>String(n).replace(/\B(?=(\d{3})+$)/g,' '),sum=n=>money(n)+L(' so‘m',' сум');

let MENU;
try{const r=await fetch('menu.json');if(!r.ok)throw r.status;MENU=await r.json()}
catch{$('#pans').innerHTML='<div class="pan on-red" style="transform:translateY(-50%)"><h2>+998 99 020 77 87</h2><p class="unit">Menyu yuklanmadi. Sahifani yangilang yoki qo‘ng‘iroq qiling.</p></div>';return}
const NC=MENU.length,ITEMS=Object.fromEntries(MENU.flatMap(c=>c.items).map(i=>[i.id,i]));
const sel=MENU.map(()=>0);sel[0]=3;/* arrives as the double cheeseburger from the scene before */
$('#pans').innerHTML=MENU.map((c,j)=>`<div class="pan on-${c.bg}"><h2 data-ru="${c.ru}">${c.uz}</h2><ul>${c.items.map((i,n)=>`<li data-c="${j}" data-n="${n}"><span data-ru="${i.ru}">${i.uz}</span><div>${i.prices.map((_,p)=>`<button class="p" data-add="${i.id}:${p}"></button>`).join('')}</div></li>`).join('')}</ul><p class="unit" data-ru="Цены в сумах. Нажмите на цену, и блюдо попадёт в корзину.">Narxlar so‘mda. Narxni bossangiz, taom savatga tushadi.</p></div>`).join('');
$('#tabs').innerHTML=MENU.map(c=>`<button data-ru="${c.ru}">${c.uz}</button>`).join('');
const pans=$$('.pan'),tabs=$$('#tabs button'),rows=$$('.pan li');
const choose=li=>{const c=+li.dataset.c;sel[c]=+li.dataset.n;rows.forEach(r=>+r.dataset.c===c&&r.classList.toggle('on',r===li))};
rows.forEach(li=>{li.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&choose(li));li.addEventListener('focusin',()=>choose(li));li.addEventListener('click',()=>choose(li))});
sel.forEach((n,c)=>choose($(`.pan li[data-c="${c}"][data-n="${n}"]`)));

/* ---------- cart: "itemId:priceIndex" -> quantity; anything no longer on the menu is dropped ---------- */
const cart=Object.fromEntries(Object.entries(store.get('db-cart',{})).filter(([k,q])=>{const[i,p]=k.split(':');return ITEMS[i]?.prices[p]&&q>0&&q<=50}));
const parts=k=>{const[i,p]=k.split(':');return{it:ITEMS[i],price:ITEMS[i].prices[p],q:cart[k]}};
const count=()=>Object.values(cart).reduce((a,b)=>a+b,0),total=()=>Object.keys(cart).reduce((a,k)=>{const x=parts(k);return a+x.price*x.q},0);
const label=x=>N(x.it)+(x.it.prices.length>1?` (${money(x.price)})`:'');
let sent=false;
function paint(){
 store.set('db-cart',cart);const n=count(),t=total();
 $$('[data-add]').forEach(b=>{const x=parts(b.dataset.add);b.textContent=(x.q?x.q+' × ':'')+money(x.price);b.classList.toggle('in',!!x.q);b.ariaLabel=`${L('Savatga','В корзину')}: ${N(x.it)}, ${sum(x.price)}${x.q?`, ${L('savatda','в корзине')} ${x.q}`:''}`});
 $('#cartBtn').textContent=n?(W>760?`${L('Savat','Корзина')} ${n}, ${sum(t)}`:L('Savat','Корзина')+' '+n):L('Savat','Корзина');$('#cartBtn').ariaLabel=`${L('Savat','Корзина')} ${n}`;
 $('#dockMain').textContent=n?`${L('Savat','Корзина')} ${n}: ${sum(t)}`:L('Menyu','Меню');
 $('#endBtn').textContent=n?`${L('Buyurtma berish','Оформить заказ')}, ${sum(t)}`:L('Menyudan tanlash','Выбрать из меню');
 $('#ct').textContent=sent?L('Buyurtma','Заказ'):L('Savat','Корзина');
 $('#done').hidden=!sent;$('#lines').hidden=sent;$('#fields').hidden=$('#total').hidden=sent||!n;$('#sum').textContent=sum(t);
 $('#lines').innerHTML=n?Object.keys(cart).map(k=>{const x=parts(k);return`<div class="line"><div><h3>${N(x.it)}</h3><p>${sum(x.price*x.q)}</p></div><span class="step"><button type="button" data-k="${k}" data-d="-1" aria-label="${L('Kamaytirish','Убрать')}">−</button><b>${x.q}</b><button type="button" data-k="${k}" data-d="1" aria-label="${L('Qo‘shish','Добавить')}">+</button></span></div>`}).join(''):`<div class="empty"><p>${L('Savat bo‘sh. Menyudan biror taom tanlang.','Корзина пуста. Выберите что-нибудь из меню.')}</p><button type="button" class="btn" data-menu>${L('Menyuga o‘tish','Перейти к меню')}</button></div>`}
const add=(k,d)=>{sent=false;cart[k]=Math.min(50,(cart[k]||0)+d);if(cart[k]<1)delete cart[k];paint()};
const cartEl=()=>$(STACK.matches?'#dockMain':'#cartBtn');
function fly(from){
 if(RM.matches)return;const a=from.getBoundingClientRect(),b=cartEl().getBoundingClientRect(),d=document.createElement('i');d.className='fly';document.body.append(d);
 const x=a.left+a.width/2,y=a.top+a.height/2,X=b.left+b.width/2,Y=b.top+b.height/2,at=(x,y,s)=>`translate(${x}px,${y}px) scale(${s})`;
 d.style.left=d.style.top=0;d.animate([{transform:at(x,y,1)},{transform:at((x+X)/2,Math.min(y,Y)-40,1.4),offset:.45},{transform:at(X,Y,.4)}],{duration:620,easing:'cubic-bezier(.45,0,.3,1)'}).onfinish=()=>d.remove()}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-add]');if(a){fly(a);add(a.dataset.add,1);hop=1;const b=cartEl();b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop')}
 const s=e.target.closest('[data-k]');if(s){const{k,d}=s.dataset;add(k,+d);($(`#lines [data-k="${k}"][data-d="${d}"]`)||$('#lines button'))?.focus({preventScroll:true})}
 if(e.target.closest('.x')||e.target===$('#cart'))$('#cart').close();
 if(e.target.closest('[data-menu]')){$('#cart').close();toMenu()}});

/* ---------- smooth scrolling ---------- */
const lenis=!RM.matches&&window.Lenis?new Lenis({lerp:.1}):null;
const go=(y,duration=1.6)=>lenis?lenis.scrollTo(y,{duration,easing:t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2}):scrollTo(0,y);
const toTab=i=>go(S.menyu.top+(i+.32)/NC*S.menyu.run),toMenu=()=>toTab(0);
$$('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();const id=a.hash.slice(1);id==='menyu'?toMenu():go(id==='top'?0:S[id].top+(id==='yetkazish'?S[id].run*.95:0))});
tabs.forEach((b,i)=>b.onclick=()=>toTab(i));
const openCart=()=>{sent=false;paint();$('#cart').showModal();$('.body').scrollTop=0;lenis?.stop()};
$('#cartBtn').onclick=openCart;$('#endBtn').onclick=$('#dockMain').onclick=()=>count()?openCart():toMenu();$('#cart').addEventListener('close',()=>lenis?.start());

/* ---------- measurements ---------- */
const S={};let W=innerWidth,H=innerHeight,telW;
function measure(){W=innerWidth;H=$('#gl').clientHeight||innerHeight;for(const id of['top','ichida','menyu','yetkazish','manzil']){const e=$('#'+id);S[id]={top:e.offsetTop,run:Math.max(1,e.offsetHeight-H)}}telW=$('#tel').offsetWidth;S.pan=pans.map(e=>e.offsetTop)}
measure();

/* never rest half-way between two screens: once the scroll stops inside a transition, finish it */
let idle,dir=1,lastY=scrollY,touching=false;
const at=i=>S.menyu.top+(i+.32)/NC*S.menyu.run,rest=(id,k)=>S[id].top+S[id].run*k;
$('#next').onclick=()=>{const s=[rest('ichida',.45),...MENU.map((_,i)=>at(i)),rest('yetkazish',.9),S.manzil.top].find(v=>v>scrollY+12);go(s??0,s==null?1.6:1.1)};
$('#dock').hidden=false;
/* a sideways swipe over the menu turns to the neighbouring section */
let fx,fy;const menuEl=$('#menyu');
menuEl.addEventListener('touchstart',e=>{const t=e.touches[0];fx=e.target.closest('.tabs')?null:t.clientX;fy=t.clientY},{passive:true});
menuEl.addEventListener('touchend',e=>{const t=e.changedTouches[0],x=t.clientX-fx,y=t.clientY-fy;if(fx!=null&&Math.abs(x)>60&&Math.abs(x)>2*Math.abs(y))toTab(clamp(tab+(x<0?1:-1),0,NC-1))},{passive:true});
function settle(){
 if(touching||!lenis||$('#cart').open)return;
 if(lenis.isScrolling==='smooth')return later();
 const y=scrollY,m=S.menyu;
 const zones=[[0,rest('ichida',.45),0,S.ichida.top],[rest('ichida',.8),at(0),S.ichida.top+S.ichida.run,m.top],[at(NC-1),rest('yetkazish',.9),S.yetkazish.top-H,S.yetkazish.top],[rest('yetkazish',.9),S.manzil.top,S.manzil.top-H,S.manzil.top]];
 for(const[a,b,from,to]of zones){if(y<=from+4||y>=to-4)continue;const t=(y-from)/(to-from);go(dir>0?(t>.12?b:a):(t<.88?a:b),.9);return}}
const later=()=>{clearTimeout(idle);idle=setTimeout(settle,240)};
addEventListener('scroll',()=>{if(scrollY!==lastY)dir=scrollY>lastY?1:-1;lastY=scrollY;later()},{passive:true});
addEventListener('touchstart',()=>touching=true,{passive:true});
for(const t of['touchend','touchcancel'])addEventListener(t,()=>{touching=false;later()},{passive:true});

/* checkout */
const F=['name','phone','address','comment'];const saved=store.get('db-form',{});F.forEach(f=>{$('#'+f).value=saved[f]||'';$('#'+f).addEventListener('input',e=>{store.set('db-form',Object.fromEntries(F.map(f=>[f,$('#'+f).value])));e.target.closest('.f').classList.remove('bad')})});
$('#phone').addEventListener('focus',e=>{if(!e.target.value)e.target.value='+998 '});
const digits=v=>{const d=v.replace(/\D/g,'');return d.length===9?'998'+d:d};
const ok={name:v=>v.trim().length>1,phone:v=>/^998\d{9}$/.test(digits(v)),address:v=>v.trim().length>4};
const orderText=o=>[...Object.keys(cart).map(k=>{const x=parts(k);return`${x.q} × ${label(x)} = ${sum(x.price*x.q)}`}),`${L('Jami','Итого')}: ${sum(total())}`,'',o.name,'+'+o.phone,o.address,o.comment,o.pay==='card'?L('To‘lov: kartaga o‘tkazma','Оплата: перевод на карту'):L('To‘lov: olganda naqd','Оплата: наличными при получении')].filter((x,i,a)=>x||a[i-1]).join('\n');
function finish(title,text,order,note){
 const box=$('#done');box.innerHTML='<h2></h2><p style="margin-top:12px;font-size:17px"></p><div class="note"></div><pre></pre>';
 box.querySelector('h2').textContent=title;box.querySelector('p').textContent=text;box.querySelector('pre').textContent=order;
 note?box.querySelector('.note').textContent=note:box.querySelector('.note').remove();return box}
$('#cart form').addEventListener('submit',async e=>{e.preventDefault();
 const bad=Object.keys(ok).filter(f=>{const b=!ok[f]($('#'+f).value);$('#'+f).closest('.f').classList.toggle('bad',b);$('#'+f).setAttribute('aria-invalid',b);return b});
 if(bad.length){$('#'+bad[0]).focus();return}
 const o={items:Object.entries(cart).map(([k,q])=>{const[id,p]=k.split(':');return{id,price:+p,q}}),name:$('#name').value.trim(),phone:digits($('#phone').value),address:$('#address').value.trim(),comment:$('#comment').value.trim(),pay:$('[name=pay]:checked').value};
 const text=orderText(o),btn=$('#send');btn.disabled=true;btn.textContent=L('Yuborilmoqda…','Отправляем…');
 try{
  let r={id:1};
  if(!PREVIEW){const res=await fetch('order.php',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(o),signal:AbortSignal.timeout(20000)});if(!res.ok)throw res.status;r=await res.json()}
  const cardLine=o.pay==='card'?(r.card?L('Karta: ','Карта: ')+r.card:L('Operator qo‘ng‘iroq qilganda karta raqamini aytadi.','Номер карты оператор сообщит по телефону.')):'';
  if(PREVIEW)finish(L('Bu demo: buyurtma yuborilmadi','Это демо: заказ не отправлен'),L('Haqiqiy saytda bu buyurtma operatorga boradi. Hozir buyurtma berish uchun qo‘ng‘iroq qiling: +998 99 020 77 87.','На рабочем сайте этот заказ уйдёт оператору. Чтобы заказать сейчас, позвоните: +998 99 020 77 87.'),text);
  else finish(L('Buyurtma qabul qilindi','Заказ принят')+` №${r.id}`,L('Operator tasdiqlash uchun qo‘ng‘iroq qiladi. ','Оператор позвонит, чтобы подтвердить. ')+cardLine,text);
  for(const k in cart)delete cart[k]
 }catch{
  const b=finish(L('Buyurtma yuborilmadi','Заказ не отправился'),L('Aloqa uzildi. +998 99 020 77 87 raqamiga qo‘ng‘iroq qiling, savatingiz saqlanib qoldi.','Нет связи с сервером. Позвоните +998 99 020 77 87, корзина сохранилась.'),text);
  b.insertAdjacentHTML('beforeend',`<a class="btn" href="tel:+998990207787">${L('Qo‘ng‘iroq qilish','Позвонить')}</a><button type="button" class="btn y">${L('Qayta urinish','Попробовать снова')}</button>`);b.querySelector('button').onclick=()=>{sent=false;paint()}
 }
 btn.disabled=false;btn.textContent=N({uz:btn.dataset.uz,ru:btn.dataset.ru});sent=true;paint();$('.body').scrollTop=0});

/* language */
const tr=$$('[data-ru]');tr.forEach(e=>e.dataset.uz=e.textContent);
function lang(){document.documentElement.lang=ru?'ru':'uz';tr.forEach(e=>e.textContent=ru?e.dataset.ru:e.dataset.uz);$('#lang').textContent=ru?'UZ':'RU';$('#lang').ariaLabel=ru?'O‘zbek tili':'Русский язык';$('.x').ariaLabel=L('Yopish','Закрыть');$('#next').ariaLabel=L('Keyingi ekran','Следующий экран');paint()}

$('#lang').onclick=()=>{ru=!ru;store.set('db-ru',ru);lang();measure()};lang();

/* ---------- backgrounds: each stop opens as a circle from behind the dish ---------- */
const R='#c0200e',Y='#ffcf1a',P='#fff3bd',STOPS=[R,Y,R,P,Y,R,Y,P,R,Y],wipe=$('#bg i');

/* ---------- 3D stage ---------- */
let hop=0,gl=null;
try{const info=await fetch('img/food.json').then(r=>r.ok?r.json():Promise.reject(Error('no food.json')));gl=stage(info);gl.food.first().then(()=>{gl.ready=true;gl.food.rest()},e=>console.warn('pictures:',e))}catch(e){console.warn('3D off:',e.message);$('#gl').hidden=true}
function stage(info){
 const T=THREE,rn=new T.WebGLRenderer({canvas:$('#gl'),alpha:true,antialias:true,powerPreference:'high-performance'});
 rn.toneMapping=T.ACESFilmicToneMapping;rn.toneMappingExposure=1.18;rn.outputColorSpace=T.SRGBColorSpace;rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFSoftShadowMap;
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,60);cam.position.set(0,2.1,12.4);cam.lookAt(0,0,0);
 /* studio: softboxes baked to an environment map */
 const st=new T.Scene();st.background=new T.Color('#4a3428');
 const box=(x,y,z,w,h,d,c,k)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k)}));m.position.set(x,y,z);st.add(m)};
 box(-1,9,3,7,.2,5,'#fff1da',9);box(-9,3,3,.2,7,5,'#ffe2b8',5);box(9,3,-4,.2,8,5,'#ffd6b0',6);box(2,3,10,3,2.4,.2,'#ffffff',2.2);box(0,-8,0,20,.2,20,'#7a3012',1);
 sc.environment=new T.PMREMGenerator(rn).fromScene(st,.03).texture;
 const sun=new T.DirectionalLight('#ffeccb',2.7);sun.position.set(-3.8,7,4.6);sun.castShadow=true;sun.shadow.mapSize.setScalar(W<760?1024:2048);
 Object.assign(sun.shadow.camera,{left:-4.5,right:4.5,top:4.5,bottom:-4.5,near:1,far:20});sun.shadow.bias=-.0005;sun.shadow.normalBias=.025;sun.shadow.radius=6;sc.add(sun);
 const rim=new T.DirectionalLight('#ffd9a8',1.5);rim.position.set(5,3,-6);sc.add(rim,new T.HemisphereLight('#fff3df','#7a2c14',.55));
 const F=makeFood(T,info,W<=760),{burger,layers,BUILD,ALL,dishes}=F;
 const models=[burger,...dishes.slice(1).map(d=>d.root)];
 const fit=[1,.88,1.02,.94,1.02,1],pitch=-Math.atan2(2.1,12.4);/* pictures face the camera */
 const holders=models.map(m=>{const g=new T.Group();g.add(m);m.userData.s=1;sc.add(g);return g}),vanS=new T.Group();vanS.add(F.van);sc.add(vanS);
 /* loose ingredients around the opening burger */
 const fl=[];const loose=(x,y,z,s,fn)=>{const g=new T.Group();fn(g);sc.add(g);fl.push({g,x,y,z,s,r:F.rnd(0,6),v:F.rnd(.5,1.4)})};
 const part=k=>g=>g.add(F.loose[k]());loose(-.72,.04,1.4,.56,part('x-tomato'));loose(.76,.3,.5,.54,part('x-tomato'));loose(-.6,-.34,2,.36,part('x-onion'));loose(.62,-.34,1.5,.5,part('x-leaf'));
 loose(-.95,-.3,-2,.5,part('x-leaf'));loose(.9,-.16,-1,.46,part('x-onion'));loose(.5,.0,-3,.42,part('x-tomato'));
 /* steam over hot dishes */
 const pc=document.createElement('canvas');pc.width=pc.height=128;{const x=pc.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,250,240,.5)');g.addColorStop(.5,'rgba(255,250,240,.16)');g.addColorStop(1,'rgba(255,250,240,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}
 const pt=new T.CanvasTexture(pc),steam=[...Array(11)].map((_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:pt,transparent:true,depthWrite:false,toneMapped:false,opacity:0}));s.renderOrder=20;sc.add(s);return{s,o:i/11,x:F.rnd(-.8,.8),w:F.rnd(.6,1.3)}});

 let hw,hh,mob,prev=-9,bare=0;const d0=cam.position.length();
 let q=1;const size=()=>{rn.setPixelRatio(Math.min(devicePixelRatio,W<760?1.75:2)*q);rn.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();hh=Math.tan(cam.fov*Math.PI/360)*d0;hw=hh*cam.aspect;mob=STACK.matches};let was='';const resize=()=>{const k=[W,H,q,devicePixelRatio].join();if(k!==was){was=k;size()}};resize();
 /* build shaders before they are needed, so that the first pass over the menu does not stutter */
 rn.compile(sc,cam);
 const labs=$$('.lab').map(e=>({e,l:layers[+e.dataset.l]})),v=new T.Vector3();
 const bounce=t=>{const n=7.5625,d=2.75;return t<1/d?n*t*t:t<2/d?n*(t-=1.5/d)*t+.75:t<2.5/d?n*(t-=2.25/d)*t+.9375:n*(t-=2.625/d)*t+.984375};
 const pose=(a,b,t)=>a.map((q,i)=>mix(q,b[i],t));
 return{food:F,size:resize,slower(){if(q>.7){q*=.8;resize()}},rear:0,draw(s,time,px,py){
  const still=RM.matches,t=still?0:time,dt=Math.abs(time-prev),near=(a,b,k)=>still||dt>.3?b:mix(a,b,1-Math.exp(-dt*k));prev=time;
  const fitS=mob?Math.min(hw/2.05,hh*.255):Math.min(1.12,hw/4.2);
  /* x, y, scale, spin */
  const tab=mob&&W>760;
  const pHero=mob?[0,-.03*hh,Math.min(tab?.95:.7,hw/1.95),0]:[0,-.2*hh,Math.min(1.16,hw/3.9),0];
  const pAna=tab?[-.24*hw,-.27*hh,Math.min(.57,hw/2.6),2.2]:mob?[-.42*hw,(H<740?-.25:-.19)*hh,Math.min(H<=740?.41:.5,hw/2.6),2.2]:[.2*hw,-.02*hh,.8,2.2];
  const pMenu=[.52*hw,.02*hh,fitS*1.04,5];
  /* on a phone the dish takes exactly the space between the header and its price list */
  const spot=i=>{if(!mob)return pMenu;const a=66,b=S.pan[i]-6;return[0,(1-(a+b)/H)*hh,Math.min(fitS*.86,(b-a)/H*2*hh/(i===2||i===5?3.7:3.1)),5]};
  const pEnd=mob?[0,.4*hh,fitS*.95,0]:[.52*hw,-.04*hh,fitS*1.1,0];
  const ex=ss(.06,.34,s.a)*(1-ss(.74,.97,s.a));
  const p=pose(pose(pHero,pAna,ss(.15,1,s.aIn)),spot(0),ss(0,1,s.mIn));
  hop=still?0:Math.max(0,hop-Math.min(dt,.05)*1.7);const jump=Math.sin(hop*Math.PI)*.32*hop,sq=Math.sin(hop*Math.PI*3)*.07*hop;
  let hot=0,hx=0,hy=0;
  models.forEach((m,i)=>{const g=holders[i];let o=s.cur-i,q=i?spot(i):p,vis=i?s.mIn>=1&&Math.abs(o)<1&&s.dIn<1:o<1;
   if(i===NC-1)o+=ss(0,.9,s.dIn);
   if(!i&&s.eIn>0){q=pEnd;o=(1-ss(0,.8,s.eIn))*.5;vis=true}else if(!i&&s.mIn<1)o=0;
   g.visible=vis;if(!vis)return;
   if(i){const d=dishes[i],now=d.sets[sel[i]]||d.sets[0];d.parts.forEach(x=>{const u=x.userData;if(s.mIn>.2&&Math.abs(s.cur-i)<1.2)u.r.load().catch(()=>{});u.k=near(u.k,now.p.includes(x)?1:0,9);x.visible=u.k>.02;x.scale.setScalar(Math.max(.02,u.k))});m.userData.s=near(m.userData.s,now.s||1,8)}
   const k=q[2]*fit[i]*(1-Math.abs(o)*.25)*m.userData.s,j=Math.abs(o)<.3?1:0;
   g.position.set(q[0]+Math.abs(o)*(mob?.15:.25)*hw,q[1]+o*hh*2.3+jump*j,0);g.scale.set(k*(1+sq*j),k*(1-sq*j),k*(1+sq*j));
   g.rotation.set(pitch+py*.09,px*.2+Math.sin(t*.55+i)*.1,o*.9+Math.sin(t*.4+i*2)*.015);
   if(i<4&&Math.abs(o)<.35){hot=(1-Math.abs(o)*2.8)*(1-ex);hx=q[0];hy=q[1]+k*.7}
  });
  /* burger build: layers slide in and out as another burger is chosen */
  const inMenu=s.mIn>.6&&s.eIn===0,want=inMenu?BUILD[sel[0]]:ALL;F.chicken(inMenu&&sel[0]===4);
  /* fewer layers cast fewer shadows: lean toward the open light when some are gone */
  bare=near(bare,want===ALL?0:.38,8);F.spread.value=Math.max(ex,bare);
  let y=0;const ys=layers.map((g,i)=>{const u=g.userData;u.k=near(u.k,want.includes(i)?1:0,8);y+=u.gap*(i?u.k:0);return y});
  layers.forEach((g,i)=>{const u=g.userData,d=still?1:clamp((time-.25-i*.13)/.95),e=1-u.k;
   g.position.set(e*(i%2?3.2:-3.2),(ys[i]-F.full[i]-(ys[8]-F.full[8])/2)*F.E+(1-bounce(d))*7+(i-4)*ex*(mob?.58:.47)+(still?0:Math.sin(time*1.1+i*.7)*.03*ex),0);
   g.scale.setScalar(Math.max(.02,u.k));g.visible=u.k>.03&&(d>0||still);g.rotation.z=ex*Math.sin(i*2.1)*.05+e*1.5});
  const land=still?0:Math.exp(-Math.max(0,time-1.75)*6)*Math.sin(Math.max(0,time-1.75)*22)*.06*(time>1.75);burger.scale.set(1+land,1-land,1+land);
  steam.forEach(q=>{const l=(t*.16*q.w+q.o)%1;q.s.visible=!still&&hot>.02;q.s.position.set(hx+q.x*p[2]*1.1+Math.sin(t*.8+q.o*20)*.16*l,hy+l*2.1,.4);q.s.scale.setScalar(.7+l*1.9);q.s.material.opacity=Math.sin(l*Math.PI)*.24*hot*ss(2,3.4,time)});
  /* loose ingredients */
  const keep=1-ss(.25,.95,s.aIn),pop=still?1:ss(1.3,2.3,time);
  fl.forEach(f=>{f.g.visible=keep*pop>.01&&!(mob&&f.z>1.5);const z=1-f.z/d0;f.g.position.set(f.x*hw*z*mix(.3,1,pop)*(1+s.aIn*.5)+px*f.z*.06,(f.y*z+s.h*f.v*1.3)*hh+Math.sin(t*.7*f.v+f.r)*.12,f.z);
   f.g.rotation.set(Math.sin(t*.45*f.v+f.r)*.3+s.h*.5,Math.sin(t*.35+f.r*2)*.35,f.r+t*.14*f.v+s.h);f.g.scale.setScalar(f.s*keep*pop*(mob?.62:1))});
  /* van tows the phone number */
  const c=clamp((.22*ss(.4,1,s.dIn)+s.d)/.9)*2-1,vk=mob?.5:Math.min(1.05,hw/4.4),vx=c*(hw+3*vk);this.rear=((vx-2.35*vk)/hw*.5+.5)*W;
  vanS.visible=s.dIn>.5&&s.eIn<1;vanS.scale.setScalar(vk);vanS.position.set(vx,-hh*.6+.56*vk-(s.dIn<1?(1-s.dIn)*2*hh:0)+s.eIn*2*hh+(still?0:Math.sin(time*13)*.012),0);vanS.rotation.set(.02,-.5+c*.22,0);F.wheels.forEach(w=>w.rotation.z=-vx/(.42*vk));
  rn.render(sc,cam);
  /* layer names follow their layers */
  const lo=s.a>0?ss(.55,1,ex):0;
  labs.forEach(({e,l})=>{e.style.opacity=lo;if(!lo)return;v.set(1.62,l.userData.cy,0);l.localToWorld(v);v.project(cam);const lx=(v.x*.5+.5)*W+8;e.style.maxWidth=W-lx-10+'px';e.style.transform=`translate(${lx+(1-lo)*30}px,${(-v.y*.5+.5)*H}px) translateY(-50%)`});
 }};
}

/* ---------- frame ---------- */
let sy=scrollY,px=0,py=0,tx=0,ty=0,start=0,last=0,slow=0,tab=-1,onRed=null,shown=null,shownAt=0;
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!RM.matches){tx=e.clientX/W*2-1;ty=e.clientY/H*2-1}});
const fitAll=()=>{measure();gl?.size();paint()};
new ResizeObserver(fitAll).observe(document.body);addEventListener('resize',fitAll);document.fonts?.ready.then(fitAll);
function render(time){
 const inn=id=>clamp((sy-S[id].top+H)/H),run=id=>clamp((sy-S[id].top)/S[id].run);
 const c=run('menyu')*NC,want=clamp(Math.floor(c+.15),0,NC-1);
 /* the menu changes section in its own time (about half a second), however fast the finger moved */
 const now=performance.now(),step=(now-shownAt)/1000;shownAt=now;
 shown=shown===null||RM.matches?want:shown+(want-shown)*(1-Math.exp(-Math.min(step,.06)*6.5));if(Math.abs(want-shown)<.002)shown=want;
 const cur=shown;
 const s={h:clamp(sy/H),aIn:inn('ichida'),a:run('ichida'),mIn:inn('menyu'),c,cur,dIn:inn('yetkazish'),d:run('yetkazish'),eIn:inn('manzil')};
 gl?.draw(s,time,px,py);
 const T=ss(.1,.62,s.aIn)+ss(.1,.62,s.mIn)+cur+ss(.1,.62,s.dIn)+ss(.1,.62,s.eIn),i=Math.min(STOPS.length-1,Math.floor(T)),f=T-i,next=STOPS[Math.min(STOPS.length-1,i+1)];
 $('#bg').style.background=STOPS[i];wipe.style.background=next;
 wipe.style.clipPath=`circle(${f*f*Math.hypot(W,H)}px at ${STACK.matches||i<1?50:i<2?60:75}% ${STACK.matches&&i>1?28:55}%)`;
 const red=STOPS[Math.min(STOPS.length-1,Math.round(T+.12))]===R;
 if(red!==onRed){onRed=red;$('#nav').className=red?'on-red':'on-light';$('#tabs').className='tabs '+(red?'on-red':'on-light')}
 const dc=$('#dock').classList;dc.toggle('first',sy<H*.2);dc.toggle('last',sy>S.manzil.top-12);
 /* the name sinks behind the burger as the page starts to move */
 $('h1').style.opacity=1-ss(.15,.6,s.h);$('h1').style.transform=`translateY(${s.h*H*.55}px)`;
 $('#foot').style.opacity=1-ss(.05,.4,s.h);
 $('#anaTxt').style.opacity=ss(.6,.98,s.aIn)*(1-ss(.05,.35,s.mIn));
 const leave=1-ss(0,.65,s.dIn);$('#tabs').style.opacity=leave*ss(.5,.9,s.mIn);
 pans.forEach((e,j)=>{const o=cur-j,vis=ss(0,1,clamp(1-Math.abs(o)*1.9))*(j?1:ss(.3,.9,s.mIn))*leave;e.style.opacity=vis;e.style.visibility=vis?'visible':'hidden';e.style.transform=STACK.matches?`translateX(${-o*140}px)`:`translateY(calc(-50% + ${-o*160}px))`});
 const nt=want;if(nt!==tab){tab=nt;tabs.forEach((b,j)=>b.setAttribute('aria-current',j===nt));const b=tabs[nt];$('#tabs').scrollTo({left:b.offsetLeft-W/2+b.offsetWidth/2,behavior:RM.matches?'auto':'smooth'})}
 $('#tel').style.transform=`translateX(${Math.min((W-telW)/2,(gl?gl.rear:W*2)-telW-W*.02)}px)`;
 $('#road').style.transform=`translateX(${-(s.d*1700%170)}px)`;
}
function frame(now){lenis?.raf(now);if(!start||(gl&&!gl.ready))start=now;/* the burger drops in once its pictures are here */const raw=now-last,dt=Math.min(.05,raw/1000);last=now;
 /* weak device (under 24 fps; 30 fps is normal in power saving): a run of slow frames lowers the 3D resolution one step */
 if(raw<250&&now-start>2500){slow+=raw>42?1:-1;if(slow<0)slow=0;if(slow>45){slow=0;gl?.slower()}}
 sy+=(scrollY-sy)*(RM.matches||(lenis&&FINE.matches)?1:1-Math.exp(-dt*14));if(Math.abs(scrollY-sy)<.2)sy=scrollY;px+=(tx-px)*.06;py+=(ty-py)*.06;
 if(!$('#cart').open)render((now-start)/1000);if(!window.__hold)requestAnimationFrame(frame)}
window.__render=(y,t)=>{sy=y;shown=null;render(t)};
requestAnimationFrame(frame);
})();
