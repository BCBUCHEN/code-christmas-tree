function showWish(amount){
 if(!mode||!secret||amount<.4)return
 if(armed&&amount>.88&&autoWish.checked&&ac?.state==='running')sayWish()
 const h=Math.min(24,W*.046,H*.033)
 g.save();g.translate(W/2,H*.49+Math.min(U*.29,H*.21)+h)
 g.globalAlpha=clamp((amount-.4)/.6,0,1);g.font='500 '+h+'px "Songti SC","Noto Serif CJK SC",serif'
 g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff1bc';g.shadowBlur=9;g.shadowColor='#ffad42'
 ;[...'圣诞节快乐'].forEach((char,i)=>g.fillText(char,(i-2)*h*1.58,0))
 for(const sign of [-1,1]){g.fillRect(sign*4.3*h,-.5,sign*1.3*h,1);g.font=h*.65+'px serif';g.fillText('✦',sign*h*6.25,0)}
 g.restore()
}

let audio=new Audio(),ac,out,recorder,vol,localURL,manualPause=false,serial=0,busy=false
audio.loop=true
