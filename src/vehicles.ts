import * as T from 'three'
import {contact,piece} from './avatar.ts'
import {TAU,type Point} from './geo.ts'
import type {Meshes,V} from './mesh.ts'

export type VehicleKind='car'|'motorbike'
export const paints=['#ebece6','#2977a1','#c14032','#495758','#e5913a','#95aaa9','#17434a','#872e33']
export const dimensions={car:{length:4.18,width:1.93,r:.324,axle:1.286,height:1.62},motorbike:{length:2.12,width:.82,r:.313,axle:.719,height:1.91}}
const ink='#22292d',tyre='#1e2023',glass='#294552',steel='#b7c3c6',ivory='#fff8d4',stop='#eb3231',amber='#ffa231'

// Every vehicle faces local +X. Each axle is a separate mesh whose
// angular displacement is the distance travelled divided by tyre radius.
function axle(m:Meshes,kind:VehicleKind){
  const car=kind==='car',r=dimensions[kind].r,segments=car?14:16
  const hub=car?.728:0,d=car?.111:.069
  for(const s of [-1,1]){
    const v=(i:number,t:number,z:number):V=>[Math.cos(TAU*i/segments)*t,Math.sin(TAU*i/segments)*t,s*(hub+z)]
    const z=d+.004
    for(let i=0;i<segments;i++){
      const j=i+1
      m.quad(v(i,r,0),v(j,r,0),v(j,r,d*.73),v(i,r,d*.73),tyre)
      m.quad(v(i,r,d*.73),v(j,r,d*.73),v(j,r*.91,d),v(i,r*.91,d),'#303239')
      m.quad(v(i,r*.91,d),v(j,r*.91,d),v(j,r*.69,d),v(i,r*.69,d),tyre)
      m.quad(v(i,r*.69,z),v(j,r*.69,z),v(j,r*.61,z),v(i,r*.61,z),car?steel:'#585b60')
      if(car)m.tri([0,0,s*(hub+d)],v(i,r*.623,d),v(j,r*.623,d),ink)
      if(i%2===0)m.quad(v(i,r*.635,d+.009),v(i+.59,r*.635,d+.009),v(i+.77,r*.217,d+.009),v(i-.43,r*.217,d+.009),car?steel:'#95999c')
      m.tri([0,0,s*(hub+d+.016)],v(i,r*.246,d+.015),v(j,r*.246,d+.015),steel)
    }
    m.rod([0,0,s*(hub-.066)],[0,0,s*(hub+d+.015)],.064,ink,.066,8)
  }
}

