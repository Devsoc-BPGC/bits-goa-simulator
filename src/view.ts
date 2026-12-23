import {
  MapPin,Sun,CloudSun,CloudRain,Moon,Volume2,VolumeX,Settings,SlidersHorizontal,Keyboard,CircleHelp,
  ArrowRight,ArrowLeft,ChevronRight,ChevronLeft,ArrowUpRight,X,Check,UserRound,Palette,Map,MapPinned,
  Compass,Navigation,Navigation2,Bike,Footprints,PersonStanding,Users,MessageCircle,Send,Menu,Maximize,
  Minimize,Camera,Trophy,PawPrint,Cookie,Hand,Sparkles,Info,Sunrise,Sunset,Stars,Star,Heart,Flag,Timer,List,
  Search,LocateFixed,Crosshair,CornerDownLeft,ZoomIn,ZoomOut,RotateCcw,Fullscreen,BookOpen,Copy,Download,
  Eye,EyeOff,Scan,Clock,Wind,Share2,Globe,Lock,Pencil,Play,Pause,Medal,Mountain,Trees,School,Utensils,
  BedDouble,Goal,RotateCw,Expand,CircleArrowUp,Route,Ellipsis, type IconNode,
} from 'lucide'
import {bags,shirts,tones, type Outfit} from './avatar.ts'
export const icons={
  MapPin,Sun,CloudSun,CloudRain,Moon,Volume2,VolumeX,Settings,SlidersHorizontal,Keyboard,CircleHelp,
  ArrowRight,ArrowLeft,ChevronRight,ChevronLeft,ArrowUpRight,X,Check,UserRound,Palette,Map,MapPinned,
  Compass,Navigation,Navigation2,Bike,Footprints,PersonStanding,Users,MessageCircle,Send,Menu,Maximize,
  Minimize,Camera,Trophy,PawPrint,Cookie,Hand,Sparkles,Info,Sunrise,Sunset,Stars,Star,Heart,Flag,Timer,List,
  Search,LocateFixed,Crosshair,CornerDownLeft,ZoomIn,ZoomOut,RotateCcw,Fullscreen,BookOpen,Copy,Download,
  Eye,EyeOff,Scan,Clock,Wind,Share2,Globe,Lock,Pencil,Play,Pause,Medal,Mountain,Trees,School,Utensils,
  BedDouble,Goal,RotateCw,Expand,CircleArrowUp,Route,Ellipsis,
}
export type Icon=keyof typeof icons
export const icon=(name:Icon,size=20)=>{
  const node:IconNode=icons[name]
  return `<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${node.map(([tag,attrs])=>`<${tag} ${Object.entries(attrs).map(([k,v])=>k+'="'+v+'"').join(' ')}/>`).join('')}</svg>`
}
export const esc=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
export function el<T extends HTMLElement=HTMLElement>(id:string){return document.getElementById(id) as T}
export const round=(action:string,label:string,i:Icon,cls='')=>`<button class="round ${cls}" type="button" data-do="${action}" title="${esc(label)}" aria-label="${esc(label)}">${icon(i)}</button>`
export const key=(s:string)=>`<kbd>${s}</kbd>`
export const logo=`<svg class="brand-icon" viewBox="0 0 66 52" fill="none" aria-hidden="true">
  <circle cx="46" cy="12" r="10" fill="#ffd471"/>
  <g stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
  <path d="M18 24c0-15 30-15 30 0m-37 1h44m-40 4h36M9 42h48M14 33v6m8-6v6m7-6v6m8-6v6m7-6v6m8-6v6M4 47h58M33 10V7"/>
  </g></svg>`
export function portrait(o:Outfit){
  const hair='#2c2326',skin=tones[o.tone]
  return `<svg class="portrait" aria-hidden="true" viewBox="0 0 96 96">
    <defs><clipPath id="portrait-clip"><circle cx="48" cy="48" r="48"/></clipPath></defs>
    <g clip-path="url(#portrait-clip)"><path fill="#f7cf83" d="M0 0h96v96H0z"/><circle cx="78" cy="12" r="32" fill="#ffe4a9"/>
    ${o.hair===1?`<path fill="${hair}" d="M37 27Q11 14 12 48L6 74Q34 72 30 43Z"/>`:''}
    <path fill="${shirts[o.shirt]}" d="M12 100Q12 68 48 66Q84 68 84 100Z"/>
    <path d="M25 74 29 97m41-23-4 23" stroke="${bags[o.bag]}" stroke-width="8" />
    <path fill="${skin}" d="M40 58h16v15q-8 9-16 0z"/><ellipse cx="48" cy="42" rx="24" ry="27" fill="${skin}"/>
    <g fill="${skin}"><circle cx="24" cy="46" r="6"/><circle cx="72" cy="46" r="6"/></g>
    <path fill="${hair}" d="M24 44Q12 6 50 12Q82 11 72 46L65 31Q49 39 32 29Z"/>
    ${o.hair===2?Array.from({length:6},(_,i)=>`<circle fill="${hair}" cx="${24+i*9}" cy="${26-8*Math.sin(i*.63)}" r="10"/>`).join(''):''}
    ${o.hair===3?`<path d="M19 31C19 1 76 1 76 31Z" fill="#fff6e7"/><rect x="25" y="27" height="7" width="55" rx="3" fill="${shirts[o.shirt]}"/>`:''}
    <g fill="${hair}"><ellipse cx="39" cy="44" rx="2.45" ry="3"/><ellipse cx="57" cy="44" rx="2.45" ry="3"/></g>
    <path d="M43 55Q48 60 53 55" fill="none" stroke="#773e34" stroke-width="2.35" stroke-linecap="round"/></g></svg>`
}
export const credit=`<a class="credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a>`
export const weatherIcon=(h:number,w:string):Icon=>w==='Monsoon'?'CloudRain':w==='Cloudy'?'CloudSun':h<6||h>=19?'Moon':h<8?'Sunrise':h>=17?'Sunset':'Sun'
export const kindIcon:Record<string,Icon>={Landmarks:'MapPin',Academics:'School',Hostels:'BedDouble',Food:'Utensils',Sports:'Goal'}
