import {readFileSync,writeFileSync} from 'node:fs'
import {makeScene} from './scene.mjs'
import {walkPlan} from './route-review.mjs'
import {meshIndex,auditPlan} from './geometry-audit.mjs'
import {Routes} from '../src/routes.ts'
import {distance} from '../src/geo.ts'

// Only compare public camera locations and IDs. No execution of the source file.
const pairs=new Map([
  ["A11","dome-side"],
  ["A12","dome"],
  ["A13","library"],
  ["A14","d-entry"],
  ["A15","d-library"],
  ["A16","d-cc"],
  ["A17","spine-d"],
  ["A18","phoenix"],
  ["A19","snake"],
  ["A20","d-cs"],
  ["A21","d-hostels"],
  ["A22","imaginarium"],
  ["A23","d151"],
  ["A24","d153"],
  ["A25","conference"],
  ["A27","cs-wing"],
  ["A28","nab-lawn"],
  ["A29","cs-lift"],
  ["A30","cs-landing"],
  ["A31","cs-lift-up"],
  ["A32","cs-chambers"],
  ["A33","cs-stairs"],
  ["A34","cs-outer"],
  ["A35","cs-inner"],
  ["A36","cs-north"],
  ["A37","dash-side"],
  ["A38","dash"],
  ["A40","nab"],
  ["A41","nab-court"],
  ["PhyStart","phy-stairs"],
  ["PhyTop1","phy-top"],
  ["PhyTop2","phy-lift"],
  ["Entrance","gate"],
  ["CrossRoads","crossroads"],
  ["AH9","ah-9"],
  ["AH6","ah-6"],
  ["AH4_5","ah45"],
  ["AH8_3","ah83"],
  ["AH7_2","colours"],
  ["AH1_corner","a-corner"],
  ["AC_split_barriers","split"],
  ["A_split","a-split"],
  ["AH6 Roadside","ah6-road"],
  ["AH4-5 Roadside Entry","ah45-road"],
  ["AH5-3 Mid Roadside","a-mid"],
  ["AH3 / A Mess Roadside Entry","ah3-road"],
  ["AH2 / A Mess Roadside Entry","ah2-road"],
  ["AH1 Corner Central Lawn","ah1-lawn"],
  ["BITS Pilani Leaf Writing","leaf"],
  ["Library CH2 Intersection","lib-road"],
  ["DH1 Corner","dh-corner"],
  ["DH1","dh-1"],
  ["DH2","dh-2"],
  ["D Mess","d-mess"],
  ["DH3","dh-3"],
  ["DH4","dh-4"],
  ["D Hostel Outdoor","dh-lane"],
  ["D Spine Lovers Lane Entrance","d-lovers"],
  ["LT12","lt12-road"],
  ["LT Ground","lt-ground"],
  ["LT34","lt34-road"],
  ["Mechanical Entrance","mech-entry"],
  ["Workshop Side","ws-side"],
  ["Workshop Lawns","ws-lawn"],
  ["Workshop Corner","ws-corner"],
  ["AH1 Corner Road","ah1-road"],
  ["AH1","ah-1"],
  ["AH7 Lovers Lane","ah7-exit"],
  ["AH7-8 Lovers Lane","ah78-exit"],
  ["AH8 Lovers Lane","ah8-exit"],
  ["Football Ground","sports-edge"],
  ["shetty complex","shopping"],
  ["medc sac","medc"],
  ["ic","ic"],
  ["lt12","lt12-hall"],
  ["lt34 to mech","lt-mech"],
  ["near bio lab","bio-lab"],
  ["c classrooms 30x","c-rooms"],
  ["pragati bdome","pragati"],
  ["audi front","audi"],
  ["lt34","lt34-hall"],
  ["mech dep 1","mech"],
  ["pu ins","pu-ins"],
  ["workshop","workshop"],
  ["pu","pu"],
  ["bdome center","atrium"],
  ["biodeptBdome","bio"],
  ["chemdeptBdome","chem-dept"],
  ["mathdeptBdome","math"],
  ["ch1","ch-1"],
  ["Fk","foodking"],
  ["libToC","lib-c"],
  ["ch2","ch-2"],
  ["CH3 Road","ch3-road"],
  ["CH3","ch-3"],
  ["C side laundry road","c-laundry-road"],
  ["C side laundry","c-laundry"],
  ["C Mess Side","c-mess"],
  ["CH7","ch-7"],
  ["CH4","ch-4"],
  ["CH5","ch-5"]
])
const input=process.argv[2]||'.scratch/tour-nodes.ts'
const raw=readFileSync(input,'utf8')
const nodes=raw.split(/\r?\n  \{\r?\n\s*id: /).slice(1).map(s=>{
  const id=s.match(/^"([^"]+)"/)[1]
  const [lng,lat]=s.match(/gps:\s*\[([^\]]+)\]/)[1].split(',').map(Number)
  const links=Array.from(s.matchAll(/nodeId:\s*"([^"]+)"/g),m=>m[1])
  return {id,links,p:[(lng-73.88030)*107350,(15.39268-lat)*110650]}
})
const {land,places,group}=makeScene()
const index=meshIndex(group)
const routes=new Routes(land)
const find=id=>places.find(p=>p.id===pairs.get(id))
const stats={nodes:nodes.length,places:places.length,reachable:0,level:0,rawOpen:0,rawGround:0,rawUpper:0,within1:0,within5:0,largest:0,checked:0,walked:0,unobstructed:0,invalid:[]}
const report=[]
for(const n of nodes){
  const dest=find(n.id)
  if(!dest){console.error('Unmatched key',n.id);process.exitCode=1;continue}
  const open=land.deckClear(dest.level||'ground',n.p,.5)
  const dist=distance(dest.at,n.p)
  if(open){stats.rawOpen++;if(dest.level)stats.rawUpper++;else stats.rawGround++}
  if(dest.level)stats.level++
  if(dist<=1.01)stats.within1++
  if(dist<=5)stats.within5++
  stats.largest=Math.max(stats.largest,dist)
  const via=routes.plan(places[0].at,dest.at,'ground',dest.level)
  const reachable=via.length>0&&land.deckClear(dest.level||'ground',dest.at,.44)
  if(reachable)stats.reachable++
  else stats.invalid.push('Unreachable '+dest.id)
  let passed=0
  for(const id of n.links){
    stats.checked++
    if(!find(id)){stats.invalid.push('Unknown reference '+id);continue}
    const target=find(id)
    const legs=routes.plan(dest.at,target.at,dest.level,target.level)
    const error=walkPlan(land,dest,target,legs)
    if(!error){passed++;stats.walked++}
    else stats.invalid.push(n.id+' to '+id+' · '+error)
    const hits=auditPlan(index,land,legs)
    if(legs.length&&!hits.length)stats.unobstructed++
    else stats.invalid.push(n.id+' to '+id+' · mesh obstruction '+hits[0]?.kind+' at '+hits[0]?.pos.toArray())
  }
  report.push([n.id,dest.name,dest.level||'ground',dist.toFixed(1),open?'yes':'no',passed+'/'+n.links.length])
}
console.log(stats)
if(stats.invalid.length||stats.checked!==213||stats.nodes!==101||new Set(pairs.values()).size!==101||stats.largest>1.5||stats.level!==11)process.exitCode=1
if(process.argv.includes('--write')){
  writeFileSync('docs/positions.md',[
    '# Camera position comparison','',
    'Compared against the [public reference list](https://github.com/Darelife/campusMap/blob/056f694bd16b16fedccba12998d5d92e42ff0a0b/frontend/app/data/nodes.ts). Offsets are horizontal metres from the listed GPS coordinates to each arrival. Open describes a 0.5 m clearance test on the interpreted floor. The last column counts outgoing tour links checked using the movement and stair code. Each path also undergoes a separate intersection test against the render geometry at chest and eye height. A row with no links can still be reached by free roaming.','',
    '| Reference ID | Simulator stop | Floor | Offset (m) | Open | Links walked |','|---|---|---|---:|---|---:|',
    ...report.map(row=>'| '+row.join(' | ')+' |'),''].join('\n'))
}
