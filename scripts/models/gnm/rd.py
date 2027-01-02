import struct,zlib,io,numpy as np
def rd(path):
    b=open(path,'rb').read();i=0;O={}
    while b[i:i+4]==b'PK\x03\x04':
        v,fl,cm,t,d,crc,cs,us,nl,el=struct.unpack('<HHHHHIIIHH',b[i+4:i+30]);n=b[i+30:i+30+nl].decode();s=i+30+nl+el
        dd=zlib.decompressobj(-15)
        try:
            raw=dd.decompress(b[s:]) if cm==8 else b[s:s+cs]
        except Exception as e:O[n]=('ERR',str(e));break
        end=len(b)-len(dd.unused_data) if cm==8 else s+cs
        ok=dd.eof if cm==8 else True
        if not ok:O[n]=('TRUNC',len(raw),us);break
        ok=zlib.crc32(raw)==crc or fl&8
        O[n]=np.load(io.BytesIO(raw),allow_pickle=False) if ok else ('CRC',)
        i=end
        if fl&8:i+=16 if b[i:i+4]==b'PK\x07\x08' else 12
    return O
if __name__=='__main__':
    for n in('gnm_head','gnm_openxr_head','gnm_body'):
        print('==',n)
        for k,a in rd(f'/mnt/user-data/uploads/{n}.npz').items():print(k,a if isinstance(a,tuple) else (a.shape,str(a.dtype),a.reshape(-1)[:5].tolist()))
