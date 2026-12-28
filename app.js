// 画面。データは store.js、空と形は sky.js。夜の自動が書いた文も入るので、画面に入れる文字は必ず esc() を通す。
const store=createStore({storage:localStorage,uuid:()=>crypto.randomUUID(),fetch:(u,o)=>fetch(u,o)});
const G={talk:'話す・書く・調べる',work:'作業を任せる',pic:'画像・動画',voice:'声・音楽'},OFF=['','まだ使えない','引退'],TABS=[['today','今日'],['book','図鑑'],['model','モデル'],['tech','学ぶ'],['find','さがす']];
const ERR={config:'「俺の一日」を同じブラウザで1度ひらくか、設定に URL と合言葉を入れてください。',auth:'合言葉が違います。「さがす」の下の設定を見てください。',offline:'つながりません。前に読んだ内容を出しています。',none:'消えていた項目があり、送れませんでした。',bad:'送れない内容がありました。'};
const $=s=>document.querySelector(s),v=$('#v'),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),md=d=>`${+d.slice(5,7)}月${+d.slice(8)}日`;
E=examClean(store.exam());
let D=store.data(),err='',note='',tab='today',k=0,g='',sel='',vs='',pick=false,more=false,tid='',tf='',listY=0,open='',query='',shown='';
const by=id=>D.cards.find(a=>a.id===id)||null,days=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5);
// 会話のAIの中で動くモデル（Opus など）は「モデル」の画面だけに出す。画像・動画と声のモデルは、図鑑にも出す
const isM=a=>a.kind.startsWith('モデル'),inBook=a=>!isM(a)||a.g!=='talk';
const wide=new Set();   // 「モデル」でひらいている会社。最初は、選んだモデルの会社だけ
const makers=()=>{const m=new Map();for(const a of D.cards.filter(isM))m.set(a.by,[...(m.get(a.by)||[]),a]);const top=l=>Math.max(...l.map(a=>a.off===2?0:a.pt||0));
return[...m].map(([by,l])=>({by,top:top(l),l:l.sort((a,b)=>(a.off===2)-(b.off===2)||(b.pt||0)-(a.pt||0))})).sort((a,b)=>b.top-a.top||b.l.length-a.l.length)};
const list=()=>tab==='model'?makers().flatMap(x=>x.l):D.cards.filter(a=>g==='like'?a.like:inBook(a)&&(!g||a.g===g));
const newsOf=id=>[...D.news,...D.past].find(x=>x.id===id);

const heart=(kind,x)=>`<button class="like" data-like="${kind}" data-id="${esc(x.id)}" aria-pressed="${x.like}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S3.5 15.4 3.5 9.3A4.6 4.6 0 0 1 12 6.9a4.6 4.6 0 0 1 8.5 2.4c0 6.1-8.5 11.2-8.5 11.2z"/></svg>いいね</button>`;
const links=u=>u.map(x=>`<a href="${esc(x)}" target="_blank" rel="noreferrer">${esc(new URL(x).hostname.replace(/^www\./,''))}</a>`).join('<br>');
const li=x=>`<ul>${x.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`,rowOf=(t,h)=>h?`<dt>${t}</dt><dd>${h}</dd>`:'';
const best=()=>Math.max(...D.cards.map(x=>x.pt||0));
const seen=a=>!a.seen?'<span class="old">まだ</span>':md(a.seen)+(days(a.seen,D.today)>30?'<span class="old">　古いかも</span>':'');
const facts=a=>`${a.warn?`<p class="warn">${esc(a.warn)}</p>`:''}<dl>${rowOf('正体',esc(a.kind))}${rowOf('使える？',esc(a.use))}${rowOf('得意',a.ok.length&&li(a.ok))}${rowOf('苦手',a.ng.length&&li(a.ng))}${rowOf('総合評価',a.pt&&`${a.pt}<small>　第三者の点${a.ptDay?`（${md(a.ptDay)}）`:''}。図鑑の中の最高は${best()}</small>`)}${rowOf('値段',a.price&&esc(a.price)+(/^入力/.test(a.price)?'<small>　アプリに組み込む時の、100万トークンあたり</small>':''))}${rowOf('分からない',esc(a.unk))}${rowOf('登場',esc(a.rel))}${rowOf('出どころ',links(a.src))}${rowOf('確かめた日',seen(a))}</dl>`;
// 1行は「見出し：説明」。閉じている時は見出しだけ
const hot=(a,full)=>a.hot?.length?`<h2>ここが画期的</h2><ul class="hot">${a.hot.map(x=>{const i=x.indexOf('：');return`<li><b>${esc(i<0?x:x.slice(0,i))}</b>${full&&i>0?`<span>${esc(x.slice(i+1))}</span>`:''}</li>`}).join('')}</ul>${full?toLessons(a.hot.join(),2):''}`:'';
const small=a=>`<button class="row ${a.off?'off':''}" data-o="${esc(a.id)}">${mini(a)}<span><b>${esc(a.n)}</b><small>${esc(a.by)}・${esc(a.kind.replace(/（.*/,''))}</small></span><small>${OFF[a.off]}</small></button>`;
const item=x=>`<button class="item" data-n="${esc(x.id)}"><small>${md(x.date)}　${esc(x.p)}</small>${esc(x.h)}</button>`;

