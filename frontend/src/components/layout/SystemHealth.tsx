import {useRemote} from '../../services/guard';
export function SystemHealth(){
 const {value,error}=useRemote<any>('health',{},15000);
 const online=!error && value.status==='ONLINE';
 return <span style={{fontSize:13,fontWeight:600,color:online?'#047857':'#b45309'}}>● AI {online?'online · '+value.device:error?'unavailable':value.status||'connecting'}</span>;
}
export default SystemHealth;
