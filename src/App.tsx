import React, { useState, useEffect } from 'react';
import {
  CheckCircle2, Clock, ArrowRight, ShieldAlert, Zap,
  HelpCircle, BookOpen, Laptop, Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const TARGET_DATE = new Date('2026-04-21T22:59:59Z'); // 11:59 PM WAT

// --- ANIMATION VARIANTS ---
const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.1 }
  }
};

const fadeItem = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring', damping: 20, stiffness: 100 }
  }
};

// --- COMPONENTS ---
const AmbientBackground = () => (
  <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#030303]">
    <motion.div
      animate={{ x: [0, 100, 0], y: [0, 50, 0], scale: [1, 1.2, 1] }}
      transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
      className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-gold/10 blur-[140px] rounded-full"
    />
    <motion.div
      animate={{ x: [0, -80, 0], y: [0, -60, 0], scale: [1, 1.1, 1] }}
      transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
      className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[60%] bg-amber-600/10 blur-[150px] rounded-full"
    />
  </div>
);

const CountdownTimer = ({ targetDate }: { targetDate: Date }) => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const difference = targetDate.getTime() - now.getTime();

      if (difference <= 0) {
        clearInterval(interval);
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  const pad = (num: number) => num.toString().padStart(2, '0');

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4 text-center">
      {Object.entries(timeLeft).map(([unit, value], idx) => (
        <React.Fragment key={unit}>
          <div className="flex flex-col items-center">
            <div className="bg-white/3 backdrop-blur-2xl border border-white/10 text-gold font-display font-black text-2xl sm:text-4xl w-14 h-14 sm:w-20 sm:h-20 flex items-center justify-center rounded-2xl shadow-[0_8px_32px_0_rgba(212,175,55,0.05)] relative overflow-hidden group">
              <div className="absolute inset-0 bg-linear-to-b from-white/[0.08] to-transparent opacity-50" />
              <span className="relative z-10">{pad(value as number)}</span>
            </div>
            <span className="text-[10px] sm:text-xs uppercase tracking-[0.2em] mt-3 text-gold/60 font-bold">{unit}</span>
          </div>
          {idx < 3 && <span className="text-gold/30 font-bold text-2xl sm:text-4xl -mt-6">:</span>}
        </React.Fragment>
      ))}
    </div>
  );
};

