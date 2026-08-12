import React, { forwardRef } from 'react';

const ShareImageCard = forwardRef(({ quote, author }, ref) => {
  return (
    <div
      ref={ref}
      className="fixed left-0 top-0 w-[1080px] h-[1080px] flex flex-col justify-center items-center p-24 text-center opacity-0 pointer-events-none"
      style={{
        background: 'radial-gradient(ellipse at 30% 20%, #1e1b4b 0%, #02040a 55%, #000000 100%)',
        fontFamily: "'Inter', system-ui, sans-serif"
      }}
      aria-hidden="true"
    >
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full opacity-40"
          style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.5) 0%, transparent 70%)', filter: 'blur(80px)' }}
        />
        <div
          className="absolute bottom-[-10%] right-[-10%] w-[55%] h-[55%] rounded-full opacity-30"
          style={{ background: 'radial-gradient(circle, rgba(37,99,235,0.5) 0%, transparent 70%)', filter: 'blur(80px)' }}
        />
      </div>

      <div className="relative z-10 max-w-[820px]">
        <p
          className="text-7xl leading-[1.15] font-serif mb-20 text-white"
          style={{ fontFamily: "'Playfair Display', serif" }}
        >
          “{quote}”
        </p>
        <p className="text-3xl text-slate-300 tracking-wide">— {author}</p>
      </div>

      <div className="absolute bottom-20 left-0 right-0 text-center">
        <p className="text-xl text-slate-500 tracking-widest uppercase">Intelligent Quote Generator</p>
      </div>
    </div>
  );
});

ShareImageCard.displayName = 'ShareImageCard';

export default ShareImageCard;
