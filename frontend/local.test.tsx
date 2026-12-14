// @vitest-environment jsdom
import {Blob as NodeBlob,File as NodeFile} from 'node:buffer'
import React from 'react'
import {test,expect,vi} from 'vitest'
import {render,fireEvent,waitFor,cleanup} from '@testing-library/react'
import {readFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {strFromU8,unzipSync} from 'fflate'
import {exportCsvReport,exportExcelReport} from './src/utils/exportUtils'
import App from './src/App'

async function spreadsheetIds(blob:NodeBlob){
 const parts=unzipSync(new Uint8Array(await blob.arrayBuffer()))
 const xml=(path:string)=>new DOMParser().parseFromString(strFromU8(parts[path]),'application/xml')
 for(const path of Object.keys(parts))expect(xml(path).querySelector('parsererror')).toBeNull()
 const rows=xml('xl/worksheets/sheet1.xml').querySelectorAll('row')
 expect(rows[0].querySelector('t')?.textContent).toBe('Inspection ID')
 return Array.from(rows).slice(1).map(row=>row.querySelector('t')?.textContent)
}

test('empty history exports column headers without sample inspections', async()=>{
 const downloads:NodeBlob[]=[]
 const originalURL=URL
 vi.stubGlobal('Blob',NodeBlob)
 vi.stubGlobal('URL',class extends originalURL {
   static createObjectURL(blob:any){downloads.push(blob);return 'blob:export'}
   static revokeObjectURL(){}
 })
 const click=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{})
 try{
   exportCsvReport([])
   exportExcelReport([])
   expect((await downloads[0].text()).split(/\r?\n/)).toHaveLength(1)
   expect(await spreadsheetIds(downloads[1])).toEqual([])
 }finally{
   click.mockRestore()
   vi.unstubAllGlobals()
 }
})

