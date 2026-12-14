import {useState, useEffect, useRef} from 'react'
import {request} from '../services/guard'

export function useThreshold(){
  const [percent,setPercent]=useState(50)
  const current=useRef(50)
  const selected=useRef(false)
  function change(value:number){
    selected.current=true
    current.current=value
    setPercent(value)
  }
  useEffect(()=>{
    let active=true
    request('settings').then(settings=>{
      if(active && !selected.current){
        current.current=Math.max(1,Math.round(settings.confidence*100))
        setPercent(current.current)
      }
    }).catch(()=>{})
    return ()=>{active=false}
  },[])
  return {percent,current,change}
}

export function ConfidenceSlider({percent,onChange,disabled=false,hint}:{
  percent:number;onChange:(value:number)=>void;disabled?:boolean;hint:string
}){
  return <label style={{display:'block',borderRadius:18,background:'white',padding:18,border:'1px solid #E2E8F0',color:'#334155',fontSize:13,fontWeight:600}}>
    Confidence threshold <strong style={{color:'#4F46E5',float:'right'}}>{percent}%</strong>
    <input aria-label="Confidence threshold" aria-valuetext={percent+'%'} type="range" min={1} max={100} step={1}
      value={percent} disabled={disabled} onChange={e=>onChange(e.currentTarget.valueAsNumber)}
      style={{display:'block',width:'100%',margin:'12px 0 8px',accentColor:'#4F46E5'}}/>
    <span style={{fontSize:12,color:'#64748B',fontWeight:400}}>{hint}</span>
  </label>
}
