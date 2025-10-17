import { CustodyAccount } from "@/lib/CustodyAccount";
import { TokenE } from "@/lib/Token";
import { AccountMeta, IndexedPool, TokenRatios, Mint } from "@/lib/types";
import { BN } from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js";
import { PERCENTAGE_DECIMALS, RATE_DECIMALS, USD_DECIMALS } from "@/utils/constants";


export class PoolAccount {
  public name: string;
  public custodies: Record<string, CustodyAccount>;
  public ratios: Record<string, TokenRatios>;
  public aumUsd: BN;

  public inceptionTime: BN;

  public address: PublicKey;
  public lpData: Mint;

  constructor(
    pool: IndexedPool,
    custodyData: Record<string, CustodyAccount>,
  ) {
    this.name = pool.name;
    this.aumUsd = pool.aumUsd;

    this.inceptionTime = pool.inceptionTime;

    let tempCustodies: Record<string, CustodyAccount> = {};
    pool.custodies.forEach((custody: string) => {
      tempCustodies[custody] = custodyData[custody]!;
    });

    let tempRatios: Record<string, TokenRatios> = {};
    pool.ratios.forEach((ratio: TokenRatios, index: number) => {
      tempRatios[pool.custodies[index]] = ratio;
    });

    this.custodies = tempCustodies;
    this.ratios = tempRatios;
    this.address = new PublicKey(pool.address);
    this.lpData = pool.lpData;
  }

  getRatioStruct(publicKey: PublicKey): TokenRatios {
    return this.ratios[publicKey.toString()]
      ? this.ratios[publicKey.toString()]
      : { target: new BN(1), min: new BN(1), max: new BN(1) };
    // find the indexin
  }

  getCustodyAccount(token: TokenE): CustodyAccount | null {
    const custody = Object.values(this.custodies).find(
      (custody) => {
        const custodyToken = custody.getTokenE();
        return custodyToken === token;
      }
    );
    
    return custody ?? null;
  }

  getTokenList(exclude?: TokenE[]): TokenE[] {
    return Object.values(this.custodies)
      .map((custody) => {
        return custody?.getTokenE();
      })
      .filter((token) => {
        return !exclude || !exclude.includes(token);
      });
  }

  getCustodyMetas(): AccountMeta[] {
    let custodyMetas: AccountMeta[] = [];

    Object.keys(this.custodies).forEach((custody) => {
      custodyMetas.push({
        pubkey: new PublicKey(custody),
        isSigner: false,
        isWritable: true,
      });
    });

    Object.values(this.custodies).forEach((custody) => {
      custodyMetas.push({
        pubkey: custody.oracle.intOracleAccount,
        isSigner: false,
        isWritable: true,
      });
    });

    return custodyMetas;
  }

  getLiquidities(): number | null {
    return this.aumUsd / 10 ** 6;
  }

  getFees(): number {
      
      const totalAmount = Object.values(this.custodies).reduce(
          (acc: number, tokenCustody: CustodyAccount) => {
              // Fees that are in USD (need USD_DECIMALS scaling)
              const usdFees = [
                  tokenCustody.collectedFees.swapUsd,
                  tokenCustody.collectedFees.addLiquidityUsd,
                  tokenCustody.collectedFees.removeLiquidityUsd,
                  tokenCustody.collectedFees.openPositionUsd,
                  tokenCustody.collectedFees.closePositionUsd,
                  tokenCustody.collectedFees.liquidationUsd,
              ].reduce((sum, fee) => sum + Number(fee), 0);

              // Scale USD fees
              const scaledUsdFees = usdFees / Math.pow(10, USD_DECIMALS);
              
              return acc + scaledUsdFees;
          },
          0
      );

      return totalAmount;
  }

  setAum(aum: BN) {
    this.aumUsd = aum;
  }
  // Add this method to get target weight for a specific token
  getTokenTargetWeight(token: TokenE): number {
    const custody = this.getCustodyAccount(token);
    if (!custody) return 0;
    
    const custodyAddress = custody.address.toString();
    const ratio = this.ratios[custodyAddress];
    
    if (!ratio?.target) return 0;
    
    // Target ratio is in BPS (basis points), so divide by 100 to get percentage
    return ratio.target / 100;
  }

  getHourlyMarginFee(token: TokenE): number | null {
    const custody = this.getCustodyAccount(token);
    if (!custody) return null;
    
    const currentRate = custody.borrowRateState.currentRate;
    
    // Convert from RATE_DECIMALS (9) to PERCENTAGE_DECIMALS (4)
    return currentRate / Math.pow(10, RATE_DECIMALS - PERCENTAGE_DECIMALS);
  }

  getPositionLimits(token: TokenE, price: number): { liquidity: number, max: number, current: number } | null {
      const custody = this.getCustodyAccount(token);
      if (!custody) return null;
      
      return {
          liquidity: custody.getCustodyLiquidity(price),
          max: custody.getMaxPositionLimit(price),
          current: custody.getCurrentUsage()
      };
  }

  getLpTokenPrice(): number | null {
      try {
          // If no supply, return null to avoid division by zero
          if (this.lpData.supply === 0) {
              return null;
          }

          // AUM is in USD with 6 decimals, LP supply has mint decimals
          const aumUsdNormalized = this.aumUsd / Math.pow(10, 6);
          const lpSupplyNormalized = Number(this.lpData.supply) / Math.pow(10, this.lpData.decimals);
          // Price = Total AUM / Total LP Supply  
          return aumUsdNormalized / lpSupplyNormalized;
      } catch (e) {
          console.error("Error calculating LP token price:", e);
          return null;
      }
  }

  getAumLimit(): number | null {
      try {
          // Get the first custody to check the limit
          const firstCustody = Object.values(this.custodies)[0];
          if (!firstCustody) return null;

          // max_total_locked_usd is in USD with 6 decimals
          const maxTotalLockedUsd = firstCustody.pricing.maxTotalLockedUsd;
          // If max_total_locked_usd is 0, there is no limit
          if (maxTotalLockedUsd === 0) return null;
          // Convert from 6 decimals to regular USD
          return maxTotalLockedUsd / Math.pow(10, 6);
      } catch (e) {
          console.error("Error getting AUM limit:", e);
          return null;
      }
  }
}
