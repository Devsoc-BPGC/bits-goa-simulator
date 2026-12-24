import {type Floor} from './levels.ts'
import * as T from 'three'
import {arrived,type Place} from './places.ts'
import type {Motion} from './motion.ts'
import {distance,eachStep,lerp,type Point,type Ring} from './geo.ts'
import {type Routes,routeLength,plannerFor,walkDistance} from './routes.ts'
import {duration,type Trail} from './profile.ts'
import {bearing} from './motion.ts'
import {metre} from './map.ts'
import {el,icon,round} from './view.ts'

const markMat=new T.Matrix4(),markRot=new T.Matrix4()
const pinVec=new T.Vector3()
type Active={trail:Trail;index:number;time:number}
export class Guide {
  goal?:Place
  active?:Active
  path:Ring=[]
  routes:Routes
  player:Motion
  places:Place[]
  marks:T.InstancedMesh
  reroute=0
  complete:(p:Place,result?:Active)=>void
  noRoute=false
  level:Floor='ground'
  pending?:ReturnType<Routes['leg']>['change']
  rest=0
  constructor(scene:T.Scene,player:Motion,places:Place[],complete:(p:Place,result?:Active)=>void){
    this.player=player;this.places=places;this.routes=plannerFor(player.land)
    this.complete=complete
    const shape=new T.Shape()
    shape.moveTo(0,-.51);shape.lineTo(.54,.05);shape.lineTo(.54,.33)
    shape.lineTo(0,-.13);shape.lineTo(-.54,.33);shape.lineTo(-.54,.05);shape.closePath()
    this.marks=new T.InstancedMesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({side:T.DoubleSide,color:'#159ee9',transparent:true,opacity:.92,depthWrite:false}),320)
    this.marks.frustumCulled=false;this.marks.visible=false;scene.add(this.marks)
  }
  destination(id:string){return this.places.find(p=>p.id===id)!}
  start(trail:Trail){
    this.clear()
    this.player.travel(this.destination(trail.start))
    this.active={trail,index:0,time:0}
    this.setGoal(this.destination(trail.stops[0]))
    this.player.yaw=this.player.heading=bearing(this.player.p,this.path[1]||this.goal!.at)
  }
  setGoal(place:Place){
    this.goal=place
    const banner=el('mission')
    banner.hidden=false
    banner.innerHTML=`<span id="turn">${icon('Navigation2',24)}</span><div><strong id="route-name"></strong><small id="route-length"></small></div>${round('cancel','Cancel directions or trail (X)','X')}`
    el('route-name').textContent=place.name
    this.recompute()
  }
  recompute(){
    if(!this.goal)return
    const m=this.player
    this.level=m.level
    const journey=this.routes.plan(m.p,this.goal.at,m.level,this.goal.level)
    this.pending=journey[0]?.change
    this.path=journey[0]?.path||[]
    this.rest=walkDistance(journey)-routeLength(this.path)
    if(el('route-name'))el('route-name').textContent=this.pending?(this.pending.up?'↑ ':'↓ ')+this.pending.flight.name+' · '+this.goal.name:this.goal.name
    this.noRoute=this.path.length===0
    this.reroute=1
    this.displayPath()
  }
  displayPath(){
    this.marks.visible=this.path.length>1
    let count=0
    eachStep(this.path,3.45,(p,a)=>{
      if(count>=320)return
      markMat.makeRotationY(-a-Math.PI/2).multiply(markRot.makeRotationX(Math.PI/2))
      markMat.setPosition(p[0],this.player.land.deckHeight(this.level,p)+.18,p[1])
      this.marks.setMatrixAt(count++,markMat)
    },1.8)
    this.marks.count=count
    this.marks.instanceMatrix.needsUpdate=true
  }
  clear(){
    this.path=[];this.active=undefined;this.pending=undefined;this.goal=undefined;this.noRoute=false
    this.marks.visible=false
    el('mission').hidden=true;el('route-pin').hidden=true
  }
  tick(dt:number){
    if(!this.goal)return
    if(this.active)this.active.time+=dt
    this.reroute-=dt
    const p=this.player.p,goal=this.goal
    if(this.player.stair){this.marks.visible=false;return}
    if(this.level!==this.player.level)this.recompute()
    if(this.pending&&distance(p,this.pending.at)<1.86){
      this.path=[p,this.pending.exit]
      this.marks.count=0
      this.marks.visible=false
      return
    }
    if(arrived(this.player.land,p,this.player.level,goal,Math.min(goal.room?2.55:5.3,goal.radius))){

      if(this.active&&this.active.index+1<this.active.trail.stops.length){
        const a=this.active
        a.index++
        this.setGoal(this.destination(a.trail.stops[a.index]))
        this.complete(goal)
      }else{
        const a=this.active;this.clear();this.complete(goal,a)
      }
      return
    }
    if(this.path.length>=2){
      if(this.path.length>2&&distance(p,this.path[1])<1.78&&(this.level!=='ground'||this.player.land.clearLine(p,this.path[2],.43))){this.path.splice(0,1);this.displayPath()}
      if(this.reroute<0&&(distance(p,this.path[0])>3||this.level==='ground'&&!this.player.land.clearLine(p,this.path[1],.37))){
        if(this.level==='ground'&&this.player.land.clearLine(p,this.path[1],.51)){
          this.path[0]=[...p]
          this.displayPath()
          this.reroute=.43
        }else this.recompute()
      }
    }else if(this.reroute<0)this.recompute()
  }
  hud(cam:T.PerspectiveCamera){
    if(!this.goal)return
    const a=this.active,next=this.path[1]||this.goal.at
    const distanceLeft=this.noRoute?distance(this.player.p,this.goal.at):routeLength([this.player.p,...this.path.slice(1)])+this.rest
    const eta=Math.max(1,Math.round(distanceLeft/(this.player.bike?8.2:3.55)))
    const etaText=eta<60?eta+'s':Math.round(eta/60)+'m'
    el('route-length').textContent=(a?(a.index+1)+'/'+a.trail.stops.length+' · '+duration(a.time)+' · ':'')+metre(distanceLeft)+' (~'+etaText+')'+(this.noRoute?' direct':'')
    el('turn').style.transform='rotate('+(bearing(this.player.p,next)-this.player.yaw)+'rad)'
    const [x,z]=this.pending?.at||this.goal.at
    const anchor=pinVec.set(x,this.player.land.deckHeight(this.level,[x,z])+2.25,z).project(cam),pin=el('route-pin')
    pin.hidden=!!this.player.stair
    if(!pin.hidden){
      if(anchor.z>=1){anchor.x=-anchor.x;anchor.y=-1}
      const px=Math.min(.91,Math.max(-.91,anchor.x)),py=Math.min(.63,Math.max(-.86,anchor.y))
      if(!pin.childElementCount)pin.innerHTML=icon('MapPin',32)
      pin.style.transform=`translate(${(px+1)*innerWidth*.5}px,${(1-py)*innerHeight*.5}px) translate(-50%,-100%)`
    }
  }
}
