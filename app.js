/* Говори! — «Две азбуки» */
(()=>{
const {$,$$,reduce,fine}=Kit;
Kit.hold=!reduce;

/* ---------- плитки ГОВОРИ! ↔ GOVORI! ---------- */
const CY='ГОВОРИ!',LA='GOVORI!';
const C1=['#FF5A36','#FFD23F','#2B3BFF','#7EE0B5','#FFB8D9','#FFD23F','#14142B'];
const C2=['#14142B','#FFB8D9','#FFD23F','#2B3BFF','#FF5A36','#7EE0B5','#FF5A36'];
const dark=c=>['#FF5A36','#2B3BFF','#14142B'].includes(c);
const fw=$('#flipw');
[...CY].forEach((ch,i)=>{const d=document.createElement('span');d.className='fc';
  d.innerHTML=`<span class="fc-sh"></span><span class="fc-i"><span class="fc-a" style="background:${C1[i]};color:${dark(C1[i])?'#fff':'#14142B'}">${ch}</span><span class="fc-b" style="background:${C2[i]};color:${dark(C2[i])?'#fff':'#14142B'}">${LA[i]}</span></span>`;
  fw.append(d)});
const tiles=$$('.fc'),inners=tiles.map(t=>t.querySelector('.fc-i'));const rot=tiles.map(()=>0);
const flip=(i,d=0)=>{rot[i]+=180;gsap.to(inners[i],{rotateX:rot[i],duration:1,delay:d,ease:'back.out(1.7)',overwrite:true})};

/* ---------- шапка ---------- */
const hd=$('#hd');let y0=0;
addEventListener('scroll',()=>{const y=scrollY;hd.classList.toggle('sc',y>30);hd.classList.toggle('off',y>y0&&y>500);y0=y},{passive:true});

/* ---------- форма ---------- */
const fmt=$('#fmt');
const setFmt=t=>fmt.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.textContent===t));
fmt.addEventListener('click',e=>{const b=e.target.closest('button');if(b)setFmt(b.textContent)});
$('#f').addEventListener('submit',e=>{e.preventDefault();let ok=true;
  e.target.querySelectorAll('[required]').forEach(i=>{const b=!i.value.trim();i.classList.toggle('err',b);if(b)ok=false});
  if(!ok)return;e.target.hidden=true;$('#ok').hidden=false;ScrollTrigger.refresh();
  if(!reduce){const s=new SplitText('#okb',{type:'chars'});gsap.from(s.chars,{yPercent:-160,rotate:()=>gsap.utils.random(-40,40),opacity:0,duration:1,stagger:.06,ease:'bounce.out'})}});

/* ---------- тест ---------- */
const Q=[['Как сказать «спасибо»?',['Molim','Hvala','Izvinite'],1],['Выберите правильно: «Ja ___ u Beogradu»',['živim','živiš','žive'],0],['«Koliko košta?» — это…',['Который час?','Сколько стоит?','Где находится?'],1],['Какой падеж: «Idem u prodavnic<u>u</u>»?',['Номинатив','Акузатив','Датив'],1]];
let qi=0,sc=0,lock=false;const qa=$('#qa'),dots=$$('#qd i');
const drawQ=()=>{const [t,a]=Q[qi];$('#qn').textContent=`Вопрос ${qi+1} из ${Q.length}`;$('#qq').innerHTML=t;
  qa.innerHTML=a.map((x,i)=>`<button type="button" data-i="${i}">${x}</button>`).join('');
  dots.forEach((d,i)=>{d.classList.toggle('on',i===qi);d.classList.toggle('done',i<qi)});
  if(!reduce)gsap.from(['#qn','#qq',...qa.children],{x:50,opacity:0,duration:.7,stagger:.06,ease:'expo.out'})};
