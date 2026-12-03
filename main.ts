import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
import{join}from'node:path';
const[DV,VL,RF,NM,NA,NU,CR]=['#DIV/0!','#VALUE!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'].map(e=>({e}));
const ie=v=>v?.e,ko=(c,r)=>r*32+c,cr=s=>[s.charCodeAt(0)-64,+s.slice(1)],{min,max,floor:fl}=Math,EPOCH=Date.UTC(1899,11,30);
const isN=v=>typeof v==='number',isS=v=>typeof v==='string',isB=v=>typeof v==='boolean',ok=(v,f)=>ie(v)?v:f(v);
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const NUM=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
function parse(src){
const ts=[];let m,i=0;TOK.lastIndex=0;
while(TOK.lastIndex<src.length&&(m=TOK.exec(src)))ts.push(m);
const op=v=>ts[i]?.[5]===v,bin=(n,o)=>()=>{let a=n();while(ts[i]&&o.includes(ts[i][5]?.[0]))a=['b',ts[i++][5],a,n()];return a;};
const prim=()=>{
const t=ts[i++];
if(t[1]||t[2])return['l',t[1]?+t[1]:t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){const[p,q=p]=t[3].replaceAll('$','').split(':').map(cr);return['g',[min(p[0],q[0]),min(p[1],q[1]),max(p[0],q[0]),max(p[1],q[1])],p===q];}
if(t[4]){const w=t[4].toUpperCase(),a=[];if(!op('('))return w==='TRUE'||w==='FALSE'?['l',w==='TRUE']:['x'];for(i++;!op(')');op(',')&&i++)a.push(cmp());return i++,['f',w,a];}
const e=cmp();return i++,e;
};
const un=()=>op('-')||op('+')?['u',ts[i++][5],un()]:prim();
const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a;};
const cmp=bin(bin(bin(bin(bin(pct,'^'),'*/'),'+-'),'&'),'=<>');
return cmp();
}
let m,u,p,o;
const fin=x=>isFinite(x)?x:NU;
const toN=v=>isN(v)?v:v===null?0:ie(v)?v:isB(v)?+v:(m=NUM.exec(v))?+m[1]/(m[2]?100:1):VL;
const toS=v=>isS(v)?v:v===null?'':ie(v)?v:isB(v)?(v?'TRUE':'FALSE'):''+ +v.toPrecision(15);
const toB=v=>isB(v)||ie(v)?v:v===null?false:isN(v)?v!==0:(u=v.toUpperCase())==='TRUE'?true:u==='FALSE'?false:VL;
const rk=v=>isN(v)?0:isS(v)?1:2,rect=n=>n[0]==='g'?n[1]:null,z0=v=>isN(v)?0:isS(v)?'':false;
const ord=(a,b)=>{a??=z0(b);b??=z0(a);const ra=rk(a),rb=rk(b);if(ra!==rb)return ra-rb;if(ra===1){const x=a.toLowerCase(),y=b.toLowerCase();return+(x>y)-+(x<y);}return+(+a>+b)-+(+a<+b);};
const sum=xs=>xs.reduce((s,x)=>s+x,0),ext=(xs,hi)=>xs.reduce((z,x)=>(hi?x>z:x<z)?x:z,xs[0]??0);
const fmt=v=>ie(v)?v.e:isB(v)?(v?'TRUE':'FALSE'):isS(v)?JSON.stringify(v):v===null?'0':''+(v||0);
function evalBook(text,asts){
const at=new Map(),fms=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=cr(ref),f=s[0]==='=';
let a;if(f){const q=s.slice(1);a=asts.get(q);if(!a)asts.set(q,a=parse(q));}
const x=f?{ref,c,r,f,a,d:[]}:{v:s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s};
at.set(ko(c,r),x);if(f)fms.push(x);
}
const dep=(n,o)=>{if(n[0]==='g'){const[c1,r1,c2,r2]=n[1];for(const g of fms)g.c>=c1&&g.c<=c2&&g.r>=r1&&g.r<=r2&&o.add(g);}else for(const x of n)x?.pop&&dep(x,o);};
for(const f of fms){const o=new Set();dep(f.a,o);f.d=[...o];}
let idx=1;const st=[];
const vis=v=>{v.i=v.l=idx++;st.push(v);v.o=1;for(const w of v.d)!w.i?(vis(w),v.l=min(v.l,w.l)):w.o&&(v.l=min(v.l,w.i));if(v.l===v.i){const c=[];let w;do{(w=st.pop()).o=0;c.push(w);}while(w!==v);if(c[1]||v.d.includes(v))for(const x of c)x.circ=1;}};
for(const f of fms)if(!f.i)vis(f);
const cv=(c,r)=>{const x=at.get(ko(c,r));return!x?null:!x.f?x.v:x.circ?CR:'v'in x?x.v:(x.v=ev(x.a)??0);};
const wn=a=>ok(toN(ev(a)),Math.trunc);
const all=([c1,r1,c2,r2])=>{const z=[];for(let r=r1;r<=r2;r++)for(let c=c1;c<=c2;c++)z.push(cv(c,r));return z;};
const nums=args=>{const z=[];for(const a of args){const q=rect(a);if(q){for(const v of all(q)){if(ie(v))return v;if(isN(v))z.push(v);}}else{const v=toN(ev(a));if(ie(v))return v;z.push(v);}}return z;};
const look=(v,list,t)=>{let f=-1,rv=rk(v);for(let k=0;k<list.length;k++){const x=list[k];if(x===null||ie(x)||rk(x)!==rv)continue;const c=ord(x,v);if(!t){if(!c)return k;}else if(t===1?c<=0:c>=0)f=k;else break;}return f;};
const lk=(a,fn)=>{const v=ev(a[0]);if(ie(v))return v;if(v===null)return NA;const q=rect(a[1]);return q?fn(v,q):VL;};
const side=(a,left)=>ok(toS(ev(a[0])),t=>ok(a[1]?wn(a[1]):1,n=>n<0?VL:left?t.slice(0,n):n?t.slice(-n):''));
const part=(a,k)=>ok(toN(ev(a[0])),n=>(n=fl(n))>=61&&n<=2958465?new Date(EPOCH+n*864e5)['getUTC'+['FullYear','Month','Date'][k]]()+!(k-1):NU);
const F={
__proto__:null,
SUM:a=>ok(nums(a),x=>fin(sum(x))),
AVERAGE:a=>ok(nums(a),x=>x.length?fin(sum(x)/x.length):DV),
MIN:a=>ok(nums(a),x=>ext(x,0)),
MAX:a=>ok(nums(a),x=>ext(x,1)),
COUNT:a=>a.reduce((n,x)=>n+(rect(x)?all(rect(x)).filter(isN).length:+(isN(u=ev(x))||isB(u)||(isS(u)&&NUM.test(u)))),0),
IF:[2,3,a=>ok(toB(ev(a[0])),c=>c?ev(a[1]):a[2]?ev(a[2]):false)],
VLOOKUP:[3,4,a=>lk(a,(v,[c1,r1,c2,r2])=>ok(wn(a[2]),c=>ok(a[3]?toB(ev(a[3])):true,ap=>c<1?VL:c>c2-c1+1?RF:(k=>k<0?NA:cv(c1+c-1,r1+k))(look(v,all([c1,r1,c1,r2]),ap?1:0)))))],
INDEX:[2,3,a=>{const q=rect(a[0]);if(!q)return VL;const[c1,r1,c2,r2]=q;let r=wn(a[1]),c=1;if(ie(r))return r;if(a[2]){c=wn(a[2]);if(ie(c))return c;}else if(r1===r2&&c2>c1){c=r;r=1;}return r<1||c<1?VL:r>r2-r1+1||c>c2-c1+1?RF:cv(c1+c-1,r1+r-1);}],
MATCH:[2,3,a=>lk(a,(v,q)=>ok(a[2]?wn(a[2]):1,t=>q[1]!==q[3]&&q[0]!==q[2]?NA:(k=>k<0?NA:k+1)(look(v,all(q),Math.sign(t)))))],
CONCAT:a=>{let s='';for(const x of a)for(const v of rect(x)?all(rect(x)):[ev(x)]){const t=toS(v);if(ie(t))return t;s+=t;}return s;},
LEFT:[1,2,a=>side(a,1)],RIGHT:[1,2,a=>side(a,0)],
LEN:[1,1,a=>ok(toS(ev(a[0])),t=>t.length)],
DATE:[3,3,a=>ok(wn(a[0]),y=>ok(wn(a[1]),m=>ok(wn(a[2]),d=>y>=1900&&y<=9999&&(p=(Date.UTC(y,m-1,d)-EPOCH)/864e5)>=61&&p<=2958465?p:NU)))],
YEAR:[1,1,a=>part(a,0)],MONTH:[1,1,a=>part(a,1)],DAY:[1,1,a=>part(a,2)],
};
function ev(n){
const k=n[0];
if(k==='l')return n[1];
if(k==='g')return n[2]?cv(n[1][0],n[1][1]):VL;
if(k==='x')return NM;
if(k==='u')return n[1]==='+'?ev(n[2]):ok(toN(ev(n[2])),x=>x?-x:0);
if(k==='p')return ok(toN(ev(n[1])),x=>x/100);
if(k==='f'){const e=F[n[1]];return!e?NM:e.pop?n[2].length<e[0]||n[2].length>e[1]?VL:e[2](n[2]):e(n[2]);}
const op=n[1],a=ev(n[2]),b=ev(n[3]);
if(op==='&')return ok(toS(a),s=>ok(toS(b),t=>s+t));
if('=<>'.includes(op[0]))return ie(a)?a:ie(b)?b:(o=ord(a,b),op==='='?!o:op==='<>'?!!o:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0);
return ok(toN(a),x=>ok(toN(b),y=>op==='+'?fin(x+y):op==='-'?fin(x-y):op==='*'?fin(x*y):op==='/'?(y?fin(x/y):DV):!x&&!y?NU:!x&&y<0?DV:isNaN(p=x**y)?NU:fin(p)));
}
return fms.map(f=>`${f.ref}\t${fmt(cv(f.c,f.r))}\n`).join('');
}
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output',asts=new Map();
for(const id of readdirSync(I).sort()){mkdirSync(join(O,id),{recursive:true});writeFileSync(join(O,id,'values.txt'),evalBook(readFileSync(join(I,id,'workbook.txt'),'utf8'),asts));}
