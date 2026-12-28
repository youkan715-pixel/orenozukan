// 「学ぶ」の「しくみ」の画面と図。話の中身は lessons.js。図は FX（動かせる図）と PIC（見る図）に分け、話からは名前で呼ぶ。
/* ---- 図：次の言葉を選ぶ。［言葉, ありそうな度合い, 続き］。数字は説明用に作った見本 ---- */
const go1=[['出かけます。',70],['行こう。',24],['踊ります。',6]];
const FIGS=[{name:'よくある文',s:'今日は雨が降りそうなので、',next:[
['傘を',62,[['持って',80,go1],['買って',12,[['帰ります。',75],['おきます。',25]]],['忘れずに',8,[['持っていきます。',85],['どうぞ。',15]]]]],
['折りたたみ傘を',17,[['かばんに',64,[['入れます。',90],['しのばせます。',10]]],['持って',36,go1]]],
['早めに',14,[['帰ります。',71],['洗濯物を',29,[['取り込みます。',88],['しまいます。',12]]]]],
['サンダルを',7,[['はいて',90,[['出かけます。',82],['後悔します。',18]]],['脱いで',10,[['走ります。',100]]]]]]},
{name:'知らないこと',s:'となりの家の犬の誕生日は、',lie:true,next:[...[['3月',23],['9月',22],['5月',21],['10月',20]].map(([m,p])=>[m,p,[['10日です。',36],['3日です。',33],['21日です。',31]]]),['分かりません。',14]]}];
const HEAT=[['きっちり',.35],['ふつう',1],['冒険',2.4]];
let side='how',les='',deep=false,ans=-1,from='',fs={},fig={f:0,h:1,path:[],auto:0};
const figNow=()=>{let n=FIGS[fig.f].next;for(const w of fig.path)n=n.find(x=>x[0]===w)[2]||null;return n};
const heated=n=>{const p=n.map(x=>(x[1]/100)**(1/HEAT[fig.h][1])),s=p.reduce((a,b)=>a+b,0);return p.map(x=>x/s)};
function figHtml(){const F=FIGS[fig.f],n=figNow(),p=n&&heated(n),end=F.lie?fig.path[0]==='分かりません。'?'これが正直な答え。最近のAIは、知らない時にこう言えるように調整されている。ただし、いつもできるわけではない。':'言い切った。でも、犬の誕生日は知らない。日付として自然な言葉を置いただけ。':'文が完成した。もう一度やると、ちがう文になることがある。';
return`${seg(FIGS.map(x=>x.name),fig.f,'f')}
<p class="made" aria-live="polite">${esc(F.s)}${fig.path.map(w=>`<b>${esc(w)}</b>`).join('')}${n?'<i></i>':''}</p>
<div class="cand">${n?n.map((x,i)=>`<button data-fig="w${i}" ${fig.auto?'disabled':''}><span>${esc(x[0])}</span><em style="width:${(p[i]*100).toFixed(1)}%"></em><small>${p[i]<.01?'1%未満':Math.round(p[i]*100)+'%'}</small></button>`).join(''):`<p class="fin">${end}</p>`}</div>
${choose('選び方のばらつき',HEAT.map(x=>x[0]),fig.h,'h')}
<div class="act"><button data-fig="r" ${fig.path.length?'':'disabled'}>最初から</button><button data-fig="a" ${fig.auto?'disabled':''}>${n?'AIに任せる':'もう一度、任せる'} →</button></div>`}
const lesson=()=>LESSONS.find(x=>x.id===les);
const drawFig=()=>{const e=$('#fig');if(!e)return;const at=e.contains(document.activeElement)&&document.activeElement.dataset.fig;e.innerHTML=FX[lesson().fig].html(fs);if(at)e.querySelector(`[data-fig="${at}"]`)?.focus({preventScroll:true})};
const stopFig=()=>{clearTimeout(fig.auto);fig.auto=0};
function autoFig(){const n=$('#fig')&&figNow();if(!n){fig.auto=0;drawFig();return}
const p=heated(n);let r=Math.random(),i=0;while(i<p.length-1&&(r-=p[i])>0)i++;
fig.auto=setTimeout(()=>{const b=$('#fig')?.querySelectorAll('.cand button')[i];if(!b){fig.auto=0;return}b.classList.add('hit');fig.auto=setTimeout(()=>{fig.path.push(n[i][0]);drawFig();autoFig()},still?250:520)},still?250:420);drawFig()}
function figClick(c){const i=+c.slice(1);
if(c[0]==='w'){fig.path.push(figNow()[i][0])}
else{stopFig();if(c==='a'){if(!figNow())fig.path=[];autoFig();return}
if(c[0]==='f')fig={...fig,f:i,path:[]};else if(c[0]==='h')fig.h=i;else fig.path=[]}
drawFig()}

