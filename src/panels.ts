import {connections,placeLink} from './connections.ts'
import {bags,shirts,tones,hairStyles,type Outfit} from './avatar.ts'
import {type Shell} from './shell.ts'
import {type Soundscape} from './audio.ts'
import {duration,Preferences,trails} from './profile.ts'
import {floorLabel,interior,type Place} from './places.ts'
import {type Shared} from './shared.ts'
import {displayHour} from './sky.ts'
import {metre} from './map.ts'
import {credit,el,esc,icon,key,kindIcon,portrait,round,weatherIcon,type Icon} from './view.ts'

const action=(op:string,name:string,i:Icon,cls='secondary')=>`<button type="button" data-do="${op}" class="${cls}">${icon(i,18)} ${name}</button>`
const option=(op:string,name:string,selected:boolean,data:string)=>`<button data-do="${op}" data-id="${data}" aria-pressed="${selected}">${name}</button>`
const toggle=(op:string,name:string,on:boolean)=>`<button class="switch-line" data-do="${op}" role="switch" aria-checked="${on}">${name}<i></i></button>`
const slider=(id:string,name:string,value:number,min:number,max:number,step:number,label:string)=>`<label class="range-label" for="${id}">${name}<span id="${id}-value">${label}</span></label>
  <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}" />`
const chips=(op:string,choices:string[],selected:string)=>`<div class="chips">${choices.map(v=>option(op,v,v===selected,v)).join('')}</div>`
const line=(op:string,name:string,i:Icon,fine='')=>`<button class="row-btn" data-do="${op}">${icon(i,18)} ${name}<span>${fine}</span>${icon('ChevronRight',16)}</button>`
const top=(name:string)=>`<h4 class="section-title">${name}</h4>`

export function settings(shell:Shell,p:Preferences,audio:Soundscape,inGame:boolean){
  shell.modal('settings',inGame?'Campus menu':'Settings',`
    <div class="menu-grid">
      ${action('map','Campus map','Map')}${action('profile','Avatar','UserRound')}
      ${action('time','Time & weather','Sun')}${action('controls','How to play','Keyboard')}
      ${inGame?action('photo','Photo mode','Camera')+action('journal','Passport','Trophy'):''}
    </div>
    ${top('Graphics')}
    ${chips('quality',['Fast','Balanced','High'],p.quality)}
    <div class="prefs">
      ${toggle('people-toggle','Campus pedestrians and traffic',p.people)}
      ${toggle('north','Keep north up on the minimap',p.north)}
      ${toggle('stats','Show frame rate',p.counter)}
    </div>
    ${top('Camera & sound')}
    ${slider('sensitivity','Look sensitivity',p.sensitivity,.35,2.3,.05,p.sensitivity.toFixed(2)+'×')}
    <div class="prefs">${toggle('invert','Invert vertical look',p.invert)}
    ${toggle('audio','Campus sounds',audio.enabled)}</div>
    ${slider('volume','Volume',p.volume,0,1,.01,Math.round(p.volume*100)+'%')}
    <div class="prefs">
      ${inGame?line('people','Shared campus','Users')+line('notes','Notice board','BookOpen'):''}
      ${document.fullscreenEnabled?line('fullscreen',document.fullscreenElement?'Exit fullscreen':'Fullscreen','Maximize'):''}
      ${line('about','About this campus','Info')}
    </div>
    <div class="button-row">${inGame?action('title','Title screen','ArrowLeft'):''}${action('close',inGame?'Resume':'Done','Check','primary')}</div>`)
}

