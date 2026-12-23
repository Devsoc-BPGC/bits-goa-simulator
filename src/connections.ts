import {courts} from './courts.ts'
import type {Place} from './places.ts'

// Each group starts with a searchable arrival on the approach. The rest are
// places reached from there. Directions always use the live collision map.
export const entrances=[
  ...Object.keys(courts).map(name=>[name.toLowerCase(),name.toLowerCase()+'-yard']),
  ['dome','atrium','dome-gallery','auditorium','stage','ic','boardroom','augsd'],
  ['library','library-lobby','reading','lounge','lib-meeting','lib-upper'],
  ['cc','cc-lab','admissions','subspot'],
  ['sac','sac-lobby','gym','badminton','tt','squash','snooker','carrom'],
  ['medc','reception','med-room','mpower'],
  ['observatory','telescope'],
  ['shopping','mart','chillies'],
  ['a-mess','a-dining','gajalakshmi'],['c-mess','c-dining'],['d-mess','mess-hall'],
  ['dh-1','dh1-foyer','single'],['dh-2','dh2-foyer'],['dh-3','dh3-foyer'],['dh-4','dh4-foyer','double'],
  ['dh-corner','relish'],['dlt-5','seminar'],['dlt-6','lt450'],['dlt-7','teleclass'],['dlt-9','lt200'],['dlt-10','class120'],
  ['workshop','machine-shop','aero','kratos','erc','innovation'],
  ['mech-entry','mechanical-lab','lt34-hall','lt-mech'],
  ['pu','placement-lobby','placement-hall'],
  ['guest','visitor-room','visitor-dining'],['gate','mandir'],
  ['chem','chem-lab','chemical-lab'],
  ['d-entry','c-rooms','biology-lab'],
  ['lt12-road','lt12-hall'],['lt34-road','lt34-hall'],
  ['phoenix','economics-lab','humanities-lab'],
  ['nab-court','csif','instruments','electrical-lab'],
  ['nab','cs-lift','cs-stairs','cs-landing','cs-lift-up','cs-chambers','cs-outer','cs-inner','cs-north','dash-side','dash','cs-lab'],
  ['nab-lawn','phy-stairs','phy-landing','phy-top','phy-lift','physics-lab'],
  ['audi','auditorium','stage','atrium','ic'],
  ['math','augsd'],
  ['bio-lab','biology-lab'],
  ['spine-d','chem-lab','chemical-lab','class120','lt200','lt450','teleclass'],
]
export function connections(p:Place,places:Place[]){
  const group=entrances.find(row=>row[0]===p.id)??entrances.find(row=>row.includes(p.id))
  const links=group?.map(id=>places.find(q=>q.id===id)).filter((q):q is Place=>!!q)??[]
  return {approach:links[0]===p?undefined:links[0],nearby:links.slice(1).filter(q=>q!==p)}
}
export function placeLink(location:string,id:string){
  const url=new URL(location)
  if(!['http:','https:'].includes(url.protocol))return ''
  // Share just the landmark. Discard any other query fields, like a room code.
  url.search=''
  url.hash=''
  url.searchParams.set('place',id)
  return url.href
}
