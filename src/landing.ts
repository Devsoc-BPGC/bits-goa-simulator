import {icon,round,el} from './view.ts'
import {stages} from './world.ts'

const sketches=[
 'M2 32h60M4 32V17l8-5 8 5v15m24 0V17l8-5 8 5v15M18 16h28M21 14v-4h22v4M23 10q9-13 18 0M24 20v12m16-12v12M28 32v-9h8v9M9 20h6m-6 5h6m34-5h6m-6 5h6',
 'M2 32h60M18 32q4-8 2-19m0 0Q12 3 4 16q9-4 16-3Q10 14 11 23q3-6 9-10Q17 2 26 3l-6 10q11-10 16 0H20q10 1 9 9M46 32l-2-14q-7-7-13 0h13q2-9 9-8l-9 8q10-6 15 2l-15-2q-7 2-6 7M25 32l8-6h6',
 'M2 32h60M5 32V12l31-8v28m0-18 22 4v14M11 16l19-5m-19 11 19-4m-19 10 19-3m12-5 10 2m-10 4 10 2M17 10v20',
 'M2 32h60M8 31V13m5 18V13m5 18V13M7 11h12m7 18 8-9L48 4l7 6-14 16-6 2-6 5Zm8-9 7 6M50 27a5 5 0 1 0 10 0 5 5 0 1 0-10 0m2-4 6 8',
 'M2 32h60M4 32V13l10-8 10 8v19M14 5h35l10 8v19M24 13h35M10 17h7m-7 6h7m13-5h23m-23 6h23m-18-9v9m12-9v9M11 32v-5h6v5'
]
export const startKey='goa.home.start'
export function pinned(){
  try{return localStorage.getItem(startKey)}catch{return null}
}
export function landing(){
  const mark=document.querySelector('#loading .campus-logo')?.outerHTML??''
  return `<div id="home">
    <header class="coast-bar">
      <h1>${mark}<span>Campus<br>Simulator</span></h1>
      <nav>
        <button data-do="map">${icon('Map')}Campus map</button>
        <button data-do="controls">${icon('Keyboard')}How to play</button>
        <button data-do="about">${icon('Info',18)}About</button>
      </nav>
      <div class="coast-tools">
        <button data-do="profile" id="custom" title="Customise avatar" aria-label="Customise avatar"></button>
        ${round('audio','Toggle sound','VolumeX','sound')}
        ${round('settings','Settings','Settings')}
      </div>
    </header>
    <main class="coast-scene">
      <div class="coast-meta"><span>${icon('MapPin',16)} Zuarinagar, Goa</span><button id="time-btn" data-do="time" title="Time and weather"></button></div>
      <div class="coast-caption">
        <div class="coast-title"><span id="stage-id"></span>
          <button data-do="stage-place" title="About this location" id="stage-name" aria-live="polite"></button>
        </div>
        <div class="coast-start">
          <button data-do="surprise" title="Discover a random campus stop">${icon('Sparkles')}Surprise me</button>
          <button data-do="enter">Explore campus ${icon('ArrowRight',23)}</button>
        </div>
      </div>
    </main>
    <footer class="coast-deck">
      <div class="coast-row">
        <b>Choose a starting point</b>
        <button data-do="pin-start" id="pin-start"></button>
        ${round('prev','Previous campus view','ChevronLeft')}${round('next','Next campus view','ChevronRight')}
      </div>
      <nav aria-label="Campus starting points">${stages.map((scene,i)=>`
        <button data-do="scene" data-id="${i}" aria-label="${scene.name}" title="${scene.name}">
          <svg viewBox="0 0 64 36" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${sketches[i]}"/></svg>
          <span>${scene.name}</span>
        </button>`).join('')}</nav>
      <div class="coast-credits">
        <span>Made with ❤️ by <strong>DevSoc</strong></span>
        <span>Main Contributors: <strong>Utkarsh Sharma</strong></span>
      </div>
    </footer>
  </div>`
}
export function showScene(index:number){
  const scene=stages[index]
  el('stage-id').textContent='0'+(index+1)+' / 0'+stages.length+'   •   '+scene.subtitle
  el('stage-name').innerHTML=scene.name+icon('ArrowUpRight',24)
  const saved=pinned()
  for(const b of document.querySelectorAll<HTMLElement>('#home [data-do="scene"]')){
    b.setAttribute('aria-pressed',String(b.dataset.id===String(index)))
    b.classList.toggle('saved-stop',b.dataset.id===saved)
  }
  const pin=el('pin-start'),active=saved===String(index)
  pin.innerHTML=icon('Star',17)+(active?'Default start':'Set as default')
  pin.setAttribute('aria-pressed',String(active))
  pin.title=active?'Remove default starting point':'Start here next time'
}