function car(m:Meshes,paint:string,sedan:boolean){
  // Ring sections give the bonnet, shoulders and bumpers their taper.
  const section=(x:number,w:number,low:number,top:number):V[]=>[
    [x,low,-w*.88],[x,low+.11,-w],[x,top-.135,-w],[x,top,-w*.892],
    [x,top,w*.892],[x,top-.135,w],[x,low+.11,w],[x,low,w*.88]
  ]
  const rings=[section(-2,.75,.306,.87),section(-1.82,.856,.242,1.011),section(-.42,.875,.233,.988),section(1.011,.863,.236,.902),section(1.86,.827,.256,.794),section(2.031,.722,.312,.725)]
  rings.forEach((r,i)=>{
    for(let j=0;j<8;j++){
      const k=(j+1)%8
      if(i)m.quad(r[j],r[k],rings[i-1][k],rings[i-1][j],j===7?ink:paint,'metal',.91,1.07)
      if(i===0||i===rings.length-1)m.tri([r[0][0],.514,0],r[j],r[k],paint,'metal')
    }
  })
  const rear=sedan?-1.542:-1.841,roof=sedan?1.434:1.533,back=sedan?-.91:-1.39
  m.quad([back,roof,-.603],[.233,roof,-.608],[.233,roof,.608],[back,roof,.603],paint,'metal')
  m.quad([.233,roof,-.608],[1.035,.911,-.754],[1.035,.911,.754],[.233,roof,.608],glass,'window',.69,1.34)
  m.quad([back,roof,-.603],[rear,1.021,-.731],[rear,1.021,.731],[back,roof,.603],glass,'window')
  for(const s of [-1,1]){
    const a:V=[rear,.997,s*.747],b:V=[back,roof,s*.607],c:V=[.233,roof,s*.608],d:V=[1.03,.9,s*.757]
    m.quad(a,b,c,d,glass,'window',.69,1.23)
    m.rod(a,b,sedan?.076:.099,paint,.067,6)
    m.rod(c,d,.044,paint,.054,6)
    m.rod(b,c,.041,paint,.036,6)
    m.rod(a,d,.033,ink,.025,5)
    m.rod([-.365,.974,.774*s],[-.463,roof,.61*s],.036,ink,.048,5)
    m.rod([.881,.913,.751*s],[.871,.939,.927*s],.032,ink)
    m.crown([.868,.969,.94*s],.127,.077,.104,paint)
    m.box([.774,.945*s],.938,.016,.066,.132,steel)
    m.box([.01,.877*s],.305,1.721,.058,.035,ink)
    for(const x of [-1.009,-.111])m.box([x,.874*s],.792,.153,.037,.024,steel)
    m.box([1.983,.568*s],.59,.107,.136,.327,ivory)
    m.box([1.928,.759*s],.594,.119,.106,.081,amber)
    m.box([1.966,.597*s],.392,.147,.066,.149,ivory)
    m.box([-1.997,.584*s],.663,.112,.206,.286,stop)
    m.box([-2.055,.581*s],.724,.024,.044,.26,ivory)
    m.box([-1.998,.587*s],.414,.094,.064,.214,stop)
    for(const x of [-1.286,1.286]){
      for(let j=0;j<8;j++){
        const arch=(k:number,r:number):V=>[x+Math.cos(k*Math.PI/8)*r,.323+Math.sin(k*Math.PI/8)*r,.884*s]
        m.quad(arch(j,.372),arch(j+1,.372),arch(j+1,.316),arch(j,.316),ink)
      }
    }
  }
  // Wheel faces sit just outside the fenders.
  m.box([2.037,0],.396,.036,.299,.85,ink)
  for(let k=0;k<4;k++)m.box([2.059,0],.493+k*.044,.022,.011,.767,steel)
  m.box([2.081,0],.402,.025,.122,.487,'#f5f1df')
  m.box([-2.01,0],.53,.035,.12,.46,ivory)
  m.box([-2.021,0],.331,.04,.084,1.404,ink)
  m.box([-1.984,0],.878,.053,.038,.411,steel)
  m.rod([-.741,roof,0],[-.839,roof+.119,0],.019,ink,.008,4)
}

