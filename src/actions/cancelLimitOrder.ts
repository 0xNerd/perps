import { PoolAccount } from "@/lib/PoolAccount";
import { ViewHelper } from "@/utils/viewHelpers";
import {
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
import { OrderAccount } from "@/lib/OrderAccount";
import { TokenE } from "@/lib/Token";
import { UserAccount } from "@/lib/UserAccount";



export async function cancelLimitOrder(
  walletContextState: WalletContextState,
  connection: Connection,
  pool: PoolAccount,
  order: OrderAccount,
  payToken: TokenE,
  positionToken: TokenE,
  getIndexerUserData: () => Promise<UserAccount>,
  setUserData: (userData: UserAccount) => void,
) {
  let perpetual_program = createReadPerpetualsProgram(connection);
  let payCustody = pool.getCustodyAccount(payToken)!;

  let custody = pool.getCustodyAccount(positionToken)!;
  // Use custody directly since it's passed as a parameter
  if (!custody || !custody.mint) {
    throw new Error("Position custody or mint not found");
  }
  const side = order.side === 'Long' ? 'long' : 'short';

  const position = ViewHelper.getPositionKey(walletContextState.publicKey!, pool.address, custody.address, side);
  const positionRequest = ViewHelper.getPositionRequestKey(walletContextState.publicKey!, custody.address, payCustody.address, position, new BN(order.counter));
  const positionRequestAta = ViewHelper.getPositionRequestAtaKey(walletContextState.publicKey!, custody.address, position, positionRequest);


  let methodBuilder = perpetual_program.methods
    .cancelLimitOrder({})
    .accountsStrict({
      owner: walletContextState.publicKey!,
      ownerAta: await getAssociatedTokenAddress(
        payCustody.mint,
        walletContextState.publicKey!
      ),
      transferAuthority: TRANSFER_AUTHORITY,
      perpetuals: PERPETUALS_ADDRESS,
      pool: pool.address,
      position: position,
      positionRequest,
      positionRequestAta,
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
