"""Original music and arcade effects for the race. Requires numpy, scipy, ffmpeg."""
import numpy as np
from scipy.signal import butter,sosfilt
import subprocess
S=44100
beat=60/144
tau=2*np.pi
rng=np.random.default_rng(104)
def time(d):
    return np.arange(round(d*S))/S
def osc(phase):
    return np.sin(tau*phase)
def pitch(n):
    return 440*2**((n-69)/12)
def noise(t,lo,hi):
    a=sosfilt(butter(2,[lo,hi],btype='bandpass',fs=S,output='sos'),rng.normal(size=len(t)))
    return a/(np.std(a)+1e-6)
def shape(t,attack=.004,release=.02):
    return np.minimum(1,t/attack)*np.minimum(1,(t[-1]-t)/release)
def mix(d):
    global buf
    buf=np.zeros((round(d*S),2))
def put(start,a,vol=1,pan=0):
    n=round(start*S)%len(buf)
    b=a[:,None]*vol*np.sqrt([1-pan,1+pan])
    k=min(len(buf)-n,len(b))
    buf[n:n+k]+=b[:k]
    if k<len(b):buf[:len(b)-k]+=b[k:]
def save(name,peak=.72,loop=False):
    dry=buf.copy()
    for j,d in enumerate([.026,.044,.064,.105,.142,.194]):
        k=int(S*d)
        wet=np.roll(dry[:,::-1],k,axis=0)
        if not loop:wet[:k]=0
        buf[:]+=wet*(.084/(1+.4*j))*([1,.55] if j%2 else [.55,1])
    a=np.tanh(buf*1.35)
    a*=peak/np.max(abs(a))
    if not loop:a[-512:]*=np.linspace(1,0,512)[:,None]
    subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','f32le','-ar',str(S),'-ac','2','-i','pipe:0','-codec:a','libmp3lame','-b:a','160k','audio/'+name+'.mp3'],input=a.astype('<f4').tobytes(),check=True)
def note(start,n,d,vol,kind='wood',pan=0):
    t=time(d)
    f=pitch(n)
    p=t*f
    if kind=='wood':
        a=(osc(p)+.34*osc(p*2.008)*np.exp(-16*t)+.28*osc(p*4.03)*np.exp(-35*t)+.08*noise(t,700,4300)*np.exp(-90*t))*np.exp(-3*t/d)
    elif kind=='bell':
        a=(osc(p)+.23*osc(2.71*p)*np.exp(-14*t)+.16*osc(p*5.08)*np.exp(-29*t))*np.exp(-4*t/d)
    elif kind=='reed':
        p=p+.049*osc(t*5.7)*np.minimum(t*5,1)-f*.001*(1-np.exp(-66*t))
        a=(osc(p)+.35*osc(2*p)+.17*osc(3*p)+.07*osc(4*p)+.02*noise(t,800,5300))*np.exp(-1.4*t/d)
    elif kind=='pluck':
        a=sum(osc(p*i)*np.exp(-t*i*5)/i for i in range(1,8))*np.exp(-5*t)
    else:
        p=p+.08*(1-np.exp(-60*t))
        a=(osc(p)+.37*osc(p*2)+.22*osc(p*3)*np.exp(-14*t))*np.exp(-2*t/d)
    put(start,a*shape(t,.016 if kind=='reed' else .002,min(.05,d*.22)),vol,pan)
# An eight-bar call and answer, then a higher variation and a short turnaround.
chords=[(36,64,67,72),(35,62,67,71),(33,60,64,69),(31,59,62,65),
        (29,60,65,69),(28,60,64,67),(38,62,65,69),(31,62,65,71)]
melody=[
 [76,79,81,0,79,76,72,74],[76,0,74,71,0,67,71,74],
 [76,0,81,84,0,83,81,76],[79,0,74,0,71,74,79,0],
 [77,81,84,0,81,77,76,74],[76,79,84,0,79,76,0,72],
 [74,77,81,0,84,81,77,74],[79,0,0,74,76,77,79,83],
 [84,0,79,76,0,79,81,84],[83,0,79,74,0,79,83,86],
 [88,0,84,81,79,81,84,0],[83,0,79,74,0,71,74,76],
 [77,0,81,84,86,84,81,77],[79,0,76,72,0,76,79,84],
 [81,0,77,74,79,0,83,86],[84,0,0,79,0,74,76,79]]
