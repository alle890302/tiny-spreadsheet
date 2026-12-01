import fs from'node:fs';
const DV='#DIV/0!',VL='#VALUE!',NM='#NAME?',NA='#N/A',NU='#NUM!',CI='#CIRC!',D0=-2209161600000;
const E=c=>({e:c}),tr=(f,x)=>{try{return f(x)}catch{}};
const N=v=>{if(typeof v!='string')return +v;const m=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)(%?)\s*$/.exec(v);if(!m)throw E(VL);return +m[1]/(m[2]?100:1);}
const S=v=>typeof v=='number'?''+(+v.toPrecision(15)):typeof v=='string'?v:v==null?'':v?'TRUE':'FALSE';
const B=v=>{if(typeof v!='string')return !!v;const i=['true','false'].indexOf(v.toLowerCase());if(i<0)throw E(VL);return!i;}
const C=(a,b)=>{const z=(v,o)=>v===null?{number:0,string:'',boolean:false}[typeof o]:v,R=v=>typeof v=='number'?0:typeof v=='string'?1:2;a=z(a,b);b=z(b,a);const x=R(a),y=R(b);if(x!=y)return x-y;if(!x)return Math.sign(a-b);if(x==1)return(a=a.toLowerCase())<(b=b.toLowerCase())?-1:a>b?1:0;return a-b;}
const tk=s=>s.match(/"((?:""|[^"])*)"|\$?[A-Za-z]+\$?\d*|\d*\.?\d+|<=|>=|<>|\S/g).map(x=>x[0]=='"'?['s',x.slice(1,-1).replace(/""/g,'"')]:!isNaN(+x)?['n',+x]:/^[A-Za-z$]/.test(x)?['w',x]:['o',x]);
const u=f=>[f.charCodeAt(0)-65,+f.slice(1)];
const y=(c,r)=>String.fromCharCode(65+c)+r;
const q=n=>{if(!'rR'.includes(n[0]))throw E(VL);const A=u(n[1]),B=u(n[2]||n[1]),a=Math.min(A[0],B[0]),b=A[0]+B[0]-a,c=Math.min(A[1],B[1]),d=A[1]+B[1]-c,o=[];for(let r=c;r<=d;r++)for(let x=a;x<=b;x++)o.push(y(x,r));return[o,b-a+1,d-c+1,a,c];}
const ps=s=>{
 const T=tk(s);let p=0;
 const BP={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
 const io=v=>T[p]?.[0]=='o'&&T[p][1]==v;
 const E=m=>{let l=U(),t,b;while((t=T[p])&&t[0]=='o'&&(b=BP[t[1]])&&b>=m){p++;l=[t[1],l,E(b+1)];}return l;}
 function U(){if(io('-')||io('+'))return['u',T[p++][1],U()];let l=R();while(io('%')){p++;l=['%',l];}return l;}
 const rf=x=>{const m=/^\$?([A-Z])\$?(\d+)$/.exec(x.toUpperCase());return m&&m[1]+ +m[2];}
 function R(){
  const t=T[p++];
  if(!t)return['v',0];
  if('ns'.includes(t[0]))return['v',t[1]];
  if(t[0]=='o'){if(t[1]!='(')return['v',0];const e=E(0);p++;return e;}
  const w=t[1].toUpperCase();
  if(w=='TRUE'||w=='FALSE')return['v',w=='TRUE'];
  if(io('(')){p++;const a=[];while(!io(')')){a.push(E(0));if(!io(','))break;p++;}p++;return['f',w,a];}
  const r=rf(t[1]);
  if(r){if(io(':')){p++;const g=rf(T[p++][1]);return['R',r,g];}return['r',r];}
  return['n',w];
 }
 return E(0);
}
const solve=txt=>{
 const fo={},va={};
 for(const line of txt.split('\n')){
  if(!line)continue;
  const[ref,c='']=line.split('\t');
  if(c[0]=='='){fo[ref]=ps(c.slice(1));}
  else va[ref]=c[0]=="'"?c.slice(1):{TRUE:true,FALSE:false}[c]??(/^-?\d+(\.\d+)?$/.test(c)?+c:c);
 }
 const cyc={},st=[];
 const cv=r=>{if(!(r in fo))return va[r]??null;if(cyc[r])throw E(CI);const i=st.indexOf(r);if(i>=0){st.slice(i).forEach(x=>cyc[x]=1);throw E(CI);}st.push(r);try{return ev(fo[r]);}finally{st.pop();}}
 const ev=n=>{
  const k=n[0];
  if(k=='v')return n[1];
  if(k=='r')return cv(n[1]);
  if(k=='R')throw E(VL);
  if(k=='n')throw E(NM);
  if(k=='%')return N(ev(n[1]))/100;
  if(k=='u')return n[1]=='+'?ev(n[2]):-N(ev(n[2]));
  if(k=='f'){const f=F[n[1]],a=n[2];if(!f||a.length<f[0]||a.length>f[1])throw E(!f?NM:VL);return f[2](a);}
  const o=k,l=ev(n[1]),r=ev(n[2]);
  if(o=='&')return S(l)+S(r);
  if('=<>'.includes(o[0])){const d=C(l,r);return o=='<>'?d!=0:o=='='?d==0:o=='<'?d<0:o=='>'?d>0:o=='<='?d<=0:d>=0;}
  const a=N(l),b=N(r);let s;
  if(o=='+')s=a+b;else if(o=='-')s=a-b;else if(o=='*')s=a*b;else if(o=='/'){if(!b)throw E(DV);s=a/b;}
  else{if(!a&&b<=0)throw E(b?DV:NU);s=Math.pow(a,b);}
  if(!isFinite(s))throw E(NU);return s;
 }
 const isR=g=>'rR'.includes(g[0]);
 const ns=a=>{const o=[];for(const g of a){if(isR(g))o.push(...q(g)[0].map(cv).filter(v=>typeof v=='number'));else o.push(N(ev(g)));}return o;}
 function lk(v,K,ty,st){let best=-1;for(let i=0,j=0;i<K.length;i+=st||1,j++){const c=tr(cv,K[i]);if(c==null||typeof c!=typeof v)continue;const d=C(c,v);if(!ty){if(!d)return j;}else if(d*ty<=0)best=j;else break;}return best;}
 const rd=g=>Math.trunc(N(ev(g)));
 const sm=z=>{let s=0;for(const x of z)s+=x;if(!isFinite(s))throw E(NU);return s;};
 const mm=(z,f)=>z.length?f(...z):0;
 const lr=(a,r)=>{const s=S(ev(a[0])),m=a[1]?rd(a[1]):1;if(m<0)throw E(VL);return r?m?s.slice(-m):'':s.slice(0,m);};
 const ym=(g,w)=>{const s=Math.floor(N(ev(g)));if(s<61||s>2958465)throw E(NU);const d=new Date(D0+s*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][w];};
 const bd=(x,m)=>{if(x<1)throw E(VL);if(x>m)throw E('#REF!');};
 const F={
  SUM:[1,9,a=>sm(ns(a))],
  AVERAGE:[1,9,a=>{const z=ns(a);if(!z.length)throw E(DV);return sm(z)/z.length;}],
  MIN:[1,9,a=>mm(ns(a),Math.min)],
  MAX:[1,9,a=>mm(ns(a),Math.max)],
  COUNT:[1,9,a=>{let c=0;const h=v=>{if(typeof v!='string'&&v!=null)c++;else if(typeof v=='string'&&tr(N,v)!=null)c++;};for(const g of a){if(isR(g))q(g)[0].forEach(k=>typeof tr(cv,k)=='number'&&c++);else h(tr(ev,g));}return c;}],
  CONCAT:[1,9,a=>{let s='';for(const g of a){if(isR(g))for(const k of q(g)[0])s+=S(cv(k));else s+=S(ev(g));}return s;}],
  IF:[2,3,a=>ev(B(ev(a[0]))?a[1]:a[2]||['v',false])],
  VLOOKUP:[3,4,a=>{const v=ev(a[0]);if(v==null)throw E(NA);const d=q(a[1]),ci=rd(a[2]);bd(ci,d[1]);const p=lk(v,d[0],a[3]?B(ev(a[3]))?1:0:1,d[1]);if(p<0)throw E(NA);return cv(y(d[3]+ci-1,d[4]+p));}],
  INDEX:[2,3,a=>{const d=q(a[0]);let ri=rd(a[1]),ci=a[2]?rd(a[2]):1;if(a[2]==null&&d[2]==1&&d[1]>1){ci=ri;ri=1;}bd(ri,d[2]);bd(ci,d[1]);return cv(y(d[3]+ci-1,d[4]+ri-1));}],
  MATCH:[2,3,a=>{const v=ev(a[0]);if(v==null)throw E(NA);const d=q(a[1]),ty=a[2]?Math.sign(rd(a[2])):1;if(d[2]>1&&d[1]>1)throw E(NA);const p=lk(v,d[0],ty);if(p<0)throw E(NA);return p+1;}],
  LEFT:[1,2,a=>lr(a,0)],
  RIGHT:[1,2,a=>lr(a,1)],
  LEN:[1,1,a=>S(ev(a[0])).length],
  DATE:[3,3,a=>{const w=a.map(rd),s=(Date.UTC(w[0],w[1]-1,w[2])-D0)/864e5;if(s<61||s>2958465)throw E(NU);return s;}],
  YEAR:[1,1,a=>ym(a[0],0)],
  MONTH:[1,1,a=>ym(a[0],1)],
  DAY:[1,1,a=>ym(a[0],2)]
 };
 return Object.keys(fo).map(f=>{let v;try{v=cv(f)}catch(e){v=e}return f+'\t'+(v==null?'0':typeof v=='number'?''+v:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?(v?'TRUE':'FALSE'):v.e)+'\n'}).join('');
}
const I=process.env.MAKEFUN_INPUT_DIR||'/input',O=process.env.MAKEFUN_OUTPUT_DIR||'/output';
for(const id of fs.readdirSync(I)){fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',solve(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
