import re
M={}
for l in open('meas.txt'):
    k,r=l.split(': ',1);M[k]={a:float(b) for a,b in re.findall(r'(\w+):(-?[\d.]+)',r)};M[k]['int']=int(re.search(r'int (\d+)',r)[1])
M['c63']['A']=1.05;M['svj'].update(C=-.6,D=-1.5,deck=.98);M['celica'].update(C=-.9,deck=.98);M['evo']['deck']=1.05;M['sti']['deck']=1.03;M['e63'].update(deck=1.35)
W=dict(a7=1.91,model3=1.85,taycan=1.97,eqe=1.91,zeekr7x=1.93,zeekrx=1.84,haval=1.95,g70=1.85,e63=1.91,cayman=1.8,s90=1.88,db11=1.95,mc720=1.93,huracan=1.92,gtr=2.0,evo=1.77,rx7=1.76,nsx=1.81,celica=1.75,legacy=1.73,c63=1.8,svj=2.1,m3e46=1.78,hellcat=1.97,zonda=1.9,lfa=1.9,sti=1.74,m4=1.87)
# name, class, price, vmax m/s, acc, brake, grip, off, mass
T='''legacy|سوبارو ليجاسي GT|f|6900|63|10.4|16.5|9.2|.62|1.5
celica|تويوتا سيليكا GT4|s|9200|65|11.6|17|9.6|.6|1.4
sti|سوبارو إمبريزا STI|s|15800|70|13.6|19|10.8|.7|1.5
m3e46|بي إم دبليو M3 E46|s|18200|70|13.2|19|10.2|.5|1.55
evo|ميتسوبيشي إيفو 9|s|18900|71|14|19.5|11|.66|1.45
haval|هافال داوجو 2024|u|13200|50|8.6|15.5|8|.86|1.8
g70|جينيسيس G70|f|17500|70|12|18.5|9.6|.52|1.7
zeekrx|زيكر X الكهربائية|f|16800|53|13.4|17.5|9|.6|1.9
rx7|مازدا RX-7|s|27500|70|13.6|19|10.8|.5|1.3
model3|تيسلا موديل 3|f|20500|65|14.8|18.5|9.6|.55|1.85
cayman|بورش كايمان S|s|29500|76|13.8|21|11|.5|1.4
s90|فولفو S90|f|26500|52|12.2|18.5|9.2|.55|2.1
m4|بي إم دبليو M4|s|38500|72|15.4|21|11|.5|1.6
hellcat|دودج هيلكات SRT|s|33500|89|15.8|20|9.6|.5|2
c63|مرسيدس C63 AMG|s|32500|77|14.6|20|10.4|.5|1.75
a7|أودي A7|f|33000|70|12.8|19|9.8|.55|1.9
zeekr7x|زيكر 7X الكهربائية 2025|u|23500|58|14.6|18|9|.78|2.4
nsx|هوندا NSX|s|56000|75|14|20|11.2|.5|1.35
eqe|مرسيدس EQE الكهربائية|f|42000|61|14.2|18.5|9.4|.55|2.5
e63|مرسيدس E63 S ستيشن|f|58000|80|17|21|10.8|.55|2
taycan|بورش تايكان الكهربائية|s|66000|72|18.2|22|11.4|.5|2.3
db11|أستون مارتن DB11|s|92000|89|15.8|21|10.8|.5|1.8
gtr|مرسيدس AMG GT R|s|84000|88|17.6|22.5|12|.48|1.6
huracan|لمبرجيني هوراكان|s|105000|90|18.2|23|12.2|.46|1.5
mc720|ماكلارين 720S|s|118000|94|19|24|12.4|.45|1.4
lfa|لكزس LFA|s|165000|90|17.2|22.5|11.8|.46|1.5
svj|لمبرجيني أفينتادور SVJ|s|198000|97|19|24|12.4|.45|1.6
zonda|باجاني زوندا R|s|320000|96|19.6|24.5|12.8|.42|1.2'''
g=lambda v:re.sub(r'(?<![\d])0\.','.',f'{v:g}').replace('-0.','-.')
o=[];P={}
for l in T.split('\n'):
    k,n,c,p,vm,ac,br,gr,off,ma=l.split('|');m=M[k];q=dict(L=m['L'],W=W[k],wr=m['wr'],wb=m['wb'],ax=m['ax'],roof=m['roof'],A=m['A'],B=m['B'],C=max(m['C'],m['D']),D=m['D'],belt=m['belt'],hood=m['hood'],deck=m['deck'],sill=max(m['sill'],.1))
    ex=(',cab:1' if m['int']>1000 else '')+(',boxy:1' if k in('e63',) and 0 else '')+(',lux:1' if int(p)>40000 else '')+(',sport2:1' if k in('e63','a7') else '')
    o.append(f"  {k}:{{...{c.upper()},name:'{n}',price:{p},"+','.join(f'{a}:{g(b)}' for a,b in q.items())+f",vmax:{vm},acc:{ac},brake:{br},grip:{gr},off:{off},mass:{ma}{ex}}}")
s=open('/home/claude/game/src/cars.js').read();a=s.index('  // working cars wear');a0=s.find('  // second batch');s=s[:a0 if a0>0 else a]+'  // second batch\n'+',\n'.join(o)+',\n'+s[a:]
s=s.replace("name:'أودي R8 عريضة'","name:'أودي R8 عريضة'");open('/home/claude/game/src/cars.js','w').write(s)
r=open('/home/claude/game/src/realcars.js').read();import json
R=dict(legacy=1.2,celica=.8,sti=1,m3e46=1,evo=1,haval=2.2,g70=1.8,zeekrx=1,rx7=.7,model3=2.2,cayman=1,s90=1.4,m4=1.2,hellcat=.9,c63=1,a7=1.8,zeekr7x=1.2,nsx=.6,eqe=1.2,e63=.9,taycan=1.1,db11=.7,gtr=.7,huracan=.8,mc720=.6,lfa=.4,svj=.5,zonda=.25)
r=re.sub(r"f40:\.4(,.*?)?\}",'f40:.4,'+','.join(f'{k}:{g(v)}' for k,v in R.items())+'}',r,1);r=r.replace('q[1]).slice(0,n)','q[1]).slice(0,n)');open('/home/claude/game/src/realcars.js','w').write(r)