function motorbike(m:Meshes,paint:string,rider:boolean,index:number){
  // Naked road bike with exposed engine, saddle, sculpted tank and fork.
  m.rod([-.234,.432,0],[.36,.91,0],.073,ink,.067)
  m.rod([-.69,.799,0],[.33,.837,0],.066,ink)
  m.box([.043,0],.309,.439,.277,.338,ink,0,'metal',true)
  for(let i=0;i<5;i++)m.box([.061,0],.488+i*.046,.332,.025,.36,steel)
  m.crown([.064,.848,0],.369,.251,.245,paint)
  m.drum([.077,0],1.073,.049,.054,.021,steel,8)
  m.crown([-.416,.821,0],.462,.097,.193,ink)
  m.rod([-.941,.87,0],[-.345,.716,0],.077,paint,.154,7)
  m.box([-.934,0],.795,.08,.106,.183,stop)
  m.box([-.925,0],.656,.055,.13,.238,ivory)
  m.rod([.435,.917,0],[.668,.917,0],.147,ink,.129,10)
  m.drum([.452,0],.952,.137,.141,.119,paint,9)
  m.rod([.426,1.083,0],[.383,1.166,0],.023,steel)
  m.rod([.38,1.14,-.357],[.38,1.14,.357],.021,ink)
  for(let j=0;j<14;j++){
    const pt=(i:number):V=>[.672,.917+.118*Math.cos(i*TAU/14),.118*Math.sin(i*TAU/14)]
    m.tri([.689,.917,0],pt(j),pt(j+1),ivory)
  }
  for(const s of [-1,1]){
    m.rod([.719,.313,.1*s],[.416,1.073,.129*s],.03,steel,.047,6)
    m.rod([-.719,.313,.113*s],[.019,.361,.119*s],.047,'#42464d')
    m.rod([-.682,.333,.12*s],[-.464,.766,.126*s],.039,steel)
    m.rod([.408,1.102,s*.211],[.43,1.34,s*.335],.014,ink)
    m.crown([.424,1.355,s*.338],.037,.057,.072,ink)
    m.crown([.511,.921,s*.186],.056,.041,.044,amber)
    m.crown([-.946,.806,s*.132],.033,.037,.051,amber)
    m.rod([-.106,.371,.127*s],[-.106,.371,.296*s],.028,ink)
    m.rod([.593,.64,.111*s],[.904,.571,.11*s],.03,paint)
    m.crown([.029,.399,.162*s],.127,.127,.039,steel)
  }
  m.rod([-.122,.297,.214],[-.833,.465,.219],.052,steel,.082,8)
  m.rod([.724,.636,-.104],[.724,.636,.104],.064,paint)
  if(!rider){
    m.rod([-.18,.359,.06],[-.281,.011,.338],.021,ink)
    return
  }
  const coat=['#364f69','#b15433','#31534b','#594562'][index%4],helmet=index%3===1?'#f3eade':'#242733'
  m.rod([-.284,.907,0],[-.153,1.407,0],.176,coat,.241,9)
  m.rod([-.164,1.347,0],[-.115,1.558,0],.092,'#9b5c39')
  m.crown([-.074,1.673,0],.247,.244,.218,helmet)
  m.crown([.058,1.682,0],.163,.141,.213,'#344d5d')
  m.crown([.067,1.556,0],.153,.071,.181,helmet)
  for(const s of [-1,1]){
    m.rod([-.268,.907,.118*s],[.079,.729,.246*s],.112,'#334057',.091)
    m.rod([.079,.729,.246*s],[-.129,.441,s*.219],.091,'#384863',.067)
    m.box([-.081,s*.222],.382,.262,.098,.138,'#493f3a',0,'metal',true)
    m.rod([-.16,1.421,s*.146],[.064,1.17,s*.302],.102,coat,.079)
    m.rod([.064,1.17,s*.302],[.367,1.143,s*.306],.08,coat,.061)
    m.crown([.381,1.14,s*.296],.073,.071,.064,ink)
  }
}

type Model={body:T.Mesh,axle:T.Mesh}
const models=new Map<string,Model>()
const axles=new Map<VehicleKind,T.Mesh>()
function template(kind:VehicleKind,index:number,moving:boolean){
  const key=kind+index+moving
  let cached=models.get(key)
  if(cached)return cached
  const group=new T.Group(),paint=paints[index%paints.length]
  const body=piece(group,m=>kind==='car'?car(m,paint,index%3===1):motorbike(m,paint,moving,index))
  if(!axles.has(kind))axles.set(kind,piece(group,m=>axle(m,kind)))
  const wheels=axles.get(kind)!
  for(const o of [body,wheels]){
    o.geometry.computeBoundingSphere()
    o.name=kind
    o.castShadow=true
    o.userData.range=kind==='car'?153:104
  }
  cached={body,axle:wheels}
  models.set(key,cached)
  return cached
}

export function vehicleModel(kind:VehicleKind,index:number,moving:boolean){
  const {body,axle}=template(kind,index,moving),d=dimensions[kind]
  const root=new T.Group(),shell=body.clone()
  root.userData.vehicle=kind
  root.name=moving?'Moving '+kind:'Parked '+kind
  root.add(shell)
  const wheels=[-1,1].map(s=>{
    const wheel=axle.clone()
    wheel.position.set(d.axle*s,d.r,0)
    if(kind==='car')wheel.scale.z=1.086
    root.add(wheel)
    return wheel
  })
  const shadow=contact(d.length*1.5,d.width*1.52)
  shadow.position.y=.023
  shadow.userData.range=80
  root.add(shadow)
  return {root,shell,wheels,shadow}
}
