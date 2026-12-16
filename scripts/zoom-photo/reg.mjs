import {read,write,gray,ncc,resample} from './lib.mjs';
import fs from 'fs';
// Work at full-res scan size: upscale stitched capture, match patches of each live crop, solve similarity.
const F=read('full.bmp');const W=2620,H=1738;const kx=F.w/W,ky=F.h/H;
const S=resample(F,W,H,(x,y)=>[(x+.5)*kx-.5,(y+.5)*ky-.5]);write('scan.bmp',S);const G=gray(S);
for(const [name,x0,y0] of [['wide',971,244],['tall',1586,0]]){const I=read(name+'.bmp'),g=gray(I);const P=[];const n=80;
 for(let y=10;y+n<I.h;y+=110)for(let x=10;x+n<I.w;x+=110){let m=0,v=0;for(let j=0;j<n;j++)for(let i=0;i<n;i++){const q=g.g[(y+j)*I.w+x+i];m+=q;v+=q*q}m/=n*n;v=v/n/n-m*m;if(v<250)continue;
  let b=[-2];const t=(dx,dy,s)=>{const X=x+x0+dx,Y=y+y0+dy;if(X<0||Y<0||X+n>W||Y+n>H)return;const c=ncc(g,x,y,G,X,Y,n,n,s);if(c>b[0])b=[c,dx,dy]};
  for(let dy=-36;dy<=36;dy+=1)for(let dx=-36;dx<=36;dx+=1)t(dx,dy,4);
  if(b[0]>.6){const [,bx,by]=b;b=[-2];for(let dy=by-2;dy<=by+2;dy++)for(let dx=bx-2;dx<=bx+2;dx++)t(dx,dy,1);
   // subpixel
   const f=(dx,dy)=>{const X=x+x0+dx,Y=y+y0+dy;if(X<0||Y<0||X+n>W||Y+n>H)return 0;return ncc(g,x,y,G,X,Y,n,n,1)};const c0=b[0];const px=(a,c)=>{const d=a+c-2*c0;return d?0.5*(a-c)/d:0};
   const sx=px(f(b[1]-1,b[2]),f(b[1]+1,b[2])),sy=px(f(b[1],b[2]-1),f(b[1],b[2]+1));P.push([x+n/2,y+n/2,x+x0+b[1]+sx+n/2,y+y0+b[2]+sy+n/2,b[0]])}}
 const med=a=>[...a].sort((p,q)=>p-q)[a.length>>1];
 // affine per axis, robust
 const fit=(Q,k)=>{const A=[[0,0,0],[0,0,0],[0,0,0]],B=[0,0,0];for(const p of Q){const r=[p[0],p[1],1];for(let i=0;i<3;i++){B[i]+=r[i]*p[k];for(let j=0;j<3;j++)A[i][j]+=r[i]*r[j]}}
  for(let i=0;i<3;i++){const p=A[i][i];for(let j=0;j<3;j++)A[i][j]/=p;B[i]/=p;for(let l=0;l<3;l++)if(l!==i){const m=A[l][i];for(let j=0;j<3;j++)A[l][j]-=m*A[i][j];B[l]-=m*B[i]}}return B};
 let Q=P.filter(p=>p[4]>.75),ax,ay;for(let it=0;it<6;it++){ax=fit(Q,2);ay=fit(Q,3);const e=p=>Math.hypot(ax[0]*p[0]+ax[1]*p[1]+ax[2]-p[2],ay[0]*p[0]+ay[1]*p[1]+ay[2]-p[3]);const m=med(Q.map(e));var N=Q.length,M=m;Q=Q.filter(p=>e(p)<Math.max(1,4*m))}
 console.log(name,I.w,I.h,'patches',P.length,'used',N,'median err px',M.toFixed(2),'ncc',med(P.map(p=>p[4])).toFixed(3));console.log(ax,ay);fs.writeFileSync(name+'.json',JSON.stringify({ax,ay}));}