const finish=()=>{$('#qwrap').hidden=true;const r=$('#res');r.hidden=false;dots.forEach(d=>{d.classList.remove('on');d.classList.add('done')});
  const L=sc<=1?['A1','Начнём с основ: алфавит, приветствия, числа и первые диалоги.']:sc<=3?['A2','Базу знаете! Пора разговориться и разобраться с падежами.']:['B1','Отлично! Можно готовиться к экзамену и говорить свободнее.'];
  $('#lvl').textContent=L[0];$('#lvtx').textContent=L[1];
  if(reduce)return;
  gsap.from('#lvl',{scale:0,rotate:-30,duration:1.1,ease:'elastic.out(1,.45)'});
  gsap.from(['#lvtx','#res .btn','#again'],{y:20,opacity:0,duration:.7,stagger:.08,delay:.3,ease:'expo.out'});
  const box=$('#qbox'),cols=['#FF5A36','#FFD23F','#2B3BFF','#7EE0B5','#FFB8D9'];
  for(let i=0;i<26;i++){const c=document.createElement('i');Object.assign(c.style,{position:'absolute',left:'50%',top:'40%',width:'12px',height:'12px',borderRadius:i%2?'50%':'3px',background:cols[i%5],pointerEvents:'none'});
    box.style.position='relative';box.append(c);
    gsap.to(c,{x:gsap.utils.random(-260,260),y:gsap.utils.random(-200,160),rotate:gsap.utils.random(-360,360),opacity:0,duration:gsap.utils.random(1,1.8),ease:'power3.out',onComplete:()=>c.remove()})}};
qa.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||lock)return;lock=true;const r=Q[qi][2];
  const right=+b.dataset.i===r;b.classList.add(right?'right':'wrong');if(right)sc++;else qa.children[r].classList.add('right');
  if(!reduce)gsap.fromTo(b,{scale:.94},{scale:1,duration:.6,ease:'elastic.out(1,.4)'});
  setTimeout(()=>{lock=false;qi++;qi<Q.length?drawQ():finish()},750)});
$('#again').addEventListener('click',()=>{qi=0;sc=0;$('#res').hidden=true;$('#qwrap').hidden=false;drawQ()});
drawQ();

/* ---------- слова ---------- */
const W=[['Ćao','чао','Привет / пока','Универсально и неформально'],['Polako','полако','Спокойно, не спеши','Главное слово Балкан'],['Komšija','комшия','Сосед','Без него никуда'],['Ajde!','айде','Давай! Пошли!','Для всего на свете'],['Pekara','пекара','Пекарня','Бурек — там'],['Račun','рачун','Счёт, чек','«Račun, molim»'],['Stan','стан','Квартира','Не путать с «станом»'],['Lepo','лепо','Красиво, хорошо','«Baš lepo!»']];
const WC=['#FFD23F','#7EE0B5','#FFB8D9','#fff','#FF5A36','#2B3BFF','#FFD23F','#7EE0B5'];
const wds=$('#wds');
W.forEach((w,i)=>{const d=document.createElement('button');d.type='button';d.className='wd';d.dataset.cur='Перевернуть';d.setAttribute('aria-label',`${w[0]} — показать перевод`);
  const c=WC[i],tc=dark(c)?'#fff':'#14142B';
  d.innerHTML=`<span class="wd-i"><span class="wd-f" style="background:${c};color:${tc}"><small>Слово №${i+1}</small><span><b>${w[0]}</b><br><span>[${w[1]}]</span></span><em style="color:#14142B">↻</em></span><span class="wd-b"><small>Перевод</small><b>${w[2]}</b><span>${w[3]}</span></span></span>`;
  wds.append(d)});
wds.addEventListener('click',e=>{const c=e.target.closest('.wd');if(c)c.classList.toggle('flip')});

/* ---------- цены ---------- */
const PL={1:[['Старт',22,'урок 60 мин',['Программа под вашу цель','Домашка в Telegram','Перенос за 12 ч']],['Месяц',80,'4 урока',['Экономия 8 €','Разбор ошибок голосом','Доступ к разговорному клубу'],1],['Экзамен B1',290,'12 уроков',['Пробные тесты','Устная часть с носителем','Гарантия пересдачи']]],
 0:[['Пробный',0,'первое занятие',['Знакомство с группой','Определяем уровень','Без обязательств']],['Месяц',60,'8 занятий по 90 мин',['Группа до 6 человек','Вечером или по субботам','Разговорный клуб'],1],['Интенсив',150,'3 месяца',['A1 → A2 за 12 недель','Сертификат курса','Скидка 15%']]]};
const plans=$('#plans');let prev=[0,0,0];
const drawP=(m,anim)=>{const P=PL[m];
  plans.innerHTML=P.map(([n,p,s,l,h])=>`<article class="pln${h?' hot':''}">${h?'<span class="badge">Выбирают чаще</span>':''}<h3>${n}</h3><div class="pr"><span class="pv">${p}</span> €<small>/ ${s}</small></div><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul><a class="btn${h?'':' y'}" href="#go" data-f="${m==1?'Индивидуально':'В группе'}" data-mag><span>Выбрать</span><i>→</i></a></article>`).join('');
  if(anim&&!reduce){gsap.from('.pln',{rotationY:-70,opacity:0,transformOrigin:'0 50%',duration:.9,stagger:.08,ease:'expo.out'});
    $$('.pv').forEach((el,i)=>{const o={v:prev[i]};gsap.to(o,{v:P[i][1],duration:1,ease:'power3.out',onUpdate:()=>el.textContent=Math.round(o.v)})})}
  prev=P.map(x=>x[1])};
