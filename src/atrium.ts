import * as T from 'three'
import {circle,offset,rect,front,mainAngle,TAU,type Point} from './geo.ts'
import {Meshes,label,point3,type Palette} from './mesh.ts'
import type {Land} from './land.ts'

const center:Point=[-1.97,-.15]
const ivory='#ece8d9'
const floorName='Atrium red granite'
export function foyer(g:T.Group,m:Meshes,trim:Meshes,land:Land,palette:Palette){
  // Shallow panels meet along the curve. Leave the adjacent openings free
  // for the cafeteria and academic passages on either side of the lift.
  for(const index of [-1,0,1]){
    const theta=mainAngle-Math.PI/2+index*.276,b=theta+Math.PI/2
    const c=offset(center,theta,9.74)
    const at=(u:number,z:number)=>offset(c,b,u,z)
    m.box(c,.122,2.719,3.636,.284,index?ivory:'#584641',b)
    land.barrier(rect(c,2.72,.3,b),3.78)
    if(index){
      m.box(at(0,.155),.282,2.616,3.162,.064,'#284749',b,'window')
      for(const x of [-1.3,-.65,0,.65,1.3])trim.box(at(x,.21),.235,.062,3.361,.074,ivory,b)
      for(let i=0;i<=5;i++)trim.box(at(0,.21),.215+.644*i,2.68,.067,.087,ivory,b)
    }else{
      m.box(at(0,.234),.159,1.67,2.276,.16,'#383536',b,'metal')
      for(const k of [-1,1]){
        m.box(at(k*.362,.351),.169,.704,2.176,.118,'#797f7c',b,'metal')
        trim.box(at(k*.382,.417),.163,.029,2.12,.018,'#a19e92',b,'metal')
        trim.box(at(k*1.02,.169),1.21,.126,.42,.081,'#a6a79e',b,'metal')
        for(const y of [1.307,1.455])trim.box(at(k*1.02,.216),y,.049,.047,.043,y>1.4?'#ec9840':'#fbda7c',b,'lamp')
        const pot=at(k*1.345,.568)
        trim.drum(pot,.125,.173,.254,.299,'#634636',10)
        for(let j=0;j<7;j++)trim.crown(point3(offset(pot,j*2.399,.144),.535+j*.017),.159,.238,.144,j%2?'#4a723c':'#62934f',j)
        land.post(pot,.239,.65)
      }
      trim.box(at(0,.221),2.513,.334,.18,.15,'#321c1b',b)
      label(g,'G',at(0,.319),2.608,b,.23,.173,'#231918','#ffd065')
      label(g,'LIFT',at(0,.191),2.99,b,.762,.281,'#665046','#efe9d9')
    }
  }
  upperLobby(g,m,trim,land)
  for(let j=0;j<24;j++){
    const angle=TAU*j/24
    const p=offset(center,angle,8.681)
    trim.drum(p,3.569,.141,.188,.067,'#fffef6',10,'lamp')
    trim.drum(p,3.645,.112,.111,.011,'#fffdf4',10,'lamp')
  }
  const surface=new Meshes()
  surface.flat(circle(center,9.962,64),.136,'#985e45','stone')
  const geo=surface.batches.get('stone')!.geometry()
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,map:palette.all.get('stone')!.map,shininess:63,
    specular:new T.Color('#86888b'),combine:T.MixOperation,reflectivity:.229})
  const floor=new T.Mesh(geo,mat)
  floor.receiveShadow=true
  floor.userData.range=42;floor.name=floorName
  g.add(floor)
}

