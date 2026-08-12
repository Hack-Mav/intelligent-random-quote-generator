import React, { useMemo } from 'react';
import { motion } from 'framer-motion';

const FloatingDock = React.memo(({
  onNewQuote,
  onCopy,
  onShare,
  onFavorite,
  onShareImage,
  onToggleFavorites,
  isLiked,
  isLoading,
  hasQuote
}) => {
  const actions = useMemo(() => [
    {
      key: 'new',
      label: isLoading ? 'Loading…' : 'New Quote',
      icon: isLoading ? (
        <span className="inline-block w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
      ) : (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      ),
      onClick: onNewQuote,
      primary: true,
      disabled: isLoading
    },
    {
      key: 'copy',
      label: 'Copy',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      ),
      onClick: onCopy,
      disabled: !hasQuote
    },
    {
      key: 'share',
      label: 'Share',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 111.902 5.692L16.5 12m0 0a3 3 0 11-1.902-5.692L16.5 12" />
        </svg>
      ),
      onClick: onShare,
      disabled: !hasQuote
    },
    {
      key: 'image',
      label: 'Image',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      onClick: onShareImage,
      disabled: !hasQuote
    },
    {
      key: 'favorite',
      label: isLiked ? 'Liked' : 'Like',
      icon: (
        <svg className="w-5 h-5" fill={isLiked ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      ),
      onClick: onFavorite,
      disabled: !hasQuote,
      active: isLiked
    },
    {
      key: 'favorites',
      label: 'Favorites',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
        </svg>
      ),
      onClick: onToggleFavorites,
      disabled: false,
      active: false
    }
  ], [isLoading, isLiked, hasQuote, onNewQuote, onCopy, onShare, onShareImage, onFavorite, onToggleFavorites]);

  return (
    <motion.nav
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40"
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 220, damping: 24 }}
      role="toolbar"
      aria-label="Quick actions"
    >
      <div className="flex flex-wrap items-center justify-center gap-1 p-2 rounded-2xl bg-slate-950/70 backdrop-blur-2xl border border-white/10 shadow-2xl max-w-[calc(100vw-2rem)]">
        {actions.map((action) => (
          <motion.button
            key={action.key}
            onClick={action.onClick}
            disabled={action.disabled}
            className={`group relative flex items-center justify-center gap-2 px-3.5 sm:px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 min-w-[56px] sm:min-w-[88px] touch-manipulation ${
              action.primary
                ? 'button-primary'
                : action.active
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                  : 'button-ghost'
            } ${action.disabled ? 'opacity-40 cursor-not-allowed' : ''}`}
            whileHover={action.disabled ? {} : { y: -2, scale: 1.03 }}
            whileTap={action.disabled ? {} : { scale: 0.97 }}
            type="button"
            aria-label={action.label}
            aria-pressed={action.active ? true : undefined}
            title={action.label}
          >
            {action.icon}
            <span className="hidden sm:inline">{action.label}</span>
          </motion.button>
        ))}
      </div>
    </motion.nav>
  );
});

FloatingDock.displayName = 'FloatingDock';

export default FloatingDock;
