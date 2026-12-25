reveal.onclick=findName
function manual(){
 flight=null;rest=performance.now()+320
}
function guide(ms,dt){
 const recovery=clamp((ms-lastSteer-110)/230,0,1)
 const drift=pts.size?0:dt*(.13-.077*f)*recovery*recovery*(3-2*recovery)
 if(!mode||!secret){rot-=drift;return 0}
 if(flight){
 let v=clamp((ms-flight.time)/flight.duration,0,1),p=v*v*(3-2*v)
 rot=flight.start+flight.turn*p;tilt=flight.pitch*(1-p);zoom=1+(flight.z-1)*(1-p)
 if(v===1)flight=null
 }else if(!pts.size&&ms>rest&&Math.abs(delta(target-rot))<.18){
 rot+=delta(target-rot)*.23;tilt*=.77
 }else if(!pts.size&&ms>rest&&Math.abs(delta(target-rot))>=.18){
 rot-=drift
 }
 return Math.exp(-16*(delta(rot-target)**2+tilt**2))*f
}

