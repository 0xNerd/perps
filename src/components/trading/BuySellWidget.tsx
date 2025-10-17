'use client';

import { FC, useState, useEffect, useCallback } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { getIndexerUserData } from "@/hooks/storeHelpers/fetchUserData";
import { usePythFeed } from '@/hooks/usePythFeed';
import { TokenE } from "@/lib/Token";

import { openPosition } from "@/actions/openPosition";
import { swapAndOpen } from "@/actions/swapAndOpen";
import { addLimitOrder } from "@/actions/addLimitOrder";

import { useGlobalStore } from "@/stores/store";
import { useSettingsStore } from '@/stores/useSettingsStore';


import { OracleUI, OrderType, PositionSide, Side } from "@/lib/types";


import { POOL_CONFIG } from '@/utils/constants';

import { PositionSideSelector } from '@/components/trading/PositionSideSelector';
import { OrderTypeSelector } from '@/components/trading/OrderTypeSelector';
import { AmountInput } from '@/components/trading/AmountInput';
import { LeverageInput } from '@/components/trading/LeverageInput';
import { usePriceParams } from '@/hooks/usePriceParams';

interface Props {
  currentPrice: OracleUI | null;
  activePair: string;
}

enum Input {
  Pay = "pay",
  Position = "position",
}

