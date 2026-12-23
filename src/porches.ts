import type {Group} from 'three'
import {offset,random,rect,TAU} from './geo.ts'
import {Meshes,label,point3,type Palette} from './mesh.ts'
import type {Land} from './land.ts'
import {roomPoint} from './rooms.ts'

const egg='#f4e7ce',red='#a65539',plum='#774539'
export function porches(g:Group,land:Land,palette:Palette){
  const m=new Meshes(),detail=new Meshes(),rand=random(5472)
  for(const r of land.data.rooms??[]){
    const mess=r.id==='mess-hall'
    if(!(mess||r.id.endsWith('-foyer')))continue
    const long=mess||r.id==='dh1-foyer'||r.id==='dh2-foyer'
    const a=r.angle,edge=r.depth*.5
    const at=(u:number,v:number)=>roomPoint(r,u,v+edge)
    const top=mess?4.34:3.32,half=mess?3.71:2.484
    const len=mess?4.25:long?3.86:5.452
    const q=at(0,len*.52)
    m.slab(at(0,3.48),.129,half*2+.244,7.51,a,'#b79c7d','paving')
    if(long&&!mess)m.roof(q,top+.102,18.81,len+.91,1.32,a,'#975737')
    else{
      for(const s of [-1,1]){
        const p=(u:number,v:number)=>point3(at(s*u,v),top+(1-u/(half+.59))*(mess?1.8:1.224))
        const u=half+.59
        m.quad(p(0,-.131),p(0,len+.37),p(u,len+.37),p(u,-.131),'#a14c2e','tile',1.08,.85,a+Math.PI/2)
        m.rod(p(u,-.15),p(u,len+.42),.119,plum,.119,5,'wood')
        const v=len+.253
        const drop=(pt:[number,number,number]):[number,number,number]=>[pt[0],pt[1]-.316,pt[2]]
        m.quad(p(0,v),p(u,v),drop(p(u,v)),drop(p(0,v)),egg)
        m.rod(p(0,v+.05),p(u,v+.05),.086,plum,.086,5,'wood')
      }
    }
    if(mess){
      for(let j=0;j<18;j++){
        const arc=(i:number)=>{
          const t=i*Math.PI/18
          return point3(at(Math.cos(t)*half,1.83),2.96+1.302*Math.sin(t))
        }
        const p=arc(j),q=arc(j+1)
        m.quad(p,q,[q[0],4.71,q[2]],[p[0],4.71,p[2]],egg)
        m.rod(p,q,.087,'#cfbba6')
      }
      const pos=at(0,3.39)
      detail.drum(pos,4.351,.028,.028,1.245,plum,5)
      detail.drum(pos,3.931,.211,.314,.427,'#ffe8aa',6,'lamp')
      detail.drum(pos,4.338,.334,.047,.23,plum,6)
      for(let j=0;j<6;j++){
        const p=offset(pos,j*TAU/6,.221)
        detail.rod(point3(p,3.917),point3(offset(pos,j*TAU/6,.319),4.339),.025,plum)
      }
    }
    for(const s of [-1,1]){
      const piers=mess?[1.637,3.7]:[.71,len-.382]
      for(const z of piers){
        const pos=at(s*half,z)
        m.box(pos,.057,.538,top,.54,red,a,'brick')
        for(const y of [.148,1.86,top-.39])m.box(pos,y,.59,.121,.587,egg,a)
        m.box(pos,1.981,.393,top-1.655,.389,egg,a)
        land.barrier(rect(pos,.553,.56,a),top)
      }
      if(!mess){
        const v=len-.58
        const p=at(s*half,v)
        m.box(p,1.647,.927,.601,.734,'#21605b',a)
        label(g,'DH-'+r.id[2],at(s*half,v+.497),1.946,a,.842,.37,'#21605b')
      }
      for(const z of [mess?1.268:1.735]){
        const x=s*(half+2.73),pos=at(x,z)
        m.box(pos,.08,4.58,.541,1.223,red,a,'brick')
        m.box(pos,.62,4.662,.113,1.301,egg,a)
        m.box(pos,.738,4.413,.042,1.126,'#694531',a,'stone')
        land.barrier(rect(pos,4.63,1.283,a),.787)
        for(let i=0;i<9;i++){
          const p=at(x+(i-4)*.485,z+(rand()-.5)*.41)
          detail.crown(point3(p,.971),.41,.422,.507,i%2?'#375e35':'#467445',i)
          for(let j=0;j<13;j++){
            const t=j*2.399+i
            const q=offset(p,t,.48+rand()*.26)
            const h=.963+.788*rand()
            const u=offset(p,t,.36,-.089),v=offset(p,t,.36,.089)
            const ink=j%2?'#7c9c42':'#537c3c'
            detail.tri(point3(p,.832),point3(u,h),point3(v,h),ink,'leaf',.65,.9,1)
            detail.tri(point3(u,h),point3(v,h),point3(q,h-.293),ink,'leaf',.92,1.17,.95)
          }
        }
      }
    }
  }
  m.put(g,palette,true,true,246)
  detail.put(g,palette,false,true,104)
}
