
const cfg=JSON.parse(document.getElementById('gift').textContent)
const phrase={value:cfg.name},softness={value:cfg.blur},lightness={value:cfg.light},swipeMode={value:cfg.swipe},volumeLevel={value:cfg.volume},syncTune={checked:cfg.sync},autoWish={checked:cfg.wish}
function hide(){}
// @include shared/name.js
// @include shared/rotation.js
function size(){W=innerWidth;document.body.style.setProperty("--stage",W+"px");c.style.width=W+"px";c.style.height=innerHeight+"px";H=innerHeight;D=Math.min(devicePixelRatio,1.6);c.width=W*D;c.height=H*D;g.setTransform(D,0,0,D,0,0);U=Math.min(H*.625,W*.98);if(secret)footprint();if(window.giftReady)paintPlate()}
onresize=size;size()
// @include shared/scene.js
onkeydown=e=>{if(e.key==='Escape')focus=-1}
// @include shared/particles.js
// @include shared/render.js
let armed=false,duck,voices=[],unmuteTimer,started=0
function restoreLevel(){
 if(duck)duck.gain.setTargetAtTime(1,ac.currentTime,.25)
 started=0
}
function quiet(){
 armed=false;clearTimeout(unmuteTimer)
 for(const s of voices){try{s.node?.stop()}catch{}}
 restoreLevel()
}
async function sayWish(){
 if(!voices.length)return
 quiet();await setupAudio()
 const when=ac.currentTime+.07
 duck.gain.setTargetAtTime(.27,ac.currentTime,.04)
 const bus=ac.createGain();bus.gain.value=1/Math.sqrt(voices.length);bus.connect(vol)
 let duration=0
 for(const s of voices){
 s.node=ac.createBufferSource();s.node.buffer=s.buf;s.node.connect(bus);s.node.start(when)
 duration=Math.max(duration,s.buf.duration)
 }
 started=1;
 unmuteTimer=setTimeout(restoreLevel,duration*1000+100)
}
// @include shared/greeting.js
const theme=cfg.track
audio.src=theme
function setupAudio(){
 if(!ac){
 ac=new AudioContext();out=ac.createMediaStreamDestination()
 const src=ac.createMediaElementSource(audio)
 vol=ac.createGain();vol.gain.value=volumeLevel.value/100
 meter=ac.createAnalyser();meter.fftSize=512;bins=new Uint8Array(meter.frequencyBinCount)
 src.connect(meter);duck=ac.createGain();meter.connect(duck);duck.connect(vol);vol.connect(out);vol.connect(ac.destination)
 }
 return ac.resume()
}
function reportMusic(message){
 const active=!audio.paused&&ac?.state==='running'
 quickMusic.textContent=active?'Ⅱ 暂停音乐':busy?'♫ 加载中':'♫ 播放音乐'
 quickMusic.classList.toggle('on',!!active)
}
audio.ontimeupdate=()=>{if(!busy&&!audio.paused&&ac?.state==='running')reportMusic()}
async function startMusic(){
 const id=++serial
 manualPause=false;busy=true
 reportMusic('正在加载音乐…')
 const timer=setTimeout(()=>{if(id===serial&&busy){busy=false;reportMusic('请点上方音乐按钮重新播放')}},3000)
 try{
 const ready=setupAudio()
 const playing=audio.play()
 await Promise.all([playing,ready])
 if(id!==serial)return
 busy=false;reportMusic()
 }catch(e){
 if(id!==serial)return
 busy=false;audio.pause()
 reportMusic(e.name==='NotAllowedError'?'请点击音乐按钮允许播放':'音频未能播放，请重试或更换音频')
 }finally{clearTimeout(timer)}
}
function autoMusic(){
 if(syncTune.checked&&!manualPause&&!busy&&(audio.paused||ac?.state!=='running'))startMusic()
}
quickMusic.onclick=()=>{
 if(!audio.paused&&ac?.state==='running'){
 serial++;busy=false;manualPause=true;audio.pause();reportMusic()
 }else{
 if(+volumeLevel.value===0){volumeLevel.value=80;if(vol)vol.gain.value=.8}
 startMusic()
 }
}
function accompany(){
 armed=autoWish.checked&&voices.length>0&&!!phrase.value.trim();if(armed)setupAudio()
 autoMusic()
}
const urls=new Map()
function asset(name){
 if(!urls.has(name)){
 let data=atob(document.getElementById(name).textContent),bytes=new Uint8Array(data.length)
 for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
 urls.set(name,URL.createObjectURL(new Blob([bytes],{type:name.endsWith('.js')?'text/javascript':name.endsWith('.wasm')?'application/wasm':'application/octet-stream'})))
 }
 return urls.get(name)
}
let model,stream,epoch=0,prev=null,pinched=false,stable='',frames=0,miss=0,lastPin=0,loadModel,lastSteer=-Infinity
function tracker(){
 if(!loadModel)loadModel=new Promise((resolve,reject)=>{
 const s=document.createElement('script')
 s.onload=async()=>{try{
 model=new Hands({locateFile:asset})
 model.setOptions({selfieMode:true,maxNumHands:2,modelComplexity:0,minDetectionConfidence:.6,minTrackingConfidence:.55})
 model.onResults(r=>{if(stream)processHands(r)})
 await model.initialize();resolve()
 }catch(e){reject(e)}}
 s.onerror=reject;s.src=asset('hands.js');document.head.append(s)
 })
 return loadModel
}
let trail=[],readyAt=0,hintEnd=0,hintText='',motionHold=0
function clearMotion(delay=0){
 trail=[];prev=null;lastSteer=-Infinity;readyAt=performance.now()+delay
}
function guideHand(text){
 hintText=text;hintEnd=performance.now()+1450
}
function detectSweep(x,y,n,now){
 if(!mode||flight||pinched||n<2||now<readyAt){trail=[];return false}
 const lastPoint=trail.at(-1)
 if(lastPoint&&(now-lastPoint.t>205||Math.hypot(x-lastPoint.x,y-lastPoint.y)>.46))trail=[]
 trail.push({x,y,t:now})
 while(trail.length&&now-trail[0].t>390)trail.shift()
 const sign=swipeMode.value==='reverse'?-1:1
 for(let j=0;j<trail.length-2;j++){
 const a=trail[j],dx=x-a.x,dy=y-a.y,dt=now-a.t
 if(dt<75||Math.abs(dx)<.235||Math.abs(dx)*1000/dt<.88||Math.abs(dx)<Math.abs(dy)*1.85)continue
 let length=0,steps=0
 for(let k=j+1;k<trail.length;k++){
 const d=trail[k].x-trail[k-1].x
 length+=Math.abs(d);if(Math.sign(d)===Math.sign(dx)&&Math.abs(d)>.026)steps++
 }
 if(steps<2||Math.abs(dx)<length*.82)continue
 clearMotion(1100);motionHold=now+520
 if(dx*sign>0){
 if(!phrase.value.trim()){guideHand('暂无藏名');return true}
 if(secret&&focus<0&&veil>.7){scene(1);guideHand('返回星河')}
 else{findName();guideHand('星河藏名 ✦')}
 }else{
 if(!cards.length){guideHand('暂无照片');return true}
 if(secret)scene(1)
 pick.click();guideHand('已抽取照片 · 左手捏合后松开放回')
 }
 return true
 }
 return false
}
function processHands(result,now=performance.now()){
 const hands=result.multiHandLandmarks||[],labels=result.multiHandedness||[]
 let right=false,left=false,status=[]
 for(let i=0;i<hands.length;i++){
 const p=hands[i],d=(a,b)=>Math.hypot((p[a].x-p[b].x)*video.videoWidth,(p[a].y-p[b].y)*video.videoHeight),width=Math.max(1,d(5,17))
 if(labels[i]?.label==='Left'){
 left=true;lastPin=performance.now()
 const ratio=d(4,8)/width
 if(!pinched&&ratio<.36){pinched=true;if(cards.length&&focus<0)pick.click()}
 if(pinched&&ratio>.6){pinched=false;focus=-1}
 status.push(pinched?(cards.length?'左手 · 放大':'暂无照片'):'左手 · 捏合取照')
 }else{
 right=true
 const n=[8,12,16,20].filter(j=>d(j,0)>d(j-2,0)*1.16).length
 const pose=n>=3?'张开':n===0?'握拳':'移动'
 frames=stable===pose?frames+1:1;stable=pose
 if(frames===4&&pose!=='移动'&&mode!==Number(n>=3))scene(Number(n>=3))
 const x=(p[5].x+p[9].x+p[13].x+p[17].x)/4,y=(p[5].y+p[9].y+p[13].y+p[17].y)/4
 const triggered=detectSweep(x,y,n,now)
 if(!triggered&&!flight&&now>=motionHold&&n>0&&focus<0&&!pinched){
 if(!prev||now-prev.t>260){
 prev={x,y,t:now,ax:x,ay:y}
 }else{
 const step=Math.hypot(x-prev.x,y-prev.y)
 const speed=step*1000/Math.max(1,now-prev.t)
 const dx=x-prev.ax,dy=y-prev.ay,amount=Math.hypot(dx,dy)
 const moving=now-lastSteer<145
 const minimum=secret&&Math.abs(delta(rot-target))<.03?.025:moving?.005:.014
 if(step>=.2||speed>=.87){
 prev={x,y,t:now,ax:x,ay:y}
 }else if(amount>=minimum){
 manual();lastSteer=now
 rot-=dx*4;tilt=clamp(tilt+dy*1.5,-.65,.65)
 prev={x,y,t:now,ax:x,ay:y}
 }else{
 prev.x=x;prev.y=y;prev.t=now
 }
 }
 }else prev=null
 status.push(flight?'名字正在显现':mode&&n>=2?(swipeMode.value==='reverse'?'← 名字　照片 →':'← 照片　名字 →'):'右手 · '+pose)
 }
 }
 if(!right){lastSteer=-Infinity;prev=null;frames=0;trail=[]}
 if(!left&&pinched&&performance.now()-lastPin>650){pinched=false;focus=-1}
 feedback.textContent=performance.now()<hintEnd?hintText:status.join('　')||'请将手掌放入画面'
}
function stopCam(msg='摄像头已关闭'){
 clearMotion();hintEnd=0;epoch++;stream?.getTracks().forEach(t=>t.stop());video.srcObject=null;stream=null
 preview.hidden=true;cam.textContent='开启摄像头手势';note.textContent=msg;guidance.textContent=msg
 prev=null;frames=0;lastSteer=-Infinity;if(pinched)focus=-1;pinched=false
}
cam.onclick=async()=>{
 if(cam.textContent!=='开启摄像头手势'){stopCam();return}
 const id=++epoch;autoMusic();if(!ac)setupAudio().catch(()=>{})
 if(!navigator.mediaDevices?.getUserMedia){guidance.textContent='请下载后用桌面 Chrome 打开，或通过 HTTPS 访问。';return}
 try{
 cam.textContent='取消开启';note.textContent='请允许摄像头权限'
 const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false})
 if(id!==epoch){s.getTracks().forEach(t=>t.stop());return}
 stream=s;video.srcObject=s;preview.hidden=false;feedback.textContent='加载本地识别模型…';note.textContent='正在启动手势识别'
 s.getVideoTracks()[0].onended=()=>{if(id===epoch)stopCam('摄像头已断开')}
 await video.play();await tracker();if(id!==epoch)return
 cam.textContent='关闭摄像头';note.textContent='画面仅在本机分析，不录入短片。'
 async function step(){
 if(id!==epoch)return
 try{if(video.readyState>=2)await model.send({image:video});if(id===epoch)setTimeout(step,30)}
 catch(e){console.error(e);if(id===epoch)stopCam('识别失败，请检查浏览器硬件加速并刷新。')}
 }
 step()
 }catch(e){console.error(e);if(id===epoch)stopCam(({NotAllowedError:'摄像头权限未获允许，请在浏览器设置中允许。',NotFoundError:'没有找到摄像头。',NotReadableError:'摄像头被占用或不可用。'})[e.name]||'模型未能启动，请使用支持 WebGL 的桌面 Chrome 重试。')}
}
off.onclick=()=>stopCam()
addEventListener('pagehide',()=>stopCam())
window.giftReady=true;
async function openGift(){
 const readPhoto=async data=>{const img=new Image();img.src=data;await img.decode();return img}
 try{
 if(cfg.bg){bgImage=await readPhoto(cfg.bg);paintPlate()}
 for(const url of cfg.photos)cards.push({img:await readPhoto(url),i:cards.length})
 if(cfg.sounds.length){
 const dec=new OfflineAudioContext(1,1,44100)
 for(const data of cfg.sounds){
 const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0))
 voices.push({buf:await dec.decodeAudioData(bytes.buffer)})
 }
 }
 pick.hidden=!cards.length;reveal.hidden=!cfg.name
 guidance.textContent=cfg.name?'双击换景 · 再双击揭晓祝福':'双击换景 · 拖动旋转'
 }catch{guidance.textContent='部分素材未能打开，请用 Chrome 重试'}
}
openGift()

