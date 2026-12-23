import type {CameraSight} from './sight.ts'
import {mound,wingFootprint} from './access.ts'
import {flights,galleries,onDeck,elevation,slope,type Floor} from './levels.ts'
import {bounds, buildingInfo, center, clamp, closest, distance, edges, front, inside, isRoofDetail, lerp, levelOf, mainAngle, nearLine, offset, rect, TAU, toFront, type Campus, type Point, type Ring} from './geo.ts'

type Solid={p:Ring,holes:Ring[],h:number}
type Post={c:Point,r:number,h:number}
type Line={a:Point,b:Point,r:number}
const cafeteria=rect([11,-12.7],13.12,10.58,-.24)
const cell=20
const key=(x:number,z:number)=>Math.floor(x/cell)+Math.floor(z/cell)*4096
class Index<T>{
  tiles=new Map<number,T[]>()
  add(value:T,p:Ring,extra=0){
    const {x0,x1,z0,z1}=bounds(p)
    for(let x=Math.floor((x0-extra)/cell);x<=Math.floor((x1+extra)/cell);x++)
      for(let z=Math.floor((z0-extra)/cell);z<=Math.floor((z1+extra)/cell);z++){
        const k=x+z*4096
        if(!this.tiles.has(k)) this.tiles.set(k,[])
        this.tiles.get(k)!.push(value)
      }
  }
  at(x:number,z:number){return this.tiles.get(key(x,z))||[]}
}

