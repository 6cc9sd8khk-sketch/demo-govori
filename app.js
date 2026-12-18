{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* кириллица → латиница (сербская, 1 буква = 1 звук) */
const L={'А':'A','Б':'B','В':'V','Г':'G','Д':'D','Ђ':'Đ','Е':'E','Ж':'Ž','З':'Z','И':'I','Ј':'J','К':'K','Л':'L','Љ':'Lj','М':'M','Н':'N','Њ':'Nj','О':'O','П':'P','Р':'R','С':'S','Т':'T','Ћ':'Ć','У':'U','Ф':'F','Х':'H','Ц':'C','Ч':'Č','Џ':'Dž','Ш':'Š'};
const isUp=c=>c!==c.toLowerCase();
const lat=s=>[...s].map((ch,i,a)=>{const r=L[ch.toUpperCase()];if(r===undefined)return ch;if(!isUp(ch))return r.toLowerCase();
  if(r.length>1&&a[i+1]&&isUp(a[i+1]))return r.toUpperCase();return r}).join('');

let AB='c';try{AB=localStorage.getItem('govori-ab')||'c'}catch(e){}
const T=s=>AB==='c'?s:lat(s);
const sr=(c,cls='',t='')=>`<span class="sr${cls?' '+cls:''}" lang="sr" data-c="${esc(c)}"${t?` data-t="${esc(t)}"`:''}>${esc(T(c))}</span>`;

/* голос: только если в браузере есть сербский/хорватский/боснийский */
let V=null;
const pickV=()=>{const vs=speechSynthesis.getVoices();V=vs.find(v=>/^sr/i.test(v.lang))||vs.find(v=>/^(hr|bs)/i.test(v.lang))||null};
if('speechSynthesis' in window){pickV();speechSynthesis.addEventListener?.('voiceschanged',pickV)}
const say=c=>{if(!V)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(/^sr/i.test(V.lang)?c:lat(c));u.voice=V;u.lang=V.lang;u.rate=.88;speechSynthesis.speak(u)}catch(e){}};

/* плашки логотипа */
const tiles=$('#tiles'),R=[-3,2.2,-1.4,3,-2.4,1.6,4];
tiles.innerHTML=[...'ГОВОРИ!'].map((c,i)=>{const l=lat(c);return `<button class="tl" type="button" style="--r:${R[i]}deg;--i:${i}" aria-label="${c==='!'?'Восклицательный знак':'Буква '+c+', латиницей '+l}"><span class="in"><span class="f" aria-hidden="true">${c}</span><span class="k${l.length>1?' two':''}" aria-hidden="true">${l}</span></span></button>`}).join('');
const TL=$$('.tl');
const tilesTo=(b,anim)=>TL.forEach((t,i)=>setTimeout(()=>t.classList.toggle('b',b),anim&&!RM?i*75:0));
TL.forEach(t=>t.addEventListener('click',()=>t.classList.toggle('b')));

/* переключить весь сайт */
const msg=$('#fm'),MSG='Здраво! Желим да научим српски.';let msgEdited=false;
function paint(anim){
  document.body.dataset.ab=AB;
  $('#ab').setAttribute('aria-checked',String(AB==='l'));
  const vh=innerHeight;let k=0;
  $$('.sr').forEach(el=>{const t=T(el.dataset.c);if(el.textContent===t)return;const r=el.getBoundingClientRect();
    if(!anim||RM||r.bottom<0||r.top>vh){el.textContent=t;return}
    const d=Math.min(k++*16,520);setTimeout(()=>{el.classList.add('fl');setTimeout(()=>{el.textContent=t;el.classList.remove('fl')},130)},d)});
  tilesTo(AB==='l',anim);
  if(!msgEdited)msg.value=T(MSG);
  hideTip();
}
const flip=()=>{AB=AB==='c'?'l':'c';try{localStorage.setItem('govori-ab',AB)}catch(e){}paint(true)};
$('#ab').addEventListener('click',flip);
$$('[data-flip]').forEach(b=>b.addEventListener('click',flip));
msg.addEventListener('input',()=>{msgEdited=true});

/* подсказка-перевод по нажатию на сербское слово */
const tip=document.createElement('div');tip.className='tip';tip.setAttribute('role','status');document.body.append(tip);
function hideTip(){tip.classList.remove('on')}
function showTip(el){
  const r=el.getBoundingClientRect();
  tip.innerHTML=`<b>${sr(el.dataset.c)}</b>${esc(el.dataset.t)}${V?'<em>звучит по-сербски</em>':''}`;
  const x=Math.min(Math.max(r.left+r.width/2,140),innerWidth-140);
  tip.style.left=x+'px';tip.style.top=(r.top+scrollY)+'px';tip.classList.add('on');say(el.dataset.c);
}
document.addEventListener('click',e=>{const w=e.target.closest('.w,[data-say]');if(w&&w.dataset.t){showTip(w)}else if(!e.target.closest('.tip'))hideTip()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideTip()});
addEventListener('scroll',hideTip,{passive:true});
$$('.w').forEach(w=>{w.tabIndex=0;w.setAttribute('role','button');w.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showTip(w)}})});