const LeadForm = ({ onSubmit, buttonText, isPopup = false }: { onSubmit: () => void, buttonText: string, isPopup?: boolean }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData);
    const formId = import.meta.env.VITE_FORMSPARK_FORM_ID || 'your-form-id';

    try {
      const response = await fetch(`https://submit-form.com/${formId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setIsSuccess(true);
        if (!isPopup) onSubmit();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex flex-col items-center justify-center gap-4 text-center p-8 bg-white/3 backdrop-blur-xl border border-gold/30 rounded-3xl shadow-[0_8px_32px_0_rgba(212,175,55,0.1)] w-full max-w-md mx-auto relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-green-400 to-green-600" />
        <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mb-2 border border-green-500/20">
          <CheckCircle2 className="w-8 h-8 text-green-400" />
        </div>
        <h3 className="text-2xl font-display font-black text-white">Smart move.</h3>
        <p className="text-gray-300 leading-relaxed text-sm">
          Check your WhatsApp and email right now. We’re sending payment details within minutes.
        </p>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full max-w-md mx-auto relative z-20">
      <input type="text" name="name" required placeholder="First Name" className="w-full bg-black/40 backdrop-blur-md border border-white/10 rounded-xl px-5 py-4 text-white placeholder:text-gray-500 focus:outline-none focus:border-gold/50 focus:bg-white/5 transition-all duration-300 shadow-inner" />
      <input type="email" name="email" required placeholder="Email Address" className="w-full bg-black/40 backdrop-blur-md border border-white/10 rounded-xl px-5 py-4 text-white placeholder:text-gray-500 focus:outline-none focus:border-gold/50 focus:bg-white/5 transition-all duration-300 shadow-inner" />
      <input type="tel" name="phone" required placeholder="WhatsApp Number" className="w-full bg-black/40 backdrop-blur-md border border-white/10 rounded-xl px-5 py-4 text-white placeholder:text-gray-500 focus:outline-none focus:border-gold/50 focus:bg-white/5 transition-all duration-300 shadow-inner" />

      <input type="hidden" name="_redirect" value={window.location.href} />
      <input type="hidden" name="_append" value="false" />

      <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={isSubmitting} className="relative overflow-hidden w-full bg-linear-to-r from-gold via-yellow-200 to-gold bg-[length:200%_auto] animate-[gradient-x_3s_linear_infinite] text-[#111] font-black font-display text-lg py-5 rounded-xl flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(212,175,55,0.4)] mt-2 group uppercase tracking-widest disabled:opacity-75 duration-300 border border-yellow-200/50">
        <span className="relative z-10 flex items-center gap-2">
          {isSubmitting ? 'Securing Spot...' : buttonText}
          <ArrowRight className={`w-5 h-5 transition-transform ${isSubmitting ? '' : 'group-hover:translate-x-2'}`} />
        </span>
        <div className="absolute inset-0 w-1/2 h-full bg-linear-to-r from-transparent via-white/40 to-transparent -skew-x-12 animate-[shine_2s_infinite]" />
      </motion.button>
      <div className="flex items-center justify-center gap-2 mt-3 opacity-60">
        <Lock className="w-3.5 h-3.5 text-white" />
        <p className="text-center text-xs text-white font-medium tracking-wide">
          Fill the form. We DM you {isPopup ? '' : 'payment details '}on WhatsApp instantly.
        </p>
      </div>
    </form>
  );
};

export default function App() {
  const [showPopup, setShowPopup] = useState(false);
  const [showStickyBar] = useState(true);
  const [showExitPopup, setShowExitPopup] = useState(false);
  const [hasShownExitPopup, setHasShownExitPopup] = useState(false);

  useEffect(() => {
    const handleMouseOut = (e: MouseEvent) => {
      if (e.clientY <= 5 && !hasShownExitPopup) {
        setShowExitPopup(true);
        setHasShownExitPopup(true);
      }
    };
    document.addEventListener("mouseout", handleMouseOut);
    return () => document.removeEventListener("mouseout", handleMouseOut);
  }, [hasShownExitPopup]);

  const scrollToForm = () => {
    document.getElementById('hero-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#030303] text-gray-200 font-sans selection:bg-gold selection:text-dark relative">
      <AmbientBackground />

      {/* STICKY BAR */}
      <AnimatePresence>
        {showStickyBar && (
          <motion.div initial={{ y: -50 }} animate={{ y: 0 }} className="bg-linear-to-r from-gold via-yellow-300 to-gold text-dark py-2 px-2 sm:px-4 text-center text-[10px] sm:text-xs md:text-sm font-black tracking-wider sm:tracking-widest flex items-center justify-center gap-1.5 sm:gap-3 sticky top-0 z-50 shadow-[0_4px_20px_rgba(212,175,55,0.2)]">
            <Zap className="hidden sm:block w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">DOLLARFORGEAI · </span>
            <span className="flex items-center gap-1 shrink-0">
              <Clock className="w-3 h-3 sm:hidden -mt-0.5" /> CLOSES APRIL 21
            </span>
            <span className="hidden sm:inline">·</span>
            <button onClick={scrollToForm} className="ml-1 sm:ml-0 border-b border-dark/50 pb-0.5 hover:border-dark transition-colors shrink-0 flex items-center gap-1">
              GET ACCESS <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HEADER LOGO */}
      <header className="w-full py-6 px-4 flex justify-center absolute top-10 left-0 z-40 pointer-events-none">
        <img src="/logo2.jpeg" alt="DollarForgeAI" className="h-10 sm:h-12 object-contain mix-blend-screen opacity-80" referrerPolicy="no-referrer" />
      </header>

      {/* HERO SECTION */}
      <section className="relative pt-32 pb-24 px-4 overflow-hidden mt-10 z-10">
        <motion.div initial="hidden" animate="visible" variants={staggerContainer} className="max-w-4xl mx-auto text-center relative">
          <motion.div variants={fadeItem} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-black tracking-[0.2em] uppercase mb-10 shadow-[0_0_20px_rgba(239,68,68,0.15)] ring-1 ring-red-500/20">
            🔥 One-Time Cohort · Closes April 21 · ₦15,000 Only
          </motion.div>

          <motion.h1 variants={fadeItem} className="text-4xl sm:text-6xl md:text-[5rem] font-display font-black text-white leading-[1.02] mb-8 uppercase tracking-tighter drop-shadow-2xl">
            WHAT IF YOU COULD<br />
            EARN IN <span className="text-transparent bg-clip-text bg-linear-to-r from-gold via-amber-200 to-gold">DOLLARS</span><br />
            WITHOUT CONVINCING<br />
            A SINGLE PERSON?
          </motion.h1>

          <motion.p variants={fadeItem} className="text-xl sm:text-2xl text-gray-400 font-medium max-w-2xl mx-auto mb-4 tracking-tight">
            No clients to chase. No cold DMs to send. No rejection to survive.
          </motion.p>
          <motion.p variants={fadeItem} className="text-2xl sm:text-3xl text-gold font-display font-black italic mb-10 drop-shadow-[0_0_15px_rgba(212,175,55,0.4)]">
            Just dollars — arriving while you sleep.
          </motion.p>

          <motion.p variants={fadeItem} className="text-lg text-gray-400 max-w-3xl mx-auto mb-14 leading-relaxed font-light">
            DollarForgeAI is the 14-day system built around TWO income streams: one that pays you passively through Amazon KDP <strong className="text-white font-medium">without any human approval</strong> — and one that pays you actively through AI web design when you’re ready to go bigger.<br /><br />
            <span className="text-white/70 tracking-widest uppercase text-xs font-bold border border-white/10 px-4 py-2 rounded-full relative overflow-hidden bg-white/2">
              No coding. No writing from scratch. No empty promises.
            </span>
          </motion.p>

          <motion.div variants={fadeItem} className="mb-14">
            <p className="text-xs text-gold font-black uppercase tracking-[0.2em] mb-6 flex items-center justify-center gap-2 opacity-80">
              <Clock className="w-4 h-4" /> Enrollment Closes In
            </p>
            <CountdownTimer targetDate={TARGET_DATE} />
          </motion.div>

          <motion.div variants={fadeItem} className="bg-white/3 backdrop-blur-2xl border border-white/[0.08] rounded-3xl p-8 max-w-md mx-auto mb-12 relative overflow-hidden shadow-[0_8px_32px_0_rgba(0,0,0,0.5)]">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gold/10 blur-[50px] rounded-full pointer-events-none" />
            <div className="flex justify-between items-center mb-6 gap-2 border-b border-white/5 pb-6">
              <span className="text-gray-400 font-bold uppercase tracking-widest text-xs">After April 21</span>
              <span className="text-2xl font-display text-gray-600 line-through decoration-red-500/80 decoration-2">₦36,999</span>
            </div>
            <div className="flex justify-between items-center mb-6 gap-2">
              <span className="text-gold font-black uppercase tracking-widest text-sm drop-shadow-md">Today’s Price</span>
              <span className="text-5xl font-display font-black text-white drop-shadow-lg">₦15,000</span>
            </div>
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex gap-3 text-left">
              <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
              <p className="text-xs text-red-200/90 leading-relaxed font-bold uppercase tracking-wide">
                When that timer hits zero, this price is gone. No exceptions.
              </p>
            </div>
          </motion.div>

          <motion.div variants={fadeItem} id="hero-form" className="scroll-mt-32 relative z-20">
            <LeadForm onSubmit={() => setShowPopup(true)} buttonText="GET ACCESS NOW" />
          </motion.div>
        </motion.div>
      </section>

      {/* PROOF BLOCK */}
      <section className="py-20 relative z-10 border-y border-white/[0.05] bg-white/1">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={staggerContainer} className="max-w-4xl mx-auto px-4 text-center">
          <motion.div variants={fadeItem} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-black tracking-widest uppercase mb-8 shadow-inner">
            📊 Student Result — Verified March 2026
          </motion.div>
          <motion.h2 variants={fadeItem} className="text-[5rem] sm:text-[8rem] font-display font-black text-transparent bg-clip-text bg-linear-to-b from-white to-white/40 mb-6 tracking-tighter drop-shadow-2xl leading-none">
            $107.38
          </motion.h2>
          <motion.p variants={fadeItem} className="text-gray-400 max-w-2xl mx-auto leading-relaxed text-lg sm:text-xl mb-12 font-light">
            <span className="text-white font-bold">67 books</span> on Amazon. One calendar month. Zero clients contacted. Zero pitches sent. Zero cold DMs. Amazon found the buyers. Amazon sent the dollars. <br /><span className="text-gold font-medium italic mt-4 block">He just followed the system.</span>
          </motion.p>
          <motion.div variants={fadeItem} className="relative max-w-4xl mx-auto rounded-3xl overflow-hidden shadow-[0_0_80px_rgba(212,175,55,0.15)] border border-white/10 bg-[#070707] group transition-all duration-700 hover:scale-[1.02] hover:shadow-[0_0_120px_rgba(212,175,55,0.25)]">
            <div className="absolute inset-0 bg-linear-to-tr from-gold/10 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none z-10" />
            <img src="/kdp-proof.jpeg" alt="Amazon KDP $107.38 Dashboard Proof" className="w-full h-auto object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-700 filter contrast-125" />
            <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-3xl pointer-events-none z-20" />
          </motion.div>
        </motion.div>
      </section>

      {/* PROBLEM AGITATION */}
      <section className="py-32 px-4 relative z-10">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-150px" }} variants={staggerContainer} className="max-w-3xl mx-auto">
          <motion.p variants={fadeItem} className="text-red-500 font-black tracking-[0.2em] uppercase text-xs mb-6 border-l-2 border-red-500 pl-4">We Need To Talk</motion.p>
          <motion.h2 variants={fadeItem} className="text-4xl sm:text-6xl font-display font-black text-white leading-[1.05] mb-12 uppercase tracking-tighter">
            THE DOLLAR RATE HAS BEEN CLIMBING FOR YEARS. <br />
            <span className="text-white/30">SO WHY HASN’T YOUR ACCOUNT MOVED?</span>
          </motion.h2>

          <motion.div variants={fadeItem} className="space-y-6 text-lg text-gray-300 leading-relaxed font-light">
            <p>You’re not lazy. You’re not unintelligent.</p>
            <p>You’ve tried. Crypto wiped you. Dropshipping confused you. Freelancing left you refreshing your inbox for zero replies. That course you bought? A PDF, a WhatsApp group that died in three days, and a mentor who ghosted you before week two.</p>
            <p>And every single morning, you open your banking app, look at that number — and <strong className="text-white font-medium">close it fast before anyone sees.</strong></p>
            <p>Meanwhile the exchange rate sits at ₦1,500+ to $1.</p>
            <p className="font-bold text-transparent bg-clip-text bg-linear-to-r from-red-400 to-red-600 pt-6 uppercase tracking-widest text-sm">Here is what nobody tells you about every “earn online” course:</p>

            <motion.div whileHover={{ scale: 1.01 }} className="bg-red-500/3 backdrop-blur-md border border-red-500/10 p-8 my-8 rounded-3xl transition-transform duration-300">
              <h3 className="text-xl font-display font-black text-red-500 mb-3 uppercase tracking-wide">They all have the same fatal flaw.</h3>
              <p className="text-gray-400 text-base leading-relaxed">Every single one of them — freelancing, dropshipping, SMMA, content creation — requires you to find a human being, convince that human being, and wait for that human being to say yes.</p>
            </motion.div>

            <p>And that human being? Can say no. Can ghost you. Can ignore you. Can make you feel like a beggar.</p>
            <p>That is the human factor. And it is the reason most people who buy those courses never earn a naira from them.</p>
            <p className="text-3xl font-display font-black text-gold mt-10 tracking-widest border-b border-gold/20 inline-block pb-2">WE REMOVED IT.</p>

            <motion.div variants={fadeItem} className="mt-16 text-center">
              <button onClick={scrollToForm} className="relative overflow-hidden w-full sm:w-auto px-8 sm:px-16 bg-linear-to-r from-gold via-yellow-200 to-gold bg-[length:200%_auto] animate-[gradient-x_3s_linear_infinite] text-[#111] font-black font-display text-lg py-5 rounded-2xl flex items-center justify-center gap-2 shadow-[0_0_40px_rgba(212,175,55,0.3)] group uppercase tracking-widest transition-transform hover:scale-[1.03] active:scale-95 border border-yellow-200/50 mx-auto">
                <span className="relative z-10 flex items-center gap-2">
                  REMOVE THE HUMAN FACTOR <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-2" />
                </span>
                <div className="absolute inset-0 w-1/2 h-full bg-linear-to-r from-transparent via-white/40 to-transparent -skew-x-12 animate-[shine_2s_infinite]" />
              </button>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>

      {/* THE CORE REVELATION */}
      <section className="py-32 px-4 relative z-10 bg-white/1 border-y border-white/[0.05]">
        <div className="absolute top-1/2 right-0 w-[80%] h-[80%] -translate-y-1/2 bg-gold/5 blur-[150px] pointer-events-none" />
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-150px" }} variants={staggerContainer} className="max-w-4xl mx-auto relative z-10">
          <motion.p variants={fadeItem} className="text-gold font-black tracking-[0.2em] uppercase text-xs mb-6 border-l-2 border-gold pl-4">The Unfair Advantage</motion.p>
          <motion.h2 variants={fadeItem} className="text-4xl sm:text-6xl md:text-7xl font-display font-black text-white leading-[1.05] mb-14 uppercase tracking-tighter drop-shadow-2xl">
            AMAZON KDP IS THE ONLY <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-gold to-yellow-200">ONLINE INCOME STREAM</span> <br className="hidden sm:block" />
            WHERE NO ONE HAS TO SAY YES TO YOU.
          </motion.h2>

          <motion.div variants={fadeItem} className="space-y-6 text-lg text-gray-300 leading-relaxed mb-16 font-light">
            <p>Think about every way you’ve tried to earn online.</p>
            <ul className="space-y-3 font-medium text-gray-400 py-4 list-none px-0">
              <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-red-500/50" /><span className="text-red-400">Freelancing?</span> You need a client to hire you.</li>
              <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-red-500/50" /><span className="text-red-400">Web design?</span> You need a client to pay you.</li>
              <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-red-500/50" /><span className="text-red-400">Content creation?</span> You need an audience to find you.</li>
              <li className="flex items-center gap-3"><span className="w-1.5 h-1.5 rounded-full bg-red-500/50" /><span className="text-red-400">Dropshipping?</span> You need a customer to trust you.</li>
            </ul>
            <p>Every single one depends on a human deciding to give you money. And humans are unpredictable. They delay. They disappear. They choose someone else. They make you feel small.</p>
            <p className="text-2xl font-display font-black text-white border-l-4 border-gold pl-6 py-4 my-10 bg-linear-to-r from-gold/10 to-transparent rounded-r-3xl uppercase tracking-tighter">
              Amazon KDP is different. Structurally, fundamentally different.
            </p>
            <p>When your book is live on Amazon, you are tapping into a marketplace of <strong className="text-gold font-bold">300 million active buyers</strong> who are already there, credit card in hand, searching for books to buy.</p>

            <div className="grid sm:grid-cols-2 gap-4 py-8">
              {["Amazon does the marketing.", "Amazon finds the buyers.", "Amazon processes the payment.", "Amazon sends you the dollars."].map((text, i) => (
                <motion.div whileHover={{ scale: 1.02 }} key={i} className="bg-white/2 backdrop-blur-md p-5 rounded-2xl border border-white/5 flex items-center gap-4 transition-colors hover:border-gold/30 hover:bg-white/4">
                  <CheckCircle2 className="w-6 h-6 text-gold drop-shadow-[0_0_10px_rgba(212,175,55,0.4)]" /><span className="font-medium text-white/80">{text}</span>
                </motion.div>
              ))}
            </div>

            <p className="text-3xl font-display font-black text-white mb-8 tracking-tighter">You publish once. Amazon sells forever.</p>
            <p>No convincing. No chasing. No rejection. No waiting for someone to reply to your DM.</p>
            <p>This is not theory. This is the screenshot one of our students shared with us — <strong className="text-white font-medium">$107.38 in a single month, from 67 books, with zero clients contacted.</strong></p>
            <p className="italic text-gray-500">That number arrived while he slept. While he ate. While he was doing absolutely nothing.</p>
            <p className="text-xl font-black text-gold mt-10 tracking-widest uppercase">And we are handing you the exact system he used.</p>
          </motion.div>

          <motion.div variants={fadeItem} className="mt-20 pt-20 border-t border-white/[0.05]">
            <h3 className="text-xs font-black text-white/40 uppercase tracking-[0.3em] mb-12 text-center w-full">The Two-Part System</h3>
            <div className="grid md:grid-cols-2 gap-6 mb-12">
              <motion.div whileHover={{ y: -8 }} className="bg-white/2 backdrop-blur-xl border border-white/10 rounded-3xl p-10 hover:border-gold/40 hover:shadow-[0_20px_40px_rgba(212,175,55,0.05)] transition-all duration-300 group">
                <div className="w-16 h-16 bg-gold/10 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-gold/20 transition-colors">
                  <BookOpen className="w-8 h-8 text-gold" />
                </div>
                <h4 className="text-3xl font-display font-black text-white mb-2 tracking-tighter">AMAZON KDP</h4>
                <p className="text-gold tracking-widest text-xs font-bold uppercase mb-6 drop-shadow-sm">Your Guaranteed Floor</p>
                <p className="text-gray-400 font-light leading-relaxed text-sm">Passive income. No clients. No pitching. AI creates the books. Amazon sells them. Dollars arrive monthly. This is your income stream that works even if nothing else does.</p>
              </motion.div>
              <motion.div whileHover={{ y: -8 }} className="bg-white/2 backdrop-blur-xl border border-white/10 rounded-3xl p-10 hover:border-blue-400/40 hover:shadow-[0_20px_40px_rgba(59,130,246,0.05)] transition-all duration-300 group">
                <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-blue-500/20 transition-colors">
                  <Laptop className="w-8 h-8 text-blue-400" />
                </div>
                <h4 className="text-3xl font-display font-black text-white mb-2 tracking-tighter">AI WEB DESIGN</h4>
                <p className="text-blue-400 tracking-widest text-xs font-bold uppercase mb-6 drop-shadow-sm">Your Explosive Ceiling</p>
                <p className="text-gray-400 font-light leading-relaxed text-sm">Active income. Build professional websites using AI — no coding. When a client lands, you can earn ₦150,000–₦300,000 from a single project. This is your accelerator.</p>
              </motion.div>
            </div>
            <div className="bg-linear-to-r from-gold/10 via-yellow-200/5 to-gold/10 border border-gold/20 text-white font-medium p-8 rounded-3xl text-center shadow-lg leading-relaxed text-sm sm:text-base">
              <span className="text-gold font-bold">KDP is your floor</span> — income that comes without permission. <span className="text-blue-400 font-bold">Web design is your ceiling</span> — faster, bigger money when you’re ready to reach for it. <strong className="text-white text-lg block mt-2 uppercase tracking-widest">You get both.</strong>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* THE KDP DEEP SELL */}
      <section className="py-32 px-4 relative z-10">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-150px" }} variants={staggerContainer} className="max-w-4xl mx-auto">
          <motion.p variants={fadeItem} className="text-gold font-black tracking-[0.2em] uppercase text-xs mb-6 border-l-2 border-gold pl-4">The System Nobody Else Is Teaching</motion.p>
          <motion.h2 variants={fadeItem} className="text-4xl sm:text-6xl md:text-7xl font-display font-black text-white leading-[1.05] mb-12 uppercase tracking-tighter">
            HERE’S EXACTLY HOW YOU <br className="hidden sm:block" />
            GO FROM ZERO TO <br className="hidden sm:block" />
            <span className="text-gold">DOLLARS ON AMAZON</span> <br />IN 14 DAYS.
          </motion.h2>

          <motion.div variants={fadeItem} className="grid sm:grid-cols-2 gap-4 mb-16">
            {["You don’t write books.", "You don’t design covers from scratch.", "You don’t need publishing experience.", "You don’t need to understand Amazon’s algorithm."].map((text, i) => (
              <div key={i} className="bg-red-500/2 text-white/50 p-5 rounded-2xl border border-red-500/10 font-medium">✕ {text}</div>
            ))}
          </motion.div>

          <motion.div variants={fadeItem} className="bg-white/3 backdrop-blur-md inline-block px-8 py-4 rounded-full border border-white/10 mb-16 shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
            <p className="text-sm font-black text-white tracking-[0.2em] uppercase">We figured all of that out. We’re handing it to you.</p>
          </motion.div>

          <motion.div variants={staggerContainer} className="space-y-12 relative before:absolute before:inset-0 before:ml-6 before:-translate-x-px md:before:ml-[3.25rem] before:h-full before:w-0.5 before:bg-linear-to-b before:from-gold/40 before:via-white/5 before:to-transparent pt-4">
            {[
              { step: "1", title: "Find what Amazon buyers are already spending money on.", desc: "We give you the exact AI-powered research framework to identify profitable niches with proven demand. No guessing. No hoping. You enter markets where people are already buying." },
              { step: "2", title: "AI creates your book. You direct. You don’t write.", desc: "Word for word. Page by page. Formatted correctly. Cover designed. If you can copy, paste, and follow simple instructions, you can do this. We have done it 67 times and counting." },
              { step: "3", title: "Your book goes live on Amazon globally.", desc: "300 million buyers. Every country. 24 hours a day, 7 days a week. Your book is now a digital asset that earns indefinitely." },
              { step: "4", title: "Amazon deposits dollars into your account. Monthly.", desc: "You don’t invoice anyone. You don’t chase anyone. Amazon handles everything on the buyer side. You just scale — by publishing more books, each one a new income source that never sleeps." }
            ].map((item, i) => (
              <motion.div variants={fadeItem} key={i} className="relative flex items-start pl-16 md:pl-32 group">
                <div className="absolute left-0 lg:left-3 w-12 h-12 md:w-20 md:h-20 rounded-full border-[6px] border-[#030303] bg-linear-to-br from-gold to-yellow-500 text-[#030303] font-display font-black text-xl md:text-3xl flex items-center justify-center shadow-[0_0_20px_rgba(212,175,55,0.3)] z-10 group-hover:scale-110 transition-transform duration-500">
                  {item.step}
                </div>
                <div className="bg-white/2 backdrop-blur-xl border border-white/[0.05] p-8 md:p-10 rounded-3xl w-full group-hover:bg-white/4 transition-colors duration-500 shadow-xl">
                  <h4 className="text-2xl font-display font-black text-white mb-4 tracking-tight">{item.title}</h4>
                  <p className="text-gray-400 font-light leading-relaxed text-sm md:text-base">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div variants={fadeItem} className="mt-24 text-center border border-white/5 bg-white/1 backdrop-blur-2xl px-6 py-12 md:p-16 rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
            <p className="text-gold font-black uppercase tracking-[0.3em] text-xs mb-8">The Proof</p>
            <h3 className="text-3xl font-display text-white font-medium mb-12 tracking-tighter">
              One student. 67 books. March 2026. <br />
              <span className="text-[5rem] md:text-[7rem] font-black text-transparent bg-clip-text bg-linear-to-b from-white to-white/40 block mt-2 drop-shadow-xl leading-none">$107.38</span>
            </h3>

            <div className="relative max-w-4xl mx-auto rounded-3xl overflow-hidden shadow-[0_0_80px_rgba(212,175,55,0.1)] border border-white/10 bg-[#070707] group transition-all duration-700 hover:scale-[1.02] hover:shadow-[0_0_120px_rgba(212,175,55,0.2)] mb-12">
              <div className="absolute inset-0 bg-linear-to-b from-transparent to-[#030303]/40 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none z-10" />
              <img src="/kdp-proof.jpeg" alt="Verified Amazon Dashboard" className="w-full h-auto object-cover opacity-90 group-hover:opacity-100 transition-opacity duration-700 filter contrast-110" />
              <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-3xl pointer-events-none z-20" />
            </div>

            <p className="text-white/40 text-sm max-w-xl mx-auto italic mb-10 font-light">— Verified from his Amazon dashboard —<br /><br />Not from clients. Not from anyone saying yes to him. From Amazon’s 300 million buyers doing what they do every day — shopping.</p>
            <p className="text-white font-bold tracking-[0.2em] text-xs md:text-sm uppercase border-b-2 border-gold/50 pb-2 inline-block">That is the KDP system. That is what we’re teaching.</p>
            <div className="mt-12 text-center">
              <button onClick={scrollToForm} className="relative overflow-hidden w-full sm:w-auto px-8 sm:px-14 bg-linear-to-r from-gold via-yellow-200 to-gold bg-[length:200%_auto] animate-[gradient-x_3s_linear_infinite] text-[#111] font-black font-display text-lg py-5 rounded-2xl flex items-center justify-center gap-2 shadow-[0_0_40px_rgba(212,175,55,0.3)] group uppercase tracking-widest transition-transform hover:scale-[1.03] active:scale-95 border border-yellow-200/50 mx-auto">
                <span className="relative z-10 flex items-center gap-2">
                  GIVE ME THE SYSTEM <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-2" />
                </span>
                <div className="absolute inset-0 w-1/2 h-full bg-linear-to-r from-transparent via-white/40 to-transparent -skew-x-12 animate-[shine_2s_infinite]" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* WHAT YOU GET */}
      <section className="py-32 px-4 bg-white/1 border-y border-white/[0.05] relative z-10 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-linear-to-b from-gold/[0.02] to-transparent pointer-events-none" />
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-150px" }} variants={staggerContainer} className="max-w-5xl mx-auto relative z-10">
          <motion.div variants={fadeItem} className="text-center mb-20">
            <p className="text-gold font-black tracking-[0.2em] uppercase text-xs mb-6">What’s Inside</p>
            <h2 className="text-4xl sm:text-6xl md:text-7xl font-display font-black text-white mb-8 uppercase tracking-tighter leading-none">
              EVERYTHING YOU NEED.<br /><span className="text-white/20">NOTHING YOU DON’T.</span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto font-light leading-relaxed">We built this for people who are done wasting time. Every piece exists for one reason: to get you to your first dollar as fast as possible.</p>
          </motion.div>

          <motion.div variants={staggerContainer} className="grid md:grid-cols-2 gap-6">
            {[
              { title: "Amazon KDP AI Publishing Blueprint — The Core System", desc: "The complete step-by-step framework to research, create, and publish profitable books using AI. No writing experience. No prior knowledge. This is your guaranteed income stream — no clients required." },
              { title: "Niche Research & Selection Framework", desc: "Find exactly what Amazon’s 300 million buyers are already spending money on — so every book you publish has a ready audience before it exists." },
              { title: "AI Web Building Training — Your Active Income Accelerator", desc: "Build a client-ready website using AI tools in under an hour. One client = ₦150,000+. No code. No design skills. If you can use WhatsApp, you can do this." },
              { title: "3 High-Converting Portfolio Templates", desc: "Look like a professional from day one. Plug in your name. Start pitching immediately." },
              { title: "Proposal + Outreach Script Vault", desc: "The exact words to send to land your first paying web client. Copy. Paste. Send. No guessing what to say." },
              { title: "Fiverr & Upwork Dollar Blueprint", desc: "Set up your profile so dollar clients find YOU — not the other way around." },
              { title: "“Land Your First $100” Execution Guide", desc: "Day by day. Step by step. One destination: your first dollar. Not a vague roadmap — a specific action plan." },
              { title: "Private Telegram Execution Room", desc: "Real support. Real accountability. A community that actually shows up. Not a dead WhatsApp group that disappears in three days." }
            ].map((item, i) => (
              <motion.div variants={fadeItem} whileHover={{ y: -5, scale: 1.01 }} key={i} className="bg-white/2 backdrop-blur-lg border border-white/5 rounded-3xl p-8 hover:border-gold/30 hover:bg-white/4 transition-all duration-300 group shadow-lg">
                <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-6 group-hover:bg-gold/10 group-hover:scale-110 transition-all duration-300">
                  <CheckCircle2 className="w-6 h-6 text-gold drop-shadow-md" />
                </div>
                <h4 className="text-xl font-display font-black text-white mb-3 tracking-tight">{item.title}</h4>
                <p className="text-gray-400 text-sm leading-relaxed font-light">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>

          <motion.div variants={fadeItem} className="mt-20 text-center max-w-3xl mx-auto bg-linear-to-br from-gold/10 to-transparent border border-gold/20 p-10 rounded-3xl backdrop-blur-xl shadow-[0_20px_50px_rgba(212,175,55,0.05)]">
            <p className="text-sm font-black text-gold/80 uppercase tracking-widest mb-4">Bottom line:</p>
            <p className="text-gray-300 text-lg sm:text-2xl font-light leading-relaxed">This is not a course you buy and forget.<br /><strong className="text-white font-display font-black mt-2 inline-block tracking-tighter">THIS IS A SYSTEM YOU WORK — AND ONE PART OF IT WORKS EVEN WHEN YOU DON’T.</strong></p>
            <div className="mt-10">
              <button onClick={scrollToForm} className="relative overflow-hidden w-full sm:w-auto px-8 sm:px-12 bg-white text-[#111] font-black font-display text-lg py-4 rounded-xl flex items-center justify-center gap-2 shadow-xl hover:shadow-[0_0_30px_rgba(255,255,255,0.3)] group uppercase tracking-widest transition-all duration-300 hover:scale-[1.03] active:scale-95 border border-white mx-auto">
                <span className="relative z-10 flex items-center gap-2">
                  I’M READY TO WORK IT <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-2" />
                </span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* SECTION 6 - OBJECTION KILLING */}
      <section className="py-32 px-4 relative z-10">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-150px" }} variants={staggerContainer} className="max-w-4xl mx-auto">
          <motion.div variants={fadeItem} className="text-center mb-20">
            <p className="text-white/30 font-black tracking-[0.2em] uppercase text-xs mb-6">We Know What You’re Thinking</p>
            <h2 className="text-4xl sm:text-6xl md:text-7xl font-display font-black text-white mb-8 uppercase tracking-tighter leading-none">
              “I’VE HEARD THIS BEFORE.”<br /><span className="text-gold">WE KNOW.</span><br />LET US ANSWER THAT.
            </h2>
          </motion.div>

          <motion.div variants={staggerContainer} className="space-y-6">
            {[
              { q: "Is this another scam?", a: "We understand. You’ve been burned. So have most of our students — before this. That is exactly why we show a real, verified Amazon KDP dashboard screenshot — not a Canva mockup, not a “potential earnings” graph, but an actual student’s actual dashboard. And you can message us directly on WhatsApp before you pay a single naira. Ask us anything. We’re not going anywhere." },
              { q: "What if I can’t get web clients?", a: "This is the question nobody else can answer well — because their entire program collapses if you don’t. Ours doesn’t. If you never get a single web client, your KDP books are still earning on Amazon. That is the structural difference. You cannot walk away empty-handed from this system." },
              { q: "I’m not technical enough.", a: "If you can send a voice note on WhatsApp, you can build a website with our AI tools. If you can browse TikTok, you can publish a KDP book. We built this for complete beginners. Zero jargon. Zero assumptions. Zero prior experience required." },
              { q: "I’ve bought courses with no results.", a: "Those courses sold you information. We sell you execution. Templates. Scripts. A proven publishing system. A live community. And an income stream that doesn’t wait for human approval. The difference isn’t motivation — it’s architecture." },
              { q: "I don’t have money right now.", a: "₦15,000 is approximately $10 at today’s rate. That is less than your last two failed course purchases combined. One KDP royalty payment can return that investment. One web client can return it 15 times over. The question is not whether you have ₦15,000. The question is: can you afford another year of earning only in naira?" }
            ].map((item, i) => (
              <motion.div variants={fadeItem} whileHover={{ x: 10 }} key={i} className="bg-white/2 backdrop-blur-md border border-white/5 p-8 md:p-10 rounded-3xl relative overflow-hidden group transition-all duration-300 hover:bg-white/3 hover:border-white/10">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-white/10 group-hover:bg-gold transition-colors duration-500" />
                <h3 className="text-xl sm:text-2xl font-display font-black text-white mb-4 pl-4 flex items-center gap-4 tracking-tight"><HelpCircle className="w-6 h-6 text-white/20 group-hover:text-gold transition-colors" />“{item.q}”</h3>
                <p className="text-gray-400 pl-4 leading-relaxed sm:text-lg font-light">{item.a}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* FINAL CTA & FOOTER */}
      <section className="py-32 px-4 bg-[#010101] relative z-10 border-t border-white/[0.05] overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-3xl h-[600px] bg-gold/5 blur-[150px] rounded-full pointer-events-none" />
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={staggerContainer} className="max-w-3xl mx-auto text-center relative z-10">
          <motion.p variants={fadeItem} className="text-red-500 font-black tracking-[0.3em] uppercase text-xs mb-8">Last Call</motion.p>
          <motion.h2 variants={fadeItem} className="text-5xl sm:text-7xl font-display font-black text-white mb-12 uppercase tracking-tighter leading-[1.02]">
            THE TIMER IS RUNNING.<br />
            YOUR ACCOUNT BALANCE IS WAITING.<br />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-gold to-yellow-200">WHAT ARE YOU GOING TO DO?</span>
          </motion.h2>

          <motion.div variants={fadeItem} className="flex flex-col sm:flex-row justify-center items-center gap-6 sm:gap-16 mb-16 bg-white/2 p-8 rounded-3xl border border-white/5 backdrop-blur-xl">
            <div className="text-center">
              <span className="text-gold font-bold uppercase tracking-[0.2em] text-xs block mb-3">Today</span>
              <span className="text-5xl sm:text-6xl font-display font-black text-white drop-shadow-lg">₦15,000</span>
            </div>
            <div className="hidden sm:block w-px h-20 bg-white/10" />
            <div className="text-center opacity-40">
              <span className="text-white font-bold uppercase tracking-[0.2em] text-xs block mb-3">After April 21</span>
              <span className="text-3xl sm:text-4xl font-display font-bold text-white line-through decoration-red-500 decoration-2">₦36,999</span>
            </div>
          </motion.div>

          <motion.p variants={fadeItem} className="text-2xl font-display font-black text-white/50 mb-12 uppercase tracking-widest">You already know what you’re going to do.</motion.p>

          <motion.div variants={fadeItem}>
            <LeadForm onSubmit={() => setShowPopup(true)} buttonText="I’M READY — GET ACCESS NOW" />
          </motion.div>
        </motion.div>
      </section>

      {/* FOOTER */}
      <footer className="py-20 px-4 bg-[#010101] border-t border-white/[0.02] text-center relative z-10">
        <div className="max-w-4xl mx-auto">
          <img src="/logo2.jpeg" alt="DollarForgeAI" className="h-8 mx-auto mb-10 object-contain mix-blend-screen opacity-30 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-500" referrerPolicy="no-referrer" />
          <p className="text-white/20 text-xs tracking-widest uppercase font-bold mb-6">© 2026 DollarForgeAI. All Rights Reserved.</p>
          <p className="text-white/20 text-xs leading-relaxed max-w-xl mx-auto font-light">
            Skill acquisition program. Results depend on individual effort and execution. Amazon KDP is an independent platform — royalties are subject to Amazon’s terms and conditions.
          </p>
        </div>
      </footer>

      {/* POPUP MODAL (SUCCESS) */}
      <AnimatePresence>
        {showPopup && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-2xl">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} className="bg-linear-to-br from-[#0a0a0a] to-[#050505] border border-gold/30 rounded-[2rem] p-10 max-w-md w-full text-center shadow-[0_30px_100px_rgba(212,175,55,0.2)] relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-linear-to-r from-gold to-yellow-400" />
              <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-8 border border-green-500/20 shadow-inner">
                <CheckCircle2 className="w-10 h-10 text-green-500" />
              </div>
              <h3 className="text-3xl font-display font-black text-white mb-6 tracking-tight">Smart move.</h3>

              <div className="space-y-4 text-gray-300 text-lg leading-relaxed mb-10 font-light">
                <p>Check your <strong className="text-white font-medium">WhatsApp</strong> and <strong className="text-white font-medium">email</strong> right now.</p>
                <p>We’re sending your payment details within minutes.</p>
                <div className="bg-red-500/5 border border-red-500/20 p-5 rounded-2xl mt-6">
                  <p className="text-white/80 text-sm">Complete payment before <strong className="text-red-400 font-bold block mt-1 uppercase tracking-widest">April 21, 11:59PM WAT</strong> to lock your ₦15,000 spot.</p>
                </div>
              </div>

              <button onClick={() => setShowPopup(false)} className="w-full bg-linear-to-r from-gold to-yellow-400 text-dark font-black font-display text-lg py-5 rounded-xl hover:scale-[1.03] active:scale-95 transition-all duration-300 uppercase tracking-widest shadow-[0_10px_30px_rgba(212,175,55,0.4)]">
                GOT IT — CHECKING NOW <ArrowRight className="inline w-5 h-5 -mt-1 ml-1" />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* EXIT INTENT POPUP */}
      <AnimatePresence>
        {showExitPopup && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/90 backdrop-blur-3xl">
            <motion.div initial={{ scale: 0.9, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 30 }} className="bg-[#050505] border border-red-500/30 rounded-[2rem] p-8 sm:p-10 max-w-lg w-full text-center shadow-[0_30px_100px_rgba(239,68,68,0.2)] relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-2 bg-linear-to-r from-red-600 to-red-400" />
               <button onClick={() => setShowExitPopup(false)} className="absolute top-4 right-4 text-white/40 hover:text-white p-2 text-xl z-20 transition-colors">✕</button>
               <h3 className="text-3xl sm:text-4xl font-display font-black text-white mb-4 tracking-tighter uppercase leading-none mt-2"><span className="text-red-500">Wait!</span> Don’t Leave Empty Handed.</h3>
               <p className="text-gray-300 text-base sm:text-lg leading-relaxed mb-8 font-light mt-6">Before you go, remember that the ₦15,000 price locks permanently on <strong className="text-white font-bold">April 21</strong>. Enter your details below so we can freeze your spot before the price doubles forever.</p>
               <LeadForm onSubmit={() => { setShowExitPopup(false); setShowPopup(true); }} buttonText="FREEZE MY ₦15,000 SPOT NOW" isPopup={true} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