export function timePanel(shell:Shell,p:Preferences){
  const t=p.time
  const presets:[number,string,Icon][]=[[6.85,'Dawn','Sunrise'],[12.4,'Noon','Sun'],[17.88,'Sunset','Sunset'],[21,'Night','Moon']]
  shell.modal('time','Time & weather',`
    <div class="clock-face" id="clock-face">${icon(weatherIcon(t,p.weather),38)}<b>${displayHour(t)}</b></div>
    <input type="range" id="hours" min="0" max="23.9833" step="0.0166667" value="${t}" aria-label="Time of day"/>
    <div class="chips preset">${presets.map(([k,n,i])=>option('preset',icon(i,18)+n,!p.liveTime&&Math.abs(t-k)<.025,String(k))).join('')}</div>
    <div class="prefs">${toggle('live-time','Use the current time in Goa',p.liveTime)}</div>
    ${top('Weather')}
    <div class="chips weather-list">${['Clear','Cloudy','Monsoon'].map(n=>option('weather',icon(weatherIcon(12,n),17)+n,n===p.weather,n)).join('')}</div>
    <div class="button-row">${action('close','Back to campus','Check','primary')}</div>`,'time-panel')
}
export function chooseOutfit(shell:Shell,p:Preferences,draft:Outfit,online:boolean){
  shell.modal('profile','Make it yours',`
    <form id="edit-form"><div class="person" id="portray">${portrait(draft)}</div>
    <div class="fields"><label>Display name<input type="text" id="name" placeholder="Guest" maxlength="24" value="${esc(p.name)}" autocomplete="off"></label>
    <label>Batch<input type="text" id="batch" placeholder="Year" maxlength="4" pattern="[0-9]{4}" title="A four-digit year" value="${esc(p.batch)}" inputmode="numeric" autocomplete="off"></label></div>
    <p class="fine">${online?'Your name, batch and avatar are visible in your room.':'Both fields are optional. You can explore as a guest.'}</p>
    <div id="outfit"></div>
    <div class="button-row">${action('random','Shuffle','RotateCw')}<button class="primary" type="submit">Save avatar ${icon('Check',18)}</button></div></form>`)
  updateOutfit(draft)
}
export function updateOutfit(o:Outfit){
  const row=(k:keyof Outfit,title:string,colors:string[])=>`<div class="swatch-row"><b>${title}</b><div class="swatches">${colors.map((c,i)=>`<button type="button" data-do="swatch" data-id="${k}-${i}" aria-label="${title} ${i+1}" aria-pressed="${i===o[k]}" style="background:${c}"></button>`).join('')}</div></div>`
  el('portray').innerHTML=portrait(o)
  el('outfit').innerHTML=`${row('tone','Skin',tones)}${row('shirt','T-shirt',shirts)}${row('bag','Backpack',bags)}
    <div class="chips hair">${hairStyles.map((s,i)=>`<button type="button" data-do="swatch" data-id="hair-${i}" aria-pressed="${i===o.hair}">${s}</button>`).join('')}</div>`
}

export function controlsPanel(shell:Shell){
  const rows=[['W A S D','Walk or steer a bicycle'],['← →','Turn the camera'],['Shift','Run or pedal faster'],['Space','Jump'],['F','Get on or off your cycle'],['C','Switch first and third person'],['M','Find a place or get directions'],['E','Nearby rooms and routes back'],['T','Change time and weather'],['P','Enter or exit photo mode'],['J','Passport and timed trails'],['X','Clear a route or trail'],['G','Wave'],['V / R','Toss a biscuit or pet a dog'],['O','Join a shared campus'],['Enter','Room chat'],['N','Room notice board'],['Y','Change minimap orientation'],['H','Hide or show controls'],['Esc','Open the menu or go back']]
  shell.modal('controls','How to play',`<p>Drag to look around. Scroll to zoom, or zoom all the way in for a first-person view.</p>
    <div class="how-touch">${top('On a phone')}<p>Move with the left stick and look around by dragging on the right. Pinch to zoom. Tap the running figure for extra speed or tap the minimap to travel.</p></div>
    ${top('Keyboard')}<div class="keys">${rows.map(([k,v])=>`<div>${key(k)}<span>${v}</span></div>`).join('')}</div>
    ${top('Photo mode')}<p>Fly with WASD, use Q and E for height, and press Space to save. On touchscreens use the arrows for height and tap the shutter.</p>
    <div class="button-row">${action('close','Got it','Check','primary')}</div>`)
}

export function aboutPanel(shell:Shell){
  shell.modal('about','BITS Goa Simulator',`<p>An independent, unofficial 3D exploration of BITS Pilani, K K Birla Goa Campus in Zuarinagar. Inspired by the campus walks at <a href="https://pilani.space/" target="_blank" rel="noopener">pilani.space</a>.</p>
    ${top('What’s on the map')}
    <p>Roads and footprints are projected in metres from a local map extract. The architecture, height estimates, planting and landscape are modelled for this experience. Try the Indoors filter to walk into the library, auditorium, teaching spaces, hostels or sports halls. The room layouts and terrain are approximate. Use campus signs for real-world directions.</p>
    <p>${credit} · <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL 1.0</a>. The <button class="link-btn" data-do="extract">map extract</button> is available under the same licence.</p>
    <p>Ground-level views and locations checked against <a href="https://bpgcmap.vercel.app/" target="_blank" rel="noopener">BPGC Map</a> by <a href="https://github.com/Darelife/campusMap" target="_blank" rel="noopener">Darelife</a>. Interior details draw on the <a href="https://www.bits-goa.ac.in/bits-goa-campus/index.htm" target="_blank" rel="noopener">official virtual tour</a>. Street View screenshots supplied for this project helped check the outdoor details. All 3D models are original.</p>
    <p>With reference to the <a href="https://swd.bits-goa.ac.in/media/SWD_InformationBooklet_23-24.pdf#page=2" target="_blank" rel="noopener">campus plan</a> and <a href="https://www.hafeezcontractor.com/projects/bits-pilani-k-k-birla-goa-campus-goa" target="_blank" rel="noopener">architecture notes</a>.</p>
    ${top('Your visit')}<p>Progress and settings stay in this browser when storage is available. Joining a shared room sends your avatar, display name, optional batch, game position, scores, notes and chat to the session server. Other visitors in that room can see them. Rooms clear when everyone leaves.</p>
    <p>Built with Three.js, Lucide, DM Sans and Fraunces.</p>
    <div class="button-row">${action('credits','Open-source licences','BookOpen')}${action('close','Done','Check','primary')}</div>`)
}

