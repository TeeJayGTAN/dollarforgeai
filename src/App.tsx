import React, { useState, useEffect } from 'react';
import { CheckCircle2, Clock, ArrowRight, ShieldAlert, Zap, Users, PlayCircle, Star } from 'lucide-react';
import { motion } from 'motion/react';

// --- Helper: Get Next Friday 11:59 PM WAT ---
const getNextFridayWAT = () => {
  const now = new Date();
  const dayOfWeek = now.getUTCDay(); // 0 = Sunday, 5 = Friday
  const daysUntilFriday = (5 - dayOfWeek + 7) % 7;

  // If it's Friday but past 11:59 PM WAT (22:59 UTC), target next Friday
  let targetDate = new Date(now);
  targetDate.setUTCDate(now.getUTCDate() + daysUntilFriday);
  targetDate.setUTCHours(22, 59, 59, 999); // 11:59 PM WAT is 22:59 UTC

  if (now > targetDate) {
    targetDate.setUTCDate(targetDate.getUTCDate() + 7);
  }

  return targetDate;
};

// --- Components ---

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
      <div className="flex flex-col items-center">
        <div className="bg-white/10 backdrop-blur-sm border border-gold/30 text-gold font-display font-bold text-2xl sm:text-4xl w-14 h-14 sm:w-20 sm:h-20 flex items-center justify-center rounded-lg shadow-[0_0_15px_rgba(212,175,55,0.2)]">
          {pad(timeLeft.days)}
        </div>
        <span className="text-[10px] sm:text-xs uppercase tracking-wider mt-2 text-gray-400 font-medium">Days</span>
      </div>
      <span className="text-gold font-bold text-2xl sm:text-4xl -mt-6">:</span>
      <div className="flex flex-col items-center">
        <div className="bg-white/10 backdrop-blur-sm border border-gold/30 text-gold font-display font-bold text-2xl sm:text-4xl w-14 h-14 sm:w-20 sm:h-20 flex items-center justify-center rounded-lg shadow-[0_0_15px_rgba(212,175,55,0.2)]">
          {pad(timeLeft.hours)}
        </div>
        <span className="text-[10px] sm:text-xs uppercase tracking-wider mt-2 text-gray-400 font-medium">Hours</span>
      </div>
      <span className="text-gold font-bold text-2xl sm:text-4xl -mt-6">:</span>
      <div className="flex flex-col items-center">
        <div className="bg-white/10 backdrop-blur-sm border border-gold/30 text-gold font-display font-bold text-2xl sm:text-4xl w-14 h-14 sm:w-20 sm:h-20 flex items-center justify-center rounded-lg shadow-[0_0_15px_rgba(212,175,55,0.2)]">
          {pad(timeLeft.minutes)}
        </div>
        <span className="text-[10px] sm:text-xs uppercase tracking-wider mt-2 text-gray-400 font-medium">Mins</span>
      </div>
      <span className="text-gold font-bold text-2xl sm:text-4xl -mt-6">:</span>
      <div className="flex flex-col items-center">
        <div className="bg-white/10 backdrop-blur-sm border border-gold/30 text-gold font-display font-bold text-2xl sm:text-4xl w-14 h-14 sm:w-20 sm:h-20 flex items-center justify-center rounded-lg shadow-[0_0_15px_rgba(212,175,55,0.2)]">
          {pad(timeLeft.seconds)}
        </div>
        <span className="text-[10px] sm:text-xs uppercase tracking-wider mt-2 text-gray-400 font-medium">Secs</span>
      </div>
    </div>
  );
};

