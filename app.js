'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const GO='"Hiragino Sans","Yu Gothic","YuGothic","Noto Sans JP","Noto Sans CJK JP","Meiryo",sans-serif';
const Y='#ffd84d',K='#1a1a1a',KEY='shokaku-mensetsu-v1',HASH='744ffe74390f2c4bd8a7c21d54c2cfb4099573975c23fa9414da648e96cf7231';
const CF=[['t','した事を一言で','例：朝の点検を、紙からボードに変えた',40],['me','その中で、自分がした事','例：点検の順番を並べ替え、1週間ためして直した',60],['num','前と後の違い（数字でも様子でも）','例：1日30分かかっていたのが10分に',50],['ppl','周りの人の動き','例：反対していた先輩が、2週間後に手伝ってくれた',60],['miss','うまくいかなかった所','例：最初の週は記入もれが続いた',60],['next','次の役職でどう生かすか','例：ほかの班にも、同じ形で広げたい',60]];
const EX={t:'朝の点検を、紙からボードに変えた',me:'点検の順番を並べ替え、1週間ためして直した',num:'1日30分が10分になった',ppl:'',miss:'最初の週は記入もれが続いた',next:''};
const blankCard=()=>({t:'',me:'',num:'',ppl:'',miss:'',next:''});
const fresh=()=>({r:'主任',sec:60,day:'',memo:'',own:[],cards:[blankCard(),blankCard(),blankCard()],ans:{},log:{}});
let S=load(),FULL=false;
function valid(o){return o&&typeof o==='object'&&Array.isArray(o.cards)&&o.cards.length===3&&o.ans&&typeof o.ans==='object'&&o.log&&typeof o.log==='object'}
function clean(o){const s=(v,n)=>String(v==null?'':v).replace(/[\r\n]+/g,' ').slice(0,n).replace(/[\uD800-\uDFFF]/gu,''),z=fresh();z.r=o.r==='係長'?'係長':'主任';z.sec=[30,60,180].includes(o.sec)?o.sec:60;z.day=s(o.day,16);z.memo=s(o.memo,40);
 z.cards=o.cards.map(c=>Object.fromEntries(CF.map(([k,,,n])=>[k,s(c&&c[k],n)])));
 z.own=(Array.isArray(o.own)?o.own:[]).slice(0,30).filter(x=>x&&x.q).map((x,i)=>({i:/^u\d+$/.test(x.i)?x.i:'u'+(9000+i),q:s(x.q,90)})).filter((x,i,a)=>a.findIndex(y=>y.i===x.i)===i);for(const q of[...ALL,...z.own]){const a=o.ans[q.i],l=o.log[q.i];if(a&&Array.isArray(a.a))z.ans[q.i]={a:[0,1,2].map(i=>s(a.a[i],80)),c:[0,1,2].includes(a.c)?a.c:-1};if(l)z.log[q.i]={n:Math.max(0,Math.round(+l.n)||0),w:!!l.w,m:s(l.m,60)}}return z}
function load(){try{const o=JSON.parse(localStorage.getItem(KEY));if(valid(o))return clean(o)}catch(e){}return fresh()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));$('#saved').textContent='この端末に保存しました。'}catch(e){$('#saved').textContent='この端末には保存できません。「控えを書き出す」を使ってください。'}}

/* ---- 質問を選ぶ ---- */
const R=t=>t.replace(/\{r\}/g,S.r);
const OWN='自分で足した質問',FREE=2;
const own=()=>S.own.map(o=>({...o,g:OWN,f:1,n:'足した質問です。結論から短く答えます',s:['結論','そう言える場面や理由','これからどうするか'],d:['もう少し具体的に、場面を1つ挙げてください。','それは、あなた自身がした事ですか。','同じ事がまた起きたら、どうしますか。']}));
const every=()=>[...ALL,...own()];
const pool=()=>every().filter(q=>(FULL||q.f)&&(!q.k||S.r==='係長'));
const cardFor=q=>{const a=S.ans[q.i];if(a&&a.c>=0&&S.cards[a.c].t)return S.cards[a.c];return q.au?S.cards.find(c=>c.t.trim())||null:null};
const rnd=n=>Math.floor(Math.random()*n),shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
/* 深掘りの順：自分の言葉を突く → 空いた欄を突く → その質問だけの深掘り → 残り */
function deep(q){const c0=q.c&&cardFor(q);if(!c0&&!q.au)return shuf(q.d).map(R);const c=c0||blankCard(),ks=['num','me','ppl','miss','next'].sort((a,b)=>q.c.includes(b)-q.c.includes(a));
 const cut=v=>v.trim().replace(/[。．、]+$/,'');const ok=[],no=[];for(const k of ks){const v=cut(c[k]);if(v)ok.push(R(shuf(DEEP[k].ok)[0]).replace('{v}',()=>v));else no.push(R(shuf(DEEP[k].no)[0]))}
 return[ok.shift(),no.shift(),...q.d.map(R),...ok,...no].filter(Boolean)}

