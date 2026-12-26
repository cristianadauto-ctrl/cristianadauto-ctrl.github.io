// Relieve del Valle del Mantaro a partir de Terrain Tiles (AWS, Terrarium)
const fs=require('fs'),zlib=require('zlib');
function png(b){let p=8,w,h,ct,id=[];while(p<b.length){const n=b.readUInt32BE(p),t=b.toString('ascii',p+4,p+8),d=b.subarray(p+8,p+8+n);if(t=='IHDR'){w=d.readUInt32BE(0);h=d.readUInt32BE(4);ct=d[9]}if(t=='IDAT')id.push(d);p+=12+n}
 const ch=ct==6?4:3,r=zlib.inflateSync(Buffer.concat(id)),o=Buffer.alloc(w*h*ch),st=w*ch;let q=0;for(let y=0;y<h;y++){const f=r[q++];for(let x=0;x<st;x++){const a=x>=ch?o[y*st+x-ch]:0,u=y?o[(y-1)*st+x]:0,c=x>=ch&&y?o[(y-1)*st+x-ch]:0;let v=r[q++];if(f==1)v+=a;else if(f==2)v+=u;else if(f==3)v+=(a+u)>>1;else if(f==4){const e=a+u-c,A=Math.abs(e-a),B=Math.abs(e-u),C=Math.abs(e-c);v+=A<=B&&A<=C?a:B<=C?u:c}o[y*st+x]=v&255}}return{w,h,ch,o}}
const Z=11,N=2**Z,cache={};
const X=l=>(l+180)/360*N,Y=l=>{const r=l*Math.PI/180;return(1-Math.log(Math.tan(r)+1/Math.cos(r))/Math.PI)/2*N};
const tile=(x,y)=>cache[x+'/'+y]??=fetch(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${x}/${y}.png`).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(b=>png(Buffer.from(b)));
async function px(gx,gy){const t=await tile(gx>>8,gy>>8),i=((gy&255)*256+(gx&255))*t.ch;return t.o[i]*256+t.o[i+1]+t.o[i+2]/256-32768}
async function el(lat,lon){const gx=X(lon)*256-.5,gy=Y(lat)*256-.5,x=Math.floor(gx),y=Math.floor(gy),a=gx-x,b=gy-y;const [p,q,r,s]=await Promise.all([px(x,y),px(x+1,y),px(x,y+1),px(x+1,y+1)]);return p*(1-a)*(1-b)+q*a*(1-b)+r*(1-a)*b+s*a*b}
(async()=>{
 const B={w:-75.72,e:-74.92,n:-11.68,s:-12.26},W=384,H=Math.round(W*(B.n-B.s)/((B.e-B.w)*Math.cos(12*Math.PI/180)));
 // precarga
 const ps=[];for(let x=Math.floor(X(B.w));x<=X(B.e);x++)for(let y=Math.floor(Y(B.n));y<=Y(B.s);y++)ps.push(tile(x,y));await Promise.all(ps);
 // Promedio de 3x3 muestras por celda (~226 m) para que el fondo del valle no salga con ruido
 const g=new Float32Array(W*H),dl=(B.e-B.w)/(W-1),da=(B.n-B.s)/(H-1);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){let s=0;for(const a of [-1/3,0,1/3])for(const b of [-1/3,0,1/3])s+=await el(B.n-da*(j+a),B.w+dl*(i+b));g[j*W+i]=s/9}
 // Alturas en pasos de 0,5 m sobre 2000 m, guardadas como diferencias (hi y lo separados) y comprimidas
 const n=W*H,out=Buffer.alloc(n*2);let prev=0,mx=0,mi=0;
 for(let k=0;k<n;k++){const v=Math.round((g[k]-2000)*2);if(k%W==0)prev=k?Math.round((g[k-W]-2000)*2):0;const d=(v-prev)&65535;prev=v;out[k]=d>>8;out[n+k]=d&255;if(g[k]>mx){mx=g[k];mi=k}}
 const gz=zlib.gzipSync(out,{level:9});fs.writeFileSync(process.argv[2],gz);
 console.log(JSON.stringify({W,H,B,max:Math.round(mx),min:Math.round(Math.min(...g)),cumbre:[B.n-da*Math.floor(mi/W),B.w+dl*(mi%W)],kb:Math.round(gz.length/1024)}));
})();