function newsPage(x,foot){const a=by(x.a);show(a);
return`<div class="enter"><div class="verdict ${x.c}"><i></i>${esc(x.p)}</div><h1>${esc(x.h)}</h1><p>${esc(x.t)}</p>${x.y?`<p class="you">${esc(x.y)}</p>`:''}</div>${toLessons(x.h+x.t,1,x.how)}${more?`<dl>${rowOf('この話の出どころ',links(x.src))}</dl>${a?`<h2>${esc(a.n)} のカード</h2>${hot(a,true)}${facts(a)}`:''}`:''}${foot(`<button data-more>${more?'閉じる':'くわしく'}</button>${heart('news',x)}`)}`}
const isLate=()=>!D.night||days(D.night,D.today)>1;   // 夜の自動が丸1日以上止まっている
function todayPage(){
if(open){const x=newsOf(open);if(x)return newsPage(x,b=>`<div class="act">${b}<button data-back>戻る</button></div>`);open=''}
const N=D.news,late=isLate(),x=N[k];
if(x)return newsPage(x,b=>`<div class="step" role="img" aria-label="${N.length}件中${k+1}件目">${N.map((_,i)=>`<i class="${i<=k?'on':''}"></i>`).join('')}</div><div class="act">${b}<button data-k="${k-1}" ${k?'':'disabled'}>← 前へ</button><button data-k="${k+1}">${k<N.length-1?'次へ':'終わる'} →</button></div>`);
const t=D.techs[0];show(null);
return`<div class="enter"><h1>${late?'まだ調べられていません。':N.length?'今日はここまで。':'今日は、覚えることなし。'}</h1><p class="sub">${late?'新しい変化があっても、ここには出ていません。':N.length?`${md(D.night)}の朝までの分に、追いついています。`:'大きな変化はありません。いつもの道具のままで大丈夫。'}</p>${N.length?`<div class="pager"><button data-k="${N.length-1}">← 前へ</button>${N.length>1?'<button data-k="0">最初から見る</button>':''}</div>`:''}</div>${t?`<h2>今日の1技</h2><button class="item" data-t="tech" data-to="tech" data-tech="${esc(t.id)}">${esc(t.h)}</button>`:''}${staleAll().length?`<h2>変わったかもしれない話</h2>${staleAll().map(L=>`<button class="item" data-les="${L.id}">${esc(L.t)}</button>`).join('')}`:''}${D.past.length?`<h2>これまでの変化</h2>${D.past.map(item).join('')}`:''}`}
function bookPage(){
const all=tab==='model'?D.cards.filter(isM):D.cards.filter(a=>g==='like'||inBook(a));
if(!all.some(a=>a.id===sel))sel=(tab==='model'?list()[0]:D.picks.map(p=>all.find(a=>a.id===p.a)).find(Boolean)||all[0])?.id||'';
if(tab==='model'&&wide.last!==sel){wide.last=sel;if(by(sel))wide.add(by(sel).by)}const a=by(sel),b=vs&&vs!==sel?by(vs):null;show(a,b);if(!a)return'<h1>図鑑はまだ空です。</h1>';
return`<div><h1>${esc(a.n)}${b?` <span style="color:var(--sig)">／ ${esc(b.n)}</span>`:''}</h1>${a.pt||b?.pt?`<p class="score">賢さの総合評価<b>${a.pt||'—'}</b>${b?`／<b style="color:var(--sig)">${b.pt||'—'}</b>`:''}（第三者の点）</p>`:''}<p>${b?`線が ${esc(a.n)}、色つきが ${esc(b.n)}。形はできることの広さの差で、賢さの差ではありません。`:esc(a.one)}</p>${b?'':hot(a,more)}${b||!more?'':facts(a)}${!b&&more&&isM(a)&&a.g==='talk'&&!a.off&&E.q.length?`<button class="copy" data-ex="start" data-v="${esc(a.n)}">自分の試験で測る →</button>`:''}<div class="act">${b?'':`<button data-more>${more?'閉じる':'くわしく'}</button>${pick?'':heart('card',a)}`}<button data-vs>${b?'比べるのをやめる':pick?'下から相手を選んでください':'重ねて比べる'}</button></div></div>
${tab==='model'?makersList():genreList()}`}
const line=a=>`<button class="row ${a.off?'off':''}" data-s="${esc(a.id)}" aria-current="${a.id===sel}">${mini(a)}<span><b>${esc(a.n)}</b><small>${tab==='model'?a.pt?'総合評価 '+a.pt:esc(G[a.g]):esc(a.by)}</small></span><small>${OFF[a.off]}</small></button>`;
const makersList=()=>`<h2>会社ごとのモデル</h2>${makers().map(x=>{const o=wide.has(x.by);return`<button class="maker" data-maker="${esc(x.by)}" aria-expanded="${o}"><b>${esc(x.by)}</b><small>${x.l.length}つ${x.top?'・最高 '+x.top:''}</small></button>${o?x.l.map(line).join(''):''}`}).join('')}`;
const genreList=()=>`<div class="gen">${[['','全部'],['like','いいね'],...Object.entries(G)].map(x=>`<button data-g="${x[0]}" aria-pressed="${x[0]===g}">${x[1]}</button>`).join('')}</div>${g==='like'||pick?'':`<div class="best">${D.picks.filter(x=>!g||x.g===g).map(x=>`<button data-o="${esc(x.a)}"><small>${esc(x.w)}</small><b>${esc(by(x.a).n)}</b><span>${esc(x.y)}</span></button>`).join('')}</div>`}${list().map(line).join('')||'<p class="sub">いいねしたAIが、ここに集まります。</p>'}`;
const learnPage=()=>({how:howPage,tech:techPage,exam:examPage,world:World.page})[side]();
// 「技」は一覧から入る。tid は開いている技のID（空なら一覧）、tf は絞り込み
const techAt=()=>D.techs.findIndex(x=>x.id===tid);
const TF=[['','全部'],['yet','まだ'],['よかった','よかった'],['合わなかった','合わなかった'],...Object.entries(G)];
const techIn=(x,f)=>!f||(f==='yet'?!x.verdict:x.verdict===f||x.g===f);
function techList(){show(null);if(!D.techs.length)return sideTabs()+'<h1>技はまだありません。</h1>';
const F=TF.filter(f=>!f[0]||f[0]===tf||D.techs.some(x=>techIn(x,f[0]))),l=D.techs.filter(x=>techIn(x,tf));
return`${sideTabs()}<p class="sub">そのまま貼って使える文。毎晩1つずつ増える。いま${D.techs.length}個。</p><div class="gen">${F.map(f=>`<button data-tf="${f[0]}" aria-pressed="${f[0]===tf}">${f[1]}</button>`).join('')}</div>
${l.map(x=>{const a=by(x.a);return`<button class="item tech" data-tid="${esc(x.id)}"><small>${md(x.date)}　${esc(a?a.n:G[x.g]||'')}${x.verdict?`<b class="${x.verdict==='よかった'?'good':''}">${esc(x.verdict)}</b>`:''}</small>${esc(x.h)}<span>${esc(x.t)}</span></button>`}).join('')||'<p class="sub">ここに入る技は、まだありません。</p>'}`}
function techPage(){const tk=techAt(),x=D.techs[tk];if(!x)return techList();const a=by(x.a);show(a);
return`${sideTabs()}<div class="enter"><button class="link" data-tid="">← 一覧へ</button><p class="sub" style="margin:0 0 6px">${md(x.date)}　${esc(a?a.n+' に':G[x.g]||'')}</p><h1>${esc(x.h)}</h1><pre>${esc(x.t)}</pre><button class="copy" data-copy>文をコピー</button><p class="sub">${esc(x.y)}</p>${x.src.length?`<p class="sub">出どころ　${links(x.src)}</p>`:''}</div>
<div class="two">${['合わなかった','よかった'].map(w=>`<button data-r="${w}" class="${x.verdict===w?'hit':''}" aria-pressed="${x.verdict===w}">${w}</button>`).join('')}</div>${x.verdict?`<input class="why" maxlength="200" aria-label="理由" placeholder="理由（書かなくてもよい）" value="${esc(x.reason)}">`:''}
<div class="pager"><button data-tk="1" ${tk>=D.techs.length-1?'disabled':''}>← 前の技</button><button data-tk="-1" ${tk<1?'disabled':''}>新しい技 →</button></div>`}
function found(){const s=query.trim().toLowerCase(),name=a=>a.n.toLowerCase().includes(s);
const h=s?D.cards.filter(a=>(a.n+' '+a.al+' '+a.by).toLowerCase().includes(s)).sort((a,b)=>name(b)-name(a)):[],w=s?D.terms.filter(t=>t.w.toLowerCase().includes(s)):[],n=s?[...D.news,...D.past].filter(x=>(x.h+x.t).toLowerCase().includes(s)):[];show(h[0]||by(w[0]?.a));
if(!s)return`<p class="sub">名前を入れると、正体が形になって出ます。</p><h2>言葉の意味</h2>${D.terms.map(t=>`<button class="item" data-w="${esc(t.w)}">${esc(t.w)}</button>`).join('')}<div class="pager"><button data-t="settings">設定</button></div>`;
return`${w.map(t=>`<p style="margin:16px 0"><b>${esc(t.w)}</b>　${esc(t.t)}</p>`).join('')}${h[0]?`<p style="margin:16px 0">${esc(h[0].one)}</p>${h.map(small).join('')}`:''}${n.length?`<h2>出てきた話</h2>${n.map(item).join('')}`:''}`||'<p>まだ図鑑にありません。</p>'}
const findPage=()=>`<input class="q" placeholder="ada、Gemini…" aria-label="AIの名前や言葉を入れる" autocomplete="off" autocapitalize="off" value="${esc(query)}"><div id="r">${found()}</div>`;
function settingsPage(){show(null);const c=store.config()||{url:'',key:''};
return`<h1>設定</h1><p class="sub">${c.from==='daily'?'「俺の一日」の設定をそのまま使っています。何もしなくて大丈夫です。':'「俺の一日」と同じ URL と合言葉を入れます。'}</p><form><label for="cu">URL（Google Apps Script のウェブアプリ）</label><input id="cu" type="url" autocomplete="off" autocapitalize="none" value="${esc(c.url)}"><label for="ck">合言葉</label><input id="ck" type="password" autocomplete="off" value="${esc(c.key)}"><div class="two"><button type="submit">保存</button></div></form><p class="sub">URL と合言葉は、この端末の中にだけ保存されます。送信待ち：${store.pending()}件<br>読んだ話・試験・いいね・技の判定は、同じ設定を入れた端末どうしでそろいます。${store.synced()?`最後にそろえた時刻：${new Date(store.synced()).toLocaleString('ja-JP',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})}`:'まだそろえていません。'}</p>`}

