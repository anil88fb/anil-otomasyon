// Smooth organic meshes from a signed distance field (surface nets), used for seamless human figures and anatomy (v42+).
import * as THREE from 'three';
export const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};
// tapered capsule from a (radius ra) to b (radius rb)
export function cone(a,b,ra,rb=ra){const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],l2=bx*bx+by*by+bz*bz||1e-9;return (x,y,z)=>{const px=x-a[0],py=y-a[1],pz=z-a[2];let h=(px*bx+py*by+pz*bz)/l2;h=h<0?0:h>1?1:h;return Math.hypot(px-bx*h,py-by*h,pz-bz*h)-(ra+(rb-ra)*h);};}
export function ellip(c,r){return (x,y,z)=>{const px=x-c[0],py=y-c[1],pz=z-c[2];const k0=Math.hypot(px/r[0],py/r[1],pz/r[2]),k1=Math.hypot(px/(r[0]*r[0]),py/(r[1]*r[1]),pz/(r[2]*r[2]));return k1<1e-9?-Math.min(...r):k0*(k0-1)/k1;};}
export function union(parts,k=.1){return (x,y,z)=>{let d=1e9;for(const p of parts)d=smin(d,p(x,y,z),k);return d;};}
export function mesh(f,min,max,step){
 const nx=Math.ceil((max[0]-min[0])/step)+1,ny=Math.ceil((max[1]-min[1])/step)+1,nz=Math.ceil((max[2]-min[2])/step)+1;
 const g=new Float32Array(nx*ny*nz);for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)g[i+nx*(j+ny*k)]=f(min[0]+i*step,min[1]+j*step,min[2]+k*step);
 const vid=new Int32Array(nx*ny*nz).fill(-1),pos=[],nor=[],uv=[],idx=[];const e=step*.5;
 const corner=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],edges=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  const v=corner.map(c=>g[i+c[0]+nx*(j+c[1]+ny*(k+c[2]))]);let n=0,sx=0,sy=0,sz=0;
  for(const [a,b] of edges){if((v[a]<0)!==(v[b]<0)){const t=v[a]/(v[a]-v[b]);sx+=corner[a][0]+(corner[b][0]-corner[a][0])*t;sy+=corner[a][1]+(corner[b][1]-corner[a][1])*t;sz+=corner[a][2]+(corner[b][2]-corner[a][2])*t;n++;}}
  if(!n)continue;const x=min[0]+(i+sx/n)*step,y=min[1]+(j+sy/n)*step,z=min[2]+(k+sz/n)*step;
  vid[i+nx*(j+ny*k)]=pos.length/3;pos.push(x,y,z);
  let gx=f(x+e,y,z)-f(x-e,y,z),gy=f(x,y+e,z)-f(x,y-e,z),gz=f(x,y,z+e)-f(x,y,z-e);const l=Math.hypot(gx,gy,gz)||1;nor.push(gx/l,gy/l,gz/l);uv.push(x*.5+z*.13,y*.5+z*.37);}
 const V=(i,j,k)=>vid[i+nx*(j+ny*k)];
 const quad=(a,b,c,d,flip)=>{if(a<0||b<0||c<0||d<0)return;if(flip)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c);};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=g[i+nx*(j+ny*k)]<0;
  if(s!==(g[i+1+nx*(j+ny*k)]<0))quad(V(i,j-1,k-1),V(i,j,k-1),V(i,j-1,k),V(i,j,k),!s);
  if(s!==(g[i+nx*(j+1+ny*k)]<0))quad(V(i-1,j,k-1),V(i-1,j,k),V(i,j,k-1),V(i,j,k),!s);
  if(s!==(g[i+nx*(j+ny*(k+1))]<0))quad(V(i-1,j-1,k),V(i,j-1,k),V(i-1,j,k),V(i,j,k),!s);}
 for(let t=0;t<idx.length;t+=3){const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3;const ux=pos[b]-pos[a],uy=pos[b+1]-pos[a+1],uz=pos[b+2]-pos[a+2],vx=pos[c]-pos[a],vy=pos[c+1]-pos[a+1],vz=pos[c+2]-pos[a+2];
  const d=(uy*vz-uz*vy)*(nor[a]+nor[b]+nor[c])+(uz*vx-ux*vz)*(nor[a+1]+nor[b+1]+nor[c+1])+(ux*vy-uy*vx)*(nor[a+2]+nor[b+2]+nor[c+2]);if(d<0){const q=idx[t+1];idx[t+1]=idx[t+2];idx[t+2]=q;}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setIndex(idx);return geo;
}
