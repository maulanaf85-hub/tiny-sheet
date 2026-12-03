import{mkdirSync,readdirSync,readFileSync,writeFileSync}from'node:fs';
const E=process.env,I=E.MAKEFUN_INPUT_DIR??'/input',O=E.MAKEFUN_OUTPUT_DIR??'/output';
const V={e:'#VALUE!'},D={e:'#DIV/0!'},U={e:'#NUM!'},C={e:'#CIRC!'},A={e:'#NAME?'},T={e:'#REF!'},P={e:'#N/A'},isE=v=>v&&v.e;
let m,s,t,x,y,v,DS,a,e,o,p,q,f,w,k,j,r,c,n,ts,i;
const TOK=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d*(?::\$?[A-Z]\$?[1-9]\d*)?)|([A-Za-z_]\w*)|(<>|<=|>=|\S))/y;
const at=v=>[v.charCodeAt(0)-64,+v.slice(1)];
function parse(src){
DS=[];
ts=[];i=0;
TOK.lastIndex=0;
while(m=TOK.exec(src))ts.push(m);
const op=v=>ts[i]?.[5]==v;
const bin=(n,o)=>()=>{a=n();while(o.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,n()];return a};
const prim=()=>{
q=ts[i++];
if(q[1])return['l',+q[1]];
if(q[2])return['l',q[2].slice(1,-1).replaceAll('""','"')];
if(q[3]){const[p,r=p]=q[3].replaceAll('$','').split(':').map(at),g=[Math.min(p[0],r[0]),Math.min(p[1],r[1]),Math.max(p[0],r[0]),Math.max(p[1],r[1])];DS.push(g);return['g',g,p==r]}
if(q[4]){const w=q[4].toUpperCase(),b=[];if(!op('('))return['l',{TRUE:true,FALSE:false}[w]??A];for(i++;!op(')');op(',')&&i++)b.push(c());i++;return['f',w,b]}
e=c();return i++,e;
};
const pct=()=>{a=op('-')||op('+')?['n',ts[i++][5],pct()]:prim();for(;op('%');i++)a=['p',a];return a};
let c=pct;for(const o of['^','*/','+-','&'])c=bin(c,[...o]);c=bin(c,['=','<>','<','>','<=','>=']);
return c();
}
for(const id of readdirSync(I)){
const text=''+readFileSync(I+'/'+id+'/workbook.txt');
const cells=[],order=[];
for(const line of text.split('\n'))if(line){
const[ref,s]=line.split('\t'),[c,r]=at(ref),o={};
if(s[0]=='=')(o.ast=parse(s.slice(1)),o.ds=DS),order.push([ref,c,r]);
else o.v=s[0]=="'"?s.slice(1):{TRUE:true,FALSE:false}[s]??(s&&s==+s?+s:s);
cells[r*32+c]=o;
}
const deps={};
cells.forEach((o,k)=>{if(!o.ds)return;const d=new Set();for(q of o.ds)for(r=q[1];r<=q[3];r++)for(c=q[0];c<=q[2];c++){j=r*32+c;if(cells[j]?.ast)d.add(j)}deps[k]=d});
for(k in deps){const e=new Set();q=[...deps[k]];while(q.length){w=q.pop();if(w==k){cells[k].cyc=1;break}e.has(w)||(e.add(w),q.push(...deps[w]))}}
const get=(c,r)=>{
const k=r*32+c,o=cells[k];
return!o?null:!o.ast?o.v:o.cyc?C:o.v??(o.v=ev(o.ast)??0);
};
const N=v=>typeof v=='number'?v:v==null?0:isE(v)?v:typeof v=='boolean'?+v:(m=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v))?+m[1]/(m[2]?100:1):V;
const S=v=>typeof v=='string'?v:v==null?'':isE(v)?v:typeof v=='boolean'?v?'TRUE':'FALSE':''+ +v.toPrecision(15);
const B=v=>typeof v=='boolean'?v:isE(v)?v:v==null?false:typeof v=='number'?!!v:{TRUE:true,FALSE:false}[v.toUpperCase()]??V;
const fin=v=>isFinite(v)?v:U;
const R=v=>({number:0,string:1})[typeof v]??2;
const ord=(a,b)=>{
if(a==null)a=[0,'',false][R(b)];
if(b==null)b=[0,'',false][R(a)];
p=R(a),q=R(b);if(p!=q)return p-q;
if(p==1)a=a.toLowerCase(),b=b.toLowerCase();
return a<b?-1:a>b?1:0;
};
const rect=n=>n[0]=='g'?n[1]:null;
const all=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(get(c,r));return o};
const W=a=>(v=N(ev(a)),isE(v)?v:Math.trunc(v));
const G=(l,h,f)=>a=>a.length<l||a.length>h?V:f(a);
const su=o=>o.reduce((s,v)=>s+v,0);
const H=f=>a=>{const o=[];for(n of a){q=rect(n);if(q)for(v of all(q)){if(isE(v))return v;typeof v=='number'&&o.push(v)}else{if(isE(v=N(ev(n))))return v;o.push(v)}}return f(o)};
const look=(v,l,t)=>{f=-1;w=R(v);for(k=0;k<l.length;k++){a=l[k];if(a==null||isE(a)||R(a)!=w)continue;o=ord(a,v);if(!o){if(!t)return k;f=k}else if(t&&(t>0)==(o<0))f=k;else if(t)break}return f};
const part=k=>G(1,1,a=>{n=N(ev(a[0]));if(isE(n))return n;if((n=Math.floor(n))<61||n>2958465)return U;const d=new Date((n-25569)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]});
const side=L=>G(1,2,a=>{const t=S(ev(a[0]));if(isE(t))return t;n=a[1]?W(a[1]):1;if(isE(n))return n;if(n<0)return V;return L?t.slice(0,n):n?t.slice(-n):''});
const F={
SUM:H(o=>fin(su(o))),
AVERAGE:H(o=>o.length?fin(su(o)/o.length):D),
MIN:H(o=>o.length?Math.min(...o):0),
MAX:H(o=>o.length?Math.max(...o):0),
COUNT:a=>{let n=0;for(e of a){q=rect(e);if(q)for(v of all(q))n+=typeof v=='number';else{v=ev(e);n+=typeof v=='number'||typeof v=='boolean'||typeof v=='string'&&!isE(N(v))}}return n},
IF:G(2,3,a=>{c=B(ev(a[0]));return isE(c)?c:c?ev(a[1]):a[2]?ev(a[2]):false}),
VLOOKUP:G(3,4,a=>{const v=ev(a[0]);if(isE(v))return v;if(v==null)return P;const q=rect(a[1]);if(!q)return V;const c=W(a[2]);if(isE(c))return c;const p=a[3]?B(ev(a[3])):true;if(isE(p))return p;if(c<1)return V;if(c>q[2]-q[0]+1)return T;k=look(v,all([q[0],q[1],q[0],q[3]]),p?1:0);return k<0?P:get(q[0]+c-1,q[1]+k)}),
INDEX:G(2,3,a=>{const q=rect(a[0]);if(!q)return V;let r=W(a[1]);if(isE(r))return r;c=1;if(a[2]){c=W(a[2]);if(isE(c))return c}else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)return V;if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)return T;return get(q[0]+c-1,q[1]+r-1)}),
MATCH:G(2,3,a=>{const v=ev(a[0]);if(isE(v))return v;if(v==null)return P;const q=rect(a[1]);if(!q)return V;let t=1;if(a[2]){t=W(a[2]);if(isE(t))return t;t=Math.sign(t)}if(q[1]!=q[3]&&q[0]!=q[2])return P;k=look(v,all(q),t);return k<0?P:k+1}),
CONCAT:a=>{let s='';for(n of a){q=rect(n);for(v of q?all(q):[ev(n)]){if(isE(t=S(v)))return t;s+=t}}return s},
LEFT:side(1),RIGHT:side(0),
LEN:G(1,1,a=>{t=S(ev(a[0]));return isE(t)?t:t.length}),
DATE:G(3,3,a=>{p=a.map(W);for(w of p)if(isE(w))return w;const[y,mo,d]=p;if(y<1900||y>9999)return U;const z=y*12+mo-1,yy=Math.floor(z/12),s=new Date(0).setUTCFullYear(yy,z-yy*12,1)/864e5+25569+d-1;return s!=s||s<61||s>2958465?U:s}),
YEAR:part(0),MONTH:part(1),DAY:part(2),
};
function bin(op,a,b){
if(op=='&')return isE(s=S(a))?s:isE(t=S(b))?t:s+t;
if('=<><=>=>'.includes(op)){if(isE(a))return a;if(isE(b))return b;o=ord(a,b);return op=='='?o==0:op=='<>'?o!=0:op=='<'?o<0:op=='>'?o>0:op=='<='?o<=0:o>=0}
if(isE(x=N(a)))return x;
if(isE(y=N(b)))return y;
if(op=='+'||op=='-'||op=='*')return fin(op=='+'?x+y:op=='-'?x-y:x*y);
if(op=='/')return y==0?D:fin(x/y);
if(!x&&1/x>0)return y<0?D:y?0:U;
p=x**y;return p!=p?U:fin(p);
}
function ev(n){
const[k,a,b,c]=n;
if(k=='l')return a;
if(k=='g')return b?get(a[0],a[1]):V;
if(k=='n')return a=='+'?ev(b):(x=N(ev(b)),isE(x)?x:x==0?0:-x);
if(k=='p')return(x=N(ev(a)),isE(x)?x:x/100);
if(k=='f')return F[a]?F[a](b):A;
return bin(a,ev(b),ev(c));
}
const fmt=v=>isE(v)?v.e:typeof v=='string'?JSON.stringify(v):typeof v=='boolean'?v?'TRUE':'FALSE':''+(v||0);
mkdirSync(O+'/'+id,{recursive:true});
writeFileSync(O+'/'+id+'/values.txt',order.map(([f,c,r])=>f+'\t'+fmt(get(c,r))+'\n').join(''));
}
