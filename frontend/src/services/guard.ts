import {useEffect,useState} from 'react';

export async function request<T=any>(path:string,method='GET',data?:unknown):Promise<T>{
  const file=data instanceof FormData;
  const response=await fetch('/api/'+path,{method,credentials:'same-origin',
    headers:file?{}:{'Content-Type':'application/json'},
    body:file?data:JSON.stringify(data)});
  if(!response.ok){
    if(response.status===401 && !['login','login/admin','me'].includes(path)) location.assign('/login');
    if(response.status===403 && path==='login/admin'){
      throw new Error('This account has Inspector access. Use Inspector sign in.');
    }
    const errors:Record<number,string>={400:'Check your input and file size.',401:'Invalid email or password.',
      403:'Access denied or registration disabled.',409:'Email already used or inspection unavailable.',
      413:'Upload too large.',429:'A video is processing. Please retry shortly.',502:'Inference failed. Check the file and engine status.'};
    throw new Error(errors[response.status]||'Request failed ('+response.status+')');
  }
  const text=await response.text();
  return text?JSON.parse(text):undefined;
}
export function useRemote<T=any>(path:string,initial:T,interval=0){
  const [value,set]=useState<T>(initial);
  const [error,fail]=useState('');
  const [revision,bump]=useState(0);
  useEffect(()=>{
    if(!path)return;
    let active=true;
    const load=()=>request<T>(path).then(v=>{if(active){set(v);fail('')}}).catch(e=>{if(active)fail(e.message)});
    load();
    const timer=interval?setInterval(load,interval):undefined;
    return ()=>{active=false;clearInterval(timer)};
  },[path,revision,interval]);
  return {value,error,reload:()=>bump(n=>n+1)};
}
export async function report(id:number|string){
  try{
    const file=await request('inspections/'+id+'/report','POST');
    location.assign('/api/files/'+file.id);
  }catch(e){alert(e.message)}
}
export async function upload(path:string,url:string,name:string){
  const blob=await (await fetch(url)).blob();
  const form=new FormData();
  form.append('file',blob,name);
  return request(path,'POST',form);
}
export const evidence=(file:any)=>file?'/api/files/'+file.id:'';
