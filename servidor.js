'use strict';
// Archivo generado por arma.py a partir de src/: la física es la misma del juego.
const vibra=()=>{},golpe=()=>{},avisa=()=>{},termina=()=>{},marca=()=>{},fmt=()=>'';const document={createElement:()=>({getContext:()=>({})})};
/* ====================================================================
   1 · BASE: matemática, azar con semilla fija y ajustes del juego
   Ejes: x = este, z = sur, y = arriba. Todo en metros.
   ==================================================================== */
const {sin,cos,PI,min,max,abs,sqrt,floor,ceil,exp,hypot,atan2,pow,round}=Math;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
const nor=v=>{const l=hypot(...v)||1;return v.map(q=>q/l)},cruz=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],pto=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const ang=a=>atan2(sin(a),cos(a));
const SEMILLA=2026;
const canal=n=>{let s=(SEMILLA*7919+n)>>>0;const f=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};f.lee=()=>s;f.pon=v=>{s=v};f.inicia=()=>{s=(SEMILLA*7919+n)>>>0};return f};
const random=canal(1),rAudio=canal(4),rVis=canal(5);
// ruido de valor con tabla: igual en todos los equipos y mucho más rápido que sin()
const TR=new Float32Array(65536);{const q=canal(77);for(let i=0;i<65536;i++)TR[i]=q()}
const noise=(x,z)=>{const i=floor(x),j=floor(z);let u=x-i,v=z-j;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);const a=(j&255)<<8,b=((j+1)&255)<<8,c=i&255,d=(i+1)&255,p=TR[a|c],q=TR[a|d],r=TR[b|c],s=TR[b|d];return p+(q-p)*u+(r-p)*v+(p-q-r+s)*u*v};
const fbm=(x,z,o)=>{let a=.5,r=0,t=0;for(let i=0;i<o;i++){r+=a*noise(x,z);t+=a;a*=.5;const q=x*1.62-z*1.18;z=x*1.18+z*1.62+17.3;x=q+9.1}return r/t};
const cresta=(x,z,o)=>{let a=.5,r=0,t=0,w=1;for(let i=0;i<o;i++){let n=1-abs(noise(x,z)*2-1);n*=n;r+=a*n*w;w=clamp(n*1.6,0,1);t+=a;a*=.5;const q=x*1.62-z*1.18;z=x*1.18+z*1.62+17.3;x=q+9.1}return r/t};
const n3=(x,y,z)=>(noise(x+z*1.7+40,y-z*1.3+40)+noise(y*1.1+x*.6+80,z*1.2-x*.5+80))*.5;

/* ---------- AJUSTES DEL JUEGO ---------- */
const JEEPS=[
 {n:'Puma',d:'Equilibrado',c:[.80,.13,.06],vmax:31,acel:12,agarre:2.7},
 {n:'Guanaco',d:'Más agarre',c:[.05,.50,.50],vmax:30,acel:12.6,agarre:3.5},
 {n:'Cóndor',d:'Más veloz',c:[.95,.66,.06],vmax:33,acel:11.2,agarre:2.2}];
const RIVALES=[['Zorro',[.92,.90,.84]],['Vizcacha',[.20,.27,.50]],['Quirquincho',[.33,.40,.20]],['Suri',[.95,.42,.08]],['Llareta',[.42,.17,.36]]];
const css=c=>`rgb(${c.map(v=>255*v**.6|0)})`;

/* ---------- CIRCUITO ----------
   [x, z, altura del camino, semiancho, tipo]   tipo: 0 llano · 1 barro · 2 quebrada · 3 montaña · 4 dunas · 5 lecho seco */
const CURVAS=[
 [-760,520,16,9.5,0],[-560,468,15,9.5,0],[-330,408,14,9.5,0],[-90,346,13,9.5,0],[120,300,12,9,0],
 [262,318,8,8.5,1],[346,410,4,8.5,1],[430,520,2,8.5,1],[566,560,2,8.5,1],[684,486,5,8.5,5],
 [716,366,10,7.6,2],[640,262,15,7,2],[652,146,22,6.8,2],[744,60,28,6.8,2],[728,-62,35,6.8,2],[624,-122,42,7,2],
 [596,-222,50,7.2,3],[700,-268,60,7.2,3],[796,-262,68,7.4,3],[834,-304,73,7.8,3],[796,-346,78,7.4,3],[696,-348,85,7.2,3],[596,-356,92,7.2,3],[520,-420,98,7.4,3],[440,-506,101,7.6,3],
 [318,-520,99,8,3],[180,-600,96,8.5,3],[14,-604,88,8.5,3],
 [-130,-530,73,9,4],[-262,-552,63,9,4],[-400,-628,57,9,4],[-540,-592,51,9,4],[-592,-460,46,8.8,4],[-506,-352,43,8.8,4],[-372,-296,38,8.8,4],
 [-330,-170,31,8.5,5],[-420,-60,25,8.5,5],[-566,-46,23,8.5,5],[-690,-112,24,8.5,5],[-806,-52,23,8.5,5],[-810,82,21,8.5,1],[-712,176,18,8.5,1],[-716,290,17,8.5,5],[-838,350,17,8.8,5],[-878,470,17,9,0]];
const SALTOS=[[.085,2.1],[.50,2.3],[.63,2.0],[.80,2.3]];          // [posición aproximada en la vuelta, altura]; se ajusta al tramo recto más cercano
CURVAS.forEach(c=>{c[0]*=.88;c[1]*=.88});
const CP=12;                                                        // puntos de control por vuelta

/* ---------- eje de la pista: una muestra cada 2 m ---------- */
const P=[];{
 const raw=[],n=CURVAS.length;
 for(let i=0;i<n;i++){const [a,b,c,d]=[-1,0,1,2].map(k=>CURVAS[(i+k+n)%n]);
  for(let k=0;k<80;k++){const t=k/80,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t**3);raw.push([f(0),f(1),f(2),mix(b[3],c[3],t),i+t])}}
 let acc=0;const q0=raw[0];P.push({x:q0[0],z:q0[1],h:q0[2],w:q0[3],c:q0[4]});
 for(let i=1;i<=raw.length;i++){const a=raw[i-1],b=raw[i%raw.length];acc+=hypot(b[0]-a[0],b[1]-a[1]);if(acc>=2){acc-=2;P.push({x:b[0],z:b[1],h:b[2],w:b[3],c:b[4]})}}
}
const N=P.length,LARGO=N*2,at=i=>P[((i%N)+N)%N];
P.forEach(p=>{const i=floor(p.c),t=p.c-i,a=CURVAS[i][4],b=CURVAS[(i+1)%CURVAS.length][4];p.tp=t<.5?a:b;p.z4=[1,2,3,4,5].map(k=>(a===k?1-t:0)+(b===k?t:0))});
P.forEach((p,i)=>{const a=at(i-2),b=at(i+2),l=hypot(b.x-a.x,b.z-a.z);p.dx=(b.x-a.x)/l;p.dz=(b.z-a.z)/l});
P.forEach((p,i)=>{const a=at(i-5),b=at(i+5);p.k=atan2(a.dx*b.dz-a.dz*b.dx,a.dx*b.dx+a.dz*b.dz)/20;p.v=min(40,sqrt(15/max(abs(p.k),.004)))});
// ondulaciones, saltos y badenes sobre el perfil
P.forEach((p,i)=>{const s=i*2;p.h+=(noise(s*.021,3)-.5)*2.6*(1-p.z4[0]*.6)+(p.z4[3])*(sin(s*.075)*1.15)+(p.z4[4])*(sin(s*.11)*.5)});
{const h=P.map(p=>p.h);P.forEach((p,i)=>{let a=0;for(let k=-3;k<=3;k++)a+=h[((i+k)%N+N)%N];p.h=a/7})}
for(let r=0;r<2;r++)for(let i=N-1;i>=0;i--){const p=at(i);p.v=min(p.v,sqrt(at(i+1).v**2+2*9*2))}
for(const e of SALTOS){const[s,H]=e;let c=floor(s*N),b=1e9;for(let q=-60;q<=60;q+=4){let k=0;for(let j=-6;j<=22;j++)k+=abs(at(c+q+j).k);k+=abs(q)*.0004;if(k<b){b=k;e.c=c+q}}c=e.c;for(let k=-10;k<=6;k++)at(c+k).h+=H*(k<0?ss(-10,0,k):1-ss(1,6,k))}
const rPista=canal(31);
const charcos=[];{let u=-99;for(let i=0;i<N;i++){const p=P[i],cada=p.tp===1?21:p.tp===5?40:p.tp===2?52:1e9;if(i-u<cada||SALTOS.some(e=>abs(i-e.c)<18))continue;u=i-(rPista()*8|0);const o=(rPista()-.5)*7;charcos.push({x:p.x-p.dz*o,z:p.z+p.dx*o,dx:p.dx,dz:p.dz,a:5+rPista()*7,b:2.6+rPista()*2.4})}}
// vado: el estero cruza toda la pista
const VADO=(()=>{const a=P.findIndex(p=>p.tp===5),b=P.findIndex((p,i)=>i>a&&p.tp!==5),i=(a+b)>>1,p=P[i];return{i,x:p.x,z:p.z,dx:p.dx,dz:p.dz,h:p.h-.9}})();charcos.push({x:VADO.x,z:VADO.z,dx:VADO.dx,dz:VADO.dz,a:9,b:60,vado:1});
const agua=(x,z)=>{let m=0;for(const c of charcos){const a=x-c.x,b=z-c.z;if(abs(a)>75||abs(b)>75)continue;const u=(a*c.dx+b*c.dz)/c.a,v=(-a*c.dz+b*c.dx)/c.b;m=max(m,1-(u*u+v*v)*.6)}return m};

/* ====================================================================
   TERRENO: relieve real de 2.048 x 2.048 m, una altura cada 2 m
   1 relieve general  2 formaciones  3 erosión por agua  4 camino  5 luz y materiales
   ==================================================================== */
const G=1024,W=2048,C=W/G,G1=G+1;
const H=new Float32Array(G1*G1),DP=new Float32Array(G1*G1).fill(99),IP=new Int32Array(G1*G1).fill(-1);
const MA=new Uint8Array(G1*G1*4),MB=new Uint8Array(G1*G1*4),NM=new Uint8Array(G1*G1*4);
const SOLa=248*PI/180,SOLe=14*PI/180,SOLv=[sin(SOLa)*cos(SOLe),sin(SOLe),-cos(SOLa)*cos(SOLe)];   // atardecer: el sol entra por el oeste-suroeste
const alt=(x,z)=>{x=clamp((x+W/2)/C,0,G-.001);z=clamp((z+W/2)/C,0,G-.001);const i=floor(x),j=floor(z),u=x-i,v=z-j,k=j*G1+i,a=H[k],b=H[k+1],c=H[k+G1],d=H[k+G1+1];return u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v)};
const distP=(x,z)=>DP[clamp(round((z+W/2)/C),0,G)*G1+clamp(round((x+W/2)/C),0,G)];
const pend=(x,z)=>hypot(alt(x+2,z)-alt(x-2,z),alt(x,z+2)-alt(x,z-2))/4;

// relieve natural, válido también fuera del mapa
const LOMA=[[250,-140,330,46,.5],[-60,-230,300,40,-.4],[450,120,250,34,.2],[-120,60,300,30,.7],[880,-250,260,60,.1],[860,250,200,46,-.2],[330,-760,360,52,1.2],[-860,-330,240,44,.3],[-760,-820,300,40,.9],[80,700,360,34,1.4],[-480,760,300,30,1.2],[640,800,300,40,1.5],[-1000,150,200,34,.1],[520,-300,150,30,.3]];
const crudo=(x,z)=>{ // cordones de la Cordillera de la Sal: alineados NNE–SSO como en la realidad
 let h=6+fbm(x*.0021+5,z*.0021+2,4)*26;const rx=x*.94+z*.34,rz=-x*.34+z*.94;let k=0;
 for(const[a,b,r,al,g]of LOMA){const u=(x-a)/r,v=(z-b)/(r*1.25),d=u*u+v*v;if(d<1.6)k=max(k,al*pow(max(0,1-d/1.6),1.15))}
 const w=fbm(x*.006+31,z*.006+8,3)-.5,cr=cresta(rx*.0095+w*1.6,rz*.0034+w,4),cu=cresta(rx*.021+7+w,rz*.011,3);
 h+=k*(.28+1.15*cr+.32*cu);return[h,k,cr]};
const duna=(x,z)=>{ // cresta asimétrica: barlovento tendido, sotavento de 32°
 const w=fbm(x*.005+3,z*.005+50,2)*3.2,s=(x*.35-z*.94)*.0165+w,t=s-floor(s),am=.35+.9*noise(x*.0045+20,z*.0045);const p=t<.70?ss(0,.70,t):1-ss(.70,1,t)**.8;return(p*13.5+fbm(x*.02,z*.02,2)*1.6)*am};
const zonaDuna=(x,z)=>{const d=hypot((x+400)/350,(z+470)/260);return 1-ss(.55,1.05,d+(fbm(x*.008+4,z*.008,2)-.5)*.35)};

