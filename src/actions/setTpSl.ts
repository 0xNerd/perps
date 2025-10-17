import { Transaction } from "@solana/web3.js";

import { PoolAccount } from "@/lib/PoolAccount";
import { PositionAccount } from "@/lib/PositionAccount";

import { ViewHelper } from "@/utils/viewHelpers";
import {
  PERPETUALS_ADDRESS,
  TRANSFER_AUTHORITY,
  createReadPerpetualsProgram,
  USD_DECIMALS
} from "@/utils/constants";
import {
  manualSendTransaction
} from "@/utils/TransactionHandlers";
import { BN } from "@coral-xyz/anchor";

import { getAssociatedTokenAddress, TOKEN_PROGRAM_ID, ASSOCIATED_TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { WalletContextState } from "@solana/wallet-adapter-react";
import { Connection, PublicKey, SystemProgram, SYSVAR_RENT_PUBKEY, TransactionInstruction } from "@solana/web3.js";

import { Side } from "@/lib/types";
import { UserAccount } from "@/lib/UserAccount";


export async function setTpSl(
  walletContextState: WalletContextState,
  connection: Connection,
  pool: PoolAccount,
  position: PositionAccount,
  getIndexerUserData: () => Promise<UserAccount>,
  setUserData: (userData: UserAccount) => void,
  takeProfitPrice?: number, // Optional TP price
  stopLossPrice?: number,   // Optional SL price,
) {

  let perpetual_program = createReadPerpetualsProgram(connection);

  // Use custody directly since it's passed as a parameter
  let positionCustody = pool.getCustodyAccount(position.token);

  const isLong = position.side === Side.Long;
  let payCustody = pool.getCustodyAccount(position.collateralToken);

  if (!payCustody || !payCustody.mint) {
    throw new Error("Pay custody or mint not found");
  }

  const nextCounter = await ViewHelper.getNextPositionRequestCounter();

  const receivingAccount = await getAssociatedTokenAddress(
    payCustody.mint,
    walletContextState.publicKey!
  );
  
  const positionRequest = ViewHelper.getPositionRequestKey(
    walletContextState.publicKey!, 
    positionCustody!.address, 
    payCustody.address, 
    new PublicKey(position.address), 
    nextCounter,
  );

  const positionKey = ViewHelper.getPositionKey(walletContextState.publicKey!, pool.address, positionCustody!.address, isLong ? "long" : "short");
  const positionRequestAta = ViewHelper.getPositionRequestAtaKey(walletContextState.publicKey!, positionCustody!.address, positionKey, positionRequest);
  let instructions: TransactionInstruction[] = [];

  // Create TP instruction if price is provided
  if (takeProfitPrice !== undefined) {

    const tpInstruction = await perpetual_program.methods
      .addTpSl({
        triggerPrice: new BN(takeProfitPrice! * 10 ** USD_DECIMALS),
        triggerAboveThreshold: !isLong, // For long positions, TP is above entry
        counter: nextCounter,
        requestTime: new BN(Date.now()),
      })
      .accountsStrict({
        owner: walletContextState.publicKey!,
        receivingAccount: receivingAccount,
        transferAuthority: TRANSFER_AUTHORITY,
        perpetuals: PERPETUALS_ADDRESS,
        pool: pool.address,
        position: positionKey,
        positionRequest,
        positionRequestAta,
        custody: positionCustody!.address,
        custodyOracleAccount: positionCustody!.oracle.intOracleAccount,
        collateralCustody: payCustody.address,
        collateralCustodyOracleAccount: payCustody.oracle.intOracleAccount,
        collateralCustodyTokenAccount: payCustody.tokenAccount,
        desiredMint: payCustody.mint,
        systemProgram: SystemProgram.programId,
        tokenProgram: TOKEN_PROGRAM_ID,
        associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
        rent: SYSVAR_RENT_PUBKEY
      })
      .instruction();
    
    instructions.push(tpInstruction);
  }

  // Create SL instruction if price is provided
  if (stopLossPrice !== undefined) {
    console.log('stopLossPrice', stopLossPrice);
    const slInstruction = await perpetual_program.methods
      .addTpSl({
        triggerPrice: new BN(stopLossPrice! * 10 ** USD_DECIMALS),
        triggerAboveThreshold: !isLong, // For long positions, SL is below entry
        counter: nextCounter.add(new BN(takeProfitPrice !== undefined ? 1 : 0)),
        requestTime: new BN(Date.now()),
      })
      .accountsStrict({
        owner: walletContextState.publicKey!,
        receivingAccount: receivingAccount,
        transferAuthority: TRANSFER_AUTHORITY,
        perpetuals: PERPETUALS_ADDRESS,
        pool: pool.address,
        position: positionKey,
        positionRequest,
        positionRequestAta,
        custody: positionCustody!.address,
        custodyOracleAccount: positionCustody!.oracle.intOracleAccount,
        collateralCustody: payCustody.address,
        collateralCustodyOracleAccount: payCustody.oracle.intOracleAccount,
        collateralCustodyTokenAccount: payCustody.tokenAccount,
        desiredMint: payCustody.mint,
        systemProgram: SystemProgram.programId,
        tokenProgram: TOKEN_PROGRAM_ID,
        associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
        rent: SYSVAR_RENT_PUBKEY
      })
      .instruction();
    
    instructions.push(slInstruction);
  }


  try {
    let tx = new Transaction();
    if (instructions.length > 0) {
      tx.add(...instructions);
    }
    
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
