import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import MODEL from './model.js';

const $=id=>document.getElementById(id);
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), Q=()=>new THREE.Quaternion();
const clamp=THREE.MathUtils.clamp, lerp=THREE.MathUtils.lerp;
const sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const TAU=Math.PI*2;

/* ---------- escena ---------- */
const renderer=new THREE.WebGLRenderer({canvas:$('c'),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
scene.background=new THREE.Color('#9fd0ee'); scene.fog=new THREE.Fog('#9fd0ee',35,95);
const camera=new THREE.PerspectiveCamera(45,1,0.1,300);
scene.add(new THREE.HemisphereLight('#ffffff','#6f7f70',1.7));
const sun=new THREE.DirectionalLight('#fff4de',1.8); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:50}); sun.shadow.bias=-0.0005;
scene.add(sun,sun.target);
function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?60:45;camera.updateProjectionMatrix()}
addEventListener('resize',resize); resize();

/* suelo */
const gc=document.createElement('canvas'); gc.width=gc.height=256; {const g=gc.getContext('2d');
 g.fillStyle='#b9ae98';g.fillRect(0,0,256,256);g.fillStyle='#b1a68f';g.fillRect(0,0,128,128);g.fillRect(128,128,128,128);
 g.strokeStyle='#8f8670';g.lineWidth=3;g.strokeRect(0,0,128,128);g.strokeRect(128,128,128,128);
 for(let i=0;i<900;i++){g.fillStyle=Math.random()<.5?'#a59a83':'#c7bda8';g.fillRect(Math.random()*256,Math.random()*256,2,2)}}
const gtex=new THREE.CanvasTexture(gc); gtex.wrapS=gtex.wrapT=THREE.RepeatWrapping; gtex.repeat.set(100,100); gtex.colorSpace=THREE.SRGBColorSpace; gtex.anisotropy=8;
const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshLambertMaterial({map:gtex}));
ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; scene.add(ground);
const world=new THREE.Group(); scene.add(world);
{const cols=['#d9d4c8','#c7cfd6','#cdbfae','#b8c2bb']; let s=7; const r=()=>(s=(s*16807)%2147483647)/2147483647;
 for(let i=0;i<46;i++){const a=i/46*TAU+r()*.1, d=34+r()*14, w=3+r()*4, h=4+r()*13;
  const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),new THREE.MeshLambertMaterial({color:cols[i%4]}));
  b.position.set(Math.cos(a)*d,h/2,Math.sin(a)*d); b.rotation.y=-a; world.add(b);
  for(let y=1.5;y<h-1;y+=2){const win=new THREE.Mesh(new THREE.BoxGeometry(w+.04,.7,w*.8),new THREE.MeshLambertMaterial({color:'#5d7890'}));win.position.y=y-h/2;b.add(win)}}}

/* ---------- robots de práctica ---------- */
const bots=[];
function makeBot(x,z){const g=new THREE.Group(), body=new THREE.Group(); g.add(body);
 const m=c=>new THREE.MeshLambertMaterial({color:c});
 const add=(geo,c,px,py,pz)=>{const o=new THREE.Mesh(geo,m(c));o.position.set(px,py,pz);o.castShadow=true;body.add(o);return o};
 add(new THREE.BoxGeometry(.8,.8,.55),'#6d7f57',0,.15,0); add(new THREE.BoxGeometry(.45,.35,.4),'#55633f',0,.75,0);
 add(new THREE.SphereGeometry(.09,12,8),'#ff3b30',0,.77,.21).material.emissive.set('#aa1108');
 for(const s of[-1,1]){add(new THREE.BoxGeometry(.2,.75,.22),'#4a5258',s*.55,.1,0);add(new THREE.BoxGeometry(.24,.65,.3),'#3b4246',s*.22,-.58,0)}
 body.position.y=.9; g.position.set(x,0,z); g.rotation.y=Math.atan2(-x,-z); scene.add(g);
 bots.push({g,home:V(x,0,z),vel:V(),spin:V(),down:0});}
[[0,7],[-3.5,9],[3.5,9],[9,-2],[-9,-3],[2,-11]].forEach(p=>makeBot(...p));
function hitBot(b,dir,power){b.vel.set(dir.x*power,3+power*.35,dir.z*power);b.spin.set((Math.random()-.5)*8+power*.5,(Math.random()-.5)*6,(Math.random()-.5)*8);b.down=4.5;b.away=0;score++;$('score').textContent=score}
let score=0;
function updateBots(dt){for(const b of bots){
  const sx=camera.position.x-player.position.x, sz=camera.position.z-player.position.z, bx=b.g.position.x-player.position.x, bz=b.g.position.z-player.position.z;
  const u=clamp((bx*sx+bz*sz)/(sx*sx+sz*sz||1),0,1); b.g.visible=!(u>.15&&Math.hypot(bx-sx*u,bz-sz*u)<1&&b.g.position.y+1.8>player.position.y);
  if(b.away>0&&(b.away-=dt)<=0&&b.down<=0){b.g.position.copy(b.home);b.g.rotation.set(0,Math.atan2(-b.home.x,-b.home.z),0);burst(b.home.clone().setY(1),10,'#8fffc0',2)}
  if(b.down<=0)continue; b.down-=dt;
  b.vel.y-=14*dt; b.g.position.addScaledVector(b.vel,dt); const body=b.g.children[0];
  body.rotation.x+=b.spin.x*dt; body.rotation.z+=b.spin.z*dt; b.g.rotation.y+=b.spin.y*dt;
  if(b.g.position.y<0){b.g.position.y=0; if(b.vel.y<-3){b.vel.y*=-.35;burst(b.g.position,6,'#cfc5ae',2)}else b.vel.y=0; b.vel.x*=.8;b.vel.z*=.8;b.spin.multiplyScalar(.7);
    body.rotation.x=lerp(body.rotation.x,Math.round((body.rotation.x-Math.PI/2)/Math.PI)*Math.PI+Math.PI/2,.15);body.position.y=lerp(body.position.y,.35,.2)}
  if(b.down<=0){b.g.position.copy(b.home);body.rotation.set(0,0,0);body.position.y=.9;b.g.rotation.set(0,Math.atan2(-b.home.x,-b.home.z),0);burst(b.home.clone().setY(1),10,'#8fffc0',2)}}}

