from pathlib import Path
import sys
import subprocess
import numpy as np
from PIL import Image

root=Path(__file__).resolve().parent
batch, source, *keys=sys.argv[1:]
assert len(keys)==9 and len(set(keys))==9
with Image.open(source) as im:
 width,height=im.size
 a=np.asarray(im.getchannel('A'))
 assert a.min()==0 and a.max()>=250

def seams(project, fraction=.13):
 size=len(project)
 out=[0]
 for step in (1,2):
  expected=size*step/3
  radius=size*fraction
  out.append(min(range(round(expected-radius),round(expected+radius)),key=lambda x:(int(project[x-2:x+3].sum()),abs(x-expected))))
 return out+[size]

xs=seams((a>32).sum(axis=0),.09)
for col in range(3):
 x1,x2=xs[col:col+2]
 ys=seams((a[:,x1:x2]>32).sum(axis=1),.115)
 for row in range(3):
  y1,y2=ys[row:row+2]
  key=keys[row*3+col]
  zone=a[y1:y2,x1:x2]
  yy,xx=np.where(zone>21)
  assert len(xx)>1000,key
  assert xx.min()>0 and yy.min()>0 and xx.max()<zone.shape[1]-1 and yy.max()<zone.shape[0]-1,(key,xx.min(),yy.min(),xx.max(),yy.max(),zone.shape)
  left,top=max(x1,x1+int(xx.min())-7),max(y1,y1+int(yy.min())-7)
  right,bottom=min(x2,x1+int(xx.max())+8),min(y2,y1+int(yy.max())+8)
  target=root/'site/menu-media'/f'{key}.webp'
  subprocess.run(['magick',source,'-crop',f'{right-left}x{bottom-top}+{left}+{top}','+repage','-channel','A','-fx','u<=8/255?0:u','+channel','-resize','600x600>','-strip','-quality','86','-define','webp:alpha-quality=95',str(target)],check=True)
  with Image.open(target) as im:
   assert im.mode=='RGBA' and im.getchannel('A').getextrema()[0]==0,key
subprocess.run(['cp',source,str(root/'originals'/f'{batch}.png')],check=True)
print(batch,'9 PNG originais em atlas, 9 recortes WebP')
