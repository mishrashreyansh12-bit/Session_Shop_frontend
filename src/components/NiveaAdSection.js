import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';

/* ─────────────────────────────────────────────
   Floating particle helper
───────────────────────────────────────────── */
const Particle = ({ emoji, style, delay, duration }) => (
  <motion.div
    className="absolute pointer-events-none select-none text-2xl"
    style={style}
    initial={{ opacity: 0, scale: 0, y: 0 }}
    animate={{
      opacity: [0, 0.9, 0.9, 0],
      scale:   [0, 1.2, 1, 0.6],
      y:       [0, -60, -120, -200],
      x:       [0, Math.random() * 40 - 20, Math.random() * 60 - 30],
      rotate:  [0, 15, -10, 5],
    }}
    transition={{ duration, delay, repeat: Infinity, repeatDelay: 1.5, ease: 'easeOut' }}
  >
    {emoji}
  </motion.div>
);

/* ─────────────────────────────────────────────
   Main component
───────────────────────────────────────────── */
const NiveaAdSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, margin: '-100px' });
  const [phase, setPhase] = useState(0);
  // 0 = ingredients floating  1 = mixing  2 = reveal

  useEffect(() => {
    if (!isInView) { setPhase(0); return; }
    const t1 = setTimeout(() => setPhase(1), 1800);
    const t2 = setTimeout(() => setPhase(2), 3600);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [isInView]);

  const particles = [
    { emoji: '🌿', style: { left: '8%',  top: '30%' }, delay: 0,    duration: 3.5 },
    { emoji: '🌿', style: { left: '15%', top: '55%' }, delay: 0.4,  duration: 4   },
    { emoji: '🌱', style: { left: '5%',  top: '65%' }, delay: 0.8,  duration: 3.8 },
    { emoji: '💧', style: { right: '10%',top: '25%' }, delay: 0.2,  duration: 3.2 },
    { emoji: '💧', style: { right: '18%',top: '50%' }, delay: 0.6,  duration: 4.2 },
    { emoji: '🫧', style: { right: '6%', top: '70%' }, delay: 1.0,  duration: 3.6 },
    { emoji: '✨', style: { left: '30%', top: '20%' }, delay: 0.3,  duration: 2.8 },
    { emoji: '✨', style: { right:'28%', top: '18%' }, delay: 0.9,  duration: 3.0 },
    { emoji: '🌸', style: { left: '22%', top: '75%' }, delay: 1.2,  duration: 4.5 },
    { emoji: '🌸', style: { right:'22%', top: '72%' }, delay: 0.5,  duration: 4.0 },
  ];

  return (
    <section
      ref={ref}
      className="relative overflow-hidden py-0"
      style={{ background: 'linear-gradient(135deg, #0D0B08 0%, #1A1410 40%, #0A0806 100%)' }}
    >
      {/* ── Background orbs ── */}
      <motion.div
        animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.55, 0.3] }}
        transition={{ duration: 8, repeat: Infinity }}
        className="absolute w-[600px] h-[600px] -left-40 top-0 rounded-full blur-[120px] pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(144,238,144,0.25) 0%, transparent 70%)' }}
      />
      <motion.div
        animate={{ scale: [1, 1.3, 1], opacity: [0.2, 0.45, 0.2] }}
        transition={{ duration: 11, repeat: Infinity, delay: 4 }}
        className="absolute w-[500px] h-[500px] right-0 bottom-0 rounded-full blur-[100px] pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(173,216,230,0.3) 0%, transparent 70%)' }}
      />
      <motion.div
        animate={{ scale: [1, 1.5, 1], opacity: [0.15, 0.35, 0.15] }}
        transition={{ duration: 14, repeat: Infinity, delay: 7 }}
        className="absolute w-[400px] h-[400px] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[80px] pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(201,168,76,0.2) 0%, transparent 70%)' }}
      />

      {/* ── Gold grid ── */}
      <div className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(201,168,76,1) 1px,transparent 1px),linear-gradient(90deg,rgba(201,168,76,1) 1px,transparent 1px)',
          backgroundSize: '70px 70px',
        }}
      />

      {/* ── Main content ── */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 lg:px-16 py-28 lg:py-36">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

          {/* ── LEFT: Text ── */}
          <motion.div
            initial={{ opacity: 0, x: -60 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            {/* Badge */}
            <div className="inline-flex items-center gap-3 rounded-full border border-[rgba(144,238,144,0.3)] bg-[rgba(144,238,144,0.08)] px-5 py-2.5 backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-[11px] font-black uppercase tracking-[0.28em] text-green-400">
                ✦ Featured Product
              </span>
            </div>

            {/* Brand */}
            <div>
              <motion.p
                initial={{ opacity: 0, y: 10 }} animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.2 }}
                className="text-[13px] font-black uppercase tracking-[0.4em] text-[#C9A84C] mb-3"
              >
                Nivea
              </motion.p>
              <motion.h2
                initial={{ opacity: 0, y: 30 }} animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.3, duration: 0.9 }}
                className="text-5xl md:text-6xl lg:text-7xl font-black text-white leading-[0.9] tracking-tight"
              >
                Soft Care<br />
                <span style={{
                  background: 'linear-gradient(135deg, #90EE90 0%, #fff 40%, #ADD8E6 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}>
                  For Every<br />Season
                </span>
              </motion.h2>
            </div>

            {/* Gold line */}
            <motion.div
              initial={{ scaleX: 0 }} animate={isInView ? { scaleX: 1 } : {}}
              transition={{ delay: 0.5, duration: 1 }}
              className="w-24 h-px origin-left"
              style={{ background: 'linear-gradient(90deg, #C9A84C, transparent)' }}
            />

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }} animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.55 }}
              className="text-lg text-white/50 leading-relaxed font-light max-w-md"
            >
              Natural hydration powered by Aloe Vera and Milk extracts. Lightweight formula that melts into skin — leaving it soft, smooth, and deeply nourished.
            </motion.p>

            {/* Ingredient pills */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.65 }}
              className="flex flex-wrap gap-3"
            >
              {[
                { icon: '🌿', label: 'Aloe Vera', color: 'rgba(144,238,144,0.15)', border: 'rgba(144,238,144,0.3)', text: '#90EE90' },
                { icon: '🥛', label: 'Milk Extracts', color: 'rgba(255,255,255,0.08)', border: 'rgba(255,255,255,0.2)', text: '#fff' },
                { icon: '💧', label: 'Deep Hydration', color: 'rgba(173,216,230,0.12)', border: 'rgba(173,216,230,0.3)', text: '#ADD8E6' },
                { icon: '✨', label: 'Dermatologist Tested', color: 'rgba(201,168,76,0.1)', border: 'rgba(201,168,76,0.3)', text: '#C9A84C' },
              ].map((item) => (
                <span
                  key={item.label}
                  className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.15em] backdrop-blur-sm"
                  style={{ background: item.color, border: `1px solid ${item.border}`, color: item.text }}
                >
                  {item.icon} {item.label}
                </span>
              ))}
            </motion.div>

            {/* CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 0.75 }}
              className="flex flex-wrap gap-4 pt-2"
            >
              <motion.button
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="px-8 py-4 rounded-full font-black text-[11px] uppercase tracking-[0.2em] text-black shadow-xl shadow-[rgba(144,238,144,0.3)] transition-all"
                style={{ background: 'linear-gradient(135deg, #90EE90, #3CB371)' }}
              >
                Shop Now
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="px-8 py-4 rounded-full font-black text-[11px] uppercase tracking-[0.2em] text-white border border-white/20 hover:bg-white/10 transition-all"
              >
                Learn More
              </motion.button>
            </motion.div>
          </motion.div>

          {/* ── RIGHT: 3D Product Visual ── */}
          <motion.div
            initial={{ opacity: 0, x: 60 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 1, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative flex items-center justify-center min-h-[500px]"
          >
            {/* Floating particles */}
            {isInView && particles.map((p, i) => (
              <Particle key={i} {...p} />
            ))}

            {/* Glow halo behind jar */}
            <motion.div
              animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.7, 0.4] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute w-80 h-80 rounded-full blur-[60px] pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(144,238,144,0.35) 0%, rgba(173,216,230,0.2) 50%, transparent 70%)' }}
            />

            {/* ── VIDEO slot (drop your mp4 here) ── */}
            <div className="relative z-10 w-72 h-72 md:w-96 md:h-96">
              {/* If you have a video, replace this div with:
                  <video autoPlay loop muted playsInline className="w-full h-full object-cover rounded-full">
                    <source src="/videos/nivea.mp4" type="video/mp4" />
                  </video>
              */}

              {/* CSS 3D Jar — shown until video is added */}
              <motion.div
                animate={{ y: [0, -18, 0], rotateY: [0, 8, 0, -8, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                className="w-full h-full relative"
                style={{ perspective: '800px', transformStyle: 'preserve-3d' }}
              >
                {/* Jar body */}
                <div className="absolute inset-0 rounded-full overflow-hidden"
                  style={{
                    background: 'linear-gradient(135deg, #1a3a5c 0%, #0d2137 30%, #1a3a5c 60%, #0a1a2e 100%)',
                    boxShadow: '0 30px 80px rgba(0,0,0,0.6), 0 0 60px rgba(144,238,144,0.2), inset 0 2px 0 rgba(255,255,255,0.15), inset -4px -4px 20px rgba(0,0,0,0.4)',
                    border: '2px solid rgba(255,255,255,0.12)',
                  }}
                >
                  {/* Nivea blue gradient */}
                  <div className="absolute inset-0 rounded-full"
                    style={{ background: 'radial-gradient(ellipse at 35% 30%, rgba(255,255,255,0.18) 0%, transparent 60%)' }}
                  />

                  {/* Center label area */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
                    <motion.div
                      animate={{ opacity: [0.7, 1, 0.7] }}
                      transition={{ duration: 3, repeat: Infinity }}
                    >
                      <div className="w-28 h-28 md:w-36 md:h-36 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex flex-col items-center justify-center shadow-inner">
                        <p className="text-white font-black text-2xl md:text-3xl tracking-widest">NIVEA</p>
                        <div className="w-16 h-px bg-white/40 my-1.5" />
                        <p className="text-white/70 text-[9px] font-bold uppercase tracking-[0.25em]">Daily Soft</p>
                        <p className="text-green-300 text-[8px] font-bold uppercase tracking-[0.2em] mt-0.5">Aloe Vera</p>
                      </div>
                    </motion.div>
                  </div>

                  {/* Shine streak */}
                  <motion.div
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
                    className="absolute top-0 left-0 w-1/3 h-full"
                    style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)', transform: 'skewX(-20deg)' }}
                  />
                </div>

                {/* Lid */}
                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -top-6 left-1/2 -translate-x-1/2 w-3/4 h-12 rounded-full"
                  style={{
                    background: 'linear-gradient(135deg, #1a3a5c, #0d2137)',
                    boxShadow: '0 -4px 20px rgba(0,0,0,0.4), inset 0 2px 0 rgba(255,255,255,0.15)',
                    border: '2px solid rgba(255,255,255,0.1)',
                  }}
                />

                {/* Shadow */}
                <motion.div
                  animate={{ scaleX: [1, 0.85, 1], opacity: [0.4, 0.25, 0.4] }}
                  transition={{ duration: 6, repeat: Infinity }}
                  className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-3/4 h-6 rounded-full blur-xl"
                  style={{ background: 'rgba(0,0,0,0.5)' }}
                />
              </motion.div>
            </div>

            {/* ── Floating info cards ── */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute top-8 -left-4 md:left-0 rounded-2xl border border-[rgba(144,238,144,0.25)] px-4 py-3 backdrop-blur-md"
              style={{ background: 'rgba(144,238,144,0.08)' }}
            >
              <p className="text-green-300 text-xs font-black uppercase tracking-widest">🌿 Aloe Vera</p>
              <p className="text-white/50 text-[10px] mt-0.5">Natural Hydration</p>
            </motion.div>

            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="absolute bottom-12 -right-4 md:right-0 rounded-2xl border border-[rgba(173,216,230,0.25)] px-4 py-3 backdrop-blur-md"
              style={{ background: 'rgba(173,216,230,0.08)' }}
            >
              <p className="text-blue-200 text-xs font-black uppercase tracking-widest">🥛 Milk Extracts</p>
              <p className="text-white/50 text-[10px] mt-0.5">Soft & Smooth</p>
            </motion.div>

            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
              className="absolute bottom-4 left-4 md:left-8 rounded-2xl border border-[rgba(201,168,76,0.3)] px-4 py-3 backdrop-blur-md"
              style={{ background: 'rgba(201,168,76,0.08)' }}
            >
              <div className="flex items-center gap-2">
                <span className="text-xl">⭐</span>
                <div>
                  <p className="text-white font-black text-sm">4.8 / 5</p>
                  <p className="text-white/40 text-[10px]">50K+ reviews</p>
                </div>
              </div>
            </motion.div>

            {/* Phase indicator — mixing animation */}
            <AnimatePresence>
              {phase === 1 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                >
                  {[...Array(8)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute w-3 h-3 rounded-full"
                      style={{
                        background: i % 2 === 0 ? '#90EE90' : '#ADD8E6',
                        left: '50%', top: '50%',
                      }}
                      animate={{
                        x: Math.cos((i / 8) * Math.PI * 2) * 80,
                        y: Math.sin((i / 8) * Math.PI * 2) * 80,
                        opacity: [0, 1, 0],
                        scale: [0, 1.5, 0],
                      }}
                      transition={{ duration: 1.5, delay: i * 0.1, repeat: 1 }}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* ── Bottom stats bar ── */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.9, duration: 0.8 }}
          className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {[
            { icon: '🌿', value: '100%', label: 'Natural Aloe Vera', color: '#90EE90' },
            { icon: '🥛', value: '0%', label: 'Parabens Free', color: '#ADD8E6' },
            { icon: '🔬', value: 'Derm', label: 'Tested & Approved', color: '#C9A84C' },
            { icon: '💚', value: '48h', label: 'Lasting Hydration', color: '#90EE90' },
          ].map((s, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -6, scale: 1.02 }}
              className="rounded-2xl border border-white/8 p-5 text-center backdrop-blur-sm transition-all duration-300"
              style={{ background: 'rgba(255,255,255,0.04)' }}
            >
              <p className="text-3xl mb-2">{s.icon}</p>
              <p className="text-2xl font-black" style={{ color: s.color }}>{s.value}</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-white/35 mt-1">{s.label}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};

export default NiveaAdSection;