test.skipIf(!process.env.GG_FIXTURE)('Get Started, role checks, image and video inspections via Spring',async()=>{
 const origin='http://127.0.0.1:8090'
 // Keep the HTTP client's own multipart encoder when jsdom supplies the DOM.
 vi.stubGlobal('Blob',NodeBlob)
 vi.stubGlobal('File',NodeFile)
 const nativeForm=await new Response('',{headers:{'content-type':'application/x-www-form-urlencoded'}}).formData()
 vi.stubGlobal('FormData',nativeForm.constructor)
 const native=globalThis.fetch
 const result=await native(origin+'/test-mode')
 expect(await result.text()).toBe("isolated")
 let cookie=''
 const failures:string[]=[]
 const uploads:string[]=[]
 vi.stubGlobal('matchMedia',()=>({matches:false,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}}))
 vi.stubGlobal('ResizeObserver',class{observe(){} unobserve(){} disconnect(){}})
 vi.stubGlobal('IntersectionObserver',class{observe(){} unobserve(){} disconnect(){}})
 vi.stubGlobal('alert',(text:string)=>failures.push(text))
 vi.stubGlobal('fetch',async(url:string,init:any={})=>{
   if(url.startsWith('/api/image')||url.startsWith('/api/video'))uploads.push(url)
   if(url==='blob:video')return {blob:async()=>new NodeBlob([readFileSync(process.env.GG_DATA+'/fixture.mp4')],{type:'video/mp4'})}
   if(url==='blob:fixture')return {blob:async()=>new NodeBlob([readFileSync(process.env.GG_FIXTURE!)],{type:'image/jpeg'})}
   const response=await native(origin+url,{...init,headers:{...init.headers,Origin:origin,Cookie:cookie}}).catch(e=>{throw Error(e.message+': '+e.cause)})
   if(response.headers.has('set-cookie'))cookie=response.headers.get('set-cookie')!.split(';')[0]
   return response
 })
 URL.createObjectURL=()=> 'blob:fixture'
 URL.revokeObjectURL=()=>{}
 const route=async(path:string,selector:string)=>{
   cleanup();history.replaceState(null,'',path);render(<App/>)
   await waitFor(()=>{if(!document.querySelector(selector))throw Error(document.body.textContent?.slice(-200))},{timeout:10000})
 }
 const change=(id:string,value:string)=>fireEvent.change(document.getElementById(id)!,{target:{value}})
 const follow=async(path:string)=>{
   const selector='a[href="'+path+'"]'
   await waitFor(()=>expect(document.querySelector(selector)).toBeTruthy(),{timeout:6000})
   fireEvent.click(document.querySelector(selector)!)
 }
 const see=async(text:string)=>waitFor(()=>expect(document.body.textContent).toContain(text),{timeout:10000})
 const checkExport=async(expected:{id:number}[])=>{
   const downloads:NodeBlob[]=[]
   const original=URL.createObjectURL
   const click=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{})
   URL.createObjectURL=(blob:any)=>{downloads.push(blob);return 'blob:export'}
   try{
     const button=(label:string)=>Array.from(document.querySelectorAll('button')).find(b=>b.textContent?.trim()===label)!
     fireEvent.click(button('Export All'))
     fireEvent.click(button('Export Excel'))
     expect(await spreadsheetIds(downloads[0])).toEqual(expected.map(row=>String(row.id)))
     fireEvent.click(document.querySelector('[aria-label="Export Excel"]')!)
     expect(await spreadsheetIds(downloads[1])).toEqual([String(expected[0].id)])
   }finally{
     URL.createObjectURL=original
     click.mockRestore()
   }
 }
 const signIn=async(email:string,secret:string)=>{
   await waitFor(()=>expect(document.querySelector('#login-email')).toBeTruthy(),{timeout:6000})
   change('login-email',email)
   change('login-pass',secret)
   fireEvent.submit(document.querySelector('form')!)
 }
 await route('/','a[href="/get-started"]')
 for(const link of document.querySelectorAll('a')){
   if(link.textContent?.trim()==='Get Started')expect(link.getAttribute('href')).toBe('/get-started')
 }
 await follow('/get-started')
 await see('Choose your workspace')
 expect(document.querySelector('a[href="/login/admin"]')).toBeTruthy()
 expect(document.querySelector('a[href="/login/inspector"]')).toBeTruthy()
 await follow('/register')
 await waitFor(()=>expect(document.querySelector('#reg-name')).toBeTruthy())
 const password=randomUUID()
 const email=randomUUID()+'@example.test'
 change('reg-name','React Fixture')
 change('reg-email',email)
 change('reg-pass',password)
 change('reg-confirm-pass',password)
 fireEvent.submit(document.querySelector('form')!)
 await waitFor(()=>expect(document.body.textContent).toContain('Total Scans'),{timeout:10000})
 expect(document.body.textContent).not.toContain('Manage inspectors')
 await fetch('/api/logout',{method:'POST'})
 await route('/get-started','a[href="/login/admin"]')
 await follow('/login/admin')
 await see('Admin sign in')
 await signIn(email,password)
 await see('This account has Inspector access')
 expect((await fetch('/api/me')).status).toBe(401)
 await follow('/login/inspector')
 await see('Inspector sign in')
 await signIn(email,password)
 await see('Inspector · My inspections')
 expect(document.body.textContent).not.toContain('Manage inspectors')
 await route('/image','input[type=file]')
 const slider=()=>document.querySelector<HTMLInputElement>('input[aria-label="Confidence threshold"]')!
 const adjust=(percent:number)=>fireEvent.change(slider(),{target:{value:String(percent)}})
 expect([slider().min,slider().max,slider().step]).toEqual(['1','100','1'])
 adjust(25)
 fireEvent.change(document.querySelector('input[type=file]')!,{target:{files:[new File(['fixture'],'sample.jpg',{type:'image/jpeg'})]}})
 const detect=()=>Array.from(document.querySelectorAll('button')).find(b=>b.textContent?.includes('Detect Missing Stone'))
 await waitFor(()=>expect(detect()).toBeTruthy())
 fireEvent.click(detect()!)
 await waitFor(()=>{if(!document.body.textContent?.includes('Download PDF Report'))throw Error(failures.join(' ')||document.body.textContent?.slice(-180))},{timeout:12000})
 adjust(90)
 fireEvent.click(detect()!)
 await see('Download PDF Report')
 expect(uploads[0]).toBe('/api/image?threshold=25')
 expect(uploads[1]).toMatch(/^\/api\/image\/\d+\/rerun\?threshold=90$/)
 for(const [path,label] of [['/history','IMAGE #'],['/reports','Generate PDF'],['/settings','YOLOv8 inference'],['/video','Video Inspection Workstation'],['/live','Start Camera']]){
   await route(path,'main')
   await waitFor(()=>{if(!document.body.textContent?.includes(label))throw Error(path+' '+document.body.textContent?.slice(0,340))},{timeout:5000})
   if(path==='/live'){
     adjust(89)
     expect(slider().value).toBe('89')
     await see('Refresh cameras')
     await see('Camera source')
     await see('Use a phone with Iriun')
   }
   if(path==='/history'){
     expect(document.querySelector('[aria-label="Inspection scope"]')).toBeNull()
     expect(document.querySelector('[aria-label="Delete Record"]')).toBeNull()
     await checkExport(await (await fetch('/api/records')).json())
     fireEvent.click(document.querySelector('[aria-label="View Details"]')!)
     await see('missing stones ·')
     expect(document.body.textContent).not.toContain('Verify defects')
   }
   if(path==='/settings'){
     expect(document.querySelector('input[name="confidence"]')).toBeNull()
     for(const title of ['Inspector accounts','Create inspector','System logs','Audit log']){
       expect(document.body.textContent).not.toContain(title)
     }
   }
 }
 await route('/video','input[type=file]')
 adjust(89)
 URL.createObjectURL=()=> 'blob:video'
 fireEvent.change(document.querySelector('input[type=file]')!,{target:{files:[new File(['fixture'],'sample.mp4',{type:'video/mp4'})]}})
 const processVideo=()=>Array.from(document.querySelectorAll('button')).find(b=>b.textContent?.includes('Process Video'))
 await waitFor(()=>expect(processVideo()).toBeTruthy())
 fireEvent.click(processVideo()!)
 await waitFor(()=>{if(!document.body.textContent?.includes('Download PDF Report'))throw Error(failures.join(' ')||'Awaiting video')},{timeout:20000})
 expect(document.body.textContent).not.toContain('Manager')
 expect(uploads.at(-1)).toBe('/api/video?threshold=89')
 expect(failures).toEqual([])
 await fetch('/api/logout',{method:'POST'})
 await route('/get-started','a[href="/login/admin"]')
 await follow('/login/admin')
 await signIn(process.env.GG_ADMIN_EMAIL!,process.env.GG_ADMIN_PASSWORD!)
 await see('Admin · All inspectors')
 await follow('/settings')
 await see('Inspector accounts')
 await see('Audit log')
 await see('System logs')
 await see('Inspection service started')
 expect(document.querySelector('input[name="confidence"]')).toBeTruthy()
 const adminId=(await (await fetch('/api/me')).json()).id
 const records=await (await fetch('/api/records')).json()
 const own=records.filter((row:{inspector_id:number})=>row.inspector_id===adminId)
 expect(own.length).toBeGreaterThan(0)
 expect(own.length).toBeLessThan(records.length)
 await route('/history','[aria-label="Inspection scope"]')
 await see('of '+records.length+' inspections')
 expect(document.querySelector('[aria-label="Delete Record"]')).toBeTruthy()
 const [all,mine]=document.querySelectorAll('[aria-label="Inspection scope"] button')
 fireEvent.click(mine)
 await see('of '+own.length+' inspections')
 expect(mine.getAttribute('aria-pressed')).toBe('true')
 await checkExport(own)
 for(const row of records){
   const label=row.type+' #'+row.id+' · Inspector '+row.inspector_id
   expect(document.body.textContent?.includes(label)).toBe(row.inspector_id===adminId)
 }
 fireEvent.click(all)
 await see('of '+records.length+' inspections')
 expect(all.getAttribute('aria-pressed')).toBe('true')
 await checkExport(records)
 await fetch('/api/logout',{method:'POST'})
 cleanup()
},60000)