const BuySellWidget: FC<Props> = ({ currentPrice, activePair }) => {
  // Global store state
  const {
    poolData,
    setUserData,
    userData,
    setPriceParams,
  } = useGlobalStore();

  // Combined order state
  const [orderState, setOrderState] = useState({
    type: 'market' as OrderType,
    positionSide: 'long' as PositionSide,
    status: 'idle' as 'idle' | 'creating' | 'signing' | 'confirming' | 'success' | 'error'
  });

  // Combined amount state
  const [amountState, setAmountState] = useState({
    pay: 0,
    payStr: '',
    position: 0,
    lastChanged: Input.Pay as Input,
    leverage: 2,
    positionUsd: 0
  });

  // Pool and token state
  const [poolState, setPoolState] = useState(() => {
    return {
      pool: poolData[POOL_CONFIG.poolAddress.toString()],
      payToken: TokenE.BTC,
      positionToken: TokenE.BTC,
    };
  });

  // Price helpers
  const getCurrentPrice = useCallback(() => (
    parseFloat(currentPrice?.price ?? '0') * Math.pow(10, currentPrice?.expo ?? 0)
  ), [currentPrice]);

  const [limitPrice, setLimitPrice] = useState(getCurrentPrice().toString());

  // Wallet
  const walletContextState = useWallet();
  const { connection } = useConnection();

  // Add this status state
  const [status, setStatus] = useState<'idle' | 'signing' | 'success' | 'error'>('idle');

  // Add new state for tracking price feeds
  const [priceFeedState, setPriceFeedState] = useState({
    collateralPrice: null as OracleUI | null,
    positionPrice: null as OracleUI | null,
    isLoading: false
  });

  // Separate price feed subscriptions for collateral and position tokens
  const collateralPythId = POOL_CONFIG?.tokens.find(t => t.symbol === poolState.payToken)?.pythId;
  const positionPythId = POOL_CONFIG?.tokens.find(t => t.symbol === poolState.positionToken)?.pythId;
  
  const { price: collateralOraclePrice, status: collateralStatus } = usePythFeed(collateralPythId!);
  const { price: positionOraclePrice, status: positionStatus } = usePythFeed(positionPythId!);

  // Update price feed state when either feed changes
  useEffect(() => {
    setPriceFeedState(prev => ({
      collateralPrice: collateralOraclePrice,
      positionPrice: positionOraclePrice,
      isLoading: collateralStatus === 'connecting' || positionStatus === 'connecting'
    }));
  }, [collateralOraclePrice, positionOraclePrice, collateralStatus, positionStatus]);

  // Update the getMaxAmount function
  const getMaxAmount = (type: 'deposit' | 'withdraw') => {
    if (type === 'deposit' && poolState.payToken) {
      const balance = userData.tokenBalances![poolState.payToken] || 0;
      return balance.toString();
    }
    return '0';
  };

  // Update the handleAmount function
  const handleAmount = (type: 'half' | 'max') => {
    const maxAmount = parseFloat(getMaxAmount('deposit'));
    if (!isNaN(maxAmount) && maxAmount > 0) {
      const multiplier = type === 'half' ? 0.5 : 1;
      const newAmount = (maxAmount * multiplier).toFixed(8); // Use 8 decimals for crypto
      setAmountState(prev => ({ 
        ...prev, 
        payStr: newAmount, 
        pay: parseFloat(newAmount),
        lastChanged: Input.Pay 
      }));
    }
  };

  const resetForm = () => {
    setAmountState(prev => ({ ...prev, pay: 0, payStr: '', position: 0 }));
  };

  const handleSubmit = async () => {
    try {
      if (!poolState.pool || !poolState.payToken || !poolState.positionToken) {
        console.error("Missing required values:", { pool: poolState.pool, payToken: poolState.payToken, positionToken: poolState.positionToken });
        setStatus('error');
        setTimeout(() => setStatus('idle'), 3000);
        return;
      }
      
      setStatus('signing');

      // Check if pay token is a stablecoin (USDC)
      const isStablePay = poolState.payToken === TokenE.USDC;
      const isLong = orderState.positionSide === 'long';

      await (orderState.type === 'market' 
        ? ((isStablePay && isLong) || (!isStablePay && !isLong)
            ? swapAndOpen(
              walletContextState,
              connection,
              poolState.pool,
              poolState.payToken,
              poolState.positionToken,
              amountState.pay,
              amountState.positionUsd,
              orderState.positionSide,
              useSettingsStore.getState().slippageTolerance,
              () => getIndexerUserData(walletContextState.publicKey!),
              setUserData
            )
            : openPosition(
              walletContextState,
              connection,
              poolState.pool,
              poolState.payToken,
              poolState.positionToken,
              amountState.pay,
              orderState.positionSide,
              useSettingsStore.getState().slippageTolerance,
              amountState.positionUsd,
              () => getIndexerUserData(walletContextState.publicKey!),
              setUserData
            ))
        : addLimitOrder(
            walletContextState,
            connection,
            poolState.pool,
            poolState.payToken,
            poolState.positionToken,
            amountState.pay,
            amountState.positionUsd,
            parseFloat(limitPrice),
            orderState.positionSide,
            useSettingsStore.getState().slippageTolerance,
            () => getIndexerUserData(walletContextState.publicKey!),
            setUserData
          )
      );
      
      setStatus('success');
      setTimeout(() => setStatus('idle'), 2000);
      resetForm();
      
    } catch (error) {
      console.error("Transaction failed:", error);
      setStatus('error');
      setTimeout(() => setStatus('idle'), 3000);
    }
  };

  useEffect(() => {
    if (orderState.type === 'limit') {
      const currentMarketPrice = getCurrentPrice().toFixed(2);
      setLimitPrice(currentMarketPrice);
    }
  }, [orderState.type]);

  useEffect(() => {
    if (poolState.payToken) {
      if (orderState.positionSide === 'long') {
        setPoolState(prev => ({
          ...prev,
          payToken: poolState.payToken,
          positionToken: poolState.positionToken
        }));
      } else {
        setPoolState(prev => ({
          ...prev,
          payToken: TokenE.USDC,
          positionToken: poolState.positionToken
        }));
      }
    }
  }, [poolState.payToken, orderState.positionSide]);

  useEffect(() => {
    if (poolData[POOL_CONFIG.poolAddress.toString()]) {
      setPoolState(prev => ({
        ...prev,
        pool: poolData[POOL_CONFIG.poolAddress.toString()],
      }));
    }
  }, [poolData]);

  const handleIncrementLeverage = () => {
    if (amountState.leverage < 100) {
      setAmountState(prev => ({ ...prev, leverage: Math.min(100, prev.leverage + 1) }));
    }
  };

  const handleDecrementLeverage = () => {
    if (amountState.leverage > 1.1) {
      setAmountState(prev => ({ ...prev, leverage: Math.max(1.1, prev.leverage - 1) }));
    }
  };

  useEffect(() => {
    if (amountState.lastChanged === Input.Pay) {
      if (!amountState.pay || amountState.pay === 0) {
        setAmountState(prev => ({ ...prev, position: 0 }));
      } else {
        setAmountState(prev => ({ ...prev, position: amountState.pay * amountState.leverage }));
      }
    } else {
      if (!amountState.position || amountState.position === 0) {
        setAmountState(prev => ({ ...prev, pay: 0 }));
      } else {
        setAmountState(prev => ({ ...prev, pay: amountState.position / amountState.leverage }));
      }
    }
  }, [amountState.pay, amountState.position, amountState.lastChanged]);

  const isLoading = status !== 'idle' && status !== 'error';
  const buttonText = {
    idle: !walletContextState.publicKey ? 'Connect Wallet' : `Open ${orderState.positionSide === 'long' ? 'Long' : 'Short'}`,
    creating: 'Creating Transaction...',
    signing: 'Please Sign...',
    confirming: 'Confirming...',
    success: 'Success!',
    error: 'Failed - Try Again',
  }[status];

  const { priceParams, positionUsd } = usePriceParams({
    pay: amountState.pay,
    leverage: amountState.leverage,
    positionSide: orderState.positionSide,
    payToken: poolState.payToken,
    positionToken: poolState.positionToken,
    pool: poolState.pool,
    priceFeedState,
  });

  // Combine both updates into a single effect with proper checks
  useEffect(() => {
    let shouldUpdate = false;
    let updates: any = {};

    // Check if price params need updating
    if (JSON.stringify(priceParams) !== JSON.stringify(useGlobalStore.getState().priceParams)) {
      shouldUpdate = true;
      updates.priceParams = true;
    }

    // Check if position USD needs updating
    if (positionUsd !== amountState.positionUsd) {
      shouldUpdate = true;
      updates.positionUsd = true;
    }

    // Only perform updates if needed
    if (shouldUpdate) {
      if (updates.priceParams) {
        setPriceParams(priceParams);
      }
      if (updates.positionUsd) {
        setAmountState(prev => ({
          ...prev,
          positionUsd
        }));
      }
    }
  }, [priceParams, positionUsd, amountState.positionUsd, setPriceParams]);

  const handleOrderTypeChange = (type: OrderType) => {
    setOrderState(prev => ({ ...prev, type }));
    if (type === 'limit') {
      setLimitPrice(getCurrentPrice().toString());
    }
  };

  const handlePositionSideChange = useCallback((positionSide: PositionSide) => {
    setOrderState(prev => ({ ...prev, positionSide }));
    
    // Use requestAnimationFrame to batch state updates
    requestAnimationFrame(() => {
      setPoolState(prev => ({
        ...prev,
        payToken: positionSide === 'long' ? TokenE.BTC : TokenE.USDC,
        positionToken: activePair as TokenE
      }));

      setAmountState(prev => ({
        ...prev,
        pay: 0,
        payStr: '',
        position: 0,
        lastChanged: Input.Pay
      }));
    });
  }, [activePair]);

  const handleAmountChange = (value: string) => {
    if (value === '' || value === '.' || /^\.?\d*\.?\d*$/.test(value)) {
      setAmountState(prev => ({
        ...prev,
        payStr: value,
        pay: value === '' || value === '.' ? 0 : parseFloat(value),
        lastChanged: Input.Pay,
        positionUsd: prev.pay * prev.leverage
      }));
    }
  };

  const handleLeverageChange = (value: number) => {
    if (value >= 1.1 && value <= 100) {
      // Immediately update leverage and recalculate position size
      setAmountState(prev => {
        const newLeverage = value;
        const newPosition = prev.pay * newLeverage;
        
        return {
          ...prev,
          leverage: newLeverage,
          position: newPosition,
          lastChanged: Input.Pay // Force recalculation from pay amount
        };
      });
    }
  };

  const handleTokenSelect = useCallback((token: TokenE) => {
    const tokenConfig = POOL_CONFIG.tokens.find(t => t.symbol === token);
    if (tokenConfig) {
      requestAnimationFrame(() => {
        setPriceParams({
          ...priceParams,
          collateralIn: token,
          payToken: token,
        });

        setPoolState(prev => ({ 
          ...prev, 
          payToken: token,
          positionToken: prev.positionToken
        }));
      });
    }
  }, [priceParams]);

  // Also update the useEffect for activePair changes to be more defensive
  useEffect(() => {
    if (activePair && orderState.positionSide) {
      setPoolState(prev => ({
        ...prev,
        pool: prev.pool, // Preserve existing pool
        positionToken: activePair as TokenE,
        payToken: orderState.positionSide === 'long' ? TokenE.BTC : TokenE.USDC
      }));
    }
  }, [activePair, orderState.positionSide]);

  const { slippageTolerance, setSlippageTolerance } = useSettingsStore();

  const leverageInputProps = {
    leverage: amountState.leverage,
    onChange: handleLeverageChange,
    onIncrement: handleIncrementLeverage,
    onDecrement: handleDecrementLeverage,
    isWalletConnected: !!walletContextState.publicKey,
    isAmountEntered: !!amountState.payStr,
    positionSide: orderState.positionSide,
    slippage: slippageTolerance * 100, // Convert from decimal to percentage
    onSlippageChange: (value: number) => setSlippageTolerance(value / 100), // Convert from percentage to decimal
  };

  // Combine price feed effects
  useEffect(() => {
    if (!priceFeedState.isLoading && collateralOraclePrice && positionOraclePrice) {
      setPriceFeedState({
        collateralPrice: collateralOraclePrice,
        positionPrice: positionOraclePrice,
        isLoading: false
      });
    }
  }, [collateralOraclePrice, positionOraclePrice, priceFeedState.isLoading]);

  // Combine price params and position USD updates
  useEffect(() => {
    const updates = {
      priceParams: JSON.stringify(priceParams) !== JSON.stringify(useGlobalStore.getState().priceParams),
      positionUsd: positionUsd !== amountState.positionUsd
    };

    if (updates.priceParams || updates.positionUsd) {
      requestAnimationFrame(() => {
        if (updates.priceParams) {
          setPriceParams(priceParams);
        }
        if (updates.positionUsd) {
          setAmountState(prev => ({
            ...prev,
            positionUsd
          }));
        }
      });
    }
  }, [priceParams, positionUsd, amountState.positionUsd]);

  // Memoize amount calculations
  useEffect(() => {
    const calculateAmounts = () => {
      if (amountState.lastChanged === Input.Pay) {
        const newPosition = !amountState.pay || amountState.pay === 0 ? 0 : amountState.pay * amountState.leverage;
        if (newPosition !== amountState.position) {
          setAmountState(prev => ({ ...prev, position: newPosition }));
        }
      } else {
        const newPay = !amountState.position || amountState.position === 0 ? 0 : amountState.position / amountState.leverage;
        if (newPay !== amountState.pay) {
          setAmountState(prev => ({ ...prev, pay: newPay }));
        }
      }
    };

    requestAnimationFrame(calculateAmounts);
  }, [amountState.pay, amountState.position, amountState.leverage, amountState.lastChanged]);

  // Add validation state
  const [amountValidation, setAmountValidation] = useState({ isValid: false, message: '' });

  // Add this helper function near the top of the component
  const hasExistingPosition = useCallback((side: PositionSide) => {
    return userData.positions.some(position => {
      const isLong = position.side === Side.Long;
      return (side === 'long' && isLong) || (side === 'short' && !isLong);
    });
  }, [userData.positions]);

  // Update the button's disabled state and add a tooltip message
  const buttonDisabled = 
    !amountState.pay || 
    !walletContextState.publicKey || 
    isLoading || 
    !poolState.pool || 
    !poolState.payToken || 
    !poolState.positionToken ||
    !amountValidation.isValid ||
    hasExistingPosition(orderState.positionSide);

  const getButtonMessage = () => {
    if (!poolState.pool || !poolState.payToken || !poolState.positionToken) {
      return 'Loading...';
    }
    if (hasExistingPosition(orderState.positionSide)) {
      return `${orderState.positionSide === 'long' ? 'Long' : 'Short'} position already exists`;
    }
    return buttonText;
  };

  return (
    <div className="flex h-full w-full flex-col space-y-2 lg:bg-[#131B24] lg:px-3">
      <div className="pb-2">
        <PositionSideSelector
          positionSide={orderState.positionSide}
          onChange={handlePositionSideChange}
        />
      </div>
      
      <OrderTypeSelector
        orderType={orderState.type}
        positionSide={orderState.positionSide}
        onChange={handleOrderTypeChange}
        currentPrice={currentPrice}
        limitPrice={limitPrice}
        onLimitPriceChange={setLimitPrice}
        isWalletConnected={!!walletContextState.publicKey}
      />

      <AmountInput
        amount={amountState}
        onAmountChange={handleAmountChange}
        onHalfClick={() => handleAmount('half')}
        onMaxClick={() => handleAmount('max')}
        selectedToken={poolState.payToken}
        onTokenSelect={handleTokenSelect}
        availableTokens={orderState.positionSide === 'long' 
          ? POOL_CONFIG?.tokens.map(t => t.symbol as TokenE) || []
          : [TokenE.USDC]
        }
        isWalletConnected={!!walletContextState.publicKey}
        tokenPrice={collateralOraclePrice}
        pool={poolState.pool!}
        payToken={poolState.payToken!}
        onValidationChange={setAmountValidation}
      />

      <LeverageInput
        {...leverageInputProps}
      />

      {/* Updated Trade Button */}
      <button 
        onClick={handleSubmit}
        disabled={buttonDisabled}
        className={`
          relative mt-4 flex h-[60px] w-full items-center justify-center rounded-xl text-lg font-semibold 
          transition-all duration-200 
          ${status === 'error' 
            ? "bg-red-500/20 text-red-500 border border-red-500/50" 
            : orderState.positionSide === 'long'
              ? "bg-[#1C2630] text-green-500 border border-green-500/20 hover:border-green-500/40 hover:bg-green-500/10"
              : "bg-[#1C2630] text-red-500 border border-red-500/20 hover:border-red-500/40 hover:bg-red-500/10"
          }
          ${(!amountState.pay || !walletContextState.publicKey || isLoading || !poolState.pool || !poolState.payToken || !poolState.positionToken) 
            ? 'cursor-not-allowed opacity-50 hover:bg-[#1C2630]' 
            : ''
          }
          before:absolute before:inset-0 before:rounded-xl before:bg-gradient-to-r
          ${orderState.positionSide === 'long'
            ? 'before:from-green-500/10 before:to-transparent'
            : 'before:from-red-500/10 before:to-transparent'
          }
          before:opacity-0 hover:before:opacity-100 before:transition-opacity
        `}
      >
        <span className="relative z-10">
          {getButtonMessage()}
        </span>
      </button>
    </div>
  );
};

export default BuySellWidget;