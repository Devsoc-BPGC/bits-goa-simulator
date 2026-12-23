import * as T from 'three'
import {Avatar} from './avatar.ts'
import {angleDelta,clamp,distance,type Point} from './geo.ts'
import type {Land} from './land.ts'
import {bearing} from './motion.ts'
import {PeopleModels} from './people-models.ts'
import type {Place} from './places.ts'
import {pathPose,population,type Resident,type Path} from './population.ts'
import type {Traffic} from './traffic.ts'

const sphere=new T.Sphere(new T.Vector3(),1.6)
export class Crowd{
  people:Resident[]
  cycles:{ride:Path,actor:Avatar}[]=[]
  models:PeopleModels
  land:Land
  view=new T.Frustum()
  matrix=new T.Matrix4()
  constructor(scene:T.Scene,land:Land,places:Place[],traffic:Traffic){
    this.land=land
    const {people,cycles}=population(land,places,traffic)
    this.people=people
    this.models=new PeopleModels(scene,people.length)
    this.cycles=cycles.map((ride,i)=>{
      const actor=new Avatar(scene,{tone:i%4,hair:i%4,bag:(i+2)%4,shirt:(i+1)%8})
      actor.root.visible=false
      return {ride,actor}
    })
  }
  update(dt:number,t:number,player:Point,cam:T.Camera,populated:boolean){
    const models=this.models,land=this.land
    models.root.visible=populated
    if(!populated){
      for(const c of this.cycles)c.actor.root.visible=false
      return
    }
    cam.updateMatrixWorld()
    this.view.setFromProjectionMatrix(this.matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    const eye=cam.position
    const visible=(p:Point,h:number)=>{
      sphere.center.set(p[0],h+.92,p[1])
      return this.view.intersectsSphere(sphere)
    }
    const near:Resident[]=[]
    models.begin()
    const settle=1-Math.exp(-dt*6.96)
    for(const person of this.people){
      const {id,home,orientation,path}=person
      const pose=path?pathPose(path,t):null
      const p=pose?.p??home
      const dx=p[0]-eye.x,dz=p[1]-eye.z
      const d2=dx*dx+dz*dz+eye.y*eye.y
      if(d2>145*145)continue
      const close=d2<49*49
      let h=land.ground(...p)
      if(!visible(p,h))continue
      const yaw=pose?.heading??orientation
      const gap=distance(p,player)
      const towards=angleDelta(yaw,bearing(p,player))
      const along=pose?.along??0
      if(path){
        person.pace=pose!.pace
        person.gait=along*4.54+.83*id
        person.heading=dt&&Math.abs(angleDelta(person.heading,yaw))<1.8?
          person.heading+angleDelta(person.heading,yaw)*Math.min(1,dt*11.6):yaw
      }else person.heading=orientation+.078*Math.sin(t*1.71+id)
      if(close){
        // Give visitors space to pass. The fixed route is unchanged and the
        // temporary deviation goes through the same walls-and-posts check.
        let sx=0,sz=0
        const yieldTo=(q:Point,r:number)=>{
          const x=p[0]-q[0],z=p[1]-q[1]
          if(Math.abs(x)>r||Math.abs(z)>r)return
          const sep=Math.hypot(x,z)
          if(sep>=r)return
          if(path){
            const side=x*Math.cos(yaw)+z*Math.sin(yaw)<0?-1:1
            sx+=side*Math.cos(yaw)*(r-sep)
            sz+=side*Math.sin(yaw)*(r-sep)
          }else{
            sx+=x*(r-sep)/Math.max(.06,sep)
            sz+=z*(r-sep)/Math.max(.06,sep)
          }
        }
        if(gap<2.12)yieldTo(player,1.72)
        if(path)for(const other of near)yieldTo(other.p,.961)
        const weight=dt?settle:1
        person.away[0]+=(clamp(sx,-1.43,1.43)-person.away[0])*weight
        person.away[1]+=(clamp(sz,-1.43,1.43)-person.away[1])*weight
        const shift=Math.hypot(...person.away)
        if(shift>.018){
          const q=land.slide(p,person.away[0],person.away[1],.393,'ground',true)
          person.p=q
          h=land.ground(...q)
        }else person.p=p
        // A nearby professor acknowledges the player. Other members take
        // turns speaking and gesturing in each conversation.
        const greets=gap<4.35&&Math.abs(towards)<1.74
        person.headTurn=greets?clamp(-towards,-.79,.79):.104*Math.sin(t*1.42+id)
        const period=(t+id*2.46)%(person.role==='professor'?6.47:9.79)
        const talking=person.companion||!path&&person.role==='professor'
        person.gesture=(greets||talking)?Math.max(0,Math.sin(Math.min(1,period/2.067)*Math.PI))*(greets?.95:.649):0
        if(distance(person.p,player)<.726||distance(person.p,[eye.x,eye.z])<.58&&Math.abs(h+.92-eye.y)<1.32)continue
        near.push(person)
      }else person.p=p
      person.h=h
      models.person(person,close,t)
    }
    models.end()
    for(const {ride,actor} of this.cycles){
      const {p,heading,along,pace}=pathPose(ride,t)
      const h=land.ground(...p)
      const gap=distance(p,player)
      actor.root.visible=(p[0]-eye.x)**2+(p[1]-eye.z)**2<111**2&&visible(p,h)&&gap>1.21
      if(!actor.root.visible)continue
      const next=gap>3.8?p:land.slide(p,Math.cos(heading)*(3.8-gap)*.61,Math.sin(heading)*(3.8-gap)*.61,.636,'ground',true)
      actor.animate({p:next,h:land.ground(...next),heading,bike:true,phase:along*1.26,speed:ride.speed*pace,wave:0,air:0},t)
    }
  }
}
