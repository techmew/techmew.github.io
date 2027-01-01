import * as THREE from './vendor/three.module.js';
const stage=document.getElementById('stage'),btn=document.getElementById('bell'),overlay=document.getElementById('black');
// R27: if this browser cannot create WebGL (hardware acceleration off, some headless/remote browsers), the rest of the
// game cannot start. Keep the title usable: the language buttons still switch, and a clear notice explains why it cannot run.
{const ok=(()=>{try{const c=document.createElement('canvas');return !!(window.WebGL2RenderingContext&&c.getContext('webgl2'))||!!c.getContext('webgl')}catch(e){return false}})();
 if(!ok){const $=id=>document.getElementById(id);let L='ja';try{L=localStorage.getItem('heisei108.language')==='en'?'en':'ja'}catch(e){}
  const T={ja:{s:'短編モード 27回',f:'完全モード 108回',t:'トロフィー',p:'ひまねこゲームズの作品',c:'クレジット',n:'このブラウザでは3D表示（WebGL）が使えないため、ゲームを始められません。ChromeやEdge、Safariの最新版で、設定の「ハードウェア アクセラレーション」をオンにしてから開き直してください。'},
   en:{s:'Short · 27 bells',f:'Full · 108 bells',t:'Trophies',p:'Games by Himaneko Games',c:'Credits',n:'This browser cannot use 3D graphics (WebGL), so the game cannot start. Please reopen it in the latest Chrome, Edge or Safari with hardware acceleration turned on in the settings.'}};
  let note=$('noWebglNotice');if(!note){note=document.createElement('p');note.id='noWebglNotice';note.setAttribute('role','alert');note.style.cssText='max-width:420px;margin:12px 0;padding:10px 12px;border:1px solid #9c4c3d;background:rgba(40,18,14,.85);color:#f6e5ca;font-size:13px;line-height:1.6';const pm=$('playModes');(pm&&pm.parentNode?pm.parentNode.insertBefore(note,pm.nextSibling):document.body.appendChild(note))}
  const set=(id,v)=>{const e=$(id);if(e)e.textContent=v};
  const apply=()=>{const t=T[L];document.documentElement.lang=L;set('startShort',t.s);set('startGame',t.f);set('startBlind',L==='en'?'Endless New Year’s Eve Mode (No Hints)':'終わらない大晦日モード（ヒントなし）');set('titleTrophy',t.t);set('titleCredit',t.c);const h=document.querySelector('#startPromo .promo-heading');if(h)h.textContent=t.p;note.textContent=t.n;$('langJa')?.setAttribute('aria-pressed',String(L==='ja'));$('langEn')?.setAttribute('aria-pressed',String(L==='en'))};
  $('langJa')?.addEventListener('click',()=>{L='ja';try{localStorage.setItem('heisei108.language',L)}catch(e){}apply()});
  $('langEn')?.addEventListener('click',()=>{L='en';try{localStorage.setItem('heisei108.language',L)}catch(e){}apply()});
  for(const id of ['startShort','startGame','startBlind','titleTrophy'])$(id)?.addEventListener('click',()=>note.scrollIntoView({block:'center'}));
  $('assetLoading').hidden=true;apply();throw new Error('WebGL unavailable: game cannot start in this browser');}}
// Show truthful material loading progress; no artificial countdown.
let assetsReady=false,appReady=false,assetFailed=0;
const loadingEl=document.getElementById('assetLoading'),loadingLabel=document.getElementById('assetLoadingLabel'),loadingBar=document.getElementById('assetProgress');
function readyMaterials(){if(!assetsReady||!appReady)return;loadingEl.hidden=assetFailed===0;if(assetFailed){loadingLabel.textContent=document.documentElement.lang==='en'?'Some room assets failed to load. Reload if the room looks incomplete.':'一部の素材を読み込めませんでした。表示がおかしい場合は再読み込みしてください。';loadingBar.hidden=true;}for(const id of ['startShort','startGame','startBlind'])document.getElementById(id).disabled=false;}
THREE.DefaultLoadingManager.onProgress=(_,done,total)=>{loadingBar.max=Math.max(1,total);loadingBar.value=done;loadingLabel.textContent=(document.documentElement.lang==='en'?'Loading room: ':'部屋を読み込み中：')+Math.floor(done/Math.max(1,total)*100)+'%';};
THREE.DefaultLoadingManager.onError=()=>{assetFailed++;};
THREE.DefaultLoadingManager.onLoad=()=>{assetsReady=true;readyMaterials();};
const scene=new THREE.Scene();scene.background=new THREE.Color('#171310');
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.65:2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;stage.appendChild(renderer.domElement);
const camera=new THREE.PerspectiveCamera(46,1,.1,50); camera.position.set(1.15,1.03,.25);camera.lookAt(0,.97,-.40);
// R13 room candidate: actual source of warm light lies below the ceiling.
// One shadow pass, not a point-light cube map; soft ambient remains for anomaly readability.
const ambient=new THREE.HemisphereLight(0xffe6cc,0x4b423d,.62);scene.add(ambient);scene.fog=new THREE.FogExp2(0x1a120c,.040);
const lamp=new THREE.PointLight(0xffddb0,7.5,8);lamp.position.set(0,2.83,0);lamp.castShadow=false;scene.add(lamp);
const roomKey=new THREE.SpotLight(0xffe7c4,6.7,7,1.18,.88,1.45);roomKey.position.set(0,2.81,0);roomKey.target.position.set(0,.05,0);roomKey.castShadow=true;const shadowRes=innerWidth<700?1024:2048;roomKey.shadow.mapSize.set(shadowRes,shadowRes);roomKey.shadow.camera.near=.25;roomKey.shadow.camera.far=6.7;roomKey.shadow.radius=3.5;roomKey.shadow.normalBias=.005;roomKey.shadow.bias=-.00016;scene.add(roomKey,roomKey.target);
const fill=new THREE.DirectionalLight(0xffe9cf,.44);fill.position.set(2,1.7,2.6);scene.add(fill);const r36WindowBounce=new THREE.DirectionalLight(0x8ea9c8,.24);r36WindowBounce.position.set(-2.7,1.8,-1.1);scene.add(r36WindowBounce);
// Authored room atlas A, a single 4×4 material image. No newly generated textures.
let seed=108;const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
const atlas=new THREE.TextureLoader().load('./r38/room-materials.png');atlas.colorSpace=THREE.SRGBColorSpace;atlas.generateMipmaps=true;atlas.minFilter=THREE.LinearMipmapLinearFilter;atlas.magFilter=THREE.LinearFilter;atlas.anisotropy=Math.min(12,renderer.capabilities.getMaxAnisotropy());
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
 const r=Math.min(.018,Math.min(w,h,d)*.17),half=[w/2,h/2,d/2],g=new THREE.BoxGeometry(w,h,d,6,6,6),a=g.attributes.position,n=g.attributes.normal;
 const p=new THREE.Vector3(),c=new THREE.Vector3(),v=new THREE.Vector3();
 for(let j=0;j<a.count;j++){p.fromBufferAttribute(a,j);c.set(Math.max(-half[0]+r,Math.min(half[0]-r,p.x)),Math.max(-half[1]+r,Math.min(half[1]-r,p.y)),Math.max(-half[2]+r,Math.min(half[2]-r,p.z)));v.copy(p).sub(c).normalize();p.copy(c).addScaledVector(v,r);a.setXYZ(j,p.x,p.y,p.z);n.setXYZ(j,v.x,v.y,v.z)}a.needsUpdate=true;n.needsUpdate=true;return g;
}
function box(w,h,d,x,y,z,i,p=scene){let g=typeof i==='number'&&[1,6,7,8,10,12,14,15].includes(i)&&Math.min(w,h,d)>=.024&&Math.max(w,h,d)<=3?r36BeveledBox(w,h,d):new THREE.BoxGeometry(w,h,d);let m=typeof i==='number'?mapped(i):i;if((i===2)||(i===0&&h<.1)){m=roomMaterial(m.clone(),i)}return mesh(typeof i==='number'?uv(g,i):g,m,x,y,z,p)}
function ell(rx,ry,rz,x,y,z,i,p=scene){let g=new THREE.SphereGeometry(1,16,12);let o=mesh(typeof i==='number'?uv(g,i):g,typeof i==='number'?mapped(i):i,x,y,z,p);o.scale.set(rx,ry,rz);return o}
function cyl(r1,r2,h,x,y,z,i,p=scene){let g=new THREE.CylinderGeometry(r1,r2,h,20);return mesh(typeof i==='number'?uv(g,i):g,typeof i==='number'?mapped(i):i,x,y,z,p)}
// True geometry, open-front cutaway 6m x 5m.
box(6,.18,5,0,-.10,0,1).castShadow=false;for(let r=0;r<2;r++)for(let c=0;c<5;c++){if(r===1&&c===4){const t=group('tatamiLift',-2.4+c*1.2,.012,-1.25+r*2.5);const pivot=new THREE.Group();pivot.name='r18-tatami-hinge';pivot.position.x=-.5825;t.add(pivot);const tile=box(1.165,.055,2.465,.5825,0,0,0,pivot);tile.name='r18-tatami-leaf';tile.castShadow=false;box(1.145,.004,2.445,0,.010,0,new THREE.MeshBasicMaterial({color:0x030204}),t).name='r18-tatami-dark-underfloor'}else box(1.165,.055,2.465,-2.4+c*1.2,.012,-1.25+r*2.5,0).castShadow=false;box(1.19,.06,.035,-2.4+c*1.2,.025,-2.48+r*2.5,dark);box(.035,.06,2.49,-2.99+c*1.2,.025,-1.25+r*2.5,dark)}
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
const normalTVTexture=new THREE.TextureLoader().load('./normal-tv.webp');normalTVTexture.colorSpace=THREE.SRGBColorSpace;normalTVTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const screenMat=new THREE.MeshStandardMaterial({map:normalTVTexture,emissiveMap:normalTVTexture,color:0xd1d9dc,emissive:0x929ba9,emissiveIntensity:.67,roughness:.42});
function glassGeometry(){const p=[],u=[],idx=[],N=32,M=24;for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){let x=i/N*2-1,y=j/M*2-1;x*=1-.075*Math.pow(Math.abs(y),6);y*=1-.075*Math.pow(Math.abs(x),6);p.push(.420*x,.323*y,.024*(1-x*x)*(1-y*y));u.push(i/N,j/M)}for(let j=0;j<M;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+N+1;idx.push(a,a+1,b,a+1,b+1,b)}let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(idx);g.computeVertexNormals();return g}
const screen=mesh(glassGeometry(),screenMat,0,.087,.3465,tv);screen.name='photo CRT glass exact aperture';screen.castShadow=false;screen.receiveShadow=false;const crtSurfaceGlare=mesh(glassGeometry(),new THREE.MeshBasicMaterial({map:crtGlassPhoto,transparent:true,opacity:.13,depthWrite:false,color:0xa5a5a5}),0,.087,.349,tv);crtSurfaceGlare.name='CRT subtle glass glare';crtSurfaceGlare.castShadow=false;crtSurfaceGlare.receiveShadow=false;
const ant=box(.022,.42,.022,.04,.72,0,dark,tv);ant.rotation.z=.3;
// R18 TV-only anomaly geometry. All groups start hidden, are children of the existing
// selectable TV root, and are recorded by recordBase() together with normal CRT parts.
const tvR18Clones=[];const tvR18Atlas=new THREE.TextureLoader().load('./tv-r18-atlas.webp',()=>{for(const t of tvR18Clones)t.needsUpdate=true});
tvR18Atlas.colorSpace=THREE.SRGBColorSpace;tvR18Atlas.minFilter=THREE.LinearMipmapLinearFilter;
const tvR18Photo={};for(const [i,k] of ['blackEyesBlood','hallChasing','facelessAnchor','watchingEye','swingNight','extraDinner'].entries()){let t=tvR18Atlas.clone();t.offset.set((i%3)/3+.002,1-(Math.floor(i/3)+1)/2+.002);t.repeat.set(1/3-.004,.5-.004);tvR18Clones.push(t);t.needsUpdate=true;tvR18Photo[k]=t}
// R19 original photographic 2x2 texture atlas; no actual programme footage.
const tvR19Clones=[];const tvR19Atlas=new THREE.TextureLoader().load('./tv-r19-horror-atlas.webp',()=>{for(const t of tvR19Clones)t.needsUpdate=true});
tvR19Atlas.colorSpace=THREE.SRGBColorSpace;tvR19Atlas.minFilter=THREE.LinearMipmapLinearFilter;
const tvR19Photo={};for(const [i,key] of ['organicMouth','bloodshotFace','darkAltar','spiderChitin'].entries()){
 const t=tvR19Atlas.clone();t.name='r19-'+key;t.offset.set(i%2*.5+.003,1-(Math.floor(i/2)+1)*.5+.003);t.repeat.set(.494,.494);tvR19Clones.push(t);t.needsUpdate=true;tvR19Photo[key]=t;
}
const tvR18Shapes={};function tvShape(name){const g=new THREE.Group();g.name='tv-r18-'+name;g.visible=false;tv.add(g);tvR18Shapes[name]=g;return g}
function tvTube(points,r,g,m){return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),Math.max(20,points.length*5),r,8,false),m,0,0,0,g)}
const darkMetal=mat(0x262628,.43),rawBlack=mat(0x100f0e,.25),copperMat=mat(0x9b7850,.47),ivoryMask=mat(0xc2beb0,.56);
const coilA=tvShape('coilAntenna');const coilP=[[.04,.49,0],[.10,.77,.04],[.19,.99,.07]];for(let i=0;i<=126;i++){let t=i/126,a=t*Math.PI*6.3,rad=.126*(1-.53*t);coilP.push([.19+Math.sin(a)*rad,1.02+1.20*t,.07+Math.cos(a)*rad]);}coilP.push([.19,2.37,.07]);tvTube(coilP,.026,coilA,darkMetal);ell(.037,.037,.037,.19,2.37,.07,darkMetal,coilA);
// R18 physical face: front-project a photographic UV onto a curved, closed-sided head.
// The rear protrudes from the dark CRT aperture; no stylised brow or nose primitives.
const mask=tvShape('emergingMask');
const faceDark=mat(0x1b1b22,.85);
ell(.402,.312,.028,0,.087,.382,faceDark,mask);
ell(.205,.263,.27,0,.08,.56,faceDark,mask);
ell(.302,.372,.255,0,.11,.727,faceDark,mask);
const protrudingFaceMat=new THREE.MeshStandardMaterial({map:tvR18Photo.blackEyesBlood,emissiveMap:tvR18Photo.blackEyesBlood,color:0xd3dbe4,emissive:0x889cba,emissiveIntensity:.42,roughness:.88,side:THREE.DoubleSide});
function physicalFaceGeometry(){
 const p=[],u=[],idx=[],N=64,M=28;
 for(let j=0;j<=M;j++){let a=(j/M)*(Math.PI*.5),r=Math.sin(a),z=.286*Math.cos(a);
  for(let i=0;i<=N;i++){let q=i/N*Math.PI*2,x=Math.cos(q)*r,y=Math.sin(q)*r;
   const taper=1-.15*Math.max(0,-y);
   const chin=.025*Math.max(0,-y)*r;
   p.push(.302*x*taper,.372*y,z+chin);
   u.push(.5+.43*x*taper,.53+.46*y);
  }
 }
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){let a=j*(N+1)+i,b=a+N+1;idx.push(a,b,a+1,a+1,b,b+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(idx);g.computeVertexNormals();return g;
}
const emergingFace=mesh(physicalFaceGeometry(),protrudingFaceMat,0,.11,.727,mask);emergingFace.name='projected photographic face emerging from CRT';
// Actual crack branches across CRT aperture, using glass-coordinate lines.
const cracks=tvShape('crackedGlass');const crackMat=mat(0xd3d8cf,.76);
for(const path of [[[.03,.09],[.125,.19],[.265,.27],[.40,.35]],[[.03,.09],[-.10,.19],[-.19,.30],[-.34,.37]],[[.03,.09],[-.11,.02],[-.30,-.13],[-.40,-.19]],[[.03,.09],[.17,-.025],[.22,-.13],[.39,-.20]],[[.03,.09],[.016,-.015],[-.02,-.13],[-.09,-.22]],[[.125,.19],[.235,.16],[.35,.20]],[[.22,-.13],[.13,-.18],[.15,-.23]],[[-.10,.19],[-.27,.17],[-.37,.25]]])tvTube(path.map(([x,y])=>[x,y,.380+.012*(1-x*x)]),.006,cracks,crackMat);
ell(.046,.030,.013,.03,.09,.392,rawBlack,cracks);
// Thick oily liquid follows the cabinet front and spreads across the low wooden cabinet.
const oil=tvShape('blackOil');for(const [x,h] of [[-.32,.38],[-.21,.29],[-.08,.49],[.065,.37],[.26,.42],[.36,.30]]){tvTube([[x,-.20,.354],[x+.024,-.32,.36],[x-.008,-.20-h,.42]],.024,oil,rawBlack);ell(.032,.055,.018,x-.008,-.20-h,.42,rawBlack,oil)}for(const [x,z,sx,sz] of [[-.26,.48,.35,.35],[.07,.48,.39,.24],[.29,.36,.22,.29]])ell(sx,.021,sz,x,-.558,z,rawBlack,oil);
// Heavy cable bundle is physically connected to the lower right cabinet; no skin imagery.
const cable=tvShape('cableTangle');const cableMat=mat(0x171b18,.46);const cableStrands=[];for(let i=0;i<6;i++){let x=.22+i*.035;const strand=tvTube([[x,-.32,.31],[x+.22,-.38,.54],[x+.30,-.56,.65],[x+.19,-.66,.78],[x+.12+Math.sin(i*1.4)*.21,-.79,.95+i*.039],[x+.04,-1.0,1.05+i*.04]],.018+(i%2)*.008,cable,cableMat);cableStrands.push(strand);box(.044,.06,.04,x+.04,-1.00,1.05+i*.04,darkMetal,cable)}
// The physical glass expands outward. The signal is unchanged, unlike tv6 image-only stretch.
const bulge=tvShape('glassBulge');const bulgeGlass=mesh(glassGeometry(),screenMat.clone(),0,.087,.38,bulge);bulgeGlass.scale.z=24;bulgeGlass.name='distended CRT glass';
const bulgeRim=mesh(new THREE.TorusGeometry(.408,.017,8,64),darkMetal,0,.087,.355,bulge);bulgeRim.scale.y=.765;
// The television becomes a ridiculously overfilled mikan fruit crate (New Year kotatsu joke).
const cavity=tvShape('mikanCrate');const crateWall=mat(0x886142,.80),mikanMat=mat(0xe59221,.78),leafMat=mat(0x3b6a35,.85);
box(.81,.61,.04,0,.087,.36,darkMetal,cavity);for(const sign of [-1,1]){box(.045,.58,.23,sign*.37,.087,.46,crateWall,cavity);box(.76,.045,.23,0,.087+sign*.28,.46,crateWall,cavity)}
for(const [x,y,z,r] of [[-.22,-.09,.49,.122],[0,-.09,.52,.142],[.24,-.09,.49,.121],[-.10,.10,.50,.137],[.14,.13,.50,.126],[.02,.30,.52,.118],[.33,-.54,.55,.11]]){ell(r,r*.84,r,x,y,z,mikanMat,cavity);ell(.032,.013,.024,x,y+r*.79,z,leafMat,cavity)}
// Recursive small cabinet sits impossibly in the larger one and shows a smaller copy.
const nested=tvShape('nestedTv');for(let i=0;i<3;i++){const k=Math.pow(.55,i);let x=.024*i,z=.37+i*.045;box(.72*k,.50*k,.05,x,.087,z,darkMetal,nested);box(.64*k,.42*k,.03,x,.087,z+.035,ivoryMask,nested);box(.54*k,.33*k,.035,x,.087,z+.055,rawBlack,nested);for(let j=0;j<4;j++)box(.035*k,.009*k,.006,x+.303*k,.087+(j-1.5)*.044*k,z+.06,copperMat,nested);ell(.026*k,.026*k,.012*k,x+.299*k,.193*k+.087,z+.065,ivoryMask,nested);tvTube([[x-.05*k,.335*k+.087,z+.01],[x-.15*k,.425*k+.087,z+.015]],.009*k,nested,darkMetal);tvTube([[x-.05*k,.335*k+.087,z+.01],[x+.07*k,.435*k+.087,z+.015]],.009*k,nested,darkMetal);}
// Surprise: the ordinary cabinet has sprouted two oversized human-like trouser legs in slippers.
const opened=tvShape('slipperLegs');const trouserMat=mat(0x605347,.89),sockMat=mat(0xe2d4bb,.90),slipperMat=mat(0x664733,.81);
for(const sign of [-1,1]){let x=sign*.25;const leg=mesh(new THREE.CylinderGeometry(.115,.091,.47,16),trouserMat,x,-.72,.07,opened);leg.rotation.x=.22;
ell(.105,.12,.11,x,-.94,.12,sockMat,opened);ell(.17,.062,.24,x,-1.03,.25,slipperMat,opened);ell(.13,.045,.12,x,-.97,.19,sockMat,opened);
const toe=box(.25,.07,.23,x,-1.00,.39,slipperMat,opened);toe.rotation.y=sign*.18;}
// R19: a large arachnid is unmistakably present in three-dimensional room space,
// with eight tapered jointed legs wrapping round and over the CRT.
const spider=tvShape('giantSpider');const spiderShell=mat(0x352521,.73),spiderJoint=mat(0x211916,.78),spiderEye=mat(0x09090b,.24);spiderShell.map=tvR19Photo.spiderChitin;spiderShell.color.setHex(0xb7a69b);spiderJoint.map=tvR19Photo.spiderChitin;spiderJoint.color.setHex(0x685e56);
ell(.223,.246,.164,0,.19,.59,spiderShell,spider);
ell(.137,.139,.140,0,.015,.65,spiderJoint,spider);
for(let sign of [-1,1])for(let i=0;i<4;i++){
 const y=.12-i*.06,x=sign*.105,leg=new THREE.Group();leg.name='spider-leg-'+sign+'-'+i;spider.add(leg);
 const p=[[x,y,.64],[sign*(.30+.043*i),y+.15-i*.06,.63],[sign*(.51+.043*i),y+.22-i*.09,.41],[sign*(.64+.035*i),y-.08-i*.08,.23]];
 for(let j=0;j<p.length-1;j++){const a=new THREE.Vector3(...p[j]),b=new THREE.Vector3(...p[j+1]),d=b.clone().sub(a),len=d.length(),mid=a.clone().add(b).multiplyScalar(.5),r=.037-.008*j;
  const sg=mesh(new THREE.CylinderGeometry(r*.65,r,len,10),j===0?spiderShell:spiderJoint,mid.x,mid.y,mid.z,leg);sg.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());}
 for(let j=1;j<=2;j++)ell(.035-.005*j,.035-.005*j,.035-.005*j,...p[j],spiderJoint,leg);
}
for(let i=0;i<4;i++)for(let sign of [-1,1])ell(.014-.002*i,.014-.002*i,.009,sign*(.024+i*.025),-.02+(i%2)*.022,.778,spiderEye,spider);
// R19: the display is a dark, inhuman gaping mouth instead of a picture.
// Wet irregular gums and two rows of tapered, individually shaped teeth.
const jaws=tvShape('crtMouth');const gum=mat(0x52292a,.54),gumInner=mat(0x28151b,.63),teeth=mat(0xb9b4a0,.55),toothDark=mat(0x8b8370,.67);
ell(.409,.309,.031,0,.087,.383,rawBlack,jaws);
const organicPhotoMat=new THREE.MeshStandardMaterial({map:tvR19Photo.organicMouth,emissiveMap:tvR19Photo.organicMouth,color:0xe0c9c9,emissive:0xa49c9b,emissiveIntensity:.23,roughness:.68});
const organicPhoto=mesh(glassGeometry(),organicPhotoMat,0,.087,.417,jaws);organicPhoto.name='photographic organic CRT mouth';

const gumOuter=[],gumRim=[];for(let i=0;i<=64;i++){const a=i/64*Math.PI*2,w=1+.028*Math.sin(7*a);gumOuter.push([.383*Math.cos(a)*w,.087+.278*Math.sin(a)*w,.402]);gumRim.push([.342*Math.cos(a),.087+.238*Math.sin(a),.435]);}
tvTube(gumOuter,.032,jaws,gum);tvTube(gumRim,.019,jaws,gumInner);
for(let sign of [-1,1])for(let i=0;i<13;i++){
 const x=(i-6)*.051,p=Math.abs(x)/.35,y=.087+sign*.235*Math.sqrt(Math.max(.08,1-p*p));
 const len=.094+.045*(1-p)+.032*Math.sin(i*2.37+sign);
 const geom=new THREE.CylinderGeometry(.004,.029+(i%3)*.003,len,5);
 const tooth=mesh(geom,i%5===0?toothDark:teeth,x,y-sign*len*.42,.465+(i%3)*.006,jaws);tooth.rotation.z=sign>0?Math.PI+Math.sin(i*1.8)*.18:Math.sin(i*1.8)*.18;
}
ell(.155,.045,.022,0,-.097,.456,gumInner,jaws);
// R19 exact disappearance: the original furniture footprint remains clickable,
 // but no visible mesh from the TV (including antenna) remains on the stand.
const vanishedTv=tvShape('vanishedTv');
const tvEmptyProxy=mesh(new THREE.BoxGeometry(1.08,1.08,.72),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,colorWrite:false}),0,0,0,vanishedTv);
tvEmptyProxy.name='tv-empty-hit-proxy';tvEmptyProxy.userData.anomalyEmptyHit=true;tvEmptyProxy.visible=false;tvEmptyProxy.castShadow=false;tvEmptyProxy.receiveShadow=false;
// Actual separate miniature CRT stacked physically on the normal cabinet.
const stackedTv=tvShape('stackedTv');const miniTv=new THREE.Group();miniTv.name='second-physical-TV';miniTv.position.set(0,.865,0);miniTv.scale.setScalar(.63);stackedTv.add(miniTv);
for(const original of [tvCabinet,photoFront,...tv.children.filter(o=>o.name==='CRT photo ventilation side'),screen,crtSurfaceGlare,ant]){
 const copy=original.clone();copy.material=original.material.clone();copy.name='stacked-'+original.name;miniTv.add(copy);
 if(original===screen){copy.material.map=normalTVTexture;copy.material.emissiveMap=normalTVTexture}
}
const miniAntenna=miniTv.children.at(-1);miniAntenna.rotation.z=-.35;
function applyTvR18Shape(key,ratio){const g=tvR18Shapes[key];if(!g)return;g.visible=true;
 if(key==='vanishedTv'){for(const child of tv.children)child.visible=child===g;tvEmptyProxy.visible=true;return}
 if(key==='coilAntenna')ant.visible=false;
 if(key==='glassBulge'||key==='mikanCrate'||key==='nestedTv'||key==='emergingMask'||key==='crtMouth'){screen.visible=false;crtSurfaceGlare.visible=false}
 if(key==='slipperLegs'){tv.position.y=base.get(tv).position.y+.32;g.position.y=.02;}
 if(key==='emergingMask')g.position.z=.12*(ratio-1);
}

// Kotatsu, separate cloth sides and wood top; four real seated figures.
const kotatsu=group("kotatsu");kotatsu.scale.set(.60,.72,.68);box(2.65,.22,1.8,0,.11,.12,cottonPhoto,kotatsu);box(2.37,.54,1.63,0,.37,.12,cottonPhoto,kotatsu);const tableTop=box(2.29,.10,1.54,0,.70,.12,8,kotatsu);tableTop.material=roomMaterial(tableTop.material.clone(),8);
// R38: real, textured cloth draped around the kotatsu, physically anchored to the tabletop.
const r38Cloth=new THREE.Group();kotatsu.add(r38Cloth);
const r38ClothMat=mapped(13).clone();r38ClothMat.roughness=.98;r38ClothMat.bumpScale=.009;r38ClothMat.side=THREE.DoubleSide;
for(let side=0;side<4;side++){const v=[],u=[],ids=[],N=56,M=14,w=side<2?2.47:1.58;
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const h=j/M,x=(i/N-.5)*w,fold=(.008+.035*h)*Math.sin(i/N*w*35)+.012*h*Math.sin(i/N*w*76),bulge=fold+.12*h*h,yy=.648-.54*h;
 let q=side===0?[x,yy,.89+bulge]:side===1?[x,yy,-.65-bulge]:side===2?[1.20+bulge,yy,x+.12]:[-1.20-bulge,yy,x+.12];v.push(...q);u.push(i/N,1-h)}
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ids.push(a,b,a+1,a+1,b,b+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setIndex(ids);g.computeVertexNormals();mesh(uv(g,13),r38ClothMat,0,0,0,r38Cloth)}
for(const z of [-.65,.89])box(2.28,.015,.019,0,.68,z,8,kotatsu);
for(const x of [-1.14,1.14])box(.019,.015,1.53,x,.68,.12,8,kotatsu);
const bowls=[];for(let i=0;i<4;i++){const x=(i%2?1:-1)*.42,z=(i<2?-.22:.39);const bowl=group("bowl"+i,x,.5805,z);bowl.scale.set(.60,.90,.60);bowls.push(bowl);cyl(.23,.16,.09,0,0,0,6,bowl);const top=mesh(new THREE.CircleGeometry(.211,48),sobaPhoto,0,.058,0,bowl);top.rotation.x=-Math.PI/2;top.name='soba photo top';if(i===2){const chop=group('chopsticks',x+.06,.548,z+.183);box(.28,.009,.009,0,0,-.013,1,chop).rotation.y=.10;box(.28,.009,.009,0,0,.012,1,chop).rotation.y=.10}else{box(.28,.009,.009,x+.06,.548,z+.17,1).rotation.y=.10;box(.28,.009,.009,x+.06,.548,z+.195,1).rotation.y=.10}}
const cup=group("cup",0,.5985,.1);cup.scale.set(.47,.78,.47);cyl(.11,.10,.15,0,0,0,7,cup);const cupLiquid=mesh(new THREE.CircleGeometry(.092,48),soup,0,.0765,0,cup);cupLiquid.rotation.x=-Math.PI/2;cupLiquid.name='cup-liquid';
// R38: three-dimensional soba strands, scallions and rim over the existing food material.
const r38BowlDetails=[],r38NoodleMat=new THREE.MeshStandardMaterial({color:0xa89268,roughness:.66}),r38Garnish=mat(0x48682b,.8),r38Rim=mapped(6);
for(let i=0;i<bowls.length;i++){const g=new THREE.Group();g.name='r38-normal-food-detail';bowls[i].add(g);r38BowlDetails.push(g);
 const rim=mesh(uv(new THREE.TorusGeometry(.217,.010,8,48),6),r38Rim,0,.050,0,g);rim.rotation.x=Math.PI/2;
 for(let j=0;j<14;j++){const pts=[];for(let k=0;k<=22;k++){const a=k/22*Math.PI*1.58+j*2.399,r=.025+.13*(k/22);pts.push(new THREE.Vector3(Math.cos(a)*r+.035*Math.cos(j*2.1),.064+.008*Math.sin(a*3+j)+.006*(j%3),Math.sin(a)*r+.030*Math.sin(j*2.1)))}const curve=new THREE.CatmullRomCurve3(pts);mesh(new THREE.TubeGeometry(curve,28,.006,5,false),r38NoodleMat,0,0,0,g)}
 for(let j=0;j<9;j++){const a=j*2.4;let o=mesh(new THREE.TorusGeometry(.012,.003,5,12),r38Garnish,.085*Math.cos(a),.079+.003*(j%2),.085*Math.sin(a),g);o.rotation.set(Math.PI/2,.14*Math.sin(j),a)}
}
const r38TeaRim=mesh(uv(new THREE.TorusGeometry(.105,.006,8,40),7),mapped(7),0,.074,0,cup);r38TeaRim.rotation.x=Math.PI/2;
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
 if(row===1){let panel=familyEll(.165,.213,.016,0,.55,.151,row,3,p);panel.rotation.x=.035;}
 neckLoft(row,p);
 const collar=mesh(familyUV(new THREE.TorusGeometry(.074,.012,12,48),row,2),familyMats[row][2],0,.865,0,p);collar.rotation.x=Math.PI/2;collar.scale.set(1,.94,1);collar.name='knit collar';const H=head(row,p,1.050);scalp(row,p,H,1.060);
 for(let side of [-1,1]){if(row===1)continue;let ear=ell(.015,.032,.018,side*H.rx*.96,1.058,-.008,skin,p);ear.rotation.z=side*.13;ear.receiveShadow=false;ear.name='head-ear-'+row}
 return p}
const people=[person('父',-1.10,.10,Math.PI/2,.92,0),person('母',0,-.92,.42,.91,1),null,person('弟',0,1.11,2.33,.73,3)]; // Player: seated junior-high girl, camera only, no visible player mesh.
// R18: independent family anomaly geometry; hidden until its typed anomaly is active.
const familyHeadParts=p=>p.children.filter(o=>/^(sculpted-face-|hair-cap-|head-ear-)/.test(o.name));
// R36 unique generated UV atlas, calibrated to the original 1254x1254 family sheet.
const r36FaceA=new THREE.TextureLoader().load('./r36/anomaly-faces-a.webp');r36FaceA.colorSpace=THREE.SRGBColorSpace;r36FaceA.anisotropy=Math.min(12,renderer.capabilities.getMaxAnisotropy());

const r35Tongue=new THREE.Group();r35Tongue.name='r36-anatomical-tongue';r35Tongue.position.set(0,.965,.104);people[1].add(r35Tongue);
{
 const g=new THREE.SphereGeometry(1,36,24),a=g.attributes.position,uv=g.attributes.uv;
 for(let i=0;i<a.count;i++){let x=a.getX(i),y=a.getY(i),z=a.getZ(i),f=.88+.12*smooth(-.95,.6,y);
 a.setXYZ(i,x*.028*f,y*.036,(z*.015+.011*(1-y))-.003*Math.exp(-Math.pow(x/.18,2))*Math.max(0,z));
 uv.setXY(i,(961+x*40)/1254,1-(470-y*49)/1254)}
 g.computeVertexNormals();
 const m=new THREE.MeshStandardMaterial({map:r36FaceA,bumpMap:r36FaceA,bumpScale:.0016,roughness:.31,metalness:0});
 mesh(g,m,0,-.013,.014,r35Tongue);r35Tongue.visible=false;
}
const r35Pomp=new THREE.Group();r35Pomp.name='r36-swept-pompadour';r35Pomp.position.set(0,1.060,0);people[3].add(r35Pomp);
{
 // A connected scalp with front quiff, smooth swept crown and textured fine hairs, not separate lumps.
 const original=people[3].getObjectByName('hair-cap-3'),g=original.geometry.clone(),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),front=smooth(-.04,.105,z),top=smooth(.025,.145,y),roll=Math.exp(-Math.pow((y-.132)/.09,2)-Math.pow(x/.105,2));
 a.setXYZ(i,x*(1+.055*roll),y+.155*front*roll+.098*top,z+.169*front*roll)}
 g.computeVertexNormals();const hm=familyMats[3][1].clone();hm.roughness=.57;hm.bumpScale=.004;mesh(g,hm,0,0,0,r35Pomp);
 for(let i=0;i<34;i++){const x=(i-16.5)*.0056,k=1-Math.abs(x)/.11;
  const pts=[[x,.094,.138],[x*.97,.183+.045*k,.212+.038*k],[x*.81,.260+.040*k,.193],[x*.64,.277+.030*k,.090],[x*.59,.233,-.015]];
  const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)));const o=mesh(new THREE.TubeGeometry(c,20,.0015+(i%3)*.00035,4,false),mat(i%6===0?0x392b23:0x201a18,.48),0,0,0,r35Pomp);o.castShadow=false;
 }
 const quiff=new THREE.SphereGeometry(1,48,32),qa=quiff.attributes.position;
 for(let j=0;j<qa.count;j++){const x=qa.getX(j),y=qa.getY(j),z=qa.getZ(j),t=.88+.12*Math.cos(x*2);qa.setXYZ(j,x*.115*t,y*.080+.235+(z*.025),z*.119+.118+.025*y)}
 quiff.computeVertexNormals();mesh(familyUV(quiff,3,1),hm,0,0,0,r35Pomp);
 r35Pomp.visible=false;
}
const r36LargeEar=new THREE.Group();r36LargeEar.name='r36-enlarged-auricle';r36LargeEar.position.set(-.130,1.058,-.004);r36LargeEar.rotation.y=-.25;people[3].add(r36LargeEar);
{
 const skin=mat(0xbe917d,.78),inner=mat(0x965e51,.85);
 ell(.031,.055,.016,-.010,0,0,skin,r36LargeEar);
 ell(.019,.039,.007,-.011,.002,.013,inner,r36LargeEar);
 const outer=[[-.004,-.037,.015],[-.032,-.022,.017],[-.037,.011,.018],[-.020,.045,.017],[.002,.043,.014],[.012,.014,.016],[.003,-.013,.018]].map(p=>new THREE.Vector3(...p));
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(outer),24,.007,8,false),skin,0,0,0,r36LargeEar);
 const fold=[[-.005,-.027,.021],[-.013,-.009,.022],[-.024,.007,.020],[-.018,.024,.018],[-.008,.029,.016]].map(p=>new THREE.Vector3(...p));
 mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fold),18,.0044,7,false),skin,0,0,0,r36LargeEar);
 ell(.008,.012,.006,.006,-.008,.019,skin,r36LargeEar);r36LargeEar.visible=false;
}
const familyHands=p=>p.children.filter(o=>/^(palm-|digit-|thumb-)/.test(o.name));
const blankBrother=ell(.115,.164,.119,0,1.05,0,mat(faceSkins[3],.96),people[3]);blankBrother.name='blank-brother-head';blankBrother.visible=false;
const motherSecondHead=new THREE.Group();motherSecondHead.name='second-mother-head';motherSecondHead.position.set(.26,.065,.05);for(const o of familyHeadParts(people[1])){let q=o.clone();q.name='double-head-'+o.name;motherSecondHead.add(q);}people[1].add(motherSecondHead);motherSecondHead.visible=false;
const fatherThirdArm=new THREE.Group();fatherThirdArm.name='extra-father-arm';fatherThirdArm.position.set(0,.24,.025);fatherThirdArm.rotation.z=-.80;for(const o of people[0].children.filter(o=>o.name==='sleeve-1'||/^(palm|thumb|digit)-1(?:-|$)/.test(o.name))){let q=o.clone();q.name='third-arm-'+o.name;fatherThirdArm.add(q)}people[0].add(fatherThirdArm);fatherThirdArm.visible=false;
// Clock and ceiling shade. Anomaly placeholders are not final narrative.
people.forEach((p,i)=>{if(p)registered('family'+i,p)});const clock=group('clock',.78,2.60,-2.34);clock.scale.setScalar(.80);cyl(.25,.25,.055,0,0,0,14,clock).rotation.x=Math.PI/2;cyl(.21,.21,.065,0,0,.01,white,clock).rotation.x=Math.PI/2;
// R12 analog dial: no baked hands; actual separate hour/minute/second pivots.
const dialCanvas=document.createElement('canvas');dialCanvas.width=dialCanvas.height=512;const dc=dialCanvas.getContext('2d');
const dg=dc.createRadialGradient(218,190,8,256,256,255);dg.addColorStop(0,'#eee5cd');dg.addColorStop(.86,'#d3c4a7');dg.addColorStop(1,'#ad9978');dc.fillStyle=dg;dc.fillRect(0,0,512,512);
for(let i=0;i<60;i++){const a=i*Math.PI/30,x=Math.sin(a),y=-Math.cos(a);dc.beginPath();dc.moveTo(256+x*218,256+y*218);dc.lineTo(256+x*(i%5===0?193:208),256+y*(i%5===0?193:208));dc.strokeStyle=i%5===0?'#352b24':'#706451';dc.lineWidth=i%5===0?6:2;dc.stroke()}
dc.fillStyle='#322820';dc.font='bold 43px Georgia,serif';dc.textAlign='center';dc.textBaseline='middle';for(let i=1;i<=12;i++){const a=i*Math.PI/6;dc.fillText(String(i),256+Math.sin(a)*165,256-Math.cos(a)*165)}
const dialTexture=new THREE.CanvasTexture(dialCanvas);dialTexture.colorSpace=THREE.SRGBColorSpace;dialTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());const dial=mesh(new THREE.CircleGeometry(.20,64),new THREE.MeshStandardMaterial({map:dialTexture,roughness:.8,emissive:0x292016,emissiveIntensity:.24}),0,0,.045,clock);dial.name='analog dial without baked hands';
function makeClockHand(name,len,width,z,color){const pivot=new THREE.Group();pivot.name=name;pivot.position.z=z;clock.add(pivot);box(width,len,.006,0,len*.42,0,mat(color),pivot);return pivot}
const hourHand=makeClockHand('hour hand',.108,.017,.055,0x302722),hand=makeClockHand('minute hand',.163,.011,.063,0x251e19),secondHand=makeClockHand('second hand',.174,.005,.074,0x804238);mesh(new THREE.CircleGeometry(.013,24),mat(0x493c2e),0,0,.079,clock);
// Manual bell-based story clock, not a real-time countdown. 107 before midnight; 108 exactly midnight.
let playMode='full';const runLimit=()=>playMode==='blind'?10:playMode==='short'?27:108;
function clockTimeFor(n){const limit=runLimit();return n===0?23*3600+29*60:n>=limit?0:23*3600+30*60+Math.floor((n-1)*1799/(limit-2))}
function setStoryClock(n,updateBase=false){const t=clockTimeFor(n),h=Math.floor(t/3600),m=Math.floor(t/60)%60,sec=t%60;
 hourHand.rotation.z=-(h%12+m/60+sec/3600)*Math.PI/6;hand.rotation.z=-(m+sec/60)*Math.PI/30;secondHand.rotation.z=-sec*Math.PI/30;clock.userData.storyTime=[h,m,sec];
 if(updateBase){for(const o of [hourHand,hand,secondHand])base.get(o).rotation.copy(o.rotation)}
}
setStoryClock(0);
const reflectionCanvas=document.createElement('canvas');reflectionCanvas.width=reflectionCanvas.height=256;const rc=reflectionCanvas.getContext('2d');const gl=rc.createRadialGradient(72,44,1,72,44,140);gl.addColorStop(0,'rgba(242,222,179,.21)');gl.addColorStop(.4,'rgba(235,216,179,.07)');gl.addColorStop(1,'rgba(235,216,179,0)');rc.fillStyle=gl;rc.fillRect(0,0,256,256);const glazing=new THREE.CanvasTexture(reflectionCanvas);glazing.colorSpace=THREE.SRGBColorSpace;const clockGlass=mesh(new THREE.CircleGeometry(.201,64),new THREE.MeshBasicMaterial({map:glazing,transparent:true,depthWrite:false,opacity:.8}),0,0,.083,clock);clockGlass.name='subtle clock glass';clockGlass.castShadow=false;clockGlass.receiveShadow=false;
const shade=group("shade",0,3.02,0);box(1.28,.12,.42,0,.06,0,10,shade);const lightTube=new THREE.MeshStandardMaterial({color:0xfff2ce,emissive:0xfff0ce,emissiveIntensity:.7,roughness:.55});box(1.12,.075,.11,0,-.025,-.09,lightTube,shade);box(1.12,.075,.11,0,-.025,.09,lightTube,shade);box(.018,.33,.018,.49,-.22,0,1,shade);const shadow=ell(.14,.46,.075,2.55,1.30,-2.32,mat(0x171717));shadow.visible=false;
const bellAudio=new Audio('./joya-no-kane.mp3');bellAudio.preload='auto';bellAudio.volume=.80;let bellAudioCalls=0,bellAudioErrors=0;
function gong(){bellAudioCalls++;bellAudio.pause();bellAudio.currentTime=0;bellAudio.play().catch(()=>{bellAudioErrors++})}
// R16 original non-musical soundscape. Shared room/voice AudioContext is preserved.
const sfxNames=['clock-tick','room-rumble','shoji-slide','tv-room-hum','tv-static','wood-creak','wood-knock','winter-wind','quiet-room','distant-car','ceramic-clink','chopstick-touch','fabric-rustle','tatami-shift','window-tap','hall-footsteps','telephone-ring','clock-stutter','spirit-breath','water-drip','lamp-flicker','frame-rattle','paper-rustle','soba-displace','door-rattle'];
const r16OriginalSfx=new Set(sfxNames.slice(7).filter(n=>n!=='door-rattle'));
let soundContext=null,soundBuffers=new Map(),soundLoops=[],soundOneshots=[],soundErrors=0,soundEvents=[];
let soundMeta=new Map(),soundInitPromise=null,ambienceFoleyTimer=0,ambienceSpatialTimer=0,soundPending=[];
const soundAllowed=()=>!document.hidden&&(!titleOpen||atticOpen)&&!['failed','complete'].includes(state.phase);
const quietPhase=()=>!atticOpen&&soundAllowed()&&['ready','search'].includes(state.phase);
function sfxSpace(anchor,panWeight=1){if(!anchor)return {pan:0,attenuation:1,distance:0};let p;if(Array.isArray(anchor))p=new THREE.Vector3(...anchor);else{const t=targets.get(anchor);if(!t)return{pan:0,attenuation:1,distance:0};p=t.getWorldPosition(new THREE.Vector3())};const d=p.sub(camera.position),distance=d.length();if(distance<.01)return{pan:0,attenuation:1,distance};const right=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion);return{pan:THREE.MathUtils.clamp(d.normalize().dot(right)*panWeight,-.88,.88),attenuation:Math.max(.48,1/(1+.20*distance)),distance};}
function logSfx(e){soundEvents.push(e);if(soundEvents.length>96)soundEvents.shift()}
function updateSpatialSounds(){if(!soundContext)return;for(let [s,info] of soundMeta){const v=sfxSpace(info.anchor,info.panWeight),now=soundContext.currentTime;info.g.gain.setTargetAtTime(info.gain*v.attenuation*r30SoundFactor(info),now,.18);if(info.pan)info.pan.pan.setTargetAtTime(v.pan,now,.09)}}
function playSfx(name,gain=.16,loop=false,anchor=null,panWeight=1){if(!soundContext||soundContext.state!=='running'||!soundBuffers.has(name)||!soundAllowed())return null;if(loop&&soundLoops.some(x=>soundMeta.get(x)?.name===name))return null;if(!loop&&soundOneshots.length>=3)return null;let src=soundContext.createBufferSource(),g=soundContext.createGain(),pan=soundContext.createStereoPanner?.()??null;const v=sfxSpace(anchor,panWeight),effective=gain*v.attenuation;src.buffer=soundBuffers.get(name);src.loop=loop;g.gain.value=effective;src.connect(g);if(pan){pan.pan.value=v.pan;g.connect(pan).connect(soundContext.destination)}else g.connect(soundContext.destination);let list=loop?soundLoops:soundOneshots;list.push(src);soundMeta.set(src,{g,pan,name,gain,anchor,panWeight,loop});src.onended=()=>{let i=list.indexOf(src);if(i>=0)list.splice(i,1);soundMeta.delete(src);try{src.disconnect();g.disconnect();pan?.disconnect()}catch(e){};logSfx({name,action:'end',loop,round:state.count})};try{src.start()}catch(e){soundErrors++;src.onended?.();return null}logSfx({name,action:'start',loop,round:state.count,pan:v.pan,distance:v.distance,gain:effective,anchor});return src;}
function stopSounds(list){if(list===soundLoops){clearTimeout(ambienceFoleyTimer);clearInterval(ambienceSpatialTimer);ambienceFoleyTimer=ambienceSpatialTimer=0}if(list===soundOneshots){for(const id of soundPending)clearTimeout(id);soundPending=[]}for(let s of list.splice(0)){let info=soundMeta.get(s);soundMeta.delete(s);if(info){logSfx({name:info.name,action:'stop',loop:info.loop,round:state.count});try{info.g.gain.cancelScheduledValues(soundContext.currentTime);info.g.gain.setTargetAtTime(0,soundContext.currentTime,.025);s.stop(soundContext.currentTime+.08)}catch(e){try{s.stop()}catch(e2){}}}else try{s.stop()}catch(e){}}}
const ordinaryFoley=[['distant-car',.07,'window'],['ceramic-clink',.065,'bowl1'],['chopstick-touch',.06,'bowl3'],['fabric-rustle',.065,'family1'],['tatami-shift',.055,'family0']];
function scheduleOrdinaryFoley(){clearTimeout(ambienceFoleyTimer);if(!soundAllowed())return;ambienceFoleyTimer=setTimeout(()=>{if(!soundAllowed())return;if(quietPhase()&&soundOneshots.length===0){const [name,gain,anchor]=ordinaryFoley[Math.floor(Math.random()*ordinaryFoley.length)];playSfx(name,gain*(voiceCurrent?.source?.buffer?.duration? .65:1),false,anchor)}scheduleOrdinaryFoley()},8500+Math.random()*9000)}
function ambientStart(){if(atticOpen||!soundAllowed()||soundContext?.state!=='running')return;if(!soundLoops.length){playSfx('tv-room-hum',.065,true,'tv',.80);playSfx('clock-tick',.045,true,'clock',.85);playSfx('winter-wind',.045,true,'window',.55);playSfx('quiet-room',.023,true,null)}if(r30Level()>=2&&!soundLoops.some(x=>soundMeta.get(x)?.name==='room-rumble')){const q=playSfx('room-rumble',.055,true,null);if(q){const info=soundMeta.get(q);if(info)info.g.gain.value=0}}if(!ambienceSpatialTimer)ambienceSpatialTimer=setInterval(updateSpatialSounds,200);if(!ambienceFoleyTimer)scheduleOrdinaryFoley()}
async function soundInit(){if(soundInitPromise)return soundInitPromise;soundInitPromise=(async()=>{try{if(!soundContext)soundContext=new(window.AudioContext||window.webkitAudioContext)();await soundContext.resume();await Promise.all(sfxNames.map(async n=>{try{let path=r16OriginalSfx.has(n)?'r16/'+n+'.wav':n+'.mp3',r=await fetch('./sfx/'+path);if(!r.ok)throw Error('missing');soundBuffers.set(n,await soundContext.decodeAudioData(await r.arrayBuffer()))}catch(e){soundErrors++}}));ambientStart()}catch(e){soundErrors++}})();return soundInitPromise}
function anomalySfxFor(v){let t=v.target,f=v.transform||{};if(f.r32Fx&&r32Audio[f.r32Fx]){const [name,gain]=r32Audio[f.r32Fx];return [name,gain,t]}if(f.r31Fx&&r31Audio[f.r31Fx]){const [name,gain]=r31Audio[f.r31Fx];return [name,gain,t]}const horrorCue={room11:['room-rumble',.18],room12:['quiet-room',.13],family15:['spirit-breath',.19],room2:['door-rattle',.25],item8:['frame-rattle',.19],room22:['spirit-breath',.21],room27:['spirit-breath',.19],room16:['door-rattle',.25],room17:['wood-creak',.19]};if(horrorCue[v.id]){const [name,gain]=horrorCue[v.id];return [name,gain,t];}const r20Sounds={tv7:'hall-footsteps',tv8:'fabric-rustle',tv9:'paper-rustle',tv12:'fabric-rustle',tv15:'window-tap',tv16:'wood-creak',room10:'water-drip',room17:'door-rattle',room25:'hall-footsteps'};if(r20Sounds[v.id])return [r20Sounds[v.id],.17,t];if(f.r20TvRelocated){const cues={mikanKotatsu:'ceramic-clink',radioLegs:'tatami-shift',pillarSpider:'wood-creak',cushionMaw:'spirit-breath'};return [cues[f.r20TvRelocated],.14,t];}if(f.r20Family)return [["paperGiant"].includes(f.r20Family)?'paper-rustle':['legsRaised'].includes(f.r20Family)?'fabric-rustle':'spirit-breath',.15,t];if(v.id==='family22')return ['fabric-rustle',.19,t];if(v.id==='room14')return ['spirit-breath',.16,t];const r18={room17:'wood-creak',room18:'wood-knock',room19:'lamp-flicker',room20:'paper-rustle',room21:'tatami-shift',room22:'wood-creak',room23:'water-drip',room24:'tv-static',room25:'hall-footsteps',room26:'wood-creak',room27:'spirit-breath',room28:'door-rattle'};if(r18[v.id])return [r18[v.id],.16,t];if(f.dialogue)return null; // dialogue itself is its only unique clue
 const r18Cue={"fish-flop":"soba-displace","photo-double":"frame-rattle","daruma-shrink":"wood-knock","kyusu-levitate":"ceramic-clink","shimenawa-unravel":"fabric-rustle","kokeshi-separated":"wood-creak",'clock-missing':'clock-stutter','daruma-jaw':'wood-knock','fan-claws':'paper-rustle','chop-hair':'fabric-rustle','blood-hands':'water-drip','clock-spin':'clock-stutter','calendar-flap':'paper-rustle','empty-bowl':'soba-displace','tea-upstream':'water-drip','upright-chopsticks':'chopstick-touch','cracked-photo':'frame-rattle','phone-keys':'telephone-ring','twisted-spoon':'ceramic-clink','self-writing':'paper-rustle','dancing-shrimp':'soba-displace','bowl-tower':'ceramic-clink'}[f.r18Item];if(r18Cue)return [r18Cue,.145,t];
 if(t==='tv'){const s={tv5:'spirit-breath',tv7:'hall-footsteps',tv8:'tv-static',tv9:'wood-creak',tv13:'room-rumble',tv14:'spirit-breath',tv16:'spirit-breath',tv17:'wood-creak',tv18:'quiet-room',tv19:'frame-rattle',tv20:'water-drip',tv21:'tatami-shift',tv22:'room-rumble',tv23:'ceramic-clink',tv24:'tv-static',tv25:'tatami-shift',tv26:'tatami-shift',tv27:'spirit-breath'}[v.id];return s?[s,.13,t]:f.screenPhoto||f.emissive!==undefined||f.part==='screen'?['tv-static',.15,t]:['wood-creak',.12,t]}
 if(t==='rattleDoor')return ['door-rattle',.25,t];if(t==='phone')return ['telephone-ring',.16,t];if(t==='window')return ['window-tap',.16,t];if(t==='hall')return ['hall-footsteps',.145,t];if(t==='slit')return ['spirit-breath',.105,t];
 if(t==='familyPhoto'||t==='mirror')return ['frame-rattle',.13,t];if(t==='vacantCushion')return ['tatami-shift',.14,t];if(t==='chopsticks')return ['chopstick-touch',.13,t];
 if(t==='calendar')return ['paper-rustle',.14,t];if(t==='clock')return ['clock-stutter',.145,t];if(t==='shade')return ['lamp-flicker',.135,t];
 if(t==='floorMark'||f.decal==='wetShojiHands'||f.decal==='photoBloodWall')return ['water-drip',.12,t];
 if(t.startsWith('door'))return f.position?['shoji-slide',.16,t]:f.rotation?['wood-creak',.13,t]:f.decal==='photoDoorHair'?['paper-rustle',.12,t]:f.decal==='photoBloodHand'?['wood-knock',.13,t]:['spirit-breath',.105,t];
 if(t.startsWith('wall'))return f.position||f.rotation?['room-rumble',.125,t]:['spirit-breath',.12,t];
 if(t.startsWith('family'))return f.rotation||f.scale?['fabric-rustle',.11,t]:['spirit-breath',.105,t];
 if(t.startsWith('bowl'))return f.meshMap?['soba-displace',.125,t]:['ceramic-clink',.13,t];if(t==='cup')return ['ceramic-clink',.13,t];if(t==='kotatsu')return f.decal?['tatami-shift',.145,t]:['wood-creak',.13,t];return ['room-rumble',.09,t]}
function anomalySounds(){if(!quietPhase())return;if(state.active.some(v=>v.id==='room16'))rattleNextAt=performance.now()+6200;let list=state.active.map(anomalySfxFor).filter(Boolean);for(const [i,[name,gain,anchor]] of list.slice(0,3).entries()){let id=setTimeout(()=>{soundPending=soundPending.filter(x=>x!==id);if(quietPhase())playSfx(name,gain,false,anchor)},i*420);soundPending.push(id)}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopSounds(soundOneshots);stopSounds(soundLoops)}else if(soundAllowed())ambientStart()});
document.addEventListener('pointerdown',()=>{if(soundAllowed()&&soundContext?.state==='suspended')soundContext.resume().then(ambientStart).catch(()=>soundErrors++)},{passive:true});

// R4 horror candidates: original procedural decals/CRT signal; neither uses external images or extra generated assets.
// Blood traces only (no wounds or bodily injury). Decals are actual mesh surfaces on the original selectable targets.
function horrorCanvas(draw){const c=document.createElement('canvas');c.width=c.height=256;draw(c.getContext('2d'));let t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
const handprintTex=horrorCanvas(c=>{c.fillStyle='#6d1012';c.globalAlpha=.84;c.beginPath();c.ellipse(128,152,42,43,-.22,0,Math.PI*2);c.fill();c.lineCap='round';
for(let i=0;i<5;i++){const start=[[94,162],[99,133],[120,120],[140,119],[156,133]][i],end=[[57,121],[70,71],[114,44],[148,53],[185,89]][i];c.strokeStyle=i%2?'#650e10':'#791819';c.lineWidth=[18,17,16,16,13][i];c.beginPath();c.moveTo(...start);c.lineTo(...end);c.stroke()}
for(let i=0;i<22;i++){c.fillStyle=i%3?'#4f1010':'#8e2821';c.globalAlpha=.30+rng()*.55;c.beginPath();c.ellipse(68+rng()*120,125+rng()*74,1+rng()*5,2+rng()*9,0,0,Math.PI*2);c.fill()}
c.globalAlpha=.71;c.strokeStyle='#650e10';c.lineWidth=5;c.beginPath();c.moveTo(132,185);c.quadraticCurveTo(126,205,128,240);c.stroke()});
const splashTex=horrorCanvas(c=>{for(let i=0;i<70;i++){let angle=rng()*Math.PI*2,dist=Math.pow(rng(),.55)*115,x=128+Math.cos(angle)*dist,y=120+Math.sin(angle)*dist;let r=i<6?8+rng()*15:.8+rng()*6;c.fillStyle=i%3?'#6a1213':'#8b201b';c.globalAlpha=.35+rng()*.55;c.beginPath();c.ellipse(x,y,r,r*(1+rng()),angle,0,Math.PI*2);c.fill()}c.globalAlpha=.70;c.strokeStyle='#641014';c.lineWidth=4;c.beginPath();c.moveTo(125,130);c.bezierCurveTo(131,160,118,180,119,224);c.stroke()});
function decal(name,target,texture,x,y,z,w,h){let o=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,alphaTest:.045,side:THREE.DoubleSide}),x,y,z,target);o.name=name;o.castShadow=false;o.receiveShadow=false;o.visible=false;o.userData.pickMask={alpha:true};return o}
const bloodHand=decal('blood-handprint',doors[0],handprintTex,0,1.36,.13,.66,.81);
const bloodSplash=decal('blood-splatter',backWall,splashTex,1.78,.53,.085,.88,.88);
const ghostCRT=horrorCanvas(c=>{c.fillStyle='#0c171b';c.fillRect(0,0,256,256);let gr=c.createRadialGradient(128,108,12,128,110,101);gr.addColorStop(0,'#b7c4bd');gr.addColorStop(.7,'#667a75');gr.addColorStop(1,'#152827');c.fillStyle=gr;c.beginPath();c.ellipse(128,118,65,90,0,0,Math.PI*2);c.fill();c.fillStyle='#122020';for(let x of [104,151]){c.beginPath();c.ellipse(x,103,15,11,0,0,Math.PI*2);c.fill()}c.beginPath();c.ellipse(128,157,18,25,0,0,Math.PI*2);c.fill();for(let y=0;y<256;y+=4){c.fillStyle='rgba(10,16,19,.38)';c.fillRect(0,y,256,1)}});
// R8: D photo horror atlas. Use actual cropped cells on existing 3D surfaces, not entire unrelated scenes.
const ghostClones=[];const ghostAtlas=new THREE.TextureLoader().load('./D_ghost_anomaly_atlas.png',()=>{for(const t of ghostClones)t.needsUpdate=true});ghostAtlas.colorSpace=THREE.SRGBColorSpace;ghostAtlas.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
function ghostCrop(x0,y0,x1,y1){let t=ghostAtlas.clone();t.offset.set(x0/1246,1-y1/1262);t.repeat.set((x1-x0)/1246,(y1-y0)/1262);ghostClones.push(t);t.needsUpdate=true;return t}
const ghostScreenReflect=ghostCrop(688,357,931,579),ghostScreenStatic=ghostCrop(965,994,1233,1206);
function photoDecal(name,target,tex,x,y,z,w,h,rotation=0,redOnly=false){let o=decal(name,target,tex,x,y,z,w,h);o.rotation.y=rotation;o.userData.pickMask={alpha:true,redOnly};
 const isWallGhost=name==='pillar-woman-photo'||name==='dark-face-photo';
 if(redOnly||isWallGhost){let tail='';if(redOnly){tail='vec3 rgbS=pow(max(diffuseColor.rgb,vec3(0.0)),vec3(0.455)); float redRatio=(rgbS.r-rgbS.g)/(rgbS.r+0.001); diffuseColor.a *= smoothstep(0.26,0.40,redRatio);';if(name==='shoji-blood-photo')tail+=' diffuseColor.a *= smoothstep(0.28,0.43,rgbS.r);';}
 else{let X=tex.offset.x.toFixed(7),Y=tex.offset.y.toFixed(7),W=tex.repeat.x.toFixed(7),H=tex.repeat.y.toFixed(7);tail='vec2 q=(vMapUv-vec2('+X+','+Y+'))/vec2('+W+','+H+');float edge=smoothstep(0.0,0.24,q.x)*smoothstep(0.0,0.24,1.0-q.x)*smoothstep(0.0,0.18,q.y)*smoothstep(0.0,0.18,1.0-q.y);diffuseColor.a *= edge;';if(name==='dark-face-photo')tail+=' float lum=dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)); diffuseColor.a *= smoothstep(0.004,0.018,lum); diffuseColor.rgb *= 1.1;';}
 o.material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+tail)};o.material.customProgramCacheKey=()=> 'heisei-ghost-'+name;}
 return o}
const photoShojiShadow=photoDecal('shoji-shadow-photo',doors[1],ghostCrop(2,2,302,312),0,1.20,.050,1.04,1.94);
const photoBloodHand=photoDecal('shoji-blood-photo',doors[0],ghostCrop(626,637,941,944),0,1.21,.050,1.03,1.68,0,true);
const photoBloodWall=photoDecal('wall-blood-photo',backWall,ghostCrop(945,637,1244,944),1.52,.42,.087,1.85,1.88,0,true);
const photoPillarWoman=photoDecal('pillar-woman-photo',sideWall,ghostCrop(716,950,873,1260),.086,.02,-.80,.55,1.28,Math.PI/2);
const photoDarkFace=photoDecal('dark-face-photo',sideWall,ghostCrop(2,637,302,944),.086,.18,1.14,.70,.74,Math.PI/2);
// R11: object-specific, photographic supernatural effects from the already approved G/D sheets.
const objectClones=[];const objectAtlas=new THREE.TextureLoader().load('./G_supernatural_object_atlas.png',()=>{for(const t of objectClones)t.needsUpdate=true});objectAtlas.colorSpace=THREE.SRGBColorSpace;objectAtlas.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());objectAtlas.generateMipmaps=true;objectAtlas.minFilter=THREE.LinearMipmapLinearFilter;objectAtlas.magFilter=THREE.LinearFilter;
function objectCrop(x0,y0,x1,y1){let t=objectAtlas.clone();t.offset.set(x0/1254,1-y1/1254);t.repeat.set((x1-x0)/1254,(y1-y0)/1254);objectClones.push(t);t.needsUpdate=true;return t}
const calendar=group('calendar',2.43,2.22,-2.42);box(.48,.64,.024,0,0,0,8,calendar);const calendarPhoto=mesh(new THREE.PlaneGeometry(.46,.62),propMat(883,426,1209,823,.92),0,0,.013,calendar);calendarPhoto.name='calendar-photo';
const floorMark=group('floorMark',2.18,.046,.64);
function featherDecal(name,target,texture,x,y,z,w,h,axis='front',darkOnly=false){let o=decal(name,target,texture,x,y,z,w,h);o.userData.pickMask={alpha:true,feather:true,darkOnly};if(axis==='floor')o.rotation.x=-Math.PI/2;if(axis==='right')o.rotation.y=Math.PI/2;let X=texture.offset.x.toFixed(7),Y=texture.offset.y.toFixed(7),W=texture.repeat.x.toFixed(7),H=texture.repeat.y.toFixed(7);
 let tail='vec2 q=(vMapUv-vec2('+X+','+Y+'))/vec2('+W+','+H+');float edge=smoothstep(0.0,0.14,q.x)*smoothstep(0.0,0.14,1.0-q.x)*smoothstep(0.0,0.13,q.y)*smoothstep(0.0,0.13,1.0-q.y); diffuseColor.a *= edge;';
 if(darkOnly)tail+=' float lum=dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)); diffuseColor.a *= 1.0-smoothstep(0.05,0.18,lum);';
 o.material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+tail)};o.material.customProgramCacheKey=()=> 'heisei-object-'+name;return o}
const photoFootprints=featherDecal('wet-footprints-photo',floorMark,objectCrop(945,3,1251,310),0,0,0,.72,1.46,'floor',true);
const photoHandsKotatsu=featherDecal('hands-under-kotatsu-photo',kotatsu,objectCrop(630,715,937,938),1.187,.34,.12,.94,.49,'right',false);
const photoDoorHair=featherDecal('hair-under-shoji-photo',doors[0],ghostCrop(24,515,287,632),-.20,1.32,.125,.78,.35,'front',true);photoDoorHair.rotation.z=Math.PI/2;
const photoClockWave=mesh(new THREE.CircleGeometry(.245,48),new THREE.MeshBasicMaterial({map:objectCrop(639,9,927,304),side:THREE.DoubleSide}),0,0,.087,clock);photoClockWave.name='warped-clock-photo';photoClockWave.visible=false;photoClockWave.castShadow=false;photoClockWave.receiveShadow=false;
const r11Maps={calendar31:objectCrop(350,8,594,307),noodleHair:objectCrop(6,321,307,623),teaFace:objectCrop(365,391,570,572)};
const crtHandPhoto=ghostCrop(946,3,1243,311),crtEmptyRoomPhoto=objectCrop(669,988,916,1194);

// R13: normal reference objects for truly independent supernatural changes. World scale remains 0.75 m/u.
const frameMat=mat(0x37241a,.88),ivory=mat(0xb6a181,.65),night=mat(0x111d24,.95);
function wallFrame(root,w,h,th=.035){for(const sign of [-1,1]){box(w+th*2,th,.045,0,sign*(h/2+th/2),.04,frameMat,root);box(th,h,.045,sign*(w/2+th/2),0,.04,frameMat,root)}}
const familyPhoto=group('familyPhoto',-2.89,1.78,-1.02);familyPhoto.rotation.y=Math.PI/2;wallFrame(familyPhoto,.49,.57);
const photoSource=new THREE.TextureLoader().load('./endings/Oomisoka-END1-portrait.png');photoSource.colorSpace=THREE.SRGBColorSpace;photoSource.offset.set(.08,.25);photoSource.repeat.set(.84,.57);
const familyPhotoPlane=mesh(new THREE.PlaneGeometry(.49,.57),new THREE.MeshBasicMaterial({map:photoSource,color:0xd6c6b2}),0,0,.024,familyPhoto);familyPhotoPlane.name='same-family-portrait';
const fadeFaceTex=horrorCanvas(c=>{let g=c.createRadialGradient(128,128,24,128,128,112);g.addColorStop(0,'rgba(220,218,204,1)');g.addColorStop(.58,'rgba(213,213,205,.93)');g.addColorStop(1,'rgba(215,215,208,0)');c.fillStyle=g;c.fillRect(0,0,256,256)});
const shadowPersonTex=horrorCanvas(c=>{c.fillStyle='#10100e';c.beginPath();c.ellipse(128,75,45,61,0,0,Math.PI*2);c.fill();c.beginPath();c.moveTo(89,117);c.quadraticCurveTo(40,140,33,254);c.lineTo(223,254);c.quadraticCurveTo(214,142,167,117);c.closePath();c.fill()});
const photoFaceMissing=decal('photograph-face-missing',familyPhoto,fadeFaceTex,.12,-.13,.033,.155,.177);
const r18GhostTexture=new THREE.TextureLoader().load('./r18-items/ghost-portrait.png');r18GhostTexture.colorSpace=THREE.SRGBColorSpace;const photoExtraPerson=decal('photograph-extra-ghost-real',familyPhoto,r18GhostTexture,-.132,.159,.033,.179,.224);photoExtraPerson.material.opacity=.95;
const mirror=group('mirror',-2.89,1.83,.02);mirror.rotation.y=Math.PI/2;wallFrame(mirror,.46,.69,.045);
// A period framed looking glass, not a screenshot of this room. Soft glass sheen, actual reflective appearance
// is kept deliberately low-detail so a ghost can appear on the same registered mirror target.
const mirrorGround=horrorCanvas(c=>{let g=c.createLinearGradient(0,0,256,256);g.addColorStop(0,'#9b9a90');g.addColorStop(.25,'#535a58');g.addColorStop(.60,'#777a70');g.addColorStop(1,'#383b36');c.fillStyle=g;c.fillRect(0,0,256,256);c.strokeStyle='rgba(237,224,190,.17)';c.lineWidth=19;c.beginPath();c.moveTo(-35,180);c.lineTo(180,-35);c.stroke()});
const mirrorSurface=mesh(new THREE.PlaneGeometry(.46,.69),new THREE.MeshStandardMaterial({map:mirrorGround,color:0x9da49b,roughness:.35,metalness:.15}),0,0,.027,mirror);mirrorSurface.name='normal-room-mirror';mirrorSurface.receiveShadow=false;
let mirrorValid=true;function updateMirrorReference(){mirrorValid=true}
const r19MirrorPhoto=new THREE.TextureLoader().load('./r19-faces-exact/mirror-face.webp');r19MirrorPhoto.colorSpace=THREE.SRGBColorSpace;const mirrorGhost=featherDecal('mirror-stranger-face',mirror,r19MirrorPhoto,0,-.01,.039,.40,.55,'front',false);mirrorGhost.material.opacity=.87;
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
const windowReflection=mesh(new THREE.PlaneGeometry(.83,.89),new THREE.MeshBasicMaterial({map:objectCrop(984,954,1189,1013),color:0x9cbed0,transparent:true,opacity:.13,depthWrite:false}),0,0,.026,windowObj);windowReflection.name='subtle-window-original-glass-sheen';windowReflection.castShadow=false;windowReflection.receiveShadow=false;windowReflection.raycast=()=>{};
const r19WindowPhoto=new THREE.TextureLoader().load('./r19-faces-exact/window-face.webp');r19WindowPhoto.colorSpace=THREE.SRGBColorSpace;const outsideFace=featherDecal('window-outside-face',windowObj,r19WindowPhoto,.15,0,-.085,.52,.83,'front',false);
const slit=group('slit',-2.66,1.15,-2.27);wallFrame(slit,.24,1.62,.024);box(.24,1.62,.025,0,0,0,mat(0x100c0b),slit);const slitEyes=featherDecal('eyes-in-dark-slit',slit,ghostCrop(393,1052,565,1108),0,.23,.078,.420,.145,'front',false);slitEyes.material.color.setRGB(5.0,5.0,5.0);slitEyes.scale.set(1,1.0,1);
const hall=group('hall',-2.85,1.06,2.05);hall.rotation.y=Math.PI/2;wallFrame(hall,.86,1.91,.05);
// local negative Z extends through the real side-wall aperture, beyond the living room.
const hallDepth=new THREE.Group();hallDepth.name='hall-depth-perspective';hallDepth.rotation.y=.40;hallDepth.position.z=-.10;hall.add(hallDepth);
const hallFloor=mat(0x71604b,.89),hallWall=mat(0x5f5548,.94),hallDoor=mat(0x49392e,.92),tileMat=mat(0x4d5351,.92);
box(.88,.085,.30,0,-1.00,-.08,8,hall); // wooden threshold
box(.87,.085,1.48,0,-1.005,-.96,8,hallDepth).name='real-hall-wood-floor';
box(.87,.08,.78,0,-1.16,-2.05,tileMat,hallDepth).name='genkan-lower-tile-floor';
box(.87,.145,.07,0,-1.085,-1.65,8,hallDepth).name='genkan-agari-kamachi';
for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(.26,.006,.32,-.28+i*.28,-1.116,-1.86-j*.36,mat(0x535854,.93),hallDepth);
for(const s of [-1,1]){
 box(.07,2.0,2.40,s*.475,-.015,-1.23,hallWall,hallDepth).name='hall-depth-wall';
 box(.075,.075,2.40,s*.432,-.91,-1.23,8,hallDepth);
 box(.055,.045,2.40,s*.438,.89,-1.23,8,hallDepth);
}
box(.98,.075,2.42,0,.995,-1.23,hallWall,hallDepth).name='hall-ceiling';
box(.95,2.075,.065,0,-.06,-2.43,mat(0x090909),hallDepth).name='genkan-rear-wall';
const genkanHinge=new THREE.Group();genkanHinge.name='r18-genkan-hinge';genkanHinge.position.set(-.345,-.205,-2.37);hallDepth.add(genkanHinge);
const genkanDoor=box(.69,1.77,.065,.345,0,0,8,genkanHinge);genkanDoor.name='genkan-actual-door';
for(const s of [-1,1])box(.033,1.83,.05,s*.36,-.205,-2.325,frameMat,hallDepth);
box(.76,.035,.05,0,.72,-2.325,frameMat,hallDepth);box(.76,.035,.05,0,-1.125,-2.325,frameMat,hallDepth);
for(let j=0;j<3;j++)box(.51,.031,.04,.345,.625-j*.46,.055,frameMat,genkanHinge);
const genkanHandle=ell(.038,.035,.027,.59,.045,.06,mat(0x99856b,.55),genkanHinge);genkanHandle.name='genkan-rear-door-handle';
box(.11,.055,.24,-.21,-1.08,-1.98,mat(0x322e29),hallDepth);box(.11,.055,.24,-.06,-1.08,-1.98,mat(0x322e29),hallDepth);
const hallLampFixture=box(.27,.07,.17,0,.91,-1.54,new THREE.MeshBasicMaterial({color:0xc7ae7d}),hallDepth);hallLampFixture.castShadow=false;
const hallLamp=new THREE.PointLight(0xffdbaf,2.3,2.6,2);hallLamp.position.set(0,.83,-1.47);hallDepth.add(hallLamp);
const distantHallGhost=featherDecal('distant-hall-person',hallDepth,ghostCrop(435,408,492,543),-.014,-.17,-1.62,.48,1.47,'front',true);
// Rear wall behind the seated player: independent 3D door prepared for the approved rattling knob anomaly.
const rattleDoor=group('rattleDoor',2.88,1.16,.78);rattleDoor.rotation.y=-Math.PI/2;
wallFrame(rattleDoor,.88,2.14,.048);
const rattleLeaf=box(.88,2.14,.065,0,0,0,8,rattleDoor);rattleLeaf.name='rattle-door-leaf';
for(const s of [-1,1])box(.045,2.04,.026,s*.375,0,.047,frameMat,rattleDoor);
for(const yy of [-.91,-.25,.42,.91])box(.75,.032,.026,0,yy,.047,frameMat,rattleDoor);
const knobPlate=box(.12,.22,.018,.34,-.04,.047,mat(0x645643,.59),rattleDoor);knobPlate.name='rattle-door-knob-plate';
const rattleKnob=new THREE.Group();rattleKnob.name='rattle-door-knob';rattleKnob.position.set(.34,-.04,.086);rattleDoor.add(rattleKnob);const knobStem=mesh(new THREE.CylinderGeometry(.045,.045,.052,24),mat(0xb79b6e,.36),0,0,0,rattleKnob);knobStem.rotation.x=Math.PI/2;knobStem.name='rattle-door-knob-stem';
const knobTip=ell(.065,.052,.034,0,0,.039,mat(0xb79b6e,.36),rattleKnob);knobTip.name='rattle-door-knob-tip';
// Low Japanese domestic cupboard and small clock/radio-sized objects. Non-target scenery, no new mechanic.
const rearCupboard=group('rearCupboard',2.61,0,-.50);rearCupboard.rotation.y=-Math.PI/2;
box(.98,.06,.42,0,.085,0,8,rearCupboard);box(.98,.06,.42,0,.695,0,8,rearCupboard);box(.98,.61,.055,0,.39,-.183,mat(0x221912),rearCupboard);
for(const s of [-1,1])box(.045,.61,.42,s*.469,.39,0,8,rearCupboard);
box(.94,.025,.38,0,.39,0,8,rearCupboard);box(1.04,.055,.46,0,.755,0,8,rearCupboard);
for(const s of [-1,1]){const h=new THREE.Group();h.name=s<0?'r18-cupboard-left':'r18-cupboard-right';h.position.set(s*.47,.40,.22);rearCupboard.add(h);box(.47,.54,.034,-s*.235,0,0,8,h);box(.055,.028,.022,-s*.398,.01,.028,mat(0x807060),h)}
box(.23,.06,.15,-.2,.435,-.045,mat(0x8d7860),rearCupboard);box(.16,.12,.16,.18,.18,-.035,mat(0x4b3d2f),rearCupboard);
const rearRadio=new THREE.Group();rearRadio.name='rearRadio';rearRadio.position.set(-.25,.86,0);rearCupboard.add(rearRadio);registered('rearRadio',rearRadio);
box(.32,.16,.19,0,0,0,mat(0x4d4136),rearRadio);const radioFront=mesh(new THREE.PlaneGeometry(.31,.15),propMat(858,914,1246,1220,.82),0,0,.097,rearRadio);radioFront.name='r18-radio-photo-front';
box(.22,.28,.06,.22,.90,.02,8,rearCupboard);let rearPhoto=mesh(new THREE.PlaneGeometry(.18,.235),new THREE.MeshBasicMaterial({map:photoSource,color:0xc8b8a0}),.22,.90,.055,rearCupboard);rearPhoto.name='rear-actual-family-photo';
const vacantCushion=group('vacantCushion',-1.96,.10,1.53);const cushionShape=ell(.36,.10,.34,0,0,0,cottonPhoto,vacantCushion);cushionShape.name='cushion-shape';
const cushionDentPhoto=featherDecal('vacant-cushion-dent',vacantCushion,objectCrop(654,387,922,578),0,.075,0,.65,.59,'floor',false);
const phone=group('phone',-2.43,.65,.34);box(.75,.075,.56,0,-.10,0,8,phone);for(const x of [-.29,.29])for(const z of [-.20,.20])box(.065,.59,.065,x,-.43,z,8,phone);box(.33,.10,.34,0,-.005,0,ivory,phone);
const phoneKeyPhoto=mesh(new THREE.PlaneGeometry(.154,.29),propMat(637,441,793,801,.68),.068,.049,0,phone);phoneKeyPhoto.rotation.x=-Math.PI/2;for(let row=0;row<4;row++)for(let col=0;col<3;col++){let x=.023+col*.044,z=.007+row*.044;box(.031,.006,.035,x,.053,z,mat(0xcabda5),phone);let key=mesh(new THREE.PlaneGeometry(.029,.032),propMat(650+col*49,585+row*39,688+col*49,621+row*39,.76),x,.0562,z,phone);key.rotation.x=-Math.PI/2}
const phoneReceiver=new THREE.Group();phoneReceiver.name='telephone-receiver';phoneReceiver.position.set(-.096,.085,0);phone.add(phoneReceiver);
box(.10,.065,.26,0,0,0,ivory,phoneReceiver);for(const z of [-.107,.107])ell(.052,.04,.058,0,.015,z,ivory,phoneReceiver);
const cordCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(-.14,.04,.10),new THREE.Vector3(-.24,-.04,.17),new THREE.Vector3(-.30,.04,.21),new THREE.Vector3(-.18,.03,.14)]);const phoneCord=mesh(new THREE.TubeGeometry(cordCurve,24,.008,7,false),ivory,0,0,0,phone);
const hangingCordCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(-.14,.04,.10),new THREE.Vector3(.20,.02,.22),new THREE.Vector3(.43,-.16,.24),new THREE.Vector3(.49,-.39,.25)]);const phoneHangingCord=mesh(new THREE.TubeGeometry(hangingCordCurve,32,.008,7,false),ivory,0,0,0,phone);phoneHangingCord.visible=false;
const chopHair=featherDecal('hair-entangled-chopsticks',targets.get('chopsticks'),objectCrop(1005,688,1235,930),0,.020,0,.29,.20,'floor',true);
const wetHandTex=horrorCanvas(c=>{c.fillStyle='rgba(14,24,28,.30)';for(let [x,y] of [[65,70],[184,84],[83,184],[190,194]]){c.save();c.translate(x,y);c.scale(.43,.43);c.beginPath();c.ellipse(0,12,28,30,0,0,Math.PI*2);c.fill();c.strokeStyle='rgba(10,22,28,.36)';c.lineWidth=13;c.lineCap='round';for(let i=0;i<5;i++){let q=-26+i*13;c.beginPath();c.moveTo(q,-7);c.lineTo(q*1.25,-50-Math.sin(i*Math.PI/4)*14);c.stroke()}c.restore()}});
const wetShojiHands=decal('wet-multiple-shoji-hands',doors[1],wetHandTex,0,1.35,.123,.83,1.05);
// R2 prototype anomaly data. Every entry targets a real selectable object with a reversible visible transform.
// 60 design candidates; the first three rounds are explicit technical fixtures, not balanced final content.
// Three unmistakably comic family anomalies, with original geometry/materials.
const motherBowlHat=new THREE.Group();motherBowlHat.name='upside-down-soba-bowl-hat';motherBowlHat.position.set(0,1.22,0);motherBowlHat.rotation.z=.14;people[1].add(motherBowlHat);
const hatProfile=[new THREE.Vector2(.07,.11),new THREE.Vector2(.13,.09),new THREE.Vector2(.155,.02),new THREE.Vector2(.146,-.035),new THREE.Vector2(.137,-.045),new THREE.Vector2(.130,-.034),new THREE.Vector2(.145,.02),new THREE.Vector2(.12,.08),new THREE.Vector2(.07,.10)];
mesh(new THREE.LatheGeometry(hatProfile,48),mat(0x532421,.36),0,0,0,motherBowlHat);let hatBase=mesh(new THREE.TorusGeometry(.067,.012,12,32),mat(0x9c7044,.5),0,.108,0,motherBowlHat);hatBase.rotation.x=Math.PI/2;motherBowlHat.visible=false;
const brotherMoustache=new THREE.Group();brotherMoustache.name='absurd-curled-moustache';brotherMoustache.position.set(0,1.018,.128);people[3].add(brotherMoustache);for(let sign of [-1,1]){const curve=new THREE.CatmullRomCurve3([[0,0,0],[sign*.085,-.025,.02],[sign*.17,-.01,.012],[sign*.21,.04,0],[sign*.19,.075,-.005]].map(v=>new THREE.Vector3(...v)));mesh(new THREE.TubeGeometry(curve,26,.022,10,false),mat(0x1a100b,.8),0,0,0,brotherMoustache)}brotherMoustache.visible=false;
const fatherGlasses=new THREE.Group();fatherGlasses.name='giant-round-glasses';fatherGlasses.position.set(0,1.085,.133);people[0].add(fatherGlasses);for(let sign of [-1,1]){mesh(new THREE.TorusGeometry(.099,.016,16,48),mat(0x241715,.44),sign*.104,0,0,fatherGlasses);const lens=mesh(new THREE.CircleGeometry(.088,48),new THREE.MeshBasicMaterial({color:0x9fa9ba,transparent:true,opacity:.20,side:THREE.DoubleSide,depthWrite:false}),sign*.104,0,.002,fatherGlasses);}box(.033,.023,.028,0,.016,0,mat(0x241715,.44),fatherGlasses);fatherGlasses.visible=false;
// R18 room-only effects. Hidden child groups are part of the existing restorable scene graph.
const r18RoomFx={};function r18Fx(id,parent,x=0,y=0,z=0){const o=new THREE.Group();o.name='r18-'+id;o.position.set(x,y,z);o.visible=false;parent.add(o);r18RoomFx[id]=o;return o}
const r18BloodMat=new THREE.MeshStandardMaterial({color:0x680700,roughness:.4}),r18DarkMat=new THREE.MeshStandardMaterial({color:0x100b0d,roughness:.92});
function r18Rod(parent,A,B,r,m){const a=new THREE.Vector3(...A),b=new THREE.Vector3(...B),v=b.clone().sub(a);const o=mesh(new THREE.CylinderGeometry(r*.75,r,v.length(),6,1),m,...a.clone().add(b).multiplyScalar(.5).toArray(),parent);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());return o}
const r28BloodTime={value:0};
const r28RoomLightBase=[lamp.intensity,roomKey.intensity,fill.intensity];
let roomRedHandsSeed=1;function r18Rand(){roomRedHandsSeed=(Math.imul(roomRedHandsSeed,1664525)+1013904223)>>>0;return roomRedHandsSeed/4294967296}
// Large bloody palm trace with gravity-directed drips; layered on approved photographic stain, no wounds.
const r18BloodyHands=r18Fx('room3hands',doors[0],0,1.25,.118);
for(const [xx,yy,ang] of [[-.20,.38,-.25],[.17,-.13,.28],[-.17,-.48,-.1]]){const m=mesh(new THREE.PlaneGeometry(.45,.60),new THREE.MeshBasicMaterial({map:handprintTex,color:0xe52b24,transparent:true,depthWrite:false,opacity:.92}),xx,yy,0,r18BloodyHands);m.rotation.z=ang;m.castShadow=false}
for(let i=0;i<10;i++){let x=(r18Rand()-.5)*.88,y=-.10-r18Rand()*.52;let r=.005+r18Rand()*.009;r18Rod(r18BloodyHands,[x,y,0],[x+(r18Rand()-.5)*.03,y-.12-r18Rand()*.24,.005],r,r18BloodMat)}
// Tall human shadow, feathered and a 3D boundary silhouette below the shoji grid.
const r18Shadow=r18Fx('room4shadow',doors[1],0,1.20,.061);
// R30C: anatomical silhouette, derived original R29 adult hair contour + articulated body/hand mask.
// Paper remains in front of the light effect and wooden bars remain unobstructed in front of the plane.
const r30ShojiShadowTexture=new THREE.TextureLoader().load('./r29-faces/shoji-shadow-r30.webp');r30ShojiShadowTexture.colorSpace=THREE.SRGBColorSpace;
const shadowFigure=mesh(new THREE.PlaneGeometry(.98,2.02),new THREE.MeshBasicMaterial({map:r30ShojiShadowTexture,transparent:true,opacity:.92,depthWrite:false,color:0xffffff}),0,0,0,r18Shadow);shadowFigure.castShadow=false;shadowFigure.receiveShadow=false;
const r18Hair=r18Fx('room6hair',doors[0],.43,1.92,.138);
for(let i=0;i<92;i++){const k=(i%4)-1.5,xx=k*.027+(r18Rand()-.5)*.045,len=.67+r18Rand()*.96,bend=(r18Rand()-.5)*.18;const z=.02+r18Rand()*.07;
 const curve=new THREE.CatmullRomCurve3([new THREE.Vector3(xx,0,z),new THREE.Vector3(xx+.12,-len*.22,z+.12),new THREE.Vector3(xx+bend,-len*.57,z+.17+r18Rand()*.06),new THREE.Vector3(xx+bend*.8,-len*.83,z+.11),new THREE.Vector3(xx+bend*.5,-len,z+.03)]);
 const m=mat(i%8===0?0x352321:i%5===0?0x1a1313:0x100c0d,.49);let strand=mesh(new THREE.TubeGeometry(curve,12,.0035+r18Rand()*.004,3,false),m,0,0,0,r18Hair);strand.castShadow=false}
const r18WallBlood=r18Fx('room7blood',backWall,1.53,.41,.098);
const largerSplatter=mesh(new THREE.PlaneGeometry(1.83,1.99),new THREE.MeshBasicMaterial({map:splashTex,transparent:true,depthWrite:false,opacity:.96,color:0xee211c}),0,0,0,r18WallBlood);largerSplatter.castShadow=false;
const r28StainMat=new THREE.MeshStandardMaterial({color:0x680a0d,roughness:.55,metalness:0,side:THREE.DoubleSide,depthWrite:false,transparent:true,opacity:.91});
for(let i=0;i<22;i++){let x=(r18Rand()-.5)*1.66,y=.22+r18Rand()*.50;const r=.010+r18Rand()*.014,dx=(r18Rand()-.5)*.05,len=.35+r18Rand()*.82;
 const shape=new THREE.Shape();shape.moveTo(-r*.95,0);shape.bezierCurveTo(-r*.4,-len*.23,dx-r*.65,-len*.57,dx-r*.34,-len*.93);shape.quadraticCurveTo(dx-r*.75,-len,dx,-len*1.025);shape.quadraticCurveTo(dx+r*.82,-len,dx+r*.32,-len*.93);shape.bezierCurveTo(dx+r*.65,-len*.63,r*.72,-len*.23,r*.88,0);shape.closePath();
 const drop=mesh(new THREE.ShapeGeometry(shape),r28StainMat,x,y,.003+i*.000015,r18WallBlood);drop.castShadow=false;drop.receiveShadow=false;
}
// New window crack: real thin branching geometry on the glass, no external illustration.
const r18GlassCrack=r18Fx('room18crack',windowObj,.08,.05,.044);const crackGlass=mat(0xc2d8dc,.65);
for(let i=0;i<13;i++){let ang=i*Math.PI*2/13,len=.31+r18Rand()*.09,x=Math.cos(ang)*len,y=Math.sin(ang)*len;let P=[x*.45+(r18Rand()-.5)*.055,y*.45+(r18Rand()-.5)*.055,.002];r18Rod(r18GlassCrack,[0,0,0],P,.004,crackGlass);r18Rod(r18GlassCrack,P,[x,y,.001],.0033,crackGlass);r18Rod(r18GlassCrack,P,[x*.78-y*.24,y*.78+x*.24,.002],.0026,crackGlass)}
for(let r of [.10,.19,.28])for(let i=0;i<8;i++){let t=i*Math.PI*2/8,u=t+.60;r18Rod(r18GlassCrack,[r*Math.cos(t),r*Math.sin(t),.002],[r*Math.cos(u),r*Math.sin(u),.002],.002,crackGlass)}
// Lamp partially fails: geometry remains present; dark tube overlays one actual tube, luminous flicker from the other.
const r18LampOut=r18Fx('room19tube',shade,0,-.025,-.09);box(1.125,.079,.114,0,0,0,mat(0x343535,.88),r18LampOut);
const r18LampArcs=r18Fx('room19arc',shade,.38,-.11,.09);for(let i=0;i<6;i++){let x=(r18Rand()-.5)*.27;r18Rod(r18LampArcs,[x,0,0],[x+.018,-.055-r18Rand()*.055,.015],.006,new THREE.MeshBasicMaterial({color:0xd9c9a0}))}
// Shoji tears: an irregular dark opening and individual curled ragged paper flaps.
const r18Tear=r18Fx('room20tear',doors[1],-.08,1.24,.12);
const tearShape=new THREE.Shape();[[0,.59],[.13,.37],[.29,.28],[.21,.10],[.37,-.18],[.11,-.36],[-.03,-.55],[-.22,-.29],[-.34,-.20],[-.27,.08],[-.32,.30],[-.12,.43]].forEach((v,i)=>i?tearShape.lineTo(...v):tearShape.moveTo(...v));tearShape.closePath();mesh(new THREE.ShapeGeometry(tearShape),new THREE.MeshBasicMaterial({color:0x100d0e,side:THREE.DoubleSide}),0,0,0,r18Tear);
for(let i=0;i<8;i++){let ang=i*Math.PI*2/8,x=Math.cos(ang)*.27,y=Math.sin(ang)*.42;let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([x,y,0,x+.06,y+.04,.025,x*.53,y*.69,.145],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,.5,1],2));g.computeVertexNormals();mesh(uv(g,4),new THREE.MeshStandardMaterial({map:atlas,side:THREE.DoubleSide,roughness:.95}),0,0,.008,r18Tear)}
// A towering apparition behind the player: physical face, hair, robe and elongated arms.
const rearGiantGhost=group('rearGiantGhost',.45,0,1.78);rearGiantGhost.rotation.y=Math.PI;
const r18GiantGhost=r18Fx('room22giant',rearGiantGhost);
const r18GhostCloth=mat(0x302e31,.95),r18GhostSkin=mat(0x9b9a8a,.85),r18GhostHair=mat(0x171314,.8);
const robe=mesh(new THREE.CylinderGeometry(.34,.49,1.54,24),r18GhostCloth,0,.78,0,r18GiantGhost);robe.scale.z=.59;
ell(.40,.26,.19,0,1.46,0,r18GhostCloth,r18GiantGhost);ell(.09,.24,.09,0,1.64,0,r18GhostSkin,r18GiantGhost);
const giantHead=new THREE.Group();giantHead.position.y=2.00;r18GiantGhost.add(giantHead);
const giantFace=head(1,giantHead,0);giantFace.o.scale.set(2.8,3.1,2.6);giantFace.o.name='r18-giant-face';
// UV-aligned treatment on the giant alone; no separate eye/mouth geometry and no family material mutation.
const r18GiantFaceMat=giantFace.o.material,r18GiantFaceCompile=r18GiantFaceMat.onBeforeCompile;
r18GiantFaceMat.onBeforeCompile=shader=>{r18GiantFaceCompile(shader);const mark='diffuseColor.rgb = mix(diffuseColor.rgb,facePhoto.rgb,vFaceBlend);';shader.fragmentShader=shader.fragmentShader.replace(mark,mark+' vec2 p=vec2(vMapUv.x*1254.0,(1.0-vMapUv.y)*1254.0); float gray=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)); diffuseColor.rgb=mix(diffuseColor.rgb,gray*vec3(.67,.83,.91)+vec3(.025,.040,.046),.94); float ea=length((p-vec2(883.0,251.0))/vec2(34.0,19.0)); float eb=length((p-vec2(1025.0,249.0))/vec2(34.0,19.0)); float eye=(1.0-smoothstep(.52,1.33,min(ea,eb)))*vFaceBlend; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.003,.005,.008),eye); float lip=length((p-vec2(953.0,420.0))/vec2(43.0,17.0)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.024,.025,.032),.73*(1.0-smoothstep(.45,1.2,lip))*vFaceBlend);')};
r18GiantFaceMat.customProgramCacheKey=()=> 'r18-giant-uv-pale-face-v2';
const gh=ell(.40,.56,.30,0,.07,-.09,r18GhostHair,giantHead);gh.castShadow=false;
for(const side of [-1,1]){ell(.09,.17,.082,side*.33,.42,0,r18GhostCloth,r18GiantGhost);r18Rod(r18GiantGhost,[side*.33,1.42,0],[side*.45,.69,.10],.09,r18GhostCloth);r18Rod(r18GiantGhost,[side*.45,.69,.10],[side*.39,.28,.16],.065,r18GhostSkin);ell(.06,.15,.045,side*.39,.23,.16,r18GhostSkin,r18GiantGhost);
 for(let i=0;i<30;i++){const x=side*(.23+r18Rand()*.21),len=.92+r18Rand()*.93;let c=new THREE.CatmullRomCurve3([[x,.38,.04],[x*1.24,.03,.15],[x*1.30,-len*.40,.18],[x*.96,-len,.06]].map(p=>new THREE.Vector3(...p)));let strand=mesh(new THREE.TubeGeometry(c,10,.009+r18Rand()*.009,4,false),r18GhostHair,0,0,0,giantHead);strand.castShadow=false}}
// Ceiling dark drip target, visible only during its anomaly. Real 3D drops and anchor stain.
const ceilingLeak=group('ceilingLeak',1.86,2.91,-.42);const r18Leak=r18Fx('room23leak',ceilingLeak);let stain=mesh(new THREE.CircleGeometry(.23,28),new THREE.MeshBasicMaterial({color:0x211815,side:THREE.DoubleSide}),0,0,0,r18Leak);stain.rotation.x=Math.PI/2;
for(let i=0;i<14;i++){let x=(r18Rand()-.5)*.23,z=(r18Rand()-.5)*.22,y=-.15-r18Rand()*1.25;let o=ell(.018,.045,.018,x,y,z,mat(0x25272a,.28),r18Leak);o.name='r18-falling-drop-'+i;o.castShadow=false}
// Radio's dark red/orange tuning needle is a visible cue plus existing static sound, no copyrighted recording.
const r18RadioOn=r18Fx('room24radio',rearRadio,0,.025,.103);box(.21,.024,.004,0,0,0,new THREE.MeshBasicMaterial({color:0xde9d56}),r18RadioOn);const radioNeedle=box(.008,.039,.007,-.092,0,.006,new THREE.MeshBasicMaterial({color:0xf64c24}),r18RadioOn);radioNeedle.name='r18-radio-needle';
// Wooden slippers beside the threshold, separate target; one walks out into the room.
const hallShoes=new THREE.Group();hallShoes.name='hallShoes';hallShoes.position.set(.22,-.958,-.28);hall.add(hallShoes);registered('hallShoes',hallShoes);
for(const s of [-1,1]){let shoe=new THREE.Group();shoe.name=s<0?'r18-shoe-left':'r18-shoe-right';shoe.position.x=s*.075;hallShoes.add(shoe);ell(.062,.019,.13,0,0,0,mat(0x514032),shoe);ell(.064,.044,.094,0,.033,-.032,mat(0x312723),shoe);ell(.048,.018,.053,0,.031,.062,mat(0x705a46),shoe)}
// Comic room26: a straight timber impossibly twists into a huge pretzel-like knot.
const centerPillar=targets.get('centerPillar'),r18Knot=r18Fx('room26knot',centerPillar);
const knotCurve=new THREE.CatmullRomCurve3([[0,-1.55,0],[0,-.92,.03],[-.48,-.50,.18],[-.48,.13,.30],[.16,.40,.37],[.58,-.02,.34],[.12,-.45,.57],[-.30,-.10,.60],[.02,.45,.33],[.44,.77,.10],[0,1.15,0],[0,1.55,0]].map(p=>new THREE.Vector3(...p)));
const knottedBeam=mesh(uv(new THREE.TubeGeometry(knotCurve,64,.087,6,false),1),mapped(1).clone(),0,0,0,r18Knot);knottedBeam.name='r18-pillar-pretzel-knot';
// R19 room27: a physically inverted figure hangs out of the ceiling, face oriented toward the player.
const r19CeilingFigureTarget=group('ceilingInvertedFigure',-1.05,2.89,.62);r19CeilingFigureTarget.rotation.y=Math.PI/2;
const r19CeilingFigure=r18Fx('room27inverted',r19CeilingFigureTarget);
const r19HangingBody=mat(0x27282a,.91),r19HangingSkin=mat(0x919e99,.9),r19HangingHair=mat(0x100e10,.94);
ell(.34,.40,.15,0,-.26,0,r19HangingBody,r19CeilingFigure);ell(.09,.14,.085,0,-.61,.02,r19HangingSkin,r19CeilingFigure);
const r19InvertedHead=new THREE.Group();r19InvertedHead.position.set(0,-.84,.025);r19InvertedHead.rotation.z=Math.PI;r19CeilingFigure.add(r19InvertedHead);
const r19InvertedFace=head(1,r19InvertedHead,0).o;r19InvertedFace.name='r19-inverted-face';r19InvertedFace.scale.set(1.9,2.2,1.8);
const r19InvertedFaceMat=r19InvertedFace.material,r19InvertedFacePrevious=r19InvertedFaceMat.onBeforeCompile;
r19InvertedFaceMat.onBeforeCompile=shader=>{r19InvertedFacePrevious(shader);const mark='diffuseColor.rgb = mix(diffuseColor.rgb,facePhoto.rgb,vFaceBlend);';shader.fragmentShader=shader.fragmentShader.replace(mark,mark+' vec2 p=vec2(vMapUv.x*1254.0,(1.0-vMapUv.y)*1254.0); float gray=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)); diffuseColor.rgb=mix(diffuseColor.rgb,gray*vec3(.64,.83,.91)+vec3(.03,.04,.05),.95); float a=length((p-vec2(883.0,251.0))/vec2(35.0,19.0)); float b=length((p-vec2(1025.0,249.0))/vec2(35.0,19.0)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.003,.005,.009),(1.0-smoothstep(.57,1.35,min(a,b)))*vFaceBlend);')};r19InvertedFaceMat.customProgramCacheKey=()=> 'r19-inverted-uv-face';
ell(.225,.35,.16,0,-.91,-.11,r19HangingHair,r19CeilingFigure);
for(let i=0;i<45;i++){const side=i%2?1:-1,x=side*(.16+(i%11)*.011),l=.42+(i%7)*.085;const c=new THREE.CatmullRomCurve3([[x,-.69,-.03],[x*1.22,-.95,.04],[x*1.32,-1.12,.10],[x*.9,-1.12-l,.05]].map(v=>new THREE.Vector3(...v)));let strand=mesh(new THREE.TubeGeometry(c,9,.008+(i%3)*.004,4,false),r19HangingHair,0,0,0,r19CeilingFigure);strand.castShadow=false}
for(const side of [-1,1]){r18Rod(r19CeilingFigure,[side*.25,-.31,.01],[side*.40,-.64,.07],.08,r19HangingBody);r18Rod(r19CeilingFigure,[side*.40,-.64,.07],[side*.32,-1.06,.13],.053,r19HangingSkin);ell(.05,.105,.038,side*.32,-1.12,.14,r19HangingSkin,r19CeilingFigure);for(let k=0;k<4;k++)r18Rod(r19CeilingFigure,[side*.32+(k-1.5)*.025,-1.16,.14],[side*.32+(k-1.5)*.034,-1.32+(k%2)*.025,.18],.011,r19HangingSkin)}
// R19 room28: heavy interlocked iron chains physically bind the entire old wooden door.
const r19DoorChains=r18Fx('room28doorchains',rattleDoor,0,0,.14),r19ChainIron=new THREE.MeshStandardMaterial({color:0x77746c,metalness:.78,roughness:.58}),r19ChainRusted=mat(0x85623d,.50);
function r19ChainRun(x1,y1,x2,y2){let n=Math.ceil(Math.hypot(x2-x1,y2-y1)/.076)+1,ang=Math.atan2(y2-y1,x2-x1);for(let i=0;i<n;i++){let f=i/(n-1),x=x1+(x2-x1)*f,y=y1+(y2-y1)*f;let q=mesh(new THREE.TorusGeometry(.050,.014,8,14),r19ChainIron,x,y,0,r19DoorChains);q.scale.set(1.32,.77,1);q.rotation.order='ZYX';q.rotation.z=ang;if(i%2)q.rotation.x=1.45;q.name='r19-door-chain-link'}}
r19ChainRun(-.41,.83,.41,-.83);r19ChainRun(-.41,-.83,.41,.83);r19ChainRun(-.42,.14,.42,.14);
const r19Padlock=box(.20,.22,.095,0,-.04,.035,r19ChainRusted,r19DoorChains);r19Padlock.name='r19-chain-padlock';const r19Shackle=mesh(new THREE.TorusGeometry(.073,.019,10,24,Math.PI),r19ChainIron,0,.075,.048,r19DoorChains);box(.021,.064,.014,0,-.05,.088,mat(0x100b08),r19DoorChains);ell(.017,.017,.009,0,-.012,.093,mat(0x100b08),r19DoorChains);
// R19 original generated wall-face appears on the solid rear wall, with three actual visual scales.
const r19WallFaceTarget=group('rearWallFace',-1.14,1.66,2.43);r19WallFaceTarget.rotation.y=Math.PI;
const r19WallFace=r18Fx('room14giantFace',r19WallFaceTarget);const r19WallFaceTex=new THREE.TextureLoader().load('./r19-faces-exact/wall-face.webp');r19WallFaceTex.colorSpace=THREE.SRGBColorSpace;r19WallFaceTex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
const r19WallFacePlane=r29Face(r19WallFace,'r19-wall-giant-face',r19WallFaceTex,2.08,2.24,0,0,.31,.38);r19WallFacePlane.visible=true;r19WallFacePlane.material.color.setHex(0x292728);
// R29 three adult apparitions. Individual transparent portrait assets, no ordinary scene changes.
function r29Tex(file){const t=new THREE.TextureLoader().load('./r29-faces/'+file+'.webp');t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return t}
const r29GlobalIds=new Set(['room11','room12']),r29CanvasFilter=renderer.domElement.style.filter;
const r29GlobalMarker=document.createElement('span');r29GlobalMarker.hidden=true;r29GlobalMarker.setAttribute('aria-hidden','true');r29GlobalMarker.style.cssText='position:fixed;width:22px;height:22px;border:2px solid #f9bc70;border-radius:50%;transform:translate(-50%,-50%);pointer-events:none;z-index:10;box-shadow:0 0 3px #1d0e06';document.body.appendChild(r29GlobalMarker);
function r29WholeRoomLive(){return !atticOpen&&state.phase==='search'&&state.active.length===1&&r29GlobalIds.has(state.active[0].id)}
const r29TexWindow=r29Tex('window'),r29TexDoor=r29Tex('door'),r29TexPhoto=r29Tex('photo');
function r29Face(parent,name,tex,w,h,x,y,z,depth){
 const g=new THREE.SphereGeometry(1,48,36),a=g.attributes.position,uv=g.attributes.uv,weights=[];
 for(let i=0;i<a.count;i++){
  const sx=a.getX(i),sy=a.getY(i),sz=a.getZ(i),front=Math.max(0,sz),jaw=.82+.18*smooth(-.92,-.28,sy);
  const nose=.18*Math.exp(-Math.pow(sx/.16,2)-Math.pow((sy-.02)/.24,2))*smooth(.30,.82,sz);
  const eyes=-.045*(Math.exp(-Math.pow((sx-.34)/.18,2)-Math.pow((sy-.28)/.13,2))+Math.exp(-Math.pow((sx+.34)/.18,2)-Math.pow((sy-.28)/.13,2)))*front;
  const lip=.045*Math.exp(-Math.pow(sx/.28,2)-Math.pow((sy+.35)/.13,2))*front;
  a.setXYZ(i,sx*w*.46*jaw,sy*h*.48,(sz+nose+eyes+lip)*Math.max(w*.22,depth*.86));
  uv.setXY(i,.5+sx*.46,.5+sy*.48);weights.push(smooth(-.06,.51,sz));
 }
 g.setAttribute('faceBlend',new THREE.Float32BufferAttribute(weights,1));g.computeVertexNormals();
 const m=new THREE.MeshStandardMaterial({map:tex,bumpMap:tex,bumpScale:.003,color:0x292728,roughness:.83,emissive:0x111014,emissiveIntensity:.21});
 m.onBeforeCompile=sh=>{sh.vertexShader='attribute float faceBlend; varying float vFaceBlend;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFaceBlend=faceBlend;');sh.fragmentShader='varying float vFaceBlend;\n'+sh.fragmentShader.replace('#include <map_fragment>','vec4 ghostPhoto=texture2D(map,vMapUv); diffuseColor.rgb=mix(diffuseColor.rgb,ghostPhoto.rgb,vFaceBlend*ghostPhoto.a);')};
 m.customProgramCacheKey=()=> 'r36-volume-face';
 const o=mesh(g,m,x,y,z,parent);o.name=name;o.castShadow=true;o.receiveShadow=true;
 // Physical strands flank the cranium instead of a transparent rectangular image; visible from the side.
 const hm=mat(0x181516,.64);
 for(let j=0;j<18;j++){const side=j%2?1:-1,frac=(j%9)/8,xx=side*w*(.24+.18*frac),zz=-w*.04+frac*w*.06;
  const pts=[[xx,h*.36,zz],[xx*1.12,h*.10,zz+w*.11],[xx*1.08,-h*.16,zz+w*.16],[xx*.84,-h*(.43+.035*Math.sin(j*2)),zz+w*.04]];
  const q=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),12,w*(.007+.003*(j%3)),5,false),hm,0,0,0,o);q.castShadow=false;
 }
 return o;
}
const r29Window=r18Fx('r29WindowFace',windowObj,0,0,-.229);
const r29WFace=r29Face(r29Window,'r29-window-adult-face',r29TexWindow,.83,.91,0,0,0,.04);
const r29Door=r18Fx('r29DoorApproach',rattleDoor);
const r29DoorOriginals=rattleDoor.children.slice(4).filter(o=>o!==r29Door&&o!==r19DoorChains);
const r29DoorDark=box(.88,2.12,.014,0,0,.044,new THREE.MeshBasicMaterial({color:0x09060a}),r29Door);r29DoorDark.castShadow=false;
const r29Hinge=new THREE.Group();r29Hinge.position.set(-.44,0,.07);r29Door.add(r29Hinge);
for(const o of r29DoorOriginals){if(o.name.startsWith('r18-')||o===r29Door)continue;const c=o.clone(true);c.position.x+=.44;r29Hinge.add(c)}
const r29Approach=new THREE.Group();r29Approach.position.set(.02,-.03,.30);r29Door.add(r29Approach);
const r29Robe=mat(0x18151a,.87),r29Skin=mat(0xb1adae,.85);
const r29Torso=mesh(new THREE.CylinderGeometry(.16,.23,1.22,16),r29Robe,0,-.23,0,r29Approach);r29Torso.scale.z=.56;r29Torso.castShadow=false;
ell(.21,.12,.10,0,.36,.015,r29Robe,r29Approach).castShadow=false;
for(const side of [-1,1]){r18Rod(r29Approach,[side*.13,.40,.01],[side*.25,-.31,.10],.045,r29Robe).castShadow=false;r18Rod(r29Approach,[side*.25,-.31,.10],[side*.18,-.72,.15],.030,r29Skin).castShadow=false;ell(.038,.085,.023,side*.18,-.73,.15,r29Skin,r29Approach).castShadow=false}
const r29DoorHead=new THREE.Group();r29DoorHead.position.set(0,.67,.03);r29Approach.add(r29DoorHead);
ell(.13,.23,.085,0,0,-.04,mat(0x19161a,.93),r29DoorHead).castShadow=false;
const r29DFace=r29Face(r29DoorHead,'r29-door-adult-face',r29TexDoor,.31,.52,0,0,.05,.07);
const r29Photo=r18Fx('r29PhotoFace',familyPhoto);
const r29PHead=new THREE.Group();r29PHead.position.set(.16,.09,.24);r29Photo.add(r29PHead);
const r29PBack=ell(.37,.50,.19,0,0,-.08,mat(0x3e1619,.84),r29PHead);r29PBack.castShadow=false;
const r29PFace=r29Face(r29PHead,'r29-photo-adult-face',r29TexPhoto,.99,1.20,0,0,.02,.21);
// R18 item anomalies: geometry and normal reference assets, independent of TV, family and room changes.
const r18ItemHair=[];const r18BrownBlood=mat(0x671c18,.62),r18HairMat=mat(0x0a0808,.76),r18Ivory=mat(0xc6bba1,.82),r18Paper=mat(0xe8dfcc,.90);
const r18Chop=targets.get('chopsticks');for(let i=0;i<12;i++){const pts=[];for(let j=0;j<=30;j++){let u=j/30,a=u*10.2+ i*.63;pts.push(new THREE.Vector3(-.075+u*.17,.020+.014*Math.sin(a),.005+.036*Math.cos(a)+i*.001))}const tube=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),30,.0019,5,false),r18HairMat,0,0,0,r18Chop);tube.visible=false;r18ItemHair.push(tube)}
for(let i=0;i<9;i++){let pts=[new THREE.Vector3(.02,.03,.025),new THREE.Vector3(.12,.025,.05+i*.005),new THREE.Vector3(.16,-.025,.07+i*.004),new THREE.Vector3(.20,-.065,.08+i*.004)];let q=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,.0017,5,false),r18HairMat,0,0,0,r18Chop);q.visible=false;r18ItemHair.push(q)}
const r18BloodHands=[];const r18BloodTexture=new THREE.TextureLoader().load('./r18-items/bloody-palm.png');r18BloodTexture.colorSpace=THREE.SRGBColorSpace;for(const [x,y,w,h,rot] of [[-.25,1.72,.46,.53,-.16],[.25,1.52,.45,.53,.15],[.29,1.02,.46,.51,-.10],[-.24,.79,.42,.51,.18]]){let q=decal('r18-blood-palm-'+r18BloodHands.length,doors[1],r18BloodTexture,x,y,.132,w,h);q.rotation.z=rot;q.visible=false;r18BloodHands.push(q)}
const r18BloodDrips=[];for(let i=0;i<7;i++){let x=-.33+(i%4)*.22,y=1.48-Math.floor(i/4)*.46;let q=ell(.008,.033,.005,x,y,.135,r18BrownBlood,doors[1]);q.visible=false;r18BloodDrips.push({q,x,y})}
const r18CalendarPage=new THREE.Group();r18CalendarPage.name='r18-flapping-calendar-page';r18CalendarPage.position.set(0,.307,.025);calendar.add(r18CalendarPage);let r18FlapFace=mesh(new THREE.PlaneGeometry(.46,.62),calendarPhoto.material.clone(),0,-.31,0,r18CalendarPage);r18FlapFace.material.side=THREE.DoubleSide;r18CalendarPage.visible=false;
const r18EmptyBowl=bowls[2];const r18FoodTop=r18EmptyBowl.getObjectByName('soba photo top');const r18EmptyInside=mesh(new THREE.CircleGeometry(.199,48),mat(0x38221b,.34),0,.058,0,r18EmptyBowl);r18EmptyInside.rotation.x=-Math.PI/2;r18EmptyInside.visible=false;const r18EmptyRing=mesh(new THREE.TorusGeometry(.187,.013,10,50),mat(0x40241c,.40),0,.060,0,r18EmptyBowl);r18EmptyRing.rotation.x=Math.PI/2;r18EmptyRing.visible=false;
const r18TeaMat=new THREE.MeshStandardMaterial({color:0x1e1812,roughness:.23,metalness:.1});const r18TeaProfile=[];for(let j=0;j<=40;j++){let u=j/40,r=(.038+.045*u+.018*Math.sin(u*19)+.012*Math.sin(u*37))*Math.min(1,.15+u*8);r18TeaProfile.push(new THREE.Vector2(Math.max(.025,r),u*1.38))}const r18TeaGeo=new THREE.LatheGeometry(r18TeaProfile,32);let r18TeaPos=r18TeaGeo.attributes.position;for(let i=0;i<r18TeaPos.count;i++){const y=r18TeaPos.getY(i);r18TeaPos.setX(i,r18TeaPos.getX(i)+.055*Math.sin(y*6)*y/1.38);r18TeaPos.setZ(i,r18TeaPos.getZ(i)+.041*Math.cos(y*7)*y/1.38)}r18TeaPos.needsUpdate=true;r18TeaGeo.computeVertexNormals();const r18TeaColumn=mesh(r18TeaGeo,r18TeaMat,.008,.14,0,cup);r18TeaColumn.visible=false;const r18TeaSpirals=[];for(let i=0;i<3;i++){let a=[];for(let j=0;j<=35;j++){let u=j/35,th=u*7+i*2.094;a.push(new THREE.Vector3(.08*Math.cos(th)*u,.16+u*1.55,.08*Math.sin(th)*u))}let q=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(a),35,.023,8,false),r18TeaMat,0,0,0,cup);q.visible=false;r18TeaSpirals.push(q)}const r18TeaDrops=[];for(let i=0;i<12;i++){let q=ell(.040,.077,.040,0,.26,0,r18TeaMat,cup);q.visible=false;r18TeaDrops.push(q)}
const r18GlassCracks=[];const r18GlassMat=new THREE.MeshBasicMaterial({color:0xd5d0ba,transparent:true,opacity:.82});for(const [x,y] of [[-.21,-.25],[.22,-.20],[.17,.23],[-.19,.21],[.02,.25],[-.23,-.02],[.23,.03]]){let pts=[new THREE.Vector3(.04,.08,.041),new THREE.Vector3(x*.42,y*.40,.041),new THREE.Vector3(x*.67+.025,y*.70-.018,.041),new THREE.Vector3(x,y,.041)];let q=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),20,.0019,4,false),r18GlassMat,0,0,0,familyPhoto);q.visible=false;r18GlassCracks.push(q)}
const r18PhoneKeys=phone.children.filter(x=>x.isMesh&&x.position.x>.019&&x.position.x<.12&&x.position.y>.050&&x.position.y<.059&&x.position.z>-.01&&x.position.z<.16);
const r18Spoon=group('r18Spoon',.16,.558,-.13);const r18Metal=new THREE.MeshStandardMaterial({color:0xb6b7b3,metalness:.70,roughness:.26});const r18NormalSpoon=new THREE.Group();r18Spoon.add(r18NormalSpoon);ell(.034,.006,.052,0,.005,-.058,r18Metal,r18NormalSpoon);box(.017,.008,.128,0,.006,.025,r18Metal,r18NormalSpoon);const r18SpiralSpoon=new THREE.Group();r18Spoon.add(r18SpiralSpoon);let spy=[];for(let i=0;i<=48;i++){let u=i/48;spy.push(new THREE.Vector3(.026*Math.cos(u*Math.PI*5),.052+u*.14,.026*Math.sin(u*Math.PI*5)))}mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spy),48,.011,8,false),r18Metal,0,0,0,r18SpiralSpoon);let twistedEnd=ell(.03,.007,.045,.025,.20,0,r18Metal,r18SpiralSpoon);twistedEnd.rotation.z=.9;r18SpiralSpoon.visible=false;
const r18Writing=group('r18Writing',-2.42,.66,-.33);r18Writing.rotation.y=Math.PI/2;box(.44,.06,.38,0,-.06,0,8,r18Writing);for(const x of [-.16,.16])for(const z of [-.13,.13])box(.045,.55,.045,x,-.37,z,8,r18Writing);box(.28,.018,.20,0,-.018,0,mat(0x5d4e38,.9),r18Writing);box(.26,.008,.18,0,-.003,0,r18Paper,r18Writing);box(.003,.003,.17,0,.002,0,mat(0xbeb298,.9),r18Writing);const r18Pencil=new THREE.Group();r18Pencil.position.set(.085,.013,.060);r18Writing.add(r18Pencil);let pen=cyl(.006,.006,.13,0,0,0,mat(0xba8734,.72),r18Pencil);let penTip=cyl(0,.006,.013,0,-.071,0,mat(0x26201b),r18Pencil);r18Pencil.rotation.x=Math.PI/2;const r18SpiralMarks=[];for(let i=0;i<49;i++){let a=i*.33,b=(i+1)*.33,r=.003+i*.0014,r2=.003+(i+1)*.0014;const q=mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(r*Math.cos(a),.004,r*Math.sin(a)),new THREE.Vector3(r2*Math.cos(b),.004,r2*Math.sin(b))),1,.0014,4,false),mat(0x231b15,.9),0,0,0,r18Writing);q.visible=false;r18SpiralMarks.push(q)}
const r18Shrimp=new THREE.Group();r18Shrimp.name='r18-dancing-tempura';r18Shrimp.position.set(0,.12,0);bowls[1].add(r18Shrimp);const r18Crumb=mat(0xcfa354,.91),r18TailMat=mat(0x8e3821,.65);let shrimpBody=ell(.075,.16,.059,0,.10,0,r18Crumb,r18Shrimp);for(let i=0;i<34;i++){let a=i*2.399,yy=(i%11)/10*.26-.03;ell(.015,.022,.014,.067*Math.cos(a),yy,.052*Math.sin(a),i%4===0?mat(0xaa6e30,.92):r18Crumb,r18Shrimp)}const r18Tail=new THREE.Group();r18Tail.position.set(0,.23,0);r18Shrimp.add(r18Tail);for(let i=0;i<3;i++){let q=ell(.023,.076,.014,(i-1)*.033,.025,0,r18TailMat,r18Tail);q.rotation.z=(i-1)*.48}for(let side of [-1,1]){ell(.017,.019,.010,side*.027,.14,.055,mat(0xf4eee0,.7),r18Shrimp);ell(.008,.011,.008,side*.027,.141,.065,mat(0x22190f),r18Shrimp);let leg=ell(.012,.045,.012,side*.070,.005,0,r18TailMat,r18Shrimp);leg.rotation.z=side*.6}r18Shrimp.visible=false;
const r18BowlTower=bowls[0];const r18Stack=[];for(let i=0;i<7;i++){let g=new THREE.Group();g.position.set(0,.10+i*.095,0);r18BowlTower.add(g);let rad=.21-i*.016;let shell=mesh(new THREE.LatheGeometry([new THREE.Vector2(rad*.58,-.035),new THREE.Vector2(rad,.040),new THREE.Vector2(rad*.92,.042),new THREE.Vector2(rad*.54,-.025)],30),mat(i%2?0x783b26:0x44231b,.53),0,0,0,g);g.visible=false;r18Stack.push(g)}
// R19 independent two new household objects; authored geometry, no fetched images or music.
// The daruma has a physical upper/lower shell and teeth when anomalous.
const r19Daruma=group('r19Daruma',.94,1.02,-2.10);r19Daruma.rotation.y=.08;
box(.55,.05,.38,0,-.025,0,8,r19Daruma);for(const x of [-.22,.22])for(const z of [-.14,.14])box(.04,.99,.04,x,-.53,z,8,r19Daruma);
const r19Red=mat(0x8e3020,.68),r19Skin=mat(0xe2caa2,.86),r19Ink=mat(0x2a1e15,.78),r19Gold=mat(0xb69a50,.7),r19Dark=mat(0x190b08,.88),r19Tooth=mat(0xccb998,.42);
const r19DarumaNormal=new THREE.Group();r19DarumaNormal.position.y=.20;r19Daruma.add(r19DarumaNormal);
ell(.19,.21,.14,0,0,0,r19Red,r19DarumaNormal);ell(.127,.112,.024,0,.056,.123,r19Skin,r19DarumaNormal);
for(const s of [-1,1]){ell(.042,.025,.009,s*.058,.08,.148,r19Ink,r19DarumaNormal);ell(.025,.019,.010,s*.058,.076,.156,r19Skin,r19DarumaNormal);ell(.010,.013,.011,s*.058,.076,.165,r19Ink,r19DarumaNormal);let brow=box(.065,.012,.009,s*.06,.118,.151,r19Ink,r19DarumaNormal);brow.rotation.z=s*.48;let cheek=box(.054,.009,.008,s*.07,.027,.145,r19Ink,r19DarumaNormal);cheek.rotation.z=s*-.55}ell(.035,.009,.009,0,.015,.153,r19Ink,r19DarumaNormal);for(let i=0;i<3;i++)box(.053,.009,.008,0,-.07-i*.025,.128,r19Gold,r19DarumaNormal);
const r19DarumaJaw=new THREE.Group();r19DarumaJaw.position.y=.36;r19Daruma.add(r19DarumaJaw);r19DarumaJaw.visible=false;
const r19Upper=new THREE.Group(),r19Lower=new THREE.Group();r19DarumaJaw.add(r19Upper,r19Lower);
for(const [upper,g] of [[true,r19Upper],[false,r19Lower]]){let m=mesh(new THREE.SphereGeometry(1,32,16,0,Math.PI*2,upper?0:Math.PI/2,Math.PI/2),r19Red,0,0,0,g);m.scale.set(.19,.21,.14);let disk=mesh(new THREE.CircleGeometry(1,32),new THREE.MeshStandardMaterial({color:0x2a110c,roughness:.85,side:THREE.DoubleSide}),0,0,0,g);disk.rotation.x=-Math.PI/2;disk.scale.set(.19,.14,1);for(let j=0;j<9;j++){let x=(j-4)*.035,z=.135*Math.sqrt(1-(x/.20)**2);let a=mesh(new THREE.ConeGeometry(.015,.050+(j%3)*.009,8),r19Tooth,x,upper?-.022:.022,z,g);a.rotation.z=upper?Math.PI:0}}
ell(.16,.20,.09,0,0,-.035,r19Dark,r19DarumaJaw);ell(.075,.020,.070,0,-.02,.092,mat(0x65291e,.40),r19DarumaJaw);
// Hanging folding fan: normal folded bamboo and paper, anomalous seven articulated skeletal ribs.
const r19Fan=group('r19Fan',-2.79,1.18,-.61);r19Fan.rotation.y=Math.PI/2;
let fanBack=box(.013,.11,.013,0,.19,-.012,r19Ink,r19Fan);fanBack.name='r19-fan-hook';
const r19FanNormal=new THREE.Group();r19Fan.add(r19FanNormal);const r19Bamboo=mat(0x9d7b48,.87),r19FanPaper=mat(0xc1b08b,.92);
for(let i=0;i<7;i++){let rib=box(.017,.31,.010,(i-3)*.009,0,0,r19Bamboo,r19FanNormal);rib.rotation.z=(i-3)*.021}box(.070,.20,.023,0,.038,.012,r19FanPaper,r19FanNormal);ell(.026,.026,.013,0,-.145,.016,r19Gold,r19FanNormal);
const r19FanClaw=new THREE.Group();r19Fan.add(r19FanClaw);r19FanClaw.visible=false;const r19FanRibs=[];
const r19Fang=mat(0x938777,.72),r19ClawTip=mat(0x33271d,.43);
for(let j=0;j<7;j++){let o=new THREE.Group();o.position.set(0,-.145,.031);r19FanClaw.add(o);const len=.34+.045*Math.sin(j/6*Math.PI);const path=new THREE.CatmullRomCurve3([[0,0,0],[0,len*.48,.015],[.025,len*.75,.075],[.068,len*.99,.17],[.09,len*.91,.23]].map(p=>new THREE.Vector3(...p)));let rib=mesh(new THREE.TubeGeometry(path,22,.019,8,false),r19Fang,0,0,0,o);rib.name='r19-fan-claw-rib-'+j;let tip=mesh(new THREE.ConeGeometry(.024,.101,8),r19ClawTip,.09,len*.87,.26,o);tip.rotation.x=2.4;r19FanRibs.push(o)}
ell(.062,.047,.028,0,-.145,.035,r19Ink,r19FanClaw);
// Empty clock location is physically invisible but remains selectable solely during this anomaly.
const r19ClockProxy=mesh(new THREE.CircleGeometry(.25,32),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}),0,0,.06,clock);r19ClockProxy.name="r19-clock-empty-hit";r19ClockProxy.visible=false;r19ClockProxy.userData.anomalyEmptyHit=true;r19ClockProxy.castShadow=false;
function applyR19Item(v){switch(v.transform.r18Item){case 'clock-missing':clock.children.forEach(o=>o.visible=o===r19ClockProxy);break;case 'daruma-jaw':r19DarumaNormal.visible=false;r19DarumaJaw.visible=true;r19Upper.position.y=.10;r19Lower.position.y=-.10;break;case 'fan-claws':r19FanNormal.visible=false;r19FanClaw.visible=true;r19FanRibs.forEach((o,i)=>o.rotation.z=(i-3)*.32);break}}
function updateR19Item(v,u){switch(v.transform.r18Item){case 'daruma-jaw':{let gap=.10+.046*Math.sin(u*5.1);r19Upper.position.y=gap;r19Lower.position.y=-gap;r19Upper.rotation.x=.12+.10*Math.sin(u*5.1);r19Lower.rotation.x=-.12-.10*Math.sin(u*5.1);break}case 'fan-claws':r19FanRibs.forEach((o,i)=>{o.rotation.z=(i-3)*(.31+.07*Math.sin(u*3.6))+.07*Math.sin(u*5+i*.8);o.rotation.x=.12*Math.sin(u*4+i*.8)});break}}

// R20: six repurposed catalogue IDs; new non-TV interactive objects. All 3D geometry authored here.
// Real generated side-profile texture mapped onto actual curved 3D body; fins and tail retain photographic alpha.
const r20Fish=group('r20Fish',1.92,.09,1.38),r20FishBody=new THREE.Group();r20Fish.add(r20FishBody);r20FishBody.visible=false;let r20FishFallStart=null;
const r20FishScale=.56/1513,r20FishX=x=>(x-12)*r20FishScale-.28,r20FishY=y=>(525-y)*r20FishScale;
const r20FishPhoto=new THREE.TextureLoader().load('./r20-items/fish-body.webp');r20FishPhoto.colorSpace=THREE.SRGBColorSpace;
const r20FishTailPhoto=new THREE.TextureLoader().load('./r20-items/fish-tail.webp');r20FishTailPhoto.colorSpace=THREE.SRGBColorSpace;
const r20FishPhotoMat=new THREE.MeshStandardMaterial({map:r20FishPhoto,roughness:.46,metalness:.13,side:THREE.DoubleSide,transparent:true,alphaTest:.23});
const r20FishRings=[[18,522,557,.18],[45,501,585,.38],[100,465,610,.65],[180,440,643,.83],[260,418,662,.93],[350,396,676,1],[440,380,682,1],[540,374,685,1],[640,375,686,1],[740,389,681,.95],[840,408,663,.85],[940,431,632,.72],[1040,460,601,.57],[1140,488,571,.35],[1237,501,555,.25]],r20FV=[],r20FU=[],r20FI=[],r20FS=36;
for(const [x,top,bottom,thick] of r20FishRings){for(let j=0;j<=r20FS;j++){let a=j/r20FS*Math.PI*2,y=(top+bottom)/2-(bottom-top)/2*Math.cos(a),z=.043*thick*Math.sin(a);r20FV.push(r20FishX(x),r20FishY(y),z);r20FU.push((x-12)/1230,1-(y-255)/517)}}
for(let i=0;i<r20FishRings.length-1;i++)for(let j=0;j<r20FS;j++){let a=i*(r20FS+1)+j,b=a+r20FS+1;r20FI.push(a,a+1,b,a+1,b+1,b)}
const r20FG=new THREE.BufferGeometry();r20FG.setAttribute('position',new THREE.Float32BufferAttribute(r20FV,3));r20FG.setAttribute('uv',new THREE.Float32BufferAttribute(r20FU,2));r20FG.setIndex(r20FI);r20FG.computeVertexNormals();mesh(r20FG,r20FishPhotoMat,0,0,0,r20FishBody).name='r20-fish-curved-textured-body';
// Thin physical-fin plane on the body's central cross-section; opaque body occludes the middle naturally.
const r20FinMat=r20FishPhotoMat.clone();r20FinMat.metalness=.03;r20FinMat.roughness=.60;
mesh(new THREE.PlaneGeometry(1230*r20FishScale,517*r20FishScale),r20FinMat,r20FishX(627),r20FishY(513.5),0,r20FishBody).name='r20-fish-translucent-fins';
const r20FishTail=new THREE.Group();r20FishTail.position.set(r20FishX(1235),0,0);r20FishBody.add(r20FishTail);
const r20TailMat=new THREE.MeshStandardMaterial({map:r20FishTailPhoto,side:THREE.DoubleSide,roughness:.55,transparent:true,alphaTest:.23,metalness:.04});
mesh(new THREE.PlaneGeometry(297*r20FishScale,320*r20FishScale),r20TailMat,(1376.5-1235)*r20FishScale,r20FishY(530),0,r20FishTail).name='r20-fish-forked-tail';
const r20DarumaProxy=ell(.18,.20,.15,0,.20,.0,new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}),r19Daruma);r20DarumaProxy.name='r20-daruma-original-hit';r20DarumaProxy.userData.anomalyEmptyHit=true;r20DarumaProxy.visible=false;r20DarumaProxy.castShadow=false;
function r20Tex(name){let t=new THREE.TextureLoader().load('./r20-items/'+name);t.colorSpace=THREE.SRGBColorSpace;return t}
const r20KyusuMap=r20Tex('kyusu-glaze.webp'),r20RopeMap=r20Tex('straw-rope.webp'),r20KokeshiMap=r20Tex('kokeshi-wood.webp'),r20KokeshiFaceMap=r20Tex('kokeshi-face.webp');
const r20PotMat=new THREE.MeshStandardMaterial({map:r20KyusuMap,color:0xc2b29d,roughness:.68}),r20Straw=new THREE.MeshStandardMaterial({map:r20RopeMap,color:0xe7d4ac,roughness:.93}),r20KokeshiMat=new THREE.MeshStandardMaterial({map:r20KokeshiMap,color:0xdecba5,roughness:.87});
const r20Pot=group('r20Pot',.20,.63,.10);r20Pot.rotation.y=.25;
const r20PotBody=new THREE.Group();r20Pot.add(r20PotBody);ell(.105,.094,.104,0,0,0,r20PotMat,r20PotBody);
let spout=mesh(new THREE.CylinderGeometry(.025,.035,.117,18),r20PotMat,.126,.017,0,r20PotBody);spout.rotation.z=-1.02;
let handle=mesh(new THREE.CylinderGeometry(.020,.029,.136,18),r20PotMat,-.113,.028,.013,r20PotBody);handle.rotation.z=1.34;
const r20PotLid=new THREE.Group();r20PotLid.position.y=.086;r20Pot.add(r20PotLid);ell(.075,.018,.075,0,0,0,r20PotMat,r20PotLid);ell(.019,.022,.019,0,.025,0,r20PotMat,r20PotLid);
const r20Rope=group('r20Rope',-1.62,2.65,-2.20);
const r20RopeNormal=new THREE.Group(),r20RopeLoose=new THREE.Group();r20Rope.add(r20RopeNormal,r20RopeLoose);r20RopeLoose.visible=false;
function r20RopeCord(parent,points,radius){let curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));return mesh(new THREE.TubeGeometry(curve,32,radius,9,false),r20Straw,0,0,0,parent)}
for(let s=0;s<4;s++){let pts=[];for(let j=0;j<=28;j++){let t=j/28,a=t*30+s*Math.PI/2;pts.push([-.33+t*.66,-.10*Math.sin(t*Math.PI)+.020*Math.cos(a),.045+.019*Math.sin(a)])}r20RopeCord(r20RopeNormal,pts,.015)}
for(let i=0;i<3;i++){let x=(i-1)*.19;let paper=box(.08,.15,.007,x,-.14,.05,mat(0xe1d9c8,.9),r20RopeNormal);paper.rotation.z=(i-1)*.33}
const r20LooseSections=[];for(let s=0;s<4;s++){let o=new THREE.Group();o.position.set(-.32+s*.025,-.02,.055);r20RopeLoose.add(o);r20RopeCord(o,[[0,0,0],[.12,-.17,.04],[.27,-.34,.07],[.09,-.54,.12],[-.06,-.72,.20]],.023);r20LooseSections.push(o)}
const r20Kokeshi=group('r20Kokeshi',2.56,.795,-.12);r20Kokeshi.rotation.y=-1.5;box(.29,.025,.25,0,-.018,0,8,r20Kokeshi);
const r20KokeshiPieces=[];for(let i=0;i<4;i++){let o=new THREE.Group();o.position.y=.040+i*.064;r20Kokeshi.add(o);let m=mesh(new THREE.CylinderGeometry(.054+(i===3?.004:0),.061,.064,24,1),r20KokeshiMat,0,0,0,o);r20KokeshiPieces.push(o)}
const r20KokeshiHead=new THREE.Group();r20KokeshiHead.position.y=.35;r20Kokeshi.add(r20KokeshiHead);ell(.077,.078,.064,0,0,0,mat(0xad8758,.85),r20KokeshiHead);
let face=mesh(new THREE.PlaneGeometry(.126,.073),new THREE.MeshBasicMaterial({map:r20KokeshiFaceMap,color:0xd9bd9b}),0,-.005,.063,r20KokeshiHead);face.name='r20-generated-kokeshi-face';r20KokeshiPieces.push(r20KokeshiHead);
function applyR20Item(v){switch(v.transform.r18Item){
case 'fish-flop':r20FishBody.visible=true;r20FishFallStart=null;r20FishBody.position.y=.50;break;
case 'photo-double':familyPhoto.scale.set(2,2,1);break;
case 'daruma-shrink':r19DarumaNormal.scale.setScalar(.28);r19DarumaNormal.position.y=.055;r20DarumaProxy.visible=true;break;
case 'kyusu-levitate':r20PotBody.rotation.z=-.8;r20PotLid.position.set(.02,.31,.02);break;
case 'shimenawa-unravel':r20RopeNormal.visible=false;r20RopeLoose.visible=true;break;
case 'kokeshi-separated':r20KokeshiPieces.forEach((o,i)=>{o.position.x=(i-2)*.13;o.position.y=.20+i*.103});break;
}}
function updateR20Item(v,u){switch(v.transform.r18Item){
case 'fish-flop':{if(r20FishFallStart===null)r20FishFallStart=u;let dt=Math.max(0,u-r20FishFallStart),jump=Math.abs(Math.sin(Math.max(0,dt-.36)*6.3));r20FishBody.position.y=dt<.36?.50-.48*(dt/.36)**2:.018+.19*jump;r20FishBody.rotation.set(Math.PI/2+.55*Math.sin(u*13),.23*Math.sin(u*6.3),.42*Math.sin(u*12.6));r20FishTail.rotation.y=.75*Math.sin(u*14.8);break}
case 'kyusu-levitate':r20PotLid.position.y=.29+.065*Math.sin(u*3.1);r20PotLid.rotation.set(.25*Math.sin(u*3),u*2.2,.19*Math.cos(u*2));break;
case 'shimenawa-unravel':r20LooseSections.forEach((o,i)=>{o.rotation.z=.32*Math.sin(u*3.6+i*.72);o.rotation.x=.23*Math.sin(u*4+i*.5)});break;
case 'kokeshi-separated':r20KokeshiPieces.forEach((o,i)=>{o.rotation.y=(i%2?-1:1)*u*1.8;o.position.x=(i-2)*.13+.018*Math.sin(u*3+i);o.position.y=.20+i*.103+.02*Math.sin(u*3+i)});break;
}}

function applyR18Item(v){applyR20Item(v);applyR19Item(v);let key=v.transform.r18Item;if(!key)return;switch(key){case 'chop-hair':r18ItemHair.forEach(x=>x.visible=true);break;case 'blood-hands':wetShojiHands.visible=false;r18BloodHands.forEach(x=>x.visible=true);r18BloodDrips.forEach(x=>x.q.visible=true);break;case 'calendar-flap':calendarPhoto.visible=false;r18CalendarPage.visible=true;r18CalendarPage.rotation.x=.60;break;case 'empty-bowl':r18FoodTop.visible=false;r18EmptyInside.visible=true;r18EmptyRing.visible=true;break;case 'tea-upstream':r18TeaColumn.visible=true;r18TeaSpirals.forEach(q=>q.visible=true);r18TeaDrops.forEach(q=>q.visible=true);break;case 'upright-chopsticks':r18Chop.position.copy(bowls[2].position).add(new THREE.Vector3(0,.20,0));r18Chop.rotation.z=Math.PI/2;break;case 'cracked-photo':r18GlassCracks.forEach(q=>q.visible=true);break;case 'phone-keys':r18PhoneKeys.forEach((q,i)=>q.position.y+=i%3===0?.028:.005);break;case 'twisted-spoon':r18NormalSpoon.visible=false;r18SpiralSpoon.visible=true;break;case 'self-writing':r18Pencil.rotation.x=0;r18Pencil.position.set(0,.082,0);r18SpiralMarks.slice(0,10).forEach(q=>q.visible=true);break;case 'dancing-shrimp':r18Shrimp.visible=true;break;case 'bowl-tower':r18Stack.forEach(q=>q.visible=true);break;case 'clock-spin':hand.rotation.z-=1.5;secondHand.rotation.z+=.8;break}}
function updateR18Items(t){const list=atticOpen&&!atticNormal?[variants[atticIndex]]:!atticOpen&&['search','lighting'].includes(state.phase)?state.active:[];if(!list.length)return;const u=(t||performance.now())/1000;for(let v of list){updateR20Item(v,u);updateR19Item(v,u);switch(v.transform.r18Item){case 'clock-spin':{let time=clock.userData.storyTime,[h,m,s]=time;hourHand.rotation.z=-(h%12+m/60+s/3600)*Math.PI/6-u*2.4;hand.rotation.z=-(m+s/60)*Math.PI/30-u*10.5;secondHand.rotation.z=-s*Math.PI/30+u*17;break}case 'blood-hands':r18BloodDrips.forEach(({q,x,y},i)=>{q.position.set(x,y-((u*.12+i*.071)% .50),.135);q.scale.y=.027+.014*Math.sin(u*2+i)});break;case 'calendar-flap':r18CalendarPage.rotation.x=.45+.43*Math.sin(u*4);break;case 'tea-upstream':r18TeaColumn.scale.y=.90+.08*Math.sin(u*4);r18TeaSpirals.forEach((q,i)=>q.rotation.y=u*(i%2?-1.3:1.5));r18TeaDrops.forEach((q,i)=>{q.position.x=.17*Math.sin(u*3+i);q.position.z=.15*Math.cos(u*3+i);q.position.y=.18+((u*.70+i*.15)%1.65)});break;case 'phone-keys':r18PhoneKeys.forEach((q,i)=>{const bb=base.get(q);q.position.y=bb.position.y+(.028*Math.max(0,Math.sin(u*7-i*.6)))});break;case 'twisted-spoon':r18SpiralSpoon.rotation.y=.55*Math.sin(u*3);break;case 'self-writing':{let step=Math.floor(u*14)%49,a=step*.33,r=.003+step*.0014;r18Pencil.position.set(r*Math.cos(a),.082,r*Math.sin(a));r18SpiralMarks.forEach((q,i)=>q.visible=i<=Math.max(10,step));break}case 'dancing-shrimp':r18Shrimp.position.y=.15+.11*Math.abs(Math.sin(u*6));r18Shrimp.rotation.z=.20*Math.sin(u*6);r18Shrimp.rotation.y=.65*Math.sin(u*4);r18Tail.rotation.z=.5*Math.sin(u*8);break;case 'bowl-tower':r18Stack.forEach((q,i)=>{q.position.y=.10+i*.095+.03*Math.sin(u*3+i);q.position.x=.025*Math.sin(u*3+i*.7);q.rotation.z=.13*Math.sin(u*3+i*.4)});break}}}

// R20 former TV1–6 become physical room/family anomalies, not TV screen recolors.
const r20RaisedLegs=new THREE.Group();r20RaisedLegs.name='r20-dad-raised-legs';people[0].add(r20RaisedLegs);
// R22: two recognizable trouser legs bent at the knees, grey knitted socks with heel, ankle and toe.
const sockCanvas=document.createElement('canvas');sockCanvas.width=sockCanvas.height=128;const sockCtx=sockCanvas.getContext('2d');sockCtx.fillStyle='#86847d';sockCtx.fillRect(0,0,128,128);
for(let y=0;y<128;y+=4)for(let x=0;x<128;x+=4){let n=((x*37+y*53)%19)-9;sockCtx.fillStyle='rgb('+ (137+n)+','+(135+n)+','+(128+n)+')';sockCtx.fillRect(x+(y%8?0:1),y,2,3)}
const sockTex=new THREE.CanvasTexture(sockCanvas);sockTex.colorSpace=THREE.SRGBColorSpace;
const dadSockMat=new THREE.MeshStandardMaterial({map:sockTex,roughness:.96,color:0xc6c3b9});
const sockCuffMat=new THREE.MeshStandardMaterial({map:sockTex,roughness:1,color:0xa5a29b});
function trouserSeg(a,b,rx,rz,name){const v=new THREE.Vector3(...a),w=new THREE.Vector3(...b),d=w.clone().sub(v),c=v.add(w).multiplyScalar(.5);let o=familyEll(rx,d.length()*.57,rz,c.x,c.y,c.z,0,3,r20RaisedLegs);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());o.name=name;return o}
for(const side of [-1,1]){
 const knee=[side*.135,.70,.39],ankle=[side*.21,side<0?.65:.68,side<0?.79:.70];
 trouserSeg([side*.115,.31,.14],knee,.112,.112,'raised-trouser-thigh-'+side);
 trouserSeg(knee,ankle,.088,.087,'raised-trouser-shin-'+side);
 const foot=new THREE.Group();foot.name='socked-foot-'+side;foot.position.set(...ankle);foot.rotation.y=side*.26;foot.rotation.x=side<0?.08:-.02;r20RaisedLegs.add(foot);
 // Tapered elliptical sections along the actual heel-to-toe axis, flattened sole and raised instep.
 const rings=[[-.068,.010,.032,.035],[-.041,.018,.058,.049],[.005,.023,.065,.055],[.063,.025,.067,.049],[.123,.018,.063,.041],[.177,.013,.053,.032],[.208,.010,.031,.022],[.218,.009,.007,.006]];
 const pos=[],uvs=[],inds=[],N=24;
 for(let i=0;i<rings.length;i++){const [z,cy,rx,ry]=rings[i];for(let j=0;j<=N;j++){let a=j/N*Math.PI*2;pos.push(rx*Math.cos(a),cy+ry*Math.sin(a),z);uvs.push(j/N,i/(rings.length-1))}}
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<N;j++){let a=i*(N+1)+j,b=a+N+1;inds.push(a,a+1,b,a+1,b+1,b)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.setIndex(inds);g.computeVertexNormals();
 mesh(g,dadSockMat,0,0,0,foot).name='knitted-sock-heel-sole-toes-'+side;
 ell(.066,.072,.055,0,.060,-.017,dadSockMat,foot).name='sock-ankle-'+side;
 let cuff=mesh(new THREE.TorusGeometry(.057,.010,10,32),sockCuffMat,0,.091,-.018,foot);cuff.rotation.x=Math.PI/2;cuff.name='sock-cuff-'+side;
 let seam=mesh(new THREE.TorusGeometry(.043,.0035,6,28),sockCuffMat,0,.018,.179,foot);seam.scale.set(1,.69,1);seam.name='sock-toe-seam-'+side;
}r20RaisedLegs.visible=false;
const r20PaperFigure=group('r20PaperFigure',-2.76,1.12,-1.42);r20PaperFigure.rotation.y=Math.PI/2;box(.52,.04,.20,0,-.055,0,8,r20PaperFigure);const r20PaperMat=new THREE.MeshStandardMaterial({color:0xc5b18d,roughness:.96,side:THREE.DoubleSide});
const r20PaperCanvas=document.createElement('canvas');r20PaperCanvas.width=256;r20PaperCanvas.height=320;const paperCtx=r20PaperCanvas.getContext('2d');paperCtx.fillStyle='#bcab88';paperCtx.fillRect(0,0,256,320);let paperSeed=251993;for(let i=0;i<5800;i++){paperSeed=(Math.imul(paperSeed,1664525)+1013904223)>>>0;let x=paperSeed%256;paperSeed=(Math.imul(paperSeed,1664525)+1013904223)>>>0;let y=paperSeed%320;paperCtx.strokeStyle=i%2?'rgba(64,48,28,.055)':'rgba(240,228,193,.085)';paperCtx.beginPath();paperCtx.moveTo(x,y);paperCtx.lineTo(x+1+(i%5),y+1+(i%4));paperCtx.stroke()}for(const [x1,y1,x2,y2] of [[128,0,128,320],[0,132,256,132],[0,245,256,65],[256,245,0,65],[0,270,256,270]]){paperCtx.strokeStyle='rgba(59,43,27,.28)';paperCtx.lineWidth=2;paperCtx.beginPath();paperCtx.moveTo(x1,y1);paperCtx.lineTo(x2,y2);paperCtx.stroke()}const r20PaperTexture=new THREE.CanvasTexture(r20PaperCanvas);r20PaperTexture.colorSpace=THREE.SRGBColorSpace;r20PaperMat.map=r20PaperTexture;r20PaperMat.color.setHex(0xffffff);
const paperSilhouette=new THREE.Shape();paperSilhouette.moveTo(-.09,.46);paperSilhouette.lineTo(-.13,.54);paperSilhouette.quadraticCurveTo(-.26,.65,-.20,.79);paperSilhouette.quadraticCurveTo(-.14,.94,0,.94);paperSilhouette.quadraticCurveTo(.17,.94,.21,.77);paperSilhouette.quadraticCurveTo(.26,.63,.13,.54);paperSilhouette.lineTo(.09,.46);paperSilhouette.lineTo(.22,.42);paperSilhouette.lineTo(.68,.24);paperSilhouette.lineTo(.57,.04);paperSilhouette.lineTo(.24,.22);paperSilhouette.lineTo(.20,-.25);paperSilhouette.lineTo(.30,-.91);paperSilhouette.lineTo(.08,-.91);paperSilhouette.lineTo(0,-.43);paperSilhouette.lineTo(-.08,-.91);paperSilhouette.lineTo(-.30,-.91);paperSilhouette.lineTo(-.20,-.25);paperSilhouette.lineTo(-.24,.22);paperSilhouette.lineTo(-.57,.04);paperSilhouette.lineTo(-.68,.24);paperSilhouette.lineTo(-.22,.42);paperSilhouette.closePath();
const paperGeo=new THREE.ShapeGeometry(paperSilhouette,24);{const p=paperGeo.attributes.position,u=paperGeo.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+.68)/1.36,(p.getY(i)+.91)/1.85);u.needsUpdate=true}const r20FoldedPaper=mesh(paperGeo,r20PaperMat,0,.16,.025,r20PaperFigure);r20FoldedPaper.scale.setScalar(.115);r20FoldedPaper.name='paper-figure-normal';
const r20GiantPaper=mesh(paperGeo.clone(),r20PaperMat,0,.62,.08,r20PaperFigure);r20GiantPaper.name='r20-large-paper-person';r20GiantPaper.visible=false;const paperMark=new THREE.MeshBasicMaterial({color:0x292323,side:THREE.DoubleSide});const paperEye1=mesh(new THREE.CircleGeometry(.042,24),paperMark,-.076,.70,.003,r20GiantPaper);const paperEye2=mesh(new THREE.CircleGeometry(.045,24),paperMark,.076,.70,.003,r20GiantPaper);
const r20MotherShadow=new THREE.Group();r20MotherShadow.name='r20-standing-shadow-duplicate';r20MotherShadow.position.set(.52,.08,-.02);r20MotherShadow.scale.set(1.13,1.27,1.08);const r20ShadowMat=new THREE.MeshStandardMaterial({color:0x09080b,roughness:1.0,emissive:0x050507,emissiveIntensity:.3});
for(const o of people[1].children.filter(x=>x.visible&&x.isMesh)){let q=o.clone();q.name='shadow-'+o.name;q.material=r20ShadowMat;r20MotherShadow.add(q)}people[1].add(r20MotherShadow);r20MotherShadow.visible=false;
// R20: formerly TV-only anomalies relocated onto distinct ordinary room objects.
const r20Relocated={};function r20Make(key,target){const g=new THREE.Group();g.name='r20-'+key;g.visible=false;target.add(g);r20Relocated[key]=g;return g}
const mikanMountain=r20Make('mikanKotatsu',kotatsu);mikanMountain.position.set(.76,.95,.12);
for(const [x,y,z,r] of [[-.18,0,-.13,.15],[.11,0,-.13,.17],[.27,0,.08,.15],[-.20,0,.10,.15],[.03,0,.17,.18],[-.06,.23,-.10,.17],[.17,.24,.06,.145],[-.10,.24,.16,.16],[.04,.42,.04,.15]]){ell(r,r*.84,r,x,y,z,mikanMat,mikanMountain);ell(.035,.016,.026,x,y+r*.76,z,leafMat,mikanMountain)}
const radioLegs=r20Make('radioLegs',rearRadio);
for(const sign of [-1,1]){let x=sign*.102;const leg=mesh(new THREE.CylinderGeometry(.043,.034,.215,12),trouserMat,x,-.18,0,radioLegs);leg.rotation.x=.12;
 ell(.041,.038,.045,x,-.285,.007,sockMat,radioLegs);ell(.065,.024,.105,x,-.318,.04,slipperMat,radioLegs);ell(.047,.019,.046,x,-.293,.045,sockMat,radioLegs);}
const pillarSpider=r20Make('pillarSpider',targets.get('centerPillar'));const realSpider=spider.clone(true);realSpider.visible=true;realSpider.position.set(0,0,-.35);realSpider.scale.setScalar(1.38);pillarSpider.add(realSpider);
const cushionMaw=r20Make('cushionMaw',vacantCushion);const organicCushion=jaws.clone(true);organicCushion.visible=true;organicCushion.scale.setScalar(.90);organicCushion.rotation.x=-Math.PI/2;organicCushion.rotation.z=.24;organicCushion.position.set(0,-.205,.07);cushionMaw.add(organicCushion);
function applyR20Relocated(key){const g=r20Relocated[key];if(!g)return;g.visible=true;
 if(key==='radioLegs')rearRadio.position.y=base.get(rearRadio).position.y+.24;
 if(key==='cushionMaw'){cushionDentPhoto.visible=false;}
}
// R20 room-side reassignment: original photo cutouts and physical geometry, no TV objects.
function r20Photo(name,target,x,y,z,w,h,angle){const q=r18Fx(name,target,x,y,z);q.rotation.y=angle;const tx=new THREE.TextureLoader().load('./r20-assets/'+name+'.webp');tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());let o=decal('r20-'+name,q,tx,0,0,0,w,h);o.visible=true;return q}
const r20StrangerTarget=group('r20Stranger',-1.65,0,1.46);const r20Stranger=r20Photo('stranger',r20StrangerTarget,0,1.27,0,.731,2.54,1.96);
const r20CatTarget=group('r20BlackCat',.28,.04,1.36);const r20Cat=r20Photo('black-cat',r20CatTarget,0,.405,0,.98,.81,2.55);
const r20TalismanTarget=group('r20CeilingTalismans',-.80,2.92,-.20),r20Talismans=r18Fx('r20talismans',r20TalismanTarget);const r20TalismanPaperMat=new THREE.MeshStandardMaterial({color:0xcac2ab,roughness:.98,side:THREE.DoubleSide}),r20InkMat=new THREE.MeshBasicMaterial({color:0x372523,side:THREE.DoubleSide});
for(let i=0;i<12;i++){let g=new THREE.Group();g.position.set((i%4-1.5)*.29,0,(Math.floor(i/4)-1)*.32);g.rotation.y=(i%2)*1.57;r20Talismans.add(g);let len=.62+(i%3)*.15; r18Rod(g,[0,0,0],[0,-.18,0],.006,mat(0x443223));box(.16,len,.008,0,-.18-len/2,0,r20TalismanPaperMat,g);for(let n=0;n<4;n++){let y=-.27-n*len/5;box(.042+(n%2)*.022,.012,.004,0,y,.007,r20InkMat,g);box(.010,.056,.004,.02*Math.sin(n),y-.024,.007,r20InkMat,g)}g.name='r20-paper-'+i;}
const r20CasketTarget=group('r20Casket',2.10,.04,1.48);r20CasketTarget.rotation.y=-2.45;const r20Casket=r18Fx('r20casket',r20CasketTarget);const r20BoxBlack=mat(0x100c0b,.8),r20BoxGold=mat(0x9c8051,.65);box(.56,.12,.40,0,.07,0,8,r20Casket);for(const z of [-.19,.19])box(.56,.26,.035,0,.22,z,8,r20Casket);for(const x of [-.264,.264])box(.035,.26,.40,x,.22,0,8,r20Casket);box(.49,.020,.34,0,.14,0,r20BoxBlack,r20Casket);box(.12,.07,.029,0,.28,.212,r20BoxGold,r20Casket);const r20CasketLid=new THREE.Group();r20CasketLid.position.set(0,.36,-.19);r20CasketLid.rotation.x=-1.35;r20Casket.add(r20CasketLid);box(.57,.055,.40,0,0,.20,8,r20CasketLid);const r20MothMat=new THREE.MeshBasicMaterial({color:0x171316,side:THREE.DoubleSide});const r20Moths=[];
for(let n=0;n<14;n++){let g=new THREE.Group();g.position.set(.31*Math.sin(n*1.7),.43+(n%7)*.15,.29*Math.cos(n*1.7));r20Casket.add(g);ell(.019,.028,.015,0,0,0,r20BoxBlack,g);for(let side of [-1,1]){const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(side*.105,.045);sh.lineTo(side*.074,-.043);sh.closePath();let w=mesh(new THREE.ShapeGeometry(sh),r20MothMat,0,0,0,g);w.name='r20-moth-wing'}r20Moths.push(g)}
// Large physical crow at the window, wings, beak, tail and feet (not another window face).
const r20Crow=r18Fx('r20crow',windowObj,0,-.30,.17),r20CrowMat=mat(0x252628,.72),r20CrowWingMat=mat(0x17191b,.79),r20CrowBeak=mat(0x57504a,.65);r20Crow.rotation.y=.18;
ell(.20,.25,.15,0,.14,0,r20CrowMat,r20Crow);ell(.135,.14,.12,0,.42,.07,r20CrowMat,r20Crow);const r20Beak=mesh(new THREE.ConeGeometry(.068,.17,5),r20CrowBeak,0,.40,.205,r20Crow);r20Beak.rotation.x=Math.PI/2;
for(let side of [-1,1]){ell(.025,.023,.014,side*.09,.441,.156,new THREE.MeshBasicMaterial({color:0xaaa58a}),r20Crow);ell(.012,.012,.009,side*.09,.441,.166,new THREE.MeshBasicMaterial({color:0x0b0b0c}),r20Crow);r18Rod(r20Crow,[side*.07,-.02,0],[side*.07,-.13,.03],.021,r20CrowBeak);for(let k=0;k<3;k++)r18Rod(r20Crow,[side*.07,-.13,.03],[side*.07+(k-1)*.032,-.15,.11],.009,r20CrowBeak)}
const r20Wings=[];for(const side of [-1,1]){let wing=new THREE.Group();wing.position.set(side*.15,.24,0);r20Crow.add(wing);let q=ell(.30,.13,.055,side*.26,0,.015,r20CrowMat,wing);q.rotation.z=side*.22;for(let i=0;i<8;i++){let f=ell(.095,.23,.025,side*(.18+i*.067),-.08-i*.022,.01,r20CrowWingMat,wing);f.rotation.z=side*(.55+i*.085)}r20Wings.push(wing)}
for(let i=0;i<4;i++){let f=ell(.075,.25,.033,(i-1.5)*.064,-.10,-.11,r20CrowWingMat,r20Crow);f.rotation.x=.32}
// Massive gnarled roots erupt from the tatami rather than a subtle colour/scale change.
const r20RootsTarget=group('r20FloorRoots',1.65,.055,1.62),r20Roots=r18Fx('r20roots',r20RootsTarget),r20RootMat=mapped(1).clone();for(let i=0;i<8;i++){let a=i*Math.PI/4;let r=.28+(i%3)*.09;const pts=[[0,0,0],[.12*Math.cos(a),.28,.12*Math.sin(a)],[r*Math.cos(a),.50+(i%3)*.13,r*Math.sin(a)],[.68*Math.cos(a),.20+(i%3)*.06,.68*Math.sin(a)],[.83*Math.cos(a),.02,.83*Math.sin(a)]];mesh(uv(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),22,.055+(i%3)*.025,6,false),1),r20RootMat,0,0,0,r20Roots)}let r20RootCore=mesh(uv(new THREE.CylinderGeometry(.11,.28,1.25,10),1),r20RootMat,0,.60,0,r20Roots);r20RootCore.rotation.z=.13;
// room10: an unmistakable dark-blue flood pool across the dry tatami, animated visible ripple rings.
const r20PoolTarget=group('r20FloodPool',-.68,.061,.94),r20Pool=r18Fx('r20pool',r20PoolTarget);let pool=mesh(new THREE.CircleGeometry(.91,64),new THREE.MeshStandardMaterial({color:0x173448,roughness:.13,metalness:.27,emissive:0x081921,emissiveIntensity:.22,side:THREE.DoubleSide}),0,0,0,r20Pool);pool.rotation.x=-Math.PI/2;pool.scale.set(1.24,.73,1);pool.castShadow=false;const r20Ripples=[];for(let i=0;i<4;i++){let q=mesh(new THREE.RingGeometry(.15,.18,48),new THREE.MeshBasicMaterial({color:0x80bac8,transparent:true,opacity:.64,side:THREE.DoubleSide,depthWrite:false}),0,.008+i*.001,0,r20Pool);q.rotation.x=-Math.PI/2;q.scale.setScalar(1+i*1.0);q.castShadow=false;r20Ripples.push(q)}
// R31 independently textured physical adult anomalies, original existing materials.
const r31FX={},r31Anim={},r31Audio={};
const r31Cloth=familyMats[0][2].clone(),r31Pants=familyMats[0][3].clone(),r31Skin=new THREE.MeshStandardMaterial({color:0x87908b,roughness:.82,metalness:0});
r31Cloth.color.setHex(0x969590);r31Pants.color.setHex(0x858c89);r31Skin.color.setHex(0xb2b7ac);
const r31Dark=mat(0x100f10,.96),r31Wrap=familyMats[1][2].clone();r31Wrap.color.setHex(0x78746c);r31Wrap.side=THREE.DoubleSide;
function r31Drape(g,h,r,material,up=true){const pos=[],uv=[],ix=[],n=48,m=25;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){let u=i/n*2*Math.PI,v=j/m,rr=r*(.35+.65*v)*(.95+.055*Math.cos(u*6+v*4)+.035*Math.sin(u*11-v*9));pos.push(Math.cos(u)*rr,(up?1:-1)*h*(1-v)+.07*h*Math.sin(u*5)*v*v,Math.sin(u)*rr*.64);uv.push(i/n,v)}for(let j=0;j<m;j++)for(let i=0;i<n;i++){let a=j*(n+1)+i;ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2)}let geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();return mesh(familyUV(geo,1,2),material,0,0,0,g)}
function r31Group(id,x,y,z,parent=null){const root=new THREE.Group();root.name=id;root.position.set(x,y,z);(parent||scene).add(root);registered(id,root);const fx=new THREE.Group();root.add(fx);fx.name=id+'-fx';fx.visible=false;r31FX[id]=fx;return fx}
function r31Seg(g,rx,rz,col,m,name){const shape=new THREE.LatheGeometry([[-.13,0],[0,.12],[.65,.36],[.86,.47],[1,.68],[.93,.98],[.74,1.15],[.50,1.28],[0,1.37]].map(([radius,y])=>new THREE.Vector2(Math.max(0,radius),y-.68)),24);const o=mesh(familyUV(shape,0,col),m,0,0,0,g);o.name=name;return{o,rx,rz}}
function r31Set(q,A,B){let a=new THREE.Vector3(...A),b=new THREE.Vector3(...B),d=b.clone().sub(a);q.o.position.copy(a.add(b).multiplyScalar(.5));q.o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());q.o.scale.set(q.rx,d.length()*.98,q.rz)}
function r31Palm(g,size=1){const h=new THREE.Group();g.add(h);h.scale.setScalar(size);const p=mesh(familyUV(new THREE.SphereGeometry(1,20,16),0,0),r31Skin,0,0,0,h);p.scale.set(.071,.092,.032);p.name='r31-palm';const f=[];for(let i=0;i<4;i++){const x=(i-1.5)*.036,l=[.09,.126,.117,.087][i],a=new THREE.Group();h.add(a);a.position.set(x,.06,0);const u=r31Seg(a,.014,.013,0,r31Skin,'finger-'+i),v=r31Seg(a,.011,.011,0,r31Skin,'fingertip-'+i);r31Set(u,[0,0,0],[x*.13,l*.55,0]);r31Set(v,[x*.13,l*.48,0],[x*.4,l,.02]);f.push(a)}const th=r31Seg(h,.018,.016,0,r31Skin,'thumb');r31Set(th,[-.05,-.02,0],[-.11,.047,.02]);return{h,f}}
function r31Curl(a,t){a.f.forEach((q,i)=>q.rotation.x=.16+.76*(.5+.5*Math.sin(t*2.7+i*.85)))}
function r31Arm(g,size=1){const j0=mesh(familyUV(new THREE.SphereGeometry(1,16,12),0,2),r31Cloth,0,0,0,g),j1=mesh(familyUV(new THREE.SphereGeometry(1,16,12),0,2),r31Cloth,0,0,0,g);j0.scale.setScalar(.085*size);j1.scale.setScalar(.054*size);return{j0,j1,u:r31Seg(g,.071*size,.065*size,2,r31Cloth,'arm-upper'),v:r31Seg(g,.046*size,.039*size,0,r31Skin,'arm-lower'),hand:r31Palm(g,size)}}
function r31ArmPose(a,A,B,C,t,rx=0,rz=0){a.j0.position.set(...A);a.j1.position.set(...B);r31Set(a.u,A,B);r31Set(a.v,B,C);a.hand.h.position.set(...C);a.hand.h.rotation.set(rx,0,rz);r31Curl(a.hand,t)}
function r31Rig(g,row=0){const p=new THREE.Group();g.add(p);const torso=r31Seg(p,.22,.135,2,r31Cloth,'adult-torso'),hip=r31Seg(p,.17,.12,3,r31Pants,'hips'),neck=r31Seg(p,.066,.059,0,r31Skin,'neck');const face=new THREE.Group();p.add(face);const H=head(row,face,0);scalp(row,face,H,.012);H.o.name='adult-head';const limbs=Array.from({length:4},(_,i)=>i<2?r31Arm(p,.83):{j0:ell(.105,.105,.10,0,0,0,r31Pants,p),j1:ell(.068,.075,.063,0,0,0,r31Pants,p),u:r31Seg(p,.087,.08,3,r31Pants,'thigh'),v:r31Seg(p,.062,.055,3,r31Pants,'shin'),foot:ell(.068,.043,.11,0,0,0,r31Dark,p)});return{p,torso,hip,neck,face,limbs}}
function r31Pose(r,P,C,H,L,t,y=0,z=0){const m=P.map((v,i)=>v+(C[i]-v)*.22);r31Set(r.hip,P,m);r31Set(r.torso,P.map((v,i)=>v+(C[i]-v)*.10),C);r31Set(r.neck,C,H);r.face.position.set(...H);r.face.rotation.set(.025*Math.sin(t),y,z);for(let i=0;i<4;i++){const [a,b,c]=L[i],q=r.limbs[i];if(i<2)r31ArmPose(q,a,b,c,t+i,Math.PI/2,i?.2:-.2);else{q.j0.position.set(...a);q.j1.position.set(...b);r31Set(q.u,a,b);r31Set(q.v,b,c);q.foot.position.set(...c)}}}
function r31Crawl(r,t,inv){let u=inv?1:-1,L=[];for(let i=0;i<4;i++){const arm=i<2,s=i%2?1:-1,k=Math.sin(t*3.5+(i%2?Math.PI:0)+(i>=2?1.8:0)),z=arm?.45:-.28;L.push([[s*(arm?.22:.13),0,arm?.34:-.12],[s*(arm?.39:.31),u*.15,z+.08*k],[s*(arm?.40:.34),u*(.28-.045*Math.max(0,k)),z+.19*k]])}r31Pose(r,[0,0,-.18],[0,-u*.045,.30],[0,-u*.085,.56],L,t,Math.sin(t*.65)*1.2,.23*Math.sin(t*.85))}
function r31Stand(r,t,b=0){r31Pose(r,[0,-.27,0],[b,.34,.035],[b+.12,.63,.10],[[[b-.18,.3,0],[b-.34,.03,.16],[b-.20,-.25,.24]],[[b+.18,.3,0],[b+.34,.01,.16],[b+.25,-.29,.24]],[[-.12,-.26,0],[-.18,-.58,.03],[-.19,-.91,.08]],[[.12,-.26,0],[.18,-.58,.03],[.19,-.91,.08]]],t,.3*Math.sin(t*.73),-.19-.22*Math.sin(t*.9))}
// 01 upside-down body enters the hall, 02 climbing silhouette fingers behind paper.
const r31Hall=r31Group('r31HallInverted',0,0,.25,hall),r31HallRig=r31Rig(r31Hall);r31HallRig.p.rotation.z=Math.PI;r31HallRig.p.scale.setScalar(.78);
r31Anim.r31HallInverted=t=>{r31HallRig.p.position.z=.12+.22*(.5+.5*Math.sin(t*.74));r31Stand(r31HallRig,t,.11*Math.sin(t*.8));};r31Audio.r31HallInverted=['hall-footsteps',.19];
const r31Shoji=r31Group('r31ShojiHands',0,1.28,.079,doors[1]),r31Sh=[r31Palm(r31Shoji,1.85),r31Palm(r31Shoji,1.55)];for(const a of r31Sh){a.h.traverse(o=>{if(o.isMesh)o.material=r31Dark});a.h.scale.z=.12;}
r31Anim.r31ShojiHands=t=>r31Sh.forEach((a,i)=>{a.h.position.set((i?1:-1)*(.24+.07*Math.sin(t*1.2+i)),.30-i*.62+.12*Math.sin(t*.68+i*2),0);a.h.rotation.z=(i?-.52:.32)+.17*Math.sin(t*.9+i);r31Curl(a,t+i)});r31Audio.r31ShojiHands=['paper-rustle',.18];
// 03 ceiling hanging sack changes its outline as if something inside it is turning.
const r31CeilingHands=r31Group('r31CeilingHands',1.45,2.69,-1.07),r31Hang=new THREE.Group();r31CeilingHands.add(r31Hang);
const r31HangDrape=r31Drape(r31Hang,1.07,.30,r31Wrap,true);r31HangDrape.position.y=-1.10;r31HangDrape.rotation.z=0;
const r31HangHead=ell(.14,.20,.135,0,-.30,0,r31Dark,r31Hang),r31HangBulge=mesh(familyUV(new THREE.SphereGeometry(1,28,18),1,2),r31Wrap,.06,-.72,.03,r31Hang);r31HangBulge.scale.set(.28,.41,.16);
const r31Knot=mesh(new THREE.TorusGeometry(.055,.025,12,24),r31Dark,0,-.03,0,r31Hang);
r31Anim.r31CeilingHands=t=>{r31Hang.rotation.z=.23*Math.sin(t*1.2);r31Hang.rotation.y=.72*Math.sin(t*.65);r31HangBulge.position.x=.16*Math.sin(t*1.8);r31HangBulge.scale.x=.28+.08*Math.sin(t*1.54);r31HangDrape.rotation.y=.20*Math.sin(t*.75)};r31Audio.r31CeilingHands=['wood-creak',.19];
const r31Floor=r31Group('r31FloorReach',1.72,.065,-.83),r31Gap=mesh(new THREE.ShapeGeometry(new THREE.Shape([[-.48,-.15],[-.30,-.12],[-.19,-.21],[.03,-.11],[.25,-.19],[.43,-.05],[.52,.09],[.27,.19],[.11,.14],[-.08,.27],[-.24,.15],[-.49,.21],[-.38,.04]].map(p=>new THREE.Vector2(...p)))),new THREE.MeshBasicMaterial({color:0x080708,side:THREE.DoubleSide}),0,.01,0,r31Floor);r31Gap.rotation.x=-Math.PI/2;r31Gap.name='r31-dark-opening';
const r31Rise=new THREE.Group();r31Floor.add(r31Rise);r31Rise.rotation.y=-1.4;const r31ShadowShape=new THREE.Shape();r31ShadowShape.moveTo(-.19,0);r31ShadowShape.lineTo(-.14,.60);r31ShadowShape.lineTo(-.20,.88);r31ShadowShape.lineTo(-.34,.47);r31ShadowShape.lineTo(-.40,.48);r31ShadowShape.lineTo(-.35,.93);r31ShadowShape.quadraticCurveTo(-.30,1.10,-.10,1.15);r31ShadowShape.quadraticCurveTo(-.16,1.39,0,1.46);r31ShadowShape.quadraticCurveTo(.16,1.45,.11,1.15);r31ShadowShape.quadraticCurveTo(.31,1.10,.35,.93);r31ShadowShape.lineTo(.40,.48);r31ShadowShape.lineTo(.34,.47);r31ShadowShape.lineTo(.20,.88);r31ShadowShape.lineTo(.14,.60);r31ShadowShape.lineTo(.19,0);r31ShadowShape.lineTo(.06,0);r31ShadowShape.lineTo(0,.50);r31ShadowShape.lineTo(-.06,0);r31ShadowShape.closePath();const r31RiseBody=mesh(new THREE.ExtrudeGeometry(r31ShadowShape,{depth:.09,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.035,bevelThickness:.04}),r31Dark,0,0,0,r31Rise);
r31Anim.r31FloorReach=t=>{r31Rise.scale.y=.58+.40*(.5+.5*Math.sin(t*.66));r31Rise.rotation.z=.06*Math.sin(t*.8);r31Rise.rotation.y=-1.4+.22*Math.sin(t*.43)};r31Audio.r31FloorReach=['tatami-shift',.20];
// 05 rear long-neck/shoulders with unique unused R29 original elder face, not same gallery portrait.
const r31RearNeck=r31Group('r31RearNeck',2.12,.87,1.92),r31RN=new THREE.Group();r31RearNeck.add(r31RN);r31RN.rotation.y=-2.30;
const r31NTorso=r31Seg(r31RN,.24,.15,2,r31Cloth,'broad-shoulders'),r31NNeck=r31Seg(r31RN,.075,.065,2,r31Wrap,'unnatural-long-neck');
const r31Gown=r31Drape(r31RN,.87,.37,r31Wrap,true);r31Gown.position.y=-.87;const r31ElderTex=new THREE.TextureLoader().load('./r31-faces/elder.webp');r31ElderTex.colorSpace=THREE.SRGBColorSpace;
const r31Elder=r29Face(r31RN,'elder-adult-head',r31ElderTex,.49,.64,0,0,.10,.12);r31Elder.name='elder-adult-head';const r31NShoulders=[r31Seg(r31RN,.115,.105,2,r31Cloth,'left-shoulder'),r31Seg(r31RN,.115,.105,2,r31Cloth,'right-shoulder')];r31Set(r31NShoulders[0],[-.07,.03,0],[-.28,-.48,.03]);r31Set(r31NShoulders[1],[.07,.03,0],[.28,-.48,.03]);r31Elder.userData.pickMask={alpha:true};
r31Anim.r31RearNeck=t=>{const k=.55+.30*(.5+.5*Math.sin(t*.76)),x=.21*Math.sin(t*.78);r31Set(r31NTorso,[0,-.50,0],[0,.10,0]);r31Set(r31NNeck,[0,.03,0],[x,k,.045]);r31Elder.position.set(x,k+.24,.14);r31Elder.rotation.z=.23*Math.sin(t*.96);r31RN.rotation.y=-2.3+.18*Math.sin(t*.49)};r31Audio.r31RearNeck=['spirit-breath',.22];
// 06 thick strands of hair emerge from picture frame, sharply oscillating as a genuine 3D shape.
const r31Photo=r31Group('r31PhotoFingers',0,0,.13,familyPhoto),r31Hair=[];
const r31HairMat=familyMats[0][1].clone();r31HairMat.color.setHex(0x302b29);
for(let i=0;i<34;i++){const anchor=new THREE.Group();anchor.position.set((i%7-3)*.052,.21-Math.floor(i/7)*.06,.03+i*.004);r31Photo.add(anchor);const o=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({length:8},(_,k)=>new THREE.Vector3(Math.sin(k*.85+i)*.06,-k*.072,.07*k+.03*Math.sin(k+i)))),20,.004+(i%3)*.0025,6,false),r31HairMat,0,0,0,anchor);r31Hair.push(anchor)}
r31Anim.r31PhotoFingers=t=>r31Hair.forEach((a,i)=>{a.rotation.x=.40+.55*Math.sin(t*1.6+i*.42);a.rotation.z=.45*Math.sin(t*1.05+i*.75);a.scale.setScalar(1+.18*Math.sin(t*.7+i))});r31Audio.r31PhotoFingers=['frame-rattle',.20];
// 07 impossible ceiling cavity; large head/back silhouette lowers from the exposed hole.
const r31Ceil=r31Group('r31CeilingCrawler',.37,3.115,-.83);const r31Hole=mesh(new THREE.CircleGeometry(.56,64),new THREE.MeshBasicMaterial({color:0x020203,side:THREE.DoubleSide}),0,0,0,r31Ceil);r31Hole.rotation.x=Math.PI/2;
const r31HoleRim=mesh(new THREE.TorusGeometry(.56,.038,8,64),r31Dark,0,0,0,r31Ceil);r31HoleRim.rotation.x=Math.PI/2;
const r31CeilMass=new THREE.Group();r31Ceil.add(r31CeilMass);const r31CeilHead=new THREE.Group();r31CeilMass.add(r31CeilHead);const r31CeilBack=head(0,r31CeilHead,0);scalp(0,r31CeilHead,r31CeilBack,.012);r31CeilHead.scale.setScalar(2.3);r31CeilHead.rotation.set(Math.PI/2,0,.6);const r31CeilShoulders=r31Drape(r31CeilMass,.42,.39,r31Wrap,true);r31CeilShoulders.position.y=-.12;r31CeilShoulders.rotation.x=Math.PI;
r31Anim.r31CeilingCrawler=t=>{r31CeilMass.position.y=-.28-.22*(.5+.5*Math.sin(t*.62));r31CeilMass.rotation.y=.6*Math.sin(t*.46);r31CeilHead.rotation.z=.6+.5*Math.sin(t*.73)};r31Audio.r31CeilingCrawler=['wood-creak',.23];
// 08 rear wall becomes an impossible corridor of synchronized indistinct adult silhouettes.
const r31Rear=r31Group('r31RearCrawler',.45,1.23,2.39);r31Rear.rotation.y=Math.PI;
const r31Corridor=mesh(new THREE.PlaneGeometry(1.60,1.92),new THREE.MeshBasicMaterial({color:0x010203}),0,0,.015,r31Rear);
for(let j=0;j<6;j++){let k=1-j*.13;box(.075*k,1.92*k,.03,-.76*k,0,.04+j*.002,1,r31Rear);box(.075*k,1.92*k,.03,.76*k,0,.04+j*.002,1,r31Rear);box(1.56*k,.06*k,.03,0,.92*k,.04+j*.002,1,r31Rear)}
const r31RearFigures=[];for(let i=0;i<3;i++){const q=new THREE.Group();r31Rear.add(q);let o=mesh(new THREE.ExtrudeGeometry(r31ShadowShape,{depth:.035,bevelEnabled:false}),new THREE.MeshStandardMaterial({color:0x292729,roughness:.95}),0,-.73,0,q);q.position.set((i-1)*.42,-.06,.10+i*.02);r31RearFigures.push(q)}
r31Anim.r31RearCrawler=t=>r31RearFigures.forEach((q,i)=>{const x=.64+.30*(.5+.5*Math.sin(t*.84));q.scale.setScalar(x*(i===1?1:.91));q.position.x=(i-1)*(.42+.07*Math.sin(t*.84));q.position.y=-.06-.05*Math.sin(t*.84)});r31Audio.r31RearCrawler=['hall-footsteps',.24];
// 09 real wooden pillar opens like a splitting shell; three splintered wooden leaves breathe outward.
const r31Pillar=r31Group('r31PillarBend',0,0,.13,centerPillar),r31BlackSlit=box(.25,1.32,.06,0,.05,.04,r31Dark,r31Pillar),r31Slats=[];
for(let i=0;i<3;i++){let q=new THREE.Group();r31Pillar.add(q);q.position.set((i-1)*.1,-.63,.08);let strip=box(.085,1.38,.075,0,.69,0,1,q);strip.name='r31-splinter-'+i;let tip=mesh(new THREE.ConeGeometry(.05,.20,5),mapped(1),0,1.46,0,q);r31Slats.push(q)}
r31Anim.r31PillarBend=t=>r31Slats.forEach((q,i)=>{const k=.40+.35*Math.sin(t*.91+i*.65);q.rotation.x=-k;q.rotation.z=(i-1)*k*.55;q.rotation.y=(i-1)*k*.28});r31Audio.r31PillarBend=['wood-creak',.23];

const r31Kotatsu=r31Group('r31KotatsuArms',.95,.06,-.27,kotatsu),r31Mound=new THREE.Group();r31Kotatsu.add(r31Mound);r31Mound.rotation.y=Math.PI/2;const r31Blanket=mesh(new THREE.SphereGeometry(1,32,20),cottonPhoto,0,0,0,r31Mound);r31Blanket.scale.set(.26,.18,.39);r31Blanket.name='r31-moving-blanket';const r31UnderHead=new THREE.Group();r31UnderHead.position.set(0,.12,.43);r31Mound.add(r31UnderHead);const r31BackHair=head(0,r31UnderHead,0);scalp(0,r31UnderHead,r31BackHair,.012);r31UnderHead.rotation.set(-.28,0,0);const r31Nape=ell(.07,.09,.11,0,-.05,-.13,r31Skin,r31UnderHead);
r31Anim.r31KotatsuArms=t=>{r31Mound.position.set(.14+.12*Math.sin(t*.63),.04+.05*Math.sin(t*1.42),.25*Math.sin(t*.56));r31Mound.rotation.z=.30*Math.sin(t*.65);r31UnderHead.rotation.x=-.32+.20*Math.sin(t*1.43);r31UnderHead.position.y=.12+.05*Math.sin(t*1.21)};r31Audio.r31KotatsuArms=['fabric-rustle',.19];
const r31Defs=[
['r31h01','r31HallInverted','玄関から逆さの成人が身をねじりながら迫る','An upside-down adult twists forward from the entrance'],
['r31h02','r31ShojiHands','障子の裏を二つの黒い手が這い回る','Two dark hands crawl behind the shoji paper'],
['r31h03','r31CeilingHands','天井から何かが入った布の塊が吊られ、中でうごめく','A hanging cloth bundle writhes around something inside'],
['r31h04','r31FloorReach','畳の暗い裂け目から黒い人影が垂直にせり上がる','A black human shape rises upright from a split in the tatami'],
['r31h05','r31RearNeck','背後に首の異様に長い老女が現れ、ゆっくり伸びる','A long-necked elderly woman rises behind you'],
['r31h06','r31PhotoFingers','家族写真の縁から太い髪の束がうねり出る','Thick strands of hair writhe out around the family photograph'],
['r31h07','r31CeilingCrawler','天井に黒い穴が開き、大きな頭と肩がゆっくり降りる','A huge head and shoulders descend through a black ceiling opening'],
['r31h08','r31RearCrawler','背後の壁が闇の廊下に変わり、三つの人影が一斉に迫る','The rear wall becomes a dark hallway with three approaching silhouettes'],
['r31h09','r31PillarBend','木の柱が三つに割れて黒い裂け目が呼吸のように開閉する','The wooden pillar splits into three pieces and a black fissure breathes'],
['r31h10','r31KotatsuArms','こたつ布団の下に人の背中と頭が浮き上がって移動する','A human-shaped back and head move underneath the kotatsu blanket']];
function r31Animate(t){const list=atticOpen&&!atticNormal?[variants[atticIndex]]:!atticOpen&&['search','lighting'].includes(state.phase)?state.active:[];for(const v of list){const fx=v.transform.r31Fx;if(fx)r31Anim[fx]?.(t/1000)}}
// R32 independent physical horror extension. Reuses the game's original textured assets.
// Each target is a hidden group recorded by recordBase() before play; no mode/state changes.
const r32Defs=[
 ['r32h01','r32RearFold','背後の至近距離に折れ曲がった巨人が現れ、両腕をゆっくり伸ばしてくる','A gigantic adult folds forward right behind you and slowly reaches out both arms'],
 ['r32h02','r32WindowStairs','窓の外にあり得ない逆さ階段が連なり、奥から小さな影が上がってくる','Impossible upside-down stairs appear beyond the window; a small figure climbs from their depths'],
 ['r32h03','r32CupboardRibs','戸棚の正面が骨格のように何本にも裂けて呼吸している','The cupboard front splits into rib-like sections that move as if breathing'],
 ['r32h04','r32FloorArm','畳から巨大な成人の腕が何度も伸び、床を引っかく','A huge adult arm rises out of the tatami and repeatedly claws the floor'],
 ['r32h05','r32MirrorDouble','鏡の内側だけに等身大の部屋が現れ、奥の成人が異様に速く近づく','Only inside the mirror, a full room appears with an adult rapidly approaching through it'],
 ['r32h06','r32CeilingCrawlerLong','天井に長い多脚の怪異が張りつき、関節を震わせながら這い回る','A long many-legged creature crawls across the ceiling, its joints shuddering'],
 ['r32h07','r32PhoneSerpent','電話のコードが太く長く伸び、蛇のように身を起こしてうねる','The phone cord grows impossibly thick and long, rising and writhing like a snake'],
 ['r32h08','r32DoorSlats','壁の木枠が一枚ずつ奥から手前に折れ、向こうの暗闇が迫る','Wooden wall slats fold one by one toward the viewer as darkness pushes through'],
 ['r32h09','r32CabinetLevitate','床の戸棚が持ち上がり、空中で真横に倒れたまま振り子のように揺れる','A floor cabinet lifts, tilts sideways and swings in the air like a pendulum'],
 ['r32h10','r32WallEyes','壁が裂けていくつもの巨大な眼がこちらを見つめる','A crack opens in the wall and several huge eyes stare directly at you']
];
const r32FX={},r32Anim={},r32Audio={},r32Zones={
 r32RearFold:['rearGiantGhost','rearWallFace','r31RearNeck','r31RearCrawler','r20Stranger','r32DoorSlats'],
 r32WindowStairs:['window','wallSide','r32MirrorDouble'],
 r32CupboardRibs:['rearCupboard','rearRadio','r20Kokeshi','r32CabinetLevitate'],
 r32FloorArm:['tatamiLift','floorMark','r20FloorRoots','r20FloodPool','r20BlackCat','r31FloorReach','r31KotatsuArms'],
 r32MirrorDouble:['mirror','wallSide','r32WindowStairs'],
 r32CeilingCrawlerLong:['shade','ceilingLeak','ceilingInvertedFigure','r20CeilingTalismans','r31CeilingCrawler','r31CeilingHands'],
 r32PhoneSerpent:['phone','mirror','r32MirrorDouble'],
 r32DoorSlats:['wallBack','centerPillar','door0','door1','r31PillarBend','r32RearFold','r32WallEyes'],
 r32CabinetLevitate:['rearCupboard','rearRadio','r20Kokeshi','r32CupboardRibs'],
 r32WallEyes:['wallBack','rearWallFace','r31RearCrawler','r32DoorSlats']
};
const r32Dark=mat(0x141013,.96),r32Wet=mat(0x2b171c,.47),r32Bone=mat(0xa49b88,.71);
const r32Skin=r31Skin.clone();r32Skin.color.setHex(0xb6b4a8);
function r32Group(id,x,y,z,parent=scene){const root=new THREE.Group();root.name=id;root.position.set(x,y,z);parent.add(root);registered(id,root);const body=new THREE.Group();body.name=id+'-fx';body.visible=false;root.add(body);r32FX[id]=body;return body}
function r32Tube(g,points,r,m,segments=20){return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p))),segments,r,8,false),m,0,0,0,g)}
// Unique distorted skin retains original photographic UVs and actual volumetric geometry.
function r32DistortAdult(r,style){
 const m=r.face.getObjectByName('adult-head');const p=m.geometry.attributes.position;
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),front=smooth(.025,.105,z);const jaw=smooth(-.015,-.13,y);p.setXYZ(i,x*(1-.20*jaw)+.025*jaw*front,y*(1+.36*jaw),z+.025*jaw*front)}
 p.needsUpdate=true;m.geometry.computeVertexNormals();
 const old=m.material.onBeforeCompile;m.material.onBeforeCompile=shader=>{old(shader);shader.vertexShader='varying vec3 v32Adult;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nv32Adult=position;');shader.fragmentShader='varying vec3 v32Adult;\n'+shader.fragmentShader.replace('diffuseColor.rgb = mix(diffuseColor.rgb,facePhoto.rgb,vFaceBlend);',`diffuseColor.rgb = mix(diffuseColor.rgb,facePhoto.rgb,vFaceBlend);
 vec2 a=v32Adult.xy; float f=smoothstep(.032,.09,v32Adult.z);
 float pale=dot(diffuseColor.rgb,vec3(.299,.587,.114));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(pale*.58,pale*.77,pale*.79),.84);
 float eyeL=exp(-pow((a.x+.040)/.030,2.0)-pow((a.y-.038)/.023,2.0));
 float eyeR=exp(-pow((a.x-.040)/.030,2.0)-pow((a.y-.038)/.023,2.0));
 float hollow=exp(-pow((a.x-.011)/.038,2.0)-pow((a.y+.095)/.048,2.0));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.004,.002,.009),clamp((max(eyeL,eyeR)*1.38+hollow*1.32)*f,0.,.97));`)};m.material.customProgramCacheKey=()=>'r32-elder-distorted-photo-'+style;
 const darkSleeve=mat(0x4c4744,.96),skin=mat(0x686c66,.86);
 for(let arm of r.limbs.slice(0,2)){arm.j0.material=darkSleeve;arm.j1.material=darkSleeve;arm.u.o.material=darkSleeve;arm.v.o.material=darkSleeve;arm.hand.h.traverse(o=>{if(o.isMesh)o.material=skin})}
}

// 1: huge, full articulated adult crouches with the face close, against physical walls.
const r32Rear=r32Group('r32RearFold',1.98,.15,1.77),r32RearRig=r31Rig(r32Rear,0);
r32DistortAdult(r32RearRig,'rear');r32RearRig.p.rotation.y=-2.72;r32RearRig.p.scale.setScalar(1.22);const r32Cloak=r31Drape(r32RearRig.p,1.14,.42,r31Wrap,true);r32Cloak.position.set(0,.14,.01);r32RearRig.hip.o.visible=false;r32RearRig.torso.o.visible=false;for(let l of r32RearRig.limbs.slice(2)){l.j0.visible=false;l.j1.visible=false;l.u.o.visible=false;l.v.o.visible=false;l.foot.visible=false}
r32Anim.r32RearFold=t=>{let breath=Math.sin(t*1.5),reach=.21+.16*(.5+.5*Math.sin(t*.8));r31Pose(r32RearRig,[0,.53,-.18],[0,1.17,.02],[0,1.15,.29+reach],[[[-.21,1.15,.03],[-.48,.88,.27],[-.36,.54,.59+reach]],[[.21,1.15,.03],[.50,.84,.23],[.40,.58,.55+reach]],[[-.13,.50,-.15],[-.32,.26,.13],[-.23,.05,.40]],[[.13,.50,-.15],[.32,.28,.06],[.24,.04,.29]]],t,.11*Math.sin(t*.8),.11*Math.sin(t*.9));r32RearRig.face.rotation.x=.30+.23*Math.sin(t*.65);r32RearRig.face.rotation.z=.34+.24*Math.sin(t*.83);r32RearRig.p.rotation.z=.12*breath;r32RearRig.p.position.z=.05-.06*(1+breath);r32Cloak.rotation.x=.06*Math.sin(t*.9)};r32Audio.r32RearFold=['spirit-breath',.25];
// 2: miniature forced-perspective upside-down stairs behind the actual window mullions.
const r32Stairs=r32Group('r32WindowStairs',0,0,-.035,windowObj);
const r32StDark=new THREE.MeshBasicMaterial({color:0x03060a});
box(.82,.88,.025,0,0,.021,r32StDark,r32Stairs).name='window-impossible-black-depth';
const r32Steps=new THREE.Group();r32Stairs.add(r32Steps);r32Steps.position.set(0,.04,.051);
for(let i=0;i<8;i++){let f=1-i*.084,y=.36-i*.091,z=i*.016;box(.65*f,.047,.08,0,y,z,1,r32Steps);box(.65*f,.029,.065,0,y-.026,z+.049,8,r32Steps);for(let s of [-1,1])box(.026,.072,.065,s*.34*f,y+.039,z,1,r32Steps)}
const r32Tiny=r31Rig(r32Steps,0);r32Tiny.p.scale.setScalar(.15);r32Tiny.p.rotation.z=Math.PI;
r32Anim.r32WindowStairs=t=>{const f=.5+.5*Math.sin(t*.9);r31Stand(r32Tiny,t);r32Tiny.p.position.set(.04*Math.sin(t),-.25+.49*f,.15);r32Tiny.p.scale.setScalar(.20+.15*f);r32Steps.rotation.z=.025*Math.sin(t*.6)};r32Audio.r32WindowStairs=['hall-footsteps',.18];
// 3: cupboard breathes through curved, physical wood ribs, with a pitch-black backing.
const r32Rib=r32Group('r32CupboardRibs',0,.40,.28,rearCupboard);box(.91,.52,.045,0,0,.01,r32Dark,r32Rib);const r32Ribs=[];
for(let s of [-1,1])for(let i=0;i<6;i++){let a=new THREE.Group();r32Rib.add(a);a.position.set(0,.20-i*.077,.055);let pts=[[0,0,.0],[s*.11,-.018,.035],[s*.25,-.048,.085],[s*.41,-.055,.025]];r32Tube(a,pts,.029,mapped(8),24);r32Ribs.push({a,s,i})}
const r32RibVertical=box(.07,.48,.11,0,0,.055,1,r32Rib);
r32Anim.r32CupboardRibs=t=>{for(let {a,s,i} of r32Ribs){a.rotation.y=s*(.25+.40*Math.sin(t*1.8-i*.24));a.rotation.z=s*.10*Math.sin(t*1.8-i*.24);a.scale.x=.9+.14*Math.sin(t*1.8-i*.24)}r32RibVertical.scale.z=1+.3*Math.sin(t*1.8)};r32Audio.r32CupboardRibs=['wood-creak',.22];
// 4: articulated arm reaches from a dark floor seam. Its palm/fingers remain a real ray target.
const r32ArmG=r32Group('r32FloorArm',1.50,.035,-1.22),r32Arm=r31Arm(r32ArmG,2.4);
const r32ArmHole=ell(.31,.009,.23,0,.004,0,r32Dark,r32ArmG);const r32ArmBruise=mat(0x76685d,.83);r32Arm.hand.h.traverse(o=>{if(o.isMesh)o.material=r32ArmBruise});r32Arm.v.o.material=r32ArmBruise;for(let i=0;i<4;i++){let f=r32Arm.hand.f[i],n=ell(.012,.016,.004,0,.066,.013,r32Wet,f);n.name='r32-nail'}
r32Anim.r32FloorArm=t=>{let w=.5+.5*Math.sin(t*1.5),x=.35*Math.sin(t*.73);r31ArmPose(r32Arm,[0,.02,0],[x*.55,.46+.43*w,-.08],[x,.23+.52*w,.43+.30*w],t,Math.PI*.55,.35*Math.sin(t*.9));r32ArmHole.scale.x=.31+.05*w};r32Audio.r32FloorArm=['tatami-shift',.22];
// 5: a real forced-perspective room miniature fills the mirror but stays bounded by its frame.
const r32Mir=r32Group('r32MirrorDouble',0,0,.045,mirror),r32Mini=new THREE.Group();r32Mir.add(r32Mini);r32Mini.scale.set(2.20,2.20,1);box(.47,.69,.038,0,0,.002,1,r32Mini);
box(.445,.665,.025,0,0,0,r32Dark,r32Mini);
for(let i=0;i<5;i++){let k=1-i*.16,z=.016+i*.006;box(.028*k,.66*k,.022,-.212*k,0,z,1,r32Mini);box(.028*k,.66*k,.022,.212*k,0,z,1,r32Mini);box(.43*k,.025*k,.022,0,.317*k,z,1,r32Mini);box(.43*k,.025*k,.022,0,-.317*k,z,1,r32Mini)}
const r32MirrorRig=r31Rig(r32Mini,0);r32DistortAdult(r32MirrorRig,'mirror');
r32Anim.r32MirrorDouble=t=>{let q=Math.pow(.5+.5*Math.sin(t*1.15),3);r31Stand(r32MirrorRig,t);r32MirrorRig.p.position.set(.07*Math.sin(t*.7),-.04+.11*q,.06+.04*q);r32MirrorRig.p.scale.setScalar(.14+.19*q);r32MirrorRig.p.rotation.y=.15*Math.sin(t*.5);r32MirrorRig.face.rotation.z=.50*Math.sin(t*.9)};r32Audio.r32MirrorDouble=['hall-footsteps',.21];
// 6: actual 3D body sections and articulated multiple legs, ceiling traversal with contact shadows.
const r32Cent=r32Group('r32CeilingCrawlerLong',-.35,3.035,.55),r32Segments=[];
const r32Chitin=new THREE.MeshStandardMaterial({color:0x302a20,map:atlas,roughness:.59});const r32LegMat=mat(0x322526,.59);
for(let i=0;i<10;i++){const q=new THREE.Group();r32Cent.add(q);const shell=mesh(uv(new THREE.SphereGeometry(1,20,12),8),r32Chitin,0,0,0,q);shell.scale.set(.137,.07,.18);const legs=[];for(let s of [-1,1]){const h=new THREE.Group();q.add(h);r32Tube(h,[[s*.10,0,0],[s*.19,-.19,.07],[s*.31,-.11,.12],[s*.37,.015,.18]],.024,r32LegMat,17);legs.push({h,s})}r32Segments.push({q,legs})}
const r32Antennae=new THREE.Group();r32Segments[0].q.add(r32Antennae);for(let s of [-1,1])r32Tube(r32Antennae,[[s*.06,-.02,-.1],[s*.20,-.16,-.25],[s*.32,-.23,-.37]],.013,r32LegMat);
r32Anim.r32CeilingCrawlerLong=t=>{for(let i=0;i<10;i++){const {q,legs}=r32Segments[i],w=t*1.2-i*.46;q.position.set(.48*Math.sin(t*.55)+.24*Math.sin(w),-.08-.08*(1+Math.sin(w)),.26-i*.196+.43*Math.sin(t*.43));q.rotation.y=.36*Math.cos(w);for(let {h,s} of legs)h.rotation.z=s*.44*Math.sin(t*6-i*.7)}};r32Audio.r32CeilingCrawlerLong=['wood-creak',.21];
// 7: the coiled cable physically lifts in linked segments without regenerating geometry.
const r32CordG=r32Group('r32PhoneSerpent',0,0,.10,phone),r32Cable=[];const r32CableMat=mat(0x2c2220,.56);
for(let i=0;i<38;i++){let n=ell(.039,.039,.052,0,0,0,r32CableMat,r32CordG);n.name='r32-overgrown-phone-cord';r32Cable.push(n)}
const r32CordTip=ell(.068,.052,.08,0,0,0,r32Dark,r32CordG);
r32Anim.r32PhoneSerpent=t=>{for(let i=0;i<r32Cable.length;i++){const f=i/(r32Cable.length-1),u=f*6.7+t*.9;r32Cable[i].position.set(-.05+f*.24+.32*f*Math.cos(u),.035+f*1.02,.13+f*.42+.32*f*Math.sin(u));r32Cable[i].scale.set(.072,.072,.072)}r32CordTip.position.copy(r32Cable.at(-1).position);r32CordTip.position.y+=.04};r32Audio.r32PhoneSerpent=['wood-knock',.17];
// 8: wall planks hinge individually inward from the dark reveal, with staggered rotation.
const r32SlatG=r32Group('r32DoorSlats',.09,1.31,-2.32);box(.80,1.82,.04,0,0,0,r32Dark,r32SlatG);const r32Slat=[];
for(let i=0;i<9;i++){let q=new THREE.Group();r32SlatG.add(q);q.position.set(0,.81-i*.202,.035);let p=box(.78,.194,.064,0,-.09,.025,1,q);p.name='r32-hinged-wall-plank';r32Slat.push(q)}
r32Anim.r32DoorSlats=t=>r32Slat.forEach((q,i)=>{q.rotation.x=-.20-1.13*(.5+.5*Math.sin(t*1.4-i*.36));q.position.z=.035+.12*(.5+.5*Math.sin(t*1.4-i*.36))});r32Audio.r32DoorSlats=['wood-creak',.24];
// 9: existing furnished wooden cabinet duplicated as a coherent volume, animated on a pivot.
// Keep baseline cupboard, radio and all old target identities untouched; explicitly restore visibility.
const r32Hutch=r32Group('r32CabinetLevitate',2.55,1.12,-.49),r32HutchModel=new THREE.Group();r32Hutch.add(r32HutchModel);r32HutchModel.rotation.y=-Math.PI/2;
for(const ch of rearCupboard.children){if(ch===r32FX.r32CupboardRibs?.parent||ch===rearRadio)continue;const cp=ch.clone(true);cp.traverse(o=>{delete o.userData.target;o.name='r32-floating-cabinet-'+o.name});r32HutchModel.add(cp)}
r32HutchModel.position.y=-.39;
r32Anim.r32CabinetLevitate=t=>{r32HutchModel.rotation.z=1.10+.27*Math.sin(t*1.25);r32HutchModel.rotation.x=.14*Math.sin(t*.9);r32Hutch.position.y=.07*Math.sin(t*1.25);rearCupboard.visible=false};r32Audio.r32CabinetLevitate=['room-rumble',.22];
// 10: individually sculpted eyeballs with layered iris, pupil, lids and vein ridges. No flat card.
const r32EyesG=r32Group('r32WallEyes',1.6,1.95,-2.32),r32Eyes=[];
const r32EyeWhite=mat(0xc4afa0,.30),r32EyeIris=mat(0x754035,.34),r32Pupil=mat(0x09090a,.24),r32Lid=mat(0x5b2529,.68),r32Vein=mat(0x632528,.71);
for(let j=0;j<4;j++)for(let i=0;i<5;i++){const q=new THREE.Group();r32EyesG.add(q);let k=.75+.35*Math.sin(i*13+j*5);q.position.set((i-2)*.30,(j-1.5)*.29,.02);q.scale.setScalar(k*1.28);const orb=ell(.109,.097,.064,0,0,0,r32EyeWhite,q);let iris=new THREE.Group();q.add(iris);iris.position.z=.045;ell(.045,.051,.025,0,0,0,r32EyeIris,iris);ell(.023,.029,.017,0,0,.021,r32Pupil,iris);ell(.009,.009,.008,-.013,.016,.032,new THREE.MeshBasicMaterial({color:0xe5e3d4}),iris);for(let s of [-1,1])r32Tube(q,[[-.10,0,.014],[-.06,s*.081,.032],[0,s*.098,.02],[.06,s*.081,.032],[.10,0,.014]],.014,r32Lid);for(let k2=0;k2<3;k2++){let a=k2*2.1+i+j;r32Tube(q,[[Math.cos(a)*.10,Math.sin(a)*.082,.022],[Math.cos(a+.14)*.08,Math.sin(a+.14)*.066,.049],[Math.cos(a-.10)*.063,Math.sin(a-.10)*.054,.055]],.0025,r32Vein,9)}r32Eyes.push({q,iris,k})}
r32Anim.r32WallEyes=t=>{let sync=Math.pow(.5+.5*Math.sin(t*.65),4);for(let i=0;i<r32Eyes.length;i++){let {q,iris,k}=r32Eyes[i];q.scale.setScalar(k*1.28*(.86+.23*Math.sin(t*1.7+i*.33)));iris.position.x=(1-sync)*.034*Math.sin(t*1.4+i*1.37);iris.position.y=(1-sync)*.024*Math.cos(t*1.6+i*.8);iris.rotation.y=(1-sync)*.38*Math.sin(t*1.4+i)}};r32Audio.r32WallEyes=['spirit-breath',.22];
function r32Animate(t){const list=atticOpen&&!atticNormal?[variants[atticIndex]]:!atticOpen&&['search','lighting'].includes(state.phase)?state.active:[];for(const v of list){const fx=v.transform.r32Fx;if(fx)r32Anim[fx]?.(t/1000)}}

const variants=[];function add(id,category,target,label,transform,kind='normal'){variants.push({id,category,target:target==='family2'?'family3':target,label,transform,kind})}
function move(x,y,z){return {position:[x,y,z]}}function rotate(x,y,z){return {rotation:[x,y,z]}}function scale(x,y,z){return {scale:[x,y,z]}}function tint(c){return {tint:c}}
for(let i=0;i<4;i++){add('family'+(i*4+1),'家族','family'+i,i===0?'父が体ごと真後ろを向いて座っている':'視線の向きが変わる',rotate(0,i===0?Math.PI:1.0,0));add('family'+(i*4+2),'家族','family'+i,'体が傾く',rotate(0,0,.43));add('family'+(i*4+3),'家族','family'+i,'背丈が変わる',scale(1,1.43,1),'gradual');if(i<3)add('family'+(i*4+4),'家族','family'+i,i===0?'父の口元が不自然に伸びる':'母の顔が静かに歪む',{faceMorph:i===0?1.62:1.32},i===0?'fatal':'normal')}
const tvVariants=[
 ['画面が赤い',{part:'screen',emissive:0xc22a16}],['画面が緑',{part:'screen',emissive:0x1ccf45}],['画面が紫',{part:'screen',emissive:0x8629df}],['画面が消光',{part:'screen',emissive:0x000000,screenColor:0x111111}],['画面が極端に白い',{part:'screen',emissive:0xffffff,screenColor:0xeeeeee}],['画面が縦長',{part:'screen',scale:[.55,1.35,1]}],['画面が横長',{part:'screen',scale:[1.3,.48,1]}],['画面が回転',{part:'screen',rotation:[0,0,.75]}],['アンテナが曲がる',{part:'ant',rotation:[0,0,1.1]}],['アンテナが伸びる',{part:'ant',scale:[1,2.2,1]}],['アンテナが傾いて移動',{part:'ant',position:[.45,.05,0],rotation:[0,0,-.8]}],['テレビに暗い祭壇と恐ろしい鬼面が映る',{screenPhoto:'darkAltar'}],['テレビ本体が消えて台だけが残る',{tvR18Shape:'vanishedTv'}],['テレビ本体が小さくなる',scale(.57,.57,.57)],['テレビに知らない顔が映る',{screenGhost:true}]];
tvVariants.forEach((v,i)=>add('tv'+(i+1),'テレビ','tv',v[0],v[1],i===14?'fatal':'normal'));
for(let i=0;i<4;i++){add('item'+(i*3+1),'家具小物','bowl'+i,'そばの器が浮く',move(0,.31,0));add('item'+(i*3+2),'家具小物','bowl'+i,'そばの器が巨大化',scale(1.65,1.65,1.65));add('item'+(i*3+3),'家具小物','bowl'+i,i===0?'そばの器がひっくり返って伏せられている':'そばの器の色が変わる',i===0?rotate(Math.PI,0,0):tint(0x2796ce))}
add('item13','家具小物','clock','壁の時計が跡形もなく消える',{r18Item:'clock-missing'});add('item14','家具小物','kotatsu','こたつ全体が墨を塗ったように真っ黒になる',tint(0x0d0b0b));add('item15','家具小物','clock','時計の三本の針が高速でぐるぐる回る',{r18Item:'clock-spin'});
add('item16','家具小物','calendar','カレンダーの紙がひとりで何度も反り返る',{r18Item:'calendar-flap'});
add('item17','家具小物','bowl2','年越しそばが器から完全に消える',{r18Item:'empty-bowl'});
add('item18','家具小物','cup','湯呑から黒い茶が巨大な柱となって天井へ逆流する',{r18Item:'tea-upstream'});
add('item19','家具小物','chopsticks','箸がひとりで器の中に直立する',{r18Item:'upright-chopsticks'});
add('item20','家具小物','familyPhoto','家族写真のガラスに放射状の亀裂が広がる',{r18Item:'cracked-photo'});
add('item21','家具小物','phone','固定電話のボタンが勝手に何度も動く',{r18Item:'phone-keys'});
add('item22','家具小物','r18Spoon','金属スプーンがひとりでねじれ、らせん状に変形する',{r18Item:'twisted-spoon'});
add('item23','家具小物','r18Writing','誰も触れていない鉛筆が白紙に黒い渦を描く',{r18Item:'self-writing'});
add('item24','家具小物','bowl1','海老天がそばから飛び出して尻尾を振り踊る',{r18Item:'dancing-shrimp'});
add('item25','家具小物','bowl0','そばの器から小さな鉢が何段も積み上がって揺れる',{r18Item:'bowl-tower'});
add('item26','家具小物','r19Daruma','達磨の腹が上下に裂け、ずらりと並んだ歯が開閉する',{r18Item:'daruma-jaw'});
add('item27','家具小物','r19Fan','閉じた扇子が開き、七本の骨が獣の爪のようにうごめく',{r18Item:'fan-claws'});
const roomVariants=[['door0','障子がずれる',move(.3,0,0)],['door1','障子が浮く',move(0,.45,0)],['door0','障子に血の手形が現れる',{decal:'bloodHand'}],['door1','障子が赤くなる',tint(0xcb4c4c)],['door0','障子が傾く',rotate(0,0,.23)],['door1','障子が細くなる',scale(.65,1,1)],['wallBack','壁に血の飛沫が現れる',{decal:'bloodSplash'}],['wallSide','壁の色が赤くなる',tint(0xc45c5c)],['wallBack','壁が奥へずれる',move(0,0,-.5)],['wallSide','壁が内側へ迫る',move(.45,0,0)],['shade','照明器具が巨大化',scale(1.7,1.7,1.7)],['shade','照明器具が低くなる',move(0,-.4,0)],['shade','照明が赤く灯り、部屋じゅうが真っ赤に染まる',{tint:0xff2a18,redLight:true}],['wallSide','壁に青い色が強まる',tint(0x366e99)],['wallBack','壁が歪んで傾く',rotate(.11,0,.07)]];
roomVariants.forEach((v,i)=>add('room'+(i+1),'部屋',v[0],v[1],v[2],i===13?'gradual':'normal'));
// Three provisional dialogue anomalies replace repeated tilt candidates, not additional count.
for(const [id,label,line,kind] of [
 ['family2','父があり得ない年を口にする',['父','今年は1983年だったな。ついさっきまでは平成だったのに。','Dad','This year was 1983, wasn’t it? Just a moment ago it was the Heisei era.'],'normal'],
 ['family6','母が存在しない思い出を話す',['母','今年は海に行かなかった。でも毎月、四人で海で泳いだでしょう。','Mum','We never went to the seaside this year. But we swam there together every month, remember?'],'gradual'],
 ['family14','弟が家族ではない人物と会話する',['弟','お姉ちゃん、そこに座っている知らない女の子は誰？ お母さんには見えないって。','Brother','Sis, who is that girl sitting there? Mum says she can’t see her.'],'fatal']
]){const v=variants.find(x=>x.id===id);v.label=label;v.transform={dialogue:line};v.kind=kind}
// Replace only duplicated/simple existing candidates with six distinct photo effects. IDs and total stay fixed.
for(const [id,label,transform,kind] of [
 ['tv3','テレビの暗い映り込みに知らない顔',{screenPhoto:'reflect'},'normal'],
 ['tv15','テレビに血走った黒い目の恐ろしい顔が現れる',{screenPhoto:'bloodshotFace'},'fatal'],
 ['room3','障子に生々しい血の手形',{decal:'photoBloodHand'},'normal'],
 ['room7','壁に血の滴が垂れる',{decal:'photoBloodWall'},'normal'],
 ['room4','障子の向こうに人の影が立つ',{decal:'photoShojiShadow'},'normal'],
 ['room8','柱の陰に髪の長い女性が現れる',{decal:'photoPillarWoman'},'fatal'],
 ['room14','壁から青白い顔が浮かび、段階ごとに巨大化する',{roomFx:'room14giantFace',roomAction:'wallFaceGrowth'},'gradual']
]){const v=variants.find(x=>x.id===id);v.label=label;v.transform=transform;v.kind=kind}
// Eight independent object-specific replacements of redundant tint/scale/float/antenna candidates.
// Stable IDs preserve saved discovery structure. Categories describe the ACTUAL current target.
for(const [id,category,target,label,transform,kind] of [
 ['tv2','テレビ','tv','ブラウン管の内側に押しつけた手',{screenPhoto:'hand'},'normal'],
 ['tv4','テレビ','tv','テレビの中だけ誰もいない同じ居間',{screenPhoto:'emptyRoom'},'normal'],
 ['tv10','家具小物','calendar','カレンダーの日付がすべて31日',{meshMap:'calendar31',meshName:'calendar-photo'},'normal'],
 ['tv11','家具小物','clock','時計の針が波打つ',{decal:'photoClockWave'},'normal'],
 ['item4','家具小物','bowl1','年越しそばが黒い髪の束に変わる',{meshMap:'noodleHair',meshName:'soba photo top'},'normal'],
 ['item6','家具小物','cup','湯呑がひとりで傾き、茶に知らない顔が映る',{meshMap:'teaFace',meshName:'cup-liquid',rotation:[0,0,-.85],position:[0,.09,0]},'normal'],
 ['item7','部屋','floorMark','濡れた素足の足跡が畳を横切る',{decal:'photoFootprints'},'normal'],
 ['item9','家具小物','kotatsu','こたつの下から両手が這い出す',{decal:'photoHandsKotatsu'},'normal'],
 ['room6','部屋','door0','障子の隙間から長い黒髪がはみ出る',{decal:'photoDoorHair'},'normal']
]){const v=variants.find(x=>x.id===id);Object.assign(v,{category,target,label,transform,kind})}
// R13: replace the independent auditor's twelve duplicate transform slots, stable ID/save structure.
for(const [id,category,target,label,transform,kind] of [
 ['family5','家族','family1','母の両目だけが黒く塗りつぶされる',{blackEyes:true},'normal'],
 ['family9','部屋','slit','暗い障子脇の隙間いっぱいに異様に大きな両目が覗く',{decal:'slitEyes'},'normal'],
 ['family13','部屋','hall','廊下の奥に遠い人影が立っている',{decal:'distantHallGhost'},'normal'],
 ['family7','家具小物','vacantCushion','誰もいない座布団が徐々に沈み込む',{cushionDent:true,decal:'cushionDentPhoto'},'gradual'],
 ['family11','家族','family3','弟の頭だけが徐々に後ろを向く',{headOnly:true},'gradual'],
 ['family15','部屋','window','夜の窓の外から顔が徐々に現れる',{decal:'outsideFace'},'gradual'],
 ['family12','家具小物','mirror','鏡の中だけに見知らぬ人の顔が映る',{decal:'mirrorGhost'},'normal'],
 ['item10','家具小物','phone','電話の受話器が勝手に垂れ下がる',{phoneHang:true},'normal'],
 ['item5','家具小物','chopsticks','箸に太い黒髪の束が絡み、垂れ下がる',{decal:'chopHair',r18Item:'chop-hair'},'normal'],
 ['item8','家具小物','familyPhoto','家族写真の一人の顔だけ白く消える',{decal:'photoFaceMissing'},'normal'],
 ['item11','家具小物','familyPhoto','家族写真の背後に生々しい知らない人影が写り込む',{decal:'photoExtraPerson'},'normal'],
 ['item12','部屋','door1','障子に何本もの血の手形が現れ、血が垂れる',{decal:'wetShojiHands',r18Item:'blood-hands'},'normal']
]){Object.assign(variants.find(v=>v.id===id),{category,target,label,transform,kind})}
const firstTv=variants.find(v=>v.id==='tv1');firstTv.transform={part:'screen',emissive:0xd52c23,screenColor:0xffaaa0,emissiveIntensity:2.35};
if(targets.has('rattleDoor'))add('room16','部屋','rattleDoor','玄関とは別のドアのノブがガチャガチャと勝手に揺れる',{knobRattle:true},'normal');

variants.find(v=>v.id==='family14').transform.faceMorph=1.85;
add("family16",'家族',"family0","父の頭が異常に巨大化し目の前へ迫る",{familySpecial:"floatingHead"},'normal');
add("family17",'家族',"family1","母の隣にもう一つの頭が生える",{familySpecial:"secondHead"},'normal');
add("family18",'家族',"family3","弟の顔から目鼻口が消える",{familySpecial:"blankFace"},'normal');
add("family19",'家族',"family0","父の両手だけが消失する",{familySpecial:"missingHands"},'normal');
add("family20",'家族',"family1","母の指が一本ずつ異常に長くなる",{familySpecial:"longFingers"},'normal');
add("family21",'家族',"family3","弟の頭が上下逆さまになる",{familySpecial:"upsideHead"},'normal');
add("family22",'家族',"family0","父の胸元から三本目の腕が伸び激しく振り回される",{familySpecial:"thirdArm"},'normal');
add("family23",'家族',"family1","母が年越しそばの鉢を逆さにかぶっている",{familySpecial:"bowlHat"},'normal');
add("family24",'家族',"family3","弟に巨大なカールひげが生える",{familySpecial:"moustache"},'normal');
add("family25",'家族',"family0","父が顔より大きな丸メガネをかけている",{familySpecial:"giantGlasses"},'normal');
// R18 TV replacements retain existing IDs and catalogue positions, and add ten distinct types at the end.
const tvR18Data=[
 ['tv5','テレビの人物の目が真っ黒になり口元から血が垂れる',{screenPhoto:'blackEyesBlood'},'normal','A TV figure has pitch-black eyes and blood trickles from its mouth'],
 ['tv7','テレビの暗い廊下で人影がこちらへ迫る',{screenPhoto:'hallChasing'},'normal','A figure approaches through a dark corridor inside the TV'],
 ['tv8','テレビのニュース席に顔のない司会者が座る',{screenPhoto:'facelessAnchor'},'normal','A faceless anchor sits at the news desk inside the TV'],
 ['tv9','アンテナが長く伸びて何重にも巻く',{tvR18Shape:'coilAntenna'},'normal','The antenna stretches into a towering spiral'],
 ['tv14','テレビのガラスから黒い目の顔が立体で飛び出す',{tvR18Shape:'emergingMask'},'normal','A black-eyed face protrudes physically through the CRT glass'],
 ['tv16','テレビいっぱいに巨大な片目が現れる',{screenPhoto:'watchingEye'},'normal','An enormous watching eye fills the television'],
 ['tv17','深夜の誰もいない公園でブランコが宙に止まる',{screenPhoto:'swingNight'},'normal','A swing hangs unnaturally in a deserted night playground on TV'],
 ['tv18','テレビの食卓に知らない人物が一人座っている',{screenPhoto:'extraDinner'},'normal','An unknown person is seated at a dinner table inside the TV'],
 ['tv19','画面のガラス全体に放射状のひびが広がる',{tvR18Shape:'crackedGlass'},'normal','Radiating cracks spread across the CRT glass'],
 ['tv20','テレビの下へ黒い液体が垂れ溜まる',{tvR18Shape:'blackOil'},'normal','Black liquid runs down the television and pools beneath it'],
 ['tv21','テレビの下から絡んだ線束が這い出す',{tvR18Shape:'cableTangle'},'normal','A tangled cable bundle crawls out of the television'],
 ['tv22','映像はそのままなのにブラウン管ガラスだけが大きく膨らむ',{tvR18Shape:'glassBulge'},'normal','The CRT glass physically bulges while its picture stays normal'],
 ['tv23','テレビがミカン箱になり中からミカンがあふれる',{tvR18Shape:'mikanCrate'},'normal','The television turns into a crate overflowing with mandarins'],
 ['tv24','テレビの上に別の小さなテレビが乗っている',{tvR18Shape:'stackedTv'},'normal','A second smaller television sits on top of the first'],
 ['tv25','テレビにズボンの脚が生えスリッパを履いている',{tvR18Shape:'slipperLegs'},'normal','The television grows trouser legs and wears slippers']
];for(const [id,label,transform,kind] of tvR18Data){const old=variants.find(v=>v.id===id);if(old)Object.assign(old,{label,transform,kind});else add(id,'テレビ','tv',label,transform,kind)}

// R18 room-only reviewed revisions. Removed room1 by owner request; migration handled by product integrator.
variants.splice(variants.findIndex(v=>v.id==='room1'),1);
for(const [id,label,transform] of [
 ['room3','障子に大きな血の手形が何枚も現れ、滴る',{decal:'photoBloodHand',roomFx:'room3hands'}],
 ['room4','障子の向こうに背の高い心霊の影が立つ',{roomFx:'room4shadow'}],
 ['room6','障子の隙間から大量の長い黒髪が揺れながら出る',{roomFx:'room6hair'}],
 ['room7','壁に大きな血の飛沫が広がり、滴り落ちる',{decal:'photoBloodWall',roomFx:'room7blood'}],
 ['room9','背後の壁が大きく奥へ移動する',move(0,0,-1.10)],
 ['room10','側面の壁が座卓の方向へ迫る',move(.92,0,0)],
 ['room12','照明器具が頭上まで垂れ下がる',move(0,-1.05,0)],
 ['room15','背面の壁が大きく歪んで傾く',rotate(.26,0,.25)]
]){Object.assign(variants.find(v=>v.id===id),{label,transform})}
Object.assign(variants.find(v=>v.id==='room5'),{target:'rattleDoor',label:'古い木の扉の全面が不自然な血赤に染まる',transform:{roomAction:'redDoorPaint'},kind:'normal'});
for(const [id,target,label,transform,kind] of [
 ['room17','hall','玄関奥の扉が誰もいないのに開く',{roomAction:'genkanOpen'},'normal'],
 ['room18','window','窓ガラスに放射状の細かな亀裂が走る',{roomFx:'room18crack'},'normal'],
 ['room19','shade','蛍光灯の片側が消え、不規則に明滅する',{roomFx:'room19tube',roomAction:'lampFail'},'normal'],
 ['room20','door1','障子紙が大きく裂け、暗い穴がのぞく',{roomFx:'room20tear'},'normal'],
 ['room21','tatamiLift','畳が空中へ浮き、床に真っ黒な奈落が開く',{roomAction:'tatamiLift'},'normal'],
 ['room22','rearGiantGhost','振り返ると天井近くまで届く巨大な長髪の心霊がいる',{roomFx:'room22giant'},'normal'],
 ['room23','ceilingLeak','天井から黒い雫が落ち続ける',{roomFx:'room23leak'},'gradual'],
 ['room24','rearRadio','ラジカセが勝手に点き、針が走って雑音が鳴る',{roomFx:'room24radio'},'normal'],
 ['room25','hallShoes','玄関の履物が二足そろって逆立ちして行進する',{roomAction:'shoeWalk'},'normal'],
 ['room26','centerPillar','まっすぐな木の柱が巨大なプレッツェルみたいな結び目になる',{roomFx:'room26knot',roomAction:'pillarKnot'},'normal'],
 ['room27','ceilingInvertedFigure','天井に逆さまに張り付いた成人の心霊がこちらを凝視する',{roomFx:'room27inverted'},'normal'],
 ['room28','rattleDoor','古い木の扉が重い鉄鎖と南京錠に封じられる',{roomFx:'room28doorchains'},'normal']
])add(id,'部屋',target,label,transform,kind);
add('family26','家族','family0','父の全身が激しくプルプル震え続ける',{familySpecial:'bodyShake'},'normal');
add('family27','家族','family3','弟の頭とお尻が上下逆になり全身が逆さまになる',{familySpecial:'bodyFlip'},'normal');
Object.assign(variants.find(v=>v.id==='family10'),{target:'family1',label:'母が机の上に乗ってくるくる回っている',transform:{familySpecial:'tableSpin'},kind:'normal'});
Object.assign(variants.find(v=>v.id==='family11'),{label:'弟の顔だけが横方向へぐるぐる回り続ける',transform:{familySpecial:'headSpin'}});
Object.assign(variants.find(v=>v.id==='family3'),{target:'family0',label:'父が逆さのまま天井に張り付いている',transform:{familySpecial:'ceilingFather'},kind:'normal'});
// R19 TV additions; append only, keeping every existing catalogue ID/position.
const tvR19Data=[
 ['tv26','テレビの上から巨大な蜘蛛が八本の脚を広げる',{tvR18Shape:'giantSpider'},'normal','A giant spider spreads eight legs over the television'],
 ['tv27','テレビの画面が鋭い歯の並ぶ巨大な口に変わる',{tvR18Shape:'crtMouth'},'normal','The television screen turns into an enormous mouth lined with sharp teeth']
];for(const [id,label,transform,kind] of tvR19Data)add(id,'テレビ','tv',label,transform,kind);

variants.find(v=>v.id==='room14').target='rearWallFace';
Object.assign(variants.find(v=>v.id==="tv1"),{category:"家族",target:"family0",label:"父の両足がこたつの上へ異様に持ち上がる",transform:{r20Family:"legsRaised"},kind:'normal'});
Object.assign(variants.find(v=>v.id==="tv2"),{category:"部屋",target:"r20PaperFigure",label:"小さな折り紙人形が等身大に広がり黒い目で見つめる",transform:{r20Family:"paperGiant"},kind:'normal'});
Object.assign(variants.find(v=>v.id==="tv3"),{category:"家族",target:"family1",label:"母は座ったまま頭だけが跡形もなく消える",transform:{r20Family:"headGone"},kind:'normal'});
Object.assign(variants.find(v=>v.id==="tv4"),{category:"家族",target:"family3",label:"弟の頭が無貌になり顔が胸元に現れる",transform:{r20Family:"chestFace"},kind:'normal'});
Object.assign(variants.find(v=>v.id==="tv5"),{category:"家族",target:"family0",label:"父の目が真っ黒になり口の両端から血が垂れる",transform:{r20Family:"fatherBloodEyes"},kind:'normal'});
Object.assign(variants.find(v=>v.id==="tv6"),{category:"家族",target:"family1",label:"母の背後に同じ姿の黒い影が現れる",transform:{r20Family:"motherShadow"},kind:'normal'});
// Preserve ID/index and comic/terrifying distinction while relocating from television.
for(const [id,target,label,key] of [
 ['tv23','kotatsu','こたつの上でミカンがあり得ない山積みになる','mikanKotatsu'],
 ['tv25','rearRadio','ラジカセからズボンの脚とスリッパが生えている','radioLegs'],
 ['tv26','centerPillar','巨大な毛蜘蛛が八本の脚で木の柱にしがみつく','pillarSpider'],
 ['tv27','vacantCushion','座布団の中央に巨大な牙の口が開く','cushionMaw']
])Object.assign(variants.find(v=>v.id===id),{category:target==='centerPillar'?'部屋':'家具小物',target,label,transform:{r20TvRelocated:key},kind:'normal'});
// R20 owner-directed non-TV reassignment; ID/order preserved for coordinated save migration.
const r20NonTv=[
 ['tv7','家族','r20Stranger','見知らぬおじさんが部屋の中に無言で立っている',{roomFx:'stranger'},'normal','An unknown middle-aged man stands silently in the room'],
 ['tv8','部屋','r20BlackCat','不気味な黒猫が畳に立ってこちらをじっと見ている',{roomFx:'black-cat'},'normal','An uncanny black cat stands on the tatami and stares at you'],
 ['tv9','部屋','r20CeilingTalismans','天井から大量の古い札が垂れ下がって不自然に揺れる',{roomFx:'r20talismans'},'normal','Many old paper charms hang from the ceiling and sway unnaturally'],
 ['tv12','部屋','r20Casket','黒い蛾が飛び出す古い木箱が床に現れる',{roomFx:'r20casket'},'normal','An old wooden box appears on the floor and releases black moths'],
 ['tv15','部屋','window','巨大な黒いカラスが窓枠に止まり翼を広げる',{roomFx:'r20crow'},'normal','A giant black crow perches on the window and spreads its wings'],
 ['tv16','部屋','r20FloorRoots','畳から太い木の根が何本も生え、部屋を侵食する',{roomFx:'r20roots'},'normal','Thick tree roots erupt from the tatami and invade the room'],
 ['room10','部屋','r20FloodPool','乾いた畳に大きな青黒い水たまりが突然広がり波紋が揺れる',{roomFx:'r20pool'},'normal','A large dark-blue pool suddenly spreads over the dry tatami and ripples'],
 ['room17','部屋','hall','玄関奥の扉がひとりでに素早く開いたり閉じたりを繰り返す',{roomAction:'genkanOpen'},'normal','The entryway door rapidly opens and closes by itself, over and over'],
 ['room25','部屋','hallShoes','二足のスリッパが部屋の中をぐるぐる飛び回る',{roomAction:'shoeWalk'},'normal','Both entryway slippers fly wildly around the room']
];for(const [id,category,target,label,transform,kind] of r20NonTv)Object.assign(variants.find(v=>v.id===id),{category,target,label,transform,kind});


// R20 six former television IDs reassigned in place, maintaining exact IDs and positions.
const r20ItemData=[["tv17","r20Fish","畳の上で突然魚が落ちてびちびち跳ね続ける","A fish falls onto the tatami and keeps flopping violently","fish-flop","soba-displace"],["tv18","familyPhoto","壁に掛かった家族写真が縦横2倍の大きさになる","The family photograph on the wall becomes twice as large in both dimensions","photo-double","frame-rattle"],["tv19","r19Daruma","達磨だけが元の大きさの約4分の1まで小さくなる","The daruma doll shrinks to about a quarter of its original size","daruma-shrink","wood-knock"],["tv20","r20Pot","急須がひとりで傾き、蓋が宙に浮いて回る","The teapot tilts by itself while its lid levitates and spins","kyusu-levitate","ceramic-clink"],["tv21","r20Rope","しめ縄がほどけ、四本の縄が生き物のようにうごめく","The sacred straw rope unravels, and four strands writhe like living things","shimenawa-unravel","fabric-rustle"],["tv22","r20Kokeshi","こけしの胴体と頭が五つに離れ、空中で別々に回る","The kokeshi doll separates into five floating pieces, each spinning independently","kokeshi-separated","wood-creak"]];
for(const [id,target,label,en,key] of r20ItemData)Object.assign(variants.find(v=>v.id===id),{category:"家具小物",target,label,transform:{r18Item:key},kind:"normal"});
// R29 stronger variants replace only three existing slots; IDs and ordering unchanged.
Object.assign(variants.find(v=>v.id==='family15'),{target:'window',label:'窓全体を塞ぐ巨大な青白い顔がこちらを追っている',transform:{roomFx:'r29WindowFace',roomAction:'r29Window'},kind:'gradual'});
Object.assign(variants.find(v=>v.id==='room2'),{target:'rattleDoor',label:'別の扉が激しく開閉し、異様に細長い人影がこちらへ迫る',transform:{roomFx:'r29DoorApproach',roomAction:'r29Door'},kind:'normal'});
Object.assign(variants.find(v=>v.id==='item8'),{target:'familyPhoto',label:'家族写真から血に染まった巨大な顔が立体で突き出て凝視する',transform:{roomFx:'r29PhotoFace'},kind:'normal'});
Object.assign(variants.find(v=>v.id==='room11'),{target:'shade',label:'部屋の照明がすべて消え、真っ暗なままになる',transform:{r29Global:'blackout'},kind:'normal'});
Object.assign(variants.find(v=>v.id==='room12'),{target:'shade',label:'部屋全体から色が消え、白黒映像のようになる',transform:{r29Global:'monochrome'},kind:'normal'});
const r18Order=[...['family','tv','item'].flatMap(p=>Array.from({length:15},(_,i)=>p+(i+1))),...Array.from({length:15},(_,i)=>'room'+(i+2)),...['family','tv','item'].flatMap(p=>Array.from({length:10},(_,i)=>p+(i+16))),...Array.from({length:10},(_,i)=>'room'+(i+17)),...['family','tv','item'].flatMap(p=>[p+'26',p+'27']), 'room27','room28'];
for(const [id,target,label] of r31Defs)add(id,'部屋',target,label,{r31Fx:target},'normal');for(const [id,target,label] of r32Defs)add(id,'部屋',target,label,{r32Fx:target},'normal');const r37HannyaTarget=group('r37Hannya',-2.18,1.55,.44);
const r37Hannya=r18Fx('r37hannya',r37HannyaTarget);
const r37HannyaTex=new THREE.TextureLoader().load('./r37/hannya.webp');r37HannyaTex.colorSpace=THREE.SRGBColorSpace;r37HannyaTex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
const r37Mask=new THREE.Group();r37Hannya.add(r37Mask);
{
 const w=.67,h=.77,g=new THREE.PlaneGeometry(w,h,48,56),a=g.attributes.position;
 for(let i=0;i<a.count;i++){const x=a.getX(i)/(w*.5),y=a.getY(i)/(h*.5);
 const shell=.103*Math.pow(Math.max(0,1-x*x*.86-y*y*.72),.7),nose=.062*Math.exp(-Math.pow(x/.16,2)-Math.pow((y+.16)/.28,2)),brow=.023*(Math.exp(-Math.pow((x-.35)/.23,2))+Math.exp(-Math.pow((x+.35)/.23,2)))*Math.exp(-Math.pow((y-.15)/.18,2));a.setZ(i,shell+nose+brow)}
 g.computeVertexNormals();const m=new THREE.MeshStandardMaterial({map:r37HannyaTex,bumpMap:r37HannyaTex,bumpScale:.004,roughness:.44,metalness:.08,alphaTest:.22,side:THREE.DoubleSide,emissiveMap:r37HannyaTex,emissive:0x766044,emissiveIntensity:.24});
 const face=mesh(g,m,0,0,0,r37Mask);face.name='r37-hannya-carved-front';face.userData.pickMask={alpha:true};
 ell(.238,.303,.075,0,-.05,-.036,mat(0x2d241b,.72),r37Mask);
 for(const side of [-1,1]){const horn=mesh(new THREE.ConeGeometry(.066,.30,18,5),new THREE.MeshStandardMaterial({color:0x98723c,roughness:.59,metalness:.13}),side*.233,.227,-.025,r37Mask);horn.rotation.z=-side*.37}
}
const r37Robe=mat(0x16141a,.84);ell(.31,.41,.18,0,-.51,-.07,r37Robe,r37Hannya);
ell(.10,.15,.085,0,-.30,-.035,mat(0x292326,.86),r37Hannya);
const r34Defs=[
 ['r34s01','家族','family0','父の片袖だけ赤茶色に変わる','Only one of Dad’s sleeves turns reddish brown',{r34Subtle:'sleeve'}],
 ['r34s02','家具小物','calendar','壁のカレンダーが少し斜めに掛かっている','The wall calendar hangs slightly crooked',rotate(0,0,.19)],
 ['r34s03','家具小物','bowl0','そばの器が中央へ大きくずれている','One soba bowl is shifted toward the centre',move(.30,0,.07)],
 ['r34s04','部屋','r37Hannya','般若がこちらをじっと見ている','A Hannya mask figure stares directly at you',{roomFx:'r37hannya'}],
 ['r34s05','部屋','hallShoes','玄関のスリッパが鮮やかな赤に変わっている','The entryway slippers turn bright red',{r34Subtle:'shoe'}]
];
const r35Defs=[
 ['r35s01','家族','family0','父の片目だけが赤く光っている','Only one of Dad’s eyes glows bright red',{r35Face:'redEye'}],
 ['r35s02','家族','family1','母が舌を出している','Mum is sticking out her tongue',{r35Face:'tongue'}],
 ['r35s03','家族','family3','弟の髪型が大きく突き出したリーゼントになっている','Brother has an exaggerated, projecting pompadour',{r35Face:'pomp'}],
 ['r35s04','家族','family1','母の片方の眉毛だけ白くなる','One of Mum’s eyebrows turns white',{r35Face:'eyebrow'}],
 ['r35s05','家族','family3','弟の片耳だけ大きくなっている','One of Brother’s ears becomes larger',{r35Face:'ear'}],
 ['r35s06','家族','family0','父の頬に赤い丸いあざが現れる','A round red mark appears on Dad’s cheek',{r35Face:'cheek'}],
 ['r35s07','家具小物','bowl1','一つのそばの器だけ青く変わる','One soba bowl turns blue',{r35Prop:'blueBowl'}],
 ['r35s08','家具小物','chopsticks','箸の片方だけ赤くなる','Only one chopstick turns red',{r35Prop:'redChopstick'}],
 ['r35s09','家具小物','r19Daruma','赤い達磨が金色になる','The red daruma turns gold',{r35Prop:'goldDaruma'}],
 ['r35s10','家具小物','familyPhoto','家族写真が上下逆さまになっている','The family photograph is upside down',{r35Prop:'photo'}]
];
for(const [id,category,target,ja,en,transform] of [...r34Defs,...r35Defs])add(id,category,target,ja,transform,'normal');
const r31Order=[...r18Order,...r31Defs.map(x=>x[0]),...r32Defs.map(x=>x[0]),...r34Defs.map(x=>x[0]),...r35Defs.map(x=>x[0])];variants.sort((a,b)=>r31Order.indexOf(a.id)-r31Order.indexOf(b.id));if(variants.length!==143||new Set(variants.map(v=>v.id)).size!==143||variants.some((v,i)=>v.id!==r31Order[i]||!targets.has(v.target)))throw Error('R31 anomaly catalogue contract');if(variants.filter(v=>v.target==='tv').map(v=>v.id).sort().join(',')!=='tv13,tv14,tv24')throw Error('R20 TV target contract');
const byId=new Map(variants.map(v=>[v.id,v]));
const anomalyEnglish={"family1": "Dad sits facing completely backwards", "family2": "Dad says the wrong year", "family3": "Dad’s height changes", "family4": "Dad’s mouth stretches unnaturally", "family5": "Mum’s eyes turn completely black", "family6": "Mum recalls an impossible memory", "family7": "The empty cushion sinks on its own", "family8": "Mum’s face silently distorts", "family9": "Eyes peer from the dark gap beside the shoji", "family10": "Brother’s body tilts", "family11": "Only Brother’s head turns backwards", "family12": "A figure appears only in the mirror", "family13": "A distant figure stands in the hallway", "family14": "Brother speaks to someone nobody else can see", "family15": "A face appears outside the window", "tv1": "The television screen turns red", "tv2": "A hand presses from inside the CRT", "tv3": "An unfamiliar face appears in the dark reflection", "tv4": "The television shows the same room with nobody inside", "tv5": "The television screen becomes extremely white", "tv6": "The television image stretches vertically", "tv7": "The television image stretches horizontally", "tv8": "The television image rotates", "tv9": "The antenna bends", "tv10": "Every date on the calendar becomes 31", "tv11": "The clock hands become wavy", "tv12": "The television tilts", "tv13": "The television floats", "tv14": "The television shrinks", "tv15": "An unfamiliar face appears in TV static", "item1": "A soba bowl floats", "item2": "A soba bowl grows enormous", "item3": "A soba bowl is turned upside down", "item4": "Soba turns into a mass of black hair", "item5": "Black hair tangles around the chopsticks", "item6": "The teacup tilts and an unfamiliar face appears in the tea", "item7": "Wet footprints cross the tatami", "item8": "One face vanishes from the family photograph", "item9": "Hands emerge from beneath the kotatsu", "item10": "The telephone receiver hangs by itself", "item11": "An unfamiliar shadow appears in the family photograph", "item12": "Several wet handprints appear on the shoji", "item13": "The teacup grows enormous", "item14": "The whole kotatsu turns ink black", "item15": "The clock hands jump to the wrong time", "room1": "The shoji slides out of position", "room2": "The shoji floats", "room3": "A bloody handprint appears on the shoji", "room4": "A figure stands behind the shoji", "room5": "The shoji tilts", "room6": "Long black hair protrudes from the shoji gap", "room7": "Blood drips appear on the wall", "room8": "A long-haired woman appears behind a pillar", "room9": "The back wall shifts away", "room10": "The side wall moves inward", "room11": "The ceiling light grows enormous", "room12": "The ceiling light moves lower", "room13": "The light glows red and floods the room in red", "room14": "A black-eyed face gradually emerges on the wall", "room15": "The back wall distorts and tilts"};
Object.assign(anomalyEnglish,{"item16": "The calendar page repeatedly curls back on its own", "item17": "The soba disappears completely from its bowl", "item18": "Black tea surges upward toward the ceiling in an enormous column", "item19": "The chopsticks stand upright in a bowl by themselves", "item20": "Radiating cracks appear in the family photo glass", "item21": "The telephone keys repeatedly move by themselves", "item22": "A metal spoon twists itself into a corkscrew", "item23": "An untouched pencil draws a dark spiral on blank paper", "item24": "A tempura shrimp jumps out of the soba and dances, wagging its tail", "item25": "A tower of little bowls rises from the soba bowl and wobbles", "item5": "Thick strands of black hair tangle and hang from the chopsticks", "item11": "A lifelike unfamiliar figure appears behind the family in the photograph", "item12": "Bloody handprints appear across the shoji and blood drips down", "item15": "All three clock hands spin rapidly"});
Object.assign(anomalyEnglish,{item13:'The wall clock vanishes without a trace',item26:'A daruma doll splits across its belly, opening and closing rows of teeth',item27:'The folded fan opens and its seven ribs writhe like claws'});
if(targets.has('rattleDoor'))anomalyEnglish.room16='The other door handle rattles by itself';

anomalyEnglish.family16="Dad’s enormous head looms into the room";
anomalyEnglish.family17="A second head appears beside Mum’s";
anomalyEnglish.family18="Brother’s eyes, nose and mouth disappear";
anomalyEnglish.family19="Dad’s hands disappear entirely";
anomalyEnglish.family20="Mum’s fingers become abnormally long";
anomalyEnglish.family21="Brother’s head turns upside down";
anomalyEnglish.family22="A third arm emerges from Dad’s chest and thrashes violently";
anomalyEnglish.family23="Mum wears a soba bowl upside down like a hat";
anomalyEnglish.family24="Brother sprouts an enormous curled moustache";
anomalyEnglish.family25="Dad wears round glasses wider than his face";
anomalyEnglish.family26='Dad’s entire body shakes violently';anomalyEnglish.family27='Brother’s whole body is upside down';anomalyEnglish.family10='Mum sits on the table and spins continuously';anomalyEnglish.family11='Brother’s face keeps spinning sideways';anomalyEnglish.family3='Dad is upside down on the ceiling';anomalyEnglish.family9='Enormous eyes fill the dark shoji gap';anomalyEnglish.family12='A stranger’s face appears only inside the mirror';
for(const [id,,,,english] of tvR18Data)anomalyEnglish[id]=english;
delete anomalyEnglish.room1;Object.assign(anomalyEnglish,{room3:'Large bloody handprints appear and drip down the shoji',room4:'A tall supernatural figure stands behind the shoji',room5:'The entire old wooden door turns an unnatural blood-red',room6:'A mass of long black hair sways out of the shoji gap',room7:'A large blood splatter spreads and drips down the wall',room9:'The back wall moves far away',room10:'The side wall pushes toward the kotatsu',room12:'The ceiling light drops to just above head height',room15:'The back wall tilts at an impossible angle',room17:'The empty entryway door swings open by itself',room18:'Fine radial cracks spread across the window glass',room19:'Half the fluorescent lamp dies and flickers irregularly',room20:'The shoji paper tears open into a dark hole',room21:'A tatami mat levitates, revealing a black abyss in the floor',room22:'A towering long-haired apparition stands right behind you',room23:'Dark droplets keep falling from the ceiling',room24:'The radio turns on, its needle races and static plays',room25:'Both entryway slippers stand on end and march together',room26:'The straight wooden pillar twists itself into a giant pretzel knot',room27:'An upside-down long-haired ghost hangs from the ceiling with its arms dangling',room28:'Heavy iron chains and a padlock seal the old wooden door'});
for(const [id,,,,english] of tvR19Data)anomalyEnglish[id]=english;
Object.assign(anomalyEnglish,{tv23:'An impossible mountain of mandarins appears on the kotatsu',tv25:'The radio sprouts trouser legs and slippers',tv26:'A giant hairy spider grips the wooden pillar with eight legs',tv27:'An enormous toothed mouth opens in the middle of the floor cushion'});


anomalyEnglish.tv13='The television completely disappears, leaving only the stand';anomalyEnglish.tv12='A terrifying ritual mask appears on a dark altar on TV';anomalyEnglish.tv15='A terrifying face with bloodshot black eyes appears on the television';
anomalyEnglish.room14='A pale face emerges from the rear wall and grows to fill it';
anomalyEnglish.tv1="Dad’s legs rise unnaturally above the kotatsu";
anomalyEnglish.tv2="A tiny folded paper figure expands to human size and stares";
anomalyEnglish.tv3="Mum’s entire head vanishes while she remains seated";
anomalyEnglish.tv4="Brother’s face vanishes from his head and appears on his chest";
anomalyEnglish.tv5="Dad’s eyes become pitch black and blood runs from both corners of his mouth";
anomalyEnglish.tv6="A black shadow with Mum’s exact shape appears behind her";
for(const [id,,,,,,english] of r20NonTv)anomalyEnglish[id]=english;
for(const [id,,,en] of r20ItemData)anomalyEnglish[id]=en;
Object.assign(anomalyEnglish,{family15:'A giant pale face fills the window and follows your gaze',room2:'The other door slams repeatedly and a terrifying elongated figure approaches you',item8:'An enormous blood-stained face protrudes physically from the family photograph and stares at you',room11:'The whole room stays almost pitch black when the lights go out',room12:'All color vanishes from the room, as if in an old monochrome film'});
for(const [id,target,ja,en] of [...r31Defs,...r32Defs])anomalyEnglish[id]=en;for(const [id,category,target,ja,en] of [...r34Defs,...r35Defs])anomalyEnglish[id]=en;
const firstRounds=[['tv1'],['item15','item1'],['family5','item13','room2']];
function mixSeed(x){x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return (x^(x>>>15))>>>0}
function newSeed(){return crypto.getRandomValues(new Uint32Array(1))[0]}
function orderedRound(n,seed){const r=mixSeed((seed^Math.imul(n,0x9e3779b9))>>>0);return variants.map((v,i)=>[mixSeed(r^Math.imul(i+1,0x45d9f3b)),v]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
const r31Zones={r31HallInverted:['hall','hallShoes','rattleDoor','rearGiantGhost','r20Stranger'],r31ShojiHands:['door0','door1','slit','wallBack'],r31CeilingHands:['shade','ceilingLeak','ceilingInvertedFigure','r20CeilingTalismans','r31CeilingCrawler'],r31FloorReach:['tatamiLift','floorMark','r20FloorRoots','r20FloodPool','r31RearCrawler'],r31RearNeck:['r31RearCrawler','rearGiantGhost','rearWallFace','r20Stranger'],r31PhotoFingers:['familyPhoto','mirror','wallSide'],r31CeilingCrawler:['shade','ceilingInvertedFigure','r20CeilingTalismans','ceilingLeak','r31CeilingHands'],r31RearCrawler:['rearGiantGhost','rearWallFace','r20Stranger','hallShoes','r31FloorReach','r31RearNeck'],r31PillarBend:['centerPillar','wallBack','rearGiantGhost','rearWallFace'],r31KotatsuArms:['kotatsu','bowl0','bowl1','bowl2','bowl3','r18Spoon','chopsticks','vacantCushion','family0','family1','family3']};
function compatiblePair(a,b){if([a,b].some(v=>v.target==='r37Hannya')&&[a,b].some(v=>['phone','wallSide','window','mirror','r37Hannya'].includes(v.target)&&v.target!=='r37Hannya'))return false;if(r32Zones[a.target]?.includes(b.target)||r32Zones[b.target]?.includes(a.target))return false;if(r31Zones[a.target]?.includes(b.target)||r31Zones[b.target]?.includes(a.target))return false;if(a.target===b.target||r29GlobalIds.has(a.id)||r29GlobalIds.has(b.id))return false;if([a,b].some(v=>v.id==='room2')&&[a,b].some(v=>['r20Stranger','rearGiantGhost','rearWallFace','ceilingInvertedFigure','hall','hallShoes'].includes(v.target)))return false;if([a,b].some(v=>v.id==='item8')&&[a,b].some(v=>['mirror','window','rearWallFace','rearGiantGhost'].includes(v.target)))return false;if([a,b].some(v=>v.id==='family19')&&[a,b].some(v=>v.id!=='family19'&&['bowl0','bowl2','kotatsu','cup','r18Spoon','chopsticks'].includes(v.target)))return false;if([a,b].some(v=>v.target==='r18Spoon')&&[a,b].some(v=>v.target!=='r18Spoon'&&['bowl0','bowl1','bowl2','bowl3','kotatsu'].includes(v.target)))return false;if([['familyPhoto','r19Fan'],['familyPhoto','mirror'],['r20Rope','door0'],['r20Rope','wallBack'],['r20Kokeshi','rearCupboard'],['r20Kokeshi','rearRadio'],['r20Fish','r20FloorRoots']].some(pair=>pair.includes(a.target)&&pair.includes(b.target)))return false;if([a,b].some(v=>v.target==='r20Pot')&&[a,b].some(v=>v.target!=='r20Pot'&&['cup','bowl0','bowl1','bowl2','bowl3','kotatsu','chopsticks'].includes(v.target)))return false;if([['r20Stranger','rearWallFace'],['r20Stranger','rearGiantGhost'],['r20Stranger','hallShoes'],['r20BlackCat','r20FloodPool'],['r20BlackCat','r20FloorRoots'],['r20CeilingTalismans','ceilingInvertedFigure'],['r20CeilingTalismans','shade'],['r20Casket','r20FloorRoots'],['r20FloorRoots','tatamiLift'],['r20FloodPool','floorMark']].some(pair=>pair.includes(a.target)&&pair.includes(b.target)))return false;if([a,b].some(v=>v.id==='tv1')&&[a,b].some(v=>v.id!=='tv1'&&['bowl0','bowl1','bowl2','bowl3','cup','chopsticks','kotatsu'].includes(v.target)))return false;if([['rearWallFace','rearGiantGhost'],['rearWallFace','ceilingInvertedFigure']].some(pair=>pair.includes(a.target)&&pair.includes(b.target)))return false;if([['ceilingInvertedFigure','shade'],['ceilingInvertedFigure','ceilingLeak']].some(pair=>pair.includes(a.target)&&pair.includes(b.target)))return false;if([a,b].some(v=>v.id==='family3')&&[a,b].some(v=>v.id==='room27'))return false;if([a,b].some(v=>v.id==='family10')&&[a,b].some(v=>v.id!=='family10'&&['bowl0','bowl1','bowl2','bowl3','cup','chopsticks','kotatsu','r18Spoon','r18Writing'].includes(v.target)))return false;if((a.transform.r18Item==='upright-chopsticks'&&b.target==='bowl2')||(b.transform.r18Item==='upright-chopsticks'&&a.target==='bowl2'))return false;if([['hall','hallShoes'],['rearCupboard','rearRadio']].some(pair=>pair.includes(a.target)&&pair.includes(b.target)))return false;const wallSideObjects=new Set(['familyPhoto','mirror','window','hall','phone','vacantCushion','slit','r18Writing','r19Fan','r20PaperFigure']);const backWallObjects=new Set(['clock','calendar','door0','door1','slit','tv','centerPillar','r19Daruma']);for(const [x,y] of [[a,b],[b,a]]){if(x.target==='wallSide'&&(x.transform.position||x.transform.rotation)&&wallSideObjects.has(y.target))return false;if(x.target==='wallBack'&&(x.transform.position||x.transform.rotation)&&backWallObjects.has(y.target))return false;if(x.target==='door0'&&x.transform.position&&['slit','door1'].includes(y.target))return false}return true}
function shuffleR18(a,seed){let q=a.slice(),r=seed>>>0;for(let i=q.length-1;i>0;i--){r=mixSeed(r+0x9e3779b9);const j=r%(i+1);[q[i],q[j]]=[q[j],q[i]]}return q}
// R22: no empty bells. The full plan covers all 108 types once before adding compatible repeats.
function buildR18Plan(seed){
 const counts=[];for(let b=0;b<9;b++)counts.push(...shuffleR18([1,1,1,1,1,1,2,2,2,2,3,3],seed^Math.imul(b+1,0x6d2b79f5)));
 const rounds=Array.from({length:108},()=>[]),pool=shuffleR18(variants,seed^0xa71d115b);
 const singleton=shuffleR18(counts.map((c,i)=>c===1?i:-1).filter(i=>i>=0),seed^0x27c019b5);
 for(const id of r29GlobalIds){const i=pool.findIndex(v=>v.id===id);if(i<0||!singleton.length)throw Error('R29 whole-room singleton allocation');rounds[singleton.pop()].push(pool.splice(i,1)[0])}
 for(let n=0;n<108;n++){if(rounds[n].length)continue;const i=pool.findIndex(v=>!(n<3&&v.kind==='fatal'));if(i<0)throw Error('R22 full coverage allocation exhausted');rounds[n].push(pool.splice(i,1)[0])}
 // R31: reserve every remaining new catalogue type in available compatible extra slots before repeats.
 for(const v of pool){const spots=shuffleR18(Array.from({length:108},(_,n)=>n),seed^mixSeed(variants.indexOf(v)+0x312a));const n=spots.find(n=>rounds[n].length<counts[n]&&!(n<3&&v.kind==='fatal')&&!r29GlobalIds.has(v.id)&&rounds[n].every(w=>compatiblePair(v,w)));if(n===undefined)throw Error('R31 full extra coverage exhausted');rounds[n].push(v)}
 for(let n=0;n<108;n++)for(let j=rounds[n].length;j<counts[n];j++){const nearby=new Set([...(rounds[n-1]||[]),...rounds[n],...(rounds[n+1]||[])].map(v=>v.id)),choice=shuffleR18(variants,seed^mixSeed((n+1)*0x4b1d+j)).find(v=>!nearby.has(v.id)&&!(n<3&&v.kind==='fatal')&&rounds[n].every(w=>compatiblePair(v,w)));if(!choice)throw Error('R22 full repeat allocation exhausted');rounds[n].push(choice)}
 const flat=rounds.flat();if(flat.length!==180||new Set(flat.map(v=>v.id)).size!==variants.length||rounds.some((r,n)=>r.length<1||r.length>3||(n<3&&r.some(v=>v.kind==='fatal'))||r.some(v=>(rounds[n-1]||[]).some(w=>w.id===v.id))))throw Error('R22 full schedule contract');return rounds
}
function buildShortPlan(seed){
 const counts=[];for(let b=0;b<3;b++)counts.push(...shuffleR18([1,1,1,1,2,2,2,3,3],seed^Math.imul(b+1,0x7e39a1b)));
 const rounds=Array.from({length:27},()=>[]),pool=shuffleR18(variants,seed^0x4e2b79f5);
 for(let n=0;n<27;n++)for(let j=0;j<counts[n];j++){const i=pool.findIndex(v=>(!r29GlobalIds.has(v.id)||counts[n]===1)&&!(n<3&&v.kind==='fatal')&&rounds[n].every(w=>compatiblePair(v,w)));if(i<0)throw Error('R22 short allocation exhausted');rounds[n].push(pool.splice(i,1)[0])}
 const flat=rounds.flat();if(rounds.length!==27||flat.length!==48||new Set(flat.map(v=>v.id)).size!==48||rounds.some((r,n)=>r.length<1||r.length>3||(n<3&&r.some(v=>v.kind==='fatal'))))throw Error('R22 short schedule contract');return rounds
}
function buildBlindRound(attempt,seed,seen=[]){
 const counts=shuffleR18([0,0,1,1,1,2,2,2],seed^mixSeed(Math.floor((attempt-1)/8)+0x3100));
 const count=counts[(attempt-1)%8];if(!count)return [];
 const pool=shuffleR18(variants,seed^mixSeed(attempt+0x31b1)),chosen=[];
 for(const v of pool){if(seen.includes(v.id)||count!==1&&r29GlobalIds.has(v.id)||!chosen.every(w=>compatiblePair(v,w)))continue;chosen.push({...v,severity:1});if(chosen.length===count)break}
 if(chosen.length!==count)throw Error('R31 blind compatible allocation');return chosen
}
function roundFor(n){if(playMode==='full'&&qaMode&&legacyFixture){if(n<=3)return firstRounds[n-1].map(id=>byId.get(id));const result=[],used=new Set(),count=(n-1)%3+1;for(let k=0;result.length<count&&k<variants.length;k++){let v=variants[((n-4)*7+k*13)%variants.length];if(!used.has(v.target)){used.add(v.target);result.push(v)}}return result}if(cacheSeed!==sessionSeed||cacheMode!==playMode){cacheSeed=sessionSeed;cacheMode=playMode;cachedRounds=playMode==='short'?buildShortPlan(sessionSeed):buildR18Plan(sessionSeed)}return cachedRounds[n-1]||[]}

// R36 real geometry pass. Remove the R33 cutout layers that hid the articulated meshes.
const r36Vol={},r36Anim={};
function r36Group(id,parent,x=0,y=0,z=0){const g=new THREE.Group();g.name='r36-'+id;g.position.set(x,y,z);g.visible=false;parent.add(g);r36Vol[id]=g;return g}
function r36GhostClothing(r,skin=0x9c9e96){const dark=mat(0x201d21,.88);r.p.traverse(o=>{if(o.isMesh&&!['adult-head'].includes(o.name)&&!o.name.startsWith('hair-cap-')){if(/finger|palm|thumb|neck|arm-lower/.test(o.name))o.material=mat(skin,.83);else o.material=dark}})}
const r36Hall=r36Group('family13',hallDepth,0,-.10,-1.66),r36HallRig=r31Rig(r36Hall,0);
r36HallRig.p.scale.setScalar(.83);r36GhostClothing(r36HallRig,0x858781);
const r36HallFace=r36HallRig.face.getObjectByName('adult-head');r36HallFace.material.emissive.setHex(0x16181b);r36HallFace.material.emissiveIntensity=.24;
r36Anim.family13=t=>{r31Stand(r36HallRig,t,.025*Math.sin(t*.6));r36HallRig.p.position.z=.12+.19*(.5+.5*Math.sin(t*.57));r36HallRig.p.rotation.y=.16*Math.sin(t*.62)};
const r36Mirror=r36Group('family12',mirror,0,-.005,.009),r36MirrorHead=r29Face(r36Mirror,'mirror-volume-head',r19MirrorPhoto,.39,.54,0,0,.045,.048);
r36MirrorHead.scale.z=.52;
r36Anim.family12=t=>{r36MirrorHead.rotation.y=.13*Math.sin(t*.61);r36MirrorHead.rotation.z=.045*Math.sin(t*.81);r36MirrorHead.position.x=.012*Math.sin(t*.73)};
const r36Shadow=r36Group('room4',r18Shadow,0,0,.010),r36ShadowRig=r31Rig(r36Shadow,0);
const r36ShadowMat=new THREE.MeshBasicMaterial({color:0x221b1c,transparent:true,opacity:.86,depthWrite:false});
r36ShadowRig.p.traverse(o=>{if(o.isMesh){o.material=r36ShadowMat;o.castShadow=false;o.receiveShadow=false}});
r36ShadowRig.p.scale.set(1.02,1.04,.095);
r36Anim.room4=t=>{r31Stand(r36ShadowRig,t,.045*Math.sin(t*.72));r36ShadowRig.p.position.x=.045*Math.sin(t*.52);r36ShadowRig.p.rotation.z=.035*Math.sin(t*.64)};
const r36Slit=r36Group('family9',slit,0,.23,.062);
const r36Sclera=mat(0xaaa79a,.32),r36Iris=mat(0x462018,.30),r36Pupil=mat(0x070709,.19),r36Eyes=[];
for(const side of [-1,1]){let q=new THREE.Group();q.position.x=side*.092;r36Slit.add(q);ell(.071,.065,.043,0,0,0,r36Sclera,q);let iris=new THREE.Group();q.add(iris);ellipseEye(iris);r36Eyes.push(iris)}
function ellipseEye(g){ell(.033,.035,.013,0,0,.040,r36Iris,g);ell(.016,.020,.009,0,0,.052,r36Pupil,g);ell(.006,.006,.004,-.008,.009,.061,new THREE.MeshBasicMaterial({color:0xf4e9d4}),g)}
r36Anim.family9=t=>{for(const g of r36Eyes){g.position.x=.011*Math.sin(t*.9);g.position.y=.008*Math.sin(t*.71)}};
const r36Pillar=r36Group('room8',sideWall,.16,.03,-.80);r36Pillar.rotation.y=Math.PI/2;
const r36PillarRig=r31Rig(r36Pillar,1);r36PillarRig.p.scale.setScalar(.90);r36GhostClothing(r36PillarRig);
for(let j=0;j<25;j++){const side=j%2?1:-1,k=j%13,x=side*(.08+.004*k);const q=mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[x,.10,-.03],[x*1.35,-.12,.02],[x*1.46,-.32,.07],[x*.9,-.52-.016*k,.04]].map(p=>new THREE.Vector3(...p))),16,.006,5,false),mat(0x151216,.59),0,0,0,r36PillarRig.face);q.castShadow=false}
r36Anim.room8=t=>{r31Stand(r36PillarRig,t,.045*Math.sin(t*.6));r36PillarRig.p.rotation.z=.06*Math.sin(t*.7);r36PillarRig.p.position.z=.06+.18*(.5+.5*Math.sin(t*.57))};
const r36Under=r36Group('item9',kotatsu),r36UnderArms=[r31Arm(r36Under,1.37),r31Arm(r36Under,1.37)];
r36Anim.item9=t=>{r36UnderArms.forEach((a,i)=>{const z=.02+(i?1:-1)*.35,w=.5+.5*Math.sin(t*1.6+i*1.2);r31ArmPose(a,[.84,.16,z],[1.15,.16+.08*w,z],[1.54+.11*w,.07,z+.08*Math.sin(t*.9+i)],t,Math.PI*.46,-Math.PI*.5)})};
const r36Bowl=r36Group('item4',bowls[1],0,.083,0);const r36WetHair=mat(0x151012,.48);
for(let i=0;i<34;i++){const theta=i*2.39996,r=.035+(i%11)*.014;const pts=Array.from({length:11},(_,k)=>{const a=theta+k*.57;return new THREE.Vector3(Math.cos(a)*r,.006+.012*Math.sin(k*.65+i)+k*.001,Math.sin(a)*r)});mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,.0028+.0015*(i%3),5,false),r36WetHair,0,0,0,r36Bowl).castShadow=false}
r36Anim.item4=t=>{r36Bowl.scale.y=1+.26*Math.sin(t*1.1)};
const r36Clock=r36Group('tv11',clock,0,0,.085);const r36ClockHands=[];
for(const [len,col,r] of [[.105,0x342721,.011],[.16,0x2b201b,.008],[.171,0x8b3b2a,.004]]){const pivot=new THREE.Group();r36Clock.add(pivot);const pts=Array.from({length:12},(_,k)=>new THREE.Vector3(.024*Math.sin(k*.75)*(k/11),len*k/11,.005*Math.sin(k*.8)));mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),20,r,7,false),mat(col,.54),0,0,0,pivot);r36ClockHands.push(pivot)}
r36Anim.tv11=t=>{r36ClockHands.forEach((p,i)=>p.rotation.z=[hourHand,hand,secondHand][i].rotation.z+.23*Math.sin(t*1.2+i))};
const r33Art={r34s04:r37Mask,room27:r19CeilingFigure,room2:r29Approach,r31h02:r31Shoji,room6:r18Hair,r32h04:r32ArmG,family12:r36Mirror,r32h10:r32EyesG,room4:r36Shadow,family13:r36Hall,r31h05:r31RN,family9:r36Slit,room8:r36Pillar,item9:r36Under,item4:r36Bowl,tv11:r36Clock};
function r33ArtApply(v){
 const g=r36Vol[v.id];if(g){g.visible=true;r36Anim[v.id]?.(performance.now()/1000)}
 switch(v.id){
 case 'family12':mirrorGhost.visible=false;break;
 case 'room4':shadowFigure.visible=false;break;
 case 'family13':distantHallGhost.visible=false;break;
 case 'family9':slitEyes.visible=false;break;
 case 'room8':photoPillarWoman.visible=false;break;
 case 'item9':photoHandsKotatsu.visible=false;break;
 case 'tv11':photoClockWave.visible=false;for(const h of [hourHand,hand,secondHand])h.visible=false;break;
 case 'family7':cushionDentPhoto.visible=false;break;
 case 'item5':chopHair.visible=false;break;
 }
}
function r33ArtAnimate(v,u){r36Anim[v.id]?.(u);if(v.id==='r34s04'){const pos=r37HannyaTarget.getWorldPosition(new THREE.Vector3()),dir=camera.position.clone().sub(pos);r37HannyaTarget.rotation.y=Math.atan2(dir.x,dir.z);r37Mask.rotation.x=.07+Math.atan2(-dir.y,Math.hypot(dir.x,dir.z))*.50+.025*Math.sin(u*.69);r37Mask.rotation.z=.055*Math.sin(u*.83);r37Hannya.position.y=.024*Math.sin(u*.90)}}
// Give existing 3D shoji hands depth and keep the paper's dark silhouette.
// All geometry remains in the baseline scene for reliable resets.
for(const a of r31Sh){a.h.scale.z=.25}
anomalyEnglish.room27='An inverted adult spirit clings to the ceiling and stares directly at you';
const parts={screen,ant,hand};const decals={bloodHand,bloodSplash,photoShojiShadow,photoBloodHand,photoBloodWall,photoPillarWoman,photoDarkFace,photoFootprints,photoHandsKotatsu,photoDoorHair,photoClockWave,photoFaceMissing,photoExtraPerson,mirrorGhost,outsideFace,slitEyes,distantHallGhost,cushionDentPhoto,chopHair,wetShojiHands};
const qaMode=false;let legacyFixture=qaMode,sessionSeed=newSeed(),cacheSeed=null,cacheMode=null,cachedRounds=[];
const saveKey=qaMode?'heisei108.R20.trophy.isolatedQA':'heisei108.R6.trophy.local';
const state={score:0,scoredKeys:[],lastPoints:0,blindSeen:[],loopStreak:0,loopAttempts:0,loopFailures:0,count:0,phase:'ready',selected:[],found:[],active:[],misses:0,missedAnomalyCount:0,missedAnomalyKeys:[],ending:null,pendingAchievements:[],previousRound:[],runDiscovered:[],judged:0,lastJudgement:null,seenNew:[],pendingNew:[]};
let roundCheckpoint=null;
const r20Changed=new Set([1,2,3,4,5,6,7,8,9,12,15,16,17,18,19,20,21,22,23,25,26,27].map(i=>'tv'+i));
const validTrophy=x=>x&&typeof x==='object'&&Array.isArray(x.discovered)&&x.discovered.every(id=>typeof id==='string'&&(id==='room1'||byId.has(id)))&&typeof x.clear==='boolean'&&typeof x.perfect==='boolean';
function normalizeShortTrophy(x){const v=x&&typeof x==='object'?x:{};return {reached27:v.reached27===true,clear:v.clear===true,perfect:v.perfect===true,endings:Array.isArray(v.endings)?[...new Set(v.endings.filter(i=>['END1','END2','END3'].includes(i)))]:[]}}
function normalizeBlindTrophy(x){const q=x&&typeof x==='object'?x:{};const endIds=['END1','END2','END3','END4','END5'];return {clear:q.clear===true,best:Math.max(0,Math.min(10,Number.isFinite(q.best)?Math.floor(q.best):0)),endings:Array.isArray(q.endings)?[...new Set(q.endings.filter(id=>endIds.includes(id)))]:[],lastEnding:endIds.includes(q.lastEnding)?q.lastEnding:null,lastFailures:Number.isSafeInteger(q.lastFailures)&&q.lastFailures>=0?q.lastFailures:null}}
function loadTrophy(){try{let raw=localStorage.getItem(saveKey);if(raw){let x=JSON.parse(raw);if(validTrophy(x)){const oldN=new Set(x.discovered).size;const legacy60=['family','tv','item','room'].flatMap(p=>Array.from({length:15},(_,i)=>p+(i+1)));if(r18Order.slice(0,108).every(id=>x.discovered.includes(id))||((x.catalogueVersion||0)<108&&legacy60.every(id=>x.discovered.includes(id))))x.allTypesUnlocked=true;if(oldN>=1)x.firstDiscoveredUnlocked=true;if(oldN>=30)x.thirtyDiscoveredUnlocked=true;x.discovered=[...new Set(x.discovered.filter(id=>id!=='room1'))];x.catalogueVersion=variants.length;x.catalogueRevision='R38';x.short=normalizeShortTrophy(x.short);x.blind=normalizeBlindTrophy(x.blind);return x}}}catch(e){}return {discovered:[],clear:false,perfect:false,catalogueVersion:variants.length,catalogueRevision:'R37',short:normalizeShortTrophy(null),blind:normalizeBlindTrophy(null)}}

let trophy=loadTrophy();
const r35Hard=new Set([...r34Defs.map(v=>v[0]),...r35Defs.map(v=>v[0]),'family2','family6','family14']);
const pointValue=v=>r35Hard.has(v.id)?20:10;
function awardPoints(correct,wrong,missed,blind=false){
 const before=state.score;
 if(blind&&(wrong.length||missed.length)){state.score=0;state.scoredKeys=[];}
 else if(!wrong.length){if(blind&&!correct.length&&!missed.length){state.score+=5;}else for(const v of correct){const key=state.count+':'+v.id;if(!state.scoredKeys.includes(key)){state.scoredKeys.push(key);state.score+=pointValue(v)}}}
 state.lastPoints=state.score-before;return state.lastPoints;
}
function bestScore(){return Math.max(0,Number(trophy.points?.[playMode])||0)}
function saveBestScore(){if(!trophy.points||typeof trophy.points!=='object')trophy.points={};trophy.points[playMode]=Math.max(bestScore(),state.score)}
// R38: soft contact shadows supplement the dynamic overhead light without intercepting taps.
const r38ShadowCanvas=document.createElement('canvas');r38ShadowCanvas.width=r38ShadowCanvas.height=128;
const r38ShadowCtx=r38ShadowCanvas.getContext('2d'),r38Gradient=r38ShadowCtx.createRadialGradient(64,64,3,64,64,64);r38Gradient.addColorStop(0,'rgba(19,14,10,.46)');r38Gradient.addColorStop(.55,'rgba(19,14,10,.17)');r38Gradient.addColorStop(1,'rgba(19,14,10,0)');r38ShadowCtx.fillStyle=r38Gradient;r38ShadowCtx.fillRect(0,0,128,128);
const r38ShadowTex=new THREE.CanvasTexture(r38ShadowCanvas);
for(const [x,z,w,h] of [[0,.12,2.05,1.60],[1.84,-1.98,1.4,.8]]){const o=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:r38ShadowTex,transparent:true,depthWrite:false}),x,.056,z);o.rotation.x=-Math.PI/2;o.castShadow=false;o.receiveShadow=false;o.raycast=()=>{}}
let base=new Map(),activeChanges=[],foundMarkers=[],generation=0;const selectionPoints=new Map();let rattleNextAt=0;
function recordBase(o){let t={position:o.position.clone(),rotation:o.rotation.clone(),scale:o.scale.clone(),material:o.material,visible:o.visible};if(o.name.startsWith("sculpted-face")||o.name==='cushion-shape'){t.positions=o.geometry.attributes.position.array.slice();t.uvs=o.geometry.attributes.uv.array.slice()}if(o.material){t.opacity=o.material.opacity;t.emissiveIntensity=o.material.emissiveIntensity;t.map=o.material.map;t.emissiveMap=o.material.emissiveMap;if(o.material.color)t.color=o.material.color.clone();if(o.material.emissive)t.emissive=o.material.emissive.clone()}base.set(o,t)}
for(let root of targets.values())root.traverse(recordBase);for(let o of Object.values(parts))if(!base.has(o))recordBase(o);
function restoreAll(){renderer.domElement.style.filter=r29CanvasFilter;r29GlobalMarker.hidden=true;r28BloodTime.value=0;[lamp.intensity,roomKey.intensity,fill.intensity]=r28RoomLightBase;lamp.color.setHex(0xffddb0);roomKey.color.setHex(0xffe7c4);fill.color.setHex(0xffe9cf);for(const [i,k] of Object.keys(tvR18Photo).entries()){let t=tvR18Photo[k];t.offset.set((i%3)/3+.002,1-(Math.floor(i/3)+1)/2+.002);t.repeat.set(1/3-.004,.5-.004)}for(let [o,t] of base){o.position.copy(t.position);o.rotation.copy(t.rotation);o.scale.copy(t.scale);o.visible=t.visible;if(t.positions){o.geometry.attributes.position.array.set(t.positions);o.geometry.attributes.position.needsUpdate=true;o.geometry.attributes.uv.array.set(t.uvs);o.geometry.attributes.uv.needsUpdate=true;o.geometry.computeVertexNormals()}if(t.material){if(o.material!==t.material)o.material.dispose();o.material=t.material;}if(t.material&&t.opacity!==undefined)t.material.opacity=t.opacity;if(t.material&&t.emissiveIntensity!==undefined)t.material.emissiveIntensity=t.emissiveIntensity;if(t.color)t.material.color.copy(t.color);if(t.emissive)t.material.emissive.copy(t.emissive);if(t.material&&(t.material.map!==t.map||t.material.emissiveMap!==t.emissiveMap)){t.material.map=t.map;t.material.emissiveMap=t.emissiveMap;t.material.needsUpdate=true}}for(let o of foundMarkers){scene.remove(o);o.geometry.dispose();o.material.dispose()}foundMarkers=[];selectionPoints.clear();rattleNextAt=0;activeChanges=[]}
// Keep CRT glass/aperture physically fixed. Only the signal UV stretches/rotates, clipped to the screen.
function distortCrtSignal(f,ratio){const sx=f.scale?1+(f.scale[0]-1)*ratio:1,sy=f.scale?1+(f.scale[1]-1)*ratio:1,angle=(f.rotation?.[2]||0)*ratio;const m=screenMat.clone();
 function body(uv,tex,off,rep,name){return `vec2 ${name}Local=(${uv}-vec2(${off.x.toFixed(8)},${off.y.toFixed(8)}))/vec2(${rep.x.toFixed(8)},${rep.y.toFixed(8)}); vec2 ${name}Q=${name}Local-vec2(.5); ${name}Q=mat2(${Math.cos(-angle).toFixed(8)},${Math.sin(-angle).toFixed(8)},${(-Math.sin(-angle)).toFixed(8)},${Math.cos(-angle).toFixed(8)})*${name}Q; ${name}Q=${name}Q/vec2(${sx.toFixed(8)},${sy.toFixed(8)})+vec2(.5); float ${name}Inside=step(0.0,${name}Q.x)*step(${name}Q.x,1.0)*step(0.0,${name}Q.y)*step(${name}Q.y,1.0); vec4 ${name}Color=texture2D(${tex},vec2(${off.x.toFixed(8)},${off.y.toFixed(8)})+clamp(${name}Q,vec2(.001),vec2(.999))*vec2(${rep.x.toFixed(8)},${rep.y.toFixed(8)}));`;}
 m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',body('vMapUv','map',m.map.offset,m.map.repeat,'sig')+' diffuseColor*=vec4(sigColor.rgb*sigInside,sigColor.a);').replace('#include <emissivemap_fragment>',body('vEmissiveMapUv','emissiveMap',m.emissiveMap.offset,m.emissiveMap.repeat,'sigE')+' totalEmissiveRadiance*=sigEColor.rgb*sigEInside;')};m.customProgramCacheKey=()=> 'r14-crt-signal-'+sx+'-'+sy+'-'+angle;screen.material=m}
function applyChange(v,ratio=1){const r38BowlIndex=bowls.indexOf(targets.get(v.target));if(r38BowlIndex>=0)r38BowlDetails[r38BowlIndex].visible=false;let root=targets.get(v.target),f=v.transform,o=f.part?parts[f.part]:root,b=base.get(o);if(f.r31Fx){r31FX[f.r31Fx].visible=true;r31Anim[f.r31Fx](performance.now()/1000)}if(f.r32Fx){r32FX[f.r32Fx].visible=true;r32Anim[f.r32Fx](performance.now()/1000)}if(f.r29Global)renderer.domElement.style.filter=f.r29Global==='blackout'?'brightness(.10) contrast(.92)':'grayscale(1) contrast(1.07)';const screenSignal=f.part==='screen'&&(f.scale||f.rotation);if(screenSignal)distortCrtSignal(f,ratio);
 if(f.position){const delta=new THREE.Vector3(...f.position).multiplyScalar(ratio);o.position.copy(b.position).add(delta);if(v.target==='wallSide')for(const part of [familyPhoto,mirror,windowObj,hall])part.position.copy(base.get(part).position).add(delta)}
 if(f.rotation&&!screenSignal)o.rotation.set(b.rotation.x+ratio*f.rotation[0],b.rotation.y+ratio*f.rotation[1],b.rotation.z+ratio*f.rotation[2]);
 if(f.scale&&!screenSignal)o.scale.set(b.scale.x*(1+(f.scale[0]-1)*ratio),b.scale.y*(1+(f.scale[1]-1)*ratio),b.scale.z*(1+(f.scale[2]-1)*ratio));
 if(f.tint!==undefined){root.traverse(m=>{if(m.isMesh){let t=base.get(m);if(m.material===t.material){m.material=t.material.clone();m.material.onBeforeCompile=t.material.onBeforeCompile;m.material.customProgramCacheKey=t.material.customProgramCacheKey;}m.material.color.copy(t.color).lerp(new THREE.Color(f.tint),ratio)}})}
 if(f.r35Face){
  const type=f.r35Face,row=v.target==='family0'?0:v.target==='family1'?1:3;
  const face=root.children.find(m=>m.name==='sculpted-face-'+row),m=faceMaterial(row,true);
  const tx=['ear','cheek'].includes(type)?faceTexture:r36FaceA;m.map=tx;m.bumpMap=tx;m.bumpScale=.0017;m.needsUpdate=true;face.material=m;
  if(type==='redEye'){
   const prev=m.onBeforeCompile;
   m.onBeforeCompile=shader=>{prev(shader);const mark='diffuseColor.rgb = mix(diffuseColor.rgb,facePhoto.rgb,vFaceBlend);';
    shader.fragmentShader=shader.fragmentShader.replace(mark,mark+` vec2 eye37UV=vec2(vMapUv.x*1254.0,(1.0-vMapUv.y)*1254.0); vec2 eye37=(eye37UV-vec2(255.0,249.0))/vec2(37.0,23.0); float eye37Glow=exp(-2.1*dot(eye37,eye37))*vFaceBlend; float eye37Core=(1.0-smoothstep(.48,.76,length(eye37)))*vFaceBlend; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.006,.002),eye37Glow*.76); `).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(2.85,.012,.006)*eye37Core + vec3(.82,.012,.007)*eye37Glow;');
   };m.customProgramCacheKey=()=> 'r37-emissive-red-eye';
  }
  if(type==='eyebrow'){const uv=face.geometry.attributes.uv,fb=base.get(face);for(let i=0;i<uv.count;i++)uv.setXY(i,fb.uvs[i*2]-.5,fb.uvs[i*2+1]-.5);uv.needsUpdate=true}
  if(type==='tongue'){
   r35Tongue.visible=true;
   // Sculpt the lips and chin around the extended tongue and use the matching open-mouth photo.
   const geo=face.geometry,a=geo.attributes.position,fb=base.get(face);
   for(let i=0;i<a.count;i++){const x=fb.positions[3*i],y=fb.positions[3*i+1],z=fb.positions[3*i+2],w=Math.exp(-Math.pow(x/.052,2)-Math.pow((y+.082)/.043,2))*smooth(.025,.11,z);a.setXYZ(i,x,y-.011*w,z-.013*w)}a.needsUpdate=true;geo.computeVertexNormals();
   const prev=m.onBeforeCompile;m.onBeforeCompile=shader=>{prev(shader);shader.uniforms.r36NormalFace={value:faceTexture};shader.fragmentShader='uniform sampler2D r36NormalFace;\n'+shader.fragmentShader.replace('vec4 facePhoto = texture2D(map, vMapUv);','vec4 facePhoto = texture2D(map, vMapUv); float dy36=(1.0-vMapUv.y)*1254.0; float dx36=vMapUv.x*1254.0; float tongueMask=smoothstep(447.0,466.0,dy36)*(1.0-smoothstep(37.0,55.0,abs(dx36-961.0))); facePhoto=mix(facePhoto,texture2D(r36NormalFace,vMapUv),tongueMask);')};m.customProgramCacheKey=()=> 'r36-tongue-face';
  }
  if(type==='cheek'){
   // A natural pigmented patch modulates the original skin photo, retaining its pores and highlights.
   const prev=m.onBeforeCompile;m.onBeforeCompile=shader=>{prev(shader);const mark='diffuseColor.rgb = mix(diffuseColor.rgb,facePhoto.rgb,vFaceBlend);';shader.fragmentShader=shader.fragmentShader.replace(mark,mark+` vec2 q36=(vec2(vMapUv.x*1254.0,(1.0-vMapUv.y)*1254.0)-vec2(410.0,349.0))/vec2(39.0,35.0); float n36=.06*sin(q36.x*22.0+q36.y*18.0)+.05*sin(q36.y*31.0); float patch36=(1.0-smoothstep(.62,1.13,length(q36)+n36))*vFaceBlend; vec3 tint36=diffuseColor.rgb*vec3(.85,.32,.29); diffuseColor.rgb=mix(diffuseColor.rgb,tint36,patch36*.92); `)};m.customProgramCacheKey=()=> 'r36-pigmented-skin';
  }
  if(type==='pomp'){r35Pomp.visible=true;root.getObjectByName('hair-cap-3').visible=false}
  if(type==='ear'){const ear=root.children.find(o=>o.name==='head-ear-3'&&o.position.x<0);if(ear)ear.visible=false;r36LargeEar.visible=true;}
 }
 if(f.r35Prop){const recolor=(m,color,solid=false)=>{const prev=m.material;m.material=prev.clone();if(solid)m.material.map=null;m.material.color.setHex(color);m.material.needsUpdate=true;};
  if(f.r35Prop==='blueBowl'){const bowl=root.children.find(m=>m.isMesh&&m.name!=='soba photo top');if(bowl){recolor(bowl,0x285a9a,true);bowl.material.roughness=.32;bowl.material.metalness=.08;}}
  if(f.r35Prop==='redChopstick'){const sticks=[];root.traverse(m=>{if(m.isMesh&&m.visible)sticks.push(m)});if(sticks[0]){recolor(sticks[0],0xe63429,true);sticks[0].scale.y*=1.5;sticks[0].scale.z*=1.5}}
  if(f.r35Prop==='goldDaruma'){const body=r19DarumaNormal.children[0];recolor(body,0xd7a941,true);body.material.metalness=.38;body.material.roughness=.36;}
  if(f.r35Prop==='photo')familyPhotoPlane.rotation.z+=Math.PI;
 }
 if(f.r34Subtle==='sleeve'){const m=root.getObjectByName('sleeve-1');const b=base.get(m);m.material=b.material.clone();m.material.onBeforeCompile=b.material.onBeforeCompile;m.material.customProgramCacheKey=b.material.customProgramCacheKey;m.material.color.copy(b.color).lerp(new THREE.Color(0xc74430),.95*ratio)}
 if(f.r34Subtle==='shoe'){for(const name of ['r18-shoe-left','r18-shoe-right']){const o=hallShoes.getObjectByName(name);o.traverse(m=>{if(!m.isMesh)return;const b=base.get(m);m.material=b.material.clone();m.material.color.setHex(m===o.children[0]?0xa92123:0xe63b32);m.material.roughness=.68;});}}
 if(f.redLight){lamp.color.setHex(0xffddb0).lerp(new THREE.Color(0xff1a0c),ratio);roomKey.color.setHex(0xffe7c4).lerp(new THREE.Color(0xff2412),ratio);fill.color.setHex(0xffe9cf).lerp(new THREE.Color(0xff5040),ratio)}
 if(f.decal){const d=decals[f.decal];d.visible=true;d.material.opacity=v.kind==='gradual'?ratio:1}
 if(f.meshMap){const m=root.children.find(x=>x.name===f.meshName);if(m?.material){m.material=m.material.clone();m.material.map=r11Maps[f.meshMap];m.material.color.setHex(0xffffff);if(f.meshMap==='teaFace'){m.material.emissiveMap=m.material.map;m.material.emissive.setHex(0x595959);m.material.emissiveIntensity=.8}m.material.needsUpdate=true}}
 if(f.screenPhoto){const tx=tvR19Photo[f.screenPhoto]||tvR18Photo[f.screenPhoto]||(f.screenPhoto==='reflect'?ghostScreenReflect:f.screenPhoto==='hand'?crtHandPhoto:f.screenPhoto==='emptyRoom'?crtEmptyRoomPhoto:ghostScreenStatic);screenMat.map=tx;screenMat.emissiveMap=tx;screenMat.color.setHex(0xffffff);screenMat.emissive.setHex(0x9ca5a2);if(tvR19Photo[f.screenPhoto]||tvR18Photo[f.screenPhoto])screenMat.emissiveIntensity=.95;screenMat.needsUpdate=true}
 if(f.tvR18Shape)applyTvR18Shape(f.tvR18Shape,ratio);if(f.r20TvRelocated)applyR20Relocated(f.r20TvRelocated);
 if(f.screenGhost){screenMat.map=ghostCRT;screenMat.emissiveMap=ghostCRT;screenMat.color.setHex(0xffffff);screenMat.emissive.setHex(0xacd4cc);screenMat.needsUpdate=true}
 if(f.faceMorph){let face=root.children.find(m=>m.name.startsWith("sculpted-face")),fb=base.get(face),pa=face.geometry.attributes.position,ua=face.geometry.attributes.uv;let strength=f.faceMorph*ratio;for(let i=0;i<pa.count;i++){let x=fb.positions[i*3],y=fb.positions[i*3+1],z=fb.positions[i*3+2];let local=Math.exp(-Math.pow(x/.055,2)-Math.pow((y+.078)/.055,2))*smooth(.025,.11,z);pa.setXYZ(i,x*(1+.20*local*strength),y-.044*local*strength,z+.012*local*strength);let u=fb.uvs[i*2],vv=fb.uvs[i*2+1],row=Number(face.name.slice(-1)),oy=faceOrigin(row)[1],py=1254*(1-vv)-oy;let weight=Math.exp(-Math.pow((py-420)/67,2));let warped=420+(py-420)*(1-.52*weight*strength);ua.setXY(i,u,1-(oy+warped)/1254)}pa.needsUpdate=true;ua.needsUpdate=true;face.geometry.computeVertexNormals()}
 if(f.blackEyes){const face=root.children.find(m=>m.name==='sculpted-face-1');const m=faceMaterial(1);const prev=m.onBeforeCompile;m.onBeforeCompile=shader=>{prev(shader);const mark='diffuseColor.rgb = mix(diffuseColor.rgb,facePhoto.rgb,vFaceBlend);';shader.fragmentShader=shader.fragmentShader.replace(mark,mark+' vec2 uvEye=vec2(vMapUv.x*1254.0,(1.0-vMapUv.y)*1254.0); float e1=length((uvEye-vec2(883.0,251.0))/vec2(34.0,16.0)); float e2=length((uvEye-vec2(1025.0,249.0))/vec2(34.0,16.0)); float eyeDark=(1.0-smoothstep(.65,1.2,min(e1,e2)))*vFaceBlend; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.002,.002,.003),eyeDark);')};m.customProgramCacheKey=()=> 'r13-black-mother-eyes';face.material=m}
 if(f.headOnly){const a=Math.PI*ratio;for(const m of root.children.filter(m=>m.name==='sculpted-face-3'||m.name==='hair-cap-3'||m.name==='head-ear-3')){const bb=base.get(m);m.position.set(bb.position.x*Math.cos(a)+bb.position.z*Math.sin(a),bb.position.y,-bb.position.x*Math.sin(a)+bb.position.z*Math.cos(a));m.rotation.y=bb.rotation.y+a}}
 if(f.cushionDent){const pa=cushionShape.geometry.attributes.position,bb=base.get(cushionShape);for(let i=0;i<pa.count;i++){let x=bb.positions[i*3],y=bb.positions[i*3+1],z=bb.positions[i*3+2];pa.setXYZ(i,x,y>0?y-.66*Math.exp(-2.4*(x*x+z*z))*ratio:y,z)}pa.needsUpdate=true;cushionShape.geometry.computeVertexNormals()}
 if(f.knobRattle){const knob=root.getObjectByName('rattle-door-knob'),kb=base.get(knob);if(knob&&kb){knob.rotation.z=kb.rotation.z+.18;knob.position.x=kb.position.x+.012}}
 if(f.phoneHang){phoneReceiver.position.set(.49,-.39,.25);phoneReceiver.rotation.set(0,0,-1.4);phoneReceiver.rotation.x=Math.PI/2;phoneCord.visible=false;phoneHangingCord.visible=true}
 // R18 family-special effects: every transform is restored by the existing recursive base snapshot.
 // R20 six physical replacements; restoreAll returns every child/material.
 if(f.r20Family){const head=familyHeadParts(root);
  switch(f.r20Family){
   case 'legsRaised':for(const m of root.children.filter(x=>x.name.startsWith('seated-leg-')))m.visible=false;r20RaisedLegs.visible=true;break;
   case 'paperGiant':r20FoldedPaper.visible=false;r20GiantPaper.visible=true;break;
   case 'headGone':for(const m of head)m.visible=false;break;
   case 'chestFace':{const m=head.find(o=>o.name.startsWith('sculpted-face-'));m.position.set(0,.56,.18);m.scale.setScalar(.76);blankBrother.visible=true;break;}
   case 'fatherBloodEyes':{const face=head.find(o=>o.name.startsWith('sculpted-face-0')),mat=faceMaterial(0),prev=mat.onBeforeCompile;mat.onBeforeCompile=shader=>{prev(shader);shader.uniforms.r28BloodTime=r28BloodTime;shader.fragmentShader='uniform float r28BloodTime;\n'+shader.fragmentShader;const mark='diffuseColor.rgb = mix(diffuseColor.rgb,facePhoto.rgb,vFaceBlend);';shader.fragmentShader=shader.fragmentShader.replace(mark,mark+' vec2 u=vec2(vMapUv.x*1254.0,(1.0-vMapUv.y)*1254.0); float e=min(length((u-vec2(254.0,249.0))/vec2(43.0,24.0)),length((u-vec2(401.0,248.0))/vec2(43.0,24.0))); float eye=(1.0-smoothstep(.58,1.22,e))*vFaceBlend; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.008,.005,.008),eye); vec2 m=(u-vec2(330.0,421.0))/vec2(54.0,34.0); float mouth=1.0-smoothstep(.72,1.04,length(m)); float lip=1.0-smoothstep(.86,1.19,length(m)); float d1=1.0-smoothstep(3.0,13.0,abs(u.x-(279.0+sin(u.y*.085)*4.0))); float d2=1.0-smoothstep(4.0,14.0,abs(u.x-(381.0+sin(u.y*.071)*7.0))); float tailA=503.0+32.0*(.5+.5*sin(r28BloodTime*1.25)); float tailB=526.0+20.0*(.5+.5*sin(r28BloodTime*1.1+2.1)); float trail=max(d1*(1.0-smoothstep(tailA-10.0,tailA,u.y)),d2*(1.0-smoothstep(tailB-10.0,tailB,u.y)))*smoothstep(415.0,427.0,u.y); float wet=max(lip*.99,trail); float gloss=trail*.22*pow(max(0.0,1.0-abs(sin(u.x*.41+u.y*.037))),5.0); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.53,.014,.022)+vec3(.28,.036,.035)*gloss,wet*vFaceBlend); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.008,.002,.003),mouth*vFaceBlend);')};mat.customProgramCacheKey=()=> 'r28b-father-blood-eye';face.material=mat;
    const fb=base.get(face),pa=face.geometry.attributes.position;for(let i=0;i<pa.count;i++){const x=fb.positions[i*3],y=fb.positions[i*3+1],z=fb.positions[i*3+2];const w=Math.exp(-Math.pow(x/.052,2)-Math.pow((y+.081)/.043,2))*smooth(.025,.11,z);pa.setXYZ(i,x*(1+.17*w),y-.025*w,z-.012*w)}pa.needsUpdate=true;face.geometry.computeVertexNormals();break;}
   case 'motherShadow':r20MotherShadow.visible=true;break;
  }}
 if(f.familySpecial){
  const head=familyHeadParts(root),hands=familyHands(root);
  switch(f.familySpecial){
   case 'floatingHead':{const c=new THREE.Vector3(0,1.05,0),k=1+1.55*ratio;for(const m of head){const b=base.get(m);m.position.copy(b.position).sub(c).multiplyScalar(k).add(c).add(new THREE.Vector3(0,.30*ratio,.38*ratio));m.scale.copy(b.scale).multiplyScalar(k)}break;}
   case 'secondHead':motherSecondHead.visible=true;break;
   case 'blankFace':{const m=head.find(o=>o.name.startsWith('sculpted-face-'));m.visible=false;blankBrother.visible=true;break;}
   case 'missingHands':for(const m of hands)m.visible=false;for(const m of root.children.filter(o=>o.name.startsWith('r25-empty-dad-hand-')))m.visible=true;break;
   case 'longFingers':for(const m of hands.filter(o=>o.name.startsWith('digit-'))){const b=base.get(m);m.scale.z=b.scale.z*3.8;m.position.z=b.position.z+.10;}break;
   case 'upsideHead':for(const m of head){const b=base.get(m);m.position.set(-b.position.x,2.10-b.position.y,b.position.z);m.rotation.z=b.rotation.z+Math.PI;}break;
   case 'thirdArm':fatherThirdArm.visible=true;fatherThirdArm.scale.setScalar(1.28);fatherThirdArm.rotation.z=-1.42;break;
   case 'bowlHat':motherBowlHat.visible=true;break;
   case 'moustache':brotherMoustache.visible=true;break;
   case 'giantGlasses':fatherGlasses.visible=true;break;
   case 'bodyShake':root.position.x=base.get(root).position.x+.15;root.rotation.z=base.get(root).rotation.z+.17;break;
   case 'bodyFlip':root.position.y=base.get(root).position.y+1.27*base.get(root).scale.y;root.rotation.z=base.get(root).rotation.z+Math.PI;break;
   case 'tableSpin':root.position.set(0,.56,0);root.rotation.y=base.get(root).rotation.y+Math.PI/2;break;
   case 'headSpin':for(const m of head){const b=base.get(m);m.rotation.y=b.rotation.y+Math.PI/2;}break;
   case 'ceilingFather':root.position.set(base.get(root).position.x,2.85,base.get(root).position.z);root.rotation.z=base.get(root).rotation.z+Math.PI;break;
  }
 }
 if(f.emissive!==undefined){if(f.emissiveIntensity!==undefined)o.material.emissiveIntensity=b.emissiveIntensity+(f.emissiveIntensity-b.emissiveIntensity)*ratio;o.material.emissive.copy(b.emissive).lerp(new THREE.Color(f.emissive),ratio);if(f.screenColor!==undefined)o.material.color.copy(b.color).lerp(new THREE.Color(f.screenColor),ratio)}
 if(f.roomFx){const fx=r18RoomFx[f.roomFx];if(fx){fx.visible=true;if(v.kind==='gradual'){fx.scale.setScalar(.65+.35*ratio)}}}if(v.id==='r34s04')r33ArtAnimate(v,performance.now()/1000);
 if(f.roomAction==='r29Door'){for(const o of r29DoorOriginals)if(!o.name.startsWith('r18-'))o.visible=false;r29Hinge.rotation.y=-1.1;r29Approach.position.z=.35;}
 if(f.roomAction==='r29Window'){r29Window.scale.setScalar(.82+.18*ratio);r29WFace.material.opacity=.86+.14*ratio;}
 if(f.roomAction==='wallFaceGrowth'){r19WallFace.scale.setScalar(.18+.82*ratio);r19WallFacePlane.material.opacity=.60+.40*ratio}
 if(f.roomAction==='redDoorPaint'){const leaf=rattleLeaf;const paint=leaf.material.clone();paint.map=null;paint.color.setHex(0xe40d1b);paint.emissive.setHex(0x520309);paint.emissiveIntensity=.22;paint.roughness=.72;paint.needsUpdate=true;leaf.material=paint}
 if(f.roomAction==='genkanOpen')genkanHinge.rotation.y=-1.40*ratio;
 if(f.roomAction==='lampFail')r18LampArcs.visible=true;
 if(f.roomAction==='tatamiLift'){const pivot=root.getObjectByName('r18-tatami-hinge');pivot.position.y=1.10*ratio;pivot.rotation.z=.35*ratio}
 if(f.roomAction==='cupboardOpen'){root.getObjectByName('r18-cupboard-left').rotation.y=-1.27*ratio;root.getObjectByName('r18-cupboard-right').rotation.y=1.27*ratio}
 if(f.roomAction==='shoeWalk'){for(const [i,n] of ['r18-shoe-left','r18-shoe-right'].entries()){const shoe=root.getObjectByName(n);shoe.position.z=1.15+i*.72;shoe.position.x=i===0?-.38:.40;shoe.position.y=.76+i*.60;shoe.rotation.set(-.65,i*.9,(i===0?-.35:.35));shoe.scale.setScalar(2.1)}}
 if(f.roomAction==='pillarKnot')root.getObjectByName('r18-normal-pillar').visible=false;

 applyR18Item(v);
r33ArtApply(v);}
const countEl=document.getElementById('count'),msg=document.getElementById('event'),remainEl=document.getElementById('remain'),trophyEl=document.getElementById('trophies'),retry=document.getElementById('retry');
function persist(){try{trophy.catalogueVersion=variants.length;trophy.catalogueRevision='R38';if(trophy.discovered.length>=1)trophy.firstDiscoveredUnlocked=true;if(new Set(trophy.discovered).size>=30)trophy.thirtyDiscoveredUnlocked=true;if(allTypesUnlocked())trophy.allTypesUnlocked=true;localStorage.setItem(saveKey,JSON.stringify(trophy))}catch(e){}}
const allTypeCount=()=>variants.length;
const allTypesUnlocked=()=>new Set(trophy.discovered).size>=allTypeCount()||trophy.allTypesUnlocked===true;
const trophyEndings=()=>Array.isArray(trophy.endings)?trophy.endings.filter(v=>['END1','END2','END3'].includes(v)):[];
function trophyFlags(){const e=trophyEndings(),n=new Set(trophy.discovered).size,f=[n>=1||trophy.firstDiscoveredUnlocked===true,n>=30||trophy.thirtyDiscoveredUnlocked===true,allTypesUnlocked(),!!(trophy.clear||trophy.reached108===true),e.includes('END1'),e.includes('END2'),e.includes('END3')];return [...f,f.every(Boolean)]}
function shortTrophyFlags(){const q=trophy.short,e=q.endings,f=[q.reached27,q.clear,q.perfect,e.includes('END1'),e.includes('END2'),e.includes('END3')];return [...f,f.every(Boolean)]}
const shortNamesJA=['短編：27回目の鐘を迎える','短編：クリア','短編：完璧なクリア','短編：END1','短編：END2','短編：END3','短編：全6条件達成'];
const shortNamesEN=['Short: reach the 27th bell','Short: clear the game','Short: perfect clear','Short: END1','Short: END2','Short: END3','Short: unlock all six achievements'];
const allAchievementFlags=()=>[...trophyFlags(),...shortTrophyFlags()];
function recordRunCompletion(id){if(playMode==='blind'){trophy.blind.clear=true;trophy.blind.best=10;trophy.blind.endings=[...new Set([...trophy.blind.endings,id])];trophy.blind.lastEnding=id;trophy.blind.lastFailures=state.loopFailures;return}if(playMode==='short'){const q=trophy.short;q.clear=true;q.reached27=true;q.endings=[...new Set([...q.endings,id])];if(!state.misses)q.perfect=true}else{trophy.clear=true;trophy.reached108=true;trophy.endings=[...new Set([...trophyEndings(),id])];if(!state.misses)trophy.perfect=true}}
function trophyRefresh(){const en=lang==='en',f=trophyFlags(),labels=en?['First anomaly discovered','30 different anomalies','Discover all '+allTypeCount()+' types (legacy unlock retained)','Reach the 108th bell','END1','END2','END3','All seven achievements unlocked']:['異変を初発見','異変30種発見','全異変'+allTypeCount()+'種（旧達成維持）','108回目の鐘を迎える','END1','END2','END3','全7条件達成（トロコン）'];const sf=shortTrophyFlags();$('trophyHeading').textContent=en?'Achievements':'トロフィー';$('trophyStatus').textContent=(en?'Full / shared ':'完全・共通 ')+f.filter(Boolean).length+'/8 • '+(en?'Short ':'短編 ')+sf.filter(Boolean).length+'/7 • '+(en?'Discovered ':'発見 ')+new Set(trophy.discovered).size+'/'+allTypeCount();$('fullTrophyHeading').textContent=en?'Shared catalogue / full mode':'共通・完全モード';$('shortTrophyHeading').textContent=en?'Short mode':'短編モード';$('shortTrophyList').replaceChildren(...(en?shortNamesEN:shortNamesJA).map((label,i)=>{const li=document.createElement('li');li.textContent=(sf[i]?'✓ ':'○ ')+label;li.className=sf[i]?'unlocked':'';return li}));$('trophyList').replaceChildren(...labels.map((label,i)=>{const li=document.createElement('li');li.textContent=(f[i]?'✓ ':'○ ')+label;li.className=f[i]?'unlocked':'';return li}));$('blindTrophyHeading').textContent=en?'Endless New Year’s Eve Mode (No Hints)':'終わらない大晦日モード（ヒントなし）';$('blindTrophyStatus').textContent=(en?'Best streak: ':'最高連続正解：')+trophy.blind.best+'/10'+(trophy.blind.clear?(en?' · Cleared':'・クリア済み'):'')+(trophy.blind.endings.length?' · '+trophy.blind.endings.join(' / '):'')+(trophy.blind.lastFailures!==null?(en?' · Last clear failures: ':'・前回クリアの失敗：')+trophy.blind.lastFailures:'');$('catalogueHeading').textContent=en?'Discovered anomalies':'発見済み異変';const known=new Set(trophy.discovered);$('catalogueCount').textContent=(en?'Discovered ':'発見 ')+known.size+'/'+allTypeCount();$('catalogueList').replaceChildren(...variants.filter(v=>known.has(v.id)).map(v=>{const li=document.createElement('li');li.textContent=en?(anomalyEnglish[v.id]||v.label):v.label;return li}));$('trophyBack').textContent=en?'Back':'戻る';for(const id of ['titleTrophy','endingTrophy'])$(id).textContent=en?'Achievements':'トロフィー'}
function openTrophy(){trophyRefresh();$('trophyPanel').hidden=false;$('trophyBack').focus()}
function closeTrophy(){$('trophyPanel').hidden=true}



// Original bilingual conversation script. Continuous subtitle timing is presentation only; no penalty clock.
const conversation=[
 ['母','おそば、冷めないうちに食べてね。','Mum','Eat your soba before it gets cold.'],
 ['弟','お母さん、エビはお姉ちゃんより僕の方が大きい？','Brother','Mum, is my prawn bigger than Sis’s?'],
 ['私','もう、そんなことばっかり。来年も元気ならそれでいいよ。','Me','Honestly, you and your prawns. I’ll be happy if we’re all well next year.'],
 ['父','そうだな。こうして四人そろうのが一番だ。','Dad','That’s right. Having the four of us together is what matters.'],
 ['母','今年もあっという間だったね。中学に入って、もう一年近いでしょう。','Mum','This year went by so quickly. It’s been almost a year since you started junior high.'],
 ['私','部活が忙しかったけど、文化祭は楽しかったよ。','Me','My school club kept me busy, but the school festival was fun.'],
 ['弟','僕は運動会で二位だったよ。来年は一位！','Brother','I came second at sports day. Next year I’ll be first!'],
 ['父','おお、頼もしいな。来年もよく食べて、よく寝るんだぞ。','Dad','That’s the spirit. Eat well and get plenty of sleep next year.'],
 ['母','そういえば、今年は海には行かなかったね。みんな予定が合わなくて。','Mum','Come to think of it, we didn’t get to the seaside this year. We couldn’t find a time that worked for everyone.'],
 ['私','来年の夏は行こうよ。お弁当も作って。','Me','Let’s go next summer. We can pack a picnic.'],
 ['父','約束だ。夏休みに休みを取っておくよ。','Dad','It’s a promise. I’ll take some time off during the summer holiday.'],
 ['弟','ねえ、初詣は明日？ おみくじ引きたい。','Brother','Are we going to the shrine tomorrow? I want to draw a fortune.'],
 ['母','朝ごはんを食べてからね。寒いから上着も忘れないで。','Mum','After breakfast. Don’t forget your coat; it’ll be cold.'],
 ['私','今年の写真、まだアルバムに貼ってなかったね。','Me','We haven’t put this year’s photos in the album yet.'],
 ['父','正月休みにやろう。フィルムもまだ一本残ってる。','Dad','We’ll do it over the New Year holiday. There’s still a roll of film left.'],
 ['弟','僕が撮る！ みんな変な顔してね。','Brother','I’ll take the pictures! Everyone make a funny face.'],
 ['母','普通の顔も撮ってちょうだい。せっかくなんだから。','Mum','Take a few normal ones too. It is a special occasion.'],
 ['父','テレビの音を少し下げようか。外の鐘も聞こえるだろう。','Dad','Shall we turn the TV down a little? We’ll be able to hear the bells outside.'],
 ['私','静かだね。もうすぐ新しい年になるんだ。','Me','It’s quiet, isn’t it? It’ll be a new year soon.'],
 ['弟','新しい年になったら、あけましておめでとうって言うんだよね。','Brother','When it’s the new year, we say Happy New Year, right?'],
 ['母','そう。みんなで言いましょうね。','Mum','That’s right. We’ll say it together.'],
 ['父','今年もありがとう。来年もよろしくな。','Dad','Thank you for this year. Here’s to the next one.'],
 ['私','うん。来年も、ずっとこんな感じだといいね。','Me','Yeah. I hope next year feels just like this one.']
];
const tvConversation=[
 ['テレビ','今年も残すところ、あとわずかになりました。','TV','This year is nearly over.'],
 ['テレビ','皆さまは、どんな一年を過ごされましたか。','TV','What kind of year has it been for you?'],
 ['テレビ','各地から、年の瀬の風景が届いています。','TV','Scenes of the year’s end are arriving from across the country.'],
 ['テレビ','お茶の間で新しい年を迎える方も、どうぞ暖かくしてお過ごしください。','TV','For those welcoming the New Year at home, please keep warm.'],
 ['テレビ','まもなく、新しい年です。','TV','The New Year is almost here.']
];
const animeLines={
 anomaly01:['父','今年は1983年だったな。ついさっきまでは平成だったのに。','Dad','This year was 1983, wasn’t it? Just a moment ago it was the Heisei era.'],
 anomaly02:["母", "今年は海に行かなかった。でも毎月、四人で海で泳いだでしょう。まだ海の中にいるのよ。まだ海の中にいるのよ。", "Mum", "We never went to the seaside this year. But we swam there together every month, remember? You’re still underwater. You’re still underwater."],
 anomaly03:["弟", "お姉ちゃん、そこに座っている知らない女の子は誰？ お母さんには見えないって。 女の子おおおおおお。", "Brother", "Sis, who is that girl sitting there? Mum says she can’t see her. Giiiiirl..."],
 anomaly04:["母", "海に行っていないのに、波の中にあなたがいたの。私、覚えている。まだ海の中にいるのよ。まだ海の中にいるのよ。まだ海の中にいるのよ。", "Mum", "We never went to the sea, but you were there in the waves. I remember. You’re still underwater. You’re still underwater. You’re still underwater."],
 anomaly05:["母", "海に行っていない。なのに波がここまで来ている。あなた、まだ海の中にいるのよ。まだ海の中にいるのよ。まだ海の中にいるのよ。まだ海の中にいるのよ。", "Mum", "We never went to the sea. Yet the waves have reached us. You’re still underwater. You’re still underwater. You’re still underwater. You’re still underwater."]
};
// Owner-authorized additional 48 family and 8 TV lines, original Nemo audio exact manifest.
conversation.push(...[["母", "お正月の朝は、お雑煮にしようか。", "Mum", "Shall we have ozoni for breakfast tomorrow?"], ["弟", "お餅、二つ食べてもいい？", "Brother", "Can I have two rice cakes?"], ["父", "ゆっくり食べるんだぞ。のどに詰まらせないようにな。", "Dad", "Eat slowly, all right? Don't choke."], ["私", "私、台所の片付け手伝うよ。", "Me", "I'll help clean up the kitchen."], ["弟", "今年のお年玉、貯めたら何が買えるかな。", "Brother", "I wonder what I could buy if I save my New Year's money."], ["父", "半分は貯金しておいたらどうだ？", "Dad", "How about saving half of it?"], ["弟", "えー、全部使っちゃだめなの？", "Brother", "Aww, can't I spend all of it?"], ["母", "欲しいものが決まってからにしなさい。", "Mum", "Wait until you know what you really want."], ["私", "年賀状、友達にちゃんと届くかな。", "Me", "I hope my New Year's cards reach my friends."], ["母", "早めに出したから大丈夫よ。", "Mum", "You posted them early, so they should be fine."], ["父", "昔は筆で一枚ずつ書いたもんだ。", "Dad", "We used to write each card by hand with a brush."], ["私", "お父さん、字きれいだもんね。", "Me", "You do have lovely handwriting, Dad."], ["弟", "明日、凧揚げしたい。", "Brother", "I want to fly a kite tomorrow."], ["父", "風が吹いてたら、公園に行こうか。", "Dad", "If there's a breeze, we'll go to the park."], ["母", "電線の近くはだめよ。", "Mum", "Stay away from the power lines."], ["弟", "分かってるってば。", "Brother", "I know, I know."], ["母", "今年はよく背が伸びたねえ。", "Mum", "You've grown so much this year."], ["私", "制服の袖が、もう短いんだよ。", "Me", "My school uniform sleeves are already too short."], ["父", "そろそろ買い替えないとな。", "Dad", "Looks like it's time for a new one."], ["弟", "僕も大きくなるからね。", "Brother", "I'm going to grow taller too!"], ["父", "あの古いビデオ、まだ残ってたかな。", "Dad", "I wonder if we still have that old videotape."], ["母", "押し入れの箱に入ってるわよ。", "Mum", "It's in a box in the closet."], ["私", "小さい頃の私、恥ずかしいから見ないでよ。", "Me", "Don’t watch the footage of me as a little kid. It’s embarrassing."], ["弟", "えー、見たい見たい！", "Brother", "Aww, I want to see!"], ["母", "外、ずいぶん冷えてきたみたいね。", "Mum", "It's getting awfully cold outside."], ["父", "今夜は冷え込むって言ってたな。", "Dad", "They said it would be especially cold tonight."], ["弟", "明日、雪が降らないかな。", "Brother", "I wonder if it'll snow tomorrow."], ["私", "降ったら早起きしなきゃね。", "Me", "If it does, we'll have to get up early."], ["私", "今年、家族で食べたものの中で何が一番おいしかった？", "Me", "What was everyone's favourite meal this year?"], ["弟", "夏のスイカ！ 冷たかったやつ。", "Brother", "The watermelon in summer! The really cold one."], ["父", "俺は母さんのカレーかな。", "Dad", "I'd have to say your mum's curry."], ["母", "あら、じゃあまた作ろうかしら。", "Mum", "Oh, maybe I'll make it again then."], ["父", "来年は棚を直さなきゃな。少し戸が重いんだ。", "Dad", "I'll have to fix that cupboard next year. The door's getting stiff."], ["母", "休みのうちにお願いね。", "Mum", "Do it while you're off work, please."], ["私", "手伝えることがあったら言って。", "Me", "Tell me if there's anything I can do."], ["父", "ありがとう。頼もしくなったなあ。", "Dad", "Thanks. You're really growing up."], ["弟", "こたつ、出たくないよ。", "Brother", "I don't want to get out of the kotatsu."], ["私", "寝ちゃったら風邪ひくよ。", "Me", "You'll catch a cold if you fall asleep there."], ["母", "もう少ししたら布団に入ろうね。", "Mum", "Let's get into our futons in a little while."], ["弟", "新しい年になるまで起きてるもん！", "Brother", "I'm staying awake until the New Year!"], ["私", "来年は、もう少し勉強がんばろうかな。", "Me", "Maybe I'll try a bit harder at school next year."], ["父", "無理はするなよ。困ったら相談しなさい。", "Dad", "Don't push yourself too hard. Talk to us if you need help."], ["母", "そうよ。ひとりで抱え込まないの。", "Mum", "That's right. You don't have to handle everything alone."], ["私", "うん。ありがとう。", "Me", "Yeah. Thanks."], ["母", "お茶、もう一杯いれる？", "Mum", "Would you like another cup of tea?"], ["父", "じゃあ少しだけもらおうかな。", "Dad", "Just a little, please."], ["弟", "僕も！ 熱くないやつ。", "Brother", "Me too! Not too hot, though."], ["私", "ふふ。いつもの大晦日だね。", "Me", "Hehe. New Year's Eve, just like always."]]);
tvConversation.push(...[["テレビ", "お茶の間の皆さま、年越しの支度はお済みでしょうか。", "TV", "Have you finished your New Year's Eve preparations?"], ["テレビ", "初詣にお出かけの方は、足元にお気をつけください。", "TV", "If you're visiting a shrine, please watch your step."], ["テレビ", "冬の夜空の下、各地で年越しの準備が進んでいます。", "TV", "Preparations for the New Year are underway across the country."], ["テレビ", "今年一年、番組をご覧いただきありがとうございました。", "TV", "Thank you for watching our programmes throughout the year."], ["テレビ", "ご家族で、穏やかなひとときをお過ごしください。", "TV", "We hope you enjoy a peaceful time with your family."], ["テレビ", "年末年始は道路の混雑にもご注意ください。", "TV", "Please be mindful of traffic over the New Year holidays."], ["テレビ", "年越しの鐘を待つ夜、静かな街の様子をお伝えします。", "TV", "Here are scenes of the quiet streets as people await the New Year's bells."], ["テレビ", "新しい年も、皆さまにとって良い一年となりますように。", "TV", "May the coming year be a good one for you all."]]);
conversation.push(...[["母", "年賀状の宛名、手が冷えるようになってから書くと大変ね。", "Mum", "My hands get so cold when I'm addressing New Year's cards."], ["私", "下書きに時間かけすぎて、最後の一枚が一番きれいに書けたんだよ。", "Me", "I spent so long practising that the last one came out best."], ["弟", "先生にも年賀状あげるの？", "Brother", "Are you sending one to your teacher too?"], ["私", "うん。でも冬休みの宿題、まだ残ってるからちょっと気まずいな。", "Me", "Yeah. It's a little awkward, though. I still have holiday homework left."], ["父", "子供の頃、正月に親戚がずらっと集まったっけ。", "Dad", "When I was little, all our relatives would gather for New Year."], ["母", "大人数のお茶の用意は大変だったでしょうねえ。", "Mum", "I imagine making tea for everyone was quite a job."], ["弟", "おせちってどうして同じような箱がいっぱいあるの？", "Brother", "Why does osechi come in so many little boxes?"], ["母", "少しずつ違うおかずが入るからよ。何から食べるか楽しみでしょう。", "Mum", "Each holds a different dish. Choosing what to eat first is part of the fun."], ["私", "今年はクラスで縄跳びが流行ったよ。", "Me", "Skipping rope got really popular in class this year."], ["父", "あれ、続けると結構足が疲れるんだよな。", "Dad", "That really wears your legs out if you keep at it."], ["母", "商店街の八百屋さん、暮れはいつも大忙しね。", "Mum", "The greengrocer on the shopping street is always rushed off his feet at year-end."], ["父", "なじみの店は、年末になると顔を見に行きたくなるな。", "Dad", "At the end of the year, I like going to see the people in our usual shops."], ["弟", "福笑いって目を閉じたら何にも分からないじゃん。", "Brother", "With fukuwarai, you close your eyes and can't see a thing."], ["私", "だから変な顔になるんだよ。うまくいかない方が面白いの。", "Me", "That's why the faces turn out funny. It's better when you get it wrong."], ["父", "年末の番組って、前に見た場面も懐かしいもんだな。", "Dad", "It's nice seeing familiar things on the year-end television shows."], ["私", "私は知らない昔の映像を見るのも好きだよ。", "Me", "I like seeing footage from before I can remember, too."], ["母", "お重に詰めるとき、色が重ならないように考えるのよ。", "Mum", "When packing the osechi boxes, I try to balance the colours."], ["私", "そういうこと考えてたんだ。私、好きなのばっかり見ちゃう。", "Me", "I never knew that. I just look for the things I like."], ["弟", "黒豆、どうしたらあんなに甘くなるの？", "Brother", "How do black beans get so sweet?"], ["母", "時間をかけてじっくり煮るの。急がないのが大事なのよ。", "Mum", "You simmer them slowly. You can't rush it."], ["私", "文房具屋の消しゴムって、選ぶのに迷うよね。", "Me", "I can never decide which eraser to buy at the stationery shop."], ["弟", "僕ならよく消えるやつにする。", "Brother", "I'd get whichever one erases best."], ["弟", "お正月に友達と遊べたらいいな。", "Brother", "I hope I can see my friends over New Year."], ["母", "おうちの予定もあるでしょうから、聞いておきなさいね。", "Mum", "Their families may have plans, so ask first."], ["私", "この前の理科、実験が面白かったんだ。", "Me", "We did a really fun experiment in science the other day."], ["父", "自分の目で確かめると、教科書より覚えやすいだろう。", "Dad", "Things are easier to remember when you see them for yourself."], ["母", "昔は正月の支度も、今より何日も前からやった気がする。", "Mum", "I feel like we started preparing for New Year much earlier when I was young."], ["父", "店が休みになるから、買い置きも考えたものだよ。", "Dad", "The shops used to close, so we planned what to stock up on."], ["弟", "来年は逆上がりできるようになりたい。", "Brother", "Next year I want to learn a pullover on the horizontal bar."], ["私", "焦らず練習すればできるよ。私も時間かかったし。", "Me", "Keep practising and you'll get there. It took me a while too."], ["父", "切手の柄って、時々いいのがあるよな。", "Dad", "Stamps have some rather nice designs sometimes."], ["私", "使うのがもったいなくなるくらい可愛いのもあるよ。", "Me", "Some are so cute that I almost don't want to use them."], ["母", "ご飯を作っていると、味見だけでお腹がいっぱいになったりするの。", "Mum", "Sometimes I get full just tasting things while I cook."], ["父", "それでいつも料理の味がちょうどいいんだな。", "Dad", "That's why everything you make tastes just right."], ["弟", "僕、来年は字をもっと大きく書く。", "Brother", "Next year I'm going to write bigger letters."], ["私", "まず丁寧にね。大きすぎてノートにはみ出さないでよ。", "Me", "Neatly first. Don't make them so big they go off the page."], ["私", "友達の家でお正月の過ごし方を聞いたら、うちと全然違ったよ。", "Me", "I asked a friend about New Year at her house. It's completely different from ours."], ["母", "それぞれの家に昔からのやり方があるのね。", "Mum", "Every family has its own traditions."], ["私", "冬休みに読む本、図書室で選ぶのが楽しいんだ。", "Me", "I like choosing books from the school library for winter break."], ["母", "読みたいものがあるうちに、いっぱい読んでおくといいよ。", "Mum", "Read as much as you can while you've got books you want to read."], ["弟", "お年玉袋って小さいのに、みんな大事にするよね。", "Brother", "New Year's money envelopes are tiny, but everyone treats them so carefully."], ["父", "中身だけじゃなく、くれた人の気持ちも大事だぞ。", "Dad", "It's not just the money; it's the thought of the person who gave it to you."], ["母", "大掃除すると、普段は使わないものまで見てしまうわね。", "Mum", "When you do the year-end cleaning, you end up looking through things you hardly use."], ["私", "昔のプリント読むと、片付けてるつもりが止まっちゃう。", "Me", "I always stop cleaning when I find old school papers."], ["父", "お正月の写真は、フィルムを撮り切ってから現像に出そうか。", "Dad", "Let's finish the roll of film before we get the New Year's photos developed."], ["私", "ちゃんと撮れてるか、写真ができるまで分からないんだよね。", "Me", "We won't know how they turned out until the prints are ready."], ["弟", "お母さん、かまぼこってどうして赤いところがあるの？", "Brother", "Mum, why is part of the fish cake red?"], ["母", "おめでたい色だからね。お正月らしく見えるでしょう。", "Mum", "Red is a lucky colour. It makes it look festive."], ["私", "来年の手帳って、最初だけすごく丁寧に書きたくなる。", "Me", "I always want to write really neatly in a new diary at first."], ["父", "気楽に続けられる方が長持ちするもんだよ。", "Dad", "You'll keep it up longer if you take it easy."], ["母", "お店で選ぶみかんは、大きさより味も大事よ。", "Mum", "When choosing mandarins, taste matters more than size."], ["弟", "小さいのなら二個食べてもいい気がする。", "Brother", "If they're little, it feels like I can have two."], ["父", "子供の頃は、友達と空き地でよく遊んだなあ。", "Dad", "I used to play with my friends on vacant lots when I was little."], ["弟", "どんな遊びしてたの？", "Brother", "What did you play?"], ["父", "陣取りとか、ボールを使った遊びだよ。", "Dad", "Games where you claim territory, or games with a ball."], ["私", "お父さんの子供の時も、宿題は多かった？", "Me", "Did you have lots of homework when you were a kid, Dad?"], ["父", "多かったよ。遊ぶのに夢中で、後で慌てたこともあった。", "Dad", "Oh, yes. I sometimes played all day and then had to rush it."], ["母", "年越しそばは、温かい汁だとほっとするわね。", "Mum", "Warm broth is so comforting with New Year's Eve noodles."], ["父", "寒い日に食べると、余計にうまいよ。", "Dad", "It's especially good on a cold day."], ["私", "カセットテープって、裏返す場所でちょっと待つよね。", "Me", "With a cassette, there's always that little pause when you turn it over."], ["父", "好きな曲を途中で切らないように録音するのが大変なんだよな。", "Dad", "It's tricky recording your favourite songs without cutting them off."], ["父", "こまを回すには、ひもの巻き方が大事なんだ。", "Dad", "The way you wind the string is important when spinning a top."], ["弟", "上手に回るとずっと見てられるよね。", "Brother", "When it spins nicely, I could watch it forever."], ["私", "冬の朝、登校するとき息が白くなるのを見るのが好き。", "Me", "I like seeing my breath in the air on the way to school in winter."], ["母", "寒いけれど、ちょっと楽しいものね。", "Mum", "It's cold, but there is something rather fun about it."], ["母", "手袋は片方だけなくすと困るよね。", "Mum", "It's so frustrating when you lose just one glove."], ["私", "ポケットに両方まとめて入れるようにしてるよ。", "Me", "I try to keep both together in the same pocket."], ["私", "保健体育で今年、バレーボールもやったんだよ。", "Me", "We played volleyball in PE this year too."], ["父", "手が痛くなっても、慣れると楽しいもんだ。", "Dad", "It hurts your hands at first, but it's fun once you get used to it."], ["母", "昔の写真は、髪型を見ているだけでも面白いね。", "Mum", "Old hairstyles make looking at family photographs fun."], ["私", "今の私も何年かしたら、変な髪だなって思うかな。", "Me", "Will I think my own hairstyle looks funny in a few years?"], ["弟", "お父さん、トランプで強いのは何？", "Brother", "Dad, what card game are you good at?"], ["父", "神経衰弱は子供たちの方が強いかもしれんな。", "Dad", "You kids might beat me at the memory game."], ["私", "クラスの友達が、みんなで交換日記しようって言ってた。", "Me", "A friend in class suggested we all keep a shared diary."], ["母", "読み返したら、その時の気持ちを思い出せるかもね。", "Mum", "Reading it again might remind you of how you felt back then."], ["私", "友達の家に電話すると、お母さんが出るときがあるでしょ。", "Me", "Sometimes when I call a friend's house, her mum answers."], ["母", "まず名前を言ってから、お友達に代わってもらえばいいのよ。", "Mum", "Introduce yourself, then ask if you can speak to your friend."], ["母", "干ししいたけを戻した汁、いい味が出るんだよ。", "Mum", "The water you soak dried shiitake in has such a nice flavour."], ["私", "捨てるところだと思ってた。料理って奥が深いなあ。", "Me", "I thought you just threw it away. There's a lot to cooking."], ["父", "一年の終わりに、靴をきれいにしておくのもいいな。", "Dad", "It's nice to have clean shoes at the end of the year."], ["弟", "僕の靴、泥はねしないように走るの難しいよ。", "Brother", "It's hard not to splash mud on mine when I run."], ["私", "今年、合唱の練習したとき緊張したな。", "Me", "I was really nervous rehearsing for our school choir this year."], ["母", "みんなで声がそろった時は気持ちよかったでしょう？", "Mum", "It must have felt lovely when everyone's voices came together."], ["父", "昔のラジオは、遠くの局が聞こえると嬉しかったよ。", "Dad", "With the old radios, I was so pleased when I caught a faraway station."], ["私", "夜だといつもと違う局が入ることがあるんだって。", "Me", "I've heard you can sometimes get different stations at night."], ["母", "商店街の正月休み、店先に貼り紙が出る時期ね。", "Mum", "This is when the shops put up signs with their New Year opening hours."], ["父", "休みが明けてからでいいものは慌てて買わなくていいな。", "Dad", "Anything that can wait until they reopen doesn't need buying in a rush."], ["弟", "僕、豆を箸でつかむの上手になったよ。", "Brother", "I've got better at picking up beans with chopsticks."], ["私", "すごいじゃん。最初は難しいもんね。", "Me", "That's great. It's tricky at first."], ["私", "友達が毛糸で小さい袋を作ってたよ。", "Me", "My friend made a little pouch out of wool."], ["母", "編み物は慣れてくると、形になっていくのが楽しいのよ。", "Mum", "Once you get used to knitting, it's nice watching the shape come together."], ["弟", "お姉ちゃん、じゃんけんで勝つ方法ある？", "Brother", "Sis, is there a way to win at rock-paper-scissors?"], ["私", "そんなのあったら、給食のおかわり競争で使いたいよ。", "Me", "If there were, I'd use it for seconds at school lunch."], ["父", "新聞の折り込みで、初売りの広告を見るのも楽しみだ。", "Dad", "Looking through the ads for the New Year's sales is one of my small pleasures."], ["私", "文房具の売り出しは、ノートが安くなることがあるよね。", "Me", "Sometimes notebooks are cheaper in the stationery sales."], ["弟", "凍った水たまりに石を乗せたらどうなるの？", "Brother", "What happens if you put a stone on a frozen puddle?"], ["父", "薄い氷なら割れるだろうな。足で乗ったりはするなよ。", "Dad", "Thin ice would probably break. Don't stand on it, though."], ["私", "冬の星座って覚えやすいのもあるよね。", "Me", "Some winter constellations are easy to recognise."], ["父", "学校で習った形を、実際の空で探すのもいいもんだ。", "Dad", "It's nice looking for the shapes you learned at school in the real sky."], ["弟", "鉛筆って短くなったらどうするの？", "Brother", "What do you do when a pencil gets too short?"], ["私", "持てる間は使うよ。補助軸をつけてもいいし。", "Me", "Use it while you can hold it. A pencil extender works too."], ["父", "今年も毎日があっという間だった気がするよ。", "Dad", "It feels like this year just flew by."], ["母", "忙しい時ほど、あとで振り返ると早く感じるものね。", "Mum", "Busy times always seem to pass quickly when you look back."], ["私", "学級新聞って、見出しを手書きするだけでも時間かかるんだ。", "Me", "Even writing the headings by hand for our class newspaper takes ages."], ["父", "字の大きさをそろえると、読みやすくなるからな。", "Dad", "Matching the size of the lettering makes it easier to read."], ["弟", "昨日、けん玉が一回だけ成功したんだ。", "Brother", "I managed the kendama trick once yesterday."], ["私", "一回できたなら、またできるようになるよ。", "Me", "If you did it once, you'll learn to do it again."], ["母", "春にはまたどんな花が咲くか、今から楽しみね。", "Mum", "I'm already looking forward to the flowers we'll see in spring."], ["父", "寒い中で待ってるから、余計に嬉しいんだろうな。", "Dad", "Perhaps waiting through the cold makes them even more welcome."], ["私", "冬休みって長く感じるけど、遊んでるとすぐ終わる。", "Me", "Winter holidays feel long, but when you're having fun they go so fast."], ["弟", "夏休みみたいにもっと長かったらいいのに。", "Brother", "I wish they were as long as summer holidays."], ["父", "正月の挨拶は、大きな声で言うと気持ちがいいぞ。", "Dad", "It feels good to give New Year's greetings in a clear, cheerful voice."], ["弟", "僕、ちゃんと言うの練習しとこうかな。", "Brother", "Maybe I should practise saying them."], ["私", "運動会の時、応援の声ですごく喉が痛くなったよ。", "Me", "I cheered so much at sports day that my throat hurt."], ["母", "一生懸命応援したのね。", "Mum", "You really cheered your heart out."], ["弟", "図工の時間に紙で箱を作ったんだ。", "Brother", "I made a box from paper in art class."], ["父", "これからいろんな作り方を覚えられるといいな。", "Dad", "I hope you get to learn all sorts of ways to make things."], ["父", "子供の頃、貸本屋で本を選ぶのが楽しみだったな。", "Dad", "As a child, I loved choosing books at the lending shop."], ["私", "私も本棚の前だと、時間がたつの忘れるなあ。", "Me", "I lose track of time in front of bookshelves too."], ["弟", "公衆電話って十円玉を入れたら、ずっと話せるの？", "Brother", "If you put ten yen in a payphone, can you talk as long as you like?"], ["父", "時間が決まってるんだ。出先で必要な時のために覚えとくといいぞ。", "Dad", "There's a time limit. It's worth knowing in case you need to call from outside."], ["弟", "目をつぶって折り紙したら、鶴できるかな？", "Brother", "Could you make an origami crane with your eyes shut?"], ["私", "私なら、まず普通の折り紙で練習するな。", "Me", "I'd practise folding one normally first."], ["父", "年の終わりは、仕事のことも少し忘れていいな。", "Dad", "At the end of the year, it's nice to forget about work for a bit."], ["母", "家族でのんびりできる時間は大事だからね。", "Mum", "Quiet time together as a family is important."], ["私", "学校で使う上履きって、きれいにしようと思ってもすぐ汚れる。", "Me", "My indoor school shoes get dirty as soon as I clean them."], ["母", "それだけ毎日たくさん歩いてるってことね。", "Mum", "That's a sign you're walking a lot every day."], ["弟", "お正月の羽根つきって、どうやるの？", "Brother", "How do you play New Year's hanetsuki?"], ["父", "羽根を板で打ち合うんだ。うまく続くと面白いぞ。", "Dad", "You hit a shuttlecock back and forth with paddles. It's fun when you keep a rally going."], ["母", "近所の人と年末に会うと、自然と挨拶も変わるね。", "Mum", "At the end of the year, even the way we greet the neighbours changes."], ["私", "よいお年をって言うと、もう終わるんだなって思う。", "Me", "Saying 'Have a good New Year' makes it feel like the year's really ending."], ["私", "国語の作文、題が自由だと逆に悩むんだ。", "Me", "For Japanese class essays, I find a free choice of topic harder."], ["父", "好きなことを思い出して、そこから書くといいぞ。", "Dad", "Start by thinking of something you enjoy and write about that."], ["弟", "僕、来年は早起きできるかな。", "Brother", "I wonder if I'll be able to get up early next year."], ["母", "いっぺんに変えなくても、少しずつでいいんだよ。", "Mum", "You don't have to change all at once. A little at a time is fine."], ["母", "煮物は次の日の方が味が染みておいしいこともあるよ。", "Mum", "Stewed food sometimes tastes better the next day, when the flavour has soaked in."], ["父", "それで正月には、ゆっくり食べられる料理も多いんだな。", "Dad", "That's one reason so much New Year's food keeps well."], ["父", "子供の頃、鉱石のような石を集めたことがあったな。", "Dad", "As a boy, I used to collect stones that looked like minerals."], ["弟", "僕も道に変わった石があると見ちゃうよ。", "Brother", "I look at unusual stones on the road too."], ["弟", "百科事典で調べるとき、どの巻を見たらいいの？", "Brother", "How do I know which encyclopaedia volume to look in?"], ["私", "索引があるよ。言葉からページを探せるんだ。", "Me", "There's an index. It tells you which page to look on."], ["母", "冷たい風が吹く日は、首元を暖かくしておくと楽なのよ。", "Mum", "Wrapping up your neck helps when the wind is cold."], ["私", "マフラー、巻き方変えると全然違うよね。", "Me", "It feels quite different depending on how you tie your scarf."], ["父", "来年、天気がいい時に家族で散歩するのもいいな。", "Dad", "It would be nice to take a family walk on a fine day next year."], ["母", "遠くへ行かなくても、気分転換になるものね。", "Mum", "You don't have to go far for a change of scenery."], ["弟", "紙飛行機、どうしたら長く飛ぶの？", "Brother", "How do you make a paper plane fly longer?"], ["私", "左右の羽を同じくらいにして、やさしく投げてみなよ。", "Me", "Make the wings even, then try throwing it gently."], ["私", "数学って、答えが合うとちょっと嬉しいよ。", "Me", "In maths, getting the right answer feels surprisingly good."], ["父", "考え方が分かると、もっと面白くなるよ。", "Dad", "It's even more interesting when you understand the reasoning."], ["母", "お正月の準備は、家族で手分けすると楽しいね。", "Mum", "Preparing for New Year is nicer when everyone shares the work."], ["弟", "僕も、できること何かあるといいな。", "Brother", "I hope there's something I can do too."], ["父", "昔、風が強いところで凧を揚げたら、糸を持つのが大変だった。", "Dad", "I once flew a kite in a strong wind. Holding onto the string was a struggle."], ["私", "小さい凧でも、引っぱる力って意外と強いよね。", "Me", "Even a little kite pulls harder than you'd think."], ["弟", "日記に今年いちばん楽しかったことを書こうかな。", "Brother", "Maybe I'll write down the best thing that happened this year."], ["母", "一つに決まらなかったら、いくつ書いてもいいのよ。", "Mum", "If you can't pick one, write down a few."], ["私", "今年はプールに行った話をしてる友達が多かったよ。", "Me", "Lots of my friends talked about going swimming this year."], ["父", "来年も無理のない予定を立てて、みんなで楽しみたいな。", "Dad", "Next year I'd like us to make plans we can all enjoy without rushing."], ["父", "大晦日の夜は、何でも少し特別に感じるな。", "Dad", "Everything feels a little special on New Year's Eve."], ["私", "いつもと同じ話してても、なんとなく違う気分になるよ。", "Me", "Even talking about the usual things feels a bit different."], ["弟", "正月にかるたをやるなら、絶対負けないよ。", "Brother", "If we play karuta at New Year, I'm definitely not losing."], ["私", "言ったね。じゃあ後で勝負してもらおうかな。", "Me", "Oh, really? I'll have to challenge you sometime."], ["母", "年始に友達を訪ねるなら、おうちの都合を先に聞くのよ。", "Mum", "If you're visiting friends over New Year, ask what suits their families first."], ["私", "うん。みんな親戚の予定もあるだろうしね。", "Me", "Yeah. They've probably got relatives to see too."], ["私", "今年は平成五年だったんだよね。書くとき、やっと慣れたのに。", "Me", "It was Heisei 5 (1993) this year, wasn't it? I'd only just got used to writing it."], ["母", "明日からは平成六年ね。しばらく間違えちゃいそう。", "Mum", "Tomorrow it's Heisei 6 (1994). I might get it wrong for a while."], ["弟", "みかんの皮で星の形を作れそうじゃない？", "Brother", "Couldn't you make a star out of mandarin peel?"], ["私", "途中で切れないようにむくのが難しそう。", "Me", "Keeping it from tearing sounds tricky."], ["私", "今年大変だったことも、時間がたつと笑い話になるかな。", "Me", "I wonder if the things that were hard this year will seem funny later."], ["母", "全部じゃなくても、そんなこともあるかもしれないね。", "Mum", "Not everything, but some of them might."], ["父", "お年賀でお菓子を持って行くと、選ぶ時間も楽しいな。", "Dad", "Choosing sweets as a New Year's gift is enjoyable too."], ["母", "相手が喜びそうなものを考えるのがいいのよね。", "Mum", "It's nice thinking about what the other person would enjoy."], ["弟", "学校の給食でまた好きな献立が出たらいいな。", "Brother", "I hope they serve my favourite school lunch again."], ["私", "冬休み明けの献立表、楽しみになるね。", "Me", "Something to look forward to on the menu after the holidays."], ["弟", "本屋の正月号って、おまけがいっぱいあるの？", "Brother", "Do the New Year's magazine issues at the bookshop come with lots of extras?"], ["私", "号によって違うよ。中を見てから決めるんだよ。", "Me", "It depends on the issue. Look inside before you choose."], ["私", "来年は友達と、もっといろんな話ができたらいいな。", "Me", "Next year, I'd like to talk with my friends about more things."], ["母", "聞いてもらうだけじゃなく、相手の話もよく聞いてあげるといいよ。", "Mum", "Remember to listen to them carefully, not just talk yourself."], ["弟", "お父さん、将棋って何手も先を考えるんでしょ？", "Brother", "Dad, in shogi you have to think lots of moves ahead, right?"], ["父", "まず駒の動きを覚えて、一手ずつ考えれば十分だよ。", "Dad", "Start by learning how the pieces move and thinking one move at a time."], ["父", "冬になると、おでんの大根がうまいな。", "Dad", "The daikon in oden really tastes good in winter."], ["私", "汁がしみてるの、おいしいよね。", "Me", "It's delicious when it's soaked up the broth."], ["私", "部活の連絡、電話の連絡網で回すとき緊張する。", "Me", "I get nervous when I have to pass club messages along the telephone tree."], ["父", "聞いたことを紙に書いておけば、次の人に伝えやすいぞ。", "Dad", "Write down what you hear, and it'll be easier to tell the next person."], ["弟", "紙に来年の目標を書いておこうかな。", "Brother", "Maybe I'll write my goal for next year on paper."], ["父", "自分でできそうなことを一つ決めるといいぞ。", "Dad", "Choose one thing you think you can actually do."], ["私", "今年、友達に借りた本が思ったより面白かったんだ。", "Me", "A book my friend lent me this year turned out better than I expected."], ["母", "自分では選ばない本との出会いもいいものね。", "Mum", "It's lovely finding a book you wouldn't have picked yourself."], ["父", "正月の街は、普段より車が少ない道もあるな。", "Dad", "Some roads are quieter than usual at New Year."], ["弟", "歩いてると、いつもと違う感じがしそう。", "Brother", "It'll probably feel different walking along them."], ["母", "年末になると、甘いお菓子を見る機会が増えるね。", "Mum", "There are so many sweet treats around at the end of the year."], ["私", "つい目移りするけど、一つ選ぶのも楽しいよ。", "Me", "I keep changing my mind, but choosing one is fun."], ["弟", "来年は漢字をいっぱい覚えるぞ。", "Brother", "Next year I'm going to learn lots of kanji."], ["私", "書くだけじゃなく、どんな意味か覚えると忘れにくいよ。", "Me", "If you remember what they mean as well as how to write them, they stick better."], ["父", "休みの日は、ラジオの天気予報を聞いてから予定を決めるかな。", "Dad", "On holidays, perhaps I'll make plans after listening to the radio forecast."], ["母", "寒い日はおうちでのんびりも悪くないね。", "Mum", "On cold days, staying in and relaxing isn't bad either."], ["私", "今年の夏は海に行けなかったね。", "Me", "We didn't make it to the seaside this summer."], ["父", "またいつか都合が合えば行けたらいいな。", "Dad", "Maybe another time, when we can all make it."], ["弟", "夜更かしって、次の朝は眠くなっちゃうんだよね。", "Brother", "Staying up late makes you sleepy the next morning, doesn't it?"], ["母", "眠くなったら、無理せず休んでもいいんだからね。", "Mum", "If you're tired, you don't have to force yourself to stay awake."], ["私", "今年もいろいろあったけど、家でゆっくりできる時間は好きだな。", "Me", "A lot happened this year, but I do like having quiet time at home."], ["父", "そうだな。こういう時間も、大事にしたいものだ。", "Dad", "You're right. These are moments worth treasuring."]]);
const newTalkBlocks=[["line72.mp3", "line73.mp3"], ["line74.mp3", "line75.mp3"], ["line76.mp3", "line77.mp3"], ["line78.mp3", "line79.mp3"], ["line80.mp3", "line81.mp3"], ["line82.mp3", "line83.mp3"], ["line84.mp3", "line85.mp3"], ["line86.mp3", "line87.mp3"], ["line88.mp3", "line89.mp3"], ["line90.mp3", "line91.mp3"], ["line92.mp3", "line93.mp3"], ["line94.mp3", "line95.mp3"], ["line96.mp3", "line97.mp3"], ["line98.mp3", "line99.mp3"], ["line100.mp3", "line101.mp3"], ["line102.mp3", "line103.mp3"], ["line104.mp3", "line105.mp3"], ["line106.mp3", "line107.mp3"], ["line108.mp3", "line109.mp3"], ["line110.mp3", "line111.mp3"], ["line112.mp3", "line113.mp3"], ["line114.mp3", "line115.mp3"], ["line116.mp3", "line117.mp3"], ["line118.mp3", "line119.mp3"], ["line120.mp3", "line121.mp3"], ["line122.mp3", "line123.mp3"], ["line124.mp3", "line125.mp3", "line126.mp3"], ["line127.mp3", "line128.mp3"], ["line129.mp3", "line130.mp3"], ["line131.mp3", "line132.mp3"], ["line133.mp3", "line134.mp3"], ["line135.mp3", "line136.mp3"], ["line137.mp3", "line138.mp3"], ["line139.mp3", "line140.mp3"], ["line141.mp3", "line142.mp3"], ["line143.mp3", "line144.mp3"], ["line145.mp3", "line146.mp3"], ["line147.mp3", "line148.mp3"], ["line149.mp3", "line150.mp3"], ["line151.mp3", "line152.mp3"], ["line153.mp3", "line154.mp3"], ["line155.mp3", "line156.mp3"], ["line157.mp3", "line158.mp3"], ["line159.mp3", "line160.mp3"], ["line161.mp3", "line162.mp3"], ["line163.mp3", "line164.mp3"], ["line165.mp3", "line166.mp3"], ["line167.mp3", "line168.mp3"], ["line169.mp3", "line170.mp3"], ["line171.mp3", "line172.mp3"], ["line173.mp3", "line174.mp3"], ["line175.mp3", "line176.mp3"], ["line177.mp3", "line178.mp3"], ["line179.mp3", "line180.mp3"], ["line181.mp3", "line182.mp3"], ["line183.mp3", "line184.mp3"], ["line185.mp3", "line186.mp3"], ["line187.mp3", "line188.mp3"], ["line189.mp3", "line190.mp3"], ["line191.mp3", "line192.mp3"], ["line193.mp3", "line194.mp3"], ["line195.mp3", "line196.mp3"], ["line197.mp3", "line198.mp3"], ["line199.mp3", "line200.mp3"], ["line201.mp3", "line202.mp3"], ["line203.mp3", "line204.mp3"], ["line205.mp3", "line206.mp3"], ["line207.mp3", "line208.mp3"], ["line209.mp3", "line210.mp3"], ["line211.mp3", "line212.mp3"], ["line213.mp3", "line214.mp3"], ["line215.mp3", "line216.mp3"], ["line217.mp3", "line218.mp3"], ["line219.mp3", "line220.mp3"], ["line221.mp3", "line222.mp3"], ["line223.mp3", "line224.mp3"], ["line225.mp3", "line226.mp3"], ["line227.mp3", "line228.mp3"], ["line229.mp3", "line230.mp3"], ["line231.mp3", "line232.mp3"], ["line233.mp3", "line234.mp3"], ["line235.mp3", "line236.mp3"], ["line237.mp3", "line238.mp3"], ["line239.mp3", "line240.mp3"], ["line241.mp3", "line242.mp3"], ["line243.mp3", "line244.mp3"], ["line245.mp3", "line246.mp3"], ["line247.mp3", "line248.mp3"], ["line249.mp3", "line250.mp3"], ["line251.mp3", "line252.mp3"], ["line253.mp3", "line254.mp3"], ["line255.mp3", "line256.mp3"], ["line257.mp3", "line258.mp3"], ["line259.mp3", "line260.mp3"], ["line261.mp3", "line262.mp3"], ["line263.mp3", "line264.mp3"], ["line265.mp3", "line266.mp3"], ["line267.mp3", "line268.mp3"], ["line269.mp3", "line270.mp3"], ["line271.mp3", "line272.mp3"]];
const lineFiles=(a,b)=>Array.from({length:b-a+1},(_,i)=>'line'+String(a+i).padStart(2,'0')+'.mp3');
const oldTalkBlocks=[[1,4],[5,8],[9,11],[12,13],[14,17],[18,19],[20,23],...Array.from({length:12},(_,i)=>[24+4*i,27+4*i])].map(([a,b])=>lineFiles(a,b));
const voiceLines=new Map([...conversation.map((line,i)=>['line'+String(i+1).padStart(2,'0')+'.mp3',line]),...Object.entries(animeLines).map(([id,line])=>[id+'.mp3',line]),...tvConversation.map((line,i)=>['tv'+String(i+1).padStart(2,'0')+'.mp3',line])]);
let spokenIndex=0,tvIndex=0,lastTvAt=-1,talkQueue=[],talkBag=[],talkHistory=[],talkCycle=0,voiceLoads=new Map(),voiceDecodedEver=new Set(),voicePeakBuffers=0,dialogueLines=[],dialogueTick=0,clueFiles=[],priorityFiles=[],voiceReady=null,voiceRecords=new Map(),voiceBuffers=new Map(),voiceErrors=0,voiceCurrent=null,voiceTimer=null,voiceSerial=0,voiceEvents=[],voiceReplayAt=0;
const voiceAllowed=()=>!titleOpen&&!['dark','lighting','judging','failed','complete'].includes(state.phase);
function voiceLog(event,file,extra={}){voiceEvents.push({event,file,clock:performance.now()/1000,...extra});if(voiceEvents.length>240)voiceEvents.shift()}
function clueFileFor(v){return v.id==='family2'?'anomaly01.mp3':v.id==='family14'?'anomaly03.mp3':v.severity>=3?'anomaly05.mp3':v.severity===2?'anomaly04.mp3':'anomaly02.mp3'}
function dialogueTarget(file){if(state.phase!=='search'||titleOpen||atticOpen)return null;const anomaly=state.active.find(v=>v.transform.dialogue&&clueFileFor(v)===file)?.target;if(anomaly)return anomaly;if(playMode==='blind'){const who=voiceLines.get(file)?.[0];return ({'父':'family0','母':'family1','弟':'family3','テレビ':'tv'})[who]??null}return null}
function dialogueSelectionRefresh(){const ob=document.getElementById('dialogue');for(const row of ob.querySelectorAll('.dialogue-line')){let target=dialogueTarget(row.dataset.voiceFile);const selected=!!target&&state.selected.includes(target);row.classList.toggle('dialogue-selected',selected);if(row.hasAttribute('aria-pressed'))row.setAttribute('aria-pressed',String(selected))}}
function dialogueShow(){const ob=document.getElementById('dialogue');ob.replaceChildren();if(!voiceAllowed()||!dialogueLines.length){ob.hidden=true;return}ob.hidden=false;for(const file of dialogueLines.slice(-3)){const line=voiceLines.get(file);if(!line)continue;const p=document.createElement('p');p.className='dialogue-line';p.dataset.voiceFile=file;const who=document.createElement('span');who.className='dialogue-speaker';who.textContent=line[lang==='en'?2:0]+(lang==='en'?': ':'：');p.append(who,document.createTextNode(line[lang==='en'?3:1]));if(state.phase==='search'&&!atticOpen){p.classList.add('dialogue-tappable');p.tabIndex=0;p.setAttribute('role','button');p.setAttribute('aria-pressed','false');const activate=e=>{e.preventDefault();e.stopPropagation();const target=dialogueTarget(file);if(target)select(target)};p.addEventListener('click',activate);p.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')activate(e)})}ob.append(p)}dialogueSelectionRefresh()}
function currentClues(){return state.active.filter(v=>v.transform.dialogue).map(clueFileFor)}
function voiceSubtitle(file=null){let files=clueFiles.filter(f=>f!==file);if(file)files.push(file);dialogueLines=files.filter(f=>voiceLines.has(f));dialogueShow()}
const VOICE_BUFFER_CAP=16;
function voiceEvict(){while(voiceBuffers.size>VOICE_BUFFER_CAP){let drop=[...voiceBuffers.keys()].find(f=>f!==voiceCurrent?.file&&!priorityFiles.includes(f)&&!talkQueue.slice(0,2).includes(f));if(!drop)drop=voiceBuffers.keys().next().value;voiceBuffers.delete(drop)}voicePeakBuffers=Math.max(voicePeakBuffers,voiceBuffers.size)}
function voiceLoad(file){if(voiceBuffers.has(file)){let b=voiceBuffers.get(file);voiceBuffers.delete(file);voiceBuffers.set(file,b);return Promise.resolve(b)}if(voiceLoads.has(file))return voiceLoads.get(file);const job=(async()=>{try{let r=await fetch('./voice/'+file);if(!r.ok)throw Error('missing');let b=await soundContext.decodeAudioData(await r.arrayBuffer());voiceBuffers.set(file,b);voiceDecodedEver.add(file);voiceEvict();return b}catch(e){voiceErrors++;return null}finally{voiceLoads.delete(file)}})();voiceLoads.set(file,job);return job}
function voicePrefetch(files){for(const f of [...new Set(files)].slice(0,4))if(voiceRecords.has(f))voiceLoad(f)}
function shuffleTalk(list){let a=list.map(x=>x.slice());for(let i=a.length-1;i>0;i--){const j=crypto.getRandomValues(new Uint32Array(1))[0]%(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
function resetTalk(){talkCycle=0;talkQueue=oldTalkBlocks[0].slice();talkBag=shuffleTalk([...oldTalkBlocks.slice(1),...newTalkBlocks]);talkHistory=[talkQueue[0]]}
resetTalk();
function nextTalkBlock(){if(!talkBag.length){talkCycle++;talkBag=shuffleTalk([...oldTalkBlocks,...newTalkBlocks]);if(talkBag[0]?.[0]===talkHistory.at(-1)&&talkBag.length>1)[talkBag[0],talkBag[1]]=[talkBag[1],talkBag[0]]}talkQueue=talkBag.shift().slice();talkHistory.push(talkQueue[0]);if(talkHistory.length>240)talkHistory.shift();voicePrefetch([...talkQueue,...(talkBag[0]||[]).slice(0,1)])}
function voiceInit(){if(voiceReady)return voiceReady;
 voiceReady=(async()=>{try{let r=await fetch('./voice/VOICE-MANIFEST.json');if(!r.ok)throw Error('manifest');let m=await r.json();
 const tracks=m.tracks.filter(t=>voiceLines.has(t.file)&&voiceLines.get(t.file)[0]===t.role&&voiceLines.get(t.file)[1]===t.text);
 if(tracks.length!==voiceLines.size)throw Error('voice script mismatch');for(const t of tracks)voiceRecords.set(t.file,t);if(!soundContext)throw Error('context unavailable');
 const first=talkQueue[0]||'line01.mp3';await voiceLoad(first);voicePrefetch([...talkQueue.slice(1,3),'anomaly01.mp3','anomaly02.mp3']);voicePrefetch(['anomaly03.mp3','anomaly04.mp3','anomaly05.mp3','tv01.mp3']);
 }catch(e){voiceErrors++}})();return voiceReady}
function voiceCancel(reason='transition'){voiceSerial++;clearTimeout(voiceTimer);voiceTimer=null;let prev=voiceCurrent;voiceCurrent=null;if(!prev)return;voiceLog('stop',prev.file,{reason,elapsed:(performance.now()-prev.started)/1000});if(prev.source){try{let t=soundContext.currentTime;prev.gain.gain.cancelScheduledValues(t);prev.gain.gain.setValueAtTime(prev.gain.gain.value,t);prev.gain.gain.linearRampToValueAtTime(0,t+.06);prev.source.stop(t+.065)}catch(e){}}}
function voicePlay(file,fixture=false){if(!voiceAllowed()||!voiceLines.has(file))return false;voiceCancel('replace');let token=++voiceSerial;const record=voiceRecords.get(file);let current={file,started:performance.now(),duration:record?.duration??4.2,source:null,gain:null,fixture,pending:true};voiceCurrent=current;dialogueTick++;
 function ended(){if(token!==voiceSerial||voiceCurrent!==current)return;voiceLog('end',file,{elapsed:(performance.now()-current.started)/1000,duration:current.duration});voiceCurrent=null;if(!fixture)voiceTimer=setTimeout(()=>voiceAdvance(),420)}
 function start(buf){if(token!==voiceSerial||voiceCurrent!==current)return;if(!voiceAllowed()){voiceCurrent=null;if(file.startsWith('line')&&!fixture)talkQueue.unshift(file);return}
  current.pending=false;current.started=performance.now();current.duration=buf?.duration??current.duration;voiceSubtitle(file);
  if(buf&&soundContext?.state==='running'){try{let src=soundContext.createBufferSource(),g=soundContext.createGain();src.buffer=buf;g.gain.value=file.startsWith('tv')?.17:.53;src.connect(g).connect(soundContext.destination);current.source=src;current.gain=g;src.onended=()=>{try{src.disconnect();g.disconnect()}catch(e){}ended()};src.start(soundContext.currentTime+.070);voiceLog('start',file,{duration:current.duration,actual:true});return}catch(e){voiceErrors++}}
  voiceLog('start',file,{duration:current.duration,actual:false});voiceTimer=setTimeout(ended,Math.max(900,current.duration*1000));}
 if(voiceBuffers.has(file))start(voiceBuffers.get(file));else voiceLoad(file).then(start);return true}
function voiceAdvance(){if(!voiceAllowed()||voiceCurrent)return;clearTimeout(voiceTimer);voiceTimer=null;
 if(priorityFiles.length){voicePrefetch(priorityFiles);voicePlay(priorityFiles.shift());return}
 if(clueFiles.length&&dialogueTick>=voiceReplayAt){priorityFiles=clueFiles.slice();voiceReplayAt=dialogueTick+clueFiles.length+3;voicePlay(priorityFiles.shift());return}
 if(!talkQueue.length){if(spokenIndex>0&&lastTvAt!==spokenIndex){lastTvAt=spokenIndex;voicePlay('tv'+String(tvIndex++%tvConversation.length+1).padStart(2,'0')+'.mp3');voicePrefetch((talkBag[0]||[]).slice(0,2));return}nextTalkBlock()}
 const file=talkQueue.shift();spokenIndex++;voicePlay(file);voicePrefetch([...talkQueue.slice(0,3),...(talkBag[0]||[]).slice(0,1)])
}
function dialogueStep(forceAnomaly=false){if(!voiceAllowed())return;
 if(forceAnomaly){let next=currentClues(),changed=next.join('|')!==clueFiles.join('|');clueFiles=next;
  if(changed){priorityFiles=next.slice();voiceReplayAt=dialogueTick+next.length+3;if(voiceCurrent&&(next.length||voiceCurrent.file.startsWith('anomaly'))){const old=voiceCurrent;if(old.file.startsWith('line')&&((performance.now()-old.started)/1000<old.duration*.55||old.pending))talkQueue.unshift(old.file);voiceCancel('bell/anomaly priority')}voicePrefetch(next);voiceSubtitle(voiceCurrent?.file??null)}else if(voiceCurrent){voiceSubtitle(voiceCurrent.file)}
 }
 if(voiceCurrent)return;voiceSubtitle();voiceInit().then(()=>{if(voiceAllowed()&&!voiceCurrent)voiceAdvance()})}
function voiceFixture(file){if(!qaMode||!voiceLines.has(file)||!voiceAllowed()||!voiceRecords.has(file))return false;return voicePlay(file,true)}
const $=id=>document.getElementById(id);let lang='ja';try{if(localStorage.getItem(qaMode?'heisei108.language.qa':'heisei108.language')==='en')lang='en'}catch(e){}
const words={'同じ鐘から再挑戦します。':'Retrying the same bell.',
 '最初の鐘が鳴る前に、この部屋と家族の様子をよく覚えましょう。':'Before the first bell, take your time and remember the room and your family.',
 '選択を取り消しました。':'Selection removed.',
 '場所を選択しました。次の鐘で判定します。':'Location selected. It will be checked when you ring the next bell.',
 '試遊失敗：即アウト型の異変を見逃した。':'Game over: you missed a game-ending anomaly.',
 '明けましておめでとうございます。108回目の異変を発見しました。':'Happy New Year. You found the anomalies at the 108th bell.',
 '明けましておめでとうございます。27回目の異変を発見しました。':'Happy New Year. You found the anomalies at the 27th bell.',
 '最終判定は未達。選択を見直してください。鐘は追加で鳴りません。':'Not quite. Review your selections. No further bell will ring.',
 '鐘が鳴り、部屋が暗くなった。':'The bell rings. The room goes dark.',
 '部屋が明るくなる。':'The light returns.',
 '異変をタップして選択。次の鐘で判定します。':'Tap anomalies to select them. Ring the next bell to check your choices.',
 'QA専用テスト開始位置':'QA fixture start'
};
let lastMessage='最初の鐘が鳴る前に、この部屋と家族の様子をよく覚えましょう。';
function localize(){
 const en=lang==='en';document.documentElement.lang=lang;$('hud').querySelector('h1').textContent=en?'New Year’s Eve':'大晦日';$('bellProgress').setAttribute('aria-label',en?'Progress':'進行状況');$('viewControls').setAttribute('aria-label',en?'View controls':'視点操作');$('viewMinus').setAttribute('aria-label',en?'Zoom out':'縮小');$('viewPlus').setAttribute('aria-label',en?'Zoom in':'拡大');$('viewReset').textContent=en?'Reset view':'視点を戻す';$('clearSelection').textContent=en?'Clear':'解除';$('judgementNext').textContent=en?'Continue':'次へ';if(!assetsReady)loadingLabel.textContent=en?'Loading room…':'部屋を読み込み中…';$('langJa').setAttribute('aria-pressed',String(!en));$('langEn').setAttribute('aria-pressed',String(en));
 $('titleCopy').innerHTML=en?'An ordinary New Year’s Eve.<br>Something is changing.':'いつもの年越しが、<br>少しずつ変わっていく。';
 $('intro').textContent=en?`Japan in the early Heisei era, in the 1990s. A family shares year-end soba as the temple bell rings ${runLimit()} times in ${playMode==='short'?'short mode':'full mode'}. Both modes share all ${variants.length} anomaly types; short mode draws a new selection for each run. Before the first bell, remember the normal room and family. There are one to three active anomalies at each bell, and the actual count is shown at the top right. Tap anomalies to select them, then ring the next bell to check. ${playMode==='short'?'In short mode a newly introduced anomaly appears only once per run.':'In full mode all '+variants.length+' types are scheduled, and an anomaly can appear again at a later bell.'} A missed progressive anomaly can continue and worsen. There is no time limit. The clock advances from 11:29 p.m. to midnight; the final bell is followed by a final check, not another bell. Missing a game-ending anomaly stops your run, but you can retry the same bell.`:`平成初期の日本。家族で年越しそばを囲み、${playMode==='short'?'短編モード':'完全モード'}では除夜の鐘を${runLimit()}回鳴らします。異変は両モード共通の${variants.length}種類。短編では毎回その中から異なる異変が選ばれます。最初の鐘の前に正常な部屋と家族を覚えてください。鐘ごとに1〜3箇所の異変があり、実際の異変数を右上に表示します。異変をタップで選び「次の鐘」で判定します。${playMode==='short'?'短編では同じ新規異変は1プレイに一度だけ。':'完全モードでは全'+variants.length+'種類を割り当て、同じ異変が別の鐘で再び起きることもあります。'}見逃した段階型は継続し、悪化することがあります。制限時間はありません。部屋の時計は23時29分から午前0時へ進み、最後の鐘の後は最終判定のみで鐘は追加されません。即アウト型を見逃した時は同じ鐘から再挑戦できます。`;
 if(playMode==='blind')$('intro').textContent=en?'Endless New Year’s Eve Mode (No Hints): Each bell has zero to two anomalies. Select every anomaly and no incorrect locations, then check. If there is no anomaly, leave everything unselected. No anomaly repeats within one uninterrupted streak. If you fail, you are sent back to the first bell and anomalies may repeat in the new streak. Ten correct decisions in a row clear the mode. Your accumulated failures determine which of five endings you receive. No hints, no anomaly count, no time limit.':'終わらない大晦日モード（ヒントなし）：異変は0〜2個。異変があるときはすべて正しく選び、誤選択なしで判定してください。異変がないときは何も選ばず判定します。連続正解中は同じ異変が再出現しません。失敗すると最初に戻り、次の挑戦では同じ異変が再出現することがあります。10回連続正解でクリア。挑戦中の失敗回数で5つのエンディングに分岐します。ヒント・異変数表示・制限時間はありません。';
 $('intro').textContent+=en?' Points: ordinary 10, difficult 20; a correct empty bell earns 5 in No Hints mode. Incorrect selections earn no points; a failed No Hints streak resets the score.':' ポイント：通常10、難しい異変20。ヒントなしで異変なしを正解すると5ポイント。誤選択がある判定は加点なし、ヒントなしの失敗でポイントはリセットされます。';
 $('intro').textContent+=en?' Lighting and ambient sounds grow more unsettling as bells pass. These changes and late bell interludes are not anomalies. Waiting does not advance the bell.':'鐘が進むと照明・背景音が不穏になります。この演出と終盤の暗転演出は異変ではありません。待っても鐘は進みません。';
 $('startBlind').textContent=en?'Endless New Year’s Eve Mode (No Hints)':'終わらない大晦日モード（ヒントなし）';$('startGame').textContent=en?'Full · 108 bells':'完全モード 108回';$('startShort').textContent=en?'Short · 27 bells':'短編モード 27回';$('introHeading').textContent=en?'How to play':'遊び方';$('introBack').textContent=en?'Back':'戻る';$('beginGame').textContent=en?'Start game':'ゲーム開始';$('titleGuide').textContent=en?'Drag to look around. Pinch or use the mouse wheel to zoom. Japanese voices with English subtitles.':'ドラッグで見回す。ピンチ／ホイールで拡大。';
 $('titleCredit').textContent=en?'Credits':'クレジット';$('titleCredit').href='credits.html?lang='+lang;$('credit').href='credits.html?lang='+lang;$('credit').textContent=en?'Bell: Jnn / CC BY 2.1 JP':'鐘：Jnn / CC BY 2.1 JP';
 $('hudGuide').textContent=en?'Drag to look • Pinch / wheel to zoom':'ドラッグで見回す・ピンチ／ホイールで拡大';$('clearPromo').setAttribute('aria-label',en?'More games by the creator':'作者の作品');$('titleScreen').setAttribute('aria-label',en?'Title screen':'タイトル画面');$('credit').title=en?'Chōmeiji Temple bell (Jnn, 2006), single strike extracted, DC removal, low-pass filter, fade. CC BY 2.1 JP https://creativecommons.org/licenses/by/2.1/jp/':'長命寺の梵鐘（Jnn 2006）、一打切出し・DC除去・ローパス・フェード、CC BY 2.1 JP https://creativecommons.org/licenses/by/2.1/jp/';$('bellLabel').textContent=en?'New Year’s bell':'除夜の鐘';$('retry').textContent=en?'Play again':'試遊をやり直す';
 for(const e of document.querySelectorAll('.promo-heading'))e.textContent=en?'Games by HimanekoGames':'ひまねこゲームズの作品';
 for(const e of document.querySelectorAll('.promo-moon'))e.textContent=en?'Tails After Dark':'月夜のしっぽ';
 for(const e of document.querySelectorAll('.promo-card')){const a=e.querySelector('.promo-booth'),b=e.querySelector('.promo-itch');e.append(...(en?[b,a]:[a,b]))}
 $('endingRetry').textContent=en?'Play again':'もう一度プレイ';$('endingContinue').textContent=en?'Retry this bell':'続きから';$('endingTitle').textContent=en?'Back to title':'タイトルへ';$('endingPanel').setAttribute('aria-label',en?'Game ended':'ゲーム終了');
 trophyRefresh();show(lastMessage);dialogueShow()
}
// R30: an explicitly separate, visual-only ambience layer driven by bell progress, never by elapsed play time.
// No transforms, geometry, target IDs, hit tests, anomaly schedule, score, or persistence are changed.
const r30Grades=[
 {name:['穏やかな年越し','Quiet year-end'],exposure:1.04,edge:0,cold:0,shade:0,wind:1,room:1,tick:1,tv:1,rumble:0},
 {name:['不穏な気配','Growing unease'],exposure:.99,edge:.16,cold:.035,shade:.09,wind:1.12,room:1.12,tick:.9,tv:.92,rumble:0},
 {name:['息苦しい静寂','Unsettling silence'],exposure:.91,edge:.29,cold:.065,shade:.18,wind:1.28,room:1.25,tick:.68,tv:.78,rumble:.25},
 {name:['深まる恐怖','Deepening dread'],exposure:.83,edge:.46,cold:.095,shade:.28,wind:1.45,room:1.4,tick:.48,tv:.60,rumble:.65},
 {name:['最後の鐘','The final bell'],exposure:.77,edge:.58,cold:.115,shade:.38,wind:1.6,room:1.5,tick:.34,tv:.45,rumble:1}
];
function r30Level(){if(titleOpen||atticOpen||['failed','complete'].includes(state.phase))return 0;const n=state.count,limit=runLimit();if(n>=limit)return 4;if(n/limit>=.75)return 3;if(n/limit>=.40)return 2;if(n/limit>=.16)return 1;return 0}
function r30SoundFactor(info){if(!info.loop)return 1;const q=r30Grades[r30Level()],voiceDucking=voiceCurrent?.source?.buffer?.duration?.valueOf()? .55:1;switch(info.name){case 'winter-wind':return q.wind;case 'quiet-room':return q.room;case 'clock-tick':return q.tick;case 'tv-room-hum':return q.tv;case 'room-rumble':return q.rumble*voiceDucking;default:return 1}}
const r30Layer=document.getElementById('r30Atmosphere');
// R30B: transitional scares are deliberately outside inspection. Only two bell milestones, never while waiting.
const r30Interlude=document.getElementById('r30Interlude'),r30InterludeFace=document.getElementById('r30InterludeFace'),r30InterludeCaption=document.getElementById('r30InterludeCaption');
const r30FaceAssets=['./r29-faces/door.webp','./r29-faces/window.webp'];
for(const src of r30FaceAssets){const pre=new Image();pre.src=src}
function r30InterludeEnd(){r30Interlude.hidden=true;r30Interlude.classList.remove('approach','final')}
function r30InterludeStart(){
 r30InterludeEnd();
 const n=state.count,limit=runLimit(),final=n===limit,late=n===Math.ceil(limit*.75);
 if(titleOpen||atticOpen||(!late&&!final))return 420;
 const id=final?1:0;
 r30InterludeFace.src=r30FaceAssets[id];
 r30InterludeCaption.textContent=lang==='en'?'Bell interlude · not an anomaly':'鐘の演出（異変ではありません）';
 r30Interlude.classList.add(final?'final':'approach');r30Interlude.hidden=false;
 // Existing sound only, moderate gain, no new external audio. Existing gong remains unchanged.
 playSfx('spirit-breath',final?.18:.11,false,null);
 return final?1200:960;
}

let r30LastKey='',r30PreviousLevel=-1;
function r30Sync(){
 if(state.phase!=='dark'||titleOpen||atticOpen)r30InterludeEnd();
 const level=r30Level(),q=r30Grades[level],globalActive=state.active.some(v=>r29GlobalIds.has(v.id));
 const visible=!titleOpen&&!atticOpen&&['ready','lighting','search'].includes(state.phase);
 // R29's blackout and monochrome are actual global anomalies; no ambient grade may mask either.
 const grade=visible&&!globalActive?q:r30Grades[0];
 const key=[level,visible,globalActive].join('|');
 if(key!==r30LastKey){r30LastKey=key;renderer.toneMappingExposure=grade.exposure;
  r30Layer.style.setProperty('--r30-edge',grade.edge);r30Layer.style.setProperty('--r30-cold',grade.cold);r30Layer.style.setProperty('--r30-shadow',grade.shade);
 }
 if(level!==r30PreviousLevel){r30PreviousLevel=level;if(level>=2)ambientStart()}
}
function chooseLanguage(v){atticTapCount=0;lang=v;try{localStorage.setItem(qaMode?'heisei108.language.qa':'heisei108.language',lang)}catch(e){}localize()}
$('langJa').addEventListener('click',()=>chooseLanguage('ja'));$('langEn').addEventListener('click',()=>chooseLanguage('en'));
function show(text){lastMessage=text;const en=lang==='en';$('scoreHud').textContent=(en?'Score: ':'ポイント：')+state.score+' pt';
 const searching=state.phase==='search',playing=['ready','search'].includes(state.phase);
 $('viewControls').hidden=!playing;
 $('selectionControls').hidden=!searching;
 $('selectionCount').textContent=(en?'Selected: ':'選択：')+state.selected.length;
 $('clearSelection').disabled=!state.selected.length;
 $('bellProgress').max=runLimit();$('bellProgress').value=playMode==='blind'?state.loopStreak:state.count;document.body.classList.toggle('memory-phase',state.phase==='ready');document.body.classList.toggle('ended-phase',['failed','complete'].includes(state.phase));document.body.classList.toggle('transition-phase',['dark','lighting','judging'].includes(state.phase));const showAnomalyCount=playMode!=='blind'&&state.active.length>0&&['dark','lighting','search','judging'].includes(state.phase);const anomalyHud=$('anomalyHud');anomalyHud.textContent=showAnomalyCount?(en?'Anomalies: '+state.active.length:'異変 '+state.active.length+'個'):'';anomalyHud.hidden=!showAnomalyCount;anomalyHud.setAttribute('aria-hidden',String(!showAnomalyCount));msg.textContent=en?(words[text]??text):text;countEl.textContent=playMode==='blind'?state.loopStreak:state.count;$('bellLabel').textContent=playMode==='blind'?(en?'Correct streak':'連続正解'):(en?'New Year’s bell':'除夜の鐘');$('bellLimit').textContent=runLimit();remainEl.textContent=state.phase==='ready'?(en?'Look around freely. There is no time limit.':'自由に見回してください。制限時間はありません。'):state.phase==='search'?'':'';
btn.disabled=!['ready','search'].includes(state.phase);btn.textContent=en?(state.phase==='complete'?'Welcome to the New Year':state.phase==='search'?(state.count===runLimit()?'Final check':'Next bell (check selections)'):'Ready / first bell'):(state.phase==='complete'?'新年を迎えた':state.phase==='search'?(state.count===runLimit()?'最終判定':'次の鐘（選択を判定）'):'覚えた／最初の鐘');if(playMode==='blind'&&state.phase==='search')btn.textContent=en?'Check decision':'判定する';retry.hidden=true;if(['dark','lighting','judging','failed','complete'].includes(state.phase))document.getElementById('dialogue').hidden=true;trophyEl.textContent=(en?'Trophies (trial) ':'仮トロフィー ')+(Number(trophy.discovered.length>0)+Number(playMode==='short'?trophy.short.clear:trophy.clear)+Number(playMode==='short'?trophy.short.perfect:trophy.perfect))+'/3'+(en?' (Discovered ':'（発見 ')+new Set(trophy.discovered).size+'/'+allTypeCount()+(en?')':'）');r30Sync()}
// R12 count only unique missed anomaly appearances per bell, independent of the old perfect-run penalty.
const END_THRESHOLDS=Object.freeze({end2:1,end3:6});
const R32_BLIND_END_THRESHOLDS=Object.freeze({end2:1,end3:3,end4:6,end5:10});
function blindEndingFor(n){return n>=R32_BLIND_END_THRESHOLDS.end5?'END5':n>=R32_BLIND_END_THRESHOLDS.end4?'END4':n>=R32_BLIND_END_THRESHOLDS.end3?'END3':n>=R32_BLIND_END_THRESHOLDS.end2?'END2':'END1'} // owner can adjust later
const END_PHOTOS=Object.freeze({END1:'endings/Oomisoka-END1-portrait.png',END2:'endings/Oomisoka-END2-portrait.png',END3:'endings/Oomisoka-END3-portrait.png',END4:'endings/Oomisoka-END4-portrait.png',END5:'endings/Oomisoka-END5-portrait.png'}); // private until owner approves
function endingFor(n){return n>=END_THRESHOLDS.end3?'END3':n>=END_THRESHOLDS.end2?'END2':'END1'}
function resultText(id){const en=lang==='en';return id==='END1'?(en?'Happy New Year.':'明けましておめでとう。'):id==='END2'?(en?'A new year begins.':'新しい年が、始まる。'):id==='END3'?(en?'A family photograph.':'家族写真。'):id==='END4'?(en?'A new year should have begun.':'新年を迎えたはずだった。'):id==='END5'?(en?'New Year’s Eve is not over.':'まだ、大晦日は終わらない。'):(en?'You missed an anomaly.':'異変を見逃した。')}
function closeEnding(){ $('endingScore').hidden=true;$('endingPanel').hidden=true;$('endingContinue').hidden=true;$('endingPause').hidden=false;$('endingPhoto').hidden=true;$('endingPhoto').removeAttribute('src');$('endingPlaceholder').hidden=true;$('endingLabel').hidden=true;$('endingMode').hidden=true;$('endingCaption').hidden=true;$('endingActions').hidden=true; }
function revealEnding(id){
 closeEnding();const g=generation;const en=lang==='en';$('endingPanel').hidden=false;$('endingContinue').hidden=!!id||!roundCheckpoint;$('endingPanel').scrollTop=0;$('endingPause').textContent='';
 const activeBell=id&&Number.isFinite(bellAudio.duration)&&!bellAudio.paused?Math.max(0,bellAudio.duration-bellAudio.currentTime):0;
 setTimeout(()=>{if(generation!==g||!['complete','failed'].includes(state.phase))return;
  $('endingPause').hidden=true;$('endingLabel').textContent=id||'GAME OVER';$('endingLabel').hidden=false;$('endingMode').textContent=en?(playMode==='blind'?'Endless New Year’s Eve Mode (No Hints)':playMode==='short'?'Short mode · 27 bells':'Full mode · 108 bells'):(playMode==='blind'?'終わらない大晦日モード（ヒントなし）':playMode==='short'?'短編モード 27回':'完全モード 108回');if(playMode==='blind'&&id)$('endingLabel').textContent=id;$('endingMode').hidden=false;$('endingCaption').textContent=resultText(id)+(playMode==='blind'&&id?(en?' · Failures: ':'・失敗回数：')+state.loopFailures:'');$('endingCaption').hidden=false;$('endingScore').textContent=(en?'Score: ':'ポイント：')+state.score+' pt · '+(en?'Best clear: ':'最高クリア：')+bestScore()+' pt';$('endingScore').hidden=false;
  const showActions=()=>setTimeout(()=>{if(generation===g&&['complete','failed'].includes(state.phase))$('endingActions').hidden=false},id?3200:1600);
  if(id){const img=$('endingPhoto');img.src=END_PHOTOS[id];img.alt=en?'Family photograph':'家族写真';img.decode().then(()=>{if(generation===g){img.hidden=false;showActions()}}).catch(()=>{if(generation===g){$('endingPlaceholder').textContent=en?'The photograph could not be loaded.':'写真を読み込めませんでした。';$('endingPlaceholder').hidden=false;showActions()}})}else showActions();
 },id?Math.max(1400,activeBell*1000+300):1200)
}
function fail(why){voiceCancel('game over');stopSounds(soundLoops);stopSounds(soundOneshots);state.phase='failed';generation++;overlay.classList.remove('dark');show('試遊失敗：'+why);revealEnding(null)}
function finish(){voiceCancel('clear');stopSounds(soundLoops);stopSounds(soundOneshots);state.phase='complete';state.ending=playMode==='blind'?blindEndingFor(state.loopFailures):endingFor(state.missedAnomalyCount);recordRunCompletion(state.ending);persist();show(playMode==='blind'?(lang==='en'?'Ten correct decisions in a row.':'10回連続正解。'):playMode==='short'?'明けましておめでとうございます。27回目の異変を発見しました。':'明けましておめでとうございます。108回目の異変を発見しました。');revealEnding(state.ending)}
function removeMarkers(){for(let o of foundMarkers){scene.remove(o);o.geometry.dispose();o.material.dispose()}foundMarkers=[]}
function updateMarkerView(){for(const m of foundMarkers){m.quaternion.copy(camera.quaternion);const d=camera.position.distanceTo(m.position),radius=innerWidth<700?12:14;m.scale.setScalar(THREE.MathUtils.clamp(2*d*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*radius/(Math.max(1,innerHeight)*.064),.18,2.0))}}
function updateMarkers(){removeMarkers();for(let target of state.selected){let o=targets.get(target);if(!o)continue;const center=selectionPoints.get(target)?.clone()||new THREE.Box3().setFromObject(o).getCenter(new THREE.Vector3());let m=new THREE.Mesh(new THREE.RingGeometry(.045,.064,32),new THREE.MeshBasicMaterial({color:0xf9bc70,depthTest:false,depthWrite:false,transparent:true,opacity:.95,side:THREE.DoubleSide}));m.position.copy(center);m.renderOrder=100;scene.add(m);foundMarkers.push(m)}updateMarkerView()}
function select(target,point){if(state.phase!=='search'||!target||!targets.has(target))return;
 // Neutral click ring follows the actual hit surface, never indicates whether the target is an anomaly.
 const i=state.selected.indexOf(target);if(i>=0){state.selected.splice(i,1);selectionPoints.delete(target)}else{state.selected.push(target);if(point)selectionPoints.set(target,point.clone())}
 updateMarkers();r29GlobalMarker.hidden=!r29WholeRoomLive()||!state.selected.includes('shade');if(!r29GlobalMarker.hidden&&point){const p=point.clone().project(camera);r29GlobalMarker.style.left=((p.x+1)*innerWidth/2)+'px';r29GlobalMarker.style.top=((1-p.y)*innerHeight/2)+'px';}dialogueSelectionRefresh();show(i>=0?'選択を取り消しました。':'場所を選択しました。次の鐘で判定します。');
}
const severityFactors=[.35,.65,1]; // tentative 3 visual levels, no timer and no automatic death at max.
function captureRoundCheckpoint(){roundCheckpoint={count:state.count,active:state.active.map(v=>({...v})),misses:state.misses,missedAnomalyCount:state.missedAnomalyCount,missedAnomalyKeys:state.missedAnomalyKeys.slice(),judged:state.judged,runDiscovered:state.runDiscovered.slice(),previousRound:state.previousRound.slice(),seenNew:state.seenNew.slice(),pendingNew:state.pendingNew.slice(),pendingAchievements:state.pendingAchievements.slice(),lastJudgement:state.lastJudgement?{...state.lastJudgement}:null}}
function retryCurrentBell(){if(playMode==='blind'){reset();return}if(state.phase!=='failed'||!roundCheckpoint||roundCheckpoint.count!==state.count)return;const cp=roundCheckpoint;generation++;stopSounds(soundOneshots);stopSounds(soundLoops);voiceCancel('retry current bell');closeEnding();closeTrophy();restoreAll();state.count=cp.count;state.active=cp.active.map(v=>({...v}));state.misses=cp.misses;state.missedAnomalyCount=cp.missedAnomalyCount;state.missedAnomalyKeys=cp.missedAnomalyKeys.slice();state.judged=cp.judged;state.runDiscovered=cp.runDiscovered.slice();state.previousRound=cp.previousRound.slice();state.seenNew=cp.seenNew.slice();state.pendingNew=cp.pendingNew.slice();state.pendingAchievements=cp.pendingAchievements.slice();state.lastJudgement=cp.lastJudgement?{...cp.lastJudgement}:null;state.ending=null;state.selected=[];state.found=[];state.phase='search';$('judgementPanel').hidden=true;overlay.classList.remove('dark');setStoryClock(state.count,true);for(const v of state.active){applyChange(v,v.kind==='gradual'?severityFactors[(v.severity||1)-1]:1);activeChanges.push(v)}dialogueLines=[];clueFiles=[];priorityFiles=[];voiceReplayAt=0;show('同じ鐘から再挑戦します。');ambientStart();dialogueStep(true);anomalySounds()}
function returnToTitle(){if(atticOpen)atticExit();titleOpen=true;reset();stopSounds(soundOneshots);stopSounds(soundLoops);voiceCancel('title');titleScreen.hidden=false;titleInner.hidden=false;introPanel.hidden=true;document.body.classList.add('opening');document.body.classList.remove('attic-mode');yaw=-.95;pitch=-.065;zoom=1;view();startGame.focus({preventScroll:true})}
function adjudicateBlind(){
 const correct=state.active.filter(v=>state.selected.includes(v.target)),missed=state.active.filter(v=>!state.selected.includes(v.target)),wrong=state.selected.filter(t=>!state.active.some(v=>v.target===t)),ok=!wrong.length&&missed.length===0&&correct.length===state.active.length;
 if(!ok){state.loopFailures++;state.blindSeen=[];state.previousRound=[]}state.loopStreak=ok?state.loopStreak+1:0;awardPoints(correct,wrong,missed,true);state.judged++;state.found=correct.map(v=>v.id);
 for(const v of correct){if(!state.runDiscovered.includes(v.id))state.runDiscovered.push(v.id);if(!trophy.discovered.includes(v.id))trophy.discovered.push(v.id)}
 trophy.blind.best=Math.max(trophy.blind.best,state.loopStreak);const finished=state.loopStreak===10;if(finished){recordRunCompletion(blindEndingFor(state.loopFailures));saveBestScore()}persist();
 state.lastJudgement={round:state.count,correct:state.found.slice(),missed:missed.map(v=>v.id),wrong:wrong.slice(),fatal:false};return {round:state.count,correct:[],missedCount:0,wrongCount:0,fatal:false,finished,unlocked:[],carry:[],blind:true,ok,streak:state.loopStreak,failures:state.loopFailures}
}
function adjudicate(){
 if(playMode==='blind')return adjudicateBlind();
 const before=allAchievementFlags(),correct=state.active.filter(v=>state.selected.includes(v.target)),missed=state.active.filter(v=>!state.selected.includes(v.target)),wrong=state.selected.filter(t=>!state.active.some(v=>v.target===t));
 if(missed.some(v=>v.kind==='fatal')){state.lastPoints=0;state.found=correct.map(v=>v.id);state.lastJudgement={round:state.count,correct:state.found.slice(),missed:missed.map(v=>v.id),wrong:wrong.slice(),fatal:true};return {round:state.count,correct,missedCount:missed.length,wrongCount:wrong.length,fatal:true,finished:false,unlocked:[],carry:[]}}
 awardPoints(correct,wrong,missed);state.found=correct.map(v=>v.id);state.misses+=missed.length+wrong.length;state.judged++;
 for(const v of missed){const key=state.count+":"+v.id;if(!state.missedAnomalyKeys.includes(key)){state.missedAnomalyKeys.push(key);state.missedAnomalyCount++}}
 state.lastJudgement={round:state.count,correct:state.found.slice(),missed:missed.map(v=>v.id),wrong:wrong.slice(),fatal:missed.some(v=>v.kind==='fatal')};
 for(let v of correct){if(!state.runDiscovered.includes(v.id))state.runDiscovered.push(v.id);if(!trophy.discovered.includes(v.id))trophy.discovered.push(v.id)}
 const finished=state.count===runLimit()&&!missed.length&&!wrong.length;
 if(finished){recordRunCompletion(endingFor(state.missedAnomalyCount));saveBestScore()}
 const after=allAchievementFlags(),unlocked=[...new Set([...state.pendingAchievements,...after.flatMap((x,i)=>x&&!before[i]?[i]:[])])];state.pendingAchievements=[];persist();
 return {round:state.count,correct,missedCount:missed.length,wrongCount:wrong.length,fatal:state.lastJudgement.fatal,finished,unlocked,carry:missed.filter(v=>v.kind==='gradual').map(v=>({...v,severity:Math.min(3,(v.severity||1)+1)}))}
}
const achievementNamesJA=['異変を初発見','異変30種発見','全異変'+allTypeCount()+'種（旧達成維持）','108回目の鐘を迎える','END1','END2','END3','全7条件達成（トロコン）'];
const achievementNamesEN=['First anomaly discovered','30 different anomalies','Discover all '+allTypeCount()+' types (legacy unlock retained)','Reach the 108th bell','END1','END2','END3','All seven achievements unlocked'];
function presentJudgement(result){
 const en=lang==='en',g=++generation;state.phase='judging';r29GlobalMarker.hidden=true;overlay.classList.add('dark');btn.disabled=true;show('');
 const panel=$('judgementPanel'),list=$('judgementNames'),ach=$('judgementUnlock'),next=$('judgementNext');
 const clean=result.blind?result.ok:!result.fatal&&!result.wrongCount&&!result.missedCount;
 panel.dataset.result=clean?'correct':result.fatal?'fatal':'missed';
 let advanceTimer;const advance=(callback,delay)=>{const go=()=>{if(generation!==g||state.phase!=='judging')return;clearTimeout(advanceTimer);next.onclick=null;callback()};next.onclick=go;advanceTimer=setTimeout(go,delay)};$('judgementPoints').textContent=(state.lastPoints>=0?'+':'')+state.lastPoints+' pt · '+(en?'Total: ':'合計：')+state.score+' pt';
 if(result.blind){$('judgementHeading').textContent=en?(result.ok?'Correct':'Incorrect'):(result.ok?'正解':'不正解');$('judgementCount').textContent=(en?'Correct streak: ':'連続正解：')+result.streak+'/10';$('judgementWrong').textContent=result.ok?'':(en?'You return to the first bell.':'最初に戻されます。');list.replaceChildren();ach.hidden=true;panel.hidden=false;advance(()=>{panel.hidden=true;if(result.finished){overlay.classList.remove('dark');finish();return}ring([])},2700);return}
 $('judgementHeading').textContent=en?'Anomaly check':'異変の判定';
 $('judgementCount').textContent=en?`Correct: ${result.correct.length} / ${result.correct.length+result.missedCount}`:`正解 ${result.correct.length} / ${result.correct.length+result.missedCount}`;
 $('judgementWrong').textContent=result.wrongCount?(en?'Incorrect selections: '+result.wrongCount:'誤選択 '+result.wrongCount+'箇所'):(en?'No incorrect selections':'誤選択なし');
 list.replaceChildren(...result.correct.map(v=>{const li=document.createElement('li');li.textContent=(en?anomalyEnglish[v.id]:v.label)+(result.wrongCount||result.fatal?'':' · '+pointValue(v)+' pt');return li}));
 ach.textContent=result.unlocked.length?(en?'Achievement unlocked: ':'実績解除：')+result.unlocked.map(i=>(en?[...achievementNamesEN,...shortNamesEN]:[...achievementNamesJA,...shortNamesJA])[i]).join(en?' / ':'、'):'';ach.hidden=!result.unlocked.length;
 panel.hidden=false;
 advance(()=>{panel.hidden=true;
  if(result.fatal){fail('即アウト型の異変を見逃した。');return}
  if(result.finished){overlay.classList.remove('dark');finish();return}
  if(result.round===runLimit()){state.phase='search';overlay.classList.remove('dark');show('最終判定は未達。選択を見直してください。鐘は追加で鳴りません。');dialogueStep(false);return}
  ring(result.carry)
 },Math.min(4300,2700+result.correct.length*450))
}
function makeRound(n,carry){
 if(playMode==='blind'){const next=buildBlindRound(state.loopAttempts,sessionSeed,state.blindSeen);state.previousRound=next.map(v=>v.id);state.blindSeen.push(...state.previousRound);return next}
 if(playMode==='full'&&qaMode&&legacyFixture){const chosen=carry.slice(),used=new Set(chosen.map(v=>v.target));for(const v of roundFor(n)){if(chosen.length>=3)break;if(!used.has(v.target)&&chosen.every(w=>compatiblePair(v,w))){chosen.push({...v,severity:1});used.add(v.target)}}state.previousRound=chosen.map(v=>v.id);return chosen}
 const chosen=carry.filter(v=>v.kind==='gradual').slice(0,3),scheduled=roundFor(n),short=playMode==='short';
 for(const v of scheduled){if(short){if(!state.seenNew.includes(v.id)&&!state.pendingNew.includes(v.id))state.pendingNew.push(v.id)}else state.pendingNew.push(v.id)}
 if(!short&&state.pendingNew.length>3-chosen.length)state.pendingNew.sort((a,b)=>Number(state.seenNew.includes(a))-Number(state.seenNew.includes(b)));
 const wanted=Math.min(3,chosen.length+state.pendingNew.length);
 for(let i=0;i<state.pendingNew.length&&chosen.length<wanted;){const id=state.pendingNew[i],v=byId.get(id);if(short&&state.seenNew.includes(id)){state.pendingNew.splice(i,1);continue}
  if((n<=3&&v.kind==='fatal')||(!short&&state.previousRound.includes(id))||!chosen.every(w=>w.id!==id&&compatiblePair(v,w))){i++;continue}
  state.pendingNew.splice(i,1);if(!state.seenNew.includes(id))state.seenNew.push(id);chosen.push({...v,severity:1});}
 // A carried anomaly already satisfies the nonzero rule. Otherwise avoid a blank bell even if a backlog was blocked.
 if(!chosen.length){const v=shuffleR18(variants,mixSeed(sessionSeed^n^0x922)).find(v=>!(n<=3&&v.kind==='fatal')&&!state.previousRound.includes(v.id)&&(!short||!state.seenNew.includes(v.id)));if(!v)throw Error('R22 nonzero fallback exhausted');const i=state.pendingNew.indexOf(v.id);if(i>=0)state.pendingNew.splice(i,1);if(!state.seenNew.includes(v.id))state.seenNew.push(v.id);chosen.push({...v,severity:1})}
 state.previousRound=chosen.map(v=>v.id);return chosen
}
function ring(carry=[]){if(playMode==='blind'?state.loopStreak>=10:state.count>=runLimit())return;let g=++generation;state.phase='dark';if(playMode==='blind'){state.count=state.loopStreak+1;state.loopAttempts++}else state.count++;if(playMode!=='blind'&&state.count===runLimit()){if(playMode==='short'){if(!trophy.short.reached27)state.pendingAchievements.push(8);trophy.short.reached27=true}else{const already=!!(trophy.clear||trophy.reached108===true);trophy.reached108=true;if(!already)state.pendingAchievements.push(3)}persist()}state.selected=[];state.found=[];restoreAll();setStoryClock(state.count,true);state.active=makeRound(state.count,carry);captureRoundCheckpoint();btn.disabled=true;stopSounds(soundOneshots);gong();overlay.classList.add('dark');show('鐘が鳴り、部屋が暗くなった。');const r30Delay=r30InterludeStart();setTimeout(()=>{if(generation!==g)return;r30InterludeEnd();for(let v of state.active){applyChange(v,v.kind==='gradual'?severityFactors[(v.severity||1)-1]:1);activeChanges.push(v)}overlay.classList.remove('dark');state.phase='lighting';show('部屋が明るくなる。');setTimeout(()=>{if(generation!==g)return;state.phase='search';show('異変をタップして選択。次の鐘で判定します。');dialogueStep(true);anomalySounds()},180)},r30Delay)}
btn.addEventListener('click',()=>{if(titleOpen||atticOpen)return;if(state.phase==='ready'&&state.count<runLimit()){ring();return}if(state.phase!=='search')return;presentJudgement(adjudicate())});
const ray=new THREE.Raycaster(),norm=new THREE.Vector2();
let titleOpen=true,atticOpen=false,atticTapCount=0,atticIndex=0,atticNormal=false,atticLevel=2,atticVoiceAudio=null,atticSoundToken=0;
const titleScreen=document.getElementById('titleScreen'),startGame=document.getElementById('startGame');
const titleInner=document.getElementById('titleInner'),introPanel=document.getElementById('introPanel');
function choosePlayMode(mode){if(!titleOpen||atticOpen||!assetsReady)return;playMode=mode;atticTapCount=0;if(mode==='short')legacyFixture=false;sessionSeed=newSeed();cacheSeed=null;setStoryClock(0,true);localize();titleInner.hidden=true;introPanel.hidden=false;document.getElementById('beginGame').focus({preventScroll:true})}
startGame.addEventListener('click',()=>choosePlayMode('full'));$('startShort').addEventListener('click',()=>choosePlayMode('short'));$('startBlind').addEventListener('click',()=>choosePlayMode('blind'));
document.getElementById('introBack').addEventListener('click',()=>{introPanel.hidden=true;titleInner.hidden=false;startGame.focus({preventScroll:true})});
document.getElementById('beginGame').addEventListener('click',()=>{if(!titleOpen||atticOpen)return;atticTapCount=0;titleOpen=false;introPanel.hidden=true;titleScreen.hidden=true;document.body.classList.remove('opening');view();updateMirrorReference();soundInit().then(ambientStart);dialogueStep(false);btn.focus({preventScroll:true})});
const canvas=renderer.domElement, pointers=new Map();let yaw=-.95,pitch=-.065,zoom=1,gestureMoved=false,pinchDistance=0;
function view(){camera.position.set(1.15,1.03,.25);camera.rotation.order='YXZ';camera.rotation.set(titleOpen&&!atticOpen?-.11:pitch,titleOpen&&!atticOpen?.40:-yaw,0);camera.fov=titleOpen&&!atticOpen?(innerWidth<700?91:80):(innerWidth<700?70:61)/zoom;camera.updateProjectionMatrix();camera.updateMatrixWorld(true);updateMarkerView()}
function adjustZoom(f){zoom=THREE.MathUtils.clamp(zoom*f,.72,2.75);view()}
function canAdjustView(){return !titleOpen&&!atticOpen&&['ready','search'].includes(state.phase)}
$('viewMinus').addEventListener('click',()=>{if(canAdjustView())adjustZoom(1/1.22)});
$('viewPlus').addEventListener('click',()=>{if(canAdjustView())adjustZoom(1.22)});
$('viewReset').addEventListener('click',()=>{if(canAdjustView()){yaw=-.95;pitch=-.065;zoom=1;view()}});
$('clearSelection').addEventListener('click',()=>{if(state.phase!=='search'||titleOpen||atticOpen)return;state.selected=[];selectionPoints.clear();updateMarkers();r29GlobalMarker.hidden=true;dialogueSelectionRefresh();show('選択を取り消しました。')});
function distance(){let a=[...pointers.values()];return a.length===2?Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y):0}
canvas.addEventListener('pointerdown',e=>{if((titleOpen&&!atticOpen)||['dark','lighting','judging'].includes(state.phase))return;if(e.pointerType==='mouse'&&e.button!==0)return;if(!pointers.size)gestureMoved=false;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY});canvas.setPointerCapture(e.pointerId);if(pointers.size>1){gestureMoved=true;pinchDistance=distance()}});
canvas.addEventListener('pointermove',e=>{let p=pointers.get(e.pointerId);if(!p)return;let dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;if(pointers.size===2){let d=distance();if(pinchDistance>0&&d>0)adjustZoom(d/pinchDistance);pinchDistance=d;gestureMoved=true;return}if(pointers.size!==1)return;if(Math.hypot(p.x-p.startX,p.y-p.startY)>(e.pointerType==='touch'?10:6))gestureMoved=true;if(gestureMoved){const speed=innerWidth<700?.0055:.0028;yaw-=(dx*speed/zoom);pitch=THREE.MathUtils.clamp(pitch+dy*speed/zoom,-1.22,1.10);view()}});
const pickCanvas=document.createElement('canvas');pickCanvas.width=pickCanvas.height=1;const pickCtx=pickCanvas.getContext('2d',{willReadFrequently:true});
function visibleTree(o){for(let q=o;q;q=q.parent)if(!q.visible)return false;return true}
function hitPixelVisible(hit){const o=hit.object;if(o.userData.anomalyEmptyHit===true)return true;const m=Array.isArray(o.material)?o.material[hit.face?.materialIndex||0]:o.material,k=o.userData.pickMask;if(!m||!m.visible||m.opacity<.025)return false;if(!k&&m.transparent&&m.opacity<.16)return false;if(!k||!hit.uv||!m.map?.image)return true;
 const uv=hit.uv.clone();if(k.feather&&(uv.x<.025||uv.x>.975||uv.y<.025||uv.y>.975))return false;
 try{const tx=m.map;if(tx.matrixAutoUpdate)tx.updateMatrix();tx.transformUv(uv);const im=tx.image,w=im.naturalWidth||im.videoWidth||im.width,h=im.naturalHeight||im.videoHeight||im.height;if(!w||!h)return true;
  pickCtx.clearRect(0,0,1,1);pickCtx.drawImage(im,Math.min(w-1,Math.max(0,Math.floor(uv.x*w))),Math.min(h-1,Math.max(0,Math.floor(uv.y*h))),1,1,0,0,1,1);const [r,g,b,a]=pickCtx.getImageData(0,0,1,1).data;
  if(a<18)return false;if(k.redOnly&&(r-g)/Math.max(1,r)<.11)return false;if(k.darkOnly&&(r*.213+g*.715+b*.072)>211)return false;return true
 }catch(e){return true}}
function pickNdc(x,y){ray.setFromCamera(new THREE.Vector2(x,y),camera);if(r29WholeRoomLive())return {target:'shade',point:ray.ray.at(2,new THREE.Vector3()),mesh:'r29-whole-room'};for(const hit of ray.intersectObjects(scene.children,true)){if(!visibleTree(hit.object)||foundMarkers.includes(hit.object)||!hitPixelVisible(hit))continue;let o=hit.object;while(o&&!o.userData.target)o=o.parent;return{target:o?.userData.target??null,point:hit.point.clone(),mesh:hit.object.name||''}}return null}
// R24: tap tolerance. A tap on or near a live anomaly (or a place already selected, so it can be cancelled) counts
// for that place; rings of extra rays search up to ~30px (mouse) / ~44px (touch). A tap far from every anomaly
// resolves exactly as before, so normal objects and normal subtitles are not judged differently.
function tapTargetAt(cx,cy,touch,liveOverride){const r=canvas.getBoundingClientRect();const at=(px,py)=>pickNdc((px-r.left)/r.width*2-1,-((py-r.top)/r.height)*2+1);
 const live=new Set(liveOverride||[...state.active.map(v=>v.target),...state.selected]);
 const exact=at(cx,cy);if(playMode==='blind')return exact;if(exact?.target&&live.has(exact.target))return exact;
 // A small prop (teapot, steam, table edge) in front of a live anomaly no longer swallows the tap: look a short way behind the first surface.
 if(live.size){ray.setFromCamera(new THREE.Vector2((cx-r.left)/r.width*2-1,-((cy-r.top)/r.height)*2+1),camera);let first=null;for(const h of ray.intersectObjects(scene.children,true)){if(!visibleTree(h.object)||foundMarkers.includes(h.object)||!hitPixelVisible(h))continue;if(first===null)first=h.distance;if(h.distance-first>.45)break;let o=h.object;while(o&&!o.userData.target)o=o.parent;if(o&&live.has(o.userData.target))return{target:o.userData.target,point:h.point.clone(),mesh:h.object.name||''}}}
 const R=touch?44:30;
 if(live.size)for(const [f,n] of [[.33,8],[.66,12],[1,16]]){const rad=R*f;for(let k=0;k<n;k++){const a=(k+.5*f)/n*Math.PI*2,h=at(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad);if(h?.target&&live.has(h.target))return h}}
 if(exact?.target)return exact;
 const d=touch?4:2;const near=[[d,0],[-d,0],[0,d],[0,-d]].map(([dx,dy])=>at(cx+dx,cy+dy)).filter(h=>h?.target);if(new Set(near.map(h=>h.target)).size===1)return near[0];return exact}
function pointerEnd(e,cancel=false){let p=pointers.get(e.pointerId);if(!p)return;const t=e.pointerType==='touch'?10:6;let tap=!cancel&&!gestureMoved&&pointers.size===1&&Math.hypot(e.clientX-p.startX,e.clientY-p.startY)<=t;pointers.delete(e.pointerId);pinchDistance=distance();if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);if(tap&&!atticOpen&&state.phase==='search'){const hit=tapTargetAt(e.clientX,e.clientY,e.pointerType==='touch');
 select(hit?.target,hit?.point)
 }}
canvas.addEventListener('pointerup',e=>pointerEnd(e));canvas.addEventListener('pointercancel',e=>pointerEnd(e,true));canvas.addEventListener('wheel',e=>{e.preventDefault();if((!titleOpen||atticOpen)&&!['dark','lighting','judging'].includes(state.phase))adjustZoom(Math.exp(-e.deltaY*.0015))},{passive:false});
// R17: Secret title-only gallery. This selects render data directly, never game state.active,
// adjudicate(), ring(), trophy, persist(), RNG schedule, or user save fields.
const atticCategoryEN={'テレビ':'TV','家族':'Family','部屋':'Room','家具小物':'Furnishings / objects','家具・小物':'Furnishings / objects'};
const atticLabel=v=>lang==='en'?(anomalyEnglish[v.id]||v.label):v.label;
const atticCategory=v=>lang==='en'?(atticCategoryEN[v.category]||v.category):v.category;
const atticKind=v=>lang==='en'?(v.kind==='fatal'?'Fatal (safe preview)':v.kind==='gradual'?'Progressive':'Ordinary'):(v.kind==='fatal'?'即アウト型（鑑賞は安全）':v.kind==='gradual'?'段階型':'通常型');
function atticStopAudio(){atticSoundToken++;stopSounds(soundOneshots);stopSounds(soundLoops);if(atticVoiceAudio){atticVoiceAudio.pause();atticVoiceAudio.src='';atticVoiceAudio=null}}
function atticVoiceFile(v){return !v?.transform?.dialogue?null:v.id==='family2'?'anomaly01.mp3':v.id==='family14'?'anomaly03.mp3':atticLevel>=2?'anomaly05.mp3':atticLevel===1?'anomaly04.mp3':'anomaly02.mp3'}
function atticRefresh(){const en=lang==='en',v=variants[atticIndex];
 $('atticHeading').textContent=en?'The Attic — Anomaly gallery':'屋根裏 — 異変鑑賞';$('atticBack').textContent=en?'Back to title':'タイトルへ';$('atticWarning').textContent=en?'Spoilers: every anomaly is revealed. Records and achievements stay unchanged.':'ネタバレ注意：全異変を鑑賞できます。実績・記録には影響しません。';$('atticListLabel').textContent=en?'All '+variants.length+' anomalies':'全'+variants.length+'種類の異変';$('atticPrev').textContent=en?'Previous':'前へ';$('atticNext').textContent=en?'Next':'次へ';$('atticNormal').textContent=atticNormal?(en?'Show anomaly':'異変を表示'):(en?'Normal view':'正常状態');$('atticNormal').setAttribute('aria-pressed',String(atticNormal));$('atticSound').textContent=en?'Play sound':'音を聞く';$('atticAim').textContent=en?'Look at anomaly':'異変を見る';$('atticGuide').textContent=en?'Drag to look • Pinch / wheel to zoom':'ドラッグで見回す／ピンチ・ホイールで拡大';
 $('atticStatus').textContent=(atticIndex+1)+' / '+variants.length+' · '+atticCategory(v)+' · '+atticKind(v)+' — '+(atticNormal?(en?'Normal view': '正常状態'):atticLabel(v));
 $('atticSeverity').hidden=v.kind!=='gradual';$('atticSeverity').value=String(atticLevel);$('atticSeverity').setAttribute('aria-label',en?'Anomaly stage':'異変段階');for(let i=0;i<3;i++)$('atticSeverity').options[i].textContent=(en?'Stage ':'段階')+(i+1);
 const file=atticVoiceFile(v),line=file&&voiceLines.get(file);$('atticClue').textContent=!atticNormal&&line?line[en?2:0]+(en?': ':'：')+line[en?3:1]:'';
 $('atticSound').disabled=atticNormal||!file&&!anomalySfxFor(v);
}
function atticBuildList(){const sel=$('atticSelect');sel.replaceChildren(...variants.map((v,i)=>{let o=document.createElement('option');o.value=String(i);o.textContent=(i+1)+'. ['+atticCategory(v)+'] '+atticLabel(v);return o}));sel.value=String(atticIndex)}
function atticAim(){if(['room11','room12'].includes(variants[atticIndex].id)){yaw=-.95;pitch=-.065;zoom=.75;view();return;}const v=variants[atticIndex],r=targets.get(v.target),f=v.transform;let obj=!atticNormal&&r33Art[v.id]?r33Art[v.id]:f.r32Fx?r32FX[f.r32Fx]:f.r31Fx?r31FX[f.r31Fx]:!atticNormal&&f.r20TvRelocated?r20Relocated[f.r20TvRelocated]:v.id==='room17'?genkanDoor:v.id==='room5'?rattleLeaf:v.id==='room27'?r19InvertedFace:v.id==='room22'?giantFace.o:f.roomFx?r18RoomFx[f.roomFx]:f.decal?decals[f.decal]:v.target==='rattleDoor'?r.getObjectByName('rattle-door-knob-tip'):v.target==='tv'?screen:v.target.startsWith('family')?r.children.find(x=>x.name?.startsWith('sculpted-face')):null;obj=obj||r;scene.updateMatrixWorld(true);let center=obj.getWorldPosition(new THREE.Vector3());if(v.target==='tv'&&!atticNormal&&f.tvR18Shape==='coilAntenna'){center=tv.localToWorld(new THREE.Vector3(.10,1.00,0));}else if(v.target==='tv'&&!atticNormal&&f.tvR18Shape==='slipperLegs'){center=tv.localToWorld(new THREE.Vector3(0,-.40,.3));}else if(v.target==='tv'&&!atticNormal&&f.tvR18Shape==='cableTangle'){center=tv.localToWorld(new THREE.Vector3(.25,-.44,.5));}else if(v.id==='tv24'&&!atticNormal){center=tv.localToWorld(new THREE.Vector3(0,.48,0));}else if(!obj.isMesh){let box=new THREE.Box3().setFromObject(f.r20TvRelocated&&!atticNormal?obj:r);if(!box.isEmpty())center=box.getCenter(new THREE.Vector3())}if(v.id==='tv1'&&!atticNormal)center=r.localToWorld(new THREE.Vector3(0,.82,.42));if(f.r32Fx){let bb=new THREE.Box3().setFromObject(r32FX[f.r32Fx]);if(!bb.isEmpty())center=bb.getCenter(new THREE.Vector3());if(v.id==='r32h01')center.y+=.35}if(f.r31Fx){let bb=new THREE.Box3().setFromObject(r31FX[f.r31Fx]);if(!bb.isEmpty())center=bb.getCenter(new THREE.Vector3())}if(v.target==='r20PaperFigure')center=r.localToWorld(new THREE.Vector3(0,atticNormal?.16:.62,.05));if(v.target==='r19Daruma')center=r.localToWorld(new THREE.Vector3(0,f.r18Item==='daruma-shrink'?.20:atticNormal?.20:.36,0));if(v.id==='room17')center=hall.localToWorld(new THREE.Vector3(0,-.02,-.25));if(v.target==='r20Fish')center=r.localToWorld(new THREE.Vector3(0,.10,0));if(v.target==='r20Pot')center=r.localToWorld(new THREE.Vector3(0,.18,0));if(v.target==='r20Rope')center=r.localToWorld(new THREE.Vector3(0,atticNormal?-.05:-.30,0));if(v.target==='r20Kokeshi')center=r.localToWorld(new THREE.Vector3(0,atticNormal?.20:.44,0));if(v.id==='room7')center=largerSplatter.getWorldPosition(new THREE.Vector3());if(v.id==='family15')center=r29WFace.getWorldPosition(new THREE.Vector3());if(v.id==='room2')center=(atticNormal?rattleLeaf:r29DFace).getWorldPosition(new THREE.Vector3());if(v.id==='item8')center=(atticNormal?familyPhotoPlane:r29PFace).getWorldPosition(new THREE.Vector3());let delta=center.sub(camera.position);yaw=Math.atan2(delta.x,-delta.z);pitch=THREE.MathUtils.clamp(Math.atan2(delta.y,Math.hypot(delta.x,delta.z)),-1.22,1.10);zoom=f.r32Fx?(v.id==='r32h01'?.65:['r32h02','r32h05','r32h10'].includes(v.id)?1.28:.75):f.r31Fx?.62:v.id==='family15'?1.50:v.id==='item8'?1.30:['room2','room11','room12'].includes(v.id)?.75:v.id==='room7'?.75:v.id==='tv1'&&!atticNormal?.83:v.id==='tv8'?.80:v.target==='r20Kokeshi'?.83:['r20Fish','r20Pot','r20Rope'].includes(v.target)?1.04:!atticNormal&&v.id==='tv24'?.86:!atticNormal&&f.r20TvRelocated==='cushionMaw'?1.45:!atticNormal&&f.r20TvRelocated?.90:v.target==='r19Daruma'?.95:!atticNormal&&f.tvR18Shape==='giantSpider'?.92:!atticNormal&&['tea-upstream','dancing-shrimp','bowl-tower'].includes(f.r18Item)?.78:v.id==='room22'?.79:v.target==='tv'&&!atticNormal&&f.tvR18Shape==='coilAntenna'?.76:v.target==='tv'&&!atticNormal&&['cableTangle','slipperLegs'].includes(f.tvR18Shape)?1.05:1.12;if(zoom===.78)pitch=THREE.MathUtils.clamp(pitch+.08,-1.22,1.10);view()}
function atticRender(){if(!atticOpen)return;atticStopAudio();restoreAll();setStoryClock(0,false);const v=variants[atticIndex];if(!atticNormal)applyChange(v,v.kind==='gradual'?severityFactors[atticLevel]:1);atticRefresh();atticAim()}
function atticChoose(i){if(!atticOpen)return;atticIndex=(i+variants.length)%variants.length;atticNormal=false;atticLevel=2;$('atticSelect').value=String(atticIndex);atticRender()}
async function atticPlaySound(){if(!atticOpen||atticNormal)return;atticStopAudio();const token=atticSoundToken,v=variants[atticIndex],file=atticVoiceFile(v);
 if(file){try{const au=new Audio('./voice/'+file);au.volume=.53;atticVoiceAudio=au;await au.play();if(token!==atticSoundToken||!atticOpen)au.pause()}catch(e){}return}
 const s=anomalySfxFor(v);if(!s)return;await soundInit();if(token!==atticSoundToken||!atticOpen||atticNormal)return;try{if(soundContext?.state==='suspended')await soundContext.resume()}catch(e){}if(token===atticSoundToken&&atticOpen&&!atticNormal)playSfx(...[s[0],s[1],false,s[2]]);
}
function atticEnter(){if(!titleOpen||atticOpen||titleInner.hidden||!$('trophyPanel').hidden||state.phase!=='ready'||state.count!==0)return;
 atticOpen=true;atticTapCount=0;atticIndex=0;atticNormal=false;atticLevel=2;titleScreen.hidden=true;document.body.classList.remove('opening');document.body.classList.add('attic-mode');$('atticPanel').hidden=false;$('atticInfo').hidden=false;atticBuildList();atticRender();$('atticSelect').focus({preventScroll:true});
}
function atticExit(){if(!atticOpen)return;atticStopAudio();restoreAll();setStoryClock(0,false);atticOpen=false;atticTapCount=0;atticNormal=false;pointers.clear();pinchDistance=0;gestureMoved=false;yaw=-.95;pitch=-.065;zoom=1;document.body.classList.remove('attic-mode');document.body.classList.add('opening');$('atticPanel').hidden=true;$('atticInfo').hidden=true;titleScreen.hidden=false;titleInner.hidden=false;introPanel.hidden=true;view();startGame.focus({preventScroll:true})}
document.querySelector('#titleInner h1').addEventListener('click',()=>{if(titleOpen&&!atticOpen&&!titleInner.hidden&&$('trophyPanel').hidden){atticTapCount++;if(atticTapCount===7)atticEnter()}});
$('atticSelect').addEventListener('change',e=>atticChoose(Number(e.target.value)));$('atticPrev').addEventListener('click',()=>atticChoose(atticIndex-1));$('atticNext').addEventListener('click',()=>atticChoose(atticIndex+1));$('atticNormal').addEventListener('click',()=>{atticNormal=!atticNormal;atticRender()});$('atticSeverity').addEventListener('change',e=>{atticLevel=Number(e.target.value);atticNormal=false;atticRender()});$('atticSound').addEventListener('click',atticPlaySound);$('atticBack').addEventListener('click',atticExit);$('atticAim').addEventListener('click',atticAim);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&atticOpen)atticStopAudio()});document.addEventListener('keydown',e=>{if(atticOpen&&e.key==='Escape'){e.preventDefault();atticExit()}});
function reset(){state.score=0;state.scoredKeys=[];state.lastPoints=0;state.blindSeen=[];roundCheckpoint=null;stopSounds(soundOneshots);voiceCancel('retry');closeEnding();closeTrophy();spokenIndex=0;tvIndex=0;lastTvAt=-1;resetTalk();dialogueTick=0;dialogueLines=[];clueFiles=[];priorityFiles=[];voiceReplayAt=0;generation++;restoreAll();state.loopStreak=0;state.loopAttempts=0;state.loopFailures=0;state.count=0;setStoryClock(0,true);state.phase='ready';state.active=[];state.selected=[];state.found=[];state.misses=0;state.missedAnomalyCount=0;state.missedAnomalyKeys=[];state.ending=null;state.pendingAchievements=[];$('judgementPanel').hidden=true;state.previousRound=[];state.seenNew=[];state.pendingNew=[];if(!legacyFixture)sessionSeed=newSeed();state.runDiscovered=[];state.judged=0;state.lastJudgement=null;overlay.classList.remove('dark');show('最初の鐘が鳴る前に、この部屋と家族の様子をよく覚えましょう。');ambientStart();dialogueStep(false)}
$('titleTrophy').addEventListener('click',openTrophy);$('endingTrophy').addEventListener('click',openTrophy);$('trophyBack').addEventListener('click',closeTrophy);retry.addEventListener('click',reset);$('endingRetry').addEventListener('click',reset);$('endingContinue').addEventListener('click',retryCurrentBell);$('endingTitle').addEventListener('click',returnToTitle);
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;view()}addEventListener('resize',resize);resize();localize();
// No elapsed-time progression, countdown, time limit, or time-based failure in R3. Bell fade is display-only. Gradual rarity effects remain static candidates until owner clarifies progression.
function updateRattle(t){const root=targets.get('rattleDoor'),knob=root?.getObjectByName('rattle-door-knob'),bb=knob&&base.get(knob);if(!bb||!knob)return;const atticRattle=atticOpen&&!atticNormal&&variants[atticIndex].id==='room16';if(!atticRattle&&(!['search','lighting'].includes(state.phase)||!state.active.some(v=>v.id==='room16')))return;const cycle=((t||performance.now())%1800)/1000;knob.rotation.z=bb.rotation.z+.23*Math.sin(cycle*37);knob.rotation.y=bb.rotation.y+.12*Math.sin(cycle*29+.8);knob.position.x=bb.position.x+.010*Math.sin(cycle*43);if(!atticOpen&&state.phase==='search'&&rattleNextAt&&performance.now()>=rattleNextAt){playSfx('door-rattle',.25,false,'rattleDoor');rattleNextAt=performance.now()+6200}}
// Television-only dynamic clues, independent of the bell clock. The corridor figure grows in frame;
// cable movement follows the actual loose cable geometry so it cannot alter any unrelated target.
function updateTvR18(t){const v=atticOpen&&!atticNormal?variants[atticIndex]:['search','lighting'].includes(state.phase)?state.active.find(v=>v.target==='tv'):null;if(!v)return;
 const tt=(t||performance.now())/1000;
 
 if(v.id==='tv21'){for(let i=0;i<cableStrands.length;i++){const o=cableStrands[i],b=base.get(o);o.rotation.y=b.rotation.y+Math.sin(tt*2.1+i)*.04;o.rotation.x=b.rotation.x+Math.sin(tt*2.3+i)*.025}}
}
function updateR18Room(t){const now=(t||performance.now())/1000;
 const r28Active=id=>(atticOpen&&!atticNormal&&variants[atticIndex].id===id)||(!atticOpen&&['search','lighting'].includes(state.phase)&&state.active.some(v=>v.id===id));
 if(r28Active('tv5'))r28BloodTime.value=now;
 if(r28Active('room4')&&r18Shadow.visible){const breath=.5+.5*Math.sin(now*.72);shadowFigure.scale.set(.93+.07*breath,.95+.05*breath,1);shadowFigure.position.x=.012*Math.sin(now*.58);shadowFigure.material.opacity=.79+.17*breath;}
 if(r28Active('room7')&&r18WallBlood.visible){
   largerSplatter.material.opacity=.86+.09*(.5+.5*Math.sin(now*.85));
   const drops=r18WallBlood.children.filter(o=>o!==largerSplatter);
   for(const [i,o] of drops.entries()){
     const b=base.get(o);if(!b)continue;
     const p=.68+.30*(.5+.5*Math.sin(now*1.15+i*.73));
     o.scale.y=b.scale.y*p;
     o.position.copy(b.position);
   }
 }
 if(r28Active('room22')&&r18GiantGhost.visible){
   const b=base.get(giantHead);
   giantHead.rotation.z=b.rotation.z+.085*Math.sin(now*.91);
   giantHead.rotation.y=b.rotation.y+.065*Math.sin(now*.73+1.2);
   giantHead.position.y=b.position.y+.013*Math.sin(now*1.41);
 }
 if(r28Active('family15')){
   const eyeToward=windowObj.worldToLocal(camera.position.clone());r29WFace.rotation.y=THREE.MathUtils.clamp(Math.atan2(eyeToward.x,Math.max(.1,eyeToward.z)),-.075,.075);r29WFace.rotation.x=THREE.MathUtils.clamp(-Math.atan2(eyeToward.y,Math.max(.1,eyeToward.z)),-.055,.055);
   r29WFace.position.x=.018*Math.sin(now*.69);
 }
 if(r28Active('room2')){
   r29Hinge.rotation.y=-.76-.54*Math.cos(now*7.2);
   r29Approach.position.z=.78+.26*(.5+.5*Math.sin(now*1.12));
   const eye=r29Approach.worldToLocal(camera.position.clone()).sub(r29DoorHead.position);r29DoorHead.rotation.y=THREE.MathUtils.clamp(Math.atan2(eye.x,Math.max(.1,eye.z)),-1.05,1.05);r29DoorHead.rotation.x=THREE.MathUtils.clamp(-Math.atan2(eye.y,Math.hypot(eye.x,eye.z)),-.32,.32);r29DoorHead.rotation.z=.075*Math.sin(now*.93);
 }
 if(r28Active('item8')){
   r29PHead.position.z=.20+.10*(.5+.5*Math.sin(now*1.12));
   r29PHead.rotation.y=.18+.095*Math.sin(now*.64);
 }
 if(r28Active('room13')){
   const wave=.5+.5*Math.sin(now*1.75);
   lamp.intensity=r28RoomLightBase[0]*(.71+.16*wave);
   roomKey.intensity=r28RoomLightBase[1]*(.77+.15*wave);
   fill.intensity=r28RoomLightBase[2]*(.89+.09*wave);
 }

 if(r19CeilingFigure.visible)r19InvertedHead.rotation.y=.10*Math.sin(now*1.7);
 if(r19DoorChains.visible)r19DoorChains.rotation.z=.012*Math.sin(now*13);
 if(r18Hair.visible)r18Hair.rotation.z=.018*Math.sin(now*2.3);
 if(r18LampArcs.visible)r18LampArcs.visible=true; // geometry of dead tube remains static; lit sparks flicker by material opacity below
 if(r18LampOut.visible)for(const m of r18LampArcs.children)m.scale.setScalar(.70+.30*Math.abs(Math.sin(now*7)));
 if(r18Leak.visible)for(const m of r18Leak.children){if(m.name.startsWith('r18-falling-drop-')){const b=base.get(m);m.position.y=-.15-(((-b.position.y-.15)+now*.45)%1.25)}}
 if(r18RadioOn.visible)radioNeedle.position.x=.09*Math.sin(now*7);
 const r20Active=id=>(atticOpen&&!atticNormal&&variants[atticIndex].id===id)||(!atticOpen&&['search','lighting'].includes(state.phase)&&state.active.some(v=>v.id===id));
 if(r20Active('room17'))genkanHinge.rotation.y=-.68-.66*Math.cos(now*9);
 if(r20Active('room25'))for(const [i,n] of ['r18-shoe-left','r18-shoe-right'].entries()){const sh=hallShoes.getObjectByName(n),a=now*3.1+i*Math.PI;sh.position.set(.56*Math.sin(a),.46+.92*(.5+.5*Math.sin(a*1.3)),1.38+.70*Math.cos(a));sh.rotation.set(a*.85,a*1.1,.5*Math.sin(a));}
 if(r20Talismans.visible)for(const [i,q] of r20Talismans.children.entries())q.rotation.z=.13*Math.sin(now*3+i*.7);
 if(r20Casket.visible)for(const [i,g] of r20Moths.entries()){g.position.set(.43*Math.sin(now*2+i),.44+((now*.25+i*.11)%1.24),.34*Math.cos(now*2.3+i));for(const w of g.children.filter(x=>x.name==='r20-moth-wing'))w.rotation.y=.87*Math.sin(now*18+i)}
 if(r20Crow.visible)for(const [i,g] of r20Wings.entries())g.rotation.z=(i?1:-1)*.32*Math.sin(now*6);
 if(r20Pool.visible)for(const [i,q] of r20Ripples.entries()){const k=(now*.7+i*.25)%1;q.scale.setScalar(.75+4.2*k);q.material.opacity=.75*(1-k)}
}
function updateFamilyR19(t){const items=atticOpen&&!atticNormal?[variants[atticIndex]]:!atticOpen&&['search','lighting'].includes(state.phase)?state.active:[];const u=(t||performance.now())/1000;
 for(const v of items){const f=v.transform.familySpecial;if(!['bodyShake','tableSpin','headSpin'].includes(f))continue;const r=targets.get(v.target),b=base.get(r);
 if(f==='bodyShake'){r.position.set(b.position.x+.15*Math.sin(u*38),b.position.y+.035*Math.cos(u*47),b.position.z+.075*Math.sin(u*33));r.rotation.z=b.rotation.z+.19*Math.sin(u*37);r.rotation.y=b.rotation.y+.13*Math.cos(u*35)}
 if(f==='tableSpin')r.rotation.y=b.rotation.y+u*5.8;
 if(f==='headSpin'){const factor=atticOpen?(.45+.30*atticLevel):(.45+.30*(v.severity||1)),theta=u*Math.PI*2*factor;for(const m of familyHeadParts(r)){const z=base.get(m);m.position.set(z.position.x*Math.cos(theta)+z.position.z*Math.sin(theta),z.position.y,-z.position.x*Math.sin(theta)+z.position.z*Math.cos(theta));m.rotation.y=z.rotation.y+theta}}
 }}
function updateFamilyR20(t){const items=atticOpen&&!atticNormal?[variants[atticIndex]]:!atticOpen&&['search','lighting'].includes(state.phase)?state.active:[];const u=(t||performance.now())/1000;
 for(const v of items){if(v.id==='family22'){const b=base.get(fatherThirdArm);fatherThirdArm.rotation.z=-1.25+.95*Math.sin(u*10.5);fatherThirdArm.rotation.y=.72*Math.sin(u*9.1);fatherThirdArm.position.y=b.position.y+.12*Math.cos(u*10.5);fatherThirdArm.position.z=b.position.z+.13*Math.sin(u*10.5)}if(v.transform.r20Family==='paperGiant'){r20GiantPaper.rotation.y=.18*Math.sin(u*3.4);r20GiantPaper.rotation.z=.055*Math.sin(u*6.5)}}}

// R33 individual anomaly presentation, only while the actual registered anomaly is active.
// No time, lighting, HUD, mode, probability or sound changes on empty rounds.
const R33_ENHANCED_IDS=Object.freeze(['room2','room4','room7','room22','room27','family9','family13','family15','family12','item8','tv7','tv8','family16','family17','family20','family22','r31h05','r31h07','r31h08','r31h10','r32h01','r32h05','r32h06','r32h10','r31h02','room6','r32h04']);
function r33Update(t){
 const list=atticOpen&&!atticNormal?[variants[atticIndex]]:!atticOpen&&['search','lighting'].includes(state.phase)?state.active:[];
 const u=t/1000, slow=.5+.5*Math.sin(u*.63), breath=.5+.5*Math.sin(u*1.2), tick=Math.pow(.5+.5*Math.sin(u*1.8),7);
 const pos=(o,x=0,y=0,z=0)=>{let b=base.get(o);if(b)o.position.copy(b.position).add(new THREE.Vector3(x,y,z))};
 const rot=(o,x=0,y=0,z=0)=>{let b=base.get(o);if(b)o.rotation.set(b.rotation.x+x,b.rotation.y+y,b.rotation.z+z)};
 const sz=(o,x,y=x,z=x)=>{let b=base.get(o);if(b)o.scale.copy(b.scale).multiply(new THREE.Vector3(x,y,z))};
 for(const v of list){const r=targets.get(v.target);r33ArtAnimate(v,u,tick,breath);switch(v.id){
 case 'room2':r29Approach.position.z=.62+.52*tick;r29DoorHead.rotation.z=.20*Math.sin(u*.76);break;
 case 'room4':sz(shadowFigure,1.02+.09*breath,1.0+.08*slow,1);pos(shadowFigure,.035*Math.sin(u*.7),-.025*slow,0);shadowFigure.material.opacity=.92+.07*breath;break;
 case 'room7':largerSplatter.material.opacity=.99;for(const [i,o] of r18WallBlood.children.entries()){if(o===largerSplatter)continue;const b=base.get(o);if(b)o.scale.y=b.scale.y*(.83+.34*(.5+.5*Math.sin(u*.67+i*.5)));}break;
 case 'room22':pos(giantHead,.08*Math.sin(u*.73),-.12*slow,.12+.16*tick);rot(giantHead,-.09-.19*slow,.10*Math.sin(u*.68),.14*Math.sin(u*.76));break;
 case 'room27':rot(r19InvertedHead,.14*Math.sin(u*.62),.36*Math.sin(u*1.2),-.15*Math.sin(u*.70));pos(r19InvertedHead,.04*Math.sin(u*.8),-.18*tick,.08*slow);break;
 case 'family9':sz(slitEyes,1.16+.18*breath,1.24+.12*tick,1);pos(slitEyes,.012*Math.sin(u*.6),.09*Math.sin(u*.65),0);break;
 case 'family13':sz(distantHallGhost,1.35+.28*tick,1.14+.14*tick,1);pos(distantHallGhost,.06*Math.sin(u*.61),-.08*slow,.12+.20*tick);distantHallGhost.material.opacity=.90+.10*breath;break;
 case 'family15':r29WFace.position.x=.04*Math.sin(u*.64);r29WFace.rotation.z=.07*Math.sin(u*.47);break;
 case 'family12':sz(mirrorGhost,1.23+.15*breath,1.13+.10*breath,1);pos(mirrorGhost,.035*Math.sin(u*.87),-.026*slow,0);break;
 case 'item8':r29PHead.position.z=.25+.20*tick;r29PHead.rotation.z=.13*Math.sin(u*1.0);break;
 case 'tv7':pos(r20Stranger,.065*Math.sin(u*.55),0,.09+.18*tick);rot(r20Stranger,0,.13*Math.sin(u*.63),.065*Math.sin(u*.52));break;
 case 'tv8':pos(r20Cat,.12*Math.sin(u*.6),.10*tick,.06*Math.sin(u*.37));rot(r20Cat,0,.12*Math.sin(u*.82),.07*Math.sin(u*1.1));break;
 case 'family16':{const c=new THREE.Vector3(0,1.05,0),k=2.50+.27*breath;for(const m of familyHeadParts(r)){const b=base.get(m);m.position.copy(b.position).sub(c).multiplyScalar(k).add(c).add(new THREE.Vector3(.075*Math.sin(u*.63),.30,.38+.16*tick));m.scale.copy(b.scale).multiplyScalar(k)}break}
 case 'family17':rot(motherSecondHead,0,.24*Math.sin(u*.89),.18*Math.sin(u*.7));pos(motherSecondHead,.038*Math.sin(u*.75),.04*breath,.09*tick);break;
 case 'family20':for(const m of familyHands(r).filter(o=>o.name.startsWith('digit-'))){const b=base.get(m);if(b){m.scale.z=b.scale.z*(3.8+.65*tick);m.position.z=b.position.z+.10+.035*slow}}break;
 case 'family22':fatherThirdArm.rotation.z=-1.25+1.15*Math.sin(u*7.7);fatherThirdArm.rotation.y=.95*Math.sin(u*6.4);break;
 case 'r31h05':r31Elder.rotation.z=.32*Math.sin(u*.83);r31Elder.scale.set(1.10+.10*tick,1.12+.10*breath,1);break;
 case 'r31h07':r31CeilHead.rotation.z=.45+.76*Math.sin(u*.71);r31CeilMass.position.y=-.32-.30*tick;break;
 case 'r31h08':for(const [i,q] of r31RearFigures.entries()){q.scale.setScalar(.75+.37*Math.pow(.5+.5*Math.sin(u*.92+i*.30),5));q.position.x=(i-1)*(.46+.06*breath)}break;
 case 'r31h10':r31Mound.position.y=.08+.12*tick;r31Mound.position.x=.15+.24*Math.sin(u*.65);break;
 case 'r32h01':r32RearRig.p.rotation.z=.16*Math.sin(u*.62);r32RearRig.p.position.z=.06+.23*tick;break;
 case 'r32h05':r32MirrorRig.p.scale.setScalar(.18+.22*tick);r32MirrorRig.p.rotation.z=.18*Math.sin(u*.92);break;
 case 'r32h06':for(const [i,{q}] of r32Segments.entries()){q.rotation.z=.24*Math.sin(u*2.0-i*.48);q.scale.setScalar(1+.13*Math.sin(u*1.6-i*.45))}break;
 case 'r32h10':for(const {q,k} of r32Eyes){q.scale.setScalar(k*(1.25+.35*tick))}break;
 }}
}
let r36FrameLast=0,r36FrameAverage=16.7,r36FrameCount=0,r36QualityAt=0,r36PixelRatio=Math.min(devicePixelRatio,innerWidth<700?1.65:2);
function r36Performance(t){const dt=t-r36FrameLast;r36FrameLast=t;if(dt>3&&dt<140&&!document.hidden){r36FrameAverage=r36FrameAverage*.96+dt*.04;r36FrameCount++}if(r36FrameCount<180||t-r36QualityAt<3500)return;r36QualityAt=t;if(r36FrameAverage>34&&r36PixelRatio>1.05){r36PixelRatio=Math.max(1,r36PixelRatio-.15);renderer.setPixelRatio(r36PixelRatio)}}
appReady=true;readyMaterials();renderer.setAnimationLoop(t=>{r36Performance(t);r30Sync();r31Animate(t);r32Animate(t);updateRattle(t);updateTvR18(t);updateR18Room(t);updateR18Items(t);updateFamilyR19(t);updateFamilyR20(t);r33Update(t);renderer.render(scene,camera)});
