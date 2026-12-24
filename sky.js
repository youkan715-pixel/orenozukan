// 背景の空と、AIの「形」を描く。承認済みの見本（_見本/index.html）から移したもの。画面（app.js）は scene に書き、show() を呼ぶだけ。
const AX=['話す','調べる','任せる','絵・動画','声'];
const scene={tab:'today',likes:[],onTurn:null},born={};   // likes は朱の星。born は、いま飛んでいる星の出発点
/* ---- 背景：黒は夜空、白は同じ星の星図 ---- */
const rnd=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)},ST=Array.from({length:230},(_,i)=>({x:rnd(i),y:rnd(i+500),m:rnd(i+900)**5,p:rnd(i+300)*6.3,s:.5+rnd(i+700)})),
sk=document.getElementById('sky'),sx=sk.getContext('2d');
// 季節の星座。星は［赤経(度),赤緯(度),等級］、線は星の番号。置き場所は実際の空と同じ。赤経は季節の中でつながるように360を足すことがある。
// cam は画面ごとの空の向き［赤経,赤緯,広げ方］と星座の名前
const SEASONS=[
{con:[
[[[88.8,7.4,.5],[81.3,6.3,1.6],[83,-.3,2.2],[84.1,-1.2,1.7],[85.2,-1.9,1.8],[86.9,-9.7,2.1],[78.6,-8.2,.1],[83.8,9.9,3.4],[72.5,7,3.2],[72.7,8.9,4.3],[72.8,5.6,3.7],[73.6,2.4,3.7]],[[0,7,1,0],[0,4,3,2,1],[4,5,6,2],[1,8],[9,8,10,11]]],
[[[69,16.5,.9],[67.2,15.9,3.4],[65,15.6,3.7],[65.7,17.5,3.8],[67.2,19.2,3.5],[81.6,28.6,1.7],[84.4,21.1,3],[60.2,12.5,3.4],[56.9,24.1,2.9]],[[6,0,1,2,3,4,5],[2,7]]],
[[[113.7,31.9,1.6],[116.3,28,1.1],[99.4,16.4,1.9],[110,22,3.5],[101,25.1,3],[95.7,22.5,2.9],[93.7,22.5,3.3],[106,20.6,3.8],[107.8,30.3,4.4],[116.1,24.4,3.6],[109.5,16.5,3.6],[114,26.9,4.1]],[[0,8,4,5,6],[1,11,3,7,2],[11,9],[3,10],[8,11]]],
[[[101.3,-16.7,-1.5],[95.7,-18,2],[107.1,-26.4,1.8],[104.7,-29,1.5],[111,-29.3,2.5],[105.8,-23.8,3],[95.1,-30.1,3]],[[1,0,5,2,4],[2,3,6]]],
[[[114.8,5.2,.4],[111.8,8.3,2.9]],[[0,1]]],
[[[79.2,46,.1],[89.9,44.9,1.9],[89.9,37.2,2.6],[81.6,28.6,1.7],[74.3,33.2,2.7],[76.6,41.2,3.2],[75.5,43.8,3]],[[0,1,2,3,4,5,6,0]]]],
cam:{today:[84,1,16,'オリオン座'],book:[105,22.5,15,'ふたご座'],model:[101,-2,12,'冬の大三角'],tech:[71,21,13,'おうし座'],find:[103,-21.5,14,'おおいぬ座']}},
{con:[
[[[152.1,12,1.4],[151.8,16.8,3.5],[155,19.8,2],[154.2,23.4,3.4],[148.2,26,3.9],[146.5,23.8,3],[168.5,20.5,2.6],[168.6,15.4,3.3],[177.3,14.6,2.1]],[[5,4,3,2,1,0,7,8,6,2],[6,7]]],
[[[201.3,-11.2,1],[190.4,-1.4,2.7],[185,-.7,3.9],[177.7,1.8,3.6],[193.9,3.4,3.4],[195.5,11,2.8],[203.7,-.6,3.4],[197.5,-5.5,4.4]],[[3,2,1,7,0,6,4,1],[4,5]]],
[[[165.9,61.8,1.8],[165.5,56.4,2.4],[178.5,53.7,2.4],[183.9,57,3.3],[193.5,56,1.8],[201,54.9,2.2],[206.9,49.3,1.9]],[[6,5,4,3,0,1,2,3]]],
[[[213.9,19.2,0],[208.7,18.4,2.7],[221.2,27.1,2.4],[228.9,33.3,3.5],[225.5,40.4,3.5],[218,38.3,3],[218,30.4,3.6],[220.3,13.7,3.8]],[[0,2,3,4,5,6,0],[1,0,7]]]],
cam:{today:[161,18,11,'しし座'],book:[186,55.5,14,'おおぐま座'],model:[197,8,8,'春の大三角'],tech:[219,27,12,'うしかい座'],find:[191,0,13,'おとめ座']}},
{con:[
[[[247.4,-26.4,1],[245.3,-25.6,2.9],[240.1,-22.6,2.3],[241.4,-19.8,2.6],[239.7,-26.1,2.9],[249,-28.2,2.8],[252.5,-34.3,2.3],[253,-38,3],[253.6,-42.4,3.6],[258,-43.2,3.3],[264.3,-43,1.9],[266.9,-40.1,3],[265.6,-39,2.4],[263.4,-37.1,1.6]],[[3,2,4],[2,1,0,5,6,7,8,9,10,11,12,13]]],
[[[310.4,45.3,1.3],[305.6,40.3,2.2],[311.6,34,2.5],[296.2,45.1,2.9],[292.7,28,3.1],[299.1,35.1,3.9],[318.2,30.2,3.2]],[[0,1,5,4],[3,1,2,6]]],
[[[279.2,38.8,0],[281.2,37.6,4.3],[283.6,36.9,4.2],[284.7,32.7,3.3],[282.5,33.4,3.5]],[[0,1,2,3,4,1]]],
[[[297.7,8.9,.8],[296.6,10.6,2.7],[298.8,6.4,3.7],[291.4,3.1,3.4],[286.4,13.9,3],[286.6,-4.9,3.4],[302.8,-.8,3.2]],[[4,1,0,2,6],[0,3,5]]]],
cam:{today:[253,-32,11,'さそり座'],book:[304,38,13,'はくちょう座'],model:[296,30,9,'夏の大三角'],tech:[283,36,24,'こと座'],find:[295,5,14,'わし座']}},
{con:[
[[[346.2,15.2,2.5],[345.9,28.1,2.4],[362.1,29.1,2.1],[363.3,15.2,2.8],[326.5,9.9,2.4],[332.5,6.2,3.5],[340.4,10.8,3.4],[340.8,30.2,2.9]],[[0,1,2,3,0,6,5,4],[1,7]]],
[[[362.1,29.1,2.1],[369.8,30.9,3.3],[377.4,35.6,2.1],[391,42.3,2.1],[374.2,38.5,3.9]],[[0,1,2,3],[2,4]]],
[[[362.3,59.1,2.3],[370.1,56.5,2.2],[374.2,60.7,2.5],[381.5,60.2,2.7],[388.6,63.7,3.4]],[[0,1,2,3,4]]],
[[[391.8,23.5,2],[388.7,20.8,2.6],[388.4,19.3,3.9],[402.5,27.3,3.6]],[[3,0,1,2]]]],
cam:{today:[347,18,10,'ペガスス座'],book:[376,60,16,'カシオペヤ座'],model:[354,21.5,15,'秋の四辺形'],tech:[377,35,13,'アンドロメダ座'],find:[394,23,16,'おひつじ座']}}];
const SEASON=SEASONS[Math.floor((new Date().getMonth()+1)%12/3)],CON=SEASON.con,CAM=SEASON.cam,cam=CAM.today.slice(0,3);
let LB=[],skyT=0;
const spot=id=>{let n=7;for(const c of id)n=(n*31+c.charCodeAt(0))%9973;return[.07+rnd(n)*.86,.08+rnd(n+1)*.32]};
function sky(ms){const w=innerWidth,h=innerHeight,D=Math.min(devicePixelRatio||1,2),dark=document.documentElement.dataset.theme==='dark';if(sk.width!==Math.round(w*D)||sk.height!==Math.round(h*D)){sk.width=Math.round(w*D);sk.height=Math.round(h*D)}
sx.setTransform(D,0,0,D,0,0);sx.clearRect(0,0,w,h);sx.fillStyle=sx.strokeStyle=col.ink;
const SB=stage.getBoundingClientRect().bottom,fade=y=>1-.76*Math.max(0,Math.min(1,(y-SB+26)/50));
if(!dark){sx.lineWidth=.7;const X=w/2,Y=210;for(let i=1;i<8;i++){sx.globalAlpha=.11;sx.beginPath();sx.arc(X,Y,i*92,0,7);sx.stroke()}for(let i=0;i<24;i++){const a=i*Math.PI/12;sx.globalAlpha=.07;sx.beginPath();sx.moveTo(X+92*Math.cos(a),Y+92*Math.sin(a));sx.lineTo(X+1500*Math.cos(a),Y+1500*Math.sin(a));sx.stroke()}
}
const go=CAM[scene.tab],f=still?1:1-Math.exp(-Math.max(0,Math.min(2000,ms-skyT))/420);skyT=ms;cam.forEach((x,i)=>{cam[i]=x+(go[i]-x)*f});
const SH=stage.getBoundingClientRect(),Z=cam[2]*Math.min(1.2,w/390),pos=(ra,de)=>[w/2-(ra-cam[0])*Math.cos(de*Math.PI/180)*Z-yaw*20,stage.clientHeight/2+58-(de-cam[1])*Z];
const dot=(x,y,r,al,ray)=>{sx.globalAlpha=al;sx.beginPath();sx.arc(x,y,r,0,7);sx.fill();if(ray&&dark){const l=r*5.5;sx.lineWidth=.8;sx.globalAlpha=al*.55;sx.beginPath();sx.moveTo(x-l,y);sx.lineTo(x+l,y);sx.moveTo(x,y-l);sx.lineTo(x,y+l);sx.stroke()}};
for(const q of ST){const x=(((q.x*w*1.5+(cam[0]-CAM.today[0])*Z*.3-yaw*9)%(w*1.5))+w*1.5)%(w*1.5),y=((q.y*h+(cam[1]-5)*Z*.3)%h+h)%h,tw=dark&&!still?.6+.4*Math.sin(ms/1000*q.s*1.6+q.p):1;dot(x,y,.6+q.m*1.3,(dark?.42+q.m*.5:.34)*tw*fade(y))}
if(!document.body.dataset.how)for(const[stars,lines]of CON){const P=stars.map(q=>pos(q[0],q[1]));sx.lineWidth=.9;for(const l of lines)for(let i=1;i<l.length;i++){const[p,q]=[P[l[i-1]],P[l[i]]],D2=Math.hypot(q[0]-p[0],q[1]-p[1])||1,u=(q[0]-p[0])/D2*7,m=(q[1]-p[1])/D2*7;if(D2<16)continue;sx.globalAlpha=(dark?.42:.5)*fade((p[1]+q[1])/2);sx.beginPath();sx.moveTo(p[0]+u,p[1]+m);sx.lineTo(q[0]-u,q[1]-m);sx.stroke()}
stars.forEach((q,i)=>{const[x,y]=P[i],b=Math.max(0,(4.6-q[2])/6),tw=dark&&!still?.86+.14*Math.sin(ms/900+q[0]*3):1;dot(x,y,1+b*2.9,(.62+b*.38)*tw*fade(y),q[2]<1.8)});
}
if(dark&&!still){const t=(ms%11000)/900;if(t<1){const n=Math.floor(ms/11000),x=(.25+rnd(n)*.7)*w-t*170,y=(.06+rnd(n+3)*.2)*h+t*92,k=Math.sin(t*Math.PI),gr=sx.createLinearGradient(x,y,x+74,y-40);gr.addColorStop(0,col.ink);gr.addColorStop(1,'transparent');sx.strokeStyle=gr;sx.globalAlpha=k;sx.lineWidth=1.4;sx.beginPath();sx.moveTo(x,y);sx.lineTo(x+74,y-40);sx.stroke()}}
sx.globalCompositeOperation='destination-out';sx.globalAlpha=1;const hole=(x,y,a,b)=>{sx.save();sx.translate(x,y);sx.scale(a,b);const q=sx.createRadialGradient(0,0,.45,0,0,1);q.addColorStop(0,'#000');q.addColorStop(1,'transparent');sx.fillStyle=q;sx.beginPath();sx.arc(0,0,1,0,7);sx.fill();sx.restore()};
for(const[x,y,m]of LB)hole(SH.left+x,SH.top+y,m+24,24);for(const e of document.querySelectorAll('#where,#theme,.key')){const q=e.getBoundingClientRect();hole(q.x+q.width/2,q.y+q.height/2,q.width/2+34,30)}sx.globalCompositeOperation='source-over';
sx.fillStyle=col.sig;for(const id of scene.likes){const[a,b]=spot(id);let x=a*w-yaw*26,y=b*h,z=1;const n=born[id];if(n&&!still){const t=Math.min(1,(performance.now()-n.t)/900),e=1-(1-t)**4;x=n.x+(x-n.x)*e;y=n.y+(y-n.y)*e-Math.sin(e*Math.PI)*46;z=1+(1-t)*1.4;if(t===1)delete born[id]}
const l=(dark?7:6)*z*(still?1:.86+.14*Math.sin(ms/700+a*9));sx.globalAlpha=1;sx.beginPath();for(let i=0;i<8;i++){const q=i*Math.PI/4,k=i%2?l*.2:l;sx.lineTo(x+k*Math.cos(q),y+k*Math.sin(q))}sx.fill()}sx.globalAlpha=1}
/* ---- 形 ---- */
const ang=i=>-Math.PI/2+i*Math.PI*2/5;
const reach=(vals,t)=>{let r=.2;for(let i=0;i<5;i++){const d=Math.atan2(Math.sin(t-ang(i)),Math.cos(t-ang(i)));r+=vals[i]*.78*Math.exp(-(Math.sqrt(d*d+.006)-.077)/.27)}return r};
const mini=a=>{let o='';for(const m of[.3,.55,.78,1]){let p='';for(let i=0;i<=100;i++){const t=i/100*Math.PI*2,r=reach(a.v,t)*m*24;p+=(i?'L':'M')+(26+r*Math.cos(t)).toFixed(1)+' '+(26+r*Math.sin(t)).toFixed(1)}o+=`<path d="${p}Z" opacity="${.35+m*.65}"/>`}return `<svg viewBox="0 0 52 52" aria-hidden="true">${o}</svg>`};
const stage=document.getElementById('stage'),cv=stage.querySelector('canvas'),cx=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let cur=[0,0,0,0,0],to=cur,cur2=[0,0,0,0,0],to2=null,mix=0,off=0,yaw=0,yawT=0,last=0,col={};
const recolor=()=>{const c=getComputedStyle(document.documentElement);col={bg:c.getPropertyValue('--bg'),ink:c.getPropertyValue('--ink'),sig:c.getPropertyValue('--sig'),sub:c.getPropertyValue('--sub')}};
function show(a,b){to=a?a.v:[0,0,0,0,0];off=a?.off||0;to2=b?b.v:null;if(still){cur=[...to];if(to2)cur2=[...to2];mix=to2?1:0;yaw=0;paint(0);sky(0)}}
function paint(ms){const w=stage.clientWidth,h=stage.clientHeight,D=Math.min(devicePixelRatio||1,2);if(cv.width!==w*D||cv.height!==h*D){cv.width=w*D;cv.height=h*D}
cx.setTransform(D,0,0,D,0,0);cx.clearRect(0,0,w,h);const S=Math.min(w*.38,h*.44),P=.62,X=w/2,Y=h/2+6;
const pt=(x,y,z)=>{const a=x*Math.cos(yaw)+z*Math.sin(yaw),b=z*Math.cos(yaw)-x*Math.sin(yaw);const e=1/(1.35-(b*Math.cos(P)+y*Math.sin(P))*.28);return[X+a*S*e*1.3,Y+(y*Math.cos(P)*1.12-b*Math.sin(P))*S*e*1.3]};
const lay=(vals,c,L,al)=>{cx.strokeStyle=c;for(let j=1;j<=L;j++){const t=j/L,pulse=still?0:Math.max(0,1-Math.abs(((ms/3800)%1.35)-t)*7);cx.globalAlpha=al*(j===L?1:.16+t*.3+pulse*.5);cx.lineWidth=j===L?1.7:.9;cx.beginPath();for(let i=0;i<=180;i++){const q=i/180*Math.PI*2,r=reach(vals,q)*t,p=pt(r*Math.cos(q),r*Math.sin(q),(1-t)**1.6*.5);i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1])}cx.stroke()}};
cx.beginPath();for(let i=0;i<=180;i++){const q=i/180*Math.PI*2,R=reach(cur,q),p=pt(R*Math.cos(q),R*Math.sin(q),0);i?cx.lineTo(...p):cx.moveTo(...p)}cx.globalAlpha=.7;cx.fillStyle=col.bg;cx.fill();
cx.setLineDash(off?[2,5]:[]);lay(cur,col.ink,26,1-mix*.35);cx.setLineDash([]);if(mix>.01)lay(cur2,col.sig,9,mix);
cx.font='13px "Helvetica Neue","Hiragino Sans",sans-serif';cx.textAlign='center';cx.textBaseline='middle';
LB=[];AX.forEach((l,i)=>{const p=pt(Math.cos(ang(i))*1.22,Math.sin(ang(i))*1.2,0),on=Math.max(cur[i],mix*cur2[i]);cx.globalAlpha=1;cx.fillStyle=on>.3?col.ink:col.sub;const m=cx.measureText(l).width/2+8;const lx=Math.max(m,Math.min(w-m,p[0])),ly=Math.max(10,Math.min(h-10,p[1]));LB.push([lx,ly,m]);cx.fillText(l,lx,ly)});cx.globalAlpha=1}
function loop(ms){requestAnimationFrame(loop);if(document.hidden||ms-last<30)return;const f=1-Math.exp(-(Math.min(ms-last,1000))/170);last=ms;cur=cur.map((x,i)=>x+(to[i]-x)*f);if(to2)cur2=cur2.map((x,i)=>x+(to2[i]-x)*f);mix+=((to2?1:0)-mix)*f;yaw+=((down===null?Math.sin(ms/4200)*.16:yawT)-yaw)*f;paint(ms);sky(ms)}
let down=null,dx=0;stage.onpointerdown=e=>{down=e.clientX;dx=0;yawT=yaw;stage.setPointerCapture(e.pointerId)};stage.onpointermove=e=>{if(down===null)return;dx=e.clientX-down;yawT=Math.max(-1,Math.min(1,dx/170))};stage.onpointerup=stage.onpointercancel=()=>{if(down===null)return;down=null;if(Math.abs(dx)>60&&scene.onTurn)scene.onTurn(dx<0?1:-1)};

function redraw(){if(still){paint(0);sky(0)}}
function startScene(){recolor();if(still){redraw();addEventListener('resize',redraw)}else{cur=[...to];paint(0);sky(0);requestAnimationFrame(loop)}}
