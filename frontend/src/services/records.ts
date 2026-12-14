import {useRemote} from './guard';
import {useMemo} from 'react';
export function useRecords(){
 const remote=useRemote<any[]>('records',[],15000);
 const rows=useMemo(()=>remote.value.map(r=>({...r,id:String(r.id),userId:String(r.inspector_id),
  originalImage:r.thumbnail?'/api/files/'+r.thumbnail:'',filename:r.type+' #'+r.id+' · Inspector '+r.inspector_id,
  createdAt:r.created_utc?.replace(/(\.\d{3})\d+Z$/, '$1Z') ?? r.created,
  result:r.status!=='COMPLETED'?r.status:r.count?'MISSING_STONE':'QUALITY_PASSED',
  confidence:Math.round(1000*r.score)/10})),[remote.value]);
 return {...remote,rows};
}
