full.onclick=async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{full.textContent='不支持全屏'}}
function scene(m){
 awaitingBurst=false;showStart=-1
 clearMotion(650);motionHold=performance.now()+400
 quiet()
 flight=null
 if(secret){tilt=0;zoom=1}
 secret='';stars=[];veil=0
 if(m)autoMusic()
 mode=m;tree.className=m?'':'on';sky.className=m?'on':'';focus=-1;if(innerWidth<=950)hide(true)}
tree.onclick=()=>scene(0);sky.onclick=()=>scene(1)
pick.onclick=()=>{if(!cards.length)return;focus=(focus+1+Math.floor(R()*Math.max(cards.length-1,1)))%cards.length;if(innerWidth<=950)hide(true)}
