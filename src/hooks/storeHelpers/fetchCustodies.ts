import { CustodyAccount } from "@/lib/CustodyAccount";
import { fetchIndexedCustodies } from "./fetchIndexed";


export async function getCustodyData(
): Promise<
  Record<string, CustodyAccount>
> {
  try {
    const indexedCustodies = await fetchIndexedCustodies();

    let custodyInfos: Record<string, CustodyAccount> = {};
    
    // Use forEach instead of reduce for better error handling
    indexedCustodies.forEach((custody) => {
      if (custody) {
        custodyInfos[custody.address] = new CustodyAccount(custody);
      }
    });

    return custodyInfos;
  } catch (error) {
    console.error('Error fetching custody data:', error);
    return {};
  }
}
