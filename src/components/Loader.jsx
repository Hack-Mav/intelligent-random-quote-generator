import React from 'react';
import { motion } from 'framer-motion';

const Loader = React.memo(() => {
  return (
    <motion.div
      className="flex flex-col justify-center items-center py-20 sm:py-24 gap-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="status"
      aria-live="polite"
      aria-label="Loading quote"
    >
      <div className="relative w-20 h-20 sm:w-24 sm:h-24">
        <motion.div
          className="absolute inset-0 rounded-full border-2 border-violet-500/20"
          style={{ borderTopColor: 'rgba(167, 139, 250, 0.9)' }}
          animate={{ rotate: 360 }}
          transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
        />
        <motion.div
          className="absolute inset-3 rounded-full border-2 border-blue-500/20"
          style={{ borderBottomColor: 'rgba(96, 165, 250, 0.9)' }}
          animate={{ rotate: -360 }}
          transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
        />
      </div>
      <motion.p
        className="text-lg sm:text-xl text-slate-400 font-light tracking-wide"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        Curating inspiration…
      </motion.p>
    </motion.div>
  );
});

Loader.displayName = 'Loader';

export default Loader;
