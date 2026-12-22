import React, { useState, useEffect, useRef, useContext, createContext } from 'react';
import { createRoot } from 'react-dom/client';
import { motion, AnimatePresence, MotionConfig, useScroll, useTransform, useSpring, useReducedMotion, useMotionValueEvent, useAnimationFrame, useInView } from 'framer-motion';
import { ArrowUpRight, ArrowDown, ArrowRight, Play, X, Menu, Mail, Phone, MapPin, Download, Pause, Search, Plus, Minus, ChevronLeft, ChevronRight, ExternalLink, Github, Linkedin } from 'lucide-react';
import archive from './data/projects.json';
import brands from './data/brands.json';
import './styles.css';

const MotionContext = createContext(true);
const EASE = [0.22, 1, 0.36, 1];

function sanitizeEmbedId(id, type) {
  if (!id) return '';
  if (type === 'youtube') {
    const match = id.match(/^[a-zA-Z0-9_-]{11}$/);
    return match ? id : '';
  }
  if (type === 'drive') {
    const match = id.match(/^[a-zA-Z0-9_-]{25,}$/);
    return match ? id : '';
  }
  return id;
}

const categories = ['All', 'Websites', 'Commercial', 'Backend', 'Full Stack'];
const featured = ['SHYAM: WOMEN\'S HEALTH TRACKER', 'CHARITRA: GAMIFIED READING APP', 'FULL STACK ARCHITECTURE'].map(key => archive.find(p => p.media === key || p.title === key)).filter(Boolean);
const experiences = [
  { date: '2026 · FEB — MAY', title: 'Junior Software Developer Intern', place: 'Edutainer (PAT Technologies Pvt. Ltd.), Bengaluru', text: 'Developed modular React.js applications utilizing hooks (useState, useEffect), Context API, React Router, and dynamic form validation. Connected components to REST APIs using Axios and fetch, and successfully completed 14 rigorous technical evaluations.' },
  { date: '2026 — 2027', title: 'MCA Graduate & Researcher', place: 'Bangalore Institute of Technology, Bengaluru', text: 'Graduated Master of Computer Applications specializing in Web Development (CGPA 8.9). Co-authored academic research paper "AI and its Impact on Human Emotion" published in international journal IJARCCE.' },
  { date: '2025 · 24 HOURS', title: 'Full Stack Hackathon Contributor', place: 'INFOTHON 4.0 National Hackathon', text: 'Engineered "Sarva" farmer-to-consumer direct marketplace under a strict 24-hour deadline. Designed responsive frontend interfaces, authentication modules, and resolved critical database SQL query bottlenecks.' },
  { date: '2021 — 2024', title: 'Bachelor of Computer Applications', place: 'FMKM Cariappa College, Mangalore University', text: 'Graduated BCA with distinction (CGPA 7.54). Mastered algorithmic foundations, data structures, object-oriented programming (Java/C++), and relational database management systems.' },
];
const certificates = [
  { title: 'IJARCCE Research Publication', year: '2026', image: './Asset/img/breakdown/ui.svg' },
  { title: 'JPMorgan Chase Job Simulation', year: '2025', image: './Asset/img/projects/jpmorgan.svg' },
  { title: 'Walmart USA Software Engineering', year: '2025', image: './Asset/img/projects/walmart.svg' },
  { title: 'Oracle Database Administration', year: '2025', image: './Asset/img/breakdown/schema.svg' },
];
const awards = [
  { year: '2026', title: 'Research Paper Published', event: 'IJARCCE International Journal ("AI & Human Emotion")' },
  { year: '2025', title: 'National Hackathon Contributor', event: 'INFOTHON 4.0 24-Hour Hackathon' },
  { year: '2025', title: 'Spring Boot & Kafka Microservices', event: 'JPMorgan Chase Engineering Simulation' },
  { year: '2025', title: 'Advanced Heap & System Design', event: 'Walmart USA Engineering Simulation' },
  { year: '2025', title: 'CODE RED 25 Hackathon', event: 'Round 1 National Qualifier' },
  { year: '2026', title: 'Distinction Graduate (CGPA 8.9)', event: 'Bangalore Institute of Technology' },
];

function Reveal({ children, className = '', delay = 0, as = 'div' }) {
  const enabled = useContext(MotionContext);
  const Component = motion[as];
  return <Component className={className} initial={enabled ? { opacity: 0, y: 32 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, amount: 0.12 }} transition={{ duration: enabled ? 0.75 : 0, delay, ease: EASE }}>{children}</Component>;
}

function MediaImage({ src, alt, className = '', priority = false, ...props }) {
  const [state, setState] = useState('loading');
  const imgRef = useRef(null);
  useEffect(() => {
    const img = imgRef.current;
    setState(img?.complete ? (img.naturalWidth ? 'loaded' : 'error') : 'loading');
  }, [src]);
  return <span className={`media-image ${state} ${className}`}>
    {state === 'error' && <span className="image-fallback"><span className="display">R.</span><span>Preview unavailable</span></span>}
    <img ref={imgRef} src={src} alt={alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} width="960" height="600" onLoad={() => setState('loaded')} onError={e => {
      if (e.currentTarget.src.includes('maxresdefault.jpg')) e.currentTarget.src = e.currentTarget.src.replace('maxresdefault.jpg', 'hqdefault.jpg');
      else setState('error');
    }} {...props} />
  </span>;
}

