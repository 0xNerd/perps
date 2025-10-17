import { PERPETUALS_ADDRESS, POOL_CONFIG, PERPETUALS_PROGRAM_ID } from "@/utils/constants";
import { PublicKey } from "@solana/web3.js";
import { PositionSide } from "@/lib/types";
import { BN, utils } from "@coral-xyz/anchor";

export class ViewHelper {
  private static findProgramAddress(
    label: string,
    extraSeeds: (string | PublicKey | Buffer | number[])[] | null = null
  ): PublicKey {
    const seeds = [Buffer.from(utils.bytes.utf8.encode(label))];

    if (extraSeeds) {
      for (const extraSeed of extraSeeds) {
        if (typeof extraSeed === "string") {
          seeds.push(Buffer.from(utils.bytes.utf8.encode(extraSeed)));
        } else if (Array.isArray(extraSeed)) {
          seeds.push(Buffer.from(extraSeed));
        } else if (extraSeed instanceof PublicKey) {
          // @ts-ignore
          seeds.push(extraSeed.toBytes()); // Changed from toBuffer() to toBytes()
        } else if (Buffer.isBuffer(extraSeed)) {
          // @ts-ignore
          seeds.push(extraSeed);
        } else {
          throw new Error(`Unsupported seed type: ${typeof extraSeed}`);
        }
      }
    }

    return PublicKey.findProgramAddressSync(seeds, PERPETUALS_PROGRAM_ID)[0];
  }

  static getPoolKey(name: string): PublicKey {
    return this.findProgramAddress("pool", [name]);
  }

  static getCustodyKey(poolName: string, tokenMint: PublicKey): PublicKey {
    return this.findProgramAddress("custody", [
      this.getPoolKey(poolName),
      tokenMint,
    ]);
  }

  static getCustodyTokenAccountKey(
    poolName: string,
    tokenMint: PublicKey
  ): PublicKey {
    return this.findProgramAddress("custody_token_account", [
      this.getPoolKey(poolName),
      tokenMint,
    ]);
  }

  static getPositionKey(
    wallet: PublicKey,
    pool: PublicKey,
    custody: PublicKey,
    side: PositionSide
  ): PublicKey {
    return this.findProgramAddress("position", [
      wallet,
      pool,
      custody,
      Buffer.from([side === "long" ? 0 : 1])
    ]);
  }

  static getTraderKey(user: PublicKey): PublicKey {
    return this.findProgramAddress("trader", [user]);
  }

  static getUserKey(user: PublicKey): PublicKey {
    return this.findProgramAddress("user", [user]);
  }

  static getCopyPoolKey(trader: PublicKey): PublicKey {
    return this.findProgramAddress("copy_trading_pool", [
      trader,
      PERPETUALS_ADDRESS
    ]);
  }

  static getDepositKey(user: PublicKey, trader: PublicKey): PublicKey {
    return this.findProgramAddress("deposit", [
      user,
      this.getCopyPoolKey(trader)
    ]);
  }

  static getNextPositionRequestCounter(): BN {
    const randomNumber = Math.floor(Math.random() * 999999) + 1;
    return new BN(randomNumber);
  }

  static getCustodyOracleAccountKey(tokenMint: PublicKey): PublicKey {
    const custody = POOL_CONFIG.custodies.find(
      c => c.mintKey.equals(tokenMint)
    );
    if (!custody) {
      throw new Error(`No custody found for mint ${tokenMint.toBase58()}`);
    }
    return new PublicKey(custody.intOracleAddress);
  }

  static getPositionRequestKey(
    wallet: PublicKey,
    custody: PublicKey,
    collateralCustody: PublicKey,
    position: PublicKey,
    counter: BN,
  ): PublicKey {
    return this.findProgramAddress("position_request", [
      wallet,
      custody,
      collateralCustody,
      position,
      counter.toArrayLike(Buffer, 'le', 8)
    ]);
  }

  static getPositionRequestAtaKey(
    wallet: PublicKey,
    custody: PublicKey,
    position: PublicKey,
    positionRequest: PublicKey,
  ): PublicKey {
    return this.findProgramAddress("position_request_ata", [
      wallet,
      custody,
      position,
      positionRequest
    ]);
  }
}
