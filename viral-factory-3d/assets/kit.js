// Shared helpers for decision-C videos (used from v35 on): renderer, noise textures, captions, easing.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
export const W=1080,H=1920;
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const ease=x=>x<=0?0:x>=1?1:x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
export const lerp=(a,b,k)=>a+(b-a)*k;
export const sm=(a,b,x)=>{const k=clamp((x-a)/(b-a));return k*k*(3-2*k);};
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export function pop(x){if(x<=0)return 0;if(x>=1)return 1;return 1+2.4*Math.pow(x-1,3)+1.4*Math.pow(x-1,2);}
export function hash(x,y=0){let h=(x|0)*374761393+(y|0)*668265263;h=(h^(h>>>13))*1274126177;return ((h^(h>>>16))>>>0)/4294967295;}
export function vnoise(x,y,seed=0){const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);const r=(i,j)=>hash(i+seed*131,j+seed*71);return lerp(lerp(r(xi,yi),r(xi+1,yi),u),lerp(r(xi,yi+1),r(xi+1,yi+1),u),v);}
export function fbm(x,y,seed=0,o=5){let s=0,a=.5,f=1;for(let i=0;i<o;i++){s+=a*vnoise(x*f,y*f,seed+i);a*=.5;f*=2;}return s;}
export function canvasTex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
export function pixelTex(w,h,fn,srgb=true){return canvasTex(w,h,(g)=>{const id=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=fn(x/w,y/h,x,y);const i=(y*w+x)*4;id.data[i]=c[0];id.data[i+1]=c[1];id.data[i+2]=c[2];id.data[i+3]=c.length>3?c[3]:255;}g.putImageData(id,0,0);},srgb);}
export function normalTex(w,h,seed,freq,strength){const hm=new Float32Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)hm[y*w+x]=fbm(x/w*freq,y/h*freq,seed,4);
 return pixelTex(w,h,(u,v,x,y)=>{const dx=(hm[y*w+(x+1)%w]-hm[y*w+(x-1+w)%w])*strength,dy=(hm[((y+1)%h)*w+x]-hm[((y-1+h)%h)*w+x])*strength,l=Math.hypot(dx,dy,1);return [(-dx/l*.5+.5)*255,(-dy/l*.5+.5)*255,(1/l*.5+.5)*255];},false);}
export const dotTex=canvasTex(64,64,(g)=>{const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.4,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);});
export function pts(n,spread,seed,size,color,op,add=true){const g=new THREE.BufferGeometry(),p=new Float32Array(n*3);for(let i=0;i<n;i++){p[i*3]=(hash(i,seed)-.5)*spread[0];p[i*3+1]=(hash(i,seed+1)-.5)*spread[1];p[i*3+2]=(hash(i,seed+2)-.5)*spread[2];}g.setAttribute('position',new THREE.BufferAttribute(p,3));
 const m=new THREE.Points(g,new THREE.PointsMaterial({map:dotTex,size,color,transparent:true,opacity:op,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));m.userData.base=p.slice();m.frustumCulled=false;return m;}
export function gradSphere(top,mid,bot,r=200){return new THREE.Mesh(new THREE.SphereGeometry(r,48,32),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{a:{value:new THREE.Color(top)},b:{value:new THREE.Color(mid)},c:{value:new THREE.Color(bot)}},
 vertexShader:'varying vec3 vp;void main(){vp=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform vec3 a,b,c;varying vec3 vp;void main(){float y=vp.y;vec3 col=y>0.?mix(b,a,pow(clamp(y,0.,1.),.7)):mix(b,c,pow(clamp(-y,0.,1.),.7));gl_FragColor=vec4(col,1.);\n#include <colorspace_fragment>\n}'}));}
export function setup({envI=.4,exposure=1,fov=34,bloomS=.22,bloomT=.88}={}){
 const glc=document.createElement('canvas');glc.width=W;glc.height=H;
 const renderer=new THREE.WebGLRenderer({canvas:glc,antialias:true,preserveDrawingBuffer:true});
 renderer.setPixelRatio(1);renderer.setSize(W,H,false);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=exposure;renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const scene=new THREE.Scene();const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),0.04).texture;scene.environmentIntensity=envI;
 const camera=new THREE.PerspectiveCamera(fov,W/H,0.05,600);
 const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
 const bloom=new UnrealBloomPass(new THREE.Vector2(W/2,H/2),bloomS,0.5,bloomT);composer.addPass(bloom);composer.addPass(new OutputPass());
 const out=document.getElementById('out');
 return {glc,renderer,scene,camera,composer,bloom,out,ctx:out.getContext('2d')};
}
export function shadowLight(color,int,pos,half=8){const l=new THREE.DirectionalLight(color,int);l.position.set(...pos);l.castShadow=true;l.shadow.mapSize.set(2048,2048);l.shadow.radius=5;l.shadow.bias=-.0004;l.shadow.normalBias=.02;const c=l.shadow.camera;c.left=c.bottom=-half;c.right=c.top=half;c.far=80;return l;}
// caption words timed inside each spoken segment, grouped by n
export function captions(script,S,n=3){const out=[];script.lines.forEach((l,i)=>{const s=S[i];const words=l.say.split(/\s+/);const wt=w=>w.length+1;const total=words.reduce((a,w)=>a+wt(w),0);let acc=0;const ws=words.map(w=>{const st=s.start+(s.end-s.start)*acc/total;acc+=wt(w);return {w,st,en:s.start+(s.end-s.start)*acc/total};});for(let k=0;k<ws.length;){let m=n;if(ws.length-k-m===1)m=n-1;out.push(ws.slice(k,k+m));k+=m;}});return out;}
export function rrect(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