/* урок в пекарне */
const D=[['p','Добар дан! Изволите?','Добрый день! Что желаете?'],
 ['y','Један бурек са сиром, молим.','Один бурек с сыром, пожалуйста.',0],
 ['p','Може. Још нешто?','Хорошо. Что-нибудь ещё?'],
 ['y','И један јогурт. Колико кошта?','И один йогурт. Сколько с меня?',1],
 ['p','Триста динара.','Триста динаров.'],
 ['y','Изволите. Хвала!','Вот, пожалуйста. Спасибо!','t'],
 ['p','Пријатно!','Приятного аппетита!']];
const IT=[['Бурек са сиром','220,00'],['Јогурт','80,00']];
const chat=$('#chat'),rep=$('#reply'),rci=$('#rci'),rct=$('#rct');let step=0,run=0;
const wait=ms=>new Promise(r=>setTimeout(r,RM?0:ms));
const bubble=(w,c,t)=>{const m=document.createElement('div');m.className='msg '+w;
  m.innerHTML=(w==='p'?'<span class="who">Мира, пекарня</span>':'')+sr(c)+`<small>${esc(t)}</small>`;chat.append(m)};
function print(it){
  if(it==='t'){rct.hidden=false;return}
  rci.querySelector('.empty')?.remove();
  const p=document.createElement('p');p.className='row new';p.innerHTML=sr(IT[it][0])+`<span>${IT[it][1]}</span>`;rci.append(p);
}
async function baker(id){
  const ty=document.createElement('div');ty.className='msg p typing';ty.innerHTML='<i></i><i></i><i></i>';chat.append(ty);
  await wait(850);ty.remove();if(id!==run)return;
  const [,c,t]=D[step];bubble('p',c,t);step++;offer(id);
}
function offer(id){
  rep.innerHTML='';
  if(step>=D.length){rep.innerHTML='<p class="done">Готово: вы купили бурек по-сербски. На первом уроке будет так же, только про вашу жизнь.</p><button class="btn ghost sm" type="button" id="re">Ещё раз</button>';$('#re').addEventListener('click',reset);return}
  const [w,c,t,it]=D[step];
  if(w==='p'){baker(id);return}
  rep.innerHTML=`<button class="chip" type="button"><span class="lab">Ответить</span>${sr(c)}<small>${esc(t)}</small></button>`;
  rep.querySelector('.chip').addEventListener('click',async()=>{rep.innerHTML='';bubble('y',c,t);step++;if(it!==undefined)print(it);await wait(350);if(id===run)offer(id)});
}
function reset(){run++;step=0;chat.innerHTML='';rci.innerHTML='<p class="row empty">…</p>';rct.hidden=true;offer(run)}
new IntersectionObserver((en,o)=>{if(en[0].isIntersecting){o.disconnect();reset()}},{threshold:.35}).observe($('#urok .scene'));

/* ложные друзья */
const LZ=[['вредан','вредный','трудолюбивый'],['стан','стан, фигура','квартира'],['сто','число 100','стол'],['позориште','позорище','театр'],
 ['недеља','неделя','воскресенье'],['кућа','куча','дом'],['горе','горе, беда','наверху'],['ружа','ружьё','роза']];
$('#lz').innerHTML=LZ.map(([c,g,r])=>`<li><button class="lzc" type="button" aria-pressed="false"><span class="wd">${sr(c)}</span><span class="lab">Кажется</span><span class="g">${esc(g)}</span><span class="r"><span class="lab">На деле</span><b>${esc(r)}</b></span><span class="q">нажмите, чтобы проверить</span></button></li>`).join('');
$('#lz').addEventListener('click',e=>{const b=e.target.closest('.lzc');if(!b)return;const on=b.classList.toggle('on');b.setAttribute('aria-pressed',String(on));if(on)say(b.querySelector('.sr').dataset.c)});

/* подписи на фото Белграда */
const PN=[['Дунав','Дунай',46,72,34],['Велико ратно острво','Большой военный остров',70,59,44],['Нови Београд','Новый Белград',17,53,40],['аутобус','автобус',55,93,46],['брод','корабль, здесь — плавучий ресторан',36,64,90]];
$('#pins').innerHTML=PN.map(([c,t,x,y,h])=>`<li class="pin" style="--x:${x}%;--y:${y}%;--h:${h}px"><button type="button" class="w-pin" data-say data-c="${esc(c)}" data-t="${esc(t)}">${sr(c)}</button><i></i></li>`).join('');

/* тест уровня */
const Q=[['Как сказать «спасибо»?',['Молим','Хвала','Извините'],1],
 ['Что вставить: «Ја ___ у Београду»?',['живим','живиш','живе'],0],
 ['«Колико кошта?» — это…',['Который час?','Сколько стоит?','Где это?'],1,1],
 ['Какой падеж в «Идем у продавницу»?',['именительный','винительный','дательный'],1,1]];