/* ---- 練習 ---- */
let P=null,tick=null,last='';
const mmss=s=>{const a=Math.abs(Math.trunc(s));return(s<0?'+':'')+Math.floor(a/60)+':'+String(a%60).padStart(2,'0')};
function pickOne(weak){let L=pool();if(weak)L=L.filter(q=>S.log[q.i]&&S.log[q.i].w);if(L.length>1)L=L.filter(q=>q.i!==last);if(!L.length)return null;
 const w=L.map(q=>{const l=S.log[q.i];return !l?3:l.w?4:1});let x=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<L.length;i++){x-=w[i];if(x<=0)return L[i]}return L[L.length-1]}
function start(list,mode,quiet){P={list,mode,i:0,ph:'ready',res:[]};stage(!quiet)}
function course(){const g=n=>shuf(pool().filter(q=>q.g===n)),c=g('これまでの仕事'),d=g('人と動く'),e=g('こんな時どうする'),f=g('会社のこと'),id=i=>ALL.find(q=>q.i===i);return[id('a1'),id('b1'),g('なぜ上がりたいか').find(q=>q.i!=='b1'),c[0],c[1],d[0],Math.random()<.5?e[0]:f[0],id('g2')]}
function clock(up,sec){clearInterval(tick);P.t0=performance.now();P.lim=sec;const f=()=>{const e=(performance.now()-P.t0)/1000,c=$('#ck');if(!c)return clearInterval(tick);const v=up?e:sec-e;c.textContent=mmss(up?v:v>0?Math.ceil(v):v);c.classList.toggle('hot',!up&&v<=10)};f();tick=setInterval(f,200)}
const used=()=>Math.round((performance.now()-P.t0)/1000);
function stage(focus){clearInterval(tick);const s=$('#stage'),q=P&&P.list[P.i];s.replaceChildren();const add=(...k)=>s.append(...k),btn=(t,fn,cls='')=>{const b=el('button',{type:'button',textContent:t,className:cls});b.onclick=fn;return b};
 lock();if(P&&P.ph==='end')return end();if(!q)return;const top=(r)=>el('div',{className:'top'},el('span',{textContent:S.r+'の面接　'+q.g}),el('span',{textContent:r||(P.mode==='all'?`${P.i+1} / ${P.list.length}問`:'')}));
 const order=()=>{const a=S.ans[q.i],o=el('ol',{className:'ord'});q.s.forEach((t,i)=>o.append(el('li',{textContent:R(t)+(a&&a.a[i].trim()?'：'+a.a[i]:'')})));return o};
 const act=el('div',{className:'act'});
 if(P.ph==='ready'){add(top(),el('p',{className:'qq',textContent:R(q.q)}),el('div',{className:'ck',id:'ck',textContent:mmss(S.sec)}));
  act.append(btn('声に出して答える',()=>{P.ph='talk';stage(true)},'go big'));const o=order();o.hidden=true;const t=btn('話す順を見る',()=>{o.hidden=!o.hidden;t.textContent=o.hidden?'話す順を見る':'話す順をかくす';t.setAttribute('aria-expanded',!o.hidden)});t.setAttribute('aria-expanded',false);act.append(t);if(P.mode!=='all')act.append(btn('別の質問にする',()=>{last=q.i;const n=pickOne(P.mode==='weak');if(n)start([n],P.mode)}));add(o,act)}
 else if(P.ph==='talk'){add(top(),el('p',{className:'qq',textContent:R(q.q)}),el('div',{className:'ck',id:'ck'}));clock(false,S.sec);
  act.append(btn('話し終えた',()=>{P.used=used();P.deep=deep(q);P.ck={};P.di=0;P.stuck=0;P.ph=P.deep.length?'deep':'check';stage(true)},'go big'));add(act)}
 else if(P.ph==='deep'){add(top(`深掘り ${P.di+1}`),el('p',{className:'qq',textContent:P.deep[P.di]}),el('div',{className:'ck',id:'ck'}));clock(true);
  const nx=st=>{if(st)P.stuck++;P.di++;if(P.di>=2||P.di>=P.deep.length)P.ph='check';stage(true)};act.append(btn('答えた',()=>nx(false),'go big'),btn('言葉に詰まった',()=>nx(true)));add(act)}
 else if(P.ph==='check'){const over=P.used>S.sec*1.15,l=S.log[q.i]||{n:0,w:false,m:''};add(top(P.mode==='all'?'':'ふり返り'),el('p',{className:'qq',textContent:`${P.used}秒で話しました`}),el('p',{textContent:over?`目安の${S.sec}秒を超えています。1つ削るなら、どこですか。`:P.used<S.sec*.4?'短めです。具体的な場面を1つ足せますか。':'時間は目安の中です。'}));
  const ck=P.ck=P.ck||{};const mk1=(t,v)=>{const i=el('input',{type:'checkbox',checked:t in ck?ck[t]:v});i.onchange=()=>ck[t]=i.checked;add(el('label',{className:'chk'},i,t));return i};const a=mk1('結論から話せた',false),b=mk1('自分がした事・考えた事を話せた',false),c=P.deep.length?mk1('深掘りに、黙らず答えられた',P.stuck===0):null;
  const m=el('input',{maxLength:60,value:l.m});add(el('label',{className:'f',style:'color:inherit'},el('b',{textContent:'次に直す事'}),'（なくてもよい）',m));
  const done=()=>{const w=!(a.checked&&b.checked&&(!c||c.checked))||over;S.log[q.i]={n:l.n+1,w,m:m.value};P.res.push([q,P.used,w]);last=q.i;save();qlist()};
  if(P.deep.length>P.di)act.append(btn('もう1問、深掘りを受ける',()=>{S.log[q.i]={...l,m:m.value};P.ph='deep';stage(true)}));
  if(P.mode==='all')act.prepend(btn(P.i+1<P.list.length?'次の質問へ':'結果を見る',()=>{done();P.i++;P.ph='ready';if(P.i>=P.list.length)P.ph='end';stage(true)},'go big'));
  else act.prepend(btn('記録して、次の質問へ',()=>{done();const n=pickOne(P.mode==='weak');if(n)start([n],P.mode);else{P=null;const o=pickOne();start([o],'one');$('#hint').textContent='苦手に入っている質問は、なくなりました。'}},'go big'));
  const wn=el('p',{className:'why',textContent:'チェックが付かない所や、時間の超えすぎがあると「苦手」に入り、多めに出ます。'});act.style.marginTop='12px';add(act,wn)}
 if(focus){const h=s.querySelector('.qq');h.tabIndex=-1;h.focus({preventScroll:true});h.style.outline='none';const y=s.getBoundingClientRect().top;if(y<56||y>innerHeight*.5)scrollTo({top:scrollY+y-66})}
 hint()}
