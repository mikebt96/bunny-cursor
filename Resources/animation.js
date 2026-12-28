
const DATA=["sprites/lucy.png","sprites/jacksi.png","sprites/expressions.png"];
const c=document.querySelector('canvas'),g=c.getContext('2d'),buttons=document.querySelectorAll('button'),hint=document.querySelector('#hint'),hide=document.querySelector('#hide')
let W,H,S,x,y,X,Y,face=1,pet=0,tool=2,state='idle',since=0,t=0,last=0,activity=0,down=false,hold=false,aim=null,fx=[],speed=0,step=null,rest=0,sound=null,ball=null,locked=false,ready=false
const frames=[[],[]],clamp=(a,b,d)=>Math.min(d,Math.max(b,a)),dist=(a,b)=>Math.hypot(a-x,b-y),sin=Math.sin,pi=Math.PI
function resize(){W=innerWidth;H=innerHeight;let d=Math.min(2,devicePixelRatio);c.width=W*d;c.height=H*d;c.style.width=W+'px';c.style.height=H+'px';g.setTransform(d,0,0,d,0,0);S=Math.min(83,W*.26,H*.21);X=x=W*.5;Y=y=H*.63;step=ball=aim=null;change('idle')}
function ease(p){p=clamp(p,0,1);return p*p*(3-2*p)}
let lastPull=0,releaseJ=0,pullPhase=0,dragOffset=0,turnFrom=4,mealStart=0,mealBase=0,lastWake=-5
function change(s){
 if(s==='turn')turnFrom=heading
 if(s==='pull'){pullPhase=0;dragOffset=0;lastPull=t}
 if(s==='release')releaseJ=[0,1,2,3,2,1][Math.floor(pullPhase)%6]
 if(s==='eat'){mealStart=x;mealBase=y}
 if(s==='idle'&&['kiss','release','paw','wash','dizzy','thump','shake','lookUp','burrow'].includes(state)){settle=0;heading=bearing=4;phase=0;driveUntil=0}
 state=s;since=t
}
resize();onresize=resize
function pop(a,b,kind){fx.push({a,b,kind,start:t})}
let audible=true,impacts=0
function unlock(){
if(!audible)return
try {sound ||= new (window.AudioContext||window.webkitAudioContext)()
if(sound.state==='suspended')sound.resume().catch(()=>{})}catch{}
}
function thump(strong=false){
if(!strong||!audible)return
unlock();if(!sound)return
let n=sound.currentTime
let len=Math.floor(.26*sound.sampleRate),buffer=sound.createBuffer(1,len,sound.sampleRate),data=buffer.getChannelData(0)
for(let j=0;j<len;j++){
let q=j/sound.sampleRate,envelope=Math.min(1,q/.002)
data[j]=envelope*(.47*Math.exp(-19*q)*Math.sin(6.283*(87*q+1.35*(1-Math.exp(-24*q))))+.23*Math.exp(-32*q)*Math.sin(6.283*194*q)+.25*Math.exp(-114*q)*(Math.random()*2-1))}
let hit=sound.createBufferSource();hit.buffer=buffer;hit.connect(sound.destination);hit.start(n);impacts++
}
function reset(){gait=0;velocity=0;cadence=0;settle=0;lastMotion=-1;driveUntil=0;runTime=0;axis=0;lastSample=-1;raised=false;grab=null;down=false;phase=0;press=null;drag=false;rush=0;prev=-500;zone="";rub=0;pursuit=0;path=[];history=[];pace=speed=0;aim=ball=step=null;locked=false;activity=t;change('idle')}
let tips=['','','Clic · patita　 Doble · besito　 Carrera · salto　 Triple · pisotón　 Rueda ↑ asomarse ↓ cavar','Arrastra el trébol por el prado y suéltalo para que coma.','Coloca el heno con un clic.','Arrastra el túnel y suéltalo para que pase por dentro.','Elige dónde cavar con un clic.','Arrastra y suelta la pelota de mimbre para lanzarla.','Se lava la carita.','Mueve el mouse para despertarlo.']
function select(i){if(i===12){direct=!direct;buttons[12].textContent=direct?"Modo · cursor":"Modo · compañero";select(2);return}if(i===10){audible=!audible;buttons[i].textContent=audible?'Sonido · sí':'Sonido · no';if(audible)unlock();return}
if(i===11){hide.textContent=document.body.classList.toggle('quiet')?'Ver menú':'Ocultar menú';return}
if(i<2){taps=[];pet=i;buttons[0].className=i?'':'active';buttons[1].className=i?'active':'';i=2}
reset();tool=i;X=x;Y=y;c.style.cursor=direct&&i===2?"none":"auto";hint.textContent=tips[i];buttons.forEach((b,j)=>{if(j>=2&&j<10)b.className=i===j?'active':''})
if(i>7)change(i===8?'wash':'sleep')}
buttons.forEach((b,i)=>b.onclick=()=>select(i))
let prev=-500,vx=0,vy=0,px=0,py=0,stroke=0,rub=0,zone='',brake=0,alarm=0,history=[],path=[],pursuit=0,pace=0,nudge=0,lag=0,lagV=0,examine=0
function react(s){if(state!==s)change(s)}
let press=null,drag=false,rush=0,spinDir=1,spinFace=1,spinEnd=0,spinX=0,spinY=0,spinR=0,trail=[],stopAt=0
function circle(a,b,ms){
if(history.length&&ms-history[history.length-1].ms>290)history=[]
history.push({a,b,ms});while(history.length&&ms-history[0].ms>2800)history.shift()
if(history.length<9)return false
for(let n of [history.length,Math.floor(history.length*.7),Math.floor(history.length*.45)]){
let pts=history.slice(-n),xs=pts.map(p=>p.a),ys=pts.map(p=>p.b),rx=(Math.max(...xs)-Math.min(...xs))/2,ry=(Math.max(...ys)-Math.min(...ys))/2
if(Math.min(rx,ry)<18||Math.max(rx,ry)>Math.min(rx,ry)*2.7)continue
let cx=Math.min(...xs)+rx,cy=Math.min(...ys)+ry,rot=0,sum=0,good=0,old
for(let p of pts){let u=(p.a-cx)/rx,v=(p.b-cy)/ry,q=Math.atan2(v,u);if(Math.hypot(u,v)>.56)good++;if(old!==undefined){let da=Math.atan2(sin(q-old),Math.cos(q-old));rot+=da;sum+=Math.abs(da)}old=q}
if(Math.abs(rot)>5.32&&Math.abs(rot)>sum*.81&&good>n*.82){
spinDir=Math.sign(rot);spinFace=face;spinX=x;spinY=y;spinR=Math.min(.42*S,rx*.6);spinEnd=t+1.15
step=null;history=[];rush=0;X=x;Y=y;spinBase=Math.round(heading);change('spin');return true}}
return false}
let jumpArmed=true,lastFast=-10
function autoJump(ms){
 if(down||tool!==2||drag||locked||!['idle','hop','turn','sprint'].includes(state))return false
 if(t-lastFast>.38)jumpArmed=true
 if(gait!==2||t-lastMotion>.08)return false
 lastFast=t
 if(!jumpArmed)return false
 let trace=history.filter(p=>ms-p.ms<=185)
 if(trace.length<4||ms-trace[0].ms<85)return false
 let start=trace[0],end=trace[trace.length-1],dx=end.a-start.a,dy=end.b-start.b,span=Math.hypot(dx,dy),path=0
 for(let i=1;i<trace.length;i++)path+=Math.hypot(trace[i].a-trace[i-1].a,trace[i].b-trace[i-1].b)
 if(span<165||span<path*.945||span/(ms-start.ms)<1.15)return false
 gestureDir=(Math.round(Math.atan2(dx,-dy)*4/pi)+8)%8
 jumpArmed=false;phase=0;step=null;history=[];axis=0
 X=hotX;Y=hotY;change('joy');return true
}
function move(e){
let a=e.clientX,b=e.clientY,ms=e.timeStamp,dt=Math.max(4,ms-prev),ds=Math.hypot(a-px,b-py),old=vx
if(dt<180){vx=(a-px)/dt;vy=(b-py)/dt}else vx=vy=0
prev=ms;px=a;py=b
if(!ready)return
if(tool>=8){if(t-since<.4&&ds<12)return;select(2)}
if(state==='sleep'){lastWake=t;change('idle');phase=0;settle=0}
if(locked&&!down||state==='tunnel')return
if(press&&!drag&&Math.hypot(a-press.a,b-press.b)>6){drag=true;step=null;zone='';change('idle')}
if(press&&!drag)return
activity=t
if(state==='joy'){if(gait===2)lastFast=t;X=hotX;Y=hotY;return}
if(['lookUp','burrow'].includes(state)&&t<untilWheel&&ds<12)return
if(!down&&['spin','dizzy','scratch','binky'].includes(state))return
if(state==='shake'||state==='thump')return
if(tool===2&&!down&&circle(a,b,ms))return
if(wiggle(a,b,ms)||autoJump(ms))return
let rate=dt<180?ds/dt:0
speed=Math.min(1,velocity/1.55)
rush=gait===2?t+.105:0
let u=face*(a-x)/S,v=(y-b)/S
zone=''
if(!direct&&tool===2&&!step&&!down&&rate<.91&&state!=='turn'&&t>rush){
if(u>.26&&u<.52&&v>.32&&v<.68)zone='nose'
else if(u>-.22&&u<=.26&&v>.31&&v<.91)zone='pet'
else if(Math.abs(u)<.32&&v>.95&&v<1.4)zone='stand'
if(zone){X=x;Y=y
if(zone==='pet'){if(t-stroke>.85)rub=0;if(dt<160)rub+=Math.min(ds,18)/S
if(t-examine>.4){pop(a,b-15,'♡');examine=t}stroke=t;react(rub>1.35?'relax':'pet')}
else react(zone);return}}
if(!step&&state!=='turn')react('idle')
X=clamp(a,S*.54,W-S*.54);Y=clamp(b+S*.3,S*1.1,H-12)
if(drag||tool>=3&&tool<=7){aim={x:X,y:Y};if(tool===7)ball=down?{x:X,y:Y,u:0,v:0}:null}
}
c.onpointermove=move
function normalDown(e){
if(e.button!==0||e.ctrlKey||!ready)return
if(tool>=8||locked)select(2)
down=true;locked=false;history=[];activity=t;void 0
if(tool===2){press={a:e.clientX,b:e.clientY};drag=false;prev=e.timeStamp;px=e.clientX;py=e.clientY}
else move(e)}
function normalUp(e){
if(e.button!==0||!down)return
down=false;activity=t
if(press){press=null
if(drag){drag=false;tool=3;locked=true;hint.textContent='¡A comer!';return}
reset();X=clamp(e.clientX,.55*S,W-.55*S);Y=clamp(e.clientY+S*.3,S*1.1,H-12);pop(e.clientX,e.clientY,'ring');leap(true);return}
if(tool===7&&ball){let k=e.timeStamp-prev>110?0:1;ball.u=clamp(vx*700*k,-930,930);ball.v=clamp(vy*700*k,-850,850);nudge=0}
locked=tool>2&&tool<=7}
c.onpointercancel=()=>{down=false;select(2)}
c.onpointerleave=()=>{if(!down)zone=''}

