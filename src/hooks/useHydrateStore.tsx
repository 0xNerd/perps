"use client";

import { getMarketData } from "@/hooks/storeHelpers/fetchMarkets";
import { getAllUserData } from "@/hooks/storeHelpers/fetchUserData";
import { useGlobalStore } from "@/stores/store";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useEffect, useRef } from "react";
import { getCustodyData } from "./storeHelpers/fetchCustodies";
import { getPoolData } from "./storeHelpers/fetchPools";
import { fetchAllTraders } from "@/utils/retrieveData";


export const useHydrateStore = () => {
  const setCustodyData = useGlobalStore((state) => state.setCustodyData);
  const setPoolData = useGlobalStore((state) => state.setPoolData);
  const setUserData = useGlobalStore((state) => state.setUserData);
  const setMarketData = useGlobalStore((state) => state.setMarketData);
  const setTraderData = useGlobalStore((state) => state.setTraderData);

  
  const poolData = useGlobalStore((state) => state.poolData);
  const isInitialized = useRef(false);

  const { connection } = useConnection();
  const { publicKey } = useWallet();

  // Load basic data that doesn't require wallet connection
  useEffect(() => {
    if (isInitialized.current) return;
    
    const loadInitialData = async () => {
      try {
        const custodyData = await getCustodyData();
        const poolData = await getPoolData(custodyData);
        const traderData = await fetchAllTraders();
        const marketData = await getMarketData();

        setCustodyData(custodyData);
        setPoolData(poolData);
        setMarketData(marketData);
        setTraderData(traderData);
        
        isInitialized.current = true;
      } catch (error) {
        console.error("Error loading initial store data:", error);
      }
    };

    loadInitialData();
  }, [connection, setCustodyData, setPoolData, setMarketData, setTraderData]);

  // Load user-specific data when wallet is connected and pool data is available
  useEffect(() => {
    if (!publicKey || Object.keys(poolData).length === 0) return;
    
    const loadUserData = async () => {
      try {
        const userData = await getAllUserData(connection, publicKey, poolData);
        setUserData(userData);
      } catch (error) {
        console.error("Error loading user data:", error);
      }
    };

    loadUserData();
    
    // Set up a refresh interval for user data
    const intervalId = setInterval(loadUserData, 15000); // Refresh every 15 seconds
    
    return () => clearInterval(intervalId);
  }, [publicKey, connection, poolData, setUserData]);

  return null;
};
