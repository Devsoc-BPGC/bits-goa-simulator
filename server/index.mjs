import { createServer } from 'node:http'
import { extname,resolve,sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { stat } from 'node:fs/promises'
import { createReadStream,existsSync } from 'node:fs'
import { attachCampus } from './campus.mjs'
const root=fileURLToPath(new URL('../dist/',import.meta.url))
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'}
export function createCampusServer(){
  const server=createServer(async(req,res)=>{
    if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);res.end();return}
    try{
      const path=decodeURIComponent(new URL(req.url,'http://local').pathname)
      const target=resolve(root,path==='/'?'index.html':'.'+path)
      if(!target.startsWith(resolve(root)+sep)||!types[extname(target)])throw new Error()
      const file=await stat(target)
      if(!file.isFile())throw new Error()
      res.writeHead(200,{
        'Content-Type':types[extname(target)],'Content-Length':file.size,
        'Cache-Control':path.startsWith('/assets/')?'public,max-age=31536000,immutable':'no-cache',
        'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'
      })
      if(req.method==='HEAD')res.end()
      else createReadStream(target).on('error',()=>res.destroy()).pipe(res)
    }catch{res.writeHead(404);res.end('Not found')}
  })
  attachCampus(server)
  return server
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  if(!existsSync(resolve(root,'index.html')))throw new Error('Build first with npm run build')
  const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||4173)
  createCampusServer().listen(port,host,()=>console.log('BITS Goa Simulator running on http://'+host+':'+port+'/'))
}
