import {additionalRooms} from './campus-rooms.ts'
import {subjectRooms} from './academic-rooms.ts'
import {sportsRooms} from './indoor-sports.ts'
import {commons} from './commons.ts'
import type {Group} from 'three'
import type {Land} from './land.ts'
import type {Palette} from './mesh.ts'
import {RoomBuilder} from './furnish.ts'
import {teachingHall} from './halls.ts'

export function furnishedRooms(g:Group,land:Land,palette:Palette){
  for(const r of land.data.rooms??[]){
    const b=new RoomBuilder(g,land,r)
    if(['auditorium','lt450','lt200','class120','seminar'].includes(r.id))teachingHall(b)
    else if(r.kind==='Sports')sportsRooms(b)
    else {commons(b);subjectRooms(b);additionalRooms(b)}
    b.finish(palette)
  }
}
