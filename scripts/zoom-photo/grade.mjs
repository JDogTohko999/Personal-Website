import {read,write,resample} from './lib.mjs';import fs from 'fs';
const S=read('scan.bmp'),{w:W,h:H}=S;
const blur=(I,r)=>{let{w,h,d}=I,C=d.length/w/h;for(const[dx]of[[1],[0]]){const o=new Float32Array(d.length);const L=dx?w:h,M=dx?h:w;for(let m=0;m<M;m++)for(let c=0;c<C;c++){const at=i=>C*(dx?m*w+i:i*w+m)+c;let s=0,n=0;for(let i=0;i<Math.min(r,L);i++){s+=d[at(i)];n++}for(let i=0;i<L;i++){if(i+r<L){s+=d[at(i+r)];n++}if(i-r-1>=0){s-=d[at(i-r-1)];n--}o[at(i)]=s/n}}d=o}return{w,h,d}};
const feat=(r,g,b)=>{r/=255;g/=255;b/=255;return[1,r,g,b,r*r,g*g,b*b,r*g,g*b,r*b]};
function solve(A,B){const n=A.length;for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(A[j][i])>Math.abs(A[p][i]))p=j;[A[i],A[p]]=[A[p],A[i]];[B[i],B[p]]=[B[p],B[i]];for(let j=0;j<n;j++)if(j!==i){const f=A[j][i]/A[i][i];for(let k=i;k<n;k++)A[j][k]-=f*A[i][k];B[j]=B[j].map((v,c)=>v-f*B[i][c])}}return B.map((r,i)=>r.map(v=>v/A[i][i]))}
const sm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
const base=blur(S,4);
for(const name of ['wide','tall']){const I=read(name+'.bmp'),{ax,ay}=JSON.parse(fs.readFileSync(name+'.json'));
 // live crop laid onto the scan's pixel grid (inverse affine)
 const D=ax[0]*ay[1]-ax[1]*ay[0];const inv=(X,Y)=>{const u=X-ax[2],v=Y-ay[2];return[(ay[1]*u-ax[1]*v)/D,(ax[0]*v-ay[0]*u)/D]};
 const x0=Math.max(0,Math.ceil(ax[2])+2),y0=Math.max(0,Math.ceil(ay[2])+1),x1=Math.min(W,Math.floor(ax[0]*(I.w-1)+ax[2])-1),y1=Math.min(H,Math.floor(ay[1]*(I.h-1)+ay[2])-1);
 const w=x1-x0,h=y1-y0;const L=resample(I,w,h,(x,y)=>inv(x+x0,y+y0)),LB=blur(L,4);
 const A=Array.from({length:10},(_,i)=>Array.from({length:10},(_,j)=>i===j?(i>3?120:.5):0)),B=Array.from({length:10},()=>[0,0,0]);
 for(let y=5;y<h-5;y+=4)for(let x=5;x<w-5;x+=4){const p=3*((y+y0)*W+x+x0),q=3*(y*w+x),f=feat(base.d[p],base.d[p+1],base.d[p+2]);for(let i=0;i<10;i++){for(let j=0;j<10;j++)A[i][j]+=f[i]*f[j];for(let c=0;c<3;c++)B[i][c]+=f[i]*LB.d[q+c]}}
 if(name==='wide'){ // colours the wide crop never shows (deep corners, lower slope): learn them from the phone crop's grade
  const T=read('tall.bmp'),J=JSON.parse(fs.readFileSync('tall.json')),TB=blur(T,4);
  for(let y=5;y<T.h-5;y+=4)for(let x=5;x<T.w-5;x+=4){const X=Math.round(x+J.ax[2]),Y=Math.round(y+J.ay[2]);if(X<0||Y<0||X>=W||Y>=H||(X>=x0&&X<x1&&Y>=y0&&Y<y1))continue;const p=3*(Y*W+X),q=3*(y*T.w+x),f=feat(base.d[p],base.d[p+1],base.d[p+2]);for(let i=0;i<10;i++){for(let j=0;j<10;j++)A[i][j]+=.6*f[i]*f[j];for(let c=0;c<3;c++)B[i][c]+=.6*f[i]*TB.d[q+c]}}}
 const K=solve(A,B);const gr=(r,g,b,o)=>{const f=feat(r,g,b);for(let c=0;c<3;c++){let p=0;for(let k=0;k<10;k++)p+=K[k][c]*f[k];o[c]=p}};
 const G=new Float32Array(W*H*3),o=[0,0,0];for(let i=0;i<W*H;i++){gr(base.d[3*i],base.d[3*i+1],base.d[3*i+2],o);G[3*i]=o[0];G[3*i+1]=o[1];G[3*i+2]=o[2]}
 // leftover lighting difference, kept separately for sky and ground so neither bleeds over the ridge
 const lum=i=>(base.d[3*i]+base.d[3*i+1]+base.d[3*i+2])/3;const skyW=i=>sm((lum(i)-95)/40);
 const field=(want)=>{const N=new Float32Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y+y0)*W+x+x0,m=want(skyW(i)),q=y*w+x;for(let c=0;c<3;c++)N[4*q+c]=m*(LB.d[3*q+c]-G[3*i+c]);N[4*q+3]=m}let b={w,h,d:N};for(let k=0;k<2;k++)b=blur(b,60);return b.d};
 const fs_=field(s=>s),fg=field(s=>1-s);
 // detail (grain, stones) strength, sky and ground
 const hp=want=>{let a=0,b=0;for(let y=8;y<h-8;y+=2)for(let x=8;x<w-8;x+=2){const i=(y+y0)*W+x+x0,s=skyW(i);if(!want(s))continue;const q=3*(y*w+x);for(let c=0;c<3;c++){a+=(S.d[3*i+c]-base.d[3*i+c])**2;b+=(L.d[q+c]-LB.d[q+c])**2}}return Math.sqrt(b/a)};
 const gs=hp(s=>s>.98),gg=hp(s=>s<.02);
 const out=new Float32Array(W*H*3);
 for(let Y=0;Y<H;Y++)for(let X=0;X<W;X++){const i=Y*W+X,s=skyW(i);const cx=Math.max(x0,Math.min(x1-1,X)),cy=Math.max(y0,Math.min(y1-1,Y));const q=(cy-y0)*w+cx-x0;const far=Math.exp(-Math.hypot(X-cx,Y-cy)/350);
  const ws=fs_[4*q+3],wg=fg[4*q+3];const edge=Math.min(X-x0,x1-1-X,Y-y0,y1-1-Y);const e0=name==='tall'&&Y<90?Math.min(X-x0,x1-1-X):edge;const t=(X>=x0&&X<x1&&Y>=y0&&Y<y1)?sm(e0/60):0;
  for(let c=0;c<3;c++){const r=far*((ws>.02?s*fs_[4*q+c]/ws:0)+(wg>.02?(1-s)*fg[4*q+c]/wg:0));let v=G[3*i+c]+r+(gs*s+gg*(1-s))*(S.d[3*i+c]-base.d[3*i+c]);if(t>0){const lv=L.d[3*((Y-y0)*w+X-x0)+c];v+=(lv-v)*t}out[3*i+c]=v}}
 console.log(name,'roi',x0,y0,w,h,'detail gain sky',gs.toFixed(2),'ground',gg.toFixed(2));write(`full-${name}.bmp`,{w:W,h:H,d:out});}
