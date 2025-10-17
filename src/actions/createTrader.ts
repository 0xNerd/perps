import {
  createReadPerpetualsProgram,
  PERPETUALS_ADDRESS,
  POOL_CONFIG,
} from "@/utils/constants";
import { manualSendTransaction } from "@/utils/TransactionHandlers";

import {
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import { WalletContextState } from "@solana/wallet-adapter-react";
import {
  Connection,
  SystemProgram,
} from "@solana/web3.js";
import { ViewHelper } from "@/utils/viewHelpers";
import { PoolAccount } from "@/lib/PoolAccount";
import { TokenE } from "@/lib/Token";

export async function createTrader(
  walletContextState: WalletContextState,
  connection: Connection,
  pool: PoolAccount,
): Promise<string> {
  let perpetual_program = createReadPerpetualsProgram(connection);
  const trader = ViewHelper.getTraderKey(walletContextState.publicKey!);
  let payCustody = pool.getCustodyAccount(TokenE.USDC)!;

  let methodBuilder = perpetual_program.methods
    .createTrader()
    .accountsStrict({
      owner: walletContextState.publicKey!,
      perpetuals: PERPETUALS_ADDRESS,
      pool: POOL_CONFIG.poolAddress,
      collateralCustody: payCustody.address,
      copyTradingPool: ViewHelper.getCopyPoolKey(trader),
      trader: trader,
      tokenProgram: TOKEN_PROGRAM_ID,
      systemProgram: SystemProgram.programId,
      treasury: POOL_CONFIG.treasury
    })

  try {
    let tx = await methodBuilder.transaction();
    let txid = await manualSendTransaction(
      tx,
      walletContextState.publicKey!,
      connection,
      walletContextState.signTransaction
    );
    return txid;
  } catch (err) {
    console.log(err);
    throw err;
  }
}