const LeadForm = ({ onSubmit, buttonText }: { onSubmit: () => void, buttonText: string }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData);

    // Fallback ID if not provided in environment variables
    const formId = import.meta.env.VITE_FORMSPARK_FORM_ID || 'your-form-id';

    try {
      const response = await fetch(`https://api.formspark.io/${formId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        setIsSuccess(true);
        onSubmit();
        e.currentTarget.reset();
      } else {
        console.error("Form submission failed");
      }
    } catch (error) {
      console.error("Error submitting form", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 text-center p-8 bg-white/5 border border-gold/30 rounded-2xl shadow-[0_0_30px_rgba(212,175,55,0.15)] animate-in fade-in zoom-in duration-300 w-full max-w-md mx-auto">
        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mb-2">
          <CheckCircle2 className="w-8 h-8 text-green-400" />
        </div>
        <h3 className="text-2xl font-display font-bold text-white">Access Secured!</h3>
        <p className="text-gray-300 leading-relaxed text-sm">
          Check your <span className="text-white font-bold">inbox</span> and <span className="text-white font-bold">WhatsApp</span> immediately for the private purchase link. <br />
          <span className="text-gold font-bold">Don't let the timer run out.</span>
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full max-w-md mx-auto">
      <input
        type="text"
        name="name"
        required
        placeholder="First Name"
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-white placeholder:text-gray-500 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all"
      />
      <input
        type="email"
        name="email"
        required
        placeholder="Email Address"
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-white placeholder:text-gray-500 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all"
      />
      <input
        type="tel"
        name="phone"
        required
        placeholder="WhatsApp Number"
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-white placeholder:text-gray-500 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all"
      />

      <input
        type="text"
        name="affiliate_code"
        placeholder="Affiliate/Referral Code (Optional)"
        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-white placeholder:text-gray-500 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold transition-all"
      />

      {/* Hidden inputs expected by Formspark for better user experience */}
      <input type="hidden" name="_redirect" value={window.location.href} />
      <input type="hidden" name="_append" value="false" />

      <button
        type="submit"
        disabled={isSubmitting}
        className="relative overflow-hidden w-full bg-linear-to-r from-gold via-yellow-200 to-gold bg-[length:200%_auto] animate-gradient-x text-dark font-bold text-lg py-4 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-[0_0_20px_rgba(212,175,55,0.4)] mt-2 group disabled:opacity-75 disabled:cursor-not-allowed disabled:hover:scale-100"
      >
        <span className="relative z-10 flex items-center gap-2">
          {isSubmitting ? 'Submitting...' : buttonText}
          <ArrowRight className={`w-5 h-5 transition-transform ${isSubmitting ? '' : 'group-hover:translate-x-1'}`} />
        </span>
        <div className="absolute inset-0 w-1/2 h-full bg-linear-to-r from-transparent via-white/40 to-transparent -skew-x-12 animate-shine" />
      </button>
      <p className="text-center text-xs text-gray-400 mt-1">
        Instantly receive the private purchase link via email and WhatsApp.
      </p>
    </form>
  );
};

export default function App() {
  const [showPopup, setShowPopup] = useState(false);
  const [targetDate] = useState(getNextFridayWAT());
  const [showStickyCTA, setShowStickyCTA] = useState(false);
  const [showExitPopup, setShowExitPopup] = useState(false);
  const [hasShownExitPopup, setHasShownExitPopup] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show sticky CTA after scrolling past the first 600px
      if (window.scrollY > 600) {
        setShowStickyCTA(true);
      } else {
        setShowStickyCTA(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleMouseLeave = (e: MouseEvent) => {
      if (e.clientY <= 0 && !hasShownExitPopup && !showPopup) {
        setShowExitPopup(true);
        setHasShownExitPopup(true);
      }
    };

    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, [hasShownExitPopup, showPopup]);

  const handleFormSubmit = () => {
    setShowPopup(true);
  };

  const scrollToForm = () => {
    const formElement = document.getElementById('hero-form');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-dark text-white font-sans selection:bg-gold selection:text-dark pb-24 sm:pb-0">

      {/* --- HEADER --- */}
      <header className="w-full py-4 px-4 flex justify-center border-b border-white/5 bg-black/80 backdrop-blur-md sticky top-0 z-50">
        <img
          src="/logo2.jpeg"
          alt="DollarForgeAI"
          className="h-10 sm:h-14 object-contain mix-blend-screen"
          referrerPolicy="no-referrer"
        />
      </header>

      {/* --- HERO SECTION --- */}
      <section className="relative pt-12 pb-20 px-4 overflow-hidden">
        {/* Background glow & watermark */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-[500px] bg-gold/10 blur-[120px] rounded-full pointer-events-none"></div>
        <img
          src="/logo2.jpeg"
          alt=""
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] sm:w-[800px] h-[600px] sm:h-[800px] object-contain mix-blend-screen opacity-[0.03] pointer-events-none"
          referrerPolicy="no-referrer"
        />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-4xl mx-auto text-center relative z-10"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/20 text-gold text-xs font-bold tracking-widest uppercase mb-8">
            <Zap className="w-3 h-3" /> One-Time Cohort
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-display font-black text-transparent bg-clip-text bg-linear-to-b from-white to-gray-400 leading-[1.1] mb-6 uppercase tracking-tight">
            Build Websites With AI. <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-linear-to-r from-gold to-yellow-200">Get Paid In Dollars.</span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-300 max-w-2xl mx-auto mb-10 font-medium leading-relaxed">
            The 14-Day AI Dollar Print For Hustlers Who Are Done Earning In Naira Alone.
          </p>

          <div className="mb-10">
            <p className="text-sm text-gold font-bold uppercase tracking-widest mb-4 flex items-center justify-center gap-2">
              <Clock className="w-4 h-4" /> Enrollment Closes Friday 11:59PM WAT
            </p>
            <CountdownTimer targetDate={targetDate} />
          </div>

          <div className="bg-white/5 border border-white/10 rounded-2xl p-6 sm:p-8 max-w-md mx-auto mb-10 backdrop-blur-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-gold/20 blur-[50px] rounded-full"></div>
            <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-4">
              <span className="text-gray-400 font-medium">Launch Price:</span>
              <span className="text-3xl font-display font-bold text-white">₦9,999</span>
            </div>
            <div className="flex justify-between items-center mb-6">
              <span className="text-gray-500">Future Price:</span>
              <span className="text-xl font-display text-gray-500 line-through">₦25,000</span>
            </div>
            <p className="text-sm text-red-400 font-bold bg-red-400/10 py-2 px-3 rounded-lg border border-red-400/20">
              When the timer hits zero, the price increases. No extensions.
            </p>
          </div>

          <div id="hero-form" className="scroll-mt-24">
            <LeadForm onSubmit={handleFormSubmit} buttonText="GET ACCESS NOW" />
          </div>
        </motion.div>
      </section>

      {/* --- SECTION 2: PROBLEM AGITATION --- */}
      <section className="py-20 px-4 bg-black border-y border-white/5 relative">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="max-w-3xl mx-auto text-center"
        >
          <h2 className="text-3xl sm:text-5xl font-display font-bold mb-8 uppercase tracking-tight">
            AI Already Changed The Game. <br className="hidden sm:block" />
            <span className="text-gray-500">Most People Are Late.</span>
          </h2>

          <div className="space-y-6 text-lg text-gray-300 leading-relaxed text-left sm:text-center">
            <p>
              While others are still learning outdated skills, smart operators are using AI to build websites in minutes and charging international clients in dollars.
            </p>
            <p className="font-bold text-white text-xl border-l-4 border-gold pl-4 sm:border-l-0 sm:pl-0">
              This is not coding school. This is not theory. This is execution.
            </p>
            <p>
              If you're between 20–35 and serious about escaping Naira-only income, this is your window.
            </p>
          </div>
        </motion.div>
      </section>

      {/* --- SECTION 3: WHAT YOU GET --- */}
      <section className="py-20 px-4 relative">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl sm:text-5xl font-display font-bold mb-4 uppercase tracking-tight">Inside The 14-Day AI Dollar Print</h2>
            <p className="text-gold font-bold tracking-widest uppercase text-sm">No fluff. No overload. Structured action.</p>
          </motion.div>

          <div className="grid sm:grid-cols-2 gap-4 sm:gap-6">
            {[
              "Step-by-step AI Website Training (Beginner Friendly)",
              "3 High-Converting Portfolio Templates",
              "Proposal + Outreach Script Vault",
              "Fiverr & Upwork Optimization Blueprint",
              "“Land Your First $100” Execution Guide",
              "Private Telegram Execution Room"
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="bg-white/5 border border-white/10 rounded-xl p-6 flex items-start gap-4 hover:border-gold/50 transition-colors"
              >
                <CheckCircle2 className="w-6 h-6 text-gold shrink-0 mt-0.5" />
                <span className="text-lg font-medium text-gray-200">{item}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- SECTION 4: SOCIAL PROOF --- */}
      <section className="py-20 px-4 bg-black border-y border-white/5">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-5xl font-display font-bold mb-4 uppercase tracking-tight">Real People. Real Action.</h2>
            <p className="text-gray-400">Momentum is building. Don’t join late.</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {[
              { initial: "T", name: "Tobi A.", loc: "Lagos", text: "\"This gave me clarity immediately. Built my first site in 2 hours.\"" },
              { initial: "E", name: "Emmanuel O.", loc: "Abuja", text: "\"Finally something practical. The outreach scripts alone are worth more than the price.\"" },
              { initial: "S", name: "Sarah M.", loc: "Port Harcourt", text: "\"The structure is insane. Landed a $150 gig on Upwork following the blueprint.\"" }
            ].map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: i * 0.15 }}
                className="bg-white/5 border border-white/10 p-6 rounded-2xl relative"
              >
                <div className="flex text-gold mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-current" />)}
                </div>
                <p className="text-gray-300 italic mb-4">{t.text}</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center font-bold text-gray-400">{t.initial}</div>
                  <div>
                    <p className="font-bold text-sm">{t.name}</p>
                    <p className="text-xs text-gray-500">{t.loc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Images */}
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { src: "/paymentscrnsht1.jpg", alt: "Payment Screenshot 1" },
              { src: "/paymentscrnsht2.jpg", alt: "Payment Screenshot 2" },
              { src: "/telegramgrp.png", alt: "Telegram Community" }
            ].map((img, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="aspect-4/3 rounded-xl border border-white/10 overflow-hidden relative"
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  className="w-full h-full object-cover"
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* --- MID-PAGE URGENCY BLOCK --- */}
      <section className="py-20 px-4 bg-linear-to-b from-gold/20 to-dark border-y border-gold/20 relative overflow-hidden">
        <img
          src="/logo2.jpeg"
          alt=""
          className="absolute -right-20 top-1/2 -translate-y-1/2 w-[400px] h-[400px] object-contain mix-blend-screen opacity-10 pointer-events-none rotate-12"
          referrerPolicy="no-referrer"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="max-w-3xl mx-auto text-center relative z-10"
        >
          <h2 className="text-3xl sm:text-5xl font-display font-black mb-8 uppercase tracking-tight text-white">
            This Cohort Closes Friday 11:59PM.
          </h2>

          <div className="mb-10">
            <CountdownTimer targetDate={targetDate} />
          </div>

          <div className="bg-black/50 backdrop-blur-md border border-gold/30 rounded-2xl p-6 sm:p-8 max-w-md mx-auto mb-8 text-left">
            <p className="text-gold font-bold uppercase tracking-widest mb-4 text-sm border-b border-gold/20 pb-2">After Friday night:</p>
            <ul className="space-y-3">
              <li className="flex items-center gap-3 text-gray-200">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div> Price increases to ₦25,000
              </li>
              <li className="flex items-center gap-3 text-gray-200">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div> Enrollment closes
              </li>
              <li className="flex items-center gap-3 text-gray-200">
                <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div> This batch begins without you
              </li>
            </ul>
          </div>

          <button
            onClick={scrollToForm}
            className="relative overflow-hidden w-full max-w-md mx-auto bg-linear-to-r from-gold via-yellow-200 to-gold bg-[length:200%_auto] animate-gradient-x text-dark font-bold text-lg py-4 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] shadow-[0_0_20px_rgba(212,175,55,0.4)] uppercase tracking-wide group"
          >
            <span className="relative z-10 flex items-center gap-2">Secure My Spot Before Price Jumps <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></span>
            <div className="absolute inset-0 w-1/2 h-full bg-linear-to-r from-transparent via-white/40 to-transparent -skew-x-12 animate-shine" />
          </button>
        </motion.div>
      </section>

      {/* --- SECTION 5: HOW IT WORKS --- */}
      <section className="py-20 px-4">
        <div className="max-w-3xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-3xl sm:text-5xl font-display font-bold mb-12 text-center uppercase tracking-tight"
          >
            How To Get Access
          </motion.h2>

          <div className="space-y-6 relative before:absolute before:inset-0 before:ml-6 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-linear-to-b before:from-transparent before:via-white/10 before:to-transparent">
            {[
              { step: "1", text: "Enter your details above." },
              { step: "2", text: "Check your email and WhatsApp instantly." },
              { step: "3", text: "Click the private Selar purchase link." },
              { step: "4", text: "Complete payment before Friday 11:59PM." }
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active"
              >
                <div className="flex items-center justify-center w-12 h-12 rounded-full border-4 border-dark bg-gold text-dark font-bold font-display text-xl shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-[0_0_0_4px_rgba(212,175,55,0.2)] z-10">
                  {item.step}
                </div>
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-lg font-medium text-gray-200">{item.text}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="mt-12 text-center"
          >
            <p className="inline-block bg-red-500/10 text-red-400 border border-red-500/20 px-6 py-3 rounded-lg font-bold uppercase tracking-widest text-sm">
              No payment = No access.
            </p>
          </motion.div>
        </div>
      </section>

      {/* --- SECTION 6: WHO THIS IS FOR --- */}
      <section className="py-20 px-4 bg-black border-y border-white/5">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-3xl sm:text-4xl font-display font-bold mb-8 uppercase tracking-tight">Who This Is For</h2>
              <ul className="space-y-4 mb-8">
                {[
                  "Hustlers tired of being stuck",
                  "Students & NYSC members who want dollar skills",
                  "Digital beginners ready to execute",
                  "Anyone serious about leveraging AI for income"
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-gray-300 text-lg">
                    <div className="w-2 h-2 rounded-full bg-gold shrink-0"></div>
                    {item}
                  </li>
                ))}
              </ul>
              <div className="bg-white/5 border-l-4 border-red-500 p-4 rounded-r-lg">
                <p className="text-gray-400 italic">If you want passive magic, this is not for you.</p>
              </div>
            </motion.div>

            {/* --- SECTION 7: RISK CONTROL --- */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6 }}
              className="bg-white/5 border border-white/10 p-8 rounded-2xl"
            >
              <ShieldAlert className="w-10 h-10 text-gray-500 mb-6" />
              <h3 className="text-xl font-bold mb-4 text-white">Execution Required</h3>
              <p className="text-gray-400 mb-4 leading-relaxed">
                This is a skill acquisition program completed in 14 days. Results depend on your execution.
              </p>
              <p className="text-gray-400 leading-relaxed">
                We do not guarantee automatic income. We provide structure, tools, and execution clarity.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* --- SECTION 8: EARN AS AN AFFILIATE --- */}
      <section className="py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gold/5 pointer-events-none"></div>
        <div className="max-w-4xl mx-auto relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/10 border border-gold/20 text-gold text-xs font-bold tracking-widest uppercase mb-6">
              <Star className="w-3 h-3 fill-current" /> Partner With Us
            </div>

            <h2 className="text-3xl sm:text-5xl font-display font-black mb-6 uppercase tracking-tight text-white">
              Get Paid While They Learn.<br className="hidden sm:block" />
              <span className="text-transparent bg-clip-text bg-linear-to-r from-gold to-yellow-200">Earn As An Affiliate.</span>
            </h2>

            <p className="text-lg text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed">
              Know other ambitious people trying to escape Naira-only income? Share the 14-Day AI Dollar Print and <span className="text-white font-bold">earn 40% commission (₦3,999)</span> for every successful enrollment you refer.
            </p>

            <div className="grid sm:grid-cols-3 gap-6 mb-12">
              {[
                { step: "1", title: "Apply", text: "Click the button below to message us on WhatsApp." },
                { step: "2", title: "Get Your Code", text: "We'll set you up with your unique affiliate tracking code." },
                { step: "3", title: "Get Paid", text: "Receive ₦3,999 straight to your bank account per sale." }
              ].map((item, i) => (
                <div key={i} className="bg-black/50 backdrop-blur-sm border border-white/10 p-6 rounded-2xl relative">
                  <div className="absolute -top-4 -left-4 w-10 h-10 rounded-full bg-gold text-dark font-display font-black flex items-center justify-center text-lg">{item.step}</div>
                  <h4 className="text-white font-bold mb-2 uppercase tracking-wide mt-2">{item.title}</h4>
                  <p className="text-gray-400 text-sm">{item.text}</p>
                </div>
              ))}
            </div>

            <a
              href="https://wa.me/2348158388724?text=Hi%20DollarForgeAI%2C%20I%20am%20interested%20in%20becoming%20an%20affiliate%20for%20the%2014-Day%20AI%20Dollar%20Print.%20Can%20you%20set%20me%20up%3F"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-transparent border-2 border-gold text-gold font-bold text-lg px-8 py-4 rounded-xl transition-all hover:bg-gold hover:text-dark uppercase tracking-wide group"
            >
              Apply To Be An Affiliate <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </a>
          </motion.div>
        </div>
      </section>

      {/* --- FINAL CTA SECTION --- */}
      <section className="py-24 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-linear-to-t from-gold/10 to-transparent pointer-events-none"></div>
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="max-w-3xl mx-auto text-center relative z-10"
        >
          <h2 className="text-4xl sm:text-6xl font-display font-black mb-6 text-gold uppercase tracking-tight">
            Decide Before The Timer Ends.
          </h2>

          <p className="text-xl text-gray-300 mb-4 font-medium">
            Some people will hesitate. Others will act.
          </p>
          <p className="text-lg text-gray-400 mb-12">
            When enrollment closes Friday 11:59PM, this price disappears.
          </p>

          <div className="flex justify-center gap-8 mb-12 items-end">
            <div className="text-center">
              <p className="text-gray-500 text-sm uppercase tracking-widest mb-1">Launch Price</p>
              <p className="text-4xl font-display font-bold text-white">₦9,999</p>
            </div>
            <div className="text-center opacity-50">
              <p className="text-gray-500 text-sm uppercase tracking-widest mb-1">Future Price</p>
              <p className="text-2xl font-display text-gray-500 line-through">₦25,000</p>
            </div>
          </div>

          <LeadForm onSubmit={handleFormSubmit} buttonText="GET ACCESS NOW" />
        </motion.div>
      </section>

      {/* --- STICKY MOBILE CTA --- */}
      <div className={`fixed bottom-0 left-0 w-full p-4 bg-dark/90 backdrop-blur-md border-t border-white/10 z-40 transition-transform duration-300 sm:hidden ${showStickyCTA ? 'translate-y-0' : 'translate-y-full'}`}>
        <button
          onClick={scrollToForm}
          className="relative overflow-hidden w-full bg-linear-to-r from-gold via-yellow-200 to-gold bg-[length:200%_auto] animate-gradient-x text-dark font-bold py-4 rounded-xl shadow-[0_0_15px_rgba(212,175,55,0.4)] uppercase tracking-wide text-sm group"
        >
          <span className="relative z-10 flex items-center justify-center gap-2">Get Access Now - ₦9,999 <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" /></span>
          <div className="absolute inset-0 w-1/2 h-full bg-linear-to-r from-transparent via-white/40 to-transparent -skew-x-12 animate-shine" />
        </button>
      </div>

      {/* --- POPUP MODAL --- */}
      {showPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-dark border border-gold/30 rounded-2xl p-8 max-w-md w-full text-center shadow-[0_0_40px_rgba(212,175,55,0.15)] animate-in fade-in zoom-in duration-300">
            <img
              src="/logo2.jpeg"
              alt="DollarForgeAI Logo"
              className="w-16 h-16 mx-auto mb-4 object-contain mix-blend-screen"
              referrerPolicy="no-referrer"
            />
            <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-6 h-6 text-green-400" />
            </div>
            <h3 className="text-2xl font-display font-bold text-white mb-4">Details Received!</h3>
            <p className="text-gray-300 mb-6 text-lg leading-relaxed">
              Check your email and WhatsApp now for the private purchase link.
              <br /><br />
              <span className="text-red-400 font-bold">Complete payment before the deadline.</span>
            </p>
            <button
              onClick={() => setShowPopup(false)}
              className="w-full bg-white/10 hover:bg-white/20 text-white font-bold py-3 rounded-xl transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* --- EXIT INTENT POPUP --- */}
      {showExitPopup && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
          <div className="bg-dark border-2 border-gold/50 rounded-2xl p-6 sm:p-8 max-w-lg w-full text-center shadow-[0_0_50px_rgba(212,175,55,0.2)] relative animate-in fade-in zoom-in duration-300">
            <button
              onClick={() => setShowExitPopup(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            >
              ✕
            </button>
            <img
              src="/logo2.jpeg"
              alt="DollarForgeAI Logo"
              className="w-24 h-24 mx-auto mb-4 object-contain mix-blend-screen"
              referrerPolicy="no-referrer"
            />
            <h3 className="text-3xl font-display font-black text-white mb-2 uppercase tracking-tight">Wait! Don't Miss Out.</h3>
            <p className="text-gold font-bold uppercase tracking-widest text-sm mb-4">The ₦9,999 Price Jumps Soon.</p>
            <p className="text-gray-300 mb-6 leading-relaxed">
              This is your last chance to secure the 14-Day AI Dollar Print before the timer hits zero and the price increases to ₦25,000.
            </p>
            <div className="bg-white/5 p-4 rounded-xl mb-6">
              <CountdownTimer targetDate={targetDate} />
            </div>
            <button
              onClick={() => {
                setShowExitPopup(false);
                scrollToForm();
              }}
              className="relative overflow-hidden w-full bg-linear-to-r from-gold via-yellow-200 to-gold bg-[length:200%_auto] animate-gradient-x text-dark font-bold text-lg py-4 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] shadow-[0_0_20px_rgba(212,175,55,0.4)] uppercase tracking-wide group"
            >
              <span className="relative z-10 flex items-center gap-2">I'm Ready To Execute <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></span>
              <div className="absolute inset-0 w-1/2 h-full bg-linear-to-r from-transparent via-white/40 to-transparent -skew-x-12 animate-shine" />
            </button>
            <button
              onClick={() => setShowExitPopup(false)}
              className="mt-4 text-sm text-gray-500 hover:text-gray-300 underline underline-offset-4"
            >
              No thanks, I'll pass on this opportunity.
            </button>
          </div>
        </div>
      )}

      {/* --- FOOTER --- */}
      <footer className="py-12 px-4 bg-black border-t border-white/10 text-center">
        <img
          src="/logo2.jpeg"
          alt="DollarForgeAI Logo"
          className="w-16 h-16 mx-auto mb-6 object-contain mix-blend-screen opacity-50"
          referrerPolicy="no-referrer"
        />
        <p className="text-gray-500 text-sm">© {new Date().getFullYear()} DollarForgeAI. All rights reserved.</p>
      </footer>

    </div>
  );
}
