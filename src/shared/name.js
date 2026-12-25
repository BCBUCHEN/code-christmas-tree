const g=c.getContext('2d'),R=Math.random,T=Math.PI*2,S=Math.sin,C=Math.cos,clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
let W,H,D,U,zoom=1,rot=0,tilt=0,mode=0,f=0,focus=-1,last=0,boxes=[],cards=[]
let secret='',stars=[],target=0,flight=null,rest=0,starScale=1
const delta=v=>Math.atan2(S(v),C(v))
function footprint(){
 if(!secret)return
 const el=document.createElement('canvas'),ctx=el.getContext('2d',{willReadFrequently:true})
 el.width=2048;el.height=240
 ctx.font='bold 160px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
 ctx.fillText(secret,16,180,2000)
 const data=ctx.getImageData(0,0,2048,240).data,ink=[]
 let l=2048,r=0,a=240,b=0
 for(let j=0;j<data.length;j+=4)if(data[j+3]>100){
 const x=(j/4)%2048,y=(j/4)>>11
 ink.push(j/4);l=Math.min(l,x);r=Math.max(r,x);a=Math.min(a,y);b=Math.max(b,y)}
 if(!ink.length){secret='';return}
 const scale=Math.min(W*.8/(r-l+1),U*.43/(b-a+1),U*1.55/(r-l+1))/U
 starScale=clamp(Math.sqrt(ink.length)*scale*5,.46,1.1)
 stars=Array.from({length:7600},()=>{
 const v=ink[Math.floor(R()*ink.length)],z=(R()-.5)*2.1,k=(1-z/2.5)*scale
 return [((v%2048)+R()-(l+r+1)/2)*k,((v>>11)+R()-(a+b+1)/2)*k,z]})
}
function applyName(){
 const val=phrase.value.trim()
 if(val!==secret){secret=val;stars=[];footprint()}
 reveal.disabled=!secret
}
function glide(end,duration){
 flight={start:rot,turn:delta(end-rot),pitch:tilt,z:zoom,time:performance.now(),duration}
}
function findName(){
 clearMotion(3550);motionHold=performance.now()+3400
 const before=!!secret;
 applyName();if(!secret)return
 mode=1;tree.className='';sky.className='on'
 if(!before)target=rot-1.24
 quiet();awaitingBurst=true;showStart=-1;accompany()
 focus=-1;glide(target,3000)
 if(innerWidth<=950)hide(true)
}
