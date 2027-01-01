import * as THREE from './vendor/three.module.js';
import {catalogue} from './detection-catalogue.mjs';
const stage=document.getElementById('stage');
const scene=new THREE.Scene();scene.background=new THREE.Color('#171310');
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.65:2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;stage.appendChild(renderer.domElement);
const camera=new THREE.PerspectiveCamera(46,1,.1,50); camera.position.set(1.15,1.03,.25);camera.lookAt(0,.97,-.40);
// R13 room candidate: actual source of warm light lies below the ceiling.
// One shadow pass, not a point-light cube map; soft ambient remains for anomaly readability.
const ambient=new THREE.HemisphereLight(0xffe6cc,0x4b423d,.62);scene.add(ambient);scene.fog=new THREE.FogExp2(0x1a120c,.040);
const lamp=new THREE.PointLight(0xffddb0,7.5,8);lamp.position.set(0,2.83,0);lamp.castShadow=false;scene.add(lamp);
const roomKey=new THREE.SpotLight(0xffe7c4,6.7,7,1.18,.88,1.45);roomKey.position.set(0,2.81,0);roomKey.target.position.set(0,.05,0);roomKey.castShadow=true;const shadowRes=innerWidth<700?1024:2048;roomKey.shadow.mapSize.set(shadowRes,shadowRes);roomKey.shadow.camera.near=.25;roomKey.shadow.camera.far=6.7;roomKey.shadow.radius=2.5;roomKey.shadow.normalBias=.005;roomKey.shadow.bias=-.00016;scene.add(roomKey,roomKey.target);
const fill=new THREE.DirectionalLight(0xffe9cf,.44);fill.position.set(2,1.7,2.6);scene.add(fill);const r36WindowBounce=new THREE.DirectionalLight(0x8ea9c8,.17);r36WindowBounce.position.set(-2.7,1.8,-1.1);scene.add(r36WindowBounce);
// Authored room atlas A, a single 4×4 material image. No newly generated textures.
let seed=108;const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const atlas=new THREE.TextureLoader().load('./A_room_material_atlas.png');atlas.colorSpace=THREE.SRGBColorSpace;atlas.generateMipmaps=true;atlas.minFilter=THREE.LinearMipmapLinearFilter;atlas.magFilter=THREE.LinearFilter;atlas.anisotropy=Math.min(12,renderer.capabilities.getMaxAnisotropy());
const propClones=[];const propsAtlas=new THREE.TextureLoader().load('./C_props_photo_atlas.png',()=>{for(const t of propClones)t.needsUpdate=true});propsAtlas.colorSpace=THREE.SRGBColorSpace;propsAtlas.generateMipmaps=true;propsAtlas.minFilter=THREE.LinearMipmapLinearFilter;propsAtlas.magFilter=THREE.LinearFilter;propsAtlas.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
function propsCrop(x0,y0,x1,y1){let t=propsAtlas.clone();t.offset.set(x0/1254,1-y1/1254);t.repeat.set((x1-x0)/1254,(y1-y0)/1254);propClones.push(t);t.needsUpdate=true;return t}
function propMat(x0,y0,x1,y1,r=.82){return new THREE.MeshStandardMaterial({map:propsCrop(x0,y0,x1,y1),roughness:r,metalness:0,bumpMap:propsCrop(x0,y0,x1,y1),bumpScale:.005})}
const crtPhotoFront=propMat(2,2,416,416,.73),crtSide=propMat(461,75,807,376,.81),crtBack=new THREE.MeshStandardMaterial({color:0x4e3027,roughness:.89});
const sobaPhoto=propMat(3,838,415,1251,.65),cottonPhoto=propMat(426,844,828,1246,.93);
function roomMaterial(m,i){
 if(i!==0&&i!==2&&i!==8)return m;
 const cell=[i%4,Math.floor(i/4)],kind=i===2?'wall':i===0?'tatami':'wood';
 m.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 vRoomLocal; varying vec3 vRoomNormal; varying vec3 vRoomWorld;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRoomLocal=position;vRoomNormal=normal;vRoomWorld=(modelMatrix*vec4(position,1.0)).xyz;');
 s.fragmentShader='varying vec3 vRoomLocal; varying vec3 vRoomNormal; varying vec3 vRoomWorld;\nvec2 rwMirror(vec2 z){return 1.0-abs(mod(z,2.0)-1.0);}\n'+s.fragmentShader.replace('#include <map_fragment>',`
  vec3 rn=abs(vRoomNormal);vec2 rp=rn.y>0.5?vRoomLocal.xz:rn.x>0.5?vRoomLocal.zy:vRoomLocal.xy;
  vec2 cell=vec2(${cell[0]}.0,${3-cell[1]}.0);
  vec2 uv1;vec2 uv2;float roomVar;
  ${kind==='wall'?
   'uv1=rwMirror(rp/vec2(.83,.76)+vec2(.27,.39));uv2=rwMirror(vec2(-rp.y,rp.x)/vec2(.69,.95)+vec2(.57,.21));roomVar=(.91+.075*sin(rp.x*.85+rp.y*.47)*sin(rp.y*1.25-rp.x*.35))*(.85+.15*smoothstep(.02,1.15,vRoomWorld.y));':
   kind==='tatami'?
   'uv1=rwMirror(rp/vec2(.55,.44)+vec2(.3,.4));uv2=rwMirror(rp/vec2(.55,.44)+vec2(.8,.15));roomVar=(.96+.035*sin(rp.x*4.0+rp.y*1.8))*(.82+.18*smoothstep(.02,.75,min(3.0-abs(vRoomWorld.x),2.5-abs(vRoomWorld.z))));':
   'uv1=rwMirror(rp/vec2(.68,1.68)+vec2(.32,.22));uv2=rwMirror(rp/vec2(.68,1.68)+vec2(.66,.47));roomVar=.94+.05*sin(rp.x*3.0+rp.y*.5);'}
  vec2 a1=(cell+vec2(.09)+uv1*.82)/4.0;
  vec2 a2=(cell+vec2(.09)+uv2*.82)/4.0;
  vec4 tex1=texture2D(map,a1),tex2=texture2D(map,a2);
  diffuseColor*=mix(tex1,tex2,${kind==='wall'?'0.48':kind==='tatami'?'0.10':'0.22'})*vec4(vec3(roomVar),1.0);
 `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 rn36=abs(vRoomNormal); vec2 p36=rn36.y>.5?vRoomLocal.xz:rn36.x>.5?vRoomLocal.zy:vRoomLocal.xy;
 float h36;
 ${kind==='tatami'?'h36=.0018*sin(p36.x*240.0+sin(p36.y*78.0)*.8)+.0012*sin(p36.y*170.0);':kind==='wall'?'h36=.0028*sin(p36.x*91.0+sin(p36.y*53.0))*sin(p36.y*107.0)+.0013*sin(p36.x*42.0+p36.y*67.0);':'h36=.0030*sin(p36.x*85.0+sin(p36.y*17.0)*2.0)+.0016*sin(p36.x*149.0+p36.y*4.0);'}
 vec3 dx36=dFdx(-vViewPosition),dy36=dFdy(-vViewPosition);
 vec3 rx36=cross(dy36,normal),ry36=cross(normal,dx36);
 float det36=dot(dx36,rx36);
 vec3 grad36=sign(det36)*(dFdx(h36)*rx36+dFdy(h36)*ry36);
 normal=normalize(max(abs(det36),1e-7)*normal-grad36*.65);
 `);};
 m.customProgramCacheKey=()=> 'room-realgrain-r36-'+i;return m;
}
const materials={};function mapped(i){return materials[i]??=new THREE.MeshStandardMaterial({map:atlas,bumpMap:atlas,bumpScale:[0,2,8].includes(i)?.007:.003,roughness:[6,7].includes(i)?.38:[1,8,14,15].includes(i)?.66:.88,metalness:[14,15].includes(i)?.10:0})}
function uv(g,i){let a=g.attributes.uv;const edges=[0,314,627,941,1254],col=i%4,row=Math.floor(i/4),x0=edges[col]+12,x1=edges[col+1]-12,y0=edges[row]+12,y1=edges[row+1]-12;for(let q=0;q<a.count;q++)a.setXY(q,(x0+a.getX(q)*(x1-x0))/1254,1-(y1-a.getY(q)*(y1-y0))/1254);a.needsUpdate=true;return g}
const mat=(c,r=.7)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
const targets=new Map();function registered(id,ob){ob.userData.target=id;targets.set(id,ob);return ob}function group(id,x=0,y=0,z=0){let o=new THREE.Group();o.position.set(x,y,z);scene.add(o);return registered(id,o)}
// One authored B atlas: rows father/mother/daughter/son; columns face/hair/sweater/lower cloth.
// UVs never cross the 4×4 cell boundaries. Photo front mapped only on sculpted head, no rectangular card.
const familyTexture=new THREE.TextureLoader().load('./B_family_material_atlas.png');
familyTexture.colorSpace=THREE.SRGBColorSpace;familyTexture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());familyTexture.generateMipmaps=true;familyTexture.minFilter=THREE.LinearMipmapLinearFilter;familyTexture.magFilter=THREE.LinearFilter;
const faceTexture=new THREE.TextureLoader().load('./H_family_faces_highres_atlas.png');faceTexture.colorSpace=THREE.SRGBColorSpace;faceTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());faceTexture.generateMipmaps=true;faceTexture.minFilter=THREE.LinearMipmapLinearFilter;faceTexture.magFilter=THREE.LinearFilter;
const faceOrigin=row=>[row%2*627,Math.floor(row/2)*627];
const faceCX=[318,326,315,330],faceCY=[330,332,338,342],faceHalfX=[207,202,198,200],faceHalfY=[214,208,211,216];
// Measured face-skin silhouette per H photo. Fade into procedural skin before reaching background, ears or hair.
const skinRows=[100,155,220,285,350,415,480,525,551],skinWidths=[[100,146,183,187,175,151,112,72,50],[86,123,160,171,165,145,105,69,48],[96,137,170,178,165,145,105,69,48],[96,141,180,189,177,151,115,78,50]];
function skinWidth(row,py){for(let i=0;i<skinRows.length-1;i++)if(py<=skinRows[i+1])return THREE.MathUtils.lerp(skinWidths[row][i],skinWidths[row][i+1],THREE.MathUtils.clamp((py-skinRows[i])/(skinRows[i+1]-skinRows[i]),0,1));return skinWidths[row].at(-1)}

const familyMats=Array.from({length:4},(_,row)=>Array.from({length:4},(_,col)=>new THREE.MeshStandardMaterial({map:familyTexture,bumpMap:familyTexture,bumpScale:col===1?.004:col===2?.008:.004,roughness:col===1?.70:.87,metalness:0})));
const faceSkins=[0xb88d76,0xbc907d,0xb98e79,0xbe9178];
const rowBounds=[0,314,627,941,1254],colBounds=[0,314,627,941,1254],atlasSide=1254;
function familyUV(g,row,col,pad=12){let a=g.attributes.uv;const x0=colBounds[col]+pad,x1=colBounds[col+1]-pad,y0=rowBounds[row]+pad,y1=rowBounds[row+1]-pad;for(let i=0;i<a.count;i++)a.setXY(i,(x0+a.getX(i)*(x1-x0))/atlasSide,1-(y1-a.getY(i)*(y1-y0))/atlasSide);a.needsUpdate=true;return g}
function familyEll(rx,ry,rz,x,y,z,row,col,p){let o=mesh(familyUV(new THREE.SphereGeometry(1,24,16),row,col),familyMats[row][col],x,y,z,p);o.scale.set(rx,ry,rz);return o}
function faceMaterial(row,normalFamily=false){let m=new THREE.MeshStandardMaterial({map:faceTexture,bumpMap:faceTexture,bumpScale:.0017,color:faceSkins[row],roughness:.84,metalness:0});
 m.onBeforeCompile=shader=>{shader.vertexShader='attribute float faceBlend; varying float vFaceBlend;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFaceBlend = faceBlend;');shader.fragmentShader='varying float vFaceBlend;\n'+shader.fragmentShader.replace('#include <map_fragment>','vec4 facePhoto = texture2D(map, vMapUv);\ndiffuseColor.rgb = mix(diffuseColor.rgb,facePhoto.rgb,vFaceBlend);');if(normalFamily)shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.16;')};
 m.customProgramCacheKey=()=> normalFamily?'heisei-face-blend-r25-family':'heisei-face-blend-v1';return m}
const smooth=(a,b,x)=>{let t=THREE.MathUtils.clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
function head(row,p,y){let geo=new THREE.SphereGeometry(1,64,48),pos=geo.attributes.position,uvs=geo.attributes.uv,weights=[];
 // y=0 is midface. Source face crop is registered about x=157 px, eyes at y≈142 px of each cell.
 const rx=[.120,.119,.113,.115][row],ry=[.174,.172,.170,.164][row],rz=[.123,.120,.116,.119][row];
 for(let i=0;i<pos.count;i++){let x=pos.getX(i),a=pos.getY(i),z=pos.getZ(i),front=Math.max(0,z);let jaw=(1-.22*(1-smooth(-.93,-.24,a)))*(1+.065*Math.exp(-Math.pow((a-.18)/.40,2))); // continuous temporal/cheek/mandible taper
  let nose=.235*Math.exp(-Math.pow(x/.16,2)-Math.pow((a+.055)/.30,2))*smooth(.3,.82,z);
  let cheek=.035*Math.exp(-Math.pow((Math.abs(x)-.49)/.22,2)-Math.pow((a+.16)/.25,2))*front;
  let lips=.028*Math.exp(-Math.pow(x/.29,2)-Math.pow((a+.43)/.105,2))*front;
  let chin=.058*Math.exp(-Math.pow(x/.36,2)-Math.pow((a+.73)/.18,2))*front;
  let sockets=-.028*(Math.exp(-Math.pow((x-.32)/.16,2)-Math.pow((a-.23)/.14,2))+Math.exp(-Math.pow((x+.32)/.16,2)-Math.pow((a-.23)/.14,2)))*front;
  pos.setXYZ(i,x*rx*jaw,a*ry+.017*(1-smooth(-.96,-.66,a)),(z+nose+sockets+cheek+lips+chin)*rz);
  let [ox,oy]=faceOrigin(row),py=THREE.MathUtils.clamp(faceCY[row]-a*faceHalfY[row],103,551),rawX=x*faceHalfX[row],half=skinWidth(row,py),px=faceCX[row]+THREE.MathUtils.clamp(rawX,-half,half);
  uvs.setXY(i,(ox+px)/1254,1-(oy+py)/1254);
  weights.push(smooth(-.09,.39,z)*smooth(-1,-.88,a)*(1-smooth(.87,.99,a))*smooth(0,32,half-Math.abs(rawX)));
 }
 geo.setAttribute('faceBlend',new THREE.Float32BufferAttribute(weights,1));geo.computeVertexNormals();pos.needsUpdate=true;uvs.needsUpdate=true;
 let o=mesh(geo,faceMaterial(row,['父','母','弟'].includes(p.name)),0,y,0,p);o.receiveShadow=false;o.name='sculpted-face-'+row;return {o,rx,ry,rz};
}
function scalp(row,p,headInfo,y){let {rx,ry,rz}=headInfo;let pos=[],tex=[],idx=[],N=96,M=32;
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){let phi=i/N*Math.PI*2,zf=Math.cos(phi),front=smooth(-.10,.93,zf),side=Math.pow(Math.sin(phi),2);
  // Smooth connected cap: mother's rounded bob wraps over side/back, never separate ear-side balls.
  let part=.054*Math.sin(phi*2+.65)+.024*Math.sin(phi*5+.8);
  const hairline=[.83,.94,1.03,1.00][row],back=[2.12,2.57,2.33,2.23][row];
  let limit=back+(hairline-back)*front+part*(.7+.3*front)+.035*Math.sin(phi*11);
  let th=j/M*limit,mid=Math.sin(th),wave=(row===1?.035:.021)*Math.sin(phi*8+th*5)*mid+.012*Math.sin(phi*17-th*9)*mid;
  let bob=row===1?.22*side*smooth(.80,1.70,th)*(1-.48*smooth(2.05,2.65,th)):0;
  let widen=1.08+wave+bob;
  pos.push(Math.sin(phi)*mid*rx*widen,Math.cos(th)*ry*1.075-(row===1?.014*side*smooth(1.1,2.15,th):0),Math.cos(phi)*mid*rz*(1.08+wave+.035*(1-front)));tex.push(i/N,1-j/M);
 }
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+N+1;idx.push(a,b,a+1,a+1,b,b+1)}
 let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(tex,2));g.setIndex(idx);g.computeVertexNormals();
 let o=mesh(familyUV(g,row,1),familyMats[row][1],0,y,0,p);o.name='hair-cap-'+row;
 if(row===2){familyEll(rx*.94,ry*1.30,rz*.55,0,y-.13,-rz*.70,row,1,p)}
}
// Continuous body silhouette in local coordinates: varying cross-section with softly rounded shoulders.
function bodyLoft(row,p){
 const rings=[[.30,.173,.124],[.36,.205,.142],[.48,.220,.150],[.61,.220,.146],[.70,.231,.132],[.75,.225,.132],[.79,.194,.115],[.82,.119,.086],[.855,.075,.069],[.875,.069,.062]];
 let pos=[],uvs=[],idx=[],N=48;
 for(let j=0;j<rings.length;j++)for(let i=0;i<=N;i++){let a=i/N*Math.PI*2,[y,x,z]=rings[j];pos.push(Math.sin(a)*x,y,Math.cos(a)*z-.015+(.025*smooth(.5,.87,y)));uvs.push(i/N,j/(rings.length-1))}
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+N+1;idx.push(a,a+1,b,a+1,b+1,b)}
 let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(idx);g.computeVertexNormals();return mesh(familyUV(g,row,2),familyMats[row][2],0,0,0,p)
}
function sleeveBetween(p,row,a,b,r1,r2){let A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),D=B.clone().sub(A);let geom=familyUV(new THREE.CylinderGeometry(r2,r1,D.length(),24,8),row,2);let o=mesh(geom,familyMats[row][2],...A.clone().add(B).multiplyScalar(.5).toArray(),p);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),D.normalize());return o}
// A single curved tapered mesh per sleeve, avoiding the previous two disconnected pipe elbows.
function softSleeve(p,row,s){const sleevePoints=row===0?[[s*.096,.710,.008],[s*.210,.695,.030],[s*.274,.602,.190],[s*.183,.627,.353],[s*.133,.642,.504]]:[[s*.096,.710,.008],[s*.213,.695,.025],[s*.265,.565,.12],[s*.23,.503,.235],[s*.185,.49,.335]];const path=new THREE.CatmullRomCurve3(sleevePoints.map(v=>new THREE.Vector3(...v)));let frames=path.computeFrenetFrames(32,false),pos=[],uvs=[],idx=[],N=24,M=32;
 for(let j=0;j<=M;j++){let t=j/M,c=path.getPointAt(t),r=THREE.MathUtils.lerp(.078,row===0?.037:.048,t);for(let i=0;i<=N;i++){let a=i/N*Math.PI*2,v=c.clone().addScaledVector(frames.normals[j],Math.cos(a)*r).addScaledVector(frames.binormals[j],Math.sin(a)*r);pos.push(...v.toArray());uvs.push(i/N,t)}}
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+N+1;idx.push(a,b,a+1,a+1,b,b+1)}
 let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(idx);g.computeVertexNormals();let o=mesh(familyUV(g,row,2),familyMats[row][2],0,0,0,p);return o
}
function neckLoft(row,p){
 let pos=[],uvs=[],idx=[],N=48;
 const rings=[[.846,.078,.073,-.005],[.881,.064,.060,-.008],[.922,.055,.052,-.014],[.957,.061,.070,-.014],[.994,.079,.078,-.018]];
 for(let j=0;j<rings.length;j++)for(let i=0;i<=N;i++){let a=i/N*Math.PI*2,[y,x,z,cz]=rings[j],[ox,oy]=faceOrigin(row);pos.push(Math.sin(a)*x,y,cz+Math.cos(a)*z);let px=faceCX[row]+Math.sin(a)*63,py=599-j*14;uvs.push((ox+px)/1254,1-(oy+py)/1254)}
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+N+1;idx.push(a,a+1,b,a+1,b+1,b)}
 let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(idx);g.computeVertexNormals();
 let o=mesh(g,new THREE.MeshStandardMaterial({map:faceTexture,color:0xf1e8df,roughness:.94}),0,0,0,p);o.receiveShadow=false;return o
}
const dark=mat(0x30231c),hair=mat(0x221a16),eye=mat(0x25221e),white=mat(0xe7ded1),noodle=mat(0xbfa16b),soup=mat(0x806344),shoji=mat(0xe9d5ab),red=mat(0x6d342f);
function mesh(g,m,x,y,z,p=scene){let o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function tiledWall(w,h,d){const repeat=(n)=>Math.max(1,Math.round(n/.7));let geo=new THREE.BoxGeometry(w,h,d,repeat(w),repeat(h),repeat(d)).toNonIndexed(),v=geo.attributes.uv,P=geo.attributes.position;for(let k=0;k<v.count;k+=3){let x1=P.getX(k),y1=P.getY(k),z1=P.getZ(k),x2=P.getX(k+1),y2=P.getY(k+1),z2=P.getZ(k+1),x3=P.getX(k+2),y3=P.getY(k+2),z3=P.getZ(k+2);let nx=Math.abs((y2-y1)*(z3-z1)-(z2-z1)*(y3-y1)),ny=Math.abs((z2-z1)*(x3-x1)-(x2-x1)*(z3-z1));let U=nx>ny&&nx>.000001?repeat(d):repeat(w),V=ny>nx&&ny>.000001?repeat(d):repeat(h);let cu=Math.floor((v.getX(k)+v.getX(k+1)+v.getX(k+2))*U/3),cv=Math.floor((v.getY(k)+v.getY(k+1)+v.getY(k+2))*V/3);for(let q=k;q<k+3;q++)v.setXY(q,THREE.MathUtils.clamp(v.getX(q)*U-cu,0,1),THREE.MathUtils.clamp(v.getY(q)*V-cv,0,1))}v.needsUpdate=true;return geo}
function r36BeveledBox(w,h,d){
 const r=Math.min(.018,Math.min(w,h,d)*.17),half=[w/2,h/2,d/2],g=new THREE.BoxGeometry(w,h,d,10,10,10),a=g.attributes.position,n=g.attributes.normal;
 const p=new THREE.Vector3(),c=new THREE.Vector3(),v=new THREE.Vector3();
 for(let j=0;j<a.count;j++){p.fromBufferAttribute(a,j);c.set(Math.max(-half[0]+r,Math.min(half[0]-r,p.x)),Math.max(-half[1]+r,Math.min(half[1]-r,p.y)),Math.max(-half[2]+r,Math.min(half[2]-r,p.z)));v.copy(p).sub(c).normalize();p.copy(c).addScaledVector(v,r);a.setXYZ(j,p.x,p.y,p.z);n.setXYZ(j,v.x,v.y,v.z)}a.needsUpdate=true;n.needsUpdate=true;return g;
}
function box(w,h,d,x,y,z,i,p=scene){let g=((typeof i==='number'&&[1,6,7,8,10,12,14,15].includes(i))||i?.userData?.r7)&&Math.min(w,h,d)>=.024&&Math.max(w,h,d)<=3?r36BeveledBox(w,h,d):new THREE.BoxGeometry(w,h,d);let m=typeof i==='number'?mapped(i):i;if((i===2)||(i===0&&h<.1)){m=roomMaterial(m.clone(),i)}return mesh(typeof i==='number'?uv(g,i):g,m,x,y,z,p)}
function ell(rx,ry,rz,x,y,z,i,p=scene){let g=new THREE.SphereGeometry(1,i?.userData?.r7?32:16,i?.userData?.r7?24:12);let o=mesh(typeof i==='number'?uv(g,i):g,typeof i==='number'?mapped(i):i,x,y,z,p);o.scale.set(rx,ry,rz);return o}
function cyl(r1,r2,h,x,y,z,i,p=scene){let g=new THREE.CylinderGeometry(r1,r2,h,i?.userData?.r7?32:20);return mesh(typeof i==='number'?uv(g,i):g,typeof i==='number'?mapped(i):i,x,y,z,p)}
// Proper alternating tatami arrangement with woven reed texture and cloth edging.
const floorRoot=new THREE.Group();scene.add(floorRoot);
box(6,.18,5,0,-.10,0,1,floorRoot).castShadow=false;
const tatamiBorder=mat(0x30483c,.92);
for(let z=-1.875;z<=1.875;z+=1.25){for(let x of [-1.5,1.5]){const tile=box(2.96,.040,1.215,x,.013,z,0,floorRoot);tile.castShadow=false;for(const sign of [-1,1])box(2.98,.008,.037,x,.037,z+sign*.609,tatamiBorder,floorRoot).castShadow=false;}}
for(const z of [-2.46,2.46])box(6,.045,.055,0,.026,z,8,floorRoot);
box(6,.12,5,0,3.21,0,10).castShadow=false;box(.12,3.15,5,3.04,1.575,0,2);box(6,3.15,.12,0,1.575,2.56,2);
const backWall=registered("wallBack",box(6,3.15,.15,0,1.575,-2.54,2));
// Real side-wall openings. Retain wallSide origin and ownership for its existing movement/tint/decals.
const sideWall=group("wallSide",-3.04,1.575,0);
function sideWallSection(z0,z1,y0,y1){if(z1-z0>.002&&y1-y0>.002){let m=box(.15,y1-y0,z1-z0,0,(y0+y1)/2-1.575,(z0+z1)/2,2,sideWall);m.name='side-wall-actual-section';return m}}
sideWallSection(-2.5,.685,0,3.15);sideWallSection(.685,1.555,0,1.44);sideWallSection(.685,1.555,2.38,3.15);sideWallSection(1.555,1.60,0,3.15);sideWallSection(1.60,2.50,2.05,3.15);

for(let x of [-2.95,0,2.95]){if(x===0){const p=group('centerPillar',0,1.575,-2.43);box(.13,3.15,.16,0,0,0,1,p).name='r18-normal-pillar'}else box(.13,3.15,.16,x,1.575,-2.43,1)}
box(6,.12,.19,0,2.99,-2.43,1);box(.18,.12,5,-2.94,2.99,0,1);
// Sliding shoji and tokonoma-style shelf.
const doors=[];for(let i=0;i<2;i++){let x=-1.99+i*1.12;const d=group("door"+i,x,0,-2.36);doors.push(d);box(1.08,2.22,.09,0,1.2,0,4,d);for(let k=0;k<5;k++)box(1.08,.032,.11,0,.18+.51*k,.06,1,d);for(let k=0;k<4;k++)box(.035,2.22,.11,-.51+.34*k,1.2,.06,1,d)}
box(1.25,.4,.57,1.84,.26,-1.98,8);box(1.25,.06,.60,1.84,.49,-1.98,8);
// CRT on cabinet, convex screen and speaker buttons.
const tv=group("tv",1.84,.8645,-1.94);tv.scale.setScalar(.65);
// Actual orthographic CRT front: whole square front photograph on the physical cabinet, real grille/buttons are not duplicated.
const tvCabinet=mesh(new THREE.BoxGeometry(1.06,1.06,.69),crtBack,0,0,0,tv);tvCabinet.name='CRT physical cabinet';
const photoFront=mesh(new THREE.PlaneGeometry(1.06,1.06),crtPhotoFront,0,0,.3455,tv);photoFront.name='CRT photo cabinet front';for(let side of [-1,1]){let f=mesh(new THREE.PlaneGeometry(.69,1.06),crtSide,side*.531,0,0,tv);f.rotation.y=side*Math.PI/2;f.name='CRT photo ventilation side'}
const crtScreenPhoto=propsCrop(43,47,374,302);
const crtGlassPhoto=propsCrop(846,10,1242,407);
const normalTVTexture=new THREE.TextureLoader().load('./newyear-news-female.webp');normalTVTexture.colorSpace=THREE.SRGBColorSpace;normalTVTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const screenMat=new THREE.MeshStandardMaterial({map:normalTVTexture,emissiveMap:normalTVTexture,color:0xd1d9dc,emissive:0x929ba9,emissiveIntensity:.67,roughness:.42});
function glassGeometry(){const p=[],u=[],idx=[],N=32,M=24;for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){let x=i/N*2-1,y=j/M*2-1;x*=1-.075*Math.pow(Math.abs(y),6);y*=1-.075*Math.pow(Math.abs(x),6);p.push(.420*x,.323*y,.024*(1-x*x)*(1-y*y));u.push(i/N,j/M)}for(let j=0;j<M;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+N+1;idx.push(a,a+1,b,a+1,b+1,b)}let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(idx);g.computeVertexNormals();return g}
const screen=mesh(glassGeometry(),screenMat,0,.087,.3465,tv);screen.name='photo CRT glass exact aperture';screen.castShadow=false;screen.receiveShadow=false;const crtSurfaceGlare=mesh(glassGeometry(),new THREE.MeshBasicMaterial({map:crtGlassPhoto,transparent:true,opacity:.13,depthWrite:false,color:0xa5a5a5}),0,.087,.349,tv);crtSurfaceGlare.name='CRT subtle glass glare';crtSurfaceGlare.castShadow=false;crtSurfaceGlare.receiveShadow=false;
const ant=box(.022,.42,.022,.04,.72,0,dark,tv);ant.rotation.z=.3;
// Kotatsu, separate cloth sides and wood top; four real seated figures.
const kotatsu=group("kotatsu");kotatsu.scale.set(.60,.72,.68);box(2.65,.22,1.8,0,.11,.12,13,kotatsu);box(2.37,.54,1.63,0,.37,.12,13,kotatsu);const tableTop=box(2.29,.10,1.54,0,.70,.12,8,kotatsu);tableTop.material=roomMaterial(tableTop.material.clone(),8);
function person(name,x,z,rot,scale,row){let p=new THREE.Group();p.name=name;p.position.set(x,0,z);p.rotation.y=rot;p.scale.setScalar(scale);scene.add(p);
 const skin=mat(faceSkins[row],.95);ell(.30,.085,.35,0,.065,.02,13,p);
 const torso=bodyLoft(row,p);torso.name='continuous-knit-torso';
 familyEll(.165,.135,.27,-.105,.265,.16,row,3,p).name='seated-leg-left';familyEll(.165,.135,.27,.105,.265,.16,row,3,p).name='seated-leg-right';
 for(let s of [-1,1]){const sleeve=softSleeve(p,row,s);sleeve.name="sleeve-"+s;if(row===0){
  // R25: Dad’s wrists and both open hands rest naturally on the actual table top, palm-down.
  const wrist=ell(.034,.024,.045,s*.133,.630,.511,skin,p);wrist.name="palm-"+s+"-wrist";wrist.rotation.x=-.15;
  const palm=ell(.048,.020,.051,s*.133,.617,.550,skin,p);palm.name="palm-"+s;palm.rotation.y=s*.055;
  for(let k=0;k<4;k++){const x=s*(.096+k*.023),len=[.030,.038,.035,.026][k],z=.586+(k===1?.006:k===2?.003:0);const digit=ell(.012,.014,len,x,.609,z,skin,p);digit.name="digit-"+s+"-"+k;digit.rotation.x=.10;digit.rotation.y=s*(.08-.055*k);const nail=ell(.008,.004,.013,x,.623,z+len*.65,mat(0xbfa793,.77),p);nail.name="digit-"+s+"-"+k+"-nail";nail.rotation.y=digit.rotation.y;}
  const thumb=ell(.016,.018,.034,s*.085,.614,.547,skin,p);thumb.name="thumb-"+s;thumb.rotation.y=-s*.46;
  // Hidden pick-only surface is enabled only when the corresponding hands disappear.
  const proxy=box(.118,.035,.154,s*.132,.619,.566,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}),p);proxy.name="r25-empty-dad-hand-"+s;proxy.userData.anomalyEmptyHit=true;proxy.visible=false;proxy.castShadow=false;proxy.receiveShadow=false;continue}
  let hand=ell(.044,.025,.047,s*.185,.486,.372,skin,p);hand.name="palm-"+s;hand.rotation.y=s*.14;for(let k=0;k<4;k++){let x=s*(.154+k*.019),z=.403,len=[.036,.047,.043,.030][k];let digit=ell(.011,.015,len,x,.482,z,skin,p);digit.name="digit-"+s+"-"+k;digit.rotation.x=.20+.04*k;digit.rotation.y=s*(.08-.055*k)}let thumb=ell(.015,.018,.033,s*.141,.490,.377,skin,p);thumb.name="thumb-"+s;thumb.rotation.y=-s*.55}
 // The fabric illustration supplies the apron/collar; no duplicate front plate.
 neckLoft(row,p);
 const collar=mesh(familyUV(new THREE.TorusGeometry(.074,.012,12,48),row,2),familyMats[row][2],0,.865,0,p);collar.rotation.x=Math.PI/2;collar.scale.set(1,.94,1);collar.name='knit collar';const H=head(row,p,1.050);scalp(row,p,H,1.060);
 for(let side of [-1,1]){if(row===1)continue;let ear=ell(.015,.032,.018,side*H.rx*.96,1.058,-.008,skin,p);ear.rotation.z=side*.13;ear.receiveShadow=false;ear.name='head-ear-'+row}
 return p}
const people=[person('父',-1.10,.10,Math.PI/2,.92,0),person('母',0,-1.06,0,.91,1),person('姉',1.12,.10,-Math.PI/2,.84,2),null]; // Player: younger brother, first-person camera only.
people.forEach((p,i)=>{if(p)registered('family'+i,p)});const clock=group('clock',.78,2.60,-2.34);clock.scale.setScalar(.80);cyl(.25,.25,.055,0,0,0,14,clock).rotation.x=Math.PI/2;cyl(.21,.21,.065,0,0,.01,white,clock).rotation.x=Math.PI/2;
// R12 analog dial: no baked hands; actual separate hour/minute/second pivots.
const dialCanvas=document.createElement('canvas');dialCanvas.width=dialCanvas.height=512;const dc=dialCanvas.getContext('2d');
const dg=dc.createRadialGradient(218,190,8,256,256,255);dg.addColorStop(0,'#eee5cd');dg.addColorStop(.86,'#d3c4a7');dg.addColorStop(1,'#ad9978');dc.fillStyle=dg;dc.fillRect(0,0,512,512);
for(let i=0;i<60;i++){const a=i*Math.PI/30,x=Math.sin(a),y=-Math.cos(a);dc.beginPath();dc.moveTo(256+x*218,256+y*218);dc.lineTo(256+x*(i%5===0?193:208),256+y*(i%5===0?193:208));dc.strokeStyle=i%5===0?'#352b24':'#706451';dc.lineWidth=i%5===0?6:2;dc.stroke()}
dc.fillStyle='#322820';dc.font='bold 43px Georgia,serif';dc.textAlign='center';dc.textBaseline='middle';for(let i=1;i<=12;i++){const a=i*Math.PI/6;dc.fillText(String(i),256+Math.sin(a)*165,256-Math.cos(a)*165)}
const dialTexture=new THREE.CanvasTexture(dialCanvas);dialTexture.colorSpace=THREE.SRGBColorSpace;dialTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());const dial=mesh(new THREE.CircleGeometry(.20,64),new THREE.MeshStandardMaterial({map:dialTexture,roughness:.8,emissive:0x292016,emissiveIntensity:.24}),0,0,.045,clock);dial.name='analog dial without baked hands';
function makeClockHand(name,len,width,z,color){const pivot=new THREE.Group();pivot.name=name;pivot.position.z=z;clock.add(pivot);box(width,len,.006,0,len*.42,0,mat(color),pivot);return pivot}
const hourHand=makeClockHand('hour hand',.108,.017,.055,0x302722),hand=makeClockHand('minute hand',.163,.011,.063,0x251e19),secondHand=makeClockHand('second hand',.174,.005,.074,0x804238);mesh(new THREE.CircleGeometry(.013,24),mat(0x493c2e),0,0,.079,clock);
const frameMat=mat(0x37241a,.88),ivory=mat(0xb6a181,.65),night=mat(0x111d24,.95);
function wallFrame(root,w,h,th=.035){for(const sign of [-1,1]){box(w+th*2,th,.045,0,sign*(h/2+th/2),.04,frameMat,root);box(th,h,.045,sign*(w/2+th/2),0,.04,frameMat,root)}}
const windowObj=group('window',-2.89,1.91,1.12);windowObj.rotation.y=Math.PI/2;
wallFrame(windowObj,.85,.91,.045);
const windowTrim=mat(0x44332a,.87),skyMat=new THREE.MeshBasicMaterial({color:0x111c27}),roofMat=new THREE.MeshBasicMaterial({map:atlas,color:0x3a4756}),outsideWallMat=new THREE.MeshBasicMaterial({map:atlas,color:0x4f5964});
for(const s of [-1,1]){box(.045,.91,.235,s*.43,0,-.083,windowTrim,windowObj);box(.90,.045,.235,0,s*.465,-.083,windowTrim,windowObj)}
box(.018,.91,.065,0,0,.035,frameMat,windowObj);box(.85,.020,.065,0,0,.036,frameMat,windowObj);box(.97,.055,.22,0,-.48,-.035,8,windowObj);
for(const s of [-1,1]){box(.038,.98,1.34,s*.446,0,-.65,skyMat,windowObj).castShadow=false;box(.91,.035,1.34,0,s*.483,-.65,skyMat,windowObj).castShadow=false}
const outsideSky=mesh(new THREE.PlaneGeometry(.89,1.08),skyMat,0,.02,-1.30,windowObj);outsideSky.name='actual-window-night-background';outsideSky.castShadow=false;outsideSky.receiveShadow=false;
for(let i=0;i<3;i++){let x=-.26+i*.26,z=-.72-i*.09,y=-.37+(i%2)*.035;let house=box(.24,.25,.22,x,y,z,outsideWallMat,windowObj);house.geometry=uv(house.geometry,15);house.castShadow=false;let roof=mesh(uv(new THREE.ConeGeometry(.18,.14,4),1),roofMat,x,y+.18,z,windowObj);roof.rotation.y=Math.PI/4;roof.castShadow=false;box(.038,.05,.006,x+.045,y+.025,z+.114,new THREE.MeshBasicMaterial({color:i===1?0x786448:0x303e46}),windowObj).castShadow=false}
// Real shallow tree geometry against the distant homes, winter bare branches (no random asset/image).
const winterBark=new THREE.MeshBasicMaterial({map:atlas,color:0x333944});
function winterBranch(A,B,r){const av=new THREE.Vector3(...A),bv=new THREE.Vector3(...B),v=bv.clone().sub(av);let g=uv(new THREE.CylinderGeometry(r*.44,r,v.length(),6),1);let b=mesh(g,winterBark,...av.clone().add(bv).multiplyScalar(.5).toArray(),windowObj);b.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());b.castShadow=false;b.receiveShadow=false}
winterBranch([-.29,-.46,-.44],[-.25,.22,-.49],.038);winterBranch([-.25,.22,-.49],[-.30,.46,-.50],.020);
winterBranch([-.265,-.07,-.48],[-.06,.18,-.47],.023);winterBranch([-.06,.18,-.47],[.11,.34,-.48],.012);winterBranch([-.06,.18,-.47],[-.10,.39,-.47],.010);
winterBranch([-.27,.10,-.49],[-.42,.35,-.51],.019);winterBranch([-.27,.18,-.49],[-.12,.43,-.52],.012);
winterBranch([.32,-.48,-.38],[.28,.09,-.43],.024);winterBranch([.28,.09,-.43],[.37,.35,-.44],.012);winterBranch([.28,.02,-.43],[.13,.26,-.44],.013);
const normalWindowGlass=mesh(new THREE.PlaneGeometry(.83,.89),new THREE.MeshStandardMaterial({color:0x94b3c4,transparent:true,opacity:.075,roughness:.26,metalness:.05,depthWrite:false}),0,0,.020,windowObj);normalWindowGlass.name='normal-night-window';normalWindowGlass.castShadow=false;normalWindowGlass.receiveShadow=false;normalWindowGlass.raycast=()=>{};
// Oshogatsu: rebuilt festive surroundings and clothing.
const festiveClones=[];const festive=new THREE.TextureLoader().load('./new-year-cloth.png',()=>festiveClones.forEach(t=>t.needsUpdate=true));festive.colorSpace=THREE.SRGBColorSpace;
for(let r of [0,1,2])for(let c of [2,3]){
 const tex=festive.clone();festiveClones.push(tex);const rowTop=(r<2?0:1),col=r%2;tex.repeat.set(2,2);tex.offset.set(col*.5-2*c*.25,(1-rowTop)*.5-2*(3-r)*.25);tex.needsUpdate=true;
 const m=familyMats[r][c];m.map=tex;m.bumpMap=tex;m.bumpScale=.0035;m.roughness=.78;m.needsUpdate=true;
}
const silkGold=mat(0xa98743,.42),silkIvory=mat(0xf5e6ce,.73),vermilion=mat(0xae292b,.53),green=mat(0x38653d,.86),pine=mat(0x265238,.91),lacquer=mat(0x230d0b,.25),gold=mat(0xe8b65c,.32),paper=mat(0xf4e8ce,.93),mochi=mat(0xf7f0dd,.85),mikan=mat(0xe39126,.68);
for(let r of [0,1,2]){
 let p=people[r];const obi=box(.36,.105,.20,0,.51,.027,r===1?silkGold:r===2?vermilion:mat(0x283648),p);obi.name='obi';
 // Collar is drawn into the projected cloth texture.
}
// Fresh cream/gold screen and decorated alcove, full 3D.
for(const d of doors){for(let j=0;j<3;j++){let p=box(.23,.15,.006,(j-1)*.27,1.05+(j%2)*.32,.117,3,d);p.visible=false;}}
const alcove=group('alcove',.86,0,-2.17);box(.86,.16,.48,0,.14,0,14,alcove);box(.86,.04,.52,0,.25,0,6,alcove);
function textMat(text,{bg='#f5ecd6',fg='#6f231c',size=95,vertical=false}={}){
 const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,512,512);x.strokeStyle='#b08a48';x.lineWidth=14;x.strokeRect(20,20,472,472);x.font='bold '+size+'px serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=fg;
 const rows=vertical?[...text]:text.split('\n');rows.forEach((s,i)=>x.fillText(s,256,256+(i-(rows.length-1)/2)*size*1.08,450));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:t,roughness:.88});
}
const scroll=group('scroll',.79,1.77,-2.39);box(.49,.95,.025,0,0,0,8,scroll);mesh(new THREE.PlaneGeometry(.44,.86),textMat('賀正',{vertical:true,size:145}),0,0,.016,scroll);
const kagami=group('kagami',.86,.38,-2.10);box(.34,.035,.35,0,0,0,vermilion,kagami);box(.3,.01,.3,0,.023,0,paper,kagami);
const mochiLow=ell(.15,.07,.15,0,.095,0,mochi,kagami);const mochiHigh=ell(.113,.064,.113,0,.19,0,mochi,kagami);const orange=ell(.061,.046,.061,0,.269,0,mikan,kagami);ell(.042,.009,.017,.018,.316,0,green,kagami);
function kadomatsu(x,z){const k=group('kadomatsu'+x,x,.12,z);cyl(.22,.20,.20,0,0,0,8,k);for(let i=0;i<3;i++){let h=.38+i*.13,xx=(i-1)*.10;let b=cyl(.045,.053,h,xx,.1+h/2,0,green,k);cyl(.044,.044,.013,xx,.1+h,0,mochi,k);for(let j=0;j<3;j++)cyl(.05,.05,.013,xx,.15+j*.10,0,pine,k)}
 for(let i=0;i<16;i++){const a=i/16*Math.PI*2;let e=ell(.043,.23,.047,Math.cos(a)*.16,.31,Math.sin(a)*.16,pine,k);e.rotation.z=Math.cos(a)*-.56;e.rotation.x=Math.sin(a)*.56;}
 for(let i=0;i<2;i++)ell(.035,.035,.035,-.15+i*.3,.28,.14,vermilion,k);return k}
kadomatsu(-2.62,-1.92);kadomatsu(2.62,-1.92);
const shime=group('shime',-1.51,2.48,-2.30);const rope=mesh(new THREE.TorusGeometry(.235,.041,12,48),mat(0x9b783e),0,0,0,shime);for(let i=0;i<7;i++){let a=i*Math.PI/7;let f=box(.054,.14,.012,(i-3)*.065,-.22-(i%2)*.054,.037,i%2?paper:vermilion,shime);f.rotation.z=(i-3)*.09}
const table=group('tableProps',0,.56,.04);const jubako=group('osechi',0,.59,.05);box(.68,.10,.48,0,0,0,lacquer,jubako);box(.64,.025,.44,0,.063,0,vermilion,jubako);for(let q of [-1,1])box(.025,.078,.44,q*.102,.083,0,gold,jubako);box(.62,.078,.025,0,.083,0,gold,jubako);
const food=[];for(let i=0;i<6;i++){let x=(i%3-1)*.207,z=(i<3?-1:1)*.115;for(let j=0;j<5;j++){let dx=(j%3-1)*.052,dz=(j<3?-1:1)*.035;let m=[mat(0xdd7432),mat(0x342928),mat(0xe5b44f),mat(0xe7ddc2),mat(0x446034),mat(0xb93d35)][i];let o=ell(.035,.023,.034,x+dx,.105,z+dz,m,jubako);food.push(o)}}
for(let i=0;i<3;i++){const x=-.21+i*.069;let roll=cyl(.035,.035,.045,x,.116,-.10,mat(0xe4b753),jubako);roll.rotation.x=Math.PI/2;let swirl=mesh(new THREE.TorusGeometry(.022,.004,6,20),mat(0x946435),x,.116,-.124,jubako);swirl.scale.set(.78,1,1)}
for(let i=0;i<3;i++){const x=.205+(i-1)*.052;const a=box(.048,.049,.079,x,.124,.11,mochi,jubako);box(.050,.014,.081,x,.150,.11,vermilion,jubako);}
for(let i=0;i<3;i++){const x=(i-1)*.052;for(let j=0;j<6;j++){const ang=Math.PI*j/5;let o=ell(.021,.023,.025,x+.044*Math.cos(ang),.129,.1+.044*Math.sin(ang),mat(j%2?0xeea184:0xc85938),jubako);o.rotation.y=-ang}}
const eyeball=ell(.066,.044,.066,0,.145,.115,mochi,jubako);const iris=ell(.035,.023,.035,0,.18,.115,mat(0x4b2e17),jubako);const pupil=ell(.016,.009,.016,0,.204,.115,mat(0x080606),jubako);const eyeFood=[eyeball,iris,pupil];eyeFood.forEach(x=>x.visible=false);
const envelope=group('envelope',.44,.552,-.28);const envPaper=box(.25,.017,.17,0,0,0,paper,envelope);let envFace=mesh(new THREE.PlaneGeometry(.238,.16),textMat('お年玉',{size:87}),0,.009,0,envelope);envFace.rotation.x=-Math.PI/2;
const postcard=group('postcard',-.46,.55,.29);for(let i=0;i<3;i++){const p=box(.20,.012,.28,i*.026,i*.012,0,paper,postcard);p.rotation.y=(i-1)*.22}let cardFace=mesh(new THREE.PlaneGeometry(.19,.26),textMat('謹賀\n新年',{size:95}),.052,.033,0,postcard);cardFace.rotation.x=-Math.PI/2;cardFace.rotation.z=.22;
const fuku=group('fukuwarai',.38,.551,.30);let fukub=box(.31,.012,.30,0,0,0,paper,fuku);const fukuface=ell(.10,.009,.12,0,.01,0,mat(0xd1ad89),fuku);
const fukuEyes=[ell(.025,.006,.013,-.04,.024,-.03,eye,fuku),ell(.025,.006,.013,.04,.024,-.03,eye,fuku)];const fukuMouth=ell(.038,.006,.012,0,.025,.065,vermilion,fuku);
const wallCal=group('calendar',2.39,2.20,-2.39);mesh(new THREE.PlaneGeometry(.45,.58),textMat('1月\n1日',{size:112}),0,0,0,wallCal);
const redEye=new THREE.Group();people[0].add(redEye);redEye.position.set(-.040,1.10,.111);const redM=new THREE.MeshStandardMaterial({color:0xff2626,emissive:0xff1710,emissiveIntensity:4});ell(.021,.015,.010,0,0,0,redM,redEye);redEye.visible=false;
const extra=person('家族',-1.7,-.80,1.2,.82,2);registered('extra',extra);extra.visible=false;
// Photographic face mapped onto sculpted 3D relief, visible only on the window anomaly.
const ghost=new THREE.Group();windowObj.add(ghost);ghost.position.set(.18,0,-.28);
const ghostPhoto=new THREE.TextureLoader().load('./r2-window-face.webp');ghostPhoto.colorSpace=THREE.SRGBColorSpace;
const ghostGeo=new THREE.SphereGeometry(1,64,40),gp=ghostGeo.attributes.position,gu=ghostGeo.attributes.uv;
for(let i=0;i<gp.count;i++){const x=gp.getX(i),y=gp.getY(i),z=gp.getZ(i);gu.setXY(i,.5+x*.47,.51+y*.48);const nose=.018*Math.exp(-Math.pow(x/.16,2)-Math.pow((y+.05)/.30,2))*Math.max(0,z);gp.setXYZ(i,x*.19,y*.255,z*.068+nose)}ghostGeo.computeVertexNormals();
mesh(ghostGeo,new THREE.MeshStandardMaterial({map:ghostPhoto,bumpMap:ghostPhoto,bumpScale:.0015,roughness:.75,emissiveMap:ghostPhoto,emissive:0x7e99aa,emissiveIntensity:.23}),0,.03,0,ghost);ghost.visible=false;
// Iris fibers, wet corneal highlight and veins modeled on the anomaly food and gate eyes.
const ic=document.createElement('canvas');ic.width=ic.height=256;const ix=ic.getContext('2d');const ig=ix.createRadialGradient(128,128,12,128,128,126);ig.addColorStop(0,'#080807');ig.addColorStop(.28,'#382018');ig.addColorStop(.42,'#936544');ig.addColorStop(.71,'#6a4028');ig.addColorStop(.95,'#201511');ig.addColorStop(1,'#171413');ix.fillStyle=ig;ix.fillRect(0,0,256,256);
for(let j=0;j<175;j++){let a=j*Math.PI*2/175,r=35+9*Math.sin(j*11.8);ix.strokeStyle=j%3?'rgba(224,159,104,.30)':'rgba(45,19,14,.66)';ix.lineWidth=1.1;ix.beginPath();ix.moveTo(128+Math.cos(a)*r,128+Math.sin(a)*r);ix.lineTo(128+Math.cos(a+.06)*116,128+Math.sin(a+.06)*116);ix.stroke()}
const irisMap=new THREE.CanvasTexture(ic);irisMap.colorSpace=THREE.SRGBColorSpace;const realisticIris=new THREE.MeshStandardMaterial({map:irisMap,roughness:.19});iris.material=realisticIris;eyeball.material=new THREE.MeshStandardMaterial({color:0xe0d8cc,roughness:.21,metalness:.03});pupil.material=new THREE.MeshStandardMaterial({color:0x080909,roughness:.13});const cornea=ell(.027,.013,.027,0,.205,.115,new THREE.MeshPhysicalMaterial({color:0xffffff,transparent:true,opacity:.15,roughness:.03,clearcoat:1}),jubako);eyeFood.push(cornea);cornea.visible=false;
// R2 original photographic surface material kit; UV-specific for every sculpted object.
const qualityClones=[];const qualityTex=new THREE.TextureLoader().load('./r2-materials.png',()=>qualityClones.forEach(t=>t.needsUpdate=true));
qualityTex.colorSpace=THREE.SRGBColorSpace;
function qmat(cell,color=0xffffff,rough=.65,bump=.002){
 const tex=qualityTex.clone();qualityClones.push(tex);tex.repeat.set(.25-.008,.25-.008);tex.offset.set((cell%4)*.25+.004,(3-Math.floor(cell/4))*.25+.004);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());tex.needsUpdate=true;return new THREE.MeshStandardMaterial({color,map:tex,bumpMap:tex,bumpScale:bump,roughness:rough})
}
const q=[qmat(0,0xffffff,.30,.0012),qmat(1,0xffffff,.63,.0018),qmat(2,0xffffff,.42,.0016),qmat(3,0xffffff,.54,.0007),qmat(4,0xffffff,.55,.0018),qmat(5,0xffffff,.31,.001),qmat(6,0xffffff,.45,.002),qmat(7,0xfff7e0,.82,.001),qmat(8,0xffffff,.61,.004),qmat(9,0xb4c5a7,.87,.004),qmat(10,0xffffff,.95,.003),qmat(11,0xffffff,.24,.001),qmat(12,0xffffff,.68,.003),qmat(13,0xaaa7a1,.76,.006),qmat(14,0xffffff,.91,.006),qmat(15,0xfff8e8,.86,.001)];
function tube(points,r,m,parent,n=20){return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(a=>new THREE.Vector3(...a))),n,r,7,false),m,0,0,0,parent)}
function shapeSheet(points,thickness,m,parent,x=0,y=0,z=0){const S=new THREE.Shape();points.forEach((a,i)=>i?S.lineTo(...a):S.moveTo(...a));S.closePath();const g=new THREE.ExtrudeGeometry(S,{depth:thickness,bevelEnabled:false});return mesh(g,m,x,y,z,parent)}
const trims=new THREE.Group();scene.add(trims);const wood=8;
for(let x of [-2.94,-.28,1.32,2.94])box(.12,3.04,.12,x,1.52,-2.39,wood,trims);
for(let z of [-2.40,2.4]){box(5.86,.15,.12,0,2.52,z,wood,trims);box(5.86,.10,.10,0,.08,z,wood,trims)}
for(let x of [-2.94,2.94]){box(.12,.15,4.85,x,2.52,0,wood,trims);box(.10,.10,4.85,x,.08,0,wood,trims)}
for(let i=0;i<9;i++)box(.032,.018,4.91,-2.65+i*.66,3.137,0,1,trims);
// Real sliding door fills the old unbuilt opening to the hall.
const hallDoor=group('sideSlidingDoor',-2.91,1.02,2.05);hallDoor.rotation.y=Math.PI/2;
box(.88,1.99,.05,0,0,0,4,hallDoor);for(let x of [-.42,.42])box(.044,2.03,.073,x,0,.045,8,hallDoor);for(let y of [-.97,.96,.30])box(.88,.045,.073,0,y,.045,8,hallDoor);box(.075,.15,.03,.29,-.16,.056,12,hallDoor);
// Natural tokonoma alcove: lacquered raised base, wood backing and a proper scroll.
box(.94,.22,.63,.79,.15,-2.09,14,trims);
box(.045,2.05,.59,.31,1.28,-2.09,8,trims);box(.045,2.05,.59,1.27,1.28,-2.09,8,trims);box(.98,.09,.59,.79,2.30,-2.09,8,trims);
scroll.position.set(.79,1.69,-2.344);kagami.position.set(.79,.30,-1.98);
for(const x of [-.27,.27])cyl(.022,.022,.52,0,x,0,8,scroll).rotation.z=Math.PI/2;
const vase=new THREE.Group();scene.add(vase);vase.position.set(1.10,.36,-2.06);ell(.074,.14,.074,0,.10,0,7,vase);cyl(.035,.047,.12,0,.236,0,7,vase);
for(let j=0;j<3;j++){let a=(j-1)*.5;const branch=tube([[0,.25,0],[a*.16,.51,.03],[a*.26,.77,-.02]],.006,mat(0x65513b),vase,14);for(let k=0;k<4;k++){let xx=a*.18+Math.sin(j*2+k)*.055,yy=.48+k*.09;for(let m=0;m<5;m++){let ang=m*Math.PI*2/5;ell(.019,.017,.009,xx+Math.cos(ang)*.017,yy+Math.sin(ang)*.017,.04,mat(j%2?0xf1d9cc:0xc84944),vase)}ell(.009,.009,.012,xx,yy,.05,gold,vase)}}
// Paper shoji lattice recedes behind real wood tracks.
for(const d of doors){box(1.10,.066,.20,0,.086,.065,8,d);box(1.10,.066,.20,0,2.34,.065,8,d);for(let k=0;k<4;k++)box(.019,2.02,.075,-.45+k*.3,1.25,.076,8,d);for(let k=0;k<5;k++)box(1.05,.019,.075,0,.29+k*.46,.076,8,d)}
// Ceiling fixture and subtle soft practical shadows.
const lum=group('ceilingLamp',0,2.95,0);box(1.18,.14,.44,0,0,0,8,lum);
const softWhite=new THREE.MeshStandardMaterial({color:0xf6eac6,emissive:0xffe4ac,emissiveIntensity:.35,roughness:.7});box(1.06,.045,.35,0,-.092,0,softWhite,lum);for(let x of [-.37,0,.37])box(.014,.07,.37,x,-.077,0,8,lum);
// Draped kotatsu cover rather than stacked blocks. Front/top cloth has tactile folds, seam piping.
const clothMat=mapped(13).clone();clothMat.roughness=.96;clothMat.bumpScale=.008;
const clothFold=new THREE.Group();kotatsu.add(clothFold);
function drape(side){const v=[],u=[],ids=[],N=54,M=9,wide=side<2?2.53:1.8;
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const x=(i/N-.5)*wide,h=j/M,fold=(.02+.045*h)*Math.sin(i/N*wide*32)+.013*Math.sin(i/N*wide*71),yy=.64-.55*h;const bulge=fold+.17*h*h,p=side===0?[x,yy,.87+bulge]:side===1?[x,yy,-.63-bulge]:side===2?[1.19+bulge,yy,x+.12]:[-1.19-bulge,yy,x+.12];v.push(...p);u.push(i/N,1-j/M)}
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+N+1;ids.push(a,b,a+1,a+1,b,b+1)}let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ids);g.computeVertexNormals();const m=clothMat.clone();m.side=THREE.DoubleSide;mesh(uv(g,13),m,0,0,0,clothFold)}
for(let s=0;s<4;s++)drape(s);
const oldCloth=kotatsu.children.filter(o=>o!==clothFold&&o!==tableTop);for(const o of oldCloth)o.visible=false;
for(const z of [-.65,.89])box(2.31,.020,.026,0,.685,z,14,kotatsu);
for(const x of [-1.14,1.14])box(.026,.020,1.55,x,.685,.12,14,kotatsu);
// Replace generic spheres with physically distinguishable portions: beans, layered fishcake, datemaki, curled shrimp, kelp and kuri-kinton.
for(const o of food)o.visible=false;
const keep=new Set([eyeball,iris,pupil]);for(const o of jubako.children.slice(5))if(!keep.has(o))o.visible=false;
food.length=0;function dish(o){food.push(o);return o}
for(let i=0;i<17;i++){let x=-.205+(i%4-1.5)*.044,z=-.109+(Math.floor(i/4)-2)*.035;let o=dish(ell(.024,.021,.027,x,.116+(i%3)*.004,z,q[0],jubako));o.rotation.y=i*1.2}
for(let i=0;i<3;i++){let x=(i-1)*.057;let o=dish(cyl(.036,.036,.064,x,.132,-.113,q[1],jubako));o.rotation.z=Math.PI/2;for(let j=0;j<2;j++){const ring=mesh(new THREE.TorusGeometry(.022,.0028,6,24),mat(0xa57740),x+(j?1:-1)*.032,.132,-.113,jubako);ring.rotation.y=Math.PI/2;food.push(ring)}}
for(let i=0;i<3;i++){let x=.205+(i-1)*.056;let f=shapeSheet([[-.026,0],[.026,0],[.026,.03],[.016,.055],[0,.063],[-.016,.055],[-.026,.03]],.052,q[3],jubako,x,.078,-.14);dish(f);let top=dish(ell(.026,.009,.029,x,.139,-.114,q[3],jubako))}
for(let i=0;i<2;i++){let x=-.205+(i-.5)*.072,z=.113;const pts=[];for(let k=0;k<=10;k++){let a=k*Math.PI*1.18/10;pts.push([x+Math.cos(a)*.048,.11+.008*Math.sin(a),z+Math.sin(a)*.048])}dish(tube(pts,.022,q[2],jubako,22));for(let k=0;k<6;k++){let a=k*Math.PI/5;dish(ell(.022,.014,.014,x+Math.cos(a)*.048,.128,z+Math.sin(a)*.048,q[2],jubako))}for(let sign of [-1,1]){let tail=dish(ell(.024,.009,.041,x+.049+sign*.018,.101,z-.017,q[2],jubako));tail.rotation.y=sign*.5}}
for(let i=0;i<4;i++){let x=(i%2-.5)*.076,z=.105+(Math.floor(i/2)-.5)*.076;let roll=dish(cyl(.036,.036,.062,x,.115,z,q[6],jubako));roll.rotation.x=Math.PI/2;const band=dish(ell(.038,.038,.008,x,.115,z,q[7],jubako))}
for(let i=0;i<5;i++){let x=.205+Math.sin(i*2.2)*.047,z=.115+Math.cos(i*2.2)*.05;dish(ell(.035,.028,.032,x,.117,z,q[4],jubako))}
for(let i=0;i<7;i++){let p=ell(.012,.009,.011,.18+Math.sin(i*2)*.068,.145,.108+Math.cos(i*2)*.06,q[5],jubako);dish(p)}
// Actual lacquered rim and gold trim on the jubako, ceramic individual dishes and tea.
for(const side of [-1,1]){box(.68,.012,.012,0,.057,side*.234,gold,jubako);box(.012,.012,.48,side*.334,.057,0,gold,jubako)}
// R3: all place settings use the real tabletop bounds, not guessed heights.
const dishes=new THREE.Group();scene.add(dishes);const tea=mat(0x5c461d,.31),porcelain=mapped(7),riceM=q[7];
scene.updateMatrixWorld(true);
const tableBounds=new THREE.Box3().setFromObject(tableTop),tableY=tableBounds.max.y;
const plateSets=[],cupSets=[];
function seatOnTable(root){root.updateWorldMatrix(true,true);const bounds=new THREE.Box3().setFromObject(root);root.position.y+=tableY-bounds.min.y+.0006;root.updateWorldMatrix(true,true)}
for(const [x,z,cx,cz,angle] of [[-.51,.045,-.53,-.32,Math.PI/2],[0,-.31,.19,-.32,0],[.51,.045,.53,-.32,-Math.PI/2],[0,.465,.53,.45,0]]){
 const cup=new THREE.Group();dishes.add(cup);cup.position.set(cx,tableY,cz);
 const cupProfile=[[0,0],[.043,0],[.046,.008],[.047,.025],[.061,.085],[.063,.103],[.059,.106],[.055,.104],[.053,.087],[.041,.019],[0,.019]].map(p=>new THREE.Vector2(...p));
 mesh(uv(new THREE.LatheGeometry(cupProfile,40),7),porcelain,0,0,0,cup);cyl(.054,.054,.003,0,.096,0,tea,cup);const lip=mesh(uv(new THREE.TorusGeometry(.059,.003,8,40),7),porcelain,0,.103,0,cup);lip.rotation.x=Math.PI/2;seatOnTable(cup);cupSets.push(cup);
 const plate=new THREE.Group();dishes.add(plate);plate.position.set(x,tableY,z);plate.rotation.y=angle;
 const plateProfile=[[0,0],[.052,0],[.056,.005],[.072,.009],[.088,.017],[.092,.024],[.088,.027],[.082,.023],[.064,.014],[0,.014]].map(p=>new THREE.Vector2(...p));
 mesh(uv(new THREE.LatheGeometry(plateProfile,48),7),porcelain,0,0,0,plate);
 const rim=mesh(uv(new THREE.TorusGeometry(.087,.002,8,40),7),porcelain,0,.025,0,plate);rim.rotation.x=Math.PI/2;
 ell(.048,.019,.048,0,.038,0,riceM,plate);
 for(let k=0;k<22;k++){const a=k*2.399,r=.042*Math.sqrt((k+.5)/22),o=ell(.007,.0038,.0048,Math.cos(a)*r,.040+.017*Math.sqrt(1-r*r/.0023),Math.sin(a)*r,riceM,plate);o.rotation.y=a;}
 seatOnTable(plate);plateSets.push(plate);
}
const chopSets=[];
for(const [x,z,angle] of [[-.51,.25,Math.PI/2],[.32,-.411,0],[.51,.25,Math.PI/2],[-.26,.46,0]]){
 const chop=new THREE.Group();dishes.add(chop);chop.position.set(x,tableY,z);chop.rotation.y=angle;
 for(let i=0;i<2;i++)box(.18,.007,.007,0,.0035,(i-.5)*.016,8,chop);seatOnTable(chop);chopSets.push(chop);
}
seatOnTable(jubako);
for(const root of [envelope,postcard,fuku]){root.position.x=0;root.position.z=.445;root.scale.setScalar(.84);seatOnTable(root)}
function layoutTable(event){envelope.visible=event==='money';postcard.visible=event==='card';fuku.visible=event==='play';plateSets[3].visible=!(envelope.visible||postcard.visible||fuku.visible)}
layoutTable('greeting');
// Kagami mochi has a textured rice surface and orange stem; replace simple kadomatsu foliage with pine needles.
mochiLow.material=q[7];mochiHigh.material=q[7];orange.material=new THREE.MeshStandardMaterial({color:0xe0871c,roughness:.66,bumpMap:q[4].map,bumpScale:.001});
for(let i=0;i<8;i++){const a=i*Math.PI/4;const stem=ell(.017,.006,.035,Math.cos(a)*.11,.043,Math.sin(a)*.11,green,kagami);stem.rotation.y=a;}
for(const [key,k] of targets){if(!key.startsWith('kadomatsu'))continue;for(const child of k.children){if(child.material===green)child.material=q[8];if(child.material===pine)child.visible=false;}for(let j=0;j<15;j++){let a=j*Math.PI*2/15;let root=[Math.cos(a)*.13,.17,Math.sin(a)*.13],end=[Math.cos(a)*.23,.44+.08*Math.sin(j*2),Math.sin(a)*.23];tube([root,[end[0]*.84,.30,end[2]*.84],end],.012,q[10],k,10);for(let n=0;n<8;n++){let u=n/8,xx=root[0]+(end[0]-root[0])*u,yy=root[1]+(end[1]-root[1])*u,zz=root[2]+(end[2]-root[2])*u;let needle=ell(.010,.067,.012,xx,yy,zz,q[9],k);needle.rotation.z=-Math.cos(a)*.8;needle.rotation.x=Math.sin(a)*.8;}}}
rope.material=q[10];for(let j=0;j<30;j++){let a=j*Math.PI*2/30;let coil=mesh(new THREE.TorusGeometry(.041,.009,5,12),q[10],Math.cos(a)*.235,Math.sin(a)*.235,.008,shime);coil.rotation.set(Math.PI/2,0,a)}
for(let j=0;j<4;j++){const p=shapeSheet([[-.05,0],[.018,0],[.018,-.055],[.067,-.055],[.067,-.113],[.014,-.113],[.014,-.17],[-.05,-.17]],.004,q[15],shime,-.19+j*.095,-.16,.076);p.rotation.z=(j-1.5)*.11}
// R8: illustrated textile drapery, not layers of hard 3D collar/obi/fold geometry.
function clothIllustration(path){const tex=new THREE.TextureLoader().load(path);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return new THREE.MeshStandardMaterial({map:tex,roughness:.89,bumpMap:tex,bumpScale:.00065,side:THREE.DoubleSide})}
for(let r=0;r<3;r++){
 const p=people[r],torso=p.getObjectByName('continuous-knit-torso'),v=torso.geometry.attributes.position,uvs=torso.geometry.attributes.uv;
 const front=clothIllustration('./r8cloth-'+r+'.webp'),sleeve=clothIllustration('./r8sleeve-'+r+'.webp');
 for(let i=0;i<v.count;i++)uvs.setXY(i,THREE.MathUtils.clamp(.5+v.getX(i)/.46,0,1),THREE.MathUtils.clamp((v.getY(i)-.30)/.575,0,1));
 uvs.needsUpdate=true;torso.material=front;
 for(const sign of [-1,1]){const o=p.getObjectByName('sleeve-'+sign),u=o.geometry.attributes.uv;
  for(let i=0;i<u.count;i++)u.setXY(i,(i%25)/24,Math.floor(i/25)/32);
  u.needsUpdate=true;o.material=sleeve;}
 const obi=p.getObjectByName('obi'),ps=[],us=[],ix=[],n=36;
 for(let i=0;i<=n;i++){let a=(i/n-.5)*Math.PI,x=.222*Math.sin(a),z=.151*Math.cos(a)-.027+.004;ps.push(x,-.041,z,x,.041,z);us.push(i/n,0,i/n,1)}
 for(let i=0;i<n;i++){let a=2*i;ix.push(a,a+2,a+1,a+2,a+3,a+1)}
 const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));geom.setAttribute('uv',new THREE.Float32BufferAttribute(us,2));geom.setIndex(ix);geom.computeVertexNormals();obi.geometry=geom;
 obi.material=clothIllustration('./r7textures/surface-'+(r===0?'13':r===1?'03':'12')+'.webp');
 // Small movable collar seam retains the collar anomaly without 3D layered plates.
 if(r===1){const seam=shapeSheet([[0,0],[.016,0],[.068,.13],[.052,.143]],.001,silkIvory,p,-.02,.67,.146);seam.name='r8-mum-collar'}
 if(r===0){for(const sign of [-1,1]){const crest=mesh(new THREE.CircleGeometry(.017,24),silkIvory,sign*.107,.735,.131,p);crest.name='haori family crest';ell(.005,.005,.003,sign*.107,.735,.137,dark,p)}}
}
// Retain one thin neckline edge, instead of duplicated raised collar panels.
for(const p of people.filter(Boolean)){const c=p.getObjectByName('knit collar');c.visible=false}
// Contact shadows under furniture and family. These are transparent ground decals, not replacement 3D.
const contactCanvas=document.createElement('canvas');contactCanvas.width=contactCanvas.height=128;const cc=contactCanvas.getContext('2d');const cg=cc.createRadialGradient(64,64,5,64,64,64);cg.addColorStop(0,'rgba(14,13,10,.60)');cg.addColorStop(.40,'rgba(14,13,10,.30)');cg.addColorStop(1,'rgba(14,13,10,0)');cc.fillStyle=cg;cc.fillRect(0,0,128,128);const contactTex=new THREE.CanvasTexture(contactCanvas);
for(const [x,z,w,h] of [[0,.12,2.3,1.8],[-1.1,.1,.87,.8],[1.12,.1,.87,.8],[0,-1.06,.9,.8],[1.84,-1.98,1.5,.8]]){const o=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:contactTex,transparent:true,depthWrite:false}),x,.046,z);o.rotation.x=-Math.PI/2;o.castShadow=false;o.receiveShadow=false}
// Separate real 3D shrine area; room meshes hidden during the visit.
const roomRoots=scene.children.filter(o=>!o.isLight);const shrine=new THREE.Group();scene.add(shrine);shrine.visible=false;
const stone=q[14],shrineWood=q[12];shrineWood.color.setHex(0xb96b5b);
box(12,.2,12,0,-.1,0,stone,shrine);
for(let i=0;i<8;i++)box(1.7,.05,.52,0,.02,-.25-i*.58,mat(i%2?0xaaa9a0:0x898b83),shrine);
for(const x of [-1.24,1.24]){cyl(.15,.18,2.55,x,1.27,-2.9,shrineWood,shrine);cyl(.19,.20,.25,x,.12,-2.9,lacquer,shrine)}
box(3.0,.20,.28,0,2.55,-2.9,shrineWood,shrine);box(3.25,.11,.38,0,2.70,-2.9,lacquer,shrine);box(2.8,.14,.21,0,2.02,-2.9,shrineWood,shrine);
// Detailed haiden with a raised veranda, individual beams, doors and a curved tiled roof.
const haiden=new THREE.Group();shrine.add(haiden);haiden.position.set(0,0,-5.12);
box(3.5,.25,2.12,0,.23,0,stone,haiden);box(3.30,.14,2.04,0,.405,0,8,haiden);box(2.96,1.57,1.70,0,1.22,-.10,4,haiden);for(const x of [-1.49,-.52,.52,1.49])box(.115,1.75,.12,x,1.31,.86,shrineWood,haiden);
for(const x of [-1.56,1.56])for(const z of [-.84,.91])box(.14,1.79,.14,x,1.33,z,8,haiden);
for(const y of [.59,1.58,2.13])box(3.23,.11,.12,0,y,.88,shrineWood,haiden);
for(let k=0;k<2;k++){let x=(k-.5)*.77;box(.73,1.31,.068,x,1.25,.91,8,haiden);for(let j=0;j<6;j++)box(.022,1.12,.045,x+(j-2.5)*.11,1.30,.969,1,haiden);box(.08,.12,.04,x+(k?-.27:.27),1.21,1.02,gold,haiden)}
for(let k=0;k<7;k++){let x=(k-3)*.49;box(.14,.14,2.35,x,2.13,-.08,8,haiden);for(let j=0;j<2;j++)box(.20,.10,.35,x,2.02,(j?1:-1)*1.00,1,haiden)}
// Construct two curved roof surfaces from tessellated geometry and lay transverse tile rows.
for(const side of [-1,1]){const v=[],u=[],ix=[],N=32,M=15;function P(x,t){return [x,2.84-.62*t+.12*t*t,side*(.11+1.35*t)]}
 for(let j=0;j<=M;j++)for(let k=0;k<=N;k++){const t=j/M,x=(k/N-.5)*(3.65+.42*t);v.push(...P(x,t));u.push(k/N*6,j/M*3)}
 for(let j=0;j<M;j++)for(let k=0;k<N;k++){const a=j*(N+1)+k,b=a+N+1;ix.push(a,b,a+1,a+1,b,b+1)}let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();
 const roofTile=q[13].clone();roofTile.side=THREE.DoubleSide;mesh(g,roofTile,0,0,0,haiden);
 for(let k=0;k<25;k++){let x=(k-12)*.155;const pts=[];for(let j=0;j<9;j++){let p=P(x*(1+.075*j/8),j/8);p[1]+=.018;pts.push(p)}tube(pts,.024,q[13],haiden,14)}
 const eave=tube([P(-2.04,1),P(-1.2,1),P(0,1),P(1.2,1),P(2.04,1)],.055,q[12],haiden,20);
}
box(3.92,.15,.26,0,2.87,0,q[13],haiden);for(let side of [-1,1]){let o=mesh(new THREE.TorusGeometry(.12,.038,8,24),q[13],side*1.94,2.92,0,haiden);o.rotation.y=Math.PI/2;box(.22,.14,.20,side*1.94,2.88,0,q[13],haiden)}
for(let x of [-1.45,1.45]){for(let z=.25;z<=.9;z+=.16)box(.038,.31,.038,x,.68,z,8,haiden);box(.05,.068,.83,x,.845,.54,8,haiden)}
const shrinePlaque=mesh(new THREE.PlaneGeometry(.43,.23),textMat('奉拝',{bg:'#634522',fg:'#f3d39e',size:118}),0,1.99,1.006,haiden);

for(let j=0;j<3;j++)box(2.8,.13,.48,0,.1+j*.12,-3.85-j*.22,stone,shrine);
const offering=new THREE.Group();offering.userData.target='omikuji';shrine.add(offering);offering.position.set(0,.54,-2.03);box(.64,.55,.49,0,0,0,8,offering);box(.73,.05,.57,0,.30,0,14,offering);for(let i=0;i<5;i++)box(.04,.03,.49,(i-2)*.12,.34,0,8,offering);mesh(new THREE.PlaneGeometry(.48,.22),textMat('おみくじ',{size:76}),0,.06,.251,offering);
for(let x of [-2.5,2.5])for(let z of [-1.7,-4.6]){cyl(.11,.15,.85,x,.42,z,stone,shrine);box(.46,.55,.42,x,1.09,z,stone,shrine);mesh(new THREE.ConeGeometry(.42,.28,4),stone,x,1.50,z,shrine).rotation.y=Math.PI/4}
// Shrine details, woven sacred rope, zigzag shide, stone paving seams, real trees and lanterns.
const shrineRope=tube([[-1.21,2.13,-2.73],[-.55,1.98,-2.73],[0,1.94,-2.73],[.55,1.98,-2.73],[1.21,2.13,-2.73]],.051,q[10],shrine,42);
for(let k=0;k<5;k++){const x=(k-2)*.34;shapeSheet([[-.06,0],[.02,0],[.02,-.07],[.08,-.07],[.08,-.14],[.016,-.14],[.016,-.22],[-.06,-.22]],.005,q[15],shrine,x,1.91+.025*Math.abs(k-2),-2.67)}
for(let j=0;j<7;j++){const z=-.2-j*.62;for(let k=0;k<7;k++){let x=(k-3)*.23;let slab=box(.221,.014,.60,x,.055,z,stone,shrine);slab.receiveShadow=true;}}
for(const x of [-2.5,2.5])for(const z of [-1.7,-4.6]){
 const lantern=new THREE.Group();shrine.add(lantern);lantern.position.set(x,0,z);box(.51,.10,.51,0,.11,0,stone,lantern);box(.40,.08,.40,0,.76,0,stone,lantern);box(.41,.08,.41,0,1.31,0,stone,lantern);
 for(const s of [-1,1])for(const t of [-1,1])box(.048,.44,.048,s*.172,1.06,t*.172,stone,lantern);
 const glass=new THREE.MeshStandardMaterial({color:0xffd196,emissive:0x8f5420,emissiveIntensity:.45,roughness:.55});box(.24,.31,.24,0,1.07,0,glass,lantern);cyl(.058,.075,.14,0,1.72,0,stone,lantern);
}
for(const side of [-1,1])for(let i=0;i<4;i++){
 let x=side*(3.15+(i%2)*.8),z=-.6-i*1.65;let tree=new THREE.Group();shrine.add(tree);tree.position.set(x,0,z);
 const bark=qmat(12,0x6a4d34,.93,.007);cyl(.12,.19,3.8,0,1.9,0,bark,tree);
 for(let j=0;j<5;j++){const a=j*2.4,yy=1.40+j*.37,dx=Math.cos(a)*.82,dz=Math.sin(a)*.82;tube([[0,yy,0],[dx*.55,yy+.28,dz*.55],[dx,yy+.57,dz]],.045,bark,tree,12);for(let k=0;k<3;k++)ell(.54-.08*k,.24,.54-.08*k,dx*(.55+.16*k),yy+.44+k*.18,dz*(.55+.16*k),q[9],tree);}
 for(let k=0;k<7;k++){let a=k*2.4;ell(.33,.07,.17,Math.sin(a)*.33,.10,Math.cos(a)*.33,mat(0x4d5540,.94),tree)}
}
for(let side of [-1,1]){const fence=new THREE.Group();shrine.add(fence);fence.position.x=side*2.92;for(let j=0;j<6;j++){const z=-.3-j*.90;box(.105,.67,.105,0,.34,z,8,fence)}box(.095,.08,5.0,0,.64,-2.55,8,fence);box(.095,.07,5.0,0,.32,-2.55,8,fence)}
// Ema plaques on a proper wooden rack.
const ema=new THREE.Group();shrine.add(ema);ema.position.set(2.04,0,-2.7);ema.rotation.y=-.36;
for(const x of [-.57,.57])box(.08,1.52,.085,x,.76,0,8,ema);for(let y of [.47,.85,1.23]){box(1.22,.063,.075,0,y,0,8,ema);for(let k=0;k<7;k++){let x=(k-3)*.155;const plaque=shapeSheet([[-.065,0],[.065,0],[.065,.075],[0,.109],[-.065,.075]],.011,q[12],ema,x,y-.14,.063);plaque.rotation.z=(k%3-1)*.14;tube([[x,y+.02,.065],[x,y-.027,.07],[x,y-.031,.07]],.004,q[10],ema,8)}}
const toriiEye=new THREE.Group();shrine.add(toriiEye);toriiEye.position.set(0,2.34,-2.74);ell(.23,.11,.06,0,0,0,paper,toriiEye);ell(.085,.083,.031,0,0,.073,realisticIris,toriiEye);ell(.032,.033,.014,0,0,.105,redM,toriiEye);for(let s of [-1,1]){tube([[-.20,0,.035],[-.13,s*.066,.055],[0,s*.094,.07],[.13,s*.066,.055],[.20,0,.035]],.013,mat(0x7d352e,.43),toriiEye,26)}toriiEye.userData.target='torii';toriiEye.visible=false;
const toriiTarget=new THREE.Group();toriiTarget.userData.target='torii';shrine.add(toriiTarget);let toriiHit=box(2.6,.32,.20,0,2.55,-2.8,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),toriiTarget);toriiHit.castShadow=false;toriiHit.receiveShadow=false;
// R4 detection-only normal props and reversible effects. Legacy 7/21 layouts remain untouched.
const r4Normals=[],r4Parts=new Map(),r4Undo=[],r4Motion=[];let r4Started=0,r4Detection=false;
const r4P=(name,obj)=>(r4Parts.set(name,obj),obj);const r4Part=name=>{const o=r4Parts.get(name);if(!o)throw Error('R4 missing part '+name);return o};
function r4N(id,x,y,z,outdoor=false){const o=group(id,x,y,z);if(outdoor)shrine.add(o);o.visible=false;r4Normals.push({o,outdoor});return o}
function r4Move(o,x,y,z){if(!o)throw Error('missing move');const q=o.position.clone();r4Undo.push(()=>o.position.copy(q));o.position.add(new THREE.Vector3(x,y,z));return o}
function r4Rot(o,x,y,z){if(!o)throw Error('missing rotation');const q=o.rotation.clone();r4Undo.push(()=>o.rotation.copy(q));o.rotation.x+=x;o.rotation.y+=y;o.rotation.z+=z;return o}
function r4Scale(o,x,y,z){if(!o)throw Error('missing scale');const q=o.scale.clone();r4Undo.push(()=>o.scale.copy(q));o.scale.multiply(new THREE.Vector3(x,y,z));return o}
function r4Hide(o){if(!o)throw Error('missing hidden part');const q=o.visible;r4Undo.push(()=>o.visible=q);o.visible=false}
function r4Mat(o,m){const prev=o.material;r4Undo.push(()=>o.material=prev);o.material=m}
function r4Add(parent){const o=new THREE.Group();parent.add(o);r4Undo.push(()=>{parent.remove(o);o.traverse(p=>p.isMesh&&p.geometry?.dispose())});return o}
function r4Animate(fn){r4Motion.push(fn)}
function r4Sign(parent,text,w,h,x,y,z,rx=0,rz=0){const o=mesh(new THREE.PlaneGeometry(w,h),r7SignMaterial(text,Math.min(150,Math.round(340/Math.max(2,text.split('\n').reduce((n,s)=>Math.max(n,s.length),0))))),x,y,z,parent);o.rotation.set(rx,0,rz);r4Undo.push(()=>{parent.remove(o);o.geometry.dispose();o.material.map?.dispose();o.material.dispose()});return o}
function r4PartSign(o,text,size){const mat=r7SignMaterial(text,size);r4Mat(o,mat);r4Undo.push(()=>{mat.map?.dispose();mat.dispose()})}
function r4Dup(parent,part,x,y,z){const o=part.clone(true);parent.add(o);o.position.add(new THREE.Vector3(x,y,z));r4Undo.push(()=>parent.remove(o));return o}
function r4Cleanup(){r4Motion.length=0;while(r4Undo.length)r4Undo.pop()();for(const {o} of r4Normals)o.visible=false;}
// R7: photographic material swatches, physical shading and modest bump.
const r7Cache=new Map(),r7Loader=new THREE.TextureLoader();
function r7Texture(file){if(!r7Cache.has(file)){const t=r7Loader.load('./r7textures/'+file);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());r7Cache.set(file,t)}return r7Cache.get(file)}
function r7Surface(i,r=.75,tint=0xffffff,bump=.001){const map=r7Texture('surface-'+String(i).padStart(2,'0')+'.webp');const m=new THREE.MeshStandardMaterial({map,bumpMap:map,bumpScale:bump,roughness:r,color:tint,metalness:0});m.userData.r7=true;return m}
function r7Photo(file,r=.75,bump=.0007){const map=r7Texture(file);const m=new THREE.MeshStandardMaterial({map,bumpMap:map,bumpScale:bump,roughness:r,color:0xffffff});m.userData.r7=true;return m}
const r4Dark=r7Surface(2,.82,0xc0aa96),r4Red=r7Surface(1,.53),r4Cream=r7Surface(0,.87),r4Ink=r7Surface(6,.56),r4Green=r7Surface(0,.9,0x6b8b51),r4Gold=r7Surface(3,.64),r4Blue=r7Surface(13,.88),r4Orange=r7Surface(5,.62),r4Skin=r7Surface(11,.84);
const r7Rice=r7Surface(8,.74),r7Teeth=r7Surface(14,.61),r7Shrimp=r7Surface(9,.50),r7Glaze=r7Surface(10,.47),r7Straw=r7Surface(7,.91),r7RedCloth=r7Surface(12,.9),r7Porcelain=r7Surface(4,.69);
const r7Doll=r7Photo('anomaly-00.webp'),r7Daruma=r7Photo('anomaly-01.webp'),r7Lion=r7Photo('anomaly-02.webp'),r7MochiFace=r7Photo('anomaly-03.webp'),r7Eye=r7Photo('anomaly-04.webp'),r7BambooFace=r7Photo('anomaly-05.webp'),r7StainedCard=r7Photo('postcard-return.webp'),r7TornEnvelope=r7Photo('anomaly-07.webp'),r7RopeKnot=r7Photo('anomaly-08.webp');
function r7SignMaterial(text,size=95){const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');ctx.fillStyle='#f5ecd6';ctx.fillRect(0,0,512,512);const img=r7Texture('surface-00.webp').image;if(img&&img.width){ctx.globalAlpha=.7;ctx.drawImage(img,0,0,512,512);ctx.globalAlpha=1}ctx.font='bold '+size+'px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#42271e';const lines=text.split('\n');lines.forEach((t,i)=>ctx.fillText(t,256,256+(i-(lines.length-1)/2)*size*1.08,435));const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:tex,bumpMap:r7Texture('surface-00.webp'),bumpScale:.0007,roughness:.9})}

function r4Face(g,w,h,z){const eyeL=ell(w*.12,h*.115,.012,-w*.22,h*.07,z,r4Ink,g);const eyeR=ell(w*.12,h*.115,.012,w*.22,h*.07,z,r4Ink,g);const mouth=ell(w*.27,h*.11,.013,0,-h*.25,z+.005,r4Dark,g);return [eyeL,eyeR,mouth]}
// Six real seasonal props in scale with tatami, table and standing furniture.
const hagoita=r4N('hagoita',-1.30,1.65,-2.19);hagoita.rotation.z=-.12;
r4P('paddleHandle',box(.065,.32,.042,0,-.29,0,8,hagoita));const paddle=shapeSheet([[-.16,-.10],[.16,-.10],[.135,.31],[-.135,.31]],.025,8,hagoita);r4P('paddleArt',mesh(new THREE.PlaneGeometry(.25,.33),textMat('羽子板',{bg:'#bf5141',fg:'#fff4d8',size:90,vertical:true}),0,.10,.027,hagoita));for(let i=0;i<5;i++)ell(.027,.027,.009,Math.cos(i*1.25)*.072,.21+Math.sin(i*1.25)*.055,.031,r4Cream,hagoita);
const daruma=r4N('daruma',2.10,.16,.78);daruma.rotation.y=-1.24;box(.31,.05,.30,0,-.09,0,13,daruma);r4P('darumaBody',ell(.143,.165,.121,0,.075,0,r4Red,daruma));ell(.101,.109,.022,0,.115,.099,r4Cream,daruma);r4P('darumaEyeL',ell(.027,.030,.009,-.046,.13,.12,white,daruma));r4P('darumaEyeR',ell(.027,.030,.009,.046,.13,.12,white,daruma));ell(.016,.017,.005,-.046,.13,.131,r4Ink,daruma);ell(.034,.010,.008,0,.061,.126,r4Ink,daruma);for(let s of [-1,1]){const a=ell(.042,.009,.007,s*.044,.165,.124,r4Ink,daruma);a.rotation.z=s*.28}
const kite=r4N('kite',1.65,1.79,-2.25);r4P('kitePaper',shapeSheet([[0,.34],[.28,0],[0,-.39],[-.28,0]],.009,r4Red,kite));shapeSheet([[0,.27],[.17,0],[0,-.27],[-.17,0]],.011,r4Gold,kite,0,0,.012);box(.017,.71,.015,0,-.023,-.014,8,kite);box(.55,.014,.014,0,0,-.014,8,kite);
const kt=new THREE.Group();kite.add(kt);kt.position.y=-.39;r4P('kiteTail',kt);tube([[0,0,0],[.055,-.13,0],[-.045,-.27,0],[.09,-.40,0]],.009,r4Blue,kt,15);for(let j=0;j<3;j++)box(.09,.045,.012,(j%2?.03:-.01),-.08-j*.12,0,r4Cream,kt);
const lion=r4N('lion',-2.12,.32,1.43);lion.rotation.y=1.63;ell(.205,.135,.14,0,.05,0,r4Red,lion);r4P('lionHornL',cyl(.018,.035,.115,-.10,.195,.015,r4Gold,lion));r4P('lionHornR',cyl(.018,.035,.115,.10,.195,.015,r4Gold,lion));r4P('lionEarL',ell(.060,.033,.033,-.19,.10,.02,r4Gold,lion));r4P('lionEarR',ell(.060,.033,.033,.19,.10,.02,r4Gold,lion));for(let s of [-1,1]){ell(.06,.056,.026,s*.09,.11,.113,r4Gold,lion);ell(.027,.026,.017,s*.09,.11,.139,r4Ink,lion)}ell(.080,.042,.042,0,.047,.139,r4Dark,lion);
const lionJaw=new THREE.Group();lion.add(lionJaw);lionJaw.position.set(0,-.052,.035);r4P('lionJaw',lionJaw);ell(.15,.054,.11,0,0,0,r4Red,lionJaw);for(let i=0;i<6;i++)box(.025,.026,.022,(i-2.5)*.041,.018,.087,r4Cream,lionJaw);const lionCloth=mesh(new THREE.BoxGeometry(.29,.055,.42),familyMats[1][2],0,-.17,-.21,lion);r4P('lionCloth',lionCloth);
const zoni=r4N('zoni',-.43,tableY,.28);const zp=[[0,0],[.06,0],[.08,.015],[.10,.04],[.11,.07],[.105,.075],[.095,.067],[.06,.015],[0,.014]].map(v=>new THREE.Vector2(...v));r4P('zoniBowl',mesh(new THREE.LatheGeometry(zp,48),lacquer,0,0,0,zoni));r4P('zoniSoup',cyl(.094,.094,.003,0,.060,0,mat(0xa76c36,.25),zoni));const zoniCake=box(.071,.029,.049,0,.072,0,r7Rice,zoni);r4P('zoniCake',zoniCake);const zoniGreens=[];for(let i=0;i<5;i++){let a=i*2.3;zoniGreens.push(ell(.014,.006,.025,Math.cos(a)*.065,.068,Math.sin(a)*.057,r4Green,zoni))}const zoniCarrot=ell(.021,.008,.021,.043,.075,-.031,r4Orange,zoni);r4P('zoniCarrot',zoniCarrot);seatOnTable(zoni);
const festiveChop=r4N('chopsticks',.40,tableY,.32);r4P('festiveChopL',box(.20,.008,.008,0,.024,-.010,r4Cream,festiveChop));r4P('festiveChopR',box(.20,.008,.008,0,.024,.010,r4Cream,festiveChop));r4P('chopRest',box(.045,.018,.066,-.059,.008,0,r4Red,festiveChop));r4P('chopSleeve',box(.09,.018,.05,-.11,.016,0,r4Gold,festiveChop));seatOnTable(festiveChop);
const giftbox=r4N('giftbox',2.34,.105,1.30);box(.31,.19,.27,0,0,0,r4Cream,giftbox);r4P('giftLid',box(.34,.044,.30,0,.11,0,r4Red,giftbox));box(.035,.20,.282,0,0,0,r4Gold,giftbox);box(.322,.20,.035,0,0,0,r4Gold,giftbox);box(.34,.009,.035,0,.137,0,r4Gold,giftbox);r4P('giftTag',box(.07,.10,.014,.11,.07,.154,r4Cream,giftbox));for(let s of [-1,1]){let b=ell(.061,.016,.033,s*.044,.144,0,r4Gold,giftbox);b.rotation.y=s*.4}
const fortune=r4N('fortune',-1.88,0,-1.30,true);for(let x of [-.45,.45])box(.045,1.50,.045,x,.75,0,8,fortune);box(.974,.055,.06,0,1.43,0,8,fortune);const fortunePapers=[];for(let i=0;i<11;i++){let x=(i-5)*.077,p=box(.048,.13,.017,x,1.32,0,r4Cream,fortune);p.rotation.z=(i%3-1)*.11;fortunePapers.push(p)}
// Existing object subparts are explicitly named once rather than repeated material replacements.
r4P('orange',orange);r4P('kagamiLeaf',kagami.children.find(x=>x.position.y>.30)||kagami.children.at(-1));r4P('cardFace',cardFace);r4P('scrollArt',scroll.children[1]);r4P('scrollBottom',scroll.children.find(x=>x.geometry?.type==='CylinderGeometry'&&x.position.y<0));r4P('calendarArt',wallCal.children[0]);
const leftP=targets.get('kadomatsu-2.62');targets.set('kadomatsuL',leftP);const r4BambooBase=leftP.children[6],r4BambooGrp=new THREE.Group();leftP.add(r4BambooGrp);r4BambooGrp.position.copy(r4BambooBase.position);for(const child of leftP.children.slice(6,11)){leftP.updateWorldMatrix(true,true);r4BambooGrp.attach(child)}r4P('bambooCenterL',r4BambooGrp);r4P('potL',leftP.children[0]);
r4P('shimePaper',shime.children.at(-1));const r4Nose=ell(.015,.010,.024,0,.028,.015,r4Skin,fuku);r4Nose.visible=false;r4P('puzzleNose',r4Nose);
const foodFish=food.find(x=>x.geometry?.type==='ExtrudeGeometry'&&Math.abs(x.position.x-.205)<.025);const fishTop=food.find(x=>x.geometry?.type==='SphereGeometry'&&Math.abs(x.position.x-.205)<.025&&Math.abs(x.position.y-.139)<.015&&x.position.z<-.08);const fishGroup=new THREE.Group();jubako.add(fishGroup);fishGroup.position.copy(foodFish.position);jubako.updateWorldMatrix(true,true);fishGroup.attach(foodFish);if(fishTop)fishGroup.attach(fishTop);r4P('fishcake',fishGroup);
r4P('dadCrest',people[0].getObjectByName('haori family crest'));r4P('dadObi',people[0].getObjectByName('obi'));r4P('dadSleeve',people[0].getObjectByName('sleeve-1'));r4P('mumCollar',people[1].getObjectByName('r8-mum-collar'));r4P('sisObi',people[2].getObjectByName('obi'));r4P('sisSleeve',people[2].getObjectByName('sleeve-1'));
registered('vase',vase);registered('ema',ema);registered('haiden',haiden);r4P('shrinePlaque',shrinePlaque);const emaPlaques=ema.children.filter(x=>x.geometry?.type==='ExtrudeGeometry');r4P('emaPlaque',emaPlaques[0]);
const gate=new THREE.Group();shrine.add(gate);registered('torii',gate);for(const o of [...shrine.children])if(o!==gate&&o!==toriiTarget&&o!==toriiEye&&o.isMesh&&Math.abs(o.position.z+2.9)<.03&&o.position.y>.05)gate.add(o);gate.add(toriiTarget);gate.add(toriiEye);r4P('gateBeam',gate.children.find(x=>x.isMesh&&Math.abs(x.position.y-2.55)<.03));
const lanternTarget=shrine.children.find(o=>o.isGroup&&o.position.x===-2.5&&o.position.z===-1.7&&o.children.length>8);registered('lantern',lanternTarget);const lanternRoof=new THREE.Group();lanternTarget.add(lanternRoof);lanternRoof.position.y=1.31;lanternTarget.updateWorldMatrix(true,true);for(const part of [...lanternTarget.children])if(part!==lanternRoof&&part.position.y>=1.31)lanternRoof.attach(part);r4P('lanternRoof',lanternRoof);
// R9 three fictional shrine identities. Realized as textured landscape backdrops,
// distinct gate/forecourt architecture and traditional details. All anomaly target
// subtrees retain their IDs, so ordinary scenery cannot become a reported anomaly.
const r9OriginalTrees=shrine.children.filter(o=>o.isGroup&&[3.15,3.95].some(x=>Math.abs(Math.abs(o.position.x)-x)<.01));const r9Backs=[],r9Sets=[],r9GateMats=new Map(),r9RoofMats=new Map(),r9ShrineLabels=['朝日神社','雪杜神社','深森神社'];
const r9Load=new THREE.TextureLoader(),r9Colors=[0xd9e4dd,0xbdccda,0x67594b];
function r9Surface(row,day,repeat=1){const tex=r9Load.load('./r9-surface-'+row+'-'+day+'.webp',()=>{dirty=true;renderer.shadowMap.needsUpdate=true});tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.MirroredRepeatWrapping;tex.repeat.set(repeat,repeat);tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return new THREE.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:row===0?.002:.004,roughness:.95})}
const r9Granite=[1,2,3].map(d=>r9Surface(0,d)),r9Gravel=[1,2,3].map(d=>r9Surface(1,d,18)),r9FarGround=[1,2,3].map(d=>r9Surface(1,d,27));
for(let day=1;day<=3;day++){
 const tex=r9Load.load('./r9-shrine-'+day+'.webp',()=>{dirty=true;renderer.shadowMap.needsUpdate=true});tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=THREE.MirroredRepeatWrapping;tex.repeat.x=2;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const back=mesh(new THREE.CylinderGeometry(15,15,22,72,1,true),new THREE.MeshBasicMaterial({map:tex,side:THREE.BackSide,fog:false}),0,6.5,0,shrine);back.rotation.y=Math.PI/2;back.visible=false;back.castShadow=false;back.receiveShadow=false;back.raycast=()=>{};r9Backs.push(back);
 const g=new THREE.Group();shrine.add(g);g.visible=false;r9Sets.push(g);
 const floor=mesh(new THREE.CircleGeometry(14.9,64),r9FarGround[day-1],0,-.105,0,g);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;floor.castShadow=false;
 // Distinct silhouette elements outside anomaly target areas.
 if(day===1){ // stately vermilion shrine, flags and stone guardians
  for(const side of [-1,1]){
   const statue=new THREE.Group();g.add(statue);statue.position.set(side*2.2,0,-1.10);statue.rotation.y=side*.34;
   const st=r9Granite[0];box(.49,.26,.57,0,.13,0,st,statue);box(.43,.11,.51,0,.305,0,st,statue);
   ell(.145,.25,.19,0,.56,-.05,st,statue);ell(.19,.14,.22,0,.47,.07,st,statue);
   for(const x of [-.093,.093]){ell(.065,.16,.078,x,.49,.155,st,statue);ell(.078,.052,.10,x,.365,.20,st,statue)}
   const head=ell(.15,.14,.138,0,.84,.08,st,statue);ell(.111,.085,.095,0,.79,.181,st,statue);for(const x of [-.10,.10]){ell(.052,.087,.043,x,.947,.051,st,statue);ell(.018,.018,.012,x*.72,.865,.203,dark,statue);}
   for(let i=0;i<6;i++){let a=i*1.05;ell(.047,.072,.06,Math.cos(a)*.121,.78+Math.sin(a)*.055,-.015,st,statue)}
   const banner=box(.025,2.1,.025,side*2.95,1.05,-.5,8,g);
   const flag=mesh(new THREE.PlaneGeometry(.40,1.12),textMat('初詣',{bg:'#f5e8cd',fg:'#961f20',size:132,vertical:true}),side*2.95+.18,1.35,-.48,g);flag.material.side=THREE.DoubleSide;
  }
 }else if(day===2){ // snowy mountain shrine: snowdrifts and a stone purification basin
  // Snow is photographed in the ground material, not disconnected white geometry.
  const basin=new THREE.Group();g.add(basin);basin.position.set(-2.10,0,.18);box(.85,.54,.56,0,.27,0,stone,basin);box(.91,.11,.61,0,.58,0,stone,basin);box(.71,.018,.42,0,.64,0,mat(0x466b77,.22),basin);
  for(const x of [-.36,.36])box(.06,1.43,.06,x,.72,-.22,8,basin);box(.98,.095,.85,0,1.45,-.06,mat(0x454b4c,.88),basin);cyl(.022,.022,.46,.09,.69,.04,q[8],basin).rotation.z=Math.PI/2;
  const ladle=cyl(.05,.05,.04,-.13,.69,.04,q[8],basin);ladle.rotation.x=Math.PI/2;
 }else{ // ancient forest shrine: mossy stone lanterns, old sacred tree and rope.
  const moss=mat(0x4b5835,.98);for(const side of [-1,1])for(let i=0;i<6;i++){const x=side*(1.84+(i%2)*.26),z=.65-i*.83;const root=new THREE.Group();g.add(root);root.position.set(x,0,z);box(.31,.15,.31,0,.075,0,stone,root);cyl(.07,.10,.50,0,.40,0,stone,root);box(.27,.18,.27,0,.75,0,stone,root);box(.19,.12,.19,0,.76,.01,new THREE.MeshStandardMaterial({color:0xffc16b,emissive:0xb65d23,emissiveIntensity:.55}),root);let roof=mesh(new THREE.ConeGeometry(.28,.16,4),stone,0,.93,0,root);roof.rotation.y=Math.PI/4;ell(.14,.035,.14,0,.99,0,moss,root);}
  const trunk=new THREE.Group();g.add(trunk);trunk.position.set(3.0,0,-.15);cyl(.28,.42,4.1,0,2.05,0,qmat(12,0x4b3226,.98,.006),trunk);for(let i=0;i<6;i++){let a=i*Math.PI/3;tube([[0,.30,0],[Math.cos(a)*.35,.12,Math.sin(a)*.35],[Math.cos(a)*.56,.04,Math.sin(a)*.56]],.075,qmat(12,0x493628,.95,.003),trunk)}
  const tie=mesh(new THREE.TorusGeometry(.34,.036,10,44),q[10],0,1.22,0,trunk);tie.rotation.x=Math.PI/2;for(let i=0;i<3;i++)box(.09,.22,.008,(i-1)*.15,1.07,.31,r4Cream,trunk);
 }
}
// Preserve geometry identities for all 29 shrine anomalies; appearance varies per shrine.
for(const o of gate.children){if(!o.isMesh||o===toriiHit)continue;const base=o.material,rock=r9Granite[1],wood=r7Surface(2,.91,0x846b4f,.002);r9GateMats.set(o,{base,day:[base===shrineWood?r7Surface(1,.73,0xe6c5af,.001):base,rock,wood]});}
haiden.traverse(o=>{if(!o.isMesh||o===shrinePlaque||!o.material?.isMeshStandardMaterial)return;const m=o.material;let a=m.clone(),b=m.clone(),c=m.clone();if(m===mapped(8)||m===mapped(1)){a=r7Surface(2,.88,0x9c8367,.0015);b=r7Surface(2,.93,0xb8a99b,.002);c=r7Surface(2,.95,0x6b614c,.0025)}else{b.color.multiply(new THREE.Color(0xbac5d1));c.color.multiply(new THREE.Color(0x93806a))}r9RoofMats.set(o,{base:m,day:[a,b,c]})});
const r9StoneSubs=new Map();shrine.traverse(o=>{if(o.isMesh&&o.material===stone)r9StoneSubs.set(o,stone);});
const r9RoofSnow=new THREE.Group();haiden.add(r9RoofSnow);for(const o of haiden.children.slice()){if(o.isMesh&&o.geometry?.type==='BufferGeometry'&&o.geometry.attributes.position.count>400&&o.position.y===0){const g=o.geometry.clone(),pos=g.attributes.position;for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)+.032);pos.needsUpdate=true;g.computeVertexNormals();mesh(g,r9Granite[1],0,0,0,r9RoofSnow).castShadow=false}}r9RoofSnow.visible=false;
const r9PlaqueMats=r9ShrineLabels.map((name,i)=>textMat(name,{bg:['#7b2921','#5c615d','#4b3924'][i],fg:'#f8e7ba',size:78}));
const r9OfferSign=offering.children.find(o=>o.geometry?.type==='PlaneGeometry'),r9OfferBase=r9OfferSign.material,r9OfferMat=textMat('賽銭',{size:100});
// A dedicated normal omikuji station, separate from anomaly-bearing fortune rack and offertory box.
const normalDraw=new THREE.Group();shrine.add(normalDraw);normalDraw.position.set(.77,0,-.32);registered('normalFortuneDraw',normalDraw);
box(.59,.64,.43,0,.32,0,q[12],normalDraw);box(.64,.055,.49,0,.665,0,q[12],normalDraw);const drawLabel=mesh(new THREE.PlaneGeometry(.53,.27),textMat('おみくじ',{bg:'#f6edcf',fg:'#8d271f',size:75}),0,.45,.219,normalDraw);const drawBox=cyl(.132,.142,.31,0,.845,0,r7Surface(2,.82,0xd7ac74,.001),normalDraw);cyl(.044,.044,.01,0,1.005,0,r4Dark,normalDraw);box(.013,.22,.014,.014,1.078,.001,r4Cream,normalDraw);
normalDraw.visible=false;
function r9Shrine(day,enabled){
 const i=Math.min(2,Math.max(0,day-1));r9Sets.forEach((g,j)=>g.visible=enabled&&j===i);r9Backs.forEach((g,j)=>g.visible=enabled&&j===i);normalDraw.visible=enabled;
 // Ground 12×12 inside the foreground is coloured consistently with each backdrop.
 const ground=shrine.children.find(o=>o.isMesh&&o.geometry?.type==='BoxGeometry'&&o.geometry.parameters.width===12);
 for(const [o,base] of r9StoneSubs)o.material=enabled?r9Granite[i]:base;
 if(ground)ground.material=enabled?r9Gravel[i]:stone;
 for(const [o,m] of r9GateMats)o.material=enabled?m.day[i]:m.base;for(const [o,m] of r9RoofMats)o.material=enabled?m.day[i]:m.base;for(const tree of r9OriginalTrees)tree.visible=!enabled;
 gate.scale.set(enabled?[1.02,.86,.81][i]:1,enabled?[1,1.08,1.16][i]:1,1);haiden.scale.set(enabled?[1.09,.73,.96][i]:1,enabled?[1.03,.87,1.16][i]:1,1);haiden.position.z=enabled?[-5.12,-5.62,-4.72][i]:-5.12;r9RoofSnow.visible=enabled&&i===1;
 shrinePlaque.material=enabled?r9PlaqueMats[i]:r9PlaqueOrig;r9OfferSign.material=enabled?r9OfferMat:r9OfferBase;
}
const r9PlaqueOrig=shrinePlaque.material;
// Normal sunrise disk is a small exterior object, not a permanent room-wide cue.
const sunDisk=ell(.064,.064,.008,.24,.28,-1.20,mat(0xeeb554,.60),windowObj);sunDisk.visible=false;
function r4Layout(event,hour){r4Detection=true;const outside=event==='shrine';for(const {o,outdoor} of r4Normals)o.visible=outside===outdoor;if(outside){offering.userData.target='offering';targets.set('offering',offering);r4Undo.push(()=>offering.userData.target='omikuji');r4Move(ema,-.14,0,1.65);return}
 leftP.userData.target='kadomatsuL';r4Move(leftP,.27,0,2.72);r4Nose.visible=true;sunDisk.visible=hour<18;r4Undo.push(()=>{sunDisk.visible=false;r4Nose.visible=false;leftP.userData.target='kadomatsu-2.62'});
 const positions=[[envelope,-.20,.43],[postcard,0,.43],[fuku,.20,.43]];for(const [o,x,z] of positions){const p=o.position.clone(),s=o.scale.clone();r4Undo.push(()=>{o.position.copy(p);o.scale.copy(s)});o.position.x=x;o.position.z=z;o.scale.setScalar(.61);o.visible=true;seatOnTable(o)}plateSets[3].visible=false;chopSets[3].visible=false;r4Undo.push(()=>chopSets[3].visible=true);
}
function r4FaceTex(parent,w,h,y,z){const p=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:ghostPhoto,transparent:false,roughness:.75}),0,y,z,parent);return p}
function r4Osc(o,axis,amp,speed=2){const v=o.rotation[axis];r4Undo.push(()=>o.rotation[axis]=v);r4Animate(t=>o.rotation[axis]=v+amp*Math.sin(t*speed))}
function r4Float(o,amp=.1,speed=2){const y=o.position.y;r4Undo.push(()=>o.position.y=y);r4Animate(t=>o.position.y=y+amp*(.5+.5*Math.sin(t*speed)))}
function r4Slip(parent,x,y,z,w=.07,h=.16){const p=box(w,h,.005,x,y,z,r4Cream,parent);return p}
function r4Eyes(parent,x,y,z,r=.026){let p=ell(r,r,.012,x,y,z,r4Cream,parent);ell(r*.43,r*.54,.010,x,y,z+.01,r4Ink,parent);return p}

function r4IndoorSpecial(key,o){
 const add=()=>r4Add(o),copy=(part,x,y,z)=>r4Dup(o,part,x,y,z),P=r4Part;
 switch(key){
 case 'mochiFace':{const g=add();g.position.y=.198;r4Scale(mochiHigh,1.13,1.15,1.12);const face=mesh(ghostGeo.clone(),r7MochiFace,0,0,.106,g);face.scale.set(.60,.25,.19);const mouth=ell(.042,.011,.012,0,-.033,.121,r7Teeth,g);r4Animate(t=>mouth.scale.y=.008+.012*(.5+.5*Math.sin(t*2.1)));return true}
 case 'boxMouth':{const g=add();g.position.set(0,.13,-.22);box(.69,.058,.47,0,0,.24,r4Red,g);const lower=add();for(let i=0;i<11;i++){const a=ell(.018,.030,.012,(i-5)*.05,-.032,.46,r7Teeth,g);a.rotation.z=(i%3-1)*.10;ell(.019,.025,.012,(i-5)*.05,.15,.22,r7Teeth,lower)}box(.59,.025,.25,0,.085,.15,r7Glaze,lower);r4Animate(t=>g.rotation.x=-.30-.55*(.5+.5*Math.sin(t*2.0)));return true}
 case 'puzzleEyes':{const g=add();g.position.y=.049;const pupils=[];for(const side of [-1,1]){ell(.05,.015,.032,side*.060,0,-.03,r7Porcelain,g);pupils.push(ell(.022,.013,.018,side*.060,.013,-.03,r7Eye,g))}r4Animate(t=>pupils.forEach((p,i)=>{p.position.x=(i?1:-1)*.060+.013*Math.sin(t*1.8);p.position.z=-.03+.010*Math.cos(t*1.3)}));return true}
 case 'paddleFace':{const g=add();g.position.y=.10;const head=mesh(ghostGeo.clone(),r7Doll,0,0,.039,g);head.scale.set(.59,.60,.36);r4Animate(t=>{g.position.z=.034+.075*(.5+.5*Math.sin(t*1.2));head.rotation.y=.12*Math.sin(t*.8)});return true}
 case 'cardWrite':{const face=P('cardFace');r4Mat(face,r7StainedCard);const old=o.position.clone(),rotation=o.rotation.clone();r4Undo.push(()=>{o.position.copy(old);o.rotation.copy(rotation)});r4Animate(t=>{o.position.y=old.y+.025+.085*(.5+.5*Math.sin(t*.95));o.rotation.x=.48+.22*Math.sin(t*.55)});return true}
 case 'bambooFace':{const g=add();g.position.set(0,.72,.115);const face=mesh(ghostGeo.clone(),r7BambooFace,0,0,0,g);face.scale.set(.68,.70,.15);face.rotation.y=1.20;r4Animate(t=>{g.position.y=.72+.027*Math.sin(t*.8);g.rotation.z=.035*Math.sin(t*1.2)});return true}
 case 'darumaEyes':{const g=add(),body=P('darumaBody');r4Mat(body,r7Daruma);for(let i=0;i<7;i++){const a=i*2*Math.PI/7;const e=ell(.024,.025,.009,Math.cos(a)*.082,.115+Math.sin(a)*.09,.139,r7Eye,g);e.rotation.z=a}r4Scale(o,1.25,1.25,1.25);r4Animate(t=>g.children.forEach((m,i)=>m.visible=i<3||t%4>(i%5)*.40));return true}
 case 'kiteSwim':{const p=o.position.clone(),q=o.rotation.clone();r4Undo.push(()=>{o.position.copy(p);o.rotation.copy(q)});r4Animate(t=>{o.position.set(p.x-.55+.55*Math.sin(t*.9),p.y+.20*Math.cos(t*1.8),p.z+.46+.20*Math.sin(t*.71));o.rotation.y=.35*Math.sin(t*1.4);o.rotation.z=.28*Math.sin(t*1.8)});return true}
 case 'lionJaws':{const jaw=P('lionJaw');r4Osc(jaw,'x',.94,1.8);r4Osc(o,'y',.34,1.1);r4Scale(o,1.34,1.34,1.34);const main=o.children.find(p=>p.isMesh&&p.material===r4Red);if(main)r4Mat(main,r7Lion);const g=add();for(let i=0;i<5;i++){const a=ell(.016,.020,.012,(i-2)*.043,.025,.157,r7Teeth,g);a.rotation.z=(i%3-1)*.08}return true}
 case 'sunNear':{const g=add();const s=ell(.19,.19,.009,.12,.10,-.20,new THREE.MeshBasicMaterial({color:0xe4482e}),g);const base=s.scale.clone();r4Animate(t=>{const k=1+.95*(.5+.5*Math.sin(t*.8));s.scale.set(base.x*k,base.y*k,base.z);s.position.x=.10+.12*Math.sin(t*.6)});return true}
 case 'ropeReverse':{r4Rot(o,0,0,Math.PI);for(const p of o.children.filter(x=>x.geometry?.type==='ExtrudeGeometry'))r4Scale(p,1,2.2,1);return true}
 case 'moneyRain':{const g=add(),notes=[];for(let i=0;i<11;i++){const a=r4Sign(g,'千円',.084,.036,0,.05,0,-.50);notes.push(a)}r4Animate(t=>notes.forEach((p,i)=>{const u=((t*.22+i/11)%1);p.position.set(.21*Math.sin(i*2.5+u*4)*u,.03+u*.48,.04+.20*Math.cos(i*3)*u);p.rotation.y=i+u*2;p.rotation.z=u*2}));return true}
 case 'zoniRise':{const cake=P('zoniCake');r4Move(cake,0,.20,0);r4Rot(cake,0,.35,.30);r4Osc(cake,'z',.46,2);r4Float(cake,.14,1.5);const g=add();tube([[0,.07,0],[.02,.10,0],[-.02,.17,0],[0,.28,0]],.016,r4Cream,g,20);return true}
 case 'chopDance':{for(const [i,k] of ['festiveChopL','festiveChopR'].entries()){const p=P(k);r4Move(p,0,.25,0);r4Rot(p,0,0,Math.PI/2);r4Osc(p,'z',.70,2+i*.2);r4Float(p,.26,2+i*.3)}return true}
 case 'orangeRun':{const p=P('orange'),origin=p.position.clone(),rot=p.rotation.clone();r4Undo.push(()=>{p.position.copy(origin);p.rotation.copy(rot)});r4Animate(t=>{p.position.set(.43*Math.sin(t*1.15),.22+.11*Math.abs(Math.cos(t*2)),.25*Math.cos(t*1.15));p.rotation.z=t*3});return true}
 case 'giftTower':{const g=add();for(let i=0;i<7;i++){let yy=.30+i*.22,b=box(.31,.20,.27,0,yy,0,i%2?r4Red:r4Cream,g);b.rotation.y=(i%3-1)*.11;box(.035,.21,.28,0,yy,0,r4Gold,g);box(.32,.01,.035,0,yy+.106,0,r4Gold,g)}r4Osc(g,'z',.035,1.4);return true}
 case 'flowerEyes':{const g=add();for(let i=0;i<8;i++){const x=Math.sin(i*2.1)*.24,y=.47+i*.052;const e=ell(.032,.034,.016,x,y,.08,r7Eye,g);e.rotation.z=Math.sin(i)*.38}r4Osc(g,'y',.08,1.5);return true}
 case 'squareMochi':{r4Hide(mochiHigh);const g=add();box(.20,.12,.20,0,.19,0,r7Rice,g);return true}
 case 'mochiSwap':r4Scale(mochiLow,1,.36,1);r4Scale(mochiHigh,1,1.75,1);return true;
 case 'shrimpStand':{const g=add();for(let i=0;i<2;i++){let x=-.20+i*.072;for(let j=0;j<5;j++)ell(.019,.024,.016,x,.125+j*.036,.23,r7Shrimp,g);for(let s of [-1,1]){const a=ell(.018,.025,.009,x+s*.019,.28,.23,r7Shrimp,g);a.rotation.z=s*.45}}return true}
 case 'rollStack':{const g=add();for(let i=0;i<4;i++){let a=cyl(.036,.036,.057,0,.15+i*.055,-.11,q[1],g);a.rotation.z=.04*(i%2)}return true}
 case 'beansSpill':{const g=add();for(let i=0;i<14;i++){let a=i*2.4,r=.07+Math.sqrt(i)*.022;ell(.024,.019,.025,-.36-Math.abs(Math.cos(a))*r,.055,.13+Math.sin(a)*r,q[0],g)}return true}
 case 'foodCrowd':food.forEach((p,i)=>r4Move(p,-p.position.x*.65,.024+(i%3)*.014,-p.position.z*.65));return true;
 case 'hexDivider':{const g=add();for(let i=0;i<6;i++){let a=i*Math.PI/3,b=box(.18,.07,.013,Math.sin(a)*.16,.12,Math.cos(a)*.16,r4Gold,g);b.rotation.y=-a}return true}
 case 'boxDouble':{const g=add();box(.70,.105,.50,0,-.095,0,lacquer,g);box(.71,.032,.51,0,-.03,0,r4Red,g);r4Move(o,0,.12,0);return true}
 case 'chestnutLine':{const g=add();for(let i=0;i<5;i++)ell(.032,.024,.030,.36,.075,-.16+i*.08,q[4],g);return true}
 case 'foodFloat':{for(const p of food.slice(0,10)){r4Move(p,0,.12+(p.position.x+.25)*.07,0);r4Float(p,.035,1.3)}return true}
 case 'puzzleOverlap':{const g=add();for(let i=0;i<2;i++)ell(.032,.012,.018,-.037,.048+i*.012,-.024,r4Ink,g);return true}
 case 'puzzleTriangle':{const g=add();let p=shapeSheet([[0,.12],[-.11,-.10],[.11,-.10]],.008,r4Cream,g,0,.040,0);p.rotation.x=-Math.PI/2;return true}
 case 'puzzleTriple':{const g=add();for(let i=0;i<3;i++)ell(.025,.010,.019,.027+i*.035,.035,-.025,r4Ink,g);return true}
 case 'cardFan':{const g=add();for(let i=0;i<5;i++){const p=box(.15,.010,.205,0,.06+i*.004,0,r4Cream,g);p.rotation.y=(i-2)*.45;}return true}
 case 'envelopeCord':{const g=add();for(let i=0;i<6;i++){let x=(i-2.5)*.025;tube([[x,.015,-.082],[x,.035,-.075],[x,.035,.075],[x,.015,.082]],.004,r4Gold,g,12)}return true}
 case 'threeEnvelopes':{const g=add();for(let i=0;i<3;i++){let p=box(.11,.016,.085,(i-1)*.12,.045,0,r4Cream,g);p.rotation.y=(i-1)*.25;box(.008,.006,.082,(i-1)*.12,.055,0,r4Red,g)}return true}
 case 'longNote':{const g=add();r4Sign(g,'壱千円',.12,.30,0,.045,-.15,-Math.PI/2);return true}
 case 'rolledEnvelope':{r4Hide(envPaper);r4Hide(envFace);const g=add();const p=cyl(.035,.035,.19,0,.035,0,r7TornEnvelope,g);p.rotation.z=Math.PI/2;return true}
 case 'shuttleStuck':{const g=add();ell(.022,.022,.019,.08,.17,.055,r4Ink,g);for(let i=0;i<4;i++){const p=ell(.022,.060,.013,.08+Math.cos(i*Math.PI/2)*.028,.215,.07,r4Cream,g);p.rotation.z=(i-1.5)*.35}return true}
 case 'splitPaddle':{const g=add();for(let s of [-1,1]){const p=box(.044,.24,.028,s*.064,-.24,.01,8,g);p.rotation.z=s*.27}return true}
 case 'darumaInked':{const g=add();ell(.016,.017,.009,.046,.13,.132,r4Ink,g);return true}
 case 'darumaPair':{const g=copy(P('darumaBody'),.26,0,0);g.rotation.y=Math.PI;const f=add();ell(.09,.102,.022,.26,.115,-.099,r4Cream,f);return true}
 case 'kiteRound':{r4Hide(P('kitePaper'));const g=add();mesh(new THREE.CircleGeometry(.30,48),r4Gold,0,0,.024,g);return true}
 case 'kiteLoop':{const g=add();let r=mesh(new THREE.TorusGeometry(.19,.008,8,42),r4Cream,.14,-.38,.04,g);r.rotation.y=.15;return true}
 case 'lionTeeth':{const g=add();for(let i=0;i<6;i++)ell(.014,.020,.012,(i-2.5)*.040,-.009,.15,r7Teeth,g);return true}
 case 'lionEars':r4Scale(P('lionEarL'),1.85,2.4,1);r4Scale(P('lionEarR'),1.85,2.4,1);return true;
 case 'zoniStack':{const g=add();for(let i=0;i<3;i++)box(.069,.029,.049,0,.12+i*.032,0,r7Rice,g);return true}
 case 'zoniGreens':zoniGreens.forEach((p,i)=>r4Move(p,Math.cos(i*2.3)*.06,-.045,Math.sin(i*2.3)*.06));return true;
 case 'zoniRow':{zoniGreens.forEach((p,i)=>r4Move(p,-p.position.x+(i-2)*.038,0,-p.position.z+.04));r4Move(P('zoniCarrot'),-.11,0,.07);return true}
 case 'chopCross':r4Rot(P('festiveChopL'),0,.48,0);r4Rot(P('festiveChopR'),0,-.48,0);return true;
 case 'giftRibbon':{const g=add();tube([[0,.14,0],[.17,.12,.08],[.19,-.06,.15],[.30,-.09,.15],[.39,-.09,.30]],.014,r4Gold,g,28);return true}
 case 'giftTriangle':{const g=add();mesh(new THREE.ConeGeometry(.225,.33,3),r4Cream,0,.13,0,g).rotation.y=.3;return true}
 case 'giftReverse':{const g=add();box(.17,.17,.17,.035,.23,0,r4Cream,g);box(.19,.035,.19,.035,.15,0,r4Red,g);return true}
 case 'potCord':{const g=add();let p=mesh(new THREE.TorusGeometry(.23,.014,9,48),r4Gold,0,-.078,0,g);p.rotation.x=Math.PI/2;return true}
 case 'ropeKnot':{const g=add();for(let s of [-1,1]){let p=mesh(new THREE.TorusGeometry(.09,.024,9,30),r7RopeKnot,s*.07,-.19,.07,g);p.rotation.z=s*.55}return true}
 case 'ropeOut':{for(const p of o.children.filter(x=>x.geometry?.type==='TorusGeometry'))r4Move(p,0,0,.13);return true}
 case 'flowerHuge':{const g=add();for(let i=0;i<5;i++){let a=i*2*Math.PI/5;ell(.046,.044,.012,Math.cos(a)*.047,.75+Math.sin(a)*.047,.09,r4Red,g)}ell(.025,.025,.018,0,.75,.11,r4Gold,g);return true}
 case 'branchReverse':{const g=add();tube([[0,.23,0],[.16,.41,.04],[.08,.65,.04],[-.23,.78,.09]],.013,r4Dark,g,25);for(let i=0;i<4;i++)ell(.027,.026,.012,-.16+i*.045,.76-i*.031,.10,r4Red,g);return true}
 case 'petalFall':{const g=add();for(let i=0;i<14;i++){let a=i*2.4,p=ell(.027,.006,.014,.19*Math.cos(a),.012,.21*Math.sin(a),r4Red,g);p.rotation.y=a}return true}
 case 'branchOutside':{const g=add();tube([[.16,.02,0],[.20,.35,.05],[.29,.61,.06]],.014,r4Dark,g,24);for(let i=0;i<5;i++)ell(.023,.022,.012,.29+Math.cos(i*1.25)*.021,.61+Math.sin(i*1.25)*.02,.07,r4Cream,g);return true}
 case 'dadSleeveChop':{const g=add();for(let i=0;i<2;i++){let p=box(.17,.010,.010,.25,.60,.30+i*.023,r4Cream,g);p.rotation.z=.47}return true}
 case 'mumKnot':{const g=add();for(let s of [-1,1]){let p=ell(.10,.052,.037,s*.065,.53,.17,r4Gold,g);p.rotation.z=s*.33}ell(.045,.057,.035,0,.53,.205,r4Red,g);return true}
 case 'mumFortune':{const g=add();r4Sign(g,'末吉',.068,.15,.185,.43,.43,0);return true}
 case 'mumFlower':{const g=add();for(let i=0;i<5;i++){let a=i*1.256;ell(.029,.031,.011,Math.cos(a)*.035,.53+Math.sin(a)*.034,.16,r4Red,g)}ell(.017,.017,.012,0,.53,.173,r4Gold,g);return true}
 case 'sisterShuttle':{const g=add();ell(.019,.019,.014,.15,.57,.15,r4Dark,g);for(let s of [-1,1]){let p=ell(.023,.062,.010,.15+s*.025,.61,.15,r4Cream,g);p.rotation.z=s*.35}return true}
 case 'sisterCard':{const g=add();let a=r4Sign(g,'賀正',.10,.14,.075,1.19,.06,0);a.rotation.z=.35;return true}
 case 'doubleSun':{const g=add();ell(.085,.085,.007,-.24,.25,-1.11,new THREE.MeshBasicMaterial({color:0xf59946}),g);ell(.085,.085,.007,.07,.20,-1.09,new THREE.MeshBasicMaterial({color:0xffbb45}),g);return true}
 case 'roofMochi':{const g=add();ell(.09,.047,.08,-.23,-.06,-.54,r4Cream,g);ell(.066,.04,.06,-.23,.01,-.54,r4Cream,g);ell(.028,.028,.025,-.23,.065,-.54,r4Orange,g);return true}
 case 'windowCards':{const g=add();for(let i=0;i<6;i++){let x=-.28+i*.11,y=.14+Math.sin(i)*.15,p=box(.07,.10,.006,x,y,-.36,r4Cream,g);p.rotation.z=(i%3-1)*.22}return true}
 case 'sunBelow':{const g=add();ell(.13,.13,.009,0,-.38,-.40,new THREE.MeshBasicMaterial({color:0xf88d37}),g);return true}
 case 'tvReverse':{const tex=r7Texture('tv-reversed.webp'),a=screenMat.map,b=screenMat.emissiveMap;r4Undo.push(()=>{screenMat.map=a;screenMat.emissiveMap=b;screenMat.needsUpdate=true});screenMat.map=tex;screenMat.emissiveMap=tex;screenMat.needsUpdate=true;return true}
 case 'tvTomorrow':{const tex=r7Texture('tv-tomorrow.webp'),a=screenMat.map,b=screenMat.emissiveMap;r4Undo.push(()=>{screenMat.map=a;screenMat.emissiveMap=b;screenMat.needsUpdate=true});screenMat.map=tex;screenMat.emissiveMap=tex;screenMat.needsUpdate=true;return true}
 default:return false;
 }
}

// Oshogatsu detection-only shrine anomalies. Insert in room.js after the
// shared r4 helpers. Each effect uses r4 tracked geometry/transforms so that
// r4Clear() restores the exact normal scene and removes effects on exit.
function r4ShrineSpecial(key,o){
 const boxP=(g,w,h,d,x,y,z,m)=>box(w,h,d,x,y,z,m,g);
 const posIn=(object,parent)=>{object.updateWorldMatrix(true,false);parent.updateWorldMatrix(true,false);return parent.worldToLocal(object.getWorldPosition(new THREE.Vector3()))};
 const extent=(g)=>{g.updateWorldMatrix(true,true);const b=new THREE.Box3().setFromObject(g);return b.isEmpty()?g.getWorldPosition(new THREE.Vector3()):b.getCenter(new THREE.Vector3())};
 const localCentre=g=>{g.updateWorldMatrix(true,true);return g.worldToLocal(extent(g))};
 const geo=(p,w,h,d)=>{let a=p.geometry?.parameters;return !!a&&Math.abs((a.width??0)-w)<.018&&Math.abs((a.height??0)-h)<.018&&Math.abs((a.depth??0)-d)<.025};
 const allMesh=()=>{const items=[];o.traverse(p=>{if(p!==o&&p.isMesh)items.push(p)});return items};
 const fortunes=()=>[...fortunePapers];
 const plaques=()=>[...emaPlaques];
 const forwardSheet=(g,points,x,y,z,material=paper)=>shapeSheet(points,.006,material,g,x,y,z);
 const markMat=mat(0x40352b,.82);
 const ropeMat=mat(0x7d6746,.94);
 const whiteRope=mat(0xe5dfc7,.92);
 const darkWood=mat(0x44351d,.95);
 const goldCoin=new THREE.MeshStandardMaterial({color:0xd3a454,metalness:.72,roughness:.34});
 if(!o)return false;
 switch(key){
 case 'fortuneSnake':{
   o.updateWorldMatrix(true,true);const g=r4Add(o),c=fortunePapers[Math.floor(fortunePapers.length/2)].getWorldPosition(new THREE.Vector3()),start=new THREE.Vector3(c.x,c.y,c.z+.045),N=20,parts=[];
   // Continuous folded ribbon from the normal fortune rack to the foreground,
   // not floating text. Each short panel overlaps its neighbour.
   for(let i=0;i<N;i++)parts.push(boxP(g,.19,.013,.15,0,0,0,paper));
   const path=(u,t)=>o.worldToLocal(new THREE.Vector3(start.x+.30*Math.sin(u*8.5+t*2.1)*u,start.y*Math.pow(1-u,3)+.04*(1-Math.pow(1-u,3)),start.z+1.65*u+.10*Math.sin(t*1.7+u*8)*u));
   const step=t=>{g.updateWorldMatrix(true,false);for(let i=0;i<N;i++){const a=path(i/N,t),b=path((i+1)/N,t);parts[i].position.copy(a.clone().add(b).multiplyScalar(.5));const dir=b.clone().sub(a);parts[i].scale.z=Math.max(.42,dir.length()/.15+.25);parts[i].quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),dir.normalize());}};
   step(0);r4Animate(step);return true;
 }
 case 'fortuneGiant':{
   const g=r4Add(o),c=posIn(fortunePapers[Math.floor(fortunePapers.length/2)],o);const n=fortunes();if(n.length)r4Hide(n[Math.floor(n.length/2)]);
   const sheet=boxP(g,.53,.76,.014,c.x,c.y-.28,c.z+.09,paper);sheet.rotation.z=-.08;
   r4Sign(g,'凶',.23,.26,c.x,c.y-.18,c.z+.103,0,-.08);
   boxP(g,.49,.009,.019,c.x,c.y-.32,c.z+.10,markMat);
   return true;
 }
 case 'fortuneCluster':{
   const n=fortunes(),g=r4Add(o),c=posIn(n[Math.floor(n.length/2)],o);n.forEach(r4Hide);
   // Retain the rack itself; bundles all hang visibly at the right end.
   const total=Math.max(8,n.length||8);
   for(let i=0;i<total;i++){const x=c.x+.33+(i%4)*.058,y=c.y-.05-Math.floor(i/4)*.063,z=c.z+.06+(i%2)*.026;const f=boxP(g,.09,.15,.012,x,y,z,paper);f.rotation.z=(i%3-1)*.30;ell(.024,.018,.024,x,y+.067,z,ropeMat,g);}
   return true;
 }
 case 'fortuneTriangles':{
   const n=fortunes(),g=r4Add(o);let points=n.map(p=>posIn(p,o));if(!points.length){const c=localCentre(o);points=Array.from({length:8},(_,i)=>new THREE.Vector3(c.x-.35+(i%4)*.23,c.y-.08-Math.floor(i/4)*.20,c.z+.06))}
   n.forEach(r4Hide);for(const p of points){forwardSheet(g,[[-.075,-.073],[.077,-.073],[0,.095]],p.x,p.y,p.z+.025);boxP(g,.022,.026,.018,p.x,p.y+.087,p.z+.03,ropeMat)}
   return true;
 }
 case 'fortuneRoll':{
   const n=fortunes(),g=r4Add(o),c=posIn(n[Math.floor(n.length/2)],o);if(n.length)r4Hide(n[Math.floor(n.length/2)]);
   const roll=cyl(.053,.053,.54,c.x,c.y-.26,c.z+.08,paper,g);roll.rotation.z=.07;
   boxP(g,.14,.44,.011,c.x+.064,c.y-.26,c.z+.073,paper);const ring=mesh(new THREE.TorusGeometry(.051,.007,8,20),ropeMat,c.x,c.y-.42,c.z+.079,g);ring.rotation.x=Math.PI/2;
   return true;
 }
 case 'emaSpin':{
   const n=plaques();if(!n.length)return false;
   const initial=n.map(p=>({p,x:p.rotation.x,y:p.rotation.y,z:p.rotation.z}));
   for(const {p} of initial)r4Rot(p,0,Math.PI,0);
   r4Animate(t=>initial.forEach(({p,x,y,z},i)=>{p.rotation.set(x+.18*Math.sin(t*2.2+i*.13),y+Math.PI+t*3.2,z+.20*Math.sin(t*2+i*.12))}));
   return true;
 }
 case 'emaPerson':{
   const n=plaques();if(!n.length)return false;
   const p=n.reduce((a,b)=>Math.abs(b.position.x)+Math.abs(b.position.y-.72)<Math.abs(a.position.x)+Math.abs(a.position.y-.72)?b:a),g=r4Add(p);
   // Black engraved-looking little person on one real existing wooden plaque.
   ell(.016,.016,.003,0,.066,.014,markMat,g);forwardSheet(g,[[-.015,.048],[.015,.048],[.025,.016],[.009,.004],[.006,-.026],[-.006,-.026],[-.009,.004],[-.025,.016]],0,0,.014,markMat);
   return true;
 }
 case 'emaSide':{
   const n=plaques();if(!n.length)return false;n.forEach((p,i)=>r4Rot(p,0,0,Math.PI/2-p.rotation.z));return true;
 }
 case 'emaMissing':{
   const n=plaques();if(!n.length)return false;
   const ys=n.map(p=>p.position.y).sort((a,b)=>a-b),mid=ys[Math.floor(ys.length/2)];
   n.filter(p=>Math.abs(p.position.y-mid)<.13).forEach(r4Hide);
   // Middle row strings vanish together with the plaques, not the rails.
   allMesh().filter(p=>p.geometry?.type==='TubeGeometry').filter(p=>{const b=new THREE.Box3().setFromObject(p);const y=b.getCenter(new THREE.Vector3()).y;return Math.abs(y-(mid+.14))<.14}).forEach(r4Hide);
   return true;
 }
 case 'gateBend':{
   const g=r4Add(o),n=allMesh().filter(p=>p.geometry?.parameters?.width>2.3&&p.position.y>2.4&&p.position.y<2.78);
   n.forEach(r4Hide);const segments=[],N=19;
   for(let i=0;i<N;i++){const s=new THREE.Group();g.add(s);boxP(s,.197,.20,.28,0,0,0,shrineWood);boxP(s,.205,.11,.38,0,.145,0,lacquer);segments.push(s)}
   const path=(u,t)=>new THREE.Vector3(-1.59+3.18*u,2.55+.40*Math.sin(u*Math.PI)*Math.sin(u*Math.PI*2+t*2),-2.9+.10*Math.sin(u*Math.PI*2+t)*Math.sin(u*Math.PI));
   const step=t=>segments.forEach((s,i)=>{const a=path(i/N,t),b=path((i+1)/N,t);s.position.copy(a.clone().add(b).multiplyScalar(.5));s.rotation.z=Math.atan2(b.y-a.y,b.x-a.x);s.rotation.y=-Math.atan2(b.z-a.z,Math.hypot(b.x-a.x,b.y-a.y));});
   step(0);r4Animate(step);return true;
 }
 case 'gateDouble':{
   const g=r4Add(o);boxP(g,2.78,.12,.21,0,2.26,-2.9,shrineWood);return true;
 }
 case 'gateSmall':{
   const g=r4Add(o);
   for(const x of [-.60,.60]){cyl(.083,.10,1.13,x,.565,-1.09,shrineWood,g);cyl(.106,.11,.14,x,.075,-1.09,lacquer,g)}
   boxP(g,1.49,.12,.19,0,1.15,-1.09,shrineWood);boxP(g,1.63,.075,.24,0,1.245,-1.09,lacquer);boxP(g,1.37,.09,.14,0,.91,-1.09,shrineWood);
   return true;
 }
 case 'gatePaper':{
   const g=r4Add(o);forwardSheet(g,[[-.09,0],[.07,0],[.07,-.15],[.19,-.15],[.19,-.32],[.035,-.32],[.035,-.49],[.16,-.49],[.16,-.66],[0,-.66],[0,-.84],[-.13,-.84],[-.13,-.64],[.01,-.64],[.01,-.47],[-.13,-.47],[-.13,-.30],[.02,-.30],[.02,-.15],[-.09,-.15]],.3,2.37,-2.65);return true;
 }
 case 'gateRoots':{
   const g=r4Add(o),points=[];for(let k=0;k<=42;k++){const u=k/42,a=u*Math.PI*5.1;points.push([1.24+.185*Math.cos(a),.08+u*1.55,-2.9+.185*Math.sin(a)])}
   tube(points,.046,darkWood,g,56);
   for(let i=0;i<4;i++){const a=i*.9+.1;const roots=[[1.24+.10*Math.cos(a),.10,-2.9+.10*Math.sin(a)],[1.24+.37*Math.cos(a),.07,-2.9+.37*Math.sin(a)],[1.24+.58*Math.cos(a),.025,-2.9+.58*Math.sin(a)]];tube(roots,.033,darkWood,g,12)}
   return true;
 }
 case 'offeringSlats':{
   const g=r4Add(o);allMesh().filter(p=>Math.abs(p.position.y-.34)<.005&&Math.abs(p.position.z)<.005&&Math.abs(p.position.x)<=.25).forEach(r4Hide);
   for(let i=0;i<5;i++)boxP(g,.65,.03,.045,0,.34,(i-2)*.098,8);return true;
 }
 case 'coinFloat':{
   const g=r4Add(o),coin=cyl(.10,.10,.024,0,.55,0,goldCoin,g);coin.rotation.x=Math.PI/2;
   const engrave=mesh(new THREE.TorusGeometry(.073,.004,8,24),markMat,0,0,0,coin);engrave.rotation.x=Math.PI/2;
   const hole=cyl(.025,.025,.026,0,0,0,markMat,coin);
   r4Animate(t=>{coin.position.y=.56+.05*Math.sin(t*2);coin.rotation.set(Math.PI/2,t*1.8,.10*Math.sin(t*2));});
   return true;
 }
 case 'offeringText':{
   const g=r4Add(o);allMesh().filter(p=>p.geometry?.type==='PlaneGeometry'&&Math.abs(p.position.z-.251)<.065).forEach(r4Hide);
   r4Sign(g,'おかえり',.48,.22,0,.06,.263);return true;
 }
 case 'offeringCranes':{
   const g=r4Add(o);
   for(const x of [-.23,0,.23]){
     const crane=new THREE.Group();g.add(crane);crane.position.set(x,.405,.04);
     // Folded paper: faceted central body, wide swept wings, neck/head and tail.
     const faces=[
      [0,.045,0,-.071,.02,-.023,0,.005,.045],[0,.045,0,0,.005,.045,.071,.02,-.023],
      [0,.045,0,.071,.02,-.023,0,.010,-.063],[0,.045,0,0,.010,-.063,-.071,.02,-.023],
      [-.020,.030,0,-.11,.095,-.025,-.073,.024,-.040],[.020,.030,0,.073,.024,-.040,.11,.095,-.025],
      [0,.037,.02,-.018,.037,.05,0,.12,.065],[0,.037,.02,0,.12,.065,.018,.037,.05],
      [0,.12,.065,-.010,.109,.096,.013,.103,.093],[0,.025,-.03,-.016,.025,-.08,0,.062,-.10],[0,.025,-.03,0,.062,-.10,.016,.025,-.08]];
     const geom=new THREE.BufferGeometry();geom.setAttribute('position',new THREE.Float32BufferAttribute(faces.flat(),3));geom.computeVertexNormals();const pm=paper.clone();pm.side=THREE.DoubleSide;mesh(geom,pm,0,0,0,crane);
   }
   return true;
 }
 case 'lanternPaper':{
   const g=r4Add(o);forwardSheet(g,[[-.07,0],[.09,0],[.09,-.15],[.15,-.15],[.15,-.28],[.015,-.28],[.015,-.43],[-.12,-.43],[-.12,-.28],[.015,-.28],[.015,-.15],[-.07,-.15]],0,1.16,.24);return true;
 }
 case 'shrineMirror':{
   const g=r4Add(o),silver=new THREE.MeshPhysicalMaterial({color:0xc7dce0,metalness:.87,roughness:.12,emissive:0x111c20,emissiveIntensity:.18,clearcoat:1});
   for(const x of [-1.49,-.52,.52,1.49]){boxP(g,.113,1.72,.016,x,1.31,.931,silver);boxP(g,.030,.64,.007,x-.028,1.63,.944,new THREE.MeshBasicMaterial({color:0xc9e8ed}));}
   return true;
 }
 case 'shrineKnot':{
   const g=r4Add(o);
   for(const s of [-1,1])tube([[0,1.85,1.08],[.28*s,2.10,1.10],[.47*s,1.99,1.10],[.36*s,1.79,1.10],[0,1.85,1.08]],.055,whiteRope,g,30);
   ell(.115,.085,.07,0,1.85,1.10,whiteRope,g);
   tube([[-.05,1.82,1.10],[-.17,1.54,1.16],[-.20,1.35,1.18]],.047,whiteRope,g,12);
   tube([[.05,1.82,1.10],[.15,1.52,1.16],[.22,1.40,1.18]],.047,whiteRope,g,12);
   return true;
 }
 case 'shrineDoors':{
   const parts=allMesh().filter(p=>{
      const v=p.position;
      return Math.abs(v.x)<.77&&((Math.abs(v.y-1.25)<.005&&Math.abs(v.z-.91)<.005)||(Math.abs(v.y-1.30)<.005&&Math.abs(v.z-.969)<.005)||(Math.abs(v.y-1.21)<.005&&Math.abs(v.z-1.02)<.005));
   });
   if(!parts.length)return false;for(const p of parts)r4Move(p,-Math.sign(p.position.x||1)*.24,0,.44);
   return true;
 }
 default:return false;
 }
}

// R10: 18 different photographic apparitions with 18 independently placed,
// tappable locations. Normal room never contains a hidden report hitbox.
// Each sprite is placed in the world at local scale and depth, with different
// motion and soft contact shadow. No poster-sized opaque rectangular cards.
const r10Spec=[
 // key, outdoor, world x/y/z, width/height, type
 ['ceilingCrawler',false,-.48,2.15,.32,1.45,1.38,'ceiling'],
 ['hallNeck',false,-2.68,1.43,-.68,.87,1.82,'rise'],
 ['rearGiantFace',false,.10,1.33,2.19,1.68,1.55,'loom'],
 ['rightFoldedGhost',false,2.53,.98,.35,1.22,1.92,'sway'],
 ['hangingHands',false,1.50,2.05,-1.73,1.20,1.44,'reach'],
 ['floorCrawler',false,-.74,.40,1.68,1.18,.76,'creep'],
 ['shrineWhite',true,-2.13,1.06,-1.01,1.0,2.12,'sway'],
 ['shrineMask',true,1.70,1.48,-3.52,.86,1.08,'mask'],
 ['shrineManyFaces',true,3.22,1.86,-2.25,1.15,2.03,'pulse'],
 ['shrineSkyFace',true,0,3.95,-5.80,3.80,2.95,'loom'],
 ['shrineCrawl',true,-.10,.58,4.36,1.62,1.14,'creep'],
 ['shrineTall',true,-3.42,1.62,-4.02,1.18,3.13,'rise'],
 ['leftReflection',false,-2.79,1.75,1.23,.66,.86,'reflection'],
 ['shojiPrints',false,-1.00,1.53,-2.30,1.10,.96,'marks'],
 ['rightGhostPhoto',false,2.78,1.75,-.92,.79,.69,'photo'],
 ['lampHair',false,.55,2.23,.28,1.04,1.27,'hair'],
 ['entryMask',false,-2.58,.99,1.94,.74,.91,'mask'],
 ['rearFogEyes',false,1.99,1.34,2.21,1.58,1.51,'fog']
];
const r10Roots=new Map(),r10Maps=new Map(),r10AlphaMasks=new Map();
const r10TextureLoader=new THREE.TextureLoader();
for(let i=0;i<r10Spec.length;i++){
 const [key,outside,x,y,z]=r10Spec[i],root=r4N(key,x,y,z,outside);r10Roots.set(key,root);
 const tex=r10TextureLoader.load('./r10horror/horror-'+String(i+1).padStart(2,'0')+'.webp',t=>{
   try{const c=document.createElement('canvas');c.width=c.height=96;const ctx=c.getContext('2d');ctx.drawImage(t.image,0,0,96,96);r10AlphaMasks.set(i+1,ctx.getImageData(0,0,96,96).data)}catch{}
   dirty=true;renderUntil=performance.now()+1000;
 });tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());r10Maps.set(i+1,tex);
}
const r10ShadowMat=new THREE.MeshBasicMaterial({map:contactTex,transparent:true,opacity:.58,depthWrite:false});
function r10Draw(id,root,n){
 const spec=r10Spec[n-1];if(!spec||spec[0]!==id)throw Error('R10 artwork mismatch '+id);
 const [key,outside,x,y,z,w,h,kind]=spec,holder=r4Add(root),map=r10Maps.get(n);
 // Face the actual player position, not the direction the player is looking.
 const eye=new THREE.Vector3(0,outside?1.58:1.04,outside?2.6:1.30),toward=eye.clone().sub(root.position),angle=Math.atan2(toward.x,toward.z);
 holder.rotation.y=angle;
 const m=new THREE.MeshBasicMaterial({map,transparent:true,alphaTest:.035,depthWrite:false,side:THREE.DoubleSide,color:outside?(activeDay===3?0xbfc0bf:0xd2d8d9):0xd9d3c9});
 const p=mesh(new THREE.PlaneGeometry(w,h),m,0,0,0,holder);p.castShadow=false;p.receiveShadow=false;p.userData.r10Photo=n;p.renderOrder=6;
 r4Undo.push(()=>m.dispose());
 // Normal shadow support is only visible when an apparition is present, on
 // the floor rather than behind a completely flat sticker.
 if(['rise','sway','creep','pulse'].includes(kind)){
   const shadow=mesh(new THREE.PlaneGeometry(w*.78,Math.max(.40,w*.45)),r10ShadowMat,0,-y+.055,0,root);shadow.rotation.x=-Math.PI/2;shadow.castShadow=false;shadow.receiveShadow=false;shadow.raycast=()=>{};r4Undo.push(()=>{root.remove(shadow);shadow.geometry.dispose()});
 }
 // Distinct unsettling movement, anchored at real ceiling/wall/path points.
 if(kind==='ceiling'){r4Animate(t=>{holder.position.x=.18*Math.sin(t*.92);holder.rotation.z=.075*Math.sin(t*1.4)})}
 if(kind==='rise'){r4Animate(t=>{holder.position.y=.18*Math.sin(t*.70);holder.rotation.z=.035*Math.sin(t*1.6)})}
 if(kind==='loom'){r4Animate(t=>{const k=1+.12*(.5+.5*Math.sin(t*.85));holder.scale.set(k,k,1);holder.position.z=.06*Math.sin(t*.90)})}
 if(kind==='sway'){r4Animate(t=>{holder.rotation.y=angle+.12*Math.sin(t*1.15);holder.rotation.z=.075*Math.sin(t*.68)})}
 if(kind==='reach'){r4Animate(t=>{holder.position.y=-.20*(.5+.5*Math.sin(t*1.55));holder.rotation.z=.08*Math.sin(t*.9)})}
 if(kind==='creep'){r4Animate(t=>{holder.position.x=.14*Math.sin(t*1.7);holder.position.z=.14*(.5+.5*Math.sin(t*.95));holder.rotation.z=.05*Math.sin(t*2.5)})}
 if(kind==='pulse'){r4Animate(t=>{const k=1+.09*Math.sin(t*1.7);holder.scale.set(k,k,1)})}
 if(kind==='mask'){r4Animate(t=>{holder.rotation.y=angle+.36*Math.sin(t*.82);holder.rotation.z=.16*Math.sin(t*1.05)})}
 if(kind==='reflection'){r4Animate(t=>{holder.rotation.z=.055*Math.sin(t*.9);m.opacity=.82+.14*Math.sin(t*.74)})}
 if(kind==='marks'){holder.rotation.z=.03;}
 if(kind==='photo'){r4Animate(t=>{holder.rotation.z=.12*Math.sin(t*.63)})}
 if(kind==='hair'){r4Animate(t=>{holder.rotation.z=.12*Math.sin(t*1.6);holder.position.y=-.13*(.5+.5*Math.sin(t*1.1))})}
 if(kind==='fog'){r4Animate(t=>{const k=1+.12*Math.sin(t*.80);holder.scale.set(k,k,1);m.opacity=.88+.10*Math.sin(t*1.1)})}
}
function r10AlphaHit(hit){const n=hit.object.userData.r10Photo;if(!n)return true;const mask=r10AlphaMasks.get(n);if(!mask||!hit.uv)return true;const x=Math.max(0,Math.min(95,Math.floor(hit.uv.x*96))),y=Math.max(0,Math.min(95,Math.floor((1-hit.uv.y)*96)));return mask[(y*96+x)*4+3]>28;}
function r4Apply(id){const v=catalogue[id];if(!v)throw Error('R4 unknown '+id);const o=targets.get(v.target);if(!o)throw Error('R4 target missing '+v.target);const a=v.arg;switch(v.op){case 'horrorPhoto':r10Draw(v.target,o,a);break;case 'special':if(!r4IndoorSpecial(a,o)&&!r4ShrineSpecial(a,o))throw Error('R4 effect missing '+a);break;case 'move':r4Move(o,...a);break;case 'rotate':r4Rot(o,...a);if(v.target==='daruma'&&Math.abs(a[2])>1)r4Move(o,0,.10,0);break;case 'scale':r4Scale(o,...a);break;case 'moveRotate':r4Move(o,...a.slice(0,3));r4Rot(o,...a.slice(3));break;case 'partMove':r4Move(r4Part(a[0]),...a.slice(1));break;case 'partRotate':r4Rot(r4Part(a[0]),...a.slice(1));break;case 'partScale':r4Scale(r4Part(a[0]),...a.slice(1));break;case 'hide':r4Hide(r4Part(a[0]));break;case 'dup':r4Dup(o,r4Part(a[0]),...a.slice(1));break;case 'partMaterial':{const target=r4Part(a[0]);const m=target.material?.isMeshStandardMaterial?target.material.clone():r7Surface(0,.8,a[1]);m.color.setHex(a[1]);r4Mat(target,m);r4Undo.push(()=>m.dispose());break}case 'partSign':r4PartSign(r4Part(a[0]),a[1],a[4]);break;case 'sign':r4Sign(o,...a);break;default:throw Error('R4 unsupported '+v.op)}}

let dirty=true,renderUntil=performance.now()+4200;THREE.DefaultLoadingManager.onLoad=()=>{dirty=true;renderer.shadowMap.needsUpdate=true;renderUntil=performance.now()+1000};let anomalyIds=[], currentEvent='', yaw=0,pitch=-.115,zoom=1, outdoors=false, activeDay=1, activeHour=8;
const original={clock:clock.rotation.clone(),orange:orange.position.clone(),m:mochiHigh.scale.clone(),card:cardFace.material,env:envFace.material,screen:screenMat.map,food:food.map(o=>o.material),fuku:fukuMouth.position.clone()};
// R5: real fictional female news anchor, original New Year studio texture.
original.screen=normalTVTexture;screenMat.map=normalTVTexture;screenMat.emissiveMap=normalTVTexture;
const calMats=[1,2,3].map(d=>textMat('1月\n'+d+'日',{size:112}));
const specialCard=textMat('もう一度\nお正月',{size:79});const specialEnv=textMat('0円',{size:125});const specialTV=textMat('1月1日\n繰り返し',{bg:'#101515',fg:'#caced0',size:70});
const daySun=new THREE.DirectionalLight(0xffebc4,2.0);daySun.position.set(-2.77,2.1,1.14);daySun.castShadow=true;daySun.shadow.mapSize.set(1024,1024);daySun.shadow.camera.left=-4;daySun.shadow.camera.right=4;daySun.shadow.camera.top=4;daySun.shadow.camera.bottom=-4;daySun.shadow.bias=-.00015;daySun.shadow.normalBias=.012;scene.add(daySun);const nightColor=0x222d42;
function view(){camera.position.set(...(outdoors?[0,1.58,2.6]:[0,1.04,1.30]));camera.rotation.order='YXZ';camera.rotation.set(pitch,-yaw,0);camera.fov=(innerWidth<700?76:64)/zoom;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);dirty=true}
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;view()}addEventListener('resize',resize);resize();
const ray=new THREE.Raycaster(), pointer={};let drag=null;let onPick=()=>{};
// Neutral orange tap rings, matching Oomisoka. They never indicate correctness.
const selectionMarkers=new Map();
function setSelection(ids=[],hitTarget=null,hitPoint=null){
 const keep=new Set(ids);
 for(const [id,m] of selectionMarkers)if(!keep.has(id)){scene.remove(m);m.geometry.dispose();m.material.dispose();selectionMarkers.delete(id)}
 for(const id of keep){if(selectionMarkers.has(id))continue;const target=targets.get(id);if(!target)continue;
  const center=id===hitTarget&&hitPoint?hitPoint.clone():new THREE.Box3().setFromObject(target).getCenter(new THREE.Vector3());
  if(!Number.isFinite(center.x+center.y+center.z))continue;
  const m=new THREE.Mesh(new THREE.RingGeometry(.045,.064,32),new THREE.MeshBasicMaterial({color:0xf9bc70,depthTest:false,depthWrite:false,transparent:true,opacity:.95,side:THREE.DoubleSide}));
  m.position.copy(center);m.quaternion.copy(camera.quaternion);m.renderOrder=100;m.name='neutral selection ring';m.userData.selectionRing=true;scene.add(m);selectionMarkers.set(id,m);
 }
 dirty=true;
}

const canvas=renderer.domElement,pointers=new Map();let gestureMoved=false,pinchDistance=0;
const pointerDistance=()=>{const a=[...pointers.values()];return a.length===2?Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y):0};
canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;if(!pointers.size)gestureMoved=false;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY});canvas.setPointerCapture(e.pointerId);if(pointers.size>1){gestureMoved=true;pinchDistance=pointerDistance()}});
canvas.addEventListener('pointermove',e=>{const p=pointers.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(pointers.size===2){const d=pointerDistance();if(pinchDistance>0&&d>0){zoom=THREE.MathUtils.clamp(zoom*d/pinchDistance,.65,2.2);view()}pinchDistance=d;gestureMoved=true;return}if(pointers.size!==1)return;if(Math.hypot(p.x-p.startX,p.y-p.startY)>8)gestureMoved=true;if(gestureMoved){yaw-=dx*.0045/zoom;pitch=THREE.MathUtils.clamp(pitch+dy*.0045/zoom,-1.10,1.05);view()}});
function finishPointer(e,cancel=false){const p=pointers.get(e.pointerId);if(!p)return;const tap=!cancel&&!gestureMoved&&pointers.size===1&&Math.hypot(e.clientX-p.startX,e.clientY-p.startY)<=(e.pointerType==='touch'?10:6);pointers.delete(e.pointerId);if(pointers.size!==2)pinchDistance=0;if(tap){ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1),camera);for(const hit of ray.intersectObjects(scene.children,true)){let ob=hit.object,visible=true;while(ob){if(!ob.visible)visible=false;ob=ob.parent}if(!visible||!r10AlphaHit(hit))continue;ob=hit.object;while(ob&&!ob.userData.target)ob=ob.parent;if(ob){onPick(ob.userData.target,hit.point.clone());break}}}if(!pointers.size)gestureMoved=false}
canvas.addEventListener('pointerup',e=>finishPointer(e));canvas.addEventListener('pointercancel',e=>finishPointer(e,true));canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=THREE.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.0014),.65,2.2);view()},{passive:false});
function showRound(event,day,hour,ids,options={}){
 setSelection([]);r4Cleanup();r4Detection=!!options.detection;
 dirty=true;renderer.shadowMap.needsUpdate=true;currentEvent=event;activeDay=day;activeHour=hour;anomalyIds=ids;outdoors=event==='shrine';for(const o of roomRoots)o.visible=true;extra.visible=false;shrine.visible=outdoors;for(const o of roomRoots)if(outdoors)o.visible=false;layoutTable(event);if(outdoors){envelope.visible=false;postcard.visible=false;fuku.visible=false;}
 const night=hour>=18,daylight=night?.13:2.0;ambient.intensity=night?.50:.78;lamp.intensity=night?7.0:2.7;roomKey.intensity=night?6.8:3.4;daySun.intensity=daylight;daySun.castShadow=!night;roomKey.castShadow=night&&!outdoors;scene.background.setHex(night?nightColor:0xbac9c6);scene.fog.color.setHex(night?0x20191d:0xcac1aa);scene.fog.density=outdoors?.022:.008;
 r9Shrine(day,r4Detection&&outdoors);if(r4Detection&&outdoors){const i=Math.min(2,day-1);daySun.intensity=[1.85,1.25,.75][i];ambient.intensity=[.88,.93,.62][i];lamp.intensity=0;roomKey.intensity=0;scene.background.setHex(r9Colors[i]);scene.fog.color.setHex([0xa9b9b0,0xb7c6d2,0x67594b][i]);scene.fog.density=[.014,.026,.033][i];}
 wallCal.children[0].material=calMats[day-1];skyMat.color.setHex(night?0x15243a:0x9dc1da);clock.rotation.copy(original.clock);hourHand.rotation.z=-(hour%12)*Math.PI/6;hand.rotation.z=0;secondHand.rotation.z=0;
 orange.position.copy(original.orange);mochiHigh.scale.copy(original.m);cardFace.material=original.card;envFace.material=original.env;screenMat.map=original.screen;screenMat.emissiveMap=original.screen;screenMat.needsUpdate=true;food.forEach((o,i)=>o.material=original.food[i]);fukuMouth.position.copy(original.fuku);eyeFood.forEach(o=>o.visible=false);ghost.visible=false;redEye.visible=false;toriiEye.visible=false;
 if(ids.includes('eye'))redEye.visible=true;if(ids.includes('extra'))extra.visible=!outdoors;if(ids.includes('foodEye'))eyeFood.forEach(o=>o.visible=true);if(ids.includes('blackFood'))food.forEach(o=>o.material=lacquer);if(ids.includes('floatMochi'))orange.position.y+=.26;if(ids.includes('thirdMochi'))mochiHigh.scale.multiplyScalar(1.75);if(ids.includes('zeroMoney'))envFace.material=specialEnv;if(ids.includes('repeatCard'))cardFace.material=specialCard;if(ids.includes('mouthWrong'))fukuMouth.position.y=.026,fukuMouth.position.z=-.115;if(ids.includes('tvLoop'))screenMat.map=specialTV.map,screenMat.emissiveMap=specialTV.map,screenMat.needsUpdate=true;if(ids.includes('clockTilt'))clock.rotation.z=Math.PI;if(ids.includes('windowFace'))ghost.visible=true;if(ids.includes('toriiEye'))toriiEye.visible=true;
 if(r4Detection){r4Layout(event,hour);for(const id of ids)r4Apply(id);r4Started=performance.now();for(const fn of r4Motion)fn(.1)}
 yaw=0;pitch=outdoors?-.04:-.115;zoom=1;view();
}
function focusTarget(id){const target=targets.get(id);if(!target)return;const p=target.getWorldPosition(new THREE.Vector3());if(r4Detection){target.updateWorldMatrix(true,true);const b=new THREE.Box3().setFromObject(target);if(!b.isEmpty())b.getCenter(p);zoom=1.24}else{if(id.startsWith('family'))p.y+=.88;if(id==='extra')p.y+=.85;}const d=p.sub(camera.position);yaw=Math.atan2(d.x,-d.z);pitch=Math.atan2(d.y,Math.hypot(d.x,d.z));view()}
function frame(){requestAnimationFrame(frame);if(r4Detection&&r4Motion.length){const t=(performance.now()-r4Started)/1000;for(const fn of r4Motion)fn(t);dirty=true}if(dirty||performance.now()<renderUntil){dirty=false;for(const m of selectionMarkers.values())m.quaternion.copy(camera.quaternion);renderer.render(scene,camera)}}frame();
export const room={showRound,focusTarget,setSelection,viewState(){return {yaw,pitch,zoom}},selectionState(){return [...selectionMarkers.entries()].map(([id,m])=>({id,position:m.position.toArray()}))},setPick(fn){onPick=fn},zoom(f){zoom=THREE.MathUtils.clamp(zoom*f,.65,2.2);view()},resetView(){yaw=0;pitch=outdoors?-.04:-.115;zoom=1;view()}};
