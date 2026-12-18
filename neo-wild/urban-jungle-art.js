/* WILD RECLAIM: Kasumi pilot streetscape. Drawing only: no physics, save, or RNG.
   All new ground/architecture detail is submitted to the existing static mesh. */
((global)=>{
"use strict";
const PILOT={left:1050,top:880,right:2540,bottom:1580};
const IVY_NORTH={left:3060,top:96,right:3510,bottom:405,road:3270};
const northEdge=(x,y)=>y>=IVY_NORTH.top&&y<=IVY_NORTH.bottom&&((x>=3105&&x<=3178)||(x>=3365&&x<=3473));
const northWreck=p=>p.type==='car'&&p.seed===30&&Math.abs(p.x-3256.4475632604444)<.1&&Math.abs(p.y-180)<.1;
function contains(x,y){return x>=PILOT.left&&x<=PILOT.right&&y>=PILOT.top&&y<=PILOT.bottom;}
function mix(a,b,t){return a+(b-a)*t;}
function rand(i){const q=Math.sin(i*83.37+.729)*28943.3769;return q-Math.floor(q);}
const TAU=Math.PI*2;
const M={road:80,moss:81,litter:82,rust:83,glass:84,leaf:85,enamel:86,bark:87,concrete:88,slates:89};
const clip=(v,a,b)=>Math.min(b,Math.max(a,v));
function makeArt({triangle,quad,color,withDetail,ellipsoid}){
 let compact=false,wide=false;
 // Fixed simplification of secondary geometry. The camera never chooses a
 // different plant silhouette, so panning, zooming and orbit cannot pop LODs.
 function viewport(vw){
  compact=Number(vw)>0&&Number(vw)<620;
  wide=Number(vw)>=620;
 }
 const T=(a,b,c,hex)=>triangle(a,b,c,color(hex));
 const Q=(a,b,c,d,hex)=>quad(a,b,c,d,color(hex));
 const mat=(id,f)=>withDetail(id,f);
 function plane(x,y,z,w,h,c){
  Q([x,y,z],[x+w,y,z],[x+w,y+h,z],[x,y+h,z],c);
 }
 function polygon(cx,cy,z,rx,ry,seed,col,n=8){
  const a=[];for(let i=0;i<n;i++){const v=TAU*i/n,s=.82+rand(seed+i*7)*.28;
   a.push([cx+Math.cos(v)*rx*s,cy+Math.sin(v)*ry*s,z]);}
  for(let i=0;i<n;i++)T([cx,cy,z],a[i],a[(i+1)%n],col);
 }
 function strip(a,b,s0,s1,col){
  const dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,nx=-dy/m,ny=dx/m;
  Q([a[0]-nx*s0,a[1]-ny*s0,a[2]],[b[0]-nx*s1,b[1]-ny*s1,b[2]],
   [b[0]+nx*s1,b[1]+ny*s1,b[2]],[a[0]+nx*s0,a[1]+ny*s0,a[2]],col);
 }
 function tapered(a,b,r0,r1,hex,n=5){
  const low=[],high=[];
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],k=Math.hypot(dx,dy,dz)||1;
  const x=dx/k,y=dy/k,z=dz/k,m=Math.hypot(x,y);
  const u=m>.001?[-y/m,x/m,0]:[1,0,0],v=[y*u[2]-z*u[1],z*u[0]-x*u[2],x*u[1]-y*u[0]];
  for(let i=0;i<n;i++){
   const t=TAU*i/n,c=Math.cos(t),s=Math.sin(t),d=u.map((q,j)=>q*c+v[j]*s);
   low.push(a.map((q,j)=>q+d[j]*r0));high.push(b.map((q,j)=>q+d[j]*r1));
  }
  for(let i=0;i<n;i++)Q(low[i],low[(i+1)%n],high[(i+1)%n],high[i],hex);
 }
 function pavement(isVisible,roadsX,roadsY){
  const main=roadsY.find(y=>Math.abs(y-1170)<18);if(main===undefined)return;
  const L=PILOT.left,R=PILOT.right;
  for(let x=L;x<R;x+=120){
   if(!isVisible(x+58,main,116))continue;
   const w=Math.min(120,R-x);
   mat(M.road,()=>plane(x,main-80,1.245,w,160,rand(x)>.65?"#536162":"#485557"));
   // Damp tire channels and soft reflective slate pockets belong below paint.
   for(const side of [-1,1]){
    const offset=side*(23+rand(x+36)*14);
    polygon(x+24+rand(x+23)*66,main+offset,1.268,29+rand(x)*29,7+rand(x+1)*10,x+side,"#414f53",7);
    const edge=main+side*(69+rand(x+12)*8);
    mat(M.moss,()=>polygon(x+54,edge,1.291,55,9+rand(x+8)*6,x-side,"#526043",7));
    if(rand(x+side)>.51)mat(M.litter,()=>polygon(x+15,edge-side*13,1.278,25,6,x+2,"#5b5545",6));
   }
   let c=[x+14+rand(x)*52,main-63+rand(x+4)*104,1.303];
   if(rand(x+3)>.18)for(let j=0;j<5;j++){
    const n=[c[0]+9+rand(x+j*12)*9,c[1]+(rand(x-j*15)-.42)*25,1.303];
    strip(c,n,1.1,.86,"#30373a");
    strip([c[0],c[1]+1.55,c[2]+.004],[n[0],n[1]+1.48,n[2]+.004],.75,.57,"#677268");
    if(j===2)strip(n,[n[0]+12,n[1]-13,1.309],.95,.20,"#303937");
    c=n;
   }
  }
  // Caps stay slightly above the original slab at the meeting of painted crossings.
  for(const cx of roadsX.filter(x=>x>L+20&&x<R-20)){
   for(const side of [-1,1]){
    const yy=main+side*88;
    if(!isVisible(cx,yy,140))continue;
    mat(M.concrete,()=>plane(cx-102,yy-4,2.05,18,8,"#8e8d77"));
    mat(M.concrete,()=>plane(cx+88,yy-4,2.05,16,8,"#8e8d77"));
   }
  }
 }
 function leaf(a,b,w,c1,c2,twist=.14,secondary=false){
  // Cambered leaf surfaces catch light differently from their rough midrib.
  const d=[b[0]-a[0],b[1]-a[1]],l=Math.hypot(...d)||1,nx=-d[1]/l,ny=d[0]/l;
  const m=[mix(a[0],b[0],.48),mix(a[1],b[1],.48),mix(a[2],b[2],.48)+Math.max(1,w*.23)];
  const lo=[m[0]-nx*w,m[1]-ny*w,m[2]-w*twist],hi=[m[0]+nx*w,m[1]+ny*w,m[2]+w*twist];
  if((compact&&w<6.5)||(wide&&secondary)){T(a,lo,b,c2);T(a,b,hi,c1);}
  else{T(a,lo,m,c2);T(m,lo,b,c2);T(a,m,hi,c1);T(m,b,hi,c1);}
 }
 function broadPlant(x,y,z,s,k){
  for(let i=0;i<7;i++){
   const a=i*2.39996+rand(k)*3,L=s*(18+rand(k+i*5)*21),xx=Math.cos(a),yy=Math.sin(a),
    top=z+(8+rand(k+i)*21)*s,p=[x+xx*L*.27,y+yy*L*.27,top],q=[x+xx*L,y+yy*L,top-s*(4+rand(k+i)*7)];
   strip([x,y,z+1],p,.75*s,.43*s,"#626b37");
   leaf(p,q,s*(4+rand(k-i)*5),i%2?"#618044":"#7a9653","#3b5e35");
  }
 }
 function fern(x,y,z,s,seed){
  for(let j=0;j<4;j++){
   const a=2.4*j+rand(seed)*1.7,dx=Math.cos(a),dy=Math.sin(a),rad=(31+rand(seed+j*9)*15)*s;
   const pos=t=>[x+dx*rad*t,y+dy*rad*t,z+rad*(.93*t-.63*t*t)];
   for(let k=1;k<=5;k++){
    const t=.1+k*.145,p=pos(t),n=pos(t-.122);
    strip(n,p,.66*s,.50*s,k%2?"#779640":"#9ba85f");
    const len=rad*(.17*(1.05-t)+.038),w=rad*(.060*(1-t)+.017);
    for(const d of [-1,1])
     leaf(p,[p[0]+dx*len*.24-dy*len*d,p[1]+dy*len*.24+dx*len*d,p[2]+len*.22],w,
      k%2?"#7a9a50":"#648a46",j%2?"#3f6237":"#466a3c",.14,true);
   }
  }
 }
 function tree(x,y,z,i,s){
  polygon(x+13*s,y+29*s,z+.095,54*s,29*s,i,"#28362c",8);
  const trunk=[[x,y,z],[x-4*s,y+1*s,z+28*s],[x+1*s,y+4*s,z+63*s],[x+12*s,y+1*s,z+104*s]];
  mat(M.bark,()=>{
   for(let j=0;j<3;j++)tapered(trunk[j],trunk[j+1],(12-j*2.9)*s,(9-j*2.5)*s,j%2?"#686347":"#59533b",6);
   for(let j=0;j<4;j++){const a=j*TAU/4+.7;
    tapered([x+Math.cos(a)*22*s,y+Math.sin(a)*22*s,z+.7],[x,y,z+16*s],1.2*s,5*s,"#6c6448",5);}
  });
  for(let j=0;j<4;j++){
   const a=j*2.39996+i*.18,xx=Math.cos(a),yy=Math.sin(a),m=[x+xx*27*s,y+yy*27*s,z+(94+j*6)*s];
   mat(M.bark,()=>tapered(trunk[j<2?2:3],m,4.3*s,1.6*s,"#6b624a",5));
   mat(M.leaf,()=>ellipsoid(...m,23*s,22*s,12*s,j%2?"#304a32":"#405934",a,7,3));
   const t=[m[0]+xx*11*s,m[1]+yy*8*s,m[2]+8*s];
   mat(M.leaf,()=>ellipsoid(...t,19*s,16*s,9*s,j%2?"#4b6636":"#526e3d",a,7,3));
   mat(M.leaf,()=>{for(let k=0;k<10;k++){
    const angle=k*2.39996+j+i*.8,L=(15+rand(i+j*19+k*7)*14)*s,ux=Math.cos(angle),uy=Math.sin(angle),
     z2=m[2]+(3+rand(i*9+j+k*8)*11)*s;
    const p=[m[0]+ux*L*.40,m[1]+uy*L*.33,z2],q=[m[0]+ux*L,m[1]+uy*L*.92,z2-(3+rand(i*k+j)*7)*s];
    leaf(p,q,(3.6+(k%4)*.7)*s,k%3?"#5f7b45":"#789250",k%3?"#34533a":"#42633e",.14,k>2);
   }});

  }
  mat(M.leaf,()=>ellipsoid(x+10*s,y,z+127*s,30*s,24*s,10*s,"#557346",.6,8,3));
 }
 function vines(b){
  const h=b.interior?76:(b.roofZ||135+b.kind%4*75),side=b.y+b.h+.14;
  // Mature vines spill from the upper roof rather than studding the wall with triangles.
  for(let i=0;i<4;i++){
   const x=b.x+b.w*(.11+i*.24)+(rand(b.seed+i*33)-.5)*25;
   const z=Math.max(11,h*(.17+rand(b.seed*31+i*6)*.30)),rise=h-z,curve=(rand(b.seed+i*43)-.5)*48;
   const knot=t=>[x+Math.sin(t*5.2+i)*9+curve*t,side+2.7+Math.sin(t*4)*2,h-rise*t];
   mat(M.bark,()=>{for(let j=0;j<6;j++)tapered(knot(j/6),knot((j+1)/6),2.6-j*.27,2.2-j*.27,"#494d30",4);});
   for(let j=0;j<8;j++){
    const t=.08+j*.117,p=knot(t),y=p[1]+2.3,r=9+rand(b.seed+i*28+j)*6,d=j%2?-1:1;
    const top=[p[0]+d*3,y,p[2]+3],tip=[p[0]+d*r,y+2,p[2]-r*.8],wide=[p[0]+d*(r+3),y+3,p[2]+r*.12],rear=[p[0]+d*2,y+1,p[2]-r*.59];
    T(top,rear,wide,j%3?"#4b753b":"#6c8c4e");T(rear,tip,wide,"#45643b");
    if(i%2)T(top,wide,[p[0]+d*r*.7,y+3,p[2]+r*.62],"#749158");
   }
  }
 }
 // Kasumi's green walls: a roof-rooted vine, shaded footprint, and hanging
 // individual folded leaves (not opaque green curtains). Leave the north door
 // and east broken shutter of the existing shelter completely readable.
 function colonized(b){return b.x===1640&&(b.y===1410||b.y===705)||b.x===3485&&b.y===90;}
 function climbingWall(b,back=false){
  const shelter=b.interior,h=shelter?83:(b.roofZ||135+b.kind%4*75),side=shelter&&!back?-1:1,
   y=side<0?b.y:b.y+b.h;
  const ivyLight=["#9cab60","#739149","#688e4b","#83a25a","#536f40"];
  const ivyDark=["#344b30","#385735","#354c2b","#466644","#314734"];
  for(const [cluster,frac,width] of (shelter&&!back?[[0,.075,.11],[2,.83,.13],[3,.93,.10]]:back?[[0,.19,.22],[2,.48,.18],[3,.85,.15]]:[[0,.14,.20],[1,.33,.17],[2,.77,.25],[3,.90,.14]])){
   const center=b.x+b.w*frac,seed=b.seed*71+cluster*13;
   // Organic dark base is actually set into masonry, not projected as an overlay.
   if(!shelter||back||cluster!==2){
    mat(M.moss,()=>{
     for(let j=0;j<4;j++){
      const v=rand(seed+j)*21,half=width*b.w*(.31+.10*j),z=h-(j+.6)*h*.17;
      Q([center-half,y+side*.30,z+v*.4],[center+half,y+side*.30,z-v],
       [center+half*.63,y+side*.30,z-h*.25],[center-half*.53,y+side*.30,z-h*.30],"#3c4b38");
     }
    });
   }
   const strands=back?(compact?3:4):(compact?3:5);
   for(let i=0;i<strands;i++){
    const x=center+(i/(strands-1)-.5)*width*b.w;
    const end=h*(.60+rand(seed+i*6)*.34),bias=(rand(seed+i*17)-.5)*31;
    const get=t=>[x+Math.sin(t*7+seed+i)*7+bias*t,y+side*(3+Math.sin(t*12+i)*1.85+8*t*t),h+2-end*t];
    mat(M.bark,()=>{
     let prev=get(0);
     for(let j=1;j<=6;j++){
      const n=get(j/6);if(j===1)tapered(prev,n,2.45,2.19,"#484733",3);else strip(prev,n,2.45-j*.25,2.19-j*.25,j%3?"#43472c":"#6c653b");prev=n;
     }
    });
    const count=compact?7:9;
    for(let j=0;j<count;j++){
     const t=(j+.2)/count,q=get(t),d=(j+i)%2?1:-1,
      len=(10+rand(seed+j*11+i)*16)*(1-t*.34),tip=[q[0]+len*d,q[1]+side*(4+len*.36),q[2]-len*.84],
      hinge=[q[0]+len*.54*d,q[1]+side*(3+len*.26),q[2]-len*.37],
      a=[hinge[0]-d*len*.46,hinge[1]-side*len*.19,hinge[2]-len*.20],
      c=[hinge[0]+d*len*.42,hinge[1]-side*len*.21,hinge[2]+len*.26];
     const k=(i+j*3+cluster)%ivyLight.length;
     // Consolidate the two pairs on each small leaf at the same outside
     // vertices. The main face's outermost leaves stay folded on desktop.
     if(wide&&(back||i>0&&i<strands-1||j>4)){
      T(q,a,tip,ivyDark[k]);T(q,tip,c,ivyLight[k]);
     }else{
      T(q,a,hinge,ivyDark[k]);T(hinge,a,tip,ivyDark[k]);
      T(q,hinge,c,ivyLight[k]);T(hinge,tip,c,ivyLight[k]);
     }
    }
   }
  }
 }
 function swordFern(x,y,s,seed){
  s=Math.min(s,Math.max(.28,(Math.abs(y-1170)-42)/65));
  mat(M.litter,()=>polygon(x+8*s,y+8*s,.153,37*s,23*s,seed,"#354738",8));
  const n=compact?5:6;
  for(let j=0;j<n;j++){
   const a=j*TAU/n+rand(seed)*2,dx=Math.cos(a),dy=Math.sin(a),R=(37+rand(seed+j*23)*25)*s;
   const pos=t=>[x+dx*R*t,y+dy*R*t,.18+R*(1.42*t-1.17*t*t)];
   let prev=pos(.03);
   for(let k=1;k<=7;k++){
    const t=.10+k*.122,p=pos(t);
    strip(prev,p,1.02*s*(1-t*.70),.75*s*(1-t*.70),j%2?"#b6aa66":"#899959");
    prev=p;
    const len=R*(.29*(1-t)+.030),w=len*.265;
    if(k===7)continue;
    for(const d of [-1,1])
     leaf(p,[p[0]+dx*len*.56-dy*len*d,p[1]+dy*len*.56+dx*len*d,p[2]-len*.28],w,
      j%3===0?"#9aaa63":j%3===1?"#849d56":"#668a4e",j%2?"#3b5937":"#426644",.30*d,k>2||j%2===1);
   }
  }
 }
 function streetGrowth(x,y,kind){
  const localNorth=northEdge(x,y);
  if(!["ivy","forest","reeds","wildGrowth"].includes(kind)||!contains(x,y)&&!localNorth)return false;
  if(localNorth){
   // Replace old pre-existing triangular props at this road shoulder only.
   const seed=Math.floor(x+y*17);
   if(kind==='forest')return sapling({x,y});
   mat(M.moss,()=>polygon(x,y,.145,26,17,seed,"#4a5a40",7));
   broadPlant(x,y,.14,kind==='ivy'?.87:.62,seed);
   if(kind==='ivy')fern(x+8,y-9,.14,.63,seed+24);
   return true;
  }
  const seed=Math.floor(x+y*19);
  if(kind==="forest"){sapling({x,y});return true;}
  const count=kind==="reeds"?8:kind==="ivy"?11:8;
  mat(M.moss,()=>polygon(x,y,.145,24,17,seed,"#43563d",6));
  for(let i=0;i<count;i++){
   const a=i*2.39996+rand(seed)*3,L=12+rand(seed+i*3)*22,r=.42*L,
     u=Math.cos(a),v=Math.sin(a),z=9+rand(seed+i*13)*(kind==="reeds"?23:13),
     start=[x+u*r*.5,y+v*r*.55,1],mid=[x+u*r,y+v*r,z],end=[x+u*L,y+v*L,z*.67];
   strip(start,mid,.83,.41,"#627b48");
   leaf(mid,end,kind==="reeds"?2.25:4.6,i%3?"#6d8749":"#9aab62",i%2?"#354e34":"#495e40",.14,true);
  }
  return true;
 }
 function sapling(p){
  if(!contains(p.x,p.y)&&!northEdge(p.x,p.y))return false;
  const seed=Math.floor(p.x+7*p.y),gateTree=northEdge(p.x,p.y)&&Math.abs(p.x-3395.38)<.2&&Math.abs(p.y-245.12)<.2,
   s=gateTree?.96:.48+rand(seed)*.24;
  if(!gateTree&&rand(seed+6)<.35){swordFern(p.x,p.y,s,seed);return true;}
  const x=p.x,y=p.y,start=[x,y,.42],mid=[x-4*s,y+3*s,42*s],top=[x+7*s,y-4*s,85*s];
  mat(M.bark,()=>{tapered(start,mid,4.9*s,3.2*s,"#635b43",5);tapered(mid,top,3.2*s,1.1*s,"#78644a",5);});
  for(let i=0;i<6;i++){
   const a=i*2.39996+rand(seed)*TAU,u=Math.cos(a),v=Math.sin(a),r=(23+rand(seed+i)*22)*s,
    h=(30+8*i)*s,o=[x,y,h],c=[x+u*r,y+v*r,h+8*s];
   tapered(o,c,2*s,.53*s,"#655f3d",3);
   for(let j=0;j<5;j++){
    const t=(j+1)/5,at=[mix(o[0],c[0],t),mix(o[1],c[1],t),mix(o[2],c[2],t)],d=j%2?-1:1;
    const w=(18-j*1.74)*s;
    leaf(at,[at[0]+(u*.40-v*d)*w,at[1]+(v*.40+u*d)*w,at[2]+w*.30],w*.34,
     i%3?"#769446":"#98a75f",i%2?"#46643b":"#344e32",.14,j>1);
   }
  }
  if(gateTree){
   // Rounded overlapping leaf tips only over the specific old triangle's
   // treetop. Keep branch gaps and the road-facing visual opening below.
   for(let j=0;j<4;j++){
    const a=j*2.39996+.4,u=Math.cos(a),v=Math.sin(a),z=(57+j*4)*s,
     b=[x+u*(19+j*2)*s,y+v*(17+j*2)*s,z],e=[x+u*(31+j*2)*s,y+v*(26+j*2)*s,z+7*s];
    tapered([x,y,z-13*s],b,2.2*s,.53*s,"#5d5740",4);
    leaf(b,e,7.4*s,j%2?"#789056":"#8f9a59",j%2?"#4c653f":"#375c35",.26);
    leaf(b,[e[0]-v*9,e[1]+u*9,e[2]-11*s],6.4*s,"#738851","#475e3a",.19,true);
   }
  }
  return true;
 }
 function frontage(b){
  // Raised stone footings and weathered 2.5D trim sit against the actual building.
  // The decorative materials do not alter the existing roof height or doorway.
  if(b.h<80)return;
  const y=b.y+b.h,h=b.interior?83:(b.roofZ||135+b.kind%4*75);
  const front=(p,c,id)=>mat(id,()=>Q(...p,c));
  const lhs=b.x+11,rhs=b.x+b.w-12;
  front([[lhs,y+.10,0],[rhs,y+.10,0],[rhs,y+.10,14],[lhs,y+.10,14]],"#777b6b",M.concrete);
  front([[lhs,y+.13,14],[rhs,y+.13,14],[rhs,y+.13,17],[lhs,y+.13,17]],"#a3a18a",M.concrete);
  for(let j=0;j<3;j++){
   const x=b.x+b.w*(.20+j*.28),w=Math.min(26,b.w*.07),top=Math.min(h-4,48);
   front([[x-w,y+.155,19],[x+w,y+.155,19],[x+w,y+.155,top],[x-w,y+.155,top]],"#4d594b",M.bark);
   front([[x-w*.84,y+.19,21],[x+w*.84,y+.19,21],[x+w*.84,y+.19,top-2],[x-w*.84,y+.19,top-2]],"#3b4d50",M.glass);
   for(const off of [-.53,.53])front([[x+off*w-1,y+.24,21],[x+off*w+1,y+.24,21],[x+off*w+1,y+.24,top-2],[x+off*w-1,y+.24,top-2]],"#77745e",M.bark);
   const z=top-9;
   if(z>24)front([[x-w*.84,y+.22,z],[x+w*.84,y+.22,z],[x+w*.84,y+.22,z+1.7],[x-w*.84,y+.22,z+1.7]],"#77785f",M.bark);
  }
  for(let j=1;j<8;j++){
   const x=mix(lhs,rhs,j/8),z=Math.min(24,h*.72);
   front([[x-.81,y+.15,17],[x+1.09,y+.15,17],[x+1.09,y+.15,z],[x-.81,y+.15,z]],"#605947",M.bark);
  }
 }
 // The existing cat-salvage door is on the north wall. Exposed, worn
 // stone follows the actual gap instead of sending paws into a solid facade.
 function salvageThreshold(isVisible,buildings){
  const b=buildings.find(q=>q.interior&&q.x===1640&&q.y===1410);
  if(!b||!isVisible(b.x+b.w*.5,b.y-66,120))return;
  const x=b.x+b.w*.5,y=b.y;
  const pads=[[-24,-126,20,10],[-2,-110,24,11],[8,-91,26,12],[-8,-72,28,13],[4,-53,32,13],[-2,-33,35,13],[0,-14,38,10],[0,14,31,7]];
  for(const [i,[ox,oy,rx,ry]] of pads.entries()){
   const xx=x+ox,yy=y+oy;
   mat(M.litter,()=>polygon(xx,yy,.106,rx+6,ry+4,382+i,"#564f3d",7));
   mat(M.concrete,()=>polygon(xx,yy,.121,rx,ry,144+i,i%2?"#827e69":"#999278",6));
   strip([xx-rx*.64,yy+ry*.12,.132],[xx+rx*.48,yy+ry*.37,.132],.82,.48,"#b2a387");
   if(i%2===0)strip([xx+rx*.14,yy-ry*.62,.135],[xx+rx*.29,yy-ry*.06,.135],.96,.45,"#514e42");
  }
  // Framing greenery grows against the two solid wall returns, not across
  // the 110-unit door. The paving and root overlays have no collision.
  for(const s of [-1,1]){
   const xx=x+s*73;
   mat(M.moss,()=>polygon(xx,y-24,.102,23,38,720+s,"#536047",7));
   mat(M.bark,()=>strip([xx+s*15,y-3,.16],[xx+s*2,y-39,.17],3.4,1.05,"#635d42"));
   mat(M.bark,()=>strip([xx+s*2,y-39,.17],[xx+s*13,y-56,.17],1.05,.37,"#5a513b"));
   broadPlant(xx+s*5,y-13,.13,.58,s+47);
   fern(xx+s*7,y-46,.12,.53,s+54);
   for(let i=0;i<3;i++){
    const d=xx+s*(i*6+7),yy=y-7-i*5,z=27-i*6;
    mat(M.bark,()=>tapered([d,y-.8,z+8],[d-s*6,yy,z],.72,.37,"#564d39",4));
    leaf([d-s*6,yy,z],[d+s*2,yy-11,z-6],3.2,"#6d8250","#435e41",.08,true);
   }
  }
 }
 function groundGrowth(isVisible,buildings,roadsX){
  const markers=[
   [1495,1055,4],[1625,1050,1],[1695,1056,1],[1770,1038,2],[1885,1047,4],[1952,1080,1],[2025,1030,2],[2100,1028,2],
   [2148,1063,3],[2243,1056,1],[2410,1020,3],[1515,1277,0],[1592,1281,1],[1651,1289,4],[1747,1272,1],
   [1810,1287,0],[1889,1301,3],[2005,1272,1],[2065,1290,0],[2128,1306,4],[2196,1278,2],[2413,1281,1],
   [1550,1350,3],[1594,1430,1],[2060,1415,2],[2175,1453,4],[2222,1407,1]
  ];
  const hard=(x,y,clearance)=>buildings.some(b=>x>b.x-clearance&&x<b.x+b.w+clearance&&y>b.y-clearance&&y<b.y+b.h+clearance);
  for(const [i,[x,y,k]] of markers.entries()){
   if(!isVisible(x,y,160)||hard(x,y,k===4?19:9)||roadsX.some(v=>Math.abs(x-v)<92))continue;
   mat(M.litter,()=>polygon(x,y,.079,34+rand(i)*11,23+rand(i+5)*10,i,"#5c5942",8));
   if(k===4){tree(x,y,.08,i,.82+rand(x)*.19);swordFern(x+14,y-17,.69,i+104);}
   else if(k===1){swordFern(x,y,.76+rand(i)*.19,i+8);broadPlant(x+22,y+9,.10,.52,i+47);}
   else if(k===3){tree(x,y,.09,i,.57+rand(i)*.13);broadPlant(x+11,y-25,.09,.61,i+19);}
   else {broadPlant(x,y,.081,k===0?.57:.88,i+11);fern(x-13,y+9,.10,.51,i+62);}
   if(i%4===2){
    for(let j=0;j<5;j++){
     const xx=x+(rand(i+j*10)-.46)*24,yy=y+(rand(i+j*12)-.43)*20,h=3+rand(i+j*6)*6;
     tapered([xx,yy,.10],[xx+1.2,yy,h],.62,.45,"#6d7546",4);
     T([xx+1,yy-1,h],[xx+4,yy+1,h+2],[xx-1,yy+3,h+.3],j%2?"#bb9c65":"#c2b17d");
    }
   }
  }
  for(const b of buildings){
   if(!contains(b.x+b.w*.5,b.y+b.h*.5)||b.w<90||!isVisible(b.x+b.w*.5,b.y+b.h,200))continue;
   frontage(b);
   if(colonized(b)){
    climbingWall(b);
    if(b.interior&&isVisible(b.x+b.w*.5,b.y+b.h,70))climbingWall(b,true);
    const side=b.interior?-1:1,y=b.interior?b.y:b.y+b.h;
    for(const [k,t] of [.13,.23,.78,.91].entries()){
     const x=b.x+b.w*t;
     if(isVisible(x,y,180)&&!roadsX.some(v=>Math.abs(x-v)<92))
      swordFern(x,y+side*(28+(k%2)*19),.74+(k%2)*.16,b.seed*7+k);
    }
   }else vines(b);
   for(let k=0;k<4;k++){
    const px=b.x+(b.w-28)*(k+.5)/4+14,py=b.y+b.h+11+rand(b.seed*5+k)*12;
    mat(M.moss,()=>polygon(px,py,.089,24+(k%2)*6,12,b.seed*7+k,"#5a6942",6));
    if(k%2===0)fern(px,py+10,.11,.47,k+b.seed*13);
   }
  }
 }
 // Ivy district, away from the protected den. The road remains wide open;
 // root plates and the remnants of the stone curb hug its rough edge.
 function northApproach(isVisible,buildings){
  const x=IVY_NORTH.road,min=IVY_NORTH.top,max=IVY_NORTH.bottom;
  if(!isVisible(x+55,(min+max)*.5,320))return;
  for(let y=min;y<max;y+=53){
   const length=Math.min(53,max-y);
   mat(M.road,()=>plane(x-77,y,1.246,154,length,y%2?"#3d4949":"#465151"));
   // Muted tire runs beside, not instead of, the original crossing paint.
   for(const side of [-1,1]){
    const e=x+side*76;
    polygon(x+side*28+(rand(y+2)-.5)*8,y+25,1.252,10,25,y+side,"#384244",7);
    mat(M.moss,()=>polygon(e+side*2,y+30,1.268,10+rand(y)*5,23,y+10,"#54644d",7));
    let a=[e-side*(13+rand(y)*9),y+5,1.285];
    for(let i=0;i<4;i++){
     const b=[a[0]-side*(4+rand(y+i*9)*8),a[1]+5+rand(y-i*21)*9,1.287];
     strip(a,b,1.17,.71,"#2e3837");
     if(i===1)strip(b,[b[0]+side*4,b[1]+11,b[2]],.71,.12,"#333e3c");
     a=b;
    }
   }
  }
  // Chipped granite kerbstones: varied caps and moss only at their seams.
  for(const side of [-1,1])for(let i=0;i<16;i++){
   if((i+side+4)%5===0)continue;
   const y=115+i*16.1,x0=x+side*(85+rand(i*43+side)*8),h=2.4+rand(i*7)*2.9;
   const ring=[[x0-5,y-6],[x0+3,y-7],[x0+8,y-4],[x0+6,y+6],[x0-2,y+7],[x0-6,y+4]];
   mat(M.concrete,()=>{
    for(let k=0;k<ring.length;k++){
     const a=ring[k],b=ring[(k+1)%ring.length];
     T([x0,y,h+.31],[...a,h-rand(i+k)*.71],[...b,h-rand(i+k+1)*.71],k%3?"#798177":"#8b8c7b");
     Q([...a,.8],[...b,.8],[...b,h-rand(i+k+1)*.71],[...a,h-rand(i+k)*.71],k%2?"#494f48":"#5f6659");
    }
   });
   if(i%2)mat(M.moss,()=>polygon(x0+side*3,y+.6,h+.38,5.6,5.8,i,"#53663e",5));
  }
  // Asphalt stays clear between the curbs even when the view is rotated.
  const beds=[[3158,133,0],[3168,175,1],[3130,231,0],[3159,287,2],[3153,356,0],
    [3374,123,0],[3380,172,2],[3385,226,1],[3369,295,0],[3393,359,2],
    [3415,168,1],[3440,273,2],[3427,319,1]];
  for(const [i,[x0,y,k]] of beds.entries()){
   if(!isVisible(x0,y,140)||buildings.some(b=>x0>b.x-24&&x0<b.x+b.w+24&&y>b.y-24&&y<b.y+b.h+24))continue;
   const seed=720+i*19,side=Math.sign(x0-x),s=k===2?.65:.52;
   mat(M.litter,()=>polygon(x0,y,.09,27+rand(seed)*12,17+rand(i)*10,seed,"#404b37",8));
   if(k===0){swordFern(x0,y,s,seed);}
   else {
    mat(M.bark,()=>{const root=[x0+side*6,y,.15];for(let j=0;j<3;j++){
     const end=[x0+side*(j*8-12),y+9+j*4,.10],mid=[x0+side*(2*j-4),y-9+j*5,2.2+j*.5];
     tapered(root,mid,2.95,1.28,"#584d39",4);tapered(mid,end,1.28,.32,"#73654a",3);
    }});
    broadPlant(x0+side*5,y-6,.11,k===2?.86:.61,seed);
    if(i%2)fern(x0+side*16,y+9,.11,.59,seed+18);
   }
   // Tiny horsetail stems and fading rust-colored spores sit behind the curb.
   for(let j=0;j<5;j++){
    const xx=x0+side*(8+j*4),yy=y+(rand(seed+j*13)-.55)*27,
     h=6+rand(seed+j*9)*7,tip=[xx+side*1.5,yy+.5,h];
    strip([xx,yy,0],tip,.69,.37,"#7d8151");
    T(tip,[tip[0]+side*3,tip[1]+1,tip[2]-3.5],[tip[0]-side*.8,tip[1]+3,tip[2]-.5],j%2?"#aa8d63":"#a59e61");
   }
  }
  // West-facing wall of the existing northern block. It is not a new facade
  // or collider: mesh overgrowth follows the real shell and leaves its corners.
  const hut=buildings.find(b=>b.x===3485&&b.y===90);
  if(hut&&isVisible(hut.x,hut.y+hut.h*.5,220)){
   const h=hut.roofZ||135+hut.kind%4*75,w=Math.min(hut.h,258);
   for(const [i,v] of [.22,.61,.79].entries()){
    const Y=hut.y+w*v,span=45+rand(i+73)*24,start=h*.89,height=Math.min(h*.73,101+i*24);
    mat(M.moss,()=>Q([hut.x-.18,Y-span*.42,start],[hut.x-.18,Y+span*.32,start-10],
      [hut.x-.18,Y+span*.45,start-height],[hut.x-.18,Y-span*.27,start-height*.83],"#3b5040"));
    for(let j=0;j<(compact?3:4);j++){
     const knot=t=>[hut.x-2-t*5-mix(1,3,rand(i+j)),Y+(j-1.3)*14+Math.sin(t*7+j)*6+(i-1)*t*7,start-height*t];
     for(let k=0;k<5;k++)strip(knot(k*.2),knot((k+1)*.2),1.92-k*.28,1.57-k*.28,"#5a5a3e");
     for(let k=0;k<(compact?6:8);k++){
      const t=.05+k*.115,p=knot(t),d=k%2?-1:1,l=(12+rand(411+k*17+j*3)*9)*(1-t*.34);
      const a=[p[0]-3,p[1]+d*l*.37,p[2]+l*.30],b=[p[0]-l*.46,p[1]+d*l,p[2]-l*.63],c=[p[0]-2,p[1]+d*l*.14,p[2]-l*.53];
      T(p,a,b,k%3?"#6d8a52":"#849a61");T(p,b,c,k%2?"#3a563d":"#475e37");
     }
    }
   }
  }
 }
 function car(prop){
  const a=Number(prop.dir)||0,c=Math.cos(a),s=Math.sin(a),x=prop.x,y=prop.y,k=prop.seed||1;
  const P=(u,v,z)=>[x+u*c-v*s,y+u*s+v*c,z+1.19];
  const panel=(vertices,hex,m=-1)=>{const a=vertices.map(v=>P(...v));const g=()=>Q(a[0],a[1],a[2],a[3],hex);return m<0?g():mat(m,g)};
  const tri=(vertices,hex)=>{const a=vertices.map(v=>P(...v));T(a[0],a[1],a[2],hex)};
  const north=northWreck(prop),
   body=north?"#754839":k%2?"#766d58":"#536966",light=north?"#704a3c":k%2?"#746655":"#536b60";
  polygon(x+c*5,y+s*5,1.324,36,21,k,"#313a39",10);
  const outer=[[-34,-13],[-26,-17],[24,-17],[34,-14],[34,14],[24,17],[-26,17],[-34,13]];
  const low=outer.map(([u,v])=>[u,v,4+(u<0?1:0)]),high=outer.map(([u,v])=>[u*.986,v*.974,u>23?15:u< -25?16:17]);
  for(let i=0;i<8;i++){
   const j=(i+1)%8;panel([low[i],low[j],high[j],high[i]],body,i%3===0?M.rust:M.enamel);
  }
  const verts=[-34,-21,16,34];
  for(let j=0;j<3;j++){const u=verts[j],v=verts[j+1],e=j===1?16:14,b=j===1?16:15;
   if(north&&j===2){
    // Bent bonnet and a recessed, dark engine bay; stay inside the existing shell.
    panel([[16,-16,16],[34,-14,15],[34,-8,15],[20,-10,16.5]],body,M.rust);
    panel([[16,16,16],[20,10,16.5],[34,8,15],[34,14,15]],body,M.enamel);
    panel([[16,-16,16],[20,-10,16.5],[20,10,16.5],[16,16,16]],light,M.enamel);
    panel([[31,-9,14.9],[34,-8,15],[34,8,15],[31,9,14.9]],light,M.enamel);
    panel([[20,-10,11.4],[31,-9,10.8],[31,9,10.8],[20,10,11.4]],"#282d27",M.rust);
    for(const side of [-1,1]){
     panel([[20,side*10,16.5],[31,side*9,14.9],[31,side*9,10.8],[20,side*10,11.4]],"#554032",M.rust);
     panel([[22,side*6,13.4],[29,side*6,12.6],[29,side*3.9,12.6],[22,side*3.9,13.4]],"#827a60",M.enamel);
    }
   }else panel([[u,-e,16],[v,-b,v===34?15:17],[v,b,v===34?15:17],[u,e,16]],j===1?body:light,M.enamel);
  }
  const roofA=-11,roofB=8,aL=11,aR=12,uA=-23,uB=19,f=13.5,rz=30;
  panel([[uA,-f,17],[roofA,-aL,rz],[roofA,aL,rz],[uA,f,17]],"#536f76",M.glass);
  panel([[roofB,-aR,rz],[uB,-f,17],[uB,f,17],[roofB,aR,rz]],"#536b6b",M.glass);
  panel([[roofA,-aL,rz],[roofB,-aR,rz],[roofB,aR,rz],[roofA,aL,rz]],north?"#674c40":k%2?"#5a594b":"#40594e",M.enamel);
  panel([[-10,-9.4,30.035],[-4,-8.0,30.035],[4,8.6,30.035],[-7,9.2,30.035]],"#556348",M.moss);
  if(north){
   // Uneven roof rack, rain-darkened chipped edge and a crease in the hood.
   for(const v of [-9,9]){
    panel([[-10,v,30.1],[8,v,30.1],[8,v,33.7],[-10,v,32.75]],"#443b36");
    panel([[-9,v-1.0,32.8],[8,v-1.1,33.72],[8,v+1.05,33.72],[-9,v+1.0,32.8]],"#917868");
   }
   for(const u of [-6.8,6.2])panel([[u-1.0,-9.9,33.6],[u+1,-9.9,33.6],[u+1,10.1,33.6],[u-1.0,10.1,33.6]],"#81786b");
   // Branching windshield fractures sit just above the real sloped glass, not as a sticker.
   const wind=(t,v)=>[mix(uB,roofB,t)+.065,mix(f,aR,t)*v,mix(17,rz,t)+.07];
   const cracks=[[.43,-.21,.72,-.59],[.43,-.21,.23,-.56],[.43,-.21,.13,.12],[.43,-.21,.58,.25],
    [.58,.25,.86,.41],[.58,.25,.48,.59],[.23,-.56,.19,-.83]];
   for(const [a,v,b,w] of cracks)panel([wind(a,v-.012),wind(b,w-.012),wind(b,w+.012),wind(a,v+.012)],"#a1a097");
   for(const [u,v] of [[29,-10],[21,-9],[24,10]]){
    const root=P(u,v,15.2),end=P(u-4,v+5,18.4);
    mat(M.leaf,()=>leaf(root,end,2.7,"#71865b","#476241"));
   }
  }
  for(const sign of [-1,1]){
   panel([[uA,-f*sign,17],[uB,-f*sign,17],[roofB,-aR*sign,rz],[roofA,-aL*sign,rz]],body,M.enamel);
   for(const [z0,z1,z2,z3] of [[-19,-3,-3,-10],[-1,15,7,-1]]){
    panel([[z0,-f*sign-.06*sign,18.2],[z1,-f*sign-.06*sign,18.2],[z2,-aR*sign-.07*sign,rz-2],[z3,-aL*sign-.07*sign,rz-2]],"#345053",M.glass);
   }
   panel([[-23,-17.15*sign,6.7],[24,-17.15*sign,6.7],[24,-17.15*sign,8.3],[-23,-17.15*sign,8.3]],"#51524a",M.rust);
   panel([[15,-17.13*sign,12],[22,-17.13*sign,12],[22,-17.13*sign,13.2],[15,-17.13*sign,13.2]],"#c0aa83");
   for(const u of [-21,23]){
    const center=u,half=8.6,v=sign*17.4;
    for(let j=0;j<10;j++){
     const theta=j*TAU/10,beta=(j+1)*TAU/10,at=(t,r,zz)=>[center+Math.cos(t)*r,v+zz,7.45+Math.sin(t)*r];
     panel([at(theta,half,-sign*4.4),at(beta,half,-sign*4.4),at(beta,half,sign*4.0),at(theta,half,sign*4.0)],"#333934");
     tri([[center,v+sign*4.02,7.45],at(theta,half,sign*4.02),at(beta,half,sign*4.02)],"#252c2a");
     tri([[center,v+sign*4.04,7.45],at(theta,half*.52,sign*4.04),at(beta,half*.52,sign*4.04)],j%2?"#857e66":"#647066");
    }
   }
  }
  for(const sign of [-1,1]){
   const u=sign*34.15,l=sign===1?"#c2b999":"#8e4435";
   for(const off of [-1,1])panel([[u,off*9-3.4,11],[u,off*9+3.4,11],[u,off*9+3.4,14.9],[u,off*9-3.4,14.9]],l);
   panel([[u,-13,4.8],[u,13,4.8],[u,13,7.5],[u,-13,7.5]],"#6f6452",M.rust);
  }
  panel([[34.24,-5.7,9.0],[34.24,5.7,9.0],[34.24,5.7,12.0],[34.24,-5.7,12.0]],"#3c423d");
  for(const [u0,u1,v,w] of [[21,33,-8,-3],[-31,-22,0,10],[-6,2,-8,0]]){
   if(north&&u0===21)continue;
   tri([[u0,v,u0<1&&u0>-15?30.05:16.36],[u1,w,u0<1&&u0>-15?30.05:16.36],[u0+2,w+4,u0<1&&u0>-15?30.05:16.36]],"#765d47");
  }
  return true;
 }
 function shelterRoof(b,wall){
  if(b.x!==1640||b.y!==1410||!b.interior)return false;
  const x=b.x-3,r=b.x+b.w+3,top=b.y-3,bottom=b.y+b.h+3,mid=(top+bottom)/2,
   base=wall+2.8,peak=base+21;
  // A pitched roof sits on the nonwalkable shelter, but vanishes with the old
  // cutaway before the player enters. Door, height test and contents stay reused.
  T([x,bottom,base],[x,top,base],[x,mid,peak],"#4c5147");
  T([r,top,base],[r,bottom,base],[r,mid,peak],"#605b4c");
  mat(M.slates,()=>{
   Q([x,top,base],[r,top,base],[r,mid,peak],[x,mid,peak],"#59616a");
   Q([x,mid,peak],[r,mid,peak],[r,bottom,base],[x,bottom,base],"#49575b");
   for(const s of [-1,1]){
    const yy=mid+s*1.6;
    Q([x,mid,peak+1.7],[r,mid,peak+1.7],[r,yy,peak+.61],[x,yy,peak+.61],"#6c6c60");
   }
  });
  for(const edge of [top,bottom]){
   mat(M.bark,()=>Q([x,edge,base-1.7],[r,edge,base-1.7],[r,edge,base+.52],[x,edge,base+.52],"#45493e"));
   for(let j=1;j<6;j++){const u=mix(x,r,j/6),z=base+1;leaf([u,edge,z],[u+10,edge+(edge===top?8:-8),z+2],2.8,j%2?"#4f6337":"#647648","#475b38");}
  }
  return true;
 }
 function dogAlley(isVisible,buildings){
  // Low brush grows against existing collapsed walls, not in the dog track.
  const wall=buildings.find(b=>b.seed===91&&b.x===1990&&b.y===835);
  if(!wall||!isVisible(2095,1092,165))return;
  for(const [j,[x,y]] of [[2066,1060],[2194,1067],[2181,1096]].entries()){
   mat(M.moss,()=>polygon(x,y,1.27,16+j*4,9,260+j,"#536244",7));
   mat(M.litter,()=>polygon(x+9,y+11,1.29,13,6,275+j,"#514c3d",6));
   if(j===1)swordFern(x+4,y,.46,332);
   else broadPlant(x+4,y,.10,.48+j*.05,320+j*12);
  }
  for(let i=0;i<7;i++){
   const x=2001+i*9,y=1046+(i%3)*4,z=.85+i%2*.48;
   mat(M.concrete,()=>polygon(x,y,z,6+i%3,5,385+i,i%2?"#726f59":"#88816c",5));
  }
  for(let i=0;i<5;i++){
   const x=1997+i*12, y=1044.8, z=8+(i%3)*5;
   mat(M.bark,()=>strip([x,y,z],[x+6,y+4,2],1.36,.51,"#4e5940"));
   mat(M.leaf,()=>leaf([x+1,y+.35,z-1],[x+10,y+1.8,z-5],3.4,"#617748","#425836",.2,true));
  }
 }
 function supplyAlley(isVisible,buildings){
  // The surfaces share the real delivery coordinates; nothing blocks a paw.
  const site=global.WildRuinSupply?.location(buildings);
  if(!site||!isVisible(site.corner.x,site.corner.y,147))return;
  for(const [q,width,heat] of [[site.safe,30,"#657553"],[site.bench,24,"#647e82"]]){
   const x=q.x,y=q.y,z=1.48;
   mat(M.concrete,()=>polygon(x,y,z,width,16,x+y,heat,7));
   for(const d of [-1,1])mat(M.moss,()=>polygon(x+d*width*.78,y+7,z+.018,9,7,x+d,"#495e45",6));
   for(let j=-1;j<=1;j++)strip([x+j*6-4,y-5,z+.035],[x+j*6+3,y+6,z+.035],.38,.56,"#889185");
  }
  for(const d of [-1,1]){
   const x=site.corner.x+d*11,y=site.corner.y+5;
   mat(M.litter,()=>polygon(x,y,1.489,10,5,x+y,"#52654c",6));
  }
 }
 return {shelterRoof,sapling,streetGrowth,colonized,viewport,district(o,isVisible){viewport(o.vw);
   pavement(isVisible,o.roadsX||[],o.roadsY||[]);groundGrowth(isVisible,o.buildings||[],o.roadsX||[]);
   northApproach(isVisible,o.buildings||[]);salvageThreshold(isVisible,o.buildings||[]);supplyAlley(isVisible,o.buildings||[]);dogAlley(isVisible,o.buildings||[])},
  car(prop){return (contains(prop.x,prop.y)||northWreck(prop))&&car(prop)}};
}
global.WildUrbanJungleArt=Object.freeze({contains,materials:M,makeArt});
})(window);
