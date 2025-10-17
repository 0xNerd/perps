'use client';

import { FC, useState, useEffect, useCallback, useRef } from 'react';
import { TokenE } from "@/lib/Token";
import { TokenSelector } from '@/components/trading/TokenSelector';
import { useGlobalStore } from "@/stores/store";
import { formatNumberCommas } from '@/utils/formatters';

import { POOL_CONFIG } from '@/utils/constants';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { addLiquidity } from '@/actions/addLiquidity';
import { removeLiquidity } from '@/actions/removeLiquidity';
import { toUiDecimals } from "@/utils/formatters";
import { PRICE_DECIMALS } from "@/utils/constants";
import { BN } from "@coral-xyz/anchor";
import { usePythPrices } from "@/hooks/usePythPrices";
import { getAllUserData } from "@/hooks/storeHelpers/fetchUserData";
import { SlippageInput } from '@/components/common/SlippageInput';
import { useSettingsStore } from '@/stores/useSettingsStore';


type TradeType = 'Buy' | 'Sell';
const TradeType = {
  BUY: 'Buy' as TradeType,
  SELL: 'Sell' as TradeType
};

interface LPTradePanelProps {
  lpPrice: number;
  poolAumUsd: number;
  lpTokenSupply: number;
}

const LPTradePanel: FC<LPTradePanelProps> = ({ lpPrice, poolAumUsd, lpTokenSupply }) => {
  // Add client-side check
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const walletContextState = useWallet();
  const { connection } = useConnection();
  const { prices } = usePythPrices();

  const [activeTab, setActiveTab] = useState<TradeType>(TradeType.BUY);
  const [selectedToken, setSelectedToken] = useState<TokenE>(TokenE.BTC);
  const [receiveToken, setReceiveToken] = useState<TokenE>(TokenE.USDC);
  const [amount, setAmount] = useState({ payStr: '', pay: 0 });
  const [expectedLpAmount, setExpectedLpAmount] = useState(0);
  const [expectedTokenAmount, setExpectedTokenAmount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState(100);
  const progressInterval = useRef<NodeJS.Timeout>();
  const REFRESH_INTERVAL = 5000; // 5 seconds for full circle (changed from 20000)
  const UPDATE_INTERVAL = 100; // Update every 100ms

  const { userData, poolData } = useGlobalStore();
  const { setUserData } = useGlobalStore();
  
  // Fix the balance calculation with proper type safety
  const balance = mounted ? (userData?.tokenBalances?.[selectedToken] ?? 0) : 0;
  const lpBalance = mounted ? (userData?.lpBalances?.[POOL_CONFIG.poolAddress.toString()] ?? 0) : 0;
  const userLpValue = lpBalance * lpPrice;

  const { slippageTolerance, setSlippageTolerance } = useSettingsStore();

  // Calculate expected amounts when input changes
  const calculateExpectedLpAmount = useCallback(() => {
    if (!amount.pay || !prices.get(selectedToken)) return;

    const payTokenPriceBN = new BN(prices.get(selectedToken)! * 10 ** PRICE_DECIMALS);
    const poolAumUsdBN = new BN(poolAumUsd * 10 ** PRICE_DECIMALS);
    const lpTokenSupplyBN = new BN(lpTokenSupply * 10 ** POOL_CONFIG.lpDecimals);

    if (poolAumUsd > 0 && lpTokenSupply > 0) {
      const depositUsd = new BN(amount.pay * 10 ** 6).mul(payTokenPriceBN).div(new BN(10 ** 6));
      const shareBN = depositUsd.mul(new BN(10 ** 6)).div(poolAumUsdBN);
      const userLPtokensRecieveBN = lpTokenSupplyBN.mul(shareBN).div(new BN(10 ** 6));
      setExpectedLpAmount(Number(toUiDecimals(userLPtokensRecieveBN, POOL_CONFIG.lpDecimals, 4)));
    }
  }, [amount.pay, selectedToken, prices, poolAumUsd, lpTokenSupply]);

  const calculateExpectedTokenAmount = useCallback(() => {
    if (!amount.pay || !prices.get(receiveToken)) return;

    const custodyAccount = Object.values(poolData?.custodies || {}).find(
      custody => custody.getTokenE() === receiveToken
    );
    if (!custodyAccount) return;

    // Validate prices
    const tokenPrice = prices.get(receiveToken) || 0;
    if (tokenPrice <= 0) {
      console.error('Invalid token price');
      return;
    }
    if (lpPrice <= 0) {
      console.error('Invalid LP price');
      return;
    }

    // Calculate with safety checks
    try {
      const lpValueUsd = amount.pay * lpPrice;
      const tokensReceive = lpValueUsd / tokenPrice;
      const withdrawalFee = custodyAccount.fees.withdrawFee / 10000; // Convert basis points to decimal
      const tokensAfterFees = tokensReceive * (1 - withdrawalFee);
      
      if (isNaN(tokensAfterFees) || tokensAfterFees < 0) {
        console.error('Invalid calculation result');
        return;
      }
      
      setExpectedTokenAmount(Number(tokensAfterFees.toFixed(9)));
    } catch (error) {
      console.error('Error calculating expected token amount:', error);
    }
  }, [amount.pay, receiveToken, prices, lpPrice, poolData]);

  // Setup progress circle animation
  useEffect(() => {
    if (!amount.pay) return;

    const startProgress = () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }

      setProgress(100);
      const decrementAmount = (UPDATE_INTERVAL / REFRESH_INTERVAL) * 100;

      progressInterval.current = setInterval(() => {
        setProgress(prev => {
          const newProgress = prev - decrementAmount;
          if (newProgress <= 0) {
            // Recalculate when progress hits 0
            if (activeTab === TradeType.BUY) {
              calculateExpectedLpAmount();
            } else {
              calculateExpectedTokenAmount();
            }
            return 100; // Reset progress
          }
          return newProgress;
        });
      }, UPDATE_INTERVAL);
    };

    startProgress();
    return () => {
      if (progressInterval.current) {
        clearInterval(progressInterval.current);
      }
    };
  }, [amount.pay, activeTab, calculateExpectedLpAmount, calculateExpectedTokenAmount]);

  // Add this effect after the progress circle effect
  useEffect(() => {
    if (activeTab === TradeType.BUY) {
      calculateExpectedLpAmount();
    } else {
      calculateExpectedTokenAmount();
    }
  }, [amount.pay, selectedToken, receiveToken, activeTab, calculateExpectedLpAmount, calculateExpectedTokenAmount]);

  const handleAmountChange = (value: string) => {
    setAmount({
      payStr: value,
      pay: parseFloat(value) || 0
    });
  };

  const handleTrade = async () => {
    if (!walletContextState.publicKey || !amount.pay) return;
    
    setIsLoading(true);
    try {
      if (activeTab === TradeType.BUY) {
        await addLiquidity(
          walletContextState,
          connection,
          selectedToken,
          amount.pay,
          expectedLpAmount,
          slippageTolerance * 100
        );
      } else {
        await removeLiquidity(
          walletContextState,
          connection,
          receiveToken,
          amount.pay,
          expectedTokenAmount,
          slippageTolerance * 100
        );
      }
      const uData = await getAllUserData(connection, walletContextState.publicKey!, poolData);
      setUserData(uData);
    } catch (error) {
      console.error('Transaction failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setAmount({ payStr: '', pay: 0 });
    setExpectedLpAmount(0);
    setExpectedTokenAmount(0);
    if (activeTab === TradeType.SELL) {
      setReceiveToken(TokenE.USDC);
    } else {
      setSelectedToken(TokenE.BTC);
    }
  };

  const renderCalculationDetails = () => {
    if (!amount.pay || !walletContextState.publicKey) return null;

    const circumference = 2 * Math.PI * 4; // r = 4
    const strokeDashoffset = ((100 - progress) / 100) * circumference;

    // Calculate rate for 1 LP token
    const rateForOneLp = activeTab === TradeType.SELL 
      ? expectedTokenAmount / amount.pay 
      : expectedLpAmount / amount.pay;

    return (
      <div className="mt-4 rounded-lg border border-orange-500/20 bg-orange-500/5 p-3">
        <div className="space-y-2 text-xs">
          <div>
            {amount.pay} {activeTab === TradeType.BUY ? selectedToken : POOL_CONFIG.lpSymbol} 
            <span className="text-white/50">
              {activeTab === TradeType.BUY ? ' will be bought into the pool' : ' will be sold from the pool'} at
            </span>
            <span className="mx-1">0.05%</span>
            <span className="text-white/50">fees.</span>
          </div>
          <div>
            <span className="text-white/50">You'll receive </span>
            {activeTab === TradeType.BUY 
              ? `${expectedLpAmount} ${POOL_CONFIG.lpSymbol}`
              : `${expectedTokenAmount} ${receiveToken}`
            }
          </div>
          <div className="flex items-center space-x-2">
            <div className="cursor-pointer">
              <svg width="10" height="10" viewBox="0 0 10 10">
                <circle 
                  className="fill-transparent stroke-white/20" 
                  cx="5" cy="5" r="4" 
                  strokeWidth="1"
                />
                <circle 
                  className="fill-transparent stroke-white/60" 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  cx="5" cy="5" r="4" 
                  strokeWidth="1" 
                  transform="rotate(-90 5 5)" 
                  style={{ 
                    strokeDasharray: `${circumference}`,
                    strokeDashoffset: strokeDashoffset,
                    transition: 'stroke-dashoffset 100ms linear'
                  }}
                />
              </svg>
            </div>
            <div className="align-center flex cursor-pointer text-white-35 hover:text-v2-primary">
              <span className="flex max-w-full items-start whitespace-nowrap">
                <div className="flex h-4 space-x-1">
                  <span>1 LP ≈</span>
                  <span>{activeTab === TradeType.SELL ? rateForOneLp.toFixed(9) : (1/rateForOneLp).toFixed(9)}</span>
                  <span>{activeTab === TradeType.BUY ? selectedToken : receiveToken}</span>
                </div>
              </span>
              <div className="ml-2 fill-current">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="inherit" xmlns="http://www.w3.org/2000/svg">
                  <path d="M10.8573 8.18429L13.6323 5.95933L10.8573 3.73438V5.31937H3.32735V6.59937H10.8573V8.18429ZM5.14223 7.81429L2.36719 10.0393L5.14223 12.2642V10.6792H12.6722V9.39922H5.14223V7.81429Z" fill="inherit"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Add a helper function to calculate USD value
  const getUsdValue = (amount: number, token: TokenE | 'LP') => {
    if (!amount) return 0;
    if (token === 'LP') {
      return amount * lpPrice;
    }
    return amount * (prices.get(token) || 0);
  };

  // Add early return for server-side rendering
  if (!mounted) {
    return (
      <div className="flex flex-col justify-between rounded-2xl bg-[#131920] border border-white/5">
        <div className="border-b border-b-white/5 px-5 py-6">
          <span className="text-sm text-white/50">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-between rounded-2xl bg-[#131920] border border-white/5">
      {/* User LP Balance Section */}
      <div className="border-b border-b-white/5 px-5 py-6">
        <span className="text-sm text-white/50">Your LP</span>
        <div>
          <p className="text-2xl font-semibold text-white">
            {formatNumberCommas(lpBalance)} {POOL_CONFIG.lpSymbol}
          </p>
          <p className="text-xs text-white/50">~ ${formatNumberCommas(userLpValue)}</p>
        </div>
      </div>

      {/* Trade Panel */}
      <div className="flex flex-col justify-center">
        {/* Tab Navigation */}
        <div className="flex h-[56px] flex-row items-center justify-between space-x-4 border-b border-b-white/5 px-4">
          <div className="flex w-full flex-row">
            {[TradeType.BUY, TradeType.SELL].map((type) => (
              <button
                key={type}
                type="button"
                className={`flex flex-row items-center justify-center border-b px-3 py-4 font-semibold ${
                  activeTab === type ? 'border-b-orange-500 text-orange-500' : 'border-transparent text-white/50'
                }`}
                onClick={() => {
                  setActiveTab(type);
                  setAmount({ payStr: '', pay: 0 });
                  setExpectedLpAmount(0);
                  setExpectedTokenAmount(0);
                }}
              >
                <span className="text-sm">{type}</span>
              </button>
            ))}
          </div>

          {/* Settings Buttons */}
          <div className="flex h-7 items-center space-x-1">
            <button 
              type="button" 
              className="flex h-7 items-center rounded-full border border-white/5 bg-black/20 p-2 text-white/50 hover:text-white"
              onClick={handleReset}
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
                <path d="M11.6466 4.23513V0.706082L10.4111 1.94156C9.3173 0.741165 7.72912 0 6 0C2.6827 0 0 2.6827 0 6C0 9.3173 2.68203 12 6 12C7.69405 12 9.21142 11.2939 10.3059 10.165L9.31797 9.14128C8.50601 10.0234 7.30561 10.5879 6 10.5879C3.45892 10.5879 1.41216 8.5411 1.41216 6.00002C1.41216 3.45894 3.45892 1.41218 6 1.41218C7.34135 1.41218 8.57615 2.01238 9.42317 2.92954L8.11757 4.23515L11.6466 4.23513Z" fill="inherit"/>
              </svg>
            </button>
          </div>
        </div>

        {/* Trade Input Section */}
        <div className="px-4 pb-5 pt-2">
          <div className="flex flex-row justify-between text-xs font-[500] text-white">
            <p>Pay:</p>
            <div className="flex cursor-pointer flex-row items-center space-x-2 fill-current text-white/25">
              <span translate="no">
                Balance: {activeTab === TradeType.BUY 
                  ? formatNumberCommas(balance) 
                  : formatNumberCommas(lpBalance)
                } {activeTab === TradeType.BUY ? selectedToken : 'LP'}
              </span>
            </div>
          </div>

          {activeTab === TradeType.BUY ? (
            <div className="relative rounded-xl bg-black/50 mt-1 p-2 lg:mt-3 lg:px-3 lg:py-2">
              <div className="flex h-full flex-col justify-center text-white">
                <div className="flex items-center justify-between gap-2">
                  <TokenSelector
                    selectedToken={selectedToken}
                    onSelect={setSelectedToken}
                    availableTokens={[TokenE.USDC, TokenE.BTC]}
                    disabled={!walletContextState.publicKey}
                  />
                  <div className="flex flex-col items-end flex-1 min-w-0">
                    <input
                      disabled={!walletContextState.publicKey}
                      type='text'
                      inputMode="decimal"
                      value={amount.payStr}
                      onChange={(e) => handleAmountChange(e.target.value)}
                      className="w-full bg-transparent text-right text-lg font-semibold text-white outline-none"
                      placeholder="0.00"
                    />
                    {amount.pay > 0 && (
                      <div className="text-xs text-white-35">
                        <div className="flex justify-end">
                          ${formatNumberCommas(getUsdValue(amount.pay, selectedToken))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className="relative rounded-xl bg-black/50 mt-1 p-2 py-3 lg:mt-3 lg:p-4">
                <div className="flex h-full flex-col justify-center text-white">
                  <div className="flex items-center justify-between">
                    <button type="button" className="flex items-center rounded-lg p-1 pr-2 disabled:p-0">
                      <div className="flex items-center justify-center rounded-full">
                        <span className="relative">
                          <img src="" 
                               alt="LP" width="24" height="24" 
                               className="rounded-full object-cover"
                               style={{ maxWidth: '24px', maxHeight: '24px' }}
                          />
                        </span>
                      </div>
                      <div className="text-xs font-semibold lg:text-base lg:mx-3 ml-1 mr-2">
                        {POOL_CONFIG.lpSymbol}
                      </div>
                    </button>
                    <div className="flex flex-col items-end">
                      <input
                        disabled={!walletContextState.publicKey}
                        type='text'
                        inputMode="decimal"
                        value={amount.payStr}
                        onChange={(e) => handleAmountChange(e.target.value)}
                        className="w-full bg-transparent text-right font-semibold text-xl outline-none"
                        placeholder="0.00"
                      />
                      {amount.pay > 0 && (
                        <div className="text-xs text-white-35">
                          <div className="flex justify-end">
                            ${formatNumberCommas(getUsdValue(amount.pay, 'LP'))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-row justify-between text-xs font-[500] text-white">
                <p>Sell into:</p>
                <div className="flex cursor-pointer flex-row items-center space-x-2 fill-current text-white/25">
                  <span translate="no">
                    Balance: {formatNumberCommas(balance)} {receiveToken}
                  </span>
                </div>
              </div>

              <div className="relative rounded-xl bg-black/50 mt-1 p-2 lg:mt-3 lg:px-3 lg:py-2">
                <div className="flex h-full flex-col justify-center text-white">
                  <div className="flex items-center justify-between">
                    <TokenSelector
                      selectedToken={receiveToken}
                      onSelect={setReceiveToken}
                      availableTokens={[TokenE.USDC, TokenE.BTC]}
                      disabled={!walletContextState.publicKey}
                    />
                    <div className="text-right">
                      <input
                        type="text"
                        inputMode="decimal"
                        value={formatNumberCommas(expectedTokenAmount) || ''}
                        disabled
                        className="h-full w-full bg-transparent text-right font-semibold text-base md:text-xl outline-none disabled:!text-white"
                      />
                      {expectedTokenAmount > 0 && (
                        <div className="text-xs text-white-35">
                          <div className="flex justify-end">
                            ${formatNumberCommas(getUsdValue(expectedTokenAmount, receiveToken))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="mt-4">
            <SlippageInput
              slippage={slippageTolerance * 100}
              onSlippageChange={setSlippageTolerance}
            />
          </div>

          {/* Trade Button */}
          <button
            type="button"
            className={`mt-3 w-full items-center rounded-lg bg-orange-500 font-semibold text-white ${
              !walletContextState.publicKey || !amount.pay || isLoading
                ? 'cursor-not-allowed opacity-50'
                : 'hover:bg-orange-600 transition-colors'
            }`}
            disabled={!walletContextState.publicKey || !amount.pay || isLoading}
            onClick={handleTrade}
          >
            <div className="flex items-center justify-center px-8 py-4">
              <span className="text-center">
                {isLoading ? (
                  'Processing...'
                ) : !walletContextState.publicKey ? (
                  'Connect Wallet'
                ) : !amount.pay ? (
                  'Enter Amount'
                ) : (
                  <span>{activeTab}</span>
                )}
              </span>
            </div>
          </button>

          {/* Calculation Details */}
          {renderCalculationDetails()}
        </div>
      </div>
    </div>
  );
};

export default LPTradePanel;
