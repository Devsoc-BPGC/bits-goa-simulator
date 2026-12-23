import {distance,lerp} from '../src/geo.ts'
import {Motion,bearing,neutral} from '../src/motion.ts'
import {routeLength} from '../src/routes.ts'
import {elevation} from '../src/levels.ts'

// Exercise the very same contact and slide routine used by the keyboard and
// touch controller. Include landing-to-landing traversal in either direction.
export function walkPlan(land,start,goal,legs){
  const mover=new Motion(land)
  mover.travel(start)
  let walked=0
  if(!legs.length)return 'no path'
  for(const leg of legs){
    const {path,change,level}=leg
    if(mover.level!==level)return 'floor before leg'
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],n=Math.ceil(distance(a,b)/.18)
      let j=0
      for(;j<n;j++){
        const q=lerp(a,b,(j+1)/n)
        const dx=q[0]-mover.p[0],dz=q[1]-mover.p[1]
        mover.cooldown=Math.max(0,mover.cooldown-.05)
        mover.traverse(dx,dz)
        walked+=Math.hypot(dx,dz)
        if(mover.stair){
          if(change&&mover.stair.flight===change.flight&&distance(mover.p,change.at)<1.9)break
          if(!change&&distance(goal.at,mover.p)<1.7&&distance(q,goal.at)<1.7)return ''
          return 'unplanned stairs '+mover.stair.flight.name+' near '+q.map(Math.round)
        }
        if(distance(mover.p,q)>.045)return 'contact at '+q.map(v=>v.toFixed(1))
        if(!land.deckClear(level,mover.p,.4))return 'inside solid'
      }
      if(mover.stair)break
    }
    if(change){
      const {at,exit,next}=change
      mover.yaw=mover.heading=bearing(at,exit)
      mover.vel=[0,0]
      let frames=0
      while(mover.level===level&&frames++<225)mover.step(1/45,{...neutral(),z:1})
      if(mover.stair||mover.level!==next||distance(mover.p,exit)>.24)return 'stairs '+change.flight.name+' to '+next
      if(Math.abs(mover.h-elevation[next])>.39)return 'floor height'
    }
  }
  if(mover.level!==(goal.level||'ground')||distance(mover.p,goal.at)>.24)return 'missed arrival'
  return ''
}
export const review=(land,routes,from,to)=>{
  const legs=routes.plan(from.at,to.at,from.level,to.level)
  const error=walkPlan(land,from,to,legs)
  return {error,length:legs.reduce((d,leg)=>d+routeLength(leg.path)+(leg.change?distance(leg.change.at,leg.change.exit):0),0)}
}
