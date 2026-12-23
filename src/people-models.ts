import * as T from 'three'
import {piece,contact} from './avatar.ts'
import {clamp,type Point} from './geo.ts'
import type {Meshes} from './mesh.ts'

export type Character={
  id:number,role:'professor'|'student',style:number,skin:number,shirt:number,
  colour:number,height:number,p:Point,h:number,heading:number,gait:number,pace:number,
  gesture:number,headTurn:number
}
const dark='#202329',paper='#fff2cf',ink='#29252a',white='#ffffff',silver='#a4b0b0'
const shirts=['#207997','#eb603c','#1e9483','#bc426c','#273853','#7a54b0','#ffb335','#f5edd8','#2571c2','#4d773a','#7b2941']
const shirtsFormal=['#accee1','#eee9d9','#a3c4bb','#f1cbad','#c5b6d9','#ebb6b2','#c0cdec']
const colours=['#253752','#764731','#427054','#a44a39','#1f4550','#9c732d','#222639']
const skins=['#d8945e','#ac623c','#eda673','#834933','#bc7848','#915439']
const tint=(list:string[])=>list.map(c=>new T.Color(c))
const casual=tint(shirts),formal=tint(shirtsFormal),bags=tint(colours),tones=tint(skins)
const hair=tint(['#2a2223','#201a20','#36232a','#201b1e','#413330'])
const facultyHair=tint(['#a5998d','#3d3030','#594741','#464344','#2e2729'])
const sneakers=tint(['#eee6d6','#dbdfd9','#faf4e2']),leather=tint(['#49352c','#2d3038','#241e22'])
const jeans=tint(['#2b4161','#576a79','#394660','#896855','#32333b'])
const slacks=tint(['#272d36','#3b3c44','#4c4543','#252935'])
const origin=new T.Vector3(),rot=new T.Quaternion(),scale=new T.Vector3(),angles=new T.Euler()
const world=new T.Matrix4(),temp=new T.Matrix4(),absolute=new T.Matrix4()