export function placePanel(shell:Shell,p:Place,visited:boolean,fromHome=false,places:Place[]=[]){
  const {approach,nearby}=connections(p,places)
  const walk=(q:Place,isExit=false)=>`<button data-do="walk-to" data-id="${esc(q.id)}">${icon(isExit?'ArrowLeft':kindIcon[q.kind],17)}
  <span>${isExit?'Back to ':''}${esc(q.name)}</span>${icon('Route',16)}</button>`
  const related=approach||nearby.length?`<div class="place-links"><div class="kicker">Walking routes</div>
    ${approach?walk(approach,true):''}${nearby.map(q=>walk(q)).join('')}</div>`:''
  const copy=placeLink(location.href,p.id)?round('place-link','Copy a link to this place','Share2'):''
  shell.modal('place',p.name,`<div class="place-mark">${icon(kindIcon[p.kind],24)} ${p.kind} ${interior(p)?' · '+floorLabel(p):''} ${visited?icon('Check',15)+' Visited':''}</div><p>${esc(p.text)}</p>${p.room?'<small>Indoor model. Room size and position are estimates.</small>':''}
    ${related}<div class="button-row place-actions">${copy}${action('show-map','Show on map','Map')}${fromHome?action('travel','Visit','ArrowRight','primary'):action('route','Directions','Route','primary')}</div>`,'','Campus guide')
}
export function book(shell:Shell,p:Preferences,places:Place[],tab:string,shared:Shared,active:boolean){
  const {visited,records}=p,count=places.filter(q=>visited.has(q.id)).length
  const stats=`<div class="progress-card"><strong>${count} <small>/ ${places.length}</small></strong>
    <div class="progress-track"><i style="width:${100*count/places.length}%"></i></div>
    <div>${metre(p.total-p.cycled)} walked · ${metre(p.cycled)} cycled · ${p.dogs.size} dogs greeted</div></div>`
  const badges:[string,Icon,boolean][]=[['First visit','MapPin',count>0],['Campus regular','Compass',count>=10],['Pedal power','Bike',p.cycled>=1000],['Dog whisperer','PawPrint',p.dogs.size>=3],['Photographer','Camera',p.photos>0],['Hat-trick','Trophy',trails.every(t=>!!records[t.id])]]
  let body=''
  if(tab==='Passport'){
    body=stats+`<div class="badges">${badges.map(([name,i,on])=>`<div class="badge ${on?'earned':''}">${icon(i,21)}<span>${name}</span></div>`).join('')}</div>
      <div class="prefs">${line('map','See all places','Map')}${line('trails','Try a timed trail','Timer')}</div>
      ${top('Discovered')}<div class="stamps">${places.filter(q=>visited.has(q.id)).map(q=>`<button data-do="stamp" data-id="${q.id}">${icon(kindIcon[q.kind],15)} ${esc(q.name)}</button>`).join('')||'<p>Explore a landmark to add the first stamp.</p>'}</div>`
  }else if(tab==='Trails'){
    body=`<p>Starting a trail takes you to its first stop. Follow the blue route on foot or by bicycle. Fast travel ends the attempt.</p>
      ${active?line('cancel','Stop the current trail','X'):''}
      ${trails.map(t=>`<div class="trail"><h3>${t.name}</h3><p>${t.text}</p>
      <div class="trail-stops">${[t.start,...t.stops].map(id=>places.find(p=>p.id===id)!.name).join(' → ')}</div>
      <button class="secondary" data-do="start-trail" data-id="${t.id}">${icon('Flag',16)} Start trail</button>
      ${records[t.id]?'Best '+duration(records[t.id]):''}</div>`).join('')}`
  }else{
    body=`<p>Personal bests stay in this browser. Room results last until everyone leaves.</p>${trails.map(t=>`<div class="trail"><h3>${t.name}</h3><p>Personal best &nbsp; ${records[t.id]?duration(records[t.id]):'No finish yet'}</p>
      ${shared.scores.filter(s=>s.trail===t.id).slice(0,8).map((s,i)=>`<div class="result"><b>${i+1}. ${esc(s.name)}</b><span>${duration(s.seconds)}</span></div>`).join('')}</div>`).join('')}`
  }
  shell.modal('journal','Campus passport',chips('book',['Passport','Trails','Scores'],tab)+`<div class="book-tab">${body}</div>`)
}
