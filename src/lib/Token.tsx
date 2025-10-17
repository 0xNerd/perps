
import { UsdcIconCircle } from "@/components/Icons/UsdcIconCircle";
import { BitcoinIconCircle } from "@/components/Icons/BitcoinIconCircle";
import { BTC_MINT_ADDRESS, USDC_MINT_ADDRESS } from "@/utils/constants";
import { memo } from 'react';

export enum TokenE {
  USDC = "USDC",
  BTC = "BTC",
}
export const TOKEN_LIST = [
  TokenE.USDC,
  TokenE.BTC,
];

export function asToken(tokenStr: string): TokenE {
  switch (tokenStr) {
    case "USDC":
      return TokenE.USDC;
    case "BTC":
      return TokenE.BTC; 

    default:
      throw new Error("Not a valid token string");
  }
}

export function getTokenLabel(token: TokenE) {
  switch (token) {
    case TokenE.USDC:
      return "UDC Coin";
    case TokenE.BTC:
      return "Bitcoin";
  }
}

export function getSymbol(token: TokenE) {
  switch (token) {
    case TokenE.USDC:
      return "USDCUSD";
    case TokenE.BTC:
      return "BTCUSD";
  }
}

export function getTokenSymbol(token: TokenE) {
  switch (token) {
    case TokenE.USDC:
      return "USDC";
    case TokenE.BTC:
      return "BTC";
  }
}

// Memoize the icon components
const MemoizedUsdcIcon = memo(UsdcIconCircle);
const MemoizedBtcIcon = memo(BitcoinIconCircle);

export function getTokenIcon(token: TokenE) {
  switch (token) {
    case TokenE.USDC:
      return <MemoizedUsdcIcon />;
    case TokenE.BTC:
      return <MemoizedBtcIcon />;
  }
}

export function getTokenId(token: TokenE) {
  switch (token) {
    case TokenE.USDC:
      return "usd-coin";
    case TokenE.BTC:
      return "bitcoin";
  }
}

export function tokenAddressToToken(address: string): TokenE | null {
  switch (address) {
    case USDC_MINT_ADDRESS:
      return TokenE.USDC;
    case BTC_MINT_ADDRESS:
      return TokenE.BTC;
    default:
      return null;
  }
}

export function getTokenAddress(token: TokenE) {
  switch (token) {
    case TokenE.USDC:
      return USDC_MINT_ADDRESS;

    case TokenE.BTC:
      return BTC_MINT_ADDRESS;

  }
}
