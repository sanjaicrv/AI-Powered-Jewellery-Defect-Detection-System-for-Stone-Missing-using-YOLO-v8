import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Camera, ChartNoAxesCombined, Check, CirclePlay, FileDown,
  FolderClock, HardDrive, Images, LockKeyhole, Menu, ScanLine, SearchCheck,
  ShieldCheck, SlidersHorizontal, Smartphone, Upload, UserRound, X, type LucideIcon,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import InspectionShowcase, { InspectionVisual } from '../components/landing/InspectionShowcase';
import './landing.css';

const links = [
  ['Home', 'home'], ['Product', 'product'], ['Features', 'features'],
  ['How It Works', 'how-it-works'], ['Industries', 'industries'],
];

type Card = [LucideIcon, string, string];
const steps: Card[] = [
  [Upload, 'Upload or capture', 'Choose a photo, upload a video or position the piece under a camera.'],
  [ScanLine, 'AI inspection', 'GemsGuard checks the visible settings for signs of missing stones.'],
  [SearchCheck, 'Review results', 'Check highlighted areas and confidence scores against the piece.'],
  [FileDown, 'Save and report', 'Keep inspection evidence and download a PDF for your quality records.'],
];

const features: Card[] = [
  [ScanLine, 'Missing-stone detection', 'Automatically flag settings that may need a closer look.'],
  [Images, 'Three inspection modes', 'Work with photos, recorded video or a live feed.'],
  [SlidersHorizontal, 'Confidence control', 'Set the minimum confidence for a finding to appear.'],
  [Smartphone, 'Phone and webcam support', 'Use a built-in camera, USB webcam or phone with Iriun.'],
  [Camera, 'Automatic capture', 'Save images of potential defects when automatic capture is enabled.'],
  [FolderClock, 'Inspection history', 'Trace a result back to its inspection record and saved images.'],
  [ChartNoAxesCombined, 'Quality dashboard', 'Review inspection activity and spot patterns in the results.'],
  [FileDown, 'Downloadable reports', 'Share findings with your quality team in a PDF.'],
  [LockKeyhole, 'Role-based access', 'Give inspectors and admins the tools and records they need.'],
  [HardDrive, 'Local storage', 'Keep inspection records and defect images on your local system.'],
];

const examples = ['Rings', 'Necklaces', 'Earrings', 'Bracelets', 'Pendants', 'Stone-studded pieces'];

function Brand() {
  return <a className="gg-brand" href="#home"><img src="/gem.svg" width="38" height="38" alt="" />
    <span>GemsGuard <b>AI</b></span></a>;
}

function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');
  const toggle = useRef<HTMLButtonElement>(null);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('.gg[id], .gg section[id]'))
      .filter(section => links.some(([, id]) => id === section.id));
    const target = document.getElementById(window.location.hash.slice(1));
    target?.scrollIntoView?.({ behavior: 'instant' });
    const update = () => {
      const current = sections.filter(section => section.getBoundingClientRect().top <= 125).pop();
      setActive(current?.id ?? 'home');
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <header onKeyDown={e => {
      if (e.key === 'Escape' && open) { setOpen(false); toggle.current?.focus(); }
    }} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
      <div className="gg-wrap gg-nav" onClick={e => {
        if ((e.target as Element).closest('a')) setOpen(false);
      }}>
        <Brand />
        <button className="gg-toggle" ref={toggle} aria-expanded={open} aria-controls="gg-navlinks"
          aria-label="Toggle navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        <nav id="gg-navlinks" aria-label="Main" data-open={open}>
          {links.map(([name, id]) => <a key={id} href={'#' + id}
            aria-current={active === id ? 'location' : undefined}>{name}</a>)}
          {!isAuthenticated && <Link className="gg-mobile-login" to="/login">Sign In</Link>}
        </nav>
        <div className="gg-actions">
          {isAuthenticated ? <Link className="gg-btn" to="/dashboard">Dashboard <ArrowRight /></Link> : <>
            <Link className="gg-login" to="/login">Sign In</Link>
            <Link className="gg-btn" to="/get-started">Get Started <ArrowRight /></Link>
          </>}
        </div>
      </div>
    </header>
  );
}

function StartLink() {
  return <Link className="gg-btn" to="/image">Start Inspection <ArrowRight /></Link>;
}

