# a small stand-in for the accounts server: sign-in, documents, conditions on writes, and the rules that matter (only the admin lists and edits others)
import json,re,random,itertools,urllib.parse as U
ADMIN='azBLuVlHjHaNSZBUwT2p2gLpTqy2'
def enc(o):return{k:{'stringValue':v} if isinstance(v,str) else {'booleanValue':v} if isinstance(v,bool) else {'doubleValue':v} for k,v in o.items()}
def val(f):
    for k in('stringValue','booleanValue'):
        if k in f:return f[k]
    return float(f.get('doubleValue',f.get('integerValue',0)))
class FS:
    def __init__(s,now):s.D={};s.n=itertools.count(1);s.now=now;s.fail=0;s.log=[]
    def t(s):return'2026-12-28T%02d:%02d:%02d.%06dZ'%(15,0,0,next(s.n))
    def put(s,path,f,born=None):t=s.t();s.D[path]={'name':'x/documents/'+path,'fields':enc(f),'createTime':born or t,'updateTime':t}
    def get(s,path):return{k:val(v) for k,v in s.D[path]['fields'].items()}
    def auth(s,r):
        u=r.request.url;b=r.request.post_data or ''
        H={'access-control-allow-origin':'*','access-control-allow-headers':'*'}
        if r.request.method=='OPTIONS':return r.fulfill(status=200,headers=H)
        if 'signInWithPassword' in u:
            j=json.loads(b);uid=ADMIN if j['email']=='admin@x.com' else getattr(s,'who',None) if j['password']=='mypass1' else None
            if not uid or uid==ADMIN and j['password']!='secret1':return r.fulfill(status=400,headers=H,json={'error':{'message':'INVALID_LOGIN_CREDENTIALS'}})
        elif 'accounts:delete' in u:s.dead=json.loads(b)['idToken'].split('.')[-1];return r.fulfill(status=200,headers=H,json={})
        elif 'securetoken' in u:uid=U.parse_qs(b)['refresh_token'][0].split(':')[1]
        else:return r.fulfill(status=400,headers=H,json={'error':{'message':'OPERATION_NOT_ALLOWED'}})
        r.fulfill(status=200,headers=H,json={'localId':uid,'user_id':uid,'refreshToken':'r:'+uid,'refresh_token':'r:'+uid,'idToken':'a.b.'+uid,'id_token':'a.b.'+uid,'expiresIn':'3600'})
    def docs(s,r):
        q=r.request;H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*'}
        if q.method=='OPTIONS':return r.fulfill(status=200,headers=H)
        me=(q.headers.get('authorization') or 'a.b.').split('.')[-1];adm=me==ADMIN;u=U.urlparse(q.url);path=u.path.split('/documents')[1].lstrip('/');a=U.parse_qs(u.query);s.log.append((q.method,path,me[:5]))
        no=lambda c,m:r.fulfill(status=c,headers=H,json={'error':{'status':m}})
        if path==':runQuery':
            if not adm:return no(403,'PERMISSION_DENIED')
            z=json.loads(q.post_data)['structuredQuery'];c=z['from'][0]['collectionId'];w=z['where']['fieldFilter'];f=w['field']['fieldPath'];L=[d for k,d in s.D.items() if k.startswith(c+'/') and val(d['fields'].get(f,{}))>w['value']['doubleValue']];L.sort(key=lambda d:-val(d['fields'][f]));return r.fulfill(status=200,headers=H,json=[{'document':d} for d in L[:z['limit']]] or [{}])
        if '/' not in path:
            if q.method=='POST':
                f={k:val(v) for k,v in json.loads(q.post_data)['fields'].items()}
                if not adm and not(f['uid']==me and f['by']=='player'):return no(403,'PERMISSION_DENIED')
                p=f'{path}/{random.random()}'.replace('.','');s.put(p,f);return r.fulfill(status=200,headers=H,json=s.D[p])
            if not adm:return no(403,'PERMISSION_DENIED')
            return r.fulfill(status=200,headers=H,json={'documents':[d for k,d in s.D.items() if k.startswith(path+'/')]})
        own=path.split('/')[1]==me or path.startswith('cfg/') and q.method=='GET'
        if not adm and not own:return no(403,'PERMISSION_DENIED')
        if q.method=='GET':return r.fulfill(status=200,headers=H,json=s.D[path]) if path in s.D else no(404,'NOT_FOUND')
        if q.method=='DELETE':s.D.pop(path,None);return r.fulfill(status=200,headers=H,json={})
        if s.fail and path.startswith('players/') and adm:s.fail-=1;return no(503,'UNAVAILABLE')
        f={k:val(v) for k,v in json.loads(q.post_data)['fields'].items()};ut=a.get('currentDocument.updateTime')
        if ut and(path not in s.D or s.D[path]['updateTime']!=ut[0]):return no(400,'FAILED_PRECONDITION')
        if a.get('currentDocument.exists')==['false'] and path in s.D:return no(409,'ALREADY_EXISTS')
        if not adm and ('edit' in f or 'ban' in f):return no(403,'PERMISSION_DENIED')
        o=s.get(path) if path in s.D else {};o.update(f);old=s.D.get(path);s.put(path,o,old and old['createTime']);r.fulfill(status=200,headers=H,json=s.D[path])
    def seed(s,n=34):
        random.seed(4);N='سالم,حمد,مريم,فاطمة,خالد,ليلى,أحمد,بدر,نورة,سيف,ماجد,عائشة,هلال,زينب,طلال,يوسف,ريم,سعيد'.split(',');cars=['supra','lc300','patrol','hilux','cb500','fh750','x5','civic','rav4']
        for i in range(n):
            m=round(random.random()**3*90000);st=int(random.random()**2*100);up=s.now-random.choice([60e3,3e6,4e7,2e8,9e8]);nm=N[i%len(N)]+(str(i) if i>=len(N) else '');f=nm in('مريم','فاطمة','ليلى','نورة','عائشة','زينب','ريم')
            sv={'money':m,'rep':random.randint(0,900),'story':st,'body':{'day':random.randint(1,60),'health':80,'food':60,'water':50,'energy':70,'fit':40,'fat':30},'owned':['camry','corolla']+random.sample(cars,random.randint(0,4)),'cur':{'type':'camry','color':'#ffffff'},'bag':{'karak':2},'wear':[],'heads':[],'tks':[],'degs':[],'shops':{},'hours':{},'ack':''}
            s.put(f'players/u{i}',{'name':nm,'sex':'f' if f else 'm','skin':1,'trait':'drive','money':m,'day':sv['body']['day'],'story':st,'rep':sv['rep'],'job':random.choice(['','rig','chef','']),'updated':up,'save':json.dumps(sv),'ack':''},'2026-12-%02dT10:00:00Z'%random.randint(5,28));s.put(f'accounts/u{i}',{'pw':'test%04d'%i,'first':nm,'at':up})
        s.put('events/e1',{'uid':'u2','k':'name','from':'مريوم','to':'مريم','by':'player','at':s.now-5e6});s.put('events/e2',{'uid':'u4','k':'pass','from':'','to':'','by':'player','at':s.now-9e6})