const lock=()=>{const b=!!P&&P.ph!=='end'&&(P.mode==='all'||P.ph!=='ready');$$('#role button,#sec button').forEach(x=>x.disabled=b)};
function end(){const s=$('#stage'),R0=P.res;s.replaceChildren(el('div',{className:'top'},el('span',{textContent:'通し練習の結果'})),el('p',{className:'qq',textContent:`8問のうち、見直す質問は${R0.filter(r=>r[2]).length}問`}));const t=el('ol',{className:'ord'});R0.forEach(([q,u,w])=>t.append(el('li',{textContent:`${R(q.q)}　${u}秒${w?'　苦手':''}`})));const b=el('button',{className:'go big',textContent:'もう1問、練習する'});b.onclick=()=>start([pickOne()],'one');s.append(t,b);hint()}
function hint(){const c=S.cards.some(c=>c.t.trim()),n=pool().filter(q=>S.log[q.i]&&S.log[q.i].w).length;$('#hint').textContent=c?'':'「実績」に1枚書くと、「一番の成果」などの質問で、あなたの言葉を使った深掘りが出ます。';$('#b_weak').textContent=`苦手だけ（${n}問）`;$('#b_weak').disabled=!n;$('#b_all').disabled=!FULL}

/* ---- 入力の画面 ---- */
const el=(t,p={},...k)=>{const e=document.createElement(t);Object.assign(e,p);e.append(...k);return e};

