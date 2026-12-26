# Exhaust pipe responses recorded for engine-sim (Ange Yaghi, MIT): trimmed, 32 kHz, 16 bit, one after another.
# usage: python3 -I pipes.py <folder with the .wav files> <out folder>
import sys,subprocess,numpy as np
IN,OUT=sys.argv[1:3];SR=32000;N=8000;L=[]
for n in('n_mild_exhaust','n_minimal_muffling_02','n_minimal_muffling_03','n_minimal_muffling_01','s39'):
    b=subprocess.run(['ffmpeg','-v','error','-i',f'{IN}/{n}.wav','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    a=np.frombuffer(b,np.float32).astype(float);k=max(0,int(np.argmax(np.abs(a)>.05*np.abs(a).max()))-8);a=a[k:k+N];a=np.pad(a,(0,N-len(a)));a[-1600:]*=np.linspace(1,0,1600)**2
    a/=np.abs(np.fft.rfft(a,32768)).max();a/=np.abs(a).max();L.append((a*32000).astype(np.int16))
np.concatenate(L).tofile(OUT+'/pipes.bin');print(len(L)*N*2)
