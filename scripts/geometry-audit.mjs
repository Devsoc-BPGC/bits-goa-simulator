// Independent line-of-travel check. The collision footprints and render meshes
// have different jobs. This index catches a visual wall left across an opening.
import {Ray,Vector3} from 'three'
import {distance,lerp} from '../src/geo.ts'
import {elevation} from '../src/levels.ts'

const tileSize=5,cell=v=>Math.floor(v/tileSize)
export function meshIndex(group){
  const grid=new Map()
  const key=(x,z)=>x+z*4096
  const put=(a,b,c,finish)=>{
    if(Math.max(a.y,b.y,c.y)<.48||Math.min(a.y,b.y,c.y)>10.1)return
    const x0=cell(Math.min(a.x,b.x,c.x)),x1=cell(Math.max(a.x,b.x,c.x))
    const z0=cell(Math.min(a.z,b.z,c.z)),z1=cell(Math.max(a.z,b.z,c.z))
    if((x1-x0)*(z1-z0)>2600)return
    const triangle={a,b,c,finish}
    for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
      const k=key(x,z)
      if(!grid.has(k))grid.set(k,[])
      grid.get(k).push(triangle)
    }
  }
  group.updateMatrixWorld(true)
  group.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh||o.material.transparent||['leaf','lamp'].includes(o.name))return
    const attr=o.geometry.getAttribute('position')
    const idx=o.geometry.index
    const pos=i=>new Vector3().fromBufferAttribute(attr,idx?idx.getX(i):i).applyMatrix4(o.matrixWorld)
    for(let i=0;i<(idx?.count||attr.count);i+=3)put(pos(i),pos(i+1),pos(i+2),o.name||'sign')
  })
  const tmp=new Vector3(),ray=new Ray(),end=new Vector3()
  function hit(p,q,x0,x1,z0,z1){
    ray.origin.copy(p);ray.direction.copy(q).sub(p)
    const max=ray.direction.length()
    if(max<1e-5)return null
    ray.direction.normalize()
    for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)for(const o of grid.get(key(x,z))||[]){
      if(!ray.intersectTriangle(o.a,o.b,o.c,false,tmp))continue
      if(ray.origin.distanceTo(tmp)<=max+.001)return {pos:tmp.clone(),kind:o.finish,face:[o.a,o.b,o.c]}
    }
    return null
  }
  function sweep(from,to,floor,toFloor=floor){
    const l=Math.ceil(distance(from,to)/.81)
    for(let i=0;i<l;i++){
      const p=lerp(from,to,i/l),q=lerp(from,to,(i+1)/l)
      const y=floor+(toFloor-floor)*i/l,v=floor+(toFloor-floor)*(i+1)/l
      const x0=cell(Math.min(p[0],q[0])),x1=cell(Math.max(p[0],q[0]))
      const z0=cell(Math.min(p[1],q[1])),z1=cell(Math.max(p[1],q[1]))
      for(const h of [1.55,1.08]){
        const f=hit(new Vector3(p[0],y+h,p[1]),end.set(q[0],v+h,q[1]),x0,x1,z0,z1)
        if(f)return f
      }
    }
  }
  function sight(p,q){
    return hit(p,q,cell(Math.min(p.x,q.x)),cell(Math.max(p.x,q.x)),cell(Math.min(p.z,q.z)),cell(Math.max(p.z,q.z)))
  }
  return {sweep,sight}
}

export function auditPlan(index,land,plan){
  const hits=[]
  for(const {path,level,change} of plan){
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i]
      const n=Math.ceil(distance(a,b)/2)
      for(let j=0;j<n;j++){
        const p=lerp(a,b,j/n),q=lerp(a,b,(j+1)/n)
        const hit=index.sweep(p,q,land.deckHeight(level,p),land.deckHeight(level,q))
        if(hit)hits.push(hit)
      }
    }
    if(change){
      const hit=index.sweep(change.at,change.exit,elevation[level],elevation[change.next])
      if(hit)hits.push(hit)
    }
  }
  return hits
}
