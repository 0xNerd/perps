import { FC, useState, useEffect, useMemo } from 'react';
import { PositionAccount } from '@/lib/PositionAccount';
import { useGlobalStore } from "@/stores/store";
import { CustodyAccount } from '@/lib/CustodyAccount';
import { WalletContextState } from "@solana/wallet-adapter-react";
import { Connection, PublicKey } from '@solana/web3.js';
import { PoolAccount } from '@/lib/PoolAccount';
import { UserAccount } from '@/lib/UserAccount';
import { getAllUserData } from "@/hooks/storeHelpers/fetchUserData";
import { removeCollateral } from '@/actions/removeCollateral';
import { addCollateral } from '@/actions/addCollateral';
import { TokenE, getTokenIcon, getTokenSymbol } from '@/lib/Token';
import { formatNumber } from '@/utils/formatters';
import { useLeverageCalculations } from '@/hooks/useLeverageCalculations';
import { calculatePositionValue } from '@/utils/positionCalculations';
import { BPS_POWER } from '@/utils/constants';
import { POOL_CONFIG } from '@/utils/constants';
import { usePythFeed } from '@/hooks/usePythFeed';
import { Tooltip } from '@/components/common/tooltip';
import { useSettingsStore } from '@/stores/useSettingsStore';
import { Side } from '@/lib/types';

interface CollateralPanelProps {
  walletContextState: WalletContextState;
  connection: Connection;
  pool: PoolAccount;
  position: PositionAccount;
  custody: CustodyAccount;
  collateralCustody: CustodyAccount;
  liquidationPrice: number;
  collateralUsd: number;
  onDismiss: () => void;
  currentPrice: number;
  userData: UserAccount;
  poolData: Record<string, PoolAccount>;
}

type Tab = 'deposit' | 'withdraw';

