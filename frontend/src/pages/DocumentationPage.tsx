import React, { useState } from 'react';
import {
  Box,
  Typography,
  Chip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import { motion } from 'framer-motion';
import {
  BookOpen,
  Image as ImageIcon,
  Video,
  Camera,
  FileBadge,
  History,
  Settings as SettingsIcon,
  ChevronDown,
  Sparkles,
  ShieldCheck,
  Cpu,
  Layers,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { PageHeader } from '../components/common/PageHeader';

const DOC_MODULES = [
  {
    id: 'image',
    title: 'Image Detection Module',
    icon: <ImageIcon size={22} style={{ color: '#4F46E5' }} />,
    summary: 'Single & batch gemological photo inspection with real-time bounding box annotations.',
    content:
      'Upload high-resolution macro photos of gemstones or jewellery pieces (solitaires, bracelets, pendants). The YOLOv8 Gem-Optic engine identifies Missing Stones, surface scratches, and structural anomalies with sub-millimeter precision.',
  },
  {
    id: 'video',
    title: 'Video Analysis Module',
    icon: <Video size={22} style={{ color: '#0284C7' }} />,
    summary: 'Frame-by-frame automated inspection for video recordings of production lines.',
    content:
      'Analyze MP4, WebM, or MOV video feeds at approximately four sampled frames per second. The detection pipeline tracks items across consecutive frames, reducing duplicate defect alerts while maintaining a continuous audit log.',
  },
  {
    id: 'live',
    title: 'Live Camera Stream',
    icon: <Camera size={22} style={{ color: '#059669' }} />,
    summary: 'Real-time webcam or USB industrial microscope lens stream analysis.',
    content:
      'Connect high-magnification USB digital microscopes or webcams directly in browser. Features live FPS throttling, exposure calibration, and instant audible defect alert chimes.',
  },
  {
    id: 'reports',
    title: 'Quality & Compliance Reports',
    icon: <FileBadge size={22} style={{ color: '#DC2626' }} />,
    summary: 'Executive PDF certificates, Excel data exports, and Missing Stone analytics charts.',
    content:
      'Generate ISO 9001:2026 audit certificates featuring digital inspector signatures, SHA-256 validation hashes, QR verification codes, and Recharts statistical trends.',
  },
  {
    id: 'history',
    title: 'Inspection History Archive',
    icon: <History size={22} style={{ color: '#7C3AED' }} />,
    summary: 'Searchable database of every scan, confidence score, and inspector sign-off.',
    content:
      'Filter inspection records by date range, SKU code, defect category, or inspector identity. Export raw CSV audit records for ERP software integration.',
  },
  {
    id: 'settings',
    title: 'Account & System Settings',
    icon: <SettingsIcon size={22} style={{ color: '#D97706' }} />,
    summary: 'AI confidence thresholds, theme appearance, notification alerts, and workspace management.',
    content:
      'Customize neural detection thresholds (70–100%), switch application-wide dark/light themes, configure email & desktop push notifications, and export or manage workspace data.',
  },
];

const FAQS = [
  {
    q: 'How does the YOLOv8 Gem-Optic model detect missing stones?',
    a: 'Our deep neural network is trained on over 500,000 annotated high-precision jewellery macro images. It evaluates bezel geometry, claw alignment, and refraction patterns to identify empty mounting settings.',
  },
  {
    q: 'What formats are supported for document exports?',
    a: 'Reports can be exported in executive PDF certificates, formatted Excel spreadsheets (.xlsx), or raw comma-separated CSV records for enterprise SAP/ERP integration.',
  },
  {
    q: 'Is my inspection data stored securely?',
    a: 'Yes. GemsGuard AI adheres to ISO 27001 data protection standards. All stored credentials and inspection records are encrypted locally and in transit.',
  },
  {
    q: 'Can I run dark mode on mobile and tablet devices?',
    a: 'Yes. The application-wide theme system automatically respects system preferences or user toggles across all viewports and screen densities.',
  },
];

export const DocumentationPage: React.FC = () => {
  const [expandedFaq, setExpandedFaq] = useState<string | false>(false);

  return (
    <Box sx={{ pb: 8 }}>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <PageHeader
          title="Platform Documentation"
          description="Comprehensive guide to GemsGuard AI inspection modules, YOLO model configuration, reports, and system settings."
        />
      </motion.div>

      {/* Hero Banner Card */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Box
          sx={{
            background: 'linear-gradient(135deg, #4F46E5 0%, #2563EB 100%)',
            borderRadius: '24px',
            p: { xs: 3, sm: 4 },
            color: '#FFFFFF',
            mb: 4,
            boxShadow: '0 8px 32px rgba(79, 70, 229, 0.28)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              right: -30,
              top: -30,
              width: 180,
              height: 180,
              borderRadius: '50%',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              pointerEvents: 'none',
            }}
          />

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: '12px',
                backgroundColor: 'rgba(255,255,255,0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <BookOpen size={20} />
            </Box>
            <Chip
              label="v8.4.2 Documentation"
              size="small"
              sx={{
                backgroundColor: 'rgba(255,255,255,0.2)',
                color: '#FFFFFF',
                fontWeight: 700,
                fontSize: '0.72rem',
              }}
            />
          </Box>

          <Typography variant="h5" sx={{ fontWeight: 800, mb: 1 }}>
            GemsGuard AI Enterprise Knowledge Base
          </Typography>
          <Typography sx={{ fontSize: '0.9rem', color: 'rgba(255,255,255,0.85)', maxWidth: 640, lineHeight: 1.6 }}>
            Explore technical architecture details, computer vision parameters, detection threshold tuning, and quality assurance workflows.
          </Typography>
        </Box>
      </motion.div>

      {/* Modules Grid */}
      <Typography sx={{ fontWeight: 800, color: 'text.primary', fontSize: '1.2rem', mb: 2.5 }}>
        Core Platform Modules
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 2.5,
          mb: 5,
        }}
      >
        {DOC_MODULES.map((mod, i) => (
          <motion.div
            key={mod.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.15 + i * 0.05 }}
          >
            <Box
              sx={{
                backgroundColor: 'background.paper',
                borderRadius: '20px',
                p: 3,
                border: '1px solid',
                borderColor: 'divider',
                height: '100%',
                boxShadow: '0 4px 20px rgba(15, 23, 42, 0.04)',
                transition: 'all 0.25s ease',
                '&:hover': {
                  boxShadow: '0 8px 30px rgba(15, 23, 42, 0.08)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: '12px',
                    backgroundColor: 'background.subtle',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {mod.icon}
                </Box>
                <Box>
                  <Typography sx={{ fontWeight: 700, color: 'text.primary', fontSize: '1.02rem' }}>
                    {mod.title}
                  </Typography>
                  <Typography sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>
                    {mod.summary}
                  </Typography>
                </Box>
              </Box>
              <Typography sx={{ fontSize: '0.84rem', color: 'text.secondary', lineHeight: 1.6 }}>
                {mod.content}
              </Typography>
            </Box>
          </motion.div>
        ))}
      </Box>

      {/* FAQ Section */}
      <Typography sx={{ fontWeight: 800, color: 'text.primary', fontSize: '1.2rem', mb: 2 }}>
        Frequently Asked Questions
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {FAQS.map((faq, idx) => (
          <Accordion
            key={idx}
            expanded={expandedFaq === `panel-${idx}`}
            onChange={(_, isExp) => setExpandedFaq(isExp ? `panel-${idx}` : false)}
            sx={{
              backgroundColor: 'background.paper',
              borderRadius: '16px !important',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow: '0 2px 8px rgba(15,23,42,0.03)',
              '&:before': { display: 'none' },
            }}
          >
            <AccordionSummary expandIcon={<ChevronDown size={18} style={{ color: '#64748B' }} />}>
              <Typography sx={{ fontWeight: 700, fontSize: '0.92rem', color: 'text.primary' }}>
                {faq.q}
              </Typography>
            </AccordionSummary>
            <AccordionDetails sx={{ pt: 0, pb: 2.5 }}>
              <Typography sx={{ fontSize: '0.85rem', color: 'text.secondary', lineHeight: 1.6 }}>
                {faq.a}
              </Typography>
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>
    </Box>
  );
};

export default DocumentationPage;
