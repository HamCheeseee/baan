// คนยืนเทียบขนาด: [x, y ในพิกัดบ้าน (ม.), อยู่บนพื้นบ้านหรือไม่, หันหน้า (องศา), คนที่]
const SPOTS={
frame:[[12.1,5.6,0,-120,0],[8.8,4,1,60,1],[1.4,2.75,1,80,0],[6.1,3.7,1,60,1]],
wide:[[7.9,7.1,0,-160,0],[7,4.85,1,30,1],[1.4,2.95,1,60,0],[6.7,3.3,1,20,1]],
breezeway:[[7.3,8.4,0,-160,0],[5.3,5,1,20,1],[1.4,2.75,1,80,0],[8.5,4.6,1,30,1]],
offset:[[12,8,0,-140,0],[8.6,5.6,1,40,1],[1.4,2.75,1,80,0],[8.4,3.6,1,20,1]],
porch:[[8.9,8.1,0,-160,0],[6.6,5.5,1,30,1],[1.4,2.95,1,60,0],[6.7,3.3,1,20,1]]};
// หุ่นปั้นที่ความสูง 1.70 ม. แล้วย่อให้คนที่สองสูง 1.60 ม.
function person(M,who){
const g=new THREE.Group(),V=(x,y,z)=>new THREE.Vector3(x,y,z),q=person.m||(person.m={skin:M('#b58463'),hair:M('#211b18'),shoe:M('#393430'),top:[M('#dcd9d1',{roughness:1}),M('#66757c',{roughness:1})],leg:[M('#3c4552',{roughness:1}),M('#7d705e',{roughness:1})]});
const add=(e,m,x=0,y=0,z=0,a=1,b=1,c=1)=>{const o=new THREE.Mesh(e,m);o.position.set(x,y,z);o.scale.set(a,b,c);o.castShadow=o.receiveShadow=true;g.add(o);return o};
const limb=(p,r,t,s,m)=>{const d=t.clone().sub(p),o=add(new THREE.CylinderGeometry(s,r,d.length(),12),m,...p.clone().add(t).multiplyScalar(.5).toArray());o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())},ball=(p,r,m,a=1,b=1,c=1)=>add(new THREE.SphereGeometry(r,16,12),m,p.x,p.y,p.z,a,b,c);
const T=q.top[who],L=q.leg[who];
for(const s of[-1,1]){const f=s*.03,hip=V(s*.088,.88,0),kn=V(s*.092,.47,.012+f),an=V(s*.095,.08,f-.01);
limb(kn,.06,hip,.088,L);limb(an,.047,kn,.06,L);ball(kn,.06,L);ball(V(s*.1,.045,f+.045),.05,q.shoe,1,.85,2.5);
const sh=V(s*.185,1.375,0),el=V(s*.235,1.1,-.02),ha=V(s*.225,.86,.07);ball(sh,.06,T);limb(el,.043,sh,.056,T);ball(el,.043,T);limb(ha,.028,el,.038,q.skin);ball(V(s*.224,.815,.082),.04,q.skin,.7,1.45,.9)}
add(new THREE.LatheGeometry([[.001,.8],[.13,.81],[.168,.88],[.162,.97],[.146,1.07],[.166,1.23],[.184,1.34],[.165,1.41],[.09,1.455],[.05,1.47]].map(p=>new THREE.Vector2(...p)),20),T,0,0,0,1,1,.64);
ball(V(0,.86,0),.165,L,1,.5,.66);limb(V(0,1.43,-.008),.054,V(0,1.53,.004),.05,q.skin);ball(V(0,1.585,.012),.1,q.skin,.79,1.12,.95);ball(V(0,1.548,.105),.014,q.skin,.9,1.4,1);
const h=add(new THREE.SphereGeometry(.106,18,12,0,6.284,0,1.75),q.hair,0,1.594,-.004,.84,1,.98);h.rotation.x=-.5;if(who)ball(V(0,1.51,-.062),.085,q.hair,.95,1.35,.6);
g.scale.setScalar(who?1.6/1.7:1);return g}
