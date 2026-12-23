import {defineConfig} from 'vite'
import {attachCampus} from './server/campus.mjs'
function mount(server){
  if(server.httpServer)attachCampus(server.httpServer)
}
export default defineConfig({
  base:'./',
  plugins:[{name:'campus-sessions',configureServer:mount,configurePreviewServer:mount}],
  build:{target:'es2022',assetsInlineLimit:0,chunkSizeWarningLimit:960},
  server:{host:'127.0.0.1'},
})
