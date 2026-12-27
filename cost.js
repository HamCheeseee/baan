// ประมาณราคาก่อสร้าง: ปริมาณถอดจากแบบใน designs.js ราคาต่อหน่วย [ต่ำ, กลาง, สูง] เป็นบาท รวมของและค่าแรง ไม่รวม VAT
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
const ext=S(d.ext,wall),int=S(d.int,d.st?w=>len(w)*d.st.hi-S(w[4],hole):wall),[,,bw,bd]=d.wetR,bath=bw*bd,btile=bath+2*(bw+bd)*2-1.4;
// คาน: รอบพื้นแต่ละส่วน บวกคานซอยใต้ผนังกั้นห้องนอน หักด้านที่ใช้ร่วมกัน
const beam=d.st?d.st.beam:S([...d.floors,...d.decks],f=>2*(f[2]+f[3]))-S(d.floors.slice(1),f=>f[2])-S(d.decks,f=>f[2])+S(d.int.filter(w=>len(w)>=4),len),pier=d.st?d.st.pier:8+2*(d.floors.length-1)+2*d.decks.length,colm=d.st?d.st.col:8+2*(d.floors.length-1);
const R100=x=>Math.round(x/100)*100,J='งาน',M2='ตร.ม.',G=[
['โครงสร้าง',[
['ปรับพื้นที่ วางผัง ขุดดิน',1,J,15000,22000,35000],
['ฐานรากและตอม่อ',pier,'จุด',2600,3400,4500],
['คานคอนกรีต',beam,'ม.',800,1000,1250],
['พื้นคอนกรีต',floor,M2,600,750,950],
['เสาคอนกรีต',colm,'ต้น',1500,1900,2500],
['บันได 3 ขั้น',1,J,6000,9000,14000]]],
['หลังคา',[
['โครงเหล็ก แป กันสนิม',roof,M2,600,800,1000],
['เมทัลชีท PU 1 นิ้ว รวมครอบ',roof,M2,550,700,900],
['รางน้ำตะเข้',valley,'ม.',600,850,1200],
['เชิงชาย',eave,'ม.',180,260,360],
['ระแนงหน้าจั่วมุข',1,J,3500,5500,8000],
['ฝ้าใต้หลังคามุข ลายไม้',deck*1.17,M2,450,600,850]]],
['ผนังและฝ้า',[
['ก่ออิฐมวลเบา ฉาบ 2 ด้าน',ext+int,M2,520,650,780],
['เสาเอ็นและทับหลัง',ext+int,M2,95,140,195],
['ทาสี 2 ด้าน',(ext+int)*2-btile+bath,M2,85,115,150],
['ฝ้ายิปซัมในบ้าน',floor,M2,380,470,650]]],
['พื้น ประตู หน้าต่าง',[
['กระเบื้องพื้นในบ้าน',floor-bath,M2,350,500,650],
['กระเบื้องและกันซึมห้องน้ำ',btile,M2,450,600,800],
['พื้นระเบียงไม้เทียม',deck,M2,1800,2500,3500],
['ประตูหน้าต่างอะลูมิเนียม',glass,M2,3500,4300,5500],
['ประตูไม้และประตูห้องน้ำ',doors,'ชุด',3500,5000,7000]]],
['ระบบและครัว',[
['ไฟฟ้าทั้งหลัง',1,J,40000,55000,70000],
['ประปาและท่อน้ำทิ้ง',1,J,15000,22000,32000],
['ถังบำบัดและบ่อซึม',1,J,12000,17000,25000],
['สุขภัณฑ์และเครื่องทำน้ำอุ่น',1,J,12000,19000,32000],
['เคาน์เตอร์ครัว ซิงก์ ดูดควัน',1,J,15000,25000,45000]]]];
const groups=G.map(([n,r])=>({n,rows:r.map(([t,q,u,...p])=>({t,q,u,p,sum:p.map(x=>R100(x*q))}))}));
for(const g of groups)g.sum=[0,1,2].map(i=>S(g.rows,r=>r.sum[i]));
const base=[0,1,2].map(i=>S(groups,g=>g.sum[i])),opR=[.1,.12,.15],spR=[.05,.07,.1],op=base.map((b,i)=>R100(b*opR[i])),spare=base.map((b,i)=>R100(b*spR[i]));
const pa=6.2*4.2*Math.hypot(1,.4),extra=[['เพิงจอดรถ',[1150,1500,1900].map((x,i)=>R100(x*pa+6*[1800,2200,2800][i]))],['เขียนแบบ วิศวกรเซ็น ขออนุญาต',[15000,25000,40000]]];
return{groups,base,op,spare,opR,spR,total:base.map((b,i)=>b+op[i]+spare[i]),extra,area:{floor,deck,roof,ext,int,glass,beam,pier,valley,eave}}}
// ตารางราคาบนหน้าเว็บ เลือกระดับวัสดุได้ 3 ระดับ
let costLv=0;
function costTab(d,el){const c=COST(d),i=costLv,n=x=>Math.round(x).toLocaleString('en-US'),big=x=>x>=1e6?(x/1e6).toFixed(2)+' ล้าน':(x/1e5).toFixed(1)+' แสน';
el.innerHTML=`<div class="lv" role="group" aria-label="ระดับวัสดุ">${['ประหยัด','กลาง','สูง'].map((t,k)=>`<button data-k="${k}" aria-pressed="${k==i}">${t}<b>${big(c.total[k])}</b></button>`).join('')}</div>
<table><thead><tr><th>รายการ</th><th>ปริมาณ</th><th>ต่อหน่วย</th><th>บาท</th></tr></thead>${c.groups.map(g=>`<tbody><tr class="h"><th colspan="3">${g.n}</th><td>${n(g.sum[i])}</td></tr>${g.rows.map(r=>`<tr><td>${r.t}</td><td>${+r.q.toFixed(1)} ${r.u}</td><td>${n(r.p[i])}</td><td>${n(r.sum[i])}</td></tr>`).join('')}</tbody>`).join('')}
<tbody><tr class="h"><th colspan="3">รวมค่าของและค่าแรง</th><td>${n(c.base[i])}</td></tr><tr><td colspan="3">ค่าดำเนินการและกำไรผู้รับเหมา ${Math.round(c.opR[i]*100)}%</td><td>${n(c.op[i])}</td></tr><tr><td colspan="3">เผื่อเหลือเผื่อขาด ${Math.round(c.spR[i]*100)}%</td><td>${n(c.spare[i])}</td></tr><tr class="t"><th colspan="3">รวมค่าบ้าน</th><td>${n(c.total[i])}</td></tr></tbody>
<tbody><tr class="h"><th colspan="4">แยกจากค่าบ้าน</th></tr>${c.extra.map(([t,p])=>`<tr><td colspan="3">${t}</td><td>${n(p[i])}</td></tr>`).join('')}</tbody></table>
<p>ไม่รวม VAT ค่าต่อไฟและน้ำเข้าที่ดิน ถนน แอร์ และเฟอร์นิเจอร์</p><p>ราคาประเมิน ธ.ค. 2569 เทียบราคาวัสดุพาณิชย์จังหวัดนครราชสีมา ค่าแรงกรมบัญชีกลาง (ว 480) และราคาเหมาในตลาด รายการที่คิดเป็น "งาน" ประเมินเอง</p>`;
el.querySelector('.lv').onclick=e=>{const b=e.target.closest('button');if(b){costLv=+b.dataset.k;costTab(d,el);el.querySelector(`[data-k="${costLv}"]`).focus()}}}
if(typeof module!='undefined')module.exports={COST};
