const glows=['#13aa74','#58ffb2','#ffb535','#fff3ba','#de3924','#a3daff'].map(color=>{
let el=document.createElement('canvas');el.width=el.height=48;let ctx=el.getContext('2d'),gr=ctx.createRadialGradient(24,24,0,24,24,24)
;['#fff',color,color+'48',color+'00'].forEach((v,i)=>gr.addColorStop([0,.16,.36,1][i],v));ctx.fillStyle=gr;ctx.fillRect(0,0,48,48);return el})
let dots=Array.from({length:14500},(_,i)=>{
let h=Math.sqrt(R()),band=i<2100,a=band?h*36+R()*.48:R()*T,r=band?.39*h+.009:.45*h*(.54+.46*Math.sqrt(R()))*(.89+.11*S(43*h)),d=Math.sqrt(R())*1.28,b=d*4+i%4*T/4+R()*.44
return [r*C(a),h-.47,r*S(a),d*C(b),d*S(b)*.56+(R()-.5)*.23,d*S(b)*.75,band?2+i%2:R()<.65?0:R()<.54?1:2+i%2,(band?1.2:.55)+R()**5*2.9]})
let flakes=Array.from({length:660},()=>[R(),R(),R()])
function photo(card,x,y,w,angle){
let {img,i,name}=card,h=w*(img?img.height/img.width:1),m=w*.064
g.save();g.translate(x,y);g.rotate(angle);g.fillStyle='#f9f1dd';g.shadowColor='#0009';g.shadowBlur=12;g.fillRect(-w/2-m,-h/2-m*2,w+2*m,h+4*m);g.shadowBlur=0
g.translate(-w/2,-h/2-m)
g.drawImage(img,0,0,w,h)
g.textAlign='center';g.font='italic '+w*.095+'px Georgia';g.fillStyle='#70583a';g.fillText('December  ·  '+String(i+1).padStart(2,'0'),w/2,h+2*m);g.restore()
}
const lamps=['#ffcf55','#ffed99','#ff184b','#149aff','#00b95b','#f6f8ff'].map(color=>{
 return [0,1].map(soft=>{
 const e=document.createElement('canvas');e.width=e.height=64
 const ctx=e.getContext('2d'),gr=ctx.createRadialGradient(32,32,0,32,32,32)
 for(const [pos,col] of soft?[[0,color],[.36,color+'ec'],[.6,color+'b0'],[.81,color+'37'],[1,color+'00']]:[[0,'#fff9dc'],[.17,color],[.45,color+'fa'],[.59,color+'90'],[.74,color+'1e'],[1,color+'00']])gr.addColorStop(pos,col)
 ctx.fillStyle=gr;ctx.fillRect(0,0,64,64);return e
 })
})
for(const p of dots){
 const theta=T*R(),h=2*R()-1,r=1.99*Math.pow(R(),.405),a=r*Math.sqrt(1-h*h),tone=R()
 p[3]=C(theta)*a;p[4]=r*h;p[5]=S(theta)*a
 p[8]=tone<.225?0:tone<.34?1:tone<.505?2:tone<.67?3:tone<.784?4:5
 p[9]=1.9+R()*3.6+R()**8*3
 p[10]=R()
}

let bgImage=null,plate=null,spin=0,veil=0,power=0,meter,bins,fadeIn=0
function paintPlate(){
 if(!bgImage){plate=null;return}
 const img=bgImage,buf=document.createElement('canvas'),scale=Math.min(1,1350/Math.max(W,H))
 buf.width=W*scale;buf.height=H*scale
 const ctx=buf.getContext('2d'),blur=+softness.value*scale,pad=blur*3+4
 const k=Math.max((buf.width+pad*2)/img.width,(buf.height+pad*2)/img.height)
 ctx.filter='blur('+blur+'px) saturate(1.16)'
 ctx.drawImage(img,(buf.width-img.width*k)/2,(buf.height-img.height*k)/2,img.width*k,img.height*k)
 plate=buf
}
