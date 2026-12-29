// AironTech's own satellite model: gold-foil body, white dish and two long solar wings.
// Each satellite has its own small scene, so its sunlight and shadows do not touch the rest of the page.
import * as THREE from 'three';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
// fixed random numbers, so the model looks the same on every visit
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
function tex(c,srgb,rx=1,ry=1){const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=8;return t}

// Crinkled foil: many small flat facets, each tipped a different way, with creases between them
function foilMaps(){const N=256,n=260,p=[];for(let i=0;i<n;i++)p.push([rnd()*N,rnd()*N,(rnd()-.5)*.62,(rnd()-.5)*.62,.8+rnd()*.2]);
  const a=canvas(N,N),b=canvas(N,N),ga=a.getContext('2d'),gb=b.getContext('2d'),A=ga.createImageData(N,N),B=gb.createImageData(N,N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let d1=1e9,d2=1e9,k=p[0];for(const q of p){let dx=Math.abs(x-q[0]),dy=Math.abs(y-q[1]);if(dx>N/2)dx=N-dx;if(dy>N/2)dy=N-dy;const d=dx*dx+dy*dy;if(d<d1){d2=d1;d1=d;k=q}else if(d<d2)d2=d}
    const e=Math.min(1,(Math.sqrt(d2)-Math.sqrt(d1))/2.2),i=(y*N+x)*4,s=k[4]*(.72+.28*e),l=Math.hypot(k[2],k[3],1);
    A.data.set([127+127*k[2]/l,127+127*k[3]/l,127+127/l,255],i);B.data.set([236*s,158*s,58*s,255],i)}
  ga.putImageData(A,0,0);gb.putImageData(B,0,0);return[a,b]}
// Solar cells: near-black blue, thin silver wiring, small round fixings
function cellMap(){const c=canvas(512,340),g=c.getContext('2d');g.fillStyle='#0b0e18';g.fillRect(0,0,512,340);
  for(let y=0;y<10;y++)for(let x=0;x<16;x++){const v=rnd()*7|0;g.fillStyle=`rgb(${22+v},${29+v},${58+v*2})`;g.fillRect(x*32+1,y*34+1,30,32)}
  g.fillStyle='rgba(150,160,180,.35)';for(let y=0;y<30;y++)g.fillRect(0,y*11.33,512,1);
  g.fillStyle='rgba(190,196,208,.75)';for(let x=1;x<4;x++)g.fillRect(x*128-1,0,2,340);g.fillRect(0,169,512,2);
  for(const x of[72,256,440])for(const y of[60,280]){g.fillStyle='#d9dde4';g.beginPath();g.arc(x,y,6,0,7);g.fill();g.fillStyle='#30343d';g.beginPath();g.arc(x,y,2.5,0,7);g.fill()}
  return c}
function tileMap(){const c=canvas(128,128),g=c.getContext('2d');g.fillStyle='#e9ebee';g.fillRect(0,0,128,128);g.fillStyle='#8d929b';for(let i=0;i<=5;i++){g.fillRect(i*25.6-1,0,2,128);g.fillRect(0,i*25.6-1,128,2)}return c}

