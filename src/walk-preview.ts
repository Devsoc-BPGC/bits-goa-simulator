import {bounds,clamp,distance,eachStep,offset,type Point,type Ring} from './geo.ts'
import type {Floor} from './levels.ts'
import type {Land} from './land.ts'
import type {Place} from './places.ts'
import {plannerFor,walkDistance,type RoutePlan} from './routes.ts'

export type Preview={legs:RoutePlan;length:number;stairs:number;start:Point;end:Point}
export function previewWalk(land:Land,start:Point,level:Floor,end:Place):Preview|undefined{
  const legs=plannerFor(land).plan(start,end.at,level,end.level)
  if(!legs.length)return
  return {legs,length:walkDistance(legs),stairs:legs.filter(row=>row.change).length,start:[...start],end:end.at}
}
export function frameWalk(preview:Preview,w:number,h:number){
  const {x0,x1,z0,z1}=bounds(preview.legs.flatMap(leg=>leg.path))
  // Leave space for endpoint names and the map tools at small sizes.
  const gutter=w<500?93:154,px=Math.max(50,w-gutter),py=Math.max(42,h-146)
  const k=Math.min((w-38)/1260,(h-36)/904)
  const zoom=clamp(Math.min(px/Math.max(x1-x0,23),py/Math.max(z1-z0,23))/Math.max(k,.001),.64,48)
  const center:Point=[(x0+x1)*.5+7/(k*zoom||1),(z0+z1)*.5-8/(k*zoom||1)]
  return {center,zoom}
}
function stroke(c:CanvasRenderingContext2D,points:Ring,width:number,ink:string){
  c.beginPath()
  for(const p of points)c.lineTo(...p)
  c.strokeStyle=ink;c.lineWidth=width;c.stroke()
}
export const storey=(id:Floor='ground')=>id==='ground'?0:id==='physics'?2:1
export function paintWalk(c:CanvasRenderingContext2D,preview:Preview,k:number,view?:number){
  c.save()
  c.lineCap='round'
  c.lineJoin='round'
  // Draw the other floors first. Only the portions on the current floor
  // should cover a stair landing viewed at close range.
  const legs=[...preview.legs]
  legs.sort((a,b)=>Number(storey(a.level)===view)-Number(storey(b.level)===view))
  for(const leg of legs){
    const faint=view!==undefined&&storey(leg.level)!==view
    c.globalAlpha=faint?.29:1
    stroke(c,leg.path,8/k,'#fffef5')
    stroke(c,leg.path,4.7/k,'#1863b9')
    eachStep(leg.path,55/k,(p,angle)=>{
      if(distance(p,leg.path.at(-1)!)*k<12)return
      stroke(c,[offset(p,angle,-3/k,-2.5/k),offset(p,angle,.6/k),offset(p,angle,-3/k,2.5/k)],1.56/k,'#ffffff')
    },33/k)
  }
  for(const leg of legs)if(leg.change){
    const {at,exit,next}=leg.change
    c.globalAlpha=view===undefined||[storey(next),storey(leg.level)].includes(view)?1:.36
    stroke(c,[at,exit],7.25/k,'#fffae5')
    stroke(c,[at,exit],4.47/k,'#d66b27')
    for(const p of [at,exit]){
      c.beginPath();c.arc(...p,3.76/k,0,Math.PI*2)
      c.fillStyle='#b3541d';c.fill()
      c.lineWidth=1.24/k;c.strokeStyle='#fff8e8';c.stroke()
    }
  }
  c.restore()
}