// corredor de vista: desde la recta principal nada tapa al Licancabur (rumbo 75° real)
const VIS=[-690,462,sin(75.6*PI/180),-cos(75.6*PI/180)];
const vista=(x,z,y,b)=>{const a=x-VIS[0],c=z-VIS[1],u=a*VIS[2]+c*VIS[3],v=abs(-a*VIS[3]+c*VIS[2]);if(u<-160)return y;const t=(1-ss(110+max(0,u)*.20,250+max(0,u)*.30,v))*ss(-160,20,u),q=b+max(0,u)*.026;return y>q?mix(y,q+(y-q)*.10,t):y};
let hidro;                                               // caudal de la erosión, para teñir los cauces
const generaTerreno=function*(){
 const S=4,n=G/2+1,A=new Float32Array(n*n),K=new Float32Array(n*n),DU=new Float32Array(n*n);
 // distancia al camino
 for(let i=0;i<N;i++){const p=P[i],R=30,ci=round((p.x+W/2)/C),cj=round((p.z+W/2)/C);for(let j=max(0,cj-R);j<=min(G,cj+R);j++)for(let q=max(0,ci-R);q<=min(G,ci+R);q++){const X=q*C-W/2-p.x,Z=j*C-W/2-p.z,t=clamp(X*p.dx+Z*p.dz,-1,1),d=sqrt((X-t*p.dx)**2+(Z-t*p.dz)**2),k=j*G1+q;if(d<DP[k]){DP[k]=d;IP[k]=i}}if(i%400===0)yield i/N*.12}
 // membrana: superficie suave que pasa por las alturas del camino
 const m=65,Mm=new Float32Array(m*m),pc=P.filter((_,i)=>i%9===0);
 for(let j=0;j<m;j++)for(let i=0;i<m;i++){const x=i*32-W/2,z=j*32-W/2;let a=0,b=0;for(const p of pc){const d=((p.x-x)**2+(p.z-z)**2+900),q=1/(d*sqrt(d));a+=q*p.h;b+=q}Mm[j*m+i]=a/b}yield .16;
 const mem=(x,z)=>{x=clamp((x+W/2)/32,0,m-1.001);z=clamp((z+W/2)/32,0,m-1.001);const i=floor(x),j=floor(z);let u=x-i,v=z-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return mix(mix(Mm[j*m+i],Mm[j*m+i+1],u),mix(Mm[j*m+m+i],Mm[j*m+m+i+1],u),v)};
 for(let j=0;j<n;j++){for(let i=0;i<n;i++){const x=i*S-W/2,z=j*S-W/2,k=j*n+i,[h,lo]=crudo(x,z),ka=min(G,j*2)*G1+min(G,i*2),d=DP[ka],pk=IP[ka]>=0?P[IP[ka]]:null,bo=max(abs(x),abs(z)),du=zonaDuna(x,z);
   let y=mem(x,z)*.92+(h-12);
   if(pk){const q=pk.z4[1],lado=(-(x-pk.x)*pk.dz+(z-pk.z)*pk.dx)>0?1:-1,s=IP[ka]*2;            // quebrada: paredones irregulares pegados al camino
    if(q>.01){const e=6+6*noise(s*.03+lado*40,9),al=(28+26*noise(s*.013+lado*9,2))*(.55+.75*cresta(x*.02,z*.02,2));y=mix(y,max(y,pk.h+al*ss(pk.w+e*.2,pk.w+e*2.2,d)*(1-.35*ss(40,60,d))),q)}
    const mt=pk.z4[2];if(mt>.01){y=mix(y,pk.h+(lado>0?26:-30)*ss(9,58,d)*(.7+.6*noise(s*.012,5))+(h-14)*.35,mt*(1-ss(40,60,d)))}   // montaña: talud a un lado, barranco al otro
   }
   y=mix(y,mem(x,z)*.95+duna(x,z)-3,du);
   y+=ss(860,1010,bo)*(14+26*fbm(x*.006,z*.006,2));                                                                              // el borde del mapa se levanta en lomas
   y=vista(x,z,y,18+7*noise(x*.01,z*.01));
   A[k]=y;K[k]=lo;DU[k]=du}
  if(j%32===0)yield .16+j/n*.16}
 // erosión: gotas que bajan, arrancan material en la pendiente y lo dejan donde se frenan
 hidro=new Float32Array(n*n);const Q=canal(90),NG=150000;
 for(let g=0;g<NG;g++){let x=2+Q()*(n-5),y=2+Q()*(n-5),dx=0,dy=0,v=1,w=1,s=0;
  for(let t=0;t<36;t++){const i=x|0,j=y|0,u=x-i,q=y-j,k=j*n+i,a=A[k],b=A[k+1],c=A[k+n],d=A[k+n+1],gx=(b-a)*(1-q)+(d-c)*q,gy=(c-a)*(1-u)+(d-b)*u,h0=a*(1-u)*(1-q)+b*u*(1-q)+c*(1-u)*q+d*u*q;
   dx=dx*.10-gx*.90;dy=dy*.10-gy*.90;const l=sqrt(dx*dx+dy*dy);if(l<1e-5)break;dx/=l;dy/=l;x+=dx;y+=dy;if(x<2||y<2||x>=n-3||y>=n-3)break;
   const i2=x|0,j2=y|0,u2=x-i2,q2=y-j2,k2=j2*n+i2,h1=A[k2]*(1-u2)*(1-q2)+A[k2+1]*u2*(1-q2)+A[k2+n]*(1-u2)*q2+A[k2+n+1]*u2*q2,dh=h1-h0;hidro[k]+=w;
   const cap=max(-dh,.02)*v*w*2.6,du=1-DU[k]*.93;if(s>cap||dh>0){const e=dh>0?min(dh,s):(s-cap)*.22;s-=e;A[k]+=e*(1-u)*(1-q);A[k+1]+=e*u*(1-q);A[k+n]+=e*(1-u)*q;A[k+n+1]+=e*u*q}
   else{const e=min((cap-s)*.24,-dh)*du;s+=e;A[k]-=e*(1-u)*(1-q);A[k+1]-=e*u*(1-q);A[k+n]-=e*(1-u)*q;A[k+n+1]-=e*u*q}
   v=sqrt(max(.01,v*v-dh*.55));w*=.965}
  if(g%10000===0)yield .32+g/NG*.26}
 // a la grilla fina: interpolación cúbica + cárcavas en las laderas
 const cub=(M,x,z)=>{const i=clamp(x|0,1,n-3),j=clamp(z|0,1,n-3),u=x-i,v=z-j,w=t=>[((-.5*t+1)*t-.5)*t,(1.5*t-2.5)*t*t+1,((-1.5*t+2)*t+.5)*t,(.5*t-.5)*t*t],a=w(u),b=w(v);let r=0;for(let q=0;q<4;q++){const k=(j+q-1)*n+i-1;r+=b[q]*(a[0]*M[k]+a[1]*M[k+1]+a[2]*M[k+2]+a[3]*M[k+3])}return r};
 const lin=(M,i,j)=>{const a=i>>1,b=j>>1,u=(i&1)*.5,v=(j&1)*.5,k=min(b,n-2)*n+min(a,n-2);return mix(mix(M[k],M[k+1],u),mix(M[k+n],M[k+n+1],u),v)};
 for(let j=0;j<=G;j++){for(let i=0;i<=G;i++){const k=j*G1+i,x=i*C-W/2,z=j*C-W/2,a=i/2,b=j/2;let y=cub(A,a,b);
   const gx=(cub(A,min(a+.5,n-3),b)-cub(A,max(a-.5,1),b))/S,gz=(cub(A,a,min(b+.5,n-3))-cub(A,a,max(b-.5,1)))/S,sl=hypot(gx,gz),du=lin(DU,i,j);
   if(sl>.22){const ax=ss(.3,.7,gx*gx/(sl*sl)),am=ss(.22,.75,sl)*(1-du),su=t=>(1-abs(noise(t*.16+y*.012,y*.030+7)*2-1))*2.6-1.6+(noise(t*.42,y*.07+3)-.5)*1.1;y+=am*mix(su(x),su(z),ax);const q=y/5.2+noise(x*.01,z*.01)*3,f=q-floor(q);y+=am*(ss(.55,.95,f)-f)*2.0}   // surcos y repisas de los estratos
   y+=(noise(x*.09,z*.09)-.5)*.9*(1-du)+(noise(x*.27,z*.27)-.5)*.30*(1-du*.8);H[k]=y}
  if(j%48===0)yield .58+j/G*.2}
 // camino: el terreno baja o sube hasta él con taludes propios de cada sector
 for(let j=0;j<=G;j++)for(let i=0;i<=G;i++){const k=j*G1+i,d=DP[k];if(d>58)continue;const x=i*C-W/2,z=j*C-W/2,ip=IP[k],p=P[ip],q=at(ip+1),o=at(ip-1),t=((x-p.x)*p.dx+(z-p.z)*p.dz)/2,hp=t>0?mix(p.h,q.h,min(t,1)):mix(p.h,o.h,min(-t,1));
  const la=-(x-p.x)*p.dz+(z-p.z)*p.dx,per=clamp(p.k*la*-2.2,-.9,.9)*(1-ss(p.w,p.w+8,d)),sh=mix(mix(26,8.5,p.z4[1]),17,p.z4[2]),w=agua(x,z);
  const ho=hp+per+1.0*ss(p.w-1.5,p.w+2.2,d)*(1-ss(p.w+3,p.w+10,d))*(1-p.z4[1]*.6)+(noise(x*.3,z*.3)-.5)*.42-.55*max(0,w);H[k]=mix(ho,H[k],ss(p.w+1.2,p.w+1.2+sh,d))}
 // lecho del estero
 {const v=VADO;for(let j=0;j<=G;j++)for(let i=0;i<=G;i++){const x=i*C-W/2-v.x,z=j*C-W/2-v.z,a=x*v.dx+z*v.dz+sin((-x*v.dz+z*v.dx)*.03)*9,b=abs(-x*v.dz+z*v.dx);if(abs(a)>34||b>210)continue;const k=j*G1+i,q=(1-ss(7,24,abs(a)))*(1-ss(150,205,b))*ss(9,16,DP[k]);H[k]=mix(H[k],min(H[k],v.h+(noise(x*.1,z*.1)-.5)*.5),q)}}
 yield .82;
 // normales y luz rasante precalculada (los cerros se tapan el sol entre sí)
 const hl=hypot(SOLv[0],SOLv[2]),sx=SOLv[0]/hl,sz=SOLv[2]/hl,tg=SOLv[1]/hl;
 for(let j=0;j<=G;j++){for(let i=0;i<=G;i++){const k=j*G1+i,x=H[k-(i>0?1:0)]-H[k+(i<G?1:0)],z=H[k-(j>0?G1:0)]-H[k+(j<G?G1:0)],l=hypot(x,2*C,z),nx=x/l,nz=z/l,ny=2*C/l,X=i*C-W/2,Z=j*C-W/2;
   let o=-1;if(!(i&1)&&!(j&1)){const h=H[k]+.5;for(let q=5;q<420;q*=1.16){const a=round((X+sx*q+W/2)/C),b=round((Z+sz*q+W/2)/C);if(a<0||b<0||a>G||b>G)break;o=max(o,(H[b*G1+a]-h)/q)}o=1-ss(-.045,.045,o-tg)}
   const r=8,cu=(H[k]*4-H[j*G1+max(0,i-r)]-H[j*G1+min(G,i+r)]-H[max(0,j-r)*G1+i]-H[min(G,j+r)*G1+i])*.25;
   NM[k*4]=128+nx*127;NM[k*4+1]=128+nz*127;NM[k*4+2]=o<0?0:o*255;NM[k*4+3]=clamp(.80+cu*.055,.25,1)*255;
   const d=DP[k],p=IP[k]>=0?P[IP[k]]:null,la=p?-(X-p.x)*p.dz+(Z-p.z)*p.dx:0,du=lin(DU,i,j),pi=p?1-ss(p.w-.8,p.w+2.6,d):0;
   MA[k*4]=clamp(128+la*4,0,255);MA[k*4+1]=clamp(d*4,0,255);MA[k*4+2]=clamp(agua(X,Z)*.5+.5,0,1)*255;MA[k*4+3]=du*255;
   const ba=p?(p.z4[0]*1+p.z4[4]*.45+p.z4[1]*.28+p.z4[2]*.16+(.34)*(1-p.z4.reduce((a,b)=>a+b)) )*(1-du*.9):0;
   MB[k*4]=clamp(ba,0,1)*(p?1-ss(p.w+6,p.w+30,d):0)*255;MB[k*4+1]=clamp(Math.log(1+lin(hidro,i,j))*.17,0,1)*255;MB[k*4+2]=clamp(lin(K,i,j)/42,0,1)*255;MB[k*4+3]=pi*255}
  if(j%48===0)yield .82+j/G*.17}
 for(let j=0;j<=G;j++)for(let i=0;i<=G;i++)if((i&1)||(j&1)){const k=j*G1+i,a=NM[(j-(j&1))*G1*4+(i-(i&1))*4+2],b=NM[(j-(j&1))*G1*4+(i+(i&1))*4+2],c=NM[(j+(j&1))*G1*4+(i-(i&1))*4+2],d=NM[(j+(j&1))*G1*4+(i+(i&1))*4+2];NM[k*4+2]=(a+b+c+d)/4}
 yield 1};

/* ====================================================================
   3 · MALLAS: geometría indexada y compacta (20 bytes por vértice)
   ==================================================================== */
class Malla{
 constructor(rm=.05,d=1){this.p=[];this.n=[];this.c=[];this.i=[];this.rm=rm;this.d=d;this.cen=null;this.nv=0}   // d: detalle (1 completo, .5 medio, .25 lejano)
 v(p,n,c,m){this.p.push(p[0],p[1],p[2]);this.n.push(n[0],n[1],n[2]);this.c.push(clamp(c[0],0,1)*255,clamp(c[1],0,1)*255,clamp(c[2],0,1)*255,m);return this.nv++}
 rejilla(fn,nu,nv,col,m=0,s=1,cerr){nu=max(1,round(nu));nv=max(1,round(nv));const e=.002,b0=this.nv;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=fn(u,v),a=fn(u+e,v),b=fn(u-e,v),c=fn(u,v+e),d=fn(u,v-e);let n=cruz(a.map((k,t)=>k-b[t]),c.map((k,t)=>k-d[t]));const l=hypot(...n);n=l>1e-13?n.map(k=>k/l*s):[0,1,0];if(this.cen&&pto(n,p.map((k,t)=>k-this.cen[t]))<0)n=n.map(k=>-k);this.v(p,n,typeof col==='function'?col(u,v,p):col,m)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b0+j*(nu+1)+i;this.i.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}}
 tri(a,b,c,col,m){const n=nor(cruz(b.map((q,i)=>q-a[i]),c.map((q,i)=>q-a[i]))),k=this.nv;for(const p of[a,b,c])this.v(p,n,col,m);this.i.push(k,k+1,k+2)}
 quad(a,b,c,d,col,m){const n=nor(cruz(b.map((q,i)=>q-a[i]),c.map((q,i)=>q-a[i]))),k=this.nv;for(const p of[a,b,c,d])this.v(p,n,col,m);this.i.push(k,k+1,k+2,k,k+2,k+3)}
 // caja con cantos redondeados; tx,tz encogen la tapa y sz la desplaza
 caja(x,y,z,w,h,l,col,m=0,tx=1,tz=1,sz=0,f=p=>p){const H2=[w/2,h/2,l/2],r=min(this.rm,min(w,h,l)*.42),liso=this.d<.6||r<.004,I=H2.map(q=>q-(liso?0:r)),ds=liso?(a,k)=>[-H2[a],H2[a]][k]:(a,k)=>[-H2[a],-I[a],I[a],H2[a]][k],K=liso?2:4;
  const g=p=>{const t=(p[1]+H2[1])/h;return f([p[0]*mix(1,tx,t)+x,p[1]+H2[1]+y,p[2]*mix(1,tz,t)+sz*t+z])};
  const pt=(q,cara)=>{if(liso){const A=g(q),B=g(q.map((c,i)=>c+cara[i]*.01));return[A,nor(B.map((c,i)=>c-A[i]))]}const o=q.map((c,i)=>c-clamp(c,-I[i],I[i])),L=hypot(...o)||1,n=o.map(c=>c/L),p=q.map((c,i)=>clamp(c,-I[i],I[i])+n[i]*r),A=g(p),B=g(p.map((c,i)=>c+n[i]*.01));return[A,nor(B.map((c,i)=>c-A[i]))]};
  for(let a=0;a<3;a++)for(const s of[-1,1]){const b=(a+1)%3,c=(a+2)%3,k0=this.nv,ca=[0,0,0];ca[a]=s;for(let j=0;j<K;j++)for(let i=0;i<K;i++){const q=[0,0,0];q[a]=s*H2[a];q[b]=ds(b,i);q[c]=ds(c,j);const[A,n]=pt(q,ca);this.v(A,n,col,m)}for(let j=0;j<K-1;j++)for(let i=0;i<K-1;i++){const k=k0+j*K+i;this.i.push(k,k+1,k+K,k+1,k+K+1,k+K)}}}
 torno(pf,n,col,m=0,f=p=>p){n=max(5,round(n*(this.d<1?this.d*1.2:1)));const o=f([0,0,0]),bs=[[1,0,0],[0,1,0],[0,0,1]].map(e=>f(e).map((c,i)=>c-o[i])),sg=pto(cruz(bs[0],bs[1]),bs[2])<0?-1:1,ce=this.cen;this.cen=null;const Q=v=>{const t=clamp(v,0,1)*(pf.length-1),i=min(floor(t),pf.length-2);return[mix(pf[i][0],pf[i+1][0],t-i),mix(pf[i][1],pf[i+1][1],t-i)]};this.rejilla((u,v)=>{const[r,y]=Q(v),a=u*2*PI;return f([cos(a)*r,y,sin(a)*r])},n,pf.length-1,col,m,-sg);this.cen=ce}
 cil(r,r2,h,n,col,f,m=0){const b=min(r*.3,h*.25,.05);this.torno(this.d<.6?[[0,0],[r,0],[r2,h],[0,h]]:[[0,0],[r-b,0],[r-b*.3,b*.3],[r,b],[r2,h-b],[r2-b*.3,h-b*.3],[r2-b,h],[0,h]],n*2,col,m,f)}
 tubo(pts,rad,n,col,m=0,cost=0,am=0){const K=pts.length-1,cp=v=>{const t=clamp(v,0,1)*K,i=min(floor(t),K-1),k=t-i,g=j=>pts[clamp(j,0,K)];return[0,1,2].map(q=>.5*(2*g(i)[q]+(g(i+1)[q]-g(i-1)[q])*k+(2*g(i-1)[q]-5*g(i)[q]+4*g(i+1)[q]-g(i+2)[q])*k*k+(3*g(i)[q]-g(i-1)[q]-3*g(i+1)[q]+g(i+2)[q])*k**3))};
  const R=typeof rad==='function'?rad:()=>rad,q=this.d<1?max(.4,this.d):1,ce=this.cen;this.cen=null;this.rejilla((u,v)=>{const p=cp(v),q=cp(v+.01),o=cp(v-.01),T1=nor(q.map((c,i)=>c-o[i]+1e-6)),A=nor(cruz(T1,[.03,.02,1])),B=cruz(A,T1),a=u*2*PI,r=R(clamp(v,0,1))*(1+am*cos(a*cost));return p.map((c,i)=>c+(A[i]*cos(a)+B[i]*sin(a))*r)},max(4,n[0]*q),max(1,n[1]*q),col,m,-1);this.cen=ce}
 hojas(R,n,cx,cy,cz,rx,ry,rz,tam,cols,m=2,dentro=.55){for(let k=0;k<n;k++){const a=R()*2*PI,h=R()*1.25-.25,q=sqrt(max(0,1-h*h)),d=[cos(a)*q,h,sin(a)*q],r=mix(dentro,1,R()),p=[cx+d[0]*rx*r,cy+d[1]*ry*r,cz+d[2]*rz*r],t=nor([R()-.5,R()*.9+.1,R()-.5]),s=nor(cruz(t,d.map((c,i)=>c+(R()-.5)*.8+(i===1?.01:0)))),L=tam*(.6+R()*.8),W=L*.36,N=nor([d[0],d[1]+.5,d[2]]),c0=cols[floor(R()*cols.length)],sh=mix(.45,1.1,r*.6+max(0,d[1])*.4),c=c0.map(q=>q*sh),b=this.nv;
  this.v(p,N,c,m);this.v(p.map((c,i)=>c+t[i]*L*.5+s[i]*W),N,c,m);this.v(p.map((c,i)=>c+t[i]*L),N,c,m);this.v(p.map((c,i)=>c+t[i]*L*.5-s[i]*W),N,c,m);this.i.push(b,b+1,b+2,b,b+2,b+3)}}
 empaca(){const n=this.nv,b=new ArrayBuffer(n*20),f=new Float32Array(b),u=new Uint8Array(b),s=new Int8Array(b);for(let i=0;i<n;i++){f[i*5]=this.p[i*3];f[i*5+1]=this.p[i*3+1];f[i*5+2]=this.p[i*3+2];for(let k=0;k<3;k++)s[i*20+12+k]=round(clamp(this.n[i*3+k],-1,1)*127);for(let k=0;k<4;k++)u[i*20+16+k]=this.c[i*4+k]}
  return{b,ix:n<65536?new Uint16Array(this.i):new Uint32Array(this.i),nv:n}}}
const NEG=[.05,.05,.05],W3=[1,1,1];

/* ---------- jeep ----------
   Carrocería por paneles curvos con cantos redondeados y pasos de rueda recortados. d = nivel de detalle. */
