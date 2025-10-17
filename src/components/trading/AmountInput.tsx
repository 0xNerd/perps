import { FC, memo, useCallback, useMemo, useEffect } from 'react';
import { TokenE } from "@/lib/Token";
import { TokenSelector } from '@/components/trading/TokenSelector';
import { formatNumberCommas } from '@/utils/formatters';
import { OracleUI } from '@/lib/types';
import { useGlobalStore } from "@/stores/store";
import { Tooltip } from '@/components/common/tooltip';
import { PoolAccount } from '@/lib/PoolAccount';

interface Props {
  amount: {
    payStr: string;
    pay: number;
  };
  onAmountChange: (value: string) => void;
  onHalfClick: () => void;
  onMaxClick: () => void;
  selectedToken: TokenE;
  onTokenSelect: (token: TokenE) => void;
  availableTokens: TokenE[];
  isWalletConnected: boolean;
  tokenPrice: OracleUI;
  pool: PoolAccount;
  payToken: TokenE;
  onValidationChange: (validation: { isValid: boolean, message: string }) => void;
}

export const AmountInput: FC<Props> = memo(({
  amount,
  onAmountChange,
  onHalfClick,
  onMaxClick,
  selectedToken,
  onTokenSelect,
  availableTokens,
  isWalletConnected,
  tokenPrice = { price: '0', conf: '0', expo: 0, publish_time: 0 },
  pool,
  payToken,
  onValidationChange,
}) => {
  const custody = useMemo(() => {
    if (!pool || !payToken) return null;
    return pool.getCustodyAccount(payToken);
  }, [pool, payToken]);

  const balance = useGlobalStore(state => state.userData.tokenBalances?.[selectedToken] ?? 0);
  
  const usdValue = useMemo(() => {
    if (!amount.pay || !tokenPrice.price) return 0;
    return (parseFloat(tokenPrice.price) * Math.pow(10, tokenPrice.expo)) * amount.pay;
  }, [amount.pay, tokenPrice.price, tokenPrice.expo]);

  const { isValid, message } = useMemo(() => {
    if (!amount.payStr || !custody) return { isValid: true, message: '' };
    
    const positionUsd = usdValue;
    const minPositionUsd = custody!.getMinPositionUsd();
    const maxPositionUsd = custody!.getMaxPositionUsd();

    if (positionUsd < minPositionUsd) {
      return {
        isValid: false,
        message: `Minimum position size is $${formatNumberCommas(minPositionUsd)}`
      };
    }
    
    if (positionUsd > maxPositionUsd) {
      return {
        isValid: false,
        message: `Maximum position size is $${formatNumberCommas(maxPositionUsd)}`
      };
    }

    if (amount.pay > balance) {
      return {
        isValid: false,
        message: `Insufficient ${selectedToken} balance`
      };
    }

    return { isValid: true, message: '' };
  }, [amount.payStr, amount.pay, usdValue, custody, balance, selectedToken]);

  useEffect(() => {
    const validation = { isValid, message };
    onValidationChange(validation);
  }, [amount.payStr, custody, balance, selectedToken, onValidationChange]);

  const handleAmountChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      onAmountChange(value);
    }
  }, [onAmountChange]);

  return (
    <div className={`flex w-full flex-col space-y-2 rounded-xl bg-[#131B24] px-3 py-2 border ${
      !isValid && amount.payStr ? 'border-red-500/30 bg-red-500/5' : 'border-white/5'
    }`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-white/60">
          Pay <span className="text-white/40 font-normal">(Balance: {formatNumberCommas(balance)})</span>
        </span>
        <div className="flex items-center space-x-1">
          <button 
            className="rounded-md bg-[#1C2630] px-2 py-1 text-xs font-medium
                     text-white/40 hover:text-orange-400 hover:bg-[#252E36] 
                     disabled:opacity-50 disabled:hover:bg-[#1C2630] disabled:hover:text-white/40
                     transition-all duration-200"
            onClick={onHalfClick}
            disabled={!isWalletConnected || !balance}
          >
            HALF
          </button>
          <button 
            className="rounded-md bg-[#1C2630] px-2 py-1 text-xs font-medium
                     text-white/40 hover:text-orange-400 hover:bg-[#252E36]
                     disabled:opacity-50 disabled:hover:bg-[#1C2630] disabled:hover:text-white/40
                     transition-all duration-200"
            onClick={onMaxClick}
            disabled={!isWalletConnected || !balance}
          >
            MAX
          </button>
        </div>
      </div>
      <Tooltip
        content={
          <div className="flex items-center space-x-2">
            <svg className="w-3 h-3 text-red-400" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <span className="text-white/80">{message}</span>
          </div>
        }
        side="bottom"
        open={Boolean(amount.payStr && !isValid)}
      >
        <div className="flex items-center justify-between gap-2">
          <TokenSelector
            selectedToken={selectedToken}
            onSelect={onTokenSelect}
            availableTokens={availableTokens}
            disabled={!isWalletConnected}
          />
          <div className="flex flex-col items-end flex-1 min-w-0">
            <input
              type="text"
              inputMode="decimal"
              value={amount.payStr}
              disabled={!isWalletConnected}
              onChange={handleAmountChange}
              className={`w-full bg-transparent text-right text-lg font-semibold 
                ${!isValid && amount.payStr ? 'text-red-400' : 'text-white'} 
                outline-none disabled:opacity-50 placeholder:text-white/20
                focus:outline-none focus:ring-0`}
              placeholder="0.00"
              style={{ WebkitAppearance: 'none', MozAppearance: 'textfield' }}
            />
            <span className="text-xs text-white/40">
              ≈ ${formatNumberCommas(usdValue)}
            </span>
          </div>
        </div>
      </Tooltip>
    </div>
  );
});

AmountInput.displayName = 'AmountInput'; 