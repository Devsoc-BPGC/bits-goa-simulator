import {angleDelta,closest,distance,lerp,offset,type Campus,type Point,type Ring} from './geo.ts'

// Offset a closed chain of service-road centre lines towards the left side
// of each carriageway, then round the joins. Distances run in metres.
function roundCorners(ring:Ring){
  const out:Ring=[]
  for(let i=0;i<ring.length;i++){
    const p=ring[(i+ring.length-1)%ring.length],q=ring[i],r=ring[(i+1)%ring.length]
    const left=(q[0]-p[0])*(r[1]-q[1])<(q[1]-p[1])*(r[0]-q[0])
    const d=Math.min(distance(p,q)*.43,distance(q,r)*.43,left?4.24:7.2)
    const a=lerp(q,p,d/distance(p,q)),b=lerp(q,r,d/distance(q,r))
    for(let j=0;j<=12;j++){
      const t=j/12
      out.push(lerp(lerp(a,q,t),lerp(q,b,t),t))
    }
  }
  return out
}
function lateral(line:Ring,side:number){
  return line.map((q,i)=>{
    const p=line[(i+line.length-1)%line.length],r=line[(i+1)%line.length]
    const a=Math.atan2(q[1]-p[1],q[0]-p[0])
    const half=angleDelta(a,Math.atan2(r[1]-q[1],r[0]-q[0]))*.5
    return offset(q,a+half,0,-side/Math.max(.57,Math.cos(half)))
  })
}

export class Lane{
  name:string
  points:Ring
  length=0
  stops:number[]=[]
  constructor(name:string,road:Ring,inset:number){
    this.name=name
    // Give the central bollard at the A-Mess turn extra space. Ease
    // back towards the middle of the lane over the next thirteen metres.
    const barrier:Point=[-258.8,193.7]
    const path:Ring=[]
    for(const [i,q] of road.entries()){
      path.push(q)
      const r=road[(i+1)%road.length]
      if(distance(closest(...barrier,q,r),barrier)<2){
        for(let j=1;j<9;j++)path.push(lerp(q,r,j/9))
      }
    }
    const points=this.points=roundCorners(lateral(path,inset)).map((p,i,array)=>{
      const r=distance(p,barrier)
      if(r>16)return p
      const q=array[(i+1)%array.length]
      const a=Math.atan2(q[1]-p[1],q[0]-p[0])
      const u=Math.min(1,(16-r)/10)
      return offset(p,a,0,-(Math.cos(a)>0?.789:.381)*u*u*(3-2*u))
    })
    for(const [i,p] of points.entries()){
      const q=points[(i+1)%points.length]
      this.stops.push(this.length)
      this.length+=distance(p,q)
    }
  }
  sample(d:number){
    d=((d%this.length)+this.length)%this.length
    let a=0,b=this.stops.length
    while(a+1<b){const k=(a+b)>>>1;if(this.stops[k]<=d)a=k;else b=k}
    return lerp(this.points[a],this.points[b%this.points.length],(d-this.stops[a])/((this.stops[b]??this.length)-this.stops[a]))
  }
  pose(d:number){
    const p=this.sample(d),a=this.sample(d-1.12),b=this.sample(d+1.12)
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
    const q=this.sample(d+5)
    const turn=angleDelta(angle,Math.atan2(q[1]-p[1],q[0]-p[0]))
    return {p,angle,turn}
  }
}
export function carriageways(data:Campus){
  const road=(id:number)=>data.roads.find(r=>r.id===id)!.p
  const lawn=[...road(359871145),...road(346559960).slice(2,4).reverse(),...road(274058596).slice(1)]
  const west=[...road(346559954).slice(0,9),...road(362800544).slice(1),...road(362800555).slice(0,3).reverse()]
  const south=[...road(346559962),...road(346559958).slice(1),...road(346559960).slice(1,3),
    ...road(274058596).slice(1),...road(359871143).slice(1,3),...road(346559953).slice(10,11)]
  return [
    new Lane('Lawns',lawn,1.42),
    new Lane('Lawns return',lawn.slice().reverse(),1.42),
    new Lane('A Side',west,1.37),
    new Lane('South',south,1.37),
  ]
}
