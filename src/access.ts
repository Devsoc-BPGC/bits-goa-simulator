import {courts} from './courts.ts'
import {layouts} from './rooms.ts'
import {galleries,flights,nab,type Gallery,type Flight} from './levels.ts'
import clip from 'polygon-clipping'
import {area,buildingInfo,circle,distance,edges,front,lerp,nearLine,rect,type Building,type Campus,type Point,type Ring} from './geo.ts'

export type Region={p:Ring;holes:Ring[]}
export type Storey={bottom:number,top:number,walls:Region[],open:Region[]}
export type Concourse={walls:Region[],open:Region[],height:number}
export type Passage={p:Ring,width:number,zone:'core'|'nab'|'shops'|'care'|'hostel'}
const line=(zone:Passage['zone'],width:number,...p:Point[]):Passage=>({p,width,zone})

// Hand-fitted walkways. The positions are in the same local metre grid as
// the map. The tour's GPS fixes mark camera locations, not walls or doors.
export function corridors():Passage[]{
  const core=(w:number,...pts:Point[])=>line('core',w,...pts)
  const east=(w:number,...pts:Point[])=>line('nab',w,...pts)
  return [
    core(6.9,front(-3.48,31),front(-3.48,5),[-2,0]),
    // The two side passages reach the stair toes without crossing a rail.
    ...[-1,1].flatMap(k=>[
      core(3.71,front(5*k,-5.1),front(8.58*k,-7.241),front(12.29*k,-7.245),front(12.33*k,-10.77)),
      core(3.42,front(12.32*k,-10.75),front(3.65*k,-10.75))
    ]),
    core(5,[-3,-1],[-5,-13],[-7,-23],[-16,-25]),
    core(4,[-6,-14],[3,-12],[11,-13],[19,-13]),
    core(4.25,[-2,0],[17,19],[24,26],[29,46],[27,62],[32,83]),
    core(4.15,[18,20],[23,26],[51,19],[54,33],[58,46],[44,50]),
    core(4,[53.7,32.5],[55.9,41.4]),
    core(4.4,[51,19],[66,15],[76,10],[86,14],[102,9],[120,5]),
    core(4.5,[-2,0],[-28,-26],[-43,-30],[-63,-30],[-88,-35]),
    core(4.05,[-7,-23],[-15,-28],[-25,-30],[-28,-26]),
    core(4.1,[-28,-26],[-23,-48],[-18,-65],[-22,-73],[-14,-82],[-18,-98],[-18,-120]),
    core(3.9,[-18,-98],[-8,-101],[5,-101],[17,-108]),
    core(4.35,[-18,-116],[-41,-122],[-55,-138],[-73,-142],[-84,-163]),
    core(4.35,[-55,-138],[-71,-80],[-93,-86],[-107,-103],[-132,-111],[-141,-144]),
    core(3.9,[-65,-31],[-57,-61],[-71,-80]),
    east(5.3,[227,33],[236,50],[240,60],[245,69],[251,91],[250,105],[250,118]),
    east(4.3,[245,69],[233,72],[226,70],[220,57],[212,59],[204,61]),
    east(4.45,nab(-14,-4.3),nab(-14,-13),nab(-9,-15)),
    east(4.1,nab(-.5,30),nab(9,30),nab(15,30)),
    east(4,[251,91],[238,94],[233,95],[227,74],[233,72]),
    east(4.1,[251,91],[256,97],[257,97],[266,96]),
    east(5,[234,104],[243,102],[250,101]),
    east(4.6,[169,49],[178,82],[191,94],[196,115],[200,130]),
    east(3.9,[200,39],[210,76],[215,97],[222,122]),
    east(4.6,[249,117],[257,134],[261,145],[266,157]),
    east(4,[257,134],[269,131],[262,102],[257,97]),
    line('shops',5.5,[-387,91],[-395,85],[-406,77],[-418,70],[-433,61],[-442,55]),
    line('shops',5,[-406,77],[-415,92],[-423,105]),
    line('shops',4.2,[-428,83],[-419,72],[-401,62])
  ]
}

