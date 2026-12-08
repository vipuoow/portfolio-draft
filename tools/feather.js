// crop region with feathered alpha edges: node feather.js src dst x y w h fTop fRight fBottom fLeft
const {PNG}=require('pngjs');const fs=require('fs');
const a=process.argv.slice(2);const [src,dst]=a;const [x0,y0,w,h,ft,fr,fb,fl]=a.slice(2).map(Number);
const im=PNG.sync.read(fs.readFileSync(src));const out=new PNG({width:w,height:h});
const ramp=(d,f)=>f<=0?1:Math.max(0,Math.min(1,d/f));const ss=t=>t*t*(3-2*t);
for(let y=0;y<h;y++)for(let x=0;x<w;x++){const si=((y0+y)*im.width+x0+x)*4,di=(y*w+x)*4;
 const al=ss(Math.min(ramp(y,ft),ramp(w-1-x,fr),ramp(h-1-y,fb),ramp(x,fl)));
 out.data[di]=im.data[si];out.data[di+1]=im.data[si+1];out.data[di+2]=im.data[si+2];out.data[di+3]=Math.round(im.data[si+3]*al)}
fs.writeFileSync(dst,PNG.sync.write(out));
