import {CameraSight} from '../src/sight.ts'
// Build scene geometry in memory. No browser, server, network or graphics device.
import { createCanvas } from '@napi-rs/canvas'
import * as THREE from 'three'
import { readFileSync } from 'node:fs'
import { prepareCampus } from '../src/geo.ts'
import { Palette } from '../src/mesh.ts'
import { grounds } from '../src/grounds.ts'
import { buildings } from '../src/architecture.ts'
import { vegetation } from '../src/trees.ts'
import { Land } from '../src/land.ts'
import { details } from '../src/details.ts'
import { horizon, Sky } from '../src/sky.ts'
import { World } from '../src/world.ts'
import { Life } from '../src/life.ts'
import { destinations } from '../src/places.ts'
import { Avatar } from '../src/avatar.ts'
import { Motion } from '../src/motion.ts'

export function sceneData(){
  const raw=JSON.parse(readFileSync(new URL('../public/data/goa.json',import.meta.url),'utf-8'))
  return prepareCampus(raw)
}

export function makeScene(){
  const previous=globalThis.document
  globalThis.document={createElement(tag){
    if(tag!=='canvas')throw new Error('Only texture canvases are supported')
    return createCanvas(1,1)
  }}
  try{
    const data=sceneData()
    const palette=new Palette(),scene=new THREE.Scene(),group=new THREE.Group()
    const land=new Land(data)
    const sky=new Sky(scene,{shadowMap:{}},palette)
    scene.add(group)
    horizon(scene,palette)
    grounds(data,land,group,palette)
    buildings(data,group,palette,land)
    const animate=details(group,land,palette)
    const forest=vegetation(data,land,group,palette)
    scene.updateMatrixWorld(true)
    land.sight=new CameraSight(group)
    const camera=new THREE.PerspectiveCamera(48,16/9,1,2950)
    const lobby=(i=0,t=0)=>World.prototype.lobby.call({camera},i,t)
    const places=destinations(land),motion=new Motion(land)
    const avatar=new Avatar(scene),life=new Life(scene,land,places)
    avatar.root.visible=false
    motion.travel(places[0])
    return {scene,group,forest,sky,palette,land,data,camera,lobby,animate,avatar,life,motion,places}
  }finally{globalThis.document=previous}
}
