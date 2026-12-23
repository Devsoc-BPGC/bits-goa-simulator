import {ceilingPanels} from './access.ts'
import {foyer} from './atrium.ts'
import {upperFloors} from './galleries.ts'
import * as T from 'three'
import {circle,rect,inside,nearLine,eachStep,edges,front,mainAngle,offset,random,TAU,type Point} from './geo.ts'
import {label,Meshes,point3,type Palette} from './mesh.ts'
import type {Land} from './land.ts'

const ivory='#f8f2e2',brown='#74443a',dark='#514138',chrome='#939e99'
const c:Point=[-1.97,-.15]

export function interiors(group:T.Group,land:Land,palette:Palette){
  upperFloors(group,land,palette)
  const m=new Meshes(),fine=new Meshes(),a=mainAngle
  const rng=random(34098)
  for(const b of land.data.buildings)if(b.ground)for(const s of b.ground.open){
    const ink=b.id===360813877?'#c5aa98':'#b5b8ae'
    m.flat(s.p,.112,ink,'paving',s.holes,b.id===360813921?a:-.258)
  }
  m.flat(circle(c,10.31,56),.13,'#a16654','paving',[],a)
  foyer(group,m,fine,land,palette)
  m.flat(circle(c,9.95,56),7.94,'#f9edcf','plaster')
  // Interior balconies. Keep a tall uninterrupted void below the dome.
  for(const [floor,radius] of [[4.06,7.82],[7.13,9.18]]){
    const rim=circle(c,radius,48)
    edges(rim,(p,q,i)=>{
      const u=circle(c,10.27,48)[i],v=circle(c,10.27,48)[(i+1)%48]
      for(const y of [floor,floor-.32])m.quad(point3(p,y),point3(q,y),point3(v,y),point3(u,y),ivory)
      m.side(p,q,floor-.32,.32,ivory)
      if(floor<5){
        for(const rise of [.32,.67,.99])fine.beam(p,q,floor+rise,.037,.031,chrome,'metal')
        fine.drum(p,floor,.027,.027,1.04,chrome,5,'metal')
      }else if(i%2){
        m.side(p,q,floor+.04,.62,'#b4d0ca','window')
        fine.beam(p,q,floor+.71,.08,.15,brown,'wood')
      }
    })
  }
  for(let i=0;i<12;i++){
    if(i===3||i===4||i===8||i===9)continue
    const angle=a+(i+.5)*TAU/12,p=offset(c,angle,7.752)
    m.drum(p,.13,.305,.275,7.71,brown,14,'stone')
    m.drum(p,.13,.39,.39,.23,dark,16)
    fine.drum(p,3.45,.32,.42,.21,ivory,14)
    fine.drum(offset(c,angle,7.86),7.76,.19,.18,.126,'#ffe5a8',9,'lamp')
    land.post(p,.325,7.88)
  }
  for(const s of [-1,1]){
    // A pair of gold medallions with abstract radial reliefs.
    const ang=a+Math.PI/2+s*(s<0?.9:1.19)
    const pos=offset(c,ang,9.57),bearing=ang+Math.PI/2
    const at=(u:number,v:number)=>offset(pos,bearing,u,v)
    {
      m.box(pos,.13,3.85,3.47,.23,'#78372f',bearing)
    }
    const disc=(radius:number,v:number,ink:string)=>{
      const p=at(0,v),q=at(0,v+.08)
      fine.rod(point3(p,1.91),point3(q,1.91),radius,ink,radius,40,'metal')
      const edge=(k:number)=>point3(at(radius*Math.sin(k*TAU/40),v+.08),1.91+radius*Math.cos(k*TAU/40))
      for(let k=0;k<40;k++)fine.tri(point3(q,1.91),edge(k),edge(k+1),ink,'metal',.884,1.08,.94)
    }
    {
      disc(1.44,.12,'#dfb35e');disc(1.33,.2,'#aa733b');disc(1.28,.28,'#d7ad60')
      for(let j=0;j<15;j++){
        const t=TAU*j/15
        fine.rod(point3(at(Math.sin(t)*.27,.38),1.91+Math.cos(t)*.27),point3(at(Math.sin(t)*1.1,.38),1.91+Math.cos(t)*1.1),.058,'#b48249',.013)
      }
      for(const k of [-1,1]){
        land.post(at(k*.86,0),1,3.5)
        for(const u of [1.61,.518]){
          const p=at(k*u,.69)
          fine.drum(p,.14,.112,.162,.236,'#624d3a',8)
          for(let j=0;j<6;j++)fine.crown(point3(offset(p,j*2.4,.11),.499+j*.027),.159,.179,.14,j%2?'#556a3b':'#477147',j)
        }
      }
    }
  }
  const v=6.22
  m.box(front(-1.56,v),3.53,8.2,.53,.21,ivory,a)
  label(group,'BITS PILANI   K K BIRLA GOA CAMPUS',front(-1.56,v-.13),3.79,a+Math.PI,7.5,.4,'#f7f2e6','#283c60')
  for(const r of land.data.passages||[]){
    eachStep(r.p,7.6,(p,angle)=>{
      if(land.flights.some(f=>nearLine(...p,[f.a,f.b])<2))return
      if(Math.hypot(p[0]+2,p[1])<10.5)return
      if(!land.upper.at(...p).some(b=>inside(...p,b.p)&&!b.holes.some(h=>inside(...p,h))))return
      const y=r.zone==='shops'?3.27:3.71
      fine.box(p,y,1.07,.082,.38,'#fff3c3',angle,'lamp',true)
    },3.6)
  }

  // Cafeteria tables along the edges keep the two approaches clear.
  const ic:Point=[11,-12.7],icAngle=-.24
  m.slab(ic,.137,13.12,10.58,icAngle,'#afab96','paving')
  // The IC ceiling reaches the C-side stairwell. Leave a cutout for the flight.
  const ceiling={p:rect(ic,13.062,10.58,icAngle),holes:[]}
  for(const panel of ceilingPanels(ceiling,3.798))m.flat(panel.p,3.798,'#eee9dd','plaster',panel.holes,icAngle)
  for(const u of [-4.2,0,4.2])for(const v of [-2,2]){
    fine.box(offset(ic,icAngle,u,v),3.702,1.14,.083,.416,'#fff6cd',icAngle,'lamp',true)
  }
  function table(p:Point,a:number){
    m.drum(p,.11,.097,.08,.74,dark,7,'metal')
    m.drum(p,.841,.562,.562,.077,'#efac26',20,'paint')
    for(const s of [-1,1]){
      const q=offset(p,a,0,s*.723)
      fine.box(q,.52,.45,.09,.42,'#df8538',a,'metal')
      fine.box(offset(q,a,0,s*.19),.54,.46,.53,.068,'#d67639',a,'metal')
      for(const k of [-1,1])fine.box(offset(q,a,k*.18),.1,.05,.42,.21,dark,a,'metal')
    }
    land.post(p,.79,1.07)
  }
  for(const x of [-4.14,-1.57,.96,3.6])table(offset(ic,icAngle,x,3.28),icAngle)
  const counter=offset(ic,icAngle,-.16,-3.96)
  m.box(counter,.111,8.1,.96,.99,'#c13428',icAngle,'paint')
  m.box(counter,1.07,8.24,.11,1.13,ivory,icAngle,'stone')
  m.box(counter,2.51,8.25,.68,1.08,'#a73328',icAngle,'wood',true)
  label(group,'INSTITUTE CAFETERIA',offset(counter,icAngle,0,.565),2.84,icAngle,4.48,.52,'#a73328','#fcd797')
  for(let k=-4;k<=4;k++){
    const p=offset(counter,icAngle,k*.864,.49)
    fine.box(p,.172,.814,.75,.05,k%2?'#cb3528':'#d8452e',icAngle,'paint')
    fine.box(offset(counter,icAngle,k*.864,.422),1.17,.805,.482,.041,'#72a1a0',icAngle,'window')
    fine.box(offset(counter,icAngle,k*.864,.424),1.669,.861,.059,.078,chrome,icAngle,'metal')
  }
  for(let j=-4;j<=4;j++){
    land.post(offset(counter,icAngle,j*.9),.59,1.2)
    const p=offset(counter,icAngle,j*.84)
    fine.drum(p,1.18,.14,.12,.26+.24*rng(),j%2?'#ffc953':'#b24b34',7)
    if(Math.abs(j)===4)m.box(p,1.12,.11,1.48,.09,chrome,icAngle,'metal')
  }

  m.put(group,palette,true,true,198)
  fine.put(group,palette,false,true,105)
}
