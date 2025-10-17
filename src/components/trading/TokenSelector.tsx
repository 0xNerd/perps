'use client';

import { FC, useState, useCallback, memo } from 'react';
import { TokenE, getTokenIcon } from "@/lib/Token";
import { useClickOutside } from '@/hooks/useClickOutside';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  selectedToken: TokenE;
  onSelect: (token: TokenE) => void;
  availableTokens: TokenE[];
  disabled?: boolean;
}

export const TokenSelector: FC<Props> = memo(({ 
  selectedToken, 
  onSelect, 
  availableTokens, 
  disabled 
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const ref = useClickOutside<HTMLDivElement>(() => setIsOpen(false));

  const handleTokenSelect = useCallback((token: TokenE) => {
    onSelect(token);
    setIsOpen(false);
  }, [onSelect]);

  return (
    <motion.div ref={ref} className="relative">
      <button 
        type="button" 
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`
          flex items-center space-x-3 rounded-lg border p-2
          transition-all duration-200 ease-in-out
          ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}
          ${isOpen 
            ? 'bg-[#1C2630] border-orange-500/20' 
            : 'bg-[#1C2630] border-white/5 hover:bg-[#252E36] hover:border-orange-500/20'
          }
        `}
      >
        <div className="w-7 h-7 flex items-center justify-center">
          <div className="w-6 h-6">
            {getTokenIcon(selectedToken)}
          </div>
        </div>
        <span className="text-base font-semibold text-white">
          {selectedToken}
        </span>
        <motion.span 
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-white/40"
        >
          <svg 
            width="10" 
            height="6" 
            viewBox="0 0 10 6" 
            fill="currentColor" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path 
              fillRule="evenodd" 
              clipRule="evenodd" 
              d="M0.292893 0.292893C0.683416 -0.097631 1.31658 -0.097631 1.7071 0.292893L4.99999 3.58579L8.29288 0.292893C8.6834 -0.0976311 9.31657 -0.0976311 9.70709 0.292893C10.0976 0.683417 10.0976 1.31658 9.70709 1.70711L5.7071 5.70711C5.31657 6.09763 4.68341 6.09763 4.29289 5.70711L0.292893 1.70711C-0.0976309 1.31658 -0.0976309 0.683417 0.292893 0.292893Z"
            />
          </svg>
        </motion.span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full left-0 z-50 mt-1 w-full overflow-hidden rounded-lg border border-white/5 bg-[#1C2630] shadow-lg"
          >
            <div className="p-1 flex flex-col space-y-1">
              {availableTokens.map((token) => (
                <button
                  key={token}
                  onClick={() => handleTokenSelect(token)}
                  className={`
                    flex w-full items-center space-x-3 p-2 rounded-md
                    transition-all duration-200 ease-in-out
                    ${selectedToken === token 
                      ? 'bg-orange-500/10 border border-orange-500/20' 
                      : 'border border-transparent hover:bg-[#252E36] hover:border-orange-500/20'
                    }
                  `}
                >
                  <div className="flex items-center justify-center">
                    <div className="w-7 h-7 flex items-center justify-center">
                      <div className="w-6 h-6">
                        {getTokenIcon(token)}
                      </div>
                    </div>
                  </div>
                  <span className="text-base font-semibold text-white">
                    {token}
                  </span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});

TokenSelector.displayName = 'TokenSelector'; 