function Cards({ items, numbered = false }: { items: Card[]; numbered?: boolean }) {
  return <ol className={numbered ? 'gg-steps' : 'gg-features'}>
    {items.map(([Icon, title, detail], i) => <li key={title}>
      <div><Icon />{numbered && <span>0{i + 1}</span>}</div>
      <h3>{title}</h3><p>{detail}</p>
    </li>)}
  </ol>;
}

function Workspace() {
  return (
    <section className="gg-wrap gg-section gg-workspace" id="workspace">
      <div>
        <div className="gg-kicker">Secure inspection workspace</div>
        <h2>Access by responsibility</h2>
        <p id="privacy"><strong>Data privacy.</strong> Inspection records and defect evidence stay on the local system. Signed-in users see records according to their role.</p>
      </div>
      <article><UserRound /><h3>Inspector</h3>
        <p>Inspect pieces, capture defects, review your own history and generate reports.</p>
        <Link to="/login/inspector">Inspector sign in <ArrowRight /></Link>
      </article>
      <article><ShieldCheck /><h3>Admin</h3>
        <p>Manage users, monitor all inspections, review defects, check audit logs and configure the system.</p>
        <Link to="/login/admin">Admin sign in <ArrowRight /></Link>
      </article>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div className="gg" id="home">
      <a href="#main" className="gg-skip">Skip to content</a>
      <Header />
      <main id="main">
        <section className="gg-hero">
          <div className="gg-wrap gg-split">
            <div>
              <div className="gg-kicker"><ScanLine size={18} /> AI-powered quality control</div>
              <h1>Every Stone Matters. <span>Inspect with Confidence.</span></h1>
              <p>AI-powered jewellery inspection that helps manufacturers identify missing stones, improve quality control and reduce manual inspection effort.</p>
              <div className="gg-actions"><StartLink />
                <a className="gg-btn gg-secondary" href="#product"><CirclePlay />Explore Product</a>
              </div>
            </div>
            <InspectionVisual />
          </div>
        </section>
        <InspectionShowcase />
        <section id="how-it-works" className="gg-tint">
          <div className="gg-wrap gg-section">
            <div className="gg-kicker">How it works</div><h2>From first look to final report</h2>
            <Cards items={steps} numbered />
          </div>
        </section>
        <section id="features" className="gg-wrap gg-section">
          <div className="gg-kicker">Features</div><h2>Tools for everyday quality checks</h2>
          <Cards items={features} />
        </section>
        <section className="gg-dark">
          <div className="gg-wrap gg-section gg-split">
            <div><div className="gg-kicker">For production teams</div>
              <h2>Catch potential defects before dispatch</h2>
              <p>Flag questionable settings while the piece is still on the floor, when a second look can help avoid rework later.</p>
            </div>
            <ul>{[
              'Reduce repetitive visual checks by focusing on flagged areas.',
              'Use the same review criteria across shifts for more consistent checks.',
              'Keep a digital record so teams can trace each inspection.',
              'Use past findings to decide where to add quality checks.',
            ].map(item => <li key={item}><Check />{item}</li>)}</ul>
          </div>
        </section>
        <section id="industries" className="gg-tint">
          <div className="gg-wrap gg-section">
            <div className="gg-kicker">Industries</div><h2>Jewellery manufacturing and quality control</h2>
            <p>These designs illustrate possible applications. Check performance on your own pieces, settings and lighting before production use.</p>
            <div className="gg-gallery">
              {examples.map((name, i) => <figure key={name}>
                <img loading="lazy" decoding="async" width="508" height="508" alt="" src={'/inspection/example-' + i + '.jpg'} />
                <figcaption>{name}</figcaption>
              </figure>)}
            </div>
          </div>
        </section>
        <Workspace />
        <section className="gg-dark gg-final">
          <div className="gg-wrap gg-section">
            <h2>Bring Intelligence to Jewellery Quality Control.</h2>
            <p>Inspect, identify and document jewellery defects through one unified AI-powered platform.</p>
            <div className="gg-actions"><StartLink /><Link className="gg-btn gg-secondary" to="/login">Sign In</Link></div>
          </div>
        </section>
      </main>
      <footer className="gg-wrap">
        <Brand />
        <nav aria-label="Footer">
          <a href="#product">Product</a><a href="#features">Features</a>
          <a href="#how-it-works">Help</a><a href="#privacy">Privacy</a>
          <Link to="/get-started">Account access</Link>
        </nav>
        <small>© {new Date().getFullYear()} GemsGuard AI</small>
      </footer>
    </div>
  );
}
