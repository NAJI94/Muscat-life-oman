# packs the motion capture for the game's 24-bone people
import numpy as np,json,struct,os
O='/home/claude/dl/pp/mo/';BN=['Pelvis','Spine1','Neck','L_UpperArm','L_Forearm','R_UpperArm','R_Forearm','L_Thigh','L_Calf','R_Thigh','R_Calf','L_Foot','R_Foot','Head','L_Hand','R_Hand','Spine2','Spine']
# rig bone, its place in the list above, its parent in the rig
PAR=[-1,0,16,16,3,16,5,0,7,0,9,8,10,2,4,6,1]
def mul(a,b):
    x,y,z,w=np.moveaxis(a,-1,0);X,Y,Z,W=np.moveaxis(b,-1,0);return np.stack([w*X+x*W+y*Z-z*Y,w*Y-x*Z+y*W+z*X,w*Z+x*Y-y*X+z*W,w*W-x*X-y*Y-z*Z],-1)
inv=lambda q:q*np.array([-1,-1,-1,1])
rest={k:np.load(O+f'rest_{k}.npy') for k in 'mf'}
# name in the game: file, seconds from-to
C=dict(
 mwalk1='m_walk_neutral',mwalk2='m_walk_neutral_01',mwalk3='m_walk_neutral_02',mslow1='m_walk_slow_01',mslow2='m_walk_slow_02',mstroll='m_walk_stroll_01',mstroll2='m_walk_stroll_02',mcool='m_walk_cool_01',mfast='m_walk_fast_01',mrun0='m_run_slow_01',mrun='m_run_neutral',msprint='m_run_fast_01',
 fwalk1='f_walk_neutral_01',fwalk2='f_walk_neutral_03',fslow='f_walk_slow_01',fstroll='f_walk_stroll_01',ffast='f_walk_fast_01',frun0='f_run_neutral_01',frun='f_run_neutral',
 midle1='m_idle_neutral_01',midle2='m_idle_neutral_02',midle3=('m_idle_neutral_03',0,14),midle4=('m_idle_neutral_04',0,14),midle5=('m_idle_waiting_01',0,14),midle6=('m_idle_waiting_02',4,16),mlook1='m_idle_look_around_01',mlook2='m_idle_look_around_02',mscratch='m_idle_scratch_head_01',mface='m_idle_touch_face_01',mstretch='m_idle_stretch_arms_01',mdust='m_idle_dust_01',
 mtalk1=('m_gestic_talk_neutral_01',0,14),mtalk2=('m_gestic_talk_neutral_02',0,14),mtalk3=('m_gestic_talk_neutral_03',0,14),mtalk4=('m_gestic_talk_relaxed_01',0,14),mtalk5=('m_gestic_talk_relaxed_02',0,12),mglad=('m_gestic_talk_excited_01',0,12),msad=('m_gestic_talk_sad_01',0,12),mangry=('m_gestic_talk_angry_01',0,12),
 mhear1=('m_gestic_listen_neutral_01',0,12),mhear2=('m_gestic_listen_neutral_02',0,12),mnod1='m_gestic_listen_accept_01',mnod2='m_gestic_listen_accept_02',mno='m_gestic_listen_deny_01',mlaugh='m_gestic_laugh_low',mshrug='m_gestic_shrug_01',mthink='m_gestic_thoughtful_01',mwave1='m_wave_01',mwave2='m_wave_02',mclap='m_claphands_01',mcheer=('m_cheer_01',0,9),mphone=('m_cell_phone_talk_01',0,14),mtext=('m_cell_phone_textmessage',0,14),mpic='m_take_picture',mdrink=('m_drink_drinking',0,14),msit1=('m_sit_chair_idle_neutral_01',0,14),msit2=('m_sit_chair_idle_relaxed_01',0,14),msit3='m_sit_chair_idle_look_around',mcrouch='m_crouch_idle',mwork='m_crouch_gestic',mrise='m_crouch_out',
 fidle1='f_idle_neutral_01',fidle2='f_idle_neutral_02',fidle3=('f_idle_neutral_03',0,14),fidle4=('f_idle_waiting_01',0,14),flook='f_idle_look_around_01',ftalk1=('f_gestic_talk_neutral_01',0,14),ftalk2=('f_gestic_talk_neutral_02',0,14),ftalk3=('f_gestic_talk_neutral_03',0,14),ftalk4=('f_gestic_talk_relaxed_01',0,14),fglad=('f_gestic_talk_excited_01',0,12),fsad=('f_gestic_talk_sad_01',0,12),fhear=('f_gestic_listen_neutral_01',0,12),fnod='f_gestic_listen_accept_01',flaugh='f_gestic_laugh_low',fthink='f_gestic_thoughtful_01',fwave='f_wave_01',fclap=('f_claphands_01',0,8),fphone=('f_cell_phone_talk_01',0,14),fsit1=('f_sit_chair_idle_neutral_01',0,14),fsit2=('f_sit_chair_idle_relaxed_01',0,14))
def load(n):
    d=np.load(O+n+'.npz');q=d['q'];P=d['p'];D=mul(q,inv(rest[n[0]])[None]);D/=np.linalg.norm(D,axis=-1,keepdims=True);return D,P,float(d['d'])
def local(D):
    L=np.zeros((len(D),17,4))
    for i,p in enumerate(PAR):L[:,i]=D[:,i] if p<0 else mul(inv(D[:,p]),D[:,i])
    L[L[...,3]<0]*=-1;return L
if __name__=='__main__':
    H={};raw=bytearray()
    for k,v in C.items():
        f,a,b=(v,0,1e9) if isinstance(v,str) else v;D,P,d=load(f);L=local(D);n=len(L);loco=any(x in k for x in('walk','slow','stroll','cool','fast','run','sprint'));pel=P[:,0].copy();y0={'m':.895,'f':.92}[k[0]]
        e=dict(d=d);yfoot=0
        if loco:
            v=(pel[-1,2]-pel[0,2])/d;pel[:,2]-=np.linspace(0,1,n)*(pel[-1,2]-pel[0,2]);fz=P[:,1,2]-P[:,0,2];s=int(np.argmax(fz[:-1]));L=np.roll(L[:-1],-s,0);pel=np.roll(pel[:-1],-s,0);e.update(v=round(v,3),loop=1);step=1
        else:
            i0,i1=int(a*24),min(n-1,int(b*24));L,pel=L[i0:i1+1],pel[i0:i1+1];step=2;L,pel=L[::step],pel[::step];e['d']=(len(L)-1)*step/24
        e['d']=round(e['d'],4);pel=pel-[0,y0 if k[0]=='f' else y0,0]
        while len(raw)%4:raw.append(0)
        e.update(n=len(L),o=len(raw));raw+=np.round(L[...,:3]*32767).astype('<i2').tobytes()+np.round(pel*10000).astype('<i2').tobytes();H[k]=e
    j=json.dumps(H,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open('/home/claude/game/src/assets/folk/motion.bin','wb').write(struct.pack('<I',len(j))+j+bytes(raw));print(len(H),'clips',(len(raw)>>10),'KB');print({k:(e['v'],e['d']) for k,e in H.items() if 'v' in e})
    # sanity: biggest turns
    for k in('mwalk1','midle1','mtalk1','fwalk1'):
        e=H[k];a=np.frombuffer(bytes(raw),'<i2',e['n']*17*3,e['o']).reshape(-1,17,3)/32767;print(k,np.degrees(2*np.arcsin(np.linalg.norm(a,axis=-1))).max(0).round().astype(int).tolist())
