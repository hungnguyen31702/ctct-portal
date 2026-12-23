import {readFileSync} from 'node:fs'
import {unzipSync} from './zip.mjs'
const input=readFileSync(process.argv[2])
let out=''
if(process.argv[2].toLowerCase().endsWith('.docx')){
 const data=unzipSync(input,{filter:f=>f.name==='word/document.xml'&&f.originalSize<12000000})['word/document.xml']
 if(!data)throw Error('docx')
 out=new TextDecoder().decode(data).replace(/<\/w:p>|<w:(?:tab|br)\b[^>]*>/g,' ').replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>')
}else{
 console.log=console.warn=console.info=()=>{}
 globalThis.DOMMatrix??=class {}
 const {getDocument,GlobalWorkerOptions}=await import('./pdf.min.mjs')
 GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.min.mjs',import.meta.url).href
 const doc=await getDocument({data:new Uint8Array(input),isEvalSupported:false,disableFontFace:true,useSystemFonts:false,verbosity:0}).promise
 for(let i=1;i<=Math.min(doc.numPages,200)&&out.length<500000;i++){
 const page=await doc.getPage(i)
 out+=(await page.getTextContent()).items.map(t=>t.str||'').join(' ')+' '
 page.cleanup()
 }
 await doc.destroy()
}
process.stdout.write(out.replace(/\s+/g,' ').trim().slice(0,500000))
