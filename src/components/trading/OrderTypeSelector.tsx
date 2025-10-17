import { FC, useMemo } from 'react';
import { OracleUI, OrderType, PositionSide } from "@/lib/types";
import { motion } from 'framer-motion';
import { formatNumberCommas } from '@/utils/formatters';
import { Tooltip } from '@/components/common/tooltip';
import { MIN_PRICE_MULTIPLIER, BUFFER_PERCENTAGE } from '@/utils/constants';

interface Props {
  orderType: OrderType;
  onChange: (type: OrderType) => void;
  currentPrice: OracleUI | null;
  limitPrice: string;
  onLimitPriceChange: (price: string) => void;
  isWalletConnected: boolean;
  positionSide: PositionSide;
}

export const OrderTypeSelector: FC<Props> = ({ 
  orderType, 
  onChange, 
  currentPrice, 
  limitPrice, 
  onLimitPriceChange,
  isWalletConnected,
  positionSide
}) => {
  const getCurrentPrice = () => (
    parseFloat(currentPrice?.price ?? '0') * Math.pow(10, currentPrice?.expo ?? 0)
  );

  const priceValidation = useMemo(() => {
    const currentPriceValue = getCurrentPrice();
    const limitPriceValue = parseFloat(limitPrice);
    
    if (!limitPriceValue || !currentPriceValue) return null;

    const minPrice = currentPriceValue * MIN_PRICE_MULTIPLIER;
    const maxPrice = currentPriceValue * (2 - MIN_PRICE_MULTIPLIER);
    const bufferPrice = currentPriceValue * (1 + (positionSide === 'long' ? -BUFFER_PERCENTAGE : BUFFER_PERCENTAGE));

    if (positionSide === 'long') {
      if (limitPriceValue >= bufferPrice) {
        return {
          isValid: false,
          message: `Price must be below $${formatNumberCommas(bufferPrice)}`
        };
      }
      if (limitPriceValue < minPrice) {
        return {
          isValid: false,
          message: `Min price: $${formatNumberCommas(minPrice)}`
        };
      }
    } else {
      if (limitPriceValue <= bufferPrice) {
        return {
          isValid: false,
          message: `Price must be above $${formatNumberCommas(bufferPrice)}`
        };
      }
      if (limitPriceValue > maxPrice) {
        return {
          isValid: false,
          message: `Max price: $${formatNumberCommas(maxPrice)}`
        };
      }
    }

    return { isValid: true, message: '' };
  }, [limitPrice, currentPrice, positionSide]);

  return (
    <div className="flex w-full space-x-2">
      {/* New Tab Selector Design */}
      <div className="relative flex items-center lg:h-full rounded-xl bg-[#131B24] border border-white/5">
        {/* Animated Background Indicator */}
        <motion.div
          className="absolute h-full w-1/2 rounded-xl bg-gradient-to-r from-orange-500/10 to-orange-400/10"
          initial={false}
          animate={{
            left: orderType === 'market' ? '0%' : '50%',
          }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        />

        {/* Market Button */}
        <motion.button 
          onClick={() => onChange('market')}
          className="relative z-10 flex items-center justify-center w-[72px] h-full"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <motion.div
            initial={false}
            animate={{
              color: orderType === 'market' ? '#F97316' : 'rgba(255,255,255,0.4)'
            }}
            className="flex items-center space-x-1.5"
          >
            <svg 
              className="h-3.5 w-3.5" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
              />
            </svg>
            <span className="text-xs font-medium">MKT</span>
          </motion.div>
        </motion.button>

        {/* Divider */}
        <div className="h-4 w-[1px] bg-white/5" />

        {/* Limit Button */}
        <motion.button 
          onClick={() => onChange('limit')}
          className="relative z-10 flex items-center justify-center w-[72px] h-full"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <motion.div
            initial={false}
            animate={{
              color: orderType === 'limit' ? '#F97316' : 'rgba(255,255,255,0.4)'
            }}
            className="flex items-center space-x-1.5"
          >
            <svg 
              className="h-3.5 w-3.5" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth={2} 
                d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
              />
            </svg>
            <span className="text-xs font-medium">LMT</span>
          </motion.div>
        </motion.button>
      </div>

      {orderType === 'market' ? (
        <motion.div
          className="relative flex flex-1 min-w-0 items-center justify-end rounded-xl px-4 py-2 bg-[#131B24] border border-white/5"
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -5 }}
        >
          <span className="text-lg font-semibold text-white truncate">
            ${formatNumberCommas(getCurrentPrice())}
          </span>
        </motion.div>
      ) : (
        <Tooltip
          content={
            <div className="flex items-center space-x-2">
              <svg className="w-3 h-3 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span className="text-white/80">{priceValidation?.message}</span>
            </div>
          }
          side="bottom"
          open={Boolean(limitPrice && !priceValidation?.isValid)}
        >
          <motion.div 
            className={`relative flex flex-1 min-w-0 items-center justify-end rounded-xl px-4 py-2 bg-[#131B24] border ${
              !priceValidation?.isValid && limitPrice
                ? 'border-red-500/30'
                : 'border-green-500/30'
            }`}
            animate={{
              scale: [1, 1.02, 1],
              borderColor: !priceValidation?.isValid && limitPrice
                ? 'rgba(239, 68, 68, 0.3)'
                : 'rgba(34, 197, 94, 0.3)',
            }}
            transition={{ duration: 0.2 }}
          >
            <div className="relative w-full min-w-0">
              <span className="hidden xl:block absolute left-0 top-1/2 -translate-y-1/2 text-xs font-medium text-white/40">
                Limit
              </span>
              <input
                disabled={!isWalletConnected}
                type="text"
                inputMode="decimal"
                autoComplete="off"
                data-lpignore="true"
                value={limitPrice}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === '' || /^\d*\.?\d*$/.test(value)) {
                    onLimitPriceChange(value);
                  }
                }}
                className={`h-full w-full min-w-0 bg-transparent text-right text-lg font-semibold outline-none transition-colors duration-200
                  ${isWalletConnected 
                    ? `text-white placeholder:text-white/25 ${!priceValidation?.isValid && limitPrice ? 'text-red-400' : ''}`
                    : 'text-white/40 placeholder:text-white/20'}
                `}
                style={{ 
                  WebkitAppearance: 'none', 
                  MozAppearance: 'textfield' 
                }}
                placeholder="0.00"
              />
            </div>
          </motion.div>
        </Tooltip>
      )}
    </div>
  );
}; 