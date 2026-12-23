import type {Camera,Scene} from 'three'
import {clamp,distance,type Campus,type Point} from './geo.ts'
import {carriageways,type Lane} from './lanes.ts'
import {dimensions,vehicleModel,type VehicleKind} from './vehicles.ts'

type Position={p:Point,angle:number,turn:number}
type Footprint={p:Point,cos:number,sin:number,half:number,side:number}
export type Driver=Footprint&Position&{
  lane:Lane,kind:VehicleKind,s:number,speed:number,cruise:number,travel:number,height:number,
  visual:ReturnType<typeof vehicleModel>
}
export const watchPoint:Point=[-175.7,215.7]
function locate(lane:Lane,place:Point){
  let best=Infinity,along=0
  for(let i=0;i<lane.length;i+=.8){
    const d=distance(lane.sample(i),place)
    if(d<best){best=d;along=i}
  }
  return along
}
function box(pos:Position,half:number,side:number){
  return {...pos,cos:Math.cos(pos.angle),sin:Math.sin(pos.angle),half,side}
}
export function touches(a:Footprint,b:Footprint,padding=.09){
  const x=a.p[0]-b.p[0],z=a.p[1]-b.p[1]
  if(x*x+z*z>26)return false
  const c=Math.abs(a.cos*b.cos+a.sin*b.sin),s=Math.abs(a.sin*b.cos-a.cos*b.sin)
  return Math.abs(x*a.cos+z*a.sin)<a.half+b.half*c+b.side*s+padding&&
    Math.abs(z*a.cos-x*a.sin)<a.side+b.side*c+b.half*s+padding&&
    Math.abs(x*b.cos+z*b.sin)<b.half+a.half*c+a.side*s+padding&&
    Math.abs(z*b.cos-x*b.sin)<b.side+a.side*c+a.half*s+padding
}
export function covers(a:Footprint,x:number,z:number,r:number){
  const u=x-a.p[0],v=z-a.p[1]
  if(Math.abs(u)>3+r||Math.abs(v)>3+r)return false
  const dx=Math.max(0,Math.abs(u*a.cos+v*a.sin)-a.half)
  const dz=Math.max(0,Math.abs(v*a.cos-u*a.sin)-a.side)
  return dx*dx+dz*dz<r*r
}
function place(d:Driver,s:number){
  d.s=(s+d.lane.length)%d.lane.length
  Object.assign(d,box(d.lane.pose(d.s),d.half,d.side))
}

