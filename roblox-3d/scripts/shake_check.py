"""Finds scenes where the camera shakes so hard it looks like a glitch.

python3 scripts/shake_check.py <video.mp4> <spans.json>   (spans.json = [[firstFrame, endFrame], ...], one per shot)
Good: median jerk 0-8 px, p90 under about 20 (a landing or crash may go to 30). Higher in a close-up: use `sway`
instead of `rumble` and let the camera ride along with the bouncing vehicle (Dec 31 2026)."""
import subprocess,numpy as np,sys,json
W,H=270,480
raw=subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1],'-vf',f'scale={W}:{H}','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout
g=np.frombuffer(raw,np.uint8).reshape(-1,H,W).astype(np.float32)
g=g[:, :230]  # above captions
win=np.outer(np.hanning(230),np.hanning(W))
F=[np.fft.rfft2((a-a.mean())*win) for a in g]
d=[]
for i in range(1,len(F)):
    c=F[i]*np.conj(F[i-1]); c/=np.abs(c)+1e-6; r=np.fft.irfft2(c,s=(230,W)); k=np.unravel_index(r.argmax(),r.shape)
    dy=k[0]-230 if k[0]>115 else k[0]; dx=k[1]-W if k[1]>W//2 else k[1]; d.append((dx*4,dy*4))
d=np.array(d,float); sp=json.load(open(sys.argv[2]))
for n,(a,b) in enumerate(sp):
    s=d[a:b-1]; j=np.abs(np.diff(s,axis=0)).sum(1); j=np.minimum(j,200)
    print(n+1,a,b,'median jerk px',round(float(np.median(j)),1),'p90',round(float(np.percentile(j,90)),1))
