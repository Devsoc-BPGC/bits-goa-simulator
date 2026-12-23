import {Box3,BufferAttribute,DynamicDrawUsage,Frustum,InstancedMesh,Matrix4,Mesh,Quaternion,Vector3,type Object3D,type PerspectiveCamera} from 'three'

type Indices=Uint16Array|Uint32Array
type Tile={bounds:Box3,indices:Indices,active:boolean}
type Batch={mesh:Mesh,tiles:Tile[],indices:BufferAttribute,range:number}
const low=new Vector3(),high=new Vector3()
const cellSize=42

// Geometry is batched by material for WebGL. One batch can span hundreds
// of metres. Keep the original attribute buffers and draw only the triangles
// in tiles that may be visible. This avoids one extra draw per grid cell.
export class Scenery{
  batches:Batch[]=[]
  meshes=new Set<Mesh>()
  private frustum=new Frustum()
  private matrix=new Matrix4()
  private eye=new Vector3(1e6,0,0)
  private rotation=new Quaternion()
  private fov=0
  private aspect=0
  private shadows=false
  private ratio=0
  constructor(root:Object3D){
    root.updateMatrixWorld(true)
    const identity=new Matrix4()
    root.traverse(o=>{
      if(!(o instanceof Mesh)||o instanceof InstancedMesh||!o.matrixWorld.equals(identity))return
      const geo=o.geometry
      // The only candidates are our static non-indexed material batches.
      if(!geo.userData.campusBatch||geo.index||geo.groups.length||o.material.transparent)return
      const pos=geo.getAttribute('position')
      if(pos.count<2400||!geo.boundingSphere||geo.boundingSphere.radius<54)return
      const cells=new Map<number,{bounds:Box3;first:number[]}>()
      const v=pos.array
      for(let i=0;i<v.length;i+=9){
        const x0=Math.min(v[i],v[i+3],v[i+6]),x1=Math.max(v[i],v[i+3],v[i+6])
        const z0=Math.min(v[i+2],v[i+5],v[i+8]),z1=Math.max(v[i+2],v[i+5],v[i+8])
        const key=Math.floor((x0+x1)/(2*cellSize))+4096*Math.floor((z0+z1)/(2*cellSize))
        let cell=cells.get(key)
        if(!cell){cell={bounds:new Box3(),first:[]};cells.set(key,cell)}
        cell.first.push(i/3)
        // Include the whole triangle, even if a road spans several tiles.
        cell.bounds.expandByPoint(low.set(x0,Math.min(v[i+1],v[i+4],v[i+7]),z0))
        cell.bounds.expandByPoint(high.set(x1,Math.max(v[i+1],v[i+4],v[i+7]),z1))
      }
      if(cells.size<=2)return
      const ArrayClass=pos.count>=65535?Uint32Array:Uint16Array
      const visible=new ArrayClass(pos.count),tiles:Tile[]=[]
      let at=0
      for(const cell of cells.values()){
        const indices=new ArrayClass(cell.first.length*3)
        let j=0
        for(const n of cell.first){indices[j++]=n;indices[j++]=n+1;indices[j++]=n+2}
        tiles.push({bounds:cell.bounds,indices,active:true})
        visible.set(indices,at);at+=indices.length
      }
      const indices=new BufferAttribute(visible,1).setUsage(DynamicDrawUsage)
      geo.setIndex(indices)
      this.batches.push({mesh:o,indices,tiles,range:o.userData.range??Infinity})
      this.meshes.add(o)
    })
  }
  update(camera:PerspectiveCamera,ratio:number,shadows:boolean){
    // A cached view may move by up to 1.5 m, or rotate about one degree.
    // Test padded bounds to cover the entire interval between updates.
    if(this.shadows===shadows&&this.ratio===ratio&&this.aspect===camera.aspect&&
      Math.abs(this.fov-camera.fov)<.3&&this.eye.distanceToSquared(camera.position)<2.25&&
      this.rotation.angleTo(camera.quaternion)<.018)return
    this.eye.copy(camera.position)
    this.rotation.copy(camera.quaternion)
    this.ratio=ratio;this.aspect=camera.aspect;this.fov=camera.fov;this.shadows=shadows
    camera.updateMatrixWorld()
    this.frustum.setFromProjectionMatrix(this.matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const planes=this.frustum.planes
    for(const {tiles,indices,mesh,range} of this.batches){
      let changed=false
      for(const tile of tiles){
        const {bounds}=tile,min=bounds.min,max=bounds.max
        const d=bounds.distanceToPoint(this.eye)
        let show=d<range*ratio+12
        if(show&&!(shadows&&mesh.castShadow)){
          // A longer bound needs a larger angular margin. This applies
          // particularly to the long straight sections of the entrance road.
          const margin=2.65+.031*(d+max.distanceTo(min))
          for(const plane of planes){
            const {normal:n,constant}=plane
            if(n.x*(n.x>=0?max.x:min.x)+n.y*(n.y>=0?max.y:min.y)+n.z*(n.z>=0?max.z:min.z)+constant< -margin){
              show=false;break
            }
          }
        }
        if(tile.active!==show){tile.active=show;changed=true}
      }
      if(!changed)continue
      let total=0
      for(const tile of tiles)if(tile.active){
        indices.array.set(tile.indices,total)
        total+=tile.indices.length
      }
      mesh.visible=total>0
      mesh.geometry.setDrawRange(0,total)
      if(total>0){
        indices.clearUpdateRanges()
        indices.addUpdateRange(0,total)
        indices.needsUpdate=true
      }
    }
  }
}
