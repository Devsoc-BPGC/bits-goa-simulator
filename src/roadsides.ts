import type {Group} from 'three'
import {distance,eachStep,edges,lerp,offset,random,rect,type Point} from './geo.ts'
import {Meshes,point3,type Palette} from './mesh.ts'
import type {Land} from './land.ts'

const grey='#c8bda4',iron='#4a4d49'
const lawnRoads=[359871145,274058596,346559960,346559958,346559962,359871144,362800524,346559959,978901703]
const entries:Point[]=[[-357,289],[-335,269],[-256,190],[-206,142],[-128,59],[-61,230],[-91,263],[-117,295],[-155,331],[-218,391]]
export function streets(g:Group,land:Land,palette:Palette){
  const base=new Meshes(),fine=new Meshes(),rng=random(1247)
  function flowers(p:Point,a:number,i:number){
    if(land.approach(...p,1.4)||land.insideWall(...p,.44))return
    base.box(p,.053,2.52,.612,1.037,'#497238',a,'leaf')
    for(let j=0;j<5;j++){
      const q=offset(p,a,(j-2)*.51,(rng()-.5)*.48)
      fine.crown(point3(q,.64),.496,.199+rng()*.23,.571,j%2?'#638c37':'#4d7e40',a)
      if(j%2)fine.crown(point3(q,.827+rng()*.132),.263,.108,.183,i%7<3?'#ec5556':'#fff4da',j)
    }
  }
  function concreteBench(p:Point,a:number){
    if(land.blocked(...p,1.46)||land.approach(...p,2.34))return
    const at=(u:number,v:number)=>offset(p,a,u,v)
    for(const s of [-1,1]){
      const x=s*.799
      for(let j=0;j<6;j++){
        const pt=(i:number)=>point3(at(x,.308*Math.cos(i*Math.PI/6)),.073+.439*Math.sin(i*Math.PI/6))
        fine.rod(pt(j),pt(j+1),.083,'#bbab8f',.083,7,'stone')
      }
      fine.rod(point3(at(x,-.21),.34),point3(at(x,-.36),1.09),.082,'#c4bba5',.082,6,'stone')
    }
    fine.box(p,.487,2.28,.114,.642,grey,a,'stone')
    for(const y of [.712,.917])fine.box(at(0,-.32),y,2.27,.182,.104,'#d5c9b0',a,'stone')
    land.barrier(rect(p,2.28,.72,a),1.11)
  }
  for(const r of land.data.roads){
    if(!lawnRoads.includes(r.id)&&![274058595,359871143,346559954,362800529].includes(r.id))continue
    const entrance=[274058595,359871143].includes(r.id)
    const west=[346559954,362800529].includes(r.id)
    const crossing=(p:Point,pad=.08)=>land.nearRoad(...p)<pad||land.insideWall(...p,.39)||land.approach(...p,.63)
    // Interlocking red pavers on the outside verges. Leave the crossings
    // and driveways unobstructed, including the turn to the gatehouse.
    eachStep(r.p,1.22,(p,a,i)=>{
      if(west&&(p[0]<-534||p[1]>221)||r.id===978901703&&p[0]>73)return
      for(const side of [-1,1]){
        if(entrance&&side===1)continue
        if(r.id===362800524&&side!==1)continue
        const at=(v:number)=>offset(p,a,0,side*v)
        const w=west?1.47:entrance?2.26:r.id===362800524?1.24:2.21
        const sidewalk=at(3.37+w/2)
        if(crossing(sidewalk,-.34))continue
        const curb=at(3.26)
        base.slab(sidewalk,.123,1.257,w+.087,a,west?'#caa489':entrance?'#b36757':'#b77866','pavers')
        if(entrance||west){
          fine.box(curb,.061,1.222,.109,.213,i%2===0?'#555451':'#d7d1bf',a,'stone')
        }else base.box(curb,.059,1.235,.092,.219,'#9d8f7d',a,'stone')
        if(west&&p[0]<-390){
          const drain=at(3.55+w)
          base.slab(drain,.076,1.243,.36,a,'#534b39','stone')
          for(const sign of [-1,1])fine.box(at(3.55+w+sign*.207),.047,1.238,.051,.081,'#a09883',a,'stone')
          if(i%12===0)for(let j=0;j<8;j++)fine.box(offset(drain,a,j*.136-.413),.085,.062,.029,.47,iron,a,'metal')
        }
        land.pads.add({p:rect(sidewalk,1.26,w+.18,a),h:.123},[sidewalk],2)
        const q=at(3.95+w)
        const gap=entries.some(c=>distance(c,p)<5.3)||crossing(q,.53)
        if(i%2===0&&!gap&&(
          (entrance&&p[1]>410&&p[1]<570)||
          (r.id===274058596&&side===1)||
          (r.id===359871145&&side===1)||
          (r.id===346559962&&p[1]<276&&side===-1)))flowers(q,a,i)
        if(i%47===14&&r.id!==362800524&&!gap&&!west)concreteBench(at(3.03+w),a+(side>0?Math.PI:0))
      }
    },.63)
  }
  function speedTable(c:Point,a:number){
    const length=6.21
    for(let i=0;i<16;i++){
      const p=offset(c,a,0,(i-7.5)*length/16)
      const color=i%2?'#d1ad50':'#3b3932'
      for(let j=-2;j<=2;j++)fine.box(offset(p,a,j*.132),.067,.135,.083-Math.abs(j)*.024,.378,color,a,'paint')
    }
    for(const s of [-1,1])base.slab(offset(c,a,s*.92),.079,.117,length,a,'#e6e2cc','paint')
  }
  speedTable([-220.36,-40.91],.781)
  speedTable([-235.66,-38.25],2.31)
  // The eastern outer lane is behind the residences. Preserve openings for
  // the D-Mess turn and the hostel paths.
  const edge:Point[]=[[337,-64],[402,-63.5],[446.67,-63],[478.62,1.19],[470.86,49.06],[416.83,88.3],[383.62,112.48]]
  edges(edge,(p,q)=>{
    const a=Math.atan2(q[1]-p[1],q[0]-p[0]),length=distance(p,q)
    const c=lerp(p,q,.5)
    base.slab(c,.064,length+.52,6.4,a,'#ad7858','stone')
    base.slab(c,.066,length+.43,3.33,a,'#8c847a','road')
    const wall=offset(c,a,0,4.15)
    if(!land.insideWall(...wall,.83)){
      base.box(wall,0,length+.91,1.52,.26,'#a58b6e',a,'stone')
      base.box(wall,1.52,length+.9,.104,.35,'#e1c5aa',a,'stone')
      land.barrier(rect(wall,length+.91,.32,a),1.61)
    }
  },false)
  eachStep(edge,1.42,(p,a,i)=>{
    const q=offset(p,a,0,i%4?2.68:-2.29)
    if(land.nearRoad(...q)<.1||land.insideWall(...q,.42))return
    for(let j=0;j<4;j++){
      const t=offset(q,a,rng()-.5,rng()-.5)
      fine.crown(point3(t,.21),.22,.29+rng()*.61,.246,['#c1a855','#889748','#a8a036','#99a353'][j],j)
    }
  })
  base.put(g,palette,false,true,418)
  fine.put(g,palette,false,true,121)
}