function expanded({p,width}:Passage){
  const polygons:Ring[][]=[]
  edges(p,(a,b)=>{
    if(distance(a,b)<.1)return
    const ang=Math.atan2(b[1]-a[1],b[0]-a[0])
    polygons.push([rect(lerp(a,b,.5),distance(a,b)+.035,width,ang)])
  },false)
  for(const c of p)polygons.push([circle(c,width/2,12)])
  return polygons
}

function clean(regions:Ring[][]):Region[]{
  // polygon-clipping includes the terminal vertex. Three's shape triangulator
  // expects a ring with an implicit closing edge, including for every hole.
  return regions.map(p=>{
    const [outer,...holes]=p.map(r=>r.slice(0,-1))
    return {p:outer,holes}
  }).filter(s=>s.p.length>=3&&Math.abs(area(s.p))>.04)
}
// The western gable overlaps the map's AUGSD polygon. Only the floor above
// the office spans the complete rectangle. Physics and drawing share this cut.
export function wingFootprint(data:Campus,sign:number){
  const rectWing=rect(front(-3.48+sign*25.4,19.38),8.95,9.1,Math.PI/4)
  const room=data.rooms?.find(r=>r.id==='augsd')
  return sign<0&&room?clean(clip.difference([rectWing],[room.p])):[{p:rectWing,holes:[]}]
}
function carve(b:Building,geoms:Ring[][],height:number){
  const poly=[b.p,...b.holes]
  const open=clean(clip.intersection(poly,geoms))
  if(open.length)b.ground={walls:clean(clip.difference(poly,geoms)),open,height}
}
export const intersects=(p:Point,roads:Passage[],size=0)=>roads.some(r=>nearLine(...p,r.p)<=r.width/2+size)