mix(64*beat)
for bar,line in enumerate(melody):
    root,*chord=chords[bar%8]
    for j,n in enumerate(line):
        at=(bar*4+j*.5+.027*(j%2))*beat
        if n:
            d=.38 if j<7 and not line[j+1] else .217
            note(at,n,d+.12,.268,'wood',-.12)
            note(at+.006,n-12,d,.131 if bar<8 else .164,'reed',.13)
            if j==0 or (bar%4==3 and j>=5):note(at,n+12,.33,.046,'bell',.28)
        if j%2==0:
            note(at,root+[0,12,7,12][j//2],.38,.25 if j%4==0 else .173,'bass')
            if j%4==0:
                t=time(.23)
                put(at,osc(52*t+2.45*(1-np.exp(-47*t)))*np.exp(-17*t)*shape(t,.001),.44)
            else:
                t=time(.17)
                put(at,(noise(t,950,6400)*.56+osc(183*t)*.7)*np.exp(-24*t)*shape(t,.001),.18,-.06)
        else:
            for k,v in enumerate(chord):
                note(at+k*.009,v,.204,.121,'pluck',-.41+k*.14)
            if j==7 and bar%2==1:note(at,chord[-1]+12,.26,.071,'wood',.5)
        t=time(.082)
        put(at,noise(t,5300,11700)*shape(t,.002)*np.exp(-46*t),.027 if j%2==0 else .052,.36)
        if j>=5 and bar%4==3:
            note(at,[55,52,48][j-5],.17,.157,'bass',(j-6)*.37)
save('bgm',.84,True)
for name,notes,d,step,vol in [('count',[72],.31,.1,.55),('go',[84,91],.62,.065,.72),
        ('coin',[88,93],.36,.069,.47),('lap',[79,83,86],.57,.108,.62),
        ('button',[67,76],.17,.038,.39)]:
    mix(d)
    for i,n in enumerate(notes):
        note(i*step,n,d-step*i-.016,.5,'bell' if name in ('coin','lap') else 'wood')
        note(i*step,n-12,min(.13,d-step*i-.01),.21,'pluck')
    save(name,vol)
mix(.9)
t=time(.85)
put(0,(noise(t,480,4500)*.13+osc(83*t+319*t*t)*.2)*np.sin(np.pi*(t/.85)**.58)**2)
for i,n in enumerate([67,72,76,79,84]):note(.04+i*.075,n,.42,.19,'bell',i*.19-.38)
save('boost',.63)
mix(.41)
t=time(.39)
put(0,(osc(55*t+10*(1-np.exp(-23*t)))+.44*noise(t,250,2900))*np.exp(-14*t)*shape(t))
save('bump',.63)
mix(.9)
t=time(.84)
put(0,(.43*noise(t,720,4900)+.16*noise(t,170,740)+.27*osc(790*t+115*t*t+2*osc(8*t)))*shape(t,.043,.26)*(.75+.25*osc(17*t)))
save('drift',.48)
mix(.86)
t=time(.83)
phase=608*t-243*t*t+21*osc(2.4*t)
wind=(osc(phase)+.25*osc(2*phase)+.25*noise(t,350,3200))*shape(t,.02,.15)
for s in [-1,1]:put(0,wind*(.6+s*.4*osc(2.4*t)),.45,s)
save('spin',.59)
mix(1.96)
for i,n in enumerate([72,76,79,84,0,79,84,86,88]):
    if not n:continue
    st=.116*i
    note(st,n,.73 if i==8 else .21,.34,'reed')
    note(st,n+12,.32,.16,'bell',.26)
for n in [48,55,60,64,67,72,76]:note(.931,n,.94,.18,'wood',.025*(n-62))
save('finish',.83)
