// Rebuild the distributable ODbL extract without OSM edit history or personal metadata.
import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs'
const url='https://api.openstreetmap.org/api/0.6/map.json?bbox=73.871,15.385,73.887,15.399'
const file='campus-source.json'
if (!existsSync(file) || process.argv.includes('--refresh')) {
  const res = await fetch(url,{headers:{'User-Agent':'GoaCampusSimulator/1.0 (local campus model import)'}})
  if (!res.ok) throw new Error('OSM extract failed '+res.status)
  const raw = await res.json()
  if (!raw.elements?.some(o=>o.id===124552890)) throw new Error('Missing campus boundary')
  writeFileSync(file,JSON.stringify(raw))
}
const {elements}=JSON.parse(readFileSync(file,'utf8'))
const node = new Map(elements.filter(o=>o.type==='node').map(o=>[o.id,o]))
const way = new Map(elements.filter(o=>o.type==='way').map(o=>[o.id,o]))
const origin=[73.88030,15.39268]
const mPerDeg=[107350,110650]
const project = o=>[+(mPerDeg[0]*(o.lon-origin[0])).toFixed(2),+(mPerDeg[1]*(origin[1]-o.lat)).toFixed(2)]
function points(o,polygon=true) {
  const ids=o.nodes.slice()
  if(polygon && ids[0]===ids.at(-1))ids.pop()
  return ids.map(id=>project(node.get(id))).filter(([x,z],i,a)=>!i||x!==a[i-1][0]||z!==a[i-1][1])
}
const boundary=points(way.get(124552890))
function inside([x,z]){
  let result=false
  for (let i=0,j=boundary.length-1;i<boundary.length;j=i++){
    const [a,b]=boundary[i], [c,d]=boundary[j]
    if ((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a) result=!result
  }
  return result
}
const buildings=[], roads=[], areas=[], parts=[], poi=[]
const joined = new Map()
for(const r of elements.filter(o=>o.type==='relation' && o.tags?.building)){
  const outer=r.members.find(m=>m.role==='outer')
  if(!outer||!way.has(outer.ref))continue
  const holes=r.members.filter(m=>m.role==='inner').map(m=>points(way.get(m.ref)))
  joined.set(outer.ref,{holes,id:r.id,tags:r.tags})
}
for (const o of way.values()){
  const {id}=o, rel=joined.get(id), t={...o.tags,...rel?.tags}
  const p=points(o), local=p.some(inside)
  if(t.building && (local||[1479724991,1479725001,1465670505,1257355132,1489509108].includes(id))){
    const name=t.name||''
    const b={id,name,p,holes:rel?.holes||[],type:t.building}
    if(rel)b.relation=rel.id
    if(t.height)b.h=+t.height
    if(t['building:levels'])b.levels=+t['building:levels']
    buildings.push(b)
  } else if(t['building:part']&&local){
    parts.push({id,p,shape:t['roof:shape']||'flat',h:+t.height||8,base:+t.min_height||0})
  } else if(t.highway && (local||[1479724990,1479724994,1479724998,1479725000].includes(id)||
    (['trunk','trunk_link','primary'].includes(t.highway)&&p.some(([x,z])=>z>450&&z<750&&x<250)))){
    const foot=['path','footway','steps','pedestrian'].includes(t.highway)
    const covered=t.covered==='yes'||id===1257351317
    const width=+(t.width|| (covered?3.5:foot?2.5:t.highway==='service'?6.4:8))
    roads.push({id,p:points(o,false),name:t.name||'',type:t.highway,width,foot,covered})
  } else if ((local && (t.leisure==='pitch'||t.leisure==='garden'||t.amenity==='fountain'||t.landuse==='grass'||t.barrier==='wall'||t.power==='plant'))||
    [118007096,1479801002,1479801003,1550629775,1550629785].includes(id)){
    areas.push({id,p,name:t.name||'',type:t.sport||t.leisure||t.amenity||t.natural||t.barrier||t.power||t.landuse,h:+t.height||0})
  }
}
for(const o of node.values()) {
  const t=o.tags
  if(!t||!(t.name||t.natural==='tree'||t.highway==='street_lamp')||t.amenity==='toilets') continue
  const p=project(o)
  if(inside(p))poi.push({id:o.id,name:t.name||'',type:t.natural||t.highway||t.amenity||t.shop||'',p})
}
const data={source:'© OpenStreetMap contributors · https://www.openstreetmap.org/copyright · ODbL 1.0',url,origin,mPerDeg,boundary,buildings,parts,roads,areas,poi}
if(buildings.length<60 || !buildings.some(b=>b.name==='B-Dome') || roads.length<60)throw new Error('Incomplete map')
mkdirSync('public/data',{recursive:true})
writeFileSync('public/data/goa.json',JSON.stringify(data))
console.log(Object.fromEntries(Object.entries(data).filter(([,v])=>Array.isArray(v)).map(([k,v])=>[k,v.length])))
