import { CustodyAccount } from "@/lib/CustodyAccount";
import { PoolAccount } from "@/lib/PoolAccount";
import { TokenE } from "@/lib/Token";
import {
  manualSendTransaction,
} from "@/utils/TransactionHandlers";
import {
  PERPETUALS_ADDRESS,
  TRANSFER_AUTHORITY,
  createReadPerpetualsProgram,
  USD_DECIMALS,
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
import { UserAccount } from "@/lib/UserAccount";

export const dynamic = 'force-dynamic'

export async function addLimitOrderBuilder(
  walletContextState: WalletContextState,
  connection: Connection,
  pool: PoolAccount,
  payCustody: CustodyAccount,
  positionCustody: CustodyAccount,
  payAmount: number,
  positionAmountUsd: number,
  price: number,
  side: PositionSide,
  slippageTolerance: number,
  getIndexerUserData: () => Promise<UserAccount>,
  setUserData: (userData: UserAccount) => void,
) {
  // Create these in parallel since they don't depend on each other
  const [
    perpetual_program,
    userCustodyTokenAccount
  ] = await Promise.all([
    createReadPerpetualsProgram(connection),
    getAssociatedTokenAddress(payCustody.mint, walletContextState.publicKey!)
  ]);

  const position = ViewHelper.getPositionKey(
    walletContextState.publicKey!, 
    pool.address, 
    positionCustody.address, 
    side
  );

  const counter = ViewHelper.getNextPositionRequestCounter();
  // Generate these keys synchronously since they're fast operations
  const positionRequest = ViewHelper.getPositionRequestKey(
    walletContextState.publicKey!, 
    positionCustody.address, 
    payCustody.address, 
    position, 
    counter
  );
  const positionRequestAta = ViewHelper.getPositionRequestAtaKey(
    walletContextState.publicKey!, 
    positionCustody.address, 
    position, 
    positionRequest
  );

  const user = ViewHelper.getUserKey(walletContextState.publicKey!);

  const triggerPrice = new BN(price * 10 ** USD_DECIMALS);  

  let methodBuilder = perpetual_program.methods.addLimitOrder({
      sizeUsd: new BN(positionAmountUsd * 10 ** USD_DECIMALS),
      collateral: new BN(payAmount * 10 ** payCustody.decimals),
      side: side === "long" ? { long: {} } : { short: {} },
      triggerPrice,
      triggerAboveThreshold: side === "short",
      counter: counter,
      requestTime: new BN(Date.now() / 1000),
      priceSlippage: new BN(slippageTolerance * 10000)
    }).accountsStrict({
    owner: walletContextState.publicKey!,
    user,
    fundingAccount: userCustodyTokenAccount,
    transferAuthority: TRANSFER_AUTHORITY,
    perpetuals: PERPETUALS_ADDRESS,
    pool: pool.address,
    position,
    positionRequest,
    positionRequestAta,
    desiredMint: payCustody.mint,
    custody: positionCustody.address,
    custodyOracleAccount: positionCustody.oracle.intOracleAccount,
    collateralCustody: payCustody.address,
    collateralCustodyOracleAccount: payCustody.oracle.intOracleAccount,
    collateralCustodyTokenAccount: payCustody.tokenAccount,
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
      payCustody.getTokenE(),
    );
  } catch (err) {
    console.log(err);
    throw err;
  }
}

export async function addLimitOrder(
  walletContextState: WalletContextState,
  connection: Connection,
  pool: PoolAccount,
  payToken: TokenE,
  positionToken: TokenE,
  payAmount: number,
  positionAmount: number,
  price: number,
  side: PositionSide,
  slippageTolerance: number,
  getIndexerUserData: () => Promise<UserAccount>,
  setUserData: (userData: UserAccount) => void,
) {
  let payCustody = pool.getCustodyAccount(payToken)!;
  let positionCustody = pool.getCustodyAccount(positionToken)!;

  return await addLimitOrderBuilder(
    walletContextState,
    connection,
    pool,
    payCustody,
    positionCustody,
    payAmount,
    positionAmount,
    price,
    side,
    slippageTolerance,
    getIndexerUserData,
    setUserData
  );
}
