import {elevation,connection,galleryRoute,type Floor} from './levels.ts'
import { clamp, distance, edges, lerp, type Point, type Ring } from './geo.ts'
import type {Land} from './land.ts'

// A small local navigation grid. A metre of paved path is preferred to a metre
// of grass. The solution can still cross a lawn or leave a mapped path to reach
// a door. Final segments are verified against the exact walking collision model.
const pitch=.74,W=2150,H=1440,X=-1010,Z=-350,N=W*H
const index=(x:number,z:number)=>Math.round((z-Z)/pitch)*W+Math.round((x-X)/pitch)
const world=(i:number):Point=>[X+(i%W)*pitch,Z+Math.floor(i/W)*pitch]

class Heap{
  ids:number[]=[]
  scores:number[]=[]
  push(id:number,s:number){
    let i=this.ids.length
    while(i>0){
      const k=(i-1)>>1
      if(this.scores[k]<=s)break
      this.ids[i]=this.ids[k];this.scores[i]=this.scores[k];i=k
    }
    this.ids[i]=id;this.scores[i]=s
  }
  pop(){
    const result=this.ids[0],id=this.ids.pop()!,s=this.scores.pop()!
    if(!this.ids.length)return result
    let i=0
    while(2*i+1<this.ids.length){
      let k=2*i+1
      if(k+1<this.ids.length&&this.scores[k+1]<this.scores[k])k++
      if(this.scores[k]>=s)break
      this.ids[i]=this.ids[k];this.scores[i]=this.scores[k];i=k
    }
    this.ids[i]=id;this.scores[i]=s
    return result
  }
}

