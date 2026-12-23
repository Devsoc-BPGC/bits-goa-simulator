import './style.css'
import './hud.css'
import './map.css'
import './panels.css'
import './landing.css'
import { World } from './world.ts'
import { Simulator } from './app.ts'
import { prepareCampus, type Campus } from './geo.ts'

const loading=document.querySelector<HTMLElement>('#loading')!
const progress=async(msg:string,value:number)=>{
  loading.querySelector('span')!.textContent=msg
  loading.querySelector('progress')!.value=value
  await new Promise<void>(fn=>requestAnimationFrame(()=>fn()))
}

async function readMap():Promise<Campus>{
  const embedded=document.getElementById('campus-data')?.textContent
  if(embedded)return JSON.parse(embedded)
  const response=await fetch('./data/goa.json')
  if(!response.ok)throw new Error('Failed to load the local map. Check the data folder and reload.')
  return response.json()
}
async function start(){
  const data=await readMap()
  const world=new World(document.querySelector<HTMLCanvasElement>('#world')!,prepareCampus(data),data)
  await world.build(progress)
  await progress('Opening campus paths',.96)
  const app=new Simulator(world)
  requestAnimationFrame(now=>{
    app.frame(now)
    loading.hidden=true
  })
}
start().catch(error=>{
  console.error(error)
  loading.hidden=false
  loading.querySelector('progress')!.hidden=true
  loading.querySelector('span')!.textContent=/webgl/i.test(error.message)
    ?'Enable hardware acceleration in a WebGL 2 browser and reload to play.'
    :error.message
})
