import {deck} from './observatory.ts'
import {courts,courtStop} from './courts.ts'
import {addRoomStops} from './rooms.ts'
import {campusStops} from './campus-stops.ts'
import type {Floor} from './levels.ts'
import { center,distance,front,frame,lerp, type Point } from './geo.ts'
import type { Land } from './land.ts'

export const categories=['Landmarks','Academics','Hostels','Food','Sports'] as const
export type Category=typeof categories[number]
export interface Place {
  level?:Floor;room?:string;id:string; name:string; kind:Category; at:Point; look:Point; text:string; tags:string; radius:number
}
export function destinations(land:Land){
  const {buildings,areas}=land.data
  const list:Place[]=[]
  function add(id:string,name:string,kind:Category,at:Point,look:Point,text:string,tags='',radius=13){
    // Pick exterior approaches explicitly. Polygon centroids often fall inside locked courtyards.
    const pos=land.clearPoint(at,1.05,false,25)
    list.push({id,name,kind,at:pos,look,text,tags,radius})
  }
  const mark=(id:number)=>center(areas.find(a=>a.id===id)!.p)
  const b=(id:number)=>frame(buildings.find(a=>a.id===id)!.p).c
  const origin:Point=[-2,0]
  const dome:Point=front(-3.7,25)
  add('dome','B-Dome','Landmarks',front(-3.7,64),dome,'The domed entrance faces the long stretch of Central Lawns. Cross the plaza and climb the fan of steps for a view back towards the gate.','b dome bdome main building academic block plaza auditorium',22)
  add('flag','Flag Lawns','Landmarks',front(-4,93),origin,'The curved garden between the plaza and Central Lawns. Stand near the flagpole and face the academic block for the classic campus view.','flagpole garden',18)
  add('library','Library','Academics',[-7,121],[11,130],'Follow the curved front of the library around to the computer centre and the southern end of the academic complex.','central library computer centre cc',18)
  add('central','Central Lawns','Landmarks',[-219,199],dome,'Two roads frame this long green axis. The B-Dome is at the northeast end, with the A and C hostels on either side.','main lawns main road',38)
  add('lawn-drive','Lawn Drive','Landmarks',[-175.7,215.7],[-149.5,198],'Watch cars and motorbikes pass on the C Side of Central Lawns. The grass by the road is a good spot to see both directions.','traffic street view vehicles cars bikes motorbikes central lawns road',8)
  add('gate','Main Gate','Landmarks',[-495,581],[-495,534],'Start here for the long route up the entrance avenue. Pass the guest house, then follow the parallel roads towards the dome.','entrance security gate',18)
  add('nab','New Academic Block','Academics',[206,103],[196,147],'Look for deep red brickwork, shaded arches and pitched roofs. The covered D Spine links this side of campus to the hostels.','nab d block d wing',18)
  add('spine-d','D Spine','Landmarks',[140,60],[255,27],'This sheltered path passes the D lecture theatres on the way to D Side. Follow the line of tiled roofs east.','dspine d side',16)
  add('spine-a','A Spine','Landmarks',[-360,174],[-407,221],'The covered route past the A hostels. Follow the tiled canopy towards AH-6, or turn back towards A-Mess.','aspine a side',16)
  add('spine-c','C Spine','Landmarks',[-63,219],[-105,260],'This stretch of covered walkway links the C hostels with C-Mess and the route towards the library.','cspine c side',14)
  add('sac','Student Activity Centre','Sports',[-504,93],[-498,52],'The SAC sits between the shopping complex and the outdoor courts. The cricket ground is just beyond the building.','sac gym badminton squash student activities centre',23)
  add('cricket','Cricket Ground','Sports',[-424,21],mark(402843826),'Find the central wicket, the boundary and the floodlights. The practice nets sit along the western edge of the ground.','cricket grounds',35)
  add('football','Football Ground','Sports',[-306,-37],mark(362814523),'The football pitch lies between the cricket ground and the outer road. The basketball and tennis courts sit beyond the far goal.','soccer',30)
  add('shopping','Shopping Complex','Landmarks',[-412,108],[-414,75],'A cluster of shops and food stops beside the SAC. Look for the route back towards A-Mess on the east side.','shetty mart red chillies sbi bank mart malakar',18)
  add('ice','Ice & Spice','Food',[-123.33,24.17],[-127.5,20],'A small food stop by the bend in the road between the plaza and the A-side walkways.','ice and spice ins',9)
  add('foodking','Food King','Food',[4,163],[13,148],'A stop for a bite near the library, on the way to C Side.','food court fk subspot',11)
  add('ic','Institute Cafeteria','Food',[51,8],[10,-11],'The cafeteria is mapped within the academic complex. This drop-off brings you to the outdoor approach.','ic cafeteria canteen',11)
  add('a-wing','A Wing','Academics',[-63,0],[-49,-24],'The northwest side of the academic block, with the A-side hostels and sports grounds to the west.','augsd admin',14)
  add('c-wing','C Wing','Academics',[25,83],[31,59],'The side of the academic block facing the library and the start of the route to D Spine.','biology lab',12)
  add('workshop','Workshop','Academics',[-137,-77],[-130,-102],'On the outer edge of the original academic block, a short walk from the bend in Lovers Lane.','mechanical workshop',16)
  add('cc','Computer Centre','Academics',[68,91],[74,109],'Alongside the library, near the admissions office and the west end of D Spine.','computer center cc lab computer labs admissions',11)
  add('chem','Chemistry Laboratory','Academics',[117,23],[137,18],'Across the road from the original lecture theatres, on the approach to the newer academic buildings.','chem lab',10)
  add('observatory','Physics Observatory','Academics',[263,156],b(1489509108),'The cream entrance opens into an observing court near the edge of NAB. Try visiting at night.','telescope astronomy',12)
  add('guest','Guest House','Landmarks',[-409,503],[-390,512],'The guest house sits off the entrance avenue between the main gate and the lawns.','visitors gh',18)
  add('lovers','Lovers Lane','Landmarks',[-103,-159],[-155,-141],'This bend in the perimeter road passes behind the academic block, with the sports grounds further west.','lovers lane outer road',19)
  add('smokers','Smokers Lane','Landmarks',[-395,-190],[-462,-117],'The outer loop behind the pitches runs along the wooded edge of campus.','perimeter road',18)
  add('tennis','Tennis Courts','Sports',[-355,-143],mark(362814500),'Two courts at the northern end of the football ground, beside the basketball courts.','tennis',12)
  add('basketball','Basketball Courts','Sports',[-311,-146],mark(1257355134),'The northern courts are at the far end of the pitch. There is a second set of courts near the SAC.','basketball new courts',14)
  add('volleyball','Volleyball Courts','Sports',[-329,16],mark(790847487),'The volleyball courts sit between the football ground and the A-side hostels.','volley',12)
  add('nets','Cricket Nets','Sports',[-494,14],mark(1257355136),'Practice lanes along the edge of the cricket ground, a short walk from the SAC.','nets',13)
  add('park','Children’s Park','Landmarks',[-563,257],mark(1043640479),'An open green space on the quieter residential side of campus.','faculty housing staff quarters',22)
  add('telescope','Observing court','Academics',deck(.36,2.12),deck(-.42,-.46),'Walk around the tripod telescope and look up to see the sky. The shape of the court and the position of the telescope are estimates.','physics observatory stars telescope',2.6)
  add('relish','Relish','Food',[233.22,-23.88],[232.4,-31.1],'A striped awning and outdoor tables mark this food kiosk near the new lecture theatres.','food kiosk counter',12)
  add('chillies','Red Chillies','Food',[-441.24,48.42],[-437.07,50.98],'A counter by the outside path at the shopping complex, close to SAC.','red chilies shetty snacks',5)
  add('gajalakshmi','Gajalakshmi','Food',[-303.85,139.05],[-299.29,134.53],'Follow the short path from the covered walk by AH-3. The counter is on the side of A-Mess.','gaja a mess snacks',5)
  add('subspot','SubSpot','Food',[40.01,123.65],[34.65,122.84],'The kiosk in the gap between the library and the Computer Centre. Look for the red parasols.','sub spot snacks library',5)
  const dining:Record<string,Point>={'A-Mess':[-257,157],'C-Mess':[-119,235],'D-Mess':[403,17]}
  for(const [name,at] of Object.entries(dining)){
    const building=buildings.find(i=>i.name===name)!
    const side=name[0]
    add(name.toLowerCase(),name,'Food',at,b(building.id),'The dining hall for '+side+' Side. Use this as a meeting point before heading back to the hostels.',side+' mess '+side+' side dining hall canteen '+(side==='A'?'gajalakshmi':''),15)
  }
  const theatres:Record<string,Point>={
    'LT-1':[119,35],'LT-2':[110,-18],'LT-3':[17,-96],'LT-4':[-34,-116],
    'DLT-5':[213,37],'DLT-6':[239,30],'DLT-7':[256,29],
    'DLT-8':[217,43],'DLT-9':[190,47],'DLT-10':[166,54]
  }
  for(const [n,p] of Object.entries(theatres)){
    const target=b(buildings.find(o=>o.name===n)!.id)
    const desc=n.startsWith('D')?'One of the newer lecture theatres along the D Spine.':'One of the four original lecture theatres around the B-Dome complex.'
    add(n.toLowerCase(),n,'Academics',p,target,desc,'lecture theatre lecture hall '+n.replace('-',' '),9)
  }
  const hostels:Record<string,Point>={
    'AH-1':[-174,22],'AH-2':[-240,67],'AH-3':[-311,151],
    'AH-4':[-367,181],'AH-5':[-396,210],'AH-6':[-430,247],
    'AH-7':[-263,70],'AH-8':[-324,135],'AH-9':[-428,307],
    'CH-1':[27,205],'CH-2':[-46,201],'CH-3':[-91,245],
    'CH-4':[-180,329],'CH-5':[-232,383],'CH-7':[-152,320],
    'DH-1':[270,-3],'DH-2':[349,-47],'DH-3':[373,40],
    'DH-4':[315,56],'DH-5':[318,56],'DH-6':[383,42]
  }
  for(const [name,p] of Object.entries(hostels)){
    const building=buildings.find(o=>o.name===name)!
    const side=name[0]
    const description=side==='D'?'Part of the newer hostel village by D-Mess. Follow D Spine back towards the academic block.':side==='C'?'One of the hostels on the library side of Central Lawns. Look for the covered walkways towards C-Mess.':'Part of the hostel neighbourhood between the sports grounds and Central Lawns. The covered paths lead towards A-Mess.'
    add(name.toLowerCase(),name,'Hostels',p,b(building.id),description,'hostel '+side+' side '+name.replace('-',' '),11)
  }
  campusStops(land,list)
  for(const name of Object.keys(courts)){
    const c=courtStop(name)
    const look:Point=name==='AH-8'?[-348.4,99.7]:courts[name][1]
    add(name.toLowerCase()+'-yard',name+' courtyard','Hostels',c,look,
       'Open to the sky inside '+name+'. Follow the covered passage to the outer entrance. The courtyard outline is mapped and the passage is an estimate.',
       'hostel courtyard yard '+name,5.1)
  }
  addRoomStops(land,list)
  return list
}
export function interior(p:Place){
  return Boolean(p.room||p.level||p.id==='atrium'||p.id==='ic')
}
export function floorLabel(p:Place){
  if(!interior(p))return ''
  return p.level==='physics'?'Second floor':p.level?'First floor':'Ground floor'
}
export function arrived(land:Land,p:Point,level:Floor,place:Place,radius=place.radius){
  if((place.level||'ground')!==level||distance(p,place.at)>radius)return false
  if(level!=='ground')return true
  if(place.room&&land.roomAt(...p)?.id!==place.room)return false
  if(!place.room&&land.roomAt(...p))return false
  if(place.id==='atrium'&&Math.hypot(p[0]+1.97,p[1]+.15)>9.93)return false
  return land.clearLine(p,place.at,.17)
}
export function nearestPlace(places:Place[],p:Point,level:Floor='ground',land?:Land){
  const room=level==='ground'?land?.roomAt(...p):undefined
  let near=places[0],d=Infinity
  for(const place of places){
    if((place.level||'ground')!==level)continue
    if(land&&level==='ground'&&(room?.id||place.room)&&place.room!==room?.id)continue
    const dist=distance(p,place.at)
    if(dist<d){d=dist;near=place}
  }
  return {place:near,d}
}
export function searchPlaces(places:Place[],query:string,category:string){
  const norm=(s:string)=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
  const q=norm(query)
  const raw=query.trim()
  const specific:Record<string,string>={LT12:'lt12-road',lt12:'lt12-hall',LT34:'lt34-road',lt34:'lt34-hall'}
  function rank(p:Place){
    if(!q)return 0
    if(specific[raw]===p.id)return 6
    const name=norm(p.name)
    if(name===q||norm(p.id)===q)return 5
    if(name.startsWith(q))return 4
    if(name.includes(q))return 3
    if(p.tags.split(/\s+/).some(tag=>norm(tag)===q))return 2
    return 1
  }
  return places.filter(p=>(!category||(category==='Indoors'?interior(p):p.kind===category))&&[p.name,p.id,p.tags,interior(p)?'indoors inside interior '+floorLabel(p):''].some(s=>norm(s).includes(q)))
    .sort((a,b)=>rank(b)-rank(a))
}