const RX=.90,RZ=1.36,RY=.445;                                        // centro de las ruedas
const armaJeep=d=>{const J=new Malla(.035,d),V=new Malla(.01,d),fin=d>.9,med=d>.4,c=(...a)=>J.caja(...a),R=(q,f)=>{const o=J.rm;J.rm=q;f();J.rm=o},q=k=>max(1,round(k*d));
 const arcoR=(a,r)=>{const s=abs(sin(a)),k=abs(cos(a)),p=2.7;return r/pow(pow(s,p)+pow(k,p),1/p)};
 const ancho=(z,y)=>{const f=z>.4?mix(.832,.735,ss(.4,2.05,z)**.9):mix(.832,.80,ss(-.9,-2,z));return f-.045*((y-1.0)/.4)**2*(y>1?1.15:.55)};
 const techoL=z=>z>.40?mix(1.245,1.135,ss(.4,2.0,z)):1.262;            // línea de cintura y de capó
 const bajo=z=>{let y=.60;for(const zc of[RZ,-RZ]){const x=abs(z-zc);if(x<.60){let a=0,b=PI/2;for(let i=0;i<14;i++){const m=(a+b)/2;arcoR(m,.575)*cos(m)>x?a=m:b=m}y=max(y,.47+arcoR(a,.575)*sin(a))}}return y};
 // paneles laterales
 const panel=(s,z0,z1,nu,nv,op={})=>{const dens=(t,n)=>t;J.cen=[0,.9,(z0+z1)/2];const bd=[.0,.012,.03],mp=(t,L)=>{const e=.034/L;return t<.12?t/.12*e:t>.88?1-(1-t)/.12*e:mix(e,1-e,(t-.12)/.76)};
  J.rejilla((u,v)=>{const U=mp(u,z1-z0),z=mix(z0,z1,U),y0=op.y0??bajo(z),y1=op.y1??techoL(z),Vv=mp(v,y1-y0),y=mix(y0,y1,Vv),b=min((z-z0),(z1-z),(y-y0),(y1-y)),r=max(0,1-b/.028),hu=op.hu?op.hu(z,y):0;return[s*(ancho(z,y)+.012-.026*r*r+hu),y,z]},nu*d+6*d,nv*d+5*d,W3,10);J.cen=null};
 const faldon=(z,y)=>.012*exp(-(((y-.98)/.022)**2))*-1+.010*ss(.80,.72,y);   // pliegue y zócalo
 for(const s of[-1,1]){
  panel(s,-1.985,-.875,30,12,{hu:faldon});panel(s,-.86,.385,20,14,{hu:faldon});panel(s,.40,1.955,34,11);
  // aletines: perfil barrido sobre el arco
  for(const zc of[RZ,-RZ]){const pf=[[.70,.565],[.86,.562],[.985,.570],[1.028,.590],[1.032,.625],[.99,.655],[.88,.665],[.78,.668]];const a0=-.04,a1=PI+.04;J.cen=null;
   J.rejilla((u,v)=>{const a=mix(a0,a1,u),t=clamp(v,0,1)*(pf.length-1),i=min(floor(t),pf.length-2),x=mix(pf[i][0],pf[i+1][0],t-i),r=arcoR(a,mix(pf[i][1],pf[i+1][1],t-i));return[s*x,.47+sin(a)*r,zc+cos(a)*r]},26*d+4,med?7:3,NEG,11,-s);
   J.rejilla((u,v)=>{const a=mix(-.05,PI+.05,u),r=arcoR(a,.575);return[s*mix(.38,.80,v),.47+sin(a)*r,zc+cos(a)*r]},14*d+3,1,NEG,20,s);       // paso de rueda
   if(fin)for(let k=0;k<7;k++){const a=.25+k*(PI-.5)/6,r=arcoR(a,.628);J.cil(.010,.009,.012,5,NEG,([x,y,z])=>[s*(1.026+y),.47+sin(a)*r+x,zc+cos(a)*r+z],12)}}
  // estribo
  J.tubo([[s*.86,.60,.72],[s*.98,.53,.52],[s*.995,.52,0],[s*.98,.53,-.52],[s*.86,.60,-.72]],.042,[10,16],NEG,12);if(med)for(const z of[-.4,0,.4])J.tubo([[s*.70,.58,z],[s*.97,.53,z]],.024,[6,2],NEG,12);
  if(med){R(.012,()=>{c(s*.862,1.065,-.68,.030,.034,.17,NEG,11);c(s*.858,.745,-.235,.018,.055,1.16,NEG,11)});
   if(fin){R(.010,()=>{for(const y of[.86,1.15])c(s*.850,y,.395,.030,.075,.085,NEG,11);c(s*.826,1.03,-1.80,.014,.155,.155,NEG,11);c(s*.80,1.075,1.02,.020,.07,.24,NEG,11);for(let i=0;i<3;i++)c(s*.813,1.09,.95+i*.07,.012,.04,.035,[.4,.4,.4],12)});J.tubo([[s*.875,1.055,-.76],[s*.892,1.08,-.72],[s*.892,1.08,-.62],[s*.875,1.09,-.58]],.011,[6,6],NEG,12)}}
  // retrovisor
  J.tubo([[s*.80,1.29,.30],[s*.90,1.33,.31],[s*.96,1.36,.30]],.018,[6,4],NEG,11);R(.045,()=>c(s*1.03,1.29,.30,.19,.165,.085,NEG,11,.94,.9));if(med)c(s*1.03,1.305,.255,.155,.13,.006,[.75,.78,.8],21);
  // faros
  const F=([x,y,z])=>[s*.55+x,1.02+z,1.905+y];J.torno([[.0,.02],[.10,.02],[.128,.055],[.142,.085],[.150,.075],[.152,.0]],26,NEG,11,F);J.cil(.116,.108,.045,13,[1,.95,.84],([x,y,z])=>[s*.55+x,1.02+z,1.925+y],16);if(fin)J.torno([[.118,.07],[.126,.082],[.134,.07]],28,W3,21,F);
  R(.016,()=>{c(s*.55,.815,1.945,.17,.055,.03,[1,.42,.06],18);c(s*.735,1.02,-1.965,.115,.30,.055,NEG,11);c(s*.735,1.17,-1.990,.085,.115,.03,W3,15);c(s*.735,1.055,-1.990,.085,.085,.03,W3,15)});
  // pilares y marcos de ventana
  const T4=(p,r,m=10)=>J.tubo(p,r,[8,8],W3,m);T4([[s*.775,1.25,.44],[s*.755,1.55,.30],[s*.715,1.90,.13],[s*.69,1.985,.02]],v=>mix(.046,.040,v));T4([[s*.785,1.25,-.80],[s*.765,1.6,-.80],[s*.715,1.99,-.80]],.040);T4([[s*.785,1.25,-1.93],[s*.765,1.6,-1.92],[s*.715,1.97,-1.87]],.048);
  T4([[s*.715,1.985,.06],[s*.725,2.0,-.5],[s*.725,2.0,-1.3],[s*.71,1.98,-1.88]],.036);if(med)J.tubo([[s*.793,1.268,.40],[s*.798,1.272,-.3],[s*.795,1.272,-1.2],[s*.785,1.268,-1.92]],.017,[6,8],NEG,11);
  V.cen=[0,1.6,-.8];const vent=(z0,z1,z0b,z1b)=>V.rejilla((u,v)=>[s*mix(.782,.722,v+.10*sin(clamp(v,0,1)*PI)*0),mix(1.27,1.965,v),mix(mix(z0,z0b,v),mix(z1,z1b,v),u)],1,3,W3,13);vent(.40,-.77,.10,-.77);vent(-.84,-1.88,-.84,-1.83);
  // butacas
  if(med)R(.06,()=>{c(s*.36,.92,-.42,.50,.17,.54,[.10,.085,.075],17);c(s*.36,1.03,-.70,.48,.68,.16,[.10,.085,.075],17,.86,1,-.10);c(s*.36,1.66,-.82,.26,.18,.11,[.10,.085,.075],17);if(fin)for(const e of[-1,1]){c(s*.36+e*.225,1.0,-.42,.075,.13,.48,[.22,.05,.03],17);c(s*.36+e*.215,1.12,-.655,.075,.48,.16,[.22,.05,.03],17,1,1,-.07)}});
  if(med)J.tubo([[s*.66,.95,-.92],[s*.67,1.5,-.93],[s*.62,1.86,-.93],[s*.45,1.92,-.93],[0,1.92,-.93]],.026,[8,12],[.12,.12,.12],18);   // jaula
  if(med)J.tubo([[s*.66,1.80,-.93],[s*.66,1.5,-1.4],[s*.66,1.05,-1.80]],.024,[7,5],[.12,.12,.12],18);
  J.tubo([[s*.62,.58,2.10],[s*.62,.60,2.24],[s*.62,.68,2.25],[s*.62,.70,2.14]],.020,[8,8],[.75,.09,.04],18);
  R(.02,()=>{c(s*.43,.50,0,.095,.13,3.75,NEG,20)});                                                                                          // largueros
 }
 // capó con nervadura central
 J.cen=[0,.7,1.1];const capo=(x,z)=>{const t=clamp(x/(ancho(z,techoL(z))-.004),-1,1),yh=mix(1.355,1.245,ss(.40,1.96,z)**1.15),yb=techoL(z)+.004;const fr=ss(1.80,1.985,z);let y=mix(yb,yh,pow(1-pow(abs(t),3.2),.62));y+=.030*(1-ss(.30,.40,abs(x)))*ss(.44,.56,z)*(1-ss(1.55,1.85,z));y-=.030*exp(-(((abs(x)-.50)/.022)**2))*.35;return y-fr*fr*.075};
 J.rejilla((u,v)=>{const z=mix(.405,1.975,v),w=ancho(z,techoL(z))-.004,uu=u*2-1,x=w*(abs(uu)<1?uu:sign1(uu));return[x,capo(x,z),z]},med?44*d:8,med?26*d:4,W3,10);J.cen=null;
 if(med){R(.010,()=>{for(const s of[-1,1])for(let i=0;i<(fin?6:3);i++)c(s*.185,capo(.185,.72+i*.065)-.006,.72+i*.065,.17,.014,.030,NEG,11)});if(fin)for(const s of[-1,1])R(.012,()=>{c(s*.64,capo(.64,1.70)-.01,1.70,.035,.045,.11,NEG,11)});
  J.tubo([[-.76,1.275,.43],[-.3,1.335,.445],[.3,1.335,.445],[.76,1.275,.43]],.034,[7,10],NEG,11);if(fin)for(const s of[-.45,.15])J.tubo([[s,1.345,.455],[s+.16,1.385,.425],[s+.36,1.45,.385]],.010,[5,6],NEG,11)}
 // frontal: marco pintado, parrilla horizontal y parachoques de acero
 R(.030,()=>{c(0,1.085,1.925,1.40,.085,.085,W3,10,.985);c(0,.715,1.925,1.38,.075,.085,W3,10);for(const s of[-1,1])c(s*.695,.74,1.915,.075,.38,.095,W3,10);c(0,.74,1.885,1.36,.37,.03,NEG,11)});
 if(med)R(.012,()=>{for(let i=0;i<(fin?5:3);i++)c(0,.80+i*(fin?.062:.10),1.925,.76,.020,.045,NEG,11);for(const x of[-.385,.385])c(x,.775,1.925,.022,.32,.055,NEG,11);c(0,.915,1.952,.24,.052,.012,[.75,.75,.75],21)});
 R(.045,()=>{c(0,.505,2.085,1.30,.225,.20,NEG,12,.97,.85);for(const s of[-1,1])c(s*.78,.545,2.03,.36,.175,.20,NEG,12,.90,.8,-.03);c(0,.40,1.98,.95,.13,.26,[.5,.5,.5],21,.9,.6,.10)});
 J.tubo([[-.60,.71,2.10],[-.56,.90,2.15],[-.42,1.055,2.13],[0,1.07,2.13],[.42,1.055,2.13],[.56,.90,2.15],[.60,.71,2.10]],.030,[10,26],NEG,12);
 if(med){J.cil(.062,.062,.36,9,[.5,.5,.5],([x,y,z])=>[-.18+y,.775+x,2.10+z],12);R(.02,()=>{for(const s of[-1,1])c(s*.235,.70,2.10,.10,.16,.17,NEG,20)});for(const s of[-1,1])J.cil(.052,.048,.03,9,[1,.9,.7],([x,y,z])=>[s*.80+x,.635+z,2.125+y],16)}
 // cabina: techo, tablero, volante, marco
 J.cen=[0,1.3,-.8];J.rejilla((u,v)=>{const x=(u*2-1),z=mix(.085,-1.93,v),e=pow(abs(x),6),f=pow(abs(v*2-1),10);return[x*.745,2.045-.055*e-.05*f+.007*(fin?ss(-.2,.6,cos(x*.745*21))*(1-ss(.50,.60,abs(x*.745)))*(1-ss(.80,.92,abs(v*2-1))):0),z]},med?52*d:6,med?20*d:3,W3,10);J.cen=[0,3,-.8];J.rejilla((u,v)=>[(u*2-1)*.70,1.975-.03*pow(abs(u*2-1),4),mix(.03,-1.88,v)],4,2,[.05,.047,.045],17);J.cen=null;
 c(0,1.935,.055,1.38,.055,.09,W3,10);c(0,1.935,-1.875,1.40,.06,.08,W3,10);
 R(.01,()=>c(0,1.02,.425,1.44,.325,.02,NEG,11,.90));R(.05,()=>{c(0,1.195,.27,1.50,.06,.40,[.04,.04,.042],17);c(0,.98,.24,1.46,.30,.30,[.04,.04,.042],17,.98,.6,.05);if(med){c(.36,1.24,.20,.34,.10,.16,NEG,11,.9,.7);c(0,.78,-.35,.22,.26,.9,[.045,.045,.045],17)}});
 if(med){J.tubo(Array.from({length:13},(_,i)=>[.36+cos(i/12*2*PI)*.175,1.27+sin(i/12*2*PI)*.165,-.03-sin(i/12*2*PI)*.075]),.0155,[7,30],NEG,17);for(const a of[.1,PI-.1,-PI/2])J.tubo([[.36,1.27,-.01],[.36+cos(a)*.17,1.27+sin(a)*.16,-.03-sin(a)*.07]],.012,[5,2],[.6,.6,.6],21);if(fin){J.cil(.040,.036,.02,9,[.7,.08,.04],([x,y,z])=>[.36+x,1.27+z,-.045+y],18);J.tubo([[.02,1.02,-.16],[.03,1.14,-.17],[.03,1.20,-.18]],.011,[5,4],[.6,.6,.6],21);J.torno([[0,.05],[.022,.045],[.028,.02],[.0,0]],10,NEG,11,([x,y,z])=>[.03+x,1.195+y,-.18+z])}}
 // piloto
 R(.085,()=>c(.36,1.03,-.54,.40,.52,.25,[.10,.11,.14],17,.88,1,-.06));for(const s of[-1,1])J.tubo([[.36+s*.20,1.47,-.60],[.36+s*.27,1.26,-.42],[.36+s*.16,1.30,-.06]],v=>mix(.062,.042,v),[8,8],[.10,.11,.14],17);
 J.cen=[.36,1.72,-.58];J.rejilla((u,v)=>{const a=u*2*PI,b=v*PI,r=1+.10*max(0,sin(a))*sin(b);return[.36+sin(b)*cos(a)*.138,1.72-cos(b)*.155,-.60+sin(b)*sin(a)*.158*r]},18*d+4,13*d+3,(u,v,p)=>abs(p[0]-.36)<.035?[.75,.08,.04]:[.90,.89,.86],18);J.cen=null;R(.03,()=>c(.36,1.68,-.455,.215,.10,.06,[.015,.015,.02],18));
 // trasera
 R(.035,()=>{c(0,.66,-1.965,1.42,.585,.055,W3,10,.985)});if(med)R(.012,()=>{c(.56,1.02,-2.0,.12,.04,.03,NEG,11);c(0,.700,-2.015,.42,.125,.014,[.93,.92,.86],19);for(const y of[.80,1.10])c(-.64,y,-2.0,.14,.055,.035,NEG,11)});
 R(.045,()=>{c(0,.485,-2.06,1.36,.18,.16,NEG,12);for(const s of[-1,1])c(s*.76,.52,-2.02,.28,.15,.15,NEG,12,.9)});J.cil(.11,.09,.13,9,NEG,([x,y,z])=>[x,1.12+z,-1.98-y],20);
 // mecánica visible por debajo
 if(med){R(.05,()=>{c(0,.46,.95,.42,.36,.62,NEG,20);c(0,.44,.22,.30,.26,.80,NEG,20);c(.24,.42,-.72,.40,.22,.62,NEG,20)});J.tubo([[-.28,.44,.9],[-.30,.40,.1],[-.30,.42,-.9],[-.52,.52,-1.45],[-.56,.50,-2.14]],.032,[8,20],[.4,.4,.4],12);J.cil(.085,.085,.42,9,[.4,.4,.4],([x,y,z])=>[-.30+x,.42+z,-.75+y],12);for(const z of[-1.7,-.5,.6,1.75])c(0,.50,z,.88,.09,.10,NEG,20)}
 // portaequipaje, barra LED, snorkel y antena
 if(med){for(const s of[-1,1]){J.tubo([[s*.60,2.10,-.05],[s*.61,2.115,-.9],[s*.60,2.10,-1.78]],.019,[7,8],NEG,12);for(const z of[-.25,-.95,-1.6])J.tubo([[s*.60,2.03,z],[s*.60,2.10,z]],.016,[5,1],NEG,12)}for(const z of(fin?[-.08,-.45,-.80,-1.15,-1.5,-1.76]:[-.08,-.9,-1.76]))J.tubo([[-.60,2.10,z],[0,2.108,z],[.60,2.10,z]],.014,[6,4],NEG,12);
  R(.02,()=>{c(0,2.075,.10,1.06,.085,.075,NEG,11);c(0,2.088,.140,.98,.058,.012,[1,.96,.86],16)});if(fin)for(let i=0;i<7;i++)c(-.42+i*.14,2.082,.148,.010,.07,.008,NEG,11);
  J.tubo([[.80,1.16,.86],[.855,1.22,.62],[.83,1.34,.45],[.775,1.80,.22],[.765,2.02,.16],[.765,2.10,.17]],v=>mix(.040,.036,v),[9,18],NEG,11);R(.02,()=>c(.765,2.09,.19,.10,.10,.13,NEG,11));
  J.tubo([[-.72,1.28,.60],[-.73,1.8,.52],[-.74,2.45,.36]],v=>mix(.006,.0025,v),[4,5],NEG,11);
  if(fin)R(.025,()=>{c(.36,2.115,-1.42,.36,.30,.17,[.30,.05,.03],18);c(-.18,2.115,-1.35,.62,.19,.46,[.05,.055,.05],17)})}
 // cristales
 V.cen=[0,1.4,-.8];V.rejilla((u,v)=>{const x=(u*2-1)*mix(.735,.675,v);return[x,mix(1.30,1.955,v),mix(.415,.095,v)+.020*(1-(u*2-1)**2)]},med?8:2,3,W3,13);V.rejilla((u,v)=>[(u*2-1)*mix(.74,.68,v),mix(1.27,1.955,v),mix(-1.945,-1.90,v)],2,2,W3,13);V.cen=null;
 return[J,V]};