export class Routes{
  land:Land
  cost=new Uint8Array(N)
  // A predecessor is one of eight adjacent cells. Store its direction only.
  private parent=new Uint8Array(N)
  private costTo=new Float32Array(N)
  private reached=new Int16Array(N)
  private revision=0
  constructor(land:Land){
    this.land=land
    const c=this.cost
    c.fill(255)
    // Scan conversion avoids running a point-in-polygon test at every A* step.
    const fill=(ring:Ring,value:number)=>{
      const coords=ring.map(([x,z])=>[(x-X)/pitch,(z-Z)/pitch])
      const y0=Math.max(0,Math.ceil(Math.min(...coords.map(p=>p[1]))))
      const y1=Math.min(H-1,Math.floor(Math.max(...coords.map(p=>p[1]))))
      for(let y=y0;y<=y1;y++){
        const crossings:number[]=[]
        for(let i=0,j=coords.length-1;i<coords.length;j=i++){
          const [x0,z0]=coords[i], [x1,z1]=coords[j]
          if((z0>y)!==(z1>y))crossings.push(x0+(x1-x0)*(y-z0)/(z1-z0))
        }
        crossings.sort((a,b)=>a-b)
        for(let i=0;i+1<crossings.length;i+=2){
          const lo=Math.max(0,Math.ceil(crossings[i])),hi=Math.min(W,Math.ceil(crossings[i+1]))
          if(hi>lo)c.fill(value,y*W+lo,y*W+hi)
        }
      }
    }
    const paint=([ax,az]:Point,[bx,bz]:Point,r:number,weight:number)=>{
      const left=Math.max(0,Math.ceil((Math.min(ax,bx)-X-r)/pitch)),right=Math.min(W-1,Math.floor((Math.max(ax,bx)-X+r)/pitch))
      const top=Math.max(0,Math.ceil((Math.min(az,bz)-Z-r)/pitch)),bottom=Math.min(H-1,Math.floor((Math.max(az,bz)-Z+r)/pitch))
      const dx=bx-ax,dz=bz-az,k=1/(dx*dx+dz*dz||1)
      for(let i=top;i<=bottom;i++){
        const z=i*pitch+Z-az
        for(let j=left;j<=right;j++){
          const x=j*pitch+X-ax,t=clamp((x*dx+z*dz)*k,0,1)
          if((x-dx*t)**2+(z-dz*t)**2<=r*r&&(weight!==10||c[i*W+j]!==255))c[i*W+j]=weight
        }
      }
    }
    fill(land.data.boundary,15)
    fill(land.forecourt,15)
    edges(land.data.boundary,(a,b)=>paint(a,b,13,15))
    for(const r of land.data.roads)edges(r.p,(a,b)=>paint(a,b,r.width*.5,10),false)
    fill(land.lake,255)
    for(const s of new Set([...land.solids.tiles.values()].flat())){
      fill(s.p,255)
      for(const h of s.holes)fill(h,15)
      for(const ring of [s.p,...s.holes])edges(ring,(a,b)=>paint(a,b,.612,255))
    }
    for(const s of new Set([...land.posts.tiles.values()].flat()))paint(s.c,s.c,s.r+.643,255)
  }
  weight(i:number){return this.cost[i]??255}
  join(p:Point){
    let win=-1,dist=Infinity
    const base=index(...p)
    for(let r=0;r<=4&&dist>pitch*(r-.75);r++)for(let j=-r;j<=r;j++)for(let k=-r;k<=r;k++){
      if(Math.abs(j)<r&&Math.abs(k)<r)continue
      const i=base+j*W+k,q=world(i),d=distance(p,q)
      if(d<dist&&this.weight(i)<255&&this.land.clearLine(p,q,.46)){win=i;dist=d}
    }
    return win
  }
  leg(start:Point,dest:Point,from:Floor='ground',to:Floor='ground'){
    const change=connection(this.land.flights,from,to,start,dest)
    const end=change?.at||dest
    const path=from==='ground'?this.find(start,end):galleryRoute(this.land.gallery(from),start,end)
    return {change,path,level:from}
  }
  plan(start:Point,end:Point,from:Floor='ground',to:Floor='ground'){
    const parts=[]
    for(let i=0;i<5;i++){
      const part=this.leg(start,end,from,to)
      if(!part.path.length)return []
      parts.push(part)
      if(!part.change)return parts
      from=part.change.next;start=part.change.exit
    }
    return []
  }
  find(start:Point,dest:Point):Ring{
    if(this.land.clearLine(start,dest,.47))return [start,dest]
    const a=this.join(start),b=this.join(dest)
    if(a<0||b<0)return []
    // Reuse the search buffers. A generation stamp avoids clearing a campus
    // grid each time the player takes a turn in a small indoor passage.
    if(this.revision>=32767){this.reached.fill(0);this.revision=0}
    const {parent,costTo:best,reached}=this,rev=++this.revision
    const heap=new Heap()
    reached[a]=rev;best[a]=0;heap.push(a,0)
    const steps=[-1,1,-W,W,-W-1,-W+1,W-1,W+1]
    while(heap.ids.length){
      const i=heap.pop()
      if(i===b)break
      if(reached[i]===-rev)continue
      reached[i]=-rev
      for(let side=0;side<steps.length;side++){
        const off=steps[side],next=i+off
        if(reached[next]===-rev)continue
        const w=this.weight(next)
        if(w===255)continue
        const diagonal=Math.abs(off)>1&&Math.abs(off)!==W
        const score=best[i]+w*(diagonal?1.414214:1)
        if(reached[next]===rev&&score>=best[next]-.0001)continue
        if(diagonal){
          const step=off>0?W:-W
          if((this.weight(i+step)===255||this.weight(next-step)===255)&&!this.land.clearLine(world(i),world(next),.485))continue
        }
        const q=world(next)
        reached[next]=rev;best[next]=score
        parent[next]=side
        heap.push(next,score+10.8*distance(q,dest)/pitch)
      }
    }
    if(reached[b]!==rev)return []
    const reverse=[dest]
    for(let j=b;j!==a;j-=steps[parent[j]])reverse.push(world(j))
    reverse.push(world(a),start)
    const line=reverse.reverse(),result=[start]
    for(let i=0;i<line.length-1;){
      let j=Math.min(i+34,line.length-1)
      while(j>i+1&&!this.land.clearLine(line[i],line[j],.57))j=i+Math.max(1,Math.floor((j-i)*.72))
      if(j===i+1&&!this.land.clearLine(line[i],line[j],.45))return []
      result.push(line[j]);i=j
    }
    return result
  }
}

export function routeLength(p:Ring){
  let result=0
  edges(p,(a,b)=>{result+=distance(a,b)},false)
  return result
}
export function trace(p:Ring,t:number){
  if(!p.length)return [0,0] as Point
  for(let i=1;i<p.length;i++){
    const len=distance(p[i-1],p[i])
    if(t<=len)return lerp(p[i-1],p[i],clamp(t/(len||1),0,1))
    t-=len
  }
  return p.at(-1)!
}
export type RoutePlan=ReturnType<Routes['plan']>
export const walkDistance=(plan:RoutePlan)=>plan.reduce((distanceSoFar,leg)=>{
  const change=leg.change
  const stairs=change?Math.hypot(distance(change.at,change.exit),elevation[change.next]-elevation[leg.level]):0
  return distanceSoFar+routeLength(leg.path)+stairs
},0)

// The map and walking guide share a single collision grid and identical costs.
const planners=new WeakMap<Land,Routes>()
export function plannerFor(land:Land){
  let routes=planners.get(land)
  if(!routes){
    routes=new Routes(land)
    planners.set(land,routes)
  }
  return routes
}
