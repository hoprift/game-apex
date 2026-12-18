import {createRequire} from 'node:module'
import fs from 'node:fs'
import {resolve} from 'node:path'
const studio=resolve('../agent-threejs-os')
const require=createRequire(studio+'/package.json')
const assets=fs.readFileSync(studio+'/library/Racing-Cairo-Architecture.md','utf8').split('\n').filter(l=>l.startsWith('| Cairo')).map(l=>JSON.parse(fs.readFileSync(studio+'/library/'+l.split('|')[3].trim()+'.1.json','utf8')).asset)
 const bundle=require('esbuild').buildSync({stdin:{contents:"import {preview} from './render.ts';import {ready} from './quality.ts';window.draw=async a=>{await ready;return a.flatMap(item=>['angle'].map((view,i)=>preview(item,view,300,i===2?2:0)))}",resolveDir:studio},write:false,bundle:true})
 const browser=await require('playwright').chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
 try {
 const page=await browser.newPage({viewport:{width:1200,height:600}})
 await page.addScriptTag({content:bundle.outputFiles[0].text})
 await page.evaluate(async a=>{document.body.style='margin:0;background:#c0d0dd;display:grid;grid-template-columns:repeat(4,300px)';for(const src of await window.draw(a)){const i=new Image;i.src=src;document.body.append(i);await i.decode()}},assets)
 await page.screenshot({path:'progress/cairo/buildings.png'})
 } finally {await browser.close()}