const sign1=x=>x<0?-1:1;
const armaRueda=d=>{const K=new Malla(.015,d),fin=d>.9,med=d>.4;
 K.torno(med?[[.24,-.13],[.27,-.165],[.34,-.18],[.415,-.170],[.440,-.12],[.446,0],[.440,.12],[.415,.170],[.34,.18],[.27,.165],[.24,.13],[.24,-.13]]:[[.24,-.14],[.34,-.18],[.43,-.15],[.445,0],[.43,.15],[.34,.18],[.24,.14]],fin?44:30,W3,14,([x,y,z])=>[y,x,z]);
 for(const s of[-1,1]){K.torno(med?[[0,.100],[.040,.104],[.052,.085],[.085,.060],[.165,.045],[.205,.075],[.222,.125],[.246,.142],[.252,.125],[.250,.02]]:[[0,.09],[.18,.05],[.25,.13],[.25,.02]],fin?32:20,W3,21,([x,y,z])=>[s*y,s*x,z]);
  if(med)for(let i=0;i<(fin?8:6);i++){const a=i/(fin?8:6)*2*PI,g=([x,y,z])=>[x,y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)];K.caja(s*.078,.055,0,.036,.155,.044,NEG,12,1,1.35,0,g);if(fin){K.cil(.0085,.0085,.012,5,W3,([x,y,z])=>g([s*(.105+y),.045+x*0+.0,0].map((v,k)=>k===1?.030+x:k===2?z+.0:v)),12);const b=a+.2;K.cil(.007,.006,.010,5,W3,([x,y,z])=>[s*(.140+y),cos(b)*.234+x,sin(b)*.234+z],12)}}}
 if(med)for(let i=0;i<(fin?26:16);i++)for(const s of[-1,1]){const M=fin?26:16,a=(i+(s>0?.5:0))/M*2*PI,g=([x,y,z])=>[x,y*cos(a)-z*sin(a),y*sin(a)+z*cos(a)],e=K.d;K.d=fin?1:.5;K.rm=.007;K.caja(s*.138,.415,0,.088,.050,fin?.062:.09,W3,14,.90,.80,0,g);if(fin){K.caja(s*.052,.430,.026,.076,.032,.056,W3,14,.92,.82,0,([x,y,z])=>g([x,y,z+x*.35*s]));K.caja(s*.176,.365,.0,.018,.070,.045,W3,14,.8,.8,0,g)}K.d=e}
 return K};
// eje rígido con diferencial, disco, barra de dirección; y resorte con amortiguador de altura 1
const armaEje=()=>{const m=new Malla(.02,1);m.tubo([[-.74,0,0],[-.3,0,0],[.3,0,0],[.74,0,0]],.046,[10,6],NEG,20);m.torno([[0,-.13],[.08,-.12],[.13,-.06],[.14,0],[.13,.06],[.07,.13],[0,.14]],18,NEG,20,([x,y,z])=>[.14+x,z,y]);for(const s of[-1,1]){m.cil(.155,.155,.022,13,W3,([x,y,z])=>[s*(.68+y),x,z],12);m.caja(s*.66,-.02,.13,.075,.12,.09,[.6,.07,.04],18);m.caja(s*.55,.03,0,.13,.05,.14,NEG,20)}m.tubo([[-.62,-.05,.17],[.62,-.05,.17]],.016,[7,3],NEG,12);m.tubo([[.14,.02,-.1],[.10,.10,-.5]],.032,[7,3],NEG,20);return m};
const armaResorte=()=>{const m=new Malla(.01,1),P2=[];for(let i=0;i<=54;i++){const a=i/54*2*PI*5;P2.push([cos(a)*.068,.04+i/54*.92,sin(a)*.068])}m.tubo(P2,.0115,[6,96],[.80,.09,.04],18);m.cil(.026,.026,.55,8,[.85,.62,.08],([x,y,z])=>[x+.10,y,z],18);m.cil(.012,.012,.50,6,W3,([x,y,z])=>[x+.10,.5+y,z],21);return m};

/* ---------- objetos del desierto ---------- */
const creaTipos=function*(){const T=[],add=(n,cer,med,lod,al,op={})=>T.push({n,cer,med,lod,al,...op,L:cer.map(()=>[])}),M=(f,d=1,rm=.1)=>{const m=new Malla(rm,d);f(m);return m};
 const roca=(k,n,pl2=1,al=.72)=>M(m=>{const Q=canal(300+k),pl=Array.from({length:13},()=>{const a=Q()*2*PI,h=Q()*1.7-.7,q=sqrt(max(0,1-h*h));return[cos(a)*q,h,sin(a)*q,.58+Q()*.34]}),o=k*17;
  const F=d=>{let r=1+.30*(n3(d[0]*1.4+o,d[1]*1.4,d[2]*1.4)-.5);for(const p of pl){const c=d[0]*p[0]+d[1]*p[1]+d[2]*p[2];if(c>.1)r=min(r,p[3]/c)}r+=.10*(n3(d[0]*4+o,d[1]*4,d[2]*4)-.5);const y=d[1]*r*al+al*.55,e=pl2*.045*(noise(y*7+o,3)-.5)*2;return[d[0]*(r+e)*1.05,y,d[2]*(r+e)*.9]};
  for(let a=0;a<3;a++)for(const s of[-1,1])m.rejilla((u,v)=>{const q=[0,0,0];q[a]=s;q[(a+1)%3]=u*2-1;q[(a+2)%3]=v*2-1;return F(nor(q))},n,n,(u,v,p)=>{const w=.82+.3*n3(p[0]*2+o,p[1]*2,p[2]*2);return[w,w,w]},0,s)});
 // torre de sal y arcilla, como las que deja la erosión en el Valle de la Luna
 const torre=(k,nu,nv)=>M(m=>{const o=k*23;m.rejilla((u,v)=>{const a=u*2*PI,t=v,h=t*5.6,cu=1-ss(.90,1.02,t),w=.62+.62*pow(1-t,2.2)+.40*exp(-(((t-.80)/.13)**2))+.10*sin(t*21+o)+.16*(noise(h*2.1+o,2)-.5),r=w*cu*(1+.42*(n3(cos(a)*1.3+o,h*.55,sin(a)*1.3)-.5)+.20*(n3(cos(a)*3.4+o,h*2.4,sin(a)*3.4)-.5));return[cos(a)*r+t*t*.5*sin(o),h-.5,sin(a)*r*.85]},nu,nv,(u,v,p)=>{const w=.86+.25*n3(p[0]*2+o,p[1]*2,p[2]*2);return[w,w,w]},0,-1)});
 yield;add('roca',[0,1,2,3].map(k=>roca(k,8)),[0,1,2,3].map(k=>roca(k,3)),46,620,{som:1});yield;
 add('laja',[6,7].map(k=>roca(k,8,2,.34)),[6,7].map(k=>roca(k,3,2,.34)),46,520,{som:1});
 add('torre',[0,1,2].map(k=>torre(k,34,48)),[0,1,2].map(k=>torre(k,12,16)),110,1200,{som:1,m:6});yield;
 add('piedra',[4,5].map(k=>roca(k,3)),[4,5].map(k=>roca(k,2)),18,90,{amb:1});
 const paja=(k,n,sg)=>M(m=>{const Q=canal(500+k);for(let i=0;i<n;i++){const a=Q()*2*PI,r=sqrt(Q())*.13,L=.36+Q()*.34,inc=.15+Q()*.6,w=(n>14?.012:.036)*(.7+Q()*.6),d=[cos(a),sin(a)],P4=t=>[d[0]*(r+inc*L*t*t*1.2),-.03+L*t*(1-.24*t*t),d[1]*(r+inc*L*t*t*1.2)],N=nor([d[0]*.6,.9,d[1]*.6]),b=m.nv;
   for(let j=0;j<=sg;j++){const t=j/sg,p=P4(t),z=w*(1-t*.92),g=mix(.42,1.12,t)*(.85+(i%5)*.07);for(const s of[-1,1])m.v([p[0]-d[1]*z*s,p[1],p[2]+d[0]*z*s],N,[g,g*.97,g*.9],2)}for(let j=0;j<sg;j++){const q=b+j*2;m.i.push(q,q+1,q+2,q+1,q+3,q+2)}}});
 add('paja',[0,1,2].map(k=>paja(k,40,3)),[0,1,2].map(k=>paja(k,12,2)),20,150,{veg:1});yield;
 const mata=(k,n,t)=>M(m=>{const Q=canal(600+k);if(n>100)for(let i=0;i<8;i++){const a=i*.8+Q(),r=.3+Q()*.22;m.tubo([[0,-.05,0],[cos(a)*r*.4,.2,sin(a)*r*.4],[cos(a)*r,.42+Q()*.2,sin(a)*r]],v=>mix(.016,.005,v),[4,3],[.32,.22,.15],2)}for(let j=0;j<4;j++){const a=Q()*6.3,r=j?.24:0;m.hojas(Q,n/4|0,cos(a)*r,.24+Q()*.08,sin(a)*r,.36,.34,.36,t,[[1,1,1],[.86,.92,.8],[1.1,1.04,.86]],2,.45)}});
 add('mata',[0,1].map(k=>mata(k,760,.050)),[0,1].map(k=>mata(k,120,.135)),28,240,{veg:1,som:1});yield;
 const cola=(k,n,al)=>M(m=>{const Q=canal(550+k);for(let i=0;i<n;i++){const pl=i<(al?9:5),a=Q()*2*PI,L=pl?1.9+Q()*.6:.8+Q()*.75,inc=pl?.10+Q()*.18:.3+Q()*.5,r=Q()*.16,w=(pl?.010:al?.016:.034),d=[cos(a),sin(a)],P4=t=>[d[0]*(r+inc*L*t*t),L*t*(1-(pl?.03:.36)*t*t),d[1]*(r+inc*L*t*t)],N=nor([d[0]*.6,.8,d[1]*.6]),sg=al?4:2,b=m.nv;
   for(let j=0;j<=sg;j++){const t=j/sg,p=P4(t),z=w*(1-t*.85),k=mix(.40,1.05,t),c=pl?[.62*k,.52*k,.30*k]:[.38*k,.42*k,.17*k];for(const s of[-1,1])m.v([p[0]-d[1]*z*s,p[1],p[2]+d[0]*z*s],N,c,2)}for(let j=0;j<sg;j++){const q=b+j*2;m.i.push(q,q+1,q+2,q+1,q+3,q+2)}
   if(pl)m.tubo([P4(.80),P4(.88),P4(.95),P4(1.03)].map((q,j)=>[q[0]+d[0]*j*.02,q[1],q[2]+d[1]*j*.02]),v=>.012+.052*sin(PI*min(1,v*.92+.08))**.8,al?[7,6]:[4,3],(u,v)=>{const k=.72+.30*v+.12*sin(u*19+v*31);return[.90*k,.80*k,.62*k]},2)}});
 add('cola',[0,1].map(k=>cola(k,60,1)),[0,1].map(k=>cola(k,20,0)),32,260,{veg:1,som:1});
 const arbol=(k,n,t)=>M(m=>{const Q=canal(700+k),cz=[.33,.24,.17],pt=[];m.tubo([[0,-.4,0],[.15,.7,.05],[-.12,1.4,.1],[.05,2.0,0]],v=>mix(.22,.12,v),n>400?[9,8]:[5,3],cz,2);
  for(let i=0;i<7;i++){const a=i*.9+Q()*.6,r=1.1+Q()*1.2,h=2.5+Q()*1.2;m.tubo([[.03,1.3+Q()*.5,.03],[cos(a)*r*.45,2.0+Q()*.3,sin(a)*r*.45],[cos(a)*r,h,sin(a)*r]],v=>mix(.09,.022,v),n>400?[6,6]:[3,2],cz,2);pt.push([cos(a)*r,h+.1,sin(a)*r])}
  for(const p of pt)m.hojas(Q,n/7|0,p[0],p[1],p[2],1.05,.55,1.05,t,[[.30,.33,.16],[.36,.38,.20],[.24,.28,.13],[.42,.40,.22]],2,.3)});
 add('arbol',[0,1].map(k=>arbol(k,1500,.16)),[0,1].map(k=>arbol(k,260,.44)),60,520,{som:1,m:5});yield;
 // cardón (Trichocereus atacamensis): solo en las laderas altas
 const cardon=(k,al)=>M(m=>{const rib=al?11:0,n=al?[24,16]:[7,5],H1=3.2+k*.7,c=(u,v)=>{const r=al?.5+.5*cos(u*2*PI*rib):.55,g=mix(.70,1.12,r);return[.27*g+(v>.86?.10:0),.31*g,.15*g]},rad=(b,cap)=>v=>b*(v<.08?mix(.86,1,v/.08):1)*(v>1-cap?sqrt(max(.0004,1-((v-1+cap)/cap)**2)):1);
  m.tubo([[0,-.3,0],[.03,H1*.33,.02],[-.02,H1*.66,0],[.04,H1,.03]],rad(.24,.08),n,c,2,rib,.08);if(k)for(let i=0;i<k;i++){const a=1+i*2.6,q=[cos(a),sin(a)],h=1.0+i*.4,P3=(r,y)=>[q[0]*r,y,q[1]*r];m.tubo([P3(.1,h),P3(.42,h+.12),P3(.55,h+.5),P3(.56,h+1.5)],rad(.17,.12),n,c,2,rib,.08)}});
 add('cardon',[0,1,2].map(k=>cardon(k,1)),[0,1,2].map(k=>cardon(k,0)),50,460,{som:1});yield;
 // equipamiento de competición
 const goma=n=>M(m=>m.torno([[.30,.05],[.40,.0],[.55,.0],[.62,.06],[.645,.12],[.62,.19],[.645,.26],[.62,.33],[.55,.39],[.40,.39],[.30,.34],[.27,.2],[.30,.05]],n,W3,5));
 add('goma',[goma(28)],[goma(12)],35,420,{som:1});
 const estaca=d=>M(m=>{m.caja(0,-.3,0,.055,1.55,.055,W3,4);m.caja(0,.80,0,.062,.30,.062,W3,7)},d,.012);add('estaca',[estaca(1)],[estaca(.4)],30,260,{som:1});
 const cinta=()=>M(m=>{for(let i=0;i<8;i++){const y=t=>1.05-.10*4*t*(1-t),a=i/8,b=(i+1)/8;m.quad([0,y(a)-.035,a],[0,y(a)+.035,a],[0,y(b)+.035,b],[0,y(b)-.035,b],i%2?[.9,.88,.82]:[.75,.10,.05],3)}},1);add('cinta',[cinta()],[cinta()],1,150,{amb:1});
 const bandera=d=>M(m=>{m.tubo([[0,-.4,0],[0,2.4,0],[.04,4.4,0],[.22,5.1,0]],v=>mix(.035,.014,v),d<1?[5,4]:[8,8],W3,8);const n=d<1?[4,8]:[8,18];m.rejilla((u,v)=>{const y=mix(1.1,5.0,v),b=y>4.4?.04+.18*((y-4.4)/.6)**2:0;return[b+.02+u*mix(.72,.95,sin(v*PI*.5))*(1-.55*max(0,v-.82)/.18),y,0]},n[0],n[1],W3,9)},d);add('bandera',[bandera(1)],[bandera(.5)],50,520,{som:1});
 const carpa=d=>M(m=>{m.rm=.03;for(const x of[-2.4,2.4])for(const z of[-2.4,2.4])m.caja(x,-.6,z,.07,3.1,.07,W3,8);m.cen=[0,1.5,0];for(let k=0;k<4;k++){const a=k*PI/2;m.rejilla((u,v)=>{const x=(u*2-1)*2.55*(1-v),r=2.55*(1-v),y=2.45+1.15*v-.22*sin(v*PI);return[x*cos(a)+r*sin(a),y,-x*sin(a)+r*cos(a)]},d<1?2:8,d<1?2:7,W3,3);m.rejilla((u,v)=>{const x=(u*2-1)*2.55;return[x*cos(a)+2.55*sin(a),mix(2.12,2.46,v),-x*sin(a)+2.55*cos(a)]},4,1,W3,3)}m.cen=null;m.caja(0,.0,-1.7,3.6,.8,.7,[.25,.25,.27],7);if(d===1)for(let i=0;i<3;i++)m.caja(-1.2+i*1.2,.8,-1.7,.5,.4,.45,[[.6,.1,.05],[.1,.1,.1],[.5,.5,.45]][i],7)},d);add('carpa',[carpa(1)],[carpa(.4)],70,620,{som:1,m:5});yield;
 const foco2=d=>M(m=>{m.rm=.02;for(const s of[-1,1]){m.tubo([[s*.7,-.4,s*.5],[0,2,0]],.03,[5,2],W3,8);m.tubo([[s*.7,-.4,-s*.5],[0,2,0]],.03,[5,2],W3,8)}m.tubo([[0,1.6,0],[0,6.4,0]],.05,[7,3],W3,8);m.caja(0,6.2,0,2.2,.09,.09,W3,8);for(const x of[-.85,-.28,.28,.85])for(const y of[6.30,5.72]){m.caja(x,y,.06,.46,.42,.13,[.06,.06,.06],7);m.caja(x,y+.04,.13,.38,.34,.012,[1,.90,.72],6)}},d);add('foco',[foco2(1)],[foco2(.4)],70,900,{som:1,m:5});
 const gente=(k,d)=>M(m=>{m.rm=.07;const C1=[[.65,.10,.06],[.08,.35,.38],[.80,.55,.12],[.16,.17,.20],[.72,.70,.64]][k%5],C2=[[.10,.11,.16],[.20,.16,.12]][k%2],pi=[.46,.29,.20];for(const s of[-1,1]){m.tubo([[s*.10,0,.02],[s*.10,.45,.03],[s*.085,.88,0]],v=>mix(.06,.085,v),d<1?[5,2]:[8,6],C2,3);m.caja(s*.10,-.03,.05,.10,.09,.25,[.06,.05,.05],5);const al=(k+s)%3===0;m.tubo(al?[[s*.21,1.38,0],[s*.33,1.62,.08],[s*.26,1.92,.10]]:[[s*.21,1.38,0],[s*.28,1.12,.05],[s*.18,1.02,.22]],v=>mix(.058,.038,v),d<1?[5,2]:[7,6],C1,3)}m.caja(0,.84,0,.38,.60,.23,C1,3,1.08,1);m.cen=[0,1.62,0];m.rejilla((u,v)=>{const a=u*2*PI,b=v*PI;return[sin(b)*cos(a)*.098,1.62-cos(b)*.128,sin(b)*sin(a)*.112]},d<1?6:12,d<1?5:9,(u,v)=>v>.60?[.10,.07,.05]:pi,3);m.cen=null;m.torno([[.10,1.70],[.17,1.695],[.105,1.72],[.09,1.79],[0,1.81]],12,C1,3)},d);add('gente',[0,1,2,3,4].map(k=>gente(k,1)),[0,1,2,3,4].map(k=>gente(k,.5)),32,260,{som:1});
 return T};
