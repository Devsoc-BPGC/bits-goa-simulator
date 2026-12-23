import {angleDelta,clamp,distance,eachStep,front,lerp,offset,random,TAU,type Point,type Ring} from './geo.ts'
import {bearing} from './motion.ts'
import type {Character} from './people-models.ts'
import type {Land} from './land.ts'
import type {Traffic} from './traffic.ts'
import type {Place} from './places.ts'

export type Path={line:Ring,len:number,speed:number,phase:number,pause:number}
export type Resident=Character&{area:string,home:Point,orientation:number,path?:Path,companion:boolean,away:Point}
type GroupStyle='faculty'|'friends'|'tutor'|'lecturer'

// A small proximity index keeps both moving and stationary groups off the
// motor lanes. It is only needed while laying out the population.
function vehicleLanes(traffic:Traffic){
  const tiles=new Map<number,Point[]>()
  const key=(x:number,z:number)=>Math.floor(x/7)+Math.floor(z/7)*2048
  for(const lane of traffic.lanes)for(let u=0;u<lane.length;u+=1.07){
    const p=lane.sample(u),k=key(...p)
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const cell=k+i+j*2048
      if(!tiles.has(cell))tiles.set(cell,[])
      tiles.get(cell)!.push(p)
    }
  }
  return (p:Point,r=1.99)=>tiles.get(key(...p))?.some(q=>(p[0]-q[0])**2+(p[1]-q[1])**2<r*r)??false
}

