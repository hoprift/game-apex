// Sky gradient, ground, road, rail, lighting, branch surface, shade.
const themes={
 cairo:['16528c 358fc4 82cae4 ffdfb8 fff2ca','e2af6b 68606a 175263 ffd061 c78749 724737'],
 rio:['272260 6752a2 e67896 ff995d ffda82','57a44b 514969 143e51 ffc829 e7bb75 146763'],
 leipzig:['2467b5 419bda 87d4fa c6ecff fff1cf','85bb56 50596c 244566 ffc936 ba9868 183854'],
 santorini:['1259b4 1693df 57cffa b5efff fff5ce','d6b386 9f9587 f4efdf 219fff d8ba95 145988'],
 vegas:['060829 151242 392263 76286c f45f86','493454 352344 89254e ffd35e 932a56 281637'],
 jungle:['18656b 409997 9cdba4 d5edab ffe8b3','497644 795842 6c3e24 ffd14e 915d34 163833'],
 atlantis:['47ede9 149db3 076080 042e54 031a3c','286070 225066 133f61 5bffdc 219fb0 08253e'],
 pirate:['125eae 139ace 57e8e5 ffe3a1 ffaf6f','e5bf7d 986540 5a3223 ffca49 e3aa63 392137'],
 factory:['384364 6584a8 9faaba ccd0c1 ffe1aa','727986 485261 31384a ff8e22 85949f 152332'],
 medieval:['463461 926392 db8577 ffd18c ffe8ad','7c994a 856e60 544540 ffce69 b48a48 52213c']
}
export const themesById=Object.fromEntries(Object.entries(themes).map(([id,[sky,row]])=>{
 const [ground,road,rail,light,soil,back]=row.split(' ').map(v=>parseInt(v,16))
 return [id,{sky:sky.split(' ').map(v=>'#'+v),ground,road,rail,light,soil,back}]
}))
export const hex=n=>'#'+n.toString(16).padStart(6,'0')
