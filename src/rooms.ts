import {distance, offset, rect, type Point, type Ring} from './geo.ts'
import {nab} from './levels.ts'
import type {Category, Place} from './places.ts'
import type {Land} from './land.ts'

// The virtual tour provides sight lines and a sequence of views, but no
// architectural plans. Dimensions and positions below are fitted estimates.
// Positive local z faces the approach. Rooms stay in the campus metre grid.
export interface Room {
  id:string
  name:string
  building:number
  c:Point
  angle:number
  width:number
  depth:number
  height:number
  kind:Category
  floor:string
  wall:string
  p:Ring
  doors:Ring[]
  stops:Place[]
  source:string
}
export const libraryPoint=(x:number,z:number)=>offset([6.4,118.5],2.23,x,z)
export const sacPoint=(x:number,z:number)=>offset([-490,72],-.183,x,z)
export const medPoint=(x:number,z:number)=>offset([-465.6,104.5],2.189,x,z)
export const roomPoint=(room:Room,x:number,z:number)=>offset(room.c,room.angle,x,z)
export const localPoint=(r:Room,p:Point)=>offset([0,0],-r.angle,p[0]-r.c[0],p[1]-r.c[1])
export const footprint=(r:Room,margin=0)=>rect(r.c,r.width+margin*2,r.depth+margin*2,r.angle)
export function layouts(){
  const all:Room[]=[]
  const main=360813921,lib=360813974,sac=360813949,med=360813887
  const na=-Math.PI/12,ca=.717
  const stone='#a9aca0',cream='#f5eddb'
  const D=nab,S=sacPoint,L=libraryPoint,M=medPoint
  const cc=(x:number,z:number)=>offset([69,109],ca,x,z)
  let r:Room
  function room(id:string,name:string,building:number,c:Point,angle:number,width:number,depth:number,height:number,source:string,kind:Category='Academics',floor=stone,wall=cream){
    r={id,name,building,c,angle,width,depth,height,source,kind,floor,wall,p:rect(c,width,depth,angle),doors:[],stops:[]}
    all.push(r)
  }
  const at=(x:number,z:number)=>roomPoint(r,x,z)
  function link(w:number,...points:Point[]){
    for(let i=1;i<points.length;i++){
      const p=points[i-1],q=points[i],a=Math.atan2(q[1]-p[1],q[0]-p[0])
      r.doors.push(rect(p,w,w,a),rect(offset(p,a,distance(p,q)/2),distance(p,q)+.06,w,a),rect(q,w,w,a))
    }
  }
  const front=(x=0,w=3.82,run=3)=>link(w,at(x,r.depth*.5-.3),at(x,r.depth*.5+run))
  const stop=(x:number,z:number,u:number,v:number,text:string,tags='',id=r.id,name=r.name,level?:Place['level'])=>{
    r.stops.push({id,name,kind:r.kind,at:at(x,z),look:at(u,v),text,tags:'inside interior '+r.source+' '+tags,radius:4.55,level})
  }

  room('auditorium','Auditorium',main,[28,-34],Math.PI/4,29,38,7.67,'Auditorium','Landmarks','#ae5357','#e8dfcc')
  link(5.2,at(0,18),at(0,22),[.8,-24],[-6,-22],[-5,-13])
  stop(0,12,0,-13,'The centre aisle leads down to the stage. Leave through the rear foyer to reach Pragati, IC and the B-Dome.','audi stage hall')
  stop(0,-14,0,10,'Look back at the banks of blue and burgundy seats. Walk down the centre steps to leave the stage.','audi performance','stage','Auditorium stage')

  room('reading','Library reading hall',lib,L(0,-7.6),2.23,46.6,14.12,7.77,'Library, Library lobby 1, Library leadership wall, Reading Hall, Reading Lounge, Library Meeting Room and Library 1st Floor','Academics','#abab9e')
  front(0,4.65,3.5)
  stop(-14,1,-22,0,'The long tables are under the library gallery. Cross the lobby for the lounge or take the paired stairs to the upper level.','study books')
  stop(0,4,0,-5,'The main entrance opens onto the circulation area. The two staircases meet above the central display.','loan counter','library-lobby','Library lobby')
  stop(14,1,21,-1,'Low armchairs and tables form a reading space at the far end of the library.','chairs books','lounge','Library reading lounge')
  stop(18.7,-2.4,21,-5,'A glass-sided meeting space opens off the lounge. Return through the lobby for the main entrance.','library study group','lib-meeting','Library meeting room')
  stop(-12,-5.2,-3,0,'Follow the rail above the lobby. Both flights return to the entrance floor.','library first floor upper reading','lib-upper','Library first floor','library')

  room('lt450','450-seat lecture theatre',1257355130,D(11.5,-93.6),na,19.7,24.6,6.32,'450 Seater Lecture Theatre')
  front(-7.56,3.1,3.2);front(7.56,3.1,3.2)
  stop(0,8.03,0,-8,'The two doors by the board open onto D Spine. Climb the stepped aisles for a view from the back.','450 seater dlt6 chalkboard')
  room('lt200','200-seat lecture theatre',1502383556,D(-46.3,-53.49),na+Math.PI,14.24,22.31,5.73,'200 Seater Lecture Theatre')
  front(-5.25,3.04,4.1);front(5.25,3.04,4.1)
  stop(0,7.25,0,-8,'A wood-fronted teaching platform faces stepped desks. The doors on either side lead back to D Spine.','200 seater dlt9')
  room('class120','120-seat classroom',1257355121,D(-75,-54.15),na+Math.PI,17.1,20.88,4.34,'120 Seater Classroom')
  front(-6.1,3.43,4.62)
  stop(0,6.08,0,-7.1,'A flat teaching room with a shallow platform, white desks and a ceiling grid. Leave beside the front board.','classroom 120 seater dlt10')
  room('seminar','Seminar room',1502383554,D(-17.46,-94),na,16.51,21.91,5.86,'Seminar Room','Academics','#6b7276','#875637')
  front(5.18,3.98,5.25)
  stop(0,-7.7,0,9,'Follow the blue seats down to the curved timber stage. The door beside it faces D Spine.','seminar hall dlt5')
  room('mess-hall','Student mess',969278392,offset([403.67,-13],1.31,0,-12.6),1.31,43.52,23.22,5.86,'Student Mess','Food')
  front(0,6.08,4)
  stop(0,7.05,0,-9,'Long rows of tables face the serving counters under the trusses. The arched doors lead to the D hostel lane.','d mess dining hall canteen')

  room('a-dining','A-Mess dining hall',360813941,[-263.4,140.3],-Math.PI*.25,35.43,23.22,5.86,'Student Mess','Food','#b3aa8d')
  front(0,5.99,4.58)
  stop(0,7.283,-2.3,-7.36,'The twin rows of metal tables leave a wide aisle to the doorway on A Side. This layout is based on the student mess shown in the tour.','a mess dining food gajalakshmi')
  room('c-dining','C-Mess dining hall',360816636,[-143.53,252.47],-Math.PI*.75,37.64,23.22,5.86,'Student Mess','Food','#aaa998')
  front(0,5.99,17.86)
  stop(0,7.513,1.8,-8.22,'Follow the entrance corridor to the C Side laundry road. The hall adapts the student mess in the tour to the C-Mess footprint.','c mess dining hall canteen')
  room('cc-lab','Computer Centre lab',lib,cc(3,11.76),ca+Math.PI,28.4,18.55,3.94,'Computer Centre Lab')
  link(4.2,cc(3,3.41),cc(3,-4.5),cc(-7,-4.5),[64.3,97])
  stop(0,-1.65,-12,-2.4,'Rows of shared workstations sit behind the Computer Centre entrance, on the library branch of D Spine.','cc computers lab computer center')
  
  // Sports hall and adjoining rooms. Keep the lobby as a shared public path.
  room('sac-lobby','SAC lobby',sac,S(-21.5,-12.3),-.183,60.1,4.05,3.72,'SAC','Sports','#c7b9a0')
  link(4.85,S(0,-12.3),S(0,2.45))
  stop(21.5,0,-21.5,0,'The indoor courts and games rooms open off this hall. Walk back past the entrance sign to return to MEDC.','student activity centre')
  room('badminton','Badminton hall',sac,S(-32,-22.68),-.183,37.6,15.83,8.68,'Badminton','Sports','#da9359','#429076')
  front(13,4.02,2.9);front(-13,4.02,2.9)
  stop(16.5,5.63,-10,-4,'Polished courts sit under the steel roof trusses. Leave through either side of the long wall to return to the SAC lobby.','sports court')
  room('gym','Gym',sac,S(-17.2,-4.48),-.183+Math.PI,18.78,10.91,3.78,'Gym','Sports','#e6bd56','#e9d698')
  front()
  stop(0,3.41,0,-3,'The entrance faces a row of benches and strength equipment. The SAC lobby links the gym to the courts.','gymnasium fitness')
  room('tt','Table tennis hall',sac,S(-44.5,-4.4),-.183+Math.PI,16.82,11.1,6.21,'Table Tennis','Sports','#c29e65','#bd4549')
  front()
  stop(0,2.4,-5,0,'The blue tables stand under a ribbed roof, across the hall from badminton.','tt ping pong')
  room('carrom','Carrom room',sac,S(-31.36,-4.8),-.183+Math.PI,8.42,10.14,3.56,'Carrom','Sports')
  front()
  stop(0,3,0,-2,'The boards and stools sit under individual lamps in a small room off the SAC lobby.','indoor games')
  room('snooker','Snooker room',sac,S(-6.61,-21.1),-.183,11.88,12.71,3.89,'Snooker','Sports')
  front()
  stop(0,4.01,0,-3,'Two green tables sit beneath hanging lights, opposite the corridor to the main entrance.','billiards pool')
  room('squash','Squash court',sac,S(5,-21.75),-.183,9.88,14.15,6.67,'Squash','Sports','#e0b27c','#faf0dd')
  front()
  stop(0,5,0,-7,'The high front wall has red lines and a blue upper band. Return through the opening in the back wall.','indoor games')
  
  room('reception','Medical Centre reception',med,M(6.9,-6.01),2.189,11.82,9.92,3.65,'Medical Centre - Reception','Landmarks','#987966','#7fc3ba')
  link(4,M(4,-2),M(2,-.5),[-463.83,101.24])
  stop(-1.8,3.16,0,-2,'The curved desk faces the porch. Metal waiting benches line the wall. A side passage leads to the emergency room.','medc hospital')
  room('med-room','Medical Centre treatment room',med,M(17.21,-14.2),2.189,7.43,9.04,3.59,'Medical Centre -Emergency Room','Landmarks','#a58268','#aed7c7')
  link(3.21,M(17.21,-10.4),M(17.21,-7.1),M(12.18,-7.1))
  stop(0,2.75,0,-3,'The side passage returns to the reception area and the covered porch.','medc emergency room hospital')
  // The official room views do not identify hostel blocks. Use two sample
  // rooms just off walkable foyers, and leave the other bedroom doors closed.
  for(const [n,u,v,id] of [[1,81.63,-116.61,969278388],[2,115.58,-115.86,969278389],[3,121.66,-44.78,969278391],[4,74.31,-41.99,969278390]]){
    const t=n<3?-1:1,ang=t<0?na+Math.PI:na
    room('dh'+n+'-foyer','DH-'+n+' entrance lobby',id,D(u,v-t*4.75),ang,5.47,8.85,3.14,'D hostel entrance','Hostels','#a87a64')
    front(0,3.75,3.32)
    stop(0,2.21,0,-4,'A covered approach connects the hostel to the lane.'+(n===1||n===4?' The room at the far end is a model of the campus room type.':''),'dh'+n+' hostel lobby')
    if(n===1||n===4){
      const single=n===1
      room(single?'single':'double',single?'Single hostel room':'Double hostel room',id,D(u,v-t*12.25),ang,single?3.65:4.92,4.86,3.14,single?'Hostel - Single Occupancy':'Hostel - Double Occupancy','Hostels','#a2a398','#ede2c9')
      front(0,2.48,1.61)
      stop(0,1.15,0,-2.15,single?'A sample single room with a bed, desk and cupboard. Its placement in DH-1 is illustrative.':'A sample double room with two study spaces under wall lights. Its placement in DH-4 is illustrative.',single?'single occupancy hostel bed dh1':'double occupancy hostel bed dh4')
    }
  }

  // Estimated departmental bays, placed to leave existing routes through
  // the academic buildings clear. Each leads back to its own public passage.
  function laboratory(id:string,name:string,building:number,c:Point,ang:number,w:number,d:number,source:string,alias:string,run=4.2){
    room(id,name,building,c,ang,w,d,3.59,source)
    front(0,3.71,run)
    stop(0,d*.25,0,-d*.37,'A study model of the '+name.toLowerCase()+'. The entrance opens onto the academic walk. Room placement is approximate.',alias+' laboratory department teaching')
  }
  laboratory('chem-lab','Chemistry lab',1257355128,D(-88,-114.5),na,22,15.4,'Chemistry Lab','chemistry chemical sciences',5.4)
  laboratory('chemical-lab','Chemical Engineering lab',1257355127,D(-82,-90.4),na,20.59,15.4,'Chemical Engineering Lab','chemical',6.21)
  laboratory('economics-lab','Economics and Finance lab',1257355127,D(-61,-90.4),na,15.65,15.4,'Economics & Finance Lab','economics finance',6.21)
  laboratory('humanities-lab','Humanities and Social Sciences lab',1257355127,D(-44,-90.4),na,13.3,15.4,'Humanities and Social Sciences Lab','hss humanities',6.21)
  laboratory('cs-lab','Computer Science lab',1257355126,D(15.1,-24.34),na+Math.PI*.5,17.34,13.85,'Computer Science & Information System Lab','cs cse information systems',5.34)
  laboratory('electrical-lab','Electrical and Electronics lab',1257355123,D(-70.72,-18.7),na-Math.PI*.5,18.4,23.4,'Electrical & Electronics Engineering Lab','ee eee phoenix',5.4)
  laboratory('physics-lab','Physics lab',1257355125,D(23.72,21.63),na+Math.PI*.5,19,16.79,'Physics Lab','phy physics',4.3)
  laboratory('biology-lab','Biological Sciences lab',main,[41.6,26.82],-.26+Math.PI,14.64,7.59,'Biological Science Lab','bio biology',5.64)
  laboratory('mechanical-lab','Mechanical Engineering lab',main,[-36.9,-62.95],.245,19.8,9.57,'Mechanical Engineering Lab','mech mechanical',4.21)
  room('placement-lobby','Placement Unit lobby',main,[-63.27,-21.87],.247+Math.PI,10,9,3.65,'Placement Unit lobby and Placement Unit','Academics','#cea888','#99c7b2')
  link(3.9,at(0,4.19),[-63,-30])
  stop(0,2.95,0,-5,'A mint-coloured waiting area opens off the Placement Unit passage. The conference hall is through the side door.','pu placement division')
  room('placement-hall','Placement conference hall',main,[-46.91,-16.97],.247+Math.PI/2,8,14,3.61,'Placement Unit Conference Hall','Academics','#b5a384','#b8d8c8')
  link(3.82,at(0,6.75),[-58.7,-17.68])
  stop(0,4.33,0,-5,'The passage between the meeting tables leads back to the Placement Unit reception.','pu boardroom')
  room('boardroom','Conference room',main,[35.45,-5.06],-.12+Math.PI*.5,8.4,18.76,3.61,'Conference Room','Academics','#b68560','#d6ded2')
  link(3.97,at(0,8.75),[21,-6],[16,-11.5],[14,-13])
  stop(0,6.11,0,-7,'A boardroom with a U-shaped table and warm lighting, reached from the IC passage.','conference boardroom meeting')
  room('visitor-room','Guest House room',346559951,[-381.3,499.26],-.674+Math.PI,6.1,6.31,3.79,'Guest House Room','Landmarks','#b49978','#e6d4b8')
  link(3.36,at(0,2.85),[-388.5,491.4])
  stop(0,1.24,0,-2.6,'This guest room has twin beds, a writing table and a window onto the approach.','guest house hotel vgh')
  room('visitor-dining','Guest House dining hall',346559951,[-408.6,528.25],-.674+Math.PI,11.92,9.49,3.78,'VGH Dining Hall','Food','#cfbca1')
  front(0,3.84,5.12)
  stop(0,3.24,0,-3,'The dining room has square tables beneath a coffered ceiling, close to the visitor accommodation.','vgh guest dining')
  room('mandir','Temple hall',1479724991,[-530.6,531.54],.65,19.22,15.36,6.48,'Temple inside','Landmarks','#e6c598','#f4e6cf')
  front(0,5.86,12.6)
  stop(0,4.16,0,-6.12,'Carved arches and warm stone colours frame the hall. The wide entrance leads back towards the gate road.','temple birla radha krishna mandir')
  // The Admissions and AUGSD positions follow small labelled OSM polygons.
  // Other floor plans in this section fit inside likely wings. The official
  // panoramas show their furniture but do not pin down exact door positions.
  room('augsd','AUGSD office',main,[-31.08,-14.03],.254+Math.PI,8.89,12.14,3.68,'Academic Undergraduate Studies Division','Academics','#acaa9c','#e2e2bf')
  link(3.52,at(0,5.61),[-28,-26])
  stop(0,4.21,-1,-4,'Pale green service counters face a waiting area under a coffered ceiling. The door leads back towards Mathematics.','academic undergraduate studies division AUGSD office')
  room('admissions','Admissions Office',lib,cc(8.01,-10.4),ca,5.29,12.93,3.69,'Admission Office','Academics','#c48a62')
  link(3.42,at(0,6.14),cc(8,-.48),cc(3,-.48))
  stop(0,4.69,0,-5,'Follow the partitioned reception area back to the corridor shared with the Computer Centre.','admission office CC admissions')
  room('mpower','Mpower counselling',med,M(-6,-19.85),2.189,10.21,10.6,3.49,'MPower Counseling','Landmarks','#c39b7f','#ded6b9')
  front(0,3.35,13.66)
  stop(0,3.36,-1,-4,'A model of the public waiting area at the Medical Centre. The room position is approximate.','MPower counseling medical centre reception')
  const martAt=(u:number,v:number)=>offset([-406.75,81.1],.601,u,v)
  room('mart','Shetty Supermart',360813877,martAt(1.18,-12.47),.601,10.1,10.04,3.09,'Supermart','Landmarks','#b9b9ab')
  front(0,4.53,2.86)
  stop(0,3.27,0,-4.5,'Follow the centre aisle back to the shopping court and its circular garden. The indoor aisles are illustrative.','shopping J V Shetty grocery store mart mega mart supermarket')
  room('machine-shop','Workshop floor',main,[-112.62,-121.2],.288,21,20,6.68,'Workshop','Academics','#467071','#f2e3ca')
  front(0,5.15,6.36)
  stop(0,7.19,-1,-6,'The tall workshop has a green perimeter aisle, workstations and blue roof trusses. The central doors open to the Mechanical passage.','central workshop machines machine shop')
  // The club interiors are study models grouped by the workshop. Their
  // positions are deliberately described as estimates in the campus guide.
  room('aero','Aerodynamics Club',main,[-131.28,-96.01],.273+Math.PI,11.54,9.89,3.66,'Aerodynamics Club','Academics','#c3baa7','#accece')
  front(0,3.48,6.8)
  stop(0,2.74,0,-3.59,'Model aircraft and worktables face a coloured wall. This club has been placed in the workshop wing for the simulation.','aeromodelling aerospace aerodynamics club')
  room('kratos','Project Kratos',main,[-118.71,-92.05],.274+Math.PI,11.83,11.51,3.7,'Project Kratos','Academics','#aba58d')
  front(0,3.39,9.16)
  stop(0,3.71,-2,-3.74,'A rover and work benches occupy this illustrative club bay, reached from the workshop passage.','rover club mars project kratos')
  room('erc','Electronics and Robotics Club',main,[-100.64,-88.31],.271+Math.PI,13.32,8.13,3.71,'Electronics and Robotics Club','Academics','#b2ab99')
  link(3.46,at(0,3.75),[-98,-96],[-96,-97])
  stop(0,2.15,0,-2.86,'Benches and demonstration robots line the sides of this model club room. Its workshop-wing placement is approximate.','ERC electronics robotics club')
  room('innovation','Innovation Lab',main,[-87.9,-112.84],.29,15.56,15.21,3.64,'Innovation Lab','Academics','#8c9aa5')
  link(3.72,at(0,7.26),[-92,-101],[-96,-96])
  stop(0,5.22,-2,-4.1,'A blue-grey floor, long benches and white cabinets surround the open work area. Its placement by the workshop is estimated.','design innovation lab maker space')
  room('csif','CSIF reception',1257355124,D(-80,4.16),na-Math.PI/2,12.6,16.03,3.78,'Central Sophisticated Instrumentation Facility','Academics','#aaa599')
  front(0,3.76,5.62)
  stop(0,5.64,0,-4.2,'A long walnut counter and glass partition face the lobby. The gallery at the side leads to the instrument room. Placement in this NAB wing is approximate.','central sophisticated instrumentation facility reception')
  room('instruments','CSIF instrument room',1257355124,D(-80,18.6),na+Math.PI,16.13,13.26,3.72,'CSIF Machine','Academics','#a2998a')
  link(3.49,at(0,6.33),D(-80,9.65))
  stop(0,4.61,0,-5.21,'The glass entrance leads back to CSIF reception. Outlines of the equipment are illustrative.','CSIF machine instrumentation')
  room('teleclass','Telepresence classroom',1257355122,D(13.17,-54.52),na+Math.PI,16.22,22.86,5.09,'Telepresence Classroom','Academics','#888e91','#e9d4ba')
  front(0,3.84,5.65)
  stop(0,8.56,0,-8.48,'Rows of pale desks face two large screens. Leave through the rear door for D Spine. The DLT-7 placement is an estimate.','telepresence teaching classroom')
  return all
}
export function addRoomStops(land:Land,list:Place[]){
  for(const r of land.data.rooms??[]){
    for(const place of r.stops)list.push({...place,at:place.level?place.at:land.clearPoint(place.at,.86,false,3),room:r.id})
  }
}
