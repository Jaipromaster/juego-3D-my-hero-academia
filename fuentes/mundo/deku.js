/* Modelo "Izuku Midoriya OFA - MHUR" de Ye ye 2, CC BY 4.0. Animación procedural. */
window.createDeku=function(gltf){
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), Q=()=>new THREE.Quaternion();
const clamp=THREE.MathUtils.clamp, lerp=THREE.MathUtils.lerp, sm=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}, TAU=Math.PI*2;
const rig=new THREE.Group(), flip=new THREE.Group(), turn=new THREE.Group(), J={}, meshes=[], info={};
turn.add(flip); turn.rotation.y=Math.PI; // el juego mira hacia -Z
function setup(gltf){
 const model=gltf.scene; rig.add(model); rig.updateMatrixWorld(true);
 const bones={}; model.traverse(o=>{const n=o.name.replace(/_\d+$/,''); if(!bones[n])bones[n]=o; if(o.isSkinnedMesh)meshes.push(o)});
 const P=o=>o.getWorldPosition(V());
 if(P(bones.L_toe).z<P(bones.L_ankle).z){model.rotation.y=Math.PI;rig.updateMatrixWorld(true)}
 // escala a 1.70 m
 const box=new THREE.Box3(), vt=new THREE.Vector3(); meshes.forEach(m=>{const p=m.geometry.attributes.position;for(let i=0;i<p.count;i+=3){vt.fromBufferAttribute(p,i);m.boneTransform(i,vt);box.expandByPoint(vt.applyMatrix4(m.matrixWorld))}});
 const s=1.7/(box.max.y-box.min.y); model.scale.multiplyScalar(s); model.position.y=-box.min.y*s; rig.updateMatrixWorld(true);
 const grad=new THREE.DataTexture(new Uint8Array([120,120,120,255,190,190,190,255,255,255,255,255]),3,1,THREE.RGBAFormat); grad.needsUpdate=true;
 for(const m of meshes){m.frustumCulled=false; const old=m.material;
  if(old.opacity===0){m.visible=false;continue}
  if(old.map){old.map.encoding=THREE.LinearEncoding;old.map.needsUpdate=true}
  m.material=new THREE.MeshToonMaterial({skinning:true,map:old.map,gradientMap:grad,side:THREE.DoubleSide,emissive:'#000000'}); m.castShadow=true;}
 for(const m of [...meshes]){ if(!m.visible||/eye/i.test(m.material.map?.name+m.name))continue;
  m.geometry.computeBoundingBox(); const sz=m.geometry.boundingBox.getSize(V());
  if(!info.unit){const b=new THREE.Box3();meshes.forEach(o=>{o.geometry.computeBoundingBox();b.union(o.geometry.boundingBox)});const d=b.getSize(V());info.unit=Math.max(d.x,d.y,d.z)/1.7}
  const om=new THREE.MeshBasicMaterial({color:'#14201c',side:THREE.BackSide,skinning:true}); const w=(info.unit*.0035).toFixed(6);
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
}
const target={};
/* ---------- pose ---------- */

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

setup(gltf);
const st={phase:0,blink:2,t:0};
function update(dt,s){
 Object.assign(st,s); st.t+=dt; const t=st.t, air=s.air, v=st.speed;
 /* === locomoción === */
 const move=clamp(v/.9,0,1), r=sm((v-1.7)/2.6), fc=sm((v-5)/5);
 const S=lerp(lerp(.66,.9,r),1,fc), duty=lerp(lerp(.62,.32,r),.23,fc), lift=lerp(lerp(.11,.36,r),.45,fc);
 if(!air&&!st.float&&v>.05)st.phase=(st.phase+Math.min(v,13)*dt/(S/duty))%1;
 const ph=st.phase;
 let drop=lerp(-.012,lerp(-.025+.022*Math.cos(2*TAU*(ph-.31)), -.085-.045*Math.cos(2*TAU*(ph-duty/2)), r),move)-.05*fc;
 const foot=p=>{ if(p<duty){const u=p/duty; return{z:S*(.5-u),y:0,pitch:lerp(-.3*(1-r*.7),0,sm(u*4))+sm((u-.65)/.35)*.55}}
  const u=(p-duty)/(1-duty); return{z:lerp(-S/2,S/2,sm(u))-Math.sin(u*Math.PI)*.12*r*(1-u),y:lift*Math.sin(Math.PI*Math.pow(u,lerp(1,.7,r))),pitch:lerp(.55,-.3*(1-r*.7),sm(u*1.3))+Math.sin(u*Math.PI)*.4*r}};
 const fl=foot(ph), fr=foot((ph+.5)%1);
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

 let jaw=0, angry=st.cowl?.6:0; const A=st.act;
 if(A){const q=A.t;
  if(A.type==='fajin'){
   const charge=sm(q/.52), pulse=Math.sin(q*TAU*3)*.035;
   if(!air&&!st.float){drop=-.2-.1*charge; lfoot={z:.25,y:0,p:0};rfoot={z:-.28,y:0,p:.08};spread=.12;}
   rot('waist',.24-.08*charge,-.12,0);rot('spine',.18,-.08,0);rot('chest',.08,0,0);rot('head',-.16,.08,0);
   arm('L',[.35,-.72,.38],[.12,-.1,.9]);arm('R',[.35,-.72,.38],[.12,-.1,.9]);
   fingers('L',1.35);fingers('R',1.35);
   off('COG',0,pulse,0); angry=1;
  }
  if(A.type==='smash'){const wind=sm(q/.1), hit=sm((q-.1)/.08);
   if(!air&&v<1){drop=-.14; lfoot={z:.24,y:0,p:0}; rfoot={z:-.26,y:0,p:.25*hit}; spread=.1}
   const tw=lerp(-.65*wind,.55,hit), R=A.combo%2?'L':'R', L=R==='R'?'L':'R', m=R==='R'?1:-1;
   rot('waist',.1+.2*hit,tw*.3*m,0);rot('spine',.08*hit,tw*.4*m,0);rot('chest',0,tw*.4*m,0);rot('head',-.12,-tw*.8*m,0);
   arm(R,[lerp(.7,.05,hit),lerp(-.35,.04,hit),lerp(-.6,1,hit)],[lerp(-.1,-.05,hit),lerp(.35,.04,hit),lerp(.9,1,hit)]);
   arm(L,[.4,-.7,lerp(.5,-.5,hit)],[-.2,lerp(.1,-.3,hit),lerp(1,.2,hit)]); fingers(R,1.45);fingers(L,1.3); jaw=q>.1?1:0; angry=1}
  if(A.type==='delaware'){const k=sm(q/.2); rot('spine',0,.3*k,0);rot('chest',0,.25*k,0);rot('head',0,-.5*k,0);
   arm('R',[.12,.02,1],[0,.02,1]); arm('L',[.35,-.8,.35],[-.75,.1,.65]); fingers('R',1.4); if(q>.3)for(const c of'ABC')rot('R_indexfinger_'+c,0,0,info.side*.08); angry=1}
  if(A.type==='kick'){const w=sm(q/.14), k=sm((q-.14)/.12)*(1-sm((q-.45)/.2));
   if(!air){drop=-.05; lfoot={z:-.02,y:0,p:0}} rfoot={z:lerp(-.28*w,.62,k),y:lerp(.2*w,1,k),p:.5};
   rot('waist',-.28*k,-.25*k,0);rot('spine',-.12*k,-.2*k,0);rot('head',.2*k,.25*k,0);
   arm('L',[.6,-.55,.45],[.2,.1,.9]); arm('R',[.65,-.65,-.45],[.5,-.3,-.5]); fingers('L',1.3);fingers('R',1.3); angry=1; jaw=k}
  if(A.type==='whip'){arm('R',[.1,.3*sm(q/.15),1],[0,.3,1]); arm('L',[.45,-.8,-.1],[.2,-.5,.6]); fingers('R',.15); angry=1}
  if(A.type==='hero'){if(!air){drop=-.02;spread=.1}
   arm('R',[.22,1,.1],[-.08,1,.12]); arm('L',[.8,-.6,-.05],[-.65,-.65,.25]); fingers('R',1.45);fingers('L',1.3); rot('head',-.1,0,0); jaw=.55}
  if(A.type==='wave'){arm('R',[.8,-.15,.25],[.15+Math.sin(t*9)*.35,1,.2]); fingers('R',0); rot('head',0,0,.1); jaw=.45}
  if(A.type==='think'){arm('R',[.12,-1,.38],[-.55,.95,.3]); arm('L',[.18,-.95,.3],[-.98,.02,.45]); fingers('R',.85); rot('head',.24,Math.sin(t*.7)*.08,0); jaw=Math.max(0,Math.sin(t*17))*.35}}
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
 flip.rotation.x=st.flipT<1&&!st.float?-0+sm(st.flipT)*TAU:0;
}
const hand=()=>J.R_hand.b.getWorldPosition(V());
const joint=n=>J[n].b.getWorldPosition(V());
return{group:turn,update,hand,joint};
};