/* ---------- partículas y ondas ---------- */
const parts=[], waves=[];
const pgeo=new THREE.IcosahedronGeometry(.06,0);
function burst(p,n,color,spd){for(let i=0;i<n;i++){const m=new THREE.Mesh(pgeo,new THREE.MeshBasicMaterial({color,transparent:true}));m.position.copy(p);
 const a=Math.random()*TAU;m.userData={v:V(Math.cos(a)*spd*Math.random(),Math.random()*spd,Math.sin(a)*spd*Math.random()),t:.7};m.scale.setScalar(.5+Math.random()*1.5);scene.add(m);parts.push(m)}}
function ring(p,dir,color,size,life=.45){const m=new THREE.Mesh(new THREE.TorusGeometry(1,.035,6,48),new THREE.MeshBasicMaterial({color,transparent:true,depthWrite:false}));
 m.position.copy(p); m.quaternion.setFromUnitVectors(V(0,0,1),dir); m.userData={t:0,life,size,v:dir.clone().multiplyScalar(dir.y?0:6)}; scene.add(m); waves.push(m)}
function updateFx(dt){
 for(let i=parts.length;i--;){const m=parts[i],u=m.userData;u.t-=dt;u.v.y-=6*dt;m.position.addScaledVector(u.v,dt);m.material.opacity=clamp(u.t*2,0,1);if(u.t<=0){scene.remove(m);m.material.dispose();parts.splice(i,1)}}
 for(let i=waves.length;i--;){const m=waves[i],u=m.userData;u.t+=dt;const k=u.t/u.life;m.scale.setScalar(.1+u.size*(1-(1-k)**2));m.position.addScaledVector(u.v,dt);m.material.opacity=1-k;if(k>=1){scene.remove(m);m.geometry.dispose();m.material.dispose();waves.splice(i,1)}}}

/* ---------- sonido ---------- */
let ac=null, sound=false;
function noise(dur,freq,vol,type='lowpass'){if(!sound)return;const n=ac.sampleRate*dur|0,buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);
 for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**2; const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=buf;f.type=type;f.frequency.value=freq;g.gain.value=vol;s.connect(f).connect(g).connect(ac.destination);s.start()}

