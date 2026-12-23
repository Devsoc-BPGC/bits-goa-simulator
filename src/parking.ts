import type {Group} from 'three'
import {offset,rect,type Point} from './geo.ts'
import {Meshes,type Palette} from './mesh.ts'
import type {Land} from './land.ts'
import {dimensions,vehicleModel,type VehicleKind} from './vehicles.ts'

// Lots and markings are illustrative. These are fixed props with their own
// collision polygons. Keep the actual car lanes and pedestrian entries open.
export function parkVehicles(group:Group,land:Land,palette:Palette){
  const marks=new Meshes()
  function bay(kind:VehicleKind,c:Point,a:number,coats:number[],facing=1){
    const bike=kind==='motorbike'
    const step=bike?1.335:5.38,width=bike?3.01:2.68
    const length=coats.length*step+.253
    const paint='#ddd5b3'
    const at=(x:number,z=0)=>offset(c,a,x,z)
    const floor=rect(c,length,width,a)
    marks.slab(c,.121,length,width,a,'#8a8580','paving')
    land.pads.add({p:floor,h:.121},floor,.32)
    for(const z of [-1,1])marks.slab(at(0,z*(width/2-.08)),.125,length-.085,.073,a,paint,'paint')
    for(let i=0;i<=coats.length;i++)marks.slab(at((i-coats.length/2)*step),.125,.065,width-.14,a,paint,'paint')
    for(const [i,color] of coats.entries()){
      const p=at((i-(coats.length-1)/2)*step)
      const angle=a+(bike?facing*(1.37+.04*(i%3)):facing<0?Math.PI:0)
      const {root}=vehicleModel(kind,color,false)
      root.position.set(p[0],.126,p[1])
      root.rotation.y=-angle
      group.add(root)
      const {length,width,height}=dimensions[kind]
      land.barrier(rect(p,length+.092,width+.038,angle),bike?1.426:height)
    }
  }
  // The two original two-wheeler groups, by MEDC and behind Food King.
  bay('motorbike',[-480.54,101.31],-.14,[3,1,2,0],-1)
  bay('motorbike',[18,185.66],.21,[5,3,6])
  bay('car',[-455.5,96.21],-.17,[0],-1)
  bay('car',[-372.04,517.21],-1.199,[5,2,0])
  bay('motorbike',[-386.76,75.11],2.162,[1,3,0],-1)
  bay('car',[-401.07,97.15],2.067,[1,5],-1)
  bay('car',[-103.1,-149.83],-.336,[2,0])
  bay('motorbike',[-121.98,-143.23],-.336,[6,3,2,5],-1)
  bay('motorbike',[237.32,-11.04],2.777,[1,7,4,6])
  bay('car',[219.28,-19.05],2.777,[5,0],-1)
  bay('motorbike',[268.59,69.48],1.229,[5,4,6],-1)
  bay('car',[272.5,85.07],1.229,[6,0])
  bay('motorbike',[-252.72,176.33],-.772,[2,5,3])
  bay('car',[-368.07,320.96],-1.523,[3,1])
  bay('motorbike',[-154.42,14.56],-2.341,[5,2,1])
  bay('motorbike',[49.32,193.36],3.113,[0,7,3],-1)
  marks.put(group,palette,false,true,155)
}
