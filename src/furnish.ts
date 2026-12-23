import {Mesh,PlaneGeometry,MeshBasicMaterial,ClampToEdgeWrapping,type Group} from 'three'
import {offset,rect,inside,nearLine,type Point} from './geo.ts'
import {Meshes,point3,label,texture,type Finish,type Palette} from './mesh.ts'
import {roomPoint,type Room} from './rooms.ts'
import type {Land} from './land.ts'

export const alabaster='#f7f0df', iron='#3b464b', silver='#b9c4c1', navy='#22516c', timber='#8b593c', oak='#d49557', paper='#fff9ef',teal='#19594e',tile='#bbb9a9'
const floorLevel=.142
/** All dimensions use metres. Y is the bottom of each piece, measured from the finished floor. */
export class RoomBuilder{
  g:Group
  land:Land
  room:Room
  body=new Meshes()
  detail=new Meshes()
  w:number
  d:number
  h:number
  a:number
  start:number
  shadows:number[][]=[]
  constructor(g:Group,land:Land,r:Room){
    this.g=g;this.land=land;this.room=r;this.start=g.children.length
    this.w=r.width;this.d=r.depth;this.h=r.height-floorLevel;this.a=r.angle
    this.body.flat(r.p,floorLevel,r.floor,['gym','squash','med-room','reception','badminton'].includes(r.id)?'wood':'paving',[],r.angle)
    this.body.flat(r.p,r.height-.017,['auditorium','seminar'].includes(r.id)?'#665777':'#f6f1de','plaster',[],r.angle)
    // Thin perimeter skirting ends on either side of the openings.
    for(const sign of [-1,1]){
      for(const axis of [true,false]){
        const len=axis?this.w:this.d
        for(let j=0;j<Math.floor(len);j++){
          const u=(j+.5)*len/Math.floor(len)-len*.5
          const x=axis?u:sign*(this.w*.5-.035),z=axis?sign*(this.d*.5-.035):u
          if(r.doors.some(o=>inside(...this.at(x,z),o)||nearLine(...this.at(x,z),o,true)<.4))continue
          if(land.insideWall(...this.at(x+(axis?0:sign*.12),z+(axis?sign*.12:0)))){
            this.box(x,z,0,axis?len/Math.floor(len):.072,.109,axis?.072:len/Math.floor(len),'#756359','stone')
          }
        }
      }
    }
  }
  at(x:number,z:number){return roomPoint(this.room,x,z)}
  pos(x:number,z:number,y:number){return point3(this.at(x,z),floorLevel+y)}
  box(x:number,z:number,y:number,w:number,h:number,d:number,color:string,finish:Finish='plaster',solid=false,angle=0){
    if(h<=0||w<=0||d<=0)return
    const p=this.at(x,z)
    const mesh=w*d<.6&&h<1.6?this.detail:this.body
    mesh.box(p,y+floorLevel,w,h,d,color,this.a+angle,finish==='lamp'?'panel':finish,true)
    if(solid&&y<.27)this.shadows.push([x,z,w,d,angle])
    if(solid)this.land.barrier(rect(p,w,d,this.a+angle),floorLevel+y+h)
  }
  barrier(x:number,z:number,w:number,d:number,h=1.15,angle=0){
    this.shadows.push([x,z,w,d,angle])
    this.land.barrier(rect(this.at(x,z),w,d,this.a+angle),h+floorLevel)
  }
  pad(x:number,z:number,w:number,d:number,y:number,ink:string,f:Finish='stone'){
    const p=rect(this.at(x,z),w,d+.004,this.a)
    this.body.block(p,floorLevel,y,ink,f)
    this.land.pads.add({p,h:y+floorLevel},p,.1)
  }
  line(x:number,z:number,u:number,v:number,y:number,width:number,color:string){
    this.body.beam(this.at(x,z),this.at(u,v),floorLevel+y,.009,width,color,'paint')
  }
  pipe(x:number,z:number,y:number,u:number,v:number,t:number,r:number,color=iron,finish:Finish='metal'){
    this.detail.rod(this.pos(x,z,y),this.pos(u,v,t),r,color,r,6,finish)
  }
  disk(x:number,z:number,y:number,r:number,h:number,ink:string,f:Finish='metal',n=10){
    this.detail.drum(this.at(x,z),floorLevel+y,r,r,h,ink,n,f==='lamp'?'panel':f)
  }
  sign(text:string,x:number,z:number,y:number,w:number,h:number,rotation=0,bg=teal,fg=paper){
    return label(this.g,text,this.at(x,z),floorLevel+y,this.a+rotation,w,h,bg,fg)
  }
  lights(dx=3.8,dz=3.65,drop=.16,light='#fffbe6',size=.69){
    const nx=Math.max(1,Math.floor(this.w/dx)),nz=Math.max(1,Math.floor(this.d/dz))
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const x=this.w*((i+.5)/nx-.5),z=this.d*((j+.5)/nz-.5)
      this.box(x,z,this.h-drop-.052,size+.136,.122,size+.136,'#9d9c91','metal')
      this.box(x,z,this.h-drop-.076,size,.058,size,light,'lamp')
    }
  }
  door(x:number,side:number,w:number,name:string,glass=true,y=0,trim=timber,height=2.92){
    const z=(this.d*.5-.045)*side
    for(const s of [-1,1]){
      const q=x+s*w/2
      this.box(q,z,y,.146,height,.32,trim,'wood',true)
      this.box(q-s*.103,z-side*.63,y,.086,height-.062,1.27,glass?'#5f888e':alabaster,glass?'window':'wood',true)
      this.box(q-s*.103,z-side*1.23,y,.105,height-.062,.079,trim,'metal')
      for(const t of [.13,height-.3])this.box(q-s*.103,z-side*.63,y+t,.096,.148,1.23,trim,'metal')
      this.box(q-s*.197,z-side*1.01,y+.93,.097,.46,.066,silver,'metal')
    }
    const top=this.h-y-height
    if(top>.04)this.box(x,z,y+height,w+.84,top,.34,this.room.wall)
    this.box(x,z,y+height-.07,w+.21,.18,.38,trim,'wood')
    const a=side<0?Math.PI:0
    this.sign(name,x,z+side*.212,y+height+.264,Math.min(w+.23,4.41),.416,a)
    this.sign('EXIT',x,z-side*.213,y+height+.234,1.06,.316,a+Math.PI,'#19654c')
  }
  board(x:number,z:number,y:number,w:number,h:number,c='#245145',a=0){
    this.box(x,z,y,w+.14,h+.13,.104,timber,'wood',false,a)
    this.box(x,z,y+.057,w,h,.132,c,'paint',false,a)
    this.box(x,z,y-.036,w+.18,.077,.31,alabaster,'metal',false,a)
  }
  seat(x:number,z:number,angle=0,y=0,c=navy){
    if(!y)this.shadows.push([x,z,.466,.497,angle])
    const p=(u:number,v:number)=>offset([x,z],angle,u,v)
    this.box(x,z,y,.062,.423,.064,iron,'metal')
    this.box(x,z,y+.04,.39,.041,.41,iron,'metal',false,angle)
    this.box(x,z,y+.417,.485,.11,.479,c,'metal',false,angle)
    this.box(...p(0,.225),y+.465,.456,.474,.094,c,'metal',false,angle)
  }
  table(x:number,z:number,w:number,d:number,color=oak,h=.813,solid=true){
    this.box(x,z,h-.081,w,.081,d,color,'wood')
    for(const s of [-1,1])for(const t of [-1,1])this.box(x+s*(w*.5-.105),z+t*(d*.5-.105),0,.064,h-.05,.064,iron,'metal')
    if(solid)this.barrier(x,z,w,d,h)
  }
  plant(x:number,z:number,t=1){
    this.shadows.push([x,z,.45*t,.45*t,0])
    this.detail.drum(this.at(x,z),.143,.206*t,.31*t,.46*t,'#ae5739',10,'stone')
    for(let i=0;i<7;i++){
      const p=offset(this.at(x,z),i*2.4,.18*t)
      this.detail.crown(point3(p,.14+t*(.84+i*.044)),t*.23,t*(.46+i*.022),t*.166,i%2?'#578e44':'#296c45',i)
    }
    this.land.post(this.at(x,z),.292*t,1.22*t)
  }
  // A single transparent light map per floor anchors furniture, including
  // objects below the sun shadow map and rooms under other storeys.
  indirect(){
    const sx=Math.min(12,368/Math.max(this.w,this.d))
    const tex=texture(Math.ceil(this.w*sx),Math.ceil(this.d*sx),c=>{
      c.scale(c.canvas.width/this.w,c.canvas.height/this.d)
      c.translate(this.w*.5,this.d*.5)
      c.lineJoin='round'
      const shade=(x:number,z:number,w:number,d:number,a=0,border=false)=>{
        c.save();c.translate(x,z);c.rotate(a)
        const soft=Math.min(1,Math.sqrt(w*d)*.81)
        if(!border){
          c.fillStyle='rgba(38,24,21,.11)'
          c.fillRect(-w/2,-d/2,w,d)
        }
        for(const [width,opacity] of [[1.35,.035],[.75,.047],[.42,.078],[.23,.096],[.106,.118]]){
          c.strokeStyle='rgba(40,33,31,'+opacity+')'
          c.lineWidth=width*soft
          c.strokeRect(-w/2,-d/2,w,d)
        }
        c.restore()
      }
      shade(0,0,this.w,this.d,0,true)
      for(const [x,z,w,d,a] of this.shadows)shade(x,z,w,d,a)
    })
    tex.wrapS=tex.wrapT=ClampToEdgeWrapping
    const mat=new MeshBasicMaterial({map:tex,transparent:true,depthWrite:false})
    const plane=new Mesh(new PlaneGeometry(this.w,this.d).rotateX(-Math.PI/2),mat)
    plane.rotation.y=-this.a
    plane.position.set(this.room.c[0],floorLevel+.004,this.room.c[1])
    plane.name='Indoor contact shading';plane.userData.range=44
    this.g.add(plane)
  }
  finish(palette:Palette){
    this.indirect()
    this.body.put(this.g,palette,false,true,58)
    this.detail.put(this.g,palette,false,true,27)
    // A player standing at the door can see in. Distant rooms are culled as a unit.
    for(let i=this.start;i<this.g.children.length;i++){
      const o=this.g.children[i]
      o.userData.room=this.room.id
      o.userData.range=Math.min(o.userData.range,61)
    }
  }
}
