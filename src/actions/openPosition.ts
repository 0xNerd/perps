import { CustodyAccount } from "@/lib/CustodyAccount";
import { PoolAccount } from "@/lib/PoolAccount";
import { TokenE } from "@/lib/Token";
import {
  manualSendTransaction,
} from "@/utils/TransactionHandlers";
import {
  PERPETUALS_ADDRESS,
  TRANSFER_AUTHORITY,
  USD_DECIMALS,
  createReadPerpetualsProgram,
} from "@/utils/constants";
import { ViewHelper } from "@/utils/viewHelpers";
import { BN } from "@coral-xyz/anchor";
import { PositionSide } from "@/lib/types";
import { TOKEN_PROGRAM_ID, getAssociatedTokenAddress } from "@solana/spl-token";
import { WalletContextState } from "@solana/wallet-adapter-react";
import {
  Connection,
  SystemProgram,
} from "@solana/web3.js";
import { checkIfAccountExists } from "@/utils/retrieveData";
import { UserAccount } from "@/lib/UserAccount";

export const dynamic = 'force-dynamic'

export async function openPositionBuilder(
  walletContextState: WalletContextState,
  connection: Connection,
  pool: PoolAccount,
  payCustody: CustodyAccount,
  positionCustody: CustodyAccount,
  payAmount: number,
  side: PositionSide,
  slippageTolerance: number,
  positionAmountUsd: number,
  getIndexerUserData: () => Promise<UserAccount>,
  setUserData: (userData: UserAccount) => void,
) {
  // Run independent async operations in parallel
  const trader = ViewHelper.getTraderKey(walletContextState.publicKey!);

  const [
    perpetual_program,
    fundingAccount,
    traderExists
  ] = await Promise.all([
    createReadPerpetualsProgram(connection),
    getAssociatedTokenAddress(payCustody.mint, walletContextState.publicKey!),
    checkIfAccountExists(trader, connection)
  ]);

  const positionAccount = ViewHelper.getPositionKey(walletContextState.publicKey!, pool.address, positionCustody.address, side);
  const copyTradingPool = traderExists ? ViewHelper.getCopyPoolKey(trader) : null;
  const user = ViewHelper.getUserKey(walletContextState.publicKey!);

  let methodBuilder = perpetual_program.methods.openPosition({
    collateral: new BN(payAmount * 10 ** payCustody.decimals),
    sizeUsd: new BN(positionAmountUsd! * 10 ** USD_DECIMALS),
    side: side === "long" ? { long: {} } : { short: {} },
    priceSlippage: new BN(Math.floor(slippageTolerance * 10000)),
  }).accountsStrict({
    owner: walletContextState.publicKey!,
    user,
    fundingAccount,
    trader: traderExists ? trader : null,
    transferAuthority: TRANSFER_AUTHORITY,
    perpetuals: PERPETUALS_ADDRESS,
    pool: pool.address,
    position: positionAccount,
    custody: positionCustody.address,
    custodyOracleAccount: positionCustody.oracle.intOracleAccount,
    collateralCustody: payCustody.address,
    collateralCustodyOracleAccount: payCustody.oracle.intOracleAccount,
    collateralCustodyTokenAccount: payCustody.tokenAccount,
    copyTradingPool,
    systemProgram: SystemProgram.programId,
    tokenProgram: TOKEN_PROGRAM_ID,
  });

  try {
    let tx = await methodBuilder.transaction();
    return await manualSendTransaction(
      tx,
      walletContextState.publicKey!,
      connection,
      walletContextState.signTransaction,
      getIndexerUserData,
      setUserData,
      payAmount,
      positionAmountUsd,
      payCustody.getTokenE()
    );
  } catch (err) {
    console.log(err);
    throw err;
  }
}

export async function openPosition(
  walletContextState: WalletContextState,
  connection: Connection,
  pool: PoolAccount,
  payToken: TokenE,
  positionToken: TokenE,
  payAmount: number,
  side: PositionSide,
  slippageTolerance: number,
  positionAmountUsd: number,
  getIndexerUserData: () => Promise<UserAccount>,
  setUserData: (userData: UserAccount) => void,
) {
  const payCustody = pool.getCustodyAccount(payToken)!;
  const positionCustody = pool.getCustodyAccount(positionToken)!;

  return await openPositionBuilder(
    walletContextState,
    connection,
    pool,
    payCustody,
    positionCustody,
    payAmount,
    side,
    slippageTolerance,
    positionAmountUsd,
    getIndexerUserData,
    setUserData,
  );
}