function Magnetic({ children, className = '', ...props }) {
  const enabled = useContext(MotionContext);
  const x = useSpring(0, { stiffness: 220, damping: 20 });
  const y = useSpring(0, { stiffness: 220, damping: 20 });
  return <motion.a className={className} style={{ x, y }} onPointerMove={e => {
    if (!enabled || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.12); y.set((e.clientY - r.top - r.height / 2) * 0.2);
  }} onPointerLeave={() => { x.set(0); y.set(0); }} {...props}>{children}</motion.a>;
}

function Header({ enabled, onToggle }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState('home');
  useEffect(() => {
    const observer = new IntersectionObserver(entries => entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }), { rootMargin: '-15% 0px -65% 0px' });
    document.querySelectorAll('main > section[id]').forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, []);

  return <header className="site-header">
    <a className="wordmark" href="#home" aria-label="Rajesh, home">RAJESH<span>®</span></a>
    <nav className="desktop-nav" aria-label="Main navigation">{[['portfolio', 'Work'], ['awards', 'Awards'], ['about', 'About'], ['experience', 'Journey'], ['contact', 'Contact']].map(([id, label]) => <a key={id} href={`#${id}`} className={active === id ? 'active' : ''}>{label}</a>)}</nav>
    <div className="header-actions">
      <button className="motion-toggle" onClick={onToggle} aria-label={enabled ? 'Pause animation' : 'Enable animation'} aria-pressed={!enabled}>{enabled ? <Pause size={13} /> : <Play size={13} />}<span>Motion {enabled ? 'on' : 'off'}</span></button>
      <a className="header-contact" href="#contact">Let's talk <ArrowUpRight size={16} /></a>
      <button className="menu-toggle icon-button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'}>{open ? <X /> : <Menu />}</button>
    </div>
    <AnimatePresence>{open && <motion.nav id="mobile-menu" className="mobile-menu" aria-label="Mobile navigation" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}>{[['home', 'Home'], ['portfolio', 'Work'], ['awards', 'Awards'], ['about', 'About'], ['experience', 'Journey'], ['contact', 'Contact']].map(([id, label], i) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}><span>0{i + 1}</span>{label}<ArrowUpRight size={18} /></a>)}</motion.nav>}</AnimatePresence>
  </header>;
}

function Hero({ onProject }) {
  const ref = useRef(null);
  const enabled = useContext(MotionContext);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const titleY = useTransform(scrollYProgress, [0, 1], [0, 180]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, 85]);
  const portraitScale = useTransform(scrollYProgress, [0, 1], [1, 1.08]);
  const copyY = useTransform(scrollYProgress, [0, 1], [0, -55]);
  return <section id="home" className="hero" ref={ref}>
    <div className="hero-top"><span>FULL STACK DEVELOPER (MERN)<br/><span className="muted">SOFTWARE ENGINEER</span></span><span className="availability"><i />AVAILABLE FOR COLLABORATION</span></div>
    <motion.div className="hero-title display" aria-hidden="true" style={enabled ? { y: titleY } : {}} initial={enabled ? { clipPath: 'inset(0 0 100% 0)' } : false} animate={{ clipPath: 'inset(0 0 0% 0)' }} transition={{ duration: 1.4, ease: EASE }}>PORTFOLIO</motion.div>
    <motion.div className="hero-portrait" style={enabled ? { y: portraitY, scale: portraitScale } : {}} initial={enabled ? { opacity: 0 } : false} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: 0.2 }}><img src="./Asset/hero-new-final.webp" alt="Rajesh K N, Full Stack Developer" width="1024" height="1536" fetchPriority="high" /></motion.div>
    <motion.div className="hero-intro" style={enabled ? { y: copyY } : {}} initial={enabled ? { opacity: 0, x: -35 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.9, delay: 0.35, ease: EASE }}>
      <p className="handwriting">Hello, I'm</p><h1 className="display">RAJESH K N<span>.</span></h1><p className="hero-role">FULL STACK &<br />FRONT-END DEVELOPER</p><p className="hero-description">Architecting clean systems. Engineering reliable applications.<br />I transform complex data models and business logic into high-speed, intuitive web experiences.</p>
      <Magnetic href="#portfolio" className="primary-link">Explore my work <ArrowDown size={17}/></Magnetic>
      <span className="hero-location"><MapPin size={12} /> BENGALURU, INDIA</span>
    </motion.div>
    <motion.div className="hero-side" initial={enabled ? { opacity: 0, x: 30 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: 1, delay: 0.55, ease: EASE }}>
      <div className="hero-manifesto"><span className="crosshair" aria-hidden="true">✓</span><p>Every commit.<br />A seamless experience.</p></div>
      <div className="hero-stats"><div><span className="display">4<span>+</span></span><p>PRODUCTION APPS &<br/>FULL STACK PROJECTS</p></div><div><span className="display">8.9</span><p>CGPA MCA BIT<br/>BENGALURU</p></div><div className="hero-award-stat"><span className="display">6<span>+</span></span><a href="#awards" aria-label="View awards and achievements">AWARDS WON<ArrowUpRight size={12}/></a></div><a href="./Asset/cv/Rajesh_K_N_Resume.pdf" download><Download size={16}/><span>DOWNLOAD CV</span></a></div>
    </motion.div>
    <div className="hero-bottom"><button className="reel-button" onClick={() => onProject(featured[0])}><span className="play-circle"><Play size={12} fill="currentColor" /></span>EXPLORE FEATURED<span className="muted">MERN APP</span></button><span className="hero-scroll">SCROLL TO DISCOVER <ArrowDown size={13}/></span><span className="edition">SELECTED WORK / 2026—2027</span></div>
  </section>;
}

