const {PNG}=require('pngjs');const fs=require('fs');
const [,,basef,frf,dst,dbg]=process.argv;const X0=400,Y0=740,W=680,H=201;
const B=PNG.sync.read(fs.readFileSync(basef)),F=PNG.sync.read(fs.readFileSync(frf));
const get=(im,x,y)=>{const i=((Y0+y)*im.width+X0+x)*4;return [im.data[i],im.data[i+1],im.data[i+2]]};
const skin=([r,g,b])=>r>110&&r-b>45&&r>=g&&g>b&&r-g<90; // warm skin, excludes cream bg / navy robe / dark keys
const N=W*H,m=new Float32Array(N),sb=new Uint8Array(N),sf=new Uint8Array(N);
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y*W+x;{const q=get(B,x,y);sb[k]=skin(q);m[k]=(q[0]>90&&q[0]-q[2]>25&&q[0]>=q[1])?1:0;}sf[k]=skin(get(F,x,y));if(sf[k]||sb[k])m[k]=1}
// color match on pixels skin in both
const st=[[0,0,0,0],[0,0,0,0],[0,0,0,0]];let n=0;
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y*W+x;if(!(sb[k]&&sf[k]))continue;n++;const p=get(B,x,y),q=get(F,x,y);
 for(let c=0;c<3;c++){st[c][0]+=p[c];st[c][1]+=p[c]*p[c];st[c][2]+=q[c];st[c][3]+=q[c]*q[c]}}
const T=st.map(([s,ss,t,tt])=>{const mb=s/n,mf=t/n,vb=Math.sqrt(ss/n-mb*mb),vf=Math.sqrt(tt/n-mf*mf);return {mb,mf,k:vb/vf}});
// dilate 3 then blur 3 (box, 2 passes)
function dil(a,r){const o=new Float32Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let v=0;for(let j=-r;j<=r&&!v;j++)for(let i=-r;i<=r;i++){const X=x+i,Y=y+j;if(X<0||Y<0||X>=W||Y>=H)continue;if(a[Y*W+X]){v=1;break}}o[y*W+x]=v}return o}
function blur(a,r){let o=new Float32Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0,c=0;for(let i=-r;i<=r;i++){const X=x+i;if(X<0||X>=W)continue;s+=a[y*W+X];c++}o[y*W+x]=s/c}
 const o2=new Float32Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let s=0,c=0;for(let j=-r;j<=r;j++){const Y=y+j;if(Y<0||Y>=H)continue;s+=o[Y*W+x];c++}o2[y*W+x]=s/c}return o2}
let mm=blur(blur(dil(m,3),1),1);
const out=new PNG({width:W,height:H});
for(let y=0;y<H;y++)for(let x=0;x<W;x++){const k=y*W+x,q=get(F,x,y),i=k*4;
 for(let c=0;c<3;c++)out.data[i+c]=Math.max(0,Math.min(255,Math.round((q[c]-T[c].mf)*T[c].k+T[c].mb)));out.data[i+3]=Math.round(Math.min(1,mm[k]*1.15)*255)}
fs.writeFileSync(dst,PNG.sync.write(out));
if(dbg){// composite onto base region for checking
 const c=new PNG({width:W,height:H});for(let k=0;k<N;k++){const y=k/W|0,x=k%W,p=get(B,x,y),a=out.data[k*4+3]/255;for(let ch=0;ch<3;ch++)c.data[k*4+ch]=Math.round(p[ch]*(1-a)+out.data[k*4+ch]*a);c.data[k*4+3]=255}
 fs.writeFileSync(dbg,PNG.sync.write(c));}
console.log(frf,'matched px',n,T.map(t=>`${t.mf.toFixed(0)}->${t.mb.toFixed(0)}`).join(' '));