// pórtico de salida y meta: celosía de aluminio
const armaPortico=()=>{const m=new Malla(.02,1),A=P[0].w+2.4,tb=(a,b,r=.035)=>m.tubo([a,b],r,[7,1],W3,8);
 const torre=(x)=>{for(const u of[-.32,.32])for(const v of[-.32,.32])tb([x+u,-1.2,v],[x+u,7.4,v],.042);for(let y=0;y<9;y++){const h=-.6+y*.9,s=y%2?1:-1;for(const v of[-.32,.32]){tb([x-.32*s,h,v],[x+.32*s,h+.9>7.4?7.4:h+.9,v],.02);tb([x-.32,h,v],[x+.32,h,v],.02)}for(const u of[-.32,.32]){tb([x+u,h,-.32*s],[x+u,h+.9>7.4?7.4:h+.9,.32*s],.02);tb([x+u,h,-.32],[x+u,h,.32],.02)}}m.caja(x,-.9,0,1.7,1.25,1.7,[.24,.24,.25],7,.94,.94)};torre(-A);torre(A);
 for(const y of[6.75,7.4])for(const v of[-.32,.32])tb([-A-.32,y,v],[A+.32,y,v],.042);const n=26;for(let i=0;i<n;i++){const a=mix(-A,A,i/n),b=mix(-A,A,(i+1)/n),s=i%2;for(const v of[-.32,.32])tb([a,s?6.75:7.4,v],[b,s?7.4:6.75,v],.018);tb([a,7.4,s?-.32:.32],[b,7.4,s?.32:-.32],.018)}
 for(let i=0;i<8;i++){const x=mix(-A+1.6,A-1.6,i/7);m.caja(x,7.52,-.20,.55,.40,.22,[.05,.05,.05],7);m.caja(x,7.555,-.325,.46,.32,.012,[1,.88,.66],6)}
 // semáforo de largada
 m.caja(0,3.75,-.42,3.5,.62,.22,[.03,.03,.03],7);for(let i=0;i<5;i++)m.torno([[.0,.02],[.18,.02],[.215,.06],[.235,.05],[.235,0]],20,[.05,.05,.05],7,([x,y,z])=>[-1.28+i*.64+x,4.06+z,-.53-y]);
 return m};

/* ====================================================================
   4 · MUNDO: dónde va cada cosa, paisaje lejano, colisiones y sectores
   ==================================================================== */
let tipos,choques=[],CH=new Map(),letr=[],portico;
const chK=(x,z)=>floor(x/16)*4096+floor(z/16);
const choca=(x,z,r)=>{const c=[x,z,r];choques.push(c);const R=r+1.3;for(let a=floor((x-R)/16);a<=floor((x+R)/16);a++)for(let b=floor((z-R)/16);b<=floor((z+R)/16);b++){const k=a*4096+b;(CH.get(k)||CH.set(k,[]).get(k)).push(c)}};
const LC=64,NC=W/LC,FI=12,celda=(x,z)=>clamp(floor((z+W/2)/LC),0,NC-1)*NC+clamp(floor((x+W/2)/LC),0,NC-1);
const pueblaMundo=function*(){
 tipos=yield*creaTipos();const Ti=Object.fromEntries(tipos.map(t=>[t.n,t])),R=canal(21),V=canal(22);choques=[];CH=new Map();letr=[];
 const pon=(t,x,z,o={})=>{const q=Ti[t],g=o.g??V()*6.283,s=o.s??1,c=o.c||W3,y=(o.y??alt(x,z))-(o.h??0);q.L[(o.v??floor(V()*q.cer.length))%q.cer.length].push([x,y,z,g,s*(o.sx??1),s*(o.sy??1),s*(o.sz??1),o.i??0,...c,V()])};
 const piedraC=()=>{const k=.80+V()*.45,h=V();return h<.55?[.86*k,.62*k,.50*k]:h<.8?[.80*k,.66*k,.56*k]:h<.93?[.95*k,.78*k,.66*k]:[.60*k,.50*k,.46*k]};
 const pajaC=()=>{const k=.8+V()*.4,h=V();return h<.6?[.70*k,.55*k,.25*k]:h<.85?[.58*k,.50*k,.24*k]:[.46*k,.45*k,.22*k]},mataC=()=>{const k=.75+V()*.5,h=V();return h<.5?[.42*k,.40*k,.27*k]:h<.8?[.50*k,.44*k,.31*k]:[.46*k,.33*k,.20*k]};
 const info=(x,z)=>{const k=clamp(round((z+W/2)/C),0,G)*G1+clamp(round((x+W/2)/C),0,G);return{d:DP[k],p:IP[k]>=0?P[IP[k]]:null,du:MA[k*4+3]/255,flu:MB[k*4+1]/255,ny:sqrt(max(0,1-((NM[k*4]-128)/127)**2-((NM[k*4+1]-128)/127)**2))}};
 const S=P[0],lat=(p,l)=>[p.x-p.dz*l,p.z+p.dx*l];
 yield;
 // torres de erosión: un trío cerca de las dunas y otras repartidas por los cordones
 for(const[i,l,s,v]of[[floor(.592*N),25,2.0,0],[floor(.592*N)+5,28,1.6,1],[floor(.592*N)-6,30,1.75,2]]){const[x,z]=lat(at(i),l);if(distP(x,z)>P[0].w+4){pon('torre',x,z,{s,v,sy:.95,c:piedraC(),h:.5});choca(x,z,s*1.05)}}
 for(let k=0,n=0;k<900&&n<46;k++){const x=(R()-.5)*1900,z=(R()-.5)*1900,q=info(x,z);if(q.d<24||q.du>.2||q.ny<.80)continue;const m=clamp(round((z+W/2)/C),0,G)*G1+clamp(round((x+W/2)/C),0,G);if(MB[m*4+2]<70)continue;const s=1+R()*2.1;pon('torre',x,z,{s,sy:.8+R()*.5,c:piedraC(),h:.6*s});if(q.d<60)choca(x,z,s);n++}
 yield;
 // rocas: caen de las laderas y se juntan al pie
 for(let k=0;k<15000;k++){const x=(R()-.5)*2000,z=(R()-.5)*2000,q=info(x,z),w=q.p?q.p.w:9;if(q.du>.35&&R()<.93)continue;const den=fbm(x*.012+3,z*.012,2)**2*3.2*(q.ny<.93?1.5:.6);if(R()>den*.42)continue;const s=.35+R()**3.2*2.5;if(q.d<w+2.6+s*1.15||q.ny<.80)continue;pon(R()<.24?'laja':'roca',x,z,{s,sy:.75+R()*.6,sx:.85+R()*.4,c:piedraC(),h:s*.22});if(s>.62&&q.d<62)choca(x,z,s*.82)}
 yield;
 // al borde del camino, según el sector
 for(let i=0;i<N;i+=1)for(const s of[-1,1]){const p=P[i],[q,m,d]=[p.z4[1],p.z4[2],p.z4[3]],ba=p.z4[0],hu=p.z4[4];
  if(R()<.30*q+.14*m+.05){const l=p.w+3.2+R()*7,[x,z]=lat(p,l*s),e=.3+R()**2*1.25;if(info(x,z).d>p.w+2.6+e&&info(x,z).ny>.84){pon('roca',x,z,{s:e,sy:.7+R()*.5,c:piedraC(),h:e*.25});if(e>.62)choca(x,z,e*.82)}}
  const np=d>.5?1:3+floor(4*(q+m)+2*R());for(let k=0;k<np;k++){const l=p.w+.4+R()**1.6*16,[x,z]=lat(p,l*s+(R()-.5));{const f=info(x,z);if(f.d<p.w+.2||f.ny<.86)continue}pon('piedra',x+R()*2,z+R()*2,{s:.07+V()**2*.26,sy:.6+V()*.5,c:piedraC()})}
  const veg=(1-d*.85)*(1-q*.7)*(1-m*.35)*fbm(p.x*.02+9,p.z*.02,2)*2;for(let k=0;k<3;k++)if(R()<veg*.75){const l=p.w+1.6+R()**1.5*26,[x,z]=lat(p,l*s),f=info(x,z);if(f.d<p.w+1.4||f.ny<.86)continue;const h=R();if(h<.60)pon('paja',x,z,{s:1+V()*1.15,sy:.9+V()*.6,c:pajaC()});else pon('mata',x,z,{s:.8+V()**1.3*1.7,sy:.75+V()*.5,c:mataC()})}
  if((hu>.4||ba>.6)&&R()<.10){const l=p.w+3+R()*14,[x,z]=lat(p,l*s);if(info(x,z).d>p.w+2.4)pon('cola',x,z,{s:.75+V()*.6,sy:.85+V()*.4,c:[.85+V()*.3,.85+V()*.25,.8+V()*.3]})}
  if(i%400===0)yield}
 // estero: cortaderas y algarrobos junto al agua
 {const v=VADO;for(let k=0;k<150;k++){const l=(R()<.5?-1:1)*(16+R()*150),a=(R()-.5)*42,x=v.x-v.dz*l+v.dx*a,z=v.z+v.dx*l+v.dz*a;if(distP(x,z)<13)continue;const h=R();if(h<.62)pon('cola',x,z,{s:.9+V()*.7,c:[.9,.95,.85]});else if(h<.70&&distP(x,z)>17&&pend(x,z)<.35){pon('arbol',x,z,{s:.8+V()*.7});if(distP(x,z)<50)choca(x,z,.5)}else pon('mata',x,z,{s:1+V(),c:[.42,.46,.27]})}}
 // campo abierto
 for(let k=0;k<9000;k++){const x=(R()-.5)*1900,z=(R()-.5)*1900,q=info(x,z);if(q.d<11||q.du>.25||q.ny<.88)continue;const dn=fbm(x*.016+40,z*.016,2)*1.5-.35+q.flu*.35;if(R()>dn)continue;const h=R();if(h<.58)pon('paja',x,z,{s:1+V()*1.2,c:pajaC()});else if(h<.97)pon('mata',x,z,{s:.8+V()**1.3*1.7,sy:.75+V()*.5,c:mataC()});else if(alt(x,z)>62&&q.d>16)pon('cardon',x,z,{s:.75+V()*.6})}
 yield;
 /* --- competición --- */
 const go=atan2(S.dx,S.dz),A=S.w+2.4;for(const s of[-1,1]){const[x,z]=lat(S,s*A);choca(x,z,1.1)}
 const panelL=(x,z,g,w,h,fila,y0=.12)=>letr.push([x,z,g,w,h,fila,y0]);
 for(let i=-66;i<=54;i+=2)for(const s of[-1,1]){const p=at(i),[x,z]=lat(p,s*(p.w+1.7));if(distP(x,z)<p.w+1||abs(p.k)>.006)continue;panelL(x,z,atan2(p.dx,p.dz)+(s>0?PI/2:-PI/2),4.02,.98,((i/2)%6+6)%6<3?1:2);choca(x,z,.55)}
 for(let i=-66;i<=54;i+=7)for(const s of[-1,1]){const p=at(i),[x,z]=lat(p,s*(p.w+3.1));pon('bandera',x,z,{g:.5+V()*.25,v:0,c:[[.80,.10,.05],[.04,.36,.38],[.92,.60,.08],[.86,.84,.78]][((i+66)/7+(s>0?2:0))%4|0]})}
 for(const s of[-1,1])for(let k=0;k<8;k++){let m=null,mp=.42;for(let i=-3;i<=3;i+=3)for(let l=8;l<=30;l+=2){const p=at(-52+k*13+i),[x,z]=lat(p,s*(p.w+l)),q=pend(x,z)+l*.004;if(q<mp&&distP(x,z)>p.w+7){mp=q;m=[x,z]}}if(!m)continue;const[x,z]=m;pon('carpa',x,z,{g:go+(s>0?0:PI)+PI/2,c:[[.86,.84,.80],[.55,.07,.04],[.08,.24,.27],[.84,.83,.80]][(k+(s>0?1:0))%4],y:alt(x,z)+.05});choca(x,z,2.8)}
 for(const s of[-1,1])for(const i of[-38,-8,26]){const p=at(i),[x,z]=lat(p,s*(p.w+6.2));pon('foco',x,z,{g:go+(s>0?-PI/2:PI/2)});choca(x,z,.7)}
 for(let i=-60;i<50;i++)for(const s of[-1,1])if(R()<.62){const p=at(i),l=p.w+2.7+R()*2.6,[x,z]=lat(p,s*l);pon('gente',x+R(),z+R(),{s:.95+V()*.12,g:atan2(p.x-x,p.z-z)+(V()-.5)*.6})}
 // público en los saltos y en la horquilla
 const kh=P.reduce((a,p,i)=>p.tp===3&&abs(p.k)>abs(P[a].k)?i:a,P.findIndex(p=>p.tp===3));for(const i of[...SALTOS.map(e=>e.c+8),kh])for(let k=0;k<16;k++){const p=at(i+floor((R()-.5)*18)),s=(p.k>0?-1:1),l=p.w+6+R()*5,[x,z]=lat(p,s*l);if(pend(x,z)<.5&&distP(x,z)>p.w+4)pon('gente',x,z,{g:atan2(p.x-x,p.z-z)+(V()-.5)*.5})}
 // curvas cerradas: neumáticos y flechas por fuera
 let ul=-99;for(let i=0;i<N;i++){const p=P[i];if(abs(p.k)<.0145)continue;const s=p.k>0?-1:1,[x,z]=lat(p,s*(p.w+(p.tp===2?.9:2.1)));if(distP(x,z)<p.w+(p.tp===2?.3:1.4)||pend(x,z)>.8)continue;if(i%2===0){for(let h=0;h<3;h++)pon('goma',x,z,{y:alt(x,z)+h*.40-.05,c:h===1?[.75,.10,.05]:(i>>1)%3===0?[.86,.82,.74]:[.10,.10,.10]});choca(x,z,.75)}
  if(i-ul>=11){ul=i;const[a,b]=lat(p,s*(p.w+(p.tp===2?1.9:3.7)));panelL(a,b,atan2(-p.dx,-p.dz)+s*.5,2.3,1.15,s>0?3:4,1.0)}}
 // estacas y cinta en el resto del recorrido
 for(let i=60;i<N-70;i+=6)for(const s of[-1,1]){const p=P[i];if(abs(p.k)>=.0145||p.tp===2&&i%12)continue;const[x,z]=lat(p,s*(p.w+(p.tp===2?.6:1.7)));if(distP(x,z)<p.w+.1||pend(x,z)>.7)continue;pon('estaca',x,z,{c:s>0?[.82,.20,.10]:[.16,.55,.56],g:0});if(p.tp!==4&&p.tp!==2&&i%36<18){const q=at(i+6),[x2,z2]=lat(q,s*(q.w+1.7)),L=hypot(x2-x,z2-z);if(abs(q.k)<.0145&&L<16)pon('cinta',x,z,{g:atan2(x2-x,z2-z),sz:L,i:(alt(x2,z2)-alt(x,z))/L})}}
 yield;
 // instancias ordenadas por sector de 64 m
 for(const t of tipos){t.lotes=t.L.map(L=>{L.sort((a,b)=>celda(a[0],a[2])-celda(b[0],b[2]));const ini=new Int32Array(NC*NC+1);for(const q of L)ini[celda(q[0],q[2])+1]++;for(let i=0;i<NC*NC;i++)ini[i+1]+=ini[i];return{ini,D:new Float32Array(L.flat()),n:L.length}});t.total=t.L.reduce((a,l)=>a+l.length,0);t.pk=[t.cer.map(m=>m.empaca()),t.med.map(m=>m.empaca())];t.L=t.cer=t.med=null}
 portico=armaPortico().empaca()};

