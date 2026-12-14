"""Standalone auditions. Run from the project root with numpy, scipy and soundfile."""
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt
import soundfile as sf
from math import pi
import base64

out=Path(__file__).parent
rng=np.random.default_rng(413)
sr=32000
tau=pi*2
clips=[]
def clock(d):return np.arange(round(d*sr))/sr
def start(name,d):
 global audio,title,t
 t=clock(d)
 title=name
 audio=np.zeros((len(t),2))
def put(at,x,g=1,pan=0):
 i=round(at*sr)
 n=min(len(audio)-i,len(x))
 if n<=0:return
 f=np.minimum(1,np.minimum(np.arange(n)/65,np.arange(n)[::-1]/230))
 audio[i:i+n]+=np.outer(x[:n]*f*g,np.sqrt([1-np.asarray(pan),1+np.asarray(pan)]))
def filt(x,low,hi):
 return sosfilt(butter(2,[low,hi],fs=sr,btype='bandpass',output='sos'),x)
def norm(x):return x/(np.std(x)+1e-8)
def noise(u,lo,hi):return norm(filt(rng.normal(size=len(u)),lo,hi))
def env(u,*points):return np.interp(u,points[::2],points[1::2])
def osc(freq):return np.sin(np.cumsum(freq)*tau/sr)
def sound(path):
 x,r=sf.read(path,always_2d=True)
 return x.mean(axis=1),r
def hit(at,key,g,speed=1,pan=0):
 x,r=sound(next(Path('samples/impacts').glob('impact'+key+'*.ogg')))
 y=np.interp(np.arange(0,len(x),r*speed/sr),np.arange(len(x)),x)
 put(at,norm(y),g,pan)
def tone(at,hz,d,g,pan=0):
 u=clock(d)
 x=sum(a*np.sin(tau*hz*f*u)*np.exp(-u/d*k) for f,a,k in [(1,1,4),(2.003,.39,6),(3.98,.17,12),(5.43,.09,18)])
 put(at,x,g,pan)
def air(at,d,lo,hi,g,attack=.04,pan=0):
 u=clock(d)
 put(at,noise(u,lo,hi)*env(u,0,0,d*attack,1,d*(.5+.45*attack),.36,d,0),g,pan)
def bass(at,g):
 u=clock(.42)
 put(at,osc(47+115*np.exp(-u*32))*np.exp(-u*10),g)
def engine(points,g=1):
 rpm=env(t,*points)
 phase=np.cumsum(rpm)/(60*sr)
 coast=np.clip(-np.gradient(rpm)*sr/2900,0,1)*np.clip((rpm-900)/530,0,1)
 y=np.zeros_like(t)
 for layer in ['on','off']:
  bank={int(p.stem.split('_')[1]):sound(p) for p in Path('samples/gt').glob(layer+'_*.wav')}
  anchors=sorted(bank)
  for i,key in enumerate(anchors):
   a,r=bank[key]
   cycles=round(len(a)/r*key/120)
   gain=np.interp(rpm,anchors,np.eye(len(anchors))[i])
   pos=phase/(2*cycles)%1*len(a)
   y+=np.interp(pos,np.arange(len(a)+1),np.r_[a,a[0]])*gain*(coast if layer=='off' else 1-coast)
 put(0,norm(y)*(.43+.57*rpm/max(rpm)),g)
def finish(desc):
 x=filt(audio.T,32,14400).T
 for delay,g in [(17,.095),(39,.061),(67,.04),(98,.026),(137,.018)]:
  i=round(delay*sr/1000)
  x[i:]+=x[:-i,::-1]*g
 x*=np.minimum(1,np.minimum(t/.014,(t[-1]-t)/.084))[:,None]
 x=np.tanh(.148*x/np.std(x))*.88
 filename=f'{len(clips)+1:02d}-{title.replace(".","")}.wav'
 if title=='Superstar' or not (out/filename).exists():
  sf.write(out/filename,x,sr,subtype='PCM_16')
 else:
  x,_=sf.read(out/filename)
 clips.append((title,filename,desc,x))
 print(title,round(len(x)/sr,2),round(20*np.log10(np.std(x)),1),round(abs(x).max(),3))

