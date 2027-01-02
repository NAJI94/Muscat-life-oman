# Builds the sound bank from licensed recordings: seamless loops, and one long strip of single sounds with an index.
# usage: python3 -I bank.py <folder with the recordings> <kenney impact folder> <blanket folder> <out folder>
import sys,subprocess,json,os,numpy as np
IN,KEN,BLA,OUT=sys.argv[1:5];SR=32000
def rd(p,ch=1):
    b=subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac',str(ch),'-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(b,np.float32).reshape(-1,ch).copy()
def wr(a,n,kb):
    a=np.clip(a,-.985,.985).astype(np.float32);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ac',str(a.shape[1]),'-ar',str(SR),'-i','-','-c:a','libmp3lame','-b:a',f'{kb}k',f'{OUT}/{n}.mp3'],input=a.tobytes(),check=True);print(n,round(len(a)/SR,1),'s',os.path.getsize(f'{OUT}/{n}.mp3')//1024,'KB')
def loop(p,n,at,sec,ch,kb,db=-20,hp=0):
    a=rd(p,ch)[int(at*SR):int((at+sec)*SR)]
    if hp:
        from numpy.fft import rfft,irfft
        F=rfft(a,axis=0);f=np.fft.rfftfreq(len(a),1/SR);F*=(1/(1+(hp/np.maximum(f,1))**4)**.5)[:,None];a=irfft(F,len(a),axis=0)
    r=np.sqrt((a**2).mean());a=a*10**(db/20)/r;pk=np.abs(a).max()
    if pk>.97:a=np.tanh(a*1.1)/1.1
    wr(a,n,kb);return a
loop(BLA+'/rain.ogg','rain',20,26,2,96);loop(IN+'/tw_wind.ogg','wind',2,26,1,56);loop(IN+'/tw_palms.ogg','palms',2,20,1,56);loop(IN+'/tw_crickets.ogg','night',2,22,1,56)
loop(BLA+'/waves.ogg','waves',10,34,2,80);loop(BLA+'/birds.ogg','birds',10,38,1,64,-24,500);loop(IN+'/ln_loop_crowd_distant.mp3','crowd',1,26,1,56);loop(IN+'/si_mediterranean_city_market.ogg','souq',.3,20,1,64);loop(IN+'/br_road-traffic.mp3','town',1,26,1,48)
# single sounds: cut where it falls quiet, one after another on a strip
S=[];IX={};t=0
def cut(a,th=.04,gap=.16,least=.05):
    e=np.abs(a[:,0]);k=int(.01*SR);e=np.array([e[i:i+k].max() for i in range(0,len(e)-k,k)]);on=e>th*e.max();R=[];i=0;G=int(gap*100)
    while i<len(on):
        if on[i]:
            j=i;q=0;last=i
            while j<len(on) and q<G:
                if on[j]:last=j;q=0
                else:q+=1
                j+=1
            if (last-i)*.01>=least:R.append(a[max(0,i-1)*k:(last+6)*k])
            i=j
        else:i+=1
    return R
def put(name,parts,pk=.7,mx=9,most=6):
    global t;IX[name]=[]
    for a in parts[:most]:
        a=a[:int(mx*SR)].copy();f=min(len(a)//4,int(.03*SR if mx<2 else .5*SR));a[-f:]*=np.linspace(1,0,f)[:,None]**1.5;a*=pk/max(np.abs(a).max(),1e-6);z=np.zeros((int(.12*SR),1),np.float32);S.append(z);t+=len(z)/SR;IX[name].append([round(t,3),round(len(a)/SR,3)]);S.append(a);t+=len(a)/SR
K=lambda n:[rd(f'{KEN}/{n}_00{i}.ogg') for i in range(5)]
I=lambda n:rd(f'{IN}/{n}')
put('stone',K('footstep_concrete'),.6,.5);put('sand',cut(I('tw_step_sand.ogg'),.16,.05),.6,.6);put('grass',cut(I('tw_step_grass.ogg'),.16,.05),.6,.6);put('wood',K('footstep_wood'),.6,.5);put('rug',K('footstep_carpet'),.5,.5);put('wet',cut(I('tw_step_water.ogg'),.05,.12),.6,.9)
put('thunder',[I('br_thunder-1.mp3'),I('br_thunder-2.mp3')[:int(11*SR)],I('ln_thunder_1.mp3')],.95,12)
put('gull',cut(I('tw_gull.ogg'),.16,.08,.12),.6,1.6);put('dog',[I('at_dog-bark-1.mp3')]+cut(I('at_dog-bark-2.mp3'),.08,.12),.7,.6,4);put('cat',[I('at_cat-meow-1.mp3'),I('at_cat-meow-2.mp3')],.6,1);put('goat',[I(f'si_lamb_bleat_0{i}.ogg') for i in(1,2,3)],.6,1)
put('hoof',cut(I('dh_hooves-trot.mp3'),.1,.03,.02)+[I('dh_hooves-gallop.mp3')],.6,.5,4);put('honk',[I('br_honk-3.mp3'),I('br_honk-6.mp3'),I('br_honk-4.mp3')],.6,1.4);put('truck',[I('br_honk-5.mp3')],.7,2);put('far',[I('ln_car_horn_far.mp3')],.6,3);put('kids',[I('br_kids-wave.mp3')],.5,8)
put('door',[I('ln_door_open.mp3'),I('ln_door_close.mp3')],.7,1);put('splash',cut(I('tw_splash.ogg'),.05,.2),.7,1.8,3);put('metal',K('impactMetal_heavy')[:3]+K('impactPlate_heavy')[:3],.9,1);put('tin',K('impactTin_medium')[:3],.8,.7);put('glass',K('impactGlass_heavy')[:3],.8,1);put('thud',K('impactSoft_heavy')[:3],.9,.6)
wr(np.concatenate(S),'shots',72);json.dump(IX,open(OUT+'/shots.json','w'),separators=(',',':'));print({k:len(v) for k,v in IX.items()})
