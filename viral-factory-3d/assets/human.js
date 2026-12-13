// Seamless smooth human figure lying on its back (head toward -z, face +y). Limbs are separate groups pivoting at shoulder/hip.
import * as THREE from 'three';
import {cone,ellip,union,mesh} from '/assets/sdf.js';
export function human(mat,step=.028){
 const root=new THREE.Group();
 const torsoF=union([ellip([0,.3,-.55],[.43,.25,.52]),ellip([0,.27,.02],[.32,.2,.45]),ellip([0,.27,.45],[.38,.23,.34]),cone([-.34,.3,-.86],[.34,.3,-.86],.17),cone([0,.33,-.95],[0,.38,-1.28],.13,.12)],.16);
 const headF=union([ellip([0,.46,-1.55],[.27,.29,.33]),ellip([0,.5,-1.40],[.2,.22,.2]),cone([0,.74,-1.54],[0,.79,-1.45],.035,.045),ellip([-.27,.45,-1.55],[.04,.07,.09]),ellip([.27,.45,-1.55],[.04,.07,.09]),ellip([0,.68,-1.33],[.09,.035,.04])],.07);
 const face=(x,y,z)=>{let d=headF(x,y,z);for(const s of [-1,1]){const e=Math.hypot((x-s*.1)*1,(y-.735)*1.4,(z+1.63)*1.5)-.07;d=Math.max(d,-e);}return d;};
 const add=(g,f,min,max,st=step)=>{const m=new THREE.Mesh(mesh(f,min,max,st),mat);m.castShadow=m.receiveShadow=true;g.add(m);return m;};
 const torso=new THREE.Group();root.add(torso);add(torso,torsoF,[-.65,0,-1.4],[.65,.65,.9]);add(torso,face,[-.36,.1,-1.95],[.36,.86,-1.15],step*.7);
 // closed eyelids + lips
 const lidM=mat.clone();lidM.color.multiplyScalar(.93);
 for(const s of [-1,1]){const lid=new THREE.Mesh(new THREE.SphereGeometry(.05,32,20),lidM);lid.scale.set(1.15,.55,.8);lid.position.set(s*.1,.70,-1.63);torso.add(lid);
  const lash=new THREE.Mesh(new THREE.TorusGeometry(.05,.006,8,32,Math.PI),new THREE.MeshStandardMaterial({color:'#2a1a14',roughness:.6}));lash.position.set(s*.1,.728,-1.625);lash.rotation.x=Math.PI/2;torso.add(lash);}
 const limbs={};
 for(const [n,s] of [['armL',-1],['armR',1]]){const g=new THREE.Group();g.position.set(s*.48,.27,-.82);root.add(g);limbs[n]=g;
  const o=[s*.48,.27,-.82];const L=p=>[p[0]-o[0],p[1]-o[1],p[2]-o[2]];
  const el=[s*.66,.17,-.12],wr=[s*.7,.19,.48];const parts=[cone(L(o),L(el),.13,.09),cone(L(el),L(wr),.095,.058),ellip(L([s*.7,.17,.6]),[.075,.04,.12])];
  for(let i=0;i<4;i++){const x=s*(.65+i*.033);parts.push(cone(L([x,.175,.66]),L([x+s*.005,.14,.80-Math.abs(i-1.5)*.025]),.02,.016));}
  parts.push(cone(L([s*.64,.17,.56]),L([s*.59,.15,.68]),.026,.018));
  add(g,union(parts,.045),[s>0?-.15:-.4,-.22,-.15],[s>0?.4:.15,.16,1.7],step*.65);}
 for(const [n,s] of [['legL',-1],['legR',1]]){const g=new THREE.Group();g.position.set(s*.2,.25,.55);root.add(g);limbs[n]=g;const o=[s*.2,.25,.55];const L=p=>[p[0]-o[0],p[1]-o[1],p[2]-o[2]];
  const kn=[s*.25,.21,1.38],an=[s*.27,.14,2.18];
  add(g,union([cone(L(o),L(kn),.2,.12),cone(L(kn),L([s*.26,.21,1.7]),.12,.13),cone(L([s*.26,.21,1.7]),L(an),.13,.065),cone(L(an),L([s*.29,.34,2.27]),.075,.055)],.08),[-.35,-.3,-.25],[.35,.25,1.85]);}
 const all=union([torsoF,headF,cone([-.48,.27,-.82],[-.7,.19,.55],.12,.07),cone([.48,.27,-.82],[.7,.19,.55],.12,.07),cone([-.7,.19,.55],[-.7,.17,.86],.11,.08),cone([.7,.19,.55],[.7,.17,.86],.11,.08),cone([-.2,.25,.55],[-.27,.16,2.2],.2,.09),cone([.2,.25,.55],[.27,.16,2.2],.2,.09),ellip([-.29,.3,2.27],[.09,.16,.09]),ellip([.29,.3,2.27],[.09,.16,.09])],.1);
 return {root,torso,...limbs,field:all};
}