export function population(land:Land,places:Place[],traffic:Traffic){
  const people:Resident[]=[],cycles:Path[]=[]
  const rng=random(53091),driving=vehicleLanes(traffic)
  const lookup=new Map(places.map(p=>[p.id,p]))
  const watch=(p:Point)=>land.walkable(...p,.532)&&!driving(p)&&!land.flights.some(f=>distance(f.a,p)<1.83)
  const spawn=(home:Point,yaw:number,area:string,faculty:boolean,path?:Path)=>{
    const id=people.length,style=Math.floor(rng()*5)
    const person:Resident={
      id,role:faculty?'professor':'student',area,home,orientation:yaw,heading:yaw,path,
      skin:Math.floor(6*rng()),shirt:Math.floor(rng()*(faculty?7:11)),colour:Math.floor(rng()*7),style,
      height:.887+.123*rng(),p:home,h:land.ground(...home),gait:TAU*rng(),pace:0,gesture:0,headTurn:0,
      companion:false,away:[0,0]
    }
    people.push(person)
    return person
  }
  // Place groups to the side of an arrival, with each member facing the
  // others. Use only the same floor and the same room as the arrival.
  function arrange(id:string,style:GroupStyle,n:number,along:number,side:number){
    const at=lookup.get(id)
    if(!at||at.level)return
    const area=land.roomAt(...at.at)?.id
    const dir=Math.atan2(at.look[1]-at.at[1],at.look[0]-at.at[0])
    const initial=offset(at.at,dir,along,side)
    const valid=(p:Point)=>watch(p)&&!land.approach(...p,.98)&&
      land.roomAt(...p)?.id===area&&(!area||land.clearLine(at.at,p,.26))&&
      (area||!land.insideBuilding(p[0],1.58,p[1])||land.insideBuilding(at.at[0],1.58,at.at[1]))&&
      places.every(x=>x.level||distance(p,x.at)>1.92)&&people.every(x=>distance(x.home,p)>1.16)
    for(let k=0;k<92;k++){
      const radius=k===0?0:.697*Math.sqrt(k)
      const c=offset(initial,k*2.39996,radius)
      if(!watch(c))continue
      const arc=n===1?0:n===2?.742:n===3?.908:1.13
      const angle=dir+(k%5)*.49
      const points=Array.from({length:n},(_,i)=>offset(c,angle+TAU*i/n,arc))
      if(!points.every(p=>valid(p)&&land.clearLine(p,c,.397)&&Math.abs(land.ground(...p)-land.ground(...c))<.146))continue
      for(const [i,p] of points.entries()){
        const faculty=style==='faculty'||(style==='tutor'||style==='lecturer')&&i===0
        const q=n>1?c:style==='lecturer'?at.look:at.at
        const person=spawn(p,bearing(p,q)+.1*(rng()-.5),id,faculty)
        person.companion=n>1
        if(faculty&&id==='spine-d'){person.shirt=0;person.style=0;person.height=1}
      }
      return
    }
  }

  arrange('spine-d','tutor',2,6.25,1.275)
  arrange('dome','tutor',3,7.83,3.99)
  arrange('nab-court','tutor',3,7.4,-3.4)
  arrange('atrium','faculty',2,2.67,-2.3)
  arrange('library','tutor',2,5.9,-4.1)
  arrange('lawn-drive','friends',2,17,-3.02)
  for(const id of ['cc','chem','nab','d-entry','imaginarium','conference','d151','d153','d-cc','phoenix','pu','mech','bio','dlt-5','dlt-6','dlt-9','audi','workshop','cs-wing']){
    arrange(id,'tutor',rng()<.36?3:2,4.83,rng()<.5?-2.22:2.22)
  }
  for(const id of ['lt450','lt200','class120','teleclass','seminar','physics-lab','chem-lab','cc-lab']){
    arrange(id,'lecturer',1,.21,1.98)
  }
  for(const id of ['dome','flag','central','leaf','dome-side','library','ic','a-mess','c-mess','d-mess','a-dining','c-dining','mess-hall','shopping','chillies','subspot','relish','foodking','ice','gajalakshmi','lounge','library-lobby','audi','sac','cricket','football','basketball','volleyball','tennis','snake','d-hostels','nab-lawn','bio-lab','chem-dept','lt12-hall','lt34-hall','d-cs','lt-ground','cs-lift','spine-a','spine-c','d-library','dh-lane','dh-corner','ch3-road','a-split','medc','gate','colours']){
    arrange(id,'friends',rng()<.54?3:2,4.6+rng()*2.6,rng()<.5?-3:3)
  }
  for(const prefix of ['ah','ch','dh'])for(let i=1;i<=(prefix==='ah'?9:prefix==='ch'?7:4);i++){
    const id=prefix+'-'+i
    arrange(id,'friends',i%2===1?2:3,3.14,-2.97)
    if(i%2===0)arrange(id+'-yard','friends',2,4.6,1.9)
  }

  // Every metre of a route is checked. Split on a barrier or a sharp
  // corner cut. This prevents a person from crossing a wall on a bend.
  function stroll(line:Ring,lateral:number,area:string,stride:number,mode:'people'|'bicycle'='people',priority=false){
    const cycling=mode==='bicycle'
    const spacing=cycling?.864:.962
    let run:Ring=[]
    const end=()=>{
      const current=run
      run=[]
      if(current.length<(cycling?47:priority?9:19))return
      const len=(current.length-1)*spacing
      const count=cycling?1:Math.max(1,Math.min(8,Math.round(len/stride)))
      for(let k=0;k<count;k++){
        const speed=cycling?3.7+rng()*1.4:1.14+rng()*.54
        const phase=len*(k+.19+.62*rng())/count
        const pause=cycling?.78:1.26+1.96*rng()
        const path={line:current,len,speed,phase,pause}
        if(cycling){cycles.push(path);continue}
        const teacher=area==='teaching'?rng()<.31:area==='academic'?rng()<.145:rng()<.048
        spawn(current[0],0,area,teacher,path)
      }
    }
    eachStep(line,spacing,(q,a)=>{
      const p=offset(q,a,0,lateral)
      if(!watch(p)||land.roomAt(...p)||cycling&&(driving(p,2.53)||land.blocked(...p,.831))){end();return}
      const prev=run.at(-1)
      if(prev&&(distance(prev,p)>1.72||!land.clearLine(prev,p,cycling?.61:.417)))end()
      run.push(p)
    },.61)
    end()
  }
  for(const s of [-1,1]){
    stroll([front(-3.5+s*5.86,32),front(-3.5+s*6.06,61),front(-3.5+s*11,81)],0,'teaching',14,'people',true)
    stroll([front(-3.5+s*14.52,37),front(-3.5+s*15.2,74)],0,'academic',16,'people',true)
    stroll([front(-28,53.86),front(19,53.86)],s*.83,'academic',18,'people',true)
    stroll([front(-19,67),front(18,67)],s*.727,'plaza',19,'people',true)
  }
  for(const [id,prefix] of [[359871145,'a-lawns'],[274058596,'c-lawns'],[346559960,'flag-lawns'],[346559962,'residential'],[346559954,'west'],[274058595,'gate'],[359871143,'gate']] as const){
    const road=land.data.roads.find(r=>r.id===id)!
    for(const s of [-1,1]){
      if(prefix==='gate'&&(id===274058595?s===1:s===-1))continue
      const line=prefix==='west'?road.p.slice(0,14):road.p
      stroll(line,s*4.29,prefix,48)
    }
  }
  for(const r of land.data.roads){
    if(r.id===1257351317){
      for(const side of [-1,1])stroll(r.p,side*.77,'teaching',18,'people',true)
      continue
    }
    if(!r.foot||r.width<1.72)continue
    const location=r.p[0][0]>-100?'academic':'hostels'
    if(rng()<.11&&!r.covered)continue
    stroll(r.p,Math.min(r.width*.181,.628)*(r.id%2?1:-1),location,r.covered?28:49)
  }
  for(const id of [346559957,362800529,362800555,978901703,346559953,274058595,359871143,362800564,362814378,1479724994,362800532,362800538,1077605598]){
    const road=land.data.roads.find(r=>r.id===id)
    if(!road)continue
    stroll(road.p,1.09,'cycle',80,'bicycle')
    if(road.name||id===362800529)stroll(road.p,-1.79,'lane',61)
  }
  return {people,cycles}
}

// A brief slowdown and turn at the end of a walk replaces an instant 180° flip.
export function pathPose(route:Path,t:number){
  const {line,len,speed,phase,pause}=route
  const once=len/speed+pause,clock=(t+phase/speed)%(2*once)
  const forward=clock<once
  const u=clock%once
  const travel=Math.min(len,u*speed)
  const d=forward?travel:len-travel
  const f=clamp(d/len,0,1)*(line.length-1)
  const i=Math.min(line.length-2,Math.floor(f))
  const p=lerp(line[i],line[i+1],f-i)
  const turn=clamp((u-len/speed)/pause,0,1)
  const heading=bearing(line[i],line[i+1])+(forward?0:Math.PI)+Math.PI*turn*turn*(3-2*turn)
  const pace=clamp(Math.min(travel,len-travel)/.54,0,1)
  return {p,heading,pace,along:travel+(forward?0:len)}
}
