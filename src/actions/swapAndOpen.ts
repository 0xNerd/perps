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
  USD_DECIMALS
} from "@/utils/constants";
import { ViewHelper } from "@/utils/viewHelpers";
import { BN } from "@coral-xyz/anchor";
import { PositionSide } from "@/lib/types";
import { TOKEN_PROGRAM_ID, getAssociatedTokenAddress } from "@solana/spl-token";
import { WalletContextState } from "@solana/wallet-adapter-react";
import {
  Connection,
  SystemProgram,
  ComputeBudgetProgram,
  TransactionInstruction
} from "@solana/web3.js";
import { checkIfAccountExists } from "@/utils/retrieveData";
import { UserAccount } from "@/lib/UserAccount";

export const dynamic = 'force-dynamic'

export async function swapAndOpenBuilder(
  walletContextState: WalletContextState,
  connection: Connection,
  pool: PoolAccount,
  collateralCustody: CustodyAccount,
  payCustody: CustodyAccount,
  positionCustody: CustodyAccount,
  payAmount: number,
  positionAmountUsd: number, // for adding to existing position
  side: PositionSide,
  slippageTolerance: number,
  getIndexerUserData: () => Promise<UserAccount>,
  setUserData: (userData: UserAccount) => void,
) {
  // console.log("in open position");

  let perpetual_program = createReadPerpetualsProgram(connection);

  // Use static methods directly
  let trader = ViewHelper.getTraderKey(walletContextState.publicKey!);
  // Resolve accounts in parallel
  const [traderExists, ownerAta, fundingAccount] = await Promise.all([
    checkIfAccountExists(trader, connection),
    getAssociatedTokenAddress(collateralCustody.mint, walletContextState.publicKey!),
    getAssociatedTokenAddress(payCustody.mint, walletContextState.publicKey!)
  ]);
  let positionAccount = ViewHelper.getPositionKey(walletContextState.publicKey!, pool.address, positionCustody.address, side);
  const counter = ViewHelper.getNextPositionRequestCounter();
  const positionRequest = ViewHelper.getPositionRequestKey(walletContextState.publicKey!, positionCustody.address, collateralCustody.address, positionAccount, counter);
  const positionRequestAta = ViewHelper.getPositionRequestAtaKey(walletContextState.publicKey!, positionCustody.address, positionAccount, positionRequest);

  let preInstructions: TransactionInstruction[] = [];
  const computeIx = ComputeBudgetProgram.setComputeUnitLimit({ units: 1_400_000 });
  preInstructions.push(computeIx);
  // Close any existing position request
  let closePositionRequestIx = await perpetual_program.methods.closePositionRequest({})
    .accountsStrict({
      keeper: walletContextState.publicKey!,
      owner: walletContextState.publicKey!,
      transferAuthority: TRANSFER_AUTHORITY,
      ownerAta: ownerAta,
      perpetuals: PERPETUALS_ADDRESS,
      pool: pool.address,
      position: positionAccount,
      positionRequest: positionRequest,
      positionRequestAta: positionRequestAta,
      systemProgram: SystemProgram.programId,
      tokenProgram: TOKEN_PROGRAM_ID,
    }).instruction();
  let preSwapIx = await perpetual_program.methods.preSwap({
    side: side === "long" ? { long: {} } : { short: {} },
  }).accountsStrict({
    owner: walletContextState.publicKey!,
    user: ViewHelper.getUserKey(walletContextState.publicKey!),
    transferAuthority: TRANSFER_AUTHORITY,
    perpetuals: PERPETUALS_ADDRESS,
    pool: pool.address,
    position: positionAccount,
    collateralCustody: collateralCustody.address,
    custody: positionCustody.address,
    systemProgram: SystemProgram.programId,
    tokenProgram: TOKEN_PROGRAM_ID,
  }).instruction();
  preInstructions.push(preSwapIx);
  // Cache ViewHelper results to avoid recalculation
  const userKey = ViewHelper.getUserKey(walletContextState.publicKey!);
  const copyPoolKey = traderExists ? ViewHelper.getCopyPoolKey(trader) : null;

  let methodBuilder = perpetual_program.methods.swapAndOpen({
    collateralIn: new BN(payAmount * 10 ** payCustody.decimals),
    sizeUsd: new BN(positionAmountUsd * 10 ** USD_DECIMALS),
    side: side === "long" ? { long: {} } : { short: {} },
    priceSlippage: new BN(Math.floor(slippageTolerance * 10000)),
    counter,
    minAmountOut: new BN(0),
  }).accountsStrict({
    owner: walletContextState.publicKey!,
    user: userKey,
    trader: traderExists ? trader : null,
    fundingAccount: fundingAccount,
    transferAuthority: TRANSFER_AUTHORITY,
    perpetuals: PERPETUALS_ADDRESS,
    pool: pool.address,
    position: positionAccount,
    positionRequest: positionRequest,
    positionRequestAta: positionRequestAta,
    desiredMint: collateralCustody.mint,
    custody: positionCustody.address,
    collateralCustody: collateralCustody.address,
    custodyOracleAccount: positionCustody.oracle.intOracleAccount,
    collateralCustodyOracleAccount: collateralCustody.oracle.intOracleAccount,
    collateralCustodyTokenAccount: collateralCustody.tokenAccount,
    receivingCustody: payCustody.address,
    receivingCustodyOracleAccount: payCustody.oracle.intOracleAccount,
    receivingCustodyTokenAccount: payCustody.tokenAccount,
    copyTradingPool: copyPoolKey,
    systemProgram: SystemProgram.programId,
    tokenProgram: TOKEN_PROGRAM_ID,
  })
  .preInstructions(preInstructions)
  .postInstructions([closePositionRequestIx]);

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

export async function swapAndOpen(
  walletContextState: WalletContextState,
  connection: Connection,
  pool: PoolAccount,
  payToken: TokenE,
  positionToken: TokenE,
  payAmount: number,
  positionAmountUsd: number,
  side: PositionSide,
  slippageTolerance: number,
  getIndexerUserData: () => Promise<UserAccount>,
  setUserData: (userData: UserAccount) => void,
) {
  const [payCustody, positionCustody] = [
    pool.getCustodyAccount(payToken),
    pool.getCustodyAccount(positionToken)
  ];

  if (!payCustody || !positionCustody) {
    throw new Error('Invalid custody accounts');
  }

  return swapAndOpenBuilder(
    walletContextState,
    connection,
    pool,
    positionCustody, // collateralCustody is same as positionCustody
    payCustody,
    positionCustody,
    payAmount,
    positionAmountUsd,
    side,
    slippageTolerance,
    getIndexerUserData,
    setUserData
  );
}
