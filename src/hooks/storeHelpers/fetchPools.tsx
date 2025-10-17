import { CustodyAccount } from "@/lib/CustodyAccount";
import { PoolAccount } from "@/lib/PoolAccount";
import { IndexedPool } from "@/lib/types";
import { fetchIndexedPools } from "./fetchIndexed";

export async function getPoolData(
  custodyInfos: Record<string, CustodyAccount>
): Promise<Record<string, PoolAccount>> {
  let poolObjs: Record<string, PoolAccount> = {};
  let indexedPools = await fetchIndexedPools();
  
  indexedPools.forEach((pool: IndexedPool) => {
    if (pool) {
      poolObjs[pool.address] = new PoolAccount(pool, custodyInfos);
    }
  });
  return poolObjs;
}
