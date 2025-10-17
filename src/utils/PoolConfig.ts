import { Address } from '@coral-xyz/anchor';
import { Cluster, PublicKey } from '@solana/web3.js';
import { CLUSTER, DEFAULT_POOL } from './constants';
import { poolConfigs } from './perpetuals';

export interface CustodyConfig {
  custodyAccount: PublicKey;
  tokenAccount: PublicKey;
  symbol: string;
  mintKey: PublicKey;
  decimals: number;
  isStable: boolean,
  intOracleAddress: PublicKey;
  extOracleAddress: PublicKey;
}
type Token = {
  symbol: string;
  mintKey: PublicKey;
  decimals: number;
  isStable: boolean;
  pythTicker: string;
  pythId: string;
};

export class PoolConfig {
  constructor(
    public programId: PublicKey,
    public cluster: Cluster,
    public poolName: string,
    public poolAddress: PublicKey,
    public lpTokenMint: PublicKey,
    public lpDecimals: number,
    public lpSymbol: string,
    public perpetuals: PublicKey,


    public tokens: Token[],

    public custodies: CustodyConfig[],

    public treasury: PublicKey
  ) { }

  public getAllTokenMints(): PublicKey[] {
    return Array.from(
      this.tokens.map((token) => new PublicKey(token.mintKey)),
    );
  }

  public getNonStableTokens(): PublicKey[] {
    return Array.from(
      this.tokens
        .filter((token) => !token.isStable)
        .map((token) => new PublicKey(token.mintKey)),
    );
  }

  public getAllCustodies(): PublicKey[] {
    return Array.from(
      this.custodies.map((custody) => new PublicKey(custody.custodyAccount)),
    );
  }

  public getNonStableCustodies(): PublicKey[] {
    return Array.from(
      this.custodies
        .filter((custody) => !custody.isStable)
        .map((custody) => new PublicKey(custody.custodyAccount)),
    );
  }

  public getLpSymbol(): string {
    return this.lpSymbol;
  }

  public getPythId(symbol: string): string {
    const token = this.tokens.find(t => t.symbol === symbol);
    if (!token) throw new Error(`No token found for symbol ${symbol}`);
    return token.pythId;
  }

  public getPythTicker(symbol: string): string {
    const token = this.tokens.find(t => t.symbol === symbol);
    if (!token) throw new Error(`No token found for symbol ${symbol}`);
    return token.pythTicker;
  }

  static getAllPoolConfigs(): PoolConfig[] {
    return poolConfigs.pools.map(p => this.fromIdsByName(p.poolName, CLUSTER))
  }

  static getCustodyConfig(custodyAccountPk: Address) {
    // console.log('custodyAccountPk :>> ', custodyAccountPk.toString());
    return this.fromIdsByName(DEFAULT_POOL, CLUSTER).custodies.find(f => f.custodyAccount.toBase58() === custodyAccountPk.toString())
  }

  static getTokensInPool(name: string, cluster: Cluster): Token[] {
    const poolConfig = poolConfigs.pools.find((pool) => pool['poolName'] === name && cluster === pool['cluster']);
    if (!poolConfig) throw new Error(`No pool config ${name} found in Ids!`);
    const tokens = poolConfig['tokens'].map(i => {
      return {
        ...i,
        mintKey: new PublicKey(i.mintKey),
      }
    })
    return tokens
  }

  static fromIdsByName(name: string, cluster: Cluster): PoolConfig {
    const poolConfig = poolConfigs.pools.find((pool) => pool['poolName'] === name && cluster === pool['cluster']);
    
    if (!poolConfig) throw new Error(`No pool config ${name} found in Ids!`);
    
    // Map tokens with proper PublicKey conversion
    const tokens = poolConfig['tokens'].map(i => {
        return {
            ...i,
            mintKey: new PublicKey(i.mintKey),
        }
    });
    
    // Map custodies with proper PublicKey conversion
    const custodies = poolConfig['custodies'].map(i => {
        return {
            ...i,
            custodyAccount: new PublicKey(i.custodyAccount),
            tokenAccount: new PublicKey(i.tokenAccount),
            mintKey: new PublicKey(i.mintKey),
            intOracleAddress: new PublicKey(i.intOracleAddress),
            extOracleAddress: new PublicKey(i.extOracleAddress),
        }
    });

    return new PoolConfig(
        new PublicKey(poolConfig.programId),
        poolConfig.cluster as Cluster,
        poolConfig.poolName,
        new PublicKey(poolConfig.poolAddress),
        new PublicKey(poolConfig.lpTokenMint),
        poolConfig.lpDecimals,
        poolConfig.lpSymbol,
        new PublicKey(poolConfig.perpetuals),
        tokens,
        custodies,
        new PublicKey(poolConfig.treasury)
    );
  }

  static fromIdsByPk(poolPk: PublicKey, cluster: Cluster): PoolConfig {
    const poolConfig = poolConfigs.pools.find(
      (pool) => pool['poolAddress'] === poolPk.toString() && cluster === pool['cluster'],
    );
    if (!poolConfig)
      throw new Error(`No pool config ${poolPk.toString()} found in Ids!`);

      const tokens = poolConfig['tokens'].map(i => {
        return {
          ...i,
          mintKey : new PublicKey(i.mintKey)
        }
      })
      const custodies = poolConfig['custodies'].map(i => {
        return {
          ...i,
          custodyAccount : new PublicKey(i.custodyAccount),
          tokenAccount : new PublicKey(i.tokenAccount),
          mintKey : new PublicKey(i.mintKey),
          intOracleAddress : new PublicKey(i.intOracleAddress),
          extOracleAddress : new PublicKey(i.extOracleAddress),
        }
      })

    return new PoolConfig(
      new PublicKey(poolConfig.programId),
      poolConfig.cluster as Cluster,
      poolConfig.poolName,
      new PublicKey(poolConfig.poolAddress),
      new PublicKey(poolConfig.lpTokenMint),
      poolConfig.lpDecimals,
      poolConfig.lpSymbol,
      new PublicKey(poolConfig.perpetuals),
      tokens,
      custodies,
      new PublicKey(poolConfig.treasury)
    );
  }

}
