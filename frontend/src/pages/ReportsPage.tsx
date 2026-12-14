import React, { useState, useEffect, useRef } from 'react';
import { Box, Typography, Menu, MenuItem, ListItemIcon, Divider } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText,
  ChevronDown,
  FileSpreadsheet,
  FileDown,
  BarChart2,
  FileBadge,
  TrendingUp,
  Gem,
  Loader2,
} from 'lucide-react';
import {useRecords} from '../services/records';
import {report,evidence,useRemote} from '../services/guard';
import {Button} from '@mui/material';

/* ─────────────────────────────────────────────────────────────
   Animated counter hook
───────────────────────────────────────────────────────────── */
const useCounter = (target: number, duration = 1400): number => {
  const [value, setValue] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    const fps = 60;
    const total = Math.ceil((duration / 1000) * fps);
    let frame = 0;
    const timer = setInterval(() => {
      frame++;
      const progress = frame / total;
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setValue(Math.round(target * eased));
      if (frame >= total) {
        setValue(target);
        clearInterval(timer);
      }
    }, 1000 / fps);
    return () => clearInterval(timer);
  }, [target, duration]);

  return value;
};

/* ─────────────────────────────────────────────────────────────
   Summary Card
───────────────────────────────────────────────────────────── */
interface StatCardProps {
  label: string;
  value: number | string;
  suffix?: string;
  icon: React.ReactNode;
  accentColor: string;
  accentBg: string;
  accentBorder: string;
  delay: number;
  isFloat?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  suffix = '',
  icon,
  accentColor,
  accentBg,
  accentBorder,
  delay,
  isFloat,
}) => {
  const numeric = typeof value === 'number' ? value : 0;
  const counted = useCounter(isFloat ? Math.round(numeric * 10) : numeric);
  const display = isFloat
    ? (counted / 10).toFixed(1)
    : counted.toLocaleString();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay, ease: [0.4, 0, 0.2, 1] }}
    >
      <motion.div
        whileHover={{ y: -3, boxShadow: '0 12px 32px rgba(15,23,42,0.1)' }}
        transition={{ duration: 0.22 }}
        style={{ borderRadius: 20 }}
      >
        <Box
          sx={{
            background: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '20px',
            p: 3,
            boxShadow: '0 2px 12px rgba(15, 23, 42, 0.05)',
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            height: '100%',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Background accent blob */}
          <Box
            sx={{
              position: 'absolute',
              top: -30,
              right: -30,
              width: 90,
              height: 90,
              borderRadius: '50%',
              backgroundColor: accentBg,
              opacity: 0.6,
              pointerEvents: 'none',
            }}
          />

          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: '13px',
                backgroundColor: accentBg,
                border: `1px solid ${accentBorder}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: accentColor,
              }}
            >
              {icon}
            </Box>

            <Box
              sx={{
                px: 1.25,
                py: 0.3,
                borderRadius: '8px',
                backgroundColor: '#F8FAFC',
                border: '1px solid #E2E8F0',
              }}
            >
              <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                All-time
              </Typography>
            </Box>
          </Box>

          <Box>
            <Typography
              sx={{
                fontSize: '1.9rem',
                fontWeight: 800,
                color: '#0F172A',
                lineHeight: 1,
                letterSpacing: '-0.02em',
              }}
            >
              {display}
              {suffix && (
                <span style={{ fontSize: '1.1rem', fontWeight: 700, color: accentColor, marginLeft: 2 }}>
                  {suffix}
                </span>
              )}
            </Typography>
            <Typography sx={{ fontSize: '0.82rem', color: '#64748B', fontWeight: 500, mt: 0.5 }}>
              {label}
            </Typography>
          </Box>
        </Box>
      </motion.div>
    </motion.div>
  );
};

/* ─────────────────────────────────────────────────────────────
   Page
───────────────────────────────────────────────────────────── */
export const ReportsPage: React.FC = () => {

 const {rows,error}=useRecords();
 const [selected,select]=useState('');
 const completed=rows.filter(r=>r.status==='COMPLETED');
 const row=completed.find(r=>r.id===selected)||completed[0];
 const detail=useRemote<any>(row?'inspections/'+row.id:'',null);
 const files=detail.value?.inspection.id==row?.id?detail.value?.files||[]:[];

  const cardVariant = {
    hidden: { opacity: 0, y: -4 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as const } },
  };

  return (
    <Box>
      {/* ══════════════════════════════════════════════════════
          PAGE HEADER
      ══════════════════════════════════════════════════════ */}
      <motion.div variants={cardVariant} initial="hidden" animate="visible">
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-start', md: 'flex-end' },
            justifyContent: 'space-between',
            mb: 4,
            gap: 2,
          }}
        >
          {/* Left */}
          <Box>
            {/* Breadcrumb */}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1 }}>
              <Gem size={13} style={{ color: '#94A3B8' }} />
              <Typography sx={{ fontSize: '0.75rem', color: '#94A3B8', fontWeight: 500 }}>
                GemsGuard AI
              </Typography>
              <Typography sx={{ fontSize: '0.75rem', color: '#CBD5E1' }}>/</Typography>
              <Typography sx={{ fontSize: '0.75rem', color: '#4F46E5', fontWeight: 600 }}>
                Reports
              </Typography>
            </Box>

            <Typography
              variant="h4"
              component="h1"
              sx={{
                fontWeight: 800,
                color: '#0F172A',
                letterSpacing: '-0.025em',
                lineHeight: 1.15,
                fontSize: { xs: '1.5rem', sm: '1.9rem' },
              }}
            >
              Quality &amp; Compliance Reports
            </Typography>
            <Typography
              sx={{
                color: '#64748B',
                fontSize: '0.88rem',
                mt: 0.75,
                maxWidth: 580,
                lineHeight: 1.65,
              }}
            >
Select a completed inspection to generate a PDF or download a saved copy.
            </Typography>
          </Box>


          <Button variant="contained" disabled={!row} onClick={async()=>{await report(row.id);detail.reload()}}>Generate PDF</Button>
        </Box>
      </motion.div>
      <div className="grid gap-4 sm:grid-cols-3 mb-6">
        {['Completed inspections','Missing stones','Saved reports'].map((label,i)=><StatCard key={label} label={label}
          value={[completed.length,completed.reduce((n,r)=>n+r.count,0),completed.reduce((n,r)=>n+Number(r.reports),0)][i]}
          accentColor="#4F46E5" accentBg="#EEF2FF" accentBorder="#E0E7FF" icon={<FileText size={18}/>} delay={0}/>)}
      </div>
      <Box sx={{bgcolor:'background.paper',borderRadius:4,p:3}}>
        <p role="alert">{error||detail.error}</p>
        {row?<><select className="w-full border p-3 rounded-xl mb-6" aria-label="Inspection" value={row.id} onChange={e=>select(e.target.value)}>
          {completed.map(r=><option key={r.id} value={r.id}>{r.filename} · {new Date(r.createdAt).toLocaleString()}</option>)}
        </select>
        <div className="grid gap-6 md:grid-cols-2">
         <div><Typography variant="h6">{row.inspector} · {row.count} missing stones</Typography>
           <p>{row.model} · {row.frames} frames · {Math.round(row.ms)} ms</p>
           <h3 className="font-bold mt-6">Saved reports</h3>
           {files.filter(f=>f.kind==='REPORT').map(f=><a className="block text-indigo-500 p-2" key={f.id} href={evidence(f)}>Download PDF #{f.id}</a>)}
         </div>
         {row.originalImage&&<img src={row.originalImage} className="rounded-xl max-h-96" alt="Annotated inspection"/>}
        </div></>:<p>Complete an inspection to generate your first report.</p>}
      </Box>
    </Box>
  );
};
export default ReportsPage;
