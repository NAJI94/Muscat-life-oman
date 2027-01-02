import numpy as np
D='/home/claude/vendor/dl/hu/'
V=[];F={};g=''
for l in open(D+'base.obj'):
    if l[0:2]=='v ':V.append([float(x) for x in l.split()[1:4]])
    elif l[0:2]=='g ':g=l[2:].strip()
    elif l[0:2]=='f ':F.setdefault(g,[]).append([int(x.split('/')[0])-1 for x in l.split()[1:]])
V=np.array(V)
def tgt(n):
    o=np.zeros_like(V)
    for l in open(D+n+'.target'):
        if l[0] in '#\n':continue
        a=l.split();o[int(a[0])]=[float(x) for x in a[1:4]]
    return o
def person(sex,age,mix,extra={}):
    v=V.copy()
    for r,w in zip(('caucasian','african','asian'),mix):
        for a,k in age.items():v+=w*k*tgt(f'{r}-{sex}-{a}')
    for n,k in extra.items():v+=k*tgt(n)
    return v
def tris(gr):
    o=[]
    for f in F[gr]:
        o.append([f[0],f[1],f[2]])
        if len(f)>3:o.append([f[0],f[2],f[3]])
    return np.array(o)