// Routes and scene objects are deterministic. Each car and bike integrates
// its own speed, so yielding never causes a jump forward when a path clears.
export class Traffic{
  lanes:Lane[]
  drivers:Driver[]=[]
  enabled=false
  last:Point=[1e6,1e6]
  private junctions:{p:Point,granted?:Driver}[]=[{p:[-65.49,115.83]},{p:[-352.84,352.39]}]
  constructor(scene:Scene,data:Campus){
    this.lanes=carriageways(data)
    for(const [i,lane] of this.lanes.entries()){
      const start=i<2?locate(lane,watchPoint)+(i===0?-34:12):i===2?84:210
      const count=[9,8,6,7][i]
      for(let j=0;j<count;j++){
        const kind:VehicleKind=(i+j)%2?'motorbike':'car'
        const size=dimensions[kind]
        const s=(start+j*lane.length/count+lane.length)%lane.length
        const cruise=(kind==='car'?5.05:5.54)+(j%3)*.31
        const visual=vehicleModel(kind,3*i+j+(i===0?2:0),true)
        const driver={...box(lane.pose(s),size.length/2,size.width/2),lane,kind,s,cruise,speed:cruise,travel:0,height:size.height,visual}
        visual.root.visible=false
        scene.add(visual.root)
        for(let k=0;k<100&&this.drivers.some(d=>distance(d.p,driver.p)<20);k++)place(driver,driver.s+6.9)
        this.drivers.push(driver)
      }
    }
  }
  blocked(x:number,z:number,r:number,h=0){
    return this.enabled&&this.drivers.some(d=>h<d.height+.09&&covers(d,x,z,r))
  }
  // Fast travel can put the visitor on an occupied section of road. Rewind
  // that driver to the nearest free spot before drawing the arrival view.
  clearArrival(p:Point){
    for(const d of this.drivers)if(covers(d,...p,1.44)){
      const previous=d.s
      for(let k=1;k<55;k++){
        place(d,previous-k*2.35)
        if(!covers(d,...p,2.32)&&!this.drivers.some(o=>o!==d&&touches(d,o,.42)))break
      }
      d.speed=0
    }
  }
  advance(dt:number,p:Point){
    // Two circuits merge at the library turn and separate again by the
    // lawns. Reserve each junction until the previous visitor clears it.
    // Without a right of way two turning cars could wait for one another.
    for(const j of this.junctions){
      if(j.granted&&distance(j.granted.p,j.p)>9.5)j.granted=undefined
      if(j.granted)continue
      let best=15
      for(const d of this.drivers){
        const dx=j.p[0]-d.p[0],dz=j.p[1]-d.p[1]
        if(Math.abs(dx)>best||Math.abs(dz)>best||dx*d.cos+dz*d.sin<=0)continue
        const gap=Math.hypot(dx,dz)
        if(gap<best){best=gap;j.granted=d}
      }
    }
    for(const d of this.drivers){
      // Start slowing down before a turn and check the forward stopping
      // distance against the visitor and any traffic already in the lane.
      let target=d.cruise/(1+1.81*Math.abs(d.turn))
      for(const j of this.junctions)if(j.granted&&j.granted!==d){
        const dx=j.p[0]-d.p[0],dz=j.p[1]-d.p[1]
        if(Math.abs(dx)>18||Math.abs(dz)>18||dx*d.cos+dz*d.sin<0)continue
        target=Math.min(target,Math.max(0,(Math.hypot(dx,dz)-8.6)*.97))
      }
      const watch=(q:Point,half:number,side:number,speed:number)=>{
        const dx=q[0]-d.p[0],dz=q[1]-d.p[1]
        if(dx*dx+dz*dz>260)return
        const ahead=dx*d.cos+dz*d.sin
        if(ahead<=0||Math.abs(dz*d.cos-dx*d.sin)>d.side+side+.32)return
        const gap=ahead-d.half-half
        target=Math.min(target,Math.max(0,speed+(gap-1.81)*.84))
      }
      watch(p,.57,.57,0)
      for(const o of this.drivers){
        if(o===d||Math.abs(o.p[0]-d.p[0])>16||Math.abs(o.p[1]-d.p[1])>16)continue
        const c=d.cos*o.cos+d.sin*o.sin
        if(c<.37)continue
        watch(o.p,o.half,o.side,o.speed*c)
      }
      d.speed+=clamp(target-d.speed,-6.1*dt,1.87*dt)
      if(d.speed<.008)d.speed=0
      const step=d.speed*dt
      if(step){
        const next=box(d.lane.pose(d.s+step),d.half,d.side)
        if(covers(next,...p,.79)||this.drivers.some(o=>o!==d&&touches(next,o))){
          d.speed=0
        }else{
          d.s=(d.s+step)%d.lane.length
          d.travel+=step
          Object.assign(d,next)
        }
      }
    }
  }
  update(dt:number,p:Point,camera:Camera,visible:boolean){
    if(visible&&(!this.enabled||distance(this.last,p)>3.8))this.clearArrival(p)
    this.enabled=visible
    this.last[0]=p[0];this.last[1]=p[1]
    if(visible){
      const n=Math.max(1,Math.ceil(dt/.067))
      for(let i=0;i<n;i++)this.advance(dt/n,p)
    }
    for(const d of this.drivers){
      const {root,wheels,shell,shadow}=d.visual
      const dx=d.p[0]-camera.position.x,dz=d.p[1]-camera.position.z
      const dist=dx*dx+dz*dz+camera.position.y**2
      root.visible=visible&&dist<(d.kind==='car'?218:164)**2
      if(!root.visible)continue
      root.position.set(d.p[0],.091,d.p[1])
      root.rotation.y=-d.angle
      shell.rotation.x=d.kind==='motorbike'?clamp(d.turn*d.speed*.151,-.226,.226):0
      shadow.visible=dist<113**2
      for(const wheel of wheels)wheel.rotation.z=-d.travel/dimensions[d.kind].r
    }
  }
}
