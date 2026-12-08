// per-pixel temporal std over all frames -> soft mask (white = moving) at stage size 1672x941
const fs=require('fs'),{PNG}=require('pngjs');const W=836,H=471,N=W*H;
const buf=fs.readFileSync(process.argv[2]);const F=buf.length/N|0;
const sum=new Float64Array(N),sq=new Float64Array(N);
for(let f=0;f<F;f++){const o=f*N;for(let i=0;i<N;i++){const v=buf[o+i];sum[i]+=v;sq[i]+=v*v}}
const sd=new Float32Array(N);let mx=0;for(let i=0;i<N;i++){sd[i]=Math.sqrt(Math.max(0,sq[i]/F-(sum[i]/F)**2));}
// threshold, dilate, blur
const thr=+process.argv[4]||4;let m=new Float32Array(N);const yMin=+process.argv[5]||0,xMax=+process.argv[6]||W;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;m[i]=(sd[i]>thr&&y>=yMin&&x<xMax)?1:0;}
function dil(a,r){const o=new Float32Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=0;for(let j=-r;j<=r&&!v;j++){const Y=y+j;if(Y<0||Y>=H)continue;for(let i=-r;i<=r;i++){const X=x+i;if(X<0||X>=W)continue;if(i*i+j*j<=r*r&&a[Y*W+X]){v=1;break}}}o[y*W+x]=v}return o}
function blur(a,r){const t=new Float32Array(N),o=new Float32Array(N);for(let y=0;y<H;y++){let s=0;for(let x=-r;x<W+r;x++){const add=a[y*W+Math.min(W-1,Math.max(0,x+r))],sub=a[y*W+Math.min(W-1,Math.max(0,x-r-1))];s+=add-sub;if(x>=0&&x<W)t[y*W+x]=s/(2*r+1)}}
 for(let x=0;x<W;x++){let s=0;for(let y=-r;y<H+r;y++){const add=t[Math.min(H-1,Math.max(0,y+r))*W+x],sub=t[Math.min(H-1,Math.max(0,y-r-1))*W+x];s+=add-sub;if(y>=0&&y<H)o[y*W+x]=s/(2*r+1)}}return o}
// remove tiny specks: keep only pixels with enough moving neighbours
let c=blur(m,3);for(let i=0;i<N;i++)m[i]=c[i]>0.25?1:0;
m=dil(m,10);m=blur(blur(m,12),12);
let cnt=0;for(let i=0;i<N;i++)if(m[i]>0.01)cnt++;
// write at 2x (1672x942) via nearest+bilinear
const OW=1672,OH=941,out=new PNG({width:OW,height:OH});
for(let y=0;y<OH;y++)for(let x=0;x<OW;x++){const fx=x*(W-1)/(OW-1),fy=y*(H-1)/(OH-1),x0=fx|0,y0=fy|0,x1=Math.min(W-1,x0+1),y1=Math.min(H-1,y0+1),ax=fx-x0,ay=fy-y0;
 const v=(m[y0*W+x0]*(1-ax)+m[y0*W+x1]*ax)*(1-ay)+(m[y1*W+x0]*(1-ax)+m[y1*W+x1]*ax)*ay;const i=(y*OW+x)*4;
 out.data[i]=out.data[i+1]=out.data[i+2]=255;out.data[i+3]=Math.round(Math.min(1,v*1.2)*255)}
fs.writeFileSync(process.argv[3],PNG.sync.write(out));
// preview: mask as red over gray
console.log('frames',F,'masked area %',(cnt/N*100).toFixed(1));
