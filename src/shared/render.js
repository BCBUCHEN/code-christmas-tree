function mood(t,dt,clarity){
 const amount=secret&&mode?Math.pow(clarity,.45):0
 veil+=(amount-veil)*(1-Math.exp(-dt*3.5))
 spin-=dt*veil*.098
 fadeIn=Math.min(1,fadeIn+dt*.85)
 let amp=0
 if(meter&&!audio.paused){meter.getByteFrequencyData(bins);for(let i=1;i<18;i++)amp+=bins[i]/4335}
 power+=(amp-power)*.18
 if(plate&&veil>.001){
 const w=W*1.07,h=H*1.07
 g.globalAlpha=veil*fadeIn*(+lightness.value/100)
 g.drawImage(plate,(W-w)/2+W*.019*S(t*.14),(H-h)/2+H*.013*C(t*.12),w,h)
 const shade=g.createRadialGradient(W/2,H*.49,0,W/2,H*.49,Math.max(W,H)*.68)
 shade.addColorStop(0,'#030310bb');shade.addColorStop(.5,'#0b04122a');shade.addColorStop(1,'#000e')
 g.globalAlpha=veil;g.fillStyle=shade;g.fillRect(0,0,W,H)
 }
 if(veil>.01){
 g.save();g.translate(W/2,H*.49);g.scale(1,.54)
 const r=Math.min(W*.58,H*.72),shine=g.createRadialGradient(0,0,0,0,0,r)
 shine.addColorStop(0,'#ed981c38');shine.addColorStop(1,'#c6570000')
 g.globalAlpha=veil*(.45+.18*S(t*1.7)+power*.55);g.fillStyle=shine;g.fillRect(-r,-r,r*2,r*2);g.restore()
 }
 g.globalAlpha=1
}

let showStart=-1,awaitingBurst=false
const shells=[[0,.22,.345,.255,0],[.42,.78,.32,.24,1],[1.05,.35,.245,.17,2],[1.55,.87,.58,.16,0],[1.87,.115,.61,.14,1],[2.28,.655,.255,.19,0]]
const sparks=shells.map(()=>Array.from({length:132},(_,i)=>{
 const az=i*2.4+R()*.13,u=R()*2-1,r=Math.sqrt(1-u*u)*(.69+.35*R())
 return [C(az)*r,S(az)*r,1.15+.93*R(),R(),u]
}))
function fireworks(ms,clarity){
 if(!mode||!secret){showStart=-1;return}
 if(awaitingBurst&&clarity>.91){
 showStart=ms;awaitingBurst=false
 }
 if(showStart<0||ms-showStart>4850||clarity<.06)return
 g.save();g.globalCompositeOperation='lighter'
 const unit=Math.min(W*.88,H),colors=[['#ffd066','#fff6d0','#ff993c'],['#ff6d75','#ffe6b4','#ffaf63'],['#95deff','#fafaff','#ffc95c']]
 shells.forEach(([delay,px,py,r,hue],idx)=>{
 const age=(ms-showStart)/1000-delay
 if(age<0||age>2.15)return
 const x=px*W,y=py*H,rad=r*unit
 g.globalAlpha=.86*clarity*Math.exp(-age*6)
 g.drawImage(glows[2],x-rad*.56,y-rad*.56,rad*1.12,rad*1.12)
 const distance=1-Math.exp(-age*2.7),fall=age*age*.123
 for(const [a,b,life,noise,z] of sparks[idx]){
 if(age>=life)continue
 const X=x+rad*a*distance,Y=y+rad*(b*distance+fall)
 const mask=clamp((Math.max(Math.abs(X-W/2)/(Math.min(W*.39,U*.81)),Math.abs(Y-H*.49)/(U*.21))-.65)*1.7,.07,1)
 const alpha=clarity*mask*(1-age/life)**.62*(.87+.13*S(age*31+noise*50))
 if(alpha<.02)continue
 g.strokeStyle=colors[hue][Math.floor(noise*3)]
 g.lineWidth=Math.max(1.05,unit*.00235)*(1+.3*z)
 let lastX=X,lastY=Y
 for(let j=1;j<=3;j++){
 const past=Math.max(0,age-j*(.039+.051*noise)),d=1-Math.exp(-past*2.7)
 const tx=x+rad*a*d,ty=y+rad*(b*d+.123*past*past)
 g.globalAlpha=alpha*(1.28-j*.32)
 g.beginPath();g.moveTo(lastX,lastY);g.lineTo(tx,ty);g.stroke()
 lastX=tx;lastY=ty
 }
 g.globalAlpha=alpha
 const s=unit*(.009+noise*.01)
 g.drawImage(glows[noise>.5?3:2],X-s/2,Y-s/2,s,s)
 }
 })
 g.restore()
}

