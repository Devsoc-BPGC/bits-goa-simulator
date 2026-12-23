import {parkVehicles} from './parking.ts'
import type {Group} from 'three'
import {offset,rect,random,lerp,TAU,type Point} from './geo.ts'
import {Meshes,point3,type Palette} from './mesh.ts'
import type {Land} from './land.ts'

const ivory='#faf0de'
function gateway(m:Meshes,land:Land){
  // The road from the leaf lettering passes under a light gabled portal
  // towards A Side. Its curved soffit is visible from the central junction.
  const center:Point=[-133.46,45.23],a=-.787
  const at=(x:number,z:number)=>offset(center,a,x,z)
  for(const s of [-1,1]){
    m.box(at(4.28*s,0),.086,.956,4.75,5.21,ivory,a)
    m.box(at(4.28*s,0),.085,1.07,.45,5.35,'#955749',a,'stone')
    land.barrier(rect(at(s*4.28,0),1.06,5.35,a),5.2)
    for(const j of [-1,1]){
      const side=(x:number,h:number)=>point3(at(x,2.61*j),h)
      m.tri(side(-4.746,4.84),side(0,7.04),side(4.746,4.84),ivory)
      for(let k=0;k<11;k++){
        const pt=(i:number)=>side(s*3.84*i/11,4.995-1.257*(i/11)**2.2)
        const q=side(s*k*3.84/11,5.29),r=side(s*(k+1)*3.84/11,5.29)
        m.quad(pt(k),pt(k+1),r,q,ivory)
      }
      m.box(at(4.28*s,2.628*j),4.73,1.16,.14,.164,ivory,a)
    }
    const ridge=(u:number,v:number)=>point3(at(s*u,v),7.13-u*.46)
    m.quad(ridge(0,-2.94),ridge(5.07,-2.94),ridge(5.07,2.94),ridge(0,2.94),'#ac5437','tile',1,.92,a)
    for(const sign of [-1,1])m.rod(ridge(0,2.92*sign),ridge(5.07,2.92*sign),.137,ivory,.137,5,'plaster')
  }
  m.box(center,5.227,7.9,.149,5.089,ivory,a,'plaster',true)
  for(const z of [-1.5,1.5])m.box(at(0,z),5.135,1.36,.115,.38,'#ffefd3',a,'lamp')
}

function banyan(m:Meshes,land:Land){
  const c:Point=[-467.38,87.32],rng=random(750)
  land.post(c,.897,4.78)
  m.drum(c,.081,1.507,.993,.124,'#8b725a',13,'stone')
  m.drum(c,.132,.815,.623,3.41,'#6c4e38',13,'wood')
  for(let i=0;i<14;i++){
    const a=i*TAU/14+rng()*.24,h=3.6+rng()*2
    const out=offset(c,a,2.39+rng()*1.81)
    const base=point3(offset(c,a,.43),1.05+rng()*.77),branch=point3(out,h)
    m.rod(base,branch,.24,'#6a5240',.104,7,'wood')
    const v=offset(out,a,1.08,rng()-.51)
    m.rod(branch,point3(v,h+1.36),.108,'#6b5038',.063,6,'wood')
    m.crown(point3(v,h+2.02),2.77,2.774,2.979,['#2a5936','#35613b','#54823c','#517335'][i%4],a)
    m.rod(point3(offset(c,a,1.12),.155),point3(offset(c,a,.509),2.845),.154,'#81634c',.056,6,'wood')
    for(let k=0;k<4;k++){
      const top=offset(out,a,-.6+rng(),rng()*.77-.44)
      const root=lerp(top,c,rng()*.087)
      m.rod(point3(top,h+.42),point3(root,2.6+rng()*(h-2.64)),.014,'#76513e',.01,3,'wood')
    }
  }
  m.crown(point3(c,8.12),4.62,3.69,4.78,'#467037')
  for(let j=0;j<31;j++){
    const p=offset([-462.33,85.91],-.146,-j*.628)
    if(land.nearRoad(...p)<1||land.insideWall(...p,.73))continue
    m.crown(point3(p,.679),.721,.588,.611,j%4?'#51733a':'#5e843e',.15*j)
  }
}

export function streetFurniture(g:Group,land:Land,palette:Palette){
  const m=new Meshes(),west=new Meshes()
  gateway(m,land)
  banyan(west,land)
  parkVehicles(g,land,palette)
  m.put(g,palette,true,true,320)
  west.put(g,palette,true,true,164)
}
