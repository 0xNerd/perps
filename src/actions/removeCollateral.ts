import { CustodyAccount } from "@/lib/CustodyAccount";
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
import { Connection, SystemProgram } from "@solana/web3.js";




export async function removeCollateral(
  walletContextState: WalletContextState,
  connection: Connection,
  position: PositionAccount,
  custody: CustodyAccount,
  payCustody: CustodyAccount,
  withdrawAmount: number
) {
  let perpetual_program = createReadPerpetualsProgram(connection);

  let publicKey = walletContextState.publicKey!;
  // Use custody directly since it's passed as a parameter
  if (!custody || !custody.mint) {
    throw new Error("Position custody or mint not found");
  }
  
  let methodBuilder = perpetual_program.methods
    .removeCollateral({
      collateralUsdDelta: new BN(withdrawAmount * 10 ** payCustody.decimals),
    })
    .accountsStrict({
      owner: publicKey,
      receivingAccount: await getAssociatedTokenAddress(
        payCustody.mint,
        publicKey
      ),
      transferAuthority: TRANSFER_AUTHORITY,
      perpetuals: PERPETUALS_ADDRESS,
      pool: POOL_CONFIG.poolAddress,
      position: position.address,
      custody: custody.address,
      custodyOracleAccount: custody.oracle.intOracleAccount,
      collateralCustody: payCustody.address,
      collateralCustodyOracleAccount: ViewHelper.getCustodyOracleAccountKey(payCustody.mint),
      collateralCustodyTokenAccount: ViewHelper.getCustodyTokenAccountKey(POOL_CONFIG.poolName, payCustody.mint),
      systemProgram: SystemProgram.programId,
      tokenProgram: TOKEN_PROGRAM_ID
    })

  try {

    let tx = await methodBuilder.transaction();
    return await manualSendTransaction(
      tx,
      publicKey,
      connection,
      walletContextState.signTransaction,
    );
  } catch (err) {
    console.log(err);
    throw err;
  }
}
