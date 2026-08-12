import React from 'react';
import { motion } from 'framer-motion';

const orbs = [
  { color: 'rgba(124, 58, 237, 0.22)', size: '45vw', top: '-10%', left: '-10%', duration: 24 },
  { color: 'rgba(37, 99, 235, 0.18)', size: '55vw', top: '35%', right: '-15%', duration: 28 },
  { color: 'rgba(99, 102, 241, 0.12)', size: '35vw', bottom: '-5%', left: '25%', duration: 32 },
  { color: 'rgba(14, 165, 233, 0.1)', size: '28vw', top: '15%', left: '60%', duration: 26 }
];

const AmbientBackground = React.memo(() => {
  return (
    <div
      className="fixed inset-0 overflow-hidden z-0"
      aria-hidden="true"
      style={{ background: 'radial-gradient(ellipse at 50% 10%, #0f172a 0%, #02040a 60%, #000000 100%)' }}
    >
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wMykiLz48L3N2Zz4=')] opacity-40" />
      {orbs.map((orb, index) => (
        <motion.div
          key={index}
          className="ambient-orb"
          style={{
            background: orb.color,
            width: orb.size,
            height: orb.size,
            top: orb.top,
            left: orb.left,
            right: orb.right,
            bottom: orb.bottom,
            filter: 'blur(120px)'
          }}
          animate={{
            x: ['0%', '8%', '-6%', '0%'],
            y: ['0%', '-10%', '5%', '0%'],
            scale: [1, 1.15, 0.95, 1]
          }}
          transition={{
            duration: orb.duration,
            repeat: Infinity,
            ease: 'easeInOut',
            repeatType: 'reverse'
          }}
        />
      ))}
    </div>
  );
});

AmbientBackground.displayName = 'AmbientBackground';

export default AmbientBackground;
