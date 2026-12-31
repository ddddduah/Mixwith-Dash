/* The Board의 기본 코드: 도우미 함수, 테마, 아이콘, 데이터 접근. window.TB로 다른 파일과 공유합니다.
   한국어, 서울 시간, MIXWITH 테마로 바꾼 사본입니다. */
(() => {
dash.calc('upcoming',{title:'남은 일정',description:'아직 지나지 않은 일정.',inputs:['deadlines'],fn:(deadlines)=>{const now=Date.now();return deadlines.map((d)=>Object.assign({},d,{ms_left:Date.parse(d.due)-now,big:d.kind==='캠페인'})).filter((d)=>d.ms_left>0).sort((a,b)=>a.ms_left-b.ms_left)}});
dash.calc('insights',{title:'요약 숫자',description:'7일 안의 일정, 가장 바쁜 7일, 날짜 미정 촬영, 분기 마감까지 남은 날.',inputs:['upcoming','exams'],fn:(upcoming,exams)=>{const DAY=864e5,OFF=324e5,END=Date.parse(window.SAMPLE_END);const mid=(ms)=>Math.floor((ms+OFF)/DAY)*DAY-OFF;const now=Date.now();const due7=upcoming.filter((u)=>u.ms_left<=7*DAY).length;let best={n:0,from:null,to:null};upcoming.forEach((u)=>{const t=Date.parse(u.due);const win=upcoming.filter((v)=>{const s=Date.parse(v.due);return s>=t&&s<t+7*DAY});if(win.length>best.n)best={n:win.length,from:win[0].due,to:win[win.length-1].due}});return [{due7:due7,busy_n:best.n,busy_from:best.from,busy_to:best.to,exams_open:exams.filter((e)=>!e.date).length,days_to_end:Math.round((mid(END)-mid(now))/DAY)}]}});

const TB=window.TB=window.TB||{};
TB.W={};
const TZ='Asia/Seoul',DAY=864e5,HR=36e5,MIN=6e4,OFF=324e5;
const SEM_END=window.SAMPLE_END;
const mkF=(o,l)=>new Intl.DateTimeFormat(l||'ko-KR',Object.assign({timeZone:TZ},o));
const F={wd:mkF({weekday:'short'}),wdl:mkF({weekday:'long'}),dm:mkF({day:'numeric',month:'short'}),wdm:mkF({weekday:'short',day:'numeric',month:'short'}),t:mkF({hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),d:mkF({day:'numeric'},'en-GB'),m:mkF({month:'short'}),ml:mkF({month:'long'}),y:mkF({year:'numeric'},'en-GB')};
const mid=(ms)=>Math.floor((ms+OFF)/DAY)*DAY-OFF;
const wkStart=(ms)=>{const t=mid(ms);return t-((new Date(t+OFF).getUTCDay()+6)%7)*DAY};
const lvOf=(ms)=>{if(ms<DAY)return 'now';const d=Math.floor(ms/DAY);if(d<=3)return 'hot';if(d<=7)return 'warn';if(d<=14)return 'soon';return 'calm'};
const CAP={calm:'다음 일정',soon:'다음 일정',warn:'7일 안에 시작',hot:'3일 안에 시작',now:'24시간 안에 시작'};
const p2=(n)=>String(n).padStart(2,'0');
const dWhen=(iso)=>{const d=new Date(iso);return F.wdm.format(d)+' '+F.t.format(d)};
const ymd=(ms)=>{const d=new Date(ms+OFF);return d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate())};
const parseYmd=(s)=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return null;const t=Date.parse(s+'T00:00:00+09:00');return isNaN(t)?null:t};
const left=(ms)=>{ms=Math.max(0,ms);return{d:Math.floor(ms/DAY),h:Math.floor(ms%DAY/HR),m:Math.floor(ms%HR/MIN),s:Math.floor(ms%MIN/1000)}};
const bigLeft=(ms)=>{if(ms>=DAY){const d=Math.floor(ms/DAY);return [String(d),'일 남음']}if(ms>=HR){const h=Math.floor(ms/HR);return [String(h),'시간 남음']}const m=Math.max(0,Math.ceil(ms/MIN));return [String(m),'분 남음']};
const shortLeft=(ms)=>ms>=DAY?Math.floor(ms/DAY)+'일':(ms>=HR?Math.floor(ms/HR)+'시간':Math.max(1,Math.ceil(ms/MIN))+'분');

const h=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const NS='http://www.w3.org/2000/svg';
const sv=(tag,a,p)=>{const e=document.createElementNS(NS,tag);if(a)for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
const mark=(e,src,field,row)=>{e.setAttribute('data-source',src);e.setAttribute('data-field',field);if(typeof row==='number')e.setAttribute('data-row',String(row));else if(row)e.setAttribute('data-where',row);return e};
const setLv=(e,L)=>{Array.from(e.classList).forEach((c)=>{if(c.indexOf('lv-')===0)e.classList.remove(c)});if(L)e.classList.add('lv-'+L)};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const uid=()=>Math.random().toString(36).slice(2,9);
const safeUrl=(u)=>/^https?:\/\//i.test(String(u||'').trim());
const reduced=()=>!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);

const circ=(cx,cy,r)=>'M'+(cx-r)+' '+cy+'a'+r+' '+r+' 0 1 0 '+(2*r)+' 0a'+r+' '+r+' 0 1 0 '+(-2*r)+' 0';
const ICONS={
plus:['M12 5v14M5 12h14'],x:['M6 6l12 12M18 6L6 18'],check:['M5 12.5l4.5 4.5L19 7'],minus:['M6 12h12'],
sliders:['M4 7h9M17 7h3M4 17h3M11 17h9',circ(15,7,2),circ(9,17,2)],menu:['M4 7h16M4 12h16M4 17h16'],
chevL:['M15 5l-7 7 7 7'],chevR:['M9 5l7 7-7 7'],chevD:['M6 9l6 6 6-6'],chevU:['M6 15l6-6 6 6'],
trash:['M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13'],copy:['M9 9h11v11H9z','M5 15V4h11'],
undo:['M9 14L4 9l5-5','M4 9h11a5 5 0 0 1 0 10h-4'],redo:['M15 14l5-5-5-5','M20 9H9a5 5 0 0 0 0 10h4'],
palette:['M12 3a9 9 0 1 0 0 18c1.7 0 2.2-1.2 1.7-2.3-.5-1 .2-2.2 1.4-2.2H18a3 3 0 0 0 3-3c0-5.6-4-10.5-9-10.5z','M7.5 11h.01M9.5 7h.01M14.5 7h.01M17 11h.01'],
more:['M5 12h.01M12 12h.01M19 12h.01'],play:['M8 5.5v13l10.5-6.5z'],pause:['M9 5v14M15 5v14'],
reset:['M4 12a8 8 0 1 0 2.6-5.9','M4 4v5h5'],skip:['M6 6l8 6-8 6zM18 6v12'],
link:['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1','M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'],
ext:['M14 4h6v6M20 4l-9 9','M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5'],
side:['M4 5h16v14H4z','M9.5 5v14'],grid:['M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
edit:['M4 20h4L19 9l-4-4L4 16z','M13.5 6.5l4 4'],up:['M12 19V5M6 11l6-6 6 6'],down:['M12 5v14M6 13l6 6 6-6'],
target:[circ(12,12,8.5),circ(12,12,4.5),'M12 12h.01'],cal:['M4 6h16v14H4zM4 10h16M8 3v5M16 3v5'],clock:[circ(12,12,8.5),'M12 7.5V12l3 2'],
list:['M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01'],note:['M5 4h14v10l-6 6H5z','M13 20v-6h6'],
todo:['M4 5h5v5H4zM4 14h5v5H4z','M12 7.5h8M12 16.5h8','M5.5 16.5l1.2 1.2 2-2.4'],timer:[circ(12,13.5,7.5),'M12 10v3.5l2 1.5M9.5 3h5'],
ruler:['M3 15h18M6 15v-4M10 15v-6M14 15v-4M18 15v-6'],bars:['M5 20V11M12 20V5M19 20v-7'],book:['M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z','M5 18a2 2 0 0 1 2-2h12'],
flag:['M5 21V4h12l-2.5 4L17 12H5'],gauge:['M4 16a8 8 0 1 1 16 0','M12 16l4-5'],heading:['M6 4v16M18 4v16M6 12h12'],
stats:['M4 20h16','M7 16v-5M12 16V6M17 16v-8'],sun:[circ(12,12,4),'M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4'],
layers:['M12 4l8 4-8 4-8-4z','M4 12l8 4 8-4M4 16l8 4 8-4'],sparkle:['M12 3.5l1.9 5.6 5.6 1.9-5.6 1.9-1.9 5.6-1.9-5.6-5.6-1.9 5.6-1.9z'],
drag:['M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01'],eye:['M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z',circ(12,12,3)],
moon:['M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z'],search:[circ(11,11,6.5),'M16 16l4.5 4.5'],grad:['M2.5 9.5L12 5l9.5 4.5L12 14z','M6.5 11.5v4.2c1.6 1.4 3.4 2.1 5.5 2.1s3.9-.7 5.5-2.1v-4.2','M21.5 9.5v5'],code:['M8.5 8l-4 4 4 4','M15.5 8l4 4-4 4','M13.5 5.5l-3 13'],briefcase:['M3.5 8h17v11h-17z','M8.5 8V5.5h7V8','M3.5 13h17'],dumbbell:['M6.5 7.5v9','M17.5 7.5v9','M3.5 10v4','M20.5 10v4','M6.5 12h11'],leaf:['M5 19.5C5 11 10.5 5 19.5 4.5 19 13.5 13 19 5 19.5z','M5 19.5l8-8'],star:['M12 4l2.4 5 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4L4.2 9.8l5.4-.8z'],heart:['M12 19.5s-7-4.3-7-9.4A4 4 0 0 1 12 7.6a4 4 0 0 1 7 2.5c0 5.1-7 9.4-7 9.4z'],home:['M4.5 11L12 4.5l7.5 6.5','M6.5 9.5v9.5h11V9.5'],send:['M20.5 3.5L3.5 10.5l7 2.5 2.5 7z','M20.5 3.5l-10 9.5'],music:['M9 17.5V6l10.5-2v11.5',circ(6.5,17.5,2.5),circ(17,15.5,2.5)],camera:['M4 8h3.5l1.8-2.5h5.4L16.5 8H20v11H4z',circ(12,13,3.3)],flask:['M9 3.5h6','M10 3.5v6l-5 8.6A1.5 1.5 0 0 0 6.3 20.5h11.4a1.5 1.5 0 0 0 1.3-2.4l-5-8.6v-6','M7.5 15h9'],coffee:['M4.5 9h12v4.5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z','M16.5 10.5h1.5a2.5 2.5 0 0 1 0 5h-1.5','M8.5 3.5v3M12.5 3.5v3'],folder:['M3.5 6.5h6l2 2h9v10.5h-17z'],globe:[circ(12,12,8.5),'M3.5 12h17','M12 3.5c2.8 3.2 2.8 13.8 0 17M12 3.5c-2.8 3.2-2.8 13.8 0 17'],bolt:['M13 3.5L5.5 13.5h6l-1 7 7.5-10h-6z'],pin:['M12 21s-6.5-6.2-6.5-11a6.5 6.5 0 0 1 13 0c0 4.8-6.5 11-6.5 11z',circ(12,10,2.3)],arrowR:['M5 12h14M13 6l6 6-6 6'],arrowL:['M19 12H5M11 6l-6 6 6 6'],enter:['M9 10l-5 5 5 5','M20 4v7a4 4 0 0 1-4 4H4']};
const icon=(name,size)=>{const s=sv('svg',{viewBox:'0 0 24 24',width:size||18,height:size||18,'aria-hidden':'true',class:'ic',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round'});(ICONS[name]||ICONS.sparkle).forEach((d)=>sv('path',{d:d},s));return s};
const btn=(cls,label,ic,text)=>{const b=h('button',cls);b.type='button';if(label)b.setAttribute('aria-label',label);if(ic)b.appendChild(icon(ic,16));if(text!=null)b.appendChild(h('span',null,text));return b};

/* Palettes. Each theme is a base surface, ink and accent for light and dark; every
   neumorphic token (shadows, highlights, convex gradients) is derived from the base. */
const THEMES=[
['mixwith','MIXWITH',{bg:'#eceff4',ink:'#161d3a',acc:'#0086cd'},{bg:'#191d2b',ink:'#eceff8',acc:'#22a0e6'}],
['porcelain','Porcelain',{bg:'#eceef1',ink:'#1d1f23',acc:'#ee6a2b'},{bg:'#1b1c1f',ink:'#ececee',acc:'#ff7a3d'}],
['lavender','Lavender',{bg:'#edeef3',ink:'#1e1f29',acc:'#6f6be0'},{bg:'#1b1b20',ink:'#ececf2',acc:'#a29fff'}],
['ocean','Ocean',{bg:'#ebeef2',ink:'#1b2129',acc:'#2f6fdf'},{bg:'#1a1c20',ink:'#eaedf2',acc:'#6aa1ff'}],
['sage','Sage',{bg:'#eceee9',ink:'#1f241f',acc:'#3d8a5c'},{bg:'#1b1d1b',ink:'#eaeeea',acc:'#6cc08c'}],
['rose','Rose',{bg:'#efeced',ink:'#261f22',acc:'#d4426a'},{bg:'#1e1b1c',ink:'#f0eaec',acc:'#ff7898'}],
['sand','Sand',{bg:'#efede8',ink:'#26231d',acc:'#c0841c'},{bg:'#1d1c19',ink:'#efece4',acc:'#e8b04c'}],
['linen','Linen',{bg:'#ece8e4',ink:'#2a2522',acc:'#d9654a'},{bg:'#1f1c1a',ink:'#efe9e4',acc:'#ff8a6a'}],
['mono','Mono',{bg:'#ededed',ink:'#161616',acc:'#161616'},{bg:'#1a1a1a',ink:'#f2f2f2',acc:'#f2f2f2'}]];
const OLDLOOK={slate:'ocean',clay:'porcelain',plum:'lavender',ink:'mono',cloud:'ocean',lilac:'lavender',honey:'sand',blush:'rose',lagoon:'ocean',graphite:'mono'};
const ACCENTS=[['tangerine','Orange','#ee6a2b','#ff7a3d'],['coral','Coral','#e05a4a','#ff8070'],['honey','Amber','#c98a1c','#e8b04c'],['sage','Green','#3d8a5c','#6cc08c'],['teal','Teal','#1a8f9a','#4cc6d1'],['sky','Blue','#2f6fdf','#6aa1ff'],['periwinkle','Lavender','#6f6be0','#a29fff'],['lilac','Violet','#8c5fd4','#b99cff'],['rose','Rose','#d4426a','#ff7898'],['graphite','Graphite','#3a3b40','#d0d1d6']];
const OLDACC={blue:'sky',indigo:'periwinkle',violet:'lilac',pink:'rose',red:'coral',orange:'tangerine',amber:'honey',green:'sage'};
const rgb=(h)=>{h=h.replace('#','');return [0,2,4].map((i)=>parseInt(h.slice(i,i+2),16))};
const hex=(c)=>'#'+c.map((v)=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('');
const mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const rgba=(c,a)=>'rgba('+c.map(Math.round).join(',')+','+a+')';
/* Every surface token comes from the base colour: soft, low-contrast shadows like a real lit surface. */
const tokens=(id,dark)=>{const th=theme(id);const T=th[dark?3:2];const bg=rgb(T.bg),ink=rgb(T.ink),W=[255,255,255],K=[0,0,0];
const lo=bg.map((v)=>v*.6);
return dark?{bg:T.bg,ink:T.ink,acc:T.acc,mut:hex(mixc(ink,bg,.4)),hi:hex(mixc(bg,W,.08)),lo:hex(mixc(bg,K,.5)),card:hex(mixc(bg,W,.045)),
'sh-d':rgba(K,.58),'sh-l':rgba(W,.04),'cv1':hex(mixc(bg,W,.05)),'cv2':hex(mixc(bg,W,.018)),'rim-l':rgba(W,.055),'rim-d':rgba(K,.25),cw:hex(mixc(ink,bg,.1)),ex:T.acc,on:'#141414'}
:{bg:T.bg,ink:T.ink,acc:T.acc,mut:hex(mixc(ink,bg,.34)),hi:hex(mixc(bg,W,.85)),lo:hex(lo),card:hex(mixc(bg,W,.6)),
'sh-d':rgba(lo,.38),'sh-l':rgba(W,1),'cv1':hex(mixc(bg,W,.22)),'cv2':hex(bg),'rim-l':rgba(W,.8),'rim-d':rgba(lo,.08),cw:hex(mixc(ink,bg,.04)),ex:T.acc,on:'#ffffff'}};
const SURFACES=[['soft','소프트','페이지에서 떠오른 면'],['flat','플랫','깔끔한 카드, 옅은 그림자'],['glass','글라스','뒤가 비치는 유리'],['bold','볼드','굵은 테두리, 진한 그림자']];
const CARDS=[['auto','보드'],['soft','볼록'],['inset','오목'],['flat','플랫'],['glass','글라스'],['tint','틴트'],['solid','단색'],['bold','볼드'],['none','없음']];
const BGS=[['plain','민무늬'],['dots','점'],['grid','모눈'],['paper','종이']];
const FONTS=[['sans','고딕'],['rounded','둥근 고딕'],['serif','명조'],['mono','고정폭']];
const CORNERS=[['round','둥글게'],['soft','살짝'],['sharp','각지게']];
const DENSITY=[['cozy','여유 있게'],['compact','촘촘하게']];
const MODES=[['auto','Auto'],['light','Light'],['dark','Dark']];
const theme=(id)=>THEMES.find((t)=>t[0]===(OLDLOOK[id]||id))||THEMES[0];
const accent=(id)=>ACCENTS.find((a)=>a[0]===(OLDACC[id]||id))||null;

/* Data access. Widgets call these inside the board drawing. */
const D={
st(ids){let s='ok';ids.forEach((id)=>{const d=dash.data(id);if(d.status==='ok')return;if(d.status==='loading')s='loading';else if(s!=='loading')s=d.status});return s},
rows(id){const s=dash.data(id);return s.status==='ok'&&Array.isArray(s.data)?s.data:null},
up(){const r=D.rows('upcoming');return r?r.filter((u)=>Date.parse(u.due)>Date.now()):null},
ins(){const r=D.rows('insights');return r&&r.length?r[0]:null},
target(src){const up=D.up()||[];src=src||'next';if(src==='next')return up[0]||null;if(src==='cw')return up.find((u)=>u.kind==='캠페인')||null;if(src==='exam')return up.find((u)=>u.kind==='촬영')||null;if(src.indexOf('mod:')===0){const c=src.slice(4);return up.find((u)=>u.code===c&&u.big)||up.find((u)=>u.code===c)||null}if(src.indexOf('id:')===0){const i=src.slice(3);return up.find((u)=>u.id===i)||null}return up[0]||null},
key(){return ['upcoming','insights','modules','components','exams','deadlines'].map((id)=>{const d=dash.data(id);return d.status+':'+(Array.isArray(d.data)?d.data.length:'-')}).join('|')}};

/* Status placeholders inside a widget. Returns true when the data is ready. */
const gate=(b,ids)=>{const s=D.st(ids);if(s==='ok')return true;b.replaceChildren();if(s==='loading'){const k=h('div','skel');k.appendChild(h('i'));k.appendChild(h('i'));k.appendChild(h('i'));b.appendChild(k)}else if(s==='error'){b.appendChild(h('p','wmsg','불러오지 못했어요. 새로고침해 주세요.'))}else{b.appendChild(h('p','wmsg','데이터를 기다리는 중이에요.'))}return false};
const empty=(b,text,sub)=>{const e=h('div','wempty');e.appendChild(h('p','we-t',text));if(sub)e.appendChild(h('p','we-s',sub));b.appendChild(e);return e};

/* Numbers that count up the first time they appear; arcs that draw in. */
const countUp=(el,to,opt)=>{const n=Number(to);if(!isFinite(n)||n<=0||n>9999||reduced()||(opt&&opt.instant)){el.textContent=String(to);return}if(el._ct===String(to))return;const from=el._ct==null?0:Number(el._ct)||0;el._ct=String(to);const t0=performance.now(),dur=opt&&opt.dur||900;cancelAnimationFrame(el._raf);const step=(t)=>{const k=Math.min(1,(t-t0)/dur);const e=1-Math.pow(1-k,4);el.textContent=String(Math.round(from+(n-from)*e));if(k<1)el._raf=requestAnimationFrame(step)};el.textContent=String(from);el._raf=requestAnimationFrame(step)};
const later=(fn)=>requestAnimationFrame(()=>requestAnimationFrame(fn));

/* Icons a board can wear (line icons, no emoji). Old emoji icons map onto these. */
const BOARD_ICONS=['layers','grad','book','code','briefcase','folder','target','cal','todo','timer','stats','edit','flask','globe','home','heart','star','leaf','dumbbell','music','camera','coffee','send','bolt','sun','moon','flag','pin'];
const EMOJI_ICON={'\ud83c\udf93':'grad','\ud83d\udcda':'book','\ud83d\udcbb':'code','\ud83e\udde0':'layers','\ud83d\udee0\ufe0f':'briefcase','\ud83c\udf45':'timer','\ud83d\uddd3\ufe0f':'cal','\ud83d\udcdd':'edit','\u2705':'todo','\ud83c\udfaf':'target','\ud83d\ude80':'send','\ud83c\udf31':'leaf','\ud83d\udd25':'bolt','\u2b50':'star','\ud83c\udf19':'moon','\u2600\ufe0f':'sun','\ud83c\udfa8':'edit','\ud83c\udfb5':'music','\ud83c\udfc3':'dumbbell','\u2615':'coffee','\ud83e\uddea':'flask','\ud83d\udcca':'stats','\ud83d\udca1':'bolt','\ud83c\udfe0':'home','\ud83d\udcbc':'briefcase','\ud83e\udd4b':'dumbbell','\ud83d\udcf7':'camera','\ud83d\udcac':'send','\ud83c\udfc6':'star','\u2728':'layers','\ud83d\udccb':'layers'};
const boardIcon=(v)=>BOARD_ICONS.indexOf(v)>=0?v:(EMOJI_ICON[v]||'layers');

Object.assign(TB,{ICONS,BOARD_ICONS,boardIcon,TZ,DAY,HR,MIN,OFF,SEM_END,F,mid,wkStart,lvOf,CAP,p2,dWhen,ymd,parseYmd,left,bigLeft,shortLeft,h,sv,mark,setLv,clamp,uid,safeUrl,reduced,icon,btn,THEMES,ACCENTS,OLDLOOK,OLDACC,tokens,countUp,later,SURFACES,CARDS,BGS,FONTS,CORNERS,DENSITY,MODES,theme,accent,D,gate,empty,
def:(type,spec)=>{spec.type=type;TB.W[type]=spec}});
})();
