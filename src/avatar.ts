import * as T from 'three'
import {clamp, type Point} from './geo.ts'
import {Meshes,texture,type Ink,type V} from './mesh.ts'

export const tones=['#f1bf94','#d79562','#aa643e','#814527','#603320']
export const shirts=['#ef6d3d','#14958b','#3363aa','#ffbf43','#8862aa','#e6eddf','#24384a','#d64a70']
export const bags=['#20364a','#95553c','#486345','#dec48d']
export const hairStyles=['Short','Ponytail','Curls','Cap']
export type Outfit={tone:number;shirt:number;hair:number;bag:number}
export const basicOutfit:Outfit={tone:1,shirt:0,hair:0,bag:0}
export type Pose={p:Point;h:number;heading:number;bike:boolean;speed:number;phase:number;wave:number;air:number}

const make=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const up=make(0,1,0)
const solid=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
let drop:T.MeshBasicMaterial|undefined
export function contact(width:number,depth:number){
  if(!drop)drop=new T.MeshBasicMaterial({
    map:texture(64,64,c=>{
      const gradient=c.createRadialGradient(32,32,2,32,32,32)
      gradient.addColorStop(0,'#10241299');gradient.addColorStop(.47,'#10241255');gradient.addColorStop(1,'#10241200')
      c.fillStyle=gradient;c.fillRect(0,0,64,64)
    }),transparent:true,depthWrite:false
  })
  const mesh=new T.Mesh(new T.PlaneGeometry(width,depth),drop)
  mesh.rotation.x=-Math.PI/2;mesh.renderOrder=3
  return mesh
}
export function piece(parent:T.Object3D,build:(m:Meshes)=>void){
  const m=new Meshes()
  build(m)
  const vertices:number[]=[],colors:number[]=[]
  for(const b of m.batches.values()){vertices.push(...b.vertices);colors.push(...b.col)}
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,solid)
  mesh.receiveShadow=true
  parent.add(mesh)
  return mesh
}
export function release(group:T.Object3D){
  group.traverse(o=>{if(o instanceof T.Mesh)o.geometry.dispose()})
  group.removeFromParent()
}
function limb(parent:T.Object3D,base:number,tip:number,color:Ink){
  const model=piece(parent,m=>m.drum([0,0],0,base,tip,1,color,9))
  return (p:T.Vector3,q:T.Vector3)=>{
    const dir=q.clone().sub(p)
    model.position.copy(p)
    model.scale.y=dir.length()
    model.quaternion.setFromUnitVectors(up,dir.normalize())
  }
}
// Two-link inverse kinematics keeps the ankle attached to each moving pedal.
function joint(root:T.Vector3,end:T.Vector3,dir:T.Vector3,upper:number,lower:number){
  const axis=end.clone().sub(root)
  const len=Math.max(.01,axis.length())
  axis.normalize()
  const u=clamp((upper**2-lower**2+len**2)/(2*len),.01,upper)
  const v=Math.sqrt(Math.max(0,upper**2-u**2))
  dir.addScaledVector(axis,-axis.dot(dir)).normalize()
  return root.clone().addScaledVector(axis,u).addScaledVector(dir,v)
}