function draw(ms){
let dt=Math.min(.05,(ms-last)/1000);last=ms;let t=ms*.001;const clarity=guide(ms,dt),ca=C(target),sa=S(target);f+=(mode-f)*(1-Math.exp(-dt*2.8))
let X=W/2,Y=H*.49,L=U*zoom,A=C(rot),B=S(rot),J=C(tilt),K=S(tilt)
g.fillStyle='#010102';g.fillRect(0,0,W,H);mood(t,dt,clarity);g.globalAlpha=1-f
let bg=g.createRadialGradient(X,Y,0,X,Y,U*.73);bg.addColorStop(0,'#07352e');bg.addColorStop(1,'#010507');g.fillStyle=bg;g.fillRect(0,0,W,H)
g.globalAlpha=1;g.fillStyle='#e5faff';for(let [x,y,v] of flakes){g.globalAlpha=(.25+.65*v)*(1-.53*f);g.beginPath();g.arc(x*W+12*S(t+x*60),(y+t*(.01+.045*v))%1*H,.4+v*v*1.85,0,T);g.fill()}
g.globalCompositeOperation='lighter'
const cosBg=C(spin*f),sinBg=S(spin*f)
fireworks(ms,clarity)
const spread=Math.max(.96,Math.max(W,H)/U*.415),lens=clamp(Math.sqrt(W*H)/1190,.68,1.42)
const nearName=secret?Math.exp(-4*(delta(rot-target)**2+tilt**2)):0
const align=nearName*nearName*(3-2*nearName)
const lit=clamp((f-.23)*1.6,0,1)
for(let i=0;i<dots.length;i++){
 const p=dots[i],v=secret&&stars[i],mix=v?align:0
 let x=p[0]*(1-f)+f*((p[3]*cosBg-p[5]*sinBg)*(1-mix)+(v?v[0]*ca+v[2]*sa:0)*mix),
 y=p[1]*(1-f)+f*(p[4]*(1-mix)+(v?v[1]:0)*mix),
 z=p[2]*(1-f)+f*((p[5]*cosBg+p[3]*sinBg)*(1-mix)+(v?v[2]*ca-v[0]*sa:0)*mix)
 let q=z*A+x*B,depth=q*J+y*K,k=2.5/(2.5-depth),dist=L*k*(1+(spread-1)*f*(1-mix)),u=X+(x*A-z*B)*dist,screenY=Y+(y*J-q*K)*dist
 if(u< -55||u>W+55||screenY< -55||screenY>H+55)continue
 let close=Math.max(0,k-1.22),blur=close>.46||p[10]>.92
 let s=p[7]*k*Math.max(3,L*.0115)*(1-lit)+lit*lens*Math.min(W<650?56:89,p[9]*(.54+.76*k)+close**2*(W<650?2.4:5.3))
 const pulse=S(t*(1.2+p[10])+i)
 let alpha=(.65+.31*pulse)*(q<0?.52:1)*(1-lit)+lit*(.79+.17*pulse)*(blur?.78:1)
 let sprite=lit<.5?glows[p[6]]:lamps[p[8]][+blur]
 if(v&&clarity>.035){
 const h=clamp(clarity*1.35,0,1)
 s=s*(1-h)+h*starScale*Math.max(4,L*.014)*(.58+.2*(i%5))
 if(h>.48)sprite=glows[i%3===0?3:2]
 alpha=alpha*(1-h)+h*(.58+.28*pulse)
 }else if(clarity>.01){
 const fade=clamp(1.6-Math.hypot((u-X)/(W*.48),(screenY-Y)/(U*.38)),0,1)
 alpha*=1-.84*clarity*fade
 }
 if(veil>.001){
 const sweep=Math.exp(-(((u/W-((t*.16)%1.6-.3))/.068)**2))
 if(v){s*=1+veil*(.16*sweep+.065*power);alpha+=veil*(.20*sweep+.07*power)}
 else{s*=1+veil*power*.2;alpha+=veil*power*.085}
 }
 g.globalAlpha=Math.min(1,alpha);g.drawImage(sprite,u-s/2,screenY-s/2,s,s)
}
if(f>.01){
 const radius=Math.min(H*.026,W*.029)
 g.save();g.translate(X,W<650?Math.min(H*.20,W*.16+H*.035+32):H*.163);g.globalAlpha=f*.9
 g.drawImage(glows[2],-radius*2,-radius*2,radius*4,radius*4)
 g.rotate(t*.22);g.strokeStyle='#ffda80';g.lineWidth=1.2;g.beginPath();g.arc(0,0,radius,0,T);g.stroke()
 g.beginPath();for(let j=0;j<8;j++){let d=radius*(j%2?.38:1.03);g.lineTo(S(j*T/8)*d,-C(j*T/8)*d)}g.fillStyle='#ffdf84';g.fill();g.restore()
}
g.globalAlpha=1-f;g.save();g.translate(X,Y-.515*L*J);g.drawImage(glows[2],-L*.13,-L*.13,L*.26,L*.26);g.beginPath();for(let i=0;i<10;i++){let a=i*T/10,r=L*(i%2?.021:.053);g.lineTo(S(a)*r,-C(a)*r)}g.fillStyle='#ffe5a0';g.fill();g.restore()
g.globalAlpha=1;g.globalCompositeOperation='source-over'
showWish(veil);boxes=clarity>.9?[]:cards.map(({img},i)=>{let h=.23+.75*(i+.5)/cards.length,a=rot+i*2.4,r=.49*h+f*.31,z=S(a)*r,y=(h-.47)*(1+.35*f),k=2.5/(2.5-z*J-y*K),w=L*.095*k*Math.min(1,img?img.width/img.height:1);return {i,x:X+C(a)*r*L*k,y:Y+(y*J-z*K)*L*k,w,z:z*J+y*K,a:.13*C(a),h:w*(img?img.height/img.width:1)}}).sort((a,b)=>a.z-b.z)
for(let b of boxes){if(b.i===focus)continue;g.globalAlpha=(b.z<0?.5:1)*(1-clarity);photo(cards[b.i],b.x,b.y,b.w,b.a)}
g.globalAlpha=1
if(focus>=0){g.fillStyle='#0009';g.fillRect(0,0,W,H);let card=cards[focus],ratio=card.img?card.img.height/card.img.width:1;photo(card,X,Y,Math.min(W*.72,H*.61/(ratio+.26),W>950?W*.43:W),-.025)}
requestAnimationFrame(draw)}
requestAnimationFrame(draw)
let pts=new Map(),dist=()=>Math.hypot(...[0,1].map(i=>[...pts.values()][0][i]-[...pts.values()][1][i])),moved=false,tap=0
c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);moved=pts.size>1}
c.onpointermove=e=>{let p=pts.get(e.pointerId);if(!p)return;let dx=e.clientX-p[0],dy=e.clientY-p[1],d=pts.size===2?dist():0;if(!moved&&Math.hypot(dx,dy)<4)return;manual();moved=true;pts.set(e.pointerId,[e.clientX,e.clientY]);if(d)zoom=clamp(zoom*dist()/d,.45,3);else{rot-=dx*.009;tilt=clamp(tilt+dy*.005,-1,1)}}
c.onpointercancel=e=>pts.delete(e.pointerId)
let tapPoint=null
function cycle(){
 if(!mode)scene(1)
 else if(!secret&&phrase.value.trim())findName()
 else scene(0)
}
c.onpointerup=e=>{
 pts.delete(e.pointerId)
 if(moved){tapPoint=null;return}
 if(focus>=0){focus=-1;tapPoint=null;return}
 let b=[...boxes].reverse().find(b=>Math.abs(e.clientX-b.x)<b.w*.61&&Math.abs(e.clientY-b.y)<b.h*.52+b.w*.15)
 if(b){focus=b.i;tapPoint=null;return}
 const now=performance.now()
 if(tapPoint&&now-tapPoint.t<405&&Math.hypot(e.clientX-tapPoint.x,e.clientY-tapPoint.y)<36){tapPoint=null;cycle()}
 else tapPoint={x:e.clientX,y:e.clientY,t:now}
}
c.onwheel=e=>zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.45,3)