start('Ungeduldig',2.4)
engine([0,845,.14,910,.39,3250,.8,1190,.98,1080,1.26,4120,1.76,1280,1.91,2120,2.38,887])
finish('Zwei Gasstöße und ein kurzer Nachlauf')
start('Schlafmütze',4)
engine([0,970,.6,790,4,782],.21)
for at,pitch in [(.33,1),(2.08,.88)]:
 u=clock(.89)
 throat=osc((48+13*np.sin(3*u)+2*np.sin(41*u))*pitch)
 rattle=np.tanh(2.4*throat+.61*noise(u,20,90))
 breath=noise(u,155,1850)*(.62+.36*rattle)
 put(at,(breath+.62*norm(filt(rattle,125,780)))*np.sin(pi*u/.89)**1.4,.84)
 air(at+.86,.79,400,1660,.25,.19)
finish('Tiefes Schnarchen über leisem Leerlauf')
start('Schreck',1.55)
hit(.09,'Generic',.42,1.26)
air(.09,.26,770,4900,.37,.38)
u=clock(.17)
for hz in [405,497]:
 put(.117,np.tanh(2*osc(hz*(1-.09*np.exp(-u*68)+.004*np.sin(95*u))))*np.sin(pi*u/.17)**.4,.48)
hit(.61,'Soft',.45,1.2)
bass(.62,1.3)
hit(.698,'Metal_medium',.13,1.1)
finish('Kurzer Hupreflex und federnde Landung')

def groove(festival):
 step=.4 if festival else .36
 for i in range(12 if festival else 10):
  a=i*step
  bass(a,1.68 if festival else 1.16)
  if i%2:
   for j in range(3):air(a+j*.012,.155,950,6800,.19,.035,j*.4-.4)
  air(a+step/2,.095,6100,12800,.125,.02,.28)
  air(a+.75*step,.045,5400,12100,.048,.03,-.39)
  hz=([55,55,65.41,49,55,82.41] if festival else [65.41,98,73.42,87.31,65.41])[i%(6 if festival else 5)]
  u=clock(.27)
  put(a+.082,(np.sin(tau*hz*u)+.32*np.sin(tau*hz*2*u)+.13*np.sin(tau*hz*3*u))*np.sin(pi*u/.27)**.55,.76)
  for k in [3,4,6]:
   tone(a+step*.5,hz*k,.21 if festival else .13,.24 if festival else .27,(k-4)*.26)
  if festival and i>=5:
   tone(a,[440,523.25,659.26,783.99,659.26,523.25,440][i-5],.34,.41)
def crowd(at,d,g):
 u=clock(d)
 x=noise(u,370,2100)*.44
 for i in range(48):
  v=rng.uniform(240,670)*(1+.18*np.sin(u*rng.uniform(2,7)+i)+.01*np.sin(u*48+i))
  x+=(osc(v)+.42*osc(2*v))*(.5+.5*np.sin(i+u*rng.uniform(2,6)))*.098
 put(at,x*np.sin(pi*u/d)**.55,g)
 for a in rng.uniform(.03,d-.04,int(40*d)):
  air(at+a,.081,820,5100,g*.51*np.sin(pi*a/d),.04,rng.uniform(-.91,.91))
start('Disco',3.6)
groove(False)
finish('Funk-Bass, kurze Akkorde und offene Hi-Hat')
start('Donut',3.4)
engine([0,1080,.46,4380,.9,4850,1.4,4010,1.87,5130,2.29,4410,2.71,4760,3.37,1090],.85)
skid,r=sound('samples/skid-loop.wav')
pos=np.cumsum(1+.068*np.sin(t*4)+.04*np.sin(t*11))*r/sr
put(0,norm(np.interp(pos%len(skid),np.arange(len(skid)),skid)),env(t,0,0,.25,0,.58,.47,1.3,.24,2.12,.52,2.8,.34,3.12,0))
audio*=np.sqrt(1+np.outer(np.sin(t*3.7),[.52,-.52]))
finish('Hochdrehender Motor und wanderndes Reifenquietschen')
start('Panne',3.5)
engine([0,1150,.38,1650,1,800,1.28,1260,1.79,790,2.4,690],env(t,0,.83,1,.6,1.35,.86,1.95,.31,2.21,0)*(.65+.29*np.sin(t*33)))
for i,a in enumerate([.33,.79,1.25,1.55,1.94]):
 hit(a,'Tin' if i%2 else 'Metal_medium',.28,.63+i*.075)
 bass(a,.65)
