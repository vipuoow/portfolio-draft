const {PNG}=require('pngjs');const fs=require('fs');
const im=PNG.sync.read(fs.readFileSync('port/1.png'));const W=im.width;
// eye: corners A(outer/inner), top/bottom heights, iris center & radius
const eyes={
 L:{A:[1152,271],B:[1205,274],hu:10.3,hl:5,c:[1180.5,267.5],r:10,S:[[1163,1168,268,272],[1195,1199,270,273]]},
 R:{A:[1261.5,271.5],B:[1317,258.5],hu:10.3,hl:5,c:[1287,260],r:10.5,S:[[1270,1275,263,267],[1300,1305,258,262]]},
};
const px=(x,y)=>{const i=(y*W+x)*4;return [im.data[i],im.data[i+1],im.data[i+2]]};
function inMask(e,x,y,shrink=0){const [ax,ay]=e.A,[bx,by]=e.B;const dx=bx-ax,dy=by-ay,L=Math.hypot(dx,dy);
 const t=((x-ax)*dx+(y-ay)*dy)/(L*L);if(t<=0||t>=1)return null;const n=((y-ay)*dx-(x-ax)*dy)/L; // n<0 = above line
 const s=Math.sin(Math.PI*t);const up=-(e.hu*s-shrink),lo=e.hl*s-shrink;if(n<up||n>lo)return null;return {t,n,up,lo};}
const out=PNG.sync.read(fs.readFileSync('port/1.png'));const meta={};
for(const [k,e] of Object.entries(eyes)){
 const bright=[];const R=Math.ceil(e.r+6);
 for(let y=Math.floor(e.c[1])-20;y<=e.c[1]+20;y++)for(let x=Math.floor(e.A[0]);x<=e.B[0];x++){const m=inMask(e,x,y,1);if(!m)continue;
  if(Math.hypot(x-e.c[0],y-e.c[1])<e.r+2)continue;const p=px(x,y);bright.push(p)}
 bright.sort((a,b)=>(b[0]+b[1]+b[2])-(a[0]+a[1]+a[2]));const top=bright.slice(0,Math.max(5,Math.round(bright.length*0.2)));
 const sc=[0,1,2].map(i=>top.reduce((s,p)=>s+p[i],0)/top.length);
 // iris patch
 const pr=Math.ceil(e.r+1),pw=pr*2+1,patch=new PNG({width:pw,height:pw});
 for(let y=-pr;y<=pr;y++)for(let x=-pr;x<=pr;x++){const X=Math.round(e.c[0])+x,Y=Math.round(e.c[1])+y;const d=Math.hypot(X-e.c[0],Y-e.c[1]);
  const a=Math.max(0,Math.min(1,(e.r+0.8-d)/1.6));const p=px(X,Y);const i=((y+pr)*pw+x+pr)*4;patch.data[i]=p[0];patch.data[i+1]=p[1];patch.data[i+2]=p[2];patch.data[i+3]=Math.round(a*255)}
 fs.writeFileSync(`port/iris_${k}.png`,PNG.sync.write(patch));
 // paint sclera
 for(let y=Math.floor(e.c[1])-20;y<=e.c[1]+20;y++)for(let x=Math.floor(e.A[0]);x<=e.B[0];x++){const m=inMask(e,x,y);if(!m)continue;
  const d=Math.hypot(x-e.c[0],y-e.c[1]);const f=Math.max(0,Math.min(1,(e.r+3.5-d)/2));if(!f)continue;
  const g=(m.n-m.up)/(m.lo-m.up); const shade=0.74+0.26*Math.min(1,g*2);
  const i=(y*W+x)*4;for(let c=0;c<3;c++)out.data[i+c]=Math.min(255,Math.round(out.data[i+c]*(1-f)+sc[c]*shade*f))}
 meta[k]={patchTopLeft:[Math.round(e.c[0])-pr,Math.round(e.c[1])-pr],size:pw,center:e.c,corners:[e.A,e.B],hu:e.hu,hl:e.hl,sclera:sc.map(Math.round)};
}
fs.writeFileSync('port/head_front_noiris.png',PNG.sync.write(out));fs.writeFileSync('port/eyes.json',JSON.stringify(meta,null,1));console.log(meta);