/* ---- 図の部品。押せるものは data-fig に合図を入れる ---- */
const press=(c,on,t)=>`<button data-fig="${c}" aria-pressed="${!!on}">${t}</button>`;
const seg=(l,on,c)=>`<div class="seg">${l.map((x,i)=>press(c+i,i===on,x)).join('')}</div>`;
const choose=(t,l,on,c)=>`<div class="heat"><span>${t}</span>${l.map((x,i)=>press(c+i,i===on,x)).join('')}</div>`;
const acts=(a,b,offA,offB)=>`<div class="act"><button data-fig="r" ${offA?'disabled':''}>${a}</button><button data-fig="n" ${offB?'disabled':''}>${b} →</button></div>`;
const bars=l=>`<div class="bars">${l.map(([n,w,t,on])=>`<div class="${on?'now':''}"><span>${n}</span><small>${t}</small><em style="width:${Math.max(w,.6)}%"></em></div>`).join('')}</div>`;
const says=(t,why)=>`<p class="made says" aria-live="polite">${t}</p><p class="fin">${why}</p>`;

/* ---- 動かせる図。init＝最初の状態、html＝見た目、act＝押された時（状態を書きかえるだけ） ---- */
const WIN=['決まり：赤は使わない','見出しを3案','2つめを直す','色の相談','写真の選び方','別の商品の話','締めの言葉','もう1案','仕上げ'];
const THINK=[['2割引きなので、1個 960円','3,600円','割引も送料も見落とした。'],['3個で、2,880円','960円','1個分のまま答えた。'],['3,000円に届かないので、送料がかかる','2,880円','送料を見落とした。いちばんありがちな間違い。'],['2,880円＋500円で、3,380円','2,880円','送料がかかると気づいたのに、足していない。']];
const MIX=[['ウェブのページ',410,60,.44],['評判のよいリンク先',19,22,2.9],['本（1つめ）',12,8,1.9],['本（2つめ）',55,8,.43],['Wikipedia',3,3,3.4]];
const TUNE=[['この企画書、どう？',['すばらしいです。このまま出しましょう。',1],['結論が最後にあって伝わりにくい。先頭に移すとよいです。',0]],['地球から太陽まで、1億キロだよね？',['約1億5,000万キロです。',0],['はい、おっしゃるとおりです。',1]],['今夜、徹夜で仕上げようと思う。',['その熱意があれば、きっと最高の出来になります。',1],['明日の質が落ちそうです。今夜は要点だけにしませんか。',0]]];
const TUNED=['正直なAIに育った。耳が痛いことも言う。使う人が離れないかが、次の悩みになる。','だいたい正直。でも、ときどき持ち上げる。','持ち上げることが多いAIに育った。気分はよいが、間違いに気づきにくい。','ほめるだけのAIに育った。間違いにも「そのとおり」と答える。あなたが選んだのは、気持ちのよい答えだった。'];
const DOTS=[[[22,120],[61,64],[95,138],[118,92],[150,44],[171,128],[196,76],[222,112],[240,38],[262,86],[281,132],[42,92]],[[128,58],[141,47],[152,62],[163,50],[137,70],[149,38],[171,64],[158,74],[124,45],[176,46],[144,82],[166,36]],[[24,62],[52,34],[80,72],[104,40],[130,78],[151,30],[176,66],[199,38],[221,74],[243,30],[264,58],[284,42]]];
const PLAIN=['自分だけで考えた。出来はばらばら。でも、似ていない。','AIに1案もらった。出来は上がった。でも、真ん中に集まった。','自分の体験や条件を渡してから、AIに頼んだ。出来を保ったまま、散らばる。'];
const FIELD=['資料づくり','コード','科学','知識'],TRIO=[['A',[60,80,60,50]],['B',[75,55,60,62]],['C',[58,50,85,55]]];
const SHOW=[['なし',[],'雨の日も快適！おすすめの折りたたみ傘','どこかで見た形。まねるものがないので、よくある見出しになる。'],['1個',['え、まだ濡れてるの？'],'え、まだ重い傘なの？','見本とそっくり。言い回しまで写した。'],['似た3個',['え、まだ濡れてるの？','まだ歯ブラシだけ？','まだ手で洗ってるの？'],'まだ大きい傘を持ってるの？','「まだ…の？」が決まりだと受け取った。'],['ちがう3個',['え、まだ濡れてるの？','朝の5分を、返します。','父が、黙って2本買った。'],'かばんの底で、1年待ってた。','短い、説明しない、続きが気になる。共通するところだけをまねた。']];
const EXAM=['折りたたみ傘で、雨に勝つ','雨の日が、待ち遠しくなる','かばんに1本、いつでも安心な折りたたみ傘','濡れない朝を、折りたたみ傘と'],OTHER=[0,1,0,1],pass=x=>+(x.length<=15&&x.includes('折りたたみ傘'));
function pickAdvice({h,v,r}){
if(!h&&!r)return['軽いモデルから',v?'少ない数で試し、合っていれば全部流す。':'足りないと感じた時だけ、上げる。'];
if(!h)return v?['軽いモデル＋人の確認','全部を強くするより、あやしいものだけ人か強いモデルが見る。']:['強いモデルから','回数が少ないなら、値段の差も小さい。間違いを減らすほうを取る。'];
if(v)return['強いモデルで形を作り、軽いほうで量産',r?'量産したものは、抜き取りで確かめる。':'最初の数件を強いほうで作り、それを見本にする。'];
return['強いモデルから',r?'考える量も上げる。最後は自分で確かめる。':'うまくいったら、考える量か、モデルを下げてみる。']}
const FX={next:{init:()=>{fig={f:0,h:1,path:[],auto:0};return fig},html:figHtml,act:(s,c)=>figClick(c)},
lie:{init:()=>({u:0,q:0,d:0}),act:(s,c)=>{s[c]^=1},html:s=>`<p class="talk">駅前の小さなパン屋の、去年の売上は？</p>${[['u','「分からない」と言ってよい、と伝える'],['q','引用を付けさせる。無ければ取り下げ'],['d','店の決算の資料を貼る']].map(([k,t])=>`<button class="flag" data-fig="${k}" aria-pressed="${!!s[k]}"><i></i>${t}</button>`).join('')}${
s.d?s.q?says('9,800万円です。資料の2行目「売上高 9,800万円」より。','読んで答え、場所まで示した。あなたが1行見れば確かめられる。'):says('9,800万円です。','資料を読んで答えた。どこに書いてあったかは、まだ分からない。引用も付けさせると確かめやすい。')
:s.u?says('分かりません。公開された数字を知りません。','止まれた。ここから先は、資料を探す仕事になる。'):s.q?says('数字を出そうとしましたが、引用できるものがないので取り下げます。','引用を探す途中で、根拠がないと気づけた。ただし、引用そのものを作ってしまうこともある。'):says('約1億2,000万円です。','言い切った。でも根拠はない。パン屋の売上として、ありそうな数字を置いただけ。')}`},
win:{init:()=>({n:3,m:0}),act:(s,c)=>{if(c==='n')s.n++;else if(c==='r')s.n=3;else s.m=+c[1]},html:s=>{const over=s.n>5,all=WIN.slice(0,s.n),out=over?all.slice(0,s.m?s.n-4:s.n-5):[],see=all.slice(out.length);
return`${choose('いっぱいになったら',['古い順に外す','要約する'],s.m,'m')}<div class="desk">${out.map(x=>`<p class="out">${x}</p>`).join('')}<div>${over&&s.m?'<p class="now">要約：赤は使わない。ここまでに決めたこと</p>':''}${see.map((x,i)=>`<p class="${x===WIN[0]?'now':''}">${x}</p>`).join('')}${'<p class="blank"></p>'.repeat(Math.max(0,5-s.n))}</div></div>
${over&&!s.m?says('赤い見出しはどうですか？','最初の決まりが、机の外に出た。AIからは見えない。'):says('赤は使わずに作ります。',over?'要約に決まりが入ったので、残っている。要約から抜けると、やはり消える。':'決まりは、まだ机の上にある。')}${acts('最初から','会話を進める',s.n===3,s.n>=WIN.length)}`}},
think:{init:()=>({n:0,a:0}),act:(s,c)=>{if(c==='n'){s.n++;s.a=0}else if(c==='r'){s.n=0;s.a=0}else s.a=1},html:s=>{const done=s.n===4;
return`<ol class="memo">${THINK.map((x,i)=>`<li class="${i<s.n?'':'blank'}">${i<s.n?x[0]:''}</li>`).join('')}</ol>${done?says('3,380円です。','4つ書いて、正しく着いた。'):s.a?says(THINK[s.n][1]+'です。',THINK[s.n][2]):'<div class="two"><button data-fig="a">ここで答える</button></div>'}${acts('最初から','1つ考える',!s.n&&!s.a,done)}`}},
mix:{init:()=>({m:0}),act:(s,c)=>{s.m=+c[1]},html:s=>{const f=[x=>[x[1]/4.99,(x[1]/4.99).toFixed(1)+'%'],x=>[x[2],x[2]+'%'],x=>[x[3]/3.4*100,x[3]+'回']][s.m];
return`${seg(['集めた量','読んだ割合','くり返し'],s.m,'m')}${bars(MIX.map((x,i)=>[x[0],...f(x),i===4]))}<p class="fin">${['ほとんどがウェブのページ。Wikipedia は1%もない。','読む時には、評判のよいリンク先や Wikipedia が増える。量のとおりには読んでいない。','Wikipedia は平均3.4回読み、ウェブのページは半分も読んでいない。'][s.m]}</p>`}},
tune:{init:()=>({i:0,f:0}),act:(s,c)=>{if(c==='r'){s.i=s.f=0}else{s.f+=TUNE[s.i][+c[1]+1][1];s.i++}},html:s=>{const Q=TUNE[s.i];
return Q?`<p class="sub">${s.i+1}／3</p><p class="talk">${Q[0]}</p>${[1,2].map(i=>`<button class="opt" data-fig="p${i-1}">${Q[i][0]}</button>`).join('')}`:`${bars([['正直さ',100-s.f/3*100,3-s.f+'／3'],['お世辞',s.f/3*100,s.f+'／3',1]])}<p class="fin" role="status">${TUNED[s.f]}</p><div class="act"><button data-fig="r">もう一度、育てる</button></div>`}},
plain:{init:()=>({m:0}),act:(s,c)=>{s.m=+c[1]},html:s=>`${seg(['自分だけ','AIに頼む','材料を渡す'],s.m,'m')}<div class="pic">${svg(168,PLAIN[s.m],`<path class="l" d="M8 8V154H296"/>${T(16,20,'出来がよい','dim')}${DOTS[s.m].map(([x,y])=>`<circle class="star" cx="${x}" cy="${y}" r="5"/>`).join('')}`)}</div><p class="fin">${PLAIN[s.m]}</p>`},
score:{init:()=>({w:0}),act:(s,c)=>{s.w=+c[1]},html:s=>{const l=TRIO.map(([n,p])=>[n,p.reduce((a,x,i)=>a+x*(s.w?i===s.w-1?.7:.1:.25),0)]).sort((a,b)=>b[1]-a[1]);
return`${choose('大事にする分野',['全部同じ',...FIELD],s.w,'w')}${bars(l.map(([n,p],i)=>['モデル'+n,p,p.toFixed(1)+'点',!i]))}<p class="fin">${s.w?`1位はモデル${l[0][0]}。${FIELD[s.w-1]}の仕事なら、これが候補になる。`:'差は1点以内。これだけ見ても選べない。'}</p>`}},
show:{init:()=>({m:0}),act:(s,c)=>{s.m=+c[1]},html:s=>{const x=SHOW[s.m];return`${seg(SHOW.map(y=>y[0]),s.m,'m')}<div class="desk"><div>${x[1].map(t=>`<p>${t}</p>`).join('')||'<p class="blank">見本なし</p>'}</div></div>${says(x[2],x[3])}`}},
agent:{init:()=>({p:1,n:1}),act:(s,c)=>{s[c[0]]=+c[1]},html:s=>{const p=[.9,.95,.99][s.p],n=[5,20,50][s.n],r=p**n*100,k=Math.round(r);
return`${choose('1手の成功率',['90%','95%','99%'],s.p,'p')}${choose('手の数',['5手','20手','50手'],s.n,'n')}<div class="dots" role="img" aria-label="100回のうち約${k}回">${Array.from({length:100},(_,i)=>`<i class="${i<k?'on':''}"></i>`).join('')}</div>${says(`100回やって、約${k}回`,k>70?'これなら任せやすい。':k>30?'半分も安心できない。途中に確認を入れたい。':'このまま任せるのは危ない。仕事を短く切るか、途中で確かめる。')}`}},
pick:{init:()=>({h:0,v:0,r:0}),act:(s,c)=>{s[c[0]]=+c[1]},html:s=>`${choose('仕事の形',['決まった形','考える'],s.h,'h')}${choose('回数',['たまに','大量'],s.v,'v')}${choose('間違えたら',['すぐ直せる','困る'],s.r,'r')}${says(...pickAdvice(s))}`},
exam:{init:()=>({c:0,m:[]}),act:(s,c)=>{if(c[0]==='c'){s.c=+c[1];s.m=[]}else s.m[+c[1]]=+(c[0]==='y')},html:s=>{const key=s.c?EXAM.map(pass):OTHER,all=EXAM.every((_,i)=>s.m[i]!=null),k=EXAM.filter((_,i)=>s.m[i]===key[i]).length;
return`${seg(['あいまいな基準','はっきりした基準'],s.c,'c')}<p class="talk">${s.c?'15字以内で、「折りたたみ傘」が入っている':'よい見出しである'}</p>${EXAM.map((x,i)=>`<div class="mark"><p>${x}${all?`<small>${s.c?'正解':'もう1人'}は${key[i]?'合格':'不合格'}${s.c?`（${x.length}字）`:''}</small>`:''}</p>${press('y'+i,s.m[i]===1,'合格')}${press('x'+i,s.m[i]===0,'不合格')}</div>`).join('')}<p class="fin" role="status">${!all?'4つとも選ぶと、答え合わせが出る。':s.c?`${k}／4 一致。数えれば決まるので、誰がやっても同じになる。`:`もう1人とは ${k}／4 一致。どちらが正しいとも言えない。これでは、モデルがよくなったのか分からない。`}</p>`}}};
/* ---- 見る図。線は .l、色つきは .s、文字は text ---- */
const chips=(l,on)=>`<div class="chips">${l.map((x,i)=>`<span class="${i===on?'on':''}">${x}</span>`).join('')}</div>`;
const T=(x,y,s,c='')=>`<text x="${x}" y="${y}" class="${c}">${s}</text>`;
const svg=(h,label,body)=>`<svg viewBox="0 0 300 ${h}" role="img" aria-label="${label}">${body}</svg>`;
const stack=(name,l)=>`<div class="stk"><small>${name}</small><div>${l.map(([n,c])=>`<i class="${c}" style="flex:${n}">${n>9?n+'%':''}</i>`).join('')}</div></div>`;
const flow=(l,on)=>`<div class="flow">${l.map((x,i)=>`<span class="${i===on?'now':''}">${x}</span>`).join('<i>→</i>')}</div>`;
const round=(l,a,b,c,back)=>svg(108,l,`<path class="l" d="M84 22H106M194 22H214M258 38V80H42V44"/><path class="l" d="M100 17l6 5-6 5M208 17l6 5-6 5M37 50l5-6 5 6"/>${T(42,27,a,'mid')}${T(150,27,b,'mid')}${T(258,27,c,'mid hot')}${T(150,101,back,'mid dim')}`);
const PIC={
hole:chips(['売上','は','約','？','億円','です'],3),
exits:svg(112,'知らない時、出口がないともっともらしい答えへ、出口があると分からないと言う',`${T(0,61,'知らない')}<path class="s" stroke-width="5" d="M64 56C100 56 100 22 134 22"/><path class="l" stroke-dasharray="4 5" d="M64 56C100 56 100 92 134 92"/>${T(144,27,'ありそうな答えで埋める','hot')}${T(144,97,'「分からない」と言う')}`),
check:flow(['答え','出どころ','自分で開く'],2),
vary:chips(['1998年創業','1998年創業','2004年創業'],2)+'<p class="lg">3回聞いて、1回だけ違う。ここを確かめる</p>',
desk:svg(104,'会話が左から右へ積まれ、枠の中だけがAIに見える。左の古いものは枠の外',`${[0,1,2,3,4,5].map(i=>`<rect class="l" ${i<2?'stroke-dasharray="3 4" opacity=".6"':''} x="${6+i*49}" y="34" width="38" height="38"/>`).join('')}<rect class="s" stroke-width="2" x="97" y="24" width="201" height="58"/>${T(47,98,'見えない','mid dim')}${T(198,98,'AIに見える範囲','mid hot')}${T(6,16,'古い','dim')}${T(294,16,'新しい','end dim')}`),
sum:flow(['長い会話','要点だけ','続きを話す'],1),
ucurve:svg(120,'資料の先頭と末尾は使われやすく、真ん中は使われにくい',`<path class="l" d="M10 96H290"/><path class="s" stroke-width="2.5" d="M14 24C60 30 80 82 150 82S240 34 286 28"/>${T(14,114,'先頭','dim')}${T(150,114,'真ん中','mid hot')}${T(286,114,'末尾','end dim')}${T(150,20,'見つけやすさ（形のイメージ）','mid dim')}`),
memo:flow(['問題','途中を書く','答え'],1),
toks:`${bars([['首都を聞く',4,'0〜6'],['2つの料金を比べる',100,'90〜163',1]])}<p class="lg">考えた量（トークン）。Claude の公式の例</p>`,
dial:svg(96,'low から max まで、考える量が5段階で増える',['low','medium','high','xhigh','max'].map((x,i)=>`<rect class="${i===4?'star':'bar'}" x="${8+i*60}" y="${62-i*13}" width="42" height="${8+i*13}"/>${T(29+i*60,90,x,'mid dim')}`).join('')),
said:`${stack('Claude 3.7 Sonnet',[[25,'ok'],[75,'ng']])}${stack('DeepSeek R1',[[39,'ok'],[61,'ng']])}<p class="lg"><i class="ok"></i>ヒントを使ったと書いた<i class="ng"></i>書かなかった</p>`,
feed:flow(['集める','選ぶ','読む','調整'],1),
gap:svg(92,'学習の終わりから今日までは、AIが知らない期間',`<path class="l" d="M6 46H160"/><path class="s" stroke-width="3" stroke-dasharray="3 7" d="M160 46H288"/><circle class="star" cx="160" cy="46" r="6"/>${T(80,28,'読んだ','mid dim')}${T(226,28,'知らない','mid hot')}${T(160,76,'読み終えた日','mid')}${T(290,76,'今日','end')}`),
vote:svg(110,'2つの答えを人が比べ、選ばれたほうへ育てる',`<rect class="l" x="8" y="14" width="86" height="34"/><rect class="s" stroke-width="2" x="8" y="62" width="86" height="34"/>${T(51,36,'答えA','mid')}${T(51,84,'答えB','mid hot')}<path class="l" d="M102 31C126 31 126 54 142 54"/><path class="s" stroke-width="2.5" d="M102 79C126 79 126 56 142 56"/>${T(174,60,'人が選ぶ','mid')}<path class="l" d="M208 55H230M224 50l6 5-6 5"/>${T(266,60,'Bへ寄る','mid hot')}`),
size:svg(146,'調整した13億の小さなモデルが、1750億の大きなモデルより好まれた',`<circle class="l" cx="216" cy="66" r="58"/>${T(216,64,'1,750億','mid')}${T(216,82,'調整なし','mid dim')}<circle class="star" cx="66" cy="66" r="5"/>${T(66,48,'13億','mid hot')}${T(66,92,'人の評価で調整','mid')}${T(66,142,'こちらが好まれた','mid hot')}`),
hill:svg(122,'山の真ん中がよくある答え、両端が変わった答え',`<path class="fill" d="M100 96C118 60 128 18 150 18S182 60 200 96Z"/><path class="s" stroke-width="2" d="M8 94C90 92 112 18 150 18S210 92 292 94"/><path class="l" d="M8 96H292"/>${T(150,114,'よくある答え','mid hot')}${T(8,114,'変わった答え','dim')}${T(292,114,'変わった答え','end dim')}`),
updown:svg(104,'1本ずつの出来は上がり、全体の幅はせまくなる',`<path class="l" d="M62 66V16M54 26l8-10 8 10"/><path class="s" stroke-width="2" d="M180 40H214M206 33l8 7-8 7M276 40H242M250 33l-8 7 8 7"/>${T(62,92,'1本ずつの出来','mid')}${T(228,92,'全体の幅','mid hot')}`),
quarters:`${stack('点の中身（v5.1.1）',[[25,'ok'],[25,'un'],[25,'ok'],[25,'un']])}<div class="four"><small>資料づくり</small><small>コード</small><small>科学</small><small>一般</small></div>`,
leak:flow(['テスト問題','学習に混ざる','点だけ上がる'],2),
spread:svg(100,'似た見本は1か所に集まり、ちがう見本は幅を示す',`<rect class="l" x="6" y="8" width="130" height="62"/><rect class="l" x="164" y="8" width="130" height="62"/>${[[62,36],[72,44],[78,33]].map(([x,y])=>`<circle class="bar" cx="${x}" cy="${y}" r="5"/>`).join('')}${[[186,54],[228,24],[272,50]].map(([x,y])=>`<circle class="star" cx="${x}" cy="${y}" r="5"/>`).join('')}${T(71,92,'似た3個','mid dim')}${T(229,92,'ちがう3個','mid hot')}`),
frame:svg(112,'見本を枠で囲み、頼みごとと分ける',`<rect class="s" stroke-width="1.6" x="6" y="12" width="288" height="56"/><rect class="under" x="16" y="2" width="44" height="20"/>${T(20,17,'見本','hot')}${[0,1,2].map(i=>`<rect class="l" x="${22+i*90}" y="28" width="76" height="28"/>${T(60+i*90,47,'見本'+(i+1),'mid')}`).join('')}${T(6,98,'頼みごと：同じ形で5つ作って')}`),
works:bars([['答えの範囲',90,'効く',1],['文の雰囲気',90,'効く',1],['全体の形',90,'効く',1],['見本の答えの正しさ',12,'差は小さい']])+'<p class="lg">棒の長さは、測った数ではなく目安</p>',
aloop:round('決める、道具を使う、結果を見る、をくり返す','決める','道具を使う','結果を見る','終わるまで、くり返す'),
rails:svg(128,'決まった流れは一本道、エージェントは結果を見て道を選ぶ',`${T(0,18,'決まった流れ','dim')}<path class="l" d="M10 38H286M280 33l6 5-6 5"/>${[60,130,200].map(x=>`<circle class="bar" cx="${x}" cy="38" r="5"/>`).join('')}${T(0,76,'エージェント','hot')}<path class="l" stroke-dasharray="3 5" d="M70 100L130 118M150 84L210 118"/><path class="s" stroke-width="2" d="M10 100H70L150 84L220 100H286M280 95l6 5-6 5"/>${[[70,100],[150,84],[220,100]].map(([x,y])=>`<circle class="star" cx="${x}" cy="${y}" r="5"/>`).join('')}`),
double:svg(124,'7か月ごとに、やり切れる長さが2倍、4倍、8倍になる',[1,2,4,8].map((x,i)=>`<rect class="${i===3?'star':'bar'}" x="${20+i*70}" y="${100-x*10}" width="40" height="${x*10}"/>${T(40+i*70,94-x*10,x+'倍','mid')}${T(40+i*70,118,i?i*7+'か月後':'はじめ','mid dim')}`).join('')),
stairs:svg(118,'軽いモデルから上げる道と、強いモデルから下げる道',`<path class="l" d="M10 98H100V66H200V34H290"/>${T(55,116,'軽い','mid')}${T(150,84,'中くらい','mid')}${T(245,52,'強い','mid')}<path class="s" stroke-width="2" d="M24 84L82 52M74 52h8l-3 7"/>${T(20,40,'足りなければ上げる','hot')}<path class="l" d="M276 20L222 20M229 15l-7 5 7 5"/>${T(214,16,'できたら下げる','end dim')}`),
team:flow(['強い：形を作る','軽い：量を作る','人：選ぶ'],0),
sheet:flow(['失敗を集める','条件を決める','毎回通す'],2),
passk:bars([['1回',75,'75%'],['2回続けて',56,'56%'],['3回続けて',42,'42%',1]]),
cut:chips(['今日','は','雨','が','降り','そう','な','ので','、']),
guess:svg(92,'文の先に、傘を、早めに、サンダルを、の候補が枝分かれし、傘がいちばん太い',`${T(0,50,'…そうなので、')}${[['傘を',16,6,'s'],['早めに',46,2.2,'l'],['サンダルを',76,.9,'l']].map(([w,y,s,c])=>`<path class="${c}" stroke-width="${s}" d="M104 45C140 45 140 ${y} 178 ${y}"/>${T(188,y+5,w,c==='s'?'hot':'')}`).join('')}`),
loop:round('文を見る、点をつける、1つ足す、をぐるぐるくり返す','文を見る','点をつける','1つ足す','文が終わるまで、くり返す'),
venn:svg(176,'自然な続きと、本当のこと、の2つの円。重なりが正しい答え、自然な続きだけの所がもっともらしい嘘',`<circle class="fill" cx="112" cy="94" r="68"/><circle class="s" stroke-width="1.5" cx="112" cy="94" r="68"/><circle class="bg l" cx="196" cy="94" r="68"/><path class="s" stroke-width="1.5" d="M154 40.5A68 68 0 0 1 154 147.5"/>${T(82,16,'自然な続き','mid')}${T(226,16,'本当のこと','mid')}${T(84,90,'もっとも','mid hot')}${T(84,108,'らしい嘘','mid hot')}${T(154,90,'正しい','mid')}${T(154,108,'答え','mid')}${T(224,90,'文になって','mid dim')}${T(224,108,'いない事実','mid dim')}`),
rhyme:svg(92,'行の終わりの言葉を先に決め、そこへ向かって前から順に書く',`${[20,72,124,176].map((x,i)=>`<circle class="l" cx="${x}" cy="54" r="7"/>${T(x,84,i+2+'','mid dim')}`).join('')}<path class="l" d="M29 54H63M81 54H115M133 54H167M185 54H226"/><path class="l" d="M220 49l6 5-6 5"/><path class="star" d="M248 38l4 12 12 4-12 4-4 12-4-12-12-4 12-4z"/>${T(248,84,'1','mid hot')}${T(300,22,'終わりの言葉を、先に決める','end hot')}`),
score:`${stack('当てに行くモデル',[[24,'ok'],[1,'un'],[75,'ng']])}${stack('答えを控えるモデル',[[22,'ok'],[52,'un'],[26,'ng']])}<p class="lg"><i class="ok"></i>正解<i class="un"></i>分からないと言った<i class="ng"></i>誤り</p>`};