let tm;const upd=()=>{save();clearTimeout(tm);tm=setTimeout(()=>{hint();preview()},150)};
function seg(box,L,cur,fn){$(box).replaceChildren(...L.map(([v,t])=>{const b=el('button',{type:'button',textContent:t});b.setAttribute('aria-pressed',v===cur());b.onclick=()=>{fn(v);[...$(box).children].forEach((x,i)=>x.setAttribute('aria-pressed',L[i][0]===v))};return b}))}
function cards(){$('#cards').replaceChildren(...S.cards.map((c,i)=>{const d=el('div',{className:'card'},el('h3',{textContent:`実績 ${i+1}`}));for(const[k,t,ph,n]of CF){const e=el('textarea',{value:c[k],maxLength:n,rows:n>40?2:1,placeholder:ph});e.oninput=()=>{c[k]=e.value.replace(/[\r\n]+/g,' ');upd()};e.onblur=qlist;d.append(el('label',{className:'f'},el('b',{textContent:t}),e))}return d}))}
function qlist(){const open=new Set($$('#qs details[open]').map(d=>d.dataset.i)),out=[];for(const[g,L]of[...B,...(S.own.length?[[OWN,own()]]:[])]){const V=L.filter(q=>!q.k||S.r==='係長');out.push(el('h3',{textContent:g}));for(const q of V){const lock=!FULL&&!q.f,l=S.log[q.i],a=S.ans[q.i],n=a?a.a.filter(x=>x.trim()).length:0;
  const d=el('details',{className:'q',open:open.has(q.i)});d.dataset.i=q.i;const tg=(t,c='')=>el('span',{className:'tag '+c,textContent:t});const sm=el('summary',{},R(q.q));if(lock)sm.append(tg('番号で使えます','lock'));if(n)sm.append(tg(n+'/3'));if(l&&l.w)sm.append(tg('苦手','w'));d.append(sm);
  const w=el('div',{},el('p',{className:'note',textContent:'見られている事：'+q.n}));if(!lock){const get=()=>S.ans[q.i]||(S.ans[q.i]={a:['','',''],c:-1});const E=q.s.map((t,i)=>{const e=el('textarea',{rows:2,maxLength:80,value:a?a.a[i]:''});e.oninput=()=>{get().a[i]=e.value.replace(/[\r\n]+/g,' ');len();upd()};w.append(el('label',{className:'f'},el('b',{textContent:`${i+1}　${R(t)}`}),e));return e});
   const p=el('p',{className:'note'});const len=()=>{const z=E.reduce((s,e)=>s+e.value.trim().length,0);p.textContent=z?`声に出すと約${Math.max(1,Math.round(z/5))}秒（1秒に5文字で計算）`:''};len();w.append(p);
   if(q.c&&S.cards.some(c=>c.t.trim())){const s=el('select');s.append(el('option',{value:-1,textContent:'使う実績を選ぶ'}));S.cards.forEach((c,i)=>{if(c.t.trim())s.append(el('option',{value:i,textContent:`実績${i+1}：${c.t}`,selected:a&&a.c===i}))});s.onchange=()=>{const i=+s.value;get().c=i;if(i>=0)(q.x||q.c).forEach((k,j)=>{if(k&&!E[j].value.trim()){E[j].value=S.cards[i][k];get().a[j]=S.cards[i][k]}});len();upd()};w.append(el('label',{className:'f'},'選ぶと、その実績の言葉で深掘りが出ます（空いている欄にも入ります）',s))}
   if(l&&l.m)w.append(el('p',{textContent:'次に直す事：'+l.m}));const b=el('button',{type:'button',textContent:'この質問を練習する',style:'margin-top:12px'});b.onclick=()=>{tab('ren');start([q],'one')};w.append(b);if(q.g===OWN){const x=el('button',{type:'button',textContent:'この質問を消す',style:'margin:12px 0 0 8px'});x.onclick=()=>{S.own=S.own.filter(o=>o.i!==q.i);delete S.ans[q.i];delete S.log[q.i];save();qlist();if(P&&P.list[0].i===q.i)start([pickOne()],'one',true);hint()};w.append(x)}}d.append(w);out.push(d)}}$('#qs').replaceChildren(...out)}