/* ---------- personaje ---------- */
const player=new THREE.Group(), flip=new THREE.Group(); player.add(flip); scene.add(player);
const rig=new THREE.Group(); // espacio del personaje
const J={}, meshes=[], info={};
let skeletonHelper;
function setup(gltf){
 const model=gltf.scene; rig.add(model); rig.updateMatrixWorld(true);
 const bones={}; model.traverse(o=>{const n=o.name.replace(/_\d+$/,''); if(!bones[n])bones[n]=o; if(o.isSkinnedMesh)meshes.push(o)});
 const P=o=>o.getWorldPosition(V());
 if(P(bones.L_toe).z<P(bones.L_ankle).z){model.rotation.y=Math.PI;rig.updateMatrixWorld(true)}
 // escala a 1.70 m
 const box=new THREE.Box3(); meshes.forEach(m=>{m.computeBoundingBox();box.union(m.boundingBox.clone().applyMatrix4(m.matrixWorld))});
 const s=1.7/(box.max.y-box.min.y); model.scale.multiplyScalar(s); model.position.y=-box.min.y*s; rig.updateMatrixWorld(true);
 const grad=new THREE.DataTexture(new Uint8Array([120,190,255]),3,1,THREE.RedFormat); grad.needsUpdate=true;
 for(const m of meshes){m.frustumCulled=false; const old=m.material;
  if(old.opacity===0){m.visible=false;continue}
  m.material=new THREE.MeshToonMaterial({map:old.map,gradientMap:grad,side:THREE.DoubleSide,emissive:'#000000'}); m.castShadow=true;}
 for(const m of [...meshes]){ if(!m.visible||/eye/i.test(m.material.map?.name+m.name))continue;
  m.geometry.computeBoundingBox(); const sz=m.geometry.boundingBox.getSize(V());
  if(!info.unit){const b=new THREE.Box3();meshes.forEach(o=>{o.geometry.computeBoundingBox();b.union(o.geometry.boundingBox)});const d=b.getSize(V());info.unit=Math.max(d.x,d.y,d.z)/1.7}
  const om=new THREE.MeshBasicMaterial({color:'#14201c',side:THREE.BackSide}); const w=(info.unit*.0035).toFixed(6);
  om.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n transformed += normalize(normal)*${w};`)};
  const o=new THREE.SkinnedMesh(m.geometry,om); o.position.copy(m.position);o.quaternion.copy(m.quaternion);o.scale.copy(m.scale);o.bind(m.skeleton,m.bindMatrix);o.frustumCulled=false;m.parent.add(o)}
 const names=['COG','waist','spine','chest','neck','head','jaw_A','AC_L_mant_A','AC_L_mant_B','AC_C_mant_A','AC_C_mant_B','AC_R_mant_A','AC_R_mant_B','AC_L_neckband','AC_R_neckband','AC_hair_A_Ch202'];
 for(const S of['L','R']){for(const n of['collar','arm','elbow','hand','leg','knee','ankle','toe'])names.push(S+'_'+n);
  for(const f of['thumb','index','middle','ring','little'])for(const k of'ABC')names.push(`${S}_${f}finger_${k}`);
  for(const k of'ABCD'){names.push(S+'T_eyelid_'+k,S+'U_eyelid_'+k)} for(const k of'ABCDE')names.push(S+'_eyebrow_'+k)}
 rig.updateMatrixWorld(true);
 for(const n of names){const b=bones[n]; if(!b)continue; const pq=b.parent.getWorldQuaternion(Q()), ps=b.parent.getWorldScale(V());
  J[n]={b,rest:b.quaternion.clone(),pos:b.position.clone(),pq,pqi:pq.clone().invert(),ps:ps.x,w:P(b),cur:Q(),off:V(),curOff:V()};}
 info.side=Math.sign(J.L_arm.w.x)||1;
 for(const S of['L','R']){const h=J[S+'_leg'].w,k=J[S+'_knee'].w,a=J[S+'_ankle'].w;
  info[S]={a:Math.hypot(h.y-k.y,h.z-k.z),b:Math.hypot(k.y-a.y,k.z-a.z),a0:Math.atan2(k.z-h.z,h.y-k.y),b0:Math.atan2(a.z-k.z,k.y-a.y),hy:h.y,hz:h.z,ay:a.y,az:a.z,
   u:J[S+'_elbow'].w.clone().sub(J[S+'_arm'].w).normalize(), f:J[S+'_hand'].w.clone().sub(J[S+'_elbow'].w).normalize()}}
 for(const S of['L','R']){const a=J[S+'_thumbfinger_A'].w, c=J[S+'_thumbfinger_C'].w, goal=J[S+'_indexfinger_B'].w.clone().add(J[S+'_middlefinger_B'].w).multiplyScalar(.5); goal.y-=.028;
  info[S].thumb=Q().setFromUnitVectors(c.clone().sub(a).normalize(),goal.sub(a).normalize());}
 info.hipY=J.L_leg.w.y; info.lid=Math.max(.008,J.LT_eyelid_B.w.y-J.LU_eyelid_B.w.y);
 flip.add(rig); rig.position.y=-.9; flip.position.y=.9;
 skeletonHelper=new THREE.SkeletonHelper(model); skeletonHelper.visible=false; skeletonHelper.material.depthTest=false; scene.add(skeletonHelper);
}

/* ---------- pose ---------- */
const target={}; // nombre -> {q, off}
const E=new THREE.Euler();
function rot(n,x=0,y=0,z=0){const t=target[n]||(target[n]={q:Q(),off:V()}); t.q.setFromEuler(E.set(x,y,z,'YXZ'));}
function setq(n,q){const t=target[n]||(target[n]={q:Q(),off:V()}); t.q.copy(q)}
function off(n,x,y,z){const t=target[n]||(target[n]={q:Q(),off:V()}); t.off.set(x,y,z)}
/* brazo definido por direcciones [afuera, arriba, adelante] */
function arm(S,u,f){const sg=(S==='L'?1:-1)*info.side, I=info[S];
 const du=V(u[0]*sg,u[1],u[2]).normalize(), df=V(f[0]*sg,f[1],f[2]).normalize();
 const qa=Q().setFromUnitVectors(I.u,du); setq(S+'_arm',qa);
 setq(S+'_elbow',Q().setFromUnitVectors(I.f,df.applyQuaternion(qa.clone().invert())));}
/* IK de pierna: posición del pie (adelante, altura sobre el suelo) */
function leg(S,z,y,pitch,hipDrop,spread=0){const I=info[S], sg=(S==='L'?1:-1)*info.side;
 const ty=(I.ay+y)-(I.hy+hipDrop), tz=I.az+z-I.hz;
 const d=clamp(Math.hypot(ty,tz),Math.abs(I.a-I.b)+.01,I.a+I.b-.0005);
 const th=Math.atan2(tz,-ty)+Math.acos(clamp((I.a*I.a+d*d-I.b*I.b)/(2*I.a*d),-1,1));
 const k=Math.PI-Math.acos(clamp((I.a*I.a+I.b*I.b-d*d)/(2*I.a*I.b),-1,1));
 const shin=th-k;
 rot(S+'_leg',-(th-I.a0),0,sg*spread);
 rot(S+'_knee',-((shin-I.b0)-(th-I.a0)));
 rot(S+'_ankle',(shin-I.b0)+pitch,0,-sg*spread);}
function fingers(S,curl){const sg=(S==='L'?1:-1)*info.side;
 for(const f of['index','middle','ring','little'])for(const k of'ABC')rot(`${S}_${f}finger_${k}`,0,0,-sg*curl);
 setq(S+'_thumbfinger_A',Q().slerp(info[S].thumb,clamp(curl/1.4,0,1))); rot(S+'_thumbfinger_B',0,-sg*curl*.25,0); rot(S+'_thumbfinger_C',0,-sg*curl*.25,0);}

/* ---------- estado ---------- */
const st={pos:V(),vel:V(),yaw:0,speed:0,phase:0,y:0,vy:0,jumps:0,flipT:1,land:0,cowl:false,float:false,crouch:false,act:null,t:0,shake:0,blink:2};
const opts={tread:false,treadSpeed:1.4,slow:1};
const keys={}; let joy={x:0,y:0};

function start(type){
 if(st.act&&!st.act.pose&&st.act.t<st.act.dur*.75)return;
 const DUR={smash:1.05,delaware:1.1,kick:.85,whip:1.3,hero:1e9,wave:1e9,think:1e9};
 const pose=['hero','wave','think'].includes(type);
 if(pose&&st.act?.type===type){st.act=null;return}
 st.act={type,t:0,dur:DUR[type],hit:false,pose};
 if(type==='whip'){const f=V(Math.sin(st.yaw),0,Math.cos(st.yaw));let best=null,bs=1e9;
  for(const b of bots){if(b.down>0)continue;const d=b.g.position.clone().sub(st.pos).setY(0),l=d.length();const a=d.normalize().angleTo(f);const sc=l+a*6;if(l<20&&a<2&&sc<bs){bs=sc;best=b}}
  st.act.bot=best; if(best){const d=best.g.position.clone().sub(st.pos);st.yaw=Math.atan2(d.x,d.z)}}
}
function jump(){ if(st.float)return; if(st.jumps<2){st.vy=st.cowl?9.5:5.2; if(st.jumps===1){st.vy*=.9;st.flipT=0} st.jumps++; st.act=st.act?.pose?null:st.act; burst(st.pos.clone().setY(st.y+.05),8,'#d8cfba',1.6); noise(.2,900,.25); if(st.cowl)ring(st.pos.clone().setY(st.y+.05),V(0,1,0),'#7dffb0',1.6)}}
function toggle(k){ if(k==='cowl'){st.cowl=!st.cowl; if(st.cowl){ring(st.pos.clone().setY(.05),V(0,1,0),'#7dffb0',3,.6);st.shake=.12;noise(.5,2500,.3,'highpass')}}
 if(k==='float'){st.float=!st.float; if(st.float){st.vy=0;st.y=Math.max(st.y,.5)}}
 if(k==='crouch')st.crouch=!st.crouch; syncButtons()}

/* ---------- efectos OFA ---------- */
const boltMat=new THREE.LineBasicMaterial({color:'#8dffc0',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
const bolts=[...Array(14)].map(()=>{const g=new THREE.BufferGeometry().setFromPoints([...Array(7)].map(()=>V()));const l=new THREE.Line(g,boltMat);l.frustumCulled=false;l.visible=false;scene.add(l);return l});
const glow=new THREE.PointLight('#4dff9d',0,6); scene.add(glow);
let boltT=0;
const BOLTJ=['head','chest','L_elbow','R_elbow','L_hand','R_hand','L_knee','R_knee','L_ankle','R_ankle','COG'];
function updateBolts(dt){
 const power=!!(st.cowl||(st.act&&['smash','delaware','kick'].includes(st.act.type)));
 glow.intensity=power?1+Math.random()*.8:0; glow.position.copy(st.pos).setY(st.y+1.1);
 meshes.forEach(m=>m.material.emissive&&m.material.emissive.setRGB(0,power?.012:0,power?.005:0));
 boltT-=dt; if(boltT>0&&power)return; boltT=.06;
 bolts.forEach((l,i)=>{l.visible=power&&Math.random()<.65; if(!l.visible)return;
  const a=J[BOLTJ[Math.random()*BOLTJ.length|0]].b.getWorldPosition(V()); const dir=V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize();
  const p=l.geometry.attributes.position; a.addScaledVector(dir,.12);
  for(let k=0;k<7;k++){p.setXYZ(k,a.x,a.y,a.z);a.addScaledVector(dir,.06).add(V(Math.random()-.5,Math.random()-.5,Math.random()-.5).multiplyScalar(.14))} p.needsUpdate=true})}
/* Black Whip */
const whips=[...Array(3)].map(()=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:'#07110d'}));const h=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:'#39ffa0',transparent:true,opacity:.35,depthWrite:false}));scene.add(m,h);return{m,h}});
function drawWhip(a,b,time){whips.forEach((w,i)=>{w.m.visible=w.h.visible=!!a; if(!a)return;
 const pts=[];for(let k=0;k<=10;k++){const u=k/10,p=a.clone().lerp(b,u),amp=Math.sin(u*Math.PI)*.18;p.x+=Math.sin(u*11+time*20+i*2)*amp;p.y+=Math.cos(u*9+time*17+i*3)*amp;pts.push(p)}
 const c=new THREE.CatmullRomCurve3(pts);for(const[o,r]of[[w.m,.018],[w.h,.038]]){o.geometry.dispose();o.geometry=new THREE.TubeGeometry(c,30,r,5)}})}

/* ---------- actualización ---------- */
let lastStep=0;
function update(dt){
 st.t+=dt; const t=st.t, air=st.y>.02||st.vy>0;
 /* movimiento */
 let ix=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x, iz=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-joy.y;
 let mag=Math.min(1,Math.hypot(ix,iz)); if(mag<.12)mag=0;
 const running=keys.shift||(Math.hypot(joy.x,joy.y)>.85)||st.runLock;
 let wish=mag?(st.cowl?(running?11:4.5):(running?4.8:1.45))*(st.crouch&&!air?.55:1):0;
 if(st.float)wish=mag*(running?10:4);
 if(st.act&&!st.act.pose&&!air&&!st.float)wish=0;
 if(mag&&st.act?.pose)st.act=null;
 if(opts.tread)wish=opts.treadSpeed;
 st.speed=lerp(st.speed,wish,1-Math.exp(-dt*(wish>st.speed?6:9)));
 if(mag&&!opts.tread){const a=Math.atan2(ix,iz); const f=cam.yaw+Math.PI-a; let d=((f-st.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI; if(!st.act||st.act.pose)st.yaw+=d*Math.min(1,dt*12)}
 if(!opts.tread){st.pos.x+=Math.sin(st.yaw)*st.speed*dt; st.pos.z+=Math.cos(st.yaw)*st.speed*dt;
  const r=Math.hypot(st.pos.x,st.pos.z); if(r>29){st.pos.x*=29/r;st.pos.z*=29/r}}
 else{gtex.offset.x-=Math.sin(st.yaw)*st.speed*dt*.5; gtex.offset.y+=Math.cos(st.yaw)*st.speed*dt*.5}
 /* vertical */
 if(st.float){const up=(keys[' ']?1:0)-(keys.c?1:0); st.y=clamp(st.y+up*4*dt+Math.sin(t*2)*.12*dt,.35,14); st.vy=0; st.jumps=0}
 else if(air){st.vy-=14*dt; st.y+=st.vy*dt; if(st.y<=0){if(st.vy<-4){st.land=clamp(-st.vy/10,.3,1);burst(st.pos,14,'#d8cfba',2.4);noise(.25,400,.6); if(st.vy<-8){ring(st.pos.clone().setY(.05),V(0,1,0),'#e9e2d0',2.5);st.shake=.15}} st.y=0;st.vy=0;st.jumps=0}}
 st.land=Math.max(0,st.land-dt*3); st.flipT=Math.min(1,st.flipT+dt*2.2);
 const v=st.speed;

 /* === locomoción === */
 const move=clamp(v/.9,0,1), r=sm((v-1.7)/2.6), fc=sm((v-5)/5);
 const S=lerp(lerp(.66,.9,r),1,fc), duty=lerp(lerp(.62,.32,r),.23,fc), lift=lerp(lerp(.11,.36,r),.45,fc);
 if(!air&&!st.float&&v>.05)st.phase=(st.phase+v*dt/(S/duty))%1;
 const ph=st.phase;
 let drop=lerp(-.012,lerp(-.025+.022*Math.cos(2*TAU*(ph-.31)), -.085-.045*Math.cos(2*TAU*(ph-duty/2)), r),move)-.05*fc;
 const foot=p=>{ if(p<duty){const u=p/duty; return{z:S*(.5-u),y:0,pitch:lerp(-.3*(1-r*.7),0,sm(u*4))+sm((u-.65)/.35)*.55}}
  const u=(p-duty)/(1-duty); return{z:lerp(-S/2,S/2,sm(u))-Math.sin(u*Math.PI)*.12*r*(1-u),y:lift*Math.sin(Math.PI*Math.pow(u,lerp(1,.7,r))),pitch:lerp(.55,-.3*(1-r*.7),sm(u*1.3))+Math.sin(u*Math.PI)*.4*r}};
 const fl=foot(ph), fr=foot((ph+.5)%1);
 const step=Math.floor(ph*2); if(step!==lastStep&&v>.4&&!air&&!st.float){noise(.09,r>.5?700:400,lerp(.18,.4,r)); if(r>.6)burst(st.pos.clone().setY(.03),fc>.5?6:2,'#d8cfba',1)} lastStep=step;
 const c=Math.cos(TAU*ph)*move; // fase de brazos (+1: pie izq. adelante)

 /* torso */
 const breathe=Math.sin(t*2.2)*(1-move);
 const lean=(.04+.22*r+.2*fc)*move;
 let tx=lean, ty=0, twist=-c*lerp(.1,.2,r), hx=-lean*.7;
 rot('waist',tx*.45,twist*.2*-1,0); rot('spine',tx*.35+breathe*.012,twist*.6,0); rot('chest',tx*.2+breathe*.02,twist*.6,0);
 rot('neck',hx*.5,-twist*.4,0); rot('head',hx*.5+breathe*-.01,-twist*.5,0); off('COG',c*0,0,0);

 let lfoot={z:fl.z*move,y:fl.y*move,p:fl.pitch*move}, rfoot={z:fr.z*move,y:fr.y*move,p:fr.pitch*move}, spread=.015;
 /* brazos */
 for(const[Sd,sgn]of[['L',-1],['R',1]]){const sw=c*sgn; // brazo contrario a la pierna
  const a=sw*lerp(.42,.95,r)-.12*r, b=lerp(.28+Math.max(0,sw)*.25,1.5,r);
  const out=lerp(.17,.24,r);
  arm(Sd,[out,-Math.cos(a),Math.sin(a)],[out*.4-.12*r,-Math.cos(a+b),Math.sin(a+b)]);
  fingers(Sd,lerp(.3,1.25,r));}
 if(fc>0){ /* sprint de Full Cowling: brazos hacia atrás */
  if(fc>.5){arm('L',[.35,-.6,-.7],[.3,-.35,-.9]);arm('R',[.35,-.6,-.7],[.3,-.35,-.9])}}
 /* guardia con Full Cowling en reposo */
 if(st.cowl&&move<.5){drop=-.17+Math.sin(t*5)*.006; lfoot={z:.2,y:0,p:0}; rfoot={z:-.22,y:0,p:0}; spread=.13;
  rot('waist',.14,0,0);rot('spine',.1,-.2,0);rot('chest',.04,-.15,0);rot('head',-.14,.3,0);
  arm('L',[.35,-.75,.4],[-.15,.25,.95]); arm('R',[.45,-.85,-.05],[-.1,.1,1]); fingers('L',1.35);fingers('R',1.35)}
 if(st.crouch&&!air&&!st.float){drop-=.3; rot('waist',.3+lean*.3,0,0);rot('spine',.22,twist,0);rot('head',-.32,0,0); spread=.1}
 if(st.land>0){const k=Math.sin(st.land*Math.PI*.5); drop-=.28*k; rot('waist',.35*k+lean,0,0); rot('head',-.2*k,0,0)}

 /* en el aire */
 if(air&&!st.float){const up=clamp(st.vy/5,-1,1); drop=0;
  lfoot={z:.18+up*.06,y:.32+up*.1,p:.35}; rfoot={z:-.2,y:.14+Math.max(0,up)*.08,p:.6};
  arm('L',[.65,-.4+up*.4,.3],[.4,.3+up*.3,.7]); arm('R',[.7,-.55+up*.3,-.25],[.6,-.1,.3]);
  rot('waist',.1-up*.08,0,0);
  if(st.flipT<1){lfoot={z:.2,y:.5,p:.4};rfoot={z:.12,y:.45,p:.4};rot('waist',.5,0,0);rot('spine',.35,0,0);arm('L',[.3,-.6,.7],[-.2,-.2,.9]);arm('R',[.3,-.6,.7],[-.2,-.2,.9])}}
 if(st.float){const k=clamp(v/8,0,1); drop=0; lfoot={z:.05-k*.2,y:.22,p:.6}; rfoot={z:-.12-k*.25,y:.07,p:.7}; spread=.05;
  rot('waist',k*.35,0,0);rot('spine',k*.3,0,0);rot('head',-k*.55,0,0);
  arm('L',[.55,-.85,-k*.7],[.65,-.75,.15-k]); arm('R',[.55,-.85,-k*.7],[.65,-.75,.15-k]); fingers('L',.5);fingers('R',.5)}

 /* === acciones === */
 let jaw=0, angry=st.cowl?.6:0, whipA=null, whipB=null;
 const A=st.act;
 if(A){A.t+=dt; const q=A.t; const fwd=V(Math.sin(st.yaw),0,Math.cos(st.yaw));
  const front=(range,arc,pow)=>{for(const b of bots){if(b.down>0)continue;const d=b.g.position.clone().sub(st.pos);if(Math.abs(b.g.position.y-st.y)>2.5)continue;d.y=0;const l=d.length();if(l<range&&d.normalize().angleTo(fwd)<arc)hitBot(b,d,pow)}};
  if(A.type==='smash'){const wind=sm(q/.35), hit=sm((q-.4)/.09);
   if(!air){drop=-.14; lfoot={z:.24,y:0,p:0}; rfoot={z:-.26,y:0,p:.25*hit}; spread=.1}
   const tw=lerp(-.65*wind,.55,hit); rot('waist',.1+.2*hit,tw*.3,0);rot('spine',.08*hit,tw*.4,0);rot('chest',0,tw*.4,0);rot('head',-.12,-tw*.8,0);
   arm('R',[lerp(.7,.05,hit),lerp(-.35,.04,hit),lerp(-.6,1,hit)],[lerp(-.1,-.05,hit),lerp(.35,.04,hit),lerp(.9,1,hit)]);
   arm('L',[.4,-.7,lerp(.5,-.5,hit)],[-.2,lerp(.1,-.3,hit),lerp(1,.2,hit)]); fingers('R',1.45);fingers('L',1.3);
   jaw=q>.35?1:0; angry=1;
   if(!A.hit&&q>.47){A.hit=true;const p=st.pos.clone().add(fwd.clone().multiplyScalar(.9)).setY(st.y+1.25);
    for(const[s,l]of[[1.2,.35],[2.2,.5],[3.4,.7]])ring(p,fwd,'#d9fff0',s,l); burst(st.pos,24,'#d8cfba',4); st.shake=.3; noise(.7,500,1); front(st.cowl?11:7,.75,st.cowl?15:9)}}
  if(A.type==='delaware'){const k=sm(q/.3), fire=q>.55;
   if(!air){drop=-.08; lfoot={z:.18,y:0,p:0}; rfoot={z:-.2,y:0,p:0}; spread=.09}
   rot('spine',0,.3*k,0);rot('chest',0,.25*k,0);rot('head',-.02,-.5*k,0);
   arm('R',[.12,fire?.12:.0,1],[.0,fire?.14:.0,1]); arm('L',[.35,-.8,.35],[-.75,.1,.65]);
   fingers('R',1.4); if(fire)for(const k of'ABC')rot('R_indexfinger_'+k,0,0,info.side*.08);
   angry=1; jaw=fire&&q<.9?.8:0;
   if(!A.hit&&fire){A.hit=true;const p=J.R_hand.b.getWorldPosition(V()).addScaledVector(fwd,.2);ring(p,fwd,'#ffffff',.5,.6);ring(p,fwd,'#9fffd0',1,.8);burst(p,10,'#eafff5',2);st.shake=.15;noise(.35,1800,.8,'bandpass');front(16,.22,11)}}
  if(A.type==='kick'){const w=sm(q/.22), k=sm((q-.22)/.14)*(1-sm((q-.6)/.25));
   if(!air){drop=-.05; lfoot={z:-.02,y:0,p:0}} rfoot={z:lerp(-.28*w,.62,k),y:lerp(.2*w,1.0,k),p:.5};
   rot('waist',-.28*k+.12*w*(1-k),-.25*k,0);rot('spine',-.12*k,-.2*k,0);rot('head',.2*k,.25*k,0);
   arm('L',[.6,-.55,.45],[.2,.1,.9]); arm('R',[.65,-.65,-.45],[.5,-.3,-.5]); fingers('L',1.3);fingers('R',1.3); angry=1; jaw=k;
   if(!A.hit&&q>.34){A.hit=true;const p=st.pos.clone().addScaledVector(fwd,.9).setY(st.y+1.05);ring(p,fwd,'#d9fff0',1.6,.4);st.shake=.18;noise(.4,700,.9);front(3.4,1.2,12)}}
  if(A.type==='whip'){const k=sm(q/.22);
   arm('R',[.1,.12*k,1],[0,.12,1]); arm('L',[.45,-.8,-.1],[.2,-.5,.6]); fingers('R',.15); rot('chest',0,.2,0); angry=1;
   const b=A.bot, a=J.R_hand.b.getWorldPosition(V());
   const tip=b?b.g.position.clone().setY(b.g.position.y+1):st.pos.clone().addScaledVector(fwd,9).setY(st.y+2.2);
   const ext=sm((q-.2)/.22)*(1-sm((q-(b?1.05:.6))/.2));
   if(q>.2&&ext>.01){whipA=a;whipB=a.clone().lerp(tip,ext)}
   if(b&&q>.55&&q<1.05){const d=st.pos.clone().sub(b.g.position).setY(0),l=d.length(); b.away=5; if(l>2.2){b.g.position.addScaledVector(d.normalize(),Math.min(l-2.2,22*dt));b.g.position.y=Math.sin(sm((q-.55)/.5)*Math.PI)*.8}else b.g.position.y=0}}
  if(A.type==='hero'){const k=Math.sin(t*3)*.02; if(!air){drop=-.02;spread=.1;lfoot={z:.03,y:0,p:0};rfoot={z:-.03,y:0,p:0}}
   arm('R',[.22,1,.1+k],[-.08,1,.12]); arm('L',[.8,-.6,-.05],[-.65,-.65,.25]); fingers('R',1.45);fingers('L',1.3); rot('chest',-.08,0,0);rot('head',-.1,0,0); jaw=.55; angry=.5}
  if(A.type==='wave'){arm('R',[.8,-.15,.25],[.15+Math.sin(t*9)*.35,1,.2]); fingers('R',0); rot('head',0,0,.1); jaw=.45}
  if(A.type==='think'){arm('R',[.12,-1,.38],[-.55,.95,.3]); arm('L',[.18,-.95,.3],[-.98,.02,.45]); fingers('R',.85);
   rot('head',.24+Math.sin(t*1.3)*.03,Math.sin(t*.7)*.08,0); rot('spine',.08,0,0); jaw=Math.max(0,Math.sin(t*17))*.35}
  if(A.t>A.dur)st.act=null;}
 drawWhip(whipA,whipB,t);

 leg('L',lfoot.z,lfoot.y,lfoot.p,drop,spread); leg('R',rfoot.z,rfoot.y,rfoot.p,drop,spread);
 rot('L_toe',-Math.max(0,lfoot.p)*(lfoot.y<.04?.8:0)); rot('R_toe',-Math.max(0,rfoot.p)*(rfoot.y<.04?.8:0));
 off('COG',0,drop,0);

 /* capa / faldones */
 const wind=clamp(v/8,0,1.1)+clamp(Math.abs(st.vy)/10,0,.6);
 for(const[n,i]of[['AC_L_mant',0],['AC_C_mant',1],['AC_R_mant',2]]){const f=Math.sin(t*(7+v)+i*1.7)*.12*(wind+.08);
  rot(n+'_A',wind*.55+f);rot(n+'_B',wind*.35+f*1.6)}
 rot('AC_L_neckband',wind*.2);rot('AC_R_neckband',wind*.2);
 rot('AC_hair_A_Ch202',Math.sin(t*9)*.06*wind+(st.cowl?.08*Math.sin(t*23):0));

 /* cara */
 st.blink-=dt; if(st.blink<-.14)st.blink=2+Math.random()*3; const bl=st.blink<0?1:0;
 for(const Sd of['L','R']){const sg=(Sd==='L'?1:-1)*info.side;
  for(const k of'ABCD')off(Sd+'T_eyelid_'+k,0,-info.lid*.9*bl,0);
  for(const[k,w]of[['A',1],['B',.75],['C',.4],['D',.1],['E',0]]) off(Sd+'_eyebrow_'+k,0,-.014*angry*w,0)}
 rot('jaw_A',jaw*.22);

 /* aplicar con suavizado */
 const fast=A&&!A.pose?28:(air?14:22), a=1-Math.exp(-dt*fast), tmp=Q();
 for(const n in target){const j=J[n]; if(!j)continue; const tg=target[n];
  const face=/eyelid|jaw/.test(n); j.cur.slerp(tg.q,face?1:a); j.curOff.lerp(tg.off,face?1:a);
  j.b.quaternion.copy(j.pqi).multiply(j.cur).multiply(j.pq).multiply(j.rest);
  j.b.position.copy(V().copy(j.curOff).applyQuaternion(j.pqi).divideScalar(j.ps).add(j.pos));}
 player.position.set(st.pos.x,st.y,st.pos.z); player.rotation.y=st.yaw;
 flip.rotation.x=st.flipT<1&&!st.float?sm(st.flipT)*TAU:0;
 updateBolts(dt); updateBots(dt); updateFx(dt);

 const name=st.act?{smash:'Detroit Smash',delaware:'Delaware Smash',kick:'Shoot Style',whip:'Black Whip',hero:'Pose de héroe',wave:'Saludo',think:'Murmurando…'}[st.act.type]
  :st.float?'Float':air?(st.jumps>1?'Doble salto':'Salto'):v>5?'Sprint Full Cowling':v>2.2?'Corriendo':v>.15?(st.crouch?'Caminata agachado':'Caminando'):st.crouch?'Agachado':st.cowl?'En guardia':'En reposo';
 $('state').textContent=name; $('kmh').textContent=(v*3.6).toFixed(1);
 $('cad').textContent=v>.3&&!air&&!st.float?Math.round(2*60*v/(S/duty)):0;
}

/* ---------- cámara ---------- */
const cam={yaw:Math.PI*.12,pitch:.2,dist:4.6,view:'free',look:V(0,1,0)};
function updateCam(dt){
 let yaw=cam.yaw, pitch=cam.pitch;
 if(cam.view!=='free'){cam.yaw=st.yaw+{front:0,side:Math.PI/2,back:Math.PI}[cam.view];yaw=cam.yaw;pitch=cam.pitch=.06}
 const goal=V(st.pos.x,st.y+1.0,st.pos.z); cam.look.lerp(goal,1-Math.exp(-dt*14));
 camera.position.set(cam.look.x+Math.sin(yaw)*Math.cos(pitch)*cam.dist, Math.max(.2,cam.look.y+Math.sin(pitch)*cam.dist), cam.look.z+Math.cos(yaw)*Math.cos(pitch)*cam.dist);
 if(st.shake>0){st.shake-=dt*.7;camera.position.x+=(Math.random()-.5)*st.shake*.4;camera.position.y+=(Math.random()-.5)*st.shake*.4}
 camera.lookAt(cam.look);
 sun.position.set(st.pos.x+6,st.y+12,st.pos.z+5); sun.target.position.copy(st.pos);
}

/* ---------- entrada ---------- */
const ACT={j:()=>start('smash'),k:()=>start('delaware'),l:()=>start('kick'),q:()=>start('whip'),f:()=>toggle('cowl'),g:()=>toggle('float'),c:()=>{if(!st.float)toggle('crouch')},
 '1':()=>start('hero'),'2':()=>start('wave'),'3':()=>start('think'),' ':jump};
addEventListener('keydown',e=>{const k=e.key.toLowerCase(); if(e.target.tagName==='INPUT')return; if(k===' '||k.startsWith('arrow'))e.preventDefault();
 keys[k]=true; if(!e.repeat&&ACT[k])ACT[k]()});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
const ptr=new Map(); let pinch=0;
const cv=$('c');
cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,m:0})});
cv.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId); if(!p)return; const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;p.m+=Math.abs(dx)+Math.abs(dy);
 if(ptr.size===2){const[a,b]=[...ptr.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)cam.dist=clamp(cam.dist*pinch/d,1.2,14);pinch=d;return}
 if(p.m>4){if(cam.view!=='free'){cam.view='free';syncButtons()} cam.yaw-=dx*.006;cam.pitch=clamp(cam.pitch+dy*.005,-.15,1.35)}});
const up=e=>{ptr.delete(e.pointerId);pinch=0}; cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',e=>{e.preventDefault();cam.dist=clamp(cam.dist*(1+e.deltaY*.001),1.2,14)},{passive:false});
const stick=$('stick'),knob=$('knob'); let sid=null;
const smove=e=>{const r=stick.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width/2),y=(e.clientY-r.top-r.height/2)/(r.height/2);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy={x,y};knob.style.transform=`translate(${x*36}px,${y*36}px)`};
stick.addEventListener('pointerdown',e=>{sid=e.pointerId;stick.setPointerCapture(sid);smove(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===sid)smove(e)});
const send=()=>{sid=null;joy={x:0,y:0};knob.style.transform=''}; stick.addEventListener('pointerup',send);stick.addEventListener('pointercancel',send);
for(const b of document.querySelectorAll('[data-k]')){const k=b.dataset.k;
 b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;ACT[k]&&ACT[k]()});
 for(const ev of['pointerup','pointerleave','pointercancel'])b.addEventListener(ev,()=>keys[k]=false);
 b.addEventListener('click',e=>{if(e.detail===0)ACT[k]&&ACT[k]()}); b.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation()})}
function syncButtons(){for(const[id,on]of[['bcowl',st.cowl],['bfloat',st.float],['bcrouch',st.crouch],['brun',!!st.runLock]])$(id).setAttribute('aria-pressed',on);
 for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',b.dataset.view===cam.view)}
$('brun').onclick=()=>{st.runLock=!st.runLock;syncButtons()};
for(const b of document.querySelectorAll('[data-view]'))b.onclick=()=>{cam.view=b.dataset.view;syncButtons();b.blur()};
$('tread').onchange=e=>{opts.tread=e.target.checked;$('tspeed').disabled=!opts.tread;if(opts.tread){cam.view='side';syncButtons()}e.target.blur()};
$('tspeed').oninput=e=>{opts.treadSpeed=+e.target.value;$('tsv').textContent=(opts.treadSpeed*3.6).toFixed(1)+' km/h'};
$('slow').oninput=e=>{opts.slow=+e.target.value;$('slv').textContent=opts.slow.toFixed(2)+'×'};
$('skel').onchange=e=>{skeletonHelper.visible=e.target.checked;e.target.blur()};
$('snd').onchange=e=>{sound=e.target.checked;if(sound){ac=ac||new AudioContext();ac.resume()}e.target.blur()};
$('toggle').onclick=()=>{const p=$('panel');p.hidden=!p.hidden;$('toggle').setAttribute('aria-expanded',!p.hidden);$('toggle').blur()};
if(innerWidth<700){$('panel').hidden=true;$('toggle').setAttribute('aria-expanded',false)}

/* ---------- carga ---------- */
self.createImageBitmap=undefined; // texturas vía <img>, compatible con el visor
const bin=Uint8Array.from(atob(MODEL),ch=>ch.charCodeAt(0));
new GLTFLoader().parse(bin.buffer,'',g=>{
 setup(g); $('loading').hidden=true; syncButtons();
 let last=performance.now();
 const frame=now=>{const dt=Math.min(.05,(now-last)/1000);last=now; if(!window.__manual){update(dt*opts.slow);updateCam(dt);renderer.render(scene,camera)} requestAnimationFrame(frame)};
 requestAnimationFrame(frame);
 window.__sim={st,cam,keys,opts,start,jump,toggle,step(n,d=1/60){window.__manual=true;for(let i=0;i<n;i++){update(d);updateCam(d)}renderer.render(scene,camera)}};
},err=>{$('loading').textContent='No se pudo cargar el modelo: '+err.message});
