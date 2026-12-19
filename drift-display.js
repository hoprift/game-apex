const colors=['#ffffff','#49efff','#ffca38','#ff508e']
const labels=['','MINI-TURBO','GOLD-TURBO','SUPER-TURBO']
const boosts={'DRIFT-TURBO 1':1,'DRIFT-TURBO 2':2,'DRIFT-TURBO 3':3,'PERFEKTER DRIFT':3,'BERGDRIFT ×2':3}

export function driftDisplay(){
 let previous,level=0,changed=0,sounded=-1
 const light={color:'',intensity:0}
 return (c,stage,active,reduced)=>{
  if(c!==previous){
   previous=c
   level=0
   sounded=-1
  }
  const ready=stage>=2&&c.precision>.46?3:stage
  const boost=c.turbo>0&&c.boost?boosts[c.turboLabel]||0:0
  if(ready!==level){
   changed=c.time
   level=ready
  }
  const tier=ready||boost
  const pulse=reduced?0:Math.max(0,1-Math.max(0,c.time-changed)/.26)
  light.color=colors[tier]
  light.intensity=Math.min(1,.42+tier*.16+pulse*.36)
  const style=active&&c.time-c.styleAt<.85&&c.styleCue
  if(style&&c.styleAt>sounded){
   sounded=c.styleAt
   c.onCue?.('driftStyle',style)
  }
  const bonus=style==='pass'?'DRIFT PASS  +150 PTS':style==='wall'?'WANDDRIFT  +'+c.wallGain+'%':style==='switch'&&c.switches?'WECHSEL  ×'+(1+c.switches*.5):''
  return {light:active&&tier?light:null,color:light.color,bonus,
   sparks:ready?Math.min(3,ready+Number(pulse>.45)):0,
   label:boost&&c.turboLabel.startsWith('DRIFT-TURBO')?labels[boost]:c.turboLabel,
   boostColor:colors[boost]&&boost?colors[boost]:'#29ffbb'}
 }
}
