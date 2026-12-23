import type {Room} from './rooms.ts'
import { connect,calibrate,type Concourse,type Passage,type Storey } from './access.ts'
export type Point = [number, number]
export type Ring = Point[]
export type Building = {ground?:Concourse,layers?:Storey[],id:number, p:Ring, holes:Ring[], name:string, type:string, h?:number, levels?:number, relation?:number}
export type Road = {id:number,p:Ring,width:number,name:string,covered:boolean,foot:boolean,type:string}
export type Area = {id:number,p:Ring,name:string,type:string,h:number}
export type Campus = {
  passages?:Passage[], rooms?:Room[],
  origin:Point, mPerDeg:Point, boundary:Ring, buildings:Building[], roads:Road[], areas:Area[],
  parts:{id:number,p:Ring,shape:string,h:number,base:number}[], poi:{id:number,p:Point,type:string,name:string}[]
}
export const TAU=Math.PI*2
export const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,v))
export const mix=(a:number,b:number,u:number)=>a+(b-a)*u
export const approach=(a:number,b:number,k:number,dt:number)=>mix(a,b,1-Math.exp(-k*dt))
export const angleDelta=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
export const distance=(a:Point,b:Point)=>Math.hypot(b[0]-a[0],b[1]-a[1])
export const lerp=(a:Point,b:Point,t:number):Point=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]
export const center=(p:Ring):Point=>p.reduce<Point>((a,b)=>[a[0]+b[0]/p.length,a[1]+b[1]/p.length],[0,0])
export const random=(seed:number)=>()=>{
  seed|=0; seed=seed+0x6D2B79F5|0
  let v=Math.imul(seed^seed>>>15,1|seed)
  v=v+Math.imul(v^v>>>7,61|v)^v
  return ((v^v>>>14)>>>0)/4294967296
}
export function inside(x:number,z:number,poly:Ring){
  let result=false
  for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const b=poly[i][1],d=poly[j][1]
    if ((b>z)!==(d>z)){
      const a=poly[i][0],c=poly[j][0]
      if(x<(c-a)*(z-b)/(d-b)+a)result=!result
    }
  }
  return result
}
export function area(poly:Ring){
  let sum=0
  edges(poly,([x,z],[u,v])=>{sum+=x*v-z*u})
  return sum*.5
}
export function edges(p:Ring,fn:(a:Point,b:Point,i:number)=>void,closed=true){
  for(let i=0;i<p.length-(closed?0:1);i++)fn(p[i],p[(i+1)%p.length],i)
}
export function closest(x:number,z:number,[ax,az]:Point,[bx,bz]:Point):Point{
  const u=bx-ax,v=bz-az,t=clamp(((x-ax)*u+(z-az)*v)/(u*u+v*v||1),0,1)
  return [ax+t*u,az+t*v]
}
export function nearLine(x:number,z:number,line:Ring,closed=false){
  let d=Infinity
  for(let i=closed?0:1,j=closed?line.length-1:0;i<line.length;j=i++){
    const a=line[i],b=line[j]
    const dx=b[0]-a[0],dz=b[1]-a[1],u=x-a[0],v=z-a[1]
    const k=clamp((dx*u+dz*v)/(dx*dx+dz*dz||1),0,1)
    d=Math.min(d,(u-dx*k)**2+(v-dz*k)**2)
  }
  return Math.sqrt(d)
}
export function bounds(p:Ring){
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity
  for(const [x,z] of p){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
  return {x0,x1,z0,z1}
}
// With a positive angle, the cross axis points towards increasing z.
export function offset([x,z]:Point,a:number,u:number,v=0):Point{
  return [x+Math.cos(a)*u-Math.sin(a)*v,z+Math.sin(a)*u+Math.cos(a)*v]
}
export function rect(c:Point,w:number,d:number,a=0):Ring{
  return [offset(c,a,-w/2,-d/2),offset(c,a,w/2,-d/2),offset(c,a,w/2,d/2),offset(c,a,-w/2,d/2)]
}
export function circle(c:Point,r:number,n=24,rz=r):Ring {
  return Array.from({length:n},(_,i)=>[c[0]+r*Math.cos(i*TAU/n),c[1]+rz*Math.sin(i*TAU/n)])
}
export function frame(poly:Ring){
  let longest=0,angle=0
  edges(poly,(a,b)=>{
    if(distance(a,b)>longest){longest=distance(a,b);angle=Math.atan2(b[1]-a[1],b[0]-a[0])}
  })
  const {x0,x1,z0,z1}=bounds(poly.map(([x,z])=>offset([0,0],-angle,x,z)))
  const c=offset([0,0],angle,(x0+x1)/2,(z0+z1)/2)
  return {c,angle,w:x1-x0,d:z1-z0,at:(u:number,v:number)=>offset(c,angle,u,v)}
}
export function eachStep(p:Ring,spacing:number,fn:(pos:Point,angle:number,i:number)=>void,first=0){
  let next=first,index=0
  edges(p,(a,b)=>{
    const len=distance(a,b)
    if(len<.001)return
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
    while(next<=len){fn(lerp(a,b,next/len),angle,index++);next+=spacing}
    next-=len
  },false)
}
export const mainAngle=Math.PI/4
// The main elevation faces southwest. u runs along it, v runs out towards the flag.
export const front=(u:number,v:number):Point=>offset([-1.97,-.15],mainAngle,u,v)
export const toFront=(x:number,z:number)=>offset([0,0],-mainAngle,x+1.97,z+.15)
export const isRoofDetail=(id:number)=>[374521827,364881941,374518627,374518633,374527286,374527287,374535094,374535099,374535100].includes(id)
// Move the four adjacent D hostel walls in from OSM roof outlines to leave
// the central pedestrian street and the cross passage open at ground level.
export function prepareCampus(raw:Campus):Campus{
  const data=structuredClone(raw)
  for(const b of data.buildings){
    // The name polygon occupies the recess in the library footprint.
    // Treat the two as one volume so the public entrance opens into the lobby.
    if(b.id===360813974)b.holes=[]
    if(/^DH-[1-4]$/.test(b.name)){
      const f=frame(b.p)
      b.p=b.p.map(p=>{
        const [x,z]=offset([0,0],-f.angle,p[0]-f.c[0],p[1]-f.c[1])
        return f.at(x*(1-4.6/f.w),z*(1-(b.name==='DH-3'?10.4:6)/f.d))
      })
    }
  }
  const d=data.roads.find(r=>r.id===1568380298)
  if(d){
    d.width=4.2
    // The mapped way doubles back into an outline. Use the centreline of
    // the lane between DH-1/2 and DH-3/4 on its final eastward segment.
    d.p.splice(8,3,[333.5,-.58],[364,-8.12],[394,-15.5])
  }
  connect(data)
  calibrate(data)
  return data
}
export const stairIds=[374531968,377853718,377853717,377853716,374531967,374532540]
export const levelOf=(id:number)=>[.2,.4,.6,.8,1,1.22][stairIds.indexOf(id)]||0
export function buildingInfo(b:Building){
  const hostel=/^[ACD]H-/.test(b.name)
  const newer=b.name.startsWith('DH-') || (b.id>=1257355121&&b.id<=1257355127) || b.name.startsWith('DLT') || b.name==='D-Mess'||b.name==='CH-7'
  const isMain=b.id===360813921, library=b.id===360813974||b.id===374521827
  const big=isMain||library
  const mess=b.name.endsWith('Mess')
  const one=[1489509108,360813877,360813887,1479724986,360813952,1465670505].includes(b.id)||b.name.startsWith("DLT")
  const levels=one?1:b.levels||(hostel?(newer?4:3):mess?1:newer?3:b.id===360813952||b.id===1465670505?1:2)
  const h=b.id===1489509108?3.04:b.id===360813877?3.76:b.name.startsWith('DLT')?6.76:b.h||(big?8:mess?6:b.id===360813949?9:levels*(hostel?3.22:3.95))
  return {hostel,newer,big,mess,library,isMain,levels,h}
}