const CollateralPanel: FC<CollateralPanelProps> = ({
  walletContextState,
  connection,
  pool,
  position,
  custody,
  collateralCustody,
  liquidationPrice,
  collateralUsd,
  onDismiss,
  currentPrice,
  userData,
  poolData
}) => {
  const [activeTab, setActiveTab] = useState<Tab>('deposit');
  const [payAmount, setPayAmount] = useState<string>('');
  const [payToken, setPayToken] = useState<TokenE>();
  const [positionToken, setPositionToken] = useState<TokenE>();


  const setUserData = useGlobalStore((state) => state.setUserData);
  const { getLeverage, checkLeverage } = useLeverageCalculations();

  const isLong = position.side === Side.Long;
  const collateralToken = useMemo(() => collateralCustody.getTokenE(), [collateralCustody]);
  const collateralSymbol = useMemo(() => getTokenSymbol(collateralToken!), [collateralToken]);
  const collateralPythId = POOL_CONFIG?.tokens.find(t => t.symbol === collateralToken)?.pythId;
 
  const { price: collateralOraclePrice } = usePythFeed(collateralPythId!);

  const userBalance = useMemo(() => userData.tokenBalances![collateralSymbol], [userData.tokenBalances, collateralSymbol]);
  useEffect(() => {
    
    if (isLong) {
      setPayToken(TokenE.BTC);
      setPositionToken(TokenE.BTC);
    } else {
      setPayToken(TokenE.USDC);
      setPositionToken(TokenE.USDC);
    }
  }, [position]);

  // Add this useEffect to reset states when tab changes
  useEffect(() => {
    setPayAmount('');
  }, [activeTab]);

  // Update the tab buttons to use this handler
  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
  };

  const handleHalf = () => {
    if (activeTab === 'deposit') {
      setPayAmount((userBalance / 2).toFixed(collateralCustody.decimals));
    } else {
      const withdrawableAmount = position.collateralAmount / Math.pow(10, collateralCustody.decimals);
      setPayAmount((withdrawableAmount / 2).toFixed(collateralCustody.decimals));
    }
  };

  const handleMax = () => {
    if (activeTab === 'deposit') {
      setPayAmount(userBalance.toFixed(collateralCustody.decimals));
    } else {
      const withdrawableAmount = position.collateralAmount / Math.pow(10, collateralCustody.decimals);
      setPayAmount(Math.min(withdrawableAmount, max).toFixed(collateralCustody.decimals));
    }
  };

  const handleCollateral = async () => {
    if (!walletContextState.publicKey || !pool || !payToken || !positionToken) return;
    let txid = null;

    try {
        if (activeTab === 'deposit') {
            txid = await addCollateral(
                walletContextState,
                connection,
                new PublicKey(position.address),
                pool,
                payToken,
                positionToken,
                Number(payAmount),
                isLong ? 'long' : 'short',
                useSettingsStore.getState().slippageTolerance
              );
        } else {
          const withdrawAmount = Number(payAmount) * currentPrice;
          console.log('withdrawAmount', withdrawAmount);
          txid = await removeCollateral(walletContextState, connection, position, custody, collateralCustody, withdrawAmount);
        }

        const latestBlockhash = await connection.getLatestBlockhash();
        await connection.confirmTransaction({
            signature: txid!,
            blockhash: latestBlockhash.blockhash,
            lastValidBlockHeight: latestBlockhash.lastValidBlockHeight
        }, 'finalized');

        const uData = await getAllUserData(connection, walletContextState.publicKey!, poolData);
        setUserData(uData);

        onDismiss();


    } catch (err) {
        console.log(err);
    }
  }

  // Calculate current PnL
  const { profitAmount } = calculatePositionValue({
    entryPrice: position.price / 1e6,
    currentPrice: liquidationPrice,
    positionSizeUsd: position.sizeUsd / 1e6,
    collateralUsd,
    isLong: position.side === Side.Long,
    custody: custody,
    withFees: true
  });

  // Calculate leverage with potential new amount
  const getUpdatedLeverage = (amount: number) => {
    if (!collateralOraclePrice) return 0;
    
    // Convert token amount to USD
    const priceValue = Number(collateralOraclePrice.price) * Math.pow(10, collateralOraclePrice.expo);
    const amountUsd = amount * priceValue;
    
    const newCollateralUsd = activeTab === 'deposit' 
      ? collateralUsd + amountUsd
      : collateralUsd - amountUsd;

    return getLeverage(
      profitAmount,
      position.sizeUsd / 1e6,
      newCollateralUsd
    );
  };

  // Validate amount changes
  const validateAmount = (amount: string) => {
    if (!amount) return false;
    
    const validation = getAmountValidation(amount);
    if (!validation?.isValid) return false;
    
    const numAmount = Number(amount);
    const newLeverage = getUpdatedLeverage(numAmount);
    
    return checkLeverage(newLeverage, custody, false);
  };

  // Update the Stats Grid to show real-time leverage
  const currentLeverage = payAmount 
    ? (getUpdatedLeverage(Number(payAmount)) / BPS_POWER).toFixed(2)
    : (position.sizeUsd / collateralUsd / 1e6).toFixed(2);

  // Add to existing calculations
  const { min, max } = useMemo(() => {
    if (!collateralOraclePrice) {
      return { min: 0, max: 0 };
    }

    const sizeUsd = position.sizeUsd / 1e6;
    const collateralTokens = position.collateralAmount / Math.pow(10, collateralCustody.decimals);
    const maxLeverage = custody.pricing.maxLeverage / BPS_POWER;
    const minInitialLeverage = custody.pricing.minInitialLeverage / BPS_POWER;
    
    const minCollateral = sizeUsd / maxLeverage;
    const maxCollateral = sizeUsd / minInitialLeverage;
    
    const priceValue = Number(collateralOraclePrice.price) * Math.pow(10, collateralOraclePrice.expo);
    const minTokens = minCollateral / priceValue;
    const maxTokens = maxCollateral / priceValue;

    if (activeTab === 'deposit') {
      return {
        min: 1 / Math.pow(10, collateralCustody.decimals - 2),
        max: maxTokens - collateralTokens
      };
    } else {
      return {
        min: minTokens,
        max: collateralTokens - minTokens
      };
    }
  }, [
    collateralOraclePrice,
    position.sizeUsd,
    position.collateralAmount,
    collateralCustody.decimals,
    custody.pricing.maxLeverage,
    custody.pricing.minInitialLeverage,
    activeTab
  ]);

  // Add validation function
  const getAmountValidation = (amount: string) => {
    if (!amount) return null;
    
    const numAmount = Number(amount);
    
    if (isNaN(numAmount)) {
      return {
        isValid: false,
        message: "Please enter a valid number"
      };
    }
    
    if (numAmount < min) {
      return {
        isValid: false,
        message: `Minimum amount is ${formatNumber(min)} ${collateralSymbol}`
      };
    }
    
    if (numAmount > max) {
      return {
        isValid: false,
        message: `Maximum amount is ${formatNumber(max)} ${collateralSymbol}`
      };
    }

    if (activeTab === 'deposit' && numAmount > userBalance) {
      return {
        isValid: false,
        message: `Insufficient ${collateralSymbol} balance`
      };
    }

    return { isValid: true, message: '' };
  };

  const amountValidation = getAmountValidation(payAmount);

  return (
    <div className="flex flex-col space-y-2 px-2 2xl:px-0">
      {/* Main Panel */}
      <div className="bg-[#0A0F14] rounded-lg p-2.5 2xl:rounded-none">
        {/* Header with Tabs */}
        <div className="flex flex-col space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1 p-0.5 bg-[#171D24] rounded-lg">
              <button 
                onClick={() => handleTabChange('deposit')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  activeTab === 'deposit' 
                    ? 'bg-orange-500 text-white' 
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Deposit
              </button>
              <button 
                onClick={() => handleTabChange('withdraw')}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                  activeTab === 'withdraw' 
                    ? 'bg-orange-500 text-white' 
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Withdraw
              </button>
            </div>

            {activeTab === 'deposit' && (
              <div className="flex items-center gap-1">
                <button 
                  onClick={handleHalf} 
                  className="px-2 py-1 text-xs bg-[#171D24] text-white/60 hover:text-orange-500 rounded"
                >
                  HALF
                </button>
                <button 
                  onClick={handleMax} 
                  className="px-2 py-1 text-xs bg-[#171D24] text-white/60 hover:text-orange-500 rounded"
                >
                  MAX
                </button>
              </div>
            )}
          </div>

          {activeTab === 'deposit' && (
            <div className="flex items-center gap-2 text-white/60 bg-[#171D24] px-3 py-2 rounded text-xs">
              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{formatNumber(userBalance)} {collateralSymbol}</span>
            </div>
          )}
        </div>

        {/* Amount Input */}
        <div className={`space-y-2 mt-3 ${
          !amountValidation?.isValid && payAmount
            ? 'ring-1 ring-red-500/20' : ''
        }`}>
          <div className="flex justify-between text-[10px] text-white/40">
            <span>Min: {min.toFixed(collateralCustody.decimals)} {collateralSymbol}</span>
            <span>Max: {max.toFixed(collateralCustody.decimals)} {collateralSymbol}</span>
          </div>
          
          <Tooltip
            content={amountValidation?.message}
            side="bottom"
            open={Boolean(payAmount && !amountValidation?.isValid)}
          >
            <input 
              type="text"
              value={payAmount}
              onChange={(e) => {
                const value = e.target.value;
                if (value === '' || /^\d*\.?\d*$/.test(value)) {
                  setPayAmount(value);
                }
              }}
              className={`w-full bg-[#171D24] rounded-md px-3 py-2 text-right text-xs font-medium placeholder:text-white/25 outline-none ${
                !amountValidation?.isValid && payAmount ? 'text-red-400' : 'text-white'
              }`}
              placeholder="Enter amount"
            />
          </Tooltip>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-2 mt-3">
          {[
            { label: 'Leverage', value: `${currentLeverage}x` },
            { label: 'Liq. Price', value: `$${formatNumber(Number(liquidationPrice.toFixed(2)))}` },
            { label: 'Collateral', value: `$${collateralUsd.toFixed(2)}` }
          ].map((item, i) => (
            <div key={i} className="bg-[#171D24] rounded p-2 flex flex-col">
              <span className="text-xs text-white/40">{item.label}</span>
              <span className="text-xs text-white mt-0.5">{item.value}</span>
            </div>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-3">
          <button 
            onClick={onDismiss}
            className="flex-1 px-3 py-2 rounded-lg bg-[#171D24] text-white/50 hover:text-white/70 text-xs font-medium"
          >
            Cancel
          </button>
          <button 
            onClick={handleCollateral}
            disabled={!payAmount || !validateAmount(payAmount) || !amountValidation?.isValid}
            className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              !payAmount || !validateAmount(payAmount) || !amountValidation?.isValid
                ? 'bg-orange-500/50 text-white/50 cursor-not-allowed'
                : 'bg-orange-500 text-white hover:bg-orange-400'
            }`}
          >
            {activeTab === 'deposit' ? 'Confirm Deposit' : 'Confirm Withdraw'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CollateralPanel; 