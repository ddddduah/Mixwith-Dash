/* The Board의 위젯 18종. 위젯마다 모양(faces), 따로 바꿀 수 있는 부분(parts), 옵션(opts)이 있습니다. 한국어로 바꾼 사본입니다. */
(() => {
const {h,sv,mark,setLv,F,DAY,HR,MIN,OFF,lvOf,CAP,p2,dWhen,left,bigLeft,shortLeft,mid,wkStart,D,gate,empty,icon,btn,clamp,uid,ymd,parseYmd,SEM_END,safeUrl,reduced,countUp,later}=TB;
const def=TB.def;
const F1=(id,name,set)=>({id:id,name:name,set:set||{face:id}});
const LOOK=(k,label,choices)=>({k:k,label:label,type:'look',choices:choices});
const SEG=(k,label,choices)=>({k:k,label:label,type:'seg',choices:choices});
const TOG=(k,label)=>({k:k,label:label,type:'toggle'});

/* ---------- shared pieces ---------- */
const targetChoices=()=>{const up=D.up()||[];const a=[['next','가장 가까운 일정'],['cw','다음 캠페인']];if(up.some((u)=>u.kind==='촬영'))a.push(['exam','다음 촬영']);Array.from(new Set(up.map((u)=>u.code))).forEach((c)=>a.push(['mod:'+c,c+' 다음 일정']));up.forEach((u)=>a.push(['id:'+u.id,u.code+' · '+u.title]));return a};
const moduleChoices=()=>(D.rows('modules')||[]).map((m)=>[m.code,m.code+' · '+m.module]);
const filterChoices=()=>{const a=[['all','전체'],['cw','캠페인만']];Array.from(new Set((D.up()||[]).map((u)=>u.code))).forEach((c)=>a.push(['mod:'+c,c+'만']));return a};
const SRC={k:'src',label:'기준 일정',type:'select',choices:targetChoices};
const TONE=SEG('tone','색',[['urgency','급한 정도'],['accent','포인트 색']]);

const dial=(face)=>{
const el=h('div','dial dial-'+face);el.setAttribute('role','img');
if(face!=='none')el.appendChild(h('i','dial-g'));
const s=sv('svg',{viewBox:'0 0 148 148','aria-hidden':'true'},el);
const k=h('div','dial-k');const num=h('div','dn');const n=h('b',null,'');const u=h('span',null,'');num.append(n,u);k.appendChild(num);el.appendChild(k);
let set=()=>{};
const arc=(r,cls)=>{const C=2*Math.PI*r;const a=sv('circle',{class:'arc '+(cls||''),cx:74,cy:74,r:r,transform:'rotate(-90 74 74)','stroke-dasharray':'0 '+C},s);return (fr)=>a.setAttribute('stroke-dasharray',(C*clamp(fr,.015,1))+' '+C)};
const cap=(r)=>{const g=sv('g',{class:'dcapg'},s);g.style.transformBox='view-box';g.style.transformOrigin='74px 74px';sv('circle',{class:'dcap',cx:74,cy:74-r,r:5.4},g);sv('circle',{class:'dcap2',cx:74,cy:74-r,r:2.1},g);return (fr)=>{g.style.transform='rotate('+(clamp(fr,.015,1)*360)+'deg)'}};
if(face==='ring'){const a=arc(53),c=cap(53);set=(ms)=>{const f=ms/(14*DAY);a(f);c(f)}}
else if(face==='rings'){const a1=arc(57,'o'),a2=arc(49,'i');set=(ms)=>{a1(ms/(14*DAY));a2((ms%DAY)/DAY)}}
else if(face==='ticks'||face==='bezel'){const N=face==='bezel'?60:14;const ts=[];for(let i=0;i<N;i++){const g=(-90+i*360/N)*Math.PI/180;const maj=face==='bezel'&&i%5===0;const r1=face==='bezel'?(maj?46:51):47;ts.push(sv('line',{class:'dt'+(maj?' maj':''),x1:74+r1*Math.cos(g),y1:74+r1*Math.sin(g),x2:74+59*Math.cos(g),y2:74+59*Math.sin(g),style:'--i:'+i},s))}
set=(ms)=>{const lit=face==='bezel'?Math.ceil(clamp(ms/(14*DAY),.02,1)*60):Math.min(14,Math.ceil(ms<DAY?ms/DAY*14:ms/DAY));ts.forEach((t,i)=>{t.classList.toggle('lit',i<lit);t.classList.toggle('edge',i===lit-1)})}}
let first=true;
return {el:el,set:(ms,title)=>{const b=bigLeft(ms);if(first){first=false;later(()=>set(ms));countUp(n,b[0])}else{set(ms);if(n._ct!==b[0]){n._ct=b[0];n.textContent=b[0]}}u.textContent=b[1];el.setAttribute('aria-label',(title?title+'까지 ':'')+b[0]+b[1])}}};

const digits=(style)=>{
const el=h('div','dg dg-'+style);el.setAttribute('aria-hidden','true');const v={};
const units=style==='inline'?[['d','일'],['h','시간'],['m','분'],['s','초']]:[['d','일'],['h','시간'],['m','분'],['s','초']];
units.forEach((x)=>{const t=h(style==='inline'?'span':'div','du');const b=h('b',null,'00');t.append(b,h('span',style==='inline'?null:'dl',x[1]));if(style!=='inline')t.appendChild(h('span','ds',x[1]));el.appendChild(t);v[x[0]]=b});
return {el:el,set:(ms)=>{const L=left(ms);['d','h','m','s'].forEach((k)=>{const s=k==='d'&&style==='inline'?String(L.d):p2(L[k]);if(v[k].textContent!==s){v[k].textContent=s;if(style==='flip'&&!reduced()){v[k].classList.remove('go');void v[k].offsetWidth;v[k].classList.add('go')}}})}}};

const dTile=(d)=>{const t=h('div','dtile');t.appendChild(h('span',null,F.wd.format(d)));t.appendChild(h('b',null,F.d.format(d)));t.appendChild(h('span',null,F.m.format(d)));return t};
const mkCd=(due)=>{const c=h('div','cd');c.setAttribute('data-due',String(due));c.append(h('b','cdn',''),h('span','cdu',''),h('span','cds',''));return c};
/* Lists never scroll inside a widget: drop what doesn't fit and say how many are left. */
/* Lists that run out of room drop their last items and end with "+N more". If one item is still too big,
   squeeze hides its least important pieces (selectors, in order) until it fits. */
const fitItems=(box,sel,groupSel,squeeze)=>{const run=()=>{if(!box.isConnected||!box.clientHeight)return;box.querySelectorAll(':scope .fit-more').forEach((e)=>e.remove());let n=0;const over=()=>box.scrollHeight>box.clientHeight+1||box.scrollWidth>box.clientWidth+1;const tight=()=>{(squeeze||[]).some((q)=>{if(!over())return true;box.querySelectorAll(q).forEach((e)=>{e.style.display='none'});return false})};const drop=()=>{const it=box.querySelectorAll(sel);if(it.length<2)return false;const last=it[it.length-1];const g=groupSel?last.closest(groupSel):null;last.remove();n++;if(g&&!g.querySelector(sel))g.remove();return true};
while(over()&&drop()){}if(!n){tight();return}const m=h('p','fit-more','외 '+n+'개');box.appendChild(m);while(over()&&drop())m.textContent='외 '+n+'개';tight()};requestAnimationFrame(run)};
/* A single widget that is too small for everything hides its least important pieces, in order, until it fits. */
const fitHide=(box,steps)=>{requestAnimationFrame(()=>{if(!box.isConnected||!box.clientHeight)return;const over=()=>box.scrollHeight>box.clientHeight+1||box.scrollWidth>box.clientWidth+1;steps.some((q)=>{if(!over())return true;box.querySelectorAll(q).forEach((e)=>{e.style.display='none'});return false})})};
const paintCd=(root,now)=>{root.querySelectorAll('.cd[data-due]').forEach((e)=>{const ms=Number(e.getAttribute('data-due'))-now;setLv(e,lvOf(Math.max(ms,0)));const n=e.querySelector('.cdn'),u=e.querySelector('.cdu'),s=e.querySelector('.cds');if(ms<=0){n.textContent='0';u.textContent='시작';s.textContent='';return}const L=left(ms);if(ms>=DAY){n.textContent=String(L.d);u.textContent='일 남음';s.textContent=L.h+'시간 '+L.m+'분'}else{n.textContent=String(L.h);u.textContent='시간 남음';s.textContent=L.m+'분 '+L.s+'초'}});root.querySelectorAll('[data-left]').forEach((e)=>{const ms=Number(e.getAttribute('data-left'))-now;setLv(e,lvOf(Math.max(ms,0)));e.textContent=ms<=0?'시작':(ms>=DAY?Math.floor(ms/DAY)+(e.hasAttribute('data-long')?'일 남음':'일'):Math.max(1,Math.ceil(ms/HR))+'시간')})};
const pctLine=(r,cls)=>{const w=h('div',cls||'wt');const trk=h('span','trk');const fill=h('i');fill.style.width=r.module_pct+'%';trk.appendChild(fill);w.appendChild(trk);const lb=h('span');lb.appendChild(mark(h('b',null,String(r.module_pct)),'upcoming','module_pct','id='+r.id));lb.appendChild(document.createTextNode('% 준비됨'));w.appendChild(lb);return w};
const rich=(r,opt)=>{const w=h('div','ir');const d=new Date(r.due);w.appendChild(dTile(d));const what=h('div','what');const top=h('small');top.appendChild(h('span','code',r.code));top.appendChild(document.createTextNode(' · '+F.t.format(d)+(r.kind&&r.kind!=='캠페인'?' · '+r.kind:'')+(r.scope?' · '+r.scope:'')));what.appendChild(top);what.appendChild(mark(h('strong',null,r.title),'upcoming','title','id='+r.id));if(r.module_pct!=null)what.appendChild(pctLine(r));if(r.note&&!(opt&&opt.nonote))what.appendChild(h('small','note',r.note));w.appendChild(what);w.appendChild(mkCd(Date.parse(r.due)));return w};
const label=(c,text)=>{if(text)c.appendChild(h('p','sublbl',text))};
const radial=(parent,size,fr,cls,sw,knob)=>{parent.appendChild(h('i','ringwell'));if(knob!==false){const kb=h('i','ringknob');kb.style.inset=((sw||9)+6)+'%';parent.appendChild(kb)}const s=sv('svg',{viewBox:'0 0 100 100',class:'rad '+(cls||''),'aria-hidden':'true'},parent);if(size)s.style.width=s.style.height=size;const r=50-(sw||9)/2-2,C=2*Math.PI*r;sv('circle',{class:'rt',cx:50,cy:50,r:r,'stroke-width':sw||9},s);const a=sv('circle',{class:'ra',cx:50,cy:50,r:r,'stroke-width':sw||9,transform:'rotate(-90 50 50)','stroke-dasharray':'0 '+C},s);const put=(f)=>a.setAttribute('stroke-dasharray',(C*clamp(f,0,1))+' '+C);let cur=fr,pending=true;later(()=>{pending=false;put(cur)});const api=(f)=>{cur=f;if(!pending)put(f)};return api};

/* ---------- Next deadline: dial + details + clock, each restyled on its own ---------- */
def('next',{name:'다음 일정',cat:'일정',icon:'target',desc:'가장 가까운 일정을 다이얼과 시계로 보여 줍니다. 다이얼, 글, 시계를 따로따로 바꿀 수 있습니다.',w:7,h:3,min:[4,2],roomy:true,max:[12,5],
faces:[F1('side','다이얼 왼쪽'),F1('right','다이얼 오른쪽'),F1('stack','가운데'),F1('spread','넓게')],
parts:[{id:'dial',name:'다이얼',opts:[LOOK('dial','다이얼 모양',[['ticks','눈금'],['ring','링'],['bezel','베젤'],['rings','이중 링'],['none','없음']])]},
{id:'details',name:'글',opts:[LOOK('details','글 모양',[['full','전체'],['compact','간단히'],['big','큰 제목']])]},
{id:'digits',name:'시계',opts:[LOOK('digits','시계 모양',[['tiles','타일'],['flip','플립 카드'],['inline','한 줄'],['none','숨김']])]}],
opts:[SRC,TONE],o:{face:'side',dial:'ticks',details:'full',digits:'tiles',src:'next',tone:'urgency'},
render(c,w,ctx){
if(!gate(c,['upcoming']))return;const o=w.o,r=D.target(o.src);
const b=h('div','nx nx-f-'+(o.face||'side')+' nx-'+o.details+(o.dial==='none'?' nodial':'')+(o.tone==='accent'?' tone-acc':''));c.appendChild(b);
if(!r){b.appendChild(h('p','wmsg',o.src==='next'?'남은 일정이 없어요.':'이 기준으로 남은 일정이 없어요.'));return}
const due=Date.parse(r.due);let dl=null;
if(o.dial!=='none'){dl=dial(o.dial);dl.el.setAttribute('data-part','dial');b.appendChild(dl.el)}
const info=h('div','nx-info');const words=h('div','nx-words');words.setAttribute('data-part','details');
const cap=h('p','cap','');words.appendChild(cap);
words.appendChild(mark(h('h3','nx-t',r.title),'upcoming','title','id='+r.id));
const meta=h('p','nmeta');meta.appendChild(h('span','code',r.code));meta.appendChild(h('span',null,dWhen(r.due)));
if(r.module_pct!=null&&o.details!=='compact'){const s=h('span');s.appendChild(mark(h('span',null,String(r.module_pct)),'upcoming','module_pct','id='+r.id));s.appendChild(document.createTextNode('% 준비됨'));meta.appendChild(s)}
words.appendChild(meta);info.appendChild(words);
let dg=null;if(o.digits!=='none'){dg=digits(o.digits);dg.el.setAttribute('data-part','digits');info.appendChild(dg.el)}
b.appendChild(info);if(dg&&o.face==='spread')b.appendChild(dg.el);fitHide(b,['.nmeta','.dg','.cap']);
const tick=(now)=>{const ms=due-now;if(ms<=0){ctx.rerender();return}const L=lvOf(ms);setLv(b,L);cap.textContent=CAP[L];if(dl)dl.set(ms,r.title);if(dg)dg.set(ms)};
tick(ctx.now);return {tick:tick}}});

/* ---------- Countdown: one dial, many faces ---------- */
def('countdown',{name:'카운트다운',cat:'일정',icon:'timer',desc:'일정 하나까지 남은 시간만 크게 보여 줍니다.',w:3,h:3,min:[2,2],max:[8,5],
faces:[F1('ticks','눈금'),F1('ring','링'),F1('bezel','베젤'),F1('rings','이중 링'),F1('numeral','큰 숫자'),F1('flip','플립'),F1('bar','막대')],
opts:[SRC,TOG('title','일정 이름 보기'),TONE],o:{face:'ring',src:'next',title:true,tone:'urgency'},
render(c,w,ctx){
if(!gate(c,['upcoming']))return;const o=w.o,r=D.target(o.src);
const b=h('div','cdw cdw-'+o.face+(o.tone==='accent'?' tone-acc':''));c.appendChild(b);
if(!r){b.appendChild(h('p','wmsg','셀 일정이 없어요.'));return}
const due=Date.parse(r.due);let set;
const ttl=()=>{if(!o.title)return null;const t=h('div','cdw-t');t.appendChild(h('span','code',r.code));t.appendChild(mark(h('span','tt',r.title),'upcoming','title','id='+r.id));return t};
if(['ticks','ring','bezel','rings'].indexOf(o.face)>=0){const d=dial(o.face);b.appendChild(d.el);const t=ttl();if(t)b.appendChild(t);set=(ms)=>d.set(ms,r.title)}
else if(o.face==='numeral'){const n=h('b','big','');const u=h('span','unit','');const top=h('div','num');top.append(n,u);b.appendChild(top);const t=ttl();if(t)b.appendChild(t);const when=h('p','when',dWhen(r.due));b.appendChild(when);let fst=true;set=(ms)=>{const x=bigLeft(ms);if(fst){fst=false;countUp(n,x[0])}else if(n._ct!==x[0]){n._ct=x[0];n.textContent=x[0]}u.textContent=x[1]}}
else if(o.face==='flip'){const t=ttl();if(t)b.appendChild(t);const d=digits('flip');b.appendChild(d.el);set=(ms)=>d.set(ms)}
else{const t=ttl();if(t)b.appendChild(t);const n=h('p','bar-n');const nb=h('b');const nu=h('span');n.append(nb,nu);b.appendChild(n);const bar=h('div','pbar');const f=h('i');bar.appendChild(f);b.appendChild(bar);const sc=h('div','bar-sc');sc.append(h('span',null,'오늘'),h('span',null,'14일'));b.appendChild(sc);set=(ms)=>{const x=bigLeft(ms);nb.textContent=x[0];nu.textContent=x[1];f.style.width=(clamp(ms/(14*DAY),.03,1)*100)+'%'}}
const tick=(now)=>{const ms=due-now;if(ms<=0){ctx.rerender();return}setLv(b,lvOf(ms));set(ms)};tick(ctx.now);return {tick:tick}}});

/* ---------- Today ---------- */
const week=(style,now,ups)=>{const today0=mid(now),ws=wkStart(now);const wk=h('div','week wk-'+style);wk.setAttribute('data-part','week');wk.setAttribute('role','img');wk.setAttribute('aria-label','이번 주 월요일부터 일요일. 표시가 있으면 일정이 있는 날입니다.');
['월','화','수','목','금','토','일'].forEach((ch,i)=>{const t=ws+i*DAY;const cell=h('div','wd');if(t===today0)cell.classList.add('me');if(t<today0)cell.classList.add('past');const hit=ups.filter((u)=>mid(Date.parse(u.due))===t);cell.appendChild(h('span',null,ch));cell.appendChild(h('b',null,F.d.format(new Date(t+12*HR))));const l=h('i');if(hit.length){setLv(l,lvOf(Date.parse(hit[0].due)-now));cell.classList.add('has')}cell.appendChild(l);wk.appendChild(cell)});return wk};
const endLine=(ins)=>{const p=h('p','mut');p.appendChild(mark(h('b',null,String(ins.days_to_end)),'insights','days_to_end',0));p.appendChild(document.createTextNode('일 뒤 분기 마감, '+F.wdm.format(new Date(Date.parse(SEM_END)))));return p};
def('today',{name:'오늘',cat:'시간',icon:'sun',desc:'오늘 날짜와 이번 주를 한눈에 봅니다. 일정이 있는 날에 표시가 붙습니다.',w:5,h:3,min:[3,2],roomy:true,max:[12,4],live:true,
faces:[F1('classic','기본'),F1('page','달력 한 장'),F1('big','큰 날짜'),F1('strip','주간 계획')],
parts:[{id:'week',name:'주',on:['classic','page','big'],opts:[LOOK('week','주 모양',[['pills','알약'],['dots','점'],['none','숨김']])]}],
opts:[TOG('end','분기 마감까지 남은 날')],o:{face:'classic',week:'pills',end:true},
render(c,w,ctx){
if(!gate(c,['insights','upcoming']))return;const o=w.o,now=ctx.now,ins=D.ins(),ups=D.up()||[];const d=new Date(now);
const b=h('div','td td-'+o.face);c.appendChild(b);
if(o.face==='classic'){const top=h('div','td-top');top.appendChild(h('span','wdn',F.wdl.format(d)));top.appendChild(h('h2','tdate',F.dm.format(d)));if(o.end&&ins)top.appendChild(endLine(ins));b.appendChild(top);if(o.week!=='none')b.appendChild(week(o.week,now,ups));fitHide(b,['.td-top>p.mut','.week'])}
else if(o.face==='page'){const pg=h('div','pg');pg.appendChild(h('div','pg-h',F.y.format(d)+'년 '+F.ml.format(d)));const bd=h('div','pg-b');bd.appendChild(h('b',null,F.d.format(d)));bd.appendChild(h('span',null,F.wdl.format(d)));pg.appendChild(bd);b.appendChild(pg);const side=h('div','pg-side');const due=ups.filter((u)=>mid(Date.parse(u.due))===mid(now));side.appendChild(h('p','sublbl',due.length?'오늘 일정':'오늘은 일정이 없어요'));due.slice(0,3).forEach((u)=>{const p=h('p','pg-due');p.appendChild(h('span','code',u.code+' '));p.appendChild(mark(h('span',null,u.title),'upcoming','title','id='+u.id));side.appendChild(p)});if(o.end&&ins)side.appendChild(endLine(ins));if(o.week!=='none')side.appendChild(week(o.week,now,ups));b.appendChild(side)}
else if(o.face==='big'){const g=h('div','bg-d');g.appendChild(h('b','bg-n',p2(+F.d.format(d))));const r=h('div','bg-r');r.appendChild(h('span','bg-m',F.ml.format(d)));r.appendChild(h('span','bg-w',F.wdl.format(d)));if(o.end&&ins){const e=h('span','bg-e');e.appendChild(mark(h('b',null,String(ins.days_to_end)),'insights','days_to_end',0));e.appendChild(document.createTextNode('일 뒤 분기 마감'));r.appendChild(e)}g.appendChild(r);b.appendChild(g);if(o.week!=='none')b.appendChild(week(o.week,now,ups));fitHide(b,['.bg-e','.week','.bg-w'])}
else{const ws=wkStart(now),t0=mid(now);const hd=h('div','st-h');hd.appendChild(h('b',null,F.dm.format(d)+' '+F.wdl.format(d)));if(o.end&&ins){const e=h('span','mut');e.appendChild(mark(h('b',null,String(ins.days_to_end)),'insights','days_to_end',0));e.appendChild(document.createTextNode('일 뒤 분기 마감'));hd.appendChild(e)}b.appendChild(hd);const cols=h('div','st-cols');
for(let i=0;i<7;i++){const t=ws+i*DAY;const col=h('div','st-c'+(t===t0?' me':'')+(t<t0?' past':''));const dd=new Date(t+12*HR);const hh=h('div','st-ch');hh.append(h('span',null,F.wd.format(dd)),h('b',null,F.d.format(dd)));col.appendChild(hh);ups.filter((u)=>mid(Date.parse(u.due))===t).forEach((u)=>{const chip=h('div','st-i');setLv(chip,lvOf(Date.parse(u.due)-now));chip.appendChild(h('span','code',u.code));chip.appendChild(mark(h('span','st-tt',u.title),'upcoming','title','id='+u.id));col.appendChild(chip)});cols.appendChild(col)}b.appendChild(cols);fitHide(b,['.st-h>.mut'])}}});

/* ---------- Clock ---------- */
const HOURN=['열두','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한'];
const words=(hh,mm)=>{const r=Math.round(mm/5)*5;const H=HOURN[(r===60?hh+1:hh)%12]+' 시';const T=['','십','이십','삼십','사십','오십'];if(r===0||r===60)return ['지금은',H,'정각'];if(r===30)return ['지금은',H,'반'];return ['지금은',H,T[Math.floor(r/10)]+(r%10?'오':'')+' 분']};
const klNow=(now)=>{const d=new Date(now+OFF);return {h:d.getUTCHours(),m:d.getUTCMinutes(),s:d.getUTCSeconds()}};
def('clock',{name:'시계',cat:'시간',icon:'clock',desc:'서울 시간을 시계, 큰 숫자, 글, 하루 진행률로 보여 줍니다.',w:3,h:3,min:[2,2],max:[8,5],
faces:[F1('analog','아날로그'),F1('minimal','미니멀'),F1('digital','디지털'),F1('words','글'),F1('day','하루 링')],
opts:[TOG('h24','24시간'),TOG('secs','초'),TOG('date','날짜')],o:{face:'analog',h24:true,secs:true,date:true},
render(c,w,ctx){const o=w.o;const b=h('div','ck ck-'+w.o.face);c.appendChild(b);let tick;
if(o.face==='analog'||o.face==='minimal'){const wrap=h('div','anw');b.appendChild(wrap);const s=sv('svg',{viewBox:'0 0 200 200',class:'an','aria-hidden':'true'},wrap);
for(let i=0;i<60;i++){const g=i*6*Math.PI/180;const maj=i%5===0;if(o.face==='minimal'){if(maj)sv('circle',{class:'an-dot'+(i%15===0?' q':''),cx:100+80*Math.sin(g),cy:100-80*Math.cos(g),r:i%15===0?4.6:2.6},s)}else{const r1=maj?74:81;sv('line',{class:'an-t'+(maj?' maj':''),x1:100+r1*Math.sin(g),y1:100-r1*Math.cos(g),x2:100+86*Math.sin(g),y2:100-86*Math.cos(g)},s)}}
if(o.face==='analog')[12,3,6,9].forEach((nn,i)=>{const g=i*90*Math.PI/180;sv('text',{class:'an-n',x:100+59*Math.sin(g),y:100-59*Math.cos(g)+7,'text-anchor':'middle'},s).textContent=String(nn)});
let dt=null;if(o.date){dt=sv('text',{class:'an-d',x:100,y:136,'text-anchor':'middle'},s)}
const hand=(cls,y1,y2)=>{const g=sv('g',{class:'an-hand'},s);sv('line',{class:cls,x1:100,y1:y1,x2:100,y2:y2},g);g._d=0;g.style.transform='rotate(0deg)';return g};
const hh=hand('an-h',110,54),mh=hand('an-m',114,30);const sh=o.secs?hand('an-s',122,24):null;sv('circle',{class:'an-c',cx:100,cy:100,r:o.face==='minimal'?4.5:5.5},s);
const rot=(g,deg)=>{let d=deg;while(d<g._d-180)d+=360;while(d>g._d+180)d-=360;g._d=d;g.style.transform='rotate('+d+'deg)'};
let first=!ctx.preview;
tick=(now)=>{const go=()=>{const k=klNow(now);rot(hh,(k.h%12)*30+k.m*.5);rot(mh,k.m*6+k.s*.1);if(sh)rot(sh,k.s*6)};if(first){first=false;later(go)}else go();if(dt)dt.textContent=F.d.format(new Date(now))+'일 '+F.wd.format(new Date(now))}}
else if(o.face==='digital'){const t=h('div','dgt');const hm=h('b','dgt-hm');const ss=h('span','dgt-s');const ap=h('span','dgt-ap');t.append(hm,ss,ap);b.appendChild(t);const dl=o.date?h('p','dgt-d'):null;if(dl)b.appendChild(dl);
tick=(now)=>{const k=klNow(now);let H=k.h;if(!o.h24){ap.textContent=H<12?'오전':'오후';H=H%12||12}else ap.textContent='';hm.textContent=(o.h24?p2(H):String(H))+':'+p2(k.m);ss.textContent=o.secs?p2(k.s):'';if(dl)dl.textContent=F.dm.format(new Date(now))+' '+F.wdl.format(new Date(now))}}
else if(o.face==='words'){const p=h('p','wds');b.appendChild(p);const dl=o.date?h('p','dgt-d'):null;if(dl)b.appendChild(dl);let last='';tick=(now)=>{const k=klNow(now);const x=words(k.h,k.m);const key=x.join('|');if(key!==last){last=key;p.replaceChildren(h('span',null,x[0]+' '),h('b',null,x[1]),h('span',null,' '+x[2]+'.'))}if(dl)dl.textContent=F.wdl.format(new Date(now))+' · '+F.t.format(new Date(now))}}
else{const wrap=h('div','dr');const set=radial(wrap,null,0,'dr-r',7);const ctr=h('div','dr-c');const tt=h('b');const pc=h('span');ctr.append(tt,pc);wrap.appendChild(ctr);b.appendChild(wrap);
tick=(now)=>{const k=klNow(now);const fr=(k.h*3600+k.m*60+k.s)/86400;set(fr);let H=k.h;tt.textContent=o.h24?p2(H)+':'+p2(k.m):((H%12)||12)+':'+p2(k.m)+(H<12?' 오전':' 오후');pc.textContent=Math.floor(fr*100)+'% 지남'}}
b.setAttribute('role','img');b.setAttribute('aria-label','시계, 서울 시간');tick(ctx.now);return {tick:tick}}});

/* ---------- Timeline ---------- */
def('timeline',{name:'타임라인',cat:'일정',icon:'ruler',desc:'오늘부터 분기 마감까지 모든 일정입니다. 깃발에 마우스를 올리면 내용이 나옵니다.',w:12,h:7,min:[6,4],roomy:true,max:[12,8],fluid:true,live:true,label:'타임라인',
faces:[F1('ruler','자'),F1('lanes','레인'),F1('bars','남은 시간')],
parts:[{id:'facts',name:'요약',opts:[SEG('facts','요약 줄',[['on','보기'],['off','숨김']])]},{id:'details',name:'상세',opts:[LOOK('tip','상세',[['dock','고정 카드'],['float','떠 있는 말풍선']])]},{id:'key',name:'범례',opts:[SEG('key','색 범례',[['on','보기'],['off','숨김']])]}],
o:{face:'ruler',facts:'on',tip:'dock',key:'on'},
render(c,w,ctx){
if(!gate(c,['upcoming','insights']))return;const o=w.o,rows=D.up()||[],now=ctx.now;
const b=h('div','tl tl-'+o.face);c.appendChild(b);
if(o.facts==='on'){const ins=D.ins();if(ins){const fx=h('div','facts');fx.setAttribute('data-part','facts');const add=(cls,field,val,text)=>{const f=h('div','fact '+cls);f.appendChild(mark(h('b',null,String(val)),'insights',field,0));f.appendChild(h('span',null,text));fx.appendChild(f)};add(ins.due7>0?'lv-warn':'','due7',ins.due7,'개가 7일 안에 시작');if(ins.busy_n>=3)add('','busy_n',ins.busy_n,'개가 '+F.dm.format(new Date(ins.busy_from))+'~'+F.dm.format(new Date(ins.busy_to))+'에 몰림');if(ins.exams_open>0)add('','exams_open',ins.exams_open,'개 촬영 날짜 미정');b.appendChild(fx)}}
const stage=h('div','tl-stage');b.appendChild(stage);
const tipMode=o.tip==='float';
const insp=h('div',tipMode?'tip':'insp');insp.setAttribute('aria-live','polite');if(!tipMode)insp.setAttribute('data-part','details');
const showItem=(items,dayInfo)=>{insp.replaceChildren();if(dayInfo){insp.appendChild(dayInfo)}else if(!items||!items.length){insp.appendChild(h('p','mut','일정이 없어요.'))}else if(items.length===1)insp.appendChild(rich(items[0]));else{const wr=h('div','cmp');const a=new Date(items[0].due),z=new Date(items[items.length-1].due);wr.appendChild(h('p','hd','일정 '+items.length+'개, '+F.wdm.format(a)+(mid(+a)===mid(+z)?'':' ~ '+F.wdm.format(z))));items.forEach((r)=>{const row=h('div','cr');row.appendChild(h('span','code',r.code));row.appendChild(mark(h('span','t',r.title),'upcoming','title','id='+r.id));const d=new Date(r.due);row.appendChild(h('small',null,F.wdm.format(d)+' '+F.t.format(d)));const em=h('em');em.setAttribute('data-left',String(Date.parse(r.due)));em.setAttribute('data-long','');row.appendChild(em);wr.appendChild(row)});insp.appendChild(wr)}paintCd(insp,Date.now());if(!reduced()&&insp.firstChild&&insp.firstChild.animate)insp.firstChild.animate([{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:200,easing:'ease-out'})};
const floatAt=(el)=>{insp.style.display='block';const cb=stage.getBoundingClientRect(),eb=el.getBoundingClientRect();const z=(stage.offsetWidth&&cb.width/stage.offsetWidth)||1;const tw2=insp.offsetWidth||300,tt=insp.offsetHeight||110,cw=cb.width/z,ch=cb.height/z;let lx=(eb.left-cb.left+eb.width/2)/z-tw2/2,ly=(eb.bottom-cb.top)/z+8;if(ly+tt>ch-4)ly=(eb.top-cb.top)/z-tt-8;lx=Math.max(6,Math.min(lx,cw-tw2-6));insp.style.left=lx+'px';insp.style.top=Math.max(4,ly)+'px'};
const tipIn=()=>{insp.style.display='none';stage.appendChild(insp);stage.addEventListener('pointerleave',(ev)=>{if(ev.pointerType!=='touch')insp.style.display='none'})};
const W=Math.max((c.clientWidth||600)-20,260),narrow=W<540;
const t0=mid(now),t1=mid(Date.parse(SEM_END))+DAY,pad=narrow?14:20;const x=(ms)=>pad+(ms-t0)/(t1-t0)*(W-2*pad);
if(o.face==='bars'){
const list=h('div','tb-bars');const max=Math.max(...rows.map((r)=>Date.parse(r.due)-now),DAY);
rows.forEach((r,i)=>{const ms=Date.parse(r.due)-now;const row=h('button','tbb');row.type='button';setLv(row,lvOf(ms));const lab=h('span','tbb-l');lab.appendChild(h('span','code',r.code));lab.appendChild(mark(h('span','tbb-t',r.title),'upcoming','title','id='+r.id));row.appendChild(lab);const trk=h('span','tbb-trk');const f=h('i');f.style.width=Math.max(2,ms/max*100)+'%';f.style.setProperty('--i',String(i));trk.appendChild(f);const em=h('em');em.setAttribute('data-left',String(Date.parse(r.due)));f.appendChild(em);row.appendChild(trk);row.setAttribute('aria-label',r.code+' '+r.title+', '+dWhen(r.due));const act=()=>{list.querySelectorAll('.tbb.on').forEach((e)=>e.classList.remove('on'));row.classList.add('on');showItem([r]);if(tipMode)floatAt(row)};row.addEventListener('mouseenter',act);row.addEventListener('focus',act);row.addEventListener('click',act);list.appendChild(row)});
if(!rows.length)list.appendChild(h('p','mut','일정이 없어요.'));stage.appendChild(list);if(tipMode)tipIn();else{b.appendChild(insp);showItem(rows.slice(0,1))}fitHide(b,['.key','.insp small.note','.insp']);fitItems(list,'.tbb');
}else if(o.face==='lanes'){
const codes=Array.from(new Set(rows.map((r)=>r.code)));const LW=narrow?62:84,lh=34,top=26;const H=top+codes.length*lh+10;const X=(ms)=>LW+(ms-t0)/(t1-t0)*(W-LW-pad);
const svg=sv('svg',{viewBox:'0 0 '+W+' '+H,class:'lanes',role:'group','aria-label':'고객사별 일정, 오늘부터 분기 마감까지'},stage);
for(let t=t0;t<t1;t+=DAY){const dt=new Date(t+OFF);if(dt.getUTCDay()===1||dt.getUTCDate()===1){const xx=X(t);sv('line',{class:dt.getUTCDate()===1?'ln-m':'ln-w',x1:xx,x2:xx,y1:top-6,y2:H-4},svg);if(dt.getUTCDate()===1||!narrow)sv('text',{class:dt.getUTCDate()===1?'axb':'ax',x:xx,y:top-11,'text-anchor':'middle'},svg).textContent=dt.getUTCDate()===1?F.m.format(new Date(t+12*HR)):String(dt.getUTCDate())}}
sv('rect',{class:'zone',x:X(now),y:top-4,width:Math.max(X(Math.min(now+7*DAY,t1))-X(now),2),height:H-top,rx:8},svg);
let sel=null;const dots=[];
codes.forEach((cd,i)=>{const y=top+i*lh+lh/2;sv('text',{class:'ln-l',x:0,y:y+4},svg).textContent=cd;sv('line',{class:'ln-r',x1:X(now),x2:W-pad,y1:y,y2:y},svg);rows.filter((r)=>r.code===cd).forEach((r)=>{const ms=Date.parse(r.due)-now;const rad=r.module_pct!=null?6+r.module_pct/100*6:5;const g=sv('g',{class:'ln-d lv-'+lvOf(ms),tabindex:0,role:'button','aria-label':r.code+' '+r.title+', '+dWhen(r.due)},svg);sv('circle',{cx:X(Date.parse(r.due)),cy:y,r:rad+6,class:'hit'},g);sv('circle',{cx:X(Date.parse(r.due)),cy:y,r:rad,class:'dot'},g);const act=()=>{dots.forEach((d)=>d.classList.remove('on'));g.classList.add('on');showItem([r]);if(tipMode)floatAt(g)};g.addEventListener('pointerenter',act);g.addEventListener('focus',act);g.addEventListener('click',act);dots.push(g)})});
sv('line',{class:'now',x1:X(now),x2:X(now),y1:top-6,y2:H-4},svg);
if(!rows.length)stage.appendChild(h('p','mut','일정이 없어요.'));if(tipMode)tipIn();else{b.appendChild(insp);if(dots[0])dots[0].classList.add('on');showItem(rows.slice(0,1))}
}else{
const tiers=narrow?2:3,step=narrow?34:38,th=narrow?24:26;const base=8+th/2+step*tiers;const H=base+86;
const well=h('div','well');stage.appendChild(well);if(tipMode){insp.style.display='none';well.appendChild(insp)}else b.appendChild(insp);
const svg=sv('svg',{viewBox:'0 0 '+W+' '+H,role:'group','aria-label':'오늘부터 분기 마감까지의 자. 깃발 하나가 일정 하나입니다.'},well);
const xn=x(now),z1=x(Math.min(now+7*DAY,t1));sv('rect',{class:'zone',x:xn,y:4,width:Math.max(z1-xn,2),height:base+32,rx:14},svg);
const N=Math.round((t1-t0)/DAY);const ticks=[];let lastLab=-99;
for(let i=0;i<N;i++){const t=t0+i*DAY;const dt=new Date(t+OFF);const wd=dt.getUTCDay(),dn=dt.getUTCDate();const mon=dn===1,mo=wd===1;const len=mon?28:(mo?18:9);const xx=x(t);const op=mon?1:(mo?.85:.5);const ln=sv('line',{class:'tk',x1:xx,x2:xx,y1:base,y2:base+len,style:'--i:'+i+';stroke-width:'+(mon?2.5:(mo?1.8:1.2))+';stroke-opacity:'+op},svg);ticks.push({x:xx,len:len,ln:ln,op:op});
if(mon){sv('text',{class:'axb',x:xx,y:base+46,'text-anchor':i<2?'start':'middle'},svg).textContent=F.m.format(new Date(t+12*HR));lastLab=xx}else if(mo&&dn>3&&new Date(t+OFF+3*DAY).getUTCDate()>dn&&xx-lastLab>26){sv('text',{class:'ax',x:xx,y:base+46,'text-anchor':'middle'},svg).textContent=String(dn);lastLab=xx}}
sv('line',{class:'axis',x1:pad,x2:W-pad,y1:base,y2:base},svg);sv('rect',{class:'wk7',x:xn,y:base-2.5,width:Math.max(z1-xn,2),height:5,rx:2.5},svg);sv('rect',{class:'endbar',x:W-pad-2,y:base-16,width:4,height:32,rx:2},svg);
sv('text',{class:'axb',x:pad,y:base+74},svg).textContent='오늘 · '+F.dm.format(new Date(now));sv('text',{class:'axb',x:W-pad,y:base+74,'text-anchor':'end'},svg).textContent='분기 마감 · '+F.dm.format(new Date(Date.parse(SEM_END)));
const hit=sv('rect',{x:0,y:0,width:W,height:H,class:'hitbg'},svg);
const guide=sv('g',{class:'guide',style:'display:none'},svg);const gl=sv('line',{class:'gline',y1:4,y2:base+34},guide);const flag=sv('g',{class:'flag'},guide);const flr=sv('rect',{rx:9,height:20,y:base+60},flag);const flt=sv('text',{y:base+74},flag);
const cl=[];rows.forEach((r)=>{const rx=x(Date.parse(r.due));const lc=cl[cl.length-1];if(lc&&rx-lc.x<(narrow?24:20))lc.items.push(r);else cl.push({x:rx,items:[r]})});
cl.forEach((k,i)=>{k.tier=i%tiers;k.i=i;k.first=k.items[0];k.n=k.items.length});cl.forEach((k,i)=>{let nx=null;for(let j=i+1;j<cl.length;j++){if(cl[j].tier===k.tier){nx=cl[j];break}}k.avail=(nx?nx.x-8:W-pad)-k.x});
const meas=sv('text',{class:'tl-l',style:'visibility:hidden',x:0,y:0},svg);const tw=(s)=>{meas.textContent=s;let v=0;try{v=meas.getComputedTextLength()}catch(e){v=0}return v>0?v:s.length*8.1};
cl.forEach((k)=>{const f=k.first,ms=Date.parse(f.due)-now;const L=lvOf(ms);let lab=f.code+(k.n>1?' +'+(k.n-1):''),cdt=shortLeft(ms);let wd=26+tw(lab)+10+tw(cdt);if(narrow||wd>k.avail){lab=F.d.format(new Date(f.due))+(k.n>1?' ×'+k.n:'');cdt='';wd=22+tw(lab)}
const flip=k.x+wd>W-pad+2;const tx=flip?k.x-wd:k.x;const cy=base-step*(k.tier+1);const ty=cy-th/2;const rr=8;
const g=sv('g',{class:'pin lv-'+L,tabindex:0,role:'button','aria-pressed':'false','aria-label':f.code+' '+f.title+(k.n>1?' 외 '+(k.n-1)+'개':'')+', '+dWhen(f.due),style:'--i:'+k.i},svg);
sv('line',{class:'pole',x1:k.x,x2:k.x,y1:base,y2:flip?ty+rr:ty+th-rr},g);
const d=flip?'M'+(tx+wd)+' '+ty+'H'+(tx+rr)+'Q'+tx+' '+ty+' '+tx+' '+(ty+rr)+'V'+(ty+th-rr)+'Q'+tx+' '+(ty+th)+' '+(tx+rr)+' '+(ty+th)+'H'+(tx+wd)+'Z':'M'+tx+' '+ty+'H'+(tx+wd-rr)+'Q'+(tx+wd)+' '+ty+' '+(tx+wd)+' '+(ty+rr)+'V'+(ty+th-rr)+'Q'+(tx+wd)+' '+(ty+th)+' '+(tx+wd-rr)+' '+(ty+th)+'H'+tx+'Z';
sv('path',{class:'tabr',d:d},g);sv('text',{class:'tl-l',x:tx+(flip?9:11),y:cy+4},g).textContent=lab;if(cdt)sv('text',{class:'cdt',x:tx+wd-(flip?11:9),y:cy+4,'text-anchor':'end'},g).textContent=cdt;sv('rect',{class:'ub',x:tx+(flip?9:11),y:ty+th-4.5,width:wd-20,height:2.5,rx:1.25},g);k.g=g});
let hov=null,lastPt=null,selId=null,lastKey=null;
const itemsOf=(cur)=>!cur?[]:(cur.kind==='c'?cl[cur.i].items:rows.filter((r)=>mid(Date.parse(r.due))===cur.d0));
const selIdx=()=>cl.findIndex((k)=>k.items.some((r)=>r.id===selId));
const current=()=>{if(hov)return hov;const k=selIdx();if(k>=0)return {kind:'c',i:k};return tipMode?null:(cl.length?{kind:'c',i:0}:null)};
const dayCard=(d0)=>{const wr=h('div','ir');wr.appendChild(dTile(new Date(d0+12*HR)));const k=Math.round((d0-t0)/DAY);const what=h('div','what');what.appendChild(h('small',null,k===0?'오늘':(k===1?'내일':k+'일 뒤')));what.appendChild(h('strong',null,'일정 없음'));const near=h('div','near');const bf=rows.filter((r)=>mid(Date.parse(r.due))<d0).pop(),af=rows.find((r)=>mid(Date.parse(r.due))>d0);if(bf){const q=Math.round((d0-mid(Date.parse(bf.due)))/DAY);const p=h('span');p.appendChild(h('b',null,'이전: '));p.appendChild(document.createTextNode(bf.code+' '+bf.title+', '+q+'일 전'));near.appendChild(p)}if(af){const q=Math.round((mid(Date.parse(af.due))-d0)/DAY);const p=h('span');p.appendChild(h('b',null,'다음: '));p.appendChild(document.createTextNode(af.code+' '+af.title+', '+q+'일 뒤'));near.appendChild(p)}if(near.childNodes.length)what.appendChild(near);wr.appendChild(what);const cd=h('div','cd');cd.append(h('b','cdn',String(k)),h('span','cdu','일 뒤'));wr.appendChild(cd);return wr};
const place=(px,py)=>{const wb=well.getBoundingClientRect();const z=(well.offsetWidth&&wb.width/well.offsetWidth)||1;const tw2=insp.offsetWidth||300,tt=insp.offsetHeight||110,ww=wb.width/z,wh=wb.height/z;const qx=(px-wb.left)/z,qy=(py-wb.top)/z;let lx=qx+16,ly=qy+20;if(lx+tw2>ww-6)lx=qx-tw2-16;lx=Math.max(6,Math.min(lx,ww-tw2-6));if(ly+tt>wh-4)ly=qy-tt-16;ly=Math.max(4,ly);insp.style.left=lx+'px';insp.style.top=ly+'px'};
const paint=()=>{const cur=current();const key=cur?(cur.kind==='c'?'c'+cur.i:'d'+cur.d0):'none';cl.forEach((k)=>{const on=cur&&itemsOf(cur).some((r)=>k.items.indexOf(r)>=0);k.g.classList.toggle('on',!!on);k.g.setAttribute('aria-pressed',k.items.some((r)=>r.id===selId)?'true':'false')});
if(key!==lastKey){lastKey=key;if(tipMode)insp.style.display=cur?'block':'none';if(cur){const its=itemsOf(cur);showItem(its,its.length?null:dayCard(cur.d0))}else if(!tipMode)showItem([])}
if(tipMode&&cur){if(hov&&lastPt)place(lastPt[0],lastPt[1]);else{const k=selIdx();if(k>=0){const bb=cl[k].g.getBoundingClientRect();place(bb.left+bb.width/2,bb.bottom)}}}};
cl.forEach((k)=>{const g=k.g;const act=()=>{selId=k.items.some((r)=>r.id===selId)?null:k.first.id;lastKey=null;paint()};g.addEventListener('pointerenter',(ev)=>{guide.style.display='none';lastPt=[ev.clientX,ev.clientY];hov={kind:'c',i:k.i};paint()});g.addEventListener('pointermove',(ev)=>{lastPt=[ev.clientX,ev.clientY];if(tipMode)paint()});g.addEventListener('pointerleave',(ev)=>{if(ev.pointerType==='touch')return;hov=null;paint()});g.addEventListener('click',act);g.addEventListener('focus',()=>{const bb=g.getBoundingClientRect();lastPt=[bb.left+bb.width/2,bb.bottom];hov={kind:'c',i:k.i};paint()});g.addEventListener('blur',()=>{hov=null;paint()});g.addEventListener('keydown',(ev)=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();act()}})});
const thumb=sv('g',{class:'thumbg'},svg);sv('rect',{class:'thumb',x:xn-7,y:base-17,width:14,height:34,rx:7},thumb);sv('line',{class:'thumbl',x1:xn,x2:xn,y1:base-8,y2:base+8},thumb);
const move=(ev)=>{const bb=svg.getBoundingClientRect();const px=(ev.clientX-bb.left)*(W/bb.width);const ms=t0+((px-pad)/(W-2*pad))*(t1-t0);if(ms<t0-HR||ms>t1+HR)return;const d0=Math.min(Math.max(t0,mid(ms)),t1-DAY);const gx=x(d0);guide.style.display='';gl.setAttribute('x1',gx);gl.setAttribute('x2',gx);const txt=F.wdm.format(new Date(d0+12*HR));const fw=txt.length*6.6+18;const bx=Math.min(Math.max(gx-fw/2,2),W-fw-2);flr.setAttribute('x',bx);flr.setAttribute('width',fw);flt.setAttribute('x',bx+9);flt.textContent=txt;ticks.forEach((t)=>{const dd=Math.abs(t.x-px);const e=14*Math.exp(-Math.pow(dd/46,2));t.ln.setAttribute('y2',base+t.len+e);t.ln.style.strokeOpacity=Math.min(1,.5+e/16)});lastPt=[ev.clientX,ev.clientY];hov={kind:'d',d0:d0};paint()};
const clearMove=(ev)=>{if(ev&&ev.pointerType==='touch')return;guide.style.display='none';ticks.forEach((t)=>{t.ln.setAttribute('y2',base+t.len);t.ln.style.strokeOpacity=t.op});hov=null;paint()};
hit.addEventListener('pointermove',move);hit.addEventListener('pointerdown',move);hit.addEventListener('pointerleave',clearMove);paint()}
if(o.key==='on'){const k=h('div','key');k.setAttribute('data-part','key');[['calm','15일 이상'],['soon','8~14일'],['warn','7일 이하'],['hot','3일 이하']].forEach((x)=>{const e=h('div','kc lv-'+x[0]);e.appendChild(h('i'));e.appendChild(document.createTextNode(x[1]));k.appendChild(e)});b.appendChild(k)}
return {tick:(n)=>paintCd(b,n)}}});

/* ---------- Coming up ---------- */
def('agenda',{name:'다가오는 일정',cat:'일정',icon:'list',desc:'남은 일정을 가까운 순서로 보여 줍니다. 카드, 목록, 체크리스트, 주간 보드가 있습니다.',w:8,h:7,min:[3,3],roomy:true,max:[12,10],live:true,label:'다가오는 일정',
faces:[F1('cards','카드'),F1('list','목록'),F1('check','체크리스트'),F1('board','주간 보드')],
opts:[SEG('group','묶기',[['week','주별'],['none','한 목록']]),{k:'filter',label:'보기',type:'select',choices:filterChoices},TOG('notes','메모 보기')],o:{face:'cards',group:'week',filter:'all',notes:false},
c:()=>({done:{}}),
render(c,w,ctx){
if(!gate(c,['upcoming']))return;const o=w.o,now=ctx.now;let rows=D.up()||[];
if(o.filter==='cw')rows=rows.filter((r)=>r.kind==='캠페인');else if(o.filter&&o.filter.indexOf('mod:')===0)rows=rows.filter((r)=>r.code===o.filter.slice(4));
const b=h('div','ag ag-'+o.face);c.appendChild(b);
if(!rows.length){b.appendChild(h('p','wmsg','일정이 없어요.'));return}
const ws=wkStart(now);const B=[['이번 주',(t)=>t<ws+7*DAY],['다음 주',(t)=>t<ws+14*DAY],['그 이후',()=>true]];
const buckets=(o.group==='none'&&o.face!=='board')?[['',()=>true]]:B;const used={};
const groups=buckets.map((bk)=>[bk[0],rows.filter((r)=>{if(used[r.id])return false;const ok=bk[1](mid(Date.parse(r.due)));if(ok)used[r.id]=1;return ok})]);
const done=w.c.done||(w.c.done={});
const item=(r)=>{const d=new Date(r.due);
if(o.face==='list'){const li=h('li','al');li.appendChild(h('span','al-d',F.wdm.format(d)));li.appendChild(h('span','code',r.code));li.appendChild(mark(h('span','al-t',r.title),'upcoming','title','id='+r.id));const em=h('em');em.setAttribute('data-left',String(Date.parse(r.due)));li.appendChild(em);return li}
if(o.face==='check'){const li=h('li','ac'+(done[r.id]?' done':''));const cb=h('button','cbx');cb.type='button';cb.setAttribute('role','checkbox');cb.setAttribute('aria-checked',done[r.id]?'true':'false');cb.setAttribute('aria-label',r.title+' 완료로 표시');cb.appendChild(icon('check',14));cb.addEventListener('click',()=>{if(done[r.id])delete done[r.id];else done[r.id]=1;li.classList.toggle('done',!!done[r.id]);cb.setAttribute('aria-checked',done[r.id]?'true':'false');ctx.save()});li.appendChild(cb);const wt=h('div','what');wt.appendChild(mark(h('strong',null,r.title),'upcoming','title','id='+r.id));const sm=h('small');sm.appendChild(h('span','code',r.code));sm.appendChild(document.createTextNode(' · '+F.wdm.format(d)+' '+F.t.format(d)));wt.appendChild(sm);li.appendChild(wt);const em=h('em');em.setAttribute('data-left',String(Date.parse(r.due)));li.appendChild(em);return li}
if(o.face==='board'){const li=h('li','ak');setLv(li,lvOf(Date.parse(r.due)-now));const tp=h('div','ak-top');tp.appendChild(mark(h('strong',null,r.title),'upcoming','title','id='+r.id));const em=h('em');em.setAttribute('data-left',String(Date.parse(r.due)));tp.appendChild(em);li.appendChild(tp);const sm=h('small');sm.appendChild(h('span','code',r.code));sm.appendChild(document.createTextNode(' '+F.wdm.format(d)));li.appendChild(sm);if(r.module_pct!=null){const p=h('div','ak-w');const t=h('span','trk');const f=h('i');f.style.width=r.module_pct+'%';t.appendChild(f);p.appendChild(t);const s=h('span');s.appendChild(mark(h('b',null,String(r.module_pct)),'upcoming','module_pct','id='+r.id));s.appendChild(document.createTextNode('%'));p.appendChild(s);li.appendChild(p)}return li}
const li=h('li','row');li.appendChild(dTile(d));const wt=h('div','what');wt.appendChild(mark(h('strong',null,r.title),'upcoming','title','id='+r.id));const sm=h('small');sm.appendChild(h('span','code',r.code));sm.appendChild(document.createTextNode(' · '+F.t.format(d)+(r.kind&&r.kind!=='캠페인'?' · '+r.kind:'')));if(r.module_pct!=null){sm.appendChild(document.createTextNode(' · '));sm.appendChild(mark(h('span',null,String(r.module_pct)),'upcoming','module_pct','id='+r.id));sm.appendChild(document.createTextNode('% 준비됨'))}wt.appendChild(sm);if(o.notes&&r.note)wt.appendChild(h('small','note',r.note));li.appendChild(wt);li.appendChild(mkCd(Date.parse(r.due)));return li};
const scroll=h('div','ag-scroll');b.appendChild(scroll);
groups.forEach((g)=>{if(!g[1].length&&o.face!=='board')return;const sec=h('section','ag-g');if(g[0])sec.appendChild(h('h4',null,g[0]+(o.face==='board'?' · '+g[1].length:'')));const ul=h('ul','ag-l');g[1].forEach((r)=>ul.appendChild(item(r)));if(o.face==='board'&&!g[1].length)ul.appendChild(h('li','ak-empty','없음'));sec.appendChild(ul);scroll.appendChild(sec)});fitItems(scroll,'.ag-l>li:not(.ak-empty)',o.face==='board'?null:'.ag-g');
paintCd(b,now);return {tick:(n)=>paintCd(b,n)}}});

/* ---------- Modules ---------- */
const splitOf=(m,comps)=>comps.map((x,i)=>({x:x,i:i})).filter((q)=>q.x.code===m.code);
const exLine=(ex)=>{const t=ex.date?Date.parse(ex.date):NaN;const when=isNaN(t)?(ex.date||'날짜 미정'):F.wdm.format(new Date(t))+' '+F.t.format(new Date(t));const room=ex.room?String(ex.room).replace(/^Block[^-]*-/,''):'';return ['촬영',when,ex.length||'시간 미정',room].filter(Boolean).join(' · ')};
const splitBar=(m,mine)=>{const bar=h('div','split');bar.setAttribute('role','img');bar.setAttribute('aria-label',m.code+' 예산 나눔, 제작비와 광고비');mine.forEach((q,k)=>{const seg=h('span','sgm '+(q.x.kind==='광고비'?'ex':'cw'));seg.style.flex=q.x.pct+' 1 0';seg.style.setProperty('--i',String(k));seg.appendChild(mark(h('span',null,String(q.x.pct)),'components','pct',q.i));seg.appendChild(document.createTextNode('%'));bar.appendChild(seg)});return bar};
const donut=(parent,m,mi)=>{const s=sv('svg',{viewBox:'0 0 100 100',class:'donut',role:'img','aria-label':m.code+': '+(m.coursework_pct||0)+'% 제작비, '+(m.exam_pct||0)+'% 광고비'},parent);const r=40,C=2*Math.PI*r;const cw=(m.coursework_pct||0)/100;sv('circle',{class:'dn-ex',cx:50,cy:50,r:r,'stroke-width':12},s);if(cw>0)sv('circle',{class:'dn-cw',cx:50,cy:50,r:r,'stroke-width':12,transform:'rotate(-90 50 50)','stroke-dasharray':(C*cw-(cw<1?2:0))+' '+C},s);return s};
def('modules',{name:'프로젝트',cat:'프로젝트',icon:'book',desc:'모든 프로젝트와 예산(제작비, 광고비) 비율을 보여 줍니다.',w:12,h:6,min:[4,3],roomy:true,max:[12,10],live:true,label:'진행 프로젝트',
faces:[F1('bars','나눔 막대'),F1('donuts','도넛'),F1('table','표'),F1('credits','인원')],
opts:[TOG('spring','예정 프로젝트 포함')],o:{face:'bars',spring:true},
render(c,w,ctx){
if(!gate(c,['modules','components']))return;const o=w.o,mods=D.rows('modules'),comps=D.rows('components'),exs=D.rows('exams')||[],up=D.up()||[];
const b=h('div','md md-'+o.face);c.appendChild(b);const list=mods.map((m,i)=>({m:m,i:i})).filter((q)=>o.spring||q.m.term!=='예정');
const nextOf=(m)=>up.find((u)=>u.code===m.code&&u.big);
if(o.face!=='table'&&o.face!=='credits'){const lg=h('div','legend');const a=h('span');a.append(h('i','sw cw'),document.createTextNode('제작비'));const e=h('span');e.append(h('i','sw ex'),document.createTextNode('광고비'));lg.append(a,e);b.appendChild(lg)}
const sc=h('div','md-scroll');b.appendChild(sc);
if(o.face==='bars'){[['진행 중',(m)=>m.term!=='예정'],['예정',(m)=>m.term==='예정']].forEach((g)=>{const L=list.filter((q)=>g[1](q.m));if(!L.length)return;const sec=h('div','md-g');sec.appendChild(h('h4',null,g[0]));const grid=h('div','mgrid');L.forEach((q)=>{const m=q.m,ghost=m.term==='예정';const cd=h('article','mcard'+(ghost?' ghost':''));const top=h('div','mtop');top.appendChild(h('span','code',m.code));const cr=h('span');cr.appendChild(mark(h('span',null,String(m.credits)),'modules','credits',q.i));cr.appendChild(document.createTextNode('명 · '+m.term));top.appendChild(cr);cd.appendChild(top);cd.appendChild(mark(h('h3',null,m.module),'modules','module',q.i));
if(!ghost){const mine=splitOf(m,comps);if(mine.length){cd.appendChild(splitBar(m,mine));const ul=h('ul','comp');mine.forEach((x)=>{const li=h('li');li.appendChild(h('i','sw '+(x.x.kind==='광고비'?'ex':'cw')));li.appendChild(document.createTextNode(x.x.component));ul.appendChild(li)});cd.appendChild(ul)}const nx=nextOf(m);const nl=h('div','nl');if(nx){const nt=h('span');nt.appendChild(document.createTextNode('다음: '));nt.appendChild(mark(h('b',null,nx.title),'upcoming','title','id='+nx.id));nt.appendChild(document.createTextNode(', '+F.wdm.format(new Date(nx.due))));nl.appendChild(nt);const em=h('em');em.setAttribute('data-left',String(Date.parse(nx.due)));em.setAttribute('data-long','');nl.appendChild(em)}else if(mine.length)nl.appendChild(document.createTextNode('남은 일정이 없어요.'));cd.appendChild(nl);const ex=exs.find((e)=>e.code===m.code);if(ex)cd.appendChild(h('div','nl',exLine(ex)))}else cd.appendChild(h('p','mut','아직 내용이 정해지지 않았어요.'));grid.appendChild(cd)});sec.appendChild(grid);sc.appendChild(sec)})}
else if(o.face==='donuts'){const grid=h('div','dgrid');list.forEach((q)=>{const m=q.m;const cd=h('div','dcard'+(m.term==='예정'?' ghost':''));const ring=h('div','dring');if(m.coursework_pct!=null){donut(ring,m,q.i);const ctr=h('div','dctr');ctr.appendChild(mark(h('b',null,String(m.coursework_pct)),'modules','coursework_pct',q.i));ctr.appendChild(h('span',null,'% 제작'));ring.appendChild(ctr)}else{ring.classList.add('none');ring.appendChild(h('span',null,'미정'))}cd.appendChild(ring);cd.appendChild(h('b','code',m.code));cd.appendChild(mark(h('span','dname',m.module),'modules','module',q.i));const cr=h('span','dcr');cr.appendChild(mark(h('span',null,String(m.credits)),'modules','credits',q.i));cr.appendChild(document.createTextNode('명 · '+m.term));cd.appendChild(cr);grid.appendChild(cd)});sc.appendChild(grid)}
else if(o.face==='table'){const tb=h('div','mtable');list.forEach((q)=>{const m=q.m;const r=h('div','mtr'+(m.term==='예정'?' ghost':''));r.appendChild(h('span','code',m.code));const nm=h('div','mtn');nm.appendChild(mark(h('span',null,m.module),'modules','module',q.i));const sub=h('small');sub.appendChild(mark(h('span',null,String(m.credits)),'modules','credits',q.i));sub.appendChild(document.createTextNode('명 · '+m.term));nm.appendChild(sub);r.appendChild(nm);const mine=splitOf(m,comps);const mb=h('div','mtb');if(m.coursework_pct!=null){const t=h('span','mini');const f=h('i');f.style.width=m.coursework_pct+'%';t.appendChild(f);mb.appendChild(t);const l=h('small');l.appendChild(mark(h('span',null,String(m.coursework_pct)),'modules','coursework_pct',q.i));l.appendChild(document.createTextNode('% 제작'));mb.appendChild(l)}else mb.appendChild(h('small',null,'미정'));r.appendChild(mb);const nx=nextOf(m);const em=h('em');if(nx){em.setAttribute('data-left',String(Date.parse(nx.due)));em.setAttribute('title',nx.title)}else em.textContent=mine.length?'완료':'';r.appendChild(em);tb.appendChild(r)});sc.appendChild(tb)}
else{const cv=h('div','ccv');const tot=list.reduce((a,q)=>a+(q.m.credits||0),0);list.forEach((q,k)=>{const m=q.m;const bl=h('div','cblk t-'+(m.term==='예정'?'sp':(m.term==='연간'?'fy':'au')));bl.style.flexGrow=String(m.credits||1);bl.style.setProperty('--i',String(k));bl.appendChild(h('b',null,m.code));const s=h('span');s.appendChild(mark(h('span',null,String(m.credits)),'modules','credits',q.i));s.appendChild(document.createTextNode('명'));bl.appendChild(s);bl.appendChild(mark(h('small',null,m.module),'modules','module',q.i));bl.setAttribute('title',m.module);cv.appendChild(bl)});sc.appendChild(cv);const lg=h('div','legend');[['au','진행 중'],['fy','연간'],['sp','예정']].forEach((x)=>{const s=h('span');s.append(h('i','sw t-'+x[0]),document.createTextNode(x[1]));lg.appendChild(s)});const tl=h('span','mut','· 모두 '+tot+'명');lg.appendChild(tl);b.appendChild(lg)}
fitItems(sc,'.mcard,.dcard,.mtr,.cblk','.md-g',['.mcard .comp','.mcard .nl~.nl','.mcard .split','.mcard .nl','.dcard .dcr','.dcard .dname','.cblk small']);paintCd(b,ctx.now);return {tick:(n)=>paintCd(b,n)}}});

/* ---------- Module focus ---------- */
def('module',{name:'프로젝트 하나',cat:'프로젝트',icon:'layers',desc:'프로젝트 하나를 자세히 봅니다. 예산 비율, 다음 일정, 촬영을 보여 줍니다.',w:4,h:4,min:[3,2],roomy:true,max:[8,6],live:true,
faces:[F1('card','카드'),F1('ring','링'),F1('poster','포스터')],
opts:[{k:'code',label:'프로젝트',type:'select',choices:moduleChoices}],o:{face:'card',code:'루미스킨'},
render(c,w,ctx){
if(!gate(c,['modules','components']))return;const o=w.o,mods=D.rows('modules'),comps=D.rows('components'),up=D.up()||[],exs=D.rows('exams')||[];const mi=mods.findIndex((m)=>m.code===o.code);
const b=h('div','mf mf-'+o.face);c.appendChild(b);if(mi<0){b.appendChild(h('p','wmsg','옵션에서 프로젝트를 고르세요.'));return}
const m=mods[mi],mine=splitOf(m,comps),nx=up.find((u)=>u.code===m.code&&u.big)||up.find((u)=>u.code===m.code),ex=exs.find((e)=>e.code===m.code);
const head=h('div','mf-h');head.appendChild(h('span','code',m.code));const cr=h('span','mut');cr.appendChild(mark(h('span',null,String(m.credits)),'modules','credits',mi));cr.appendChild(document.createTextNode('명 · '+m.term));head.appendChild(cr);
const name=mark(h('h3','mf-n',m.module),'modules','module',mi);
const nextEl=()=>{const nl=h('div','mf-next');if(nx){setLv(nl,lvOf(Date.parse(nx.due)-ctx.now));const nd=new Date(nx.due),tile=h('span','mf-day');tile.appendChild(h('b',null,F.d.format(nd).replace(/\D/g,'')));tile.appendChild(h('span',null,new Intl.DateTimeFormat('ko-KR',{month:'long',timeZone:'Asia/Seoul'}).format(nd)));nl.appendChild(tile);nl.appendChild(mark(h('b','mf-t',nx.title),'upcoming','title','id='+nx.id));const s=h('small');const em=h('em');em.setAttribute('data-left',String(Date.parse(nx.due)));em.setAttribute('data-long','');s.appendChild(em);nl.appendChild(s)}else nl.appendChild(h('small','mut',mine.length?'남은 일정이 없어요.':'아직 내용이 정해지지 않았어요.'));return nl};
if(o.face==='card'){b.appendChild(head);b.appendChild(name);if(mine.length){b.appendChild(splitBar(m,mine));const ul=h('ul','comp');mine.forEach((x)=>{const li=h('li');li.appendChild(h('i','sw '+(x.x.kind==='광고비'?'ex':'cw')));li.appendChild(document.createTextNode(x.x.component));ul.appendChild(li)});b.appendChild(ul)}b.appendChild(nextEl());if(ex)b.appendChild(h('small','mut',exLine(ex)))}
else if(o.face==='ring'){const ring=h('div','mf-rg');if(m.coursework_pct!=null){donut(ring,m,mi);const ctr=h('div','dctr');ctr.appendChild(h('b',null,m.code));const s=h('span');s.appendChild(mark(h('span',null,String(m.coursework_pct)),'modules','coursework_pct',mi));s.appendChild(document.createTextNode('% 제작비'));ctr.appendChild(s);ring.appendChild(ctr)}else{ring.classList.add('none');ring.appendChild(h('b',null,m.code))}b.appendChild(ring);const side=h('div','mf-side');side.appendChild(name);side.appendChild(nextEl());b.appendChild(side)}
else{b.appendChild(h('div','mf-code',m.code.replace(/(\D+)(\d+)/,'$1 $2')));b.appendChild(name);const ft=h('div','mf-foot');const cr2=h('span');cr2.appendChild(mark(h('b',null,String(m.credits)),'modules','credits',mi));cr2.appendChild(document.createTextNode('명'));ft.appendChild(cr2);if(m.coursework_pct!=null){const s=h('span');s.appendChild(mark(h('b',null,String(m.coursework_pct)),'modules','coursework_pct',mi));s.appendChild(document.createTextNode('% 제작비'));ft.appendChild(s)}b.appendChild(ft);b.appendChild(nextEl())}
fitHide(b,o.face==='card'?['.comp',':scope>small.mut','.split','.mf-next small','.mf-h .mut','.mf-next']:(o.face==='ring'?['.mf-next small','.mf-next','.mf-n']:['.mf-next small','.mf-foot','.mf-next']));paintCd(b,ctx.now);return {tick:(n)=>paintCd(b,n)}}});

/* ---------- Exams ---------- */
const examRows=()=>{const mods=D.rows('modules')||[];return (D.rows('exams')||[]).map((e,i)=>{const t=e.date?Date.parse(e.date):NaN;const m=mods.find((x)=>x.code===e.code);return {e:e,i:i,t:t,name:m?m.module:(e.exam||e.code)}}).sort((a,b)=>(isNaN(a.t)?Infinity:a.t)-(isNaN(b.t)?Infinity:b.t))};
const roomOf=(e)=>e.room?String(e.room).replace(/^Block[^-]*-/,''):'';
def('exams',{name:'촬영 일정',cat:'프로젝트',icon:'cal',desc:'촬영마다 날짜, 시작 시간, 장소, 남은 시간을 보여 줍니다.',w:6,h:4,min:[3,2],max:[12,8],live:true,label:'촬영 일정',
faces:[F1('cards','카드'),F1('list','목록')],
opts:[TOG('room','장소 보기'),TOG('weight','준비율 보기'),TOG('past','지난 촬영 남기기')],o:{face:'cards',room:true,weight:true,past:false},
render(c,w,ctx){
if(!gate(c,['exams']))return;const o=w.o,now=ctx.now,all=examRows();const rows=o.past?all:all.filter((r)=>isNaN(r.t)||r.t>now);
const b=h('div','ag exw '+(o.face==='list'?'ag-list':'ag-cards'));c.appendChild(b);
if(!rows.length){b.appendChild(h('p','wmsg','남은 촬영이 없어요.'));return}
const scroll=h('div','ag-scroll');b.appendChild(scroll);const ul=h('ul','ag-l');scroll.appendChild(ul);
rows.forEach((r)=>{const e=r.e,where='code='+e.code,has=!isNaN(r.t),d=has?new Date(r.t):null,past=has&&r.t<=now,room=o.room?roomOf(e):'';
const when=has?F.t.format(d):'날짜 미정';
if(o.face==='list'){const li=h('li','al');li.appendChild(h('span','al-d',has?F.wdm.format(d):'미정'));li.appendChild(mark(h('span','code',e.code),'exams','code',where));const t=h('span','al-t');t.appendChild(mark(h('span',null,r.name),'modules','module',where));t.appendChild(document.createTextNode(' · '+when+(room?' · '+room:'')));li.appendChild(t);if(has&&!past){const em=h('em');em.setAttribute('data-left',String(r.t));li.appendChild(em)}else li.appendChild(h('em',null,past?'완료':''));ul.appendChild(li);return}
const li=h('li','row'+(past?' past':''));
if(has)li.appendChild(dTile(d));else{const t=h('div','dtile');t.append(h('span',null,'날짜'),h('b',null,'–'),h('span',null,'미정'));li.appendChild(t)}
const wt=h('div','what');wt.appendChild(mark(h('strong',null,r.name),'modules','module',where));
const sm=h('small');sm.appendChild(mark(h('span','code',e.code),'exams','code',where));sm.appendChild(document.createTextNode(' · '+when+(e.length?' · '+e.length:'')+(room?' · '+room:'')));wt.appendChild(sm);
if(o.weight&&e.weight_pct!=null){const p=h('small','ex-w');p.appendChild(mark(h('span',null,String(e.weight_pct)),'exams','weight_pct',where));p.appendChild(document.createTextNode('% 준비됨'));wt.appendChild(p)}
li.appendChild(wt);
if(has&&!past)li.appendChild(mkCd(r.t));else if(past)li.appendChild(h('span','mut','완료'));
ul.appendChild(li)});
const sq=['.cds','.ex-w','.what small','.dtile'];fitHide(scroll,sq.slice(0,2));fitItems(scroll,'.ag-l>li',null,sq);
const tick=(n)=>{if(!o.past&&rows.some((r)=>!isNaN(r.t)&&r.t<=n)){ctx.rerender();return}paintCd(b,n)};tick(now);return {tick:tick}}});

/* ---------- Quick facts ---------- */
const STAT=[['due7','7일 안의 일정'],['busy','가장 바쁜 주'],['exams','날짜 미정 촬영'],['end','분기 마감까지']];
def('stats',{name:'요약 숫자',cat:'일정',icon:'stats',desc:'꼭 필요한 숫자만 보여 줍니다. 이번 주 일정, 가장 바쁜 기간, 남은 날.',w:12,h:2,min:[3,2],roomy:true,max:[12,4],live:true,
faces:[F1('tiles','타일'),F1('spot','하나만 크게'),F1('sentence','문장')],
opts:[{k:'stat',label:'크게 볼 숫자',type:'select',choices:STAT,show:(o)=>o.face==='spot'}],o:{face:'tiles',stat:'due7'},
render(c,w,ctx){
if(!gate(c,['insights']))return;const o=w.o,r=D.ins();const b=h('div','sx sx-'+o.face);c.appendChild(b);if(!r){b.appendChild(h('p','wmsg','아직 숫자가 없어요.'));return}
const val={due7:[r.due7,'due7','7일 안에 시작하는 일정'],busy:[r.busy_n,'busy_n',r.busy_from?F.dm.format(new Date(r.busy_from))+'~'+F.dm.format(new Date(r.busy_to))+'에 몰린 일정':'가장 바쁜 7일의 일정'],exams:[r.exams_open,'exams_open','개 촬영 날짜 미정'],end:[r.days_to_end,'days_to_end','분기 마감까지 남은 날']};
if(o.face==='tiles'){['due7','busy','exams','end'].forEach((k)=>{const v=val[k];const f=h('div','sxt'+(k==='due7'&&v[0]>0?' lv-warn':''));f.appendChild(mark(h('b',null,String(v[0])),'insights',v[1],0));f.appendChild(h('span',null,v[2]));b.appendChild(f)});fitHide(b,['.sxt:nth-child(4)','.sxt:nth-child(3)','.sxt:nth-child(2)'])}
else if(o.face==='spot'){const v=val[o.stat]||val.due7;b.appendChild(mark(h('b','sx-big',String(v[0])),'insights',v[1],0));b.appendChild(h('p','sx-cap',v[2]))}
else{const p=h('p','sx-p');let cur=null;const sen=(n)=>{cur=h('span','sx-s sx-s'+n);p.appendChild(cur)};const add=(k,pre,post)=>{cur.appendChild(document.createTextNode(pre));cur.appendChild(mark(h('b',null,String(val[k][0])),'insights',val[k][1],0));cur.appendChild(document.createTextNode(post))};sen(1);add('due7','7일 안에 일정 ','개가 시작합니다. ');if(r.busy_n>=2){sen(2);add('busy',F.dm.format(new Date(r.busy_from))+'~'+F.dm.format(new Date(r.busy_to))+'에 ','개가 몰려 있습니다. ')}sen(3);add('end','분기 마감까지 ','일 남았습니다.');if(r.exams_open>0)add('exams',' 날짜 미정 촬영은 ','개입니다.');b.appendChild(p);fitHide(b,['.sx-s2','.sx-s3'])}}});

/* ---------- Month calendar ---------- */
def('calendar',{name:'월 달력',cat:'시간',icon:'cal',desc:'한 달 일정을 한눈에 봅니다. 날짜를 누르면 그날 일정이 나옵니다.',w:4,h:4,min:[3,3],roomy:true,max:[8,6],live:true,
faces:[F1('grid','격자'),F1('heat','농도'),F1('mini','미니')],
opts:[SEG('month','달',[['0','이번 달'],['1','다음 달']])],o:{face:'grid',month:'0'},
render(c,w,ctx){
if(!gate(c,['upcoming']))return;const o=w.o,now=ctx.now,ups=D.up()||[];const dn=new Date(now+OFF);let Y=dn.getUTCFullYear(),M=dn.getUTCMonth()+Number(o.month||0);if(M>11){M-=12;Y++}
const first=Date.UTC(Y,M,1)-OFF,days=new Date(Date.UTC(Y,M+1,0)).getUTCDate();const lead=(new Date(first+OFF).getUTCDay()+6)%7;
const b=h('div','cal cal-'+o.face);c.appendChild(b);const hd=h('div','cal-h');hd.appendChild(h('b',null,F.ml.format(new Date(first+12*HR))));hd.appendChild(h('span','mut',String(Y)));b.appendChild(hd);
const g=h('div','cal-g');g.setAttribute('role','grid');['월','화','수','목','금','토','일'].forEach((d)=>g.appendChild(h('span','cal-wd',d)));for(let i=0;i<lead;i++)g.appendChild(h('span','cal-x'));
const foot=h('div','cal-f');foot.setAttribute('aria-live','polite');const t0=mid(now);let pick=null;const cells=[];
const show=(t)=>{pick=t;cells.forEach((q)=>q.el.classList.toggle('sel',q.t===t));foot.replaceChildren();const its=ups.filter((u)=>mid(Date.parse(u.due))===t);const dd=new Date(t+12*HR);foot.appendChild(h('span','cal-fd',F.wdm.format(dd)));if(!its.length)foot.appendChild(h('span','mut','일정 없음'));its.forEach((u)=>{const p=h('span','cal-fi');setLv(p,lvOf(Date.parse(u.due)-now));p.appendChild(h('span','code',u.code+' '));p.appendChild(mark(h('span',null,u.title),'upcoming','title','id='+u.id));foot.appendChild(p)})};
for(let d=1;d<=days;d++){const t=first+(d-1)*DAY;const its=ups.filter((u)=>mid(Date.parse(u.due))===t);const cell=h('button','cal-d'+(t===t0?' me':'')+(t<t0?' past':'')+(its.length?' has':''));cell.type='button';cell.style.setProperty('--n',String(Math.min(its.length,3)));cell.appendChild(h('span',null,String(d)));if(its.length){setLv(cell,lvOf(Date.parse(its[0].due)-now));const dots=h('i','cal-dots');its.slice(0,3).forEach(()=>dots.appendChild(h('i')));cell.appendChild(dots)}cell.setAttribute('aria-label',F.wdm.format(new Date(t+12*HR))+(its.length?', 일정 '+its.length+'개':', 일정 없음'));cell.addEventListener('click',()=>show(t));g.appendChild(cell);cells.push({t:t,el:cell})}
b.appendChild(g);if(o.face!=='mini')b.appendChild(foot);
const firstDue=ups.find((u)=>{const t=mid(Date.parse(u.due));return t>=first&&t<first+days*DAY});show(t0>=first&&t0<first+days*DAY&&ups.some((u)=>mid(Date.parse(u.due))===t0)?t0:(firstDue?mid(Date.parse(firstDue.due)):(t0>=first&&t0<first+days*DAY?t0:first)))}});

/* ---------- Countdown to any date ---------- */
def('goal',{name:'디데이',cat:'개인',icon:'flag',desc:'원하는 날짜까지 남은 날을 셉니다. 캠페인 시작, 워크숍, 마감 등.',w:3,h:2,min:[2,2],max:[8,5],live:true,
faces:[F1('big','큰 숫자'),F1('dday','D-day'),F1('dots','날짜 점'),F1('ring','링')],
opts:[{k:'name',label:'이름',type:'text',ph:'분기 마감'},{k:'date',label:'날짜',type:'date'}],o:{face:'dday',name:'분기 마감',date:ymd(Date.parse(SEM_END))},
c:()=>({start:Date.now()}),
render(c,w,ctx){const o=w.o,now=ctx.now;const t=parseYmd(o.date);const b=h('div','gl gl-'+o.face);c.appendChild(b);
if(t==null){b.appendChild(h('p','wmsg','옵션에서 날짜를 고르세요.'));return}
const dd=Math.round((t-mid(now))/DAY);const nm=o.name||'날짜';const when=F.y.format(new Date(t+12*HR))+'년 '+F.wdm.format(new Date(t+12*HR));
if(o.face==='big'){const n=h('div','gl-n');const nb=h('b',null,'0');countUp(nb,Math.abs(dd),{instant:ctx.preview});n.appendChild(nb);n.appendChild(h('span',null,dd===0?'오늘':(dd>0?'일 남음':'일 지남')));b.appendChild(n);b.appendChild(h('p','gl-t',nm));b.appendChild(h('p','mut',when))}
else if(o.face==='dday'){b.appendChild(h('p','gl-t',nm));const ddb=h('b','gl-dd');if(dd===0)ddb.textContent='D-DAY';else{ddb.appendChild(document.createTextNode(dd>0?'D-':'D+'));const sp=h('span',null,'0');ddb.appendChild(sp);countUp(sp,Math.abs(dd),{instant:ctx.preview})}b.appendChild(ddb);b.appendChild(h('p','mut',when))}
else if(o.face==='dots'){const top=h('div','gl-top');top.appendChild(h('b',null,nm));top.appendChild(h('span','mut',dd>0?dd+'일':(dd===0?'오늘':'지남')));b.appendChild(top);const g=h('div','gl-dg');const n=clamp(dd,0,120);for(let i=0;i<n;i++){const e=h('i');if(i%7===6)e.classList.add('wk');g.appendChild(e)}if(dd>120)g.appendChild(h('span','mut','+'+(dd-120)));b.appendChild(g);requestAnimationFrame(()=>{const gb=g.getBoundingClientRect().bottom;g.querySelectorAll('i').forEach((e)=>{if(e.getBoundingClientRect().bottom>gb+.5)e.style.visibility='hidden'})})}
else{const start=Math.min(w.c.start||now,now);const fr=t>start?(now-start)/(t-start):1;const wr=h('div','gl-rg');radial(wr,null,fr,'',9);const ctr=h('div','dctr');ctr.appendChild(h('b',null,String(Math.max(dd,0))));ctr.appendChild(h('span',null,'일'));wr.appendChild(ctr);b.appendChild(wr);const s=h('div','gl-side');s.appendChild(h('b',null,nm));s.appendChild(h('span','mut',when));s.appendChild(h('span','mut',Math.round(clamp(fr,0,1)*100)+'% 지남'));b.appendChild(s)}}});

/* ---------- Note ---------- */
def('note',{name:'메모',cat:'개인',icon:'note',desc:'무엇이든 적습니다. 포스트잇, 줄 공책, 인용 카드, 포스터 모양이 있습니다.',w:3,h:3,min:[2,1],max:[12,8],
faces:[F1('sticky','포스트잇'),F1('plain','기본'),F1('lined','줄 공책'),F1('quote','인용'),F1('poster','포스터')],
o:{face:'sticky'},c:()=>({text:''}),
render(c,w,ctx){const b=h('div','nt nt-'+w.o.face);c.appendChild(b);if(w.o.face==='sticky')b.appendChild(h('i','tape'));
const ta=h('textarea','nt-ta');ta.value=w.c.text||'';ta.placeholder=w.o.face==='quote'?'기억할 한 줄…':'메모를 적으세요…';ta.setAttribute('aria-label','메모');ta.spellcheck=true;
ta.addEventListener('input',()=>{w.c.text=ta.value;ctx.save()});if(ctx.preview){ta.readOnly=true;ta.tabIndex=-1;if(!ta.value)ta.value=w.o.face==='quote'?'작은 디테일이 브랜드를 만든다.':'촬영 전날 소품 목록 다시 확인하기.'}b.appendChild(ta)}});

/* ---------- To-do ---------- */
def('todo',{name:'할 일',cat:'개인',icon:'todo',desc:'체크리스트입니다. 추가, 완료, 삭제가 되고 진행률을 링으로도 봅니다.',w:4,h:4,min:[2,2],max:[12,8],label:'할 일',
faces:[F1('list','체크리스트'),F1('ring','진행 링'),F1('chips','칩'),F1('minimal','미니멀')],
opts:[TOG('hide','완료 숨기기')],o:{face:'list',hide:false},c:()=>({items:[]}),
render(c,w,ctx){const o=w.o;const items=w.c.items||(w.c.items=[]);const b=h('div','td2 td2-'+o.face);c.appendChild(b);
let setR=null,ringN=null;if(o.face==='ring'){const top=h('div','td2-top');const rw=h('div','td2-rg');setR=radial(rw,null,0,'',11);ringN=h('b');rw.appendChild(ringN);top.appendChild(rw);const cap=h('div','td2-cap');cap.appendChild(h('b',null,'진행률'));const cs=h('span','mut');cap.appendChild(cs);top.appendChild(cap);b.appendChild(top);ringN.cap=cs}
const ul=h('ul','td2-l');b.appendChild(ul);
const sync=()=>{const n=items.length,d=items.filter((i)=>i.done).length;if(setR){setR(n?d/n:0);ringN.textContent=n?Math.round(d/n*100)+'%':'0%';ringN.cap.textContent=n+'개 중 '+d+'개 완료'}};
const draw=()=>{ul.replaceChildren();const L=o.hide?items.filter((i)=>!i.done):items;L.forEach((it)=>{const li=h('li','ti'+(it.done?' done':''));const cb=h('button','cbx');cb.type='button';cb.setAttribute('role','checkbox');cb.setAttribute('aria-checked',it.done?'true':'false');cb.setAttribute('aria-label',it.t+(it.done?' 완료 취소':' 완료'));cb.appendChild(icon('check',13));cb.addEventListener('click',()=>{it.done=!it.done;ctx.save();if(o.hide&&it.done){draw()}else{li.classList.toggle('done',it.done);cb.setAttribute('aria-checked',it.done?'true':'false')}sync()});
const tx=h('input','ti-t');tx.value=it.t;tx.size=Math.max(3,it.t.length);tx.setAttribute('aria-label','할 일');tx.addEventListener('input',()=>{it.t=tx.value;tx.size=Math.max(3,tx.value.length);ctx.save()});tx.addEventListener('keydown',(ev)=>{if(ev.key==='Enter'){ev.preventDefault();add.focus()}if(ev.key==='Backspace'&&!tx.value){ev.preventDefault();items.splice(items.indexOf(it),1);ctx.save();draw();sync();add.focus()}});
const del=btn('ti-x',it.t+' 삭제','x');del.addEventListener('click',()=>{items.splice(items.indexOf(it),1);ctx.save();draw();sync()});li.append(cb,tx,del);ul.appendChild(li)});
if(!items.length&&!ctx.preview)ul.appendChild(h('li','ti-empty','아직 없어요. 아래에서 추가하세요.'))};
const ad=h('div','ti-add');ad.appendChild(icon('plus',14));const add=h('input');add.placeholder='할 일 추가';add.setAttribute('aria-label','할 일 추가');add.addEventListener('keydown',(ev)=>{if(ev.key==='Enter'&&add.value.trim()){items.push({id:uid(),t:add.value.trim(),done:false});add.value='';ctx.save();draw();sync();const l=ul.lastChild;if(l&&l.scrollIntoView)l.scrollIntoView({block:'nearest'})}});ad.appendChild(add);b.appendChild(ad);
if(ctx.preview&&!items.length){items.push({t:'장소 계약',done:true},{t:'초대장 발송',done:false},{t:'최종 리허설',done:false})}
draw();sync()}});

/* ---------- Focus timer ---------- */
def('focus',{name:'집중 타이머',cat:'시간',icon:'timer',desc:'집중하고 쉬기를 반복하는 뽀모도로 타이머입니다.',w:3,h:3,min:[2,2],max:[8,5],
faces:[F1('ring','링'),F1('digits','숫자'),F1('bar','막대'),F1('tomato','횟수')],
opts:[SEG('len','집중',[['15','15분'],['25','25분'],['45','45분'],['50','50분']]),SEG('brk','휴식',[['5','5분'],['10','10분'],['15','15분']])],o:{face:'ring',len:'25',brk:'5'},
c:()=>({ph:'focus',end:null,rem:null,n:0,day:''}),
render(c,w,ctx){const o=w.o,s=w.c;const tot=()=>Number(s.ph==='focus'?o.len:o.brk)*MIN;const remaining=(now)=>s.end?Math.max(0,s.end-now):(s.rem!=null?s.rem:tot());
const today=ymd(ctx.now);if(s.day!==today){s.day=today;s.n=0}
const b=h('div','fo fo-'+o.face);c.appendChild(b);const ph=h('p','fo-ph');const tm=h('b','fo-t');let set=null;
if(o.face==='ring'){const wr=h('div','fo-rg');set=radial(wr,null,1,'',8);const ctr=h('div','dctr');ctr.append(tm,ph);wr.appendChild(ctr);b.appendChild(wr)}
else if(o.face==='bar'){b.append(ph,tm);const bar=h('div','pbar');const f=h('i');bar.appendChild(f);b.appendChild(bar);set=(fr)=>{f.style.width=(clamp(fr,0,1)*100)+'%'}}
else if(o.face==='tomato'){b.append(ph,tm);const dots=h('div','fo-dots');for(let i=0;i<4;i++)dots.appendChild(h('i',i<(s.n%4||(s.n&&s.n%4===0?4:0))?'on':null));b.appendChild(dots);b.appendChild(h('p','mut','오늘 '+s.n+'회'))}
else b.append(ph,tm);
const ctl=h('div','fo-c');const go=btn('fo-go','시작',null);const rs=btn('fo-b','처음으로','reset');const sk=btn('fo-b',(s.ph==='focus'?'휴식':'집중')+'으로 넘어가기','skip');ctl.append(rs,go,sk);b.appendChild(ctl);
const paint=(now)=>{const r=remaining(now);const L=left(r);tm.textContent=p2(L.m+L.h*60)+':'+p2(L.s);ph.textContent=s.ph==='focus'?(s.end?'집중 중':'집중'):(s.end?'쉬는 중':'휴식');b.classList.toggle('run',!!s.end);b.classList.toggle('brk',s.ph!=='focus');go.replaceChildren(icon(s.end?'pause':'play',18),h('span',null,s.end?'멈춤':(s.rem!=null?'계속':'시작')));go.setAttribute('aria-label',s.end?'멈춤':'시작');if(set)set(r/tot())};
const flip=()=>{if(s.ph==='focus'){s.n=(s.n||0)+1}s.ph=s.ph==='focus'?'break':'focus';s.end=null;s.rem=null;ctx.save();ctx.rerender()};
go.addEventListener('click',()=>{const now=Date.now();if(s.end){s.rem=Math.max(0,s.end-now);s.end=null}else{s.end=now+remaining(now);s.rem=null}ctx.save();paint(now)});
rs.addEventListener('click',()=>{s.end=null;s.rem=null;ctx.save();paint(Date.now())});sk.addEventListener('click',()=>{s.end=null;s.rem=null;if(s.ph==='focus')s.n=Math.max(0,s.n||0);s.ph=s.ph==='focus'?'break':'focus';ctx.save();ctx.rerender()});
paint(ctx.now);return {tick:(now)=>{if(s.end&&now>=s.end){flip();return}paint(now)}}}});

/* ---------- Links ---------- */
def('links',{name:'바로가기',cat:'개인',icon:'link',desc:'자주 쓰는 링크를 모아 둡니다.',w:4,h:3,min:[2,2],max:[12,6],label:'바로가기',
faces:[F1('tiles','타일'),F1('list','목록'),F1('chips','칩')],o:{face:'tiles'},c:()=>({items:[]}),
render(c,w,ctx){const items=w.c.items||(w.c.items=[]);const b=h('div','lk lk-'+w.o.face);c.appendChild(b);
const L=ctx.preview&&!items.length?[{t:'인스타그램',u:'https://www.instagram.com'},{t:'유튜브',u:'https://www.youtube.com'},{t:'드라이브',u:'https://drive.google.com'}]:items;
const host=(u)=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return u}};
const ul=h('div','lk-l');L.forEach((it)=>{const ok=safeUrl(it.u);const a=h(ok?'a':'span','lk-i');if(ok){a.href=it.u;a.target='_blank';a.rel='noopener noreferrer'}const av=h('span','lk-av',(it.t||host(it.u)||'?').trim().charAt(0).toUpperCase());av.style.setProperty('--hue',String([...(it.t||'x')].reduce((s,ch)=>s+ch.charCodeAt(0),0)*47%360));a.appendChild(av);const tx=h('span','lk-tx');tx.appendChild(h('b',null,it.t||host(it.u)));tx.appendChild(h('small',null,host(it.u)));a.appendChild(tx);if(!ctx.preview){const del=btn('lk-x',(it.t||'링크')+' 삭제','x');del.addEventListener('click',(ev)=>{ev.preventDefault();ev.stopPropagation();items.splice(items.indexOf(it),1);ctx.save();ctx.rerender()});a.appendChild(del)}ul.appendChild(a)});b.appendChild(ul);
if(ctx.preview)return;
const form=h('form','lk-add');const t=h('input');t.placeholder='이름';t.setAttribute('aria-label','링크 이름');const u=h('input');u.placeholder='https://';u.setAttribute('aria-label','주소');u.inputMode='url';const ok=btn('lk-ok','링크 추가','plus');ok.type='submit';form.append(t,u,ok);
form.addEventListener('submit',(ev)=>{ev.preventDefault();let v=u.value.trim();if(!v)return;if(!/^https?:\/\//i.test(v))v='https://'+v;if(!safeUrl(v))return;items.push({id:uid(),t:t.value.trim(),u:v});ctx.save();ctx.rerender()});b.appendChild(form);if(!items.length)b.appendChild(h('p','mut lk-hint','주소를 붙여넣고 Enter를 누르세요.'))}});

/* ---------- Progress ---------- */
def('progress',{name:'목표 진행률',cat:'개인',icon:'gauge',desc:'목표까지의 숫자를 봅니다. 팔로워, 예약, 판매 수 등.',w:3,h:2,min:[2,2],max:[8,4],label:'인스타그램 팔로워',
faces:[F1('bar','막대'),F1('ring','링'),F1('battery','배터리'),F1('steps','칸'),F1('number','숫자')],
opts:[{k:'target',label:'목표',type:'number',min:1},{k:'unit',label:'단위',type:'text',ph:'명'},{k:'step',label:'한 번에 더할 수',type:'number',min:1}],o:{face:'bar',target:5000,unit:'명',step:250},c:()=>({v:0}),
render(c,w,ctx){const o=w.o,s=w.c;const T=Math.max(1,Number(o.target)||1),st=Math.max(1,Number(o.step)||1);const b=h('div','pg2 pg2-'+o.face);c.appendChild(b);
const val=h('input','pg2-v');val.type='number';val.min='0';val.setAttribute('aria-label','현재 값');const of=h('span','pg2-of');const pc=h('span','pg2-pc');let set=null;
const num=h('div','pg2-num');num.append(val,of);
const foot=h('div','pg2-foot');const ctl=h('div','pg2-c');const mn=btn('fo-b',st+' 빼기','minus');const pl=btn('fo-b',st+' 더하기','plus');ctl.append(mn,pl);foot.append(pc,ctl);
if(o.face==='ring'){const wr=h('div','pg2-rg');set=radial(wr,null,0,'',10);const pin=h('b','pg2-rp');wr.appendChild(pin);b.appendChild(wr);const side=h('div','pg2-side');side.append(num,foot);b.appendChild(side);pc.classList.add('dup');set.pin=pin}
else if(o.face==='battery'){const bt=h('div','bat');const f=h('i');bt.appendChild(f);b.append(num,bt,foot);set=(fr)=>{f.style.width=(fr*100)+'%'}}
else if(o.face==='steps'){const g=h('div','steps');const n=Math.min(20,Math.max(4,Math.round(T/st)));const segs=[];for(let i=0;i<n;i++){const e=h('i');g.appendChild(e);segs.push(e)}b.append(num,g,foot);set=(fr)=>segs.forEach((e,i)=>e.classList.toggle('on',i<Math.round(fr*segs.length)))}
else if(o.face==='number'){b.append(num,foot)}
else{const bar=h('div','pbar');const f=h('i');bar.appendChild(f);b.append(num,bar,foot);set=(fr)=>{f.style.width=(fr*100)+'%'}}
const paint=()=>{const v=Number(s.v)||0;if(document.activeElement!==val)val.value=String(v);val.style.width=(Math.max(1,String(val.value||'0').length)+.35)+'ch';of.textContent='/ '+T.toLocaleString('ko-KR')+(o.unit||'');const fr=clamp(v/T,0,1);pc.textContent=Math.round(fr*100)+'%'+(v>=T?' \u00b7 달성':'');if(set){set(fr);if(set.pin)set.pin.textContent=Math.round(fr*100)+'%'}b.classList.toggle('done',v>=T)};
const put=(v)=>{s.v=Math.max(0,Math.round(v));ctx.save();paint()};mn.addEventListener('click',()=>put((Number(s.v)||0)-st));pl.addEventListener('click',()=>put((Number(s.v)||0)+st));val.addEventListener('input',()=>{val.style.width=(Math.max(1,val.value.length)+.35)+'ch'});val.addEventListener('change',()=>put(Number(val.value)||0));val.addEventListener('keydown',(ev)=>{if(ev.key==='Enter')val.blur()});
if(ctx.preview&&!s.v)s.v=Math.round(T*.46);paint()}});

/* ---------- Heading ---------- */
def('heading',{name:'제목',cat:'배치',icon:'heading',desc:'화면을 구역으로 나누는 제목입니다.',w:12,h:1,card:'none',min:[2,1],max:[12,3],
faces:[F1('title','제목'),F1('label','라벨'),F1('divider','구분선'),F1('banner','배너')],o:{face:'title'},c:()=>({text:'1분기 캠페인',sub:'1월부터 3월까지'}),
render(c,w,ctx){const s=w.c;const b=h('div','hdg hdg-'+w.o.face);c.appendChild(b);const t=h('input','hd-t');t.value=s.text||'';t.placeholder='제목';t.size=Math.max(6,(s.text||'').length+1);t.setAttribute('aria-label','제목');t.addEventListener('input',()=>{s.text=t.value;t.size=Math.max(6,t.value.length+1);ctx.save()});if(ctx.preview){t.readOnly=true;t.tabIndex=-1}
if(w.o.face==='divider'){b.append(h('i','hd-ln'),t,h('i','hd-ln'))}else b.appendChild(t);
if(w.o.face==='banner'||w.o.face==='title'){const sb=h('input','hd-s');sb.value=s.sub||'';sb.placeholder=w.o.face==='banner'?'아래 한 줄 추가':'설명 추가';sb.setAttribute('aria-label','제목 아래 글');sb.addEventListener('input',()=>{s.sub=sb.value;ctx.save()});if(ctx.preview){sb.readOnly=true;sb.tabIndex=-1}b.appendChild(sb)}}});

TB.parts={dial:dial,digits:digits,paintCd:paintCd};
})();