export function connect(data:Campus){
  const all=data.passages=corridors()
  const decks=galleries(),stairs=flights()
  const openings=new Map<number,{merged:Ring[][],height:number}>()
  for(const zone of ['core','nab','shops'] as const){
    const raw=all.filter(q=>q.zone===zone).flatMap(expanded)
    if(zone==='core'){
      raw.push([circle([-1.97,-.15],10.2,40)],[rect([11,-12.7],13,10.6,-.24)])
    }
    if(zone==='nab')raw.push([rect([241,82],11.4,23,-.26)],[rect([237,99],11.1,8.6,-.26)])
    // Rounding to a millimetre keeps touching polygon edges stable on all engines.
    const polys=raw.map(p=>p.map(r=>r.map(([x,z]):Point=>[Math.round(x*1000)/1000,Math.round(z*1000)/1000])))
    const merged=clip.union(polys[0],...polys.slice(1))
    for(const b of data.buildings){
      if(zone==='core'&&[360813921,374527282].includes(b.id))openings.set(b.id,{merged,height:3.85})
      if(zone==='nab'&&(b.id>=1257355121&&b.id<=1257355127||b.name.startsWith('DLT')))openings.set(b.id,{merged,height:3.83})
      if(zone==='shops'&&b.id===360813877)openings.set(b.id,{merged,height:3.36})
    }
  }
  const rooms=data.rooms=layouts()
  for(const b of data.buildings){
    const here=rooms.filter(r=>r.building===b.id)
    if(b.id===1489509108){
      const deck:Point=[268.92,169.7]
      const a=2.864
      const entrance:Point=[deck[0]-3.41*Math.sin(a),deck[1]+3.41*Math.cos(a)]
      carve(b,clip.union([rect(deck,7.94,6.95,a)],[rect(entrance,3.008,3.12,a)]),3.04)
      continue
    }
    const court=courts[b.name]
    if(court){
      const passage:Passage={zone:'hostel',p:court,width:3.61}
      const cut=expanded(passage)
      openings.set(b.id,{merged:clip.union(cut[0],...cut.slice(1)),height:3.08})
      all.push(passage)
    }
    const original=openings.get(b.id)
    if(!here.length){
      if(original)carve(b,original.merged,original.height)
      continue
    }
    const cuts=here.flatMap(r=>[r.p,...r.doors].map(q=>[q]))
    // Retain the full passage at entrances. Rounding the intersection of a
    // passage with the outside wall would leave paper-thin closed doorways.
    const rounded=cuts.map(p=>p.map(r=>r.map(([x,z]):Point=>[Math.round(x*1000)/1000,Math.round(z*1000)/1000])))
    const height=b.id===360813921?3.85:Math.min(buildingInfo(b).h-.06,Math.max(original?.height??0,...here.map(r=>r.height+.08)))
    const shapes=original?[...rounded,...original.merged]:rounded
    carve(b,clip.union(shapes[0],...shapes.slice(1)),height)
  }
  for(const b of data.buildings){
    if(!b.ground||![360813921,374527282,1257355126,1257355125].includes(b.id))continue
    const base=[b.p,...b.holes]
    const highest=b.id===360813921?8:b.id===374527282?10:11.85
    const layers:Storey[]=b.layers=[]
    for(const deck of decks){
      if(deck.id==='library'||deck.id==='rotunda')continue
      if((deck.id==='classrooms')!==(b.id<1e9))continue
      const points=deck.lines.flatMap(p=>expanded({p,width:deck.width+.25,zone:'nab'}))
      for(const stair of stairs)if(stair.to===deck.id||stair.from===deck.id){
        points.push(...expanded({p:[stair.a,stair.b],width:3.35,zone:'nab'}))
      }
      if(b.id===360813921){
        // The gallery in the atrium shares the classroom storey. Carve
        // its stair hall in this layer to avoid overlapping wall solids.
        points.push([circle([-1.97,-.15],10.25,48)],[rect(front(0,-10.75),26.44,3.48,Math.PI/4)])
        for(const r of rooms)if(r.building===b.id&&r.height>4)points.push([r.p])
      }
      if(deck.id==='cs')points.push([rect(nab(-4.05,-24),13.4,18.9,-Math.PI/12)])
      const polys=points.map(p=>p.map(r=>r.map(([x,z]):Point=>[Math.round(x*1000)/1000,Math.round(z*1000)/1000])))
      const cut=clip.union(polys[0],...polys.slice(1))
      const open=clean(clip.intersection(base,cut))
      layers.push({walls:clean(clip.difference(base,cut)),open,bottom:deck.height-.23,top:Math.min(highest,deck.height+3.77)})
    }
  }
}
export function deckPanels(deck:Gallery,stairs:Flight[]){
  const polys=deck.lines.flatMap(p=>expanded({p,width:deck.width,zone:'nab'}))
  const all=clip.union(polys[0],...polys.slice(1))
  const cuts=stairs.filter(s=>s.to===deck.id).map(s=>slot(s))
  return clean(clip.difference(all,...cuts))
}
const slot=(s:Flight):Ring[]=>[rect(lerp(s.a,s.b,.44),distance(s.a,s.b)*.96,2.7,Math.atan2(s.b[1]-s.a[1],s.b[0]-s.a[0]))]
export function ceilingPanels(r:Region,y:number,atrium=false,tall:Ring[]=[]){
  const cuts=flights().filter(s=>y<4?s.from==='ground':y<8&&s.from==='cs').map(slot)
  if(atrium)cuts.push([circle([-1.97,-.15],10.15,40)],...tall.map(r=>[r]))
  if(y<4)cuts.push([rect(nab(-4.05,-24),13.4,18.9,-Math.PI/12)])
  return cuts.length?clean(clip.difference([r.p,...r.holes],...cuts)):[r]
}
export const dSpine:Ring=[[18,82],[32,83],[55,79],[116,63],[169,49],[200,39],[227,33],[263,22]]
export const median:Ring=[[-489.8,568],[-489,550],[-487.6,534],[-484,516],[-479,499],[-471,479],[-462,462],[-449,445],[-431,425],[-417,410]]
export function calibrate(data:Campus){
  function align(id:number,p:Ring,width?:number){
    const road=data.roads.find(r=>r.id===id)!
    road.p=p
    if(width)road.width=width
  }
  let id=-1
  function path(p:Ring,width=2.7,covered=false,name='',type='footway'){
    data.roads.push({id:id--,p,width,covered,name,type,foot:true})
  }
  align(1257351317,dSpine,5.55)
  align(362800552,[[32,83],[35,95],[40,106]],4.45)
  path([[55,79],[59,91],[65,100]],3.8,true,'Computer Centre walk')
  path([[32,83],[27,62]],4.65,true,'Bio junction')
  path([[-7.3,99.7],[6,118]],7.3)
  path([[-7.3,99.7],[0,95],[8,87],[18,82]],3.5)
  path([[116,63],[119,75],[143,85],[151,87]],3.75,true)
  path([[200,39],[196,20],[190,1]],3.5)
  path([[234,-25],[237.2,-18.45]],3.3,false,'Relish approach')
  path([[-315,142],[-309,144],[-304,139]],2.6,false,'A-Mess side path')
  path([[227,33],[222,11],[219,-14]],3.2)
  path([[263,22],[250,-22]],3.1,true)
  path([[173,-14],[151,-3],[120,5]],3.25)
  path([[29,-125],[17,-108]],3.25)
  path([[263,156],[267.76,165.68]],2.61)
  path([[234,104],[240,115],[250,118],[257,134]],4.3)
  path([[200,130],[222,122],[250,118]],5)
  // Hostel links. Retain real crossroads and leave gaps between the canopies.
  align(362800548,[[-159,33],[-187,2],[-262,80],[-238,112]],3.65)
  align(362800556,[[-288,168],[-315,142],[-325,137],[-392,207],[-428,244],[-402,276],[-407,282]],3.6)
  path([[-428,244],[-461,278],[-453,288],[-439,302]],3.35,true)
  path([[-331,141],[-325,137]])
  path([[-335,269],[-366,240],[-392,207]],3.05)
  path([[-256,190],[-288,168]],3.8)
  path([[-206,142],[-238,112]],3.65)
  path([[-357,289],[-385,262],[-401,276]],3.2)
  path([[-128,59],[-159,33]],3.4,true)
  path([[-40,156],[-17,151]],3)
  path([[-61,230],[-76,228],[-96,209]],3.25,true)
  path([[-91,263],[-98,255],[-121,233]],3.35,true)
  path([[-117,295],[-108,305],[-108,315]],3.15,false,'CH-7 approach')
  path([[-155,331],[-176,311]],3,true)
  path([[-218,391],[-237,372]],3,true)
  path([[32,191],[27,208],[26,216]],3.15,false,'CH-1 approach')
  path([[263,22],[278,59],[313,53],[358,38],[399,27],[394,-13]],3.5,true)
  path([[252,-22],[297,-35],[330,-43],[381,-56]],3.4,true)
  path([[-473,90],[-461,99]],4.55)
  path([[-473,90],[-484,76]],3.6)
  path([[-497,560],[-513,562],[-532,560],[-545,549]],3.52,false,'Temple approach')
  path([[-375,73],[-387,91]],3.4)
  for(const r of data.passages||[])path(r.p,r.width,false,'','concourse')
}
export function trimAtrium(r:Region){
  return clean(clip.difference([r.p,...r.holes],[circle([-1.97,-.15],10.15,40)]))
}
export const mound=(u:number,v:number)=>{
  const x=Math.max(0,1-((u+5)/27)**4)
  const z=Math.max(0,Math.min(1,(v-132)/14.75,(163-v)/16))
  return 2.42*x*z**1.48
}
