import {elevation,slope,type Ramp,type Floor} from './levels.ts'
import * as T from 'three'
import {angleDelta,approach,clamp,distance,front,mix,lerp, type Point} from './geo.ts'
import type {Land} from './land.ts'
import type {Pose} from './avatar.ts'
import type {Place} from './places.ts'
export interface Axes {x:number;z:number;turn:number;rise:number;fast:boolean}
export const neutral=():Axes=>({x:0,z:0,turn:0,rise:0,fast:false})
export const bearing=(p:Point,q:Point)=>Math.atan2(q[0]-p[0],p[1]-q[1])
const direction=(a:number):Point=>[Math.sin(a),-Math.cos(a)]
export class Motion implements Pose{
  land:Land
  p:Point=front(-3.7,64)
  h=0
  heading=Math.PI*.25
  yaw=this.heading
  pitch=.135
  zoom=4.5
  actualZoom=this.zoom
  bike=false
  wave=0
  speed=0
  air=0
  v=0
  phase=0
  distance=0
  riding=0
  walk=0
  vel:Point=[0,0]
  flight=false
  level:Floor='ground'
  stair?:Ramp
  cooldown=0
  drone=new T.Vector3()
  lens=59
  ground=0
  oldView=[0,0]
  constructor(land:Land){this.land=land}
  travel(place:Pick<Place,'at'|'look'|'level'> & {id?:string}){
    this.p=[...place.at]
    this.level=place.level||'ground';this.stair=undefined;this.cooldown=0
    this.h=this.ground=this.land.deckHeight(this.level,this.p)
    this.air=0;this.v=0;this.speed=0;this.vel=[0,0]
    this.yaw=this.heading=bearing(this.p,place.look)
    this.pitch=place.id==='dome'?-.087:place.id==='dome-gallery'?.309:place.level?.074:place.id==='ch-7'?-.067:.053;this.wave=0;this.actualZoom=this.zoom
  }
  look(dx:number,dy:number){this.yaw+=dx;this.pitch=clamp(this.pitch+dy,this.flight?-1.48:this.zoom===0?-1.28:-.42,this.flight?1.5:1.14)}
  cycle(){this.bike=!this.bike;this.wave=0;this.heading=this.yaw;this.speed=0;this.vel=[0,0]}
  jump(){if(!this.stair&&this.air<=.001)this.v=this.bike?3.41:4.85}
  gesture(){if(!this.bike)this.wave=1.62}
  wheel(step:number){
    if(this.flight){this.lens=clamp(this.lens+step*3.6,21,93);return}
    const next=this.zoom+step*.68
    this.zoom=next<1.15?step>0?1.48:0:clamp(next,1.15,12)
  }
  photo(camera:T.PerspectiveCamera,on:boolean){
    if(this.flight===on)return
    this.flight=on
    if(on){
      this.oldView=[this.yaw,this.pitch]
      this.drone.copy(camera.position)
      this.lens=camera.fov
      this.speed=0;this.vel=[0,0];this.air=0;this.v=0
      this.h=this.ground
    }else [this.yaw,this.pitch]=this.oldView
  }
  // A straight flight constrains lateral motion only between the landings.
  // Turning round midway and walking back down uses the same continuous height.
  traverse(dx:number,dz:number,live=false){
    if(!this.stair&&this.cooldown<=0){
      for(const f of this.land.flights){
        const up=f.from===this.level
        if(!up&&f.to!==this.level)continue
        if(distance(this.p,up?f.a:f.b)>1.6)continue
        const u=slope(f,this.p)
        const projection=(dx*(f.b[0]-f.a[0])+dz*(f.b[1]-f.a[1]))/u.length
        if(u.cross<.92&&(up?projection:-projection)>.80*Math.hypot(dx,dz)){
          this.stair={flight:f,progress:up?0:1}
          this.v=this.air=0
          if(this.bike)this.cycle()
          break
        }
      }
    }
    if(this.stair){
      const state=this.stair,f=state.flight
      const len=distance(f.a,f.b)
      const move=(dx*(f.b[0]-f.a[0])+dz*(f.b[1]-f.a[1]))/(len*len)
      state.progress=clamp(state.progress+move,0,1)
      this.p=lerp(f.a,f.b,state.progress)
      if(state.progress===0||state.progress===1){
        this.level=state.progress===0?f.from:f.to
        this.stair=undefined;this.cooldown=.24
      }
    }else this.p=this.land.slide(this.p,dx,dz,live&&this.bike?.56:.41,this.level,live)
  }
  step(dt:number,axes:Axes){
    const {x,z,turn,fast,rise}=axes
    this.cooldown=Math.max(0,this.cooldown-dt)
    this.yaw+=turn*dt*1.97
    this.wave=Math.max(0,this.wave-dt)
    if(this.flight){
      const k=dt*(fast?42:12)
      this.drone.x=clamp(this.drone.x+(Math.sin(this.yaw)*z*Math.cos(this.pitch)+Math.cos(this.yaw)*x)*k,-1060,575)
      this.drone.z=clamp(this.drone.z+(-Math.cos(this.yaw)*z*Math.cos(this.pitch)+Math.sin(this.yaw)*x)*k,-415,755)
      this.drone.y=clamp(this.drone.y+(rise-z*Math.sin(this.pitch))*k,.84,330)
      return
    }
    let dx=0,dz=0
    if(this.bike){
      this.yaw+=x*dt*(this.speed>1?1.46:2.14)*(z<0?-1:1)
      this.heading+=angleDelta(this.heading,this.yaw)*(1-Math.exp(-dt*8.4))
      const [u,w]=direction(this.heading)
      const rate=z<0?3.3:fast?13:8.2
      dx=u*z*rate;dz=w*z*rate
    }else{
      const rate=(fast?6.8:3.55)/Math.max(1,Math.hypot(x,z))
      dx=(Math.sin(this.yaw)*z+Math.cos(this.yaw)*x)*rate
      dz=(-Math.cos(this.yaw)*z+Math.sin(this.yaw)*x)*rate
      if(Math.hypot(dx,dz)>.07){
        this.heading+=angleDelta(this.heading,Math.atan2(dx,-dz))*(1-Math.exp(-dt*15.3))
      }
    }
    const response=this.bike?Math.abs(z)>.03?3.45:4.77:15
    this.vel=[approach(this.vel[0],dx,response,dt),approach(this.vel[1],dz,response,dt)]
    const p=this.p
    if(Math.hypot(...this.vel)>.008)this.traverse(this.vel[0]*dt,this.vel[1]*dt,true)
    const d=distance(p,this.p)
    this.speed=d/Math.max(dt,.0001)
    this.distance+=d
    if(this.bike)this.riding+=d
    else this.walk+=d
    this.phase+=d*(this.bike?1.28:2.83)
    if(this.v>0||this.air>0){
      this.air=Math.max(0,this.air+this.v*dt-5.2*dt*dt)
      this.v-=10.4*dt
      if(!this.air)this.v=0
    }
    const ground=this.stair?mix(elevation[this.stair.flight.from],elevation[this.stair.flight.to],this.stair.progress):this.land.deckHeight(this.level,this.p)
    this.ground=approach(this.ground,ground,24,dt)
    this.h=this.air+this.ground
  }
  camera(cam:T.PerspectiveCamera,dt:number){
    const [dx,dz]=direction(this.yaw)
    const horiz=Math.cos(this.pitch)
    cam.near=this.flight?.14:.086
    if(this.flight){
      cam.position.copy(this.drone)
      cam.fov=this.lens
    }else{
      const [x,z]=this.p,eye=this.h+(this.zoom===0?1.715:1.57)
      const zoom=this.zoom===0?0:this.zoom+(this.bike?.65:0)
      const cy=Math.sin(this.pitch)
      const px=-dx*horiz,pz=-dz*horiz
      let free=this.stair?0:zoom
      const room=this.land.roomAt(x,z,eye)
      if(room){
        // Prevent an open door from leaving a room arrival viewed through
        // the jamb. Restore the user's distance automatically on the way out.
        const dx=x-room.c[0],dz=z-room.c[1],co=Math.cos(room.angle),si=Math.sin(room.angle)
        const exit=(p:number,v:number,half:number)=>Math.abs(v)<1e-6?Infinity:(Math.sign(v)*half-p)/v
        const wall=Math.min(exit(dx*co+dz*si,px*co+pz*si,room.width/2),exit(dz*co-dx*si,pz*co-px*si,room.depth/2))
        free=Math.min(free,Math.max(0,wall-.18))
      }
      for(let r=.19;r<free+.17;r+=.135){
        const xx=x+px*r,zz=z+pz*r,yy=eye+cy*r
        if(this.land.deckSight(this.level,xx,yy,zz)||yy<this.land.deckHeight(this.level,[xx,zz])+.3){
          free=Math.max(0,r-.25);break
        }
      }
      if(this.land.sight&&free>.02)free=this.land.sight.limit(x,eye,z,px,cy,pz,free)
      if(free<1.32||room&&free<1.96)free=0
      this.actualZoom=Math.min(free,approach(this.actualZoom,free,10,dt))
      cam.position.set(x+px*this.actualZoom,eye+cy*this.actualZoom,z+pz*this.actualZoom)
      cam.fov=approach(cam.fov,(zoom===0?74:63)+Math.min(6,this.speed*.51),6,dt)
    }
    cam.rotation.order='YXZ'
    cam.rotation.set(-this.pitch,-this.yaw,0,'YXZ')
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
  }
}