const LV=[['A0','Начинаем с нуля — и это нормально. Группы A1 стартуют каждый месяц, первый урок бесплатный.'],
 ['A1','Основа есть. Дальше — разговорная практика: группа A1+ или индивидуальные уроки.'],
 ['A2','Вы уже говорите. Следующий шаг — B1 и подготовка к экзамену.']];
const qb=$('#qbox'),qd=$$('#qd li');let qi=0,sc=0;
const wrapSr=s=>esc(s).replace(/«([^»]+)»/g,(m,x)=>/[а-яё]/i.test(x)&&/[јћђљњџ]|Ја|Колико|Идем/.test(x)?'«'+sr(x)+'»':m);
function drawQ(){
  qd.forEach((d,i)=>d.classList.toggle('on',i<=qi));
  const [q,a,,ru]=Q[qi];
  qb.innerHTML=`<p class="qn">Вопрос ${qi+1} из ${Q.length}</p><p class="qq">${wrapSr(q)}</p><div class="qa">${a.map((x,i)=>`<button type="button" data-i="${i}">${ru?esc(x):sr(x)}</button>`).join('')}</div>`;
}
qb.addEventListener('click',e=>{
  const b=e.target.closest('.qa button');
  if(b){if(qb.dataset.lock)return;qb.dataset.lock=1;const ok=+b.dataset.i===Q[qi][2];if(ok)sc++;b.classList.add(ok?'right':'wrong');
    if(!ok)qb.querySelector(`[data-i="${Q[qi][2]}"]`).classList.add('right');
    setTimeout(()=>{delete qb.dataset.lock;qi++;qi<Q.length?drawQ():result()},RM?150:750);return}
  if(e.target.closest('#qagain')){qi=0;sc=0;drawQ()}
});
function result(){
  const [lv,t]=LV[sc<2?0:sc<4?1:2];
  qb.innerHTML=`<div class="res"><p class="qn">Ваш уровень</p><p class="lv">${lv}</p><p>${t}</p><a class="btn" href="#pisi">Записаться на пробный урок</a><button class="again" type="button" id="qagain">Пройти ещё раз</button></div>`;
}
drawQ();

/* цены */
const PL={i:[['Первый урок','30 минут',0,['Знакомимся и определяем уровень','План под вашу цель']],
 ['Урок','60 минут',22,['Программа под вашу задачу','Домашка в Telegram']],
 ['Месяц','4 урока',80,['Дешевле на 8 € чем поштучно','Разбор ошибок голосом','Разговорный клуб']],
 ['Экзамен B1','12 уроков',290,['Пробные тесты','Устная часть с носителем']]],
 g:[['Пробное занятие','90 минут',0,['Знакомство с группой','Без обязательств']],
 ['Месяц','8 занятий по 90 минут',60,['Группа до 6 человек','Вечером в будни или в субботу','Разговорный клуб']],
 ['Интенсив','12 недель',150,['С A1 до A2','Сертификат курса']]]};
let PM='i';
function drawP(){
  $('#plans').innerHTML=PL[PM].map(([n,s,p,l])=>`<article class="pl"><h3>${n}<small>${s}</small></h3><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul><p class="p">${p?p+' €':'бесплатно'}</p><a class="btn sm${p?' ghost':''}" href="#pisi" data-f="${PM==='i'?(n==='Экзамен B1'?2:0):1}">Выбрать</a></article>`).join('');
}
$$('.tabs button').forEach(b=>b.addEventListener('click',()=>{PM=b.dataset.m;$$('.tabs button').forEach(x=>x.setAttribute('aria-selected',String(x===b)));drawP()}));
$('#plans').addEventListener('click',e=>{const a=e.target.closest('[data-f]');if(a)setFmt(+a.dataset.f)});
drawP();

/* заявка */
const chips=$$('#fmt button');
const setFmt=i=>chips.forEach((c,k)=>c.setAttribute('aria-checked',String(k===i)));
chips.forEach((c,i)=>c.addEventListener('click',()=>setFmt(i)));
$('#form').addEventListener('submit',e=>{
  e.preventDefault();const n=$('#fn').value.trim(),c=$('#fc').value.trim();
  $('#ferr').hidden=!!(n&&c);if(!n||!c){(!n?$('#fn'):$('#fc')).focus();return}
  const f=chips.find(x=>x.getAttribute('aria-checked')==='true').textContent;
  $('#form').hidden=true;const ok=$('#ok');ok.hidden=false;
  ok.innerHTML=`<p class="big">${sr('Хвала')}, ${esc(n)}!</p><p>Заявка у нас: ${esc(f.toLowerCase())}. Напишем вам сегодня, чтобы выбрать время первого урока.</p>`;
  ok.focus();
});

/* первый показ: плашки падают, переворачиваются и возвращаются — подсказка, что так можно */
paint(false);
if(!RM&&AB==='c')setTimeout(()=>{tilesTo(true,true);setTimeout(()=>tilesTo(false,true),1500)},1300);
}