/* --- letreros: una sola textura dibujada en un canvas --- */
const atlas=()=>{const c=document.createElement('canvas');c.width=1024;c.height=640;const g=c.getContext('2d'),F='"Saira Extra Condensed","Arial Narrow",Impact,sans-serif';g.textBaseline='middle';
 g.fillStyle='#0f0e0d';g.fillRect(0,0,1024,96);g.fillStyle='#e4431c';g.fillRect(0,0,14,96);g.fillRect(1010,0,14,96);g.textAlign='center';g.font='800 84px '+F;g.fillStyle='#f4eee2';g.fillText('BARRO 4X4',300,52,430);g.fillStyle='#e4431c';g.fillText('ATACAMA OFFROAD',752,52,440);
 const pan=(y,f,t,u,tx)=>{g.fillStyle=f;g.fillRect(0,y,512,124);g.fillStyle=u;g.beginPath();g.moveTo(430,y);g.lineTo(512,y);g.lineTo(512,y+124);g.lineTo(380,y+124);g.fill();g.fillStyle=t;g.font='800 92px '+F;g.fillText(tx,214,y+66,350)};pan(104,'#c4321a','#fff3e4','#141210','BARRO 4X4');pan(236,'#141210','#f4eee2','#d99a1c','ATACAMA');
 for(const[y,s]of[[368,1],[500,-1]]){g.fillStyle='#e8b91a';g.fillRect(0,y,256,124);g.fillStyle='#141210';for(let k=0;k<3;k++){const x=44+k*72;g.beginPath();g.moveTo(x+(s>0?0:56),y+14);g.lineTo(x+(s>0?26:82),y+14);g.lineTo(x+(s>0?56:26),y+62);g.lineTo(x+(s>0?26:82),y+110);g.lineTo(x+(s>0?0:56),y+110);g.lineTo(x+(s>0?30:0),y+62);g.fill()}}
 g.fillStyle='#141210';g.fillRect(520,104,504,124);g.fillStyle='#fff3e4';g.font='800 104px '+F;g.fillText('META',772,170,420);for(let i=0;i<14;i++)for(let k=0;k<4;k++){g.fillStyle=(i+k)%2?'#f4eee2':'#141210';g.fillRect(520+i*36,236+k*31,36,31)}return c};
const FILA=[[0,0,1024,96],[0,104,512,124],[0,236,512,124],[0,368,256,124],[0,500,256,124],[520,104,504,124],[520,236,504,124]];
const mallaLetreros=()=>{const v=[],ix=[];let n=0;const qd=(x,y,z,g,w,h,f,ty=0)=>{const[a,b,c,d]=FILA[f],u0=(a+2)/1024,u1=(a+c-2)/1024,v0=(b+1)/640,v1=(b+d-1)/640,cx=cos(g),sx=-sin(g);for(const[p,q]of[[-.5,0],[.5,0],[.5,1],[-.5,1]]){const X=x+cx*w*p,Z=z+sx*w*p;v.push(X,(ty?alt(X,Z)+y:y)+q*h,Z,sin(g),0,cos(g),mix(u0,u1,p+.5),mix(v1,v0,q))}ix.push(n,n+1,n+2,n,n+2,n+3);n+=4};
 for(const[x,z,g,w,h,f,y0]of letr)qd(x,y0,z,g,w,h,f,1);
 const S=P[0],g=atan2(S.dx,S.dz)+PI,k=[-S.dx,-S.dz];qd(S.x+k[0]*.40,S.h+5.35,S.z+k[1]*.40,g,15.4,1.42,0);qd(S.x+k[0]*.41,S.h+4.62,S.z+k[1]*.41,g,5.2,.70,5);for(const s of[-1,1])qd(S.x-S.dz*s*5.6+k[0]*.41,S.h+4.62,S.z+S.dx*s*5.6+k[1]*.41,g,5.2,.70,6);qd(S.x-k[0]*.40,S.h+5.35,S.z-k[1]*.40,g+PI,15.4,1.42,0);
 return{v:new Float32Array(v),ix:new Uint32Array(ix)}};


/* ====================================================================
   5 · CARRERA: física de los jeeps, rivales, vueltas, controles de paso y sonido
   La conducción (velocidad, aceleración, agarre, turbo, saltos) es la misma del juego original.
   ==================================================================== */
let sel=0,VUELTAS=2,clima='tormenta';
const CLIMAS={tormenta:{n:'Tormenta',llu:1,rayos:true},lluvia:{n:'Lluvia suave',llu:.4,rayos:false},nublado:{n:'Sin lluvia',llu:0,rayos:false}};
let red=null;                                                       // carrera online en curso (null: individual)
let autos=[],yo,estado='carga',reloj=0,cuenta=0,sacude=0,pausa=false,demo=false,T=0,ray=0,rayP=[.6,.35,-.7],prox=5;
const mandos={i:0,d:0,g:0,f:0,t:0,h:0,an:0};                          // izquierda, derecha, gas, freno, turbo, derrape, giro analógico
const NP=1800,part=Array.from({length:NP},()=>({t:0}));let pi=0;
const SX=[[RX,RZ],[-RX,RZ],[RX,-RZ],[-RX,-RZ]];
const parrilla=()=>{autos=[];const j=JEEPS[sel],o=[0,1,2,3,4,5];
 for(const k of o){const esYo=k===5,i=N-6-k*4,p=at(i),l=k%2?3:-3,r=RIVALES[k]||[];
  const a={esYo,hum:esYo,n:esYo?'Tú':r[0],c:esYo?j.c:r[1],vmax:esYo?j.vmax:31.2,acel:esYo?j.acel:12,agarre:esYo?j.agarre:2.9,hab:.97-k*.028,x:p.x-p.dz*l,z:p.z+p.dx*l,g:atan2(p.dx,p.dz),vx:0,vz:0,vy:0,i,vta:-1,cp:0,st:0,turbo:1,sucio:.10,carril:l,rot:0,aire:0,incl:0,cab:0,wh:[],fin:0,lento:0,fuera:0,vf:0,vl:0,w:0,sus:[0,0,0,0]};
  a.y=alt(a.x,a.z);autos.push(a);if(esYo)yo=a}};
let fino=1;                                                         // desde LEVEL 5 los terrones son más chicos: el agua tiene sus propias gotas
const chispa=(x,y,z,vx,vy,vz,s,c,t,al=1)=>{s*=fino;Object.assign(part[pi=(pi+1)%NP],{x,y,z,vx,vy,vz,s,c,t,t0:t,al,hu:0,ag:0})};
const humo=(x,y,z,vx,vy,vz,s,c,t,al)=>{if(fino<1&&c[0]===.55)al*=.4;Object.assign(part[pi=(pi+1)%NP],{x,y,z,vx,vy,vz,s,c,t,t0:t,al,hu:1})};
const avance=a=>a.vta*N+a.i;
const reubica=a=>{let i=a.i;for(let k=0;k<40&&agua(at(i).x,at(i).z)>.5;k++)i++;const p=at(i);a.x=p.x;a.z=p.z;a.y=alt(p.x,p.z)+.6;a.g=atan2(p.dx,p.dz);a.vx=p.dx*7;a.vz=p.dz*7;a.vy=0;a.w=0;a.lento=a.fuera=0;a.wh=[]};
const LIM=p=>p.w+(p.tp===2?12:p.tp===3?17:26);                       // hasta dónde se puede salir del camino en cada sector

// lo que se ve y no afecta la carrera: barro, polvo y huellas
const efectos=(a,dt,corre)=>{const fx=sin(a.g),fz=cos(a.g),p=P[a.i],gas=a.gasV,piso=a.piso,derr=a.derr;
 // barro, polvo y huellas
 const v=hypot(a.vx,a.vz),are=p.z4[3],ba=MB[(clamp(round((a.z+W/2)/C),0,G)*G1+clamp(round((a.x+W/2)/C),0,G))*4]/255;
 SX.forEach(([s,u],k)=>{const x=a.x+fx*u+fz*s,z=a.z+fz*u-fx*s,o=a.wh[k];if(o&&piso&&hypot(x-o[0],z-o[1])>.5){marca(o[0],o[1],x,z,(k>1?.80:.55)*mix(.55,1,max(ba,are)));a.wh[k]=[x,z]}else if(!o||!piso)a.wh[k]=[x,z];
  const dc=(a.esYo?1:.45),pr=(a.agua?1.5:derr?1.1:gas&&v<14?.7:v>12?.35:0)*dc*60*dt*(k>1?1:.35)*(a.agua?1:1-are*.9);if(piso&&corre&&v>1.5&&random()<pr){const q=a.agua,c=q&&random()<.5?[.52,.42,.37]:[.24+random()*.06,.125,.07];chispa(x,alt(x,z)+.15,z,a.vx*.45-fx*random()*4+(random()-.5)*(q?7:3)+fz*s*(q?5:1),2+random()*(q?6:3.4),a.vz*.45-fz*random()*4+(random()-.5)*(q?7:3)-fx*s*(q?5:1),.1+random()*(q?.28:.2),c,.5+random()*.5)}
  if(piso&&corre&&k>1&&v>9&&random()<dt*(5+are*20)*(1-ba*.75)*dc*(derr?1.8:1)){humo(x,alt(x,z)+.4,z,a.vx*.22+(random()-.5)*2,.7+random()*.9,a.vz*.22+(random()-.5)*2,1.3+random()*1.4,a.agua?[.55,.52,.50]:are>.3?[.60,.53,.46]:[.47,.41,.37],1.1+random()*1.3,(.09+are*.10)*(derr?1.3:1))}});
};
let mudo=false;                                                     // al repetir cuadros (reconciliación) no hay sonidos ni partículas
const CERO={i:0,d:0,g:0,f:0,t:0,h:0,an:0};
const paso=(a,dt)=>{
 let st=0,gas=0,fr=0,tb=0,hm=0;const corre=estado!=='cuenta'&&estado!=='intro';
 if(!a.hum||estado==='menu'||a.fin||demo||a.auto){ // piloto automático
  const v=hypot(a.vx,a.vz),m=at(a.i+floor(4+v*.42)),lm=m.w-3.2,l=clamp(a.carril,-lm,lm),d=atan2(m.x-m.dz*l-a.x,m.z+m.dx*l-a.z)-a.g,e=atan2(sin(d),cos(d));st=clamp(-e*2.6,-1,1);
  const dif=yo&&!yo.fin&&estado==='carrera'&&!a.esYo?clamp((avance(yo)-avance(a))/130,-.09,.10):0,obj=at(a.i+floor(v*.35)).v*(a.hab+dif)*1.02;gas=v<obj?1:0;fr=v>obj+3?1:0;if(dif>.07&&v>16)tb=a.turbo>.4||a.tb?1:0;a.tb=tb;hm=fr&&abs(a.st)>.25?1:0;
  if(random()<dt*.35)a.carril=(random()-.5)*8;if(a.fin)gas*=.6;
  // no se queda pegado detrás de otro jeep más lento
  for(const b of autos)if(b!==a){const dx=b.x-a.x,dz=b.z-a.z,f=dx*sin(a.g)+dz*cos(a.g),q=dx*cos(a.g)-dz*sin(a.g);if(f>0&&f<13&&abs(q)<2.3&&b.vf<a.vf+1){a.carril+=(q>0?-1:1)*-dt*7*(q===0?1:1);a.carril=clamp(a.carril,-5,5)}}}
 else{const m=a.m||mandos;st=clamp(m.d-m.i+m.an,-1,1);gas=m.f?0:m.g;fr=m.f;tb=m.t;hm=m.h}
 if(!corre){gas=fr=tb=hm=0;st=0}
 a.st+=clamp(st-a.st,-dt*5.5,dt*5.5);
 const f=[sin(a.g),cos(a.g)],vf0=a.vx*f[0]+a.vz*f[1],w=agua(a.x,a.z),p=P[a.i],lat=abs(-(a.x-p.x)*p.dz+(a.z-p.z)*p.dx),fuera=ss(p.w-1,p.w+3,lat),piso=a.aire<.08,derr=hm&&vf0>9&&abs(a.st)>.25;
 a.agua=w>.4;a.derr=derr;a.fr=fr||hm&&!derr;
 let vf=vf0,vl=a.vx*f[1]-a.vz*f[0]; // vl: hacia la izquierda
 if(piso){
  const usa=tb&&a.turbo>0&&gas;if(usa)a.turbo=max(0,a.turbo-dt*.36);else a.turbo=min(1,a.turbo+dt*(derr?.24:.045));a.usa=usa;
  const are=p.z4[3]*.06,vm=a.vmax*(usa?1.24:1)*mix(1-are,.52,fuera)*(a.agua?.80:1);
  if(gas)vf+=(vf<vm?a.acel*gas*(usa?1.6:1)*(1-max(0,vf)/vm*.92):-7)*dt;else vf-=clamp(vf,-3,3)*dt;
  if(derr)vf-=5*dt;else if(hm)vf-=(vf>.5?8:0)*dt;
  if(fr&&!derr)vf-=(vf>.5?17:vf>-7?9:0)*fr*dt;
  const e=1.8,pe=(alt(a.x+f[0]*e,a.z+f[1]*e)-alt(a.x-f[0]*e,a.z-f[1]*e))/(2*e);vf-=clamp(pe,-.5,.5)*7*dt;
  const v=abs(vf),giro=2.15*clamp(v/7,0,1)*(1-clamp(v,0,40)/85)*(derr?1.38:1)*(vf<0?-1:1);
  a.w+=(-a.st*giro-a.w)*min(1,dt*9);
  const k=a.agarre*(derr?.42:1)*(a.agua?.55:1)*mix(1,.8,fuera),q=vl;vl*=exp(-k*dt);vf+=(abs(q)-abs(vl))*.42*(vf<0?-1:1);
 }else a.w*=1-dt;
 a.g+=a.w*dt;a.vf=vf;a.vl=vl;const fx=sin(a.g),fz=cos(a.g);
 a.vx=f[0]*vf+f[1]*vl;a.vz=f[1]*vf-f[0]*vl;
 // las paredes y laderas muy paradas no se pueden subir: el jeep resbala hacia abajo
 if(piso){const gx=(alt(a.x+1.6,a.z)-alt(a.x-1.6,a.z))/3.2,gz=(alt(a.x,a.z+1.6)-alt(a.x,a.z-1.6))/3.2,s=hypot(gx,gz);if(s>.62&&lat>p.w){const nx=-gx/s,nz=-gz/s,vn=a.vx*nx+a.vz*nz,q=ss(.62,1.0,s);if(vn<0){a.vx-=nx*vn*q*(vn<-4?1.25:1);a.vz-=nz*vn*q*(vn<-4?1.25:1);if(a.esYo&&!mudo&&vn*q<-6&&estado==='carrera'){sacude=max(sacude,.5);golpe(.5);vibra(40)}}a.vx+=nx*q*13*dt;a.vz+=nz*q*13*dt}}
 a.x+=a.vx*dt;a.z+=a.vz*dt;
 const R=W/2-12;a.x=clamp(a.x,-R,R);a.z=clamp(a.z,-R,R);
 const gy=(alt(a.x+fx*1.3,a.z+fz*1.3)+alt(a.x-fx*1.3,a.z-fz*1.3)+alt(a.x+fz*.8,a.z-fx*.8)+alt(a.x-fz*.8,a.z+fx*.8))/4;
 a.vy-=21*dt;a.y+=a.vy*dt;
 if(a.y<=gy){const cae=a.vy;if(a.aire>.32&&!mudo){if(a.esYo){sacude=min(1,a.aire);golpe(.5);vibra(60)}for(let i=0;i<22;i++)chispa(a.x+(random()-.5)*2,gy+.2,a.z+(random()-.5)*3,a.vx*.5+(random()-.5)*9,3+random()*5,a.vz*.5+(random()-.5)*9,.2+random()*.25,[.25,.13,.08],.9);a.bote=-.20}
  const sube=(gy-(a.gy??gy))/dt;a.y=gy;a.vy=clamp(sube,-12,9);if(cae>a.vy)a.vy=cae>0?min(cae,9):a.vy;a.aire=0}
 else a.aire=a.y-gy<.12?0:a.aire+dt;
 a.gy=gy;a.bote=(a.bote||0)*exp(-dt*9);
 const h=(u,s)=>alt(a.x+fx*u+fz*s,a.z+fz*u-fx*s),pch=(h(1.4,0)-h(-1.4,0))/2.8,rl=(h(0,.85)-h(0,-.85))/1.7,s=min(1,dt*(a.aire>.1?1.5:11));
 a.cab+=((a.aire>.1?clamp(a.vy*.03,-.35,.3):pch)-a.cab)*s;a.incl+=((a.aire>.1?a.incl:rl+clamp(a.w*vf*.0045,-.13,.13))-a.incl)*s;
 a.rot+=(gas&&piso?max(vf,9*(1-min(1,vf/14))+vf):vf)/.45*dt;
 // progreso: solo se busca cerca del último punto, así un atajo nunca suma metros
 let b=1e9,bi=a.i;for(let k=-8;k<=8;k++){const q=at(a.i+k),d=(q.x-a.x)**2+(q.z-a.z)**2;if(d<b){b=d;bi=a.i+k}}
 if(bi>=N){bi-=N;const vale=a.vta<0||a.cp>=CP;if(vale){a.vta++;a.cp=0;if(a.vta>=VUELTAS&&!a.fin&&estado==='carrera'){a.fin=reloj;if(a.esYo&&!red)termina()}else if(a.esYo&&!red&&estado==='carrera'){if(a.vta>0){const t=reloj-(a.tv||0);a.mv=min(a.mv||1e9,t);avisa(a.vta===VUELTAS-1?'Última vuelta':'Vuelta '+(a.vta+1),2,fmt(t))}a.tv=reloj}}else bi+=0}else if(bi<0){bi+=N;a.vta--;a.cp=CP}
 a.i=bi;if(a.cp<CP&&a.vta>=0&&bi>=floor((a.cp+1)*N/(CP+1))&&bi<floor((a.cp+1)*N/(CP+1))+N/3)a.cp++;
 const pp=P[bi];a.contra=vf>4&&fx*pp.dx+fz*pp.dz<-.35;
 if(corre){a.lento=abs(vf)<2.2?a.lento+dt:0;const D=sqrt(b),L=LIM(pp);a.fuera=D>L?a.fuera+dt:max(0,a.fuera-dt*2);
  if(D>L+16||a.fuera>(a.hum?2.6:1.2)||a.lento>(a.hum?4.5:2.2)&&(gas||!a.hum)&&vf>-1){if(a.esYo&&!mudo&&estado==='carrera')avisa(a.lento>4?'De vuelta a la pista':'Fuera del recorrido',1.8,a.lento>4?'':'Volviste al último punto válido');a.res=(a.res||0)+1;reubica(a)}}
 const lc=CH.get(chK(a.x,a.z));if(lc)for(const [cx,cz,r]of lc){const dx=a.x-cx,dz=a.z-cz,m=r+1.05;if(abs(dx)<m&&abs(dz)<m){const d=hypot(dx,dz);if(d<m&&d>.01){const nx=dx/d,nz=dz/d,vn=a.vx*nx+a.vz*nz;a.x+=nx*(m-d);a.z+=nz*(m-d);if(vn<0){a.vx-=nx*vn*1.35;a.vz-=nz*vn*1.35;if(a.esYo&&!mudo&&vn<-5&&estado==='carrera'){sacude=.7;golpe(.8);vibra(80)}}}}}
 a.gasV=gas;a.piso=piso;if(!mudo)efectos(a,dt,corre);
 const v=hypot(a.vx,a.vz),ba=MB[(clamp(round((a.z+W/2)/C),0,G)*G1+clamp(round((a.x+W/2)/C),0,G))*4]/255;
 a.antes=a.agua;a.sucio=clamp(a.sucio+dt*(v>4?(a.agua?.06:derr?.02:.012*ba-.003):-.004),0,.50);
};
const topes=()=>{const n=autos.length;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=autos[i],b=autos[j],dx=b.x-a.x,dz=b.z-a.z,d=hypot(dx,dz);if(d<2.5&&d>.01&&abs(a.y-b.y)<2){const nx=dx/d,nz=dz/d,e=(2.5-d)/2;a.x-=nx*e;a.z-=nz*e;b.x+=nx*e;b.z+=nz*e;const r=(b.vx-a.vx)*nx+(b.vz-a.vz)*nz;if(r<0){const q=r*.6;a.vx+=nx*q;a.vz+=nz*q;b.vx-=nx*q;b.vz-=nz*q;if((a.esYo||b.esYo)&&r<-3&&estado==='carrera'){sacude=.4;golpe(.45);vibra(40)}}}}};
const orden=()=>[...autos].sort((a,b)=>(a.fin||1e9)-(b.fin||1e9)||avance(b)-avance(a));
const reinicia=()=>{random.inicia();T=0;ray=0;prox=6;for(const p of part)p.t=0;pi=0;sacude=0};