function view(){const at=tab==='settings'?'find':tab;scene.tab=at;scene.likes=D?[...D.cards.filter(x=>x.like).map(x=>'card:'+x.id),...[...D.news,...D.past].filter(x=>x.like).map(x=>'news:'+x.id)]:[];
document.body.dataset.tab=at;const how=at==='tech'&&side==='how'&&D,ex=at==='tech'&&side==='exam'&&D,tl=at==='tech'&&side==='tech'&&D&&techAt()<0,wo=at==='tech'&&side==='world'&&D;document.body.dataset.how=wo?World.how():ex||tl?'read':how?les?'read':'list':'';$('#stars').innerHTML=how&&!les?starMap():'';document.documentElement.dataset.theme=store.theme();$('#theme').textContent=store.theme()==='dark'?'明るくする':'暗くする';
$('#n').innerHTML=`<i style="transform:translateX(${TABS.findIndex(t=>t[0]===at)*100}%)"></i>`+TABS.map(t=>`<button data-t="${t[0]}" ${t[0]===at?'aria-current="page"':''}>${t[1]}</button>`).join('');
$('#where').textContent=new Intl.DateTimeFormat('ja-JP',{month:'long',day:'numeric',weekday:'short',timeZone:'Asia/Tokyo'}).format(new Date())+'　'+(how?`星 ${store.learned().length}／${LESSONS.length}`:ex?'試験':wo?World.where():tl?'技':CAM[at][3]);
const n=store.pending(),msg=[note,D&&isLate()?`${D.night?md(D.night)+'から、':''}夜の調べ物が動いていません。`:'',D&&err&&err!=='config'?ERR[err]||ERR.offline:'',n&&err?`送信待ち ${n}件`:''].filter(Boolean).join('　');
const page=tab==='settings'?settingsPage():!D?(show(null),err?`<h1>${err==='config'?'つなぎ先がありません':'読めませんでした'}</h1><p>${ERR[err]||ERR.offline}</p><button class="link" data-t="settings">設定をひらく</button>`:'<h1>読み込み中</h1>'):{today:todayPage,book:bookPage,model:bookPage,tech:learnPage,find:findPage}[tab]();
v.innerHTML=(msg?`<p class="badge" role="status">${esc(msg)}</p>`:'')+page;World.draw(wo);
// 登場の動きは、別の画面に移った時だけ。いいねや読み直しでは出直さない
const at2=[tab,k,open,tid,!!D,side,les,World.key()].join();if(at2===shown)v.querySelectorAll('.enter').forEach(x=>x.classList.remove('enter'));shown=at2;redraw()}
const typing=()=>v.contains(document.activeElement)&&/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName);
const sync=()=>{D=store.data();if(!typing())view()};
function load(){return store.load().then(r=>{const before=D?.night;err=r.error||'';note=r.refused?ERR[r.refused]:'';D=store.data();if(D&&D.night!==before)k=0;sync();if(!err)share()})}
// 読んだ話と試験を、ほかの端末とそろえる。変えたら2秒後、画面を閉じる時、開いた時に動く
let soon=0;store.onMark=()=>{clearTimeout(soon);soon=setTimeout(share,2000)};
function share(){clearTimeout(soon);soon=0;return store.sync().then(r=>{if(r.changed){const ed=E.ed;E=examClean(store.exam());if(ed)E.ed=ed;if(!typing())view()}else if(tab==='settings'&&!typing())view()})}
function send(){sync();store.flush().then(r=>{if(r.error!==(err||null)||r.refused){err=r.error||'';note=r.refused?ERR[r.refused]:'';sync()}})}
function turn(s){if(!D)return;more=false;if(tab==='today'&&!open){k=Math.max(0,Math.min(D.news.length,k+s));view()}else if(tab==='tech'){const i=techAt(),x=side==='tech'&&i>=0&&D.techs[i+s];if(x){tid=x.id;view()}}else if(tab==='book'||tab==='model'){const l=list();if(!l.length)return;sel=l[(l.findIndex(a=>a.id===sel)+s+l.length)%l.length].id;view()}}
const copy=(t,b)=>navigator.clipboard.writeText(t).then(()=>{b.textContent='コピーしました'},()=>{b.textContent='コピーできませんでした。長押しで選んでください'});
const top_=smooth=>scrollTo({top:0,behavior:smooth&&!still?'smooth':'auto'});

