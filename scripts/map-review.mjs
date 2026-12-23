// Draw the interactive chart through the same Canvas 2D methods used in
// the application. This tests destinations, stairs and user actions without
// a graphics context. Set MAP_PROOFS=1 to retain the chart-only views.
import {strict as assert} from 'node:assert'
import {mkdirSync,writeFileSync} from 'node:fs'
import {Window} from 'happy-dom'
import {createCanvas} from '@napi-rs/canvas'
import {Maps} from '../src/map.ts'
import {Shell} from '../src/shell.ts'
import {Motion} from '../src/motion.ts'
import {storey} from '../src/walk-preview.ts'
import {plannerFor,walkDistance} from '../src/routes.ts'

export function reviewChart({data,land,places}){
  const find=id=>places.find(p=>p.id===id)
  const win=new Window()
  const {document}=win
  const globals={window:win,document,innerWidth:1232,devicePixelRatio:1}
  const prev=new Map(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]))
  try{
    Object.assign(globalThis,globals)
    const original=document.createElement.bind(document)
    const player=new Motion(land),shell=new Shell(document.body)
    document.createElement=(name,...params)=>name==='canvas'?createCanvas(1,1):original(name,...params)
    const maps=new Maps(data,places,shell,()=>({player,peers:[],visited:new Set(),route:[],north:true}))
    document.createElement=original
    const el=id=>document.getElementById(id)
    player.travel(find('phy-top'))
    maps.open(find('library'))
    const node=el('chart'),preview=el('preview-walk')
    assert.equal(document.querySelectorAll('#home [data-do="scene"]').length,5)
    assert.equal(document.querySelectorAll('#places .map-item').length,places.length)
    // Title-screen directions must start at B-Dome even after leaving a game.
    preview.click()
    assert.deepEqual(maps.preview.start,find('dome').at)
    preview.click()
    el('home').hidden=true
    const floor=n=>el('map-floors').querySelector('[data-floor="'+n+'"]')
    for(const [w,h] of [[790,572],[365,386],[314,242]]){
      globalThis.innerWidth=w>700?1200:w
      const canvas=createCanvas(w,h)
      node.getContext=()=>canvas.getContext('2d')
      Object.defineProperties(node,{clientWidth:{value:w,configurable:true},clientHeight:{value:h,configurable:true}})
      const save=suffix=>{
        if(process.env.MAP_PROOFS!=='1')return
        mkdirSync('.scratch',{recursive:true})
        writeFileSync('.scratch/chart-'+suffix+'-'+w+'.png',canvas.toBuffer('image/png'))
      }
      for(const [from,to,n] of [['lib-upper','phy-top',3],['atrium','dome-gallery',1],['gate','dome',0],['single','dh-1',0]]){
        const a=find(from),b=find(to)
        player.travel(a)
        maps.fit();maps.select(b)
        assert.equal(maps.preview,undefined)
        if(b.level){
          assert.equal(el('map-floors').hidden,false)
          assert.equal(floor(storey(b.level)).getAttribute('aria-pressed'),'true')
          floor(0).click()
          assert.ok(maps.pins.every(p=>!p.place.level))
          floor(-1).click()
          assert.equal(floor(-1).getAttribute('aria-pressed'),'true')
          floor(storey(b.level)).click()
          assert.ok(maps.pins.some(p=>p.place.id===b.id))
        }
        save(to)
        const zoom=maps.zoom
        assert.equal(preview.hidden,false)
        preview.click()
        assert.equal(maps.preview.stairs,n,from+' to '+to)
        assert.equal(maps.preview.length,walkDistance(plannerFor(land).plan(a.at,b.at,a.level,b.level)))
        assert.match(el('map-detail').textContent,/walk/)
        assert.equal(preview.getAttribute('aria-pressed'),'true')
        for(const leg of maps.preview.legs)for(const [x,z] of leg.path){
          assert.ok(Math.abs(x-maps.center[0])*maps.scale<w/2-2,'route x inside chart')
          assert.ok(Math.abs(z-maps.center[1])*maps.scale<h/2-2,'route y inside chart')
        }
        save(to+'-walk')
        preview.click()
        assert.equal(maps.zoom,zoom)
        assert.equal(maps.preview,undefined)
      }
      maps.select(find('library'))
      preview.click()
      const field=el('search')
      for(const query of ['no-such-place-17','phy-top','']){
        field.value=query;field.dispatchEvent(new win.Event('input'))
        assert.equal(maps.preview,undefined)
        assert.equal(el('map-detail').hidden,query.startsWith('no-'))
        if(query==='phy-top')assert.equal(preview.hidden,false)
      }
      maps.filter('Indoors')
      assert.equal(preview.getAttribute('aria-pressed'),'false')
      maps.filter('')
    }
    maps.context.abort()
  }finally{
    win.close()
    for(const [name,desc] of prev){
      if(desc)Object.defineProperty(globalThis,name,desc)
      else delete globalThis[name]
    }
  }
}