/* ====================================================================
   8 · NÚCLEO ONLINE: salas, carrera autoritativa y validación
   Este mismo archivo corre en el servidor Node o en el equipo del anfitrión. No sabe nada de la red:
   recibe mensajes con recibe(conexión, mensaje) y responde con envia(conexión, mensaje).
   Los clientes nunca mandan su posición: mandan sus controles y la física se calcula aquí.
   ==================================================================== */
const RED={v:1,max:8,cuenta:4.2,espera:30,ventana:75,cola:24};
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const azarSeg=n=>{const b=new Uint8Array(n);globalThis.crypto.getRandomValues(b);return b};
const codigoNuevo=()=>[...azarSeg(6)].map(v=>ABC[v%ABC.length]).join('');
const ficha=()=>[...azarSeg(16)].map(v=>v.toString(16).padStart(2,'0')).join('');
const limpiaNombre=s=>{s=String(s??'').normalize('NFKC').replace(/[^\p{L}\p{N} _.\-]/gu,'').replace(/\s+/g,' ').trim().slice(0,16);return s||'Piloto'};
const entero=(v,a,b,d)=>{v=+v;return Number.isFinite(v)?clamp(round(v),a,b):d};
const CFG0={max:8,vueltas:2,clima:'tormenta',ia:false,priv:true,voz:'proximidad',vozDist:80,hz:20};
const cfgSana=(c={},b=CFG0)=>{const r={max:entero(c.max,2,RED.max,b.max),vueltas:entero(c.vueltas,1,5,b.vueltas),clima:c.clima in CLIMAS?c.clima:b.clima,ia:c.ia===undefined?b.ia:!!c.ia,priv:c.priv===undefined?b.priv:!!c.priv,voz:['sala','proximidad','no'].includes(c.voz)?c.voz:b.voz,vozDist:entero(c.vozDist,30,200,b.vozDist),hz:[10,20,30].includes(+c.hz)?+c.hz:b.hz};if(!r.priv)r.voz='no';return r};   // en salas públicas no hay voz

/* --- controles: 6 bytes por cuadro --- */
const cmdEmpaca=(m)=>[(m.i?1:0)|(m.d?2:0)|(m.t?4:0)|(m.h?8:0),clamp(round(m.g*255),0,255),clamp(round(m.f*255),0,255),clamp(round(m.an*127),-127,127)&255];
const cmdLee=(d,o)=>{const b=d.getUint8(o);return{i:b&1,d:b>>1&1,t:b>>2&1,h:b>>3&1,g:d.getUint8(o+1)/255,f:d.getUint8(o+2)/255,an:d.getInt8(o+3)/127}};
// paquete: tipo(1) seq del último(4) reloj del cliente ms(2) cantidad(1) y los últimos cuadros, para tapar pérdidas
const cmdsPaquete=(seq,ms,L)=>{const n=L.length,d=new DataView(new ArrayBuffer(8+n*4));d.setUint8(0,1);d.setUint32(1,seq);d.setUint16(5,ms&65535);d.setUint8(7,n);L.forEach((c,k)=>c.forEach((v,j)=>d.setUint8(8+k*4+j,v)));return new Uint8Array(d.buffer)};

/* --- foto de la carrera: 47 bytes por jeep --- */
const TF=47;
const fotoEscribe=(s,lista)=>{const d=new DataView(new ArrayBuffer(12+lista.length*TF));d.setUint8(0,2);d.setUint32(1,s.n);d.setFloat32(5,s.reloj);d.setUint8(9,{sala:0,cuenta:1,carrera:2,fin:3}[s.fase]);d.setUint8(10,s.num&255);d.setUint8(11,lista.length);
 lista.forEach((a,k)=>{let o=12+k*TF;const j=a.jug;d.setUint8(o,a.id);d.setUint8(o+1,(a.usa?1:0)|(a.fr?2:0)|(a.derr?4:0)|(a.agua?8:0)|(a.piso?16:0)|(a.fin?32:0)|(j&&!j.con?64:0)|(a.gasV?128:0));o+=2;for(const v of[a.x,a.y,a.z,a.gy??a.y]){d.setFloat32(o,v);o+=4}for(const v of[ang(a.g)*1e4,a.vx*600,a.vy*600,a.vz*600,a.w*5000,a.cab*2e4,a.incl*2e4]){d.setInt16(o,clamp(round(v),-32767,32767));o+=2}
  d.setInt8(o++,round(a.st*127));d.setUint8(o++,round(a.turbo*255));d.setUint8(o++,min(255,round(a.aire*60)));d.setUint16(o,a.i);o+=2;d.setInt8(o++,a.vta);d.setUint8(o++,a.cp);d.setUint32(o,j?j.seq:0);o+=4;d.setUint16(o,j?(j.eco+(s.ms()-j.ecoT))&65535:0);o+=2;d.setUint8(o++,clamp(round((a.res||0)),0,255));d.setUint8(o++,round(a.sucio*255))});return new Uint8Array(d.buffer)};
const fotoLee=u=>{const d=new DataView(u.buffer,u.byteOffset,u.byteLength);if(u.byteLength<12||d.getUint8(0)!==2)return null;const s={n:d.getUint32(1),reloj:d.getFloat32(5),fase:['sala','cuenta','carrera','fin'][d.getUint8(9)],num:d.getUint8(10),autos:[]},n=d.getUint8(11);if(u.byteLength<12+n*TF)return null;
 for(let k=0;k<n;k++){let o=12+k*TF;const f=d.getUint8(o+1),a={id:d.getUint8(o),usa:!!(f&1),fr:f&2?1:0,derr:!!(f&4),agua:!!(f&8),piso:!!(f&16),fin:!!(f&32),caido:!!(f&64),gasV:f&128?1:0};o+=2;for(const q of['x','y','z','gy']){a[q]=d.getFloat32(o);o+=4}for(const[q,e]of[['g',1e4],['vx',600],['vy',600],['vz',600],['w',5000],['cab',2e4],['incl',2e4]]){a[q]=d.getInt16(o)/e;o+=2}
  a.st=d.getInt8(o++)/127;a.turbo=d.getUint8(o++)/255;a.aire=d.getUint8(o++)/60;a.i=d.getUint16(o)%N;o+=2;a.vta=d.getInt8(o++);a.cp=d.getUint8(o++);a.seq=d.getUint32(o);o+=4;a.eco=d.getUint16(o);o+=2;a.res=d.getUint8(o++);a.sucio=d.getUint8(o++)/255;if(![a.x,a.y,a.z,a.gy].every(Number.isFinite))return null;s.autos.push(a)}return s};

const autoNuevo=(k,id,jeep,hum)=>{const i=N-6-k*4,p=at(i),l=k%2?3:-3,j=JEEPS[jeep],a={id,esYo:false,hum,jeep,n:'',c:j.c,vmax:hum?j.vmax:31.2,acel:hum?j.acel:12,agarre:hum?j.agarre:2.9,hab:.97-(k%5)*.028,x:p.x-p.dz*l,z:p.z+p.dx*l,g:atan2(p.dx,p.dz),vx:0,vz:0,vy:0,i,vta:-1,cp:0,st:0,turbo:1,sucio:.10,carril:l,rot:0,aire:0,incl:0,cab:0,wh:[],fin:0,lento:0,fuera:0,vf:0,vl:0,w:0,sus:[0,0,0,0],m:{...CERO}};a.y=alt(a.x,a.z);a.gy=a.y;return a};

