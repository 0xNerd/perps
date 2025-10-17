import { CustodyAccount } from "@/lib/CustodyAccount";
import { PoolAccount } from "@/lib/PoolAccount";
import { TokenE } from "@/lib/Token";
import {
  manualSendTransaction,
} from "@/utils/TransactionHandlers";
import {
  PERPETUALS_ADDRESS,
  USD_DECIMALS,
  createReadPerpetualsProgram,
} from "@/utils/constants";

import { ViewHelper } from "@/utils/viewHelpers";
import { BN } from "@coral-xyz/anchor";

import { WalletContextState } from "@solana/wallet-adapter-react";
import {
  Connection,
  PublicKey,
} from "@solana/web3.js";
import { OrderAccount } from "@/lib/OrderAccount";
import { UserAccount } from "@/lib/UserAccount";

export const dynamic = 'force-dynamic'

export async function editLimitOrderBuilder(
  walletContextState: WalletContextState,
  connection: Connection,
  pool: PoolAccount,
  payCustody: CustodyAccount,
  positionCustody: CustodyAccount,
  price: number,
  order: OrderAccount,
  getIndexerUserData: () => Promise<UserAccount>,
  setUserData: (userData: UserAccount) => void,
) {

  // console.log("in open position");
  let perpetual_program = createReadPerpetualsProgram(connection);
  const side = order.side === 'Long' ? 'long' : 'short';
  const positionRequest = ViewHelper.getPositionRequestKey(walletContextState.publicKey!, positionCustody.address, payCustody.address, new PublicKey(order.position?.address!), new BN(order.counter));
  const position = ViewHelper.getPositionKey(walletContextState.publicKey!, pool.address, positionCustody.mint, side);
  const triggerPrice = new BN(price * 10 ** USD_DECIMALS);

  let methodBuilder = perpetual_program.methods.editLimitOrder({
    updatedTriggerPrice: triggerPrice,
    side: side === "long" ? { long: {} } : side === "short" ? { short: {} } : side === "none" ? { none: {} } : { none: {} },
  }).accountsStrict({
    owner: walletContextState.publicKey!,
    perpetuals: PERPETUALS_ADDRESS,
    pool: pool.address,
    position,
    positionRequest,
    custody: positionCustody.address,
    custodyOracleAccount: positionCustody.oracle.intOracleAccount,
    collateralCustody: payCustody.address,
    collateralCustodyOracleAccount: payCustody.oracle.intOracleAccount,
  });

  try {

    let tx = await methodBuilder.transaction();
    const txid = await manualSendTransaction(
      tx,
      walletContextState.publicKey!,
      connection,
      walletContextState.signTransaction,
      getIndexerUserData,
      setUserData
    );
    return txid;
  } catch (err) {
    console.log(err);
    throw err;
  }
}

export async function editLimitOrder(
  walletContextState: WalletContextState,
  connection: Connection,
  pool: PoolAccount,
  payToken: TokenE,
  positionToken: TokenE,
  price: number,
  order: OrderAccount,
  getIndexerUserData: () => Promise<UserAccount>,
  setUserData: (userData: UserAccount) => void,
) {

  let payCustody = pool.getCustodyAccount(payToken)!;

  let positionCustody = pool.getCustodyAccount(positionToken)!;

  return await editLimitOrderBuilder(
    walletContextState,
    connection,
    pool,
    payCustody,
    positionCustody,
    price,
    order,
    getIndexerUserData,
    setUserData
  );
}
