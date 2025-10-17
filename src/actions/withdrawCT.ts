import { getTokenAddress, TokenE } from "@/lib/Token";
import {
  createReadPerpetualsProgram,
  PERPETUALS_ADDRESS,
  POOL_CONFIG,
  TRANSFER_AUTHORITY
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
} from "@solana/web3.js";
import { ViewHelper } from "@/utils/viewHelpers";
import { UserAccount } from "@/lib/UserAccount";

export async function withdrawCopyTradePool(
  walletContextState: WalletContextState,
  trader: PublicKey,
  connection: Connection,
  amountUsd: number,
  payToken: TokenE,
  entireDeposit: boolean,
  getIndexerUserData: () => Promise<UserAccount>,
  setUserData: (userData: UserAccount) => void,
) {
  let perpetual_program = createReadPerpetualsProgram(connection);

  // USDC custody
  const payTokenCustody = POOL_CONFIG.custodies.find(i => i.mintKey.toBase58()=== getTokenAddress(payToken));
  if(!payTokenCustody){
    throw "payTokenCustody  not found";
  }

  let userCustodyTokenAccount = await getAssociatedTokenAddress(
    payTokenCustody.mintKey!,
    walletContextState.publicKey!
  );


  let methodBuilder = perpetual_program.methods
    .copyAndWithdraw({ 
      collateralUsdDelta: new BN(amountUsd),
      entireDeposit: entireDeposit
     })
    .accountsStrict({
      owner: walletContextState.publicKey!,
      receivingAccount: userCustodyTokenAccount, // user token account for custody token account
      deposit: ViewHelper.getDepositKey(walletContextState.publicKey!, trader),
      transferAuthority: TRANSFER_AUTHORITY,
      perpetuals: PERPETUALS_ADDRESS,
      pool: POOL_CONFIG.poolAddress,
      copyTradingPool: ViewHelper.getCopyPoolKey(trader),
      trader,
      collateralCustody: payTokenCustody.custodyAccount,
      collateralCustodyOracleAccount: payTokenCustody.intOracleAddress,
      collateralCustodyTokenAccount: payTokenCustody.tokenAccount,
      tokenProgram: TOKEN_PROGRAM_ID,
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
