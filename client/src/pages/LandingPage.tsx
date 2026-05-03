import React, { useEffect, useState, useRef, MouseEvent } from 'react';
import { motion, useScroll, useTransform, useMotionTemplate, useMotionValue, useInView } from 'framer-motion';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { themes } from '../themes/registry';
import Navbar from '../components/Navbar';
import { 
  Sparkles, Globe, Smartphone, Shield, ArrowRight, Play, 
  Monitor, Zap, Twitch, Youtube, MessageSquare, 
  Gamepad2, Star, Quote, CheckCircle2
} from 'lucide-react';
import { User } from '../lib/types';

interface Layout {
  id: string;
  name: string;
  thumbnail_url: string;
  description: string;
}

const LANDING_PAGE_THUMBNAIL = "https://q3gf0z7zau.ufs.sh/f/z2xlL3eNwBTSWGUJOLjZMLBYjFxsu12v0Pl8COhgQUqIrkic";

const SpotlightCard = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  function handleMouseMove({ currentTarget, clientX, clientY }: MouseEvent) {
    const { left, top } = currentTarget.getBoundingClientRect();
    mouseX.set(clientX - left);
    mouseY.set(clientY - top);
  }

  return (
    <div
      className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/40 transition-all hover:border-white/20 ${className}`}
      onMouseMove={handleMouseMove}
    >
      <motion.div
        className="pointer-events-none absolute -inset-px rounded-3xl opacity-0 transition duration-300 group-hover:opacity-100 z-0"
        style={{
          background: useMotionTemplate`
            radial-gradient(
              650px circle at ${mouseX}px ${mouseY}px,
              rgba(255,255,255,0.06),
              transparent 80%
            )
          `,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};

const StatCounter = ({ value, label, suffix = "" }: { value: number, label: string, suffix?: string }) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  
  return (
    <div ref={ref} className="flex flex-col items-center justify-center p-6 text-center">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-500 mb-2"
      >
        {isInView ? <Counter from={0} to={value} /> : "0"}{suffix}
      </motion.div>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
        className="text-gray-400 font-medium tracking-wide uppercase text-sm"
      >
        {label}
      </motion.div>
    </div>
  );
};

const Counter = ({ from, to }: { from: number, to: number }) => {
  const [count, setCount] = useState(from);
  useEffect(() => {
    let startTime: number;
    const duration = 2000;
    const animate = (time: number) => {
      if (!startTime) startTime = time;
      const progress = Math.min((time - startTime) / duration, 1);
      const ease = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      setCount(Math.floor(ease * (to - from) + from));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [from, to]);
  return <>{count.toLocaleString()}</>;
};

const LandingPage: React.FC<{ onLoginClick: () => void; user?: User | null }> = ({ onLoginClick, user }) => {
  const [layouts, setLayouts] = useState<Layout[]>([]);
  const scrollRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: scrollRef });
  const yResult = useTransform(scrollYProgress, [0, 1], [0, 150]);
  
  // Parallax background
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const xBg = useTransform(mouseX, [0, window.innerWidth], [-20, 20]);
  const yBg = useTransform(mouseY, [0, window.innerHeight], [-20, 20]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.add('dark');
    
    const handleGlobalMouseMove = (e: globalThis.MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener('mousemove', handleGlobalMouseMove);
    return () => window.removeEventListener('mousemove', handleGlobalMouseMove);
  }, [mouseX, mouseY]);

  useEffect(() => {
    api.getLayouts().then((data) => {
      const merged = data.map((layout: any) => {
        const localTheme = Object.values(themes).find((t: any) => t.id === layout.id);
        return {
          ...layout,
          thumbnail_url: localTheme?.thumbnail || layout.thumbnail_url
        };
      });
      setLayouts(merged);
    }).catch(console.error);
  }, []);

  const headline = "Your Stream. Upgraded. Instantly.";
  const headlineWords = headline.split(" ");

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-blue-500 selection:text-white overflow-x-hidden" ref={scrollRef}>
      <Navbar currentPage="home" onLoginClick={onLoginClick} user={user} />

      {/* HERO SECTION */}
      <section className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 overflow-hidden pt-32 pb-20">
        {/* Animated Background Mesh */}
        <motion.div 
          className="absolute inset-0 z-0 opacity-100 pointer-events-none"
          style={{ x: xBg, y: yBg }}
        >
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[150px] animate-pulse-slow" />
          <div className="absolute bottom-[20%] right-[-10%] w-[40%] h-[40%] bg-purple-600/20 rounded-full blur-[150px] animate-pulse-slow delay-1000" />
          <div className="absolute top-[40%] left-[40%] w-[30%] h-[30%] bg-cyan-500/10 rounded-full blur-[120px] animate-pulse-slow delay-500" />
        </motion.div>

        <div className="relative z-10 max-w-5xl mx-auto mt-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="mb-8 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 backdrop-blur-md shadow-2xl"
          >
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            <span className="text-xs font-semibold tracking-wide uppercase text-gray-300">v3.0 is live: Experience real-time control</span>
          </motion.div>

          <h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-[1] mb-6 text-white flex flex-wrap justify-center gap-x-4">
            {headlineWords.map((word, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 40, filter: "blur(10px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                transition={{ duration: 0.8, delay: i * 0.1, ease: "easeOut" }}
                className={i === 2 || i === 3 ? "text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500" : ""}
              >
                {word}
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            className="text-xl md:text-2xl text-gray-400 max-w-3xl mx-auto mb-10 leading-relaxed font-light"
          >
            The ultimate command center for your broadcast. Customize premium themes in real-time, control everything from the cloud, and captivate your audience without dropping a single frame.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease: "easeOut" }}
            className="flex flex-col sm:flex-row items-center justify-center gap-6"
          >
            <button
              onClick={onLoginClick}
              className="group relative px-8 py-4 bg-white text-black font-bold text-lg rounded-2xl transition-all shadow-[0_0_40px_-10px_rgba(255,255,255,0.4)] hover:shadow-[0_0_60px_-10px_rgba(255,255,255,0.6)] hover:scale-105 flex items-center gap-3 overflow-hidden"
            >
              <span className="relative z-10 flex items-center gap-2">Get Started Now <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" /></span>
              <div className="absolute inset-0 bg-gradient-to-r from-white via-blue-100 to-white opacity-0 group-hover:opacity-100 transition-opacity z-0"></div>
            </button>
            <button
              onClick={onLoginClick}
              className="px-8 py-4 bg-white/5 border border-white/10 text-white font-bold text-lg rounded-2xl hover:bg-white/10 backdrop-blur-md transition-all flex items-center gap-3 hover:scale-105 group"
            >
              <div className="bg-white/20 p-1.5 rounded-full group-hover:bg-white/30 transition-colors">
                <Play className="w-4 h-4 fill-white" />
              </div>
              See it in action
            </button>
          </motion.div>
        </div>

        {/* Floating Icons */}
        <motion.div 
          animate={{ y: [0, -20, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute hidden lg:flex items-center justify-center w-16 h-16 rounded-2xl bg-[#9146FF]/20 border border-[#9146FF]/40 backdrop-blur-md top-1/4 left-[10%] shadow-[0_0_30px_rgba(145,70,255,0.3)]"
        >
          <Twitch className="w-8 h-8 text-[#9146FF]" />
        </motion.div>
        
        <motion.div 
          animate={{ y: [0, 20, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute hidden lg:flex items-center justify-center w-16 h-16 rounded-2xl bg-[#FF0000]/20 border border-[#FF0000]/40 backdrop-blur-md top-1/3 right-[10%] shadow-[0_0_30px_rgba(255,0,0,0.3)]"
        >
          <Youtube className="w-8 h-8 text-[#FF0000]" />
        </motion.div>
        
        <motion.div 
          animate={{ y: [0, -15, 0], rotate: [0, 5, -5, 0] }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 2 }}
          className="absolute hidden lg:flex items-center justify-center w-14 h-14 rounded-2xl bg-blue-500/20 border border-blue-500/40 backdrop-blur-md bottom-1/4 left-[15%] shadow-[0_0_30px_rgba(59,130,246,0.3)]"
        >
          <MessageSquare className="w-7 h-7 text-blue-400" />
        </motion.div>

        {/* Static Image Preview with 3D effect */}
        <motion.div
          style={{ y: yResult, rotateX: 10 }}
          initial={{ opacity: 0, y: 100, scale: 0.9 }}
          animate={{ opacity: 1, y: 50, scale: 1 }}
          transition={{ duration: 1, delay: 0.6, ease: "easeOut" }}
          className="mt-24 relative w-full max-w-6xl aspect-[16/9] rounded-3xl border border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.8)] overflow-hidden hidden md:block group"
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10 pointer-events-none"></div>
          <img src={LANDING_PAGE_THUMBNAIL} alt="Theme Preview" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
        </motion.div>
      </section>

      {/* MARQUEE SECTION */}
      <section className="py-10 border-y border-white/5 bg-zinc-950/80 overflow-hidden relative">
        <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-transparent to-[#050505] z-10 pointer-events-none"></div>
        <p className="text-center text-gray-500 text-sm font-semibold uppercase tracking-widest mb-6">Trusted by creators on</p>
        <div className="flex w-[200%] animate-marquee">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex justify-around w-1/2 items-center text-gray-400">
              <span className="flex items-center gap-2 text-xl font-bold"><Twitch className="w-8 h-8" /> Twitch</span>
              <span className="flex items-center gap-2 text-xl font-bold"><Youtube className="w-8 h-8" /> YouTube</span>
              <span className="flex items-center gap-2 text-xl font-bold"><Gamepad2 className="w-8 h-8" /> Kick</span>
              <span className="flex items-center gap-2 text-xl font-bold text-gray-300">OBS</span>
              <span className="flex items-center gap-2 text-xl font-bold text-gray-300">Streamlabs</span>
            </div>
          ))}
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="py-20 px-6 bg-black relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent"></div>
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-white/10">
          <StatCounter value={100} suffix="+" label="Active Customers" />
          <StatCounter value={99} suffix=".9%" label="Cloud Uptime" />
          <StatCounter value={1} suffix="ms" label="Performance Impact" />
        </div>
      </section>

      {/* FEATURE BENTO GRID */}
      <section className="py-32 px-6 bg-zinc-950/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black mb-6 text-white tracking-tight">Built for Broadcasting Elite</h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">Everything you need to look like a pro, engineered to perfection.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 grid-rows-2 h-auto md:h-[600px]">
            {/* Main Feature */}
            <SpotlightCard className="md:col-span-2 md:row-span-2 p-8 flex flex-col justify-end group">
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-10"></div>
              <div className="absolute inset-0 bg-[url('https://q3gf0z7zau.ufs.sh/f/z2xlL3eNwBTSXAtPebOPZKbk5ucsAVT6NRajfCeXUlEipo2S')] bg-cover bg-center opacity-30 group-hover:scale-105 group-hover:opacity-40 transition-all duration-700"></div>

              <div className="relative z-20">
                <div className="bg-blue-600/20 border border-blue-500/30 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 text-blue-400 backdrop-blur-md group-hover:scale-110 transition-transform">
                  <Globe className="w-8 h-8" />
                </div>
                <h3 className="text-4xl font-bold mb-4 text-white">Cloud-Based Command</h3>
                <p className="text-lg text-gray-300 max-w-lg">Update your stream overlay from any device, anywhere in the world. Changes reflect instantly on your live broadcast without restarting OBS.</p>
              </div>
            </SpotlightCard>

            {/* Secondary Feature 1 */}
            <SpotlightCard className="p-8 flex flex-col justify-between group">
              <div className="w-12 h-12 bg-purple-500/20 border border-purple-500/30 rounded-xl flex items-center justify-center text-purple-400 group-hover:scale-110 group-hover:rotate-6 transition-transform">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-3 text-white">Zero Performance Hit</h3>
                <p className="text-gray-400">Our overlays are hyper-optimized web sources. Save your CPU/GPU for the game.</p>
              </div>
            </SpotlightCard>

            {/* Secondary Feature 2 */}
            <SpotlightCard className="p-8 flex flex-col justify-between group">
              <div className="w-12 h-12 bg-pink-500/20 border border-pink-500/30 rounded-xl flex items-center justify-center text-pink-400 group-hover:scale-110 group-hover:-rotate-6 transition-transform">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-2xl font-bold mb-3 text-white">Secure & Reliable</h3>
                <p className="text-gray-400">Enterprise-grade infrastructure ensures your stream looks perfect, every single time.</p>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* THEME SHOWCASE */}
      <section className="py-32 px-6 relative overflow-hidden bg-black">
        <div className="absolute top-0 right-0 w-1/2 h-[500px] bg-blue-900/10 rounded-full blur-[150px] pointer-events-none"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div>
              <h2 className="text-4xl md:text-5xl font-black mb-4 text-white">Premium Library</h2>
              <p className="text-xl text-gray-400">World-class designs, ready in one click.</p>
            </div>
            <button onClick={onLoginClick} className="px-6 py-3 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl text-white font-semibold transition-colors flex items-center gap-2">
              Browse All <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {layouts.map((layout, i) => (
              <motion.div
                key={layout.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: i * 0.1, ease: "easeOut" }}
                viewport={{ once: true, margin: "-50px" }}
                className="group relative aspect-video bg-zinc-900 rounded-3xl overflow-hidden border border-white/5 hover:border-blue-500/30 transition-all hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(59,130,246,0.15)]"
              >
                {/* Image */}
                <img
                  src={layout.thumbnail_url}
                  alt={layout.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />

                {/* Overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity"></div>
                
                {/* Play Button Hover */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20">
                  <div className="w-16 h-16 bg-white/10 backdrop-blur-md border border-white/20 rounded-full flex items-center justify-center transform scale-75 group-hover:scale-100 transition-transform duration-300">
                    <Play className="w-6 h-6 text-white fill-white ml-1" />
                  </div>
                </div>

                {/* Content */}
                <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-2 group-hover:translate-y-0 transition-transform duration-300 z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-blue-500/20 text-blue-400 border border-blue-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Pro</span>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Esports Ready</span>
                  </div>
                  <h3 className="text-2xl font-bold text-white">{layout.name}</h3>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-32 px-6 bg-zinc-950">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black mb-6 text-white">Loved by Creators</h2>
            <p className="text-xl text-gray-400">Join the elite club of professional streamers.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: "Alex G.", role: "Pro Gamer", content: "Switched to StreamTheme and never looked back. The real-time editing while live is an absolute game-changer for my channel." },
              { name: "Sarah V.", role: "Variety Streamer", content: "Zero performance hit on my PC. My stream looks incredibly professional and I didn't have to learn any complex software." },
              { name: "Marcus T.", role: "Esports Caster", content: "The cloud control means my mods can update the scores on the overlay without me alt-tabbing out of the game." }
            ].map((review, i) => (
              <SpotlightCard key={i} className="p-8">
                <Quote className="w-10 h-10 text-white/10 mb-6" />
                <div className="flex gap-1 mb-6 text-yellow-500">
                  <Star className="w-5 h-5 fill-yellow-500" />
                  <Star className="w-5 h-5 fill-yellow-500" />
                  <Star className="w-5 h-5 fill-yellow-500" />
                  <Star className="w-5 h-5 fill-yellow-500" />
                  <Star className="w-5 h-5 fill-yellow-500" />
                </div>
                <p className="text-lg text-gray-300 mb-8 italic">"{review.content}"</p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center font-bold text-lg">
                    {review.name[0]}
                  </div>
                  <div>
                    <div className="font-bold text-white">{review.name}</div>
                    <div className="text-sm text-gray-500">{review.role}</div>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-32 px-6 text-center relative">
        <div className="max-w-5xl mx-auto bg-gradient-to-r from-blue-900/40 via-purple-900/40 to-pink-900/40 border border-white/10 rounded-[3rem] p-12 md:p-24 relative overflow-hidden">
          {/* Decor */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/20 rounded-full blur-[120px]"></div>
          
          <div className="absolute inset-0 bg-[url('https://q3gf0z7zau.ufs.sh/f/z2xlL3eNwBTSWGUJOLjZMLBYjFxsu12v0Pl8COhgQUqIrkic')] bg-cover bg-center opacity-5 mix-blend-overlay"></div>

          <div className="relative z-10">
            <h2 className="text-5xl md:text-7xl font-black mb-8 text-white tracking-tight">Ready to level up?</h2>
            <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-2xl mx-auto font-light">Join the new era of broadcasting. Stop fighting with complex software and start streaming like a pro.</p>
            <button
              onClick={onLoginClick}
              className="group px-10 py-5 bg-white text-black font-bold text-xl rounded-2xl transition-all shadow-[0_0_50px_rgba(255,255,255,0.3)] hover:shadow-[0_0_80px_rgba(255,255,255,0.5)] hover:scale-105 flex items-center gap-3 mx-auto"
            >
              Start Your Free Trial <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
            </button>
            <p className="mt-6 text-sm text-gray-400 flex items-center justify-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-400" /> No credit card required. Cancel anytime.
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="py-16 px-6 border-t border-white/5 bg-black">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-12">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <Sparkles className="w-5 h-5 text-white fill-white" />
              </div>
              <span className="font-bold text-2xl tracking-tight text-white">StreamTheme</span>
            </div>
            <div className="flex flex-wrap justify-center gap-8">
              <Link to="/support" className="text-gray-400 hover:text-white transition-colors font-medium">Support</Link>
              <Link to="/privacy" className="text-gray-400 hover:text-white transition-colors font-medium">Privacy</Link>
              <Link to="/terms" className="text-gray-400 hover:text-white transition-colors font-medium">Terms</Link>
              <a href="#" className="text-gray-400 hover:text-white transition-colors font-medium">Twitter</a>
            </div>
          </div>
          <div className="text-center text-gray-600 text-sm border-t border-white/5 pt-8">
            &copy; {new Date().getFullYear()} StreamTheme Master. Designed for Creators.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;