/* ---------- una sala ---------- */
class Sala{
 constructor(cod,cfg,envia,op={}){this.cod=cod;this.cfg=cfgSana(cfg);this.envia=envia;this.jug=new Map();this.fase='sala';this.autos=[];this.reloj=0;this.n=0;this.num=0;this.sig=1;this.vetados=new Set();this.res=[];this.op=op;this.ms=op.ms||(()=>Math.floor(performance.now()));this.vacia=this.ms()}
 // la física usa variables de módulo: cada sala entra con las suyas y al salir deja todo como estaba
 con(fn){const g=[autos,yo,estado,reloj,VUELTAS,mudo,red,demo,T];autos=this.autos;yo=null;estado=this.fase==='cuenta'?'cuenta':'carrera';reloj=this.reloj;VUELTAS=this.cfg.vueltas;mudo=true;red=red||this;demo=false;const r=random.lee();random.pon(this.azar||1);try{return fn()}finally{this.azar=random.lee();random.pon(r);[autos,yo,estado,reloj,VUELTAS,mudo,red,demo,T]=g}}
 get anfi(){let m=null;for(const j of this.jug.values())if(j.con&&(!m||j.id<m.id))m=j;return m}
 publica(){return{cod:this.cod,n:this.jug.size,max:this.cfg.max,vueltas:this.cfg.vueltas,clima:this.cfg.clima,fase:this.fase,de:this.anfi?.nom||''}}
 estado(){const h=this.anfi;return{k:'sala',cod:this.cod,cfg:this.cfg,fase:this.fase,num:this.num,anfi:h?h.id:0,ice:this.op.ice?.()||null,modo:this.op.modo||'servidor',jug:[...this.jug.values()].map(j=>({id:j.id,nom:j.nom,jeep:j.jeep,listo:j.listo,con:!!j.con,pid:j.pid,voz:j.voz})),ia:this.fase==='sala'?[]:this.autos.filter(a=>!a.hum).map(a=>({id:a.id,nom:a.n,jeep:a.jeep,col:a.col})),res:this.res}}
 difunde(m){for(const j of this.jug.values())if(j.con)this.envia(j.con,m)}
 avisa(){const e=this.estado();for(const j of this.jug.values())if(j.con)this.envia(j.con,{...e,tu:j.id})}
 entra(con,m){
  const pid=String(m.pid||'').replace(/[^a-z0-9]/gi,'').slice(0,32);
  if(m.ficha)for(const j of this.jug.values())if(j.ficha===m.ficha){if(j.con&&j.con!==con)this.envia(j.con,{k:'error',m:'Tu partida se abrió en otra ventana.',fatal:1});j.con=con;j.cae=0;j.cola=[];j.vuelve=1;this.envia(con,{k:'dentro',id:j.id,ficha:j.ficha,cod:this.cod});this.avisa();if(this.fase==='carrera'||this.fase==='cuenta')this.envia(con,this.inicioMsg());this.difunde({k:'aviso',m:j.nom+' volvió a la carrera'});return j}
  if(this.vetados.has(pid))return this.envia(con,{k:'error',m:'El anfitrión te sacó de esta sala.'}),null;
  if(this.fase!=='sala')return this.envia(con,{k:'error',m:'La carrera ya empezó. Espera a que termine.'}),null;
  if(this.jug.size>=this.cfg.max)return this.envia(con,{k:'error',m:'La sala está llena.'}),null;
  let nom=limpiaNombre(m.nom),b=nom,q=2;while([...this.jug.values()].some(j=>j.nom===nom))nom=b.slice(0,14)+' '+q++;
  const usados=new Set([...this.jug.values()].map(j=>j.id));let id=1;while(usados.has(id))id++;
  const j={id,con,nom,pid,jeep:entero(m.jeep,0,2,0),listo:false,ficha:ficha(),voz:false,seq:0,cola:[],cred:0,eco:0,ecoT:0,ult:this.ms(),cae:0};this.jug.set(id,j);this.envia(con,{k:'dentro',id,ficha:j.ficha,cod:this.cod});this.avisa();return j}
 de(con){for(const j of this.jug.values())if(j.con===con)return j;return null}
 // se cortó la conexión: el puesto se guarda un rato
 cae(con){const j=this.de(con);if(!j)return;j.con=null;j.cae=this.ms();j.voz=false;j.listo=false;if(this.fase==='sala'&&!this.op.guardaSala)j.cae-=(RED.espera-12)*1000;this.difunde({k:'aviso',m:j.nom+' perdió la conexión'});this.avisa()}
 saca(id,motivo){const j=this.jug.get(id);if(!j)return;if(j.con)this.envia(j.con,{k:'fuera',m:motivo||''});this.jug.delete(id);const a=this.autos.find(a=>a.jug===j);if(a){if(this.fase==='carrera'||this.fase==='cuenta'){a.aban=1;this.autos=this.autos.filter(b=>b!==a);this.difunde({k:'quita',id})}}if(this.fase==='carrera')this.revisaFin();this.avisa();if(!this.jug.size)this.vacia=this.ms()}
 recibe(con,m){const j=this.de(con);if(!j||!m||typeof m!=='object')return;const h=this.anfi===j;j.ult=this.ms();
  switch(m.k){
   case'listo':if(this.fase==='sala'){j.listo=!!m.v;this.avisa()}break;
   case'jeep':if(this.fase==='sala'){j.jeep=entero(m.v,0,2,j.jeep);this.avisa()}break;
   case'cfg':if(h&&this.fase==='sala'){const c=cfgSana(m.c,this.cfg);c.max=max(c.max,this.jug.size);this.cfg=c;for(const q of this.jug.values())if(q!==j)q.listo=false;this.avisa();this.op.cambio?.(this)}break;
   case'larga':if(h&&this.fase==='sala'){if([...this.jug.values()].some(q=>q!==j&&q.con&&!q.listo))this.envia(con,{k:'error',m:'Todavía hay pilotos que no están listos.'});else this.larga()}break;
   case'saca':if(h&&m.id!==j.id){const q=this.jug.get(m.id);if(q){this.vetados.add(q.pid);this.saca(m.id,'El anfitrión te sacó de la sala.')}}break;
   case'sale':this.saca(j.id);break;
   case'revancha':if(h&&this.fase==='fin'){this.fase='sala';this.autos=[];this.res=[];for(const q of this.jug.values())q.listo=false;this.avisa();this.op.cambio?.(this)}break;
   case'voz':j.voz=!!m.v&&this.cfg.priv&&this.cfg.voz!=='no';this.avisa();break;
   case'rtc':{const q=this.jug.get(m.a);if(q&&q.con&&q!==j&&j.voz&&q.voz&&JSON.stringify(m.d||0).length<12000)this.envia(q.con,{k:'rtc',de:j.id,d:m.d})}break;
   case'denuncia':{const q=this.jug.get(m.id);if(q&&q!==j&&!(j.den||(j.den=new Set())).has(q.pid)){j.den.add(q.pid);const ok=this.op.denuncia?.({sala:this.cod,de:j.pid,contra:q.pid,nombre:q.nom,motivo:['voz','conducta','nombre','trampa'].includes(m.motivo)?m.motivo:'conducta'});this.envia(con,{k:'aviso',m:ok?'Denuncia enviada.':'Aquí no hay un moderador que reciba denuncias. Bloquéalo o pídele al anfitrión que lo saque.'})}}break;
   case'reub':if(this.fase==='carrera'){const a=this.autos.find(a=>a.jug===j);if(a&&!a.fin&&this.ms()-(j.reub||0)>2500){j.reub=this.ms();this.con(()=>{reubica(a);a.res=(a.res||0)+1})}}break;
  }}
 // llegan controles: se aceptan solo cuadros nuevos y en orden
 mando(con,u){const j=this.de(con);if(!j||u.byteLength<8||u[0]!==1)return;const d=new DataView(u.buffer,u.byteOffset,u.byteLength),seq=d.getUint32(1),n=min(d.getUint8(7),RED.cola*2);if(u.byteLength<8+n*4)return;j.eco=d.getUint16(5);j.ecoT=this.ms();j.ult=j.ecoT;if(j.vuelve){j.vuelve=0;j.seq=max(j.seq,seq-n)}
  const ul=j.cola.length?j.cola[j.cola.length-1].s:j.seq;if(seq>ul+600)return;for(let k=0;k<n;k++){const s=seq-n+1+k;if(s>ul&&s>0)j.cola.push({s,m:cmdLee(d,8+k*4)})}if(j.cola.length>RED.cola*3)j.cola.splice(0,j.cola.length-RED.cola*3)}
 inicioMsg(){return{k:'inicio',num:this.num,n:this.n,cfg:this.cfg,orden:this.autos.map(a=>({id:a.id,nom:a.n,jeep:a.jeep,hum:a.hum,col:a.col}))}}
 larga(){this.num++;this.fase='cuenta';this.reloj=0;this.n=0;this.tC=RED.cuenta;this.res=[];this.fin1=0;this.azar=(SEMILLA*31+this.num*977)>>>0;let k=0;this.autos=[];const js=[...this.jug.values()].filter(j=>j.con);
  const tot=this.cfg.ia?this.cfg.max:js.length;for(let q=0;q<tot-js.length;q++){const r=RIVALES[q%RIVALES.length],a=autoNuevo(k++,100+q,q%3,false);a.n=r[0]+(q>=RIVALES.length?' 2':'');a.col=q%RIVALES.length;a.c=r[1];this.autos.push(a)}
  for(const j of js){const a=autoNuevo(k++,j.id,j.jeep,true);a.n=j.nom;a.jug=j;j.seq=0;j.cola=[];j.cred=0;j.vuelve=0;this.autos.push(a)}
  this.avisa();this.difunde(this.inicioMsg());this.op.cambio?.(this)}
 orden(){return[...this.autos].sort((a,b)=>(a.fin||1e9)-(b.fin||1e9)||avance(b)-avance(a))}
 revisaFin(){if(this.fase!=='carrera')return;const hs=this.autos.filter(a=>a.hum),pend=hs.filter(a=>!a.fin);if(hs.length&&pend.length&&!(this.fin1&&this.reloj-this.fin1>RED.ventana))return;this.fase='fin';this.res=this.orden().map((a,i)=>({id:a.id,nom:a.n,hum:a.hum,jeep:a.jeep,col:a.col,t:a.fin?+a.fin.toFixed(2):0,mv:a.mv?+a.mv.toFixed(2):0,vta:max(0,a.vta),p:i+1}));this.avisa();this.op.cambio?.(this)}
 // un cuadro de simulación a 60 Hz
 tick(){this.n++;const ms=this.ms();for(const j of this.jug.values())if(!j.con&&ms-j.cae>RED.espera*1000)this.saca(j.id);
  if(this.fase==='cuenta'){this.tC-=1/60;for(const j of this.jug.values()){if(j.cola.length){j.seq=j.cola[j.cola.length-1].s;j.cola=[]}}if(this.tC<=0){this.fase='carrera';this.avisa()}}
  else if(this.fase==='carrera'||this.fase==='fin'){this.con(()=>{reloj=this.reloj+=1/60;const dt=1/60;
   for(const a of this.autos){const j=a.jug,v0=a.vta,f0=a.fin;if(!j||a.fin){paso(a,dt)}
    else{ // cada cuadro del cliente vale un paso; el crédito impide adelantar el tiempo mandando de más
     j.cred=min(j.cred+1,RED.cola);let hechos=0;while(j.cola.length&&j.cred>=1&&hechos<4){const c=j.cola.shift();a.m=c.m;j.seq=c.s;paso(a,dt);j.cred--;hechos++}
     if(!hechos&&ms-j.ult>450){a.m=CERO;paso(a,dt);j.cred=max(0,j.cred-1)}}
    if(a.vta>v0&&a.vta>0){const t=this.reloj-(a.tv||0);a.mv=min(a.mv||1e9,t);a.tv=this.reloj}if(a.fin&&!f0&&a.hum&&!this.fin1){this.fin1=this.reloj}}
   topes()});if(this.fase==='carrera'&&this.n%15===0)this.revisaFin()}
  if(this.fase!=='sala'&&this.n%round(60/this.cfg.hz)===0)this.fotos()}
 fotos(){const vez=this.nf=(this.nf||0)+1;if(this.op.difusion){this.op.difusion(fotoEscribe(this,this.autos));return}
  for(const j of this.jug.values()){if(!j.con)continue;const yo2=this.autos.find(a=>a.jug===j),L=this.autos.filter(a=>a===yo2||!yo2||vez%3===0||hypot(a.x-yo2.x,a.z-yo2.z)<260);this.envia(j.con,fotoEscribe(this,L))}}   // los lejanos van a un tercio de la frecuencia
}
/* ====================================================================
   SERVIDOR DE BARRO 4X4 — Node 18 o superior, sin dependencias
   Entrega el juego por HTTP y las salas por WebSocket (/ws). Detrás de un proxy con HTTPS, el cliente usa wss://
   Variables: PORT, ORIGENES (lista separada por comas), PROXY=1 si hay un proxy de confianza delante,
              STUN, TURN_URL y TURN_SECRETO (coturn con use-auth-secret), DENUNCIAS (archivo donde se guardan)
   ==================================================================== */
const http=require('http'),fs=require('fs'),path=require('path'),cr=require('crypto'),E=process.env;
const PUERTO=+(E.PORT||8080),ORIG=((E.ORIGENES||'')+','+(E.RENDER_EXTERNAL_URL||'')).split(',').map(s=>s.trim()).filter(Boolean),MAXSALAS=+(E.MAX_SALAS||60),MAXIP=+(E.MAX_IP||12);
const log=(...a)=>console.log(new Date().toISOString(),...a);
const salas=new Map(),conns=new Set(),porIp=new Map();
// credenciales TURN temporales: el secreto nunca sale del servidor
const ice=()=>{const L=[{urls:(E.STUN||'stun:stun.l.google.com:19302').split(',')}];if(E.TURN_URL&&E.TURN_SECRETO){const username=floor(Date.now()/1000+3600)+':barro';L.push({urls:E.TURN_URL.split(','),username,credential:cr.createHmac('sha1',E.TURN_SECRETO).update(username).digest('base64')})}return L};
const denuncia=d=>{const f=E.DENUNCIAS||path.join(__dirname,'denuncias.jsonl');fs.appendFile(f,JSON.stringify({t:new Date().toISOString(),...d})+'\n',e=>e&&log('No se pudo guardar la denuncia:',e.message));return true};
const PAG=fs.readFileSync([path.join(__dirname,'publico','index.html'),path.join(__dirname,'index.html')].find(f=>fs.existsSync(f)),'utf8').replace('<script>','<script>window.BARRO_SERVIDOR=1</script>\n<script>'),zlib=require('zlib'),PAGZ=zlib.gzipSync(PAG);
const web=http.createServer((q,r)=>{const u=q.url.split('?')[0];r.setHeader('X-Content-Type-Options','nosniff');r.setHeader('Referrer-Policy','no-referrer');
 if(u==='/salud'){r.setHeader('Content-Type','application/json');r.end(JSON.stringify({ok:true,salas:salas.size,jugadores:conns.size}));return}
 if((u==='/'||u==='/index.html')&&(q.method==='GET'||q.method==='HEAD')){r.setHeader('Content-Type','text/html; charset=utf-8');r.setHeader('Cache-Control','no-cache');r.setHeader('Permissions-Policy','microphone=(self), gyroscope=(self), accelerometer=(self), fullscreen=(self)');if(/gzip/.test(q.headers['accept-encoding']||'')){r.setHeader('Content-Encoding','gzip');r.end(PAGZ)}else r.end(PAG);return}
 r.statusCode=404;r.end('No existe')});
/* --- WebSocket mínimo (RFC 6455): texto para mensajes, binario para la carrera --- */
class Con{
 constructor(s,ip){this.s=s;this.ip=ip;this.b=Buffer.alloc(0);this.viva=true;this.fj=20;this.fb=90;this.t=Date.now();this.frag=null;s.setNoDelay(true);s.on('data',d=>this.lee(d));s.on('close',()=>this.fin());s.on('error',()=>this.fin())}
 manda(m){if(this.s.destroyed)return;const bin=m instanceof Uint8Array,p=bin?Buffer.from(m.buffer,m.byteOffset,m.byteLength):Buffer.from(JSON.stringify(m));if(bin&&this.s.writableLength>60000)return;this.marco(bin?2:1,p)}   // si la red va atrasada se saltan fotos, no mensajes
 marco(op,p){const n=p.length,h=n<126?Buffer.from([128|op,n]):n<65536?Buffer.from([128|op,126,n>>8,n&255]):(()=>{const b=Buffer.alloc(10);b[0]=128|op;b[1]=127;b.writeBigUInt64BE(BigInt(n),2);return b})();this.s.write(Buffer.concat([h,p]))}
 cierra(c=1000){try{const b=Buffer.alloc(2);b.writeUInt16BE(c);this.marco(8,b)}catch{}this.s.end();setTimeout(()=>this.s.destroy(),500).unref()}
 lee(d){this.b=this.b.length?Buffer.concat([this.b,d]):d;for(;;){const b=this.b;if(b.length<2)return;const op=b[0]&15,fin=b[0]&128,mk=b[1]&128;let n=b[1]&127,o=2;if(!mk||b[0]&112)return this.cierra(1002);if(n===126){if(b.length<4)return;n=b.readUInt16BE(2);o=4}else if(n===127)return this.cierra(1009);if(n>16384)return this.cierra(1009);if(b.length<o+4+n)return;const k=b.subarray(o,o+4),p=Buffer.from(b.subarray(o+4,o+4+n));for(let i=0;i<n;i++)p[i]^=k[i&3];this.b=b.subarray(o+4+n);
   if(op===8)return this.cierra();if(op===9){this.marco(10,p);continue}if(op===10){this.viva=true;continue}if(op===0){if(!this.frag)return this.cierra(1002);this.frag.p=Buffer.concat([this.frag.p,p]);if(this.frag.p.length>16384)return this.cierra(1009);if(fin){const f=this.frag;this.frag=null;this.mens(f.op,f.p)}continue}if(!fin){this.frag={op,p};continue}this.mens(op,p)}}
 mens(op,p){const a=Date.now(),dt=(a-this.t)/1000;this.t=a;this.fj=min(20,this.fj+dt*10);this.fb=min(90,this.fb+dt*70);
  if(op===2){if((this.fb-=1)<0)return;this.sala?.mando(this,new Uint8Array(p));return}
  if((this.fj-=1)<-40)return this.cierra(1008);if(this.fj<0)return;let m;try{m=JSON.parse(p.toString('utf8'))}catch{return}if(m&&typeof m==='object')pide(this,m)}
 fin(){if(!conns.delete(this))return;const n=(porIp.get(this.ip)||1)-1;n?porIp.set(this.ip,n):porIp.delete(this.ip);this.sala?.cae(this)}}
// límite de intentos por dirección: crear salas y adivinar códigos
const cupos=new Map(),cupo=(ip,k,max,seg)=>{const q=ip+k,a=Date.now(),v=cupos.get(q);if(!v||a>v.h){cupos.set(q,{n:1,h:a+seg*1000});return true}return++v.n<=max};
const lista=()=>[...salas.values()].filter(s=>!s.cfg.priv&&s.fase==='sala'&&s.jug.size&&s.jug.size<s.cfg.max).slice(0,40).map(s=>s.publica());
const envia=(c,m)=>c.manda(m);
const crea=(c,m)=>{if(salas.size>=MAXSALAS){envia(c,{k:'error',m:'El servidor está lleno. Prueba en unos minutos.'});return}if(!cupo(c.ip,'crea',12,300)){envia(c,{k:'error',m:'Creaste muchas salas seguidas. Espera unos minutos.'});return}let cod;do cod=codigoNuevo();while(salas.has(cod));const s=new Sala(cod,m.cfg,envia,{ice,denuncia,modo:'servidor'});salas.set(cod,s);mete(c,s,m)};
const mete=(c,s,m)=>{if(c.sala){const a=c.sala.de(c);if(a)c.sala.saca(a.id)}c.sala=null;if(s.entra(c,m))c.sala=s};
const pide=(c,m)=>{if(m.k==='ping'){envia(c,{k:'pong',t:+m.t||0});return}if(m.k==='lista'){envia(c,{k:'lista',s:lista()});return}
 if(m.k==='crea'){crea(c,m);return}
 if(m.k==='entra'){const cod=String(m.cod||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6),s=salas.get(cod);if(!s){if(!cupo(c.ip,'cod',10,60)){envia(c,{k:'error',m:'Demasiados códigos incorrectos. Espera un minuto.'});return}envia(c,{k:'error',m:'No hay ninguna sala con ese código.',nosala:1});return}mete(c,s,m);return}
 if(m.k==='busca'){const s=[...salas.values()].filter(s=>!s.cfg.priv&&s.fase==='sala'&&s.jug.size&&s.jug.size<s.cfg.max).sort((a,b)=>b.jug.size-a.jug.size)[0];s?mete(c,s,m):crea(c,{...m,cfg:{...m.cfg,priv:false}});return}
 c.sala?.recibe(c,m);if(m.k==='sale')c.sala=null};
web.on('upgrade',(q,s)=>{const ip=E.RENDER?String(q.headers['x-forwarded-for']||'').split(',')[0].trim()||q.socket.remoteAddress:E.PROXY?String(q.headers['x-forwarded-for']||'').split(',').pop().trim()||q.socket.remoteAddress:q.socket.remoteAddress,no=(c,t)=>{s.end(`HTTP/1.1 ${c} ${t}\r\nConnection: close\r\n\r\n`)};
 if(q.url.split('?')[0]!=='/ws'||(q.headers.upgrade||'').toLowerCase()!=='websocket')return no(400,'Bad Request');const o=q.headers.origin;let host='';try{host=o?new URL(o).host:''}catch{}if(o&&host!==q.headers.host&&!ORIG.includes(o))return no(403,'Forbidden');if((porIp.get(ip)||0)>=MAXIP||conns.size>=MAXSALAS*8)return no(429,'Too Many Requests');const k=q.headers['sec-websocket-key'];if(!k)return no(400,'Bad Request');
 s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+cr.createHash('sha1').update(k+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');porIp.set(ip,(porIp.get(ip)||0)+1);conns.add(new Con(s,ip))});
setInterval(()=>{for(const c of conns){if(!c.viva){c.s.destroy();continue}c.viva=false;c.marco(9,Buffer.alloc(0))}const a=Date.now();for(const[k,v]of cupos)if(a>v.h)cupos.delete(k);for(const[k,s]of salas)if(!s.jug.size&&s.ms()-s.vacia>5000)salas.delete(k)},8000).unref();
// reloj fijo de 60 Hz: no depende de cuántos cuadros dibuje cada jugador
let sigT=performance.now();const carga={ms:0};const late=()=>{const a=performance.now();let n=0;while(sigT<=a&&n++<8){for(const s of salas.values())try{s.tick()}catch(e){if((s.err=(s.err||0)+1)<3)log('Error en sala',e);if(s.err>60)for(const j of[...s.jug.keys()])s.saca(j,'La sala se cerró por un error.')}sigT+=1000/60}if(sigT<a-250)sigT=a;carga.ms=carga.ms*.98+(performance.now()-a)*.02;setTimeout(late,max(1,sigT-performance.now()))};
{const t=performance.now();for(const _ of generaTerreno());for(const _ of pueblaMundo());log('Circuito listo en',round(performance.now()-t),'ms')}
web.listen(PUERTO,()=>{log('Barro 4x4 en el puerto',PUERTO);late();process.send?.('listo')});
for(const s of['SIGTERM','SIGINT'])process.on(s,()=>{for(const c of conns)c.cierra(1001);setTimeout(()=>process.exit(0),300)});