function tab(t){$$('[role=tabpanel]').forEach(s=>s.hidden=s.id!==t);$$('[role=tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===t));if(t!=='ren'&&P&&(P.ph==='talk'||P.ph==='deep')){P.ph='ready';stage()}if(t==='kot')qlist();if(t==='kam')preview();const y=$('nav').offsetTop;if(scrollY>y)scrollTo(0,y)}

/* ---- 紙に描く ---- */
let over=[];
function fit(c,t,x,y,w,size,o={}){ // 1行で縮め、だめなら2行。最小より小さくなる時は over に記録
 const f=o.f||GO,wt=o.w||400,min=o.min||size*.72;c.textAlign=o.al||'left';c.textBaseline='middle';c.fillStyle=o.c||'#222';
 const m=(s,z)=>{c.font=`${wt} ${z}px ${f}`;return c.measureText(s).width};
 let z=size;while(m(t,z)>w&&z>min)z-=size*.02;
 if(m(t,z)<=w){c.fillText(t,x,y);return}
 if(o.two){z=size;let L;while(z>min){L=wrap(c,t,w,`${wt} ${z}px ${f}`);if(L.length<=2)break;z-=size*.02}
  if(L&&L.length<=2){c.font=`${wt} ${z}px ${f}`;L.forEach((s,i)=>c.fillText(s,x,y+(i-(L.length-1)/2)*z*1.3));return}}
 over.push(o.nm||t);c.font=`${wt} ${min}px ${f}`;c.save();c.beginPath();c.rect(o.al==='center'?x-w/2:o.al==='right'?x-w:x,y-size,w,size*2);c.clip();c.fillText(t,x,y);c.restore()}
function wrap(c,t,w,font){t=t.replace(/[\uD800-\uDFFF]/gu,'');c.font=font;const L=[];let s='';for(const ch of t){if(ch==='\n'){L.push(s);s='';continue}if(s&&c.measureText(s+ch).width>w){if('、。，．？！」』）ー々っゃゅょぁぃぅぇぉッャュョ'.includes(ch)&&c.measureText(s).width<=w){s+=ch;continue}L.push(s);s=ch}else s+=ch}if(s)L.push(s);return L.length?L:['']}

function mark(c,w,h){if(FULL)return;c.save();c.globalAlpha=.17;c.fillStyle='#000';c.textAlign='center';c.textBaseline='middle';const z=Math.min(w,h)*.13;c.font=`700 ${z}px ${GO}`;
 for(let y=h*.14;y<h;y+=h*.24)for(let x=w*.2;x<w*1.05;x+=w*.32){c.save();c.translate(x,y);c.rotate(-.42);c.fillText('見本',0,0);c.restore()}c.restore()}

const answered=()=>pool().filter(q=>S.ans[q.i]&&S.ans[q.i].a.some(x=>x.trim()));
/* 折って全部入れる。戻り値は使った高さ */
function blk(c,t,x,y,w,z,n,min,wt,col){let L;for(;;z-=.1){L=wrap(c,t,w-z,`${wt} ${z}px ${GO}`);if(L.length<=n||z<=min)break}c.font=`${wt} ${z}px ${GO}`;c.fillStyle=col;c.textAlign='left';c.textBaseline='middle';L.forEach((s,i)=>c.fillText(s,x,y+z*.65+i*z*1.28));return L.length*z*1.28}
const wide=(c,t,z,wt)=>{c.font=`${wt} ${z}px ${GO}`;return c.measureText(t).width};
const DEMO=[['なぜ、主任になりたいのですか。','担当の外まで、段取りを良くしたいからです'],['この1年で、一番の成果を教えてください。','朝の点検を、紙からボードに変えました'],['最後に一言、どうぞ。','後輩が迷わない職場にします']];
function one(c){c.fillStyle='#fff';c.fillRect(0,0,210,297);c.fillStyle=Y;c.fillRect(0,0,210,30);fit(c,'昇格面接　直前の1枚',14,15.5,92,9,{w:800,c:K});fit(c,[S.r,S.day].filter(Boolean).join('　'),196,15.5,86,5,{w:700,al:'right',c:K,min:3});
 let y=40;const cs=S.cards.filter(x=>x.t.trim());if(cs.length){fit(c,'話の元になる実績',14,y,100,4.4,{w:800,c:K});y+=5;for(const x of cs){if(wide(c,x.t,5,600)<112&&wide(c,x.num,4.6,400)<66){blk(c,x.t,14,y,130,5,1,5,600,K);if(x.num)fit(c,x.num,196,y+3.2,66,4.6,{al:'right',c:K});y+=7.4}else{y+=blk(c,x.t,14,y,182,5,2,4,600,K);if(x.num)y+=blk(c,x.num,14,y+.6,182,4.4,2,3.8,400,K)+.6;y+=2}}y+=2;c.fillStyle=K;c.fillRect(14,y,182,.5);y+=6}
 const I=every().map(q=>q.i),pr=['b1','b3','c1','g2'],bot=S.memo?269:285,ans=answered();let L=[...ans].sort((a,b)=>pr.includes(b.i)-pr.includes(a.i)||!!(S.log[b.i]||{}).w-!!(S.log[a.i]||{}).w).slice(0,Math.min(10,Math.floor((bot-y)/22))).sort((a,b)=>I.indexOf(a.i)-I.indexOf(b.i)).map(q=>[R(q.q),S.ans[q.i].a.find(x=>x.trim())]);
 const demo=!L.length;if(demo){y+=blk(c,'記入例（「答え」に書くと、ここに大きく並びます）',14,y,182,4.2,1,3,600,'#555')+4;L=DEMO}
 const h=Math.min(38,(bot-y)/L.length);for(const[q,a]of L){const u=blk(c,q,14,y,182,3.9,2,3.2,400,'#555')+1;let z=Math.min(9,(h-u)*.36);for(;z>4.2;z-=.2){const W=wrap(c,a,182-z,`700 ${z}px ${GO}`);if(W.length*z*1.28<=h-u-2&&(W.length<2||W[W.length-1].length>3))break}blk(c,a,14,y+u,182,z,2,4,700,demo?'#8a8a84':K);y+=h}
 if(S.memo){c.fillStyle=Y;c.fillRect(0,274,210,15);fit(c,S.memo,14,281.7,182,6.4,{w:800,c:K,min:3.6})}}
function*all(){let n=0,O,c,y;const page=()=>{O=mk(210,297,7);c=O.c;n++;c.fillStyle='#fff';c.fillRect(0,0,210,297);c.fillStyle=Y;c.fillRect(0,0,210,4);y=18;fit(c,'昇格面接　答えの一覧　'+[S.r,S.day].filter(Boolean).join('　'),14,11,150,3.4,{c:'#555'});fit(c,String(n),196,11,20,3.4,{al:'right',c:'#555'})};
 const para=(t,z,o={})=>{for(const s of wrap(c,t,182-(o.in||0)-z,`${o.w||400} ${z}px ${GO}`)){c.font=`${o.w||400} ${z}px ${GO}`;c.fillStyle=o.c||K;c.textAlign='left';c.textBaseline='middle';c.fillText(s,14+(o.in||0),y+z*.6);y+=z*1.55}};
 const high=(t,z,w,i)=>wrap(c,t,182-i-z,`${w} ${z}px ${GO}`).length*z*1.55;page();
 for(const q of answered()){const a=S.ans[q.i].a,ds=deep(q).slice(0,2);let h=high(R(q.q),5.2,800,0)+6;q.s.forEach((t,i)=>h+=5.5+(a[i].trim()?high(a[i],4.6,400,4):7));h+=ds.reduce((s,d)=>s+high('深掘り　'+d,3.9,600,0)+9,0)+6;if(y+h>286){yield O;page()}
  para(R(q.q),5.2,{w:800});y+=2;q.s.forEach((t,i)=>{para(`${i+1} ${R(t)}`,3.5,{c:'#555'});if(a[i].trim())para(a[i],4.6,{in:4});else{c.fillStyle='#999';c.fillRect(18,y+5,178,.2);y+=7}});y+=1.5;for(const d of ds){para('深掘り　'+d,3.9,{w:600});c.fillStyle='#999';c.fillRect(14,y+6.5,182,.2);y+=9}y+=6}
 yield O}
function preview(){if($('#kam').hidden)return;const o=mk(210,297,4);one(o.c);mark(o.c,210,297);$('#pv').replaceChildren(o.e)}
function mk(w,h,s){const e=document.createElement('canvas');e.width=Math.round(w*s);e.height=Math.round(h*s);const c=e.getContext('2d');c.scale(e.width/w,e.height/h);return{e,c,w,h}}
const jpg=e=>new Promise((ok,ng)=>e.toBlob(b=>b?b.arrayBuffer().then(a=>ok(new Uint8Array(a))):ng(new Error('画像にできません')),'image/jpeg',.92));
function pdf(pages){const enc=s=>new TextEncoder().encode(s),out=[],off=[];let n=0;const put=x=>{const b=typeof x==='string'?enc(x):x;out.push(b);n+=b.length};const obj=(i,...a)=>{off[i]=n;put(i+' 0 obj\n');a.forEach(put);put('\nendobj\n')};
 put('%PDF-1.4\n');put(new Uint8Array([37,226,227,207,211,10]));obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`);
 pages.forEach((p,i)=>{const k=3+i*3,ct=`q ${p.W} 0 0 ${p.H} 0 0 cm /I Do Q`;obj(k,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${p.W} ${p.H}]/Resources<</XObject<</I ${k+1} 0 R>>>>/Contents ${k+2} 0 R>>`);
  obj(k+1,`<</Type/XObject/Subtype/Image/Width ${p.w}/Height ${p.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${p.b.length}>>\nstream\n`,p.b,'\nendstream');obj(k+2,`<</Length ${ct.length}>>\nstream\n${ct}\nendstream`)});
 const x=n,N=3+pages.length*3;put(`xref\n0 ${N}\n0000000000 65535 f \n`);for(let i=1;i<N;i++)put(String(off[i]).padStart(10,'0')+' 00000 n \n');put(`trailer\n<</Size ${N}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(out,{type:'application/pdf'})}
const MM=72/25.4;
async function dl(kind,b){const m=$('#msg');if(!answered().length){m.textContent='先に「答え」を1つ以上書いてください。';m.className='msg bad';return}const t=b.textContent;b.disabled=true;b.textContent='作っています…';try{await new Promise(r=>setTimeout(r,30));let L;if(kind==='one'){const o=mk(210,297,8);one(o.c);L=[o]}else L=all();const P0=[];for(const o of L){mark(o.c,210,297);P0.push({b:await jpg(o.e),w:o.e.width,h:o.e.height,W:+(210*MM).toFixed(2),H:+(297*MM).toFixed(2)});o.e.width=o.e.height=1}give(pdf(P0),(kind==='one'?'昇格面接_直前の1枚':'昇格面接_答えの一覧')+(FULL?'':'_見本')+'.pdf');m.textContent='保存しました。'+(FULL?'':'「見本」の文字が入っています。');m.className='msg'}catch(e){m.textContent='作れませんでした。Safari か Chrome で開き直して、もう一度押してください。';m.className='msg bad'}b.disabled=false;b.textContent=t}
function give(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}

/* ---- 番号・つなぎ ---- */
async function unlock(k){k=(k||'').trim().toUpperCase();if(!k||!crypto.subtle)return false;const h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('sm:'+k)))].map(x=>x.toString(16).padStart(2,'0')).join('');if(h!==HASH)return false;FULL=true;document.body.classList.add('full');try{localStorage.setItem(KEY+'-k',k)}catch(e){}qlist();hint();preview();$('#km').textContent='番号が使えました。全部の質問・通し練習・見本の文字なしの PDF が使えます。';$('#km').className='msg';return true}
function all0(){seg('#role',[['主任','主任'],['係長','係長']],()=>S.r,v=>{S.r=v;save();qlist();const q=P&&P.list[0];if(P&&(P.mode==='all'||(q&&q.k&&v==='主任')))start([pickOne()],'one',true);else stage()});seg('#sec',[[30,'30秒'],[60,'1分'],[180,'3分']],()=>S.sec,v=>{S.sec=v;save();if(P&&P.ph==='talk')P.ph='ready';stage()});cards();qlist();$('#day').value=S.day;$('#memo').value=S.memo;preview()}
$$('[role=tab]').forEach(b=>b.onclick=()=>tab(b.dataset.t));$('#day').oninput=e=>{S.day=e.target.value;upd()};$('#memo').oninput=e=>{S.memo=e.target.value;upd()};
$('#b_one').onclick=()=>start([pickOne()],'one');$('#b_weak').onclick=()=>{const q=pickOne(true);if(q)start([q],'weak')};$('#b_all').onclick=()=>start(course(),'all');
$('#ex').onclick=()=>{if(Object.values(S.cards[0]).some(v=>v.trim())&&!confirm('1枚目に書いた内容が、見本に置きかわります。よろしいですか？'))return;S.cards[0]={...EX};cards();upd()};
$('#add').onclick=()=>{const m=$('#am'),max=FULL?30:FREE,L=$('#ownq').value.split(/\n/).map(x=>x.replace(/^[\s・\-*]*(\d+[.．、)）](?!\d)\s*)?/,'').trim()).filter(x=>x&&!x.startsWith('#')),room=max-S.own.length,A=L.slice(0,Math.max(0,room));if(!L.length)return;let n=S.own.reduce((a,o)=>Math.max(a,+o.i.slice(1)),0);for(const q of A)S.own.push({i:'u'+(++n),q:q.slice(0,90)});$('#ownq').value=L.slice(A.length).join('\n');save();qlist();hint();m.textContent=`${A.length}問を足しました。`+(A.some(x=>x.length>90)?'長い質問は90文字までにしました。':'')+(L.length>A.length?(FULL?'足せるのは30問までです。':'無料で足せるのは2問までです。番号を入れると30問まで足せます。'):'')};
$('#ask').onclick=async()=>{const t=['昇格面接の面接官として、次の実績に深掘りの質問を10個出してください。質問だけを、1行に1つ、番号つきで書いてください。1つは60字以内にしてください。','受ける役職：'+S.r,...S.cards.filter(c=>c.t.trim()).flatMap((c,i)=>['',`実績${i+1}`,...CF.filter(([k])=>c[k].trim()).map(([k,t])=>`${t.replace(/（.*/,'')}：${c[k]}`)])].join('\n');if(!S.cards.some(c=>c.t.trim())){$('#am').textContent='先に「実績」を1枚書いてください。';return}try{await navigator.clipboard.writeText(t);$('#am').textContent='頼み文をコピーしました。中身を確かめてから、お使いの AI に貼ってください。'}catch(e){$('#ownq').value=t;$('#am').textContent='コピーできないので、欄に出しました。ここから写してください。'}};
$$('[data-dl]').forEach(b=>b.onclick=()=>dl(b.dataset.dl,b));
$('#kb').onclick=async()=>{if(!await unlock($('#k').value)){$('#km').textContent='番号が違います。大文字・小文字は気にしなくて大丈夫です。';$('#km').className='msg bad'}};
$('#out').onclick=()=>give(new Blob([JSON.stringify(S)],{type:'application/json'}),'昇格面接_控え.json');
$('#in').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const o=JSON.parse(await f.text());if(!valid(o))throw 0;S=clean(o);all0();save();start([pickOne()],'one');$('#saved').textContent='控えを読み込みました。'}catch(x){$('#saved').textContent='このファイルは読めません。'}};
$('#reset').onclick=()=>{if(confirm('実績・答え・練習の記録を、全部消します。入れた番号も消えます（番号は、購入時のメッセージから入れ直せます）。元に戻せません。よろしいですか？')){S=fresh();FULL=false;document.body.classList.remove('full');try{localStorage.removeItem(KEY);localStorage.removeItem(KEY+'-k')}catch(e){}$('#ownq').value=$('#k').value='';$('#am').textContent=$('#km').textContent=$('#msg').textContent='';all0();start([ALL.find(q=>q.i==='b1')],'one');$('#saved').textContent='全部消しました。'}};
async function key(){const k=(location.hash.match(/k=([\w-]+)/)||[])[1];if(k){history.replaceState(null,'',location.pathname);if(await unlock(k))return}if(FULL)return;try{await unlock(localStorage.getItem(KEY+'-k'))}catch(e){}}
addEventListener('hashchange',key);addEventListener('storage',e=>{if(e.key!==KEY)return;if(e.newValue===null)return location.reload();S=load();all0();lock();hint();$('#saved').textContent='別の画面で書いた内容を読み込みました。'});all0();tab('ren');start([ALL.find(q=>q.i==='b1')],'one',true);key();
