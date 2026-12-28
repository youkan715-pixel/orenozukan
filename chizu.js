// 「学ぶ → 世界」の「自分の地図」。自分がしていることを並べ、AIに次に渡す所と、渡しすぎの所を見る。呼ぶのは world.js だけ。
// 中身は自分の記録なので、この端末の中（store.map）にだけ残し、どこにも送らない。下の SAMPLE はだれのものでもない作り物の例。
// 1つ＝{id, n 名前, k 種類, h 時間 0〜3, s 任せ方 0〜2, j 見分けられる, r やり直せる, keep 自分の力にしたい, o 前の任せ方}
const Chizu=(()=>{
const HOUR=[['1時間まで',.5],['1〜3時間',2],['3〜6時間',4.5],['6時間より多い',8]],SHARE=['自分だけ','案や下書きまで','ほとんど任せる'];
const YN=[['j','出来のよし悪しを、自分で見分けられる？','見分けられる','むずかしい'],['r','まちがえても、やり直せる？','やり直せる','困る'],['keep','自分の力にしたい？','力にしたい','終わればいい']];
// 種類ごとの［名前, もとにした実験や話, 自分だけ→案まで の頼み文, 案まで→任せる の頼み文］。決める・練習する、は任せきりにしない
const KIND={
write:['書く',['kiku','write','仕事の文章を書く'],'「{n}」の下書きを作りたい。書く前に、相手・目的・外せないことを、私に3つまで質問して。答えたら、ちがう切り口で2案。最後に、事実かどうか確かめたほうがよい所を並べて。','これは、私が仕上げた「{n}」の例3つです。\n［ここに貼る］\n共通する決まりを5行で書き出して。次からはその決まりで仕上げまで書き、迷った所だけを最後に教えて。'],
make:['作る',['kiku','make','小さなプログラムを、新しく作る'],'「{n}」で、いちばん小さな形を1つ作って。作る前に「できた」と言える条件を3つ書いて、私に見せて。','「{n}」を最後まで進めて。先に「できた」と言える条件を書き、終わったら自分で確かめて。報告は、確かめたこと・確かめていないこと・私が決めること、の3つに分けて。'],
look:['調べる',['les','lie','なぜ、もっともらしい嘘が出るのか'],'「{n}」について調べて。結論を先に1行で。数字と日付には、出どころのリンクと、いつの情報かを付けて。見つからないことは「見つからない」と書いて。','「{n}」を、毎回同じ形でまとめて。前回から変わったことだけを3つまで。どれにも出どころを付けて。変わっていなければ「変化なし」とだけ書いて。'],
think:['決める',['kiku','judge','どのブランドに力を入れるか、選ぶ'],'「{n}」で、いまの私の考えは「　　」です。ほめないで、この考えの穴を3つ探して。どれを選ぶかは言わないで。決めるのは私です。',''],
learn:['練習する',['kiku','math','数学の練習に使う'],'「{n}」の相手をして。答えは言わず、ヒントを1つだけ出して。私が答えたら、よい所と直す所を1つずつ教えて。',''],
plan:['整える',['les','agent','エージェントは、どう動いているのか'],'「{n}」の材料をそのまま貼ります。\n［ここに貼る］\n表に整理して、抜けていることを3つまで質問して。勝手に埋めないで。','「{n}」を、毎週同じ手順でやりたい。いまのやり方を聞き取って、手順書にして。私の確認が要る所には印を付けて。']};
// ［名前, 種類, 見分けられる, やり直せる, 自分の力にしたい］。右の3つは、はじめの当て推量。あとで本人が直せる
const PRE=[['広告の台本','write',1,1,0],['メールの返事','write',1,0,0],['議事録','write',1,1,0],['応募の文','write',1,0,1],['画像作り','make',1,1,0],['アプリ作り','make',1,1,0],['資料作り','make',1,1,0],['調べもの','look',0,1,0],['ニュース','look',0,1,0],['値段くらべ','look',1,1,0],['企画を選ぶ','think',1,0,1],['大きな買い物','think',1,0,0],['試験勉強','learn',1,1,1],['面接の練習','learn',1,1,1],['会話の練習','learn',0,1,1],['家計簿','plan',1,1,0],['献立','plan',1,1,0],['予定の整理','plan',1,1,0]];
const SAMPLE=[['資料作り',3,1],['議事録',2,2],['値段くらべ',1,2],['調べもの',2,1],['メールの返事',2,0],['応募の文',1,2],['大きな買い物',0,0],['会話の練習',1,1],['企画を選ぶ',1,0],['家計簿',1,0],['献立',1,0],['ニュース',0,2]];
const born_=(p,h=null,s=null)=>({id:'a'+Math.random().toString(36).slice(2,9),n:p[0],k:p[1],h,s,j:p[2],r:p[3],keep:p[4]});
// L は地図に載せる物。N は選んだけれど、任せ方と時間をまだ答えていない物。adding は 0 地図・1 選ぶ・2 答える
const MAX=14;let L=null,N=[],demo=true,id='',adding=0,kind='write',P={},raf=0;
// 最初に開いた時に、残してある地図を読む。無ければ例を見せる。こわれた物は捨てる
function start(){if(L)return;const m=store.map(),ok=x=>x&&/^a\w{1,12}$/.test(x.id)&&typeof x.n==='string'&&x.n&&x.n.length<=8&&Object.hasOwn(KIND,x.k)&&[null,0,1,2,3].includes(x.h)&&[null,0,1,2].includes(x.s)&&[x.j,x.r,x.keep].every(y=>y===0||y===1)&&[undefined,0,1,2].includes(x.o);
demo=!Array.isArray(m);if(demo){L=SAMPLE.map(([n,h,s])=>born_(PRE.find(p=>p[0]===n),h,s));return}
const l=m.filter(ok).slice(0,MAX);L=l.filter(done);N=l.filter(x=>!done(x))}
const save=()=>{if(!demo)store.map([...L,...N])};
const find=()=>L.find(x=>x.id===id)||null,hrs=x=>HOUR[x.h][1],ease=x=>x.j+x.r-2*x.keep,up=x=>ease(x)>=1;
const cap=x=>x.k==='think'||x.k==='learn'||ease(x)<2?1:2;
// next 次に渡す・more もう一歩・good ちょうどよい・own 自分で持つ・over 渡しすぎかも
const at=x=>up(x)?x.s<cap(x)?x.s?'more':'next':x.s>cap(x)?'over':'good':x.s===2?'over':'own';
const WORD={next:'次に渡せる',more:'もう一歩渡せる',good:'ちょうどよい',own:'自分で持つ',over:'渡しすぎかも'};
const cand=()=>L.filter(x=>['next','more'].includes(at(x))).sort((a,b)=>hrs(b)*(b.s?1:1.5)-hrs(a)*(a.s?1:1.5)),over=()=>L.filter(x=>at(x)==='over').sort((a,b)=>hrs(b)-hrs(a));
const why=x=>{const a=at(x),t=`${x.j?'出来を自分で見分けられて':'出来を見分けにくく'}、${x.r?'まちがえてもやり直せる':'まちがえると困る'}`;
return a==='next'?`${t}。まずは案や下書きから。`:a==='more'?`${t}。例を渡せば、仕上げまで任せられそう。`:a==='good'?`${t}。いまの渡し方のままでよい。${x.s?'ときどき、出来を自分の目で見る。':''}`:a==='own'?x.keep?'自分の力にしたいこと。AIには、ヒントか練習相手まで。':`${t}。決めるのは自分のまま、穴を探してもらうまで。`:x.keep?'自分の力にしたいのに、ほとんど任せている。次の1回は、先に自分だけでやってみる。':`${t}。任せきりにせず、最後は自分で確かめる形に戻す。`};
const ask=x=>{const K=KIND[x.k],a=at(x);return(a==='over'&&x.keep?'「{n}」を、先に自分だけでやりました。\n［ここに貼る］\n書き直さないで。よい所を1つ、いちばん直すべき所を1つだけ教えて。どう直すかは、私が考えます。':a==='over'?'「{n}」の出来を、私が自分で確かめたい。見るべき所を、大事な順に3つだけ挙げて。あなたの答えの中で、いちばん自信がない所も1つ教えて。':a==='more'?K[3]:K[2]).replaceAll('{n}',x.n)};

/* ---- 地図。列は任せ方、上半分は渡しやすい・下半分は自分が持つ。山の高さは時間 ---- */
const STEP=43,cell=(u,s)=>L.filter(x=>up(x)===u&&x.s===s).sort((a,b)=>ease(b)-ease(a)||b.h-a.h);
function plan(){const W=$('#stage').clientWidth,row=u=>Math.max(2,...[0,1,2].map(s=>cell(u,s).length)),mid=62+row(true)*STEP,H=mid+34+row(false)*STEP+22,to={};
for(const u of[true,false])for(const s of[0,1,2])cell(u,s).forEach((x,i)=>{to[x.id]=[W*(1+2*s)/6+(i%2?9:-9),(u?62:mid+34)+i*STEP+12]});return{W,H,mid,to}}
function lines(c,g,cols,rows,G,lv,mid,col){c.strokeStyle=col;c.beginPath();for(let y=0;y<rows-1;y++)for(let x=0;x<cols-1;x++){
const a=g[y*cols+x]-lv,b=g[y*cols+x+1]-lv,d=g[(y+1)*cols+x]-lv,e=g[(y+1)*cols+x+1]-lv;if((a>0)===(b>0)&&(a>0)===(d>0)&&(a>0)===(e>0))continue;
if(y*G>mid&&(x+y)%2)continue;   // 自分が持つ側は点線
const p=[];if((a>0)!==(b>0))p.push([x+a/(a-b),y]);if((a>0)!==(d>0))p.push([x,y+a/(a-d)]);if((b>0)!==(e>0))p.push([x+1,y+b/(b-e)]);if((d>0)!==(e>0))p.push([x+d/(d-e),y+1]);
for(let i=0;i+1<p.length;i+=2){c.moveTo(p[i][0]*G,p[i][1]*G);c.lineTo(p[i+1][0]*G,p[i+1][1]*G)}}c.stroke()}
function ink(M,first){const cv=$('#ring canvas');if(!cv)return;const D=Math.min(devicePixelRatio||1,2),{W,H,mid}=M,G=5,cols=Math.ceil(W/G)+1,rows=Math.ceil(H/G)+1,c=cv.getContext('2d'),css=getComputedStyle(document.documentElement),v=n=>css.getPropertyValue(n).trim();
if(cv.width!==Math.round(W*D)||cv.height!==Math.round(H*D)){cv.width=Math.round(W*D);cv.height=Math.round(H*D);cv.style.height=H+'px'}
c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);
const field=l=>{const g=new Float32Array(cols*rows);for(const x of l){const[px,py]=P[x.id],h=.8+x.h*.75,q=2*(19+x.h*4)**2;for(let r=0;r<rows;r++)for(let k=0;k<cols;k++){const dx=k*G-px,dy=(r*G-py)*1.15;g[r*cols+k]+=h*Math.exp(-(dx*dx+dy*dy)/q)}}return g};
const g=field(L);c.lineWidth=1;c.globalAlpha=.55;for(let lv=.3;lv<4;lv+=.42)lines(c,g,cols,rows,G,lv,mid,v('--sub'));
if(first){const f=field([first]);c.globalAlpha=1;c.lineWidth=1.3;for(let lv=.3;lv<3;lv+=.42)lines(c,f,cols,rows,G,lv,mid,v('--sig'))}
c.globalAlpha=1;c.lineWidth=1.2;c.strokeStyle=v('--sub');for(const x of L)if(x.o!=null&&x.o!==x.s){const[px,py]=P[x.id],ox=W*(1+2*x.o)/6;c.setLineDash([2,4]);c.beginPath();c.moveTo(ox,py);c.lineTo(px+(ox<px?-12:12),py);c.stroke();c.setLineDash([]);c.beginPath();c.arc(ox,py,3,0,7);c.stroke()}}
function ring(){start();cancelAnimationFrame(raf);const b=$('#ring');if(id||adding){b.innerHTML='';return}
const M=plan(),first=cand()[0],from={...P};document.body.style.setProperty('--kh',M.H+'px');
b.innerHTML=`<canvas></canvas><p class="edge t">渡しやすい</p><p class="edge m" style="top:${M.mid}px"><span>自分が持つ</span></p><p class="foot"><span>自分だけ</span><span>案まで</span><span>任せる</span></p>${L.map(x=>`<button class="pk is-${at(x)} ${x===first?'first':''}" data-ck="${x.id}" aria-label="${esc(x.n)}（${WORD[at(x)]}）"><i></i><span>${esc(x.n)}</span></button>`).join('')}`;
const el=[...b.querySelectorAll('.pk')],t0=performance.now(),go=t=>{const k=still?1:Math.min(1,(t-t0)/700),e=1-(1-k)**3;L.forEach((x,i)=>{const a=from[x.id]||[M.to[x.id][0],M.mid],z=M.to[x.id];P[x.id]=[a[0]+(z[0]-a[0])*e,a[1]+(z[1]-a[1])*e];el[i].style.transform=`translate(${P[x.id][0]}px,${P[x.id][1]}px)`});ink(M,first);if(k<1)raf=requestAnimationFrame(go)};
go(document.hidden?t0+1e4:t0)}

/* ---- 画面 ---- */
const done=x=>x.s!=null&&x.h!=null;
const move=x=>`<p>${why(x)}</p><pre>${esc(ask(x))}</pre><div class="act"><button data-cc="${x.id}">文をコピー</button>${['next','more'].includes(at(x))?`<button data-cd="${x.id}">渡してみた →</button>`:at(x)==='over'?`<button data-cb="${x.id}">少し戻した ←</button>`:''}</div><p class="note"><span class="tag g">推論</span></p><button class="copy base" data-${KIND[x.k][1][0]}="${KIND[x.k][1][1]}">もとにした${KIND[x.k][1][0]==='kiku'?'実験':'話'}「${KIND[x.k][1][2]}」→</button>`;
const row=x=>`<button class="les co" data-ck="${x.id}"><span>${esc(x.n)}<em>${SHARE[x.s]}・週に${HOUR[x.h][0]}</em></span><small class="${at(x)==='next'||at(x)==='more'?'on':''}">${WORD[at(x)]}</small></button>`;
const list=()=>{const c=cand(),o=over(),all=L.reduce((a,x)=>a+hrs(x),0),ai=L.filter(x=>x.s).reduce((a,x)=>a+hrs(x),0);
const rest=N.length?`<button class="next" data-ce>まだ答えていないものが${N.length}つ →</button>`:'';
if(!L.length)return`<h1 class="kh">まだ、何もない地図</h1><p class="sub">していることを3つ入れると、形が見えてきます。</p>${rest||'<button class="next" data-ca>していることを足す</button>'}`;
return`${rest}${demo?`<p class="demo">これは作り物の例。<button data-cz>自分の地図を作る</button></p>`:''}<h1 class="kh">${c[0]?`次に渡すなら、${esc(c[0].n)}`:'渡せる所は、もう渡している'}</h1><p class="sub">週に約${Math.round(all)}時間のうち、AIが入っているのは約${Math.round(ai)}時間。山が高いほど、時間を使っている。</p>
${c[0]?move(c[0]):'<p>新しく始めたことがあれば足す。なければ、いまのままで大丈夫。</p>'}
${c.length>1?`<h2>その次に渡せる所</h2>${c.slice(1,4).map(row).join('')}`:''}
${o.length?`<h2>渡しすぎかもしれない所</h2>${o.map(x=>`<button class="item" data-ck="${x.id}">${esc(x.n)}<span class="w">${why(x)}</span></button>`).join('')}`:''}
<h2>していること、全部</h2>${L.map(row).join('')}<div class="act"><button data-ca>足す ＋</button></div>
<p class="note">右へ寄せるほどよい、という地図ではない。下の半分は、自分で持っていてよい所。<br>入れた内容は、この端末の中だけに残る。どこにも送らない。</p>`};
const pick=(l,on,k)=>`<div class="pks n${l.length}">${l.map((t,i)=>`<button data-cv="${k}${i}" aria-pressed="${i===on}">${t}</button>`).join('')}</div>`;
const one=x=>`<div class="enter"><p class="res"><b class="${at(x)==='next'||at(x)==='more'?'on':''}">${WORD[at(x)]}</b></p>${move(x)}</div>
<h2>いま、どう任せている？</h2>${pick(SHARE,x.s,'s')}<h2>週にどのくらい使う？</h2>${pick(HOUR.map(h=>h[0]),x.h,'h')}
${YN.map(([k,q,y,n])=>`<h2>${q}</h2>${pick([y,n],x[k]?0:1,k)}`).join('')}<div class="act"><button data-ck="">← 地図へ</button><button data-cx="${x.id}">地図から外す</button></div>`;
const add=()=>`<p class="sub">いましていることを選ぶ。もう一度押すと外れる。${MAX}個まで。</p>${Object.entries(KIND).map(([k,K])=>`<h2>${K[0]}</h2><div class="mchips">${PRE.filter(p=>p[1]===k).map(p=>`<button data-cp="${PRE.indexOf(p)}" aria-pressed="${[...L,...N].some(x=>x.n===p[0])}">${p[0]}</button>`).join('')}${[...L,...N].filter(x=>x.k===k&&!PRE.some(p=>p[0]===x.n)).map(x=>`<button data-cx="${x.id}" aria-pressed="true">${esc(x.n)}</button>`).join('')}</div>`).join('')}
<h2>ここにないこと</h2><form class="own"><input maxlength="8" aria-label="していること（8文字まで）" placeholder="8文字まで" autocomplete="off"><button>足す</button></form><div class="mchips">${Object.entries(KIND).map(([k,K])=>`<button type="button" data-cq="${k}" aria-pressed="${k===kind}">${K[0]}</button>`).join('')}</div><p class="note">人の名前や、会社の名前は書かない。</p>${N.length?`<button class="next" data-ce>選んだ${N.length}つについて、2つずつ答える →</button>`:'<button class="next" data-cs>地図へ →</button>'}`;
// 選んだ物に、任せ方と時間だけを答える。両方答えた物から地図に載る
const quick=()=>`<p class="sub">だいたいでよい。答えたものだけが、地図に載る。</p>${N.map(x=>`<h2 class="qn">${esc(x.n)}</h2>${[[SHARE,x.s,'s','いまの任せ方'],[HOUR.map(h=>h[0]),x.h,'h','週に使う時間']].map(([l,on,k,t])=>`<div class="pks n${l.length}" role="group" aria-label="${t}">${l.map((y,i)=>`<button data-cw="${x.id}" data-to="${k}${i}" aria-pressed="${i===on}">${y}</button>`).join('')}</div>`).join('')}`).join('')}<button class="next" data-cs>${N.filter(done).length}／${N.length}つ答えた。地図を見る →</button>`;
const head=()=>id||adding?`<button class="link" data-cs>← 地図へ</button><h1>${adding===1?'していること':adding?'いま、どうしている？':esc(find().n)}</h1>`:'';
const drop=i=>{L=L.filter(y=>y.id!==i);N=N.filter(y=>y.id!==i)},set=(x,s)=>{x.o=x.s;x.s=s};
function act(d,b){const x=find(),by=i=>L.find(y=>y.id===i);
if('ck'in d){id=d.ck;view();scrollTo(0,0)}
else if('cs'in d){L.push(...N.filter(done));N=N.filter(x=>!done(x));id='';adding=0;view();scrollTo(0,0)}
else if('ca'in d||'ce'in d){adding='ce'in d?2:1;view();scrollTo(0,0)}
else if(d.cw){const y=N.find(z=>z.id===d.cw);y[d.to[0]]=+d.to[1];view()}
else if(d.cv){const k=d.cv.slice(0,-1),i=+d.cv.slice(-1);if(k==='s'){if(i!==x.s)set(x,i)}else x[k]=k==='h'?i:1-i;view()}
else if(d.cp){const p=PRE[d.cp],h=[...L,...N].find(y=>y.n===p[0]);if(h)drop(h.id);else if(L.length+N.length<MAX)N.push(born_(p));view()}
else if(d.cq){kind=d.cq;const t=$('.own input').value;view();$('.own input').value=t}
else if(d.cx){drop(d.cx);id='';view();if(!adding)scrollTo(0,0)}
else if('cz'in d){L=[];N=[];P={};demo=false;adding=1;view();scrollTo(0,0)}
else if(d.cd){set(by(d.cd),by(d.cd).s+1);id='';view();scrollTo(0,0)}
else if(d.cb){set(by(d.cb),1);id='';view();scrollTo(0,0)}
else if(d.cc)copy(ask(by(d.cc)),b);
else return false;return true}
const submit=f=>{const n=f.querySelector('input').value.trim();if(!n||[...L,...N].some(x=>x.n===n)||L.length+N.length>=MAX)return;N.push(born_([n,kind,1,+(kind!=='think'),+(kind==='learn')]));save();view()};
const click=(d,b)=>{start();const hit=act(d,b);if(hit&&!d.cc)save();return hit};
const draw=tabs=>{start();$('#hd').innerHTML=adding||id?head():tabs;ring()};
return{page:()=>{start();return adding?adding===2?quick():add():find()?one(find()):list()},at:()=>adding||id,open:()=>{id='';adding=0},ring,draw,click,submit}})();