// What shiny parts reflect: black space, a broad sunlit patch and a little warm light from the planet
let envMap;function surroundings(R){if(envMap)return envMap;const s=new THREE.Scene(),q=(col,k,w,h,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  s.background=new THREE.Color(0x2a2622);q('#fff4e2',7,5,5,-7,4,5);q('#ffffff',3,3,7,7,2,6);q('#bcd0ff',1.2,9,3,0,8,1);q('#c98a5a',.9,12,8,0,-2,-9);q('#8a94a8',.5,10,3,0,-8,4);
  const pm=new THREE.PMREMGenerator(R);envMap=pm.fromScene(s,.03).texture;pm.dispose();return envMap}

function model(env){const G=new THREE.Group(),std=(o)=>new THREE.MeshStandardMaterial({envMap:env,envMapIntensity:1.25,...o});
  const [nm,cm]=foilMaps(),foil=(x,y)=>std({map:tex(cm,1,x,y),normalMap:tex(nm,0,x,y),normalScale:new THREE.Vector2(.9,.9),metalness:.92,roughness:.4});
  const gold=foil(1,1.15),gold2=foil(.5,.5),silver=std({color:0xb9bec7,metalness:.95,roughness:.32}),dark=std({color:0x2a2d34,metalness:.6,roughness:.5}),white=std({color:0xe6e7e8,metalness:0,roughness:.55,side:THREE.DoubleSide,envMapIntensity:.6}),
    tiles=std({map:tex(tileMap(),1),metalness:.1,roughness:.4}),cells=std({map:tex(cellMap(),1),metalness:.35,roughness:.28}),back=std({color:0x8b8d90,metalness:.2,roughness:.7}),lens=std({color:0x10131c,metalness:.9,roughness:.12});
  const put=(g,m,x=0,y=0,z=0,p=G)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
  const box=(w,h,d,m,...r)=>put(new THREE.BoxGeometry(w,h,d),m,...r);
  const rod=(a,b,r,m,p=G)=>{const o=put(new THREE.CylinderGeometry(r,r,a.distanceTo(b),10),m,0,0,0,p);o.position.copy(a).lerp(b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),b.clone().sub(a).normalize());return o};
  // body: wings along x, dish on +y, equipment faces +z and -y
  box(1,1.15,1,gold);
  for(const x of[-1,1])for(const z of[-1,1])rod(V(x*.5,-.58,z*.5),V(x*.5,.58,z*.5),.018,silver);
  box(.56,.5,.03,tiles,.12,-.24,.51);box(.34,.36,.05,silver,-.26,.33,.51);box(.24,.26,.03,lens,-.26,.33,.54);box(.26,.3,.08,gold2,.27,.33,.53);
  box(.5,.03,.5,tiles,0,-.59,.1);box(.22,.2,.26,silver,-.3,-.66,-.2);box(.16,.24,.18,dark,.32,-.66,.3);
  {const c=put(new THREE.CylinderGeometry(.085,.1,.22,24),dark,.3,.33,.66);c.rotation.x=Math.PI/2;const l=put(new THREE.CircleGeometry(.07,24),lens,.3,.33,.772);l.castShadow=false}
  for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1]){box(.1,.1,.1,silver,x*.52,y*.54,z*.52);if(y<0)put(new THREE.CylinderGeometry(.022,.05,.1,14),dark,x*.52,-.63,z*.52)}
  {const n=put(new THREE.CylinderGeometry(.09,.2,.3,28,1,true),silver,.02,-.74,-.28);n.material=silver.clone();n.material.side=THREE.DoubleSide}
  rod(V(-.5,-.2,.5),V(-.5,-.2,1),.008,silver);rod(V(.5,.1,-.5),V(.5,.1,-1.05),.008,silver);
  // dish on a turning mount
  const D=new THREE.Group();D.position.set(.1,.64,.05);D.rotation.set(.62,0,-.32);G.add(D);
  put(new THREE.CylinderGeometry(.27,.32,.14,32),silver,0,.05,0,D);put(new THREE.CylinderGeometry(.2,.26,.14,32),dark,0,.18,0,D);put(new THREE.CylinderGeometry(.25,.2,.1,32),silver,0,.27,0,D);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2;rod(V(.29*Math.sin(a),.06,.29*Math.cos(a)),V(.23*Math.sin(a),.29,.23*Math.cos(a)),.02,silver,D)}
  const f=(r)=>.36+.42*r*r,pts=[];for(let i=0;i<=24;i++){const r=.95*i/24;pts.push(new THREE.Vector2(r,f(r)))}for(let i=24;i>=0;i--){const r=.955*i/24;pts.push(new THREE.Vector2(r,f(r)-.022))}
  put(new THREE.LatheGeometry(pts,72),white,0,0,0,D);const tip=1.12;
  for(let i=0;i<3;i++){const a=i/3*Math.PI*2+.4;rod(V(.72*Math.sin(a),f(.72),.72*Math.cos(a)),V(.05*Math.sin(a),tip,.05*Math.cos(a)),.013,white,D)}
  put(new THREE.CylinderGeometry(.09,.07,.1,24),dark,0,tip,0,D);put(new THREE.CylinderGeometry(.035,.06,.1,20),silver,0,.4,0,D);
  // wings: a V-shaped arm, then two panels with a silver rim
  for(const s of[-1,1]){const w=new THREE.Group();w.rotation.x=.12;G.add(w);const e=s*1.02;
    put(new THREE.CylinderGeometry(.06,.06,.12,20),silver,s*.55,0,0,w).rotation.z=Math.PI/2;
    rod(V(s*.58,0,0),V(e,.3,0),.022,silver,w);rod(V(s*.58,0,0),V(e,-.3,0),.022,silver,w);rod(V(e,-.36,0),V(e,.36,0),.02,silver,w);
    for(let i=0;i<2;i++){const x=s*(1.7+i*1.4);
      box(1.3,.86,.022,back,x,0,-.008,w);box(1.27,.83,.012,cells,x,0,.012,w);
      for(const y of[-1,1])box(1.32,.022,.04,silver,x,y*.43,0,w);for(const q of[-1,1])box(.022,.86,.04,silver,x+q*.655,0,0,w);
      if(!i)for(const y of[-.28,.28])box(.12,.04,.03,silver,s*2.4,y,0,w)}}
  return G}

