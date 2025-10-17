import { getTokenAddress, TokenE } from "@/lib/Token";
import {
  createReadPerpetualsProgram,
  PERPETUALS_ADDRESS,
  POOL_CONFIG,
  TRANSFER_AUTHORITY,
} from "@/utils/constants";
import { manualSendTransaction } from "@/utils/TransactionHandlers";
import { checkIfAccountExists } from "@/utils/retrieveData";
import { BN } from "@coral-xyz/anchor";
import {
  createAssociatedTokenAccountInstruction,
  getAssociatedTokenAddress,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import { WalletContextState } from "@solana/wallet-adapter-react";
import {
  Connection,
  Transaction,
} from "@solana/web3.js";

export async function addLiquidity(
  walletContextState: WalletContextState,
  connection: Connection,
  payToken: TokenE,
  tokenAmount: number,
  minLiquidityAmountOut: number,
  slippage = 10
) {
  let perpetual_program = createReadPerpetualsProgram(connection);

  console.log("POOL_CONFIG.programId:",POOL_CONFIG.programId.toBase58())

  let lpTokenAccount = await getAssociatedTokenAddress(
    POOL_CONFIG.lpTokenMint,
    walletContextState.publicKey!
  );

  const payTokenCustody = POOL_CONFIG.custodies.find(i => i.mintKey.toBase58()=== getTokenAddress(payToken));
  if(!payTokenCustody){
    throw "poolTokenCustody  not found";
  }
  
  if (!tokenAmount) {
    throw "tokenAmount in correct";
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
    if (!(await checkIfAccountExists(lpTokenAccount, connection))) {
      transaction = transaction.add(
        createAssociatedTokenAccountInstruction(
          walletContextState.publicKey!,
          lpTokenAccount,
          walletContextState.publicKey!,
          POOL_CONFIG.lpTokenMint
        )
      );
    }

    console.log("in add liq", tokenAmount);
    const amount = new BN(tokenAmount * 10 ** payTokenCustody.decimals);

    let minLpAmountOut = (new BN(minLiquidityAmountOut * 10** POOL_CONFIG.lpDecimals)).mul(new BN(100-slippage)).div(new BN(100));
    let addLiquidityTx = await perpetual_program.methods
        .addLiquidity({ 
          amountIn :amount,
          minLpAmountOut
         })
        .accountsStrict({
          owner: walletContextState.publicKey!,
          fundingAccount: userCustodyTokenAccount, // user token account for custody token account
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
      transaction = transaction.add(addLiquidityTx);
    
   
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
