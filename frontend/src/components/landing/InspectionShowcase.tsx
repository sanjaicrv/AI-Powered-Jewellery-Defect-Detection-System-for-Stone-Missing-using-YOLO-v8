import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Camera, Check, ChevronLeft, ChevronRight, Image, Maximize2,
  ScanLine, Video, X, CircleAlert, Film,
} from 'lucide-react';
import { ConfidenceSlider } from '../ConfidenceSlider';

function RingSample({ zoom = false }: { zoom?: boolean }) {
  return (
    <div className={zoom ? 'gg-sample gg-closeup' : 'gg-sample'}>
      <img src="/inspection/ring.jpg" width="1536" height="1024" fetchPriority="high"
        alt="Diamond band with an empty setting highlighted on the right of the centre row" />
      <span className="gg-box"><span>Missing stone</span></span>
    </div>
  );
}

export function InspectionVisual() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <figure className="gg-visual">
      <RingSample />
      <div className="gg-overlay">
        <span><ScanLine size={17} />AI Inspection</span>
        <button aria-label="Enlarge inspection example" onClick={() => dialog.current?.showModal()}>
          <Maximize2 size={17} />
        </button>
      </div>
      <figcaption><span><CircleAlert size={17} />Potential defect</span>Illustrative preview</figcaption>
      <dialog ref={dialog} aria-label="Illustrative inspection preview">
        <RingSample />
        <button autoFocus aria-label="Close preview" onClick={() => dialog.current?.close()}><X /></button>
      </dialog>
    </figure>
  );
}

const modes = [
  {
    name: 'Image Inspection', icon: Image, path: '/image', title: 'Check a single photograph',
    description: 'Upload a clear photo to see where a stone may be missing.',
    points: ['Review highlighted settings up close.', 'Adjust the confidence threshold to focus your review.', 'Save the result with the inspection record.'],
  },
  {
    name: 'Video Inspection', icon: Video, path: '/video', title: 'Review a recorded inspection',
    description: 'Upload a video of the piece from different angles. GemsGuard checks frames throughout the recording.',
    points: ['Find potential gaps as the piece turns.', 'Review flagged frames in the defect gallery.', 'Keep relevant frames as evidence.'],
  },
  {
    name: 'Live Camera Inspection', icon: Camera, path: '/live', title: 'Inspect at the workbench',
    description: 'Check pieces in real time with a laptop webcam, a USB camera or a phone connected through Iriun Webcam.',
    points: ['See possible missing stones in the camera view.', 'Adjust confidence while you inspect.', 'Enable automatic capture or take a snapshot yourself.'],
  },
];

function ModePreview({ index }: { index: number }) {
  const [threshold, setThreshold] = useState(50);
  const { icon: Icon, name } = modes[index];
  return (
    <figure className="gg-screen">
      <figcaption><Icon size={18} />{name}<small>Example</small></figcaption>
      <div className="gg-viewport">
        <RingSample zoom={index === 1} />
        {index === 2 && <span className="gg-feed">Camera preview</span>}
      </div>
      {index === 1 ? (
        <div className="gg-frames"><Film size={18} />Flagged frame
          <img src="/inspection/ring.jpg" alt="Saved frame example" loading="lazy" width="66" height="44" />
        </div>
      ) : (
        <ConfidenceSlider percent={threshold} onChange={setThreshold}
          hint="Try the control here. The example image stays fixed." />
      )}
    </figure>
  );
}

export default function InspectionShowcase() {
  const [index, setIndex] = useState(0);
  const tabs = useRef<HTMLButtonElement[]>([]);
  const mode = modes[index];
  const select = (next: number, focus = false) => {
    const position = (next + modes.length) % modes.length;
    setIndex(position);
    if (focus) tabs.current[position]?.focus();
  };

  return (
    <section id="product" className="gg-wrap gg-section gg-product" aria-labelledby="gg-product-title">
      <div className="gg-kicker">Product showcase</div>
      <h2 id="gg-product-title">Three ways to inspect jewellery</h2>
      <div role="tablist" aria-label="Inspection modes" className="gg-tabs">
        {modes.map(({ name, icon: Icon }, i) => (
          <button key={name} role="tab" id={'mode-' + i} aria-selected={index === i}
            aria-controls="mode-preview" tabIndex={index === i ? 0 : -1}
            ref={el => { if (el) tabs.current[i] = el; }}
            onClick={() => select(i)} onKeyDown={event => {
              const keys = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: modes.length - 1 };
              if (event.key in keys) {
                event.preventDefault();
                select(keys[event.key as keyof typeof keys], true);
              }
            }}>
            <Icon size={19} />{name}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="mode-preview" aria-labelledby={'mode-' + index} tabIndex={0}>
        <div key={mode.path} className="gg-slide">
          <ModePreview index={index} />
          <div aria-live="polite" aria-atomic="true">
            <h3>{mode.title}</h3>
            <p>{mode.description}</p>
            <ul>{mode.points.map(point => <li key={point}><Check size={18} />{point}</li>)}</ul>
            <Link to={mode.path}>Open {mode.name}<ArrowRight size={18} /></Link>
          </div>
        </div>
      </div>
      <div className="gg-controls">
        <button aria-label="Previous inspection mode" onClick={() => select(index - 1)}><ChevronLeft /></button>
        {modes.map(({ name }, i) => <button key={name} aria-label={'Show ' + name}
          aria-pressed={index === i} onClick={() => select(i)}><span /></button>)}
        <button aria-label="Next inspection mode" onClick={() => select(index + 1)}><ChevronRight /></button>
      </div>
    </section>
  );
}
