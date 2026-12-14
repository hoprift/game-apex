// Draw in unit-disc coordinates so both sky projections share the same Earth.
export function earth(c,x,y,rx,ry=rx){
 c.save()
 c.translate(x,y);c.scale(rx,ry)
 const halo=c.createRadialGradient(0,0,.98,0,0,1.4)
 halo.addColorStop(0,'#61cfffaa');halo.addColorStop(1,'#398aff00')
 c.fillStyle=halo;c.fillRect(-1.4,-1.4,2.8,2.8)
 c.beginPath();c.arc(0,0,1,0,Math.PI*2);c.clip()
 c.fillStyle='#147ce1';c.fillRect(-1,-1,2,2)
 c.fillStyle='#65bc9a'
 for(const coast of [
  [-1,-.58,-.52,-.88,-.2,-.77,-.32,-.6,-.06,-.57,-.19,-.35,-.43,-.29,-.6,-.04,-.48,.08,-.78,-.08],
  [-.52,.04,-.22,.08,-.12,.2,.08,.28,-.04,.49,-.19,.55,-.33,.89,-.39,.46,-.57,.26],
  [.44,-.3,.77,-.35,.86,-.14,1,.04,.74,.57,.6,.44,.55,.18,.28,.12,.23,-.09],
  [.34,-.38,.54,-.58,.48,-.72,.87,-.71,1,-.27,.63,-.44]
 ]){
  c.beginPath()
  for(let i=0;i<coast.length;i+=2)c.lineTo(coast[i],coast[i+1])
  c.fill()
 }
 c.rotate(-.25)
 for(let i=1;i<=95;i++){
  c.fillStyle=i%4?'#ffffff62':'#ffffffc0'
  c.beginPath();c.ellipse(Math.sin(i*37),Math.cos(i*13),.06+.19*Math.sin(i)**2,.012+.025*Math.cos(i)**2,.17*Math.cos(i),0,7);c.fill()
 }
 const shadow=c.createRadialGradient(-.52,-.6,.38,-.52,-.6,1.64)
 shadow.addColorStop(0,'#adffff25');shadow.addColorStop(.52,'#00265b33');shadow.addColorStop(.91,'#030924f7')
 c.fillStyle=shadow;c.fillRect(-1,-1,2,2)
 c.strokeStyle='#adfaff';c.lineWidth=.035;c.beginPath();c.arc(0,0,1,0,7);c.stroke()
 c.restore()
}
