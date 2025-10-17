import { PoolAccount } from "@/lib/PoolAccount";
import { ViewHelper } from "@/utils/viewHelpers";
import {
  PERPETUALS_ADDRESS,
  createReadPerpetualsProgram
} from "@/utils/constants";
import {
  manualSendTransaction
} from "@/utils/TransactionHandlers";
import { BN } from "@coral-xyz/anchor";
import { TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { WalletContextState } from "@solana/wallet-adapter-react";
import { Connection, SystemProgram, PublicKey } from "@solana/web3.js";
import { OrderAccount } from "@/lib/OrderAccount";
import { TokenE } from "@/lib/Token";
import { UserAccount } from "@/lib/UserAccount";



export async function cancelTriggerOrder(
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

  const positionRequest = ViewHelper.getPositionRequestKey(walletContextState.publicKey!, custody.address, payCustody.address, new PublicKey(order.positionKey!), new BN(order.counter));
  const positionRequestAta = ViewHelper.getPositionRequestAtaKey(walletContextState.publicKey!, custody.address, new PublicKey(order.positionKey!), positionRequest);


  let methodBuilder = perpetual_program.methods
    .cancelTpSl()
    .accountsStrict({
      owner: walletContextState.publicKey!,
      perpetuals: PERPETUALS_ADDRESS,
      pool: pool.address,
      position: new PublicKey(order.positionKey!),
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
