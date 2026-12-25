
// @include shared/name.js
phrase.oninput=()=>{reveal.disabled=!phrase.value.trim()}
phrase.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&!e.isComposing)findName()}
// @include shared/rotation.js
function size(){W=innerWidth-(innerWidth>950&&!panel.hidden?274:0);document.body.style.setProperty("--stage",W+"px");c.style.width=W+"px";c.style.height=innerHeight+"px";H=innerHeight;D=Math.min(devicePixelRatio,1.6);c.width=W*D;c.height=H*D;g.setTransform(D,0,0,D,0,0);U=Math.min(H*.625,W*.98);if(secret)footprint();if(backFile.dataset.loaded)paintPlate()}
onresize=size;size()
function hide(b){if(b===panel.hidden){toggle.textContent=b?"控制面板":"隐藏面板";return}panel.hidden=b;toggle.textContent=b?'控制面板':'隐藏面板';size()}
hide(innerWidth<=950);toggle.onclick=()=>hide(!panel.hidden)
// @include shared/scene.js
cancel.onclick=()=>focus=-1
onkeydown=e=>{if(e.key.toLowerCase()==='h')toggle.click();if(e.key==='Escape')focus=-1}
// @include shared/particles.js
backFile.onchange=async()=>{
 const file=backFile.files[0];if(!file)return
 backFile.value=''
 try{
 let photo=await createImageBitmap(file)
 bgImage?.close();bgImage=photo;backFile.dataset.loaded="1";paintPlate();fadeIn=0
 configure.hidden=false;backInfo.textContent='背景已添加 · 名字出现时淡入'
 }catch{backInfo.textContent='图片无法读取，请换用 JPG 或 PNG。'}
}
softness.oninput=paintPlate
removeBack.onclick=()=>{bgImage?.close();bgImage=plate=null;configure.hidden=true;backInfo.textContent='独立于回忆相册，仅在本机显示。'}
// @include shared/render.js
files.onchange=async()=>{let list=[...files.files],next=[];for(let file of list){try{let src=await createImageBitmap(file),img=document.createElement('canvas'),k=Math.min(1,1400/Math.max(src.width,src.height));img.width=Math.max(1,src.width*k);img.height=Math.max(1,src.height*k);img.getContext('2d').drawImage(src,0,0,img.width,img.height);src.close();next.push({img,i:next.length})}catch{}}
if(next.length){cards=next;pick.disabled=cancel.disabled=false;focus=-1;count.textContent='回忆相册　·　'+cards.length+' 张';if(innerWidth<=950)hide(true)}tip.textContent=next.length===list.length?'照片仅在本机显示，刷新后重置。':'部分图片无法读取，请尝试 JPG 或 PNG。'}
let armed=false,duck,voices=[],unmuteTimer,started=0
function restoreLevel(){
 if(duck)duck.gain.setTargetAtTime(1,ac.currentTime,.25)
 listen.textContent='▷ 试听祝福';started=0
}
function quiet(){
 armed=false;clearTimeout(unmuteTimer)
 for(const s of voices){try{s.node?.stop()}catch{}}
 restoreLevel()
}
autoWish.onchange=()=>{if(!autoWish.checked)quiet()}
let samples=[],job=0
async function loadFriends(buffers,embedded=false){
 const id=++job
 try{
 if(buffers.length>3)throw Error()
 const decoder=new OfflineAudioContext(1,1,44100)
 const list=await Promise.all(buffers.map(async bytes=>({buf:await decoder.decodeAudioData(bytes.slice(0))})))
 if(id!==job)return
 quiet();samples=buffers;voices=list;listen.disabled=false;autoWish.checked=true
 resetWish.hidden=embedded;voiceNote.textContent=embedded?'轻快合声 · 圣诞节快乐！':('已载入 '+voices.length+' 条录音，揭晓时一起播放')
 }catch{voiceNote.textContent=buffers.length>3?'最多选择三条录音':'请换用 MP3 或 WAV 录音'}
}
wishFiles.onchange=async()=>{
 const selections=[...wishFiles.files];if(!selections.length)return
 wishFiles.value=''
 if(selections.length>3){voiceNote.textContent='最多选择三条录音';return}
 try{await loadFriends(await Promise.all(selections.map(f=>f.arrayBuffer())))}catch{voiceNote.textContent='未能读取录音'}
}
function pack(bytes){
 const a=new Uint8Array(bytes);let encoded=''
 for(let i=0;i<a.length;i+=24576)encoded+=btoa(String.fromCharCode(...a.subarray(i,i+24576)))
 return encoded
}
const savedTracks=JSON.parse(document.getElementById('voicesData').textContent)
resetWish.onclick=()=>loadFriends(savedTracks.map(data=>Uint8Array.from(atob(data),ch=>ch.charCodeAt(0)).buffer),true)
resetWish.onclick()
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
 started=1;listen.textContent='■ 停止试听'
 unmuteTimer=setTimeout(restoreLevel,duration*1000+100)
}
listen.onclick=()=>started?quiet():sayWish()
// @include shared/greeting.js
const theme='data:audio/mpeg;base64,'+document.getElementById('score').textContent.trim()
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
volumeLevel.oninput=()=>{if(vol)vol.gain.setTargetAtTime(volumeLevel.value/100,ac.currentTime,.03)}
function selectSong(file){
 serial++;busy=false;manualPause=false;audio.pause();if(localURL)URL.revokeObjectURL(localURL)
 localURL=file?URL.createObjectURL(file):null
 audio.src=localURL||theme
 trackTitle.textContent=file?file.name:'冬夜来信 · 圣诞器乐'
 original.hidden=!file
 reportMusic()
}
song.onchange=()=>{if(song.files.length)selectSong(song.files[0]);song.value=''}
original.onclick=()=>selectSong(null)
function reportMusic(message){
 const active=!audio.paused&&ac?.state==='running'
 const label=active?'Ⅱ 暂停音乐':localURL?'▶ 播放所选音乐':'▶ 播放圣诞音乐'
 play.textContent=label
 quickMusic.textContent=active?'Ⅱ 暂停音乐':busy?'♫ 加载中':'♫ 播放音乐'
 quickMusic.classList.toggle('on',!!active)
 musicInfo.textContent=message||(volumeLevel.value==='0'?'音量为零，请调高音量':active?'播放中 · '+Math.floor(audio.currentTime)+' 秒 · 音量 '+volumeLevel.value+'%':manualPause?'已暂停，点击继续播放':'点击播放音乐')
}
audio.ontimeupdate=()=>{if(!busy&&!audio.paused&&ac?.state==='running')reportMusic()}
volumeLevel.addEventListener('input',()=>reportMusic())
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
syncTune.onchange=()=>{if(syncTune.checked){manualPause=false;autoMusic()}}
quickMusic.onclick=play.onclick=()=>{
 if(!audio.paused&&ac?.state==='running'){
 serial++;busy=false;manualPause=true;audio.pause();reportMusic()
 }else{
 if(+volumeLevel.value===0){volumeLevel.value=80;volumeLevel.dispatchEvent(new Event('input'))}
 startMusic()
 }
}
function accompany(){
 armed=autoWish.checked&&voices.length>0&&!!phrase.value.trim();if(armed)setupAudio()
 autoMusic()
}
rec.onclick=()=>{if(recorder?.state==='recording'){recorder.stop();return}try{setupAudio();let stream=c.captureStream(30),parts=[];if(out)stream.addTrack(out.stream.getAudioTracks()[0]);recorder=new MediaRecorder(stream);recorder.ondataavailable=e=>parts.push(e.data);recorder.onstop=()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(parts,{type:recorder.mimeType}));a.download='Winter.'+(recorder.mimeType.includes('mp4')?'mp4':'webm');a.click();stream.getVideoTracks()[0].stop();setTimeout(()=>URL.revokeObjectURL(a.href),60000);rec.textContent='●　录制短片'};recorder.start();rec.textContent='■　停止并下载'}catch{rec.textContent='当前浏览器不支持录制'}}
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
 if(!phrase.value.trim()){guideHand('请先填写名字');return true}
 if(secret&&focus<0&&veil>.7){scene(1);guideHand('返回星河')}
 else{findName();guideHand('星河藏名 ✦')}
 }else{
 if(!cards.length){guideHand('请先添加回忆照片');return true}
 if(secret)scene(1)
 pick.click();guideHand('已抽取照片 · 左手捏合后松开放回')
 }
 return true
 }
 return false
}
function updateDirections(){
 const reverse=swipeMode.value==='reverse'
 moves.textContent='手停时自动旋转，右手慢移跟随，张开进入星河，握拳回树。星河中向'+(reverse?'左':'右')+'快挥显名，再挥返回；向'+(reverse?'右':'左')+'快挥抽照片。左手捏合查看，松开放回。'
}
swipeMode.onchange=()=>{updateDirections();clearMotion()}
updateDirections()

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
 status.push(pinched?(cards.length?'左手 · 放大':'请先添加照片'):'左手 · 捏合取照')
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
 preview.hidden=true;cam.textContent='开启摄像头手势';note.textContent=msg
 prev=null;frames=0;lastSteer=-Infinity;if(pinched)focus=-1;pinched=false
}
cam.onclick=async()=>{
 if(cam.textContent!=='开启摄像头手势'){stopCam();return}
 const id=++epoch;autoMusic();if(!ac)setupAudio().catch(()=>{})
 if(!navigator.mediaDevices?.getUserMedia){note.textContent='请下载后用桌面 Chrome 打开，或通过 HTTPS 访问。';return}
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
let pendingAssets=0
for(const field of [files,backFile,wishFiles,song]){
 const read=field.onchange
 field.onchange=async function(e){
 pendingAssets++;makeGift.disabled=true
 try{await read.call(field,e)}finally{pendingAssets--;makeGift.disabled=!!pendingAssets}
 }
}
function picture(src){
 const el=document.createElement('canvas'),k=Math.min(1,2560/Math.max(src.width,src.height))
 el.width=Math.max(1,Math.round(src.width*k));el.height=Math.max(1,Math.round(src.height*k))
 el.getContext('2d').drawImage(src,0,0,el.width,el.height)
 return el.toDataURL('image/webp',.94)
}
makeGift.onclick=async()=>{
 if(pendingAssets)return
 panel.inert=true;makeGift.disabled=true
 giftStatus.textContent='正在打包，请稍候…'
 try{
 await new Promise(r=>setTimeout(r,45))
 const cfg={name:phrase.value.trim(),volume:+volumeLevel.value,sync:syncTune.checked,wish:autoWish.checked,swipe:swipeMode.value,blur:+softness.value,light:+lightness.value,
 bg:bgImage?picture(bgImage):null,photos:cards.map(item=>picture(item.img)),sounds:samples.length?samples.map(pack):savedTracks,track:theme}
 if(localURL){
 const res=await fetch(localURL)
 if(!res.ok)throw Error()
 const blob=await res.blob()
 cfg.track='data:'+(blob.type||'audio/mpeg')+';base64,'+pack(await blob.arrayBuffer())
 }
 const template=new TextDecoder().decode(Uint8Array.from(atob(document.getElementById('viewerTemplate').textContent),x=>x.charCodeAt(0)))
 const [top,bottom]=template.split('@@PAYLOAD@@')
 const parts=[top,JSON.stringify(cfg).replaceAll('<','\\u003c'),bottom]
 for(const lib of document.querySelectorAll('script[type="application/octet-stream"]'))parts.push(lib.outerHTML)
 parts.push('</html>')
 const result=new Blob(parts,{type:'text/html;charset=utf-8'})
 const link=document.createElement('a')
 link.href=URL.createObjectURL(result);link.download='Christmas_Gift.html';link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),120000)
 giftStatus.textContent='已生成观看版 · '+(result.size/1048576).toFixed(1)+' MB · 请查看浏览器下载'
 }catch(e){giftStatus.textContent='导出失败，请检查素材能否播放或减少图片后重试。';console.error(e)}
 finally{panel.inert=false;makeGift.disabled=false}
}

