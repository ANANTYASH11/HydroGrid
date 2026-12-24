import { useRef, useState, useEffect, useCallback, lazy, Suspense, Component } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import CountUp from 'react-countup';
import {
  Droplets, Zap, Brain, BarChart3, Bell,
  ArrowRight, Leaf, TrendingDown, Languages, Activity, Lock, Database, Sun, Moon,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import HeroSceneStill from '../components/hero3d/HeroSceneStill';

const HeroScene3D = lazy(() => import('../components/hero3d/HeroScene3D'));

class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/* ── Rotating hero words ─────────────────────────────────── */
const HERO_WORDS_MAP = {
  en: [
    { word: 'WATER',  color: '#00E87A', glow: 'rgba(0,232,122,0.45)'   },
    { word: 'ENERGY', color: '#FF9500', glow: 'rgba(255,149,0,0.45)'   },
    { word: 'CARBON', color: '#C084FC', glow: 'rgba(192,132,252,0.45)' },
    { word: 'COSTS',  color: '#38BDF8', glow: 'rgba(56,189,248,0.45)'  },
  ],
  hi: [
    { word: 'जल',    color: '#00E87A', glow: 'rgba(0,232,122,0.45)'   },
    { word: 'बिजली', color: '#FF9500', glow: 'rgba(255,149,0,0.45)'   },
    { word: 'कार्बन', color: '#C084FC', glow: 'rgba(192,132,252,0.45)' },
    { word: 'खर्च',  color: '#38BDF8', glow: 'rgba(56,189,248,0.45)'  },
  ],
};

const LANDING_COPY = {
  en: {
    navFeatures: 'Features',
    navStats: 'Stats',
    navProcess: 'Process',
    signIn: 'Sign in',
    getStarted: 'Get Started',
    heroTop: 'MONITOR YOUR',
    heroBottom: 'WITH PRECISION',
    heroSub: 'Full-stack SaaS platform with AI anomaly detection, state-wise tariff estimation, live IoT feeds, carbon tracking, and Groq LLM insights.',
    startFree: 'Start Monitoring Free',
    viewDash: 'View Dashboard',
    mWater: 'tracked today',
    mPower: 'monitored',
    mSaved: 'saved/month',
    capTag: '02 — Capabilities',
    capTitle1: 'Built for',
    capTitle2: 'the real world.',
    capSub: 'Production-ready features engineered for complete visibility over your resource ecosystem.',
    impTag: '03 — Impact',
    impTitle1: 'Numbers that',
    impTitle2: 'speak.',
    procTag: '04 — Process',
    procTitle1: 'Up and running',
    procTitle2: 'in 3 steps.',
    ctaTag: 'Free · Open · No credit card',
    ctaTitle1: 'Your grid.',
    ctaTitle2: 'Your rules.',
    ctaSub: 'Join thousands already saving money and reducing environmental impact with HydroGrid.',
    ctaBtn1: 'Create Free Account',
    ctaBtn2: 'Sign in to Dashboard',
    footerSub: 'Smart water & electricity intelligence. Built in India for a sustainable future.',
    craftedBy: 'Crafted by',
  },
  hi: {
    navFeatures: 'सुविधाएँ',
    navStats: 'आँकड़े',
    navProcess: 'प्रक्रिया',
    signIn: 'साइन इन',
    getStarted: 'शुरू करें',
    heroTop: 'निगरानी करें अपने',
    heroBottom: 'सटीकता के साथ',
    heroSub: 'AI विसंगति पहचान, राज्य-वार टैरिफ अनुमान, लाइव IoT फ़ीड और कार्बन ट्रैकिंग के साथ स्मार्ट जल एवं बिजली प्लेटफ़ॉर्म।',
    startFree: 'मुफ़्त शुरू करें',
    viewDash: 'डैशबोर्ड देखें',
    mWater: 'आज ट्रैक किया',
    mPower: 'निगरानी की',
    mSaved: 'मासिक बचत',
    capTag: '02 — क्षमताएँ',
    capTitle1: 'असल दुनिया',
    capTitle2: 'के लिए निर्मित।',
    capSub: 'आपके जल और बिजली संसाधनों की पूरी जानकारी के लिए तैयार सुविधाएँ।',
    impTag: '03 — प्रभाव',
    impTitle1: 'आँकड़े जो',
    impTitle2: 'बोलते हैं।',
    procTag: '04 — प्रक्रिया',
    procTitle1: 'सिर्फ़ 3 चरणों में',
    procTitle2: 'शुरू करें।',
    ctaTag: 'मुफ़्त · खुला · कोई क्रेडिट कार्ड नहीं',
    ctaTitle1: 'आपका ग्रिड।',
    ctaTitle2: 'आपके नियम।',
    ctaSub: 'HydroGrid के साथ बिजली और पानी के बिल में बचत शुरू करें।',
    ctaBtn1: 'मुफ़्त खाता बनाएँ',
    ctaBtn2: 'डैशबोर्ड में साइन इन करें',
    footerSub: 'भारत में टिकाऊ भविष्य के लिए निर्मित स्मार्ट जल और बिजली प्लेटफ़ॉर्म।',
    craftedBy: 'निर्माता',
  },
};

/* ── Feature bento ───────────────────────────────────────── */
const FEATURES = [
  { icon: BarChart3, title: 'Smart Dashboard',      desc: 'Interactive charts with daily, weekly, monthly comparisons. Live WebSocket feed updates in real-time.', accent: 'neon',   span: 2 },
  { icon: Brain,     title: 'AI Analytics Engine',  desc: 'Z-score anomaly detection, exponential smoothing forecasts, Groq LLM natural language insights.',       accent: 'purple', span: 1 },
  { icon: Bell,      title: 'Threshold Alerts',     desc: 'Green / yellow / red severity alerts fired the moment limits are exceeded.',                             accent: 'orange', span: 1 },
  { icon: Lock,      title: 'Secure by Default',    desc: 'JWT tokens, bcrypt hashing, role-based access control. Admin and user roles with protected routes.',    accent: 'neon',   span: 2 },
  { icon: Database,  title: 'India Tariff Engine',  desc: 'State-wise water and electricity tariff calculator for accurate monthly bill forecasting.',              accent: 'orange', span: 1 },
  { icon: Leaf,      title: 'Carbon + Leaderboard', desc: 'Track CO2 equivalent from electricity, earn gamification badges, compete on public leaderboard.',       accent: 'purple', span: 1 },
];

/* ── Stats ───────────────────────────────────────────────── */
const STATS = [
  { val: 10000, suf: '+',  lab: 'Active Users',    col: '#00E87A', glow: 'rgba(0,232,122,0.3)'   },
  { val: 44000, suf: '+',  lab: 'Data Readings',   col: '#FF9500', glow: 'rgba(255,149,0,0.3)'   },
  { val: 28,    pre: '\u20b9', suf: 'L', lab: 'Cost Savings', col: '#00E87A', glow: 'rgba(0,232,122,0.3)' },
  { val: 99.9,  suf: '%',  lab: 'Platform Uptime', col: '#FF9500', glow: 'rgba(255,149,0,0.3)',  dec: 1 },
];

const AC = {
  neon:   { bg: 'rgba(0,232,122,0.08)',   text: '#00E87A', line: 'rgba(0,232,122,0.25)'   },
  orange: { bg: 'rgba(255,149,0,0.08)',   text: '#FF9500', line: 'rgba(255,149,0,0.25)'   },
  purple: { bg: 'rgba(192,132,252,0.08)', text: '#C084FC', line: 'rgba(192,132,252,0.25)' },
};

/* ── 3-D Tilt card ───────────────────────────────────────── */
function TiltCard({ children, className, accentBg }) {
  const ref = useRef(null);
  const [s, set] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, on: false });
  const onMove = useCallback((e) => {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    const nx = (e.clientX - r.left) / r.width;
    const ny = (e.clientY - r.top)  / r.height;
    set({ rx: (ny - 0.5) * -7, ry: (nx - 0.5) * 7, gx: nx * 100, gy: ny * 100, on: true });
  }, []);
  const onLeave = useCallback(() => set({ rx: 0, ry: 0, gx: 50, gy: 50, on: false }), []);
  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`relative overflow-hidden group cursor-default ${className || ''}`}
      style={{
        transform: `perspective(900px) rotateX(${s.rx}deg) rotateY(${s.ry}deg) scale(${s.on ? 1.013 : 1})`,
        transition: 'transform 0.13s ease',
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10"
        style={{ background: `radial-gradient(circle at ${s.gx}% ${s.gy}%, ${accentBg || 'rgba(0,232,122,0.07)'} 0%, transparent 60%)` }}
      />
      {children}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════ */
export default function LandingPage() {
  const { language, toggleLanguage } = useLanguage();
  const { isDark, toggleTheme } = useTheme();
  const heroRef = useRef(null);
  const [wordIdx, setWordIdx] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const iv = setInterval(() => setWordIdx(i => (i + 1) % 4), 2600);
    return () => clearInterval(iv);
  }, []);

  const copy = LANDING_COPY[language] || LANDING_COPY.en;
  const words = HERO_WORDS_MAP[language] || HERO_WORDS_MAP.en;
  const cw = words[wordIdx];
  const ease = [0.22, 1, 0.36, 1];

  return (
    <div className="min-h-screen bg-base text-hi overflow-x-hidden">

      {/* ── NAV ── */}
      <motion.nav
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.2 }}
        className="fixed top-0 w-full z-50 border-b"
        style={{ background: 'var(--bg-navbar)', borderColor: 'var(--border-sub)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[60px] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: '#00E87A', boxShadow: '0 0 18px rgba(0,232,122,0.35)' }}>
              <Droplets className="w-4 h-4 text-black" strokeWidth={2.5} />
            </div>
            <span className="font-black text-[17px] tracking-[-0.03em] text-hi">HydroGrid</span>
          </div>
          <div className="hidden md:flex items-center gap-7">
            {[[copy.navFeatures,'#features'],[copy.navStats,'#stats'],[copy.navProcess,'#process']].map(([l,h]) => (
              <a key={h} href={h} className="text-[13px] text-mid hover:text-hi transition-colors duration-150">{l}</a>
            ))}
          </div>
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Day mode' : 'Night mode'}
              className="h-8 w-8 rounded-lg border flex items-center justify-center text-mid hover:text-hi transition-all"
              style={{ borderColor: 'var(--border-med)' }}
            >
              {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={toggleLanguage}
              className="h-8 px-2.5 sm:px-3 text-[10px] font-mono font-bold uppercase tracking-widest text-mid border rounded-lg hover:text-hi transition-all flex items-center gap-1.5"
              style={{ borderColor: 'var(--border-med)' }}
              title={language === 'en' ? 'Switch to Hindi' : 'Switch to English'}
            >
              <Languages className="w-3 h-3" />{language}
            </button>
            <Link to="/login" className="hidden sm:inline-block text-[13px] text-mid hover:text-hi transition-colors whitespace-nowrap">{copy.signIn}</Link>
            <Link to="/signup"
              className="h-9 px-3.5 sm:px-5 text-[12px] sm:text-[13px] font-black text-black rounded-xl transition-all hover:-translate-y-0.5 flex items-center gap-1.5 whitespace-nowrap"
              style={{ background: '#00E87A', boxShadow: '0 4px 18px rgba(0,232,122,0.25)' }}>
              {copy.getStarted} <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </motion.nav>

      <main>
      {/* ── HERO ── */}
      <section
        ref={heroRef}
        className="relative min-h-screen flex items-center pt-[60px]"
        style={{
          background: isDark
            ? 'radial-gradient(ellipse 750px 550px at 30% 50%, rgba(0,232,122,0.055) 0%, transparent 60%), var(--bg-base)'
            : 'radial-gradient(ellipse 750px 550px at 30% 50%, rgba(0,232,122,0.08) 0%, transparent 60%), var(--bg-base)',
        }}
      >
        <div className="absolute inset-0 pointer-events-none"
          style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.013) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.013) 1px,transparent 1px)', backgroundSize: '80px 80px' }} />

        <div className="relative max-w-7xl mx-auto px-6 py-20 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-14 xl:gap-20 items-center">

            {/* Left */}
            <div>
              <div className="mb-8">
                <div className="overflow-hidden">
                  <motion.div initial={{ y: 70 }} animate={{ y: 0 }} transition={{ delay: 0.22, duration: 0.7, ease }}
                    className={`text-[clamp(2.6rem,5.5vw,5rem)] font-black tracking-[-0.04em] text-hi ${language === 'hi' ? 'leading-[1.18]' : 'leading-[0.95]'}`}>
                    {copy.heroTop}
                  </motion.div>
                </div>
                <div className="overflow-hidden" style={{ height: `calc(clamp(2.6rem,5.5vw,5rem) * ${language === 'hi' ? '1.25' : '1.1'})` }}>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={cw.word}
                      initial={{ y: '110%', opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={{ y: '-110%', opacity: 0 }}
                      transition={{ duration: 0.44, ease }}
                      className={`text-[clamp(2.6rem,5.5vw,5rem)] font-black tracking-[-0.04em] ${language === 'hi' ? 'leading-[1.18]' : 'leading-[0.95]'}`}
                      style={{ color: cw.color, textShadow: isDark ? `0 0 45px ${cw.glow}` : 'none' }}
                    >{cw.word}</motion.div>
                  </AnimatePresence>
                </div>
                <div className="overflow-hidden">
                  <motion.div initial={{ y: 70 }} animate={{ y: 0 }} transition={{ delay: 0.62, duration: 0.7, ease }}
                    className={`text-[clamp(2.6rem,5.5vw,5rem)] font-black tracking-[-0.04em] text-hi ${language === 'hi' ? 'leading-[1.18]' : 'leading-[0.95]'}`}>
                    {copy.heroBottom}
                  </motion.div>
                </div>
              </div>

              <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.82 }}
                className="text-[15px] text-mid max-w-[400px] leading-relaxed mb-9">
                {copy.heroSub}
              </motion.p>

              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.95 }}
                className="flex flex-wrap gap-3 mb-9">
                <Link to="/signup"
                  className="group flex items-center gap-2 px-7 py-3.5 text-[14px] font-black text-black rounded-xl transition-all hover:-translate-y-1"
                  style={{ background: '#00E87A', boxShadow: '0 6px 28px rgba(0,232,122,0.28)' }}>
                  <Droplets className="w-4 h-4" />
                  {copy.startFree}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link to="/login"
                  className="flex items-center gap-2 px-7 py-3.5 text-[14px] font-semibold text-mid rounded-xl border hover:text-hi transition-all"
                  style={{ borderColor: 'var(--border-med)', background: 'var(--bg-card)' }}>
                  <Activity className="w-4 h-4" style={{ color: '#FF9500' }} />
                  {copy.viewDash}
                </Link>
              </motion.div>

              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.1 }}
                className="flex flex-wrap gap-5 pt-6 border-t" style={{ borderColor: 'var(--border-sub)' }}>
                {[
                  { Icon: Droplets,     val: '8,450 L', note: copy.mWater,  color: '#00E87A' },
                  { Icon: Zap,          val: '620 kWh', note: copy.mPower,  color: '#FF9500' },
                  { Icon: TrendingDown, val: '\u20b95,382', note: copy.mSaved, color: '#059669' },
                ].map(({ Icon, val, note, color }) => (
                  <div key={note} className="flex items-center gap-2">
                    <Icon className="w-3.5 h-3.5" style={{ color }} />
                    <span className="text-[13px] font-bold" style={{ color }}>{val}</span>
                    <span className="text-[12px] text-mid">{note}</span>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* Right — 3D Infrastructure Scene */}
            <div className="h-[340px] sm:h-[420px] lg:h-[520px] w-full relative">
              <SceneErrorBoundary fallback={<HeroSceneStill />}>
                <Suspense fallback={<HeroSceneStill />}>
                  <HeroScene3D reducedMotion={reducedMotion} />
                </Suspense>
              </SceneErrorBoundary>
            </div>
          </div>
        </div>

        <motion.div animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2.2 }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5">
          <span className="text-[9px] font-mono uppercase tracking-widest" style={{ color: '#27272a' }}>scroll</span>
          <div className="w-px h-8" style={{ background: 'linear-gradient(to bottom, rgba(0,232,122,0.3), transparent)' }} />
        </motion.div>
      </section>

      {/* ── MARQUEE ── */}
      <div className="border-y py-3 overflow-hidden" style={{ background: "var(--bg-elevated)", borderColor: "var(--border-sub)" }}>
        <div className="marquee-track">
          {[...FEATURES.map(f => f.title), 'JWT Auth', 'PDF Reports', 'Leaderboard', 'WebSocket', 'MongoDB', 'India Tariff', 'IoT Simulator',
            ...FEATURES.map(f => f.title), 'JWT Auth', 'PDF Reports', 'Leaderboard', 'WebSocket', 'MongoDB', 'India Tariff', 'IoT Simulator'].map((tag, i) => (
            <div key={i} className="flex items-center gap-4 px-6 whitespace-nowrap">
              <div className="w-1 h-1 rounded-full" style={{ background: i % 2 === 0 ? 'rgba(0,232,122,0.4)' : 'rgba(255,149,0,0.4)' }} />
              <span className="text-[11px] font-mono uppercase tracking-[0.2em]" style={{ color: '#9CA3AF' }}>{tag}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── FEATURES BENTO ── */}
      <section id="features" className="scroll-mt-16 py-28 px-6" style={{ background: "var(--bg-base)" }}>
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.4em] mb-3" style={{ color: '#00E87A' }}>{copy.capTag}</p>
              <h2 className="text-5xl md:text-6xl font-black tracking-[-0.04em] leading-none text-hi">
                {copy.capTitle1}<br /><span style={{ color: '#00E87A', textShadow: isDark ? '0 0 40px rgba(0,232,122,0.25)' : 'none' }}>{copy.capTitle2}</span>
              </h2>
            </div>
            <p className="text-[14px] text-mid max-w-xs leading-relaxed md:text-right">
              {copy.capSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => {
              const a = AC[f.accent];
              return (
                <div
                  key={i}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = `${a.text}70`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-sub)';
                  }}
                  className="relative rounded-2xl border bg-card p-7 flex flex-col h-full transition-all duration-200 hover:-translate-y-1"
                  style={{ borderColor: 'var(--border-sub)' }}
                >
                  <span
                    aria-hidden="true"
                    className="absolute top-3 right-4 text-7xl font-black font-mono leading-none select-none pointer-events-none"
                    style={{ color: 'rgba(255,255,255,0.065)' }}
                  >
                    {String(i + 1).padStart(2, '0')}
                  </span>

                  <div
                    className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: a.bg, boxShadow: `0 0 18px ${a.line}` }}
                  >
                    <f.icon style={{ color: a.text, width: 18, height: 18 }} />
                  </div>

                  <div className="mt-5 flex-1">
                    <h3 className="text-[15px] font-bold text-hi mb-2 tracking-tight">{f.title}</h3>
                    <p className="text-[13px] text-mid leading-relaxed">{f.desc}</p>
                  </div>

                  <div
                    className="mt-6 h-px"
                    style={{ background: `linear-gradient(to right, ${a.text}45, transparent)` }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section id="stats" className="scroll-mt-16 py-28 px-6 border-y" style={{ background: "var(--bg-elevated)", borderColor: "var(--border-sub)" }}>
        <div className="max-w-7xl mx-auto">
          <p className="text-[10px] font-mono uppercase tracking-[0.4em] mb-3" style={{ color: '#FF9500' }}>{copy.impTag}</p>
          <h2 className="text-5xl md:text-6xl font-black tracking-[-0.04em] leading-none mb-14 text-hi">
            {copy.impTitle1}<br /><span style={{ color: '#FF9500', textShadow: isDark ? '0 0 40px rgba(255,149,0,0.25)' : 'none' }}>{copy.impTitle2}</span>
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-0 lg:divide-x divide-white/[0.05]">
            {STATS.map((s, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.09, duration: 0.5 }}
                className="lg:px-10 first:pl-0 last:pr-0">
                <div className="text-[clamp(2.8rem,4vw,3.8rem)] font-black font-mono tracking-[-0.04em] leading-none mb-2"
                  style={{ color: s.col, textShadow: `0 0 32px ${s.glow}` }}>
                  {s.pre}
                  <CountUp end={s.val} duration={2.5} decimals={s.dec || 0} separator="," enableScrollSpy scrollSpyOnce />
                  {s.suf}
                </div>
                <p className="text-[13px] text-zinc-500">{s.lab}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PROCESS ── */}
      <section id="process" className="scroll-mt-16 py-28 px-6" style={{ background: "var(--bg-base)" }}>
        <div className="max-w-7xl mx-auto">
          <p className="text-[10px] font-mono uppercase tracking-[0.4em] mb-3" style={{ color: '#00E87A' }}>{copy.procTag}</p>
          <h2 className="text-5xl md:text-6xl font-black tracking-[-0.04em] leading-none mb-14 text-hi">
            {copy.procTitle1}<br /><span style={{ color: '#00E87A' }}>{copy.procTitle2}</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            <div className="hidden md:block absolute top-[52px] h-px"
              style={{
                left: 'calc(16.67% + 28px)', right: 'calc(16.67% + 28px)',
                background: 'repeating-linear-gradient(90deg, rgba(0,232,122,0.2) 0px, rgba(0,232,122,0.2) 8px, transparent 8px, transparent 18px)'
              }} />
            {[
              { n: '01', title: 'Create Account',    desc: 'Sign up in 30 seconds. Choose your state for accurate tariff calculations.', icon: Database, col: '#00E87A' },
              { n: '02', title: 'Connect & Simulate', desc: 'Link IoT meters or use the built-in simulator to populate real data instantly.', icon: Activity, col: '#FF9500' },
              { n: '03', title: 'Optimise & Save',   desc: 'AI delivers personalized recommendations to cut consumption by up to 30%.', icon: Brain, col: '#C084FC' },
            ].map((step, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.15, duration: 0.55 }}
                className="group rounded-2xl border p-7 transition-all duration-300 hover:-translate-y-1 relative overflow-hidden"
                style={{ background: "var(--bg-card)", borderColor: "var(--border-sub)" }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = `${step.col}30`; e.currentTarget.style.boxShadow = `0 20px 40px rgba(0,0,0,0.4), 0 0 0 1px ${step.col}20`; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)'; e.currentTarget.style.boxShadow = 'none'; }}>
                <span aria-hidden="true" className="absolute -top-3 -right-1 text-[7rem] font-black font-mono leading-none select-none opacity-[0.04]"
                  style={{ color: step.col }}>{step.n}</span>
                <div className="w-11 h-11 rounded-2xl flex items-center justify-center mb-6 relative z-10"
                  style={{ background: `${step.col}12`, border: `1px solid ${step.col}25` }}>
                  <step.icon className="w-5 h-5" style={{ color: step.col }} />
                </div>
                <h3 className="text-[15px] font-bold text-white mb-2">{step.title}</h3>
                <p className="text-[13px] text-zinc-500 leading-relaxed">{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-28 px-6 border-t" style={{ background: "var(--bg-elevated)", borderColor: "var(--border-sub)" }}>
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }} whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }} transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative rounded-3xl overflow-hidden border p-12 md:p-20"
            style={{ background: 'linear-gradient(135deg, rgba(0,232,122,0.05) 0%, var(--bg-card) 45%, rgba(255,149,0,0.04) 100%)', borderColor: 'rgba(0,232,122,0.14)' }}>
            <div className="absolute inset-0 pointer-events-none"
              style={{ backgroundImage: 'linear-gradient(rgba(0,232,122,0.011) 1px,transparent 1px),linear-gradient(90deg,rgba(0,232,122,0.011) 1px,transparent 1px)', backgroundSize: '40px 40px' }} />
            <div className="absolute top-0 right-0 w-72 h-72 rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(0,232,122,0.1) 0%, transparent 70%)', transform: 'translate(35%, -35%)' }} />
            <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(255,149,0,0.08) 0%, transparent 70%)', transform: 'translate(-35%, 35%)' }} />
            <div className="relative text-center">
              <p className="text-[10px] font-mono uppercase tracking-[0.4em] mb-5" style={{ color: '#00E87A' }}>{copy.ctaTag}</p>
              <h2 className="text-4xl md:text-6xl font-black tracking-[-0.04em] leading-tight mb-4 text-hi">
                {copy.ctaTitle1}<br /><span style={{ color: '#00E87A', textShadow: isDark ? '0 0 40px rgba(0,232,122,0.35)' : 'none' }}>{copy.ctaTitle2}</span>
              </h2>
              <p className="text-[14px] text-mid mb-10 max-w-sm mx-auto leading-relaxed">
                {copy.ctaSub}
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link to="/signup"
                  className="group flex items-center gap-2 px-9 py-4 text-[14px] font-black text-black rounded-xl justify-center transition-all hover:-translate-y-1"
                  style={{ background: '#00E87A', boxShadow: '0 8px 30px rgba(0,232,122,0.28)' }}>
                  <Droplets className="w-4 h-4" />
                  {copy.ctaBtn1}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link to="/login"
                  className="flex items-center gap-2 px-9 py-4 text-[14px] font-semibold text-mid rounded-xl border hover:text-hi transition-all justify-center"
                  style={{ borderColor: 'var(--border-med)' }}>
                  {copy.ctaBtn2}
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
      </main>

      {/* ── FOOTER ── */}
      <footer className="border-t py-14 px-6" style={{ background: "var(--bg-base)", borderColor: "var(--border-sub)" }}>
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#00E87A' }}>
                  <Droplets className="w-4 h-4 text-black" strokeWidth={2.5} />
                </div>
                <span className="font-black text-[17px] tracking-[-0.03em]">HydroGrid</span>
              </div>
              <p className="text-[13px] text-mid max-w-xs leading-relaxed">
                {copy.footerSub}
              </p>
            </div>
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.35em] text-mid mb-5">{copy.craftedBy}</p>
              <div className="space-y-3">
                {[
                  { name: 'Anant Yash',     role: 'Project Lead & Full-Stack', col: '#00E87A' },
                ].map((m, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg border flex items-center justify-center text-[11px] font-black font-mono"
                      style={{ background: `${m.col}12`, borderColor: `${m.col}25`, color: m.col }}>{m.name[0]}</div>
                    <span className="text-[13px] font-semibold text-hi">{m.name}</span>
                    <span className="text-lo text-xs">&mdash;</span>
                    <span className="text-[12px] text-mid">{m.role}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="pt-8 border-t flex flex-col md:flex-row items-center justify-between gap-4"
            style={{ borderColor: "var(--border-sub)" }}>
            <p className="text-[11px] font-mono text-zinc-700">&copy; {new Date().getFullYear()} HYDROGRID &middot; ALL RIGHTS RESERVED</p>
            <div className="flex gap-6">
              {['Privacy', 'Terms', 'Contact'].map(l => (
                <a key={l} href="#" className="text-[11px] font-mono uppercase tracking-wider text-zinc-700 hover:text-white transition-colors">{l}</a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

