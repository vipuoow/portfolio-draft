const {PNG}=require('pngjs');const fs=require('fs');
const [,,base,over,ox,oy,dst,cx,cy,cw,ch]=process.argv;const b=PNG.sync.read(fs.readFileSync(base)),o=PNG.sync.read(fs.readFileSync(over));
for(let y=0;y<o.height;y++)for(let x=0;x<o.width;x++){const si=(y*o.width+x)*4,di=((+oy+y)*b.width+(+ox)+x)*4,a=o.data[si+3]/255;for(let c=0;c<3;c++)b.data[di+c]=Math.round(b.data[di+c]*(1-a)+o.data[si+c]*a)}
const W=+cw,H=+ch,out=new PNG({width:W,height:H});for(let y=0;y<H;y++)for(let x=0;x<W;x++){const si=((+cy+y)*b.width+(+cx)+x)*4,di=(y*W+x)*4;for(let c=0;c<4;c++)out.data[di+c]=b.data[si+c]}
fs.writeFileSync(dst,PNG.sync.write(out));
