import {Scenery} from './scenery.ts'
import {CameraSight} from './sight.ts'
import {reflection} from './atrium.ts'
import * as T from 'three'
import { buildings } from './architecture.ts'
import { grounds } from './grounds.ts'
import { Land } from './land.ts'
import { Palette } from './mesh.ts'
import { horizon, Sky } from './sky.ts'
import { vegetation } from './trees.ts'
import { details } from './details.ts'
import { front, type Campus, type Point } from './geo.ts'

export type Stage = {name:string;subtitle:string;eye:[number,number,number];target:[number,number,number];fov:number}
function atFront(u:number,y:number,v:number):[number,number,number]{const [x,z]=front(u,v);return [x,y,z]}
export const stages:Stage[]=[
  {name:'B-Dome',subtitle:'Academic block',eye:atFront(-33,30,125),target:atFront(-31,8,9),fov:45},
  {name:'Central Lawns',subtitle:'The campus avenue',eye:atFront(18,63,314),target:atFront(-55,14,79),fov:48},
  {name:'New Academic Block',subtitle:'D Spine',eye:[301,48,-46],target:[248,5,86],fov:49},
  {name:'Cricket Ground',subtitle:'Student Activity Centre',eye:[-538,43,14],target:[-404,3,-56],fov:49},
  {name:'A Side',subtitle:'Hostel courtyards',eye:[-505,59,307],target:[-363,4,115],fov:45}
]
export type Quality='Fast'|'Balanced'|'High'
export class World{
  renderer:T.WebGLRenderer
  camera=new T.PerspectiveCamera(48,1,.17,2950)
  scene=new T.Scene()
  static=new T.Group()
  palette=new Palette()
  sky:Sky
  scenery?:Scenery
  forest?:ReturnType<typeof vegetation>
  animateDetails?:ReturnType<typeof details>
  land:Land
  data:Campus
  dataSource:Campus
  quality:Quality='Balanced'
  clips:{obj:T.Object3D,c:T.Vector3,d:number}[]=[]
  constructor(canvas:HTMLCanvasElement,data:Campus,source:Campus=data){
    this.dataSource=source
    this.data=data
    this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
    this.sky=new Sky(this.scene,this.renderer,this.palette)
    this.land=new Land(data)
    this.scene.add(this.static)
    horizon(this.scene,this.palette)
    this.resize()
  }
  build(progress:(msg:string,value:number)=>Promise<void>){
    return (async()=>{
      await progress('Laying out the campus',.25)
      grounds(this.data,this.land,this.static,this.palette)
      await progress('Building the B-Dome',.47)
      buildings(this.data,this.static,this.palette,this.land)
      await progress('Planting the palms',.67)
      this.animateDetails=details(this.static,this.land,this.palette)
      this.forest=vegetation(this.data,this.land,this.static,this.palette)
      this.static.updateMatrixWorld(true)
      this.land.sight=new CameraSight(this.static)
      this.scenery=new Scenery(this.static)
      this.static.traverse(obj=>{
        obj.matrixAutoUpdate=false
        if(obj instanceof T.Mesh&&!this.scenery?.meshes.has(obj)&&Number.isFinite(obj.userData.range)){
          const s=obj instanceof T.InstancedMesh?obj.boundingSphere:obj.geometry.boundingSphere
          const c=s?.center.clone()||new T.Vector3()
          c.applyMatrix4(obj.matrixWorld)
          this.clips.push({obj,c,d:obj.userData.range+(s?.radius||0)})
        }
      })
      await progress('Lighting the plaza',.92)
      reflection(this.scene,this.renderer)
    })()
  }
  resize(){
    const {innerWidth:w,innerHeight:h}=window
    this.camera.aspect=w/h;this.camera.updateProjectionMatrix()
    this.renderer.setPixelRatio(Math.min(devicePixelRatio,this.quality==='Fast'?.82:this.quality==='High'?2:1.35))
    this.renderer.setSize(w,h,false)
  }
  setQuality(q:Quality){
    this.quality=q
    this.renderer.shadowMap.enabled=q!=='Fast'
    this.sky.setShadowSize(q==='High'?2048:1024)
    this.sky.span=0;this.resize()
  }
  lobby(i:number,t:number){
    const stage=stages[i]
    const cam=this.camera
    const slim=cam.aspect<1.18,phone=cam.aspect<.83
    cam.fov=stage.fov+(slim?8:0)+(phone?7:0)
    cam.near=1;cam.updateProjectionMatrix()
    cam.position.set(...stage.eye)
    const target=new T.Vector3(...stage.target)
    if(i===0){
      const u=phone?-3:slim?-17:-.154*cam.aspect*117
      target.set(...atFront(u,phone?0:8,9))
      cam.position.set(...atFront(-33+Math.sin(t*.061)*6,phone?23:29,phone?124:125))
    }else{
      cam.position.x+=Math.sin(t*.064)*6
    }
    cam.lookAt(target)
    return [target.x,target.z] as Point
  }
  render(focus:Point,span:number,t:number,dt:number){
    const eye=this.camera.position
    const inside=this.land.roomAt(eye.x,eye.z,eye.y)
    this.forest?.(this.camera,inside&&this.quality!=='High'?68:this.quality==='Fast'?115:this.quality==='High'?313:191)
    this.sky.shelter(this.camera,this.land,dt)
    this.sky.update(this.camera,focus,span,t,dt)
    this.animateDetails?.(t,this.sky.night,this.camera)
    const ratio=this.quality==='Fast'?.68:1
    const shadows=this.renderer.shadowMap
    this.scenery?.update(this.camera,ratio,shadows.enabled&&(shadows.needsUpdate||shadows.autoUpdate))
    for(const o of this.clips)o.obj.visible=o.c.distanceToSquared(this.camera.position)<(o.d*ratio)**2
    this.renderer.render(this.scene,this.camera)
  }
}