drawP(1,false);
const tg=$('#tg'),tgp=$('#tgp');
const pill=(b,anim)=>{const r=b.offsetLeft-5;gsap.to(tgp,{x:r,width:b.offsetWidth,duration:anim?.6:0,ease:'expo.out'})};
Kit.ready(()=>pill(tg.querySelector('.on'),false));
addEventListener('resize',()=>pill(tg.querySelector('.on'),false));
tg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.classList.contains('on'))return;
  tg.querySelectorAll('button').forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-selected',x===b)});pill(b,true);drawP(b.dataset.m,true)});
plans.addEventListener('click',e=>{const a=e.target.closest('[data-f]');if(a)setFmt(a.dataset.f)});

if(reduce){$('#pl').remove();return}

/* ---------- прелоадер: «здравствуйте» на двух азбуках ---------- */
const plw=$('#plw'),HW=['Здраво','Zdravo','Ћао','Ćao','Ајде!','Ajde!','Говори!'];
gsap.set(tiles,{yPercent:-130,rotate:()=>gsap.utils.random(-30,30),opacity:0});
gsap.set(['.hero-k','.hero-t','.hd'],{opacity:0,y:30});
gsap.set('.hp-img',{clipPath:'inset(100% 0 0 0 round 40px)'});
gsap.set('.bb',{scale:0});
Kit.stop();
const pt=gsap.timeline();
HW.forEach((w,i)=>pt.call(()=>{plw.textContent=w;plw.style.color=i%2?'#2B3BFF':'#14142B'},null,i*.2));
pt.to('#plc',{scale:()=>Math.hypot(innerWidth,innerHeight)/36,duration:.9,ease:'expo.inOut'},'+=.15')
  .to(plw,{color:'#fff',duration:.2},'<.2')
  .to('#pl',{yPercent:-100,duration:.9,ease:'expo.inOut'},'+=.05')
  .add(()=>{$('#pl').remove();Kit.start();Kit.release();intro()},'-=.5');

/* ---------- герой ---------- */
function intro(){
  gsap.timeline()
   .to(tiles,{yPercent:0,rotate:0,opacity:1,duration:1.2,stagger:.07,ease:'bounce.out',clearProps:'rotate'})
   .to(['.hd','.hero-k','.hero-t'],{opacity:1,y:0,duration:1,stagger:.08,ease:'expo.out'},.4)
   .to('.hp-img',{clipPath:'inset(0% 0 0 0 round 40px)',duration:1.3,ease:'expo.inOut'},.5)
   .to('.bb',{scale:1,duration:.9,stagger:.12,ease:'elastic.out(1,.5)'},1)
   .add(()=>{tiles.forEach((t,i)=>flip(i,i*.08));auto()},1.6);
}
let idle=true,timer;
const auto=()=>{timer=gsap.delayedCall(3.4,()=>{if(idle)tiles.forEach((t,i)=>flip(i,i*.08));auto()})};
tiles.forEach((t,i)=>t.addEventListener('mouseenter',()=>{idle=false;flip(i);clearTimeout(t._t);t._t=setTimeout(()=>idle=true,2500)}));
if(fine){const hph=$('#hph'),bbs=$$('.bb').map(b=>({d:+b.dataset.depth,x:gsap.quickTo(b,'x',{duration:.6,ease:'power3'}),y:gsap.quickTo(b,'y',{duration:.6,ease:'power3'})}));
  $('#hero').addEventListener('mousemove',e=>{const nx=e.clientX/innerWidth-.5,ny=e.clientY/innerHeight-.5;bbs.forEach(b=>{b.x(nx*b.d*40);b.y(ny*b.d*40)})});}
gsap.to('.bb',{rotate:i=>[4,-3,3,-8][i],yPercent:-10,duration:2.6,ease:'sine.inOut',yoyo:true,repeat:-1,stagger:.5});

