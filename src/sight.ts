import {Matrix4,Mesh,InstancedMesh,Ray,Vector3,type Object3D} from 'three'

// The walking model deliberately ignores thin plaques, handrails and sill
// details. A camera behind one of them would still see a solid wall. Index
// visible static triangles once, keeping references into existing buffers.
type Block={v:ArrayLike<number>,offsets:Uint32Array}
const step=6
const key=(x:number,z:number)=>x+z*4096
const cell=(x:number)=>Math.floor(x/step)
export class CameraSight{
  tiles=new Map<number,Block[]>()
  ray=new Ray()
  a=new Vector3()
  b=new Vector3()
  c=new Vector3()
  hit=new Vector3()
  constructor(group:Object3D){
    const identity=new Matrix4()
    group.updateMatrixWorld(true)
    group.traverse(o=>{
      if(!(o instanceof Mesh)||o instanceof InstancedMesh||o.material.transparent||['leaf','lamp','panel','grass','water','road'].includes(o.name))return
      const geo=o.geometry
      const position=geo.getAttribute('position')
      if(!position)return
      const index=geo.index
      let v:ArrayLike<number>=position.array
      if(index||!identity.equals(o.matrixWorld)){
        const world=new Float32Array((index?.count??position.count)*3)
        for(let i=0;i<world.length/3;i++){
          this.a.fromBufferAttribute(position,index?index.getX(i):i).applyMatrix4(o.matrixWorld).toArray(world,i*3)
        }
        v=world
      }
      const bins=new Map<number,number[]>()
      for(let i=0;i<v.length;i+=9){
        if(Math.max(v[i+1],v[i+4],v[i+7])<.32||Math.min(v[i+1],v[i+4],v[i+7])>24)continue
        const x0=cell(Math.min(v[i],v[i+3],v[i+6])),x1=cell(Math.max(v[i],v[i+3],v[i+6]))
        const z0=cell(Math.min(v[i+2],v[i+5],v[i+8])),z1=cell(Math.max(v[i+2],v[i+5],v[i+8]))
        if((x1-x0+1)*(z1-z0+1)>3000)continue
        for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
          const code=key(x,z)
          let ids=bins.get(code)
          if(!ids){ids=[];bins.set(code,ids)}
          ids.push(i)
        }
      }
      for(const [code,list] of bins){
        const offsets=new Uint32Array(list)
        if(!this.tiles.has(code))this.tiles.set(code,[])
        this.tiles.get(code)!.push({v,offsets})
      }
    })
  }
  // Direction cosines point from the avatar's head towards the camera.
  limit(x:number,y:number,z:number,dx:number,dy:number,dz:number,reach:number){
    if(reach<=0)return 0
    const {ray,a,b,c,hit}=this
    ray.origin.set(x,y,z)
    ray.direction.set(dx,dy,dz)
    const ux=cell(x+dx*reach),uz=cell(z+dz*reach)
    const x0=Math.min(cell(x),ux),x1=Math.max(cell(x),ux)
    const z0=Math.min(cell(z),uz),z1=Math.max(cell(z),uz)
    let d=reach+.17
    for(let ix=x0;ix<=x1;ix++)for(let iz=z0;iz<=z1;iz++){
      const blocks=this.tiles.get(key(ix,iz))
      if(!blocks)continue
      for(const {v,offsets} of blocks){
        for(let j=0;j<offsets.length;j++){
          const i=offsets[j]
          const h=y+dy*d
          if(Math.max(v[i+1],v[i+4],v[i+7])<Math.min(h,y)||Math.min(v[i+1],v[i+4],v[i+7])>Math.max(h,y))continue
          a.fromArray(v,i);b.fromArray(v,i+3);c.fromArray(v,i+6)
          if(ray.intersectTriangle(a,b,c,false,hit)){
            const l=ray.origin.distanceTo(hit)
            if(l<d&&l>.002)d=l
          }
        }
      }
    }
    return Math.max(0,d-.17)
  }
}
