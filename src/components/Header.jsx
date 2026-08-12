import React from 'react';
import { motion } from 'framer-motion';

const Header = React.memo(() => {
  return (
    <motion.header
      className="text-center mb-8 sm:mb-10 lg:mb-14"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      role="banner"
    >
      <div className="mt-8 sm:mt-10">
        <motion.h1
          className="text-3xl sm:text-4xl md:text-5xl font-display font-bold gradient-text tracking-tight"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.7 }}
          id="main-title"
        >
          Intelligent Quotes
        </motion.h1>
        <motion.p
          className="mt-3 text-base sm:text-lg text-slate-400 max-w-[560px] mx-auto font-light"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25, duration: 0.7 }}
        >
          Curated wisdom, interpreted and ready to share.
        </motion.p>
      </div>
    </motion.header>
  );
});

Header.displayName = 'Header';

export default Header;
