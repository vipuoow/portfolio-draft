const {PNG}=require('pngjs');const fs=require('fs');const P='/mnt/c/Users/moon/Downloads/port/preview/';
const L=k=>PNG.sync.read(fs.readFileSync(P+'hands_'+k+'.png'));const F=['t1','t2','t3','t4'].map(k=>[k,L(k)]);
const W=680,H=201;const lum=(im,i)=>.3*im.data[i]+.59*im.data[i+1]+.11*im.data[i+2];
// pairwise mean abs diff (where any alpha)
for(const [a,A] of F){let row=a+':';for(const [b,B] of F){let s=0,n=0;for(let i=0;i<W*H*4;i+=4){if(A.data[i+3]<128&&B.data[i+3]<128)continue;s+=Math.abs(lum(A,i)-lum(B,i));n++}row+=` ${b}=${(s/n).toFixed(1)}`}console.log(row)}
// diff maps vs t4, stacked, red where |diff|>30
const out=new PNG({width:W,height:H*3+8});out.data.fill(255);const B=F[3][1];
F.slice(0,3).forEach(([k,A],r)=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,o=((r*(H+4)+y)*W+x)*4;const d=Math.abs(lum(A,i)-lum(B,i));const g=lum(B,i)*.5+120;
 out.data[o]=d>30?255:g;out.data[o+1]=d>30?0:g;out.data[o+2]=d>30?0:g;out.data[o+3]=255}});
fs.writeFileSync('port/diffmap.png',PNG.sync.write(out));
