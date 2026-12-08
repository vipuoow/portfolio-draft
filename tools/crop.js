const {PNG}=require('pngjs');const fs=require('fs');
const [,,src,dst,x0,y0,w,h,s]=process.argv.map((v,i)=>i>3?+v:v);
const im=PNG.sync.read(fs.readFileSync(src));const out=new PNG({width:w*s,height:h*s});
for(let y=0;y<h*s;y++)for(let x=0;x<w*s;x++){const si=((y0+Math.floor(y/s))*im.width+x0+Math.floor(x/s))*4,di=(y*w*s+x)*4;for(let k=0;k<4;k++)out.data[di+k]=im.data[si+k];
 if((x/s+x0)%100000==0&&x%s==0||(y/s+y0)%100000==0&&y%s==0){out.data[di]=255;out.data[di+1]=0;out.data[di+2]=0}}
fs.writeFileSync(dst,PNG.sync.write(out));
