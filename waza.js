// 「今日の技」。毎晩3つまで届き、試すのは1日1つ。3日後に「使った？」と聞き、「まだ」なら7日後にもう一度だけ聞く。
// 選んだ日（pick）・「まだ」の日（yet）・判定（verdict。「よかった」＝使った）はスプシ「技」に残り、端末どうしで同じになる。
const Waza=(()=>{
const FIRST=3,AGAIN=7,DOTS=24,LB={try:'試している',done:'身についた',no:'合わなかった'};
let op=null,ans=null,svg=null;const was={},dots={};   // op はひらいている技（null なら、おすすめをひらく）。ans はいま答えた物。was は選ぶ前の中身
const now=()=>new Date(Date.now()+9*36e5).toISOString().slice(0,10),yet=x=>x.yet||[];
const st=x=>x.verdict==='よかった'?'done':x.verdict?'no':x.pick&&yet(x).length<2?'try':'';
const by=i=>D.techs.find(x=>x.id===i),news=()=>D.night?D.techs.filter(x=>x.date===D.night).sort((a,b)=>a.id<b.id?-1:1).slice(0,3):[],mine=()=>D.techs.find(x=>x.pick===now());
const ready=x=>yet(x).length?days(yet(x)[0],now())>=AGAIN:days(x.pick,now())>=FIRST;
const due=()=>store.asked()===now()?null:D.techs.filter(x=>st(x)==='try'&&ready(x)).sort((a,b)=>a.pick<b.pick?-1:1)[0]||null;
const on=()=>tab==='today'&&!!D&&!newsOf(open)&&k>=D.news.length;
const to=x=>{const a=D.cards.find(c=>c.id===x.a);return a?esc(a.n)+' に':''};
const now_=x=>({verdict:x.verdict,reason:x.reason,pick:x.pick||'',yet:yet(x)}),put=(x,o)=>{const p=now_(x);if(o.verdict!==p.verdict||o.reason!==p.reason)store.judge(x.id,o.verdict,o.reason);if(o.pick!==p.pick||o.yet.join()!==p.yet.join())store.attempt(x.id,o.pick,o.yet)};
const drop=x=>{put(x,was[x.id]||{verdict:'',reason:'',pick:'',yet:[]});delete was[x.id]};
function pick(x){const o=mine();if(o&&o.id===x.id)return;if(o)drop(o);was[x.id]=now_(x);ans=null;op=null;put(x,{verdict:'',reason:'',pick:now(),yet:[]})}
function answer(x,a){ans={id:x.id,h:x.h,a,last:yet(x).length>0,was:now_(x),day:now()};store.asked(now());const p=now_(x);put(x,a==='yes'?{...p,verdict:'よかった'}:a==='no'?{...p,verdict:'合わなかった'}:{...p,yet:[...p.yet,now()]})}

/* ---- 図。外の輪＝届いた、中＝試している、内＝身についた。中心のひし形が自分 ---- */
const R={'':206,try:142,done:76},CX=187.5,CY=250,NS='http://www.w3.org/2000/svg';
function draw(){if(!on())return;const box=$('#orb');
if(!svg){box.innerHTML=`<svg viewBox="0 0 375 270" aria-hidden="true">${Object.values(R).map(r=>`<path class="arc" d="M${CX-r} ${CY}A${r} ${r} 0 0 1 ${CX+r} ${CY}"/>`).join('')}<path class="me" d="M${CX} ${CY-9}l9 9-9 9-9-9z"/><g></g>${[['届いた',206],['試している',142],['身についた',76]].map(([t,r])=>`<text x="${CX}" y="${CY-r-9}"><tspan>${t}</tspan> <tspan class="num"></tspan></text>`).join('')}</svg>`;svg=box.querySelector('svg')}
if(!svg)return;const g=svg.querySelector('g'),live={},today=now();
svg.querySelectorAll('.num').forEach((e,i)=>{e.textContent=D.techs.filter(x=>st(x)===['','try','done'][i]).length||''});
for(const s of['','try','done']){const m=D.techs.filter(x=>st(x)===s).slice(0,DOTS).reverse(),n=m.length;   // 多い時は、新しい物だけを丸にする
m.forEach((x,i)=>{const half=Math.ceil(n/2),left=i<half,c=left?half:n-half,j=left?i:i-half,a=(left?148-(j+.5)*42/c:32+(j+.5)*42/c)*Math.PI/180,p=`translate(${CX+R[s]*Math.cos(a)}px,${CY-R[s]*Math.sin(a)}px)`;
let e=dots[x.id];live[x.id]=1;if(!e){e=dots[x.id]=document.createElementNS(NS,'circle');e.style.transform=x.date===D.night?`translate(${CX}px,-20px)`:p;g.append(e);e.getBoundingClientRect()}
e.setAttribute('r',x.pick===today||s==='done'?6.5:5);e.setAttribute('class',x.pick===today?'now':s||(x.date===D.night?'new':'old'));e.style.opacity=1;e.style.transform=p})}
for(const i in dots)if(!live[i])dots[i].style.opacity=0}

/* ---- 画面 ---- */
const body=x=>`<pre>${esc(x.t)}</pre><p class="sub">${esc(x.y)}</p>${x.src.length?`<p class="sub">出どころ　${links(x.src)}</p>`:''}`;
const row=(x,o)=>`<div class="wz"><button data-wo="${esc(x.id)}" aria-expanded="${o}"><small>${esc(G[x.g]||'')}　${to(x)}${x.star?'<b>おすすめ</b>':''}</small>${esc(x.h)}</button>${o?`<div class="in">${x.star?`<p class="st">${esc(x.star)}</p>`:''}${body(x)}<button class="next" data-wp="${esc(x.id)}">${mine()?'こちらに変える':'今日はこれを試す'}</button></div>`:''}</div>`;
function askBox(){const x=due();if(x)return`<div class="wzask"><small>${yet(x).length?'もう一度だけ聞きます':`${days(x.pick,now())}日前に選んだ技`}</small><b>「${esc(x.h)}」、あれから使った？</b><div>${[['yes','使った'],['yet','まだ'],['no','合わなかった']].map(a=>`<button data-wa="${a[0]}" data-id="${esc(x.id)}">${a[1]}</button>`).join('')}</div></div>`;
if(!ans||ans.day!==now())return'';return`<p class="wzdone" role="status">${ans.a==='yes'?`「${esc(ans.h)}」が、身についた技に入った。`:ans.a==='no'?'もう聞きません。似た技を減らします。':ans.last?'もう聞きません。技の一覧には残っています。':`${AGAIN}日後に、もう一度だけ聞きます。`}<button data-wu>取り消す</button></p>`}
function page(){const l=news(),m=mine(),rest=l.filter(x=>x!==m),cur=op===null&&!m?(rest.find(x=>x.star)||{}).id:op,s=m&&st(m);
return`<div class="wzbox">${askBox()}<h1>${m?s==='try'?'今日は、これを試す。':'今日の技は、もう試した。':l.length>1?'試す技を、1つ選ぶ。':l.length?'今日の技は、1つだけ。':'今日は、新しい技なし。'}</h1>${m?`<h3>${esc(m.h)}</h3><p class="sub to">${to(m)}</p>${body(m)}<div class="act"><button data-wc="${esc(m.id)}">文をコピー</button>${s==='try'?`<button data-wq="${esc(m.id)}">選ぶのをやめる</button>`:''}</div>${s==='try'?`<p class="note">${FIRST}日後に「使った？」と1回聞きます。</p>`:''}`:`<p class="sub">${l.length?'選ばない日があってもよい。残りは、技の一覧にたまる。':'試せる物が見つからない夜は、無理に出しません。'}</p>`}
${rest.length?`${m?`<h2>ほかの${rest.length}つ</h2>`:'<div class="gap"></div>'}${rest.map(x=>row(x,x.id===cur)).join('')}`:''}<div class="act"><button data-t="tech" data-to="tech">これまでの技を見る →</button></div></div>`}
function click(d,b){if(d.wc){copy(by(d.wc).t,b);return true}
if(d.wo){const c=b.getAttribute('aria-expanded')==='true';op=c?'':d.wo;view();return true}
if(d.wp){pick(by(d.wp));tab='today';open='';tid='';k=D.news.length;send();top_();return true}
if(d.wq){drop(by(d.wq));op=null;send();top_();return true}
if(d.wa){answer(by(d.id),d.wa);send();return true}
if('wu'in d){const x=ans&&by(ans.id);if(x)put(x,ans.was);ans=null;store.asked('');send();return true}
return false}
return{on,st,draw,page,click,
mark:x=>{const s=st(x);return s?`<b class="${s==='done'?'good':''}">${LB[s]}</b>`:''},
tryBtn:x=>st(x)==='try'?`<p class="note">いま試している。${md(x.pick)}に選んだ。</p>`:`<button class="copy" data-wp="${esc(x.id)}">今日はこれを試す →</button>`}})();
