// 「学ぶ」の「世界」の画面。会社の中身はスプシ「企業」にあり、受け付け口（core.js の zukanCo_）で形を確かめたものだけが D.cos に届く。
// 形と足し方は 手順.md。文の中の［言葉］(出どころの名前) だけをリンクにする。
const World=(()=>{
const TAG={say:'会社の説明',out:'外の人の分析',news:'記事で確認',me:'推論'},tag=k=>`<span class="tag ${k==='me'?'g':''}">${TAG[k]}</span>`;
const FIL=[['','全部'],['jp','日本'],['w','海外'],['re','やり直した']];
// 「企業」のほかのページ。どちらも page・at・open・ring・draw・click を持つ
const PAGE={kiku:Kiku,map:Chizu};
let sub='co',id='',C=null,after=1,at=0,dug=1,eye=0,mv=0,fil='',pick=false,two=[],listY=0;
const all=()=>D?.cos||[],find=()=>all().find(c=>c.id===id)||null;
const link=(k,t)=>`<a href="${esc(C.src[k][0])}" target="_blank" rel="noreferrer">${esc(t)}</a>`;
// 文の中の［言葉］(出どころの名前) だけをリンクにする
const T=s=>esc(s).replace(/\[([^\]]+)\]\((\w+)\)/g,(m,t,k)=>`<a href="${esc(C.src[k][0])}" target="_blank" rel="noreferrer">${t}</a>`);
const press=(k,n)=>document.querySelectorAll(`[data-${k}]`).forEach(b=>b.setAttribute('aria-pressed',+b.dataset[k]===n));
const seg=(l,on,k)=>`<div class="seg">${l.map((x,i)=>`<button data-${k}="${i}" aria-pressed="${i===on}">${esc(x)}</button>`).join('')}</div>`;
let drawn=null;   // いま輪に描いてある［会社, 幅］
const men=(c,a)=>c.steps.filter(s=>s[a?2:1]).length;
const FIG={bars:f=>`<div class="bars">${f.rows.map(([n,w,t,o])=>`<div class="${o?'now':''}"><span>${esc(n)}</span><small>${esc(t)}</small><em style="width:${w/f.max*100}%"></em></div>`).join('')}</div>`,
flow:f=>`<div class="pic">${f.rows.map(([n,l,h],i)=>`<p class="lg" ${i?'style="margin-top:14px"':''}>${esc(n)}</p><div class="flow">${l.map((x,j)=>`<span class="${j===h?'now':''}">${esc(x)}</span>`).join('<i>→</i>')}</div>`).join('')}</div>`};
function ring(){const box=$('#ring');if(!C){box.innerHTML='';drawn=null;return}
const W=$('#stage').clientWidth,H=320,N=C.steps.length,new_=!drawn||drawn[0]!==C||drawn[1]!==W;
if(new_){drawn=[C,W];const el=c=>`<ellipse class="${c}" cx="${W/2}" cy="${H*.47}" rx="${W*.36}" ry="${H*.365}" pathLength="100"/>`;
box.innerHTML=`<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${el('w')}${el('run')}</svg><div id="mid"></div>${C.steps.map((s,i)=>{const a=-Math.PI/2+i*Math.PI*2/N;return`<button data-at="${i}" style="left:${50+Math.cos(a)*36}%;top:${47+Math.sin(a)*36.5}%"><i></i><span>${esc(s[0])}</span></button>`}).join('')}`}
box.querySelector('.w').classList.toggle('cut',!after);box.querySelector('.run').style.display=after?'':'none';
$('#mid').innerHTML=`<b>人 ${men(C,after)}<span>／${N}</span></b><span>${esc(C.mid[after])}</span>`;
box.querySelectorAll('button').forEach((b,i)=>{const m=C.steps[i][after?2:1];b.className=m?'man':'ai';b.setAttribute('aria-pressed',i===at);b.setAttribute('aria-label',C.steps[i][0]+'（'+(m?'人':'AI')+'）')})}
const told=()=>{const s=C.steps[at];return`<p class="told"><b>${esc(s[0])}・${s[after?2:1]?'人':'AI'}</b><br>${T(s[after?4:3])}</p><p class="note">${T(C.note[after])}</p>`};
const digs=()=>`<ol class="dig">${C.dig.slice(0,dug).map(([q,a,t])=>`<li><b>${esc(q)}</b><p>${T(a)}</p>${tag(t)}</li>`).join('')}</ol>${dug<C.dig.length?`<button class="next" data-dig>さらに、${esc(C.dig[dug][0])} ↓</button>`:''}`;
const eyes=()=>{const[n,h,t,k,f]=C.eye[eye];return`<h3>${esc(h)}</h3><p>${T(t)}</p>${tag(k)}${f?FIG[f.kind](f):''}`};
const moves=()=>{const[n,h,t,y]=C.move[mv];return`<p class="big">${esc(h)}</p><pre>${esc(t)}</pre><button class="copy" data-copy>文をコピー</button><p class="sub">${esc(y)}</p>`};
const checks=c=>c.length?`<div class="ck">${['期間','件数','比べ方'].map((x,i)=>`<span class="${c[i]?'y':''}">${x}${c[i]?'':'は不明'}</span>`).join('')}</div>`:'';
const one=()=>`<div class="enter lesson"><div>${seg(['前','いま'],after,'after')}<p class="keys" style="margin-top:12px"><span><i></i>AIがする</span><span><i class="m"></i>人がする</span></p><div id="told" aria-live="polite">${told()}</div></div>
<p class="big">${esc(C.one)}</p></div><p class="sub">${T(C.intro)}</p>
<h2>効果は、どこまで本当か</h2>${C.nums.map(n=>`<div class="num"><p class="sub">${esc(n.t)}</p><div class="v">${n.v.map(([a,b])=>`<b><small>${esc(a)}</small>${esc(b)}</b>`).join('')}</div>${checks(n.c)}<p>${T(n.p)}</p><p class="note">${link(n.s,n.by)}</p></div>`).join('')}<p class="note">${T(C.numNote)}</p>
<h2>なぜを、掘る</h2><div id="dig">${digs()}</div>
<h2>立場を変えて見る</h2><div class="eye">${C.eye.map((e,i)=>`<button data-eye="${i}" aria-pressed="${i===eye}">${esc(e[0])}</button>`).join('')}</div><div id="eye" aria-live="polite">${eyes()}</div>
<h2>自分に移すなら</h2>${seg(C.move.map(m=>m[0]),mv,'mv')}<div id="mv">${moves()}</div>
<h2>まだ分からないこと</h2><ul class="un">${C.unk.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
<h2>出どころ</h2><p class="sub">${Object.keys(C.src).map(k=>link(k,C.src[k][1])).join('・')}<br>${md(C.day)}に確かめた。</p><div class="act"><button data-go="">← 企業の一覧へ</button><button data-go="${esc(all()[(all().indexOf(C)+1)%all().length].id)}">次の会社 →</button></div>`;
const tabs=()=>`${sideTabs()}<div class="gen sub2">${[['co','企業'],['kiku','効く・効かない'],['map','自分の地図']].map(x=>`<button data-sub="${x[0]}" aria-pressed="${sub===x[0]}">${x[1]}</button>`).join('')}</div>`;
const inF=c=>!fil||(fil==='jp'?c.jp:fil==='w'?!c.jp:c.re);
const cmp=()=>{const[a,b]=two.map(i=>all().find(c=>c.id===i)),row=(k,f)=>`<tr class="k"><td colspan="2">${k}</td></tr><tr><td>${f(a)}</td><td>${f(b)}</td></tr>`,ey=(c,n)=>esc(c.eye.find(e=>e[0]===n)[1]);
return`<h2>2社を比べる</h2><table class="cmp"><thead><tr><th scope="col">${esc(a.name)}</th><th scope="col">${esc(b.name)}</th></tr></thead><tbody>${row('何をした',c=>esc(c.one))}${row('人がする工程（前 → いま）',c=>`<b>${men(c,0)} → ${men(c,1)}</b>／${c.steps.length}`)}${row('いちばん大きな効果',c=>`${esc(c.nums[0].v.map(x=>x.join(' ')).join('、'))}<br><small class="sub">${c.nums[0].c.length?`期間・件数・比べ方のうち、書かれているのは${c.nums[0].c.filter(Boolean).length}つ`:'決算などの数字'}</small>`)}${row('お金',c=>ey(c,'お金'))}${row('危険',c=>ey(c,'危険'))}</tbody></table><div class="act"><button data-go="${esc(a.id)}">${esc(a.name)}へ →</button><button data-go="${esc(b.id)}">${esc(b.name)}へ →</button></div>`};
const list=()=>{const l=all();two=two.filter(i=>l.some(c=>c.id===i));const on=two.length===2;
if(!l.length)return`${tabs()}<p class="sub">会社の話は、まだ届いていません。つながる所で開き直すと出ます。</p>`;
return`${tabs()}<p class="sub">${pick?`比べたい会社を2つ選ぶ。${two.length?'あと1つ。':''}`:`有名な会社が、AIで何を変え、本当に効いたのか。いま${l.length}社。`}</p><div class="heat">${FIL.map(f=>`<button data-fil="${f[0]}" aria-pressed="${fil===f[0]}">${f[1]}</button>`).join('')}<button data-pick style="margin-left:auto">${pick||on?'やめる':'2社を比べる'}</button></div>${on?cmp()+'<h2>ほかの会社</h2>':''}${l.filter(inF).map(c=>{const s=two.includes(c.id),p=esc(c.place.split('・')[0]);return`<button class="les co" data-co="${esc(c.id)}" ${pick?`aria-pressed="${s}"`:''}><span>${esc(c.name)}<em>${esc(c.h)}</em></span><small class="${s?'on':''}">${s?'選んだ':p+(c.re?'<br>やり直した':'')}</small></button>`}).join('')||'<p class="sub">ここに入る会社は、まだありません。</p>'}${D.coBad?`<p class="note">ほかに${D.coBad}社、書き方がこわれていて出せない会社があります。</p>`:''}`};
const open=i=>{id=i;Kiku.open('');Chizu.open();after=dug=1;eye=mv=0;at=find()?.at||0;pick=false};
// いまの画面が「世界」でない時は wo が空。上の題と輪を片づける
const draw=wo=>{C=wo&&sub==='co'?find():null;$('#hd').innerHTML=C?`<button class="link" data-go="">← 一覧へ</button><p class="sub">${esc(C.name)}　${esc(C.place)}</p><h1>${esc(C.h)}</h1>`:'';ring();if(wo&&sub!=='co')PAGE[sub].draw(tabs())};
function click(d,b){if(tab!=='tech'||side!=='world')return false;
if(d.sub){sub=d.sub;open('');view();scrollTo(0,0);return true}
if(d.kiku){sub='kiku';open('');Kiku.open(d.kiku);view();scrollTo(0,0);return true}
if(sub!=='co')return PAGE[sub].click(d,b);
if('go'in d||(d.co&&!pick)){const i=d.go??d.co;if(!id)listY=scrollY;open(i);view();scrollTo(0,i?0:listY)}
else if(d.co){two=two.includes(d.co)?two.filter(x=>x!==d.co):[...two,d.co];if(two.length===2)pick=false;view();if(two.length===2)scrollTo(0,0)}
else if('pick'in d){pick=!(pick||two.length===2);two=[];view()}
else if('fil'in d){fil=d.fil;view()}
else if(d.after){after=+d.after;press('after',after);ring();$('#told').innerHTML=told()}
else if(d.at){at=+d.at;ring();$('#told').innerHTML=told()}
else if('dig'in d){dug++;$('#dig').innerHTML=digs();$('[data-dig]')?.focus({preventScroll:true})}
else if(d.eye){eye=+d.eye;press('eye',eye);$('#eye').innerHTML=eyes()}
else if(d.mv){mv=+d.mv;press('mv',mv);$('#mv').innerHTML=moves()}
else if('copy'in d)copy(C.move[mv][2],b);
else return false;
return true}
// ここは app.js より先に動くので、app.js の $ などはまだ使えない
document.querySelector('#ring').addEventListener('pointerdown',e=>e.stopPropagation());
// 幅や明るさが変わった時に、いま出ている図を描き直す
const fit=()=>{if(C)ring();else if(PAGE[document.body.dataset.how])PAGE[sub].ring()};addEventListener('resize',fit);
// how は図の場所の使い方（world.css の data-how）、where は上の題、key は「別の画面に移ったか」を見分ける印
const now=()=>sub==='co'?find():PAGE[sub].at();
return{page:()=>{if(sub!=='co')return PAGE[sub].page();C=find();return C?one():list()},open,draw,click,fit,submit:f=>{if(!f.matches('.own'))return false;Chizu.submit(f);return true},
how:()=>sub==='co'?now()?'one':'read':sub+(now()?'1':''),where:()=>({kiku:'効く・効かない',map:'自分の地図'})[sub]||(now()?'世界・企業':'世界'),key:()=>sub+(now()?.id||now()||'')}})();
