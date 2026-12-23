import {Crowd} from './crowd.ts'
import {Traffic} from './traffic.ts'
import * as T from 'three'
import { contact, piece } from './avatar.ts'
import {angleDelta,clamp,distance,front,lerp,type Point} from './geo.ts'
import type {Land} from './land.ts'
import {bearing} from './motion.ts'
import type {Place} from './places.ts'

class Dog{
  root=new T.Group()
  tail:T.Mesh
  head:T.Mesh
  legs:T.Mesh[]=[]
  p:Point
  home:Point
  name:string
  target:Point
  angle=0
  step=0
  next=0
  happy=0
  fetch=0
  land:Land
  constructor(scene:T.Scene,land:Land,pos:Point,coat:string,name:string){
    this.land=land;this.name=name
    this.p=this.home=this.target=land.clearPoint(pos,1)
    scene.add(this.root)
    const paws='#ffe7c2'
    piece(this.root,m=>{
      m.crown([0,.45,0],.195,.208,.405,coat)
      m.crown([0,.47,-.245],.165,.201,.185,paws)
      m.rod([0,.47,-.21],[0,.73,-.31],.112,coat,.14)
      m.drum([0,-.269],.581,.144,.144,.044,'#da5140')
    })
    this.head=piece(this.root,m=>{
      m.crown([0,0,0],.198,.185,.194,coat)
      m.crown([0,-.052,-.147],.147,.105,.157,paws)
      m.crown([0,-.028,-.274],.065,.049,.051,'#31282a')
      for(const s of [-1,1]){
        m.crown([s*.079,.04,-.153],.032,.035,.032,'#221f20')
        m.rod([s*.094,.068,.022],[s*.169,.244,.039],.084,coat,.006,5)
      }
      m.crown([0,-.124,-.206],.049,.061,.031,'#ed917e')
    })
    this.head.position.set(0,.717,-.323)
    this.tail=piece(this.root,m=>{
      m.rod([0,0,0],[0,.24,.22],.06,coat,.054)
      m.rod([0,.24,.22],[0,.35,.16],.057,paws,.022)
    })
    this.tail.position.set(0,.48,.316)
    for(const z of [-1,1])for(const x of [-1,1]){
      const leg=piece(this.root,m=>{
        m.drum([0,0],-.37,.039,.071,.386,coat,6)
        m.crown([0,-.377,-.019],.062,.059,.092,paws)
      })
      leg.position.set(x*.116,.423,z*.211);this.legs.push(leg)
    }
    const shade=contact(1.05,1.39)
    shade.position.y=.031;this.root.add(shade)
  }
  update(dt:number,t:number,player:Point){
    const near=distance(this.p,player)
    this.root.visible=near<135
    if(!this.root.visible)return
    const dl=distance(this.p,this.target)
    if(t>this.next&&t>this.fetch&&this.happy<=t){
      const a=t*.64+this.home[0]
      const q:Point=[this.home[0]+Math.sin(a)*6,this.home[1]+Math.cos(a)*6]
      if(this.land.clearLine(this.p,q,.38))this.target=q
      else this.target=this.home
      this.next=t+4.5
    }
    const stop=this.happy>t||dl<.44||near<1.45
    const angle=bearing(this.p,stop&&near<5?player:this.target)
    this.angle+=angleDelta(this.angle,angle)*(1-Math.exp(-dt*7))
    if(!stop){
      const speed=this.fetch>t?4.9:1.13
      const p=this.land.slide(this.p,Math.sin(this.angle)*speed*dt,-Math.cos(this.angle)*speed*dt,.36,'ground',true)
      this.step+=distance(this.p,p)*7.3;this.p=p
    }
    this.root.position.set(this.p[0],.092+this.land.ground(...this.p),this.p[1])
    this.root.rotation.y=-this.angle
    this.tail.rotation.y=Math.sin(t*(near<4?16:6))*(this.happy>t?1.5:.73)
    this.head.rotation.z=this.happy>t?.37:Math.sin(t*2.52)*.07
    this.head.rotation.x=near<4?.23:0
    this.legs.forEach((leg,i)=>leg.rotation.x=stop?0:Math.sin(this.step)*(i===1||i===2?1:-1)*.54)
  }
}
export class Life {
  traffic:Traffic
  dogs:Dog[]=[]
  crowd:Crowd
  biscuit:T.Mesh
  drop={p:[0,0] as Point,q:[0,0] as Point,t:-9}
  land:Land
  birds:T.Mesh[]=[]
  constructor(scene:T.Scene,land:Land,places:Place[]){
    this.land=land
    this.traffic=land.traffic=new Traffic(scene,land.data)
    const near=(id:string)=>places.find(p=>p.id===id)!.at
    const dogs:[string,string,Point][]=[
      ['Chikki','#bb733e',front(-8.1,59)],['Mango','#d59754',[-230,207]],['Pepper','#4d423f',[-411,112]],
      ['Biscuit','#be854e',[-263,157]],['Nimbu','#ccaf89',[148,58]],['Oreo','#60493c',[-120,226]],['Sandy','#ebb776',near('dh-3')]
    ]
    this.dogs=dogs.map(([n,c,p])=>new Dog(scene,land,p,c,n))
    this.biscuit=piece(scene,m=>m.drum([0,0],0,.112,.112,.052,'#d39144',10))
    this.biscuit.visible=false
    this.crowd=new Crowd(scene,land,places,this.traffic)
    for(let i=0;i<12;i++){
      const bird=piece(scene,m=>{
        for(const s of [-1,1]){
          m.tri([0,0,0],[.72*s,.27,.09],[.2*s,.087,.24],'#4a4942','leaf')
          m.tri([.72*s,.27,.09],[.96*s,.16,.31],[.45*s,.13,.17],'#403f3b','leaf')
        }
      })
      this.birds.push(bird)
    }
  }
  nearest(p:Point){
    let d=Infinity,best=this.dogs[0]
    for(const dog of this.dogs){
      const gap=distance(p,dog.p)
      if(gap<d){best=dog;d=gap}
    }
    return {dog:best,d}
  }
  toss(p:Point,yaw:number,t:number){
    const dest:Point=[p[0]+Math.sin(yaw)*2.7,p[1]-Math.cos(yaw)*2.7]
    this.drop={p:[...p],q:this.land.clearLine(p,dest,.42)?dest:[...p],t}
    let n=0
    for(const dog of this.dogs)if(distance(dog.p,p)<35&&this.land.clearLine(dog.p,this.drop.q,.39)){
      dog.fetch=t+8.5;dog.target=this.drop.q;dog.happy=t;n++
    }
    return n
  }
  update(dt:number,t:number,player:Point,cam:T.Camera,populated:boolean){
    this.traffic.update(dt,player,cam,populated)
    for(const dog of this.dogs)dog.update(dt,t,player)
    const elapsed=t-this.drop.t
    this.biscuit.visible=elapsed<3.4
    if(this.biscuit.visible){
      const k=clamp(elapsed*1.6,0,1),p=lerp(this.drop.p,this.drop.q,k)
      this.biscuit.position.set(p[0],.12+this.land.ground(...p)+(1-k)*(1.24+3*k),p[1])
    }
    this.crowd.update(dt,t,player,cam,populated)
    for(let i=0;i<this.birds.length;i++){
      const bird=this.birds[i],a=t*.083+i*.055
      bird.position.set(-28+Math.cos(a)*124+i%3*3,43+i*1.2+Math.sin(a*5)*2.3,-64+Math.sin(a)*84+(i%4)*3.5)
      bird.rotation.y=Math.PI-a;bird.rotation.z=Math.cos(a*3)*.22
      bird.scale.y=1+Math.sin(t*4+i)*.57
    }
  }
}
