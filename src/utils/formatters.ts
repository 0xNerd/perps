import { BN } from "@coral-xyz/anchor";

export function formatNumberCommas(num: number | BN | null) {
  if (typeof num === "bigint") {
    return Number(num).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  } else if (typeof num === "number") {
    return num.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  } else {
    return null;
  }
}

export function formatNumber(num: number) {
  const formatter = Intl.NumberFormat("en", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });
  return formatter.format(num);
}

export function formatPrice(num: number) {
  const formatter = Intl.NumberFormat("en", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 2,
  });
  return formatter.format(num);
}

export function toNative(uiAmount: number, decimals: number): BN {
  return new BN((uiAmount * Math.pow(10, decimals)).toFixed(0));
}
// 99999123456
// 99999.123456
// 99999.123
export function toUiDecimals(
  nativeAmount: BN  | number | string,
  decimals: number,
  precision = 3,
  commaSeperated = false
): string {
  // TODO: remove BN and upgrade to bigint https://github.com/solana-labs/solana/issues/27440

  if(precision> decimals){
    throw "not allowed precision> decimals"
  }
  let r = '';

  if (nativeAmount instanceof BN) {
    const nativeAmountString = nativeAmount.toString();
    // get decimals 
    const d = nativeAmountString.slice((decimals) * -1);
    const p = d.slice(0 ,precision);
    const nativeAmountWithoutDecimalsStr = nativeAmount.div(new BN( 10 ** decimals)).toString();

     r =  nativeAmountWithoutDecimalsStr + "." + p;
  }
 else if (typeof nativeAmount === "string") {
    if( isNaN(Number(nativeAmount))){
        throw "String No valid "
    }
    const d = nativeAmount.slice((decimals) * -1);
    const p = d.slice(0 ,precision);
    const nativeAmountWithoutDecimalsStr = (new BN(nativeAmount)).div(new BN( 10 ** decimals)).toString();

     r = nativeAmountWithoutDecimalsStr + "." + p;
  }
  else if (typeof nativeAmount === "number") {
    const d = nativeAmount.toString().slice((decimals) * -1);
    const p = d.slice(0 ,precision);
    const nativeAmountWithoutDecimalsStr = (new BN(nativeAmount)).div(new BN( 10 ** decimals)).toString();
     r = nativeAmountWithoutDecimalsStr + "." + p;
  } 
  else {
      return 'type unknown'
  }

  if(commaSeperated){
    return Number(r).toLocaleString();
  } else {
    return r;
  }

}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(date);
}