export function bicycle(parent:T.Object3D,color:Ink='#f2a42c'){
  const root=new T.Group()
  parent.add(root)
  const wheel=(z:number)=>{
    const wheel=piece(root,m=>{
      for(let i=0;i<24;i++){
        const edge=(k:number,r:number):V=>[0,Math.cos(k*Math.PI/12)*r,Math.sin(k*Math.PI/12)*r]
        m.rod(edge(i,.338),edge(i+1,.338),.032,'#17242a',.032,6)
        m.rod(edge(i,.306),edge(i+1,.306),.012,'#b1bfc5',.012,4)
        if(i%2===0)m.rod([0,0,0],edge(i,.304),.005,'#d6dcdf',.005,3)
      }
      m.rod([-.069,0,0],[.069,0,0],.04,'#374750')
      m.box([0,.307],-.032,.066,.083,.034,'#ff9729')
    })
    wheel.position.set(0,.375,z)
    return wheel
  }
  const wheels=[wheel(.57),wheel(-.57)]
  piece(root,m=>{
    const metal='#384247'
    const crank:V=[0,.33,.08],seat:V=[0,.85,.215],steer:V=[0,.83,-.435]
    m.rod(crank,seat,.035,color);m.rod(crank,steer,.04,color);m.rod(steer,seat,.031,color)
    for(const k of [-1,1]){
      const hub:V=[k*.052,.375,.57]
      m.rod(crank,hub,.018,color);m.rod(hub,seat,.018,color)
      m.rod([k*.05,.375,-.57],steer,.021,color)
      m.rod([0,1.063,-.51],[k*.287,1.063,-.474],.021,metal)
      m.rod([k*.16,1.063,-.49],[k*.29,1.063,-.474],.026,'#141e24')
    }
    m.rod(steer,[0,1.063,-.51],.023,metal)
    m.rod([0,.77,.2],[0,.921,.232],.022,metal)
    m.crown([0,.922,.21],.127,.061,.185,'#252733')
    m.rod([-.09,.33,.08],[.09,.33,.08],.071,metal)
    m.rod([.061,.405,.08],[.061,.414,.57],.009,metal)
    m.rod([.061,.263,.08],[.061,.328,.57],.009,metal)
    m.box([0,.404],.878,.08,.056,.046,'#ff4c29')
  })
  const pedals=[-1,1].map(sign=>piece(root,m=>{
    m.rod([sign*.079,0,0],[sign*.079,.178,0],.018,'#616a69')
    m.box([sign*.13,0],.16,.117,.037,.084,'#293638')
  }))
  return {root,spin:(phase:number)=>{
    for(const wheel of wheels)wheel.rotation.x=-phase*2.32
    pedals.forEach((p,i)=>{p.position.set(0,.33,.08);p.rotation.x=-phase+i*Math.PI})
  }}
}