document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
if(World.click(d,b)||learnClick(d,b)||examClick(d,b))return;
if(d.like){const on=b.getAttribute('aria-pressed')!=='true';if(on){const q=b.getBoundingClientRect();born[d.like+':'+d.id]={t:performance.now(),x:q.x+11,y:q.y+q.height/2}}store.like(d.like,d.id,on);send()}
else if(b.id==='theme'){store.theme(store.theme()==='dark'?'light':'dark');document.documentElement.dataset.theme=store.theme();b.textContent=store.theme()==='dark'?'明るくする':'暗くする';recolor();redraw();World.fit()}
else if(d.t){stopFig();les='';side=d.to||'how';tid=d.tech||'';tab=d.t;more=pick=false;open=vs='';view();top_()}
else if(d.k){k=+d.k;more=false;view();top_()}
else if(d.n){open=d.n;tab='today';more=false;view();top_()}
else if('back'in d){open='';more=false;view()}
else if('more'in d){more=!more;view()}
else if('g'in d){g=d.g;if(!pick&&list().length&&!list().some(a=>a.id===sel))sel=list()[0].id;view()}
else if('vs'in d){if(vs){vs='';pick=false}else pick=!pick;view()}
else if(d.maker){wide.has(d.maker)?wide.delete(d.maker):wide.add(d.maker);view()}
else if(d.s){if(pick&&d.s!==sel){vs=d.s;pick=false}else{sel=d.s;vs='';more=pick=false}view();top_(true)}
else if(d.o){sel=d.o;vs=g='';more=true;pick=false;tab=inBook(by(sel))?'book':'model';wide.add(by(sel).by);view();top_()}
else if(d.w){query=d.w;view();top_()}
else if('tf'in d){tf=d.tf;view()}
else if('tid'in d){if(!tid)listY=scrollY;tid=d.tid;view();tid?top_():scrollTo(0,listY)}
else if(d.tk){tid=D.techs[techAt()+ +d.tk].id;view();top_()}
else if(d.r){const x=D.techs[techAt()];store.judge(x.id,x.verdict===d.r?'':d.r,x.reason);send()}
else if('copy'in d)copy(D.techs[techAt()].t,b)});
v.addEventListener('input',e=>{if(examInput(e))return;if(e.target.matches('.q')){query=e.target.value;$('#r').innerHTML=found()}});
v.addEventListener('change',e=>{if(e.target.matches('.why')){const x=D.techs[techAt()];store.judge(x.id,x.verdict,e.target.value);send()}});
v.addEventListener('submit',e=>{e.preventDefault();if(World.submit(e.target)||examSubmit(e.target))return;store.setConfig({url:$('#cu').value,key:$('#ck').value});document.activeElement.blur();tab='today';err='';view();load()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)load();else if(soon)share()});addEventListener('online',load);
scene.onTurn=turn;document.documentElement.dataset.theme=store.theme();recolor();view();startScene();
if(store.config())load();else{err='config';view()}
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
