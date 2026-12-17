from PIL import Image,ImageDraw,ImageFilter
from pathlib import Path
import random,math
R=random.Random(13611)
n=64
sheet=Image.new('RGB',(256,256),(128,128,128))
def stamp(idx,im):sheet.paste(im,(idx%4*n,idx//4*n))
def rgb(p,c):return tuple(int(max(0,min(255,v+c))) for v in p)
def base(p,spread=9):
  a=Image.new('L',(7,7));a.putdata([R.randint(30,223) for _ in range(49)]);a=a.resize((64,64),Image.Resampling.BICUBIC)
  im=Image.new('RGB',(n,n));im.putdata([rgb(p,(s-128)*spread/64+R.randint(-5,5)) for s in a.getdata()]);return im
im=base((69,76,77),17);d=ImageDraw.Draw(im)
for i in range(120):
 x,y=R.randrange(n),R.randrange(n);d.line((x,y,x+R.choice([0,1,1,2]),y),fill=rgb((94,98,91),R.randint(-35,20)))
for a in range(3):
 pts=[(-4,R.randrange(8,53))]
 for j in range(1,8):pts.append((j*10-4,max(2,min(61,pts[-1][1]+R.randrange(-11,12)))))
 d.line([(x,y+1) for x,y in pts],fill=(100,101,94),width=1);d.line(pts,fill=(36,43,45),width=1)
 for j in [2,5]:
  x,y=pts[j];d.line((x,y,x+5,y+4,x+9,y+5,x+12,y+12),fill=(49,53,51))
stamp(0,im)
im=base((64,61,46),17);d=ImageDraw.Draw(im)
for i in range(215):
 x,y=R.randrange(n),R.randrange(n);pal=[(47,63,34),(77,89,48),(100,105,60),(43,47,31),(116,119,72)]
 c=pal[R.randrange(len(pal))];r=R.choice([1,1,2,3,4])
 d.rectangle((x,y,min(x+r,n-1),min(y+1+(r%2),n-1)),fill=rgb(c,R.randrange(-11,12)))
stamp(1,im)
im=base((64,60,47),15);d=ImageDraw.Draw(im)
for i in range(101):
 x,y=R.randrange(n),R.randrange(n);a=R.random()*math.tau;l=R.randrange(2,8);c,s=math.cos(a),math.sin(a);w=1+R.randrange(2)
 p=[(x-l*c,y-l*s),(x-w*s,y+w*c),(x+l*c,y+l*s),(x+w*s,y-w*c)]
 d.polygon(p,fill=rgb(R.choice([(86,72,43),(93,79,49),(44,65,41),(121,96,58),(48,45,37)]),R.randrange(-12,12)))
stamp(2,im)
im=base((104,70,53),27);d=ImageDraw.Draw(im)
for i in range(200):
 x,y=R.randrange(n),R.randrange(n);r=R.randrange(1,5);c=R.choice([(133,81,48),(151,98,60),(67,56,50),(118,78,45),(90,58,49)])
 d.ellipse((x,y,x+r,y+max(1,r//2)),fill=rgb(c,R.randrange(-14,15)))
stamp(3,im)
im=base((45,69,73),18);d=ImageDraw.Draw(im)
for k in [6,17,47]:
 d.line((k+8,0,k-5,n),fill=(96,121,116),width=2)
 d.line((k+11,0,k-2,n),fill=(64,94,95),width=1)
for pts in [[(36,4),(28,23),(39,36),(21,62)],[(28,23),(20,25),(5,19)],[(39,36),(45,46),(62,47)]]:
 d.line(pts,fill=(108,127,119),width=1)
stamp(4,im)
im=base((77,110,53),14);d=ImageDraw.Draw(im)
d.line((2,58,30,32,60,4),fill=(124,141,76),width=2)
for j in range(6,57,8):
 z=63-j;d.line((j,z,j+1,z-8,j-3,z-15),fill=(107,133,69),width=1);d.line((j,z,j+13,z+3),fill=(107,133,69),width=1)
stamp(5,im)
im=base((94,110,107),14);d=ImageDraw.Draw(im)
for i in range(24):
 x,y=R.randrange(n),R.randrange(n);r=R.randrange(1,5);d.line((x,y,x+r,y+2),fill=R.choice([(117,106,88),(124,82,58),(72,77,68)]))
stamp(6,im)
im=base((72,63,45),20);d=ImageDraw.Draw(im)
for x in range(1,64,4):
 s=R.randrange(-3,4)
 d.line([(x+round(math.sin(y/9+s)*2),y) for y in range(64)],fill=rgb((62,58,40),R.randrange(-17,12)),width=1)
 if x%3:d.line([(x+1+round(math.sin(y/9+s)*2),y) for y in range(64)],fill=(99,85,57),width=1)
stamp(7,im)
im=base((119,116,102),17);d=ImageDraw.Draw(im)
for i in range(65):
 x,y=R.randrange(n),R.randrange(n);d.line((x,y,x+R.randrange(1,4),y),fill=rgb((116,118,99),R.randint(-30,22)))
for k in [17,39,63]:
 d.line((0,k,21,k+1,39,k,63,k+1),fill=(63,68,61));d.line((0,k+1,63,k+2),fill=(124,122,105))
stamp(8,im)
im=base((60,67,70),19);d=ImageDraw.Draw(im)
for r in range(0,64,12):
 for x in range(-6+(r//12)%2*6,64,12):
  c=rgb((70,74,73),R.randrange(-14,13));y=r
  d.rounded_rectangle((x,y,x+11,y+11),radius=2,fill=c)
  d.line((x+2,y+1,x+8,y+1),fill=rgb(c,12));d.line((x+1,y+10,x+10,y+10),fill=rgb(c,-20))
  if(R.random()<.38):d.line((x+2,y+4,x+4,y+3,x+7,y+3),fill=rgb((69,78,57),R.randrange(-8,13)))
stamp(9,im)
sheet.save(Path(__file__).resolve().parents[1] / 'textures' / 'urban_patinas_atlas_256.webp',quality=86,method=6)