air(.58,2.67,1800,6800,.22,.21)
hit(3.21,'Metal_heavy',.26,.89)
finish('Stottern, metallisches Klackern, Zischen und Haubenschlag')
start('UFO',3.8)
# Beam locks on, sweeps upward in octaves, holds the car, then releases it.
lift=env(t,0,0,.39,.04,1.64,1,2.4,1,3.37,.03,3.8,0)
power=env(t,0,0,.25,.6,.48,.74,1.55,1,1.98,.67,2.45,.75,3.25,.44,3.46,0)
pulse=osc(5+11*lift)
put(0,(osc(55+21*lift)+.33*osc(111+42*lift))*(.8+.2*pulse)*power,.38)
# Overlapping, octave-spaced glissandi keep the rise audible through the hold.
rise=env(t,0,0,.38,.2,1.66,3.6,2.38,4.16,3.32,2.38,3.8,2.28)
for k in range(-4,4):
 hz=119*2**(k+rise+.018*pulse)
 weight=np.exp(-.5*(np.log2(hz/440)/1.13)**2)
 for side in (-1,1):
  wave=osc(np.minimum(hz,11800)*(1+side*.005))
  put(0,wave*power*weight*(.78+.22*pulse),.34,side*.73)
for i in range(25):
 a=.29+i*.083
 u=clock(.38)
 hz=430*2**((i%8)*.21)
 put(a,osc(hz*2**(u*2.7))*np.sin(pi*u/.38)**2,.09,np.sin(i*1.6)*.88)
air(.18,1.72,670,4000,.093,.78)
air(2.42,.96,280,1300,.137,.31)
hit(3.43,'Soft',.084,1.12)
finish('Pulsierender Traktorstrahl, aufsteigende Tonwellen und sanftes Absetzen')

start('Nieser',3.4)
# Three throttled intakes follow the bonnet, followed by a misfire and pressure release.
rpm=[0,850,.11,900,.44,1960,.66,920,.72,990,1.02,2660,1.24,1090,
     1.31,1100,1.72,3780,1.84,4140,1.9,3350,2.04,1450,2.2,880,2.43,1270,2.71,846,3.4,810]
level=env(t,0,.65,.41,.88,.68,.44,1,.95,1.25,.51,1.77,1,1.89,.32,1.94,.09,2.24,.77,2.61,.64,3.4,.51)
engine(rpm,level)
for i,a in enumerate([.1,.68,1.26]):
 air(a,[.48,.5,.61][i],410,2200,.086+.034*i,.79)
# Exhaust cough with a second smaller sputter and a fading turbo flutter.
for a,g in [(1.94,1),(2.064,.54),(2.23,.26)]:
 u=clock(.23)
 put(a,(osc(61+143*np.exp(-u*41))+.53*noise(u,88,410))*np.exp(-u*19),1.95*g)
 air(a,.14,425,2850,.52*g)
u=clock(.91)
flutter=(.6+.4*osc(15-10*u))**2
put(1.965,noise(u,1080,6200)*flutter*np.exp(-u*3.1),.59)
air(1.935,.51,510,4180,.43)
hit(2.98,'Soft',.13,1.05)
finish('Drei Gasstöße, ein kräftiger Auspuffhuster und flatternder Turbodruck')
start('K.O.',4)
air(.33,.64,190,1170,.26,.74)
hit(.94,'Metal_heavy',.46,.63)
hit(.98,'Soft',.48,.78)
bass(1,1.42)
hit(1.12,'Tin',.15,.84)
for a in [1.18,1.47,1.74]:
 for hz in [780,1213,1750]:tone(a,hz,1.13,.14)
hit(3.63,'Soft',.31,1.12)
finish('Karosserie kippt um, drei Schläge einer Ringglocke')
start('Festival',4.8)
groove(True)
crowd(1.48,3.32,.34)
air(.06,1.95,850,5900,.24,.96)
air(2.01,.37,260,6800,.36)
finish('Elektronischer Beat mit Aufbau, Publikum und Bass-Einsatz')
start('Superstar',4)
# Smial, CC0 1.0, trimmed and mixed in stereo.
# https://commons.wikimedia.org/wiki/File:Ausl%C3%B6seger%C3%A4usch_SLR_Serienaufnahme_bis_Puffer_voll.oga
slr,rate=sf.read(out/'SLR-Smial.oga')
def shutter(at,peak,speed,gain,pan,frames=1):
 # Preserve the mirror movement before the main click and the shutter return.
 u=clock((.29 if frames==1 else .166+(frames-1)*.154)/speed)
 src=(peak-.087+u*speed)*rate
 wave=np.interp(src,np.arange(len(slr)),slr[:,int(pan>0)])
 wave=filt(wave,95,12700)
 wave*=np.clip((u[-1]-u)/.016,0,1)
 put(at-.087/speed,wave,gain/np.max(abs(wave)),pan)
