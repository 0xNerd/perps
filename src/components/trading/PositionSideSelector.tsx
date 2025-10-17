import { FC } from 'react';
import { PositionSide } from '@/lib/types';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  positionSide: PositionSide;
  onChange: (side: PositionSide) => void;
}

export const PositionSideSelector: FC<Props> = ({ positionSide, onChange}) => {
  const handlePositionChange = (side: PositionSide) => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (side !== positionSide) {
      onChange(side);
    }
  };

  return (
    <div className="flex w-full border-b border-white/5">
      <div className="mx-auto flex">
        <button 
          onTouchStart={e => e.stopPropagation()}
          onClick={handlePositionChange('long')}
          className={`relative flex items-center gap-2 px-10 py-2 text-sm font-semibold transition-colors
            ${positionSide === 'long' 
              ? "text-green-400" 
              : "text-white/40 hover:text-white/60"
            }`}
        >
          <svg width="16" height="16" viewBox="0 0 14 9" fill="none">
            <path fillRule="evenodd" clipRule="evenodd" 
              d="M9.5 0a.5.5 0 1 0 0 1h2.793L7.5 5.793 5.354 3.646a.5.5 0 0 0-.708 0l-4.5 4.5a.5.5 0 1 0 .708.708L5 4.707l2.146 2.147a.5.5 0 0 0 .708 0L13 1.707V4.5a.5.5 0 0 0 1 0v-4a.5.5 0 0 0-.5-.5h-4Z" 
              fill="currentColor"
            />
          </svg>
          Long
          <AnimatePresence>
            {positionSide === 'long' && (
              <motion.div 
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-green-400"
                layoutId="activeTab"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              />
            )}
          </AnimatePresence>
        </button>
        <button 
          onTouchStart={e => e.stopPropagation()}
          onClick={handlePositionChange('short')}
          className={`relative flex items-center gap-2 px-10 py-2 text-sm font-semibold transition-colors
            ${positionSide === 'short' 
              ? "text-red-400" 
              : "text-white/40 hover:text-white/60"
            }`}
        >
          <svg width="16" height="16" viewBox="0 0 14 9" fill="none">
            <path fillRule="evenodd" clipRule="evenodd" 
              d="M.146.146a.5.5 0 0 1 .708 0L5 4.293l2.146-2.147a.5.5 0 0 1 .708 0l6 6a.5.5 0 1 1-.707.708L7.5 3.207 5.354 5.354a.5.5 0 0 1-.708 0l-4.5-4.5a.5.5 0 0 1 0-.708Z" 
              fill="currentColor"
            />
          </svg>
          Short
          <AnimatePresence>
            {positionSide === 'short' && (
              <motion.div 
                className="absolute bottom-0 left-0 right-0 h-[2px] bg-red-400"
                layoutId="activeTab"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              />
            )}
          </AnimatePresence>
        </button>
      </div>
    </div>
  );
};
