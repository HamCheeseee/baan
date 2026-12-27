// ประมาณราคาก่อสร้าง: ปริมาณถอดจากแบบใน designs.js ราคาต่อหน่วยเป็นบาท วัสดุระดับประหยัด รวมของและค่าแรง ไม่รวม VAT
// เทียบกับราคาวัสดุพาณิชย์จังหวัดนครราชสีมา ส.ค. 2569, บัญชีค่าแรงกรมบัญชีกลาง ว 480 มิ.ย. 2569 และราคาเหมาตลาดปี 2569
// รายการที่คิดเป็น "งาน" เป็นค่าประเมิน ไม่มีราคาอ้างอิงตรงๆ
function COST(d){
const poly=t=>{let a=0;for(let i=1;i<t.length-1;i++){const u=[0,1,2].map(k=>t[i][k]-t[0][k]),v=[0,1,2].map(k=>t[i+1][k]-t[0][k]);a+=Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])/2}return a};
const len=w=>Math.hypot(w[2]-w[0],w[3]-w[1]),hole=o=>(o[1]-o[0])*(o[3]-o[2]),S=(a,f)=>a.reduce((s,x)=>s+f(x),0);
const wall=w=>{const n=len(w);let a=0;for(let i=0;i<60;i++){const t=(i+.5)/60;a+=d.f(w[0]+(w[2]-w[0])*t,w[1]+(w[3]-w[1])*t)*n/60}return a-S(w[4],hole)};
const hs=[...d.ext,...d.int].flatMap(w=>w[4]),glass=S(hs.filter(o=>'ws'.includes(o[4])),hole),doors=hs.filter(o=>'dD'.includes(o[4])).length;
const roof=S(d.faces,poly),dist=(p,q)=>Math.hypot(...p.map((v,i)=>v-(q[i]||0)));
// ขอบหลังคานอกบ้านนับเป็นเชิงชาย ขอบเฉียงในผังที่หลังคาสองผืนชนกันนับเป็นรางน้ำตะเข้
const oe=d.eave||[],eave=oe.reduce((s,p,i)=>s+dist(p,oe[(i+1)%oe.length]),0),valley=S(d.faces,f=>S(f.map((p,i)=>[p,f[(i+1)%f.length]]).filter(([p,q])=>Math.abs(p[0]-q[0])>.3&&Math.abs(p[1]-q[1])>.3),([p,q])=>dist(p,q)))/2;
const floor=S(d.floors,f=>f[2]*f[3]),deck=S(d.decks,f=>f[2]*f[3]);
const ext=S(d.ext,wall),int=S(d.int,d.st?w=>len(w)*d.st.hi-S(w[4],hole):wall),[,,bw,bd]=d.wetR,bath=bw*bd,btile=bath+2*(bw+bd)*1.8-.7*1.8;
// คาน: รอบพื้นแต่ละส่วน บวกคานซอยใต้ผนังกั้นห้องนอน หักด้านที่ใช้ร่วมกัน
const beam=d.st?d.st.beam:S([...d.floors,...d.decks],f=>2*(f[2]+f[3]))-S(d.floors.slice(1),f=>f[2])-S(d.decks,f=>f[2])+S(d.int.filter(w=>len(w)>=4),len),pier=d.st?d.st.pier:8+2*(d.floors.length-1)+2*d.decks.length,colm=d.st?d.st.col:8+2*(d.floors.length-1);
const R100=x=>Math.round(x/100)*100,J='งาน',M2='ตร.ม.',G=[
['โครงสร้าง',[
['ปรับพื้นที่ วางผัง ขุดดิน',1,J,15000],
['ฐานรากและตอม่อ',pier,'จุด',4300],
['คานคอนกรีต',beam,'ม.',750],
['พื้นคอนกรีต',floor,M2,640],
['เสาคอนกรีต',colm,'ต้น',2250],
['บันได 3 ขั้น',1,J,6000]]],
['หลังคา',[
['โครงเหล็ก แป กันสนิม',roof,M2,690],
['เมทัลชีท PU 1 นิ้ว รวมครอบ',roof,M2,550],
['รางน้ำตะเข้',valley,'ม.',600],
['เชิงชาย',eave,'ม.',180],
['ระแนงหน้าจั่ว',1,J,3500],
['ฝ้าใต้หลังคาระเบียง ลายไม้',deck*1.17,M2,450]]],
['ผนังและฝ้า',[
['ก่ออิฐมวลเบา ฉาบ 2 ด้าน',ext+int,M2,520],
['เสาเอ็นและทับหลัง',ext+int,M2,95],
['ทาสี 2 ด้าน',(ext+int)*2-btile+bath,M2,85],
['ฝ้ายิปซัมในบ้าน',floor,M2,380]]],
['พื้น ประตู หน้าต่าง',[
['กระเบื้องพื้นในบ้าน',floor-bath,M2,350],
['กระเบื้องและกันซึมห้องน้ำ',btile,M2,450],
['พื้นระเบียงไม้เทียม',deck,M2,1800],
['ประตูหน้าต่างอะลูมิเนียม',glass,M2,3500],
['ประตูไม้และประตูห้องน้ำ',doors,'ชุด',3500]]],
['ระบบและครัว',[
['ไฟฟ้าทั้งหลัง',1,J,40000],
['ประปาและท่อน้ำทิ้ง',1,J,15000],
['ถังบำบัดและบ่อซึม',1,J,12000],
['สุขภัณฑ์ เครื่องทำน้ำอุ่น กระจกกั้นอาบน้ำ',1,J,15000],
['เคาน์เตอร์ครัว ซิงก์ ดูดควัน',1,J,15000]]]];
const groups=G.map(([n,r])=>({n,rows:r.map(([t,q,u,p])=>({t,q,u,p,sum:R100(p*q)}))}));
for(const g of groups)g.sum=S(g.rows,r=>r.sum);
const base=S(groups,g=>g.sum),opR=.1,spR=.05,op=R100(base*opR),spare=R100(base*spR);
const pa=6.2*4.2*Math.hypot(1,.4),extra=[['เพิงจอดรถ',R100(1150*pa+6*1800)],['เขียนแบบ วิศวกรเซ็น ขออนุญาต',15000]];
return{groups,base,op,spare,opR,spR,total:base+op+spare,extra,area:{floor,deck,roof,ext,int,glass,beam,pier,valley,eave}}}
// ตารางราคาบนหน้าเว็บ ติ๊กเลือกรายการที่จะรวมได้ เริ่มต้นติ๊กค่าบ้านทั้งหลัง ส่วนที่แยกจากค่าบ้านไม่ติ๊ก
let costOff=null;
const costKeys=c=>({g:c.groups.map((g,a)=>g.rows.map((r,b)=>a+'.'+b)),f:['op','sp'],x:c.extra.map((e,a)=>'x'+a)});
function costSum(c,off){const R100=x=>Math.round(x/100)*100,on=k=>!off.has(k),K=costKeys(c),grp=c.groups.map((g,a)=>g.rows.reduce((s,r,b)=>s+(on(K.g[a][b])?r.sum:0),0)),base=grp.reduce((s,g)=>s+g,0),op=R100(base*c.opR),spare=R100(base*c.spR),extra=c.extra.reduce((s,e,a)=>s+(on('x'+a)?e[1]:0),0);
return{grp,base,op,spare,extra,total:base+(on('op')?op:0)+(on('sp')?spare:0)+extra}}
function costTab(d,el){const c=COST(d),K=costKeys(c),n=x=>Math.round(x).toLocaleString('en-US');
costOff=costOff||new Set(K.x);const all=[...K.g.flat(),...K.f,...K.x],box=(k,t)=>`<label><input type="checkbox" data-c="${k}"><span>${t}</span></label>`;
el.innerHTML=`<div class="top">
<div class="pick"><span aria-live="polite">รวมที่เลือก <b id="cs"></b> บาท<small id="cn"></small></span><button data-a="house">ทั้งหลัง</button><button data-a="none">ล้าง</button></div></div>
<table><thead><tr><th>รายการ</th><th>ปริมาณ</th><th>ต่อหน่วย</th><th>บาท</th></tr></thead>${c.groups.map((g,a)=>`<tbody><tr class="h"><th colspan="3">${box('g'+a,g.n)}</th><td data-s="g${a}"></td></tr>${g.rows.map((r,b)=>`<tr data-r="${a}.${b}"><td>${box(a+'.'+b,r.t)}</td><td>${+r.q.toFixed(1)} ${r.u}</td><td data-p="${a}.${b}"></td><td data-v="${a}.${b}"></td></tr>`).join('')}</tbody>`).join('')}
<tbody><tr class="h"><th colspan="3">รวมค่าของและค่าแรงที่เลือก</th><td data-s="base"></td></tr><tr data-r="op"><td colspan="3">${box('op','ค่าดำเนินการและกำไรผู้รับเหมา <i id="cop"></i>')}</td><td data-s="op"></td></tr><tr data-r="sp"><td colspan="3">${box('sp','เผื่อเหลือเผื่อขาด <i id="csp"></i>')}</td><td data-s="sp"></td></tr></tbody>
<tbody><tr class="h"><th colspan="4">แยกจากค่าบ้าน</th></tr>${c.extra.map(([t],a)=>`<tr data-r="x${a}"><td colspan="3">${box('x'+a,t)}</td><td data-s="x${a}"></td></tr>`).join('')}<tr class="t"><th colspan="3">รวมที่เลือก</th><td data-s="total"></td></tr></tbody></table>
<p>คิดจากวัสดุระดับประหยัด ไม่รวม VAT ค่าต่อไฟและน้ำเข้าที่ดิน ถนน แอร์ และเฟอร์นิเจอร์</p><p>ราคาประเมิน ธ.ค. 2569 เทียบราคาวัสดุพาณิชย์จังหวัดนครราชสีมา ค่าแรงกรมบัญชีกลาง (ว 480) และราคาเหมาในตลาด รายการที่คิดเป็น "งาน" ประเมินเอง</p>`;
const q=s=>el.querySelector(s),put=(k,v)=>{q(`[data-s="${k}"]`).textContent=n(v)};
const draw=()=>{const s=costSum(c,costOff);
c.groups.forEach((g,a)=>{put('g'+a,s.grp[a]);g.rows.forEach((r,b)=>{q(`[data-p="${a}.${b}"]`).textContent=n(r.p);q(`[data-v="${a}.${b}"]`).textContent=n(r.sum)});const k=K.g[a].filter(x=>!costOff.has(x)).length,x=q(`[data-c="g${a}"]`);x.checked=k>0;x.indeterminate=k>0&&k<K.g[a].length});
for(const k of all){q(`[data-c="${k}"]`).checked=!costOff.has(k);q(`[data-r="${k}"]`).classList.toggle('off',costOff.has(k))}
put('base',s.base);put('op',s.op);put('sp',s.spare);c.extra.forEach((e,a)=>put('x'+a,e[1]));put('total',s.total);
q('#cop').textContent=Math.round(c.opR*100)+'%';q('#csp').textContent=Math.round(c.spR*100)+'%';q('#cs').textContent=n(s.total);const w=K.g.flat();q('#cn').textContent=`${w.filter(k=>!costOff.has(k)).length} จาก ${w.length} งาน`};
el.onchange=e=>{const k=e.target.dataset.c;if(!k)return;const L=k[0]=='g'?K.g[+k.slice(1)]:[k],full=k[0]=='g'&&L.some(x=>costOff.has(x)),on=k[0]=='g'?full:e.target.checked;for(const x of L)on?costOff.delete(x):costOff.add(x);draw()};
el.onclick=e=>{const b=e.target.closest('button');if(!b)return;costOff=new Set(b.dataset.a=='none'?all:K.x);draw()};draw()}
if(typeof module!='undefined')module.exports={COST,costSum,costKeys};