c.onpointermove=heldMove
c.onpointerdown=pressPaw
c.onpointerup=releasePaw
c.onpointercancel=()=>{raised=drag=down=false;grab=null;select(2)}
c.oncontextmenu=e=>e.preventDefault()
c.onwheel=e=>{if(e.ctrlKey||Math.abs(e.deltaY)<Math.abs(e.deltaX))return;e.preventDefault();anchor(e);wheelAction(e.deltaY)}
window.addEventListener('blur',()=>{if(down)c.onpointercancel()})
onkeydown=e=>{if(e.key==='Escape')select(2);if(e.key===' '&&!step)leap(true)}
function leap(big=false){if(big&&direct&&hasPoint){X=x=hotX;Y=y=hotY}
let d=dist(X,Y),mode=Math.max(t-lastMotion<.14?gait:0,d>S*3.4?2:d>S*1.65?1:0)
let fast=!big&&mode===2,k=Math.min(1,Math.max(0,(d-S*.19)/Math.max(1,d)),S*[.42,.89,1.55][mode]/Math.max(1,d))
if(big){k=Math.min(1,S/Math.max(1,d));if(Math.abs(X-x)>4)face=Math.sign(X-x)}
step={a:x,b:y,u:(X-x)*k,v:(Y-y)*k,height:big?Math.max(0,Math.min(S*.8,y-S*.85)):Math.min(d*k*.4,S*[.085,.16,.23][mode]),time:big?.66:[.435,.334,.268][mode]*(pet?1.05:1),big,fast}
change(big?'binky':fast?'sprint':'hop')}
function dot(a,b,r,s,col,q=0){g.fillStyle=col;g.beginPath();g.ellipse(a,b,r,s,q,0,7);g.fill()}
function paint(){
for(let i=0;i<8;i++)dot(i*W/7,H*.61,W*.29,H*(.23+.05*sin(i*5)),['#d5e4ad','#c0d69a','#b2cd93'][i%3])
for(let i=0;i<90;i++){let a=(i*.618%1)*W,b=(.47+.52*(i*.397%1))*H;dot(a,b,2,6,'#8fb57b',-.55);dot(a+5,b,2,6,'#8fb57b',.5);if(i%5===0){for(let j=0;j<5;j++)dot(a+5*sin(j*1.257),b-5+5*Math.cos(j*1.257),4,4,i%2?'#fff9e8':'#f9d0b7');dot(a,b-5,3,3,'#e2a64a')}}
}
function prop(front){if(!aim)return;g.save();g.translate(aim.x,aim.y);g.scale(face*S/140,S/140)
if(tool===5){if(front){for(let i=-5;i<=2;i++)dot(i*13,-42,19,53,i%2?'#bf8050':'#d49761')}else{dot(0,-42,92,55,'#9a593b');dot(-51,-42,36,50,'#583528')}}
if(state==='eat'){let bites=clamp((t-since-.49)/1.72,0,1)*5;let left=1-(Math.floor(bites)+ease((bites%1-.38)/.43))/5;g.scale(left,left)}
if(front&&(drag||tool===3)){g.rotate(-.4);for(let i=0;i<3;i++){g.rotate(2.094);dot(0,-10,9,11,'#428448');dot(0,-9,1,6,'#b3d16b')}}
if(front&&tool===4)for(let i=0;i<26;i++)dot(i-13,-i%8*3,26,2,i%2?'#e4b050':'#bc8634',sin(i)*.42)
if(front&&tool===6)for(let i=0;i<8;i++)dot(i*8-32,0,12,5+3*sin(i),'#986544')
if(front&&tool===7){g.translate(0,-17);g.rotate(aim.x/19);dot(0,0,19,19,'#a06836');for(let i=0;i<6;i++){g.rotate(.54);g.strokeStyle='#e1ad68';g.lineWidth=2.5;g.beginPath();g.ellipse(0,0,9,18,0,0,7);g.stroke()}}
g.restore()}
const paws=[[],[]]
let pawSide=1,raised=false,raiseAt=0,dropAt=0,dragDir=1,pullDistance=0,grab=null,desktopMode=true
function pressPaw(e){unlock();
if(e.button!==0&&e.button!==2)return
if(!ready)return
if(tool!==2&&e.button===0&&!e.ctrlKey){if(tool>=8||locked)select(2);else return normalDown(e)}
anchor(e);gestureDir=bearing;select(2);void 0;down=true;raised=true
pawSide=e.button===2||e.ctrlKey?-1:1
press={a:hotX,b:hotY};raiseAt=t;dropAt=Infinity;drag=false;pullDistance=0
X=x=hotX;Y=y=hotY;activity=t;change('paw')
if(!desktopMode&&Math.hypot(hotX-toy.x,hotY-toy.y)<30)grab={a:toy.x-hotX,b:toy.y-hotY}
}
function releasePaw(e){
if(!raised&&!drag)return normalUp(e)
anchor(e);dropAt=Math.max(t,raiseAt+.27);activity=t;down=raised=false;press=null;grab=null
if(drag||e.button!==0||e.ctrlKey)taps=[];if(!drag&&e.button===0&&!e.ctrlKey){
taps=taps.filter(p=>t-p.t<.72&&Math.hypot(p.x-hotX,p.y-hotY)<22);taps.push({x:hotX,y:hotY,t})
if(taps.length===2){c.dataset.hearts=0;kissStart=taps[0].t;phase=0;step=null;change('kiss');return}if(taps.length>=3){taps=[];step=null;beat=false;change('thump');return}}
if(drag){drag=false;change('release');dropAt=t;thump()}
}
function heldMove(e){
let a=hotX,b=hotY;anchor(e)
if(!raised&&!drag){if(state==='paw'||state==='release'||state==='kiss'){activity=t;return};return move(e)}
activity=t
if(!drag&&Math.hypot(hotX-press.a,hotY-press.b)>6){drag=true;change('pull')}
if(drag){
if(Math.abs(hotX-a)>3||pullDistance<1)dragDir=hotX<a?-1:1
pullDistance+=Math.hypot(hotX-a,hotY-b);lastPull=t
if(grab){toy.x=clamp(hotX+grab.a,23,W-23);toy.y=clamp(hotY+grab.b,25,H-25)}}
}
function atlas(src,id){return new Promise((resolve,reject)=>{
let im=new Image();im.onerror=reject;im.onload=()=>{
let n=id>=2?4:5
for(let j=0;j<n*n;j++){
let row=Math.floor(j/n),col=j%n,which=id>=2?Math.floor(row/2):id
let bounds=cuts[Math.min(2,id)],x0=Math.round(bounds[0][col]*im.width/500),y0=Math.round(bounds[1][row]*im.height/500)
let f=document.createElement('canvas'),w=f.width=Math.round(bounds[0][col+1]*im.width/500)-x0,h=f.height=Math.round(bounds[1][row+1]*im.height/500)-y0,k=f.getContext('2d')
k.drawImage(im,-x0,-y0);let d=k.getImageData(0,0,w,h),p=d.data,L=w,R=0,U=h,B=0
for(let i=0;i<w*h;i++){
let m=i*4,v=Math.min(p[m],p[m+1],p[m+2]),xx=i%w,yy=Math.floor(i/w)
if(v>212)p[m+3]=Math.max(0,(247-v)*7.3)
if(which){let lum=p[m]*.3+p[m+1]*.59+p[m+2]*.11;for(let ch=0;ch<3;ch++)p[m+ch]=p[m+ch]*.78+lum*.22}
if(v<173){L=Math.min(L,xx);R=Math.max(R,xx);U=Math.min(U,yy);B=Math.max(B,yy)}}
k.putImageData(d,0,0);let out=document.createElement('canvas');out.width=R-L+5;out.height=B-U+5;out.getContext('2d').drawImage(f,2-L,2-U)
if(id===5)kisses[which].push(out);else if(id===4)moods[which].push(out);else if(id===3)gestures[which].push(out);else if(id===2)paws[which].push(out);else{if(!col)dirs[id].push([]);dirs[id][row].push(out)}
}resolve()};im.src=src})}
const kisses=[[],[]]
let kissStart=0
function kiss(age){
 const duration=pet?1.62:1.13,p=Math.min(1,age/duration)
 const j=[.075,.175,.29,.405,.50,.68,.84,1.01].findIndex(v=>p<v)
 const f=kisses[pet][j],lean=Math.sin(Math.PI*p)**2
 const sc=S/267*(1+.095*lean),w=f.width*sc,h=f.height*sc
 const cx=direct?hotX:x,base=direct?hotY+S*(pet?.596:.54):y
 g.save();g.translate(cx,base);dot(0,0,w*.38,4,'#382a3229')
 g.rotate((pet?-.044:.036)*lean);g.drawImage(f,-w/2,-h-S*.024*lean,w,h)
 let count=0
 for(let i=0;i<3;i++){
 let q=(p-.466-i*.044)/.428
 if(q<=0||q>=1||t-kissStart<.73)continue
 count++
 g.save();g.globalAlpha=Math.min(1,q*8,(1-q)*4)
 g.translate((i-1)*S*(.20+.22*ease(q))+3*sin(7*q+i),-h*.82-q*S*.63)
 g.rotate((i-1)*.24)
 let r=(i===1?10:7)*ease(q*5)*(1-.28*ease((q-.6)/.4));g.scale(r,r)
 g.fillStyle=['#df4b72','#fa7492','#be355c'][i];g.beginPath();g.moveTo(0,.85);g.bezierCurveTo(-2,-.48,-.6,-1.28,0,-.55);g.bezierCurveTo(.6,-1.28,2,-.48,0,.85);g.fill();g.restore()}
 g.restore();c.dataset.kiss=j;c.dataset.hearts=count
 return {cx,base,w,h}
}
let moods=[[],[]],taps=[],untilWheel=0,smoothX=0,smoothY=0,cadence=0,arc=0,lastDir=4
function wheelAction(delta){
 if(!ready||down||!delta)return
 let next=delta<0?'lookUp':'burrow'
 if(next!==state){select(2);change(next)}
 untilWheel=t+1.1;activity=t
}
function binky(age){age*=1.34;
let p=clamp((age-.19)/.53,0,1),lift=4*p*(1-p),cx=direct?hotX:x,base=direct?hotY+S*.53:y
let k=age<.055?0:age<.18?1:p<.25?2:p<.7?3:p<.98?4:age<.815?1:0
let theta=gestureDir*pi/4,ux=sin(theta),uy=-Math.cos(theta),bend=sin(2*pi*p)
let dir=(gestureDir+Math.round(bend)+8)%8,row=Math.min(dir,8-dir)
let f=dirs[pet][row][k],w=f.width*S/216,h=f.height*S/216
let forward=S*.18*lift,side=S*.084*bend*lift
cx+=ux*forward-uy*side;base+=uy*forward+ux*side
c.dataset.gesture=String(gestureDir)
g.save();g.translate(cx,base);dot(0,0,S*(.34-.18*lift),4,'#30232536')
g.translate(0,-Math.min(S*.82,Math.max(0,base-h-5))*lift)
g.rotate(-.23*bend*lift);g.scale(dir>4?-1:1,1);g.drawImage(f,-w/2,-h,w,h);g.restore()
return {cx,base,h,w}}
function emotion(age){
let up=state==='lookUp',k=ease(Math.min(age/.32,1-(t-untilWheel)/.30))
let j=up?(k<.3?6:k<.68?40:39):(k<.3?12:k<.62?13:24+Math.floor(age*9)%6)
let f=frames[pet][j],scale=S/(j>=36?254:176),w=f.width*scale,h=f.height*scale
let cx=direct?hotX:x,base=direct?hotY+S*.53:y
base+=(up?-1:1)*S*.13*k+S*.014*sin(age*(up?5:17))*k
g.save();g.translate(cx,base);dot(0,0,w*.36,4,'#37263430');g.drawImage(f,-w/2,-h,w,h)
let sign=up?-1:1;g.strokeStyle='#71462d';g.lineWidth=2.6;g.lineCap='round'
for(let i=0;i<2;i++){let yy=-h*.56+sign*(i*9+((age*28)%12));g.beginPath();g.moveTo(w*.52+5,yy);g.lineTo(w*.52+11,yy+sign*5);g.lineTo(w*.52+17,yy);g.stroke()}
if(!up)for(let i=0;i<8;i++){let q=(age*2+i*.382)%1;dot(w*.36-q*(35+7*i),-sin(q*pi)*(6+3*(i%3)),2,1.6,'#a06d4a')}
g.restore();return {cx,base,w,h}}
function meal(age){
 let progress=clamp((age-.49)/1.72,0,1),chew=progress*5,part=chew%1
 let f=age<.16||age>2.55?frames[pet][12]:age<.34||age>2.37?frames[pet][13]:moods[pet][4+[0,1,2,3,2,1][Math.floor(part*6)]]
 let size=S/(age<.34||age>2.37?176:251),w=f.width*size,h=f.height*size
 let blend=ease(Math.min(age,2.71-age)/.38)
 let contact=aim.x-face*S*.435;let cx=mealStart+(contact-mealStart)*ease(age/.34),base=mealBase+(aim.y+2-mealBase)*ease(age/.34)
 g.save();g.translate(cx,base);g.scale(face,1);dot(0,0,w*.4,4,'#39282c31')
 g.rotate(.022*sin(chew*2*pi)*blend);g.drawImage(f,-w/2,-h+sin(chew*2*pi)*1.1,w,h)
 g.restore()
 return {cx,base,w,h}
}