// The same footprint index drives vegetation placement, camera occlusion,
// landmark arrivals, route finding and sliding contact for both travel modes.
export class Land {
  sight?:CameraSight
  // Only live movement and the camera see traffic. Route planning stays
  // independent of the moment at which an earlier visitor opened the map.
  traffic?:{blocked:(x:number,z:number,r:number,h?:number)=>boolean}
  galleries=galleries()
  flights=flights()
  doors=new Index<Ring>()
  indoor=new Index<NonNullable<Campus['rooms']>[number]>()
  banks=new Index<(x:number,z:number)=>number>()
  pads=new Index<{p:Ring,h:number}>()
  solids=new Index<Solid>()
  upper=new Index<Solid & {bottom:number}>()
  posts=new Index<Post>()
  roads=new Index<Line>()
  sports=new Index<Ring>()
  ceiling=new Index<Line>()
  stairs:{p:Ring,h:number}[]=[]
  forecourt:Ring=[[-559,517],[-515,504],[-493,521],[-494,566],[-513,576],[-551,563],[-561,547]]
  lake:Ring
  data:Campus
  constructor(data:Campus){
    this.data=data
    this.lake=data.areas.find(a=>a.type==='water')!.p
    for(const r of data.rooms??[]){
      this.indoor.add(r,r.p,2)
      for(const door of r.doors)this.doors.add(door,door,3)
    }
    for(const b of data.buildings){
      if(isRoofDetail(b.id))continue
      const h=buildingInfo(b).h
      if(b.ground){
        for(const part of b.ground.walls)this.solids.add({...part,h:b.ground.height},part.p,7)
        if(b.id!==1489509108)this.upper.add({p:b.p,holes:b.holes,h,bottom:b.ground.height},b.p,2)
      }else this.solids.add({p:b.p,holes:b.holes,h},b.p,7)
    }
    const solid=(p:Ring,h:number)=>this.solids.add({p,holes:[],h},p,7)
    for(const s of [-1,1]){
      solid(rect(front(-3.48+s*10.86,22.57),14.81,6.11,mainAngle),8.4)
      for(const part of wingFootprint(data,s))this.solids.add({...part,h:8.26},part.p,7)
      solid(rect(front(-3.48+s*5.18,27.43),.82,5.1,mainAngle),8.46)
      solid(rect(front(-3.48+s*2.7,25.72),1.7,.29,mainAngle),7.4)
      solid(rect(front(-3.48+s*1.86,24.98),.15,1.7,mainAngle),3.95)
      for(const u of [5.7,11.74,17.42])solid(rect(front(-3.48+s*u,29.11),1.15,1.24,mainAngle),8.4)
    }
    for(const stair of this.flights)if(stair.from==='ground'){
      const a=Math.atan2(stair.b[1]-stair.a[1],stair.b[0]-stair.a[0])
      const len=distance(stair.a,stair.b)
      solid(rect(lerp(stair.a,stair.b,.59),len*.78,2.42,a),3.9)
      // The first two metres of the rails extend beyond the raised stair
      // block. Keep side approaches out of them while leaving the toe open.
      for(const side of [-1,1]){
        const rail=offset(stair.a,a,len*.108,side*1.17)
        solid(rect(rail,len*.216+.084,.094,a),2.14)
      }
    }
    for (const a of data.areas){
      if(a.type==='wall')this.stairs.push({p:a.p,h:levelOf(a.id)})
      else if(['cricket','soccer','basketball','volleyball','tennis','plant'].includes(a.type))this.sports.add(a.p,a.p,8)
    }
    for(const r of data.roads)edges(r.p,(a,b)=>{
      const obj={a,b,r:r.width/2}
      this.roads.add(obj,[a,b],13)
      if(r.covered)this.ceiling.add(obj,[a,b],4)
    },false)
  }
  barrier(p:Ring,h:number){this.solids.add({p,holes:[],h},p,7)}
  post(c:Point,r:number,h:number){this.posts.add({c,r,h},[c],r+5)}
  ground(x:number,z:number){
    let h=this.nearRoad(x,z)<0?.078:0
    if(Math.hypot(x+1.97,z+.15)<10.29)h=.13
    for(const height of this.banks.at(x,z))h=Math.max(h,height(x,z))
    for(const pad of this.pads.at(x,z))if(inside(x,z,pad.p))h=Math.max(h,pad.h)
    if(this.upper.at(x,z).some(s=>inside(x,z,s.p)&&!s.holes.some(r=>inside(x,z,r))))h=Math.max(h,.115)
    if(this.indoor.at(x,z).some(s=>inside(x,z,s.p)))h=Math.max(h,.141)
    if(x>3&&x<19&&z< -6&&z> -20&&inside(x,z,cafeteria))h=Math.max(h,.137)
    if(x> -143&&x< -71&&z>62&&z<137)h=Math.max(h,mound(...toFront(x,z)))
    if(x< -59||x>12||z< -21||z>56)return h
    for(const a of this.stairs)if(a.h>h&&inside(x,z,a.p))h=a.h
    const [u,v]=toFront(x,z)
    if(v>26&&v<75&&Math.abs(u+3.48)<42)h=Math.max(h,.083)
    if(Math.abs(u+3.48)<3.58&&v>10&&v<20)return .12+(v-10)*.11
    if(u>=-21.58&&u<=14.8&&v>=19.6&&v<26.8)h=1.22
    return h
  }
  approach(x:number,z:number,margin=.85){
    return this.doors.at(x,z).some(r=>inside(x,z,r)||nearLine(x,z,r,true)<margin)
  }
  nearRoad(x:number,z:number){
    let nearest=this.approach(x,z,.46)?-.45:Infinity
    for (const s of this.roads.at(x,z)){
      const [a,b]=closest(x,z,s.a,s.b)
      nearest=Math.min(nearest,Math.hypot(a-x,b-z)-s.r)
    }
    return nearest
  }
  onField(x:number,z:number,margin=0){
    return this.sports.at(x,z).some(p=>inside(x,z,p)||(margin>0&&nearLine(x,z,p,true)<margin))
  }
  insideWall(x:number,z:number,r=0,y=0){
    for(const b of this.solids.at(x,z)){
      if(b.h+.4<y)continue
      if(inside(x,z,b.p)){
        const hole=b.holes.find(p=>inside(x,z,p))
        if(!hole||r>0&&nearLine(x,z,hole,true)<r)return true
      }else if(r>0&&nearLine(x,z,b.p,true)<r)return true
    }
    return false
  }
  blocked(x:number,z:number,r=.42,y=0){
    for(const p of this.posts.at(x,z)){
      if(y<p.h && (p.c[0]-x)**2+(p.c[1]-z)**2<(r+p.r)**2)return true
    }
    return this.insideWall(x,z,r,y)
  }
  // A narrow verge outside the mapped college keeps edge paths and gates usable.
  allowed(x:number,z:number){
    if(x>245 && z>240 && inside(x,z,this.lake))return false
    return inside(x,z,this.data.boundary)||x< -490&&z>500&&inside(x,z,this.forecourt)||nearLine(x,z,this.data.boundary,true)<15
  }
  roomAt(x:number,z:number,y:number=1.66){
    return this.indoor.at(x,z).find(r=>y<r.height&&inside(x,z,r.p))
  }
  insideBuilding(x:number,y:number,z:number){
    const [u,v]=toFront(x,z)
    if(Math.abs(u)<13.14&&v> -12.39&&v< -8.73&&y<6.99)return true
    return this.roomAt(x,z,y)!==undefined||y<3.8&&inside(x,z,cafeteria)||this.upper.at(x,z).some(s=>y<s.h&&inside(x,z,s.p)&&!s.holes.some(r=>inside(x,z,r)))||Math.hypot(x+1.97,z+.15)<10.1&&y<8
  }
  sheltered(x:number,y:number,z:number){
    if(this.insideBuilding(x,y,z))return true
    if(y<4.41&&this.ceiling.at(x,z).some(s=>distance(closest(x,z,s.a,s.b),[x,z])<s.r+.31))return true
    const [u,v]=toFront(x,z)
    return y<8.3&&Math.abs(u+3.5)<18.6&&v>19&&v<30
  }
  cameraBlocked(x:number,y:number,z:number){
    if(this.blocked(x,z,.12,y)||this.traffic?.blocked(x,z,.12,y))return true
    for(const s of this.upper.at(x,z)){
      if(y>=s.bottom-.15&&y<=s.h+.2&&inside(x,z,s.p)&&!s.holes.some(r=>inside(x,z,r))){
        if(this.indoor.at(x,z).some(r=>y<r.height-.15&&inside(x,z,r.p)))continue
        if(Math.hypot(x+1.97,z+.15)>9.72||y>7.8)return true
      }
    }
    if(y>3.18&&y<4.25&&this.ceiling.at(x,z).some(s=>distance(closest(x,z,s.a,s.b),[x,z])<s.r+.32))return true
    if(y>7.4&&y<8.4){
      const [u,v]=toFront(x,z)
      return Math.abs(u+3.5)<18.6&&v>19&&v<30
    }
    return false
  }
  gallery(level:Floor){return this.galleries.find(d=>d.id===level)!}
  deckClear(level:Floor,p:Point,r=.42){
    return level==='ground'?this.walkable(...p,r):onDeck(this.gallery(level),p,r)
  }
  deckHeight(level:Floor,p:Point){return level==='ground'?this.ground(...p):elevation[level]}
  deckSight(level:Floor,x:number,y:number,z:number){
    if(level==='ground')return this.cameraBlocked(x,y,z)
    if(y<elevation[level]+.3||y>elevation[level]+3.57)return true
    return !onDeck(this.gallery(level),[x,z],.15)
  }
  walkable(x:number,z:number,r=.5){return !this.blocked(x,z,r)&&this.allowed(x,z)}
  clearPoint(c:Point,radius=1.15,road=false,limit=60){
    let best=c,min=Infinity
    for(let r=0;r<=limit&&r<=min;r+=1){
      const n=1+Math.ceil(r*3.5)
      for(let i=0;i<n;i++){
        const a=i*TAU/n,x=c[0]+Math.cos(a)*r,z=c[1]+Math.sin(a)*r
        if(!this.walkable(x,z,radius))continue
        const score=r+(road?clamp(this.nearRoad(x,z)+.8,0,9):0)
        if(score<min){min=score;best=[x,z]}
      }
    }
    return best
  }
  slide(p:Point,dx:number,dz:number,r=.42,level:Floor='ground',live=false):Point{
    const clear=(x:number,z:number)=>this.deckClear(level,[x,z],r)&&(!live||level!=='ground'||!this.traffic?.blocked(x,z,r))
    const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.32))
    let [x,z]=p
    dx/=count; dz/=count
    for(let i=0;i<count;i++){
      if(clear(x+dx,z+dz)){x+=dx;z+=dz;continue}
      const d=Math.hypot(dx,dz),a=Math.atan2(dz,dx)
      // Try tangential directions as a fallback, including along angled facades.
      for(const t of [.26,-.26,.53,-.53,.79,-.79,1.05,-1.05,1.31,-1.31]){
        const u=x+d*Math.cos(t)*Math.cos(a+t),v=z+d*Math.cos(t)*Math.sin(a+t)
        if(clear(u,v)){x=u;z=v;break}
      }
    }
    return [x,z]
  }
  clearLine(a:Point,b:Point,r=.55){
    const n=Math.ceil(distance(a,b)/.55)
    for(let i=1;i<=n;i++)if(!this.walkable(...lerp(a,b,i/n),r))return false
    return true
  }
}
