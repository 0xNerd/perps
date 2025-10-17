import { getTokenAddress, TokenE } from "@/lib/Token";
import {
  createReadPerpetualsProgram,
  PERPETUALS_ADDRESS,
  POOL_CONFIG,
  TRANSFER_AUTHORITY,
} from "@/utils/constants";
import { manualSendTransaction } from "@/utils/TransactionHandlers";

import { BN } from "@coral-xyz/anchor";
import {

  getAssociatedTokenAddress,

  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import {  WalletContextState } from "@solana/wallet-adapter-react";
import {
  Connection,
  Transaction,
} from "@solana/web3.js";

export async function removeLiquidity(
  walletContextState: WalletContextState,
  connection: Connection,
  payToken: TokenE,
  liquidityAmountIn: number,
  minAmountOut: number,
  slippage = 10
) {
  console.log('removeLiquidity', liquidityAmountIn, minAmountOut)
  let perpetual_program = createReadPerpetualsProgram(connection);


  let lpTokenAccount = await getAssociatedTokenAddress(
    POOL_CONFIG.lpTokenMint,
    walletContextState.publicKey!
  );

  const payTokenCustody = POOL_CONFIG.custodies.find(i => i.mintKey.toBase58()=== getTokenAddress(payToken));
  if(!payTokenCustody){
    throw "poolTokenCustody  not found";
  }

  let userCustodyTokenAccount = await getAssociatedTokenAddress(
    payTokenCustody.mintKey!,
    walletContextState.publicKey!
  );

  let custodyAccountMetas = [];
  let custodyOracleAccountMetas = [];
  for (const custody of POOL_CONFIG.custodies) {
    custodyAccountMetas.push({
      pubkey: custody.custodyAccount,
      isSigner: false,
      isWritable: false,
    });

    custodyOracleAccountMetas.push({
      pubkey: custody.intOracleAddress,
      isSigner: false,
      isWritable: false,
    });
  }



  let transaction = new Transaction();

  try {

    if (liquidityAmountIn) {
      let lpAmount = new BN(liquidityAmountIn * 10 ** POOL_CONFIG.lpDecimals);
      let minAmountOutBN = (new BN(minAmountOut * 10** payTokenCustody.decimals)).mul(new BN(100-slippage)).div(new BN(100));

      console.log(">> minAmountOutBN:",minAmountOutBN.toString())
      let removeLiquidityTx = await perpetual_program.methods
        .removeLiquidity({ 
            lpAmountIn : lpAmount,
            minAmountOut : minAmountOutBN
         })
        .accountsStrict({
          owner: walletContextState.publicKey!,
          receivingAccount: userCustodyTokenAccount, // user token account for custody token account
          lpTokenAccount,
          transferAuthority: TRANSFER_AUTHORITY,
          perpetuals: PERPETUALS_ADDRESS,
          pool: POOL_CONFIG.poolAddress,
          custody: payTokenCustody.custodyAccount,
          custodyOracleAccount: payTokenCustody.intOracleAddress,
          custodyTokenAccount: payTokenCustody.tokenAccount,
          lpTokenMint: POOL_CONFIG.lpTokenMint,
          tokenProgram: TOKEN_PROGRAM_ID,
        })
        .remainingAccounts([...custodyAccountMetas, ...custodyOracleAccountMetas])
        .transaction();
      transaction = transaction.add(removeLiquidityTx);
    }

    // console.log("add liquidity tx", transaction);
    // console.log("tx keys");

    if (transaction.instructions.length > 0) {
      for (let i = 0; i < transaction.instructions[0]!.keys.length; i++) {
        console.log("key",i,transaction.instructions[0]!.keys[i]?.pubkey.toString());
      }
    }
    await manualSendTransaction(
      transaction,
      walletContextState.publicKey!,
      connection,
      walletContextState.signTransaction
    );
  } catch (err) {
    console.log(err);
    throw err;
  }
}
