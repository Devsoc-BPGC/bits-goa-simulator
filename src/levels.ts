import {circle,front,distance,nearLine,lerp,offset,clamp,type Point,type Ring} from './geo.ts'

export const nab=(u:number,v:number)=>offset([250,105],-Math.PI/12,u,v)
export type Floor='ground'|'cs'|'physics'|'classrooms'|'library'|'rotunda'
export type Flight={from:Floor;to:Floor;a:Point;b:Point;name:string}
export type Gallery={id:Floor;name:string;height:number;width:number;lines:Ring[]}
export const elevation:Record<Floor,number>={ground:.11,cs:4.06,physics:8.06,classrooms:4.06,library:4.06,rotunda:4.06}
export function galleries():Gallery[]{
  const row=(...list:Point[])=>list.map(([u,v])=>nab(u,v))
  const lib=(x:number,z:number)=>offset([6.4,118.5],2.23,x,z)
  const ring=circle(front(0,0),8.96,40)
  return [
    {id:'library',name:'Library first floor',height:elevation.library,width:3.17,lines:[
      [lib(-20,-12.81),lib(0,-12.81),lib(20,-12.81),lib(20,-2.4),lib(-20,-2.4),lib(-20,-12.81)],
      [lib(-1.41,-9.78),lib(0,-9.78),lib(1.41,-9.78)],[lib(0,-12.81),lib(0,-9.78)]
    ]},
    {id:'cs',name:'CS gallery',height:elevation.cs,width:4.5,lines:[
      row([-14,-13],[-10,-14],[-8,-14],[4,-14],[9,-9],[16,-6],[25,-2],[28,0]),
      row([-10,-14],[-14,-34],[0,-36],[4,-34],[4,-14]),
      row([-8,-14],[-8,-6],[5,-6],[16,-6]),
      row([16,-6],[15,6],[15,17],[15,26],[15,30],[9,30]),
      row([15,26],[10,26],[7,27],[9,30])
    ]},
    {id:'physics',name:'Physics gallery',height:elevation.physics,width:4.25,lines:[
      row([7,18],[16,20],[16,26],[20,26]),row([16,26],[16,20],[15,6],[17,-1])
    ]},
    {id:'classrooms',name:'C-30x gallery',height:elevation.classrooms,width:4.1,lines:[
      [[55.9,41.4],[58,45],[59,51],[36,57],[32,50]],[[58,45],[66,43],[74,41]]
    ]}
    ,{id:'rotunda',name:'B-Dome gallery',height:elevation.rotunda,width:2.18,lines:[
      [...ring,ring[0]],
      [front(-3.71,-10.75),front(-1.8,-10.75),front(-1.8,-8.77)],
      [front(3.71,-10.75),front(1.8,-10.75),front(1.8,-8.77)],
      [front(-1.8,-10.75),front(1.8,-10.75)]
    ]}
  ]
}
export function flights():Flight[]{
  const lib=(x:number,z:number)=>offset([6.4,118.5],2.23,x,z)
  return [
    {from:'ground',to:'cs',a:nab(-14,-4.3),b:nab(-14,-13),name:'CS stairs'},
    {from:'ground',to:'cs',a:nab(-.5,30),b:nab(9,30),name:'Physics stairs'},
    {from:'cs',to:'physics',a:nab(7,27),b:nab(7,18),name:'Physics stairs'},
    {from:'ground',to:'classrooms',a:[53.7,32.5],b:[55.9,41.4],name:'C Wing stairs'},
    {from:'ground',to:'library',a:lib(-9.7,-9.78),b:lib(-1.41,-9.78),name:'Library stairs'},
    {from:'ground',to:'library',a:lib(9.7,-9.78),b:lib(1.41,-9.78),name:'Library stairs'},
    {from:'ground',to:'rotunda',a:front(-11.26,-10.75),b:front(-3.71,-10.75),name:'A Side stairs'},
    {from:'ground',to:'rotunda',a:front(11.26,-10.75),b:front(3.71,-10.75),name:'C Side stairs'}
  ]
}
export type Ramp={flight:Flight;progress:number}

export function onDeck(d:Gallery,p:Point,r:number){
  return d.lines.some(line=>nearLine(...p,line)<=d.width/2-r)
}
export function galleryRoute(deck:Gallery,p:Point,q:Point){
  const clear=(a:Point,b:Point)=>{
    const n=Math.ceil(distance(a,b)/.35)
    for(let i=0;i<=n;i++)if(!onDeck(deck,lerp(a,b,i/(n||1)),.46))return false
    return true
  }
  const nodes=[p,q,...deck.lines.flat()]
  const prev:number[]=[],lengths=nodes.map(()=>Infinity),seen=new Set<number>()
  lengths[0]=0
  while(seen.size<nodes.length){
    let i=-1,best=Infinity
    for(let j=0;j<nodes.length;j++)if(!seen.has(j)&&lengths[j]<best){i=j;best=lengths[j]}
    if(i<0)return []
    if(i===1)break
    seen.add(i)
    for(let j=0;j<nodes.length;j++){
      if(seen.has(j))continue
      const d=lengths[i]+distance(nodes[i],nodes[j])
      if(d<lengths[j]&&clear(nodes[i],nodes[j])){prev[j]=i;lengths[j]=d}
    }
  }
  const ring=[q]
  for(let j=prev[1];j!=null;j=prev[j])ring.unshift(nodes[j])
  return ring
}
// Choose the next flight by destination and the player's side of the court.
export function connection(list:Flight[],from:Floor,to:Floor,start:Point,end:Point){
  if(from===to)return
  // Several flights serve the same floor. Compare each one using the
  // distance to its entry, to the next landing, and to the destination.
  const climb=(f:Flight,l:Floor)=>l===f.from?f.to:f.from
  function choose(level:Floor,p:Point,seen:Floor[]):{distance:number,flight?:Flight}{
    if(level===to)return {distance:distance(p,end)}
    let best=Infinity,winner:Flight|undefined
    for(const f of list){
      if(level!==f.from&&level!==f.to)continue
      const next=climb(f,level)
      if(seen.includes(next))continue
      const [at,exit]=level===f.from?[f.a,f.b]:[f.b,f.a]
      const d=distance(p,at)+distance(at,exit)+choose(next,exit,[...seen,next]).distance
      if(d<best){best=d;winner=f}
    }
    return {distance:best,flight:winner}
  }
  const flight=choose(from,start,[from]).flight
  if(!flight)return
  const up=from===flight.from
  return {flight,up,at:up?flight.a:flight.b,exit:up?flight.b:flight.a,next:up?flight.to:flight.from}
}
export function slope(s:Flight,p:Point){
  const dx=s.b[0]-s.a[0],dz=s.b[1]-s.a[1]
  const length=Math.hypot(dx,dz)
  const along=((p[0]-s.a[0])*dx+(p[1]-s.a[1])*dz)/length
  const cross=Math.abs((p[1]-s.a[1])*dx-(p[0]-s.a[0])*dz)/length
  return {length,along,cross,progress:clamp(along/length,0,1)}
}
