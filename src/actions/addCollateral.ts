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
} from "@/utils/constants";
import { BN } from "@coral-xyz/anchor";
import { PositionSide } from "@/lib/types";
import { TOKEN_PROGRAM_ID, getAssociatedTokenAddress } from "@solana/spl-token";
import { WalletContextState } from "@solana/wallet-adapter-react";
import {
  Connection,
  SystemProgram,
  PublicKey,
} from "@solana/web3.js";

export const dynamic = 'force-dynamic'

export async function addCollateralBuilder(
  walletContextState: WalletContextState,
  connection: Connection,
  position: PublicKey,
  pool: PoolAccount,
  payCustody: CustodyAccount,
  positionCustody: CustodyAccount,
  payAmount: number,
  side: PositionSide,
  slippageTolerance: number,
) {
  let perpetual_program = createReadPerpetualsProgram(connection);

  let methodBuilder = perpetual_program.methods.addCollateral({
    collateral: new BN(payAmount * 10 ** payCustody.decimals),
    size: new BN(0),
    side: side === "long" ? { long: {} } : { short: {} },
    priceSlippage: new BN(Math.floor(slippageTolerance * 10000)),
  }).accountsStrict({
    owner: walletContextState.publicKey!,
    fundingAccount: await getAssociatedTokenAddress(
      payCustody.mint,
      walletContextState.publicKey!
    ),
    transferAuthority: TRANSFER_AUTHORITY,
    perpetuals: PERPETUALS_ADDRESS,
    pool: pool.address,
    position: position,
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
    const txid = await manualSendTransaction(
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

export async function addCollateral(
  walletContextState: WalletContextState,
  connection: Connection,
  position: PublicKey,
  pool: PoolAccount,
  payToken: TokenE,
  positionToken: TokenE,
  payAmount: number,
  side: PositionSide,
  slippageTolerance: number,
) {
  let payCustody = pool.getCustodyAccount(payToken)!;
  let positionCustody = pool.getCustodyAccount(positionToken)!;

  return await addCollateralBuilder(
    walletContextState,
    connection,
    position,
    pool,
    payCustody,
    positionCustody,
    payAmount,
    side,
    slippageTolerance,
  );
}
