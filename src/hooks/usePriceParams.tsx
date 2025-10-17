import { useMemo, useRef } from 'react';
import { TokenE } from "@/lib/Token";
import { OracleUI, PositionQuote, PositionSide } from "@/lib/types";
import { usePositionCalculations } from './usePositionCalculations';

interface PriceParamsInput {
  pay: number;
  leverage: number;
  positionSide: PositionSide;
  payToken: TokenE;
  positionToken: TokenE;
  pool: any; // Replace with proper pool type
  priceFeedState: {
    collateralPrice: OracleUI | null;
    positionPrice: OracleUI | null;
    isLoading: boolean;
  };
}

interface PriceParamsResult {
  priceParams: PositionQuote;
  positionUsd: number;
}

const defaultResult: PriceParamsResult = {
  priceParams: {
    entryPrice: 0,
    liquidationPrice: 0,
    fees: {
      tradeFee: 0,
      swapInFee: 0,
      swapOutFee: 0
    },
    collateralIn: '',
    leverage: 2,
    payToken: TokenE.BTC,
    hourlyBorrowRate: 0,
    limits: {
      liquidity: 0,
      max: 0,
      current: 0
    }
  },
  positionUsd: 0
};

export const usePriceParams = ({
  pay,
  leverage,
  positionSide,
  payToken,
  positionToken,
  pool,
  priceFeedState,
}: PriceParamsInput): PriceParamsResult => {
  const { calculateLiquidationPrice, calculateTradeFee, calculateSwapFee } = usePositionCalculations();
  
  // Use ref to store previous values for comparison
  const prevResultRef = useRef<PriceParamsResult>(defaultResult);
  const prevInputsRef = useRef({ pay, leverage, positionSide, payToken, positionToken });

  return useMemo(() => {
    // Check if inputs have changed
    const inputsChanged = 
      pay !== prevInputsRef.current.pay ||
      leverage !== prevInputsRef.current.leverage ||
      positionSide !== prevInputsRef.current.positionSide ||
      payToken !== prevInputsRef.current.payToken ||
      positionToken !== prevInputsRef.current.positionToken;

    // Update inputs ref
    prevInputsRef.current = { pay, leverage, positionSide, payToken, positionToken };

    // Return previous result if inputs haven't changed and we're not in initial state
    if (!inputsChanged && prevResultRef.current !== defaultResult) {
      return prevResultRef.current;
    }

    // Return default result for invalid inputs
    if (!pay || priceFeedState.isLoading || !payToken || !pool) {
      prevResultRef.current = {
        ...defaultResult,
        priceParams: {
          ...defaultResult.priceParams,
          collateralIn: payToken,
          leverage,
          payToken,
        }
      };
      return prevResultRef.current;
    }

    const positionCustody = pool?.getCustodyAccount(positionToken);
    if (!positionCustody || !priceFeedState.collateralPrice || !priceFeedState.positionPrice) {
      return prevResultRef.current;
    }

    // Calculate prices
    const collateralPriceNum = parseFloat(priceFeedState.collateralPrice.price) * 
      Math.pow(10, priceFeedState.collateralPrice.expo);
    const positionPriceNum = parseFloat(priceFeedState.positionPrice.price) * 
      Math.pow(10, priceFeedState.positionPrice.expo);

    // Calculate values
    const collateralUsd = pay * collateralPriceNum;
    const positionSizeUsd = collateralUsd * leverage;

    // Calculate entry price with spread
    const spread = positionSide === 'long' ? 
      positionCustody.pricing.tradeSpreadLong / 10000 : 
      positionCustody.pricing.tradeSpreadShort / 10000;
    const entryPrice = positionSide === 'long' ?
      positionPriceNum * (1 + spread) :
      positionPriceNum * (1 - spread);

    // Calculate liquidation price
    const liqPrice = calculateLiquidationPrice(
      entryPrice,
      positionSizeUsd / entryPrice,
      collateralUsd / entryPrice,
      positionSide,
      positionCustody,
    );

    // Calculate fees
    const openFeeUsd = calculateTradeFee(positionSizeUsd, positionCustody);
    const isStablePay = payToken === TokenE.USDC;
    const swapFeesUsd = isStablePay ? 0 : calculateSwapFee(
      pay,
      positionSizeUsd / entryPrice,
      pool.getCustodyAccount(payToken)!,
      positionCustody,
    );

    const newResult = {
      priceParams: {
        entryPrice,
        liquidationPrice: liqPrice,
        fees: {
          tradeFee: openFeeUsd,
          swapInFee: swapFeesUsd ? swapFeesUsd.swapInFee : 0,
          swapOutFee: swapFeesUsd ? swapFeesUsd.swapOutFee : 0
        },
        collateralIn: `$${collateralUsd.toFixed(2)}`,
        leverage,
        payToken,
        hourlyBorrowRate: pool.getHourlyMarginFee(payToken)!,
        limits: pool.getPositionLimits(payToken, collateralPriceNum)!,
      },
      positionUsd: positionSizeUsd
    };

    // Only update ref if values have actually changed
    if (JSON.stringify(newResult) !== JSON.stringify(prevResultRef.current)) {
      prevResultRef.current = newResult;
    }

    return prevResultRef.current;
  }, [
    pay,
    leverage,
    positionSide,
    payToken,
    positionToken,
    pool,
    priceFeedState,
    calculateLiquidationPrice,
    calculateTradeFee,
    calculateSwapFee
  ]);
}; 