// Keep the player guide in sync with searchable names and the actual exits.
import {writeFileSync,readFileSync} from 'node:fs'
import {connections} from '../src/connections.ts'
import {interior,floorLabel,destinations} from '../src/places.ts'
import {Land} from '../src/land.ts'
import {prepareCampus} from '../src/geo.ts'
const data=prepareCampus(JSON.parse(readFileSync('public/data/goa.json','utf8')))
const land=new Land(data)
const places=destinations(land),indoors=places.filter(interior)
const rooms=data.rooms,roomStops=indoors.filter(p=>p.room)
const visit=p=>'['+p.name+'](http://127.0.0.1:5174/?place='+p.id+')'
const entrances=new Map()
for(const r of rooms){
  const start=places.find(p=>p.id===r.stops[0].id)
  const approach=connections(start,places).approach
  if(!approach)throw new Error('Missing return route for '+r.id)
  if(!entrances.has(approach))entrances.set(approach,[])
  entrances.get(approach).push(r)
}
const title='# Where can I go inside?'
const guide=[
  title,'',
  'Press **M** and choose **Indoors**. Search for a stop and choose **Directions** to walk there, or **Fast travel** to start inside. Press **E** near the destination to find the route back to its approach. Walk straight onto the stairs to climb. The camera moves in when a wall is close. **C** switches to first person.',
  '',
  'The links on this page open the simulator on the development server at 127.0.0.1 on port 5174. If you opened the standalone HTML file, use the same names in map search.',
  '',
  '## What the count includes','',
  'The Indoors filter lists **'+indoors.length+' stops**. Of these, **'+roomStops.length+' are in '+rooms.length+' furnished spaces**. A space may have several stops, such as the stage and the rear of the auditorium. The other stops include the atrium, the cafeteria and raised galleries. Some of the galleries have open sides. The ground-level covered walks and outdoor courtyards can be explored even where they have no separate indoor marker.',
  '',
  '## Start with a walk','',
  '- Enter through the centre of [B-Dome](http://127.0.0.1:5174/?place=dome). Find the lift and take either staircase for the [curved upper gallery](http://127.0.0.1:5174/?place=dome-gallery). The lift doors are scenery. Return to the atrium and follow the passage to the cafeteria or the auditorium.',
  '- At the [library entrance](http://127.0.0.1:5174/?place=library), walk between the reading lounge and the long tables. The paired stairs lead to the first-floor shelves and gallery.',
  '- At [NAB](http://127.0.0.1:5174/?place=nab-court), follow the CS stairs and look across the court. The Physics stairway goes up a second flight. The C-30x gallery has a separate stair in the C Wing.',
  '- At [SAC](http://127.0.0.1:5174/?place=sac-lobby), follow the indoor corridor to six different sports rooms. The courts and equipment are for exploring.',
  '',
  '## Furnished spaces by approach','',
  'The last column names the visual reference used for furnishings. The [official Goa virtual tour](https://www.bits-goa.ac.in/bits-goa-campus/index.htm) supplies interior previews. The D hostel entrance treatments draw on [BPGC Map](https://bpgcmap.vercel.app/). Each approach is a simulator waypoint from which the route planner can reach the room.',
  '',
  '| Approach | Searchable stops inside | Reference view |',
  '| --- | --- | --- |'
]
for(const [start,group] of entrances){
  for(const room of group){
    guide.push('| '+visit(start)+' | '+room.stops.map(visit).join(' · ')+' | '+room.source+' |')
  }
}
guide.push('','## Atrium, cafeteria and upper walks','','| Floor | Stop | Approach |','| --- | --- | --- |')
for(const p of indoors.filter(p=>!p.room)){
  const approach=connections(p,places).approach
  guide.push('| '+floorLabel(p)+' | '+visit(p)+' | '+(approach?visit(approach):'Campus map')+' |')
}
guide.push('',
  '## How to interpret the rooms','',
  'The plans are reconstructions. The model uses approximate room sizes, door positions, staircase lengths, floor assignments, furniture counts and sight lines. Lecture-theatre names describe the type of room shown in the tour. The number of seats in the model is illustrative. The lecture theatre, department, lab and office assignments are estimates. The SAC rooms and mart are fitted into accessible portions of the mapped footprints. Their markers can be some distance from the map’s original points of interest.',
  '',
  'The single and double hostel rooms are examples placed inside DH-1 and DH-4. The other two D hostels have furnished lobbies. A and C hostels have passages and courtyards. The three mess halls adapt one Student Mess reference. The guest room is a representative room. The medical spaces and laboratories are visual interpretations with no clinical or equipment simulation.',
  '',
  'Many buildings still have only an exterior, a passage or a lobby. Faculty residences, individual private rooms and unlocated tour spaces such as the Practice School Division, Student Welfare Division, BGIIES, BioCyTiH, Sandbox and WILP Studio are outside this set. Campus access rules and real routes should be checked on site.',
  '',
  '[View model renders](gallery.md) · [Check outdoor and interior sources](comparison.md) · [Back to the project](../README.md)','')
const path='docs/interiors.md',result=guide.join('\n')
if(process.argv.includes('--check')){
  if(readFileSync(path,'utf8').replaceAll('\r','')!==result)throw new Error('Regenerate with node scripts/guide.mjs')
}else writeFileSync(path,result)
console.log({destinations:places.length,indoors:indoors.length,spaces:rooms.length,furnishedStops:roomStops.length,flights:land.flights.length})
