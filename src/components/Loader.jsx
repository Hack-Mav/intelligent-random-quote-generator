import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const Loader = React.memo(() => {
  const { theme } = useTheme();

  const emojiAnimations = useMemo(() => ['💭', '🌟', '✨'].map((emoji, index) => ({
    key: index,
    emoji,
    animationProps: {
      animate: { 
        y: [0, -15, 0],
        opacity: [0.5, 1, 0.5]
      },
      transition: {
        duration: 1.5,
        repeat: Infinity,
        delay: index * 0.2,
        ease: "easeInOut"
      }
    }
  })), []);

  return (
    <motion.div 
      className="flex flex-col justify-center items-center py-16 sm:py-20 gap-6 sm:gap-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="status"
      aria-live="polite"
      aria-label="Loading quote"
    >
      <motion.div
        className="relative"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5, type: "spring" }}
        aria-hidden="true"
      >
        {/* Outer ring */}
        <motion.div
          className={`w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 border-4 ${theme.name === 'glassmorphism' ? 'border-white/40' : theme.name === 'gradient' ? 'border-accent-400' : theme.name === 'dark' ? 'border-accent-500' : 'border-primary-500'} border-t-transparent rounded-full`}
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
        />
        {/* Middle ring */}
        <motion.div
          className={`absolute top-2 left-2 w-12 h-12 sm:top-2.5 sm:left-2.5 sm:w-14 sm:h-14 md:top-3.5 md:left-3.5 md:w-17 md:h-17 lg:top-4 lg:left-4 lg:w-20 lg:h-20 border-4 ${theme.name === 'glassmorphism' ? 'border-white/30' : theme.name === 'gradient' ? 'border-primary-400' : theme.name === 'dark' ? 'border-primary-500' : 'border-accent-500'} border-t-transparent rounded-full`}
          animate={{ rotate: -360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
        {/* Inner ring */}
        <motion.div
          className={`absolute top-4 left-4 w-8 h-8 sm:top-5 sm:left-5 sm:w-10 sm:h-10 md:top-7 md:left-7 md:w-10 md:h-10 lg:top-8 lg:left-8 lg:w-12 lg:h-12 border-4 ${theme.name === 'glassmorphism' ? 'border-white/20' : theme.name === 'gradient' ? 'border-secondary-400' : theme.name === 'dark' ? 'border-secondary-500' : 'border-secondary-500'} border-t-transparent rounded-full`}
          animate={{ rotate: 360 }}
          transition={{ duration: 0.7, repeat: Infinity, ease: "linear" }}
        />
      </motion.div>
      
      <motion.div
        className={`${theme.text} text-lg sm:text-xl md:text-2xl font-medium text-body px-4 text-center`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
      >
        Loading inspiration...
      </motion.div>
      
      <motion.div
        className="flex gap-2 sm:gap-3"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5, duration: 0.5 }}
        aria-hidden="true"
      >
  {emojiAnimations.map(({ key, emoji, animationProps }) => (
          <motion.span
            key={key}
            className="text-2xl sm:text-3xl"
            {...animationProps}
          >
            {emoji}
          </motion.span>
        ))}
      </motion.div>
    </motion.div>
  );
});

Loader.displayName = 'Loader';

export default Loader;
