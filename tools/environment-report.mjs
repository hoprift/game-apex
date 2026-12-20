import {readFileSync,writeFileSync} from 'node:fs'
const root=new URL('../progress/environment/',import.meta.url)
const tracks={sole:'Monte Sole',rio:'Rio de Janeiro',alpine:'Glacier Pass',dubai:'Dubai Sunset'}
const read=(dir,id)=>JSON.parse(readFileSync(new URL(dir+'/'+id+'.json',root)))
const num=n=>n.toLocaleString('de-DE',{minimumFractionDigits:1,maximumFractionDigits:1})
const item=(id,title)=>{
 const before=read('before',id),after=read('after',id)
 const link=(dir,label)=>`<a href="${dir}/${id}.json">${label} · ${num(read(dir,id).median)} ms</a>`
 const high=['sole','dubai'].includes(id)
 return `<section><h2>${title}</h2>
 <div class="stats">${link('before','Vorher')} → ${link('after','Nachher')} <b>${num(100*(after.median/before.median-1))} % mehr Zeit</b></div>
 <div class="compare"><img src="after/${id}.jpg" alt="Neue Beleuchtung"><img class="old" src="before/${id}.jpg" alt="Bisherige Beleuchtung"><i></i>
 <input aria-label="Anteil des vorherigen Bildes für ${title}" type="range" min="0" max="100" value="50" oninput="this.parentNode.style.setProperty('--split',this.value+'%')"></div>
 <div class="legend"><a href="before/${id}.jpg">Vorher</a><span>Regler verschieben</span><a href="after/${id}.jpg">Nachher</a></div>
 <p>Zeichenaufrufe ${before.calls} → ${after.calls} · Dreiecke ${before.triangles.toLocaleString('de-DE')} → ${after.triangles.toLocaleString('de-DE')}</p>
 ${high?`<details><summary>Zusatzaufnahme auf High</summary><img src="high/${id}.jpg" alt="${title} auf High">${link('high','High')}</details>`:''}</section>`
}
writeFileSync(new URL('index.html',root),`<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Apex Rush · Grafikvergleich</title>
<style>
*{box-sizing:border-box}body{background:#10141e;color:#edf2fa;font:16px/1.5 system-ui;margin:auto;padding:4vw;max-width:1080px}
h1,h2{line-height:1.05;letter-spacing:-.04em;margin:12px 0}h1{font-size:clamp(35px,6vw,65px)}h2{font-size:32px}
a,summary,header{color:#70edda}header{font-weight:750;letter-spacing:.16em}a{text-underline-offset:4px}p{color:#c4cbd9;max-width:80ch}
section{margin:40px 0;border-top:1px solid #3b4454;padding-top:20px}.stats{margin:14px 0}b{color:#ffc681;margin-left:12px}
.compare{position:relative;--split:50%}img{display:block;width:100%}.old,.compare input,i{position:absolute;inset:0}.old{clip-path:inset(0 calc(100% - var(--split)) 0 0)}
i{left:var(--split);width:2px;background:white;box-shadow:0 0 5px #000}.compare input{width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize}
.compare:focus-within{outline:2px solid #70edda}.legend{display:flex;justify-content:space-between;margin-top:8px;font-size:14px}summary{cursor:pointer}details img{margin:12px 0}
</style>
<header>APEX RUSH / KERN 0.38</header><h1>Vier Strecken im Vergleich</h1>
<p>Medium · 960 × 540 · Edge mit SwiftShader. Die Bilder zeigen die neuen Umgebungsprofile und die Materialänderungen an den vorhandenen Modellen. Die Modellgeometrie ist unverändert.</p>
<p>Gemessen im Spiel bei 56 m und 115 km/h. Nach vier Aufwärmbildern folgt der Median aus elf Renderzeiten einschließlich synchronem Auslesen eines Pixels. Die Werte gelten für den Software-Renderer. Verkehr, Publikum und Kamerabewegung können leicht variieren. Die Messung erfasst keine vollständige Runde.</p>
<a href="models.csv">856 Forma-IDs mit Revision und Dreieckszahlen je Detailstufe</a>
${Object.entries(tracks).map(([id,title])=>item(id,title)).join('')}
</html>`)
