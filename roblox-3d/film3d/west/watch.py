"""watch.py dir step : jumps between neighbouring small frames (camera moves removed by comparing with the local median)"""
import sys,numpy as np; from PIL import Image; import os
d,st=sys.argv[1],int(sys.argv[2]); F=[i for i in range(0,1562,st) if os.path.exists(f'{d}/{i:05d}.jpg')]
A=[np.asarray(Image.open(f'{d}/{i:05d}.jpg').convert('L').resize((54,96)),float) for i in F]; D=np.array([np.abs(a-b).mean() if j-i==st else 0 for a,b,i,j in zip(A,A[1:],F,F[1:])])
M=np.array([np.median(D[max(0,k-3):k+4]) for k in range(len(D))]); print(len(F),'frames;',[(round(F[k+1]/30,2),round(D[k],1),round(M[k],1)) for k in np.argsort(-(D-1.6*M))[:18] if D[k]>1.9*M[k]+4])
