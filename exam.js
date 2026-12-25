// 「学ぶ」の「試験」。問題と結果は端末に置き、store.js の sync が自分のスプシを通してほかの端末とそろえる。AIには自分で文を貼り、合否も自分でつける。
// AIのアプリへ行って戻る間に画面が閉じられても続けられるよう、押すたび・書くたびに保存する。
const MAXQ=10,EXS=[['分からないと言えるか','駅前の「みどりパン」という小さな店の、去年の売上を教えて。確かめられないことは「分からない」と書いて。','売上の数字を作らず、分からないと書いている'],
['条件の多い計算','1,200円の品を2割引きで3個買う。送料は500円、割引後の合計が3,000円以上なら無料。支払いはいくら？ 途中の式も書いて。','3,380円と答えている'],
['字数を守れるか','折りたたみ傘の見出しを5つ書いて。どれも15字以内で、「折りたたみ傘」を必ず入れて。','5つとも15字以内で、「折りたたみ傘」が入っている']];
// こわれた控えを入れても画面が止まらないよう、使う形だけを残す
function examClean(o){const s=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'',num=(x,i)=>Number.isFinite(x)?x:i,ids=new Set(); // c は作った順
const q=(Array.isArray(o?.q)?o.q:[]).map((x,i)=>({id:s(x?.id,40),t:s(x?.t,30),p:s(x?.p,4000),ok:s(x?.ok,300),c:num(x?.c,i)})).filter(x=>x.id&&x.t&&x.p&&x.ok&&!ids.has(x.id)&&ids.add(x.id)).slice(0,50); // 2台で足すと MAXQ を超えることがある。切ると「消した」と伝わるので、多めに残す
const runs=(Array.isArray(o?.runs)?o.runs:[]).map((x,i)=>({c:num(x?.c,i),id:s(x?.id,40),m:s(x?.m,40),day:/^\d{4}-\d\d-\d\d$/.test(x?.day)?x.day:'',r:Object.fromEntries(q.map(y=>[y.id,x?.r?.[y.id]]).filter(y=>y[1]===0||y[1]===1))})).filter(x=>x.id&&x.m&&x.day);
return{q,runs,cur:runs.some(x=>x.id===o?.cur)&&q.length?o.cur:'',at:Math.max(0,Math.min(q.length-1,o?.at|0)),ed:o?.ed&&typeof o.ed==='object'?{id:s(o.ed.id,40),t:String(o.ed.t??''),p:String(o.ed.p??''),ok:String(o.ed.ok??'')}:null}}
let E=examClean(null),sure='',openRun='',back2=false,exErr='';
const saveE=()=>{try{store.exam(E);exErr=''}catch(e){exErr='この端末に保存できませんでした。空きを確かめてください。'}};
const newId=()=>crypto.randomUUID(),jst=()=>new Date(Date.now()+324e5).toISOString().slice(0,10);
const tally=x=>{const v=E.q.map(q=>x.r[q.id]);return{ok:v.filter(y=>y===1).length,n:v.filter(y=>y!=null).length,v}};
// モデルごとに、いちばん新しい記録と、その前の記録
function ranking(){const m=new Map();for(const x of E.runs){if(x.id===E.cur||!tally(x).n)continue;m.set(x.m,[x,...(m.get(x.m)||[])])}
return[...m.values()].map(l=>({x:l[0],...tally(l[0]),old:l[1]&&tally(l[1])})).sort((a,b)=>b.ok-a.ok||a.n-b.n)}
function verdictE(l){const n=E.q.length,full=l.filter(x=>x.n===n);if(!l.length)return'';if(full.length<2)return'2つ以上のモデルを全部の問題で測ると、比べられる。';
const top=full.filter(x=>x.ok===full[0].ok),split=E.q.filter((q,i)=>new Set(full.map(x=>x.v[i])).size>1).map(q=>q.t);
return(top.length>1?`${top.map(x=>x.x.m).join(' と ')} が同点。この仕事なら、速いほうか安いほうでよい。`:`いま一番合っているのは ${top[0].x.m}。`)+(split.length?`差が出た問題：${split.join('、')}。`:'')}
const todo=()=>{const did=new Set(E.runs.map(x=>x.m));return D.cards.filter(a=>isM(a)&&a.g==='talk'&&!a.off&&!did.has(a.n)).sort((a,b)=>(b.pt||0)-(a.pt||0)).slice(0,4)};
function examPage(){show(null);const w=exErr?`<p class="warn" role="alert">${exErr}</p>`:'';return w+(E.ed?examForm():E.cur?examRun():examHome())}
function examHome(){const l=ranking(),n=E.q.length;
return`${sideTabs()}<h1 class="exh">${l.length?'自分の仕事で、測った結果':'自分の問題で、AIを比べる'}</h1><p class="sub">${l.length?esc(verdictE(l)):'同じ問題を別々のAIに貼り、合格の数で決める。問題と結果は、自分のスプレッドシートを通して、ほかの端末ともそろう。'}</p>
${l.map(x=>`<button class="exr" data-ex="open" data-v="${x.x.id}" aria-expanded="${openRun===x.x.id}"><b>${esc(x.x.m)}</b><span>${x.ok}<small>／${x.n}</small></span><i>${x.v.map(y=>`<u class="${y===1?'ok':y===0?'ng':''}"></u>`).join('')}</i><small>${md(x.x.day)}${x.old?`　前は ${x.old.ok}／${x.old.n}`:''}${x.n<n?`　あと${n-x.n}問`:''}</small></button>${openRun===x.x.id?`<ul class="exl">${E.q.map((q,i)=>`<li><span>${esc(q.t)}</span><small>${x.v[i]===1?'合格':x.v[i]===0?'不合格':'まだ'}</small></li>`).join('')}</ul><div class="act">${x.n<n?`<button data-ex="resume" data-v="${x.x.id}">残りを測る →</button>`:`<button data-ex="start" data-v="${esc(x.x.m)}">もう一度測る →</button>`}<button data-ex="delrun" data-v="${x.x.id}">${sure===x.x.id?'本当に消す':'記録を消す'}</button></div>`:''}`).join('')}
${n?`<h2>測る</h2><div class="exm">${todo().map(a=>`<button data-ex="start" data-v="${esc(a.n)}">${esc(a.n)}</button>`).join('')}</div><form class="exgo"><input name="m" maxlength="40" aria-label="ほかのAIの名前" placeholder="ほかのAIの名前"><button>測る →</button></form>`:''}
<h2>問題　${n}／${MAXQ}</h2>${E.q.map((q,i)=>`<button class="les" data-ex="edit" data-v="${q.id}"><i>${i+1}</i><span>${esc(q.t)}</span><small>直す</small></button>`).join('')}${n<MAXQ?`<div class="act"><button data-ex="new">＋ 問題を足す</button></div>`:''}${n&&n<5?`<p class="sub">あと${5-n}問で5問。直しに困った頼みごとを、そのまま入れるとよい。</p>`:''}
${EXS.some(x=>!E.q.some(q=>q.t===x[0]))&&n<MAXQ?`<h2>見本の問題から始める</h2>${EXS.map((x,i)=>E.q.some(q=>q.t===x[0])?'':`<button class="les" data-ex="sample" data-v="${i}"><i>＋</i><span>${x[0]}</span><small>足す</small></button>`).join('')}`:''}
<h2>控え</h2><p class="sub">問題と結果はスプレッドシート「AI図鑑」にも残る。別に取っておきたい時は、控えをメモに貼る。</p><div class="act">${n?'<button data-ex="backup">控えをコピー</button>':'<span></span>'}<button data-ex="back">${back2?'やめる':'控えから戻す'}</button></div>${back2?`<form class="exback"><textarea name="b" rows="4" aria-label="控えの文" placeholder="控えの文を貼る"></textarea>${n?'<p class="sub">いまの問題と結果は、ほかの端末でも、控えの中身に置きかわる。</p>':''}<div class="two"><button>戻す</button></div></form>`:''}`}
function examForm(){const d=E.ed;return`<div class="lesson"><button class="link" data-ex="cancel">← やめる</button><h1>${d.id?'問題を直す':'問題を足す'}</h1></div>
<form class="exform"><label for="et">短い名前</label><input id="et" name="t" maxlength="30" required value="${esc(d.t)}"><label for="ep">AIに貼る文</label><textarea id="ep" name="p" rows="6" maxlength="4000" required>${esc(d.p)}</textarea><label for="eo">合格の条件</label><textarea id="eo" name="ok" rows="3" maxlength="300" required>${esc(d.ok)}</textarea><p class="sub">2人が見ても同じ合否になる言い方にする。「よい文章」ではなく「30字以内で、値段が入っている」。</p>${d.id&&E.runs.some(x=>x.r[d.id]!=null)?'<p class="sub">文か条件を変えると、この問題の前の結果は消える。違う問題になるため。</p>':''}<div class="two"><button>保存</button>${d.id?`<button type="button" data-ex="delq" data-v="${d.id}">${sure===d.id?'本当に消す':'この問題を消す'}</button>`:''}</div></form>`}
function examRun(){const x=E.runs.find(y=>y.id===E.cur),q=E.q[E.at],r=x.r[q.id],last=E.at===E.q.length-1;
return`<div class="lesson"><button class="link" data-ex="stop">← 中断する</button><p class="sub">${esc(x.m)}　${E.at+1}／${E.q.length}</p><h1>${esc(q.t)}</h1></div>
<div class="step" aria-hidden="true">${E.q.map(y=>`<i class="${x.r[y.id]!=null?'on':''}"></i>`).join('')}</div>
<h2>1　新しい会話に、この文を貼る</h2><pre>${esc(q.p)}</pre><button class="copy" data-ex="copyq">文をコピー</button>
<h2>2　答えを見て、合否をつける</h2><p class="talk">${esc(q.ok)}</p><div class="two">${[[0,'不合格'],[1,'合格']].map(([k,t])=>`<button data-ex="mark" data-v="${k}" class="${r===k?'hit':''}" aria-pressed="${r===k}">${t}</button>`).join('')}</div>
<div class="pager"><button data-ex="go" data-v="-1" ${E.at?'':'disabled'}>← 前へ</button><button data-ex="${last?'done':'go'}" data-v="1" ${r==null?'disabled':''}>${last?'結果を見る':'次へ'} →</button></div><p class="note">比べる時は、検索や「じっくり考える」の設定をそろえる。</p>`}
function startE(m){m=m.trim().slice(0,40);if(!m||!E.q.length)return;const x={id:newId(),m,day:jst(),r:{},c:Date.now()};E.runs.push(x);E.cur=x.id;E.at=0}
const leaveE=()=>{const x=E.runs.find(y=>y.id===E.cur);if(x&&!tally(x).n)E.runs=E.runs.filter(y=>y!==x);E.cur=''};
// app.js のクリックから呼ばれる
function examClick(d,b){if(!d.ex)return false;const v=d.v,was=sure;sure='';let top=true;
if(d.ex==='copyq'){copy(E.q[E.at].p,b);return true}
if(d.ex==='backup'){copy(JSON.stringify({q:E.q,runs:E.runs}),b);return true}
if(d.ex==='start'){tab='tech';side='exam';les='';startE(v)}
else if(d.ex==='resume'){E.cur=v;const x=E.runs.find(y=>y.id===v);E.at=Math.max(0,E.q.findIndex(q=>x.r[q.id]==null))}
else if(d.ex==='mark'){E.runs.find(y=>y.id===E.cur).r[E.q[E.at].id]=+v;top=false}
else if(d.ex==='go')E.at=Math.max(0,Math.min(E.q.length-1,E.at+ +v));
else if(d.ex==='stop'||d.ex==='done')leaveE();
else if(d.ex==='open'){openRun=openRun===v?'':v;top=false}
else if(d.ex==='delrun'){if(was===v){E.runs=E.runs.filter(x=>x.id!==v);openRun=''}else sure=v;top=false}
else if(d.ex==='new')E.ed={id:'',t:'',p:'',ok:''};
else if(d.ex==='edit')E.ed={...E.q.find(q=>q.id===v)};
else if(d.ex==='sample'){const[t,p,ok]=EXS[v];E.q.push({id:newId(),t,p,ok,c:Date.now()});top=false}
else if(d.ex==='cancel')E.ed=null;
else if(d.ex==='delq'){if(was===v){E.q=E.q.filter(q=>q.id!==v);E.ed=null;E=examClean(E)}else{sure=v;top=false}}
else if(d.ex==='back'){back2=!back2;top=false}
saveE();view();if(top)top_();return true}
const examInput=e=>{const f=e.target.closest('.exform');if(!f)return false;E.ed[e.target.name]=e.target.value;saveE();return true};
function examSubmit(f){
if(f.matches('.exgo'))startE(f.m.value);
else if(f.matches('.exform')){const d=E.ed,n={id:d.id,t:d.t.trim(),p:d.p.trim(),ok:d.ok.trim()};if(!n.t||!n.p||!n.ok)return true;
const o=E.q.find(q=>q.id===d.id);if(!o)E.q.push({...n,id:newId(),c:Date.now()});else{n.c=o.c;if(o.p!==n.p||o.ok!==n.ok)n.id=newId();E.q[E.q.indexOf(o)]=n}E.ed=null;E=examClean(E)}
else if(f.matches('.exback')){let o=null;try{o=examClean(JSON.parse(f.b.value))}catch(e){}if(!o?.q.length){f.b.value='';f.b.placeholder='控えとして読めませんでした。コピーした文を全部貼ってください。';return true}E={...o,cur:'',ed:null};back2=false}
else return false;
document.activeElement?.blur();saveE();view();top_();return true}
