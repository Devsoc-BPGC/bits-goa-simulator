import {readFileSync,writeFileSync} from 'node:fs'
const licenses=[
'BITS Goa Simulator · acknowledgements',
'Map data © OpenStreetMap contributors, provided under ODbL 1.0. The local campus extract is available from Settings in the game and public/data/goa.json in the project.',
'https://www.openstreetmap.org/copyright',
'https://opendatacommons.org/licenses/odbl/1-0/',
'Ground-level architectural reference and factual place checks against the BPGC Map tour by Darelife. Original models. No 360° photographs, tour code or tour link database distributed.',
'https://github.com/Darelife/campusMap/tree/056f694bd16b16fedccba12998d5d92e42ff0a0b',
'https://bpgcmap.vercel.app/',
'Interior reference · official BITS Goa virtual tour',
'https://www.bits-goa.ac.in/bits-goa-campus/index.htm',
'Outdoor comparison using supplied Google Maps Street View and photo sphere screenshots. No photography included.',
'https://www.google.com/maps/@?api=1&map_action=pano&pano=N53zPp4M7QxBArXj7Z-BNQ&heading=133.4&pitch=4.31',
'Campus plan and architectural reference',
'https://swd.bits-goa.ac.in/media/SWD_InformationBooklet_23-24.pdf#page=2',
'https://www.hafeezcontractor.com/projects/bits-pilani-k-k-birla-goa-campus-goa',
'Independent campus project inspired by https://pilani.space/'
]
for(const name of ['three','polygon-clipping','splaytree','robust-predicates','lucide','@fontsource/anton','@fontsource-variable/space-grotesk','@fontsource-variable/dm-sans','@fontsource-variable/fraunces','ws']){
  const base='node_modules/'+name+'/'
  const version=JSON.parse(readFileSync(base+'package.json','utf8')).version
  const file=name==='splaytree'?'Readme.md':name==='polygon-clipping'?'LICENSE.md':'LICENSE'
  const text=readFileSync(base+file,'utf8')
  const license=name==='splaytree'?text.split('## License').at(-1):text
  if(!license||license.length<100)throw new Error('Missing licence for '+name)
  licenses.push('\n\n'+name+' '+version+'\n',license.trim())
}
writeFileSync('public/third-party.txt',licenses.join('\n')+'\n')
