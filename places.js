import {cairoPlaces} from './cairo-map.js'
import {rioPlaces} from './rio-map.js'

// Race metres to the centre, half-length, lateral shift, half-length of plateau.
export const places = [["santorini","Santorini Blue",[1320,95,11,27,"Glockenturm","Klippen","Marktloggia"],[3460,112,14,36,"Windmühlenplatz","Taverne","Dorf"]],
 ["vegas","Vegas Jackpot",[2550,95,12,28,"Showbrunnen","Wassershow","Hotellobby"],[3140,116,15,37,"Nachtmarkt","Neonbasar","Taxivorfahrt"]],
 ["jungle","Jungle Escape",[1360,89,10,25,"Riesenbaum","Wurzelbogen","Wasserfall"],[2920,134,16,44,"Pfahldorf","Markthalle","Flussarm"]],
 ["atlantis","Atlantis",[1280,104,13,35,"Poseidontempel","Säulenhalle","Riff"],[2660,120,14,38,"Tauchstation","Korallengarten","Druckschleuse"]],
 ["pirate","Pirate Bay",[2700,108,13,31,"Trockendock","Bootswerft","Kaimarkt"],[3270,125,16,40,"Hafenfort","Ufermauer","Festungstor"]],
 ["factory","Mega Factory",[2610,95,11,29,"Presswerk","Stanzhalle","Außenlager"],[3150,120,15,42,"Versand","Zugrampe","Prüfstand"]],
 ["leipzig","Leipzig Stadtring",[1850,90,11,26,"Markt","Laubengang","Obststände"],[3200,116,14,34,"Musikpavillon","Teich","Lindenallee"]],
 ["medieval","Medieval Madness",[2870,128,15,42,"Wassermühle","Mühlgraben","Sägewerk"],[3560,98,12,32,"Rathausplatz","Laubengang","Turnierplatz"]]]
places.push(rioPlaces,cairoPlaces)
export const plazas={}
for(const [id,,...blocks] of places){
 plazas[id]=[]
 for(const [center,span,width,flat,name,left,right] of blocks){
  plazas[id].push({center,span,width,flat,name,left,right,hint:'↖ '+left.toUpperCase()+'   ·   '+right.toUpperCase()+' ↗'})
 }
}
