{
// หน้าเว็บที่มีแบบเดียวกำหนด data-only ไว้ที่ <html> และอยู่ในโฟลเดอร์ย่อย
const ONLY=document.documentElement.dataset.only,DIR=ONLY?'../':'';if(ONLY)DESIGNS.splice(0,DESIGNS.length,...DESIGNS.filter(d=>d.id==ONLY));
const $=i=>document.getElementById(i),FL=.51;let cur=0;
let build,draw;
// ---- 3D  ภาพพื้นผิวใน tex/ สร้างจาก source/bake.js
(async()=>{try{
// มือถือ: ลดความละเอียดเงา ภาพ และจำนวนใบไม้ เพื่อไม่ให้หน่วยความจำเต็ม
const small=matchMedia('(pointer:coarse)').matches||innerWidth<760,DP0=Math.min(devicePixelRatio||1,small?1.5:2);
const st=$('stage'),rd=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});rd.shadowMap.autoUpdate=false;let DPR=DP0;rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFSoftShadowMap;rd.outputEncoding=THREE.sRGBEncoding;rd.toneMapping=THREE.ACESFilmicToneMapping;rd.toneMappingExposure=.92;
const col=c=>new THREE.Color(c).convertSRGBToLinear(),sc=new THREE.Scene(),haze=new THREE.Color('#aebbb0');sc.background=haze;sc.fog=new THREE.Fog(haze,75,560);
const hemi=new THREE.HemisphereLight(col('#cfe2f2'),col('#b09c78'),1);sc.add(hemi);
const sun=new THREE.DirectionalLight(col('#ffeed6'),2.6);sun.castShadow=true;sun.shadow.mapSize.set(small?1536:2048,small?1536:2048);Object.assign(sun.shadow.camera,{left:-27,right:27,top:27,bottom:-27,far:110});sun.shadow.bias=-.0006;sun.shadow.normalBias=.035;sc.add(sun);const sun0=()=>sun.position.set(36,30,25);sun0();
let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,mix=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
// นอยส์
const HT=new Float32Array(65536);for(let i=0;i<65536;i++)HT[i]=rnd();
const vn=(x,y,p,q)=>{const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const h=(m,n)=>HT[((((m%p)+p)%p)*157+(((n%q)+q)%q)*7919)&65535];return mix(mix(h(i,j),h(i+1,j),a),mix(h(i,j+1),h(i+1,j+1),a),b)};
const fbm=(x,y,o,p=4096,q=p)=>{let s=0,a=.5,t=0;for(let i=0;i<o;i++){s+=a*vn(x,y,p,q);t+=a;a*=.5;x*=2;y*=2;p*=2;q*=2}return s/t};
const cvs=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const tile=(c,srgb=true,rep=1)=>{const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);if(srgb)t.encoding=THREE.sRGBEncoding;t.anisotropy=small?4:8;return t};
// ลายผิว 1 หน่วย = 1 เมตร
const FILES=['floor','deck','oak','soffit','plaster','conc','bark','fab','detail','sky','env','ground','leaf'];let got=0;
const IM=Object.fromEntries(await Promise.all(FILES.map(n=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{$('msg').textContent=`กำลังโหลดบ้าน ${Math.round(++got/FILES.length*100)}%`;ok([n,i])};i.onerror=()=>no(new Error('โหลดภาพไม่ได้ '+n));i.src=(window.TEX||{})[n]||`${DIR}tex/${n}.${n=='leaf'?'png':'jpg'}`}))));
// มือถือและแท็บเล็ต: ผิวด้านใช้แสงฟ้าเฉลี่ยสองสีแทนการอ่านภาพสะท้อนทุกพิกเซล ซึ่งเป็นส่วนที่หนักที่สุดของแต่ละเฟรม
if(small){const c=cvs(32,16),x=c.getContext('2d');x.drawImage(IM.env,0,0,32,16);const a=x.getImageData(0,0,32,16).data,S=[[0,0,0,0],[0,0,0,0]];for(let j=0;j<16;j++){const t=(j+.5)/16*Math.PI,w=Math.sin(t)*Math.abs(Math.cos(t)),q=S[j<8?0:1];for(let i=0;i<32;i++){for(let k=0;k<3;k++)q[k]+=w*Math.pow(a[(j*32+i)*4+k]/255,2.2);q[3]+=w}}
const[u,g]=S.map(q=>`vec3(${q.slice(0,3).map(v=>(v/q[3]).toFixed(4))})`),K=THREE.ShaderChunk;K.lights_fragment_maps=`#if defined(CHEAP)&&defined(USE_ENVMAP)
vec3 amb=mix(${g},${u},.5+.5*(vec4(geometry.normal,0.)*viewMatrix).y)*envMapIntensity;iblIrradiance+=PI*amb;radiance+=amb;
#else
${K.lights_fragment_maps}
#endif`;K.lights_physical_pars_fragment+=`
#ifdef CHEAP
void directCheap(const in IncidentLight l,const in GeometricContext g,const in PhysicalMaterial m,inout ReflectedLight r){r.directDiffuse+=saturate(dot(g.normal,l.direction))*l.color*(m.diffuseColor+.5*m.specularColor);}
void specCheap(const in vec3 rad,const in vec3 irr,const in vec3 cc,const in GeometricContext g,const in PhysicalMaterial m,inout ReflectedLight r){r.indirectDiffuse+=irr*RECIPROCAL_PI*m.diffuseColor;r.indirectSpecular+=rad*m.specularColor;}
#undef RE_Direct
#undef RE_IndirectSpecular
#define RE_Direct directCheap
#define RE_IndirectSpecular specCheap
#endif`}
const matte=q=>{if(small&&q.roughness>=.55&&q.metalness<=.3)q.defines.CHEAP='';return q};
// โคมไฟคำนวณเฉพาะพิกเซลที่แสงไปถึง
THREE.ShaderChunk.lights_fragment_begin=THREE.ShaderChunk.lights_fragment_begin.replace(/(getPointDirectLightIrradiance\([^;]*;[\s\S]*?)(RE_Direct\()/,'$1if(directLight.visible)$2');
const TX={floor:tile(IM.floor,true,1/1.2),fab:tile(IM.fab,true,2)};for(const n of['deck','oak','soffit','conc','bark'])TX[n]=tile(IM[n]);TX.plaster=tile(IM.plaster,true,.5);
// หญ้าแห้งปนเขียวระยะใกล้ ใช้คูณกับสีพื้น
const dT=tile(IM.detail,false);const ground=(o,R)=>{const q=new THREE.MeshStandardMaterial({roughness:1,envMapIntensity:.35,...o});matte(q);q.defines=Object.assign(q.defines||{},{USE_UV:''});q.onBeforeCompile=s=>{s.uniforms.dMap={value:dT};s.uniforms.dR={value:R};s.fragmentShader='uniform sampler2D dMap;uniform float dR;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nvec3 d1=texture2D(dMap,vUv*dR).rgb,d2=texture2D(dMap,vUv*dR*.173+.37).rgb;diffuseColor.rgb*=mix(vec3(.55),vec3(1.5),d1*1.05)*mix(vec3(.72),vec3(1.28),d2);')};return q};
// ท้องฟ้า เมฆ และแนวเขาไกล
const sky=new THREE.Mesh(new THREE.SphereGeometry(300,48,24,0,Math.PI*2,0,Math.PI*96/180),new THREE.ShaderMaterial({uniforms:{map:{value:(()=>{const t=new THREE.CanvasTexture(IM.sky);t.encoding=THREE.sRGBEncoding;t.wrapS=THREE.RepeatWrapping;return t})()},sd:{value:new THREE.Vector3(0,1,0)},md:{value:new THREE.Vector3(0,1,0)},day:{value:1},dusk:{value:0}},vertexShader:'varying vec3 p;varying vec2 u;void main(){p=position;u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`uniform sampler2D map;uniform vec3 sd,md;uniform float day,dusk;varying vec3 p;varying vec2 u;
void main(){vec3 d=normalize(p),c=texture2D(map,u).rgb;float h=max(d.y,0.);
vec3 n=mix(vec3(.03,.046,.1),vec3(.1,.13,.21),pow(1.-h,4.))+c*.05;
vec3 q=d*90.,w=floor(q);float r=fract(sin(dot(w,vec3(12.99,78.23,37.72)))*43758.55);
n+=step(.965,r)*smoothstep(.34,.04,length(fract(q)-.5))*smoothstep(.04,.16,d.y)*(.35+.65*fract(r*917.));
float m=dot(d,md);n+=vec3(.95,.95,.88)*smoothstep(.9997,.99985,m)+vec3(.12,.15,.22)*pow(max(m,0.),260.);
vec3 o=mix(n,c,day);float a=dot(normalize(d.xz+1e-5),normalize(sd.xz+1e-5))*.5+.5;
float g=dusk*exp(-h*4.2)*(.22+.78*a*a);o=mix(o,mix(vec3(.93,.5,.27),vec3(.62,.4,.5),smoothstep(.0,.45,h)),g*.8);
float s=max(dot(d,sd),0.);vec3 k=mix(vec3(1.,.96,.84),vec3(1.,.66,.34),dusk);
o+=k*(pow(s,350.)*.45+pow(s,30.)*.12)*max(day,dusk);o=mix(o,k,smoothstep(.9994,.9997,s)*step(-.01,sd.y));
gl_FragColor=vec4(o,1.);}`,side:THREE.BackSide,fog:false,depthWrite:false,toneMapped:false}));sky.renderOrder=-1;sc.add(sky);
// แสงสะท้อนรอบทิศ ใช้กับกระจกและหลังคา
const setEnv=()=>{const t=new THREE.CanvasTexture(IM.env);t.encoding=THREE.sRGBEncoding;t.mapping=THREE.EquirectangularReflectionMapping;const p=new THREE.PMREMGenerator(rd);sc.environment=p.fromEquirectangular(t).texture;p.dispose();t.dispose()};setEnv();
const M=(c,o={})=>matte(new THREE.MeshStandardMaterial({roughness:.85,envMapIntensity:.55,...o,color:col(c)}));
const m={inn:M('#efebe2',{map:TX.plaster}),wood:M('#ffffff',{map:TX.oak,roughness:.6}),deck:[M('#ffffff',{map:TX.deck,roughness:.75}),M('#e6dccf',{map:TX.deck,roughness:.78}),M('#fff0dc',{map:TX.deck,roughness:.72})],steel:M('#23292a',{metalness:.5,roughness:.45}),glass:M('#8ea6ad',{transparent:true,opacity:.42,metalness:.85,roughness:.04,envMapIntensity:1.5,depthWrite:false}),con:M('#d5cfc2',{map:TX.conc,bumpMap:TX.conc,bumpScale:.004}),fab:M('#b9ab94',{map:TX.fab,roughness:1}),cush:M('#5f7672',{map:TX.fab,roughness:1}),white:M('#f1eee7',{map:TX.fab,roughness:1}),blanket:M('#8b5a43',{map:TX.fab,roughness:1}),ceram:M('#f7f7f4',{roughness:.15,envMapIntensity:1}),stone:M('#4a4c4b',{map:TX.conc,roughness:.35}),floor:M('#d2c6b2',{map:TX.floor,roughness:.5,envMapIntensity:.4}),bark:M('#ffffff',{map:TX.bark,bumpMap:TX.bark,bumpScale:.03,roughness:1})};
// วัสดุของที่ติดตั้งในบ้าน (fit.js)
{const c=cvs(128,128),g=c.getContext('2d');g.fillStyle='#b9b6ae';g.fillRect(0,0,128,128);g.fillStyle='#f4f2ec';g.fillRect(1,1,126,126);
Object.assign(m,{tile:M('#ffffff',{map:tile(c,true,1/.3),roughness:.25,envMapIntensity:.7}),ceil:M('#e4eaf4',{side:2,emissive:col('#6f7276')}),door:M('#eadcc4',{map:TX.oak,roughness:.55}),chrome:M('#c9cdce',{metalness:.9,roughness:.22,envMapIntensity:1.1}),mirror:M('#dfe8ea',{metalness:1,roughness:.03,envMapIntensity:1.3}),black:M('#15181a',{roughness:.3}),screen:M('#0b0f14',{roughness:.08,envMapIntensity:1.2}),sink:M('#7d8385',{metalness:.7,roughness:.35}),pipe:M('#2f6fb3',{roughness:.5}),mat:M('#6a5a48',{map:TX.fab,roughness:1}),glow:M('#fffaf0',{emissive:col('#ffe2b0')})})}
const sysM=(c,o={})=>new THREE.MeshLambertMaterial({color:col(c),...o});m.sys={pw:sysM('#ffa000'),lt:sysM('#ffe34d'),cw:sysM('#2a93ff'),dr:sysM('#e8472f'),vt:sysM('#ff9d86'),tk:sysM('#e8472f',{transparent:true,opacity:.35,depthWrite:false}),ac:sysM('#14c9b3'),ad:sysM('#a6f2e8'),at:sysM('#14c9b3',{transparent:true,opacity:.4,depthWrite:false})};
// งานระบบวาดซ้อนทับบ้านเป็นรอบที่สอง จึงเห็นท่อในผนังและใต้ดิน ม่านทึบบางๆ ช่วยให้เส้นเด่น
const XS=new THREE.Scene(),XG=new THREE.Group(),layOn={};XS.add(XG,new THREE.HemisphereLight('#ffffff','#777777',1.5));{const q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(.03,.05,.06,.5);}',blending:THREE.CustomBlending,depthTest:false,depthWrite:false}));q.frustumCulled=false;q.renderOrder=-1;XS.add(q)}
const paint=()=>{rd.render(sc,cam);if(!Object.values(layOn).some(Boolean)||!XG.children.length)return;for(const k in XG.userData.g)XG.userData.g[k].visible=!!layOn[k];rd.autoClear=false;rd.clearDepth();rd.render(XS,cam);rd.autoClear=true};
// รวมชิ้นที่ใช้วัสดุเดียวกันเป็นก้อนเดียว ลดจำนวนคำสั่งวาดต่อเฟรม
const merge=(root,skip=[])=>{root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),B=new Map(),del=[];(function go(o){if(skip.includes(o))return;if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)){const k=o.material.uuid+o.castShadow;if(!B.has(k))B.set(k,{mt:o.material,cs:o.castShadow,L:[]});B.get(k).L.push(o);del.push(o)}o.children.forEach(go)})(root);
for(const{mt,cs,L}of B.values()){const G=L.map(o=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));return g}),n=G.reduce((a,g)=>a+g.attributes.position.count,0),e=new THREE.BufferGeometry();for(const[k,z]of[['position',3],['normal',3],['uv',2]]){const A=new Float32Array(n*z);let p=0;for(const g of G){A.set(g.attributes[k].array,p);p+=g.attributes[k].array.length}e.setAttribute(k,new THREE.BufferAttribute(A,z))}const q=new THREE.Mesh(e,mt);q.castShadow=cs;q.receiveShadow=true;root.add(q)}
del.forEach(o=>{o.parent.remove(o);o.geometry.dispose()})};
// วัสดุที่ไม่ต้องรับแสงโคมไฟ
const noLamp=q=>{const f=q.onBeforeCompile;q.onBeforeCompile=s=>{f.call(q,s);s.fragmentShader=s.fragmentShader.replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('( NUM_POINT_LIGHTS > 0 )','( 0 > 1 )'))};q.customProgramCacheKey=()=>'nl'+f.toString();return q};
let H=null,RG=null,own=[],cutM=[],doors=[];
// มุมเปิดหลังคา: ตัดผนังเหลือ 1.3 ม. จากพื้นบ้าน ให้เห็นในห้องชัด
rd.localClippingEnabled=true;const CUT=[new THREE.Plane(new THREE.Vector3(0,-1,0),FL+1.3)],cutW=()=>{const c=!RG.visible;for(const q of cutM)if(!!q.clippingPlanes!=c){q.clippingPlanes=c?CUT:null;q.clipShadows=c;q.side=c?THREE.DoubleSide:q.userData.sd;q.needsUpdate=true;rd.shadowMap.needsUpdate=true}};
// กล่องที่ลายผิวยาวตามด้านยาวเสมอ
const box=(g,x,y,z,w,d,h,mt)=>{const e=new THREE.BoxGeometry(w,h,d),a=e.attributes.uv,dm=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]],o=rnd()*7,o2=rnd()*7;for(let f=0;f<6;f++)for(let i=0;i<4;i++){const k=f*4+i,[p,q]=dm[f],u=a.getX(k)*p,v=a.getY(k)*q;q>p?a.setXY(k,v+o,u+o2):a.setXY(k,u+o,v+o2)}const b=new THREE.Mesh(e,mt);b.position.set(x+w/2,z+h/2,y+d/2);b.castShadow=b.receiveShadow=true;g.add(b);return b};
const soft=(g,x,y,z,w,d,h,mt,r=.07)=>{r=Math.min(r,w/2.2,d/2.2,h/2.2);const s=new THREE.Shape(),a=w/2-r,b=d/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();const e=new THREE.ExtrudeGeometry(s,{depth:h-2*r,bevelSize:r,bevelThickness:r,bevelSegments:3}),q=new THREE.Mesh(e,mt);q.rotation.x=-Math.PI/2;q.position.set(x+w/2,z+r,y+d/2);q.castShadow=q.receiveShadow=true;g.add(q);return q};
const poly=(g,pts,dz,mt)=>{const v=[],t=[];for(let i=1;i<pts.length-1;i++)for(const q of[pts[0],pts[i],pts[i+1]]){v.push(q[0],q[2]+dz,q[1]);t.push(q[0],q[1])}const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(v,3));e.setAttribute('uv',new THREE.Float32BufferAttribute(t,2));e.computeVertexNormals();const q=new THREE.Mesh(e,mt);q.castShadow=q.receiveShadow=true;g.add(q)};
const furn=(d,[x,y,w,h,z,mt])=>{const F=FL;
if(w==2&&h>=1.5&&h<1.9){const r=x>5;box(H,x,y,F,w,h,.24,m.wood);soft(H,x+.02,y+.03,F+.24,w-.04,h-.06,.22,m.white);soft(H,r?x-.01:x+.7,y-.01,F+.3,1.32,h+.02,.19,m.blanket,.05);for(const k of[h/4-.3,h*.75-.3])soft(H,r?x+1.5:x+.08,y+k,F+.44,.42,.6,.14,m.white,.065)}
else if(mt=='fabN'){const c=(w-.44)/2;soft(H,x,y,F+.1,w,h,.3,m.fab);soft(H,x,y,F+.3,w,.2,.5,m.fab);for(const k of[0,w-.16])soft(H,x+k,y,F+.2,.16,h,.4,m.fab);for(const k of[.2,.24+c])soft(H,x+k,y+h-.58,F+.38,c,.56,.14,m.fab);soft(H,x+.28,y+.22,F+.5,.4,.16,.36,m.cush)}
else if(mt=='fabE'){const c=(h-.44)/2;soft(H,x,y,F+.1,w,h,.3,m.fab);soft(H,x,y,F+.3,.2,h,.5,m.fab);for(const k of[0,h-.16])soft(H,x,y+k,F+.2,w,.16,.4,m.fab);for(const k of[.2,.24+c])soft(H,x+w-.58,y+k,F+.38,.56,c,.14,m.fab);soft(H,x+.22,y+.28,F+.5,.16,.4,.36,m.cush)}
else if(mt=='fab'){soft(H,x,y,F+.1,w,h,.3,m.fab);if(w>h){soft(H,x,y+h-.2,F+.3,w,.2,.5,m.fab);for(const k of[0,w-.16])soft(H,x+k,y,F+.2,.16,h,.4,m.fab);for(const k of[.2,1.02])soft(H,x+k,y+.02,F+.38,.78,.56,.14,m.fab);soft(H,x+.28,y+.36,F+.5,.4,.16,.36,m.cush)}else{soft(H,x+w-.2,y,F+.3,.2,h,.5,m.fab);for(const k of[0,h-.16])soft(H,x,y+k,F+.2,w,.16,.4,m.fab);for(const k of[.18,.96])soft(H,x+.02,y+k,F+.38,.56,.74,.14,m.fab)}}
else if(z==.88){box(H,x,y+.02,F+.08,w,h-.04,.76,m.inn);box(H,x-.01,y,F+.84,w+.02,h+.03,.04,m.stone);const lx=w>h;for(let k=.6;k<(lx?w:h)-.1;k+=.6)lx?box(H,x+k,y+h-.022,F+.1,.008,.006,.72,m.steel):box(H,x-.002,y+k,F+.1,.006,.008,.72,m.steel);lx?box(H,x+w*.3,y+.12,F+.865,.5,.36,.022,m.steel):box(H,x+.12,y+h*.5,F+.865,.36,.5,.022,m.steel);lx?box(H,x+w*.3+.24,y+.05,F+.88,.025,.025,.26,m.steel):box(H,x+w-.08,y+h*.5+.24,F+.88,.025,.025,.26,m.steel)}
else if(z==.74||z==.36){box(H,x,y,F+z-.04,w,h,.04,m.wood);for(const a of[.04,w-.09])for(const b of[.04,h-.09])box(H,x+a,y+b,F,.05,.05,z-.04,m.steel)}
else if(mt=='inn'){soft(H,x,y,F+(z>.5?.68:.02),w,h,z>.5?.14:.4,m.ceram,.05);if(z<=.5)w>h?soft(H,x,y,F+.3,.18,h,.42,m.ceram,.04):soft(H,x,y,F+.3,w,.18,.42,m.ceram,.04)}
else{const lx=w>h;for(let k=0;k<4;k++)lx?box(H,x,y+k*h/4,F+z-.035,w,h/4-.012,.035,m.wood):box(H,x+k*w/4,y,F+z-.035,w/4-.012,h,.035,m.wood);for(const k of[.12,(lx?w:h)-.18])lx?box(H,x+k,y+.03,F,.05,h-.06,z-.035,m.steel):box(H,x+.03,y+k,F,w-.06,.05,z-.035,m.steel)}};
const inFl=(d,x,y)=>d.floors.some(([a,b,w,h])=>x>a&&x<a+w&&y>b&&y<b+h);
const mx=new THREE.Matrix4(),qt=new THREE.Quaternion(),ps=new THREE.Vector3(),sl=new THREE.Vector3(),eu=new THREE.Euler();
build=d=>{doors=[];place(d);if(H){sc.remove(H);H.traverse(o=>o.geometry&&o.geometry.dispose());own.forEach(q=>q.dispose())}H=new THREE.Group();H.position.set(-d.W/2,0,-d.D/2);sc.add(H);
const mw=M(d.wall,{map:TX.plaster,bumpMap:TX.plaster,bumpScale:.006,roughness:.95,envMapIntensity:.9}),mr=M(d.roof,{side:2,metalness:.3,roughness:.55,envMapIntensity:.6}),mb=M(d.roof,{metalness:.3,roughness:.55,envMapIntensity:.6}),ms=M('#f3e3cd',{side:2,map:TX.soffit,emissive:col('#6b5a48'),emissiveMap:TX.soffit}),mp=M('#e8e6e0',{side:2,roughness:.6}),edge=M('#23292a',{side:2,metalness:.4,roughness:.5});own=[mw,mr,mb,ms,mp,edge];noLamp(mr);noLamp(mb);
const wall=(w,t,mt,inner)=>{const[x0,y0,x1,y1,h]=w,n=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/n,uy=(y1-y0)/n,g=new THREE.Group(),mk=x=>{const sh=new THREE.Shape(),N=Math.round(n/.05);sh.moveTo(-x,0);sh.lineTo(n+x,0);for(let i=N;i>=0;i--){const a=i/N;sh.lineTo(mix(-x,n+x,a),d.f(x0+(x1-x0)*a,y0+(y1-y0)*a)-.03)}sh.closePath();
for(const[a,b,s,e]of h){const q=new THREE.Path();q.moveTo(a,s);q.lineTo(a,e);q.lineTo(b,e);q.lineTo(b,s);q.closePath();sh.holes.push(q)}return sh};
const leaf=(z,dp,q)=>{const e=new THREE.Mesh(new THREE.ExtrudeGeometry(mk(q==mw?.057:0),{depth:dp,bevelEnabled:false}),q);e.position.z=z;e.castShadow=e.receiveShadow=true;g.add(e)};
if(inner){let c=0;for(let k=1;k<8;k++){const a=n*k/8;c+=inFl(d,x0+ux*a-uy*.3,y0+uy*a+ux*.3)-inFl(d,x0+ux*a+uy*.3,y0+uy*a-ux*.3)}c>0?(leaf(-t/2,t*.6,mt),leaf(t*.1,t*.4,m.inn)):(leaf(-t*.1,t*.6,mt),leaf(-t/2,t*.4,m.inn))}else leaf(-t/2,t,mt);
const at=t=>[x0+ux*t,y0+uy*t],bar=(x,y,w,h,q,dd=.16,c=true,z=0,to=g)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,dd),q);b.position.set(x+w/2,y+h/2,z);b.castShadow=c;b.receiveShadow=true;to.add(b);return b};
for(const[a,b,s,e2,k,sd=1]of h)if(k=='D'){const q=new THREE.Group();q.position.x=a;g.add(q);const u=bar(0,s,b-a,e2-s,m.wood,.05,true,0,q).geometry.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getY(i)*(e2-s),u.getX(i)*(b-a));bar(b-a-.12,1,.03,.16,m.steel,.12,true,0,q);doors.push({g:q,t:0,c:at((a+b)/2),seg:[...at(a),...at(b)],set:t=>q.rotation.y=-sd*1.45*t})}
else if(k=='s'){const f=.045,c=(a+b)/2,q=new THREE.Group(),L=c-a;g.add(q);bar(a,s,b-a,f,m.steel);bar(a,e2-f,b-a,f,m.steel);bar(a,s,f,e2-s,m.steel);bar(b-f,s,f,e2-s,m.steel);bar(a,s,L,e2-s,m.glass,.012,false,-.025);bar(c-.03,s,.06,e2-s,m.steel,.04,true,-.025);bar(c-.03,s,L,e2-s,m.glass,.012,false,.025,q);bar(c-.03,s,.06,e2-s,m.steel,.04,true,.025,q);bar(b-f-.05,s,.05,e2-s,m.steel,.04,true,.025,q);bar(b-f-.035,.85,.02,.3,m.steel,.1,true,.025,q);doors.push({g:q,t:0,c:at(c+L/2),seg:[...at(c),...at(b)],set:t=>q.position.x=-(L-.1)*t})}
else if(k!='d'){bar(a,s,b-a,e2-s,m.glass,.012,false);const f=.045;bar(a,s,b-a,f,m.steel);bar(a,e2-f,b-a,f,m.steel);bar(a,s,f,e2-s,m.steel);bar(b-f,s,f,e2-s,m.steel);if(b-a>1)bar((a+b)/2-.03,s,.06,e2-s,m.steel,.07);if(k=='w'&&s>.3)bar(a-.04,s-.04,b-a+.08,.04,m.steel,.22)}
g.position.set(x0,FL,y0);g.rotation.y=-Math.atan2(y1-y0,x1-x0);H.add(g)};
d.ext.forEach(w=>wall(w,.12,mw,true));d.int.forEach(w=>wall(w,.08,m.inn));
const fx=typeof FIT=='undefined'?0:FIT[d.id];for(const[x,y,w,h,z=0]of fx?fx.floors:d.floors)box(H,x,y,FL-.05+z,w,h,.05,m.floor);let bi=0;for(const[x,y,w,h]of d.decks)for(let q=y;q<y+h-.03;q+=.145)box(H,x,q,FL-.035,w,Math.min(.138,y+h-q),.03,m.deck[(bi++*7)%3]);
for(const[x,y,w,h]of d.decks)for(let q=x+.3;q<x+w;q+=.6)box(H,q,y+.05,FL-.14,.05,h-.1,.1,m.steel);
for(const[bx,by,bw,bd]of d.base||[[0,0,d.W,d.D]]){const n=bw<6?1:3,gx=[...Array(n+1)].map((_,i)=>bw*i/n),gy=[0,bd/2,bd],o=(v,L,t)=>v?v==L?t:t/2:0;const bh=d.st?d.st.bd:.149,bz=FL-.051-bh;for(const y of gy)box(H,bx,by+y-o(y,bd,.12),bz,bw,.12,bh,m.steel);for(const x of gx){box(H,bx+x-o(x,bw,.12),by,bz,.12,bd,bh,m.steel);if(!d.piers)for(const y of gy)box(H,bx+x-.11,by+y-.11,-.02,.22,.22,FL-.18,m.con)}}for(const[x,y]of d.piers||[])box(H,x-.1,y-.1,-.02,.2,.2,FL-.05-(d.st?d.st.bd:.149)+.03,m.con);
for(const[x,y]of d.posts){const px=Math.min(x,d.W-.1),py=Math.min(y,d.D-.1);box(H,px,py,FL,.1,.1,d.f(px,py)-.03,m.steel)}
const[sx,sy,sw,sdr]=d.stair;for(const i of[0,1,2]){const z=FL-.17*i-(i?.04:.045);for(const k of[0,.152])sdr=='e'?box(H,sx+i*.3+k,sy,z,.142,sw,.04,m.deck[(i+k*10|0)%3]):box(H,sx,sy+i*.3+k,z,sw,.142,.04,m.deck[(i+k*10|0)%3]);for(const k of[.08,sw-.14])sdr=='e'?box(H,sx+i*.3,sy+k,0,.3,.06,z,m.steel):box(H,sx+k,sy+i*.3,0,.06,.3,z,m.steel)}
d.furn.forEach(f=>fx&&fx.skip(f)||furn(d,f));
const vis=RG?RG.visible:true;RG=new THREE.Group();RG.visible=vis;H.add(RG);
const roofIt=(RG,faces,z0,lining)=>{for(const f of faces){const c=f.map(([x,y,z])=>[x,y,z+z0]);poly(RG,c,.13,mr);if(lining)poly(RG,c,0,!d.wood||d.wood.includes(faces.indexOf(f))?ms:mp);for(let i=0;i<c.length;i++){const a=c[i],b=c[(i+1)%c.length],v=(q,k)=>[q[0],q[1],q[2]+k];poly(RG,[v(a,-.03),v(b,-.03),v(b,.14),v(a,.14)],0,edge)}
// สันลอนหลังคาเป็นชิ้นจริงตามแนวลาด
const nn=[1,2].map(k=>c[k].map((q,j)=>q-c[0][j])).reduce((u,v)=>[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]),s=Math.hypot(nn[0],nn[1]),e=[-nn[1]/s,nn[0]/s],pr=c.map(q=>q[0]*e[0]+q[1]*e[1]),ln=[];
for(let t=Math.min(...pr)+.02;t<Math.max(...pr);t+=.25){const h=[];c.forEach((a,i)=>{const b=c[(i+1)%c.length],pa=pr[i],pb=pr[(i+1)%c.length];if((pa-t)*(pb-t)<0){const k=(t-pa)/(pb-pa);h.push([0,1,2].map(j=>a[j]+(b[j]-a[j])*k))}});if(h.length==2)ln.push(h)}
const ri=new THREE.InstancedMesh(new THREE.CylinderGeometry(.018,.03,1,4,1),mb,ln.length);ln.forEach(([a,b],i)=>{const dv=new THREE.Vector3(b[0]-a[0],b[2]-a[2],b[1]-a[1]),L=dv.length();mx.compose(ps.set((a[0]+b[0])/2,(a[2]+b[2])/2+.145,(a[1]+b[1])/2),qt.setFromUnitVectors(new THREE.Vector3(0,1,0),dv.divideScalar(L)),sl.set(1,L,1));ri.setMatrixAt(i,mx)});RG.add(ri)}};roofIt(RG,d.faces,FL,true);
// เพิงจอดรถทรงจั่ว พิกัดแปลง หลังคาสีเดียวกับบ้าน
while(port.children.length){const c=port.children[0];port.remove(c);c.geometry.dispose()}
{const h=v=>3.05-.4*Math.abs(v-4.2),u0=24.2,u1=30.4,F=(a,b)=>[[u0,a],[u1,a],[u1,b],[u0,b]].map(([x,y])=>[x,y,h(y)]);roofIt(port,[F(2.1,4.2),F(4.2,6.3)],0,false);box(port,u0,4.11,3.18,u1-u0,.18,.035,mb);
for(const u of[24.6,27.25,29.9]){for(const v of[2.6,5.7]){box(port,u,v,0,.1,.1,h(v+.05)-.1,m.steel);box(port,u-.08,v-.08,-.02,.26,.26,.14,m.con)}box(port,u,2.6,2.3,.1,3.2,.1,m.steel);box(port,u+.02,4.17,2.4,.06,.06,.58,m.steel);for(const s of[-1,1]){const r=new THREE.Mesh(new THREE.BoxGeometry(.06,.09,2.2),m.steel);r.position.set(u+.05,h(4.2+s*1.03)-.03,4.2+s*1.03);r.rotation.x=s*Math.atan(.4);r.castShadow=true;port.add(r)}}
for(const v of[2.25,2.95,3.65,4.69,5.39,6.09])box(port,u0+.05,v,h(v+.03)+.02,u1-u0-.1,.06,.08,m.steel)}
// ครอบสันหลังคา
if(d.faces.length==2){const a=d.faces[0],b=d.faces[1],sh=a.filter(p=>b.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<.01));if(sh.length==2){const[p,q]=sh,lx=Math.abs(p[0]-q[0])>.1,o=box(RG,Math.min(p[0],q[0])-(lx?0:.09),Math.min(p[1],q[1])-(lx?.09:0),p[2]+FL+.13,lx?Math.abs(p[0]-q[0]):.18,lx?.18:Math.abs(p[1]-q[1]),.035,mb)}}
for(const[x0,y0,x1,y1,z]of d.ridge||[]){const lx=y0==y1;box(RG,x0-(lx?0:.09),y0-(lx?.09:0),z+FL+.13,lx?x1-x0:.18,lx?.18:y1-y0,.035,mb)}
for(const[x,y,z,w,dd,h,q]of d.trim||[])box(RG,x,y,FL+z,w,dd,h,m[q]);XG.traverse(o=>o.geometry&&o.geometry.dispose());XG.clear();XG.position.copy(H.position);if(fx){fx.build({d,H,RG,XG,box,soft,m,mw,FL});XG.children.forEach(g=>merge(g))}
doors.forEach(o=>merge(o.g));merge(RG);merge(H,[RG,...doors.map(o=>o.g)]);merge(port);cutM=[H,...doors.map(o=>o.g)].flatMap(g=>g.children.filter(o=>o.isMesh)).map(o=>{const q=o.material.clone();q.onBeforeCompile=o.material.onBeforeCompile;q.customProgramCacheKey=o.material.customProgramCacheKey;q.userData.sd=q.side;o.material=q;own.push(q);return q})};
// ---- บริเวณรอบบ้าน พิกัดแปลง u = จากหมุด 4 ไปหมุด 1, v = จากแนวเหนือลงใต้ (เมตร)
// ถนนและแนวเขตกะจากภาพดาวเทียม ส่วนต้นไม้นอกแปลง พุ่มไม้ และเนินเขาเป็นฉากประกอบ
const env=new THREE.Group(),walk=new THREE.Group(),port=new THREE.Group();sc.add(env,walk);env.add(port);
const uv=(E,S)=>[.927*E-.376*S+39.08,.376*E+.927*S],PIN=[[-36.2,14.7],[0,0],[20.4,33.8],[-15.9,49.2]].map(p=>uv(...p));
const inPlot=(u,v)=>{let c=false;for(let i=0,j=3;i<4;j=i++){const[a,b]=PIN[i],[p,q]=PIN[j];if((b>v)!=(q>v)&&u<(p-a)*(v-b)/(q-b)+a)c=!c}return c};
const GB='#6a693f',gr=new THREE.Mesh(new THREE.CircleGeometry(290,64),ground({color:col(GB)},580/1.8));gr.rotation.x=-Math.PI/2;gr.position.y=-.04;gr.receiveShadow=true;sc.add(gr);
const rp=new Path2D('M-34 -38L-9 -7Q2 5 11 18T30 50L46 80'),dp=new Path2D('M43 2.3H25.3Q24.5 2.3 24.5 3.1V5.8Q24.5 6.6 25.3 6.6H29Q30.2 6.5 31.5 5.5T34 5.2H43Z');
const A0=-34,B0=-36,SZ=108,cx=cvs(1,1).getContext('2d');
const idT=()=>cx.setTransform(1,0,0,1,0,0),road=(u,v,w=5)=>{const a=u-39.08;idT();cx.lineWidth=w;return cx.isPointInStroke(rp,.927*a+.376*v,-.376*a+.927*v)},drv=(u,v)=>{idT();cx.lineWidth=.8;return cx.isPointInPath(dp,u,v)||cx.isPointInStroke(dp,u,v)};
// แนวทางเดินจากทางเข้าไปบันได อ้อมด้านใต้ของที่จอดรถ ไม่ผ่านใต้เพิง
const trail=d=>{const[x,y,w,s]=d.stair,W=s=='e'?[[21.3,-3],[19.6,-1.5],[16,-1],[x+3,y+w/2-.9],[x+1.35,y+w/2]]:[[21.3,-3],[19.6,-1.5],[16,-1],[d.W+2.6,.8],[d.W+1.8,y-.6],[d.W+.4,y+1.4],[x+w/2+.9,y+1.75],[x+w/2,y+1.35]],c=new THREE.CatmullRomCurve3(W.map(([a,b])=>new THREE.Vector3(a,0,b)),false,'centripetal'),n=Math.round(c.getLength()/.76);return[...Array(n+1)].map((_,i)=>[c.getPointAt(i/n),c.getTangentAt(i/n)])};
const PW=DESIGNS.flatMap(d=>trail(d).map(([p])=>[p.x+11,p.z+9])),NY=Math.min(0,...DESIGNS.flatMap(d=>d.floors.map(f=>f[1]))),free=(u,v,p=0)=>!PW.some(q=>Math.hypot(q[0]-u,q[1]-v)<.72+p*.4)&&!(u>10.6-p&&u<23.3+p&&v>8.2+NY-p&&v<17+p)&&!drv(u,v)&&!road(u,v)&&!(Math.abs(v+2.4)<.5&&u<37);
const tx=new THREE.CanvasTexture(IM.ground);tx.encoding=THREE.sRGBEncoding;tx.anisotropy=8;const gd=new THREE.Mesh(new THREE.PlaneGeometry(SZ,SZ),ground({map:tx},SZ/1.8));gd.rotation.x=-Math.PI/2;gd.position.set(A0+SZ/2,0,B0+SZ/2);gd.receiveShadow=true;env.add(gd);
// ใบไม้: พวงใบวาดบนแผ่นโปร่ง จัดรอบทรงพุ่ม
const lt=new THREE.CanvasTexture(IM.leaf);lt.encoding=THREE.sRGBEncoding;lt.anisotropy=4;
const lm=new THREE.MeshStandardMaterial({map:lt,alphaTest:.33,side:2,vertexColors:true,roughness:1,envMapIntensity:.15});const NF=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','float faceDirection = 1.0;\nvec3 normal = normalize( vNormal );\nvec3 geometryNormal = normal;')};
matte(lm).onBeforeCompile=NF;noLamp(lm);const ld=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:lt,alphaTest:.33,side:2});
const crown=(bl,n,size,cy)=>{const P=[],Q=[],C=[],T=[],V=new THREE.Vector3(),A=new THREE.Vector3(),B=new THREE.Vector3(),W=new THREE.Vector3();const tot=bl.reduce((s,b)=>s+b[3]*b[3],0);let ymin=9,ymax=-9;bl.forEach(b=>{ymin=Math.min(ymin,b[1]-b[3]);ymax=Math.max(ymax,b[1]+b[3])});
for(const b of bl)for(let i=0,c=Math.round(n*b[3]*b[3]/tot);i<c;i++){const y=1-1.75*rnd(),a=rnd()*6.283,r=Math.sqrt(Math.max(0,1-y*y)),q=b[3]*(.62+.42*Math.sqrt(rnd()));V.set(b[0]+Math.cos(a)*r*q,b[1]+y*q*.82,b[2]+Math.sin(a)*r*q);W.set(Math.cos(a)*r+(rnd()-.5),y+(rnd()-.3),Math.sin(a)*r+(rnd()-.5)).normalize();A.set(rnd()-.5,rnd()-.5,rnd()-.5).cross(W).normalize();B.crossVectors(W,A);const s=size*(.7+rnd()*.6)/2,nx=new THREE.Vector3(V.x,(V.y-cy)*1.1+.25,V.z).normalize().lerp(new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r),.5).normalize(),sh=mix(.42,1.08,sst(ymin,ymax,V.y))*mix(.7,1,(q/b[3]-.62)/.42)*(.88+rnd()*.24);
for(const[e,f]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){P.push(V.x+(A.x*e+B.x*f)*s,V.y+(A.y*e+B.y*f)*s,V.z+(A.z*e+B.z*f)*s);Q.push(nx.x,nx.y,nx.z);T.push(e/2+.5,f/2+.5);C.push(sh,sh,sh*.96)}}
const g=new THREE.BufferGeometry();for(const[k2,a,z]of[['position',P,3],['normal',Q,3],['uv',T,2],['color',C,3]])g.setAttribute(k2,new THREE.Float32BufferAttribute(a,z));return g};
const limbs=L=>{const P=[],Q=[],T=[];for(const[a,b,r0,r1]of L){const v=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=v.length(),g=new THREE.CylinderGeometry(r1,r0,n,8,1,true).toNonIndexed();mx.compose(ps.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2),qt.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()),sl.set(1,1,1));g.applyMatrix4(mx);P.push(...g.attributes.position.array);Q.push(...g.attributes.normal.array);const t=g.attributes.uv.array;for(let i=0;i<t.length;i+=2)T.push(t[i]*2,t[i+1]*n*2)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2));return g};
const kinds=[0,1,2,3].map(i=>{const far=i==3,bl=[[0,1.95,0,.55]],n=6+i%3;for(let j=0;j<n;j++){const a=j/n*6.283+rnd()*.6,r=.42+rnd()*.24;bl.push([Math.cos(a)*r,1.32+rnd()*.55,Math.sin(a)*r,.34+rnd()*.14])}
const fork=[(rnd()-.5)*.12,.78,(rnd()-.5)*.12],L=[[[0,-.03,0],[fork[0]*.4,.38,fork[2]*.4],.075,.056],[[fork[0]*.4,.38,fork[2]*.4],fork,.056,.046]];if(!far)for(const b of bl)L.push([fork,[b[0]*.72,b[1]-b[3]*.2,b[2]*.72],.032,.009]);else L.push([fork,[0,1.8,0],.045,.012]);
return{leaf:crown(bl,far?(small?90:130):(small?300:620),far?.52:small?.36:.27,1.6),wood:limbs(L)}});
const near=(u,v,r)=>{for(let a=0;a<12;a++)if(inPlot(u+Math.cos(a*.5236)*r,v+Math.sin(a*.5236)*r))return true;return inPlot(u,v)};
const T3=[];for(let i=0,n=0;n<(small?44:72)&&i<1500;i++){const u=A0+3+rnd()*(SZ-6),v=B0+3+rnd()*(SZ-6),r=2.1+rnd()*2.3;if(near(u,v,r*1.15+.4)||road(u,v,8)||(v>-5.5&&v<.5&&u<42)||(u>48&&u<71&&v>-9&&v<18)||T3.some(t=>Math.hypot(t[0]-u,t[1]-v)<(t[2]+r)*.72))continue;T3.push([u,v,r,n++%3])}
for(let i=0,n=small?70:130;i<n;i++){const a=i/n*6.283+rnd()*.1,R=62+rnd()*48;T3.push([20+Math.cos(a)*R,18+Math.sin(a)*R,2.8+rnd()*2.6,3])}
// บ้าน ถนน และสระรอบที่ดิน แบบหยาบ อยู่ใน around.js
const NB=around(uv,col,rnd,small);env.add(NB.g);for(let i=T3.length;i--;)if(NB.hit(T3[i][0],T3[i][1],T3[i][2]*.7))T3.splice(i,1);
const inst=(g,q,n,sh=true)=>{const o=new THREE.InstancedMesh(g,q,n);o.castShadow=sh;o.receiveShadow=true;o.frustumCulled=false;env.add(o);return o},put=(q,i,x,y,z,a,b,c,ry=0,rx=0)=>{mx.compose(ps.set(x,y,z),qt.setFromEuler(eu.set(rx,ry,0)),sl.set(a,b,c));q.setMatrixAt(i,mx)};
const tint=['#ffffff','#dfe6d2','#efe6c8','#c9d5c0','#f2ead6'].map(col),grp=kinds.map((q,i)=>{const t=T3.map((a,j)=>j).filter(j=>T3[j][3]==i),L=inst(q.leaf,lm,t.length,i<3),W=inst(q.wood,m.bark,t.length,i<3);L.customDepthMaterial=ld;t.forEach((j,n)=>L.setColorAt(n,tint[Math.floor(rnd()*5)]));return{t,L,W}});
let vk='',shP=0;const plant=hide=>{const key=hide.join('');if(key==vk)return;vk=key;for(const{t,L,W}of grp){t.forEach((j,n)=>{const[u,v,r]=T3[j],z=hide[j]?0:r,h=z*(.92+(j%5)*.05);put(L,n,u,0,v,z,h,z,j*1.7);put(W,n,u,0,v,z,h,z,j*1.7)});L.instanceMatrix.needsUpdate=W.instanceMatrix.needsUpdate=true}if(moving())shP=1;else rd.shadowMap.needsUpdate=true};
const spots=(n,ok)=>{const o=[];for(let i=0;o.length<n&&i<n*30;i++){const p=ok();if(p)o.push(p)}return o};
const bg=crown([[0,.42,0,.6],[.45,.34,.15,.42],[-.35,.32,.3,.44],[.05,.3,-.45,.4]],small?90:170,.42,.1),sh=spots(small?70:130,()=>{const u=-14+rnd()*66,v=-14+rnd()*66;return free(u,v,2)&&!near(u,v,1.3)?[u,v,.5+rnd()*.8]:null}),bs=inst(bg,lm,sh.length);bs.customDepthMaterial=ld;sh.forEach(([u,v,s],i)=>{put(bs,i,u,0,v,s,s*(.7+rnd()*.5),s,i*2.1);bs.setColorAt(i,tint[i%5])});
// หญ้า
const gP=[],gC=[],gN=[],gI=[];for(let i=0;i<11;i++){const a=i*2.4,r=.25*Math.sqrt(i/11),x=Math.cos(a)*r,z=Math.sin(a)*r,h=.55+.45*((i*7%11)/11),l=.16+.3*((i*5%11)/11),w=.022,c=Math.cos(a+1.57)*w,s=Math.sin(a+1.57)*w,X=t=>x+Math.cos(a)*l*t*t,Z=t=>z+Math.sin(a)*l*t*t;const n=gP.length/3;for(const[t,o]of[[0,-1],[0,1],[.55,-.75],[.55,.75],[1,0]]){const b=mix(.5,1.15,t);gP.push(X(t)+c*o,h*t,Z(t)+s*o);gC.push(b,b,b*.9);gN.push(Math.cos(a)*.25,1,Math.sin(a)*.25)}gI.push(n,n+1,n+3,n,n+3,n+2,n+2,n+3,n+4)}
const tg=new THREE.BufferGeometry();tg.setIndex(gI);tg.setAttribute('position',new THREE.Float32BufferAttribute(gP,3));tg.setAttribute('color',new THREE.Float32BufferAttribute(gC,3));tg.setAttribute('normal',new THREE.Float32BufferAttribute(gN,3));
const gmt=new THREE.MeshStandardMaterial({side:2,vertexColors:true,roughness:1,envMapIntensity:.15});matte(gmt).onBeforeCompile=NF;
const gs=spots(small?5200:17000,()=>{const a=rnd()*6.283,r=3+Math.pow(rnd(),.75)*34,u=16+Math.cos(a)*r,v=13+Math.sin(a)*r,p=fbm(u*.22+50,v*.22+50,3);return rnd()<sst(.25,.6,p)&&free(u,v)?[u,v,.07+rnd()*.1+(rnd()>.94?.22:0),p]:null}),gm=inst(tg,gmt,gs.length,false),gc=['#857c50','#69703f','#978b60','#59663a','#767349'].map(col);gs.forEach(([u,v,s],i)=>{put(gm,i,u,0,v,.55+s*2.2,s,.55+s*2.2,i);gm.setColorAt(i,gc[Math.floor(rnd()*5)])});
// หิน
const rg=new THREE.IcosahedronGeometry(1,3),ra=rg.attributes.position;for(let i=0;i<ra.count;i++){const x=ra.getX(i),y=ra.getY(i),z=ra.getZ(i),n=.72+.55*fbm(x*1.6+9+z,y*1.6+9-z*.6,3);ra.setXYZ(i,x*n,y*n,z*n)}rg.computeVertexNormals();
const rs=spots(46,()=>{const u=rnd()*42,v=rnd()*40;return free(u,v,.6)?[u,v,.05+rnd()*rnd()*.24]:null}),rk=inst(rg,M('#a79d8c',{map:TX.conc,roughness:.95}),rs.length+13);rs.forEach(([u,v,s],i)=>put(rk,i,u,s*.25,v,s*1.3,s*.8,s,i));
for(let i=0;i<13;i++)put(rk,rs.length+i,15.5+Math.cos(i*.4833)*.64,.08,21.6+Math.sin(i*.4833)*.64,.17+(i%3)*.02,.14,.15,i*1.7);
const ash=new THREE.Mesh(new THREE.CircleGeometry(.55,20),M('#3a3632',{map:TX.conc}));ash.rotation.x=-Math.PI/2;ash.position.set(15.5,.015,21.6);ash.receiveShadow=true;env.add(ash);
for(let i=0;i<5;i++){const a=i*1.1+.3,c=new THREE.Mesh(new THREE.CylinderGeometry(.22,.25,.42,14),[m.bark,m.wood,m.wood]);c.position.set(15.5+Math.cos(a)*1.7,.21,21.6+Math.sin(a)*1.7);c.castShadow=c.receiveShadow=true;env.add(c)}for(let i=0;i<4;i++){const c=new THREE.Mesh(new THREE.CylinderGeometry(.045,.055,.8,8),m.bark);c.position.set(15.5,.13,21.6);c.rotation.set(Math.PI/2-.2,0,i*.8);c.castShadow=true;env.add(c)}
// หมุดเขต หลักไม้ และเชือกแนวเขต
const rope=M('#f0ead8',{roughness:1}),red=M('#b23a28');PIN.forEach(([u,v],i)=>{box(env,u-.075,v-.075,-.05,.15,.15,.6,m.con);box(env,u-.08,v-.08,.55,.16,.16,.1,red);const[p,q]=PIN[(i+1)%4],n=Math.hypot(p-u,q-v),b=new THREE.Mesh(new THREE.BoxGeometry(n,.022,.022),rope);b.position.set((u+p)/2,.45,(v+q)/2);b.rotation.y=-Math.atan2(q-v,p-u);env.add(b);for(let j=1;j<8;j++)if(!(i==1&&j==1))box(env,u+(p-u)*j/8-.025,v+(q-v)*j/8-.025,0,.05,.05,.55,m.wood)});
// รถ
{const C=new THREE.Group();C.position.set(25.05,0,4.15);env.add(C);const pm=M('#d9dcdc',{metalness:.45,roughness:.28,envMapIntensity:1}),dk=M('#11181b',{metalness:.7,roughness:.1,envMapIntensity:1.2}),S=(p,w,b,q,z=0)=>{const s=new THREE.Shape();s.moveTo(...p[0]);for(const c of p.slice(1))c.length==2?s.lineTo(...c):s.quadraticCurveTo(...c);const e=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:w-2*b,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:10}),q);e.position.z=-(w-2*b)/2+z;e.castShadow=e.receiveShadow=true;C.add(e)};
S([[.1,.36],[.03,.7,.1,.92],[.25,1.02,.5,1.03],[3.05,1.03],[3.95,.98,4.25,.84],[4.36,.6,4.3,.36]],1.78,.09,pm);S([[.32,1],[.5,1.62,.85,1.66],[2.2,1.68,2.5,1.62],[2.95,1.35,3.3,1.02]],1.5,.09,pm);S([[.52,1.06],[.66,1.52,.9,1.55],[1.6,1.55],[1.6,1.06]],1.535,.01,dk);S([[1.68,1.06],[1.68,1.55],[2.42,1.52],[2.75,1.35,3.02,1.06]],1.535,.01,dk);
S([[2.62,1.6],[3.36,1.06],[3.3,1.02],[2.52,1.56]],1.3,.01,dk);for(const x of[.86,3.42])for(const z of[-.8,.8]){const t=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.22,28),M('#17181a',{roughness:.95}));t.rotation.x=Math.PI/2;t.position.set(x,.35,z);t.castShadow=true;C.add(t);const h=new THREE.Mesh(new THREE.CylinderGeometry(.21,.21,.235,10),M('#b6babb',{metalness:.8,roughness:.3}));h.rotation.x=Math.PI/2;h.position.copy(t.position);C.add(h)}}
// ทางเดินแผ่นปูนจากที่จอดรถถึงบันได เปลี่ยนตามแบบบ้าน
const folk=new THREE.Group();sc.add(folk);
function crowd(d){while(folk.children.length){const c=folk.children[0];folk.remove(c);c.geometry.dispose()}folk.position.set(-d.W/2,0,-d.D/2);for(const[x,y,on,a,who]of SPOTS[d.id]){const p=person(M,who);p.position.set(x,on?FL:0,y);p.rotation.y=a*Math.PI/180;folk.add(p)}merge(folk);folk.children.filter(c=>!c.isMesh).forEach(c=>folk.remove(c))}
function place(d){crowd(d);env.position.set(-11-d.W/2,0,-9-d.D/2);while(walk.children.length){const c=walk.children[0];walk.remove(c);c.geometry.dispose()}walk.position.set(-d.W/2,0,-d.D/2);
for(const[p,t]of trail(d)){const c=soft(walk,0,0,0,.54,.88,.06,m.con,.02);c.position.copy(p);c.rotation.set(-Math.PI/2,0,-Math.atan2(t.z,t.x));c.castShadow=false}merge(walk)}
merge(env,[port,gd,NB.g]);
$('msg').hidden=true;st.prepend(rd.domElement);
const cam=new THREE.PerspectiveCamera(34,1,.3,700);let az=.7,el=.13,ds=19.5;const V={หน้าบ้าน:[.7,.13,19.5,1],ด้านหลัง:[3.75,.17,21,1],มุมสูง:[.55,.6,24.5,1],เปิดหลังคา:[.35,1.05,21.5,0],ทั้งแปลง:[3.75,.8,54,1],ที่จอดรถ:[.45,.15,14,1,1],รอบๆ:[-.385,.58,165,1]};let foc=0,px=0,pz=0,mpp=.02;
let lost=false;
// จุดกลางของมุมมองตามระยะซูม: ใกล้ = บ้าน, กลาง = ทั้งแปลง, ไกล = ย่าน
const base=ds=>{const mid=Math.min(1,Math.max(0,(ds-26)/24)),far=Math.min(1,Math.max(0,(ds-56)/50));return[(mid*6+foc*(27.3+env.position.x))*(1-far)+far*(46+env.position.x),(mid*7+foc*(4.2+env.position.z))*(1-far)+far*(-2+env.position.z),mid,far]};
// ---- มุมระดับสายตา: rm = {x,y พิกัดบ้าน, h ระดับพื้น, a ทิศ, p ก้ม, on กำลังเดิน}
let rm=null,sol=[],wl=0;const RB=.18,keys=new Set(),joy=[0,0],fxOf=d=>typeof FIT=='undefined'?0:FIT[d.id],clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// สิ่งกีดขวาง: ผนังและบานประตูเป็นเส้นหนา h, ของอื่นเป็นสี่เหลี่ยม r
const solids=d=>{const fx=fxOf(d),S=[],dot=(x,y,h)=>S.push({r:[x,y,x,y],h}),rc=([x,y,w,h])=>S.push({r:[x,y,x+w,y+h],h:0});
for(const[L,h]of[[d.ext,.06],[d.int,.04]])for(const[x0,y0,x1,y1,o]of L){const n=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/n,uy=(y1-y0)/n,P=t=>[x0+ux*t,y0+uy*t];let u=0;for(const[a,b,,e,k,sd]of[...o.filter(q=>q[2]<.3&&/^[sdD]$/.test(q[4])).sort((p,q)=>p[0]-q[0]),[n,n]]){const c=k=='s'?(a+b)/2:a;if(c>u)S.push({s:[...P(u),...P(c)],h});u=b;if(k=='d'&&fx){const c=Math.cos(1.4),s=sd*Math.sin(1.4),l=b-a-.01,[i,j]=P(a+.02);S.push({s:[i,j,i+(ux*c-uy*s)*l,j+(uy*c+ux*s)*l],h:.02})}}}
for(const o of doors)S.push({s:o.seg,h:.04,o});d.furn.forEach(rc);if(fx)fx.solid.forEach(rc);for(const[x,y]of d.posts)rc([Math.min(x,d.W-.1),Math.min(y,d.D-.1),.1,.1]);for(const[x,y]of SPOTS[d.id])dot(x,y,.15);
rc([25.05-11,3.25-9,4.35,1.8]);for(const u of[24.6,27.25,29.9])for(const v of[2.6,5.7])rc([u-11,v-9,.1,.1]);dot(15.5-11,21.6-9,.78);for(const[u,v,r]of T3)if(Math.hypot(u-20,v-18)<55)dot(u-11,v-9,r*.08);return S};
const floorAt=(d,x,y)=>{const fx=fxOf(d),on=([a,b,w,h])=>x>=a-.01&&x<=a+w+.01&&y>=b-.01&&y<=b+h+.01;for(const f of fx?fx.floors:d.floors)if(on(f))return FL+(f[4]||0);if(d.decks.some(on))return FL;const[sx,sy,sw,sd]=d.stair,e=sd=='e',k=e?x-sx:y-sy,l=e?y-sy:x-sx;return k>=0&&k<.9&&l>=0&&l<=sw?FL-.17*Math.floor(k/.3):0};
// ดันตัวออกจากสิ่งกีดขวาง คืน null ถ้าแคบเกินผ่าน
const clear=(x,y)=>{for(let k=0;k<4;k++){let bad=0;for(const{s,r,h,o}of sol){if(o&&o.t>.55)continue;const m=h+RB;let p,q;if(r){p=clamp(x,r[0],r[2]);q=clamp(y,r[1],r[3])}else{const vx=s[2]-s[0],vy=s[3]-s[1],t=clamp(((x-s[0])*vx+(y-s[1])*vy)/(vx*vx+vy*vy),0,1);p=s[0]+vx*t;q=s[1]+vy*t}
const ex=x-p,ey=y-q,l=Math.hypot(ex,ey);if(l>=m-1e-4)continue;bad=Math.max(bad,m-l);if(l>1e-5){x=p+ex/l*m;y=q+ey/l*m}else if(r){const g=[x-r[0],r[2]-x,y-r[1],r[3]-y],i=g.indexOf(Math.min(...g));if(i<2)x=i?r[2]+m:r[0]-m;else y=i>2?r[3]+m:r[1]-m}else return null}if(!bad)return[x,y];if(k==3&&bad>.01)return null}return[x,y]};
const step=(f,s)=>{const d=DESIGNS[cur],a=Math.sin(rm.a),c=Math.cos(rm.a),mx=-a*f+c*s,my=-c*f-a*s,n=Math.max(1,Math.ceil(Math.hypot(mx,my)/.06)),tryTo=(x,y)=>{const q=clear(x,y);if(!q||floorAt(d,...q)-floorAt(d,rm.x,rm.y)>.25||Math.hypot(q[0]+11-20,q[1]+9-18)>48||NB.solid(q[0]+11,q[1]+9,.4))return false;[rm.x,rm.y]=q;return true};
for(let i=0;i<n;i++)tryTo(rm.x+mx/n,rm.y+my/n)||tryTo(rm.x+mx/n,rm.y)||tryTo(rm.x,rm.y+my/n);walkOn()};
const swing=(o,t)=>{o.t=t;o.set(t*t*(3-2*t))};
const walkOn=()=>{if(!wl){wl=performance.now();requestAnimationFrame(walkTick);probe()}},walkTick=t=>{if(!rm||lost){wl=0;draw();return}const dt=clamp((t-wl)/1000,.001,.1),K=(...k)=>k.some(q=>keys.has(q))?1:0;wl=t;
let f=K('KeyW','ArrowUp')-K('KeyS','ArrowDown')-joy[1],s=K('KeyD','ArrowRight')-K('KeyA','ArrowLeft')+joy[0],l=Math.hypot(f,s),busy=l>.05;if(busy){const v=(K('ShiftLeft','ShiftRight')?5:2.4)*dt/Math.max(1,l);if(!rm.on)walkUI(rm.on=true);$('hint').hidden=true;step(f*v,s*v)}
const T=floorAt(DESIGNS[cur],rm.x,rm.y);if(Math.abs(T-rm.h)>.003){rm.h+=(T-rm.h)*Math.min(1,dt*11);busy=true}else rm.h=T;
for(const o of doors){const g=rm.on&&Math.hypot(rm.x-o.c[0],rm.y-o.c[1])<1.45?1:0;if(o.t!=g){swing(o,clamp(o.t+Math.sign(g-o.t)*dt*3.2,0,1));rd.shadowMap.needsUpdate=busy=true}}
render();if(busy)requestAnimationFrame(walkTick);else wl=0};
const stand=(x,y,a,p,on)=>{const d=DESIGNS[cur];sol=solids(d);if(!on)doors.forEach(o=>swing(o,0));[x,y]=clear(x,y)||[x,y];rm={x,y,a,p,on,h:floorAt(d,x,y)};RG.visible=true;lamps(d);rd.shadowMap.needsUpdate=true;walkOn();draw()};
const enter=n=>{const[x,y,u,v,p]=FIT[DESIGNS[cur].id].rooms[n];stand(x,y,Math.atan2(x-u,y-v),p,!!rm&&rm.on)};
// เริ่มเดินจากหน้าบันได หันหน้าเข้าบ้าน
const startWalk=()=>{if(rm){rm.on=true;walkOn()}else{const[x,y,w,s]=DESIGNS[cur].stair;s=='e'?stand(x+4.6,y+w/2,Math.PI/2,0,true):stand(x+w/2,y+4.6,0,0,true)}};
const leave=()=>{if(!rm)return;rm=null;keys.clear();joy[0]=joy[1]=0;doors.forEach(o=>swing(o,0));rd.shadowMap.needsUpdate=true;$('rm').value='';if(document.pointerLockElement)document.exitPointerLock();lamps(DESIGNS[cur])};
const eye=()=>{const d=DESIGNS[cur],c=Math.cos(rm.p),x=rm.x-d.W/2,z=rm.y-d.D/2,y=rm.h+1.57,fx=fxOf(d),k=fx?fx.dark.find(q=>rm.x>q[0]&&rm.x<q[0]+q[2]&&rm.y>q[1]&&rm.y<q[1]+q[3]):undefined;if(k!==rm.k){rm.k=k;lamps(d);if(k)lp[3].position.set(k[4]-d.W/2,FL+k[6],k[5]-d.D/2)}
const ins=inFl(d,rm.x,rm.y);plant(T3.map(()=>0));if(cam.near!=.06){cam.near=.06;cam.fov=cam.aspect<1?74:58;cam.updateProjectionMatrix()}cam.position.set(x,y,z);cam.lookAt(x-Math.sin(rm.a)*c,y-Math.sin(rm.p),z-Math.cos(rm.a)*c);rose(rm.a);const t=rd.toneMappingExposure;rd.toneMappingExposure=t*(ins?1.3:1);paint();rd.toneMappingExposure=t};
const rose=a=>{const na=(a+Math.atan2(.376,.927))*180/Math.PI;$('rose').setAttribute('transform',`rotate(${na})`);$('nl').setAttribute('transform',`rotate(${-na} 0 -19)`)};
// ขณะหมุน เดิน หรือเล่นเวลา วาดที่ความละเอียด mv ซึ่งปรับตามแรงเครื่อง พอหยุดแล้วค่อยวาดคมเต็มและคิดเงาใหม่
let mv=DP0,tS=0,drew=0,whl=-1e3;const moving=()=>pt.size||pl||wl||performance.now()-whl<200,settle=()=>{if(moving()){tS=setTimeout(settle,200);return}tS=0;if(shP){shP=0;rd.shadowMap.needsUpdate=true}if(DPR!=DP0){DPR=DP0;fit()}render()},rez=()=>{drew=1;if(!moving())return;if(DPR!=mv){DPR=mv;fit()}clearTimeout(tS);tS=setTimeout(settle,200)};
const render=()=>{if(lost)return;rez();cutW();if(rm)return eye();if(cam.near!=.3){cam.near=.3;cam.fov=34;cam.updateProjectionMatrix()}if(ds>70)el=Math.max(el,.35);let f=Math.min(235,ds*Math.max(1,1.35/cam.aspect)),ca=Math.sin(az),cz=Math.cos(az),[o0,q0,mid,far]=base(ds),ph=Math.hypot(px,pz),pm=Math.max(45,ds*.5);if(ph>pm){px*=pm/ph;pz*=pm/ph}const ox=o0+px,oz=q0+pz;mpp=.6115*f/(st.clientHeight||600);
// เลื่อนภาพแล้วกล้องต้องไม่ทะลุเข้าไปในบ้าน
if(px||pz){const D=DESIGNS[cur];while(f<60&&1.7+Math.sin(el)*f<6&&Math.abs(ox+ca*Math.cos(el)*f)<D.W/2+2&&Math.abs(oz+cz*Math.cos(el)*f)<D.D/2+2)f+=.25}
// ซ่อนต้นไม้ที่บังบ้าน เฉพาะต้นที่อยู่ระหว่างกล้องกับบ้าน
plant(T3.map(([u,v,r])=>{const x=u+env.position.x-foc*o0-px,z=v+env.position.z-foc*q0-pz,al=x*ca+z*cz,pe=Math.abs(x*cz-z*ca);return al>2&&al<f*Math.cos(el)+r+1.5&&pe<r+(mid<.3?3.5+al*.2:8)&&el<.95&&far<.2?1:0}));
cam.position.set(ox+ca*Math.cos(el)*f,1.7+Math.sin(el)*f,oz+cz*Math.cos(el)*f);cam.lookAt(ox,1.9,oz);
// เข็มทิศ: ทิศเหนือจริงในพิกัดแปลงคือ (.376,-.927)
rose(az);paint()};
// ---- เวลาและดวงอาทิตย์ที่ปากช่อง (ละติจูด 14.7 เหนือ เที่ยงแดดราว 12:14)
let pl=0,fr=0,hr=9,dec=-23.4;const DG=Math.PI/180,LAT=14.7*DG,bulb=new THREE.MeshBasicMaterial({color:'#ffe2b0',toneMapped:false}),lp=[...Array(small?4:5)].map(()=>{const l=new THREE.PointLight(col('#ffc27a'),1,7,1.6),b=new THREE.Mesh(new THREE.SphereGeometry(.07,12,8),bulb);l.add(b);l.visible=false;sc.add(l);return l});
const lamps=d=>{const L=d.labels,at=L.filter(q=>/รับแขก|ห้องนอน|ระเบียง|ชาน|ระเบียง/.test(q[2]));lp.forEach((l,i)=>{if(i==4){l.position.set(27.3+env.position.x,2.55,4.2+env.position.z);return}l.children[0].visible=!(typeof FIT!='undefined'&&FIT[d.id]);if(!l.children[0].visible){const[x,y,z]=FIT[d.id].lamp[i];l.position.set(x-d.W/2,FL+z,y-d.D/2);return}const[x,y]=at[i],h=d.f(x,y);l.position.set(x-d.W/2,FL+Math.min(h-.3,2.6),y-d.D/2)})};
const sunAt=(t,dc)=>{const H=(t-12.24)*15*DG,D=dc*DG,E=-Math.cos(D)*Math.sin(H),N=Math.cos(LAT)*Math.sin(D)-Math.sin(LAT)*Math.cos(D)*Math.cos(H),U=Math.sin(LAT)*Math.sin(D)+Math.cos(LAT)*Math.cos(D)*Math.cos(H);return{E,N,U,v:new THREE.Vector3(.927*E+.376*N,U,.376*E-.927*N).normalize()}};
const moon=new THREE.Vector3(.42,.62,.5).normalize(),moonSky=new THREE.Vector3(-.62,.3,-.72).normalize(),cA=new THREE.Color(),cB=new THREE.Color(),seen=new Set();
const light=()=>{const{E,N,U,v}=sunAt(hr,dec),e=Math.asin(U)/DG,day=sst(-8,8,e),dusk=sst(-9,-1,e)*(1-sst(4,18,e)),up=e>-2,on=e<3;
sun.position.copy(up?v:moon).multiplyScalar(55);sun.intensity=up?2.6*sst(-1,14,e):.5*sst(-2.5,-9,e);sun.color.copy(up?cA.copy(col('#ff8b45')).lerp(col('#ffeed6'),sst(1,24,e)):col('#a9c0ee'));
hemi.intensity=mix(.32,1,day);hemi.color.copy(col('#7f97cc')).lerp(col('#cfe2f2'),day);hemi.groundColor.copy(col('#3a4258')).lerp(col('#b09c78'),day);
sc.fog.color.set('#121a28').lerp(cB.set('#aebbb0'),day).lerp(cB.set('#b58f78'),dusk*.55);sc.background=sc.fog.color;
rd.toneMappingExposure=.92+.45*dusk;rd.shadowMap.needsUpdate=!pl||!(fr++%4);const q=sky.material.uniforms;q.sd.value.copy(v);q.md.value.copy(moonSky);q.day.value=day;q.dusk.value=dusk;
const k=mix(.07,1,day);seen.clear();sc.traverse(o=>{for(const x of[].concat(o.material||[]))if(x.isMeshStandardMaterial&&!seen.has(x)){seen.add(x);if(x.userData.e===undefined){x.userData.e=x.envMapIntensity;matte(x)}x.envMapIntensity=x.userData.e*k;if(x.emissiveMap)x.emissiveIntensity=mix(.06,1,day)}});
m.glass.emissive.copy(col('#ffb765'));m.glass.emissiveIntensity=on?.28*(1-sst(-6,3,e)):0;
m.glow.emissiveIntensity=on?1.6:.15;m.ceil.emissiveIntensity=mix(.05,1,day);
lp.forEach((l,i)=>{l.visible=on&&(i<4||port.visible);l.intensity=1.5*(1-sst(-5,3,e))+.15});
const b=Math.atan2(E,N);$('sd').setAttribute('cx',24*Math.sin(b));$('sd').setAttribute('cy',-24*Math.cos(b));$('sd').setAttribute('visibility',e>-.8?'visible':'hidden');
const mn=Math.round(hr*60)%1440,tx=String(mn/60|0).padStart(2,'0')+':'+String(mn%60).padStart(2,'0');$('tm').textContent=tx;$('tr').value=hr;$('tr').setAttribute('aria-valuetext',tx+' น.')};
let lt0=0;const play=v=>{pl=v;$('pl').setAttribute('aria-pressed',!!v);$('pi').textContent=v?'❚❚':'▶\uFE0E';if(v){lt0=performance.now();requestAnimationFrame(tick)}},tick=t=>{if(!pl)return;const dt=t-lt0;if(dt>=(small?32:15)){lt0=t;hr=(hr+Math.min(dt,100)/1000)%24;light();render()}requestAnimationFrame(tick)};
let rq=0;draw=()=>{if(!rq&&!wl)rq=requestAnimationFrame(()=>{rq=0;if(!wl)render()})};
const size=(w,h,r)=>{rd.setPixelRatio(r);rd.setSize(w,h,false);cam.aspect=w/h;if(rm)cam.fov=cam.aspect<1?74:58;cam.updateProjectionMatrix()},fit=()=>size(st.clientWidth||800,st.clientHeight||450,DPR);
// ---- แปลน รูปด้าน และผังที่ดิน แสดงทับโมเดลเมื่อกดปุ่มแปลน
const INK='var(--ink)',SOFT='var(--soft)',fk=small?1.4:1.1,fk2=small?1.3:1;
const R=(x,y,w,h,f,e='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`,T=(x,y,t,s=.3,e='')=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" ${e}>${t}</text>`,L=(a,b,c,d,s=INK,w=.03,e='')=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${s}" stroke-width="${w}" ${e}/>`;
function plan(d){
let p='';for(const f of d.floors)p+=R(...f,'var(--bg)');for(const[x,y,w,h]of d.decks){p+=R(x,y,w,h,'var(--deck)');for(let q=y+.25;q<y+h;q+=.25)p+=L(x,q,x+w,q,INK,.008)}p+=R(...d.wetR,'var(--wet)');
const fx=fxOf(d);for(const[x,y,w,h,,m]of[...d.furn,...(fx?fx.solid.filter(q=>inFl(d,q[0]+q[2]/2,q[1]+q[3]/2)):[])]){p+=R(x,y,w,h,'var(--room)',`stroke="${SOFT}" stroke-width=".025"`);if(w==2&&h>=1.5&&h<1.9){const px=x>5?x+1.55:x+.06;p+=R(px,y+h/4-.275,.4,.55,'var(--bg)',`stroke="${SOFT}" stroke-width=".02"`)+R(px,y+h*.75-.275,.4,.55,'var(--bg)',`stroke="${SOFT}" stroke-width=".02"`)}}
const[sx,sy,sw,sd]=d.stair;for(const i of[0,1,2])p+=sd=='e'?R(sx+i*.3,sy,.3,sw,'var(--deck)',`stroke="${INK}" stroke-width=".025"`):R(sx,sy+i*.3,sw,.3,'var(--deck)',`stroke="${INK}" stroke-width=".025"`);
const wl=(w,t)=>{const[x0,y0,x1,y1,h]=w,n=Math.hypot(x1-x0,y1-y0),ux=(x1-x0)/n,uy=(y1-y0)/n;p+=L(x0-ux*t/2,y0-uy*t/2,x1+ux*t/2,y1+uy*t/2,INK,t);
for(const[a,b,s,,k,side]of h){if(s>2.4)continue;const q=[x0+ux*a,y0+uy*a,x0+ux*b,y0+uy*b];p+=L(...q,'var(--bg)',t+.01);if(k=='w'||k=='s')p+=L(...q,INK,.03);else{const r=b-a,ox=q[0]-uy*side*r,oy=q[1]+ux*side*r;p+=`<path d="M${q[0]} ${q[1]}L${ox} ${oy}A${r} ${r} 0 0 ${side>0?0:1} ${q[2]} ${q[3]}" fill="none" stroke="${INK}" stroke-width=".025"/>`}}};
d.int.forEach(w=>wl(w,.08));d.ext.forEach(w=>wl(w,.12));for(const[x,y]of d.posts)p+=R(x-.08,y-.08,.16,.16,INK);
const pts=d.faces.flat(),ex=pts.map(q=>q[0]),ey=pts.map(q=>q[1]),x0=Math.min(...ex),x1=Math.max(...ex),y0=Math.min(...ey),y1=Math.max(...ey);p+=`<path d="M${(d.eave||[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]).map(q=>q.join(' ')).join('L')}Z" fill="none" stroke="${SOFT}" stroke-width=".03" stroke-dasharray=".2 .14"/>`;
for(const[x,y,t]of d.labels)p+=T(x,y,t,.3*fk,'font-weight="600"');
const dim=(a,b,c,e,t)=>{const v=a==c;p+=L(a,b,c,e,SOFT,.02);for(const[x,y]of[[a,b],[c,e]])p+=L(x-.08,y+.08,x+.08,y-.08,SOFT,.03);p+=v?T(0,0,t,.27*fk,`transform="translate(${a-.1} ${(b+e)/2}) rotate(-90)"`):T((a+c)/2,b-.1,t,.27*fk)};
const ty=y0-.55;d.dx.slice(1).forEach((x,i)=>dim(d.dx[i],ty,x,ty,(x-d.dx[i]).toFixed(2)));d.dy.slice(1).forEach((y,i)=>dim(-1.3,d.dy[i],-1.3,y,(y-d.dy[i]).toFixed(2)));
p+=`<g transform="translate(${d.W+.75} ${ty+.05}) rotate(22)"><path d="M0-.5L.2.2 0 .06-.2.2Z" fill="#b3261e"/></g>`+T(d.W+.2,ty+.12,'N',.32*fk,'font-weight="700"');
$('plan').setAttribute('viewBox',`-2.1 ${ty-.65} ${d.W+3.5} ${y1-ty+1.05}`);$('plan').innerHTML=p}
function site(d){
// ---- site. pins in metres east / south of pin 1
const P={1:[0,0],6:[20.4,33.8],5:[-15.9,49.2],4:[-36.2,14.7]};

let s=`<path d="M-9 -7Q2 5 11 18T30 50" fill="none" stroke="var(--soil)" stroke-width="4.5"/><path d="M${[1,6,5,4].map(k=>P[k]).join('L')}Z" fill="var(--room)" stroke="var(--ink)" stroke-width=".35"/>`;
s+=`<g transform="matrix(.927 -.376 .376 .927 -36.2 14.7)"><path d="M39.6 2.3H24.5V6.6H29.5L31 5.3H40.8Z" fill="var(--soil)" stroke="var(--soft)" stroke-width=".15"/>${R(25.2,3.2,4.3,1.8,'var(--teal)','rx=".5"')}${port.visible?R(24.2,2.1,6.2,4.2,'none','stroke="var(--ink)" stroke-width=".25" stroke-dasharray=".7 .4"'):''}<path d="M${trail(d).map(([p])=>(p.x+11).toFixed(2)+' '+(p.z+9).toFixed(2)).join('L')}" fill="none" stroke="var(--soft)" stroke-width=".8" stroke-dasharray=".55 .3"/>${d.floors.map(k=>R(11+k[0],9+k[1],k[2],k[3],'var(--bg)','stroke="var(--ink)" stroke-width=".25"')).join('')}${d.decks.map(k=>R(11+k[0],9+k[1],k[2],k[3],'var(--deck)','stroke="var(--ink)" stroke-width=".25"')).join('')}</g>`;
for(const k in P)s+=`<circle cx="${P[k][0]}" cy="${P[k][1]}" r=".7" fill="#d8402b"/>`;
s+=T(1.9,-1.2,'1',2.2*fk2)+T(22.5,35,'6',2.2*fk2)+T(-16,53,'5',2.2*fk2)+T(-38.4,15,'4',2.2*fk2)+T(-25.6,17.6,'บ้าน',1.9*fk2)+T(-12.8,3.4,'ที่จอดรถ',1.7*fk2)+T(13.6,12.2,'ทางดิน',1.7*fk2)+T(-23,5.5,'39 ม.',1.7*fk2,'transform="rotate(-22 -23 5.5)"')+T(-29,34,'40 ม.',1.7*fk2,'transform="rotate(59.5 -29 34)"');
s+=`<path d="M-34 -5l1.6 5-1.6-1-1.6 1z" fill="var(--ink)"/>`+T(-34,2.7,'เหนือ',1.7*fk2);
$('site').innerHTML=s;
}

const names=['ด้านใต้','ด้านตะวันออก','ด้านเหนือ','ด้านตะวันตก'],shots={};
const elev=d=>{if(shots[d.id]||lost)return shots[d.id]||'';const h0=hr,d0=dec,vis=RG.visible,oc=new THREE.OrthographicCamera(-7.2,7.2,6.84,-.66,.1,60),off=v=>{env.visible=walk.visible=sky.visible=gr.visible=v;folk.visible=v};hr=10;dec=-23.4;light();RG.visible=true;cutW();off(false);sc.background=new THREE.Color('#e3e6e2');rd.setPixelRatio(1);rd.setSize(small?640:960,small?333:500,false);
const o=[[0,20],[20,0],[0,-20],[-20,0]].map(([x,z],i)=>{sun.position.set(x*.9+(x?0:14),22,z*.9+(z?0:14));rd.shadowMap.needsUpdate=true;oc.position.set(x,0,z);oc.lookAt(0,0,0);rd.render(sc,oc);return`<figure><img alt="รูป${names[i]}" src="${rd.domElement.toDataURL('image/jpeg',.88)}"><figcaption>${names[i]}</figcaption></figure>`}).join('');
off(true);RG.visible=vis;hr=h0;dec=d0;light();fit();return shots[d.id]=o};
const fill=()=>{const d=DESIGNS[cur];$('sn').textContent=d.name;plan(d);site(d);$('el').innerHTML=elev(d);draw()};
// แผ่นทับโมเดล: 'pn' แปลน, 'bt' ราคา (มีเฉพาะหน้าที่โหลด cost.js), false ปิด
let tabId='';const sheet=v=>{if((v||'')==tabId)return;tabId=v||'';$('sheet').hidden=!v;keys.clear();if(v&&document.pointerLockElement)document.exitPointerLock();for(const k of['pn','bt'])if($(k))$(k).setAttribute('aria-pressed',k==v);if(!v)return;play(false);$('sheet').querySelector('.g').hidden=v!='pn';$('bq').hidden=v!='bt';if(v=='pn')fill();else{$('sn').textContent='ราคาประเมิน '+DESIGNS[cur].name;costTab(DESIGNS[cur],$('bq'))}$('sheet').scrollTop=0};
// สวิตช์โหมดเดิน จอยบนจอสัมผัส และคำแนะนำปุ่มที่หายไปเมื่อเริ่มเดิน
const touch=matchMedia('(pointer:coarse)').matches,walkUI=hint=>{const on=!!rm&&rm.on;$('wk').setAttribute('aria-checked',on);$('joy').hidden=!(on&&small);$('hint').hidden=!(on&&hint);if(rm)for(const q of $('ctl').children)if(q.id[0]=='v')q.setAttribute('aria-pressed',false)};
$('hint').textContent=small?'จอยซ้ายเดิน ลากจอเพื่อหันมอง':'W A S D เดิน · เมาส์หันมอง · Shift วิ่ง · Esc ปล่อยเมาส์';
const lockIt=()=>{if(touch||!cv.requestPointerLock)return;try{const q=cv.requestPointerLock();if(q&&q.catch)q.catch(()=>{})}catch{}},locked=()=>document.pointerLockElement==cv,look=(x,y)=>{rm.a-=x;rm.p=clamp(rm.p+y,-1.3,1.3);draw()};
document.addEventListener('mousemove',e=>{if(rm&&locked()&&Math.abs(e.movementX)<400)look(e.movementX*.0022,e.movementY*.0022)});
const MV=/^(Key[WASD]|Arrow(Up|Down|Left|Right)|Shift(Left|Right))$/;addEventListener('keydown',e=>{if(!rm||tabId||e.ctrlKey||e.metaKey||e.altKey||!MV.test(e.code)||e.target.matches&&e.target.matches('input,select')&&e.code[0]=='A')return;if(e.code[0]!='S')e.preventDefault();keys.add(e.code);if(e.code[0]!='S')walkOn()});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
// แตะมุมซ้ายล่างตรงไหนก็ได้ จอยจะย้ายมาอยู่ใต้นิ้ว แล้วกลับที่เดิมเมื่อปล่อย
let grab;{const J=$('joy'),K=J.firstElementChild,mv=e=>{const b=J.getBoundingClientRect(),r=b.width/2;let x=(e.clientX-b.left-r)/(r*.7),y=(e.clientY-b.top-r)/(r*.7);const l=Math.max(1,Math.hypot(x,y));joy[0]=x/l;joy[1]=y/l;K.style.transform=`translate(${joy[0]*r*.55}px,${joy[1]*r*.55}px)`;walkOn()},up=()=>{joy[0]=joy[1]=0;K.style.transform=J.style.transform='';J.p=null};grab=e=>{if(!rm||!rm.on||J.hidden||J.p!=null)return false;const b=$('stage').getBoundingClientRect(),q=J.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top;if(x>b.width*.4||y<b.height*.5)return false;J.style.transform=`translate(${e.clientX-q.left-q.width/2}px,${e.clientY-q.top-q.height/2}px)`;J.p=e.pointerId;try{J.setPointerCapture(e.pointerId)}catch{}mv(e);return true};
J.onpointerdown=e=>{e.preventDefault();if(J.p!=null)return;try{J.setPointerCapture(e.pointerId)}catch{}J.p=e.pointerId;mv(e)};J.onpointermove=e=>{if(J.p==e.pointerId)mv(e)};J.onpointerup=J.onpointercancel=J.onlostpointercapture=e=>{if(J.p==e.pointerId)up()}}
const bars=d=>{const f=typeof FIT=='undefined'?0:FIT[d.id];$('lay').hidden=$('rm').hidden=!f;for(const k in layOn)layOn[k]=false;if(!f)return;$('lay').innerHTML=f.layers.map(([k,n,c])=>`<button data-k="${k}" aria-pressed="false"><i style="background:${c}"></i>${n}</button>`).join('');$('rm').innerHTML='<option value="">ในห้อง</option>'+Object.keys(f.rooms).map(n=>`<option>${n}</option>`).join('')};
const pick=(i,push)=>{leave();cur=i;walkUI();bars(DESIGNS[i]);build(DESIGNS[i]);[...$('tabs').children].forEach((q,k)=>q.setAttribute('aria-pressed',k==i));$('nm').textContent=DESIGNS[i].name;$('tg').textContent=DESIGNS[i].tag;lamps(DESIGNS[i]);light();if(!$('sheet').hidden)fill();draw();if(push)history.replaceState(null,'','#'+DESIGNS[i].id)};
$('tabs').innerHTML=DESIGNS.map((d,i)=>`<button id="t${i}" aria-pressed="false"><img alt="" src="${DIR}tex/${d.id}.jpg"><b>${d.name}</b></button>`).join('');
$('tabs').onclick=e=>{const b=e.target.closest('button');if(b)pick(+b.id.slice(1),true)};
const fromHash=()=>Math.max(0,DESIGNS.findIndex(d=>'#'+d.id==location.hash));addEventListener('hashchange',()=>pick(fromHash()));
$('ctl').innerHTML='<button id="pn" aria-pressed="false">แปลน</button>'+(typeof COST=='undefined'?'':'<button id="bt" aria-pressed="false">ราคา</button>')+'<button id="wk" role="switch" aria-checked="false"><i></i>เดิน</button><select id="rm" aria-label="ดูในห้อง"></select>'+Object.keys(V).map((k,i)=>`<button id="v${i}" aria-pressed="${!i}">${k}</button>`).join('')+'<button id="zi" aria-label="ขยาย">+</button><button id="zo" aria-label="ย่อ">−</button>';
$('ctl').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='pn'||b.id=='bt'){sheet(tabId==b.id?false:b.id);return}sheet(false);if(b.id=='wk'&&!(rm&&rm.on)){startWalk();walkUI(true);lockIt();return}if((b.id=='zi'||b.id=='zo')&&rm)step(b.id=='zi'?.35:-.35,0);else if(b.id=='zi'||b.id=='zo')ds=Math.min(170,Math.max(10,ds*(b.id=='zi'?.88:1.14)));else{let r;const v=b.id=='wk'?$('v0'):b;leave();walkUI();[az,el,ds,r,foc=0]=V[v.textContent];px=pz=0;RG.visible=!!r;rd.shadowMap.needsUpdate=true;for(const q of $('ctl').children)if(q.id[0]=='v')q.setAttribute('aria-pressed',q==v)}draw()};
$('rm').onchange=e=>{sheet(false);if(!e.target.value){$('v0').click();return}enter(e.target.value);walkUI();$('rm').blur()};
$('lay').onclick=e=>{const b=e.target.closest('button');if(!b)return;sheet(false);const k=b.dataset.k;layOn[k]=!layOn[k];b.setAttribute('aria-pressed',layOn[k]);draw()};
$('sun').hidden=false;$('sx').onclick=()=>{const k=tabId;sheet(false);$(k).focus()};addEventListener('keydown',e=>{if(e.key!='Escape')return;if(tabId)sheet(false);else if(rm&&!locked())$('v0').click()});$('pl').onclick=()=>{play(!pl);probe()};$('tr').oninput=e=>{play(false);hr=+e.target.value;light();draw()};$('se').onchange=e=>{dec=+e.target.value;light();draw()};
// นิ้วเดียวลากเพื่อหมุน สองนิ้วลากเพื่อเลื่อนและถ่างหุบเพื่อย่อขยาย 
// เมาส์แบบ CAD: กดล้อลาก = เลื่อน, Shift+กดล้อลาก = หมุน, ดับเบิลคลิกล้อ = กลับมุมตั้งต้น, ซ้ายลาก = หมุน, ขวาลาก = เลื่อน
const pan=(dx,dy)=>{if(rm){step(dy*.006,-dx*.006);return}const a=dx*mpp,b=dy*mpp/Math.max(.4,Math.sin(el)),s=Math.sin(az),c=Math.cos(az);px-=a*c+b*s;pz+=a*s-b*c};
// ล้อเมาส์ซูมเข้าหาจุดที่เคอร์เซอร์ชี้
$('stage').addEventListener('wheel',e=>{if(!$('sheet').hidden)return;e.preventDefault();whl=performance.now();if(rm){step(-Math.sign(e.deltaY)*.25,0);draw();return}const n=Math.min(170,Math.max(10,ds*(1+Math.sign(e.deltaY)*.07))),k=n/ds-1,b=cv.getBoundingClientRect(),[x0,z0]=base(ds),[x1,z1]=base(n);pan((e.clientX-b.left-b.width/2)*k,(e.clientY-b.top-b.height/2)*k*sst(.15,.5,el));px+=x0-x1;pz+=z0-z1;ds=n;draw()},{passive:false});
// ถ้าเครื่องวาดไม่ทันขณะหมุนหรือเล่นเวลา ให้ลดความละเอียดลงทีละขั้น
let pb=0;const probe=()=>{if(pb)return;pb=1;let l=0,q=[];const go=t=>{if(!pt.size&&!pl&&!wl){pb=0;return}if(l&&drew)q.push(t-l);l=t;drew=0;if(q.length==7||q.length==3&&Math.min(...q)>60){const d=q.sort((a,b)=>a-b)[q.length>>1];if(d>26)mv=Math.max(.65,mv*clamp(Math.sqrt(22/d),.6,.92));q=[]}requestAnimationFrame(go)};requestAnimationFrame(go)};
// ตอนเปิดหน้า จับเวลาวาดจริงหนึ่งครั้งเพื่อเลือกค่า mv ตั้งต้น จะได้ลื่นตั้งแต่ลากครั้งแรก
const gauge=()=>{if(lost||document.hidden||moving())return;const g=rd.getContext(),b=new Uint8Array(4),f=()=>{const t=performance.now();render();g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b);return performance.now()-t};f();const d=Math.min(f(),f());mv=clamp(DP0*Math.sqrt(15/d),.65,DP0)};setTimeout(gauge,900);
const cv=rd.domElement,pt=new Map();let gap=0;const spread=()=>{const[a,b]=[...pt.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
let dn=[0,0];cv.onclick=e=>{if(rm&&rm.on&&!locked()&&Math.hypot(e.clientX-dn[0],e.clientY-dn[1])<5)lockIt()};cv.onpointerdown=e=>{dn=[e.clientX,e.clientY];if(locked()||e.pointerType!='mouse'&&grab(e))return;pt.set(e.pointerId,[e.clientX,e.clientY]);probe();try{cv.setPointerCapture(e.pointerId)}catch{}if(pt.size==2)gap=spread()};
cv.onpointermove=e=>{const p=pt.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];pt.set(e.pointerId,[e.clientX,e.clientY]);const tc=e.pointerType!='mouse';if(tc&&rm&&rm.on){if(pt.keys().next().value==e.pointerId)look(dx*.005,dy*.004);return}if(pt.size==2){const g=spread();if(rm)step((g-gap)*.008,0);else if(gap&&g)ds=Math.min(170,Math.max(10,ds*gap/g));gap=g;pan(dx/2,dy/2)}else if(pt.size==1&&(e.buttons&4?!e.shiftKey:e.buttons&2||e.shiftKey))pan(dx,dy);else if(pt.size==1&&rm)tc?look(dx*.005,dy*.004):look(-dx*.005,-dy*.005);else if(pt.size==1){az-=dx*.008;el=Math.min(1.4,Math.max(.03,el+dy*.005))}draw()};
let mt=0;cv.onmousedown=e=>{if(e.button!=1)return;e.preventDefault();if(e.timeStamp-mt<350){mt=0;rm?($('rm').onchange({target:$('rm')})):$('ctl').querySelector('[id^=v][aria-pressed=true]').click()}else mt=e.timeStamp};cv.oncontextmenu=e=>e.preventDefault();cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{pt.delete(e.pointerId);gap=0};
// มือถืออาจคืนหน่วยความจำกราฟิกเมื่อสลับแอป ให้วาดใหม่เองเมื่อกลับมา
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true});cv.addEventListener('webglcontextrestored',()=>{lost=false;setEnv();fit();pick(cur);setTimeout(()=>{fit();render()},150)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)draw()});
const ro=new ResizeObserver(()=>{fit();render()});ro.observe(st);
pick(fromHash());
}catch(err){console.error(err);$('msg').textContent='เครื่องนี้แสดงโมเดล 3 มิติไม่ได้ ลองเปิดด้วยเบราว์เซอร์รุ่นใหม่กว่านี้'}})()}
