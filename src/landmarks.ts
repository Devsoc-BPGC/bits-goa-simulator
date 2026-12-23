import type {Group} from 'three'
import {nab} from './levels.ts'
import {distance,eachStep,edges,front,lerp,mainAngle,offset,random,rect,TAU,type Point} from './geo.ts'
import {label,Meshes,point3,type Palette} from './mesh.ts'
import type {Land} from './land.ts'

const white='#fff6df',wall='#f0e6d5',brick='#a95740',dark='#57483d',brown='#805348'
const glass='#355962',steel='#bec5bb',stone='#c1b7a3'
export function landmarks(g:Group,land:Land,palette:Palette){
  const center=new Meshes(),d=new Meshes(),west=new Meshes(),east=new Meshes(),hostels=new Meshes()
  const rng=random(3161)
  function column(m:Meshes,p:Point,a:number,h:number,w:number){
    m.box(p,0,w,h,w,wall,a)
    m.box(p,0,w+.08,.41,w+.08,brown,a)
    m.box(p,h-.14,w+.12,.23,w+.12,white,a)
    land.post(p,w*.61,h)
  }
  function portal(m:Meshes,c:Point,a:number,w:number,h:number,name:string){
    const at=(x:number,z:number)=>offset(c,a,x,z)
    m.box(c,.06,w+.44,h+.32,.34,white,a,'plaster',true)
    m.box(at(0,.21),.14,w,h-.14,.14,glass,a,'window')
    for(let i=-3;i<=3;i++)m.box(at(i*w/6,.298),.14,.062,h-.12,.052,steel,a,'metal')
    for(const v of [.21,h*.73,h-.025])m.box(at(0,.3),v,w,.07,.064,steel,a,'metal')
    for(const x of [-.19,.19])m.box(at(x,.37),1.04,.051,.48,.09,white,a,'metal')
    m.box(at(0,.16),h,w+.52,.7,.4,wall,a)
    if(name)label(g,name,at(0,.376),h+.34,a,w-.14,.54,'#f3e8d7','#283e47')
    for(let i=-1;i<=1;i++)land.post(at(i*w/3,.12),w*.169,h)
  }
  function stairs(m:Meshes,c:Point,a:number,w:number,n:number,run:number,rise:number){
    for(let i=0;i<n;i++){
      const p=offset(c,a,0,(n-1-i)*run)
      const y=.11+rise*(i+1)
      const poly=rect(p,w,run+.006,a)
      m.block(poly,0,y,'#706052','stone',[],stone)
      land.pads.add({p:poly,h:y},poly,.2)
    }
  }
  function gardenTree(m:Meshes,p:Point,h:number,flowers:boolean){
    if(land.insideWall(...p,.12))return
    m.drum(p,.03,.145,.113,h*.58,'#715438',7,'wood')
    for(let i=0;i<5;i++){
      const a=i*2.4,q=offset(p,a,h*(.19+rng()*.19))
      const y=h*(.79+rng()*.25)
      m.rod(point3(p,h*.45),point3(q,y),.088,'#71533e',.044,5,'wood')
      m.crown(point3(q,y),h*.34,h*.26,h*.31,i%2?'#537737':'#5b8a3e',a)
      if(flowers)for(let j=0;j<3;j++)m.crown(point3(offset(q,a+j,.59),y+.49),.39,.32,.42,['#ec837b','#efb6a0','#f399ac'][j],j)
    }
    land.post(p,.145,h)
  }
  function garden(m:Meshes,c:Point,a:number,w:number,l:number){
    m.box(c,.08,w,.38,l,'#86594b',a,'brick')
    m.box(c,.46,w+.09,.09,l+.09,'#c0ae8e',a)
    m.box(c,.55,w-.18,.05,l-.18,'#694b30',a)
    for(let j=0;j<w*l*2;j++){
      const p=offset(c,a,(rng()-.5)*(w-.43),(rng()-.5)*(l-.49))
      m.crown(point3(p,.75),.49,.34+rng()*.44,.48,j%3===0?'#78a941':'#477637',j)
    }
    for(let i=-w/2+.57;i<w/2;i+=.96)for(let j=-l/2+.57;j<l/2;j+=.94)land.post(offset(c,a,i,j),.51,.81)
  }
  function arch(m:Meshes,c:Point,a:number,w:number,y:number){
    const at=(x:number,z:number)=>offset(c,a,x,z)
    for(const s of [-1,1]){
      const q=at(s*w/2,0)
      m.box(q,.05,.87,y+.77,1.1,brick,a,'brick')
      m.box(q,y-.26,.94,.2,1.19,wall,a)
      land.post(q,.52,y+.77)
    }
    for(let i=0;i<18;i++){
      const v=(t:number)=>point3(at(w*.49*Math.cos(t),0),y+Math.sin(t)*1.16)
      const p=v(i*Math.PI/18),q=v((i+1)*Math.PI/18)
      m.quad(p,q,[q[0],y+1.51,q[2]],[p[0],y+1.51,p[2]],brick,'brick')
      m.rod(p,q,.122,white,.122,6)
    }
  }

  // The library's curved elevation follows the original mapped sweep.
  const arc=land.data.buildings.find(o=>o.id===360813974)!.p.slice(65,74)
  const entry=arc[4],a=2.23
  for(const [i,p] of arc.entries()){
    if(i===4)continue
    const v=arc[Math.max(0,i-1)],u=arc[Math.min(i+1,arc.length-1)]
    const b=Math.atan2(v[1]-u[1],v[0]-u[0])
    const post=offset(p,b,0,1.57)
    center.box(post,.08,.8,8.06,2.14,white,b)
    for(const h of [.38,3.76,7.38])center.box(post,h,.83,.26,2.19,'#8c7165',b)
    land.post(post,.68,8.2)
  }
  edges(arc,(p,q)=>{
    const ang=Math.atan2(p[1]-q[1],p[0]-q[0])
    const at=(x:number,v:number)=>offset(lerp(p,q,x),ang,0,v)
    for(const h of [3.84,7.97]){
      center.beam(at(-.03,1.3),at(1.03,1.3),h,.26,2.75,white,'plaster',true)
      center.beam(at(-.024,2.68),at(1.024,2.68),h+.24,.1,.18,'#e6ded2')
    }
    for(const h of [4.34,4.64,4.96])d.beam(at(0,2.14),at(1,2.14),h,.043,.05,'#727774','metal')
  },false)
  for(const side of [-1,1]){
    const p=offset(entry,a,side*2.37,1.37)
    center.box(p,.13,1.26,3.12,.19,glass,a,'window')
    center.box(offset(entry,a,side*1.76,.5),.12,.078,3.1,1.75,glass,a,'window')
    for(const u of [1.75,2.95])center.box(offset(entry,a,side*u,1.37),.11,.09,3.16,.22,steel,a,'metal')
    for(const h of [.18,1.2,2.62,3.14])center.box(p,h,1.32,.07,.22,steel,a,'metal')
    land.barrier(rect(p,1.31,.22,a),3.4)
    land.barrier(rect(offset(entry,a,side*1.76,.52),.09,1.76,a),3.1)
  }
  center.box(offset(entry,a,0,1.4),3.14,6.77,.79,.48,white,a)
  label(g,'LIBRARY',offset(entry,a,0,1.65),3.51,a,3.27,.56,'#f5ebd8','#314556')
  for(const s of [-1,1])column(center,offset(entry,a,s*3.47,1.57),a,8.14,.81)
  center.box(offset(entry,a,0,1.8),4.13,6.41,3.63,.19,'#dfd9cc',a)
  center.box(offset(entry,a,0,1.98),4.37,5.56,3.1,.1,glass,a,'window')
  for(let i=-2;i<=2;i++)d.box(offset(entry,a,i*.89,2.08),4.37,.064,3.13,.1,steel,a,'metal')
  stairs(center,offset(entry,a,0,2.03),a,6.55,2,.46,.123)
  for(const sign of [-1,1]){
    const p=offset(entry,a,sign*9.8,7.55)
    gardenTree(center,p,3.62,false)
  }
  // Cross-campus gateway at the road between the library and C Side.
  const gate:Point=[-16.6,150.55],ga=-.77
  for(const s of [-1,1]){
    column(center,offset(gate,ga,s*5.52),ga,5.4,1.16)
    center.box(offset(gate,ga,s*5.52),.13,1.12,.86,5.97,wall,ga)
  }
  center.box(gate,5.19,12.39,.46,6.13,wall,ga,'plaster',true)
  center.roof(gate,5.82,13.33,7.21,2.43,ga,'#b35536')
  for(const s of [-1,1])for(let k=0;k<18;k++){
    const pt=(i:number)=>point3(offset(gate,ga,5.16*Math.cos(i*Math.PI/18),s*3.02),3.69+1.56*Math.sin(i*Math.PI/18))
    const p=pt(k),q=pt(k+1)
    center.quad(p,q,[q[0],5.28,q[2]],[p[0],5.28,p[2]],wall)
  }

  // The court sits between angled wings of the newer academic block.
  const na=-Math.PI/12
  east.slab(nab(-12.8,11.8),.118,50.1,24.6,na,'#cfc6b5','paving')
  east.slab(nab(3,25),.12,19.9,16.5,na,'#cfc6b5','paving')
  stairs(east,nab(-21.2,19.77),na+Math.PI,26.7,5,.79,.158)
  stairs(east,nab(-29,3.7),na,10.9,4,.77,.139)
  arch(east,nab(0,.39),na,7.4,2.87)
  arch(east,nab(12.7,12),na+Math.PI/2,7.06,2.84)
  arch(east,nab(-33,17.54),na+Math.PI,6.82,2.73)
  for(const x of [-25,-16,-8,7]){
    const p=nab(x,4.18)
    garden(east,p,na,3.92,2.3);gardenTree(east,p,3.38,true)
  }
  for(const x of [-27,-16,-6]){
    const p=nab(x,14.01)
    garden(east,p,na,3.26,2.13);gardenTree(east,p,3.8,true)
  }
  for(const p of [nab(-20,8),nab(8,10),nab(-32,12),nab(-28,2.14)]){
    east.drum(p,.1,.112,.105,.7,dark,9,'metal')
    east.drum(p,.8,.107,.107,.35,'#ffe7aa',9,'lamp')
    east.drum(p,1.15,.135,.123,.077,dark,9,'metal')
    land.post(p,.13,1.24)
  }
  // Light well between the CS wings. The open side looks over a planted strip.
  const trench=nab(-3.1,-24)
  east.slab(trench,.128,7.38,15.23,na,'#986540','stone')
  for(const v of [-29.5,-25.2,-20]){
    const p=nab(-3.1,v)
    garden(east,p,na,3.62,3.2);gardenTree(east,p,3.75,false)
  }
  land.barrier(rect(nab(10.36,-4.36),3.16,.55,na),3.44)
  east.box(nab(10.36,-4.36),.11,3.14,3.18,.34,'#8c989e',na,'metal')
  for(const s of [-1,1])east.box(nab(10.36+s*.59,-4.56),.11,1.141,2.69,.08,'#cbd1c9',na,'metal')
  label(g,'LIFT',nab(10.36,-4.65),3,na+Math.PI,1.6,.33)
  // Shetty court, grocery front and adjoining cash machine.
  const shopAngle=.601,shop:Point=[-406.75,81.1]
  const at=(u:number,v:number)=>offset(shop,shopAngle,u,v)
  west.slab(shop,.116,13.06,13.37,shopAngle,'#d1b19c','paving')
  garden(west,at(-1.56,1.22),shopAngle,2.76,1.79)
  for(let i=0;i<10;i++){
    const q=at(-1.63+rng()*1.39,1.25+rng()*.71)
    west.crown(point3(q,1.25),.42,.45,.46,i%2?'#beae3e':'#7d973a',i)
  }
  const atm=at(2.52,5.44)
  west.box(atm,.13,2.44,2.76,.32,'#dfd7b5',shopAngle)
  west.box(atm,2.62,2.61,.51,.51,'#243e72',shopAngle)
  west.box(at(2.52,5.22),.84,1.06,1.69,.39,'#556264',shopAngle)
  label(g,'ATM',at(2.52,5.17),2.88,shopAngle+Math.PI,2.38,.46,'#243e72','#e6edf8')
  land.post(atm,1.16,3)
  // MEDC has its own shallow, gable-ended ambulance porch beside the SAC.
  const med:Point=[-463.83,101.24],ma=2.53
  for(const s of [-1,1])column(west,offset(med,ma,s*3.04,3.63),ma,3.76,.55)
  west.roof(med,3.95,7.71,8.74,1.78,ma,'#bc5c38',false)
  west.box(offset(med,ma,0,4.39),3.47,6.68,.51,.21,wall,ma)
  label(g,'MEDICAL CENTRE',offset(med,ma,0,4.51),3.75,ma,3.56,.48,'#f4e9d2','#9e352a')
  west.slab(med,.102,9.3,10.64,ma,'#c3bba7','paving')
  // Roadside shops and hostel identifiers, aligned to their approaches.
  const waymarks:[Point,string,number][]=[
    [[-345,268],'AH-5',-.785],[[-339,262],'AH-4',-.785],
    [[-214,139],'AH-2',mainAngle],[[-261,183],'AH-3',mainAngle],
    [[-357,284],'AH-6',mainAngle],[[-147,52],'AH-1',mainAngle],
    [[-62,226],'CH-3',mainAngle],[[-116,301.78],'CH-7',2.35],
    [[-162,327],'CH-4',mainAngle],[[-224,387],'CH-5',mainAngle],
    [[-447,292],'AH-9',mainAngle+Math.PI],[[33,205],'CH-1',Math.PI+.213]
  ]
  for(const [hint,name,b] of waymarks){
    const p=land.clearPoint(hint,1.21)
    hostels.box(p,0,.093,2.21,.094,'#434c42',b,'metal')
    hostels.box(p,1.56,1.31,.71,.133,'#215953',b)
    for(const j of [b,b+Math.PI]){
      label(g,'HOSTEL',offset(p,j,0,.074),2.11,j,.86,.2,'#215953')
      label(g,name,offset(p,j,0,.075),1.81,j,1.18,.365,'#215953')
    }
    land.post(p,.12,2.27)
  }
  for(const q of [center,d,west,east,hostels])q.put(g,palette,true,true,242)
}