Kit.ready(()=>{
/* уход героя */
gsap.to('.flip-w',{yPercent:-30,opacity:.2,ease:'none',scrollTrigger:{trigger:'#hero',start:'top top',end:'bottom top',scrub:true}});

/* ---------- диалог в пекарне ---------- */
const ms=$$('#phm .m'),col=$('#phm'),view=$('.ph-v'),steps=$$('#chs li'),phs=$('#phs');
const SN=['живые ситуации','без зубрёжки','домашка 15 минут','носитель в команде'];
const shift=i=>{const m=ms[i];return Math.min(0,view.clientHeight-(m.offsetTop+m.offsetHeight)-16)};
gsap.set(ms,{opacity:0,scale:.5,y:24});
let cs=0;
const tl=gsap.timeline({scrollTrigger:{trigger:'.ch-pin',start:'top top',end:()=>'+='+innerHeight*2.4,pin:true,scrub:.5,invalidateOnRefresh:true,
  onUpdate:s=>{const k=Math.min(3,Math.floor(s.progress*4));if(k!==cs){cs=k;steps.forEach((l,i)=>l.classList.toggle('on',i===k));phs.textContent='урок 1 · '+SN[k]}}}});
ms.forEach((m,i)=>{tl.to(m,{opacity:1,scale:1,y:0,duration:.6,ease:'back.out(2)'},i).to(col,{y:()=>shift(i),duration:.6,ease:'power2.inOut'},i)});
tl.to({},{duration:.6});

/* ---------- фото ---------- */
$$('.pic').forEach(p=>{const k=+p.dataset.sp;
  gsap.fromTo(p,{y:k*-300},{y:k*300,ease:'none',scrollTrigger:{trigger:'.pics',start:'top bottom',end:'bottom top',scrub:true}});
  gsap.from(p.querySelector('.pic-i'),{scale:.6,opacity:0,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:p,start:'top 90%'}})});

/* ---------- тест: блок въезжает ---------- */
gsap.from('.qz',{scale:.86,rotate:-2,duration:1.4,ease:'expo.out',scrollTrigger:{trigger:'.qz',start:'top 85%'}});

/* ---------- слова: горизонтальная колода ---------- */
const tr=$('#wds');const dist=()=>Math.max(0,tr.scrollWidth-innerWidth);
const hz=gsap.to(tr,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:'.wd-pin',start:'top top',end:()=>'+='+dist(),pin:true,scrub:.6,invalidateOnRefresh:true}});
$$('.wd').forEach((c,i)=>gsap.fromTo(c,{rotate:i%2?10:-10,y:60},{rotate:i%2?-2:2,y:0,ease:'none',scrollTrigger:{trigger:c,containerAnimation:hz,start:'left right',end:'center center',scrub:true}}));

/* ---------- цены ---------- */
gsap.from('.pln',{y:100,rotate:i=>[-5,0,5][i],opacity:0,duration:1.2,stagger:.1,ease:'expo.out',scrollTrigger:{trigger:'#plans',start:'top 85%'}});

/* ---------- отзывы: «печатает…» ---------- */
$$('.rv-m').forEach(m=>{const d=m.querySelector('.dots'),body=[m.querySelector('p'),m.querySelector('.who')];
  gsap.set(body,{opacity:0});
  gsap.timeline({scrollTrigger:{trigger:m,start:'top 82%'}})
   .from(m,{scale:.4,opacity:0,transformOrigin:m.classList.contains('r')?'100% 100%':'0 100%',duration:.7,ease:'back.out(1.8)'})
   .to(d,{opacity:1,duration:.15},'<.1').to(d,{opacity:0,duration:.15},'+=.45')
   .to(body,{opacity:1,y:0,duration:.6,stagger:.1,ease:'expo.out'})});

/* ---------- запись ---------- */
gsap.from('.go-b',{y:120,rotate:2,duration:1.4,ease:'expo.out',scrollTrigger:{trigger:'.go-b',start:'top 88%'}});

/* ---------- подвал: буквы меняют азбуку ---------- */
const fb=new SplitText('#ftb',{type:'chars'});
gsap.from(fb.chars,{yPercent:100,opacity:0,duration:1.1,stagger:.05,ease:'back.out(1.6)',scrollTrigger:{trigger:'.ft',start:'top 92%'}});
fb.chars.forEach((c,i)=>c.addEventListener('mouseenter',()=>{const lat=c.textContent===CY[i];
  gsap.to(c,{rotateX:90,duration:.18,ease:'power2.in',onComplete:()=>{c.textContent=lat?LA[i]:CY[i];gsap.to(c,{rotateX:0,duration:.4,ease:'back.out(2)'})}})}));
});
})();
