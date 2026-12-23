import type {Building,Point} from './geo.ts'
import {distance,edges,inside,lerp,offset,random,TAU} from './geo.ts'
import type {Land} from './land.ts'
import {Meshes,point3} from './mesh.ts'

// The western hostel sphere shows a thin concrete edging where the rough
// court meets the rendered wall. Keep planting low beside the passages.
export function courtyardGround(b:Building,base:Meshes,fine:Meshes,land:Land){
  const rand=random(b.id)
  for(const hole of b.holes){
    base.flat(hole,.103,b.name==='AH-8'?'#bf9c83':'#c3a689','earth')
    land.pads.add({p:hole,h:.103},hole,.2)
    let patches=0
    edges(hole,(p,q)=>{
      const a=Math.atan2(q[1]-p[1],q[0]-p[0])
      const n=distance(p,q)
      if(n<.32)return
      const c=lerp(p,q,.5),side=inside(...offset(c,a,0,.12),hole)?1:-1
      const at=(t:number,z:number)=>offset(lerp(p,q,t),a,0,z*side)
      base.box(at(.5,.256),.081,n+.175,.083,.573,'#b3a899',a,'stone')
      if(n<3.51||patches>=3)return
      const t=rand()>.5?.19:.813,v=at(t,.96)
      if(land.nearRoad(...v)<1.41||!inside(...v,hole))return
      patches++
      for(let k=0;k<13;k++){
        const pos=at(t+(rand()-.5)*Math.min(.36,3.12/n),.618+rand()*.925)
        if(!inside(...pos,hole))continue
        const r=.039+rand()*.171
        fine.crown(point3(pos,.113),r,r*.5,r*1.31,k%3===0?'#775042':k%2?'#a57d62':'#70453a',rand()*TAU,'stone')
      }
      const tall=patches===1
      for(let k=0;k<8;k++){
        const theta=rand()*TAU
        const pos=offset(v,theta,.53*rand())
        const h=.109+rand()*(tall?.74:.283)
        fine.rod(point3(v,.106),point3(pos,h+.109),.019,'#69503b',.007,4,'wood')
        const r=.1+rand()*.204
        fine.crown(point3(pos,h+.096),r*1.13,r*.93,r,k%2?'#537242':'#758e43',theta)
      }
    })
  }
}

export function innerBalcony(m:Meshes,d:Meshes,p:Point,angle:number,span:number,y:number,height:number,variant:number){
  const at=(x:number,z:number)=>offset(p,angle,x,z)
  const wall='#f7f1df',rail='#296854'
  const w=span-.046
  m.box(at(0,.074),y+.098,w,height-.275,.126,'#746554',angle)
  m.box(at(0,.301),y+.052,w+.029,.154,.687,wall,angle)
  m.box(at(0,.327),y+height-.275,w+.029,.207,.734,wall,angle,'plaster',true)
  m.box(at(w*.166,.158),y+.206,.84,2.1,.085,'#51483f',angle,'wood')
  m.box(at(-w*.258,.154),y+1.344,.695,.583,.081,'#2f4341',angle,'window')
  for(const s of [-1,1])m.box(at(s*w*.478,.313),y+.121,.168,height-.268,.591,wall,angle)
  for(const h of [.38,.627,.878,1.12])d.beam(at(-w*.461,.61),at(w*.461,.61),y+h,.047,.049,rail,'metal')
  for(const k of [-1,0,1])d.box(at(k*w*.447,.612),y+.2,.054,.957,.055,rail,angle,'metal')
  if(variant%4===1){
    const ink=['#da6c53','#f2efe1','#344e74'][variant%3]
    d.box(at(.244,.646),y+.517,.522,.631,.049,ink,angle,'paint')
    d.box(at(.216,.674),y+.567,.464,.058,.017,'#cbb88f',angle,'paint')
  }
}

export function courtWindow(m:Meshes,d:Meshes,p:Point,angle:number,width:number,y:number,variant:number){
  const at=(x:number,z:number)=>offset(p,angle,x,z)
  const frame='#e8e8d8',w=Math.min(1.352,width*.525),open=y>3&&variant%5===0
  const h=1.336
  m.box(at(0,.076),y,w+.124,h+.122,.122,frame,angle)
  m.box(at(0,.15),y+.063,w,h,.046,open?'#343f3d':'#50625e',angle,variant%3===0?'window':'metal')
  m.box(at(0,.235),y+h+.304,w+.376,.113,.632,'#f4ece0',angle,'plaster',true)
  m.box(at(0,.163),y-.069,w+.244,.102,.262,'#bfa590',angle,'stone')
  for(const x of [-.466,0,.466])d.box(at(x*w,.216),y+.026,.048,h+.024,.051,frame,angle,'metal')
  for(let r=0;r<4;r++)d.box(at(0,.18),y+.234+r*.28,w,.018,.021,'#716f60',angle,'metal')
  if(open){
    const a=angle-.78,c=offset(at(w*.47,.228),a,-w*.227)
    d.box(c,y+.06,w*.46,h,.037,frame,a)
    d.box(offset(c,a,0,.023),y+.112,w*.46-.078,h-.102,.041,'#566b6c',a,'window')
  }
}