// One instanced draw per visible component, independent of the number of
// walkers. Buffers keep their allocation when people enter or leave a view.
class Part{
  mesh:T.InstancedMesh
  constructor(parent:T.Group,capacity:number,model:T.Mesh,name:string){
    const mesh=this.mesh=new T.InstancedMesh(model.geometry,model.material,capacity)
    mesh.name=name
    mesh.geometry.computeBoundingSphere()
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.frustumCulled=false
    mesh.receiveShadow=!Array.isArray(model.material)&&!model.material.transparent
    mesh.visible=false
    mesh.count=0
    parent.add(mesh)
  }
  put(x:number,y:number,z:number,pitch=0,yaw=0,roll=0,c?:T.Color){
    rot.setFromEuler(angles.set(pitch,yaw,roll,'YXZ'))
    temp.compose(origin.set(x,y,z),rot,scale.setScalar(1))
    this.mesh.setMatrixAt(this.mesh.count,absolute.multiplyMatrices(world,temp))
    if(c)this.mesh.setColorAt(this.mesh.count,c)
    this.mesh.count++
  }
  upload(){
    const m=this.mesh
    m.visible=m.count>0
    if(!m.visible)return
    for(const a of [m.instanceMatrix,m.instanceColor])if(a){
      a.clearUpdateRanges()
      a.addUpdateRange(0,m.count*a.itemSize)
      a.needsUpdate=true
    }
    // The software scene review and picking can request a fresh bound.
    m.boundingSphere=null
  }
}
export class PeopleModels{
  root=new T.Group()
  parts:Part[]=[]
  torso:Part
  student:Part
  teacher:Part
  collar:Part
  face:Part
  hair:Part[]
  glasses:Part
  file:Part
  sleeve:Part
  arm:Part
  forearm:Part
  hand:Part
  thigh:Part
  shin:Part
  shoe:Part
  shade:Part
  distant:Part
  distantLeg:Part
  distantGown:Part
  constructor(scene:T.Scene,capacity:number){
    this.root.name='People on campus'
    scene.add(this.root)
    const make=(name:string,draw:(m:Meshes)=>void,bilateral=false)=>{
      const part=new Part(this.root,capacity*(bilateral?2:1),piece(new T.Group(),draw),name)
      this.parts.push(part)
      return part
    }
    this.torso=make('Shirt',m=>{
      m.drum([0,0],-.04,.191,.216,.478,white,9)
      m.crown([0,.389,0],.25,.127,.193,white)
      m.drum([0,0],.432,.126,.105,.07,white,10)
    })
    this.student=make('Canvas backpack',m=>{
      m.box([0,.212],.015,.342,.382,.153,white,0,'leaf',true)
      m.crown([0,.391,.204],.184,.082,.082,white)
      m.box([0,.306],.052,.276,.168,.058,'#b9b7b3')
      m.box([0,.337],.185,.247,.018,.011,white)
      for(const s of [-1,1]){
        m.rod([s*.128,.436,-.15],[s*.124,.163,-.167],.021,'#c9bfb6',.024,4)
        m.rod([s*.128,.44,-.137],[s*.123,.482,.142],.024,white,.024,4)
        m.rod([s*.129,.209,-.149],[s*.201,.076,.149],.021,white,.021,4)
      }
    })
    this.collar=make('Polo collar',m=>{
      m.drum([0,0],.438,.138,.126,.043,paper,9)
      m.box([.065,.29],.263,.074,.045,.019,'#e8ac56')
      m.box([.065,.301],.273,.043,.012,.008,ink)
    })
    this.teacher=make('Faculty badge and pen',m=>{
      m.drum([0,0],-.032,.202,.201,.055,'#392d28',10)
      m.box([0,-.201],-.021,.069,.036,.017,'#c5ae78')
      for(const s of [-1,1]){
        m.tri([s*.107,.49,-.085],[s*.157,.433,-.154],[s*.052,.347,-.213],'#fffdf2')
        m.rod([s*.134,.437,-.176],[s*.025,.198,-.219],.014,'#184878',.014,4)
      }
      m.box([0,-.223],.069,.1,.141,.019,'#204e87')
      m.box([0,-.236],.079,.089,.095,.012,'#fffbdf')
      m.box([-.018,-.245],.116,.038,.046,.013,'#72819a')
      m.box([.02,-.245],.103,.026,.009,.013,'#637889')
      m.box([.137,-.181],.188,.093,.088,.026,'#e2ded6')
      m.box([.129,-.201],.243,.016,.094,.015,'#223745')
      m.box([.129,-.208],.325,.02,.022,.012,'#daba79')
      m.box([0,.219],.244,.033,.216,.025,'#d9d9d6')
    })
    this.file=make('Lecture notes',m=>{
      m.box([0,0],-.147,.27,.338,.065,white,0,'leaf',true)
      m.box([0,.036],-.131,.25,.302,.022,'#d8cdad')
      m.box([0,-.034],-.047,.142,.072,.016,'#f5ebcb')
    })
    this.face=make('Heads',m=>{
      m.crown([0,0,0],.203,.231,.196,white)
      m.drum([0,0],-.268,.093,.091,.129,white,7)
      m.crown([0,-.042,-.178],.026,.041,.034,'#eac5ad')
      for(const s of [-1,1]){
        m.crown([s*.182,-.012,.007],.045,.064,.046,white)
        m.crown([s*.067,-.01,-.177],.018,.024,.019,'#1e2028')
        m.rod([s*.042,.023,-.188],[s*.094,.026,-.17],.008,'#513e36',.007,4)
        m.rod([.036*s,-.091,-.164],[0,-.102,-.167],.007,'#754535',.007,4)
      }
    })
    this.glasses=make('Glasses',m=>{
      for(const s of [-1,1]){
        const side=.071*s
        for(const z of [-1,1]){
          m.box([side,-.206],-.015+z*.046,.124,.012,.019,dark)
          m.box([side+z*.056,-.206],-.057,.014,.093,.02,dark)
        }
        m.rod([s*.126,.006,-.207],[s*.197,.014,-.007],.008,ink,.011,4)
        m.box([side+.031,-.216],-.009,.013,.022,.007,silver)
      }
      m.box([0,-.207],-.007,.029,.012,.016,ink)
    })
    this.hair=Array.from({length:5},(_,i)=>make('Hair '+i,m=>{
      m.crown([0,.114,.043],.215,.157,.207,white)
      m.crown([0,.028,.125],.188,.176,.111,white)
      for(const s of [-1,1])m.crown([s*.161,.073,-.038],.035,.083,.113,white)
      if(i===0)m.crown([.036,.165,-.093],.177,.111,.129,white)
      if(i===1){
        m.crown([0,.098,.221],.119,.115,.144,white)
        m.crown([0,-.053,.242],.104,.213,.104,white)
      }
      if(i===2)for(let k=0;k<7;k++)m.crown([.163*Math.sin(k*.9),.127+.038*Math.cos(k*4),.158*Math.cos(k*.9)],.093,.112,.111,white)
      if(i===3){
        m.crown([0,-.143,-.046],.139,.119,.126,white)
        for(const k of [-1,1])m.crown([.124*k,-.088,-.067],.046,.076,.069,white)
      }
      if(i===4)m.crown([0,.145,.198],.147,.129,.13,white)
    }))
    this.sleeve=make('Short sleeves',m=>m.drum([0,0],-.273,.079,.093,.278,white,7),true)
    this.arm=make('Forearms',m=>m.drum([0,0],-.267,.046,.066,.271,white,6),true)
    this.forearm=make('Long sleeves',m=>{
      m.drum([0,0],-.243,.067,.072,.253,white,7)
      m.drum([0,0],-.265,.061,.061,.055,'#deddd5',7)
    },true)
    this.hand=make('Hands',m=>m.crown([0,0,0],.064,.081,.066,white),true)
    this.thigh=make('Thighs',m=>m.drum([0,0],-.425,.081,.108,.466,white,7),true)
    this.shin=make('Trouser legs',m=>m.drum([0,0],-.418,.069,.083,.446,white,7),true)
    this.shoe=make('Shoes',m=>{
      m.box([0,-.054],-.083,.146,.084,.239,white,0,'leaf',true)
      m.crown([0,-.053,-.123],.074,.071,.093,white)
      m.box([0,-.072],-.096,.155,.026,.268,'#908878')
    },true)
    this.distant=make('Distant walkers',m=>{
      m.crown([0,.708,0],.203,.244,.2,'#b9744d')
      m.crown([0,.814,.055],.222,.167,.2,ink)
      m.box([0,.206],.046,.34,.364,.155,'#31394a')
    })
    this.distantLeg=make('Distant stride',m=>{
      m.box([0,0],-.806,.164,.835,.173,'#324253')
      m.box([0,-.057],-.89,.158,.091,.244,'#c8bb9b')
    },true)
    this.distantGown=make('Distant shirts',m=>{
      m.drum([0,0],-.021,.204,.237,.489,white,6)
      for(const s of [-1,1])m.rod([s*.207,.391,0],[s*.26,-.098,-.06],.094,white,.058,5)
    })
    const flat=contact(1.13,.837)
    flat.geometry.rotateX(-Math.PI/2)
    this.shade=new Part(this.root,capacity,flat,'Foot shadows')
    this.parts.push(this.shade)
  }
  begin(){for(const part of this.parts)part.mesh.count=0}
  end(){for(const part of this.parts)part.upload()}
  person(a:Character,near:boolean,t:number){
    const {id,style,gesture}=a,teacher=a.role==='professor'
    const skin=tones[a.skin%tones.length],top=teacher?formal[a.shirt%formal.length]:casual[a.shirt%casual.length]
    const trouser=teacher?slacks[id%4]:jeans[id%5],shoes=teacher?leather[id%3]:sneakers[id%3]
    const swing=Math.sin(a.gait)*a.pace
    const bounce=.025*Math.abs(Math.cos(a.gait))*a.pace+.005*Math.sin(t*2.39+id)
    world.makeRotationY(-a.heading)
    world.scale(scale.setScalar(a.height))
    world.setPosition(a.p[0],a.h+.017,a.p[1])
    this.shade.put(0,.017,0)
    const waist=.904+bounce
    if(!near){
      this.distant.put(0,waist,0)
      this.distantGown.put(0,waist,0,0,0,0,top)
      for(const s of [-1,1])this.distantLeg.put(.102*s,waist,0,s*swing*.392)
      return
    }
    const nod=.073*Math.sin(t*3.1+id)
    this.torso.put(0,waist,0,0,0,0,top)
    if(teacher){
      this.teacher.put(0,waist,0)
      this.file.put(-.177,waist+.141,-.254,.108,0,.19,bags[id%bags.length])
    }else{
      this.student.put(0,waist,0,0,0,0,bags[a.colour%bags.length])
      this.collar.put(0,waist,0)
    }
    const hy=waist+.711
    this.face.put(0,hy,-.017,nod,a.headTurn,0,skin)
    this.hair[style].put(0,hy,-.017,nod,a.headTurn,0,teacher?facultyHair[style]:hair[style])
    if(teacher)this.glasses.put(0,hy,-.017,nod,a.headTurn)
    for(const s of [-1,1]){
      // Solve the two equal leg links in the sagittal plane. A planted
      // foot stays at floor level while the other swings past the knee.
      const footZ=-.31*s*swing
      const footY=.096+.149*Math.max(0,s*Math.cos(a.gait))*a.pace
      const u=waist-footY
      const bend=Math.acos(clamp(Math.hypot(footZ,u)/.872,0,1))
      const angle=Math.atan2(-footZ,u)
      this.thigh.put(s*.102,waist,0,angle+bend,0,0,trouser)
      this.shin.put(s*.102,waist-.436*Math.cos(angle+bend),-.436*Math.sin(angle+bend),angle-bend,0,0,trouser)
      this.shoe.put(s*.106,footY,footZ,0,0,0,shoes)
      const notes=teacher&&s<0,talk=s>0?gesture:0
      const shoulder=waist+.386,upper=notes?.281:-s*swing*.47+talk*.612
      const fore=notes?1.528:upper+.31+talk*(1.46+.14*Math.sin(t*5))
      const ex=.277*s,ey=shoulder-.276*Math.cos(upper),ez=-.276*Math.sin(upper)
      this.sleeve.put(.208*s,shoulder,0,upper,0,s*.232,top)
      const arm=teacher?this.forearm:this.arm
      arm.put(ex,ey,ez,fore,notes?-.347:0,0,teacher?top:skin)
      this.hand.put(ex+(notes?.087:0),ey-.269*Math.cos(fore),ez-.269*Math.sin(fore),fore,0,0,skin)
    }
  }
}