// One satellite on a slow orbit. planet: the group it circles; sun: direction of the sunlight; side: 1 or -1 mirrors its path and pose
export function satellite(R,planet,sun,side,small,start){const S=new THREE.Scene(),env=surroundings(R),craft=model(env),L=new THREE.DirectionalLight(0xfff3e4,8);
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
  L.castShadow=true;L.shadow.mapSize.set(1024,1024);L.shadow.bias=-.0006;L.shadow.normalBias=.004;S.add(craft,L,L.target);
  const size=(small?.11:.085)/6.8,RO=1.2,tilt=.6,flat=RO*Math.sin(tilt),X=V(),Y=V(),pos=V(),d=V();
  // Lean the orbit so its widest point stays on screen: room = distance from the planet's centre to the screen edge, in planet radii
  const fit=room=>{const w=Math.min(1.14,room-.1),c=Math.sqrt(THREE.MathUtils.clamp((w*w-flat*flat)/(RO*RO-flat*flat),0,1)),n=side*Math.sqrt(1-c*c);
    X.set(c,n,0);Y.set(-n*Math.sin(tilt),c*Math.sin(tilt),-Math.cos(tilt))};fit(1.2);
  const mats=new Set;craft.traverse(o=>o.material&&mats.add(o.material));mats.forEach(m=>m.userData.k=m.envMapIntensity);
  // t is seconds on one steady clock, so the satellite keeps moving while it is off screen and never starts again
  const draw=(t,cam,show)=>{if(!planet.visible||show<.01)return;
    const a=start+t*.13,r=planet.scale.x;pos.copy(X).multiplyScalar(Math.cos(a)*RO*side).addScaledVector(Y,Math.sin(a)*RO);
    // sunlight goes out while the planet stands between the Sun and the satellite
    const along=pos.dot(sun),off=d.copy(pos).addScaledVector(sun,-along).length(),lit=along>0?1:THREE.MathUtils.smoothstep(off,.96,1.04);
    const k=size*Math.min(r,1.4)*show;craft.position.copy(planet.position).addScaledVector(pos,r);craft.scale.setScalar(k);
    {const p=craft.position,q=1-p.z/cam.position.z;p.x*=q;p.y*=q}   // cancel the lens spread, so a near pass cannot drift off the screen
    craft.rotation.set(.42+.05*Math.sin(t*.11),side*.55+.06*Math.sin(t*.07),side*(-.42)+.05*Math.sin(t*.05));
    L.intensity=8*(.2+.8*lit);mats.forEach(m=>{m.envMapIntensity=m.userData.k*(.45+.55*lit)});
    const s=k*4;L.target.position.copy(craft.position);L.position.copy(craft.position).addScaledVector(sun,s*3);const c=L.shadow.camera;c.left=c.bottom=-s;c.right=c.top=s;c.near=s;c.far=s*5;c.updateProjectionMatrix();
    const tone=R.toneMapping,clear=R.autoClear;R.toneMapping=THREE.ACESFilmicToneMapping;R.autoClear=false;R.render(S,cam);R.toneMapping=tone;R.autoClear=clear};
  draw.fit=fit;return draw}
