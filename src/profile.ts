import {basicOutfit, type Outfit} from './avatar.ts'
import {clamp} from './geo.ts'
import {goaHour,type Weather} from './sky.ts'
import type {Quality} from './world.ts'
import type {Profile} from './shared.ts'

const storageKey='goa.simulator.v1'
export class Preferences{
  outfit:Outfit={...basicOutfit}
  name=''
  batch=''
  visited=new Set<string>()
  records:Record<string,number>={}
  dogs=new Set<string>()
  quality:Quality='Balanced'
  hour=16.2
  liveTime=false
  weather:Weather='Clear'
  volume=.48
  sensitivity=1
  invert=false
  north=false
  counter=false
  people=true
  total=0
  cycled=0
  photos=0
  get time(){return this.liveTime?goaHour():this.hour}
  get profile():Profile{return {name:this.name||'Guest',batch:this.batch,outfit:this.outfit}}
  constructor(){
    try{
      const d=JSON.parse(localStorage.getItem(storageKey)||'{}')
      for(const k of ['north','counter','liveTime','invert','people'] as const)if(typeof d[k]==='boolean')this[k]=d[k]
      for(const k of ['hour','total','cycled','photos','sensitivity','volume'] as const)if(Number.isFinite(d[k]))this[k]=Math.max(0,d[k])
      this.volume=clamp(this.volume,0,1);this.sensitivity=clamp(this.sensitivity,.35,2.3);this.hour%=24
      for(const [k,max] of Object.entries({tone:4,hair:3,shirt:7,bag:3}))if(Number.isInteger(d.outfit?.[k]))this.outfit[k as keyof Outfit]=clamp(d.outfit[k],0,max)
      if(['Fast','Balanced','High'].includes(d.quality))this.quality=d.quality
      if(['Clear','Cloudy','Monsoon'].includes(d.weather))this.weather=d.weather
      this.name=typeof d.name==='string'?d.name.trim().slice(0,24):''
      this.batch=typeof d.batch==='string'&&/^\d{4}$/.test(d.batch)?d.batch:''
      if(Array.isArray(d.visited))this.visited=new Set(d.visited.filter((s:unknown)=>typeof s==='string'))
      if(Array.isArray(d.dogs))this.dogs=new Set(d.dogs.filter((s:unknown)=>typeof s==='string'))
      for(const k of ['green','sprint','spines'])if(Number.isFinite(d.records?.[k]))this.records[k]=d.records[k]
    }catch{/* Session-only mode works when storage is unavailable. */}
  }
  save(){
    try{
      localStorage.setItem(storageKey,JSON.stringify({...this,visited:[...this.visited],dogs:[...this.dogs]}))
      return true
    }catch{return false}
  }
}

export const trails=[
  {id:'green',name:'From gate to dome',start:'gate',stops:['central','flag','dome'],text:'Follow the entrance avenue up the lawns to the B-Dome.'},
  {id:'sprint',name:'After-class lap',start:'dome',stops:['ice','football','cricket','sac','shopping'],text:'Pick up the trail by Ice & Spice and finish at the shopping complex.'},
  {id:'spines',name:'Three mess run',start:'a-mess',stops:['c-mess','library','spine-d','d-mess'],text:'Cross A, C and D Side, with a stop at the library.'},
]
export type Trail=typeof trails[number]
export const duration=(s:number)=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')+'.'+Math.floor((s%1)*10)
