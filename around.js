// บริเวณรอบที่ดินแบบหยาบ วางตามภาพดาวเทียม หน่วยเป็นพิกเซลของภาพ แล้วแปลงเป็นเมตรจากหมุด 1
// อาคาร: [กลาง x, กลาง y, กว้าง, ลึก, มุมเอียง, สูงผนัง (ม.), สีหลังคา]
const AROUND={
b:[[479,469,48,20,-25,2.8,'#85827d'],[522,468,24,56,-25,3.2,'#8f8a83'],[506,496,38,18,-25,2.6,'#8b8781'],[543,466,16,26,-25,2.6,'#7d7a78'],
[606,456,32,25,-20,2.8,'#b06a42'],[638,452,28,22,-20,2.8,'#b08f93'],[651,609,22,21,-22,2.8,'#b9764f'],[714,634,34,29,-20,3,'#b9764f'],[694,641,14,27,-20,2.7,'#b9764f'],[681,649,16,25,-22,2.6,'#a3a3a6'],[709,675,14,12,-22,2.4,'#c9c7c2'],
[810,59,69,107,-21,6,'#cfc9c0'],[627,130,47,56,-26,5,'#d8d2c6'],[672,106,44,50,-25,4.6,'#8d897f'],[592,188,34,54,-24,3.4,'#aaa49a'],[616,207,12,22,-20,2.8,'#c3bdb2'],[575,111,28,24,-22,3,'#c4beb4'],[648,205,15,20,-20,2.8,'#b5afa5'],
[686,281,52,44,-25,3.2,'#686c74'],[706,307,38,13,-22,2.6,'#d2cec6'],[797,255,38,30,22,3,'#6f6c84'],[755,350,34,28,-20,2.8,'#c2bbb0'],[663,372,48,26,-22,3,'#85786c'],[726,425,24,22,-22,2.6,'#c0b4a8'],
[500,113,18,18,-15,2.8,'#d8d4cc'],[503,41,24,18,-5,2.6,'#80513f'],
[288,173,30,26,-22,5.6,'#d9cfc0',1],[290,196,28,20,-22,3.2,'#d3c8b8',1],[306,211,16,14,-25,3,'#d9cfc0',1],[326,245,20,22,-22,2.8,'#b26a44'],[427,231,36,38,-18,3.2,'#56392f'],[470,277,30,28,-25,3,'#7a6d64'],[291,338,30,25,-5,3,'#b4694c'],[372,322,24,18,-10,2.8,'#bdb4a6'],
[228,320,14,46,22,3.4,'#d5c9b4'],[216,362,20,46,17,3.4,'#cfc0ac'],[108,313,28,32,15,3,'#b07a55'],[135,287,28,22,12,3,'#b07a55'],[112,350,9,24,15,2.6,'#ad7d62'],
[128,192,24,20,8,3,'#d8ccb8',1],[149,197,22,20,8,3,'#a7705a'],[172,205,16,14,8,2.8,'#94594b'],[95,262,18,14,35,2.8,'#d9d6cf',1],
[61,367,20,20,0,2.8,'#7c7f86'],[37,383,24,20,0,2.8,'#a37c67'],[42,416,46,32,0,3.2,'#95796a'],[30,575,44,32,-20,3,'#74554f'],[30,640,18,14,-25,2.6,'#d2d0ca']],
// สระว่ายน้ำ
p:[[313,166,10,24,-25],[399,243,13,28,-12],[415,286,14,20,-15],[242,345,9,28,15],[289,316,16,9,5]],
// บ่อน้ำ: [x, y, รัศมี x, รัศมี y, สี]
w:[[213,464,14,10,'#7f9a5e'],[187,118,20,17,'#3d5558'],[58,520,9,6,'#7f9a5e']],
// พื้นที่โล่ง: [สี, จุดรอบรูป]
f:[['#8c755e',[[712,530],[877,455],[877,740],[815,740],[790,655]]],['#97865a',[[468,166],[518,145],[556,240],[508,268]]],['#6f584b',[[560,85],[690,62],[755,48],[800,125],[655,178],[600,170]]],['#86705a',[[440,20],[512,20],[532,108],[452,140],[436,90]]],['#4c6638',[[545,0],[745,0],[752,40],[600,72],[548,60]]],['#4c6638',[[0,60],[78,60],[72,190],[30,280],[0,300]]],['#8a7258',[[60,610],[108,600],[146,640],[128,668],[62,645]]],['#5b7040',[[262,262],[345,235],[352,280],[300,286]]]],
// ถนน: [กว้าง (ม.), สี, จุดตามแนว]
r:[[4.4,'#a88c68',[[372,431],[366,422],[360,400],[356,372],[353,345]]],[6,'#8f897e',[[353,345],[352,318],[362,292],[392,270],[455,245]]],[5,'#8f897e',[[362,292],[300,291],[258,275]]],[5.5,'#77736d',[[318,197],[400,166],[452,147],[512,120],[540,112]]],[4,'#9c9384',[[540,112],[524,58],[511,-10]]],[6,'#b39a78',[[592,254],[652,228],[780,180],[900,126]]],[4,'#a8906f',[[790,150],[850,118],[866,80],[846,35]]],[3.5,'#a8906f',[[640,232],[640,275],[648,318]]],[4,'#9c9384',[[0,630],[30,668],[62,705]]]]};
// คืนกลุ่มวัตถุ และฟังก์ชันเช็กว่าจุดใดทับอาคาร ถนน น้ำ หรือที่โล่ง
function around(uv,col,rnd,small){
const at=(x,y)=>uv((x-435.7)/2.58,(y-497.3)/2.52),P=[],C=[],K=2.55,tri=(a,b,c,k)=>{P.push(...a,...b,...c);for(let i=0;i<3;i++)C.push(k.r,k.g,k.b)},quad=(a,b,c,d,k)=>{tri(a,b,c,k);tri(a,c,d,k)};
const rect=([x,y,w,d,g])=>{const a=g*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return(p,q,h)=>{const[u,v]=at(x+p*w*c-q*d*s,y+p*w*s+q*d*c);return[u,h,v]}};
const wall=col('#cdc5b6'),win=col('#3c484b'),pool=col('#5fb3c4'),pave=col('#b9b0a0');
for(const o of AROUND.b){const[, ,w,d,,h,c,flat]=o,q=rect(o),k=col(c),N=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]];
N.forEach(([a,b],i)=>{const[e,f]=N[(i+1)%4];quad(q(a,b,0),q(e,f,0),q(e,f,h),q(a,b,h),wall);
const L=(i%2?d:w)/K,n=Math.min(6,Math.floor(L/3.2)),t=.03*K;for(let j=0;j<n;j++){const m=(j+.5)/n,z=.65/L,g=s=>[a+(e-a)*(m+s*z)+(a+e)*t/w,b+(f-b)*(m+s*z)+(b+f)*t/d];const l=g(-1),r=g(1);quad(q(...l,.9),q(...r,.9),q(...r,2.1),q(...l,2.1),win)}});
if(flat){const s=.5+.4*K/w,t=.5+.4*K/d;quad(q(-s,-t,h+.2),q(s,-t,h+.2),q(s,t,h+.2),q(-s,t,h+.2),k);continue}
// หลังคาจั่ว สันตามด้านยาว
const X=w>=d,sp=Math.min(w,d)/K,e=.5+.6/sp,l=.5+.5/(Math.max(w,d)/K),rise=Math.min(3.4,sp*.24),lo=h-.6*rise/(sp/2),z=(a,b,y)=>X?q(a,b,y):q(b,a,y);
quad(z(-l,-e,lo),z(l,-e,lo),z(l,0,h+rise),z(-l,0,h+rise),k);quad(z(-l,e,lo),z(l,e,lo),z(l,0,h+rise),z(-l,0,h+rise),k);
for(const s of[-.5,.5])tri(z(s,-.5,h),z(s,.5,h),z(s,0,h+rise),wall)}
for(const o of AROUND.p){const q=rect(o),r=(a,b,y,k)=>quad(q(-a,-b,y),q(a,-b,y),q(a,b,y),q(-a,b,y),k);r(.5+3/o[2],.5+3/o[3],.14,pave);r(.5,.5,.24,pool)}
const poly=(L,y,k)=>THREE.ShapeUtils.triangulateShape(L.map(p=>new THREE.Vector2(...p)),[]).forEach(t=>tri(...t.map(i=>[L[i][0],y,L[i][1]]),k));
const fields=AROUND.f.map(([c,L])=>{const q=L.map(p=>at(...p));poly(q,.05,col(c));return q});
const ponds=AROUND.w.map(([x,y,a,b,c])=>{const q=[...Array(14)].map((_,i)=>at(x+Math.cos(i*.4488)*a*(1+.12*Math.sin(i*2)),y+Math.sin(i*.4488)*b));poly(q,.12,col(c));return q});
const roads=[];for(const[w,c,L]of AROUND.r){const cv=new THREE.CatmullRomCurve3(L.map(p=>{const[u,v]=at(...p);return new THREE.Vector3(u,0,v)}),false,'centripetal'),n=Math.ceil(cv.getLength()/5),k=col(c);let o;
for(let i=0;i<=n;i++){const p=cv.getPointAt(i/n),t=cv.getTangentAt(i/n),e=[[p.x-t.z*w/2,.18,p.z+t.x*w/2],[p.x+t.z*w/2,.18,p.z-t.x*w/2]];if(o)quad(o[0],o[1],e[1],e[0],k);o=e;roads.push([p.x,p.z,w/2+2.6])}}
const inside=(L,u,v)=>{let c=false;for(let i=0,j=L.length-1;i<L.length;j=i++){const[a,b]=L[i],[p,q]=L[j];if((b>v)!=(q>v)&&u<(p-a)*(v-b)/(q-b)+a)c=!c}return c};
const spot=[...AROUND.b,...AROUND.p].map(o=>[...at(o[0],o[1]),o[2]/K/2,o[3]/K/2,o[4]*Math.PI/180+Math.atan2(.376,.927)]);
const hit=(u,v,r=0)=>spot.some(([a,b,w,d,g])=>{const x=u-a,y=v-b,c=Math.cos(g),s=Math.sin(g);return Math.abs(x*c+y*s)<w+r&&Math.abs(y*c-x*s)<d+r})||roads.some(([a,b,w])=>Math.hypot(u-a,v-b)<w+r*.5)||[...fields,...ponds].some(L=>inside(L,u,v));
const g=new THREE.Group(),geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.computeVertexNormals();
// พื้นและหลังคาต้องหันขึ้นเสมอ ไม่ขึ้นกับลำดับจุด
const N=geo.attributes.normal;for(let i=0;i<N.count;i++)if(N.getY(i)<-.01)N.setXYZ(i,-N.getX(i),-N.getY(i),-N.getZ(i));
const walls=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));
walls.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack','vIndirectFront').replace('( gl_FrontFacing ) ? vLightFront : vLightBack','vLightFront')};g.add(walls);
// ต้นไม้ไกล: ก้อนพุ่มหยาบ
const T=[],n=small?260:480;for(let i=0;i<9000&&T.length<n;i++){const a=rnd()*6.283,R=108+rnd()*150,u=30+Math.cos(a)*R,v=-10+Math.sin(a)*R,s=2.4+rnd()*2.8;if(!hit(u,v,s*.8))T.push([u,v,s])}
for(let i=0;i<4000&&T.length<n*1.35;i++){const u=-70+rnd()*190,v=-125+rnd()*90,s=2+rnd()*2.4;if(!hit(u,v,s*.8)&&Math.hypot(u-20,v-18)>60)T.push([u,v,s])}
const bg=new THREE.IcosahedronGeometry(1,1),bp=bg.attributes.position,J={};for(let i=0;i<bp.count;i++){const k=[bp.getX(i),bp.getY(i),bp.getZ(i)].map(a=>(a+0).toFixed(1)).join(),f=J[k]||(J[k]=.8+rnd()*.4);bp.setXYZ(i,bp.getX(i)*f,bp.getY(i)*f,bp.getZ(i)*f)}for(let i=0,l;i<bp.count;i++){l=Math.hypot(bp.getX(i),bp.getY(i),bp.getZ(i));bg.attributes.normal.setXYZ(i,bp.getX(i)/l,bp.getY(i)/l,bp.getZ(i)/l)}
const im=new THREE.InstancedMesh(bg,new THREE.MeshLambertMaterial({}),T.length),mx=new THREE.Matrix4(),e=new THREE.Euler(),q=new THREE.Quaternion(),gc=['#3f4c26','#48552c','#525c2f','#394725'].map(col);
T.forEach(([u,v,s],i)=>{mx.compose(new THREE.Vector3(u,s*.85,v),q.setFromEuler(e.set(0,i*1.3,0)),new THREE.Vector3(s,s*(.9+(i%4)*.1),s));im.setMatrixAt(i,mx);im.setColorAt(i,gc[i%4])});im.frustumCulled=false;g.add(im);
return{g,hit}}
