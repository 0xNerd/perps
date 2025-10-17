import { getTokenAddress, TokenE } from "@/lib/Token";
import {
  createReadPerpetualsProgram,
  PERPETUALS_ADDRESS,
  POOL_CONFIG,
} from "@/utils/constants";
import { manualSendTransaction } from "@/utils/TransactionHandlers";
import { BN } from "@coral-xyz/anchor";
import {
  getAssociatedTokenAddress,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import { WalletContextState } from "@solana/wallet-adapter-react";
import {
  Connection,
  PublicKey,
  SystemProgram,
} from "@solana/web3.js";
import { ViewHelper } from "@/utils/viewHelpers";

export async function depositCopyTradePool(
  walletContextState: WalletContextState,
  trader: PublicKey,
  connection: Connection,
  payToken: TokenE,
  tokenAmount: number,
): Promise<string> {
  let perpetual_program = createReadPerpetualsProgram(connection);

  const payTokenCustody = POOL_CONFIG.custodies.find(i => i.mintKey.toBase58()=== getTokenAddress(payToken));
  if(!payTokenCustody){
    throw "payTokenCustody  not found";
  }
  
  if (!tokenAmount) {
    throw "tokenAmount in correct";
  }

  let userCustodyTokenAccount = await getAssociatedTokenAddress(
    payTokenCustody.mintKey!,
    walletContextState.publicKey!
  );

  const amountBN = new BN(tokenAmount * 10 ** payTokenCustody.decimals);

  let methodBuilder = perpetual_program.methods
    .copyAndDeposit({ 
      collateral: amountBN,
     })
    .accountsStrict({
      owner: walletContextState.publicKey!,
      fundingAccount: userCustodyTokenAccount, // user token account for custody token account
      deposit: ViewHelper.getDepositKey(walletContextState.publicKey!, trader),
      perpetuals: PERPETUALS_ADDRESS,
      pool: POOL_CONFIG.poolAddress,
      copyTradingPool: ViewHelper.getCopyPoolKey(trader),
      trader,
      collateralCustody: payTokenCustody.custodyAccount,
      collateralCustodyOracleAccount: payTokenCustody.intOracleAddress,
      collateralCustodyTokenAccount: payTokenCustody.tokenAccount,
      tokenProgram: TOKEN_PROGRAM_ID,
      systemProgram: SystemProgram.programId,
    })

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
