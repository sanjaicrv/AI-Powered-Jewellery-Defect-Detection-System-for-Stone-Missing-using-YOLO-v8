import {useEffect,useRef,useState} from 'react'

export function useCameraSource(onStop:()=>void){
  const video=useRef<HTMLVideoElement>(null)
  const stream=useRef<MediaStream|null>(null)
  const generation=useRef(0)
  const enumeration=useRef(0)
  const [devices,setDevices]=useState<MediaDeviceInfo[]>([])
  const [selected,setSelected]=useState('')
  const [error,setError]=useState('')
  const [resolution,setResolution]=useState('')
  const [pending,setPending]=useState(false)
  const [ready,setReady]=useState(false)
  function release(){
    generation.current++
    stream.current?.getTracks().forEach(track=>track.stop())
    stream.current=null
    if(video.current) video.current.srcObject=null
  }
  function stop(message=''){
    release()
    onStop()
    setReady(false)
    setPending(false)
    setError(message)
  }
  async function refresh(){
    const revision=++enumeration.current
    if(!navigator.mediaDevices?.enumerateDevices){
      setError('Camera access needs a supported browser on localhost or HTTPS.')
      return
    }
    try{
      const list=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput')
      if(revision!==enumeration.current)return
      setDevices(list)
      const active=stream.current?.getVideoTracks()[0]?.getSettings().deviceId
      if(active && !list.some(d=>d.deviceId===active))stop('Camera disconnected. Select another camera.')
      setSelected(id=>list.some(d=>d.deviceId===id)?id:'')
    }catch{
      if(revision===enumeration.current)setError('Cannot list cameras. Check browser permissions and refresh.')
    }
  }
  useEffect(()=>{
    const media=navigator.mediaDevices
    const update=()=>void refresh()
    update()
    media?.addEventListener?.('devicechange',update)
    return ()=>{
      enumeration.current++
      media?.removeEventListener?.('devicechange',update)
      release()
    }
  },[])
  async function preview(id=selected){
    stop()
    if(!navigator.mediaDevices?.getUserMedia){setError('Open GemsGuard on localhost in a camera-enabled browser.');return}
    const version=generation.current
    setPending(true)
    try{
      const incoming=await navigator.mediaDevices.getUserMedia({audio:false,video:{
        width:{ideal:1280},height:{ideal:720},...(id?{deviceId:{exact:id}}:{})
      }})
      if(version!==generation.current){incoming.getTracks().forEach(t=>t.stop());return}
      stream.current=incoming
      const track=incoming.getVideoTracks()[0]
      track.onended=()=>{
        if(version===generation.current){stop('Camera disconnected or access revoked. Reconnect and refresh.');void refresh()}
      }
      const player=video.current!
      player.srcObject=incoming
      await player.play()
      if(version!==generation.current)return
      setResolution(player.videoWidth+' × '+player.videoHeight)
      setSelected(track.getSettings().deviceId||id)
      setPending(false)
      setReady(true)
      void refresh()
    }catch(e){
      if(version!==generation.current)return
      const name=(e as Error).name
      stop(name==='NotAllowedError'?'Allow camera access in browser site permissions and Windows Privacy settings.':
        name==='NotFoundError'||name==='OverconstrainedError'?'Camera unavailable. Connect a camera and refresh.':
        'Could not start the camera. Close other camera apps, check the connection and try again.')
    }
  }
  function select(id:string){
    setSelected(id)
    if(ready||pending)void preview(id)
    else setError('')
  }
  return {video,devices,selected,select,ready,pending,preview,refresh,stop,error,resolution}
}