// A small, one-time environment probe of our own geometry. It gives the
// polished floor a view-dependent sheen without re-rendering every frame.
export function reflection(scene:T.Scene,renderer:T.WebGLRenderer){
  const floor=scene.getObjectByName(floorName) as T.Mesh<T.BufferGeometry,T.MeshPhongMaterial>|undefined
  if(!(renderer instanceof T.WebGLRenderer)||!floor)return
  const camera=new T.CubeCamera(.11,21,new T.WebGLCubeRenderTarget(128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}))
  camera.position.set(center[0],1.33,center[1])
  floor.visible=false
  camera.update(renderer,scene)
  floor.visible=true
  floor.material.envMap=camera.renderTarget.texture
  floor.material.needsUpdate=true
}
function upperLobby(g:T.Group,m:Meshes,d:Meshes,land:Land){
  const a=mainAngle
  const brown='#69483d',grey='#575757',stone='#c5bdad'
  // The two upper landings lead around the open central void. The measured
  // component here is the map footprint. The widths and rise are inferred.
  // The OSM courtyard starts immediately behind the landing. A short
  // bridge ceiling spans the exposed gap above the two stair runs.
  m.box(front(0,-10.728),6.995,26.61,.237,4.148,ivory,a,'plaster',true)
  m.box(front(0,-12.53),3.843,26.3,3.161,.377,ivory,a,'plaster',true)
  for(const u of [-11.9,-6.57,-2.81,2.81,6.57,11.9]){
    d.drum(front(u,-10.74),6.927,.157,.212,.072,'#ffe8ad',10,'lamp')
  }
  for(const s of [-1,1]){
    m.box(front(13.02*s,-10.75),3.772,.344,3.369,3.47,ivory,a)
    m.box(front(4.95*s,-8.794),4.055,.39,2.98,.624,ivory,a)
    land.barrier(rect(front(4.124*s,-8.607),.39,1.159,a),3.69)
    // Jambs complete the curved reveal at the two sides of the lift.
    m.box(front(4.124*s,-8.607),.127,.378,3.48,1.131,ivory,a)
    m.box(front(4.124*s,-8.607),.12,.39,.191,1.159,'#724f42',a,'wood')
  }
  m.box(front(0,-10.669),3.828,7.517,.231,3.056,stone,a,'paving',true)
  m.box(front(0,-12.19),3.781,7.68,3.41,.215,'#eee4d6',a)
  for(const s of [-1,1]){
    m.box(front(2.634*s,-12.038),4.28,1.733,2.536,.123,brown,a)
    m.box(front(2.634*s,-11.95),4.379,1.593,2.331,.086,'#2d535c',a,'window')
    for(const y of [4.5,5.201,5.892,6.59])d.box(front(2.634*s,-11.88),y,1.605,.064,.068,ivory,a)
    d.box(front(2.634*s,-11.88),4.396,.054,2.296,.062,ivory,a)
    m.box(front(.393*s,-11.924),4.065,.776,2.212,.116,'#7b8183',a,'metal')
    m.box(front(.87*s,-11.921),4.074,.123,2.333,.14,grey,a,'metal')
    d.box(front(1.18*s,-12.013),5.18,.124,.353,.099,'#b1b6ae',a,'metal')
    d.box(front(1.18*s,-11.95),5.341,.053,.043,.061,'#ffe57c',a,'lamp')
    for(let j=0;j<4;j++){
      const u=s*(5.01+j*1.714)
      d.box(front(u,-12.31),2.01,1.126,3.986,.28,'#6d5949',a)
      d.box(front(u,-12.153),2.12,.953,3.777,.058,'#648793',a,'window')
      d.box(front(u,-12.11),2.12,.053,3.78,.052,ivory,a)
      for(const y of [3.188,4.36])d.box(front(u,-12.113),y,.985,.067,.071,ivory,a)
    }
  }
  m.box(front(0,-11.898),6.286,1.86,.146,.156,grey,a)
  label(g,'1',front(0,-11.918),6.641,a,.25,.181,'#312525','#ffd873')
  for(let i=0;i<32;i++){
    const angle=a-Math.PI/2+TAU*i/32
    const bearing=angle+Math.PI/2
    const c=offset(center,angle,10.178)
    if(i<3||i>29)continue
    const at=(u:number,z:number)=>offset(c,bearing,u,z)
    m.box(c,4.035,2.03,3,.149,'#e8dfd0',bearing)
    m.box(at(0,.111),4.041,2.011,.163,.115,brown,bearing,'wood')
    if(i%3===0){
      d.box(at(0,.113),4.065,1.273,2.406,.159,brown,bearing,'wood')
      d.box(at(0,.207),4.08,1.137,2.299,.072,'#926548',bearing,'wood')
      d.box(at(.436,.257),4.99,.055,.263,.087,'#d3bc96',bearing,'metal')
      d.box(at(0,.254),5.765,.52,.189,.041,'#2a5b4d',bearing)
    }else{
      d.box(at(0,.111),5.02,1.545,1.483,.106,brown,bearing)
      d.box(at(0,.175),5.078,1.431,1.351,.049,'#3c5d60',bearing,'window')
      d.box(at(0,.212),5.055,.065,1.447,.053,ivory,bearing)
      d.box(at(0,.215),5.863,1.461,.056,.068,ivory,bearing)
    }
  }
}