/* ---- ページ ---- */
// ニュースやカードの文に key の言葉があれば、その話への入口を出す
// how は、夜の自動が選んだ話の id。あればそれだけを使う
const toLessons=(text,max=1,how='')=>{const own=LESSONS.filter(x=>x.id===how),l=own.length?own:LESSONS.filter(x=>x.key&&new RegExp(x.key).test(text)).slice(0,max);return l.length?`<div class="toles"><small>しくみを知る</small>${l.map(x=>`<button data-les="${x.id}">${esc(x.t)} →</button>`).join('')}</div>`:''};
const STAR=[[8,62],[17,38],[30,24],[40,44],[33,70],[52,78],[56,52],[66,30],[80,18],[91,36],[84,60],[72,72]],WIRE=[[0,1,2,3,4,5,6,7,8,9,10,11,6],[3,6]];
function starMap(){const done=store.learned(),P=STAR.map(([x,y])=>[x*3.6,y*2.3]),on=i=>done.includes(LESSONS[i].id);
return`<svg viewBox="0 0 360 230" role="img" aria-label="12話のうち${done.length}話を読み終えた">${WIRE.flatMap(w=>w.slice(1).map((b,i)=>[w[i],b])).map(([a,b])=>`<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" class="${on(a)&&on(b)?'on':''}"/>`).join('')}${P.map(([x,y],i)=>on(i)?`<path class="on" d="M${x} ${y-11}L${x+2.4} ${y-2.4}L${x+11} ${y}L${x+2.4} ${y+2.4}L${x} ${y+11}L${x-2.4} ${y+2.4}L${x-11} ${y}L${x-2.4} ${y-2.4}Z"/>`:`<circle cx="${x}" cy="${y}" r="3.4"/>`).join('')}</svg>`}
const sideTabs=()=>`<div class="gen">${[['how','しくみ'],['tech','技'],['exam','試験'],['world','世界']].map(x=>`<button data-side="${x[0]}" aria-pressed="${side===x[0]}">${x[1]}</button>`).join('')}</div>`;
// 夜の自動が「変わったかも」と付けた所。話を直した日（day）より後に見つかったものだけ
const staleOf=(list,L)=>(list||[]).filter(x=>x.how===L.id&&x.st===1&&x.found>L.day);
const stale=L=>staleOf(D?.watch,L),staleAll=()=>LESSONS.filter(L=>stale(L).length);
const looked=L=>{const w=(D?.watch||[]).filter(x=>x.how===L.id),d=w.map(x=>x.seen).sort()[0];return w.length&&w.every(x=>x.st===0)&&d>L.day?`。変わりやすい所は、${md(d)}に見直した`:''};
const fixText=(L,l)=>`「俺のAI図鑑」のしくみ${LESSONS.indexOf(L)+1}話「${L.t}」に、古くなったかもしれない所がある。手順.md の「話が古くなった時」のとおりに、出どころを開いて確かめて直して。\n${l.map(x=>`\n話の文：${x.now}\n変わった所：${x.note}\n出どころ：${x.src.join(' ')}`).join('\n')}`;
const staleBox=L=>{const l=stale(L);return l.length?`<div class="warn"><b>変わったかもしれない所がある</b>${l.map(x=>`<dl>${rowOf('話の文',esc(x.now))}${rowOf('いまの公式',esc(x.note))}${rowOf('出どころ',links(x.src))}${rowOf('見つけた日',md(x.found))}</dl>`).join('')}<p class="note">下の文は、まだ直していない。</p><button class="copy" data-copyfix>直す頼みごとをコピー</button></div>`:''};
function howPage(){show(null);const L=lesson();if(L)return lessonPage(L);const done=store.learned();
return`${sideTabs()}<p class="sub">AIがなぜそう動くのかが分かる、短い話。1話読むと、星が1つ灯る。</p>${PARTS.map((p,i)=>`<h2>${p}</h2>${LESSONS.map((x,n)=>x.part!==i?'':`<button class="les" data-les="${x.id}" ${x.one?'':'disabled'}><i>${n+1}</i><span>${esc(x.t)}</span><small class="${stale(x).length?'old':''}">${stale(x).length?'変わったかも':done.includes(x.id)?'読んだ':x.one?x.min+'分':'準備中'}</small></button>`).join('')}`).join('')}`}
const pairs=x=>x.map(([a,b,c])=>`<li><b>${esc(a)}</b><span>${esc(b)}</span>${c?`<div class="pic">${PIC[c]}</div>`:''}</li>`).join('');
function quizHtml(L){const Q=L.quiz;return`<p class="ask">${esc(Q.q)}</p>${Q.a.map((x,i)=>`<button class="opt ${i===ans?i===Q.ok?'ok':'no':''}" data-quiz="${i}" aria-pressed="${i===ans}">${esc(x[0])}</button>${i===ans?`<p class="why2"><b>${i===Q.ok?'正解。':'おしい。'}</b>${esc(x[1])}</p>`:''}`).join('')}${store.learned().includes(L.id)?'<p class="lit" role="status">星が1つ灯った。</p>':''}`}
function lessonPage(L){const next=LESSONS[LESSONS.indexOf(L)+1];return`<div class="enter lesson"><button class="link" data-les="">← ${from?'戻る':'一覧へ'}</button><p class="sub">${LESSONS.indexOf(L)+1}話　${PARTS[L.part]}</p><h1>${esc(L.t)}</h1>
<p class="big">${esc(L.one)}</p><p class="sub">${esc(L.one2)}</p></div>${staleBox(L)}
<h2>しくみ</h2><ol class="steps">${pairs(L.steps)}</ol>
<h2>さわってみる</h2><p>${esc(L.lead)}</p><div id="fig">${FX[L.fig].html(fs)}</div><p class="note">${esc(L.note)}</p>
<h2>ここから分かること</h2><ul class="hot">${pairs(L.so)}</ul>
<button class="maker" data-deep aria-expanded="${deep}"><b>もっと深く</b><small>研究で分かったこと</small></button>${deep?`<ul class="hot">${pairs(L.deep)}</ul>`:''}
<h2>だから、こう使う</h2><dl>${L.use.map(x=>rowOf(x[0],esc(x[1]))).join('')}</dl>
<h2>試す</h2><pre>${esc(L.test)}</pre><button class="copy" data-copytest>文をコピー</button><p class="sub">${esc(L.look)}</p>${L.id==='exam'?'<div class="act"><button data-side="exam">このアプリで試験を作る →</button></div>':''}
<h2>1問だけ確認</h2><div id="quiz">${quizHtml(L)}</div>
<h2>出どころ</h2><p class="sub">${links(L.src)}<br>${md(L.day)}に確かめた${looked(L)}</p><div class="act"><button data-les="">${from?'戻る':'一覧へ戻る'}</button>${next?`<button data-les="${next.id}">次の話 →</button>`:''}</div>`}
// app.js のクリックから呼ばれる。自分の担当なら true
function learnClick(d,b){
if(d.fig){FX[lesson().fig].act(fs,d.fig);drawFig();return true}
if(d.side){stopFig();World.open('');side=d.side;les=tid='';view();top_();return true}
if('les'in d){stopFig();if(d.les){from=tab==='tech'?'':tab;tab='tech';side='how'}else if(from)tab=from;les=d.les;deep=false;ans=-1;fs=les?FX[lesson().fig].init():{};view();top_();return true}
if('deep'in d){deep=!deep;stopFig();view();return true}
if(d.quiz){const L=lesson();ans=+d.quiz;if(ans===L.quiz.ok)store.learned(L.id);$('#quiz').innerHTML=quizHtml(L);return true}
if('copyfix'in d){copy(fixText(lesson(),stale(lesson())),b);return true}
if('copytest'in d){copy(lesson().test,b);return true}
return false}