# Close cameras on the eight animation flashes, with staggered bursts behind.
for i,peak in enumerate([4.35,5.00,5.65,6.35,7.00,7.66,8.35,9.01]):
 shutter(.56+i*.368,peak,[.93,1.08,1.01,.88][i%4],1-.08*(i%3),[-.52,.62,-.28,.34][i%4])
shutter(.212,9.66,1.04,.55,.18)
shutter(.726,.35,1.09,.49,-.84,2)
shutter(1.47,.35,.95,.58,.82,3)
shutter(2.22,7.66,1.14,.42,-.8)
shutter(2.53,.35,1.03,.52,-.65,3)
shutter(3.43,.35,.92,.72,.69,2)
finish('Echte Spiegelreflexkamera · Einzelbilder und kurze Serien von links und rechts')
start('Zaubertrick',4)
air(.17,.95,560,2700,.27,.68)
bass(.91,.97)
air(.94,.49,120,4200,.37)
for i,hz in enumerate([1046,1318,1568,2093,2637,3136]):
 tone(1.02+i*.085,hz,.74,.24-i*.022,.62*np.sin(i))
air(2.28,1.04,330,1600,.19,.72)
u=clock(.83)
put(2.39,osc(127+355*u*u)*np.sin(pi*u/.83),.2)
bass(3.24,.86)
tone(3.22,1046,.72,.24)
tone(3.24,1568,.7,.17)
finish('Luftwirbel, Glöckchen und ein federndes Plopp')
gap=np.zeros((round(sr*.53),2))
sf.write(out/'Alle.wav',np.concatenate([a for _,_,_,x in clips for a in (x,gap)]),sr)
revised=[clip for clip in clips if clip[0] in {'UFO','Nieser','Superstar'}]
sf.write(out/'Neu.wav',np.concatenate([a for _,_,_,x in revised for a in (x,gap)]),sr)
html="""<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Apex Rush · Emote-Hörproben</title>
<style>
*{box-sizing:border-box}body{margin:auto;max-width:920px;background:#0d1017;color:#fafbfd;font:16px/1.45 system-ui;padding:5vw 18px}header{color:#8bf1cc;font-weight:800;letter-spacing:.15em;font-size:13px}h1{font-size:clamp(28px,5vw,46px);margin:8px 0}p,small{color:#b4bdce;margin:4px 0}button{border:none;background:#8bf1cc;color:#102220;border-radius:8px;padding:13px 20px;font:bold 16px system-ui;cursor:pointer;margin:20px 10px 24px 0}section{display:grid;grid-template-columns:38px 1fr 40%;align-items:center;padding:16px 12px;border-top:1px solid #2c3546;gap:8px}section.active{background:#16322f;border-radius:10px}audio{width:100%;height:42px}b{color:#8bf1cc}strong{font-size:19px}small{font-size:14px;display:block}@media(max-width:680px){section{grid-template-columns:30px 1fr;padding:12px 0}audio{grid-column:2}}
</style><header>APEX RUSH &nbsp; / &nbsp; AUDIO 03</header><h1>Emotes im Hörtest</h1>
<p>12 Entwürfe · Noch nicht im Spiel. Für Feedback reichen Nummer und Änderungswunsch.</p>
<button id="all">▶ Alle abspielen</button><span id="status"></span>"""
for i,(name,file,desc,x) in enumerate(clips,1):
 if name=='Superstar':desc='NEU · '+desc
 data=base64.b64encode((out/file).read_bytes()).decode()
 html+=f'<section id="probe-{i}"><b>{i:02}</b><div><strong>{name}</strong><small>{desc}</small></div><audio controls preload="metadata" aria-label="{name}" src="data:audio/wav;base64,{data}"></audio></section>'
html+="""<script>
const tracks=[...document.querySelectorAll('audio')],btn=document.querySelector('#all'),label=document.querySelector('#status')
let sequence=false
function stop(){sequence=false;btn.textContent='▶ Alle abspielen';label.textContent=''}
btn.onclick=()=>{if(sequence){tracks.forEach(a=>a.pause());stop();return}
sequence=true;btn.textContent='■ Stopp';tracks[0].currentTime=0;tracks[0].play()}
tracks.forEach((a,i)=>{
a.onplay=()=>{tracks.forEach(b=>{if(a!==b)b.pause()});a.parentNode.classList.add('active');label.textContent=(i+1)+' / 12 · '+a.getAttribute('aria-label')}
a.onpause=()=>a.parentNode.classList.remove('active')
a.onended=()=>{if(sequence&&tracks[i+1]){tracks[i+1].currentTime=0;tracks[i+1].play()}else stop()}
})
</script></html>"""
(out/'index.html').write_text(html,encoding='utf8')

