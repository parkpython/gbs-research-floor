import {build} from 'esbuild'
import {readFile,writeFile} from 'node:fs/promises'
const src = file => readFile(file,'utf8')
const out = await build({entryPoints:['main.js'], bundle:true, write:false, minify:true,
  legalComments:'none', target:'es2020', format:'iife', charset:'utf8'})
const js = out.outputFiles[0].text
const license = await src('node_modules/three/LICENSE')
const css = await src('ui.css')
const html = (await src('template.html')).replace('/* STYLE */',()=>css)
  .replace('/* SCRIPT */',()=> '/*! '+license+' */\n'+js.replace(/<\/script/gi,'<\\/script'))

await writeFile('index.html',html)
console.log('index.html • '+Math.round(Buffer.byteLength(html)/1024)+' KiB')
