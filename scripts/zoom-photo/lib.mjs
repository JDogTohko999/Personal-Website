import fs from 'fs';
export function read(p){const b=fs.readFileSync(p);const off=b.readUInt32LE(10),w=b.readInt32LE(18),H=b.readInt32LE(22),bpp=b.readUInt16LE(28)/8;const h=Math.abs(H),st=Math.ceil(w*bpp/4)*4,d=new Float32Array(w*h*3);
 for(let y=0;y<h;y++){const r=off+(H>0?h-1-y:y)*st;for(let x=0;x<w;x++)for(let c=0;c<3;c++)d[3*(y*w+x)+c]=b[r+x*bpp+2-c];}return{w,h,d};}
export function write(p,{w,h,d}){const st=Math.ceil(w*3/4)*4,b=Buffer.alloc(54+st*h);b.write('BM');b.writeUInt32LE(b.length,2);b.writeUInt32LE(54,10);b.writeUInt32LE(40,14);b.writeInt32LE(w,18);b.writeInt32LE(h,22);b.writeUInt16LE(1,26);b.writeUInt16LE(24,28);
 for(let y=0;y<h;y++){const r=54+(h-1-y)*st;for(let x=0;x<w;x++)for(let c=0;c<3;c++)b[r+x*3+2-c]=Math.max(0,Math.min(255,Math.round(d[3*(y*w+x)+c])));}fs.writeFileSync(p,b);}
export const gray=({w,h,d})=>{const g=new Float32Array(w*h);for(let i=0;i<w*h;i++)g[i]=(d[3*i]+d[3*i+1]+d[3*i+2])/3;return{w,h,g}};
export function ncc(A,ax,ay,B,bx,by,n,m,s=1){let a=0,b=0,aa=0,bb=0,ab=0,c=0;for(let y=0;y<m;y+=s)for(let x=0;x<n;x+=s){const p=A.g[(ay+y)*A.w+ax+x],q=B.g[(by+y)*B.w+bx+x];a+=p;b+=q;aa+=p*p;bb+=q*q;ab+=p*q;c++}return(ab-a*b/c)/Math.sqrt((aa-a*a/c)*(bb-b*b/c)+1e-9)}
const cub=t=>{t=Math.abs(t);return t<1?1.5*t*t*t-2.5*t*t+1:t<2?-.5*t*t*t+2.5*t*t-4*t+2:0};
export function resample(I,W,H,map){ // map(x,y)->[sx,sy] pixel-centre coords, bicubic
 const o=new Float32Array(W*H*3);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const[sx,sy]=map(x,y);const fx=Math.floor(sx),fy=Math.floor(sy);let r=0,g=0,b=0;for(let j=-1;j<3;j++){const wy=cub(sy-fy-j),yy=Math.max(0,Math.min(I.h-1,fy+j));for(let i=-1;i<3;i++){const k=wy*cub(sx-fx-i),q=3*(yy*I.w+Math.max(0,Math.min(I.w-1,fx+i)));r+=k*I.d[q];g+=k*I.d[q+1];b+=k*I.d[q+2]}}const q=3*(y*W+x);o[q]=r;o[q+1]=g;o[q+2]=b}return{w:W,h:H,d:o}}
