const moments={
    chainBreak:['KETTENREAKTION','CHAIN REACTION','#ffab49','M2 5h6v6H2zm8 4h6v6h-6zm7-7h5v5h-5zM4 15h5v6H4zm13 2h5v5h-5z'],
    driftPass:['DRIFT-PASS','DRIFT PASS','#ff70b1','M2 18q3-9 13-9V4l8 7-8 7v-5q-8 0-13 5'],
    lateLead:['FÜHRUNG IM ENDSPURT','LATE LEAD','#ffda64','M2 5l6 4 4-7 4 7 6-4-3 13H5zm3 15h14v2H5z'],
    nearMiss:['KNAPP VORBEI','NEAR MISS','#ffb754','M3 19 10 5h4L7 19zM15 19l4-8h3l-4 8z'],
    slingshot:['WINDSCHATTEN-PASS','SLINGSHOT','#70eaff','M2 12 22 3l-9 19-2-8zm10 0 5-5-8 4z'],
    doublePass:['DOPPELSCHLAG','DOUBLE PASS','#ff659c','M1 4h5l7 8-7 8H1l7-8zm10 0h5l7 8-7 8h-5l7-8z'],
    comeback:['AUFHOLJAGD','COMEBACK','#ffd956','M2 20v-3h4l6-6 3 3 4-6h-4V5h8v8h-3v-2l-5 8-3-3-4 4z'],
    cleanLap:['SAUBERE RUNDE','CLEAN LAP','#5bf7ba','M2 12l3-3 5 5L20 4l3 3-13 13z'],
    photoFinish:['FOTOFINISH','PHOTO FINISH','#ffda64','M2 3h3v18H2zM6 3h5v5H6zm10 0h5v5h-5zM11 8h5v5h-5zM6 13h5v5H6zm10 0h5v5h-5z']
}
export function createMomentView(play){
    const stack=document.createElement('div')
    stack.id='raceMoments'
    stack.setAttribute('role','status')
    document.body.append(stack)
    let serial=0
    function show(key,points){
        const [de,en,color,path]=moments[key]
        const badge=document.createElement('div')
        badge.style.setProperty('--accent',color)
        badge.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'
        const label=document.documentElement.lang==='en'?en:de
        badge.append(label)
        if(points){
            const score=document.createElement('strong')
            score.textContent='+'+points+' PTS'
            badge.append(score)
        }
        if(stack.childElementCount===3)stack.firstChild.remove()
        stack.append(badge)
        badge.onanimationend=()=>badge.remove()
        play(key,label,color)
    }
    return {
        update(c){
            if(!c.moments?.length||c.moments.at(-1).id<=serial)return
            for(const event of c.moments){
                if(event.id<=serial)continue
                serial=event.id
                if(c.time-event.time<1.6)show(event.key,event.points)
            }
        },
        chainBreak(){show('chainBreak')},
        photoFinish(){show('photoFinish')},
        reset(){serial=0;stack.replaceChildren()}
    }
}
