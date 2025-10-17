import { PoolAccount } from "@/lib/PoolAccount";
import { PositionAccount } from "@/lib/PositionAccount";
import { ViewHelper } from "@/utils/viewHelpers";
import {
  POOL_CONFIG,
  PERPETUALS_ADDRESS,
  TRANSFER_AUTHORITY,
  createReadPerpetualsProgram
} from "@/utils/constants";
import {
  manualSendTransaction
} from "@/utils/TransactionHandlers";
import { BN } from "@coral-xyz/anchor";

import { getAssociatedTokenAddress, TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { WalletContextState } from "@solana/wallet-adapter-react";
import { Connection, PublicKey, SystemProgram } from "@solana/web3.js";

import { checkIfAccountExists } from "@/utils/retrieveData";

import { TokenE } from "@/lib/Token";
import { UserAccount } from "@/lib/UserAccount";


export async function closePosition(
  walletContextState: WalletContextState,
  connection: Connection,
  position: PositionAccount,
  pool: PoolAccount,
  payToken: TokenE,
  positionToken: TokenE,
  slippageTolerance: number,
  getIndexerUserData?: () => Promise<UserAccount>,
  setUserData?: (userData: UserAccount) => void,
) {
  let perpetual_program = createReadPerpetualsProgram(connection);
  let trader = ViewHelper.getTraderKey(walletContextState.publicKey!);
  let traderExists = await checkIfAccountExists(trader, connection);
  let payCustody = pool.getCustodyAccount(payToken)!;
  let custody = pool.getCustodyAccount(positionToken)!;
  // Use custody directly since it's passed as a parameter
  if (!custody || !custody.mint ) {
    throw new Error("Position custody or mint not found");
  }

  
  let methodBuilder = perpetual_program.methods
    .closePosition({
      collateralUsdDelta: new BN(0),
      sizeUsdDelta: new BN(0),
      priceSlippage: new BN(Math.floor(slippageTolerance * 10000)),
    })
    .accountsStrict({
      owner: walletContextState.publicKey!,
      user: ViewHelper.getUserKey(walletContextState.publicKey!),
      receivingAccount: await getAssociatedTokenAddress(
        payCustody.mint,
        walletContextState.publicKey!
      ),
      transferAuthority: TRANSFER_AUTHORITY,
      perpetuals: PERPETUALS_ADDRESS,
      pool: POOL_CONFIG.poolAddress,
      position: new PublicKey(position.address),
      custody: custody.address,
      custodyOracleAccount: custody.oracle.intOracleAccount,
      collateralCustody: payCustody.address,
      collateralCustodyOracleAccount: ViewHelper.getCustodyOracleAccountKey(payCustody.mint),
      collateralCustodyTokenAccount: ViewHelper.getCustodyTokenAccountKey(POOL_CONFIG.poolName, payCustody.mint),
      trader: traderExists ? trader : null,
      copyTradingPool: traderExists ? ViewHelper.getCopyPoolKey(trader) : null,
      systemProgram: SystemProgram.programId,
      tokenProgram: TOKEN_PROGRAM_ID
    })

  try {

    let tx = await methodBuilder.transaction();
    return await manualSendTransaction(
      tx,
      walletContextState.publicKey!,
      connection,
      walletContextState.signTransaction,
      getIndexerUserData,
      setUserData
    );
  } catch (err) {
    console.log(err);
    throw err;
  }
}