function cursorMark(){}
let toy={x:W*.78,y:H*.66}
function drawToy(){if(desktopMode||tool!==2)return
g.save();g.translate(toy.x,toy.y);dot(0,19,21,5,'#56362330');g.rotate(toy.x/24)
dot(0,0,22,22,'#ae6d32');for(let j=0;j<7;j++){g.rotate(.46);g.beginPath();g.ellipse(0,0,10,20,0,0,7);g.strokeStyle='#f7c577';g.lineWidth=2.3;g.stroke()}g.restore()}
let direct=true,hotX=0,hotY=0,hasPoint=false,bearing=4,heading=4,phase=0,driveUntil=0,spinBase=0,velocity=0,trackTime=-1000,travel=0
const dirs=[[],[]]
let gait=0,lastMotion=-1,settle=0,segment=0,sampleTime=-1,sampleX=0,sampleY=0,runTime=0,turnStart=4
function anchor(e){
const A=e.clientX,B=e.clientY,ms=e.timeStamp
if(!hasPoint||ms-trackTime>155||ms<trackTime){
sampleTime=ms;sampleX=A;sampleY=B;velocity=0;gait=0;runTime=0;smoothX=smoothY=0;travel=0
}
const delta=ms-sampleTime,dx=A-sampleX,dy=B-sampleY,dd=Math.hypot(dx,dy)
if(hasPoint&&delta>=7&&dd>=.5&&!['spin','dizzy'].includes(state)){
 const rate=Math.min(3,dd/delta),r=1-Math.exp(-delta/42)
 smoothX+=r*(dx/dd-smoothX);smoothY+=r*(-dy/dd-smoothY)
 const q=(Math.atan2(smoothX,smoothY)*4/pi+8)%8
 if(Math.hypot(smoothX,smoothY)>.13&&Math.abs(((q-bearing+12)%8)-4)>.68)bearing=Math.round(q)%8
 velocity+=(rate-velocity)*(1-Math.exp(-delta/(rate>velocity?70:95)))
 runTime=rate>1.02?runTime+Math.min(delta,32):Math.max(0,runTime-delta)
 if(gait===0&&velocity>.37)gait=1
 if(gait===1&&velocity>1.08&&runTime>=46)gait=2
 if(gait===2&&velocity<.82)gait=1
 if(gait===1&&velocity<.26)gait=0
 travel+=dd
 if(travel>=1.5){lastMotion=t;driveUntil=t+.092;travel=0;settle=0}
 sampleTime=ms;sampleX=A;sampleY=B
}
hotX=A;hotY=B;hasPoint=true;trackTime=ms
}
const gestures=[[],[]]
let reversals=[],high=0,axis=0,travelSign=0,extent=0,edge=0,low=0,lastSample=-1,nextShake=0,beat=false
let originX=0,originY=0,unitX=1,unitY=0,gestureDir=4
function wiggle(a,b,ms){
if(t<nextShake||down||tool!==2||['spin','dizzy','paw','release','pull','binky'].includes(state))return false
if(ms-lastSample>215||!axis){
axis=1;originX=a;originY=b;edge=extent=0;travelSign=0;low=high=0;reversals=[];lastSample=ms;return false}
lastSample=ms
let rx=a-originX,ry=b-originY
if(axis===1){let len=Math.hypot(rx,ry);if(len<9)return false;axis=2;unitX=rx/len;unitY=ry/len}
a=rx*unitX+ry*unitY;b=-rx*unitY+ry*unitX
low=Math.min(low,b);high=Math.max(high,b)
if(high-low>35){axis=0;return false}
if(!travelSign){if(Math.abs(a-edge)>7){travelSign=Math.sign(a-edge);extent=a}return false}
if((a-extent)*travelSign>=0){extent=a;return false}
if(Math.abs(a-extent)<10)return false
let length=Math.abs(extent-edge)
if(length>22)reversals.push({length,ms})
edge=extent;extent=a;travelSign*=-1
reversals=reversals.filter(p=>ms-p.ms<840)
if(reversals.length<3)return false
let amp=reversals.reduce((s,p)=>s+p.length,0)/reversals.length
axis=0;history=[];nextShake=t+1.25;beat=false;step=null;phase=0;activity=t
gestureDir=bearing;X=x;Y=y;change(amp>93?'thump':'shake');return true
}
function special(age){
let hard=state==='thump',n=hard?(age<.13?4:age<.355?5:age<.435?6:age<.83?7:4):[1,0,3,2,1,0,3,2,1][Math.min(8,Math.floor(age*12))]
let row=Math.min(gestureDir,8-gestureDir),side=row===2
let f=hard&&!side?dirs[pet][row][age<.16?0:age<.32?1:age<.435?2:age<.59?4:age<.75?1:0]:gestures[pet][n],sc=S/(hard&&!side?216:270),w=f.width*sc,h=f.height*sc
c.dataset.gesture=String(gestureDir)
let cx=clamp(direct?hotX:x,w*.5,W-w*.5),base=clamp(direct?hotY+S*.52:y,h+9,H-5)
g.save();g.translate(cx,base);dot(0,0,w*.38,5,'#34203330')
if(hard){
if(age>=.435&&!beat){beat=true;thump(true)}
if(age>.435&&age<.84){let p=(age-.43)/.41;g.save();g.globalAlpha=1-p;g.beginPath();g.ellipse(0,0,S*(.25+.6*p),4+10*p,0,0,2*pi);g.strokeStyle='#fff4c2';g.lineWidth=3;g.stroke();for(let j=-3;j<=3;j++)dot(j*S*.17*p,-sin(p*pi)*S*.13,3,2,'#b38453');g.restore()}
if(age>.435&&age<.64)g.translate(0,-3*sin((age-.435)*pi/.205));if(age<.435)g.translate(0,-S*.073*sin(Math.PI*ease((age-.20)/.235)))
g.scale(gestureDir>4?-1:1,1)
}else g.rotate(sin(age*24)*.085*(1-age/.86))
g.drawImage(f,-w*.5,-h,w,h);g.restore()
return {h,w,cx,base}
}
function renderPose(index,age,dt,z,a,dx){
if(state==='kiss')return kiss(age);if(state==='eat'&&aim)return meal(age)
if(state==='joy')return binky(age);if(['lookUp','burrow'].includes(state))return emotion(age)
if(state==="shake"||state==="thump")return special(age);
let pinned=direct&&hasPoint&&tool===2,locomotion=state==='idle'||state==='hop'||state==='sprint'||state==='turn'
let dir=heading,pose=0,use=false,bob=0
if(locomotion||state==='binky'){
let active=t<driveUntil&&lastMotion>=0
if(!pinned&&step)bearing=(Math.round(Math.atan2(step.u,-step.v)*4/pi)+8)%8
if(!pinned||phase===0||phase<.11||phase>.83)heading=bearing
dir=heading
if(pinned&&state!=='binky'){
let target=([1.62,2.29,3.04][gait]+Math.min(.29,velocity*.16))*(pet?.955:1)
if(!cadence)cadence=target
cadence+=(target-cadence)*(1-Math.exp(-dt*9))
if(active||phase>0){
 if(!phase){segment=gait;arc=[.046,.104,.158][segment]}
 phase+=dt*(active?cadence:Math.max(2.32,cadence))
 if(phase>=1){phase=active?phase%1:0;segment=gait;arc=[.046,.104,.158][segment];heading=bearing}
 let u=clamp((phase-.17)/.62,0,1)
 z=4*u*(1-u)*S*arc
 pose=!phase?0:phase<.16?1:phase<.365?2:phase<.645?(segment===0?2:3):phase<.865?4:1
 a=-[.017,.036,.061][segment]*sin(phase*2*pi)
}else{
 if(!settle){settle=t;turnStart=heading}
 let p=clamp((t-settle-.10)/.285,0,1)
 dir=Math.round(turnStart+(4-turnStart)*p*p*(3-2*p));pose=0
 if(p===1)cadence=0
}
c.dataset.gait=active||phase?['slow','medium','fast'][segment]:'rest'

}else if(step){let p=clamp(age/step.time,0,1);pose=p<.14?1:p<.36?2:p<.69?3:p<.87?4:1}
use=true
}else if(state==='spin'){
let p=clamp(age/1.15,0,1),q=ease(p)*.66+p*.34
dir=(spinBase+spinDir*Math.round(16*q)+24)%8;use=true
pose=[1,2,3,4][Math.floor(q*16)%4];z=S*.14*Math.abs(sin(q*pi*4));a=spinDir*.12*sin(q*4*pi)
}else if(state==='dizzy'){
let m=age;dx=S*.13*sin(m*11)*Math.exp(-1.15*m)
if(m<.94){index=38;a=.37*sin(m*11)*Math.exp(-.93*m)}
else if(m<1.21){index=42;a=-.12*sin((m-.94)*11)}
else if(m<1.63)index=43
else if(m<1.94)index=41
else {index=m<2.05?37:38;a=.09*sin((m-1.94)*28)*Math.exp(-7*(m-1.94))}
}else phase=0
if(['paw','pull','release'].includes(state)){
let pulling=state!=='paw',fade=ease((t-dropAt)/.20),lift=ease((t-raiseAt)/.16)*(1-fade)
if(state==='pull'){pullPhase+=Math.min(Math.max(0,pullDistance/16-pullPhase),dt*9.8)}
let j=pulling?4+(state==='release'?Math.round(releaseJ*(1-fade)):[0,1,2,3,2,1][Math.floor(pullPhase)%6]):Math.min(3,Math.floor(lift*3.99))
let f=paws[pet][j],w=S*f.width/274,h=S*f.height/274,side=pulling?dragDir:pawSide
if(pulling&&(hotX+w+28>W&&side===1||hotX-w-28<0&&side===-1))side*=-1
let destination=side*(S*.405+(grab?20:7))
dragOffset+=(destination-dragOffset)*(1-Math.exp(-dt*21))
let cx=clamp(hotX+(pulling?dragOffset*(1-fade):0),w/2,W-w/2),base=hotY+(pulling?S*.51:h*(pet?.724:.54))
if(pulling&&fade<.65){g.beginPath();g.moveTo(hotX,hotY);g.lineTo(cx-side*w*.27,base-h*.46);g.strokeStyle='#946331';g.lineWidth=2;g.stroke()}
g.save();g.translate(cx,base);dot(0,0,.38*w,S*.05,'#37263438');g.scale(side,1);g.rotate(pulling?.038*sin(pullPhase*pi/3)*(1-fade):.045*lift);g.drawImage(f,-w/2,-h,w,h);g.restore()
c.dataset.paw=pulling?'pull':side===1?'left':'right'
return {h,w,cx,base}}
let rec=use?dirs[pet][dir>4?8-dir:dir][pose]:null
let f=rec?rec:frames[pet][index],scale=rec?S/216:S/(index>=36?279:176),w=f.width*scale,h=f.height*scale
let sign=use?(dir>4?-1:1):face
let still=pinned&&locomotion&&pose===0&&dir===4
if(still){f=paws[pet][0];w=S*f.width/274;h=S*f.height/274}
let footX=pinned?hotX:x,footY=pinned?hotY+(still?h*(pet?.724:.54):S*.51):y
if(pinned){x=X=hotX;y=Y=hotY}
let cx=clamp(footX+dx,w*.51,W-w*.51),base=clamp(footY,h+z+3,H-3)
if(pinned){cx=footX+dx;base=footY}
if(state==='turn'&&!pinned){let q=ease(age/(t<rush?.095:.18)),goal=X<x?6:2;let diff=(goal-turnFrom+12)%8-4;if(Math.abs(diff)===4)diff=turnFrom===2?4:-4;dir=(Math.round(turnFrom+q*diff)+8)%8;sign=dir>4?-1:1;f=dirs[pet][dir>4?8-dir:dir][0];w=f.width*S/216;h=f.height*S/216}
if(state==='wash')a=.037*sin(age*11)*sin(pi*clamp(age/2.4,0,1))
if(state==='dig')a=.038*sin(age*20)
if(state==='pet'||state==='relax')a=.041*sin(age*5)*Math.exp(-age)
if(state==='sleep')base+=S*.054*ease(age/.9)
if(pinned&&state==='spin'){cx+=spinDir*S*.135*sin(4*pi*clamp(age/1.15,0,1))}
g.save();g.translate(cx,base);dot(0,0,w*.39-z*.075,S*.049,'#3420332e')
g.translate(0,-z);g.scale(sign,1);g.rotate(a)
let breath=!step&&phase===0?sin(t*(state==='sleep'?2.1:3.9))*(state==='sleep'?.022:.008):0
g.drawImage(f,-w/2,-h*(1+breath),w,h*(1+breath))
g.restore()
c.dataset.heading=String(dir);c.dataset.phase=String(pose)
return {h,w,cx,base}
}
function frame(ms){let dt=Math.min(.05,ms/1000-t);t=ms/1000
if(ball&&!down){let b=ball;b.x+=b.u*dt;b.y+=b.v*dt;if(b.x<S*.56||b.x>W-S*.56)b.u*=-.72;if(b.y<S*1.15||b.y>H-25)b.v*=-.72;b.u*=Math.exp(-2.4*dt);b.v*=Math.exp(-2.4*dt);X=b.x=clamp(b.x,S*.56,W-S*.56);Y=b.y=clamp(b.y,S*1.15,H-25);aim=b}

let d=dist(X,Y),age=t-since,id=t-activity
let target=clamp(speed*Math.exp(-id*5),0,1)
pace+=(target-pace)*(1-Math.exp(-dt*(target>pace?5:9)))
if(direct&&tool===2&&hasPoint){x=X=hotX;y=Y=hotY;d=0}
if(!step&&state==='idle'){if(tool===2&&!down&&id>.29&&t>rush){X=x;Y=y;d=0}
if(d>S*(tool===2&&!drag?.225:.41)&&t>rest){
if((X-x)*face<-.16*S){change('turn');pace*=.38}
else if(t>brake)leap()
}else if(d<=S*.41){
if(locked&&aim){
if(tool===7&&ball){
if(Math.hypot(ball.u,ball.v)<43&&t>nudge){
let gap=ball.x-x;if(gap*face<-.1*S)change('turn')
else{ball.u=face*(pet?290:410);ball.v=sin(t*5)*150;nudge=t+1.35;change('nose');thump()}}}
else {if(tool===3||tool===4){face=aim.x<x?-1:1;if(aim.x<S)face=-1;if(aim.x>W-S)face=1}change(tool===5?'tunnel':tool===6?'dig':'eat')}}
else if(!down&&tool===2){
if(id>5.5)change('sleep')
}}}
age=t-since
let index=6,z=0,a=0,dx=0,cycle=(n,f)=>Math.floor(age*f)%n
if(state==='kiss'){if(age>=(pet?1.62:1.13)){heading=bearing=4;activity=t;taps=[];change('idle')}}else if(state==='joy'){if(!direct){x+=(X-x)*(1-Math.exp(-9*dt));y+=(Y-y)*(1-Math.exp(-9*dt))}if(age>.68){change('idle');heading=bearing;phase=0}}else if(state==='lookUp'||state==='burrow'){
 if(t>untilWheel+.31){heading=bearing=4;change('idle')}}
else if(state==='shake'||state==='thump'){if(age>(state==='shake'?.82:1.03)){heading=bearing=4;change('idle')}}
else if(state==='paw'||state==='pull'||state==='release'){
if(!down&&t-dropAt>.2){heading=4;phase=0;change('idle')}}
else if(state==='spin'){
let p=Math.min(1,age/1.15),q=spinDir*4*pi*p
x=clamp(spinX+spinR*sin(q),S*.54,W-S*.54);y=clamp(spinY+spinR*.48*(1-Math.cos(q)),S*1.1,H-10)
face=spinDir*Math.cos(q)>0?1:-1
index=Math.abs(Math.cos(q))<.33?38:[0,1,2,3,4,5][cycle(6,22)]
z=S*.17*Math.abs(sin(q*2));a=.22*sin(q)
if(p>=1){X=x;Y=y;face=spinFace;change('dizzy')}}
else if(state==='dizzy'){let q=age*10;index=age<1.22?38:42;a=.26*sin(q);dx=S*.115*sin(q)
if(age>2.2){change('idle');history=[];activity=t}}
else if(state==='scratch'){index=24+cycle(6,14);dx=face*S*.04*sin(age*24)
if(age>1.38)change('idle')}
else if(state==='turn'){let q=age/(t<rush?.095:.18);index=q<.22?36:q<.47?37:38
if(q>=1){if(Math.abs(X-x)>3)face=Math.sign(X-x);change('idle')}}
else if(state==='back'){let q=Math.min(1,age/.55);index=q<.4?39:0;z=sin(pi*q)*S*.14;dx=clamp(x-face*S*.64*(1-Math.cos(q*pi))/2,S*.54,W-S*.54)-x
if(q>=1){X=x=x+dx;dx=0;Y=y;change('idle')}}
else if(state==='pet'||state==='relax'){index=state==='pet'?41:age<.4?42:43;if(t-stroke>(state==='pet'?1.7:4)&&!down)change('idle')}
else if(state==='nose'){index=cycle(4,6)===0?40:36;if(age>1.1&&zone!=='nose'||id>3.2)change('idle')}
else if(state==='stand'){index=age<.16?40:age<.32?11:39;if(age>1.6&&zone!=='stand'||id>4)change('idle')}
else
if(step){let j=step,p=Math.min(1,age/j.time),u=clamp((p-.11)/.74,0,1);x=j.a+j.u*u;y=j.b+j.v*u;z=j.height*4*u*(1-u);index=Math.min(5,Math.floor(p*6));if(j.big)a=-.48*sin(u*pi*2);else if(j.fast){index=[0,1,2,2,3,3,4,5][Math.min(7,Math.floor(p*8))];a=-.08*sin(u*2*pi);z=Math.min(z,y-S*.71)}
if(p===1){if(j.big)pop(x,y-S,'♡');step=null;thump();rest=t+(j.fast?.008:.035);change('idle')}}
else if(state==='tunnel'){index=cycle(6,12);dx=face*ease(age/1.55)*S*1.27;z=8*Math.abs(sin(age*pi*3/1.55));if(age>1.55){x=X=clamp(x+dx,S*.5,W-S*.5);Y=y;select(2)}}
else if(state==='eat'||state==='sniff'){index=12+Math.min(5,Math.floor(age*8));if(age>.65)index=state==='eat'?15+cycle(3,8):14+cycle(2,5);if(age>(state==='eat'?2.71:1)){if(state==='eat')select(2);else change('idle')}}
else if(state==='wash'){index=18+[0,1,2,3,4,3,2,1,2,3,4,5][Math.min(11,Math.floor(age*5))];if(age>2.4&&!hold){if(tool===8)select(2);else change('idle')}}
else if(state==='dig'){index=24+[0,1,2,3,4,5,4,3,2,1][cycle(10,7)];if(age>2.6)select(2)}
else if(state==='sleep'){index=30+Math.min(5,Math.floor(age*5.3));a=.15*Math.sin(pi*clamp((age-.32)/.49,0,1))}
else index=6+([0,1,2,3,4,3,2,1][Math.floor(t*7)%26]||0)
g.clearRect(0,0,W,H);prop(false);drawToy()
let {h,w,cx,base}=renderPose(index,age,dt,z,a,dx);prop(true)
if(state==='dizzy'){
g.save();g.globalAlpha=clamp((1.64-age)*2,0,1);g.translate(cx,Math.max(22,base-h-15))
for(let j=0;j<5;j++){let q=t*6+j*1.257;g.save();g.translate(S*.4*sin(q),S*.08*Math.cos(q));g.rotate(q);g.fillStyle=j%2?'#ffbf22':'#fff4a2';g.strokeStyle='#9d5923';g.lineWidth=1;g.beginPath();for(let m=0;m<10;m++){let r=m%2?3:9;g.lineTo(r*sin(m*pi/5),r*Math.cos(m*pi/5))}g.closePath();g.fill();g.stroke();g.restore()}g.restore()}
if(state==='scratch'||state==='dig'){
 g.save()
 for(let j=0;j<9;j++){
 let q=(age*2.08+j*.38197)%1
 g.globalAlpha=(1-q*q)*Math.min(1,age*7)
 dot(cx+face*S*(.31-(.31+.12*(j%4))*q),base-2-S*(.055+.032*(j%3))*4*q*(1-q),1.7+j%3*.48,1.5,j%2?'#975c37':'#bb8351',q*4)}
 g.restore()}
if(step&&step.fast){for(let j=0;j<3;j++)dot(x-face*S*(.54+j*.09),y-z-S*(.14+j*.1),S*.11,1.55,'#fffef1db')}
if(state==='sleep'&&age>.92){g.save();g.fillStyle='#634653';for(let j=0;j<2;j++){let q=((age-.92+j*1.05)%2.1)/2.1;g.globalAlpha=.85*sin(q*pi)*ease((age-.92)/.4);g.font='italic '+(12+q*10)+'px Georgia';g.fillText('Z',cx+S*(.17+q*.22),base-h-S*(.03+.38*q))}g.restore()}
fx=fx.filter(e=>t-e.start<.86);for(let e of fx){let p=(t-e.start)/.86;g.globalAlpha=1-p;if(e.kind==='ring'){g.beginPath();g.arc(e.a,e.b,4+32*p,0,7);g.strokeStyle='white';g.lineWidth=2;g.stroke()}else{g.fillStyle='#be4056';g.font='bold 28px Georgia';g.fillText(e.kind,e.a,e.b-54*p)}g.globalAlpha=1}
cursorMark();c.dataset.pose=pet+'-'+index;c.dataset.action=state;requestAnimationFrame(frame)}
function loadSheet(url,i){return new Promise((ok,fail)=>{let img=new Image();img.onerror=fail;img.onload=()=>{
let extra=i===2,rows=[0,74,151,221,298,364,440],cols=[0,74,147,221,293,366,440]
for(let j=0;j<(extra?16:36);j++){let row=Math.floor(j/6),col=j%6,s=img.width/440,L=Math.round(cols[col]*s),T=Math.round(rows[row]*s)
if(extra){row=Math.floor(j/4);col=j%4;rows=cols=[0,110,220,330,440];L=Math.round(cols[col]*s);T=Math.round(rows[row]*s)}
let f=document.createElement('canvas'),w=f.width=Math.round(cols[col+1]*s)-L,h=f.height=Math.round(rows[row+1]*s)-T,k=f.getContext('2d')
k.drawImage(img,-L,-T);let d=k.getImageData(0,0,w,h),p=d.data,l=w,r=0,b=0,u=h
for(let n=0;n<w*h;n++){let m=n*4,v=Math.min(p[m],p[m+1],p[m+2]),xx=n%w,yy=Math.floor(n/w)
if(v>215)p[m+3]=Math.max(0,(247-v)*8)
if((extra?j>=8:i)&&p[m+1]>p[m+2]){let gray=.3*p[m]+.59*p[m+1]+.11*p[m+2];for(let ch=0;ch<3;ch++)p[m+ch]=.58*p[m+ch]+.42*gray}
if(v<175){l=Math.min(xx,l);r=Math.max(xx,r);u=Math.min(yy,u);b=Math.max(yy,b)}}
k.putImageData(d,0,0);let a=document.createElement('canvas');a.width=r-l+5;a.height=b-u+5;a.getContext('2d').drawImage(f,2-l,2-u);frames[extra?Math.floor(j/8):i].push(a)}
ok()};img.src=url})}
const cuts=[[[0,102,202,298,395,500],[0,103,202,300,396,500]],[[0,100,198,295,394,500],[0,101,201,295,395,500]],[[0,125,250,375,500],[0,125,250,375,500]]]
const views=["sprites/lucy-directions.png","sprites/jacksi-directions.png","sprites/paws.png"]
views.push('sprites/gestures.png')
views.push('sprites/meals.png')
views.push('sprites/kisses.png')
Promise.all(DATA.slice(0,2).map(loadSheet)).then(()=>loadSheet(DATA[2],2)).then(()=>Promise.all(views.map(atlas))).then(()=>{ready=true;select(2);requestAnimationFrame(frame);/*CHECK*/}).catch(e=>{hint.textContent='No se pudo cargar el prado. '+e})
let oldButtons=0,mx=null,my=null
window.bunnyInput=(a,b,buttons,time)=>{
if(!ready)return
let e={clientX:a,clientY:b,button:0,timeStamp:time,preventDefault(){}}
let diff=buttons^oldButtons
if(diff&1&&buttons&1)c.onpointerdown(e)
if(a!==mx||b!==my){c.onpointermove(e);mx=a;my=b}
if(diff&1&&!(buttons&1))c.onpointerup(e)
if(diff&2&&buttons&2)c.onpointerdown({...e,button:2});if(diff&2&&!(buttons&2))c.onpointerup({...e,button:2})
if(diff&4&&buttons&4)select(8)
oldButtons=buttons
}
window.peek=delta=>wheelAction(delta);window.chooseBunny=i=>{down=false;oldButtons=0;select(i)}
