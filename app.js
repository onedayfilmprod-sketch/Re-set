const KEY='reset.v1',H=432e5,$=i=>document.getElementById(i);
const fresh=()=>({nick:'Игрок',xp:0,hist:[],imp:[],good:[],fx:{},got:{},reports:{},timer:null});
let S=fresh(),locked=false;
try{const raw=localStorage.getItem(KEY);if(raw)S={...S,...JSON.parse(raw)}}catch(e){locked=true;alert('Не удалось прочитать данные. Запись отключена, чтобы их не затереть.')}
const save=()=>{if(locked)return;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){alert('Не удалось сохранить: нет места')}};
navigator.storage?.persist?.();
const esc=s=>String(s).replace(/[&<>"]/g,c=>`&#${c.charCodeAt(0)};`),rnd=a=>a[Math.random()*a.length|0];
const key=t=>{const d=new Date(t);return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-')};
const num=k=>{const[y,m,d]=k.split('-');return Date.UTC(y,m-1,d)/864e5};
const need=l=>4+Math.ceil(l/4),base=l=>{let s=0;for(let i=1;i<l;i++)s+=need(i);return s},level=x=>{let l=1;while(l<100&&x>=base(l+1))l++;return l},isPos=e=>e.type=='res'||e.type=='good';
const today=()=>{const k=key(Date.now()),a=S.hist.filter(e=>e.k==k);return{k,p:a.filter(e=>!isPos(e)).length,d:a.filter(isPos).length}};
const longest=ds=>{let m=0,c=0,p;for(const n of ds){c=n===p+1?c+1:1;p=n;m=Math.max(m,c)}return m};
const posDays=a=>[...new Set(a.filter(isPos).map(e=>num(e.k)))].sort((a,b)=>a-b);
function streak(){const s=new Set(posDays(S.hist));let n=num(key(Date.now())),c=0;if(!s.has(n))n--;while(s.has(n--))c++;return c}

function act(type,name,t=Date.now()){
 const pos=type=='res'||type=='good',old=level(S.xp);
 let d={res:1,good:2,fail:-1,post:-3}[type];if(!pos&&S.fx.d2>t)d*=2;
 const nx=Math.max(0,S.xp+d),k=key(t);d=nx-S.xp;S.xp=nx;
 S.hist.push({t,k,type,name,d});
 const c=S.hist.filter(e=>e.k==k&&isPos(e)==pos).length;
 for(const[id,n]of pos?[['b1',3],['b2',5]]:[['d1',3],['d2',5]])
  if(c>=n&&!S.got[k+id]){S.got[k+id]=1;setTimeout(()=>$('fx').animate?.([{transform:'scale(1.15)'},{transform:'scale(1)'}],600));S.fx[id]=t+H;if(id=='b2')S.fx.nick=rnd(NICKS)}
 save();render(d);
 toast(pos?`😎 +1 чувак, +${d} XP`:`💩 +1 какашка, ${d} XP`,!pos);
 const l=level(S.xp);
 if(l>old)over(`<div style="font-size:64px">⬆️</div><h2 class="flash" style="font-size:52px">LEVEL UP</h2><p>Уровень ${l}</p><h2>${TITLES[l-1]}</h2><button onclick="closeOver()">Забрать</button>`);
}
let tt;function toast(m,bad){const e=$('toast');e.textContent=m;e.className=bad?'bad':'';e.style.display='block';clearTimeout(tt);tt=setTimeout(()=>e.style.display='none',2200)}
function over(h){const o=$('over');o.innerHTML=h;o.style.display='flex'}
function closeOver(){$('over').style.display='none'}
function sheet(title,body){const s=$('sheet');s.innerHTML=`<div class="row"><h2>${title}</h2><button style="width:auto" onclick="closeSheet()">Закрыть</button></div>${body}`;s.style.display='block'}
function closeSheet(){$('sheet').style.display='none'}

let shown=S.xp,raf;
function render(delta){
 const now=Date.now(),f=S.fx,t=today(),l=level(S.xp),n=$('nick');
 n.textContent=f.d1>now?'ЛОХ':f.b2>now?f.nick:S.nick;n.className='cond '+(f.d1>now?'lox':f.b2>now?'pos':'');
 $('lvl').textContent=TITLES[l-1];
 const got=S.xp-base(l);$('badge').textContent=l;$('prog').style.width=(l==100?100:got/need(l)*100)+'%';
 $('next').textContent=l==100?'Максимальный уровень':`До следующего уровня ${need(l)-got} XP`;
 $('fx').innerHTML=[['d1','🤡 ЛОХ','d'],['d2','💀 Штрафы ×2','d'],['b1','🔥 В огне','b'],['b2','👑 Прозвище','b']].filter(x=>f[x[0]]>now).map(([id,label,c])=>{
  const s=Math.ceil((f[id]-now)/1000);return`<span class="fx ${c}" style="animation:none">${label} ${s/3600|0}:${String(s/60%60|0).padStart(2,'0')}:${String(s%60).padStart(2,'0')}</span>`}).join('');
 $('days').innerHTML=[['Какашки 💩',t.p,'r'],['Чуваки 😎',t.d,'ok']].map(([n,c,col])=>`<div class="stat"><span class="s">${n}</span><b>${c}</b><div class="seg" style="color:var(--${col})">${[0,1,2,3,4].map(x=>`<i class="${x<c?'on':''}"></i>`).join('')}</div></div>`).join('');
 $('streak').innerHTML=`<b>🔥 Дней подряд: ${streak()}</b><span class="s">Рекорд: ${longest(posDays(S.hist))}</span>`;
 const d=new Date();$('mbtn').disabled=d.getMonth()==new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getMonth();
 const x=$('xp');
 if(delta!==undefined){cancelAnimationFrame(raf);const a=shown,s=performance.now();x.className='cond';void x.offsetWidth;x.className='cond '+(delta<0?'red':'flash');
  const step=p=>{const q=Math.max(0,Math.min(1,(p-s)/500));shown=Math.round(a+(S.xp-a)*q);x.textContent=shown+' XP';if(q<1)raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
 else{x.textContent=shown+' XP'}
}

const kind=m=>m=='good'?'good':'imp',icon=(k,n)=>svg(S.ic?.[k+':'+n]||(k=='good'?'check':'zap'));
function pick(mode){
 const k=kind(mode),list=S[k];
 sheet({imp:'Что накрывает?',good:'Что сделал?',post:'Чему поддался?'}[mode],list.length?`<div class="tiles">${list.map((x,i)=>`<button onclick="chose('${mode}',${i})">${icon(k,x)}<span>${esc(x)}</span></button>`).join('')}</div>`:`<p>Список пуст. Добавь первый пункт.</p><br><button onclick="lists('${k}')">Открыть списки</button>`);
}
function chose(mode,i){
 closeSheet();const name=S[mode=='good'?'good':'imp'][i];
 if(mode!='imp')return act(mode,name);
 S.timer={name,end:Date.now()+20000};save();showTimer();
}
function showTimer(){over(`<h2>${esc(S.timer.name)}</h2><div id="num" class="cond"></div><br><button onclick="cancelTimer()">ОТМЕНА</button>`);tick()}
function cancelTimer(){const T=S.timer;if(!T)return;S.timer=null;closeOver();Date.now()<T.end?act('res',T.name):act('fail',T.name,T.end)}
function tick(){
 const T=S.timer;
 if(T){const left=T.end-Date.now();if(left<=0){S.timer=null;closeOver();act('fail',T.name,T.end)}else if($('num'))$('num').textContent=Math.ceil(left/1000)}
 render();
}

function histView(){
 const lab={res:'Переборол',good:'Полезное',fail:'Поддался',post:'Срыв постфактум'};
 sheet('История',S.hist.length?[...S.hist].sort((a,b)=>b.t-a.t).map(e=>`<div class="item row"><span class="ico">${icon(kind(e.type=='good'?'good':'imp'),e.name)}</span><div><b>${esc(e.name)}</b><div class="s">${lab[e.type]}, ${new Date(e.t).toLocaleString('ru',{dateStyle:'short',timeStyle:'short'})}</div></div><b style="color:var(--${isPos(e)?'ok':'r'});white-space:nowrap">${e.d>0?'+':''}${e.d} XP ${isPos(e)?'😎':'💩'}</b></div>`).join(''):'<p>Пока пусто. Первое действие появится здесь.</p>');
}
let tab='imp',sel='zap';
const picker=()=>`<div class="picker">${PACK.map(n=>`<button aria-label="${n}" class="${n==sel?'on':''}" onclick="choose(this,'${n}')">${svg(n)}</button>`).join('')}</div>`;
function choose(b,n){sel=n;b.parentNode.querySelector('.on')?.classList.remove('on');b.classList.add('on')}
const setIcon=(k,n)=>{(S.ic??={})[k+':'+n]=sel};
function lists(k=tab){
 if(k!=tab||!ICONS[sel])sel=k=='good'?'check':'zap';tab=k;
 sheet('Мои списки',`<div class="tabs">${[['imp','Импульсы'],['good','Полезное']].map(([x,t])=>`<button class="${x==k?'on':''}" onclick="lists('${x}')">${t}</button>`).join('')}</div><div class="add"><input id="in" placeholder="${k=='imp'?'Новый импульс':'Новое полезное дело'}" enterkeyhint="done" onkeydown="if(event.key=='Enter')add()"><button aria-label="Добавить" onclick="add()">${svg('plus')}</button></div>${picker()}${S[k].map((x,i)=>`<div class="item row"><span class="ico">${icon(k,x)}</span><span>${esc(x)}</span><button aria-label="Изменить" onclick="edit('${k}',${i})">${svg('pencil')}</button><button aria-label="Удалить" onclick="del('${k}',${i})">${svg('trash-2')}</button></div>`).join('')||'<p class="s">Пока пусто. Впиши название, выбери иконку и нажми +</p>'}`);
}
function add(){const v=$('in').value.trim();if(!v)return $('in').focus();S[tab].push(v);setIcon(tab,v);save();lists();toast('Добавлено')}
function edit(k,i){const x=S[k][i];tab=k;sel=S.ic?.[k+':'+x]||(k=='good'?'check':'zap');sheet('Изменить',`<input id="en" value="${esc(x)}"><br><br>${picker()}<button onclick="saveEdit('${k}',${i})">Сохранить</button>`)}
function saveEdit(k,i){const v=$('en').value.trim();if(v){S[k][i]=v;setIcon(k,v);save();lists(k)}}
function del(k,i){if(confirm('Удалить «'+S[k][i]+'»? История останется.')){S[k].splice(i,1);save();lists(k)}}

function build(m){
 const a=S.hist.filter(e=>e.k.startsWith(m)),c=t=>a.filter(e=>e.type==t),sum=s=>a.reduce((n,e)=>n+(e.d*s>0?e.d:0),0);
 const top=t=>{const o={};t.forEach(e=>o[e.name]=(o[e.name]||0)+1);return Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,5)};
 const pos=a.filter(isPos).length,ratio=pos/(a.length||1),up=sum(1),down=sum(-1);
 const grade=ratio>=.7&&up+down>=0?'good':ratio>=.45?'mid':'bad',old=S.reports[m];
 return{res:c('res').length,fail:c('fail').length+c('post').length,good:c('good').length,poop:a.length-pos,dude:pos,up,down,max:longest(posDays(a)),cur:streak(),
  tf:top(a.filter(e=>!isPos(e))),tr:top(c('res')),tg:top(c('good')),grade,verdict:old?.grade==grade?old.verdict:rnd(VERDICTS[grade].split('|'))};
}
function archive(){const cur=key(Date.now()).slice(0,7);for(const e of S.hist){const m=e.k.slice(0,7);if(m<cur&&!S.reports[m])S.reports[m]=build(m)}save()}
function monthNow(){const m=key(Date.now()).slice(0,7);S.reports[m]=build(m);save();report(m)}
function report(m){
 const r=S.reports[m],row=(a,b)=>`<div class="item row"><span>${a}</span><b>${b}</b></div>`,top=(t,a)=>`<br><h2>${t}</h2>${a.map(([n,c])=>row(esc(n),c)).join('')||'<p class="s">Нет</p>'}`;
 sheet('Итоги '+m.split('-').reverse().join('.'),row('Переборол импульсов',r.res)+row('Срывов',r.fail)+row('Полезных действий',r.good)+row('Какашек 💩',r.poop)+row('Чуваков 😎',r.dude)+row('XP заработано',r.up)+row('XP потеряно',-r.down)+row('Баланс XP',r.up+r.down)+row('Макс. серия за месяц',r.max)+row('Текущая серия',r.cur)+top('Провоцировали срывы',r.tf)+top('Удалось перебороть',r.tr)+top('Чаще всего делал',r.tg)+`<br><h2>Вердикт</h2><p style="font-size:20px">${r.verdict}</p>`);
}
function settings(){
 sheet('Настройки',`<input id="nn" maxlength="20" value="${esc(S.nick)}"><button onclick="rename()">Сохранить никнейм</button><br><br><h2>Прошлые месяцы</h2><div class="stack">${Object.keys(S.reports).sort().reverse().map(m=>`<button onclick="report('${m}')">${m.split('-').reverse().join('.')}</button>`).join('')||'<p class="s">Отчётов пока нет</p>'}</div><br><button style="color:var(--r);border-color:var(--r)" onclick="reset()">Сбросить статистику и прогресс</button>`);
}
function rename(){const v=$('nn').value.trim();if(v){S.nick=v;save();render();closeSheet()}}
function reset(){if(confirm('Стереть XP, историю, серии и отчёты? Вернуть будет нельзя.')){const{nick,imp,good}=S;S={...fresh(),nick,imp,good};shown=0;save();render();closeSheet()}}

document.querySelectorAll('[data-i]').forEach(e=>e.innerHTML=svg(e.dataset.i));
archive();render();if(S.timer){if(S.timer.end>Date.now())showTimer();else tick()}
setInterval(tick,250);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){archive();tick()}});
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