function ProjectCard({ project, index, onOpen }) {
  const enabled = useContext(MotionContext);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [-12, 12]);
  const video = ['youtube', 'drive'].includes(project.type);
  return <motion.article ref={ref} className="project-card" layout initial={enabled ? { opacity: 0, y: 32 } : false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: false, amount: 0.08 }} transition={{ duration: enabled ? 0.6 : 0, delay: (index % 3) * 0.06, ease: EASE }} exit={{ opacity: 0, scale: 0.96 }}>
    <button className="project-open" onClick={() => onOpen(project)} aria-label={`View ${project.title}`}><motion.div className="project-picture" style={enabled ? { y } : {}}><MediaImage src={project.image} alt={project.title}/></motion.div><span className="project-type">{project.type === 'render' ? 'SYSTEM BREAKDOWN' : video ? 'DEMO / VIDEO' : project.type === 'website' ? 'WEB APP' : 'SYSTEM / REPO'}</span><span className="project-hover">{video ? <Play fill="currentColor" size={18}/> : <ArrowUpRight size={22}/>}</span><span className="project-frame" aria-hidden="true" /></button>
    <button className="project-caption" onClick={() => onOpen(project)}><span className="project-number display">{String(index + 1).padStart(2, '0')}</span><span><h3>{project.title}</h3><span className="project-category">{project.category}{project.year ? ` / ${project.year}` : ''}</span></span><ArrowUpRight size={20}/></button>
  </motion.article>;
}

function BrandStrip() {
  const enabled = useContext(MotionContext);
  const ref = useRef(null);
  const loopWidth = useRef(0);
  const inView = useInView(ref);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);
  const [showAll, setShowAll] = useState(false);
  useEffect(() => {
    if (!ref.current || showAll) return;
    const update = () => { loopWidth.current = ref.current?.querySelector('.brand-set')?.getBoundingClientRect().width || 0; };
    const observer = new ResizeObserver(update);
    observer.observe(ref.current); update();
    return () => observer.disconnect();
  }, [showAll]);
  useAnimationFrame((time, delta) => {
    if (!enabled || paused || interacting || !inView || showAll || !ref.current || !loopWidth.current) return;
    const el = ref.current;
    el.scrollLeft += Math.min(delta, 40) * 0.038;
    if (el.scrollLeft >= loopWidth.current) el.scrollLeft -= loopWidth.current;
  });
  const move = direction => { setPaused(true); ref.current?.scrollBy({ left: direction * ref.current.clientWidth * .7, behavior: enabled ? 'smooth' : 'instant' }); };
  return <Reveal className="brand-section"><div className="brand-heading"><p>TECH ECOSYSTEM &<br/><strong>COLLABORATORS.</strong></p><div><button className="brand-all" onClick={() => setShowAll(v => !v)} aria-expanded={showAll} aria-controls="brand-collection">{showAll ? 'SHOW CAROUSEL' : `VIEW ALL (${brands.length})`}{showAll ? <Minus size={14}/> : <Plus size={14}/>}</button>{!showAll && <><button className="icon-button brand-pause" aria-label={paused ? 'Resume logo carousel' : 'Pause logo carousel'} aria-pressed={paused} onClick={() => setPaused(v => !v)}>{paused ? <Play size={13}/> : <Pause size={13}/>}</button><button className="icon-button" onClick={() => move(-1)} aria-label="Previous logo"><ChevronLeft size={17}/></button><button className="icon-button" onClick={() => move(1)} aria-label="Next logo"><ChevronRight size={17}/></button></>}</div></div><div id="brand-collection" className={showAll ? 'brand-full-grid' : 'brand-viewport'} ref={ref} onPointerEnter={e => { if(e.pointerType==='mouse') setInteracting(true); }} onPointerLeave={() => setInteracting(false)} onPointerDown={() => setPaused(true)} onFocusCapture={() => setInteracting(true)} onBlurCapture={e => { if (!e.currentTarget.contains(e.relatedTarget)) setInteracting(false); }} tabIndex={showAll ? undefined : 0} role={showAll ? 'list' : 'region'} aria-label="Tech ecosystem and partner logos, scroll to view all">
      {showAll ? brands.map(b => <div className="brand-logo" key={b.file} role="listitem"><img src={`./Asset/svg/brand/${b.file}`} alt={b.name} title={b.name} width="150" height="60" loading="lazy"/><span>{b.name}</span></div>) : <div className="brand-rail">{[0,1].map(copy => <div className="brand-set" key={copy} aria-hidden={copy === 1 ? true : undefined}>{brands.map(b => <div className="brand-logo" key={b.file}><img src={`./Asset/svg/brand/${b.file}`} alt={copy ? '' : b.name} title={b.name} width="150" height="60" loading="lazy" draggable="false"/></div>)}</div>)}</div>}
    </div></Reveal>;
}

