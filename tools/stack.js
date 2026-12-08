const {PNG}=require('pngjs');const fs=require('fs');
const [,,dst,x0,y0,w,h,...srcs]=process.argv;const X=+x0,Y=+y0,Wd=+w,H=+h;
const out=new PNG({width:Wd,height:(H+4)*srcs.length});out.data.fill(255);
srcs.forEach((s,k)=>{const im=PNG.sync.read(fs.readFileSync(s));for(let y=0;y<H;y++)for(let x=0;x<Wd;x++){const si=((Y+y)*im.width+X+x)*4,di=((k*(H+4)+y)*Wd+x)*4;for(let c=0;c<4;c++)out.data[di+c]=im.data[si+c]}});
fs.writeFileSync(dst,PNG.sync.write(out));
