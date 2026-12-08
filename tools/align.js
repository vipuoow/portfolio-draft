const {PNG}=require('pngjs');const fs=require('fs');
const base=PNG.sync.read(fs.readFileSync(process.argv[2]));
const lum=(im,x,y)=>{const i=(y*im.width+x)*4;return .3*im.data[i]+.59*im.data[i+1]+.11*im.data[i+2]};
const regions={watch:[900,840,90,95],laptopEdge:[110,650,250,120],robe:[1300,600,200,200],head:[1080,60,300,300]};
for(const f of process.argv.slice(3)){const im=PNG.sync.read(fs.readFileSync(f));const res=[];
 for(const [n,[x0,y0,w,h]] of Object.entries(regions)){let best=[1e18,0,0];
  for(let dy=-8;dy<=8;dy++)for(let dx=-8;dx<=8;dx++){let s=0;for(let y=y0;y<y0+h;y+=2)for(let x=x0;x<x0+w;x+=2){const d=lum(base,x,y)-lum(im,x+dx,y+dy);s+=d*d}if(s<best[0])best=[s,dx,dy]}
  res.push(`${n}:(${best[1]},${best[2]}) rms=${Math.sqrt(best[0]/(w*h/4)).toFixed(1)}`)}
 console.log(f,res.join('  '))}