function Portfolio({ onProject }) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [limit, setLimit] = useState(9);
  const results = archive.filter(p => (category === 'All' || p.category === category) && `${p.title} ${p.category} ${p.role}`.toLowerCase().includes(query.toLowerCase()));
  const projects = expanded || category !== 'All' || query ? results.slice(0, limit) : featured;
  return <section id="portfolio" className="portfolio section-wrap">
    <Reveal className="section-heading"><div><span className="eyebrow">01 / SELECTED WORK</span><h2>WORK THAT DELIVERS<span className="accent">.</span></h2></div><button className="text-link" onClick={() => { if (expanded) { setExpanded(false); setCategory('All'); setQuery(''); } else { setExpanded(true); setLimit(9); } }}>{expanded ? 'FEATURED WORK' : 'ALL PROJECTS'}<ArrowRight size={21}/></button></Reveal>
    <Reveal className="portfolio-toolbar">
      <div className="filters" role="group" aria-label="Project categories">
        {categories.map(c => <button key={c} className={category === c ? 'selected' : ''} aria-pressed={category === c} onClick={() => { setCategory(c); setExpanded(true); setLimit(9); }}>{c}{c === category && <motion.span className="filter-line" layoutId="filter-line"/>}</button>)}
      </div>
      <label className="search-box"><Search size={15}/><span>Search</span><input aria-label="Search projects" type="search" placeholder="Title or category…" value={query} onChange={e => { setQuery(e.target.value); setExpanded(true); setLimit(9); }}/></label>
    </Reveal>
    <motion.div className="project-grid" layout><AnimatePresence mode="popLayout">{projects.map((p, i) => <ProjectCard key={p.category + p.title + p.media} project={p} index={i} onOpen={onProject}/>)}</AnimatePresence></motion.div>
    {projects.length === 0 && <div className="empty-state"><p>No projects found for "{query}".</p><button className="text-link" onClick={() => { setQuery(''); setCategory('All'); }}>Reset search <X size={15}/></button></div>}
    {expanded && results.length > limit && <div className="load-more"><button className="outline-button" onClick={() => setLimit(v => v + 9)}>Show more projects <Plus size={16}/></button><span>{projects.length} of {results.length} projects</span></div>}
    <BrandStrip/>
  </section>;
}

