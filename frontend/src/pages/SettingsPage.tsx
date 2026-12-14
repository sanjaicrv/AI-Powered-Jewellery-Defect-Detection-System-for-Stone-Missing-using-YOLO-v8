import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Avatar,
  Button,
  TextField,
  Slider,
  Switch,
  IconButton,
  Tooltip,
  Chip,
  Snackbar,
  Alert,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import {
  User,
  Lock,
  Cpu,
  Camera,
  Bell,
  Palette,
  Laptop,
  Info,
  Save,
  RotateCcw,
  ShieldCheck,
  Eye,
  EyeOff,
  CheckCircle2,
  Trash2,
  Download,
  Sparkles,
  Sun,
  Moon,
  Monitor,
  Check,
  Globe,
  BadgeCheck,
  FolderOpen,
  Volume2,
  Layers,
  FileCheck,
  Smartphone,
  ExternalLink,
  Loader2,
  AlertTriangle,
  Mail,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useThemeSettings, AppSettings, ThemeMode, AccentColor, LayoutDensity } from '../contexts/ThemeSettingsContext';
import {request,useRemote} from '../services/guard';
const SettingsCard: React.FC<{
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  danger?: boolean;
}> = ({ title, subtitle, action, children, danger }) => (
  <motion.div
    initial={{ opacity: 0, y: 14 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
  >
    <Box
      sx={{
        backgroundColor: 'background.paper',
        borderRadius: '24px',
        p: { xs: 2.5, sm: 3.5 },
        border: '1px solid',
        borderColor: danger ? '#FEE2E2' : 'divider',
        boxShadow: danger
          ? '0 4px 20px rgba(239, 68, 68, 0.05)'
          : '0 4px 24px rgba(15, 23, 42, 0.04)',
        mb: 3,
        transition: 'all 0.25s ease',
        '&:hover': {
          boxShadow: danger
            ? '0 8px 30px rgba(239, 68, 68, 0.08)'
            : '0 8px 32px rgba(15, 23, 42, 0.07)',
          borderColor: danger ? '#FECACA' : 'divider',
        },
      }}
    >
      {(title || subtitle || action) && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: 2,
            mb: 3,
            pb: 2,
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Box>
            {title && (
              <Typography
                sx={{
                  fontWeight: 700,
                  color: danger ? '#DC2626' : 'text.primary',
                  fontSize: '1.05rem',
                  letterSpacing: '-0.01em',
                }}
              >
                {title}
              </Typography>
            )}
            {subtitle && (
              <Typography sx={{ color: 'text.secondary', fontSize: '0.82rem', mt: 0.25 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
        </Box>
      )}
      {children}
    </Box>
  </motion.div>
);

type SystemEntry = {
  created: string;
  level: 'INFO' | 'WARN';
  component: string;
  message: string;
};

function SystemLogs() {
  const {value, error, reload} = useRemote<SystemEntry[]>('admin/system-logs', []);
  return (
    <SettingsCard title="System logs" subtitle="Latest 200 service events since startup"
      action={<Button onClick={reload} aria-label="Refresh system logs">Refresh</Button>}>
      {error && <p role="alert">{error}</p>}
      <Box component="ul" aria-label="System events" sx={{maxHeight: 360, overflow: 'auto', m: 0, p: 0}}>
        {value.map((entry, i) => (
          <Box component="li" key={entry.created + i} sx={{
            py: 1.25, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.5,
            borderBottom: '1px solid', borderColor: 'divider', fontSize: 14
          }}>
            <time dateTime={entry.created}>{new Date(entry.created).toLocaleString()}</time>
            <Chip size="small" color={entry.level === 'WARN' ? 'warning' : 'info'} label={entry.level}/>
            <strong>{entry.component}</strong>
            <span>{entry.message}</span>
          </Box>
        ))}
      </Box>
    </SettingsCard>
  );
}

export const SettingsPage=()=>{
 const {user}=useAuth();
 const admin=user.role==='Admin';
 const {settings,saveSettings}=useThemeSettings();
 const options=useRemote<any>('settings',null);
 const users=useRemote<any[]>(admin?'admin/users':'',[]);
 const logs=useRemote<any[]>(admin?'admin/audit':'',[]);
 const [msg,setMsg]=useState('');
 async function submit(event:React.FormEvent<HTMLFormElement>,path:string){
   event.preventDefault();
   const form=event.currentTarget;
   const data:any=Object.fromEntries(new FormData(form));
   if(path==='admin/settings'){
     data.confidence=Number(data.confidence);
     data.resolution=Number(data.resolution);
     data.registration=!!data.registration;
     data.autoCapture=!!data.autoCapture;
   }
   if(path.startsWith('admin/users/'))data.active=!!data.active;
   try{
     await request(path,path==='admin/users'?'POST':'PUT',data);
     if(path==='me'){location.reload();return}
     if(path==='admin/users')form.reset();
     users.reload();logs.reload();options.reload();setMsg('Saved changes');
   }catch(e){setMsg(e.message)}
 }
 const s=options.value;
 return <Box sx={{maxWidth:1050,mx:'auto','& form':{display:'flex',alignItems:'center',flexWrap:'wrap',gap:2}}}>
   <Typography variant="h4" sx={{fontWeight:800,mb:3}}>Settings</Typography>
   <SettingsCard title="My profile" subtitle={user.email+' · '+user.role}>
    <form onSubmit={e=>submit(e,'me')}>
     <TextField name="name" required label="Full name" defaultValue={user.name} size="small"/>
     <Button variant="contained" type="submit">Save name</Button>
     <TextField select size="small" label="Theme" slotProps={{select:{native:true}}} value={settings.themeMode}
      onChange={e=>saveSettings({...settings,themeMode:e.target.value as ThemeMode})}>
      {['light','dark','system'].map(v=><option key={v} value={v}>{v}</option>)}
     </TextField>
    </form>
   </SettingsCard>
   {s && !admin && <SettingsCard title="YOLOv8 inference" subtitle="Your admin manages these settings.">
     <Typography>Confidence threshold {Math.round(s.confidence*100)}% · Resolution {s.resolution} px</Typography>
     <Typography>Automatic live capture {s.autoCapture ? 'on' : 'off'}</Typography>
   </SettingsCard>}
   {s && admin && <SettingsCard title="YOLOv8 inference" subtitle="Changes apply to new inspections. Resolution must be a multiple of 32.">
    <form onSubmit={e=>submit(e,'admin/settings')}>
      <TextField type="number" name="confidence" label="Confidence" size="small" required defaultValue={s.confidence} slotProps={{htmlInput:{step:.01,min:.01,max:1}}}/>
      <TextField type="number" name="resolution" label="Resolution" size="small" required defaultValue={s.resolution} slotProps={{htmlInput:{step:32,min:320,max:1280}}}/>
      <label><Switch name="autoCapture" defaultChecked={s.autoCapture}/>Save live defects</label>
      <label><Switch name="registration" defaultChecked={s.registration}/>Public registration</label>
      <Button type="submit" variant="contained">Save configuration</Button>
    </form>
   </SettingsCard>}
   {admin&&<>
    <SettingsCard title="Create inspector">
      <form onSubmit={e=>submit(e,'admin/users')}>
        <TextField name="name" label="Full name" size="small" required/>
        <TextField name="email" label="Email" type="email" size="small" required/>
        <TextField name="password" type="password" autoComplete="new-password" label="Password (10+ characters)" size="small" required slotProps={{htmlInput:{minLength:10}}}/>
        <Button type="submit" variant="contained">Create inspector</Button>
      </form>
    </SettingsCard>
    <SettingsCard title="Inspector accounts" subtitle="Saving an account ends its existing sessions.">
      {users.value.filter(u=>u.role==='INSPECTOR').map(u=><form key={u.id} style={{marginBottom:12}} onSubmit={e=>submit(e,'admin/users/'+u.id)}>
        <TextField size="small" label={'Inspector #'+u.id} name="name" defaultValue={u.name} required/>
        <span>{u.email}</span><label><Switch name="active" defaultChecked={u.active}/>Active</label>
        <Button type="submit">Save</Button>
      </form>)}
    </SettingsCard>
    <SystemLogs/>
    <SettingsCard title="Audit log" subtitle="Latest 500 account activities" action={<Button onClick={logs.reload}>Refresh</Button>}>
      <Box sx={{maxHeight:400,overflow:'auto'}}>
        {logs.value.map(l=><Box key={l.id} sx={{py:1,borderBottom:'1px solid',borderColor:'divider',fontSize:14}}>
         {new Date(l.created).toLocaleString()} · User {l.actor??'unknown'} · {l.action}
        </Box>)}
      </Box>
    </SettingsCard>
   </>}
   <p role="alert">{options.error||users.error||logs.error}</p>
   <Snackbar open={!!msg} autoHideDuration={4500} onClose={()=>setMsg('')} message={msg}/>
 </Box>
}
export default SettingsPage;
