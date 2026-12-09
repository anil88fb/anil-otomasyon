// Shared overlay helpers (v37+): pill HUD, dial, word-by-word caption, series tag.
import {W,clamp,pop,captions,rrect} from '/assets/kit.js';
export function makeOverlay(ctx,SCRIPT,S,{A,B,INK,head='BB',body='SO',tag,KEY,capY=1600,capSize=104,headW=400}){
 function txt(s,x,y,size,fill,{align='center',font=body,w=800,max=1000}={}){ctx.font=`${w} ${size}px ${font}`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=fill;ctx.fillText(s,x,y,max);}
 function hud(y,title,sub,k,color=A,size=96){if(k<=0)return;ctx.save();ctx.translate(W/2,y);const kk=pop(k);ctx.scale(kk,kk);ctx.font=`${headW} ${size}px ${head}`;const a=ctx.measureText(title).width;ctx.font=`600 34px ${body}`;const b=ctx.measureText(sub).width;const w=Math.min(1010,Math.max(a,b)+150),h=188;
  ctx.fillStyle=INK;rrect(ctx,-w/2,-h/2,w,h,94);ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=4;rrect(ctx,-w/2+8,-h/2+8,w-16,h-16,86);ctx.stroke();
  txt(title,0,-22,size,'#ffffff',{font:head,w:headW,max:w-90});txt(sub,0,48,34,color,{w:600,max:w-90});ctx.restore();}
 function dial(x,y,value,frac,unit,color,k){if(k<=0)return;ctx.save();ctx.translate(x,y);const kk=pop(k);ctx.scale(kk,kk);ctx.fillStyle=INK;ctx.beginPath();ctx.arc(0,0,152,0,7);ctx.fill();ctx.lineWidth=18;ctx.lineCap='round';ctx.strokeStyle='rgba(255,255,255,.16)';ctx.beginPath();ctx.arc(0,0,128,-1.571,4.712);ctx.stroke();ctx.strokeStyle=color;ctx.beginPath();ctx.arc(0,0,128,-1.571,-1.571+6.283*clamp(frac,.002,1));ctx.stroke();txt(value,0,-8,108,'#fff',{font:head,w:headW,max:220});txt(unit,0,66,28,color,{w:600,max:200});ctx.restore();}
 const CAP=captions(SCRIPT,S,3);
 function drawCaption(t){const c=CAP.find((c,i)=>t>=c[0].st-.02&&t<(CAP[i+1]?Math.min(CAP[i+1][0].st-.02,c[c.length-1].en+.2):c[c.length-1].en+.3));if(!c)return;const size=capSize;ctx.font=`${headW} ${size}px ${head}`;const sp=24,parts=c.map(o=>o.w.toUpperCase());const ws=parts.map(p=>ctx.measureText(p).width),tot=ws.reduce((a,b)=>a+b,0)+sp*(parts.length-1),sc=Math.min(1,960/tot);
  ctx.save();ctx.translate(W/2,capY);ctx.scale(sc,sc);ctx.lineJoin='round';ctx.lineWidth=18;ctx.strokeStyle='rgba(2,6,14,.92)';let x=-tot/2;parts.forEach((p,j)=>{const on=t>=c[j].st;ctx.font=`${headW} ${size}px ${head}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.strokeText(p,x+ws[j]/2,0);txt(p,x+ws[j]/2,0,size,on?(KEY.test(p)?A:'#ffffff'):'rgba(255,255,255,.5)',{font:head,w:headW});x+=ws[j]+sp;});ctx.restore();}
 function tagDraw(){ctx.save();ctx.fillStyle=INK;rrect(ctx,W/2-120,80,240,58,29);ctx.fill();ctx.strokeStyle=B;ctx.lineWidth=3;rrect(ctx,W/2-120,80,240,58,29);ctx.stroke();txt(tag,W/2,111,32,'#fff');ctx.restore();}
 return {txt,hud,dial,drawCaption,tag:tagDraw};
}