export class Avatar{
  root=new T.Group()
  body=new T.Group()
  head=new T.Group()
  cycle:ReturnType<typeof bicycle>
  limbs:ReturnType<Avatar['rig']>[]
  shade=contact(1.45,1.11)
  constructor(parent:T.Object3D,outfit:Outfit=basicOutfit){
    const skin=tones[outfit.tone],shirt=shirts[outfit.shirt],bag=bags[outfit.bag],hair='#271e23'
    parent.add(this.root);this.root.add(this.body,this.shade)
    this.body.add(this.head)
    this.cycle=bicycle(this.root)
    piece(this.body,m=>{
      // Shirt with a collar and a small contrasting sleeve band.
      m.drum([0,0],0,.192,.225,.41,shirt,10)
      m.crown([0,.393,0],.25,.113,.175,shirt)
      m.drum([0,0],.44,.1,.098,.129,skin,10)
      m.drum([0,0],.45,.145,.118,.041,'#f2e7ca',12)
      m.drum([0,0],-.04,.186,.19,.12,'#2a3b53',12)
      for(const s of [-1,1]){
        m.rod([.135*s,.453,-.12],[.139*s,.204,-.15],.021,bag)
        m.rod([.135*s,.454,-.12],[.135*s,.41,.196],.024,bag)
        m.rod([.135*s,.209,-.15],[.173*s,.086,.146],.021,bag)
      }
      m.box([0,.201],.015,.34,.381,.157,bag,0,'leaf',true)
      m.crown([0,.388,.2],.185,.082,.085,bag)
      m.box([0,.29],.056,.281,.172,.066,'#375269',0,'leaf',true)
      m.box([0,.325],.193,.27,.017,.012,'#e4ba77')
      m.box([0,.289],.303,.119,.068,.016,'#e8ac56')
      m.box([0,.299],.327,.064,.018,.009,'#784432')
    })
    piece(this.head,m=>{
      m.crown([0,0,0],.205,.235,.198,skin)
      m.crown([0,.102,.03],.226,.178,.214,hair)
      for(const s of [-1,1]){
        m.crown([s*.187,-.018,0],.05,.071,.046,skin)
        m.crown([s*.07,-.014,-.17],.021,.03,.019,hair)
        m.crown([s*.161,.057,-.028],.044,.088,.119,hair)
      }
      m.rod([-.035,-.094,-.169],[.035,-.094,-.169],.008,'#8d4936')
      if(outfit.hair===1){
        m.crown([0,.115,.199],.122,.12,.15,hair)
        m.crown([0,-.038,.24],.093,.245,.106,hair)
      }else if(outfit.hair===2){
        for(let j=0;j<9;j++)m.crown([.173*Math.sin(j*.7),.117+.045*Math.cos(j*4),.151*Math.cos(j*.7)],.116,.138,.115,hair)
      }else if(outfit.hair===3){
        m.crown([0,.165,0],.255,.163,.234,'#fff1d5')
        m.crown([0,.116,-.213],.197,.03,.124,shirt)
      }else m.crown([.051,.14,-.105],.179,.129,.114,hair)
    })
    this.head.position.set(0,.716,-.024)
    this.limbs=[-1,1].map(s=>this.rig(s,skin,shirt))
  }
  rig(s:number,skin:string,shirt:string){
    const thigh=limb(this.root,.109,.083,'#293957'),shin=limb(this.root,.084,.066,'#334667')
    const sleeve=limb(this.root,.096,.079,shirt),arm=limb(this.root,.069,.057,skin)
    const shoe=piece(this.root,m=>{
      m.box([0,-.061],-.081,.153,.09,.26,'#f0eee3',0,'leaf',true)
      m.crown([0,.004,0],.094,.084,.107,'#faf6ef')
      m.box([0,-.084],-.068,.158,.021,.215,'#e08d47')
    })
    const hand=piece(this.root,m=>m.crown([0,0,0],.07,.09,.069,skin))
    return (phase:number,bike:boolean,moving:number,wave:number,air:number)=>{
      const pos=this.body.position
      const sn=Math.sin(phase),cs=Math.cos(phase),el=air*.24
      const hip=pos.clone().add(make(s*.099,.016,0))
      const ankle=bike?make(s*.127,.439+cs*.178,.12-sn*.178):make(s*.12,.091+Math.max(0,-cs)*moving*.219+el*(s===1?1:.46),-.33*sn*moving+.15*air)
      const knee=joint(hip,ankle,make(s*.085,0,-1),.446,.433)
      thigh(hip,knee);shin(knee,ankle)
      shoe.position.copy(ankle);shoe.rotation.x=bike?cs*.13:-Math.max(0,-cs)*.46*moving
      const shoulder=make(s*.208,.386,0).applyEuler(this.body.rotation).add(pos)
      const waving=wave>0&&s===1&&!bike
      let wrist:T.Vector3
      if(waving)wrist=shoulder.clone().add(make(.245+Math.sin(wave*16)*.154,.49,.025))
      else if(bike)wrist=make(s*.223,1.077,-.477)
      else wrist=shoulder.clone().add(make(s*(.065+.35*air),-.536+.172*moving+.31*air,.24*sn*moving-.089))
      const elbow=joint(shoulder,wrist,make(s*.12,-.8,.55),.315,.308)
      sleeve(shoulder,elbow);arm(elbow,wrist)
      hand.position.copy(wrist)
    }
  }
  animate(state:Pose,t:number){
    const {p,h,bike,heading,phase,speed,wave,air}=state
    const moving=clamp(speed/2.5,0,1)
    this.root.position.set(p[0],h+.085,p[1]);this.root.rotation.y=-heading
    this.cycle.root.visible=bike
    this.shade.position.y=.042-air;this.shade.scale.y=bike?1.93:1
    if(bike)this.cycle.spin(phase)
    const jump=clamp(air*2.2,0,1)
    this.body.position.set(0,bike?1.024:.921+.044*Math.abs(Math.cos(phase))*moving+.006*Math.sin(t*2.1),bike?.196:0)
    this.body.rotation.set(bike?-.59:-.093*moving,.059*moving*Math.sin(phase),.029*moving*Math.sin(phase))
    this.head.rotation.x=bike?.44:.043*Math.sin(t*2.3)
    this.head.rotation.y=.047*Math.cos(t*.93)
    for(let i=0;i<2;i++)this.limbs[i](phase+i*Math.PI,bike,moving,wave,jump)
  }
}