const processSteps = [
  ['01', 'THE ARCHITECTURE', 'Analyzing system requirements, mapping data entities, and defining user flow interactions.'],
  ['02', 'THE FOUNDATION', 'Building MongoDB/MySQL schemas, Express RESTful endpoints, and JWT authentication pipelines.'],
  ['03', 'THE INTERFACE', 'Crafting modular, reactive, and aesthetic frontend components using React and Tailwind CSS.'],
  ['04', 'THE INTEGRATION', 'Wiring dynamic APIs with Axios, validating user inputs, and rigorous response error handling.'],
  ['05', 'THE DEPLOYMENT', 'End-to-end testing, Git/GitHub version control, and optimized cloud production deployment.'],
];
function Awards({onProject}) {
  const [expanded,setExpanded] = useState(false);
  const laurelPath = 'M48 94C8 68 9 30 35 5M22 61C8 60 3 49 3 44c12 0 19 6 19 17zm-5-19C5 35 6 23 8 19c11 5 13 14 9 23zm7-20C15 12 20 3 24 0c7 8 6 16 0 22zM31 79C17 79 8 70 7 64c13-2 22 4 24 15zm-3-18c-5-10-2-19 7-25 5 11 1 20-7 25zm10 24c-6-11-4-20 5-27 6 9 5 20-5 27z';
  return <section id="awards" className={`recognition section-wrap ${expanded ? 'awards-expanded' : ''}`}>
    <Reveal className="recognition-intro">
      <span className="eyebrow">RECOGNITION & AWARDS</span>
      <h2 className="display">THE WORK.<br/><span className="accent">THE RECOGNITION.</span></h2>
      <div className="award-total">
        <svg viewBox="0 0 60 100" aria-hidden="true"><path d={laurelPath} fill="currentColor"/></svg>
        <span className="display">6<span>+</span></span>
        <svg viewBox="0 0 60 100" aria-hidden="true"><g transform="translate(60 0) scale(-1 1)"><path d={laurelPath} fill="currentColor"/></g></svg>
        <span className="award-total-label">AWARDS & HONORS</span>
      </div>
      <p>Systems engineered with high technical standards.<br/>Academic excellence, published research, and hackathon milestones.</p>
      <button className="text-link award-proof" onClick={()=>onProject({...certificates[0],type:'image',media:certificates[0].image,category:'Publication',description:'IJARCCE Research Publication: "AI and its Impact on Human Emotion", July 2026.'})}>VIEW RESEARCH PAPER<ArrowUpRight size={18}/></button>
    </Reveal>
    <div className="recognition-list">
      <div className="recognition-list-head"><span>SELECTED RECOGNITION</span><span>2026—2027</span></div>
      <ol id="recognition-list">{awards.map((award,i)=><Reveal as="li" className={`recognition-row ${i>2?'additional-award':''}`} key={award.title} delay={i*.045}>
        <span className="award-index">0{i+1}</span>
        <div><h3>{award.title}</h3><p>{award.event}</p></div>
        <span className="award-year display">{award.year}</span>
      </Reveal>)}</ol>
      <button className="award-expand" aria-expanded={expanded} aria-controls="recognition-list" onClick={()=>setExpanded(v=>!v)}>{expanded?'Collapse recognition':'View more awards'}{expanded?<Minus size={16}/>:<Plus size={16}/>}</button>
    </div>
  </section>;
}
function Breakdown() {
  const scene = featured.find(p => p.type === 'render');
  const ref = useRef(null);
  const enabled = useContext(MotionContext);
  const [manual, setManual] = useState(false);
  const [cut, setCut] = useState(55);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  useMotionValueEvent(scrollYProgress, 'change', v => { if (!manual && enabled) setCut(Math.round(90 - v * 80)); });
  const titleX = useTransform(scrollYProgress, [0, 1], [30, -30]);
  if (!scene) return null;
  return <section className="breakdown section-wrap" ref={ref} aria-labelledby="breakdown-title"><Reveal className="breakdown-copy"><span className="eyebrow">SYSTEM ARCHITECTURE</span><motion.h2 id="breakdown-title" className="display" style={enabled ? { x: titleX } : {}}>FROM SCHEMA.<br/><span className="accent">TO INTERFACE.</span></motion.h2><p>One unified system. Integrated architecture.<br/>See how backend database schemas and REST APIs transform into an interactive client interface.</p><span className="breakdown-credit">FULL STACK ARCHITECTURE / 2026<br/>DATA SCHEMAS · REST APIS · REACT CLIENT</span></Reveal><Reveal className="comparison"><div className="comparison-stage" style={{'--cut': `${enabled || manual ? cut : 50}%`}}><MediaImage src={scene.renders[0].solid} alt="Backend schema and REST pipeline"/><div className="comparison-final"><MediaImage src={scene.renders[0].final} alt="Frontend React production application"/></div><span className="comparison-label raw-label">SCHEMA & API</span><span className="comparison-label final-label">PRODUCTION UI</span><div className="comparison-divider"><span><ChevronLeft size={14}/><ChevronRight size={14}/></span></div><input aria-label="Schema versus live interface comparison" aria-valuetext={`${cut}% schema, ${100-cut}% final UI`} type="range" min="0" max="100" value={cut} onChange={e => { setManual(true); setCut(Number(e.target.value)); }}/></div><div className="comparison-caption"><span>SLIDE TO INSPECT ARCHITECTURE</span><span>DRAG / SCROLL</span></div></Reveal></section>;
}
function About() {
  const enabled = useContext(MotionContext);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 75%'] });
  return <section id="about" className="about section-wrap" ref={ref}>
    <Reveal className="about-lead"><div><span className="eyebrow">02 / BEHIND THE STACK</span><h2 className="display">NOT JUST CODE.<br/>ARCHITECTING <span className="accent">SOLUTIONS.</span></h2></div><p>I'm Rajesh K N, a Full Stack Developer based in Bengaluru. Specializing in the MERN ecosystem (MongoDB, Express, React, Node.js), relational & document databases, and developing fast, accessible, and elegant user interfaces.</p></Reveal>
    <div className="studio-grid">
      <Reveal className="education-panel"><h3 className="panel-heading">EDUCATION & SKILLS</h3><p className="eyebrow accent">EDUCATION</p><div className="education-row"><strong>Bangalore Institute of Technology</strong><span>CGPA 8.9</span><p>Master of Computer Applications (MCA), Web Development (2024—2026). Co-author of published AI research in IJARCCE.</p></div><div className="education-row"><strong>FMKM Cariappa College</strong><span>CGPA 7.54</span><p>Bachelor of Computer Applications (BCA), Mangalore University (2021—2024).</p></div><p className="eyebrow accent skills-heading">TECHNICAL TOOLKIT</p><div className="skill-tags">{['React.js & Vite', 'Node.js & Express', 'MongoDB & Mongoose', 'REST APIs & JWT', 'JavaScript & Python', 'Tailwind CSS', 'Framer Motion', 'MySQL & Git'].map(s => <span key={s}>{s}</span>)}</div><div className="software-row">{['React.js', 'Node.js', 'MongoDB', 'Express', 'Vite', 'Git', 'Axios', 'JWT', 'REST API', 'TypeScript'].map(name => {
    const logos = {
      'React.js': 'react.svg',
      'Node.js': 'node.svg',
      'MongoDB': 'mongodb.svg',
      'Express': 'express.svg',
      'Vite': 'vite.svg',
      'Git': 'git.svg',
      'Axios': 'axios.svg',
      'JWT': 'jwt.svg',
      'REST API': 'rest-api.svg',
      'TypeScript': 'typescript.svg'
    };
    return <span key={name} className="software-item"><img src={`./Asset/svg/brand/${logos[name]}`} alt={name} title={name} loading="lazy"/></span>;
  })}</div></Reveal>
      <div className="process-panel"><Reveal><h3 className="panel-heading">FROM LOGIC TO FINAL DEPLOYMENT</h3></Reveal><div className="process-list"><div className="process-track"><motion.div style={{ scaleY: enabled ? scrollYProgress : 1 }}/></div>{processSteps.map(([num, title, text], i) => <Reveal key={num} className="process-row" delay={i * 0.035}><span className="process-num display">{num}</span><span className="process-node"/><div><h4>{title}</h4><p>{text}</p></div></Reveal>)}</div></div>
      <Reveal className="quote-panel"><span className="quote-mark display">"</span><blockquote>From data schema<br/>design,<br/><em>to high-speed,<br/>precision user interfaces.</em></blockquote><span className="handwriting">Rajesh K N</span><div className="quote-bottom">LET'S BUILD<br/>HIGH IMPACT SOFTWARE.<span className="quote-symbol" aria-hidden="true">✓</span></div></Reveal>
    </div>
  </section>;
}

