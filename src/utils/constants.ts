import { Perpetuals } from "@/target/types/perpetuals";
import PerpetualsIDL from "@/target/idl/perpetuals.json";
import { useMemo } from "react";
import { useAnchorWallet, useConnection } from "@solana/wallet-adapter-react";
import { AnchorProvider, Program, Wallet } from "@coral-xyz/anchor";
import { Connection, Keypair, PublicKey, Cluster } from "@solana/web3.js";
import { PoolConfig } from "./PoolConfig";
import { useSettingsStore } from "@/stores/useSettingsStore";

export const PERCENTAGE_DECIMALS = 4; // stableCoinPercentage
export const RATE_DECIMALS = 9; // borow rate 
export const PRICE_DECIMALS = 6; // 
export const USD_DECIMALS = 6; // 
export const BPS_DECIMALS = 4; // 
export const BPS_POWER = Math.pow(10, BPS_DECIMALS); // 10000
export const RATE_POWER = Math.pow(10, RATE_DECIMALS); // 1_000_000_000
export const MIN_PRICE_MULTIPLIER = 0.5; // 50% of current price
export const BUFFER_PERCENTAGE = 0.001; // 0.1% buffer from current price

export const CLUSTER: Cluster = process.env.NEXT_CLUSTER as Cluster || 'devnet';
export const DEFAULT_POOL: string = process.env.NEXT_DEFAULT_POOL || 'TestPool2';

export const POOL_CONFIG = PoolConfig.fromIdsByName(DEFAULT_POOL, CLUSTER);

export const PERPETUALS_PROGRAM_ID = new PublicKey(POOL_CONFIG.programId);

export const USDC_MINT_ADDRESS = POOL_CONFIG.tokens.find(i => i.symbol=='USDC')?.mintKey?.toBase58() ?? "NOT_FOUND_IN_CONFIG";
export const BTC_MINT_ADDRESS = POOL_CONFIG.tokens.find(i => i.symbol=='BTC')?.mintKey?.toBase58() ?? "NOT_FOUND_IN_CONFIG";


export const PERPETUALS_ADDRESS = PublicKey.findProgramAddressSync(
  [Buffer.from("perpetuals")],
  new PublicKey(PerpetualsIDL.address)
)[0];

export const TRANSFER_AUTHORITY = PublicKey.findProgramAddressSync(
  [Buffer.from("transfer_authority")],
  new PublicKey(PerpetualsIDL.address)
)[0];

export const createReadPerpetualsProgram = (connection: Connection) => {
  return new Program<Perpetuals>(
    PerpetualsIDL as Perpetuals, 
    { connection }
  );
};