function Journey({ onProject }) {
  const [open, setOpen] = useState(0);
  return <section id="experience" className="journey section-wrap">
    <Reveal className="section-heading"><div><span className="eyebrow">03 / THE JOURNEY</span><h2>CONTINUOUS LEARNING. CONTINUOUS BUILDING<span className="accent">.</span></h2></div><a className="text-link" href="./Asset/cv/Rajesh_K_N_Resume.pdf" download>RESUME<Download size={16}/></a></Reveal>
    <div className="journey-grid"><div className="experience-list">{experiences.map((job, i) => <Reveal className={`experience-row ${open === i ? 'is-open' : ''}`} key={job.title}><button aria-expanded={open === i} aria-controls={`job-${i}`} onClick={() => setOpen(open === i ? null : i)}><span className="experience-date">{job.date}</span><span><h3>{job.title}</h3><span className="experience-place">{job.place}</span></span>{open === i ? <Minus size={18}/> : <Plus size={18}/>}</button><AnimatePresence initial={false}>{open === i && <motion.div id={`job-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}><p>{job.text}</p></motion.div>}</AnimatePresence></Reveal>)}</div>
    <Reveal className="awards-panel"><p className="eyebrow">A FEW MILESTONES</p><h3 className="display">PROUD WINS.<br/><span className="accent">SOLID IMPACT.</span></h3><div className="award-list">{certificates.map((cert, i) => <button key={cert.title} onClick={() => onProject({ ...cert, type: 'image', media: cert.image, category: 'Milestone', description: 'Professional certification and academic milestone from the portfolio of Rajesh K N.' })}><span>{String(i + 1).padStart(2, '0')}</span><span>{cert.title}<small>{cert.year}</small></span><ArrowUpRight size={19}/></button>)}</div></Reveal></div>
  </section>;
}

function Contact({ onProject }) {
  const [sent, setSent] = useState(false);
  const send = e => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = data.get('name')?.slice(0, 100).replace(/[<>]/g, '') || '';
    const type = data.get('type')?.slice(0, 50).replace(/[<>]/g, '') || '';
    const message = data.get('message')?.slice(0, 3000).replace(/[<>]/g, '') || '';
    const text = `Hello Rajesh, I'm ${name}.\n\nProject Type: ${type}\n${message}`;
    window.open(`https://wa.me/918277132686?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
    setSent(true);
  };
  return <section id="contact" className="contact section-wrap">
    <div className="contact-grid"><Reveal className="contact-intro"><span className="eyebrow">04 / YOUR NEXT PROJECT</span><h2 className="display">LET'S WORK<br/>TOGETHER<span className="accent">.</span></h2><p>Have an application idea or an open engineering role?<br/>Let's build something reliable, fast, and scalable.</p><Magnetic href="https://wa.me/918277132686" target="_blank" rel="noopener noreferrer" className="contact-cta"><span className="round-arrow"><ArrowUpRight size={21}/></span>START A CONVERSATION</Magnetic></Reveal>
    <Reveal className="contact-links" delay={0.1}>
      <a href="mailto:rajeshkuliyakanda@gmail.com"><Mail/><span><small>EMAIL</small>rajeshkuliyakanda@gmail.com</span><ArrowUpRight size={16}/></a>
      <a href="https://linkedin.com/in/rajesh-k-n-ba1a74322" target="_blank" rel="noopener noreferrer"><Linkedin/><span><small>LINKEDIN</small>rajesh-k-n-ba1a74322</span><ArrowUpRight size={16}/></a>
      <a href="https://github.com/Rajesh-K-N" target="_blank" rel="noopener noreferrer"><Github/><span><small>GITHUB</small>github.com/Rajesh-K-N</span><ArrowUpRight size={16}/></a>
      <a href="tel:+918277132686"><Phone/><span><small>PHONE / WHATSAPP</small>+91 8277132686</span><ArrowUpRight size={16}/></a>
      <div><MapPin/><span><small>BASED IN</small>Bengaluru, Karnataka, India</span></div>
    </Reveal>
    <Reveal className="contact-reel" delay={0.2}><button onClick={() => onProject(featured[0])} aria-label="Explore featured project by Rajesh K N"><div className="reel-screen"><span className="reel-screen-top">RAJESH®<span>FULL STACK / MERN</span></span><MediaImage src={featured[0]?.image} alt="Featured full stack application by Rajesh K N"/><span className="reel-screen-title display">MAKE IT<br/><span>HIGH SPEED.</span></span><span className="play-circle"><Play size={18} fill="currentColor"/></span></div><span className="reel-caption">EXPLORE FULL STACK ARCHITECTURE.</span></button></Reveal></div>
    <Reveal><details className="project-brief"><summary>Tell me about your project <Plus size={19}/></summary><form onSubmit={send}><label>Your Name<input name="name" required placeholder="Your name or company" autoComplete="name" maxLength="100"/></label><label>Project Type<select name="type"><option>Full Stack Web Application</option><option>Frontend Development (React)</option><option>Backend & REST API (Node/Express)</option><option>Database Architecture (MongoDB/SQL)</option><option>Business / Agency Website</option><option>Full-time / Contract Role</option></select></label><label className="brief-message">Project Scope or Message<textarea name="message" required rows="3" placeholder="Describe your project goals, technical requirements, and estimated timeline…" maxLength="3000"/></label><button className="solid-button" type="submit">Continue to WhatsApp <ArrowUpRight size={18}/></button><p className="form-note" role="status">{sent ? 'Message draft ready on WhatsApp. Hit Send there to start our conversation.' : 'The brief will open as a pre-filled draft in WhatsApp.'}</p></form></details></Reveal>
  </section>;
}

function ProjectDialog({ project, onClose }) {
  const ref = useRef(null);
  const [renderMode, setRenderMode] = useState('final');
  const [shot, setShot] = useState(0);
  const [mediaLoaded, setMediaLoaded] = useState(false);
  const [mediaFailed, setMediaFailed] = useState(false);
  const [retried, setRetried] = useState(0);
  const enabled = useContext(MotionContext);
  const activeShot = project.type === 'render' ? project.renders[shot] : null;
  const embedType = activeShot?.video ? 'youtube' : activeShot?.drive ? 'drive' : project.type;
  const rawEmbedMedia = activeShot?.video || activeShot?.drive?.match(/\/d\/([^/]+)/)?.[1] || project.media;
  const embedMedia = sanitizeEmbedId(rawEmbedMedia, embedType);
  const isVideo = ['youtube', 'drive'].includes(embedType);
  const availableModes = [['layout', 'Schema'], ['solid', 'API Layer'], ['material', 'Wireframe'], ['lighting', 'Components'], ['final', 'Live Interface']].filter(([mode]) => activeShot?.[mode] && !(mode === 'solid' && activeShot.hideSolidMode));
  const effectiveMode = activeShot?.[renderMode] ? renderMode : availableModes[0]?.[0];
  const rendered = activeShot?.[effectiveMode] || activeShot?.image || project.image;
  const sourceUrl = embedType === 'youtube' ? `https://www.youtube.com/watch?v=${embedMedia}` : embedType === 'drive' ? `https://drive.google.com/file/d/${embedMedia}/view` : project.type === 'render' ? rendered : project.media || project.image;
  const changeShot = next => { setMediaLoaded(false); setMediaFailed(false); setShot(next); };
  useEffect(() => {
    const previous = document.activeElement;
    const old = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    const listener = e => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        const nodes = [...ref.current.querySelectorAll('button, a[href], input, select, textarea, iframe')].filter(n => !n.disabled && n.getClientRects().length);
        const first = nodes[0]; const last = nodes.at(-1);
        if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) { e.preventDefault(); last?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first?.focus(); }
      }
    };
    window.addEventListener('keydown', listener);
    return () => { document.body.style.overflow = old; window.removeEventListener('keydown', listener); previous?.focus(); };
  }, [onClose]);
  useEffect(() => {
    if (!isVideo) return;
    const timer = setTimeout(() => { if (!mediaLoaded) setMediaFailed(true); }, 14000);
    return () => clearTimeout(timer);
  }, [mediaLoaded, retried, isVideo, embedMedia]);
  return <motion.div className="dialog-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
    <motion.div ref={ref} className="project-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title" tabIndex="-1" initial={enabled ? { y: 45, scale: 0.97 } : false} animate={{ y: 0, scale: 1 }} exit={{ y: 20, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}>
      <div className="dialog-heading"><span className="eyebrow">{project.category} {project.year && ` / ${project.year}`}</span><button onClick={onClose} className="icon-button" aria-label="Close project dialog"><X/></button></div>
      <div className={`dialog-media ${!isVideo ? 'still' : ''}`}>
        {isVideo ? <>{!mediaLoaded && <div className="media-loading" role="status">{mediaFailed ? <><p>Preview could not be loaded. Open original source to view.</p><button className="outline-button" onClick={() => { setMediaFailed(false); setMediaLoaded(false); setRetried(v => v + 1); }}>Try again</button></> : <><span className={enabled ? 'loading-ring' : 'loading-ring paused'}/><p>Loading demoâ€¦</p></>}</div>}<iframe key={`${embedMedia}-${retried}`} src={embedType === 'youtube' ? `https://www.youtube-nocookie.com/embed/${embedMedia}?autoplay=1&rel=0` : `https://drive.google.com/file/d/${embedMedia}/preview`} title={project.title} width="1280" height="720" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerPolicy="no-referrer" allowFullScreen onLoad={() => { setMediaLoaded(true); setMediaFailed(false); }} onError={() => setMediaFailed(true)}/></> : <MediaImage src={rendered} alt={project.title} priority/>}
      </div>
      {project.type === 'render' && (availableModes.length > 0 || project.renders.length > 1) && <div className="render-controls"><div role="group" aria-label="Render stage">{availableModes.map(([mode, label]) => <button key={mode} className={effectiveMode === mode ? 'selected' : ''} onClick={() => setRenderMode(mode)} aria-pressed={effectiveMode === mode}>{label}</button>)}</div>{project.renders.length > 1 && <div className="shot-controls"><button className="icon-button" aria-label="Previous shot" onClick={() => changeShot((shot - 1 + project.renders.length) % project.renders.length)}><ChevronLeft/></button><span>SHOT {shot + 1} / {project.renders.length}</span><button className="icon-button" aria-label="Next shot" onClick={() => changeShot((shot + 1) % project.renders.length)}><ChevronRight/></button></div>}</div>}
      <div className="dialog-description"><div><h2 id="dialog-title">{project.title}</h2>{project.role && <span className="accent">{project.role}</span>}<p>{project.description}</p></div>{sourceUrl && <a className="outline-button" href={sourceUrl} target="_blank" rel="noopener noreferrer">{project.type === 'website' ? 'View on GitHub' : 'Open Source'}<ExternalLink size={15}/></a>}</div>
      {isVideo && <p className="embed-note">If the media preview is restricted by external permissions, please use "View on GitHub" or "Open Source".</p>}
    </motion.div>
  </motion.div>;
}

function App() {
  const reduced = useReducedMotion();
  const [motionOn, setMotionOn] = useState(() => { try { return localStorage.getItem('rajesh-motion') !== 'off'; } catch { return true; } });
  const enabled = motionOn && !reduced;
  const [project, setProject] = useState(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 28, restDelta: 0.001 });
  useEffect(() => { document.documentElement.dataset.motion = enabled ? 'on' : 'off'; }, [enabled]);
  const toggle = () => { setMotionOn(!motionOn); try { localStorage.setItem('rajesh-motion', motionOn ? 'off' : 'on'); } catch {} };
  const close = React.useCallback(() => setProject(null), []);
  return <MotionContext.Provider value={enabled}>
    <MotionConfig reducedMotion={enabled ? 'user' : 'always'} transition={{ ease: EASE }}>
      <a className="skip-link" href="#portfolio">Skip to content</a>
      <motion.div className="reading-progress" style={{ scaleX: enabled ? progress : scrollYProgress }}/>
      <Header enabled={enabled} onToggle={toggle}/>
      <main>
        <Hero onProject={setProject}/>
        <Portfolio onProject={setProject}/>
        <Awards onProject={setProject}/>
        <Breakdown/>
        <About/>
        <Journey onProject={setProject}/>
        <Contact onProject={setProject}/>
      </main>
      <footer className="footer">
        <a className="wordmark" href="#home">RAJESH<span>®</span></a>
        <span>© {new Date().getFullYear()} RAJESH K N. ENGINEERED WITH PRECISION.</span>
        <div>
          <a href="https://github.com/Rajesh-K-N" target="_blank" rel="noopener noreferrer" aria-label="GitHub Rajesh K N"><Github size={17}/></a>
          <a href="https://linkedin.com/in/rajesh-k-n-ba1a74322" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn Rajesh K N"><Linkedin size={17}/></a>
          <a href="#home" aria-label="Back to top"><ArrowUpRight size={18}/></a>
        </div>
      </footer>
      <AnimatePresence>{project && <ProjectDialog key={project.title} project={project} onClose={close}/>}</AnimatePresence>
    </MotionConfig>
  </MotionContext.Provider>;
}

createRoot(document.getElementById('root')).render(<App/>);
